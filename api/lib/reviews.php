<?php
declare(strict_types=1);

/**
 * F4 · Reseñas reales + moderación (reviews / reviews_agg de 001_init.sql).
 *
 * - Público: solo `approved`, con promedio y conteo desde `reviews_agg`.
 * - Envío: siempre `pending`, con validación y rate limit por sesión/ip_hash.
 * - Moderación: artist/admin aprueba o rechaza y recalcula `reviews_agg`.
 */

require_once __DIR__ . '/admin.php';

const REVIEW_NOTE_MAX = 500;
const REVIEW_RATE_WINDOW_MIN = 60;
const REVIEW_RATE_USER = 10;
const REVIEW_RATE_IP = 6;

/** Cabeza pública (publicada, con coords, no borrada) por slug/id/serial. */
function review_public_head(string $key): ?array
{
    $key = trim($key);
    if ($key === '') {
        return null;
    }
    return db_one(
        'SELECT h.id, h.slug, h.name FROM heads h
          WHERE h.published = 1 AND h.deleted_at IS NULL
            AND h.latitude IS NOT NULL AND h.longitude IS NOT NULL
            AND (h.publish_at IS NULL OR h.publish_at <= UTC_TIMESTAMP())
            AND (h.slug = :key_slug OR CAST(h.id AS CHAR) = :key_id OR CAST(h.serial AS CHAR) = :key_serial)
          LIMIT 1',
        ['key_slug' => $key, 'key_id' => $key, 'key_serial' => $key]
    );
}

function review_agg(int $headId): array
{
    db_exec('INSERT IGNORE INTO reviews_agg (head_id) VALUES (:hid)', ['hid' => $headId]);
    $row = db_one('SELECT avg_rating, count_approved FROM reviews_agg WHERE head_id = :hid', ['hid' => $headId]);
    return [
        'average' => $row === null ? 0.0 : (float) $row['avg_rating'],
        'count' => $row === null ? 0 : (int) $row['count_approved'],
    ];
}

/** Recalcula `reviews_agg` (promedio y nº de aprobadas) para una cabeza. */
function review_recalc_agg(int $headId): void
{
    db_exec('INSERT IGNORE INTO reviews_agg (head_id) VALUES (:hid)', ['hid' => $headId]);
    $stats = db_one(
        'SELECT COALESCE(AVG(CASE WHEN rating IS NOT NULL THEN rating END), 0) AS avg_rating,
                COUNT(*) AS count_approved
           FROM reviews WHERE head_id = :hid AND status = \'approved\'',
        ['hid' => $headId]
    );
    db_exec(
        'UPDATE reviews_agg SET avg_rating = :avg, count_approved = :count, updated_at = UTC_TIMESTAMP()
          WHERE head_id = :hid',
        [
            'avg' => $stats === null ? 0 : (float) $stats['avg_rating'],
            'count' => $stats === null ? 0 : (int) $stats['count_approved'],
            'hid' => $headId,
        ]
    );
}

/** Reseñas públicas (approved) + agregado. 404 si la cabeza no es pública. */
function review_public_list(string $key): array
{
    $head = review_public_head($key);
    if ($head === null) {
        json_error(404, 'not_found', 'No existe ninguna cabeza pública con ese identificador.');
    }
    $headId = (int) $head['id'];
    $reviews = db_all(
        'SELECT r.id, r.rating, r.note, r.created_at, u.display_name AS author_name
           FROM reviews r LEFT JOIN users u ON u.id = r.user_id
          WHERE r.head_id = :hid AND r.status = \'approved\'
          ORDER BY r.created_at DESC, r.id DESC LIMIT 50',
        ['hid' => $headId]
    );
    $agg = review_agg($headId);
    return [
        'head_id' => $headId,
        'head_slug' => (string) $head['slug'],
        'average' => round($agg['average'], 2),
        'count' => $agg['count'],
        'reviews' => array_map(static function (array $row): array {
            return [
                'id' => (int) $row['id'],
                'rating' => $row['rating'] === null ? null : (int) $row['rating'],
                'note' => $row['note'],
                'author_name' => $row['author_name'] !== null ? (string) $row['author_name'] : 'Besøkende',
                'created_at' => (string) $row['created_at'],
            ];
        }, $reviews),
    ];
}

