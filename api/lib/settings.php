<?php
declare(strict_types=1);

/**
 * F8 · Ajustes gestionables (app_settings) + puerta de piloto.
 *
 * Claves: `pilot_gate_enabled`, `pilot_code` y `features`
 * (`reviews`, `achievements`, `push`, `stats`, `i18n`).
 * Los valores por defecto son seguros: puerta cerrada y los 5 módulos activos.
 */

const SETTINGS_FEATURE_KEYS = ['reviews', 'achievements', 'push', 'stats', 'i18n'];
const PILOT_COOKIE = 'hh_pilot';
const PILOT_TTL = 30 * 86400;
const PILOT_CODE_MAX = 64;

require_once __DIR__ . '/roles.php';

function settings_defaults(): array
{
    return [
        'pilot_gate_enabled' => false,
        'pilot_code' => 'FLEKKEFJORD2026',
        'features' => array_fill_keys(SETTINGS_FEATURE_KEYS, true),
    ];
}

/** Ajustes actuales (por defecto + lo guardado). `$refresh` limpia la caché. */
function settings_all(bool $refresh = false): array
{
    static $cache = null;
    if (!$refresh && is_array($cache)) {
        return $cache;
    }

    $settings = settings_defaults();
    try {
        $rows = db_all('SELECT setting_key, value_json FROM app_settings');
    } catch (Throwable) {
        $rows = [];
    }
    foreach ($rows as $row) {
        $key = (string) $row['setting_key'];
        $value = json_decode((string) $row['value_json'], true);
        if ($key === 'pilot_gate_enabled') {
            $settings['pilot_gate_enabled'] = (bool) $value;
        } elseif ($key === 'pilot_code') {
            if (is_string($value) && trim($value) !== '') {
                $settings['pilot_code'] = $value;
            }
        } elseif ($key === 'features' && is_array($value)) {
            foreach (SETTINGS_FEATURE_KEYS as $feature) {
                $settings['features'][$feature] = (bool) ($value[$feature] ?? $settings['features'][$feature]);
            }
        }
    }

    $cache = $settings;
    return $settings;
}

function settings_feature(string $key): bool
{
    return (bool) (settings_all()['features'][$key] ?? true);
}

/** Persiste una clave y limpia la caché de ajustes. */
function settings_set(string $key, mixed $value, ?int $userId): void
{
    db_exec(
        'INSERT INTO app_settings (setting_key, value_json, updated_by, updated_at)
         VALUES (:key, :value, :uid, UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE value_json = VALUES(value_json),
           updated_by = VALUES(updated_by), updated_at = UTC_TIMESTAMP()',
        ['key' => $key, 'value' => json_encode($value, JSON_UNESCAPED_UNICODE), 'uid' => $userId]
    );
    settings_all(true);
}

function pilot_gate_enabled(): bool
{
    return (bool) settings_all()['pilot_gate_enabled'];
}

/** Secreto estable por instalación: no hay que versionar nada nuevo. */
function pilot_secret(): string
{
    return 'jernhoder-pilot-v1|' . (string) settings_all()['pilot_code'];
}

function pilot_sign(string $expiry): string
{
    return substr(hash_hmac('sha256', $expiry, pilot_secret()), 0, 40);
}

/** Cookie `hh_pilot` válida (firmada, no expirada). */
function pilot_cookie_valid(): bool
{
    $raw = (string) ($_COOKIE[PILOT_COOKIE] ?? '');
    if (!str_contains($raw, '.')) {
        return false;
    }
    [$expiry, $signature] = explode('.', $raw, 2);
    if (!ctype_digit($expiry) || (int) $expiry < time()) {
        return false;
    }
    return hash_equals(pilot_sign($expiry), $signature);
}

/** ¿Puede el visitante ver el contenido? Puerta abierta, cookie o rol con bypass. */
function pilot_unlocked(): bool
{
    if (!pilot_gate_enabled()) {
        return true;
    }
    if (pilot_cookie_valid()) {
        return true;
    }
    $user = session_user();
    // F19: superadmin, artist, helper y pilot se saltan la puerta al iniciar sesión.
    return $user !== null && role_bypasses_pilot((string) $user['role']);
}

function pilot_set_cookie(): void
{
    $expiry = time() + PILOT_TTL;
    $token = (string) $expiry . '.' . pilot_sign((string) $expiry);
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (string) ($_SERVER['SERVER_PORT'] ?? '') === '443';
    setcookie(PILOT_COOKIE, $token, [
        'expires' => $expiry,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => $secure,
    ]);
    $_COOKIE[PILOT_COOKIE] = $token;
}
