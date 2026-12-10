<?php
declare(strict_types=1);

/**
 * F5 · Hitos sobrios (tablas achievements / user_achievements de 001_init.sql).
 *
 * - Catálogo centrado en la obra (sin rankings ni competición).
 * - `achievement_state()` devuelve catálogo + progreso + fechas de desbloqueo.
 * - `achievement_evaluate()` desbloquea los hitos cumplidos y devuelve los
 *   recién desbloqueados (lo usa POST /api/sync).
 */

/** Catálogo activo ordenado por id. */
function achievement_catalog(): array
{
    return db_all('SELECT id, code, title, description, rule_json FROM achievements WHERE active = 1 ORDER BY id ASC');
}

/** Regla decodificada de una fila de achievements (nunca lanza). */
function achievement_rule(array $row): array
{
    $rule = json_decode((string) ($row['rule_json'] ?? 'null'), true);
    return is_array($rule) ? $rule : [];
}

/** Catálogo público (sin progreso de usuario). */
function achievement_catalog_public(): array
{
    return array_map(static function (array $row): array {
        return [
            'code' => (string) $row['code'],
            'title' => (string) $row['title'],
            'description' => (string) $row['description'],
            'rule' => achievement_rule($row),
        ];
    }, achievement_catalog());
}

/** Métricas de progreso del usuario: hallazgos globales y por región. */
function achievement_metrics(int $userId): array
{
    $row = db_one('SELECT COUNT(*) AS total FROM visits WHERE user_id = :uid', ['uid' => $userId]);
    $foundCount = (int) ($row['total'] ?? 0);

    $totalRow = db_one(
        'SELECT COUNT(*) AS total FROM heads WHERE published = 1 AND deleted_at IS NULL
            AND latitude IS NOT NULL AND longitude IS NOT NULL
            AND (publish_at IS NULL OR publish_at <= UTC_TIMESTAMP())'
    );

    $regions = db_all(
        'SELECT r.slug, r.name,
                COUNT(DISTINCT CASE WHEN v.id IS NOT NULL THEN h.id END) AS found,
                COUNT(h.id) AS total
           FROM regions r
           JOIN heads h ON h.region_id = r.id AND h.published = 1 AND h.deleted_at IS NULL
                AND h.latitude IS NOT NULL AND h.longitude IS NOT NULL
           LEFT JOIN visits v ON v.head_id = h.id AND v.user_id = :uid
          GROUP BY r.slug, r.name
          ORDER BY r.id ASC',
        ['uid' => $userId]
    );

    $byRegion = [];
    foreach ($regions as $region) {
        $byRegion[(string) $region['slug']] = [
            'slug' => (string) $region['slug'],
            'name' => (string) $region['name'],
            'found' => (int) $region['found'],
            'total' => (int) $region['total'],
        ];
    }
    return [
        'found_count' => $foundCount,
        'total_heads' => (int) ($totalRow['total'] ?? 0),
        'regions' => $byRegion,
    ];
}

/** Progreso de un hito según su regla (`found` | `region`). */
function achievement_progress_item(array $row, array $metrics): array
{
    $rule = achievement_rule($row);
    $current = 0;
    $target = 0;
    $type = (string) ($rule['type'] ?? '');
    if ($type === 'found') {
        $current = (int) $metrics['found_count'];
        $target = (int) ($rule['count'] ?? 0);
    } elseif ($type === 'region') {
        $region = $metrics['regions'][(string) ($rule['region'] ?? '')] ?? null;
        if (is_array($region)) {
            $current = (int) $region['found'];
            $target = (int) $region['total'];
        }
    }
    return [
        'id' => (int) $row['id'],
        'code' => (string) $row['code'],
        'title' => (string) $row['title'],
        'description' => (string) $row['description'],
        'rule' => $rule,
        'current' => $current,
        'target' => $target,
        'completed' => $target > 0 && $current >= $target,
    ];
}

/** Catálogo + progreso + fechas de desbloqueo del usuario. */
function achievement_state(int $userId): array
{
    $metrics = achievement_metrics($userId);
    $unlocked = [];
    $rows = db_all(
        'SELECT a.code, ua.unlocked_at FROM user_achievements ua
           JOIN achievements a ON a.id = ua.achievement_id
          WHERE ua.user_id = :uid',
        ['uid' => $userId]
    );
    foreach ($rows as $row) {
        $unlocked[(string) $row['code']] = (string) $row['unlocked_at'];
    }

    $items = [];
    foreach (achievement_catalog() as $row) {
        $item = achievement_progress_item($row, $metrics);
        $item['unlocked_at'] = $unlocked[$item['code']] ?? null;
        $items[] = $item;
    }
    return [
        'achievements' => $items,
        'found_count' => (int) $metrics['found_count'],
        'total_heads' => (int) $metrics['total_heads'],
        'regions' => array_values($metrics['regions']),
    ];
}

/** Desbloquea los hitos cumplidos y devuelve los recién desbloqueados. */
function achievement_evaluate(int $userId): array
{
    $metrics = achievement_metrics($userId);
    $existing = [];
    $rows = db_all(
        'SELECT a.code FROM user_achievements ua JOIN achievements a ON a.id = ua.achievement_id
          WHERE ua.user_id = :uid',
        ['uid' => $userId]
    );
    foreach ($rows as $row) {
        $existing[(string) $row['code']] = true;
    }

    $newly = [];
    foreach (achievement_catalog() as $row) {
        $item = achievement_progress_item($row, $metrics);
        if (!$item['completed'] || isset($existing[$item['code']])) {
            continue;
        }
        db_exec(
            'INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (:uid, :aid)',
            ['uid' => $userId, 'aid' => $item['id']]
        );
        $item['unlocked_at'] = gmdate('Y-m-d H:i:s');
        $newly[] = $item;
    }
    return $newly;
}
