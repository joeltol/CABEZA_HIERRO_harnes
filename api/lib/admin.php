<?php
declare(strict_types=1);

/**
 * F2 · Panel del artista (admin.html): protección por rol, auditoría, CRUD de
 * cabezas y subida local de fotos.
 *
 * Roles permitidos: `artist` y `admin` (users.role). `visitor` recibe 403 y una
 * petición sin sesión recibe 401 (vía require_user()).
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/account.php';

const HEAD_NAME_MAX = 120;
const ZONE_MAX = 80;
const HINT_MAX = 1000;
const STORY_MAX = 8000;
const PHOTO_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const PHOTO_MIME = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
];

/** Exige sesión y uno de los roles dados (401 si no hay sesión, 403 si no vale). */
function require_role(array $roles): array
{
    $user = require_user();
    if (!in_array((string) $user['role'], $roles, true)) {
        json_error(403, 'forbidden', 'No tienes permisos para esta acción.');
    }
    return $user;
}

/** Registra un cambio relevante en audit_log (siempre con ip_hash, nunca PII). */
function audit(int $actorId, string $action, string $entity, ?int $entityId = null): void
{
    db_exec(
        'INSERT INTO audit_log (actor_id, action, entity, entity_id, ip_hash)
         VALUES (:actor, :action, :entity, :entity_id, :ip)',
        ['actor' => $actorId, 'action' => $action, 'entity' => $entity, 'entity_id' => $entityId, 'ip' => ip_hash()]
    );
}

function region_id_by_slug(string $slug): ?int
{
    $slug = strtolower(trim($slug));
    if ($slug === '') {
        return null;
    }
    $row = db_one('SELECT id FROM regions WHERE slug = :slug LIMIT 1', ['slug' => $slug]);
    return $row === null ? null : (int) $row['id'];
}

/** Fila SQL del panel → JSON del panel (incluye métricas). */
function admin_head_to_json(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'slug' => (string) $row['slug'],
        'serial' => (int) $row['serial'],
        'name' => (string) $row['name'],
        'zone' => (string) $row['zone'],
        'region' => (string) $row['region'],
        'region_name' => (string) ($row['region_name'] ?? $row['region']),
        'latitude' => (float) $row['latitude'],
        'longitude' => (float) $row['longitude'],
        'hint' => $row['hint'],
        'description' => $row['description'],
        'image_path' => $row['image_path'],
        'published' => (bool) $row['published'],
        'publish_at' => $row['publish_at'],
        'created_at' => (string) $row['created_at'],
        'updated_at' => (string) $row['updated_at'],
        'metrics' => [
            'views' => (int) ($row['views'] ?? 0),
            'found_count' => (int) ($row['found_count'] ?? 0),
            'shares' => (int) ($row['shares'] ?? 0),
            'reviews_count' => (int) ($row['reviews_count'] ?? 0),
        ],
    ];
}

/** SQL compartido por lista y ficha del panel. */
function admin_head_sql(): string
{
    return 'SELECT h.id, h.serial, h.slug, h.name, h.zone, h.latitude, h.longitude, h.hint,'
        . ' h.description, h.image_path, h.published, h.publish_at, h.created_at, h.updated_at,'
        . ' r.slug AS region, r.name AS region_name,'
        . ' m.views, m.found_count, m.shares, m.reviews_count'
        . ' FROM heads h JOIN regions r ON r.id = h.region_id'
        . ' LEFT JOIN head_metrics m ON m.head_id = h.id';
}

function admin_head_fetch(int $headId): ?array
{
    return db_one(admin_head_sql() . ' WHERE h.id = :id LIMIT 1', ['id' => $headId]);
}

function slugify_head(string $value): string
{
    $map = ['æ' => 'ae', 'ø' => 'o', 'å' => 'a', 'Æ' => 'ae', 'Ø' => 'o', 'Å' => 'a'];
    $value = strtr($value, $map);
    $value = strtolower($value);
    $value = preg_replace('/[^a-z0-9]+/', '-', $value) ?? '';
    $value = trim($value, '-');
    return substr($value, 0, 80) ?: 'jernhode';
}

