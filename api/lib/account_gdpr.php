<?php
declare(strict_types=1);

/**
 * F19-b · Autoservicio GDPR: exportar todos mis datos y cerrar cuenta.
 *
 * - GET  /api/account/export  → descarga JSON jernhoder-data-YYYY-MM-DD.json
 *   con perfil, hallazgos, valoraciones, lista de deseos, consentimientos,
 *   dispositivos vinculados y ajustes. Nunca incluye hashes de contraseña,
 *   selectores de sesión, tokens ni hashes de IP.
 * - DELETE|POST /api/account/delete → confirmación explícita (contraseña actual;
 *   o `confirm: true` en cuentas sin contraseña local) y el mismo borrado
 *   atómico en cascada que el panel, con anonimización de autoría en fotos y
 *   evento técnico anónimo `account.self_delete` (sin nombre, email ni id).
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/roles.php';
require_once __DIR__ . '/users_admin.php';

/** Perfil público del usuario en el export (sin secretos). */
function account_export_profile(array $user): array
{
    return [
        'id' => (int) $user['id'],
        'name' => (string) $user['display_name'],
        'email' => (string) $user['email'],
        'role' => (string) $user['role'],
        'created_at' => (string) $user['created_at'],
        'last_seen_at' => $user['last_seen_at'] !== null ? (string) $user['last_seen_at'] : null,
    ];
}

/**
 * Construye el JSON completo de datos personales del usuario.
 *
 * @return array<string, mixed>
 */
function account_export_payload(int $userId): array
{
    $user = db_one(
        'SELECT id, display_name, email, role, locale, preferred_lang, push_optin, analytics_optin, created_at,
                COALESCE(last_seen_at, (SELECT MAX(last_seen_at) FROM sessions WHERE user_id = users.id)) AS last_seen_at
           FROM users WHERE id = :id AND deleted_at IS NULL LIMIT 1',
        ['id' => $userId]
    );
    if ($user === null) {
        json_error(404, 'not_found', 'No existe la cuenta.');
    }

    $visits = db_all(
        'SELECT v.head_id, h.slug AS head_slug, h.serial, h.name AS head_name, h.zone, v.source, v.found_at
           FROM visits v JOIN heads h ON h.id = v.head_id
          WHERE v.user_id = :uid ORDER BY v.found_at ASC, v.id ASC',
        ['uid' => $userId]
    );
    $visits = array_map(static function (array $row): array {
        $row['head_id'] = (int) $row['head_id'];
        $row['serial'] = (int) $row['serial'];
        return $row;
    }, $visits);

    $reviews = db_all(
        'SELECT r.id, r.head_id, h.slug AS head_slug, h.name AS head_name, r.rating,
                r.rating_area, r.rating_difficulty, r.rating_accessibility, r.rating_distance,
                r.note, r.status, r.moderated_at, r.created_at
           FROM reviews r JOIN heads h ON h.id = r.head_id
          WHERE r.user_id = :uid ORDER BY r.created_at ASC, r.id ASC',
        ['uid' => $userId]
    );
    $reviews = array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'head_id' => (int) $row['head_id'],
            'head_slug' => (string) $row['head_slug'],
            'head_name' => (string) $row['head_name'],
            'rating' => $row['rating'] === null ? null : (int) $row['rating'],
            'ratings' => [
                'area' => $row['rating_area'] === null ? null : (int) $row['rating_area'],
                'difficulty' => $row['rating_difficulty'] === null ? null : (int) $row['rating_difficulty'],
                'accessibility' => $row['rating_accessibility'] === null ? null : (int) $row['rating_accessibility'],
                'distance' => $row['rating_distance'] === null ? null : (int) $row['rating_distance'],
            ],
            'note' => $row['note'],
            'status' => (string) $row['status'],
            'moderated_at' => $row['moderated_at'],
            'created_at' => (string) $row['created_at'],
        ];
    }, $reviews);

    $bucketlist = db_all(
        'SELECT b.id, b.client_id, b.head_id, h.slug AS head_slug, h.name AS head_name,
                b.title, b.meta, b.trail_id, b.done, b.position, b.created_at
           FROM bucketlist b LEFT JOIN heads h ON h.id = b.head_id
          WHERE b.user_id = :uid ORDER BY b.position ASC, b.id ASC',
        ['uid' => $userId]
    );
    $bucketlist = array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'client_id' => $row['client_id'],
            'head_id' => $row['head_id'] === null ? null : (int) $row['head_id'],
            'head_slug' => $row['head_slug'],
            'head_name' => $row['head_name'],
            'title' => (string) $row['title'],
            'meta' => $row['meta'],
            'trail_id' => $row['trail_id'],
            'done' => (bool) $row['done'],
            'position' => (int) $row['position'],
            'created_at' => (string) $row['created_at'],
        ];
    }, $bucketlist);

    $consents = db_all(
        'SELECT purpose, version, granted, recorded_at FROM consents
          WHERE user_id = :uid ORDER BY recorded_at ASC, id ASC',
        ['uid' => $userId]
    );
    $consents = array_map(static function (array $row): array {
        return [
            'purpose' => (string) $row['purpose'],
            'version' => (string) $row['version'],
            'granted' => (bool) $row['granted'],
            'recorded_at' => (string) $row['recorded_at'],
        ];
    }, $consents);

    $devices = db_all(
        'SELECT device_id, mode, installed_at, first_seen_at, last_seen_at, total_active_seconds
           FROM client_devices WHERE user_id = :uid ORDER BY first_seen_at ASC, id ASC',
        ['uid' => $userId]
    );
    $devices = array_map(static function (array $row): array {
        return [
            'device_id' => (string) $row['device_id'],
            'mode' => (string) $row['mode'],
            'installed_at' => $row['installed_at'],
            'first_seen_at' => (string) $row['first_seen_at'],
            'last_seen_at' => (string) $row['last_seen_at'],
            'total_active_seconds' => (int) $row['total_active_seconds'],
        ];
    }, $devices);

    return [
        'exported_at' => gmdate('c'),
        'format' => 'jernhoder-gdpr-v1',
        'user' => account_export_profile($user),
        'profile' => [
            'locale' => (string) $user['locale'],
            'preferred_lang' => (string) ($user['preferred_lang'] ?? 'no'),
            'push_optin' => (bool) $user['push_optin'],
            'analytics_optin' => (bool) $user['analytics_optin'],
        ],
        'visits' => $visits,
        'reviews' => $reviews,
        'bucketlist' => $bucketlist,
        'consents' => $consents,
        'devices' => $devices,
        'settings' => user_settings_get($userId),
    ];
}

