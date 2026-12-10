<?php
declare(strict_types=1);

/**
 * Configuración de la API Jernhoder.
 *
 * Orden de búsqueda (el primero que exista gana):
 *   1. ../hiddenheads-config.php fuera del webroot (Domeneshop: www/ -> home)
 *   2. config.local.php junto al proyecto (desarrollo; ignorado por git)
 *   3. api/config.local.php (desarrollo alternativo)
 *   4. ../config.php fuera del webroot (compatibilidad)
 *
 * Si no hay fichero, se usan valores de entorno (APP_DB_*) y, por último, los
 * valores por defecto locales. Nunca hay secretos versionados en el repo.
 */
function app_config(): array
{
    static $config = null;
    if (is_array($config)) {
        return $config;
    }

    $apiDir = dirname(__DIR__);
    $projectDir = dirname($apiDir);
    $candidates = [
        $projectDir . '/../hiddenheads-config.php',
        $projectDir . '/config.local.php',
        $apiDir . '/config.local.php',
        $projectDir . '/../config.php',
        $apiDir . '/hiddenheads-config.php',
    ];

    $loaded = [];
    foreach (array_unique($candidates) as $file) {
        if (is_file($file)) {
            $value = require $file;
            if (is_array($value)) {
                $loaded = $value;
                break;
            }
        }
    }

    $env = static function (string $key, ?string $fallback = null): ?string {
        $value = getenv($key);
        return ($value === false || $value === '') ? $fallback : $value;
    };

    $db = array_merge([
        'host' => '127.0.0.1',
        'port' => 3307,
        'name' => 'jernhoder',
        'user' => 'jernhoder',
        'password' => '',
        'charset' => 'utf8mb4',
    ], isset($loaded['db']) && is_array($loaded['db']) ? $loaded['db'] : []);

    // Variables de entorno (diseño de hosting: config fuera del webroot).
    $db['host'] = (string) $env('APP_DB_HOST', (string) $db['host']);
    $db['port'] = (int) $env('APP_DB_PORT', (string) $db['port']);
    $db['name'] = (string) $env('APP_DB_NAME', (string) $db['name']);
    $db['user'] = (string) $env('APP_DB_USER', (string) $db['user']);
    $db['password'] = (string) $env('APP_DB_PASSWORD', (string) $db['password']);

    $vapid = array_merge([
        'subject' => 'mailto:hei@jernhoder.no',
        'public_key' => '',
        'private_key' => '',
    ], isset($loaded['vapid']) && is_array($loaded['vapid']) ? $loaded['vapid'] : []);

    $origins = $loaded['allowed_origins'] ?? ['http://127.0.0.1:8081', 'http://localhost:8081'];

    $push = array_merge([
        'mock' => false,
        'ttl' => 2419200,
    ], isset($loaded['push']) && is_array($loaded['push']) ? $loaded['push'] : []);

    $reviews = array_merge([
        'allow_text' => false,
    ], isset($loaded['reviews']) && is_array($loaded['reviews']) ? $loaded['reviews'] : []);

    $config = [
        'env' => (string) ($loaded['env'] ?? $env('APP_ENV', 'local')),
        'db' => $db,
        'vapid' => $vapid,
        'push' => $push,
        'reviews' => $reviews,
        'allowed_origins' => array_values(array_filter(array_map('strval', (array) $origins))),
    ];

    return $config;
}
