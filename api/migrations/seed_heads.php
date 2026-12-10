<?php
declare(strict_types=1);

/**
 * Seed idempotente: carga las cabezas reales del catálogo del repo en MySQL.
 *
 *   php api/migrations/seed_heads.php
 *
 * Fuente: data/jernhoder-verified.json (103 cabezas publicadas + 7 preview que
 * no se siembran como publicadas). Se puede ejecutar tantas veces como haga
 * falta: actualiza nombre/zona/coordenadas por slug sin duplicar filas.
 */

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "Este script solo se ejecuta por CLI.\n");
    exit(1);
}

require_once __DIR__ . '/../lib/config.php';
require_once __DIR__ . '/../lib/db.php';

$projectDir = dirname(__DIR__, 2);
$catalogPath = $projectDir . '/data/jernhoder-verified.json';
if (!is_file($catalogPath)) {
    fwrite(STDERR, "No encuentro el catálogo: {$catalogPath}\n");
    exit(1);
}

$catalog = json_decode((string) file_get_contents($catalogPath), true);
if (!is_array($catalog) || !isset($catalog['points']) || !is_array($catalog['points'])) {
    fwrite(STDERR, "Catálogo con formato inesperado.\n");
    exit(1);
}

$regions = [
    // slug, name, chapter, subtitle, external_url, status (F2.5: koleksjoner)
    ['flekkefjord', 'Flekkefjord', 'flekkefjord', 'Jernhoder · Christian Sunde', null, 'closed'],
    ['knaben', 'Knaben', 'knaben', 'Kvinesdal · Knabeheia og gruvehistorie', 'https://dqrsocial.com/visitknaben/hodejakt.html', 'open'],
    ['aseral', 'Åseral', 'aseral', 'Fjell og seterdaler', 'https://dqrsocial.com/visitaseral/hodejakt.html', 'open'],
    ['rodloper', 'Rødløper', 'rodloper', 'Tollbodplassen · byrommet', 'https://dqrsocial.com/visitflekkefjord/hodejakt.html', 'open'],
];

$pdo = db();
$pdo->beginTransaction();
try {
    foreach ($regions as [$slug, $name, $chapter, $subtitle, $externalUrl, $status]) {
        db_exec(
            'INSERT INTO regions (slug, name, chapter, subtitle, external_url, published, status)
             VALUES (:slug, :name, :chapter, :subtitle, :external_url, 1, :status)
             ON DUPLICATE KEY UPDATE name = VALUES(name), subtitle = VALUES(subtitle),
               external_url = VALUES(external_url), published = 1, status = VALUES(status)',
            [
                'slug' => $slug,
                'name' => $name,
                'chapter' => $chapter,
                'subtitle' => $subtitle,
                'external_url' => $externalUrl,
                'status' => $status,
            ]
        );
    }

    $regionId = (int) (db_one('SELECT id FROM regions WHERE slug = :slug', ['slug' => 'flekkefjord'])['id'] ?? 0);
    if ($regionId <= 0) {
        throw new RuntimeException('No se pudo crear la región flekkefjord.');
    }

    $inserted = 0;
    $updated = 0;
    $serial = 0;
    foreach ($catalog['points'] as $point) {
        if (!is_array($point)) {
            continue;
        }
        $serial++;
        $slug = substr(preg_replace('/[^a-z0-9-]+/i', '-', (string) ($point['id'] ?? ('hode-' . $serial))) ?? '', 0, 80);
        $slug = trim($slug, '-');
        if ($slug === '') {
            $slug = 'hode-' . $serial;
        }
        $name = trim((string) ($point['name'] ?? ('Jernhode #' . $serial)));
        $zone = trim((string) ($point['zone'] ?? ''));
        $lat = (float) ($point['latitude'] ?? 0);
        $lng = (float) ($point['longitude'] ?? 0);
        if ($name === '' || $lat === 0.0 || $lng === 0.0) {
            continue;
        }

        $exists = db_one('SELECT id FROM heads WHERE slug = :slug', ['slug' => $slug]);
        db_exec(
            'INSERT INTO heads (region_id, serial, slug, name, zone, latitude, longitude, published, notified_at, updated_at)
             VALUES (:region_id, :serial, :slug, :name, :zone, :latitude, :longitude, 1, UTC_TIMESTAMP(), NOW())
             ON DUPLICATE KEY UPDATE name = VALUES(name), zone = VALUES(zone),
               latitude = VALUES(latitude), longitude = VALUES(longitude), published = 1,
               notified_at = COALESCE(notified_at, UTC_TIMESTAMP()), updated_at = NOW()',
            [
                'region_id' => $regionId,
                'serial' => $serial,
                'slug' => $slug,
                'name' => $name,
                'zone' => $zone,
                'latitude' => $lat,
                'longitude' => $lng,
            ]
        );
        if ($exists !== null) {
            $updated++;
        } else {
            $inserted++;
        }

        $headId = (int) (db_one('SELECT id FROM heads WHERE slug = :slug', ['slug' => $slug])['id'] ?? 0);
        if ($headId > 0) {
            db_exec('INSERT IGNORE INTO head_metrics (head_id) VALUES (:head_id)', ['head_id' => $headId]);
            db_exec('INSERT IGNORE INTO reviews_agg (head_id) VALUES (:head_id)', ['head_id' => $headId]);
        }
    }

    $pdo->commit();
    $totals = db_one('SELECT COUNT(*) AS total, COUNT(DISTINCT zone) AS zones FROM heads WHERE published = 1');
    fwrite(STDOUT, sprintf(
        "Seed OK · insertadas: %d · actualizadas: %d · publicadas en BD: %d · zonas: %d · región %s (id %d)\n",
        $inserted,
        $updated,
        (int) ($totals['total'] ?? 0),
        (int) ($totals['zones'] ?? 0),
        'flekkefjord',
        $regionId
    ));
} catch (Throwable $error) {
    $pdo->rollBack();
    fwrite(STDERR, 'Seed falló: ' . $error->getMessage() . "\n");
    exit(1);
}
