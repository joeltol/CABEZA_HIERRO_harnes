<?php
declare(strict_types=1);

/**
 * F3 · Cron de publicación/notificación (cada 5 min en Domeneshop).
 *
 *   php bin/push-cron.php            # envía push real de las cabezas vencidas
 *   php bin/push-cron.php --mock     # simula el transporte (tests)
 *   php bin/push-cron.php --dry-run  # solo informa de lo que haría
 *
 * Procesa cabezas con `published = 1`, `deleted_at IS NULL`, coordenadas,
 * `publish_at <= UTC_TIMESTAMP()` y `notified_at IS NULL`; la deduplicación por
 * `push_log (head_id, subscription_id)` evita reenviar y `heads.notified_at`
 * cierra la cabeza.
 */

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "Este script solo se ejecuta por CLI.\n");
    exit(1);
}

$flags = array_slice($argv, 1);
$forceMock = in_array('--mock', $flags, true);
$dryRun = in_array('--dry-run', $flags, true);
if ($forceMock) {
    putenv('APP_PUSH_MOCK=1');
}

require_once __DIR__ . '/../api/lib/config.php';
require_once __DIR__ . '/../api/lib/db.php';
require_once __DIR__ . '/../api/lib/push.php';

try {
    $due = db_all(
        'SELECT id, name FROM heads
          WHERE published = 1 AND deleted_at IS NULL
            AND latitude IS NOT NULL AND longitude IS NOT NULL
            AND (publish_at IS NULL OR publish_at <= UTC_TIMESTAMP())
            AND notified_at IS NULL
          ORDER BY id ASC'
    );

    $report = [];
    foreach ($due as $head) {
        if ($dryRun) {
            $report[] = ['id' => (int) $head['id'], 'name' => (string) $head['name'], 'dry' => true];
            continue;
        }
        $result = push_notify_head($head);
        $report[] = ['id' => (int) $head['id'], 'name' => (string) $head['name']] + $result;
    }

    $payload = [
        'ok' => true,
        'due' => count($due),
        'mock' => wp_mock_enabled(),
        'dry_run' => $dryRun,
        'report' => $report,
        'time' => gmdate('c'),
    ];
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) . "\n";
    exit(0);
} catch (Throwable $error) {
    fwrite(STDERR, 'push-cron falló: ' . $error->getMessage() . "\n");
    exit(1);
}
