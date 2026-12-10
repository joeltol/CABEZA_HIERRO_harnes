<?php
/**
 * Plantilla de configuración de la API Jernhoder.
 *
 * Copia este archivo a `config.local.php` (ignorado por git) y rellena los
 * valores reales. En Domeneshop, sube el resultado como `config.php` FUERA del
 * webroot (por ejemplo en el home del hosting, un nivel por encima de
 * `public_html/`), nunca dentro de `public_html/`.
 *
 *   cp config.example.php config.local.php
 *
 * Las claves VAPID se generan aparte (F3); aquí solo se declaran.
 */
return [
    // 'local' | 'staging' | 'production'
    'env' => 'local',

    'db' => [
        'host' => '127.0.0.1',
        'port' => 3307,
        'name' => 'jernhoder',
        'user' => 'jernhoder',
        // Cambia esta contraseña en local y en producción.
        'password' => 'cambia-esta-clave',
        'charset' => 'utf8mb4',
    ],

    // Web Push (F3). Las claves se generan en local con
    //   php bin/gen-vapid-keys.php --write
    // (nunca se versiona la clave privada; en Domeneshop va en config.php fuera
    // del webroot). Vacío = push desactivado.
    'vapid' => [
        'subject' => 'mailto:hei@jernhoder.no',
        'public_key' => '',
        'private_key' => '',
    ],

    // Transporte Web Push. `mock` = true simula el envío (tests/local); en
    // producción, false para usar cURL + VAPID + aes128gcm reales.
    'push' => [
        'mock' => false,
        'ttl' => 2419200,
    ],

    // Reseñas (F4). Sin moderador activo el texto libre está desactivado por
    // defecto: solo estrellas (1–5), que se aprueban al instante y actualizan
    // `reviews_agg`. `allow_text = true` (futuro) habilita notas que entran en
    // la cola de moderación.
    'reviews' => [
        'allow_text' => false,
    ],

    // Orígenes permitidos para CORS (en producción, el propio dominio).
    'allowed_origins' => [
        'http://127.0.0.1:8081',
        'http://localhost:8081',
        'https://jernhoder.no',
        'https://www.jernhoder.no',
    ],
];
