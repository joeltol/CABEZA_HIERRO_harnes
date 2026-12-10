<?php
declare(strict_types=1);

/**
 * F3 · Genera un par de claves VAPID (P-256) y, con --write, las guarda en
 * config.local.php (ignorado por git). Uso:
 *
 *   php bin/gen-vapid-keys.php            # imprime las claves
 *   php bin/gen-vapid-keys.php --write    # actualiza config.local.php
 *
 * Nunca se versiona la clave privada: en Domeneshop va en config.php fuera del
 * webroot.
 */

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "Este script solo se ejecuta por CLI.\n");
    exit(1);
}

require_once __DIR__ . '/../api/lib/config.php';
require_once __DIR__ . '/../api/lib/webpush.php';

try {
    $keys = wp_generate_vapid_keys();
} catch (Throwable $error) {
    fwrite(STDERR, 'No se pudo generar VAPID: ' . $error->getMessage() . "\n");
    exit(1);
}

echo "VAPID public key (b64url):\n" . $keys['public_key'] . "\n\n";
echo "VAPID private key (PEM):\n" . $keys['private_key'] . "\n";

if (!in_array('--write', $argv, true)) {
    echo "\n(sin --write: no se modificó config.local.php)\n";
    exit(0);
}

$configFile = dirname(__DIR__) . '/config.local.php';
if (!is_file($configFile)) {
    $example = dirname(__DIR__) . '/config.example.php';
    if (is_file($example)) {
        copy($example, $configFile);
    }
}
if (!is_file($configFile)) {
    fwrite(STDERR, "No encuentro config.local.php ni config.example.php.\n");
    exit(1);
}

$content = (string) file_get_contents($configFile);
$pem = str_replace(["\r\n", "\r", "\n"], ['', '', '\\n'], trim($keys['private_key']));
$block = "    'vapid' => [\n"
    . "        'subject' => 'mailto:hei@jernhoder.no',\n"
    . "        'public_key' => '" . $keys['public_key'] . "',\n"
    . "        'private_key' => \"" . $pem . "\\n\",\n"
    . "    ],";

$updated = preg_replace_callback("/    'vapid' => \\[.*?\\],/s", static fn () => $block, $content, 1);
if ($updated === null || $updated === $content) {
    fwrite(STDERR, "No pude localizar el bloque 'vapid' en config.local.php.\n");
    exit(1);
}
file_put_contents($configFile, $updated);
echo "\nVAPID keys escritas en config.local.php\n";