/** Crea una reseña `pending` con validación y rate limit por sesión/ip. */
function review_create(mixed $input, ?int $userId): array
{
    $data = is_array($input) ? $input : [];
    $key = trim((string) ($data['head_slug'] ?? $data['head_id'] ?? ''));
    $rating = filter_var($data['rating'] ?? null, FILTER_VALIDATE_INT);
    $note = trim((string) ($data['note'] ?? ''));

    // Sin moderador activo el texto libre está desactivado (solo estrellas).
    $allowText = (bool) (app_config()['reviews']['allow_text'] ?? false);
    if (!$allowText) {
        $note = '';
    }

    $errors = [];
    if ($key === '') {
        $errors[] = ['field' => 'head_slug', 'message' => 'Falta la obra a valorar.'];
    }
    if ($rating === false || $rating < 1 || $rating > 5) {
        $errors[] = ['field' => 'rating', 'message' => 'La valoración debe ser de 1 a 5.'];
    }
    if (mb_strlen($note) > REVIEW_NOTE_MAX) {
        $errors[] = ['field' => 'note', 'message' => 'La nota supera 500 caracteres.'];
    }
    if ($errors !== []) {
        json_validation_error($errors);
    }

    $head = review_public_head($key);
    if ($head === null) {
        json_error(404, 'not_found', 'No existe ninguna cabeza pública con ese identificador.');
    }
    $headId = (int) $head['id'];
    $ipHash = ip_hash();

    // Antiabuso básico: ventana de 60 min por usuario o por IP anónima.
    if ($userId !== null) {
        $row = db_one(
            'SELECT COUNT(*) AS total FROM reviews WHERE user_id = :uid
              AND created_at >= UTC_TIMESTAMP() - INTERVAL 60 MINUTE',
            ['uid' => $userId]
        );
        if ((int) ($row['total'] ?? 0) >= REVIEW_RATE_USER) {
            json_error(429, 'rate_limited', 'Demasiadas valoraciones seguidas. Inténtalo más tarde.', ['retry_after_seconds' => 3600]);
        }
    } else {
        $row = db_one(
            'SELECT COUNT(*) AS total FROM reviews WHERE ip_hash = :ip
              AND created_at >= UTC_TIMESTAMP() - INTERVAL 60 MINUTE',
            ['ip' => $ipHash]
        );
        if ((int) ($row['total'] ?? 0) >= REVIEW_RATE_IP) {
            json_error(429, 'rate_limited', 'Demasiadas valoraciones seguidas. Inténtalo más tarde.', ['retry_after_seconds' => 3600]);
        }
    }

    // Solo estrellas (sin texto): se publica al instante y actualiza el
    // agregado. Con texto (allow_text = true, futuro): entra en moderación.
    $status = $note === '' ? 'approved' : 'pending';

    db_exec(
        'INSERT INTO reviews (user_id, head_id, rating, note, status, ip_hash)
         VALUES (:uid, :hid, :rating, :note, :status, :ip)',
        [
            'uid' => $userId,
            'hid' => $headId,
            'rating' => (int) $rating,
            'note' => $note !== '' ? $note : null,
            'status' => $status,
            'ip' => $ipHash,
        ]
    );
    $reviewId = db_last_id();
    if ($status === 'approved') {
        review_recalc_agg($headId);
    }
    audit($userId, $status === 'approved' ? 'review.create.approved' : 'review.create', 'review', $reviewId);

    return ['id' => $reviewId, 'head_id' => $headId, 'head_slug' => (string) $head['slug'], 'status' => $status];
}

function review_to_json(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'head_id' => (int) $row['head_id'],
        'head_slug' => (string) ($row['head_slug'] ?? ''),
        'head_name' => (string) ($row['head_name'] ?? ''),
        'rating' => $row['rating'] === null ? null : (int) $row['rating'],
        'note' => $row['note'],
        'status' => (string) $row['status'],
        'author_name' => $row['author_name'] !== null ? (string) $row['author_name'] : 'Besøkende',
        'created_at' => (string) $row['created_at'],
        'moderated_at' => $row['moderated_at'],
    ];
}

/** Cola de moderación por estado (pending|approved|rejected|all). */
function review_admin_list(string $status): array
{
    $status = strtolower(trim($status));
    $sql = 'SELECT r.*, h.slug AS head_slug, h.name AS head_name, u.display_name AS author_name
              FROM reviews r JOIN heads h ON h.id = r.head_id LEFT JOIN users u ON u.id = r.user_id';
    $params = [];
    if (in_array($status, ['pending', 'approved', 'rejected'], true)) {
        $sql .= ' WHERE r.status = :status';
        $params['status'] = $status;
    }
    $sql .= ' ORDER BY r.created_at DESC, r.id DESC LIMIT 200';
    return array_map('review_to_json', db_all($sql, $params));
}

/** Aprueba/rechaza y recalcula el agregado público. */
function review_moderate(int $reviewId, string $action, array $reviewer): array
{
    $review = db_one('SELECT * FROM reviews WHERE id = :id LIMIT 1', ['id' => $reviewId]);
    if ($review === null) {
        json_error(404, 'not_found', 'No existe esa valoración.');
    }
    if ((string) $review['status'] !== 'pending') {
        json_error(409, 'already_reviewed', 'La valoración ya fue moderada.');
    }
    $status = $action === 'approve' ? 'approved' : 'rejected';
    $reviewerId = (int) $reviewer['id'];
    db_exec(
        'UPDATE reviews SET status = :status, moderated_by = :moderator, moderated_at = UTC_TIMESTAMP()
          WHERE id = :id',
        ['status' => $status, 'moderator' => $reviewerId, 'id' => $reviewId]
    );

    $headId = (int) $review['head_id'];
    review_recalc_agg($headId);

    audit($reviewerId, 'review.' . ($action === 'approve' ? 'approve' : 'reject'), 'review', $reviewId);

    $fresh = db_one(
        'SELECT r.*, h.slug AS head_slug, h.name AS head_name, u.display_name AS author_name
           FROM reviews r JOIN heads h ON h.id = r.head_id LEFT JOIN users u ON u.id = r.user_id
          WHERE r.id = :id LIMIT 1',
        ['id' => $reviewId]
    );
    return review_to_json($fresh ?? []);
}
