<?php
declare(strict_types=1);

/**
 * F6 · Estadística anónima real (analytics_events + head_metrics de 001_init.sql).
 *
 * - Ingesta ligera de eventos anónimos (view_head, found_head, qr_scan,
 *   share_card, search_filter) con ip_hash (nunca IP en claro) y rate limit.
 * - Agregado por cabeza (`analytics_recompute`, lo usa bin/stats-cron.php).
 * - Resumen global real para el panel (GET /api/admin/stats).
 */

const ANALYTICS_EVENT_TYPES = ['view_head', 'found_head', 'qr_scan', 'share_card', 'search_filter'];
const ANALYTICS_MAX_BATCH = 20;
const ANALYTICS_RATE_WINDOW_MIN = 10;
const ANALYTICS_RATE_MAX = 120; // eventos por ip_hash y ventana

/** Normaliza y valida un uuid (o genera uno determinista por sesión). */
function analytics_session_uid(mixed $value): string
{
    $uid = is_string($value) ? strtolower(trim($value)) : '';
    if (preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/', $uid) === 1) {
        return $uid;
    }
    return uuid_v4();
}

/** uuid v4 sin dependencias. */
function uuid_v4(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
}

/** id de cabeza por slug (solo cabezas existentes). */
function analytics_head_id(string $slug): ?int
{
    $slug = strtolower(trim($slug));
    if ($slug === '') {
        return null;
    }
    $row = db_one('SELECT id FROM heads WHERE slug = :slug LIMIT 1', ['slug' => $slug]);
    return $row === null ? null : (int) $row['id'];
}

/**
 * Ingesta un lote de eventos anónimos.
 * Devuelve ['accepted' => N, 'ignored' => M, 'rate_limited' => bool].
 */
function analytics_ingest(mixed $input): array
{
    $data = is_array($input) ? $input : [];
    $events = $data['events'] ?? null;
    if (!is_array($events)) {
        json_error(422, 'validation_failed', 'Falta la lista de eventos.', ['field' => 'events']);
    }
    if (count($events) > ANALYTICS_MAX_BATCH) {
        $events = array_slice($events, 0, ANALYTICS_MAX_BATCH);
    }

    $ip = ip_hash();
    $row = db_one(
        'SELECT COUNT(*) AS total FROM analytics_events
          WHERE ip_hash = :ip AND created_at >= UTC_TIMESTAMP() - INTERVAL ' . ANALYTICS_RATE_WINDOW_MIN . ' MINUTE',
        ['ip' => $ip]
    );
    if ((int) ($row['total'] ?? 0) >= ANALYTICS_RATE_MAX) {
        return ['accepted' => 0, 'ignored' => count($events), 'rate_limited' => true];
    }

    $defaultSession = analytics_session_uid($data['session_token'] ?? null);
    $accepted = 0;
    $ignored = 0;
    foreach ($events as $event) {
        if (!is_array($event)) {
            $ignored += 1;
            continue;
        }
        $name = trim((string) ($event['event'] ?? ''));
        if (!in_array($name, ANALYTICS_EVENT_TYPES, true)) {
            $ignored += 1;
            continue;
        }
        $slug = strtolower(trim((string) ($event['head_slug'] ?? $event['head_id'] ?? '')));
        $headId = $slug !== '' ? analytics_head_id($slug) : null;
        $regionSlug = trim((string) ($event['region_slug'] ?? ''));
        if ($headId !== null && $regionSlug === '') {
            $region = db_one('SELECT r.slug FROM heads h JOIN regions r ON r.id = h.region_id WHERE h.id = :hid LIMIT 1', ['hid' => $headId]);
            $regionSlug = $region === null ? '' : (string) $region['slug'];
        }
        $props = is_array($event['props'] ?? null) ? $event['props'] : [];
        // Solo claves cortas y valores escalares: nunca PII.
        $cleanProps = [];
        foreach ($props as $key => $value) {
            if (!is_string($key) || strlen($key) > 40) {
                continue;
            }
            if (is_scalar($value)) {
                $cleanProps[$key] = is_string($value) ? substr($value, 0, 80) : $value;
            }
        }
        $sessionUid = analytics_session_uid($event['session_token'] ?? null) ?: $defaultSession;

        db_exec(
            'INSERT INTO analytics_events (session_uid, event, head_id, region_slug, props, ip_hash)
             VALUES (:uid, :event, :hid, :region, :props, :ip)',
            [
                'uid' => $sessionUid !== '' ? $sessionUid : $defaultSession,
                'event' => $name,
                'hid' => $headId,
                'region' => $regionSlug !== '' ? $regionSlug : null,
                'props' => json_encode($cleanProps, JSON_UNESCAPED_UNICODE),
                'ip' => $ip,
            ]
        );
        $accepted += 1;
    }

    return ['accepted' => $accepted, 'ignored' => $ignored, 'rate_limited' => false];
}

/**
 * Recalcula `head_metrics` desde analytics_events + visits + reviews_agg.
 * Devuelve el número de cabezas actualizadas y el instante del cálculo.
 */
