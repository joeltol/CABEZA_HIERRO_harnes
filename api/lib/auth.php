<?php
declare(strict_types=1);

/**
 * F1 · Autenticación ligera, sesiones y rate limiting.
 *
 * - Sesiones con patrón selector + validator_hash (tabla `sessions`), cookie
 *   HttpOnly; SameSite=Lax (y Secure al detectar HTTPS).
 * - Contraseñas con password_hash() / password_verify().
 * - Rate limiting simple de login por `ip_hash` y por email (tabla
 *   `login_throttle`).
 *
 * Este archivo no responde por sí mismo: lo consume api/index.php.
 */

require_once __DIR__ . '/db.php';

const SESSION_COOKIE = 'jernhoder_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;      // 30 días
const TRANSFER_TTL_SECONDS = 15 * 60;                // 15 minutos
const PASSWORD_MIN_LENGTH = 8;

// Ventana y topes del rate limit de login (por clave hash).
const LOGIN_WINDOW_SECONDS = 15 * 60;                // 15 minutos
const LOGIN_EMAIL_MAX = 5;                           // fallos por email
const LOGIN_IP_MAX = 15;                             // fallos por IP

/** IP del cliente (REMOTE_ADDR, con salto X-Forwarded-For tras un proxy local). */
function client_ip(): string
{
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $xff = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
    $isLoopbackOrPrivate = $ip === '' || $ip === '127.0.0.1' || $ip === '::1'
        || str_starts_with($ip, '10.') || str_starts_with($ip, '192.168.')
        || str_starts_with($ip, '172.');
    if ($xff !== '' && $isLoopbackOrPrivate) {
        $parts = array_map('trim', explode(',', $xff));
        if (isset($parts[0]) && $parts[0] !== '') {
            $ip = $parts[0];
        }
    }
    return $ip !== '' ? $ip : '0.0.0.0';
}

/** Hash irreversible de la IP para consents/auditoría (nunca se guarda la IP en claro). */
function ip_hash(): string
{
    return hash('sha256', 'ip:' . client_ip());
}

/** ¿La petición llega por HTTPS? (también detrás de un proxy que lo reenvía). */
function is_https(): bool
{
    $https = strtolower((string) ($_SERVER['HTTPS'] ?? ''));
    if ($https === 'on' || $https === '1') {
        return true;
    }
    return strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
}

/** Token aleatorio URL-safe (base64url). */
function random_token(int $bytes): string
{
    return rtrim(strtr(base64_encode(random_bytes($bytes)), '+/', '-_'), '=');
}

function hash_token(string $token): string
{
    return hash('sha256', $token);
}

function session_set_cookie(string $selector, string $validator, int $ttlSeconds): void
{
    $value = $selector . '.' . $validator;
    setcookie(SESSION_COOKIE, $value, [
        'expires' => time() + $ttlSeconds,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => is_https(),
    ]);
    $_COOKIE[SESSION_COOKIE] = $value; // disponible en la misma petición
}

function session_clear_cookie(): void
{
    setcookie(SESSION_COOKIE, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => is_https(),
    ]);
    unset($_COOKIE[SESSION_COOKIE]);
}

/** Crea una sesión para el usuario y deja la cookie. Devuelve la fila de sesión. */
function session_create(int $userId): array
{
    $selector = random_token(18); // 24 caracteres base64url
    $validator = random_token(32);
    $validatorHash = hash_token($validator);
    $userAgent = substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255);

    db_exec(
        'INSERT INTO sessions (user_id, selector, validator_hash, user_agent, expires_at)
         VALUES (:user_id, :selector, :validator_hash, :user_agent, NOW() + INTERVAL 30 DAY)',
        [
            'user_id' => $userId,
            'selector' => $selector,
            'validator_hash' => $validatorHash,
            'user_agent' => $userAgent,
        ]
    );

    session_set_cookie($selector, $validator, SESSION_TTL_SECONDS);

    return [
        'selector' => $selector,
        'validator_hash' => $validatorHash,
    ];
}

/**
 * Devuelve el usuario de la sesión activa (o null). Valida selector + validator,
 * expiración y borrado blando, y refresca last_seen_at.
 *
 * @return array<string, mixed>|null
 */
