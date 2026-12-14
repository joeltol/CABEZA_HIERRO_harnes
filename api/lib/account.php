<?php
declare(strict_types=1);

/**
 * F1 · Cuentas, sincronización idempotente y traspaso anónimo web → app.
 *
 * Helpers de dominio consumidos por api/index.php. No responde por sí mismo.
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/roles.php';

/** Campos públicos de un usuario (nunca password_hash ni detalles de sesión). */
function public_user(array $u): array
{
    $role = (string) $u['role'];
    return [
        'id' => (int) $u['id'],
        'email' => (string) $u['email'],
        'display_name' => (string) $u['display_name'],
        'role' => $role,
        'capabilities' => role_capabilities($role),
        'locale' => (string) $u['locale'],
        'preferred_lang' => (string) ($u['preferred_lang'] ?? 'no'),
        'push_optin' => (bool) $u['push_optin'],
        'analytics_optin' => (bool) $u['analytics_optin'],
        'created_at' => (string) $u['created_at'],
    ];
}

/** ISO 8601 → DATETIME MySQL, o null si no se puede interpretar. */
function to_mysql_datetime(mixed $value): ?string
{
    if (!is_string($value) || trim($value) === '') {
        return null;
    }
    $ts = strtotime($value);
    if ($ts === false) {
        return null;
    }
    return gmdate('Y-m-d H:i:s', $ts);
}

/** id de una cabeza a partir de su slug (cache estático por petición). */
function head_id_by_slug(string $slug): ?int
{
    static $cache = [];
    $slug = strtolower(trim($slug));
    if ($slug === '') {
        return null;
    }
    if (array_key_exists($slug, $cache)) {
        return $cache[$slug];
    }
    $row = db_one('SELECT id FROM heads WHERE slug = :slug AND published = 1 LIMIT 1', ['slug' => $slug]);
    $id = $row === null ? null : (int) $row['id'];
    $cache[$slug] = $id;
    return $id;
}

function user_settings_get(int $userId): array
{
    $row = db_one('SELECT json_settings FROM user_settings WHERE user_id = :uid', ['uid' => $userId]);
    if ($row === null) {
        return [];
    }
    $decoded = json_decode((string) $row['json_settings'], true);
    return is_array($decoded) ? $decoded : [];
}

/**
 * Fusiona las preferencias entrantes sobre las guardadas y persiste el resultado.
 * Las claves entrantes ganan; las demás se conservan (sin pérdida).
 */
