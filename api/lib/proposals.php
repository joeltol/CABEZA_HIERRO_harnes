<?php
declare(strict_types=1);

/**
 * F2.5 · Cola de propuestas de helpers (entusiastas del piloto).
 *
 * Un `helper` puede proponer coordenadas, una foto, un informe o una obra nueva
 * en una colección abierta, pero NUNCA publicar, editar ni borrar directamente
 * (esas rutas exigen artist/admin). Artist y admin revisan la cola y aplican.
 */

require_once __DIR__ . '/admin.php';

function proposal_fetch(int $id): ?array
{
    return db_one(
        'SELECT p.*, u.display_name AS author_name, u.email AS author_email,'
        . ' h.name AS head_name, h.slug AS head_slug, r.name AS region_name, r.slug AS region_slug,'
        . ' r.status AS region_status'
        . ' FROM head_proposals p'
        . ' JOIN users u ON u.id = p.proposed_by'
        . ' JOIN regions r ON r.id = p.region_id'
        . ' LEFT JOIN heads h ON h.id = p.head_id'
        . ' WHERE p.id = :id LIMIT 1',
        ['id' => $id]
    );
}

function proposal_to_json(array $row): array
{
    $payload = json_decode((string) ($row['payload_json'] ?? '{}'), true);
    return [
        'id' => (int) $row['id'],
        'head_id' => $row['head_id'] === null ? null : (int) $row['head_id'],
        'head_name' => $row['head_name'],
        'head_slug' => $row['head_slug'],
        'region_id' => (int) $row['region_id'],
        'region_name' => (string) ($row['region_name'] ?? ''),
        'region_slug' => (string) ($row['region_slug'] ?? ''),
        'region_status' => (string) ($row['region_status'] ?? 'open'),
        'type' => (string) $row['type'],
        'payload' => is_array($payload) ? $payload : [],
        'photo_path' => $row['photo_path'],
        'status' => (string) $row['status'],
        'author_name' => (string) ($row['author_name'] ?? ''),
        'author_email' => (string) ($row['author_email'] ?? ''),
        'created_at' => (string) $row['created_at'],
        'reviewed_at' => $row['reviewed_at'],
        'reviewed_by' => $row['reviewed_by'] === null ? null : (int) $row['reviewed_by'],
    ];
}

/**
 * Crea una propuesta. Acepta JSON (coords/report/new) o multipart (photo).
 * Devuelve la fila completa en JSON para el panel.
 */
function proposal_create(array $user, array $input, array $files): array
{
    $type = strtolower(trim((string) ($input['type'] ?? '')));
    if (!in_array($type, ['coords', 'photo', 'report', 'new'], true)) {
        json_validation_error([['field' => 'type', 'message' => 'Tipo de propuesta no válido.']]);
    }

    $headId = null;
    $regionId = 0;
    $head = null;
    $rawHead = $input['head_id'] ?? null;
    if ($rawHead !== null && $rawHead !== '') {
        if (!is_numeric($rawHead) || (int) $rawHead <= 0) {
            json_validation_error([['field' => 'head_id', 'message' => 'La obra no es válida.']]);
        }
        $headId = (int) $rawHead;
        $head = db_one('SELECT * FROM heads WHERE id = :id AND deleted_at IS NULL LIMIT 1', ['id' => $headId]);
        if ($head === null) {
            json_error(404, 'head_not_found', 'No existe esa obra (o está borrada).');
        }
        $regionId = (int) $head['region_id'];
    } else {
        $regionSlug = strtolower(trim((string) ($input['region'] ?? '')));
        $resolved = region_id_by_slug($regionSlug);
        if ($resolved === null) {
            json_validation_error([['field' => 'region', 'message' => 'La colección no es válida.']]);
        }
        $regionId = $resolved;
    }

    $regionStatus = region_status_by_id($regionId) ?? 'closed';
    if ($type === 'new' && $regionStatus !== 'open') {
        json_error(409, 'region_closed', 'Las colecciones cerradas no aceptan obras nuevas; usa una colección abierta.');
    }
    if ($type !== 'new' && $head === null) {
        json_validation_error([['field' => 'head_id', 'message' => 'Este tipo de propuesta necesita una obra existente.']]);
    }

    $payload = [];
    $photoPath = null;
    if ($type === 'coords') {
        $lat = filter_var($input['latitude'] ?? $input['lat'] ?? null, FILTER_VALIDATE_FLOAT);
        $lng = filter_var($input['longitude'] ?? $input['lng'] ?? null, FILTER_VALIDATE_FLOAT);
        if ($lat === false || $lng === false || $lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
            json_validation_error([['field' => 'latitude', 'message' => 'Coordenadas no válidas.']]);
        }
        $payload = ['latitude' => (float) $lat, 'longitude' => (float) $lng];
    } elseif ($type === 'photo') {
        $stored = store_photo_file($files['photo'] ?? []);
        $photoPath = $stored['path'];
    } elseif ($type === 'report') {
        $note = trim((string) ($input['note'] ?? $input['payload']['note'] ?? ''));
        if ($note === '' || mb_strlen($note) > 2000) {
            json_validation_error([['field' => 'note', 'message' => 'Escribe un informe (máx. 2000).']]);
        }
        $payload = ['note' => $note];
    } else {
        $name = trim((string) ($input['name'] ?? ''));
        if ($name === '' || mb_strlen($name) > 120) {
            json_validation_error([['field' => 'name', 'message' => 'La obra nueva necesita un nombre (máx. 120).']]);
        }
        $zone = trim((string) ($input['zone'] ?? ''));
        $payload = ['name' => $name, 'zone' => mb_substr($zone, 0, 80)];
        $coords = validate_head_input([
            'name' => $name,
            'region' => (string) db_one('SELECT slug FROM regions WHERE id = :id', ['id' => $regionId])['slug'],
            'zone' => $zone,
            'latitude' => $input['latitude'] ?? null,
            'longitude' => $input['longitude'] ?? null,
        ]);
        if ($coords['errors'] !== []) {
            json_validation_error($coords['errors']);
        }
        $payload['latitude'] = $coords['values']['latitude'];
        $payload['longitude'] = $coords['values']['longitude'];
    }

    db_exec(
        'INSERT INTO head_proposals (head_id, region_id, proposed_by, type, payload_json, photo_path)
         VALUES (:head_id, :region_id, :proposed_by, :type, :payload_json, :photo_path)',
        [
            'head_id' => $headId,
            'region_id' => $regionId,
            'proposed_by' => (int) $user['id'],
            'type' => $type,
            'payload_json' => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'photo_path' => $photoPath,
        ]
    );
    $proposalId = db_last_id();
    audit((int) $user['id'], 'proposal.create', 'proposal', $proposalId);
    return proposal_to_json(proposal_fetch($proposalId) ?? []);
}