function session_user(): ?array
{
    $cookie = (string) ($_COOKIE[SESSION_COOKIE] ?? '');
    if ($cookie === '' || !str_contains($cookie, '.')) {
        return null;
    }
    [$selector, $validator] = explode('.', $cookie, 2);
    if ($selector === '' || $validator === '' || strlen($selector) !== 24) {
        return null;
    }

    $row = db_one(
        'SELECT s.id AS session_id, s.selector, s.validator_hash, s.expires_at,
                u.id, u.email, u.display_name, u.role, u.locale, u.preferred_lang, u.push_optin,
                u.analytics_optin, u.created_at, u.deleted_at
           FROM sessions s
           JOIN users u ON u.id = s.user_id
          WHERE s.selector = :selector AND s.expires_at > NOW()
          LIMIT 1',
        ['selector' => $selector]
    );
    if ($row === null) {
        return null;
    }
    if (!hash_equals((string) $row['validator_hash'], hash_token($validator))) {
        return null;
    }
    if ($row['deleted_at'] !== null) {
        session_delete($selector);
        return null;
    }

    // last_seen_at: refresco barato, sin escritura extra por cada lectura.
    db_exec('UPDATE sessions SET last_seen_at = NOW() WHERE id = :id', ['id' => $row['session_id']]);
    // F19: última actividad visible del usuario para la gestión de usuarios.
    db_exec('UPDATE users SET last_seen_at = NOW() WHERE id = :id', ['id' => (int) $row['id']]);

    return [
        'id' => (int) $row['id'],
        'email' => (string) $row['email'],
        'display_name' => (string) $row['display_name'],
        'role' => (string) $row['role'],
        'locale' => (string) $row['locale'],
        'preferred_lang' => (string) ($row['preferred_lang'] ?? 'no'),
        'push_optin' => (bool) $row['push_optin'],
        'analytics_optin' => (bool) $row['analytics_optin'],
        'created_at' => (string) $row['created_at'],
        'session_selector' => $selector,
    ];
}

/** Usuario actual o null. */
function current_user(): ?array
{
    return session_user();
}

/** Usuario actual; 401 si no hay sesión válida. */
function require_user(): array
{
    $user = session_user();
    if ($user === null) {
        json_error(401, 'unauthorized', 'Debes iniciar sesión para continuar.');
    }
    return $user;
}

function session_delete(string $selector): void
{
    db_exec('DELETE FROM sessions WHERE selector = :selector', ['selector' => $selector]);
}

function session_delete_all_for_user(int $userId): void
{
    db_exec('DELETE FROM sessions WHERE user_id = :user_id', ['user_id' => $userId]);
}

// ---------------------------------------------------------------------------
// Rate limiting de login
// ---------------------------------------------------------------------------

function login_email_key(string $email): string
{
    return hash('sha256', 'email:' . strtolower(trim($email)));
}

function login_ip_key(string $ipHash): string
{
    return hash('sha256', 'ip:' . $ipHash);
}

function throttle_prune(): void
{
    db_exec('DELETE FROM login_throttle WHERE created_at < NOW() - INTERVAL 15 MINUTE');
}

function throttle_count(string $keyHash): int
{
    $row = db_one(
        'SELECT COUNT(*) AS total FROM login_throttle WHERE key_hash = :key AND created_at >= NOW() - INTERVAL 15 MINUTE',
        ['key' => $keyHash]
    );
    return (int) ($row['total'] ?? 0);
}

/** Frena la fuerza bruta: 429 si se superan los topes por email o por IP. */
function throttle_check(string $email, string $ipHash): void
{
    throttle_prune();
    $emailAttempts = throttle_count(login_email_key($email));
    $ipAttempts = throttle_count(login_ip_key($ipHash));
    if ($emailAttempts >= LOGIN_EMAIL_MAX || $ipAttempts >= LOGIN_IP_MAX) {
        json_error(429, 'rate_limited', 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.', [
            'retry_after_seconds' => LOGIN_WINDOW_SECONDS,
        ]);
    }
}

function throttle_record_failure(string $email, string $ipHash): void
{
    db_exec('INSERT INTO login_throttle (key_hash) VALUES (:email), (:ip)', [
        'email' => login_email_key($email),
        'ip' => login_ip_key($ipHash),
    ]);
}

function throttle_clear(string $email, string $ipHash): void
{
    db_exec('DELETE FROM login_throttle WHERE key_hash = :email OR key_hash = :ip', [
        'email' => login_email_key($email),
        'ip' => login_ip_key($ipHash),
    ]);
}

/** Email normalizado (trim + minúsculas) o null si no es un email válido. */
function normalize_email(mixed $value): ?string
{
    if (!is_string($value)) {
        return null;
    }
    $email = strtolower(trim($value));
    if ($email === '' || strlen($email) > 190 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        return null;
    }
    return $email;
}
