<?php
declare(strict_types=1);

/**
 * F8 · Copia de seguridad portable para Domeneshop.
 *
 *   php bin/backup-cron.php [--dry-run]
 *
 * Genera un volcado SQL comprimido (gzencode) de todas las tablas con PDO, sin
 * depender de `mysqldump`, y rota los últimos 14 backups. Destino: `backups/`
 * en la raíz del proyecto (ignorado por git y protegido por .htaccess).
 */

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "Este script solo se ejecuta por CLI.\n");
    exit(1);
}

require_once __DIR__ . '/../api/lib/config.php';
require_once __DIR__ . '/../api/lib/db.php';

const BACKUP_KEEP = 14;

$dryRun = in_array('--dry-run', $argv ?? [], true);
$backupDir = dirname(__DIR__) . '/backups';
$pdo = db();

$tables = array_map(
    static fn (array $row): string => (string) array_values($row)[0],
    db_all('SHOW TABLES')
);
sort($tables);

$sql = "-- Jernhoder · volcado de seguridad\n";
$sql .= '-- Generado: ' . gmdate('c') . "\n";
$sql .= "SET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS=0;\n";

$stats = [];
$totalRows = 0;
foreach ($tables as $table) {
    $rows = db_all('SELECT * FROM `' . str_replace('`', '', $table) . '`');
    $stats[$table] = count($rows);
    $totalRows += count($rows);
    if ($rows === []) {
        continue;
    }
    $columns = array_keys($rows[0]);
    $columnSql = implode(',', array_map(static fn (string $column): string => '`' . $column . '`', $columns));
    $sql .= "\n-- " . $table . "\n";
    foreach ($rows as $row) {
        $values = [];
        foreach ($columns as $column) {
            $value = $row[$column] ?? null;
            $values[] = $value === null ? 'NULL' : $pdo->quote((string) $value);
        }
        $sql .= 'INSERT INTO `' . str_replace('`', '', $table) . '` (' . $columnSql . ') VALUES (' . implode(',', $values) . ");\n";
    }
}
$sql .= "\nSET FOREIGN_KEY_CHECKS=1;\n";

$payload = gzencode($sql, 9);
$report = [
    'ok' => true,
    'dry_run' => $dryRun,
    'tables' => count($tables),
    'rows' => $totalRows,
    'sql_bytes' => strlen($sql),
    'gz_bytes' => $payload === false ? 0 : strlen($payload),
];

if (!$dryRun) {
    if (!is_dir($backupDir) && !mkdir($backupDir, 0775, true) && !is_dir($backupDir)) {
        fwrite(STDERR, "No puedo crear la carpeta de backups: {$backupDir}\n");
        exit(1);
    }
    $file = $backupDir . '/jernhoder-' . gmdate('Ymd-His') . '.sql.gz';
    if (file_put_contents($file, $payload) === false) {
        fwrite(STDERR, "No puedo escribir el backup: {$file}\n");
        exit(1);
    }
    $report['file'] = $file;
    $report['gz_bytes'] = (int) filesize($file);

    // Rotación: mantiene los últimos BACKUP_KEEP backups.
    $files = glob($backupDir . '/jernhoder-*.sql.gz') ?: [];
    rsort($files);
    $removed = 0;
    foreach (array_slice($files, BACKUP_KEEP) as $old) {
        if (@unlink($old)) {
            $removed += 1;
        }
    }
    $report['kept'] = min(count($files), BACKUP_KEEP);
    $report['removed'] = $removed;
}

fwrite(STDOUT, json_encode($report, JSON_UNESCAPED_UNICODE) . "\n");