function user_settings_merge(int $userId, mixed $incoming): array
{
    $current = user_settings_get($userId);
    if (is_array($incoming)) {
        foreach ($incoming as $key => $value) {
            if (is_string($key) && $key !== '' && $value !== null) {
                $current[$key] = $value;
            }
        }
    }
    $json = json_encode($current, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    db_exec(
        'INSERT INTO user_settings (user_id, json_settings) VALUES (:uid, :json)
         ON DUPLICATE KEY UPDATE json_settings = VALUES(json_settings), updated_at = NOW()',
        ['uid' => $userId, 'json' => $json === false ? '{}' : $json]
    );
    return $current;
}

function user_counts(int $userId): array
{
    $visits = (int) (db_one('SELECT COUNT(*) AS c FROM visits WHERE user_id = :uid', ['uid' => $userId])['c'] ?? 0);
    $total = (int) (db_one('SELECT COUNT(*) AS c FROM heads WHERE published = 1')['c'] ?? 0);
    return ['found' => $visits, 'total' => $total];
}

/**
 * Merge de visitas sin pérdida: INSERT IGNORE sobre la clave única
 * (user_id, head_id). Nunca borra cabezas ya encontradas en servidor ni en
 * local, y nunca sobrescribe una fecha previa. Devuelve el estado unificado.
 */
function sync_merge_visits(int $userId, mixed $visits): array
{
    if (is_array($visits)) {
        foreach ($visits as $visit) {
            if (!is_array($visit)) {
                continue;
            }
            $slug = strtolower(trim((string) ($visit['head_slug'] ?? $visit['head_id'] ?? '')));
            $headId = head_id_by_slug($slug);
            if ($headId === null) {
                continue; // cabeza desconocida: se ignora, nunca se pierde una conocida
            }
            $source = (string) ($visit['source'] ?? 'manual');
            if (!in_array($source, ['qr', 'gps', 'manual'], true)) {
                $source = 'manual';
            }
            $foundAt = to_mysql_datetime($visit['found_at'] ?? null) ?? gmdate('Y-m-d H:i:s');
            db_exec(
                'INSERT IGNORE INTO visits (user_id, head_id, source, found_at)
                 VALUES (:uid, :hid, :src, :found)',
                ['uid' => $userId, 'hid' => $headId, 'src' => $source, 'found' => $foundAt]
            );
        }
    }

    return db_all(
        'SELECT h.slug AS head_slug, h.serial, h.name AS head_name, v.source, v.found_at
           FROM visits v
           JOIN heads h ON h.id = v.head_id
          WHERE v.user_id = :uid
          ORDER BY v.found_at ASC, v.id ASC',
        ['uid' => $userId]
    );
}

/**
 * Merge de bucketlist por client_id (o por título si no hay client_id).
 * Los items del servidor que no vienen en el envío se conservan.
 */
function sync_merge_bucketlist(int $userId, mixed $items): array
{
    if (is_array($items)) {
        foreach ($items as $item) {
            if (!is_array($item)) {
                continue;
            }
            $title = trim((string) ($item['title'] ?? ''));
            if ($title === '') {
                continue;
            }
            $title = substr($title, 0, 160);
            $clientId = trim((string) ($item['client_id'] ?? ''));
            $clientId = substr($clientId, 0, 64);
            $meta = substr(trim((string) ($item['meta'] ?? '')), 0, 160);
            $trailId = substr(trim((string) ($item['trail_id'] ?? '')), 0, 80);
            $done = (bool) ($item['done'] ?? false);
            $position = max(0, (int) ($item['position'] ?? 0));
            $headId = null;
            if (isset($item['head_slug']) && is_string($item['head_slug']) && $item['head_slug'] !== '') {
                $headId = head_id_by_slug($item['head_slug']);
            }

            if ($clientId !== '') {
                $existing = db_one(
                    'SELECT id FROM bucketlist WHERE user_id = :uid AND client_id = :cid LIMIT 1',
                    ['uid' => $userId, 'cid' => $clientId]
                );
                if ($existing !== null) {
                    db_exec(
                        'UPDATE bucketlist SET title = :t, head_id = :hid, meta = :meta, trail_id = :trail,
                           done = :done, position = :pos WHERE id = :id',
                        ['t' => $title, 'hid' => $headId, 'meta' => $meta, 'trail' => $trailId !== '' ? $trailId : null,
                         'done' => $done ? 1 : 0, 'pos' => $position, 'id' => (int) $existing['id']]
                    );
                    continue;
                }
                db_exec(
                    'INSERT INTO bucketlist (user_id, head_id, title, meta, trail_id, done, position, client_id)
                     VALUES (:uid, :hid, :t, :meta, :trail, :done, :pos, :cid)',
                    ['uid' => $userId, 'hid' => $headId, 't' => $title, 'meta' => $meta,
                     'trail' => $trailId !== '' ? $trailId : null, 'done' => $done ? 1 : 0, 'pos' => $position, 'cid' => $clientId]
                );
                continue;
            }

            // Sin client_id: clave natural por título, sólo para items anónimos.
            $existing = db_one(
                'SELECT id FROM bucketlist WHERE user_id = :uid AND title = :t AND client_id IS NULL LIMIT 1',
                ['uid' => $userId, 't' => $title]
            );
            if ($existing !== null) {
                db_exec(
                    'UPDATE bucketlist SET head_id = :hid, meta = :meta, trail_id = :trail, done = :done, position = :pos WHERE id = :id',
                    ['hid' => $headId, 'meta' => $meta, 'trail' => $trailId !== '' ? $trailId : null,
                     'done' => $done ? 1 : 0, 'pos' => $position, 'id' => (int) $existing['id']]
                );
            } else {
                db_exec(
                    'INSERT INTO bucketlist (user_id, head_id, title, meta, trail_id, done, position)
                     VALUES (:uid, :hid, :t, :meta, :trail, :done, :pos)',
                    ['uid' => $userId, 'hid' => $headId, 't' => $title, 'meta' => $meta,
                     'trail' => $trailId !== '' ? $trailId : null, 'done' => $done ? 1 : 0, 'pos' => $position]
                );
            }
        }
    }

    $rows = db_all(
        'SELECT id, client_id, head_id, title, meta, trail_id, done, position, created_at
           FROM bucketlist WHERE user_id = :uid ORDER BY position ASC, id ASC',
        ['uid' => $userId]
    );
    return array_map(static function (array $row): array {
        $row['done'] = (bool) $row['done'];
        $row['id'] = (int) $row['id'];
        $row['position'] = (int) $row['position'];
        return $row;
    }, $rows);
}

/**
 * Genera y guarda un código de traspaso de 6 caracteres alfanuméricos
 * (p. ej. FH4829, mostrado como FH-4829). TTL de 15 minutos y un solo uso.
 */
function transfer_code_create(mixed $payload, string $ipHash, ?int $userId = null): array
{
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin I/O/0/1 para evitar confusiones
    $max = strlen($alphabet) - 1;
    $pdo = db();

    for ($attempt = 0; $attempt < 10; $attempt++) {
        $code = '';
        for ($i = 0; $i < 6; $i++) {
            $code .= $alphabet[random_int(0, $max)];
        }
        $exists = db_one('SELECT code FROM transfer_codes WHERE code = :code', ['code' => $code]);
        if ($exists === null) {
            db_exec(
                'INSERT INTO transfer_codes (code, payload, ip_hash, user_id, expires_at)
                 VALUES (:code, :payload, :ip, :uid, NOW() + INTERVAL 15 MINUTE)',
                [
                    'code' => $code,
                    'payload' => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    'ip' => $ipHash,
                    'uid' => $userId,
                ]
            );
            return [
                'code' => $code,
                'display' => substr($code, 0, 2) . '-' . substr($code, 2),
                'expires_at' => gmdate('c', time() + TRANSFER_TTL_SECONDS),
            ];
        }
    }

    throw new RuntimeException('No se pudo generar un código de traspaso único.');
}

/**
 * Valida y consume un código de traspaso (un solo uso, con TTL). Devuelve el
 * payload o null si es inválido/expirado/usado.
 */
function transfer_code_claim(string $code): ?array
{
    $code = strtoupper(str_replace(['-', ' '], '', trim($code)));
    if (preg_match('/^[A-Z2-9]{6}$/', $code) !== 1) {
        return null;
    }

    // Consumo atómico: sólo marca como usado si aún no lo estaba y no expiró.
    $affected = db_exec(
        'UPDATE transfer_codes SET claimed = 1, claimed_at = NOW()
          WHERE code = :code AND claimed = 0 AND expires_at > NOW()',
        ['code' => $code]
    );
    if ($affected !== 1) {
        return null;
    }

    $row = db_one('SELECT payload FROM transfer_codes WHERE code = :code', ['code' => $code]);
    if ($row === null) {
        return null;
    }
    $payload = json_decode((string) $row['payload'], true);
    return is_array($payload) ? $payload : ['visits' => [], 'bucketlist' => []];
}

/** Limpieza de códigos de traspaso viejos (más de 24 h). */
function transfer_purge(): void
{
    db_exec('DELETE FROM transfer_codes WHERE expires_at < NOW() - INTERVAL 24 HOUR');
}
