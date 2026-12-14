<?php
declare(strict_types=1);

/**
 * F1 · Front controller de la API Jernhoder (PHP 8.1+ / MySQL-MariaDB).
 *
 * Rutas:
 *   GET  /health                  estado + versión de PHP y MySQL + nº de cabezas
 *   GET  /heads                   cabezas publicadas (paginación y ?updated_since)
 *   GET  /heads/{slug|codigo}     una cabeza publicada
 *   POST /auth/register           cuenta nueva (email, password, display_name)
 *   POST /auth/login              inicia sesión (rate limit por ip_hash + email)
 *   POST /auth/logout             cierra la sesión
 *   GET  /me                      perfil y preferencias del usuario autenticado
 *   PUT  /me                      actualiza perfil y preferencias
 *   GET  /me/export               descarga JSON GDPR (usuario, visitas, consentimientos)
 *   DELETE /me                    soft delete + cierre de sesiones + limpieza de push
 *   POST /sync                    merge idempotente de visits/settings/bucketlist
 *   POST /transfer/create         guarda progreso anónimo y devuelve un código de 6
 *   POST /transfer/claim          valida/consume un código de traspaso
 *
 * El resto del contrato (admin, push, reseñas…) llega en fases posteriores; este
 * archivo es el único punto de entrada y ya aplica cabeceras de seguridad, CORS
 * acotado y errores JSON uniformes.
 */

require_once __DIR__ . '/lib/config.php';
require_once __DIR__ . '/lib/json.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/account.php';
require_once __DIR__ . '/lib/admin.php';
require_once __DIR__ . '/lib/proposals.php';
require_once __DIR__ . '/lib/export.php';
require_once __DIR__ . '/lib/webpush.php';
require_once __DIR__ . '/lib/push.php';
require_once __DIR__ . '/lib/reviews.php';
require_once __DIR__ . '/lib/achievements.php';
require_once __DIR__ . '/lib/analytics.php';
require_once __DIR__ . '/lib/i18n.php';
require_once __DIR__ . '/lib/settings.php';
require_once __DIR__ . '/lib/roles.php';
require_once __DIR__ . '/lib/telemetry.php';
require_once __DIR__ . '/lib/users_admin.php';
require_once __DIR__ . '/lib/account_gdpr.php';

send_security_headers();
$config = app_config();
send_cors($config['allowed_origins']);

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/**
 * Normaliza la ruta aunque la API se sirva como /api/index.php, /api/health o
 * desde un router de desarrollo.
 */
$uri = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$scriptName = (string) ($_SERVER['SCRIPT_NAME'] ?? '/api/index.php');
$base = rtrim(str_replace('\\', '/', dirname($scriptName)), '/');
if ($base !== '' && $base !== '/' && str_starts_with($uri, $base)) {
    $uri = substr($uri, strlen($base));
}
$path = '/' . trim(preg_replace('#/+#', '/', $uri) ?? '', '/');
if ($path === '/index.php' || $path === '') {
    $path = '/';
}

$segments = $path === '/' ? [] : array_values(array_filter(explode('/', $path), static fn ($part) => $part !== ''));

// F8 · Puerta de piloto: noindex en todas las respuestas y bloqueo del
// contenido público salvo cookie `hh_pilot` válida o sesión admin/artist.
$pilotGate = pilot_gate_enabled();
if ($pilotGate) {
    header('X-Robots-Tag: noindex, nofollow');
    $pilotGated = $path === '/heads' || str_starts_with($path, '/heads/')
        || $path === '/reviews'
        || $path === '/achievements'
        || $path === '/events'
        || str_starts_with($path, '/push/');
    if ($pilotGated && !pilot_unlocked()) {
        json_error(403, 'pilot_locked', 'Piloto cerrado: introduce el código de acceso.');
    }
}

