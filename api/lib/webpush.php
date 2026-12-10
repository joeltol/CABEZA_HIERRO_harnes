<?php
declare(strict_types=1);

/**
 * F3 · Web Push real en PHP puro (sin Composer): VAPID (JWT ES256) y cifrado
 * del contenido `aes128gcm` (RFC 8291 + RFC 8188), transporte cURL.
 *
 * Config (`config.local.php` / `config.php`, nunca claves en git):
 *   'vapid' => ['subject' => 'mailto:...', 'public_key' => '<b64url>', 'private_key' => '<PEM>']
 *   'push'  => ['mock' => false, 'ttl' => 2419200]
 *
 * Modo mock (`push.mock` o APP_PUSH_MOCK=1): no toca la red; devuelve 201 salvo
 * endpoints de test con `gone.invalid` (410) o `fail.invalid` (500), para poder
 * verificar deduplicación y limpieza de suscripciones en local.
 */

require_once __DIR__ . '/config.php';

function wp_b64url(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function wp_b64url_decode(string $data): string
{
    $data = strtr(trim($data), '-_', '+/');
    $pad = strlen($data) % 4;
    if ($pad > 0) {
        $data .= str_repeat('=', 4 - $pad);
    }
    $decoded = base64_decode($data, true);
    return $decoded === false ? '' : $decoded;
}

/** Configuración VAPID/push normalizada. */
function wp_config(): array
{
    $config = app_config();
    $vapid = is_array($config['vapid'] ?? null) ? $config['vapid'] : [];
    $push = is_array($config['push'] ?? null) ? $config['push'] : [];
    return [
        'subject' => (string) ($vapid['subject'] ?? 'mailto:hei@jernhoder.no'),
        'public_key' => (string) ($vapid['public_key'] ?? ''),
        'private_key' => (string) ($vapid['private_key'] ?? ''),
        'mock' => (bool) ($push['mock'] ?? false) || getenv('APP_PUSH_MOCK') === '1',
        'ttl' => (int) ($push['ttl'] ?? 2419200),
    ];
}

function wp_public_key(): string
{
    return wp_config()['public_key'];
}

function wp_configured(): bool
{
    $c = wp_config();
    return $c['public_key'] !== '' && $c['private_key'] !== '';
}

function wp_mock_enabled(): bool
{
    return wp_config()['mock'];
}

// ---------------------------------------------------------------------------
// DER / PEM helpers (para recomponer la clave pública de la UA y firmar)
// ---------------------------------------------------------------------------

function wp_der_len(int $len): string
{
    if ($len < 0x80) {
        return chr($len);
    }
    $bytes = '';
    while ($len > 0) {
        $bytes = chr($len & 0xff) . $bytes;
        $len >>= 8;
    }
    return chr(0x80 | strlen($bytes)) . $bytes;
}

function wp_der_tlv(int $tag, string $value): string
{
    return chr($tag) . wp_der_len(strlen($value)) . $value;
}

function wp_der_oid(string $hex): string
{
    return wp_der_tlv(0x06, (string) hex2bin($hex));
}

function wp_pem(string $der, string $label): string
{
    return "-----BEGIN {$label}-----\n" . chunk_split(base64_encode($der), 64, "\n") . "-----END {$label}-----\n";
}

/** Punto EC sin comprimir (65 B) → clave pública PEM (SPKI P-256). */
function wp_point_to_pem(string $point): string
{
    $algorithm = wp_der_tlv(
        0x30,
        wp_der_oid('2A8648CE3D0201') . wp_der_oid('2A8648CE3D030107') // id-ecPublicKey + prime256v1
    );
    $spki = wp_der_tlv(0x30, $algorithm . wp_der_tlv(0x03, "\x00" . $point));
    return wp_pem($spki, 'PUBLIC KEY');
}

/** Firma ECDSA DER (SEQUENCE de r,s) → JOSE (r||s, 64 B). */
function wp_der_to_jose(string $der): string
{
    $offset = 0;
    if (strlen($der) < 8 || ord($der[0]) !== 0x30) {
        return '';
    }
    $lenByte = ord($der[1]);
    $offset = 2;
    if ($lenByte > 0x80) {
        $offset += $lenByte - 0x80;
    }
    if (ord($der[$offset]) !== 0x02) {
        return '';
    }
    $rlen = ord($der[$offset + 1]);
    $r = ltrim(substr($der, $offset + 2, $rlen), "\x00");
    $offset += 2 + $rlen;
    if (ord($der[$offset]) !== 0x02) {
        return '';
    }
    $slen = ord($der[$offset + 1]);
    $s = ltrim(substr($der, $offset + 2, $slen), "\x00");
    return str_pad($r, 32, "\x00", STR_PAD_LEFT) . str_pad($s, 32, "\x00", STR_PAD_LEFT);
}

function wp_private_key_resource(): mixed
{
    $pem = wp_config()['private_key'];
    if ($pem === '') {
        return null;
    }
    $key = openssl_pkey_get_private($pem);
    return $key === false ? null : $key;
}

/** JWT ES256 para el header `Authorization: vapid t=<jwt>, k=<public>`. */
function wp_vapid_jwt(string $endpoint): string
{
    $config = wp_config();
    $key = wp_private_key_resource();
    if ($key === null) {
        return '';
    }
    $scheme = (string) parse_url($endpoint, PHP_URL_SCHEME);
    $host = (string) parse_url($endpoint, PHP_URL_HOST);
    $aud = ($scheme !== '' ? $scheme : 'https') . '://' . $host;
    $header = wp_b64url((string) json_encode(['typ' => 'JWT', 'alg' => 'ES256']));
    $payload = wp_b64url((string) json_encode([
        'aud' => $aud,
        'exp' => time() + 43200,
        'sub' => $config['subject'],
    ]));
    $input = $header . '.' . $payload;
    $signature = '';
    if (!openssl_sign($input, $signature, $key, OPENSSL_ALGO_SHA256)) {
        return '';
    }
    $jose = wp_der_to_jose($signature);
    if ($jose === '') {
        return '';
    }
    return $input . '.' . wp_b64url($jose);
}

// ---------------------------------------------------------------------------
// HKDF (RFC 5869) y cifrado aes128gcm (RFC 8188/8291)
// ---------------------------------------------------------------------------

function wp_hkdf_extract(string $salt, string $ikm): string
{
    return hash_hmac('sha256', $ikm, $salt, true);
}

function wp_hkdf_expand(string $prk, string $info, int $length): string
{
    $out = '';
    $block = '';
    $counter = 1;
    while (strlen($out) < $length) {
        $block = hash_hmac('sha256', $block . $info . chr($counter), $prk, true);
        $out .= $block;
        $counter++;
    }
    return substr($out, 0, $length);
}

/**
 * Cifra un payload JSON para una suscripción.
 * Devuelve ['body' => ..., 'salt' => ..., 'as_public' => ...] o null.
 */
function wp_encrypt(string $payload, string $p256dh, string $auth): ?array
{
    $uaPublic = wp_b64url_decode($p256dh);
    $authSecret = wp_b64url_decode($auth);
    if (strlen($uaPublic) !== 65 || strlen($authSecret) !== 16) {
        return null;
    }
    if ($uaPublic[0] !== "\x04") {
        return null;
    }

    $asKey = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC, 'private_key_bits' => 256]);
    if ($asKey === false) {
        return null;
    }
    $asDetails = openssl_pkey_get_details($asKey);
    if (!is_array($asDetails) || !isset($asDetails['ec']['x'], $asDetails['ec']['y'])) {
        return null;
    }
    $asPublic = "\x04" . $asDetails['ec']['x'] . $asDetails['ec']['y'];

    $peer = openssl_pkey_get_public(wp_point_to_pem($uaPublic));
    if ($peer === false) {
        return null;
    }
    $shared = openssl_pkey_derive($peer, $asKey, 32);
    if (!is_string($shared) || strlen($shared) !== 32) {
        return null;
    }

    // RFC 8291: IKM = HKDF-Expand(HKDF-Extract(auth, shared), "WebPush: info\0" || ua || as, 32)
    $prk = wp_hkdf_extract($authSecret, $shared);
    $ikm = wp_hkdf_expand($prk, "WebPush: info\x00" . $uaPublic . $asPublic, 32);

    // RFC 8188: CEK/NONCE con un salt aleatorio de 16 B.
    $salt = random_bytes(16);
    $prk2 = wp_hkdf_extract($salt, $ikm);
    $cek = wp_hkdf_expand($prk2, "Content-Encoding: aes128gcm\x00", 16);
    $nonce = wp_hkdf_expand($prk2, "Content-Encoding: nonce\x00", 12);

    $plaintext = $payload . "\x02"; // delimitador de último registro
    $tag = '';
    $ciphertext = openssl_encrypt($plaintext, 'aes-128-gcm', $cek, OPENSSL_RAW_DATA, $nonce, $tag, '', 16);
    if ($ciphertext === false || strlen($tag) !== 16) {
        return null;
    }

    $recordSize = 4096;
    $header = $salt . pack('N', $recordSize) . chr(65) . $asPublic;
    return [
        'body' => $header . $ciphertext . $tag,
        'salt' => $salt,
        'as_public' => $asPublic,
    ];
}

