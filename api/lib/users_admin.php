<?php
declare(strict_types=1);

/**
 * F19 · Gestión completa de usuarios desde el panel (solo superadmin).
 *
 * - Listado con métricas reales: hallazgos sincronizados, días activos, tiempo
 *   acumulado de uso y modo (Solo App / Solo HTML / App + HTML / Sin actividad).
 * - Alta con password_hash() y rol válido de la jerarquía de 5 roles.
 * - Cambio de rol y borrado atómico en cascada (RGPD), protegiendo siempre al
 *   último superadmin activo.
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/roles.php';
require_once __DIR__ . '/admin.php';
require_once __DIR__ . '/reviews.php';

const ADMIN_USER_NAME_MAX = 80;
const ADMIN_USER_MODE_LABELS = [
    'app' => 'Solo App',
    'html' => 'Solo HTML',
    'both' => 'App + HTML',
    'none' => 'Sin actividad',
];

function admin_user_mode_from_telemetry(?string $modes): array
{
    $modes = (string) $modes;
    $hasApp = str_contains($modes, 'app');
    $hasHtml = str_contains($modes, 'html');
    if ($hasApp && $hasHtml) {
        return ['key' => 'both', 'label' => ADMIN_USER_MODE_LABELS['both']];
    }
    if ($hasApp) {
        return ['key' => 'app', 'label' => ADMIN_USER_MODE_LABELS['app']];
    }
    if ($hasHtml) {
        return ['key' => 'html', 'label' => ADMIN_USER_MODE_LABELS['html']];
    }
    return ['key' => 'none', 'label' => ADMIN_USER_MODE_LABELS['none']];
}

/** Métricas diarias de telemetría por usuario (días activos, tiempo, sesiones, modos). */
function admin_user_usage_map(): array
{
    $rows = db_all(
        'SELECT user_id, COUNT(DISTINCT day) AS days_active,
                COALESCE(SUM(active_seconds), 0) AS active_seconds,
                COALESCE(SUM(sessions), 0) AS sessions,
                GROUP_CONCAT(DISTINCT mode) AS modes
           FROM usage_daily
          WHERE user_id IS NOT NULL
          GROUP BY user_id'
    );
    $map = [];
    foreach ($rows as $row) {
        $map[(int) $row['user_id']] = $row;
    }
    return $map;
}

/** Fila de usuario + métricas → JSON del panel. */
function admin_user_to_json(array $row, array $usage = []): array
{
    $mode = admin_user_mode_from_telemetry($usage['modes'] ?? null);
    $seconds = (int) ($usage['active_seconds'] ?? 0);
    return [
        'id' => (int) $row['id'],
        'name' => (string) $row['display_name'],
        'display_name' => (string) $row['display_name'],
        'email' => (string) $row['email'],
        'role' => (string) $row['role'],
        'created_at' => (string) ($row['created_at'] ?? ''),
        'last_seen_at' => $row['last_seen_at'] !== null ? (string) $row['last_seen_at'] : null,
        'found_synced' => (int) ($row['found_synced'] ?? 0),
        'days_active' => (int) ($usage['days_active'] ?? 0),
        'active_seconds' => $seconds,
        'usage_minutes' => (int) round($seconds / 60),
        'sessions' => (int) ($usage['sessions'] ?? 0),
        'mode' => $mode['label'],
        'mode_key' => $mode['key'],
    ];
}

function admin_user_sql(): string
{
    return 'SELECT u.id, u.display_name, u.email, u.role, u.created_at,
                   COALESCE(u.last_seen_at, (SELECT MAX(s.last_seen_at) FROM sessions s WHERE s.user_id = u.id)) AS last_seen_at,
                   (SELECT COUNT(*) FROM visits v WHERE v.user_id = u.id) AS found_synced
              FROM users u';
}

function admin_user_fetch(int $userId): ?array
{
    $row = db_one(admin_user_sql() . ' WHERE u.id = :id AND u.deleted_at IS NULL LIMIT 1', ['id' => $userId]);
    if ($row === null) {
        return null;
    }
    $usageMap = admin_user_usage_map();
    return admin_user_to_json($row, $usageMap[$userId] ?? []);
}

/**
 * Listado filtrable por texto y por rol + conteos por rol.
 *
 * @return array<string, mixed>
 */
