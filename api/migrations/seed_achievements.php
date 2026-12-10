<?php
declare(strict_types=1);

/**
 * Seed idempotente de hitos sobrios (achievements).
 *
 *   php api/migrations/seed_achievements.php
 *
 * Centrados en la obra, sin rankings ni competición entre usuarios. Hace upsert
 * por `code`, así que se puede ejecutar tantas veces como haga falta sin
 * duplicar filas. Integrado en scripts/local-env.ps1 (Invoke-Seed).
 */

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "Este script solo se ejecuta por CLI.\n");
    exit(1);
}

require_once __DIR__ . '/../lib/config.php';
require_once __DIR__ . '/../lib/db.php';

// code, title, description, rule
$achievements = [
    ['first-find', 'Første hode', 'Du fant ditt første jernhode.', ['type' => 'found', 'count' => 1]],
    ['explorer-10', 'Utforsker', 'Ti jernhoder funnet.', ['type' => 'found', 'count' => 10]],
    ['region-flekkefjord', 'Flekkefjord komplett', 'Alle jernhodene i Flekkefjord funnet.', ['type' => 'region', 'region' => 'flekkefjord']],
    ['region-knaben', 'Knaben komplett', 'Alle jernhodene på Knaben funnet.', ['type' => 'region', 'region' => 'knaben']],
    ['region-aseral', 'Åseral komplett', 'Alle jernhodene i Åseral funnet.', ['type' => 'region', 'region' => 'aseral']],
    ['region-rodloper', 'Rødløper komplett', 'Alle jernhodene på Rødløper funnet.', ['type' => 'region', 'region' => 'rodloper']],
    ['found-50', 'Femti hoder', 'Femti jernhoder funnet.', ['type' => 'found', 'count' => 50]],
];

$upsert = 'INSERT INTO achievements (code, title, description, rule_json, active)
           VALUES (:code, :title, :description, :rule, 1)
           ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description),
             rule_json = VALUES(rule_json), active = 1';

foreach ($achievements as [$code, $title, $description, $rule]) {
    db_exec($upsert, [
        'code' => $code,
        'title' => $title,
        'description' => $description,
        'rule' => json_encode($rule, JSON_UNESCAPED_UNICODE),
    ]);
}

$row = db_one('SELECT COUNT(*) AS total FROM achievements');
fwrite(STDOUT, 'Hitos sembrados: ' . (int) ($row['total'] ?? 0) . "\n");
