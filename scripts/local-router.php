<?php
declare(strict_types=1);

/**
 * Router del servidor embebido de PHP (`php -S`), solo para desarrollo local.
 *
 * - /api/*  -> api/index.php (front controller real, el mismo que en Domeneshop)
 * - resto   -> sirve public/ como si fuera el webroot de producción
 *
 * En producción Apache usa api/.htaccess y no este archivo.
 */

$root = dirname(__DIR__);
$uri = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($uri === '/api' || str_starts_with($uri, '/api/')) {
    // El front controller calcula su base desde SCRIPT_NAME; se fija aquí para
    // que `/api/health` y `/api/index.php/health` se comporten igual.
    $_SERVER['SCRIPT_NAME'] = '/api/index.php';
    require $root . '/api/index.php';
    return true;
}

// El panel admin.html vive en la raíz del repo (el deploy lo excluye); en local
// se sirve tal cual y sus ./vendor/ y ./data/ salen de public/.
if ($uri === '/admin.html') {
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    readfile($root . '/admin.html');
    return true;
}

// Documento vivo de alineación: interno, solo lectura, servido en local para el
// enlace del panel. En producción no se publica.
if ($uri === '/docs/PROSJEKTGRUNDLAG.md') {
    header('Content-Type: text/markdown; charset=utf-8');
    header('Cache-Control: no-store');
    readfile($root . '/docs/PROSJEKTGRUNDLAG.md');
    return true;
}

$publicDir = $root . '/public';
$target = $publicDir . ($uri === '/' ? '/index.html' : $uri);
$real = realpath($target);
$realPublic = realpath($publicDir);

if ($real !== false && $realPublic !== false && str_starts_with($real, $realPublic) && is_file($real)) {
    return false; // el servidor embebido sirve el archivo estático
}

http_response_code(404);
header('Content-Type: text/plain; charset=utf-8');
echo "404 Not found\n";
return true;