function unique_head_slug(string $base, ?int $excludeId = null): string
{
    $slug = slugify_head($base);
    $candidate = $slug;
    $suffix = 2;
    while (true) {
        $sql = 'SELECT id FROM heads WHERE slug = :slug';
        $params = ['slug' => $candidate];
        if ($excludeId !== null && $excludeId > 0) {
            $sql .= ' AND id <> :exclude_id';
            $params['exclude_id'] = $excludeId;
        }
        if (db_one($sql . ' LIMIT 1', $params) === null) {
            return $candidate;
        }
        $candidate = substr($slug, 0, 74) . '-' . $suffix;
        $suffix++;
    }
}

function next_head_serial(): int
{
    $row = db_one('SELECT COALESCE(MAX(serial), 0) + 1 AS next_serial FROM heads');
    return (int) ($row['next_serial'] ?? 1);
}

/**
 * Valida y normaliza el cuerpo de create/update. Devuelve ['errors' => [...],
 * 'values' => [...]]; los errores llevan field + message para el formulario.
 */
function validate_head_input(array $input, array $existing = []): array
{
    $errors = [];

    $name = trim((string) ($input['name'] ?? $input['title'] ?? ($existing['name'] ?? '')));
    if ($name === '') {
        $errors[] = ['field' => 'name', 'message' => 'El nombre es obligatorio.'];
    } elseif (mb_strlen($name) > HEAD_NAME_MAX) {
        $errors[] = ['field' => 'name', 'message' => 'El nombre supera 120 caracteres.'];
    }

    $regionSlug = strtolower(trim((string) ($input['region'] ?? ($existing['region'] ?? ''))));
    $regionId = region_id_by_slug($regionSlug);
    if ($regionId === null) {
        $errors[] = ['field' => 'region', 'message' => 'La región no es válida.'];
    }

    $zone = trim((string) ($input['zone'] ?? ($existing['zone'] ?? '')));
    if (mb_strlen($zone) > ZONE_MAX) {
        $errors[] = ['field' => 'zone', 'message' => 'La zona supera 80 caracteres.'];
    }

    $lat = filter_var($input['latitude'] ?? $input['lat'] ?? null, FILTER_VALIDATE_FLOAT);
    if ($lat === false || $lat < -90 || $lat > 90) {
        $errors[] = ['field' => 'latitude', 'message' => 'La latitud debe estar entre -90 y 90.'];
    }
    $lng = filter_var($input['longitude'] ?? $input['lng'] ?? null, FILTER_VALIDATE_FLOAT);
    if ($lng === false || $lng < -180 || $lng > 180) {
        $errors[] = ['field' => 'longitude', 'message' => 'La longitud debe estar entre -180 y 180.'];
    }

    $hint = trim((string) ($input['hint'] ?? ($existing['hint'] ?? '')));
    if (mb_strlen($hint) > HINT_MAX) {
        $errors[] = ['field' => 'hint', 'message' => 'La pista supera 1000 caracteres.'];
    }
    $description = trim((string) ($input['description'] ?? $input['story'] ?? ($existing['description'] ?? '')));
    if (mb_strlen($description) > STORY_MAX) {
        $errors[] = ['field' => 'description', 'message' => 'La historia supera 8000 caracteres.'];
    }

    $published = array_key_exists('published', $input)
        ? (bool) filter_var($input['published'], FILTER_VALIDATE_BOOLEAN)
        : (bool) ($existing['published'] ?? false);

    $publishAt = null;
    if (array_key_exists('publish_at', $input)) {
        if ($input['publish_at'] !== null && $input['publish_at'] !== '') {
            $publishAt = to_mysql_datetime($input['publish_at']);
            if ($publishAt === null) {
                $errors[] = ['field' => 'publish_at', 'message' => 'La fecha de publicación no es válida.'];
            }
        }
    } elseif (array_key_exists('publish_at', $existing)) {
        $publishAt = $existing['publish_at'];
    }

    return [
        'errors' => $errors,
        'values' => [
            'name' => $name,
            'region_id' => $regionId,
            'zone' => $zone,
            'latitude' => $lat === false ? 0.0 : (float) $lat,
            'longitude' => $lng === false ? 0.0 : (float) $lng,
            'hint' => $hint,
            'description' => $description,
            'published' => $published,
            'publish_at' => $publishAt,
        ],
    ];
}

