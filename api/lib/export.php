<?php
declare(strict_types=1);

/**
 * F2.5 · Respaldo del archivo maestro (CSV / GeoJSON).
 * Solo artist/admin. Incluye todas las obras NO borradas, con sus coordenadas
 * (pueden ser NULL en las 4 pendientes), colección y estado.
 */

require_once __DIR__ . '/admin.php';

function export_heads_rows(): array
{
    return db_all(
        'SELECT h.id, h.serial, h.slug, h.name, h.zone, h.latitude, h.longitude, h.hint,'
        . ' h.description, h.image_path, h.published, h.publish_at, h.created_at, h.updated_at,'
        . ' r.slug AS region, r.name AS region_name, r.status AS region_status'
        . ' FROM heads h JOIN regions r ON r.id = h.region_id'
        . ' WHERE h.deleted_at IS NULL ORDER BY h.serial ASC, h.id ASC'
    );
}

function export_head_status(array $row): string
{
    if (!(bool) $row['published']) {
        return 'kladd';
    }
    return $row['publish_at'] === null ? 'publisert' : 'planlagt';
}

/** Descarga CSV (UTF-8, sin BOM) del archivo maestro. */
function export_csv(): never
{
    $rows = export_heads_rows();
    http_response_code(200);
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="jernhoder-arkiv-' . gmdate('Y-m-d') . '.csv"');
    header('Cache-Control: no-store');

    $out = fopen('php://output', 'w');
    fputcsv($out, [
        'id', 'serial', 'slug', 'navn', 'sone', 'region', 'region_status',
        'breddegrad', 'lengdegrad', 'mangler_koordinater', 'status', 'publisert',
        'publiseres', 'bilde', 'hint', 'historie', 'opprettet', 'oppdatert',
    ], ';');
    foreach ($rows as $row) {
        fputcsv($out, [
            (int) $row['id'],
            (int) $row['serial'],
            (string) $row['slug'],
            (string) $row['name'],
            (string) $row['zone'],
            (string) $row['region'],
            (string) $row['region_status'],
            $row['latitude'] === null ? '' : (string) $row['latitude'],
            $row['longitude'] === null ? '' : (string) $row['longitude'],
            $row['latitude'] === null || $row['longitude'] === null ? '1' : '0',
            export_head_status($row),
            (bool) $row['published'] ? '1' : '0',
            (string) ($row['publish_at'] ?? ''),
            (string) ($row['image_path'] ?? ''),
            (string) ($row['hint'] ?? ''),
            (string) ($row['description'] ?? ''),
            (string) $row['created_at'],
            (string) $row['updated_at'],
        ], ';');
    }
    fclose($out);
    exit;
}

/** Descarga GeoJSON FeatureCollection (null geometry en obras sin coordenadas). */
function export_geojson(): never
{
    $rows = export_heads_rows();
    $features = [];
    foreach ($rows as $row) {
        $missing = $row['latitude'] === null || $row['longitude'] === null;
        $features[] = [
            'type' => 'Feature',
            'geometry' => $missing ? null : [
                'type' => 'Point',
                'coordinates' => [(float) $row['longitude'], (float) $row['latitude']],
            ],
            'properties' => [
                'id' => (int) $row['id'],
                'serial' => (int) $row['serial'],
                'slug' => (string) $row['slug'],
                'name' => (string) $row['name'],
                'zone' => (string) $row['zone'],
                'region' => (string) $row['region'],
                'region_name' => (string) $row['region_name'],
                'region_status' => (string) $row['region_status'],
                'missing_coords' => $missing,
                'status' => export_head_status($row),
                'published' => (bool) $row['published'],
                'publish_at' => $row['publish_at'],
                'image_path' => $row['image_path'],
                'hint' => $row['hint'],
                'description' => $row['description'],
                'created_at' => (string) $row['created_at'],
                'updated_at' => (string) $row['updated_at'],
            ],
        ];
    }

    http_response_code(200);
    header('Content-Type: application/geo+json; charset=utf-8');
    header('Content-Disposition: attachment; filename="jernhoder-arkiv-' . gmdate('Y-m-d') . '.geojson"');
    header('Cache-Control: no-store');
    echo json_encode(
        ['type' => 'FeatureCollection', 'features' => $features],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    exit;
}