function proposal_review(int $id, string $action, array $reviewer): array
{
    $proposal = proposal_fetch($id);
    if ($proposal === null) {
        json_error(404, 'not_found', 'No existe esa propuesta.');
    }
    if ((string) $proposal['status'] !== 'pending') {
        json_error(409, 'already_reviewed', 'La propuesta ya fue revisada.');
    }
    $reviewerId = (int) $reviewer['id'];
    $payload = json_decode((string) $proposal['payload_json'], true);
    $payload = is_array($payload) ? $payload : [];

    if ($action === 'approve') {
        $headId = $proposal['head_id'] === null ? null : (int) $proposal['head_id'];
        if ((string) $proposal['type'] === 'coords') {
            db_exec(
                'UPDATE heads SET latitude = :latitude, longitude = :longitude WHERE id = :id',
                ['latitude' => (float) $payload['latitude'], 'longitude' => (float) $payload['longitude'], 'id' => $headId]
            );
        } elseif ((string) $proposal['type'] === 'photo') {
            if (empty($proposal['photo_path']) || !is_file(dirname(__DIR__, 2) . '/public/' . $proposal['photo_path'])) {
                json_error(409, 'photo_missing', 'La foto de la propuesta ya no está disponible.');
            }
            attach_head_photo((int) $headId, (string) $proposal['photo_path'], null, null, $reviewerId);
        } elseif ((string) $proposal['type'] === 'new') {
            if ((string) $proposal['region_status'] !== 'open') {
                json_error(409, 'region_closed', 'La colección está cerrada; no se pueden crear obras nuevas.');
            }
            db_exec(
                'INSERT INTO heads (region_id, serial, slug, name, zone, latitude, longitude, published, created_by)
                 VALUES (:region_id, :serial, :slug, :name, :zone, :latitude, :longitude, 0, :created_by)',
                [
                    'region_id' => (int) $proposal['region_id'],
                    'serial' => next_head_serial(),
                    'slug' => unique_head_slug((string) ($payload['name'] ?? 'verk')),
                    'name' => (string) ($payload['name'] ?? 'Uten navn'),
                    'zone' => (string) ($payload['zone'] ?? ''),
                    'latitude' => $payload['latitude'] ?? null,
                    'longitude' => $payload['longitude'] ?? null,
                    'created_by' => $reviewerId,
                ]
            );
            $newId = db_last_id();
            db_exec('INSERT IGNORE INTO head_metrics (head_id) VALUES (:id)', ['id' => $newId]);
            $headId = $newId;
            audit($reviewerId, 'head.create', 'head', $newId);
        }

        db_exec(
            'UPDATE head_proposals SET status = :status, reviewed_by = :reviewer, reviewed_at = UTC_TIMESTAMP() WHERE id = :id',
            ['status' => 'approved', 'reviewer' => $reviewerId, 'id' => $id]
        );
        audit($reviewerId, 'proposal.approve', 'proposal', $id);
    } else {
        db_exec(
            'UPDATE head_proposals SET status = :status, reviewed_by = :reviewer, reviewed_at = UTC_TIMESTAMP() WHERE id = :id',
            ['status' => 'rejected', 'reviewer' => $reviewerId, 'id' => $id]
        );
        audit($reviewerId, 'proposal.reject', 'proposal', $id);
    }

    return proposal_to_json(proposal_fetch($id) ?? []);
}
