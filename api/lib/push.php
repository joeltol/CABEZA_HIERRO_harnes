<?php
declare(strict_types=1);

/**
 * F3 · Suscripciones Web Push, envío con deduplicación y limpieza 404/410.
 *
 * Se apoya en webpush.php (transporte VAPID/aes128gcm) y en las tablas
 * `push_subscriptions`, `push_log` y `consents`.
 */

require_once __DIR__ . '/webpush.php';

/** Valida y guarda/actualiza una suscripción; registra consentimiento. */
function push_subscribe(mixed $input, ?int $userId): array
{
    $data = is_array($input) ? $input : [];
    $endpoint = trim((string) ($data['endpoint'] ?? ''));
    $keys = is_array($data['keys'] ?? null) ? $data['keys'] : [];
    $p256dh = trim((string) ($keys['p256dh'] ?? ''));
    $auth = trim((string) ($keys['auth'] ?? ''));

    $errors = [];
    if ($endpoint === '' || !filter_var($endpoint, FILTER_VALIDATE_URL) || !str_starts_with($endpoint, 'https://')) {
        $errors[] = ['field' => 'endpoint', 'message' => 'Endpoint de push no válido.'];
    }
    if (strlen($p256dh) < 40 || wp_b64url_decode($p256dh) === '') {
        $errors[] = ['field' => 'keys.p256dh', 'message' => 'Clave p256dh no válida.'];
    }
    if (strlen($auth) < 16 || wp_b64url_decode($auth) === '') {
        $errors[] = ['field' => 'keys.auth', 'message' => 'Clave auth no válida.'];
    }
    if ($errors !== []) {
        json_validation_error($errors);
    }

    $userAgent = substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255);
    $existing = db_one('SELECT id FROM push_subscriptions WHERE endpoint = :endpoint LIMIT 1', ['endpoint' => $endpoint]);
    if ($existing !== null) {
        db_exec(
            'UPDATE push_subscriptions SET p256dh = :p256dh, auth = :auth, enabled = 1,
                user_id = COALESCE(:uid, user_id), user_agent = :ua, last_seen_at = UTC_TIMESTAMP()
              WHERE id = :id',
            ['p256dh' => $p256dh, 'auth' => $auth, 'uid' => $userId, 'ua' => $userAgent, 'id' => (int) $existing['id']]
        );
        $subscriptionId = (int) $existing['id'];
    } else {
        db_exec(
            'INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
             VALUES (:uid, :endpoint, :p256dh, :auth, :ua)',
            ['uid' => $userId, 'endpoint' => $endpoint, 'p256dh' => $p256dh, 'auth' => $auth, 'ua' => $userAgent]
        );
        $subscriptionId = db_last_id();
    }

    db_exec(
        "INSERT INTO consents (user_id, purpose, version, granted, ip_hash)
         VALUES (:uid, 'push', '1.0', 1, :ip)",
        ['uid' => $userId, 'ip' => ip_hash()]
    );

    return ['id' => $subscriptionId, 'endpoint' => $endpoint];
}

/** Elimina una suscripción por endpoint (del usuario o anónima). */
function push_unsubscribe(string $endpoint, ?int $userId): bool
{
    $endpoint = trim($endpoint);
    if ($endpoint === '') {
        return false;
    }
    $sql = 'DELETE FROM push_subscriptions WHERE endpoint = :endpoint';
    $params = ['endpoint' => $endpoint];
    if ($userId !== null) {
        $sql .= ' AND (user_id IS NULL OR user_id = :uid)';
        $params['uid'] = $userId;
    }
    db_exec($sql, $params);
    db_exec(
        "INSERT INTO consents (user_id, purpose, version, granted, ip_hash)
         VALUES (:uid, 'push', '1.0', 0, :ip)",
        ['uid' => $userId, 'ip' => ip_hash()]
    );
    return true;
}

function push_payload(string $title, string $body, string $url, ?int $headId = null): array
{
    return [
        'title' => $title,
        'body' => $body,
        'url' => $url,
        'tag' => $headId !== null ? 'head-' . $headId : 'jernhoder',
    ];
}