/**
 * Envía una notificación a un endpoint. En mock no hay red (ver cabecera).
 * Devuelve ['ok' => bool, 'status' => int, 'error' => ?string, 'mock' => bool].
 */
function wp_send(string $endpoint, string $p256dh, string $auth, array $payload): array
{
    $config = wp_config();
    $json = (string) json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    if ($config['mock']) {
        $host = strtolower((string) parse_url($endpoint, PHP_URL_HOST));
        if ($host === 'gone.invalid' || str_contains($endpoint, '/410')) {
            return ['ok' => false, 'status' => 410, 'error' => 'gone', 'mock' => true];
        }
        if ($host === 'fail.invalid' || str_contains($endpoint, '/500')) {
            return ['ok' => false, 'status' => 500, 'error' => 'server_error', 'mock' => true];
        }
        return ['ok' => true, 'status' => 201, 'error' => null, 'mock' => true];
    }

    if (!wp_configured()) {
        return ['ok' => false, 'status' => 0, 'error' => 'vapid_missing', 'mock' => false];
    }
    $encrypted = wp_encrypt($json, $p256dh, $auth);
    if ($encrypted === null) {
        return ['ok' => false, 'status' => 0, 'error' => 'encrypt_failed', 'mock' => false];
    }
    $jwt = wp_vapid_jwt($endpoint);
    if ($jwt === '') {
        return ['ok' => false, 'status' => 0, 'error' => 'jwt_failed', 'mock' => false];
    }

    $headers = [
        'Content-Type: application/octet-stream',
        'Content-Encoding: aes128gcm',
        'TTL: ' . $config['ttl'],
        'Authorization: vapid t=' . $jwt . ', k=' . $config['public_key'],
    ];
    $ch = curl_init($endpoint);
    if ($ch === false) {
        return ['ok' => false, 'status' => 0, 'error' => 'curl_init_failed', 'mock' => false];
    }
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $encrypted['body'],
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_CONNECTTIMEOUT => 8,
    ]);
    $response = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = $response === false ? curl_error($ch) : null;
    curl_close($ch);

    return ['ok' => $status >= 200 && $status < 300, 'status' => $status, 'error' => $error, 'mock' => false];
}

/**
 * Genera un par VAPID nuevo (para bin/gen-vapid-keys.php). Devuelve
 * ['public_key' => b64url, 'private_key' => PEM].
 */
function wp_generate_vapid_keys(): array
{
    $key = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC, 'private_key_bits' => 256]);
    if ($key === false) {
        throw new RuntimeException('No se pudo generar la clave VAPID.');
    }
    $pem = '';
    if (!openssl_pkey_export($key, $pem)) {
        throw new RuntimeException('No se pudo exportar la clave VAPID.');
    }
    $details = openssl_pkey_get_details($key);
    $public = "\x04" . $details['ec']['x'] . $details['ec']['y'];
    return [
        'public_key' => wp_b64url($public),
        'private_key' => $pem,
    ];
}
