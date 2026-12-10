<?php
declare(strict_types=1);

/**
 * F6 · Cron portable para Domeneshop: agrega analytics_events + visits +
 * reviews_agg en head_metrics (vistas, hallazgos, ratio de conversión, QR scans
 * y valoración media por cabeza).
 *
 *   php bin/stats-cron.php [--dry-run]
 *
 * Sin dependencias externas; pensado para ejecutarse cada 15 min desde cron.
 */

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "Este script solo se ejecuta por CLI.\n");
    exit(1);
}

require_once __DIR__ . '/../api/lib/config.php';
require_once __DIR__ . '/../api/lib/db.php';
require_once __DIR__ . '/../api/lib/analytics.php';

$dryRun = in_array('--dry-run', $argv ?? [], true);
if ($dryRun) {
    $events = db_one('SELECT COUNT(*) AS total FROM analytics_events');
    $metrics = db_one('SELECT COUNT(*) AS total FROM head_metrics');
    fwrite(STDOUT, json_encode([
        'ok' => true,
        'dry_run' => true,
        'events' => (int) ($events['total'] ?? 0),
        'head_metrics' => (int) ($metrics['total'] ?? 0),
    ], JSON_UNESCAPED_UNICODE) . "\n");
    exit(0);
}

$result = analytics_recompute();
fwrite(STDOUT, json_encode(['ok' => true] + $result, JSON_UNESCAPED_UNICODE) . "\n");