function admin_users_list(string $query = '', string $roleFilter = ''): array
{
    $roleCounts = array_fill_keys(APP_ROLES, 0);
    $all = db_all("SELECT role, COUNT(*) AS total FROM users WHERE deleted_at IS NULL GROUP BY role");
    foreach ($all as $row) {
        $role = (string) $row['role'];
        if (array_key_exists($role, $roleCounts)) {
            $roleCounts[$role] = (int) $row['total'];
        }
    }

    $where = ['u.deleted_at IS NULL'];
    $params = [];
    $query = trim($query);
    if ($query !== '') {
        $like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], substr($query, 0, 120)) . '%';
        // Un solo marcador :q (PDO con prepares nativos no permite reutilizarlo).
        $where[] = "CONCAT(COALESCE(u.display_name, ''), ' ', u.email) LIKE :q";
        $params['q'] = $like;
    }
    $roleFilter = strtolower(trim($roleFilter));
    if ($roleFilter !== '' && in_array($roleFilter, APP_ROLES, true)) {
        $where[] = 'u.role = :role';
        $params['role'] = $roleFilter;
    }
    $sql = admin_user_sql() . ' WHERE ' . implode(' AND ', $where)
        . " ORDER BY FIELD(u.role, 'superadmin', 'artist', 'helper', 'pilot', 'user'), u.created_at DESC, u.id DESC";
    $rows = db_all($sql, $params);
    $usageMap = admin_user_usage_map();
    $users = [];
    foreach ($rows as $row) {
        $users[] = admin_user_to_json($row, $usageMap[(int) $row['id']] ?? []);
    }

    return [
        'total' => array_sum($roleCounts),
        'counts' => $roleCounts,
        'by_role' => $roleCounts,
        'filtered' => count($users),
        'filters' => ['query' => $query, 'role' => $roleFilter !== '' ? $roleFilter : null],
        'users' => $users,
    ];
}

/**
 * Alta de usuario desde el panel.
 *
 * @param array<string, mixed> $input
 * @return array<string, mixed> usuario creado
 */
function admin_user_create(array $input, int $actorId): array
{
    $errors = [];
    $name = trim((string) ($input['name'] ?? $input['display_name'] ?? ''));
    if ($name === '') {
        $errors[] = ['field' => 'name', 'message' => 'El nombre es obligatorio.'];
    } elseif (mb_strlen($name) > ADMIN_USER_NAME_MAX) {
        $errors[] = ['field' => 'name', 'message' => 'El nombre supera 80 caracteres.'];
    }
    $email = normalize_email($input['email'] ?? null);
    if ($email === null) {
        $errors[] = ['field' => 'email', 'message' => 'El correo no es válido.'];
    }
    $password = is_string($input['password'] ?? null) ? (string) $input['password'] : '';
    if (strlen($password) < PASSWORD_MIN_LENGTH) {
        $errors[] = ['field' => 'password', 'message' => 'La contraseña debe tener al menos ' . PASSWORD_MIN_LENGTH . ' caracteres.'];
    }
    $role = role_normalize($input['role'] ?? null);
    if ($role === null) {
        $errors[] = ['field' => 'role', 'message' => 'Rol no válido: usa superadmin, artist, helper, pilot o user.'];
    }
    if ($errors !== []) {
        json_validation_error($errors);
    }
    if (db_one('SELECT id FROM users WHERE email = :email LIMIT 1', ['email' => $email]) !== null) {
        json_error(409, 'email_taken', 'Ya existe una cuenta con ese correo.');
    }

    db_exec(
        'INSERT INTO users (email, password_hash, display_name, role, locale)
         VALUES (:email, :hash, :name, :role, :locale)',
        [
            'email' => $email,
            'hash' => password_hash($password, PASSWORD_DEFAULT),
            'name' => substr($name, 0, ADMIN_USER_NAME_MAX),
            'role' => $role,
            'locale' => 'nb',
        ]
    );
    $userId = db_last_id();
    db_exec(
        "INSERT INTO consents (user_id, purpose, version, granted, ip_hash)
         VALUES (:uid, 'account', '1.0', 1, :ip)",
        ['uid' => $userId, 'ip' => ip_hash()]
    );
    audit($actorId, 'user.create', 'user', $userId);
    return admin_user_fetch($userId);
}

/** Número de superadmins activos (no borrados). */
function admin_active_superadmin_count(): int
{
    $row = db_one(
        "SELECT COUNT(*) AS total FROM users WHERE role = 'superadmin' AND deleted_at IS NULL"
    );
    return (int) ($row['total'] ?? 0);
}

/**
 * Cambia el rol de un usuario. Bloquea degradar al último superadmin activo.
 *
 * @return array<string, mixed> usuario actualizado
 */
function admin_user_set_role(int $userId, mixed $newRole, int $actorId): array
{
    $role = role_normalize($newRole);
    if ($role === null) {
        json_validation_error([['field' => 'role', 'message' => 'Rol no válido: usa superadmin, artist, helper, pilot o user.']]);
    }
    $user = db_one('SELECT id, email, role FROM users WHERE id = :id AND deleted_at IS NULL LIMIT 1', ['id' => $userId]);
    if ($user === null) {
        json_error(404, 'not_found', 'No existe ese usuario.');
    }
    $currentRole = (string) $user['role'];
    if ($currentRole === ROLE_SUPERADMIN && $role !== ROLE_SUPERADMIN && admin_active_superadmin_count() <= 1) {
        json_error(409, 'last_superadmin', 'No se puede degradar al último superadmin activo.');
    }
    db_exec('UPDATE users SET role = :role WHERE id = :id', ['role' => $role, 'id' => $userId]);
    audit($actorId, 'user.role', 'user', $userId);
    return admin_user_fetch($userId);
}

