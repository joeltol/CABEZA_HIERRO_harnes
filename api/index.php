<?php
declare(strict_types=1);

/**
 * F0 · Front controller de la API Jernhoder (PHP 8.1+ / MySQL-MariaDB).
 *
 * Rutas implementadas en esta fase:
 *   GET /api/health      estado + versión de PHP y MySQL + nº de cabezas
 *   GET /api/heads       cabezas publicadas (paginación y ?updated_since)
 *   GET /api/heads/{slug|codigo}  una cabeza publicada
 *
 * El resto del contrato (auth, sync, admin, push, reseñas…) llega en fases
 * posteriores; este archivo es el único punto de entrada y ya aplica cabeceras
 * de seguridad, CORS acotado y errores JSON uniformes.
 */

require_once __DIR__ . '/lib/config.php';
require_once __DIR__ . '/lib/json.php';
require_once __DIR__ . '/lib/db.php';

send_security_headers();
$config = app_config();
send_cors($config['allowed_origins']);

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/**
 * Normaliza la ruta aunque la API se sirva como /api/index.php, /api/health o
 * desde un router de desarrollo.
 */
$uri = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$scriptName = (string) ($_SERVER['SCRIPT_NAME'] ?? '/api/index.php');
$base = rtrim(str_replace('\\', '/', dirname($scriptName)), '/');
if ($base !== '' && $base !== '/' && str_starts_with($uri, $base)) {
    $uri = substr($uri, strlen($base));
}
$path = '/' . trim(preg_replace('#/+#', '/', $uri) ?? '', '/');
if ($path === '/index.php' || $path === '') {
    $path = '/';
}

$segments = $path === '/' ? [] : array_values(array_filter(explode('/', $path), static fn ($part) => $part !== ''));

try {
    // ---------- GET /health ----------
    if ($method === 'GET' && ($path === '/health' || $path === '/api/health')) {
        $payload = [
            'ok' => true,
            'env' => $config['env'],
            'php' => PHP_VERSION,
            'time' => gmdate('c'),
        ];
        try {
            $payload['mysql'] = db_version();
            $row = db_one('SELECT COUNT(*) AS total FROM heads WHERE published = 1');
            $payload['heads'] = (int) ($row['total'] ?? 0);
            $payload['db'] = ['ok' => true, 'database' => $config['db']['name']];
        } catch (RuntimeException $error) {
            $payload['ok'] = false;
            $payload['db'] = ['ok' => false, 'error' => 'db_unavailable'];
            json_response($payload, 503);
        }
        json_response($payload);
    }

    // ---------- GET /heads ----------
    if ($method === 'GET' && $path === '/heads') {
        $limit = (int) ($_GET['limit'] ?? 500);
        $limit = max(1, min(1000, $limit));
        $offset = max(0, (int) ($_GET['offset'] ?? 0));
        $updatedSince = trim((string) ($_GET['updated_since'] ?? ''));

        $sql = 'SELECT h.id, h.serial, h.slug, h.name, h.zone, h.latitude, h.longitude,'
            . ' h.image_path, h.updated_at, r.slug AS region'
            . ' FROM heads h JOIN regions r ON r.id = h.region_id'
            . ' WHERE h.published = 1';
        $params = [];
        if ($updatedSince !== '' && preg_match('/^\d{4}-\d{2}-\d{2}/', $updatedSince) === 1) {
            $sql .= ' AND h.updated_at >= :updated_since';
            $params['updated_since'] = $updatedSince;
        }
        $sql .= ' ORDER BY h.serial ASC, h.id ASC LIMIT ' . $limit . ' OFFSET ' . $offset;

        $heads = db_all($sql, $params);
        $totalRow = db_one('SELECT COUNT(*) AS total FROM heads WHERE published = 1');
        json_response([
            'ok' => true,
            'total' => (int) ($totalRow['total'] ?? 0),
            'count' => count($heads),
            'limit' => $limit,
            'offset' => $offset,
            'updated_since' => $updatedSince !== '' ? $updatedSince : null,
            'heads' => $heads,
        ]);
    }

    // ---------- GET /heads/{slug} ----------
    if ($method === 'GET' && count($segments) === 2 && $segments[0] === 'heads') {
        $key = (string) $segments[1];
        $head = db_one(
            'SELECT h.id, h.serial, h.slug, h.name, h.zone, h.latitude, h.longitude,'
            . ' h.description, h.image_path, h.published, h.publish_at, h.updated_at,'
            . ' r.slug AS region, r.name AS region_name'
            . ' FROM heads h JOIN regions r ON r.id = h.region_id'
            . ' WHERE h.published = 1 AND (h.slug = :key_slug OR CAST(h.id AS CHAR) = :key_id OR CAST(h.serial AS CHAR) = :key_serial)'
            . ' LIMIT 1',
            ['key_slug' => $key, 'key_id' => $key, 'key_serial' => $key]
        );
        if ($head === null) {
            json_error(404, 'not_found', 'No existe ninguna cabeza publicada con ese identificador.');
        }
        json_response(['ok' => true, 'head' => $head]);
    }

    json_error(404, 'not_found', 'Ruta no encontrada: ' . $method . ' ' . $path);
} catch (RuntimeException $error) {
    error_log('[api] ' . $error->getMessage());
    json_error(503, 'db_unavailable', 'La base de datos no está disponible en este momento.', [
        'hint' => $config['env'] === 'local' ? $error->getMessage() : null,
    ]);
} catch (Throwable $error) {
    error_log('[api] unhandled: ' . $error->getMessage());
    json_error(500, 'server_error', 'Error interno del servidor.');
}