function analytics_recompute(): array
{
    $events = db_all(
        'SELECT head_id, event, COUNT(*) AS total FROM analytics_events
          WHERE head_id IS NOT NULL GROUP BY head_id, event'
    );
    $metrics = [];
    foreach ($events as $row) {
        $headId = (int) $row['head_id'];
        if (!isset($metrics[$headId])) {
            $metrics[$headId] = ['views' => 0, 'shares' => 0, 'qr' => 0];
        }
        $total = (int) $row['total'];
        switch ((string) $row['event']) {
            case 'view_head': $metrics[$headId]['views'] += $total; break;
            case 'share_card': $metrics[$headId]['shares'] += $total; break;
            case 'qr_scan': $metrics[$headId]['qr'] += $total; break;
        }
    }
    $found = db_all('SELECT head_id, COUNT(*) AS total FROM visits GROUP BY head_id');
    foreach ($found as $row) {
        $headId = (int) $row['head_id'];
        if (!isset($metrics[$headId])) {
            $metrics[$headId] = ['views' => 0, 'shares' => 0, 'qr' => 0];
        }
        $metrics[$headId]['found'] = (int) $row['total'];
    }
    $reviews = db_all('SELECT head_id, count_approved, avg_rating FROM reviews_agg');
    foreach ($reviews as $row) {
        $headId = (int) $row['head_id'];
        if (!isset($metrics[$headId])) {
            $metrics[$headId] = ['views' => 0, 'shares' => 0, 'qr' => 0];
        }
        $metrics[$headId]['reviews'] = (int) $row['count_approved'];
        $metrics[$headId]['avg'] = (float) $row['avg_rating'];
    }

    $updated = 0;
    foreach ($metrics as $headId => $m) {
        $views = $m['views'] ?? 0;
        $foundCount = $m['found'] ?? 0;
        // La conversión puede pasar de 100 % (hallazgos sin vista registrada):
        // se acota al máximo de DECIMAL(7,2) para no romper el upsert.
        $conversion = $views > 0 ? min(99999.99, round($foundCount / $views * 100, 2)) : 0.0;
        db_exec(
            'INSERT INTO head_metrics (head_id, views, found_count, shares, reviews_count, qr_scans, avg_rating, conversion_rate, updated_at)
             VALUES (:hid, :views, :found, :shares, :reviews, :qr, :avg, :conv, UTC_TIMESTAMP())
             ON DUPLICATE KEY UPDATE views = VALUES(views), found_count = VALUES(found_count),
               shares = VALUES(shares), reviews_count = VALUES(reviews_count), qr_scans = VALUES(qr_scans),
               avg_rating = VALUES(avg_rating), conversion_rate = VALUES(conversion_rate),
               updated_at = UTC_TIMESTAMP()',
            [
                'hid' => (int) $headId,
                'views' => $views,
                'found' => $foundCount,
                'shares' => $m['shares'] ?? 0,
                'reviews' => $m['reviews'] ?? 0,
                'qr' => $m['qr'] ?? 0,
                'avg' => $m['avg'] ?? 0,
                'conv' => $conversion,
            ]
        );
        $updated += 1;
    }
    // Cabezas sin actividad: métricas a cero (idempotente).
    db_exec(
        'INSERT IGNORE INTO head_metrics (head_id, views, found_count, shares, reviews_count, qr_scans, avg_rating, conversion_rate)
         SELECT h.id, 0, 0, 0, 0, 0, 0, 0 FROM heads h WHERE h.deleted_at IS NULL'
    );

    return ['heads_updated' => $updated, 'computed_at' => gmdate('c')];
}

/** Resumen global real del panel (recalcula head_metrics al pedirlo). */
function analytics_summary(): array
{
    $recompute = analytics_recompute();

    $totalFound = db_one('SELECT COUNT(*) AS total FROM visits');
    $users = db_one('SELECT COUNT(*) AS total FROM users WHERE deleted_at IS NULL');
    $push = db_one('SELECT COUNT(*) AS total FROM push_subscriptions WHERE enabled = 1');
    $pending = db_one(
        'SELECT COUNT(*) AS total FROM heads
          WHERE published = 1 AND deleted_at IS NULL
            AND (latitude IS NULL OR longitude IS NULL)'
    );
    $heads = db_one('SELECT COUNT(*) AS total FROM heads WHERE published = 1 AND deleted_at IS NULL');
    $events = db_one('SELECT COUNT(*) AS total FROM analytics_events');
    $views = db_one('SELECT COALESCE(SUM(views), 0) AS total FROM head_metrics');

    $topVisited = db_all(
        'SELECT h.slug, h.name, r.name AS region_name, m.views, m.found_count, m.qr_scans
           FROM head_metrics m JOIN heads h ON h.id = m.head_id
           JOIN regions r ON r.id = h.region_id
          WHERE h.deleted_at IS NULL
          ORDER BY m.views DESC, m.found_count DESC LIMIT 8'
    );
    $topFound = db_all(
        'SELECT h.slug, h.name, r.name AS region_name, m.found_count, m.views, m.conversion_rate
           FROM head_metrics m JOIN heads h ON h.id = m.head_id
           JOIN regions r ON r.id = h.region_id
          WHERE h.deleted_at IS NULL
          ORDER BY m.found_count DESC, m.views DESC LIMIT 8'
    );

    return [
        'recompute' => $recompute,
        'totals' => [
            'found' => (int) ($totalFound['total'] ?? 0),
            'users' => (int) ($users['total'] ?? 0),
            'push_active' => (int) ($push['total'] ?? 0),
            'pending_coords' => (int) ($pending['total'] ?? 0),
            'published_heads' => (int) ($heads['total'] ?? 0),
            'events' => (int) ($events['total'] ?? 0),
            'views' => (int) ($views['total'] ?? 0),
        ],
        'top_visited' => $topVisited,
        'top_found' => $topFound,
    ];
}