/**
 * Borrado en cascada compartido por el panel (superadmin) y el autoservicio
 * GDPR. `$anonymousAudit` registra solo un evento técnico sin actor ni id
 * (account.self_delete), sin nombre ni email.
 *
 * @return array{cascaded: array<string,int>, deleted: bool}
 */
function user_delete_cascade(int $userId, string $email, ?int $actorId, bool $anonymousAudit = false): array
{
    $pdo = db();
    $pdo->beginTransaction();
    try {
        // Reseñas del usuario: se recuerdan las cabezas afectadas para recalcular
        // su media agregada tras el borrado (sin valoraciones fantasma).
        $reviewHeads = db_all('SELECT DISTINCT head_id FROM reviews WHERE user_id = :id', ['id' => $userId]);
        $cascaded = [
            'sessions' => db_exec('DELETE FROM sessions WHERE user_id = :id', ['id' => $userId]),
            'visits' => db_exec('DELETE FROM visits WHERE user_id = :id', ['id' => $userId]),
            'reviews' => db_exec('DELETE FROM reviews WHERE user_id = :id', ['id' => $userId]),
            'bucketlist' => db_exec('DELETE FROM bucketlist WHERE user_id = :id', ['id' => $userId]),
            'user_settings' => db_exec('DELETE FROM user_settings WHERE user_id = :id', ['id' => $userId]),
            'consents' => db_exec('DELETE FROM consents WHERE user_id = :id', ['id' => $userId]),
            'push_subscriptions' => db_exec('DELETE FROM push_subscriptions WHERE user_id = :id', ['id' => $userId]),
            'head_proposals' => db_exec('DELETE FROM head_proposals WHERE proposed_by = :id', ['id' => $userId]),
            'transfer_codes' => db_exec('DELETE FROM transfer_codes WHERE user_id = :id', ['id' => $userId]),
            'photos_anonymized' => db_exec('UPDATE head_photos SET uploaded_by = NULL WHERE uploaded_by = :id', ['id' => $userId]),
            'telemetry_devices_unlinked' => db_exec('UPDATE client_devices SET user_id = NULL WHERE user_id = :id', ['id' => $userId]),
            'telemetry_usage_unlinked' => db_exec('UPDATE usage_daily SET user_id = NULL WHERE user_id = :id', ['id' => $userId]),
            'login_throttle' => db_exec(
                'DELETE FROM login_throttle WHERE key_hash = :key',
                ['key' => login_email_key($email)]
            ),
        ];
        db_exec('UPDATE head_proposals SET reviewed_by = NULL WHERE reviewed_by = :id', ['id' => $userId]);
        db_exec('UPDATE reviews SET moderated_by = NULL WHERE moderated_by = :id', ['id' => $userId]);
        db_exec('UPDATE audit_log SET actor_id = NULL WHERE actor_id = :id', ['id' => $userId]);
        // Auditoría antes de borrar la fila (si el superadmin se borra a sí mismo,
        // la FK ON DELETE SET NULL deja el actor en NULL sin romper la inserción).
        if ($anonymousAudit) {
            audit(null, 'account.self_delete', 'account', null);
        } else {
            audit($actorId, 'user.delete', 'user', $userId);
        }
        $deleted = db_exec('DELETE FROM users WHERE id = :id', ['id' => $userId]);
        foreach ($reviewHeads as $row) {
            review_recalc_agg((int) $row['head_id']);
        }
        $pdo->commit();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $error;
    }

    return ['deleted' => $deleted > 0, 'cascaded' => $cascaded];
}

/**
 * Borrado atómico en cascada desde el panel. Bloquea borrar al último
 * superadmin activo.
 *
 * @return array<string, mixed>
 */
function admin_user_delete(int $userId, int $actorId): array
{
    $user = db_one('SELECT id, email, role FROM users WHERE id = :id AND deleted_at IS NULL LIMIT 1', ['id' => $userId]);
    if ($user === null) {
        json_error(404, 'not_found', 'No existe ese usuario.');
    }
    if ((string) $user['role'] === ROLE_SUPERADMIN && admin_active_superadmin_count() <= 1) {
        json_error(409, 'last_superadmin', 'No se puede borrar al último superadmin activo.');
    }
    $result = user_delete_cascade($userId, (string) $user['email'], $actorId, false);
    return ['deleted' => $result['deleted'], 'ok' => true, 'user_id' => $userId, 'cascaded' => $result['cascaded']];
}
