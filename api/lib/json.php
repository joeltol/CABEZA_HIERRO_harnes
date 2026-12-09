<?php
declare(strict_types=1);

/** Cabeceras mínimas de seguridad para todas las respuestas JSON. */
function send_security_headers(): void
{
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Cache-Control: no-store');
    header('Permissions-Policy: geolocation=(self)');
}

/**
 * CORS explícito y acotado: sólo los orígenes declarados en la config reciben
 * Access-Control-Allow-Origin. En producción el sitio y la API comparten origen,
 * así que CORS es una comodidad de desarrollo, no una puerta abierta.
 */
function send_cors(array $allowedOrigins): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') {
        return;
    }
    if ($allowedOrigins !== [] && !in_array($origin, $allowedOrigins, true)) {
        return;
    }
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token');
    header('Access-Control-Max-Age: 600');
}

/** Responde JSON y termina. */
function json_response(mixed $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Error JSON uniforme: { error: { code, message } }. */
function json_error(int $status, string $code, string $message, array $extra = []): never
{
    $payload = ['error' => ['code' => $code, 'message' => $message] + $extra];
    json_response($payload, $status);
}

/** Cuerpo JSON de la petición (array). 400 si no es válido. */
function json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        json_error(400, 'invalid_json', 'El cuerpo debe ser un objeto JSON.');
    }
    return $decoded;
}