/** Envía a una suscripción, registra en push_log y limpia 404/410. */
function push_deliver(array $subscription, array $payload, ?int $headId, bool $dedupe = false): array
{
    $subId = (int) $subscription['id'];
    if ($dedupe && $headId !== null) {
        $already = db_one(
            'SELECT id FROM push_log WHERE head_id = :hid AND subscription_id = :sid LIMIT 1',
            ['hid' => $headId, 'sid' => $subId]
        );
        if ($already !== null) {
            return ['ok' => true, 'status' => 0, 'skipped' => true];
        }
    }

    $result = wp_send((string) $subscription['endpoint'], (string) $subscription['p256dh'], (string) $subscription['auth'], $payload);
    $status = (int) $result['status'];

    db_exec(
        'INSERT IGNORE INTO push_log (subscription_id, head_id, title, http_status, error)
         VALUES (:sid, :hid, :title, :status, :error)',
        [
            'sid' => $subId,
            'hid' => $headId,
            'title' => substr((string) ($payload['title'] ?? 'Jernhoder'), 0, 160),
            'status' => $status,
            'error' => $result['error'] !== null ? substr((string) $result['error'], 0, 255) : null,
        ]
    );

    if (!$result['ok'] && in_array($status, [404, 410], true)) {
        db_exec('DELETE FROM push_subscriptions WHERE id = :id', ['id' => $subId]);
        return ['ok' => false, 'status' => $status, 'removed' => true];
    }
    return ['ok' => (bool) $result['ok'], 'status' => $status, 'removed' => false];
}

/** Notifica una cabeza a todas las suscripciones (con dedup por push_log). */
function push_notify_head(array $head): array
{
    $headId = (int) $head['id'];
    $name = (string) ($head['name'] ?? 'Nytt verk');
    $payload = push_payload('Nytt jernhode: ' . $name, 'Et nytt verk er publisert. Åpne hodejakten for å se det.', './app.html', $headId);

    $subs = db_all('SELECT * FROM push_subscriptions WHERE enabled = 1');
    $sent = 0;
    $failed = 0;
    $removed = 0;
    foreach ($subs as $sub) {
        $outcome = push_deliver($sub, $payload, $headId, true);
        if (!empty($outcome['skipped'])) {
            continue;
        }
        if ($outcome['ok']) {
            $sent++;
        } else {
            $failed++;
            if (!empty($outcome['removed'])) {
                $removed++;
            }
        }
    }

    // Sin fallos (o sin suscriptores) la cabeza queda marcada como notificada.
    if ($failed === 0) {
        db_exec('UPDATE heads SET notified_at = UTC_TIMESTAMP() WHERE id = :id AND notified_at IS NULL', ['id' => $headId]);
    }

    return ['subscribers' => count($subs), 'sent' => $sent, 'failed' => $failed, 'removed' => $removed, 'mock' => wp_mock_enabled()];
}

/** Envía un test a todas las suscripciones habilitadas. */
function push_send_test(?int $userId = null): array
{
    $sql = 'SELECT * FROM push_subscriptions WHERE enabled = 1';
    $params = [];
    if ($userId !== null) {
        $sql .= ' AND (user_id = :uid OR user_id IS NULL)';
        $params['uid'] = $userId;
    }
    $subs = db_all($sql, $params);
    if ($subs === [] && $userId !== null) {
        $subs = db_all('SELECT * FROM push_subscriptions WHERE enabled = 1');
    }
    $payload = push_payload('Testvarsel fra Jernhoder', 'Web Push funciona. Dette er et testvarsel fra panelet.', './app.html');
    $sent = 0;
    $failed = 0;
    $removed = 0;
    foreach ($subs as $sub) {
        $outcome = push_deliver($sub, $payload, null, false);
        if ($outcome['ok']) {
            $sent++;
        } else {
            $failed++;
            if (!empty($outcome['removed'])) {
                $removed++;
            }
        }
    }
    return ['subscribers' => count($subs), 'sent' => $sent, 'failed' => $failed, 'removed' => $removed, 'mock' => wp_mock_enabled()];
}

/** Cabeza incluida en el archivo público (publicada, con coords, no borrada). */
function push_public_head_fetch(int $headId): ?array
{
    return db_one(
        'SELECT h.* FROM heads h WHERE h.id = :id AND h.published = 1 AND h.deleted_at IS NULL
           AND h.latitude IS NOT NULL AND h.longitude IS NOT NULL
           AND (h.publish_at IS NULL OR h.publish_at <= UTC_TIMESTAMP()) LIMIT 1',
        ['id' => $headId]
    );
}