function json_validation_error(array $errors): never
{
    json_error(422, 'validation_failed', 'Revisa los campos marcados.', ['errors' => $errors]);
}

// ---------------------------------------------------------------------------
// Fotos locales
// ---------------------------------------------------------------------------

/** Carpeta servible de subidas (public/uploads/heads). */
function admin_uploads_dir(): string
{
    return dirname(__DIR__, 2) . '/public/uploads/heads';
}

/**
 * Crea la carpeta de uploads y su .htaccess (bloquea ejecución de PHP) la
 * primera vez. En el servidor embebido el .htaccess se ignora, pero el MIME
 * validado y la extensión derivada del mismo ya impiden ejecutar código.
 */
function ensure_uploads_dir(): string
{
    $dir = admin_uploads_dir();
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    $htaccess = dirname($dir) . '/.htaccess';
    if (!is_file($htaccess)) {
        @file_put_contents(
            $htaccess,
            "# Uploads de Jernhoder: nunca ejecutan código.\n"
            . "<FilesMatch \"\\.(php|phtml|phar|php[0-9]?)$\">\n  Require all denied\n</FilesMatch>\n"
            . "RemoveHandler .php .phtml .phar .php3 .php4 .php5 .php7 .php8\n"
            . "RemoveType .php .phtml .phar .php3 .php4 .php5 .php7 .php8\n"
        );
    }
    return $dir;
}

/**
 * Valida (MIME real + tamaño) y guarda una foto, la registra en head_photos y
 * la deja como principal de la cabeza. Devuelve la fila de foto.
 */
function save_head_photo(int $headId, array $file, int $actorId): array
{
    if (!isset($file['error']) || is_array($file['error'])) {
        json_error(400, 'invalid_upload', 'Subida no válida.');
    }
    if ((int) $file['error'] === UPLOAD_ERR_NO_FILE) {
        json_error(400, 'missing_file', 'Falta el archivo de la foto.');
    }
    if ((int) $file['error'] !== UPLOAD_ERR_OK) {
        json_error(400, 'upload_error', 'No se pudo recibir la foto.');
    }
    $size = (int) ($file['size'] ?? 0);
    if ($size <= 0 || $size > PHOTO_MAX_BYTES) {
        json_error(413, 'file_too_large', 'La foto debe pesar menos de 5 MB.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string) $finfo->file((string) $file['tmp_name']);
    if (!isset(PHOTO_MIME[$mime])) {
        json_error(415, 'invalid_mime', 'Solo se aceptan fotos JPEG, PNG o WebP.');
    }
    $ext = PHOTO_MIME[$mime]; // la extensión SIEMPRE la decide el MIME real

    $dir = ensure_uploads_dir();
    $filename = 'head-' . $headId . '-' . bin2hex(random_bytes(8)) . '.' . $ext;
    $target = rtrim($dir, '/\\') . '/' . $filename;
    if (!move_uploaded_file((string) $file['tmp_name'], $target)) {
        json_error(500, 'upload_failed', 'No se pudo guardar la foto.');
    }

    $info = @getimagesize($target);
    $width = $info ? (int) $info[0] : null;
    $height = $info ? (int) $info[1] : null;
    $path = 'uploads/heads/' . $filename; // URL relativa servible desde public/

    db_exec(
        'INSERT INTO head_photos (head_id, path, width, height, status, uploaded_by)
         VALUES (:head_id, :path, :width, :height, :status, :uploaded_by)',
        [
            'head_id' => $headId,
            'path' => $path,
            'width' => $width,
            'height' => $height,
            'status' => 'approved',
            'uploaded_by' => $actorId,
        ]
    );
    $photoId = db_last_id();
    db_exec('UPDATE heads SET image_path = :path WHERE id = :id', ['path' => $path, 'id' => $headId]);
    audit($actorId, 'head.photo', 'head', $headId);

    return [
        'id' => $photoId,
        'head_id' => $headId,
        'path' => $path,
        'width' => $width,
        'height' => $height,
        'status' => 'approved',
    ];
}