try {
    // ---------- GET /config (público: módulos + estado de la puerta + sesión) ----------
    if ($method === 'GET' && $path === '/config') {
        $settings = settings_all();
        $cfgUser = current_user();
        $cfgRole = $cfgUser !== null ? (string) $cfgUser['role'] : null;
        json_response([
            'ok' => true,
            'pilot_gate_enabled' => (bool) $settings['pilot_gate_enabled'],
            'pilot_unlocked' => pilot_unlocked(),
            'features' => $settings['features'],
            // F19: la PWA sabe qué rol hay autenticado sin exponer datos privados.
            'authenticated' => $cfgUser !== null,
            'role' => $cfgRole,
            'capabilities' => role_capabilities($cfgRole ?? ROLE_USER),
            'user' => $cfgUser === null ? null : [
                'id' => (int) $cfgUser['id'],
                'display_name' => (string) $cfgUser['display_name'],
                'role' => $cfgRole,
            ],
        ]);
    }

    // ---------- POST /pilot/unlock (código de acceso del piloto) ----------
    if ($method === 'POST' && $path === '/pilot/unlock') {
        $input = json_input();
        $code = trim((string) ($input['code'] ?? ''));
        $expected = (string) settings_all()['pilot_code'];
        if ($expected === '' || $code === '' || !hash_equals($expected, $code)) {
            json_error(403, 'invalid_code', 'Código de acceso incorrecto.');
        }
        pilot_set_cookie();
        json_response(['ok' => true, 'unlocked' => true]);
    }

    // ---------- GET /health ----------
    if ($method === 'GET' && ($path === '/health' || $path === '/api/health')) {
        $payload = [
            'ok' => true,
            'env' => $config['env'],
            'php' => PHP_VERSION,
            'time' => gmdate('c'),
        ];
        try {
            $payload['mysql'] = db_version();
            $row = db_one(
                'SELECT COUNT(*) AS total FROM heads
                  WHERE published = 1 AND deleted_at IS NULL
                    AND latitude IS NOT NULL AND longitude IS NOT NULL
                    AND (publish_at IS NULL OR publish_at <= UTC_TIMESTAMP())'
            );
            $payload['heads'] = (int) ($row['total'] ?? 0);
            $payload['db'] = ['ok' => true, 'database' => $config['db']['name']];
        } catch (RuntimeException $error) {
            $payload['ok'] = false;
            $payload['db'] = ['ok' => false, 'error' => 'db_unavailable'];
            json_response($payload, 503);
        }
        json_response($payload);
    }

    // ---------- GET /heads ----------
    if ($method === 'GET' && $path === '/heads') {
        $limit = (int) ($_GET['limit'] ?? 500);
        $limit = max(1, min(1000, $limit));
        $offset = max(0, (int) ($_GET['offset'] ?? 0));
        $updatedSince = trim((string) ($_GET['updated_since'] ?? ''));

        $sql = 'SELECT h.id, h.serial, h.slug, h.name, h.zone, h.latitude, h.longitude,'
            . ' h.hint, h.description, h.hint_en, h.story_en, h.image_path, h.updated_at, r.slug AS region, r.name AS region_name'
            . ' FROM heads h JOIN regions r ON r.id = h.region_id'
            . ' WHERE h.published = 1 AND h.deleted_at IS NULL'
            . ' AND h.latitude IS NOT NULL AND h.longitude IS NOT NULL'
            . ' AND (h.publish_at IS NULL OR h.publish_at <= UTC_TIMESTAMP())';
        $params = [];
        if ($updatedSince !== '' && preg_match('/^\d{4}-\d{2}-\d{2}/', $updatedSince) === 1) {
            $sql .= ' AND h.updated_at >= :updated_since';
            $params['updated_since'] = $updatedSince;
        }
        $sql .= ' ORDER BY h.serial ASC, h.id ASC LIMIT ' . $limit . ' OFFSET ' . $offset;

        $heads = db_all($sql, $params);
        $lang = i18n_lang();
        $heads = array_map(static function (array $row) use ($lang): array {
            return head_public_i18n($row, $lang);
        }, $heads);
        $totalRow = db_one(
            'SELECT COUNT(*) AS total FROM heads h WHERE h.published = 1 AND h.deleted_at IS NULL'
            . ' AND h.latitude IS NOT NULL AND h.longitude IS NOT NULL'
            . ' AND (h.publish_at IS NULL OR h.publish_at <= UTC_TIMESTAMP())'
        );
        json_response([
            'ok' => true,
            'total' => (int) ($totalRow['total'] ?? 0),
            'count' => count($heads),
            'limit' => $limit,
            'offset' => $offset,
            'updated_since' => $updatedSince !== '' ? $updatedSince : null,
            'heads' => $heads,
        ]);
    }

    // ---------- GET /heads/{slug} ----------
    if ($method === 'GET' && count($segments) === 2 && $segments[0] === 'heads') {
        $key = (string) $segments[1];
        $head = db_one(
            'SELECT h.id, h.serial, h.slug, h.name, h.zone, h.latitude, h.longitude,'
            . ' h.hint, h.description, h.hint_en, h.story_en, h.image_path, h.published, h.publish_at, h.updated_at,'
            . ' r.slug AS region, r.name AS region_name'
            . ' FROM heads h JOIN regions r ON r.id = h.region_id'
            . ' WHERE h.published = 1 AND h.deleted_at IS NULL'
            . ' AND h.latitude IS NOT NULL AND h.longitude IS NOT NULL'
            . ' AND (h.publish_at IS NULL OR h.publish_at <= UTC_TIMESTAMP())'
            . ' AND (h.slug = :key_slug OR CAST(h.id AS CHAR) = :key_id OR CAST(h.serial AS CHAR) = :key_serial)'
            . ' LIMIT 1',
            ['key_slug' => $key, 'key_id' => $key, 'key_serial' => $key]
        );
        if ($head === null) {
            json_error(404, 'not_found', 'No existe ninguna cabeza publicada con ese identificador.');
        }
        json_response(['ok' => true, 'head' => head_public_i18n($head, i18n_lang())]);
    }

    // ---------- GET /heads/{slug}/reviews (público: solo approved) ----------
    if ($method === 'GET' && count($segments) === 3 && $segments[0] === 'heads' && $segments[2] === 'reviews') {
        $result = review_public_list((string) $segments[1]);
        json_response(['ok' => true] + $result);
    }

    // =========================================================================
    // F1 · Cuentas y autenticación
    // =========================================================================

    // ---------- POST /auth/register ----------
    if ($method === 'POST' && $path === '/auth/register') {
        $input = json_input();
        $email = normalize_email($input['email'] ?? null);
        if ($email === null) {
            json_error(400, 'invalid_email', 'Escribe un correo electrónico válido.');
        }
        $password = $input['password'] ?? '';
        if (!is_string($password) || strlen($password) < PASSWORD_MIN_LENGTH) {
            json_error(400, 'weak_password', 'La contraseña debe tener al menos ' . PASSWORD_MIN_LENGTH . ' caracteres.');
        }
        $displayName = trim((string) ($input['display_name'] ?? ''));
        $displayName = $displayName !== '' ? substr($displayName, 0, 80) : 'Utforsker';

        $existing = db_one('SELECT id FROM users WHERE email = :email', ['email' => $email]);
        if ($existing !== null) {
            json_error(409, 'email_taken', 'Ya existe una cuenta con ese correo.');
        }

        db_exec(
            'INSERT INTO users (email, password_hash, display_name, locale)
             VALUES (:email, :hash, :name, :locale)',
            ['email' => $email, 'hash' => password_hash($password, PASSWORD_DEFAULT), 'name' => $displayName, 'locale' => 'nb']
        );
        $userId = db_last_id();

        // Consentimiento de cuenta (prueba legal de GDPR).
        db_exec(
            "INSERT INTO consents (user_id, purpose, version, granted, ip_hash)
             VALUES (:uid, 'account', '1.0', 1, :ip)",
            ['uid' => $userId, 'ip' => ip_hash()]
        );

        session_create($userId);
        $user = db_one('SELECT * FROM users WHERE id = :id', ['id' => $userId]);
        // F19: el registro público siempre nace con rol `user` (nunca escalada).
        json_response([
            'ok' => true,
            'user' => public_user($user),
            'role' => 'user',
            'capabilities' => role_capabilities('user'),
        ], 201);
    }

    // ---------- POST /auth/login ----------
    if ($method === 'POST' && $path === '/auth/login') {
        $input = json_input();
        $email = normalize_email($input['email'] ?? null);
        $password = is_string($input['password'] ?? null) ? $input['password'] : '';
        if ($email === null) {
            json_error(401, 'invalid_credentials', 'Correo o contraseña incorrectos.');
        }
        $ipHash = ip_hash();
        throttle_check($email, $ipHash);

        $user = db_one('SELECT * FROM users WHERE email = :email AND deleted_at IS NULL', ['email' => $email]);
        if ($user === null || !password_verify($password, (string) $user['password_hash'])) {
            throttle_record_failure($email, $ipHash);
            json_error(401, 'invalid_credentials', 'Correo o contraseña incorrectos.');
        }

        throttle_clear($email, $ipHash);
        db_exec('UPDATE users SET last_seen_at = NOW() WHERE id = :id', ['id' => (int) $user['id']]);
        session_create((int) $user['id']);
        $fresh = db_one('SELECT * FROM users WHERE id = :id', ['id' => (int) $user['id']]);
        json_response([
            'ok' => true,
            'user' => public_user($fresh),
            'role' => (string) $fresh['role'],
            'capabilities' => role_capabilities((string) $fresh['role']),
            // F19: un rol con bypass (pilot/helper/artist/superadmin) entra aunque
            // pilot_gate esté activo; la PWA puede desbloquear sin código.
            'pilot_unlocked' => pilot_unlocked(),
        ]);
    }

    // ---------- POST /auth/logout ----------
    if ($method === 'POST' && $path === '/auth/logout') {
        $user = current_user();
        if ($user !== null) {
            session_delete((string) $user['session_selector']);
        }
        session_clear_cookie();
        json_response(['ok' => true]);
    }

    // ---------- GET /auth/me (F19 · sesión limpia + rol + capacidades) ----------
    if ($method === 'GET' && $path === '/auth/me') {
        $meUser = current_user();
        if ($meUser === null) {
            json_response([
                'ok' => true,
                'authenticated' => false,
                'user' => null,
                'role' => null,
                'capabilities' => role_capabilities(ROLE_USER),
                'pilot_unlocked' => pilot_unlocked(),
            ]);
        }
        $meRole = (string) $meUser['role'];
        json_response([
            'ok' => true,
            'authenticated' => true,
            'user' => public_user($meUser),
            'role' => $meRole,
            'capabilities' => role_capabilities($meRole),
            'pilot_unlocked' => pilot_unlocked(),
        ]);
    }

    // ---------- F19-b · Autoservicio GDPR: exportar mis datos ----------
    if ($method === 'GET' && $path === '/account/export') {
        $gdprUser = require_user();
        $payload = account_export_payload((int) $gdprUser['id']);
        http_response_code(200);
        header('Content-Type: application/json; charset=utf-8');
        header('Content-Disposition: attachment; filename="jernhoder-data-' . gmdate('Y-m-d') . '.json"');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
        exit;
    }

    // ---------- F19-b · Autoservicio GDPR: cerrar cuenta y borrar mis datos ----------
    if (($method === 'DELETE' || $method === 'POST') && $path === '/account/delete') {
        $gdprUser = require_user();
        $result = account_self_delete($gdprUser, json_input());
        session_clear_cookie();
        json_response($result);
    }

    // ---------- GET /me ----------
    if ($method === 'GET' && $path === '/me') {
        $user = require_user();
        json_response([
            'ok' => true,
            'user' => public_user($user),
            'role' => (string) $user['role'],
            'capabilities' => role_capabilities((string) $user['role']),
            'pilot_unlocked' => pilot_unlocked(),
            'settings' => user_settings_get((int) $user['id']),
            'counts' => user_counts((int) $user['id']),
        ]);
    }

    // ---------- PUT /me ----------
    if ($method === 'PUT' && $path === '/me') {
        $user = require_user();
        $input = json_input();

        $updates = [];
        $params = ['id' => (int) $user['id']];
        if (array_key_exists('display_name', $input) && is_string($input['display_name'])) {
            $name = trim($input['display_name']);
            if ($name !== '') {
                $updates[] = 'display_name = :display_name';
                $params['display_name'] = substr($name, 0, 80);
            }
        }
        if (array_key_exists('locale', $input) && is_string($input['locale'])) {
            $locale = substr(trim($input['locale']), 0, 12);
            if ($locale !== '') {
                $updates[] = 'locale = :locale';
                $params['locale'] = $locale;
            }
        }
        if (array_key_exists('preferred_lang', $input) && is_string($input['preferred_lang'])) {
            $preferredLang = strtolower(trim($input['preferred_lang']));
            if (in_array($preferredLang, ['no', 'en'], true)) {
                $updates[] = 'preferred_lang = :preferred_lang';
                $params['preferred_lang'] = $preferredLang;
            }
        }
        if (array_key_exists('push_optin', $input) && is_bool($input['push_optin'])) {
            $updates[] = 'push_optin = :push_optin';
            $params['push_optin'] = $input['push_optin'] ? 1 : 0;
        }
        if (array_key_exists('analytics_optin', $input) && is_bool($input['analytics_optin'])) {
            $updates[] = 'analytics_optin = :analytics_optin';
            $params['analytics_optin'] = $input['analytics_optin'] ? 1 : 0;
        }
        if ($updates !== []) {
            db_exec('UPDATE users SET ' . implode(', ', $updates) . ' WHERE id = :id', $params);
        }

        $settings = array_key_exists('settings', $input) && is_array($input['settings'])
            ? user_settings_merge((int) $user['id'], $input['settings'])
            : user_settings_get((int) $user['id']);

        $fresh = db_one('SELECT * FROM users WHERE id = :id', ['id' => (int) $user['id']]);
        json_response(['ok' => true, 'user' => public_user($fresh), 'settings' => $settings]);
    }

    // ---------- POST /auth/preferences (idioma preferido NO / EN) ----------
    if ($method === 'POST' && $path === '/auth/preferences') {
        $user = require_user();
        $input = json_input();
        $lang = strtolower(trim((string) ($input['preferred_lang'] ?? '')));
        if (!in_array($lang, ['no', 'en'], true)) {
            json_error(422, 'invalid_lang', 'Idioma no válido: usa «no» o «en».', ['field' => 'preferred_lang']);
        }
        db_exec('UPDATE users SET preferred_lang = :lang WHERE id = :id', ['lang' => $lang, 'id' => (int) $user['id']]);
        audit((int) $user['id'], 'user.preferences', 'user', (int) $user['id']);
        json_response(['ok' => true, 'preferred_lang' => $lang]);
    }

    // ---------- GET /me/export (GDPR) ----------
    if ($method === 'GET' && $path === '/me/export') {
        $user = require_user();
        $visits = db_all(
            'SELECT v.head_id, h.slug AS head_slug, h.serial, h.name AS head_name, v.source, v.found_at
               FROM visits v JOIN heads h ON h.id = v.head_id
              WHERE v.user_id = :uid ORDER BY v.found_at ASC, v.id ASC',
            ['uid' => (int) $user['id']]
        );
        $consents = db_all(
            'SELECT purpose, version, granted, recorded_at FROM consents WHERE user_id = :uid ORDER BY recorded_at ASC',
            ['uid' => (int) $user['id']]
        );
        $bucketlist = db_all(
            'SELECT title, meta, done, position, created_at FROM bucketlist WHERE user_id = :uid ORDER BY position ASC, id ASC',
            ['uid' => (int) $user['id']]
        );
        $payload = [
            'exported_at' => gmdate('c'),
            'user' => public_user($user),
            'visits' => $visits,
            'consents' => $consents,
            'bucketlist' => $bucketlist,
            'settings' => user_settings_get((int) $user['id']),
        ];
        http_response_code(200);
        header('Content-Type: application/json; charset=utf-8');
        header('Content-Disposition: attachment; filename="jernhoder-gdpr-' . gmdate('Ymd-His') . '.json"');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
        exit;
    }

    // ---------- DELETE /me (soft delete) ----------
    if ($method === 'DELETE' && $path === '/me') {
        $user = require_user();
        db_exec('UPDATE users SET deleted_at = NOW() WHERE id = :id', ['id' => (int) $user['id']]);
        session_delete_all_for_user((int) $user['id']);
        db_exec('DELETE FROM push_subscriptions WHERE user_id = :id', ['id' => (int) $user['id']]);
        session_clear_cookie();
        json_response(['ok' => true, 'deleted' => true]);
    }

    // =========================================================================
    // F1 · Sincronización idempotente
    // =========================================================================

    // ---------- GET /achievements ----------
    if ($method === 'GET' && $path === '/achievements') {
        $user = session_user();
        if ($user !== null) {
            json_response(['ok' => true] + achievement_state((int) $user['id']));
        }
        json_response([
            'ok' => true,
            'achievements' => achievement_catalog_public(),
            'found_count' => 0,
            'total_heads' => 0,
            'regions' => [],
        ]);
    }

    // ---------- POST /sync ----------
    if ($method === 'POST' && $path === '/sync') {
        $user = require_user();
        $input = json_input();
        $visits = sync_merge_visits((int) $user['id'], $input['visits'] ?? null);
        $settings = user_settings_merge((int) $user['id'], $input['user_settings'] ?? null);
        $bucketlist = sync_merge_bucketlist((int) $user['id'], $input['bucketlist'] ?? null);
        $newlyUnlocked = achievement_evaluate((int) $user['id']);
        json_response([
            'ok' => true,
            'visits' => $visits,
            'user_settings' => $settings,
            'bucketlist' => $bucketlist,
            'counts' => user_counts((int) $user['id']),
            'newly_unlocked' => $newlyUnlocked,
        ]);
    }

    // =========================================================================
    // F1 · Traspaso anónimo web → app
    // =========================================================================

    // ---------- POST /transfer/create ----------
    if ($method === 'POST' && $path === '/transfer/create') {
        transfer_purge();
        $input = json_input();

        $visits = [];
        foreach (($input['visits'] ?? []) as $visit) {
            if (!is_array($visit)) {
                continue;
            }
            $slug = strtolower(trim((string) ($visit['head_slug'] ?? $visit['head_id'] ?? '')));
            if ($slug === '') {
                continue;
            }
            $ts = strtotime((string) ($visit['found_at'] ?? ''));
            $visits[] = [
                'head_slug' => substr($slug, 0, 80),
                'found_at' => $ts === false ? gmdate('c') : gmdate('c', $ts),
            ];
        }
        $bucketlist = [];
        foreach (($input['bucketlist'] ?? []) as $item) {
            if (!is_array($item)) {
                continue;
            }
            $title = trim((string) ($item['title'] ?? ''));
            if ($title === '') {
                continue;
            }
            $bucketlist[] = [
                'id' => substr(trim((string) ($item['id'] ?? '')), 0, 64),
                'trail_id' => substr(trim((string) ($item['trail_id'] ?? '')), 0, 80),
                'title' => substr($title, 0, 160),
                'meta' => substr(trim((string) ($item['meta'] ?? '')), 0, 160),
                'done' => (bool) ($item['done'] ?? false),
            ];
        }

        if ($visits === [] && $bucketlist === []) {
            json_error(400, 'empty_transfer', 'No hay progreso que transferir.');
        }
        $transferUser = current_user();
        $result = transfer_code_create(
            ['visits' => $visits, 'bucketlist' => $bucketlist],
            ip_hash(),
            $transferUser === null ? null : (int) $transferUser['id']
        );
        json_response(['ok' => true] + $result, 201);
    }

    // ---------- POST /transfer/claim ----------
    if ($method === 'POST' && $path === '/transfer/claim') {
        $input = json_input();
        $code = trim((string) ($input['code'] ?? ''));
        if ($code === '') {
            json_error(400, 'missing_code', 'Introduce el código de traspaso.');
        }
        $payload = transfer_code_claim($code);
        if ($payload === null) {
            json_error(404, 'invalid_code', 'El código no es válido, ha caducado o ya se usó.');
        }
        json_response(['ok' => true, 'transfer' => $payload]);
    }

    // =========================================================================
    // F3 · Web Push (VAPID, suscripciones y test)
    // =========================================================================
    if ($method === 'GET' && $path === '/push/vapid-public-key') {
        json_response([
            'ok' => true,
            'publicKey' => wp_public_key(),
            'configured' => wp_configured(),
            'mock' => wp_mock_enabled(),
        ]);
    }

    if ($method === 'POST' && $path === '/push/subscribe') {
        $user = current_user();
        $subscription = push_subscribe(json_input(), $user === null ? null : (int) $user['id']);
        json_response(['ok' => true, 'subscription' => $subscription], 201);
    }

    if ($method === 'DELETE' && $path === '/push/subscribe') {
        $user = current_user();
        $input = json_input();
        $endpoint = trim((string) ($input['endpoint'] ?? ($_GET['endpoint'] ?? '')));
        if ($endpoint === '') {
            json_error(400, 'missing_endpoint', 'Falta el endpoint a eliminar.');
        }
        push_unsubscribe($endpoint, $user === null ? null : (int) $user['id']);
        json_response(['ok' => true, 'unsubscribed' => true]);
    }

    if ($method === 'POST' && $path === '/admin/push/test') {
        $pushAdmin = require_role(['artist', 'superadmin']);
        $result = push_send_test((int) $pushAdmin['id']);
        json_response(['ok' => true] + $result);
    }

    // =========================================================================
    // F4 · Reseñas (envío público y moderación)
    // =========================================================================
    if ($method === 'POST' && $path === '/reviews') {
        $reviewUser = current_user();
        $review = review_create(json_input(), $reviewUser === null ? null : (int) $reviewUser['id']);
        json_response(['ok' => true, 'review' => $review], 201);
    }

    // ---------- POST /telemetry (público, validado y con rate-limit; F19) ----------
    if ($method === 'POST' && $path === '/telemetry') {
        $pulse = telemetry_ingest(json_input());
        json_response(['ok' => true] + $pulse);
    }

    // ---------- POST /events (anónimo: lote ligero de eventos, sin PII) ----------
    if ($method === 'POST' && $path === '/events') {
        $result = analytics_ingest(json_input());
        $status = !empty($result['rate_limited']) ? 429 : 200;
        json_response(['ok' => empty($result['rate_limited'])] + $result, $status);
    }

    if (count($segments) >= 2 && $segments[0] === 'admin' && $segments[1] === 'reviews') {
        $reviewReviewer = require_role(['artist', 'superadmin']);
        $reviewId = isset($segments[2]) && $segments[2] !== '' ? (int) $segments[2] : 0;
        $reviewAction = (string) ($segments[3] ?? '');

        if ($method === 'GET' && $reviewId === 0) {
            $status = (string) ($_GET['status'] ?? 'pending');
            $reviews = review_admin_list($status);
            json_response(['ok' => true, 'count' => count($reviews), 'reviews' => $reviews]);
        }

        if ($method === 'POST' && $reviewId > 0 && in_array($reviewAction, ['approve', 'reject'], true)) {
            $review = review_moderate($reviewId, $reviewAction, $reviewReviewer);
            json_response(['ok' => true, 'review' => $review]);
        }

        json_error(404, 'not_found', 'Ruta de moderación no encontrada.');
    }

    // =========================================================================
    // F2.5 · Colecciones (regiones) bajo Hiddenheads
    // =========================================================================
    if (count($segments) >= 2 && $segments[0] === 'admin' && $segments[1] === 'regions') {
        $editor = require_role(['artist', 'superadmin']);
        $regionId = isset($segments[2]) && $segments[2] !== '' ? (int) $segments[2] : 0;

        // GET /admin/regions
        if ($method === 'GET' && $regionId === 0) {
            json_response(['ok' => true, 'regions' => admin_regions_list()]);
        }

        // POST /admin/regions (colecciones nuevas bajo Hiddenheads nacen abiertas)
        if ($method === 'POST' && $regionId === 0) {
            $validated = validate_region_input(json_input());
            if ($validated['errors'] !== []) {
                json_validation_error($validated['errors']);
            }
            $v = $validated['values'];
            db_exec(
                'INSERT INTO regions (slug, name, chapter, subtitle, external_url, status, published)
                 VALUES (:slug, :name, :chapter, :subtitle, :external_url, :status, 1)',
                [
                    'slug' => $v['slug'],
                    'name' => $v['name'],
                    'chapter' => $v['chapter'],
                    'subtitle' => $v['subtitle'],
                    'external_url' => $v['external_url'],
                    'status' => $v['status'],
                ]
            );
            $newId = db_last_id();
            audit((int) $editor['id'], 'region.create', 'region', $newId);
            $rows = admin_regions_list();
            $created = null;
            foreach ($rows as $region) {
                if ($region['id'] === $newId) {
                    $created = $region;
                }
            }
            json_response(['ok' => true, 'region' => $created], 201);
        }

        // PUT /admin/regions/{id} (incluye abrir/cerrar colección)
        if ($method === 'PUT' && $regionId > 0) {
            $existing = db_one('SELECT * FROM regions WHERE id = :id LIMIT 1', ['id' => $regionId]);
            if ($existing === null) {
                json_error(404, 'not_found', 'No existe esa colección.');
            }
            $validated = validate_region_input(json_input(), $existing);
            if ($validated['errors'] !== []) {
                json_validation_error($validated['errors']);
            }
            $v = $validated['values'];
            db_exec(
                'UPDATE regions SET name = :name, chapter = :chapter, subtitle = :subtitle,
                    external_url = :external_url, status = :status WHERE id = :id',
                [
                    'name' => $v['name'],
                    'chapter' => $v['chapter'],
                    'subtitle' => $v['subtitle'],
                    'external_url' => $v['external_url'],
                    'status' => $v['status'],
                    'id' => $regionId,
                ]
            );
            audit((int) $editor['id'], 'region.update', 'region', $regionId);
            $rows = admin_regions_list();
            $updated = null;
            foreach ($rows as $region) {
                if ($region['id'] === $regionId) {
                    $updated = $region;
                }
            }
            json_response(['ok' => true, 'region' => $updated]);
        }

        json_error(404, 'not_found', 'Ruta de colecciones no encontrada.');
    }

    // =========================================================================
    // F2.5 · Propuestas de helpers
    // =========================================================================
    if ($method === 'POST' && $path === '/helper/proposals') {
        $proposer = require_role(['helper', 'artist', 'superadmin']);
        $contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
        $input = str_contains($contentType, 'multipart/form-data') ? $_POST : json_input();
        $proposal = proposal_create($proposer, $input, $_FILES);
        json_response(['ok' => true, 'proposal' => $proposal], 201);
    }

    if (count($segments) >= 2 && $segments[0] === 'admin' && $segments[1] === 'proposals') {
        $reviewer = require_role(['artist', 'superadmin']);
        $proposalId = isset($segments[2]) && $segments[2] !== '' ? (int) $segments[2] : 0;
        $action = (string) ($segments[3] ?? '');

        // GET /admin/proposals?status=pending|approved|rejected|all
        if ($method === 'GET' && $proposalId === 0) {
            $status = strtolower(trim((string) ($_GET['status'] ?? 'pending')));
            $sql = 'SELECT p.*, u.display_name AS author_name, u.email AS author_email,'
                . ' h.name AS head_name, h.slug AS head_slug, r.name AS region_name,'
                . ' r.slug AS region_slug, r.status AS region_status'
                . ' FROM head_proposals p'
                . ' JOIN users u ON u.id = p.proposed_by'
                . ' JOIN regions r ON r.id = p.region_id'
                . ' LEFT JOIN heads h ON h.id = p.head_id';
            $params = [];
            if (in_array($status, ['pending', 'approved', 'rejected'], true)) {
                $sql .= ' WHERE p.status = :status';
                $params['status'] = $status;
            }
            $sql .= ' ORDER BY p.created_at DESC, p.id DESC LIMIT 200';
            $rows = db_all($sql, $params);
            json_response([
                'ok' => true,
                'count' => count($rows),
                'proposals' => array_map('proposal_to_json', $rows),
            ]);
        }

        // POST /admin/proposals/{id}/approve | reject
        if ($method === 'POST' && $proposalId > 0 && in_array($action, ['approve', 'reject'], true)) {
            $proposal = proposal_review($proposalId, $action, $reviewer);
            json_response(['ok' => true, 'proposal' => $proposal]);
        }

        json_error(404, 'not_found', 'Ruta de propuestas no encontrada.');
    }

    // =========================================================================
    // F2.5 · Respaldo del archivo maestro
    // =========================================================================
    if ($method === 'GET' && $path === '/admin/export') {
        require_role(['artist', 'superadmin']);
        $format = strtolower(trim((string) ($_GET['format'] ?? 'csv')));
        if ($format === 'geojson') {
            export_geojson();
        }
        if ($format === 'csv') {
            export_csv();
        }
        json_error(422, 'invalid_format', 'Formato no válido: usa csv o geojson.');
    }

    // =========================================================================
    // F2 · Panel del artista (/api/admin/*)
    // =========================================================================
    // GET /admin/audit: últimos cambios (sólo artist/admin) para el panel.
    if ($method === 'GET' && $path === '/admin/audit') {
        require_role(['artist', 'superadmin']);
        $rows = db_all(
            'SELECT a.id, a.actor_id, a.action, a.entity, a.entity_id, a.created_at, u.email AS actor_email
               FROM audit_log a LEFT JOIN users u ON u.id = a.actor_id
              ORDER BY a.id DESC LIMIT 200'
        );
        json_response(['ok' => true, 'count' => count($rows), 'entries' => $rows]);
    }

    // ---------- GET /admin/stats (F19: solo superadmin; métricas reales) ----------
    if ($method === 'GET' && $path === '/admin/stats') {
        require_role(['superadmin']);
        $legacy = analytics_summary();
        $telemetry = telemetry_admin_stats();
        json_response(['ok' => true] + $telemetry + $legacy);
    }

    // =========================================================================
    // F19 · Gestión completa de usuarios (solo superadmin)
    // =========================================================================
    if (count($segments) >= 2 && $segments[0] === 'admin' && $segments[1] === 'users') {
        $superAdmin = require_role(['superadmin']);
        $actorId = (int) $superAdmin['id'];
        $targetUserId = isset($segments[2]) && $segments[2] !== '' ? (int) $segments[2] : 0;
        $userAction = (string) ($segments[3] ?? '');

        // GET /admin/users?query=&role=
        if ($method === 'GET' && $targetUserId === 0) {
            $data = admin_users_list(
                (string) ($_GET['query'] ?? $_GET['q'] ?? ''),
                (string) ($_GET['role'] ?? '')
            );
            json_response(['ok' => true] + $data);
        }

        // POST /admin/users (alta con rol de la jerarquía de 5)
        if ($method === 'POST' && $targetUserId === 0) {
            $created = admin_user_create(json_input(), $actorId);
            json_response(['ok' => true, 'user' => $created], 201);
        }

        // PATCH|POST /admin/users/{id}/role (y PATCH /admin/users/{id} con {role})
        if ($targetUserId > 0 && (($method === 'PATCH' && $userAction === '') || (($method === 'PATCH' || $method === 'POST') && $userAction === 'role'))) {
            $input = json_input();
            $updated = admin_user_set_role($targetUserId, $input['role'] ?? $input['new_role'] ?? null, $actorId);
            json_response(['ok' => true, 'user' => $updated]);
        }

        // DELETE /admin/users/{id} | DELETE|POST /admin/users/{id}/delete
        if ($targetUserId > 0 && (($method === 'DELETE' && ($userAction === '' || $userAction === 'delete'))
            || ($method === 'POST' && $userAction === 'delete'))) {
            json_response(admin_user_delete($targetUserId, $actorId));
        }

        json_error(404, 'not_found', 'Ruta de usuarios no encontrada.');
    }

    // ---------- GET /admin/settings (exclusivo superadmin) ----------
    if ($method === 'GET' && $path === '/admin/settings') {
        require_role(['superadmin']);
        json_response(['ok' => true, 'settings' => settings_all()]);
    }

    // ---------- PUT /admin/settings (exclusivo admin) ----------
    if ($method === 'PUT' && $path === '/admin/settings') {
        $settingsAdmin = require_role(['superadmin']);
        $input = json_input();
        $errors = [];
        $gate = null;
        $pilotCode = null;
        $features = null;
        if (array_key_exists('pilot_gate_enabled', $input)) {
            if (is_bool($input['pilot_gate_enabled'])) {
                $gate = $input['pilot_gate_enabled'];
            } else {
                $errors[] = ['field' => 'pilot_gate_enabled', 'message' => 'Debe ser booleano.'];
            }
        }
        if (array_key_exists('pilot_code', $input)) {
            $code = trim((string) $input['pilot_code']);
            if ($code === '' || strlen($code) > PILOT_CODE_MAX) {
                $errors[] = ['field' => 'pilot_code', 'message' => 'El código no puede estar vacío ni superar 64 caracteres.'];
            } else {
                $pilotCode = $code;
            }
        }
        if (array_key_exists('features', $input)) {
            if (!is_array($input['features'])) {
                $errors[] = ['field' => 'features', 'message' => 'features debe ser un objeto.'];
            } else {
                $features = settings_all()['features'];
                foreach (SETTINGS_FEATURE_KEYS as $featureKey) {
                    if (array_key_exists($featureKey, $input['features'])) {
                        $features[$featureKey] = (bool) $input['features'][$featureKey];
                    }
                }
            }
        }
        if ($errors !== []) {
            json_validation_error($errors);
        }
        $adminId = (int) $settingsAdmin['id'];
        if ($gate !== null) {
            settings_set('pilot_gate_enabled', $gate, $adminId);
        }
        if ($pilotCode !== null) {
            settings_set('pilot_code', $pilotCode, $adminId);
        }
        if ($features !== null) {
            settings_set('features', $features, $adminId);
        }
        audit($adminId, 'settings.update', 'app_settings', null);
        json_response(['ok' => true, 'settings' => settings_all(true)]);
    }

    if (count($segments) >= 2 && $segments[0] === 'admin' && $segments[1] === 'heads') {
        $editor = require_role(['artist', 'superadmin']);
        $editorId = (int) $editor['id'];
        $headId = isset($segments[2]) && $segments[2] !== '' ? (int) $segments[2] : 0;
        $action = (string) ($segments[3] ?? '');

        // ---------- GET /admin/heads (lista completa; las 4 sin coordenadas incluidas) ----------
        if ($method === 'GET' && $headId === 0 && $action === '') {
            $includeDeleted = filter_var($_GET['include_deleted'] ?? false, FILTER_VALIDATE_BOOLEAN);
            $sql = admin_head_sql();
            if (!$includeDeleted) {
                $sql .= ' WHERE h.deleted_at IS NULL';
            }
            $rows = db_all($sql . ' ORDER BY h.created_at DESC, h.id DESC');
            json_response(['ok' => true, 'count' => count($rows), 'heads' => array_map('admin_head_to_json', $rows)]);
        }

        // ---------- POST /admin/heads (crear; bloqueado en colecciones cerradas) ----------
        if ($method === 'POST' && $headId === 0 && $action === '') {
            $validated = validate_head_input(json_input());
            if ($validated['errors'] !== []) {
                json_validation_error($validated['errors']);
            }
            $v = $validated['values'];
            $regionStatus = region_status_by_id((int) $v['region_id']);
            if ($regionStatus === null) {
                json_error(422, 'invalid_region', 'La colección no existe.');
            }
            if ($regionStatus !== 'open') {
                json_error(
                    409,
                    'region_closed',
                    'La colección Jernhoder Flekkefjord está cerrada a obras nuevas: usa una colección abierta o corrige una obra existente con PUT.'
                );
            }
            db_exec(
                'INSERT INTO heads (region_id, serial, slug, name, zone, latitude, longitude, hint,
                    description, hint_en, story_en, published, publish_at, created_by)
                 VALUES (:region_id, :serial, :slug, :name, :zone, :latitude, :longitude, :hint,
                    :description, :hint_en, :story_en, :published, :publish_at, :created_by)',
                [
                    'region_id' => $v['region_id'],
                    'serial' => next_head_serial(),
                    'slug' => unique_head_slug($v['name']),
                    'name' => $v['name'],
                    'zone' => $v['zone'],
                    'latitude' => $v['latitude'],
                    'longitude' => $v['longitude'],
                    'hint' => $v['hint'] !== '' ? $v['hint'] : null,
                    'description' => $v['description'] !== '' ? $v['description'] : null,
                    'hint_en' => $v['hint_en'] !== '' ? $v['hint_en'] : null,
                    'story_en' => $v['story_en'] !== '' ? $v['story_en'] : null,
                    'published' => $v['published'] ? 1 : 0,
                    'publish_at' => $v['publish_at'],
                    'created_by' => $editorId,
                ]
            );
            $newId = db_last_id();
            db_exec('INSERT IGNORE INTO head_metrics (head_id) VALUES (:id)', ['id' => $newId]);
            audit($editorId, 'head.create', 'head', $newId);
            json_response(['ok' => true, 'head' => admin_head_to_json(admin_head_fetch($newId))], 201);
        }

        // A partir de aquí, la cabeza debe existir.
        if ($headId > 0) {
            $existing = admin_head_fetch($headId);
            if ($existing === null) {
                json_error(404, 'not_found', 'No existe ninguna cabeza con ese id.');
            }

            // ---------- PUT /admin/heads/{id} (editar; el slug no cambia) ----------
            if ($method === 'PUT' && $action === '') {
                $validated = validate_head_input(json_input(), $existing);
                if ($validated['errors'] !== []) {
                    json_validation_error($validated['errors']);
                }
                $v = $validated['values'];
                db_exec(
                    'UPDATE heads SET region_id = :region_id, name = :name, zone = :zone,
                        latitude = :latitude, longitude = :longitude, hint = :hint,
                        description = :description, hint_en = :hint_en, story_en = :story_en,
                        published = :published, publish_at = :publish_at
                     WHERE id = :id',
                    [
                        'region_id' => $v['region_id'],
                        'name' => $v['name'],
                        'zone' => $v['zone'],
                        'latitude' => $v['latitude'],
                        'longitude' => $v['longitude'],
                        'hint' => $v['hint'] !== '' ? $v['hint'] : null,
                        'description' => $v['description'] !== '' ? $v['description'] : null,
                        'hint_en' => $v['hint_en'] !== '' ? $v['hint_en'] : null,
                        'story_en' => $v['story_en'] !== '' ? $v['story_en'] : null,
                        'published' => $v['published'] ? 1 : 0,
                        'publish_at' => $v['publish_at'],
                        'id' => $headId,
                    ]
                );
                audit($editorId, 'head.update', 'head', $headId);
                json_response(['ok' => true, 'head' => admin_head_to_json(admin_head_fetch($headId))]);
            }

            // ---------- DELETE /admin/heads/{id} (soft delete) ----------
            if ($method === 'DELETE' && $action === '') {
                db_exec(
                    'UPDATE heads SET deleted_at = UTC_TIMESTAMP() WHERE id = :id AND deleted_at IS NULL',
                    ['id' => $headId]
                );
                audit($editorId, 'head.delete', 'head', $headId);
                json_response(['ok' => true, 'deleted' => true, 'soft' => true]);
            }

            // ---------- POST /admin/heads/{id}/publish (publicar ahora o programar) ----------
            if ($method === 'POST' && $action === 'publish') {
                $input = json_input();
                $published = array_key_exists('published', $input)
                    ? (bool) filter_var($input['published'], FILTER_VALIDATE_BOOLEAN)
                    : (bool) $existing['published'];
                $publishAt = $existing['publish_at'];
                if (array_key_exists('publish_at', $input)) {
                    if ($input['publish_at'] === null || $input['publish_at'] === '') {
                        $publishAt = null;
                    } else {
                        $publishAt = to_mysql_datetime($input['publish_at']);
                        if ($publishAt === null) {
                            json_validation_error([['field' => 'publish_at', 'message' => 'La fecha de publicación no es válida.']]);
                        }
                    }
                }
                db_exec(
                    'UPDATE heads SET published = :published, publish_at = :publish_at WHERE id = :id',
                    ['published' => $published ? 1 : 0, 'publish_at' => $publishAt, 'id' => $headId]
                );
                audit($editorId, 'head.publish', 'head', $headId);

                // «Varsle brukere»: push inmediato si la obra ya es pública y está vencida.
                $notify = array_key_exists('notify', $input)
                    ? (bool) filter_var($input['notify'], FILTER_VALIDATE_BOOLEAN)
                    : (array_key_exists('send_push', $input) && (bool) filter_var($input['send_push'], FILTER_VALIDATE_BOOLEAN));
                $notification = null;
                if ($notify && $published) {
                    $fresh = push_public_head_fetch($headId);
                    if ($fresh !== null) {
                        $notification = push_notify_head($fresh);
                        audit($editorId, 'head.notify', 'head', $headId);
                    }
                }
                json_response(['ok' => true, 'head' => admin_head_to_json(admin_head_fetch($headId)), 'notification' => $notification]);
            }

            // ---------- POST /admin/heads/{id}/photos (subir foto real) ----------
            if ($method === 'POST' && $action === 'photos') {
                $photo = save_head_photo($headId, $_FILES['photo'] ?? [], $editorId);
                json_response(['ok' => true, 'photo' => $photo, 'head' => admin_head_to_json(admin_head_fetch($headId))], 201);
            }

            // ---------- DELETE /admin/heads/{id}/photos (quitar foto principal) ----------
            if ($method === 'DELETE' && $action === 'photos') {
                db_exec('UPDATE heads SET image_path = NULL WHERE id = :id', ['id' => $headId]);
                audit($editorId, 'head.photo.remove', 'head', $headId);
                json_response(['ok' => true, 'head' => admin_head_to_json(admin_head_fetch($headId))]);
            }
        }

        json_error(404, 'not_found', 'Ruta de administración no encontrada.');
    }

    json_error(404, 'not_found', 'Ruta no encontrada: ' . $method . ' ' . $path);
} catch (RuntimeException $error) {
    error_log('[api] ' . $error->getMessage());
    json_error(503, 'db_unavailable', 'La base de datos no está disponible en este momento.', [
        'hint' => $config['env'] === 'local' ? $error->getMessage() : null,
    ]);
} catch (Throwable $error) {
    error_log('[api] unhandled: ' . $error->getMessage());
    json_error(500, 'server_error', 'Error interno del servidor.');
}