/**
 * Cierra la cuenta del propio usuario. Misma cascada que el panel + anonimiza
 * autoría de fotos. Bloquea al último superadmin activo (409 last_superadmin).
 *
 * @param array<string, mixed> $user usuario de la sesión actual
 * @param array<string, mixed> $input { password } o { confirm: true }
 * @return array<string, mixed>
 */
function account_self_delete(array $user, array $input): array
{
    $fresh = db_one('SELECT * FROM users WHERE id = :id AND deleted_at IS NULL LIMIT 1', ['id' => (int) $user['id']]);
    if ($fresh === null || (int) $fresh['id'] !== (int) $user['id']) {
        json_error(401, 'unauthorized', 'La sesión ya no es válida.');
    }
    if ((string) $fresh['role'] === ROLE_SUPERADMIN && admin_active_superadmin_count() <= 1) {
        json_error(409, 'last_superadmin', 'No se puede borrar al último superadmin activo.');
    }

    $localHash = trim((string) ($fresh['password_hash'] ?? ''));
    $password = is_string($input['password'] ?? null) ? (string) $input['password'] : '';
    $confirmed = filter_var($input['confirm'] ?? false, FILTER_VALIDATE_BOOLEAN);
    if ($localHash !== '') {
        if ($password === '' || !password_verify($password, $localHash)) {
            json_error(
                403,
                'invalid_confirmation',
                'Confirma el cierre con tu contraseña actual.',
                ['field' => 'password']
            );
        }
    } elseif (!$confirmed) {
        json_error(
            403,
            'invalid_confirmation',
            'Confirma explícitamente el cierre de la cuenta.',
            ['field' => 'confirm']
        );
    }

    $result = user_delete_cascade((int) $fresh['id'], (string) $fresh['email'], null, true);
    return ['ok' => true, 'deleted' => $result['deleted'], 'cascaded' => $result['cascaded']];
}
