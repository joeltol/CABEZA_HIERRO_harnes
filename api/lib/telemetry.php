<?php
declare(strict_types=1);

/**
 * F19 · Telemetría ligera App vs HTML y estadísticas reales del panel.
 *
 * - POST /api/telemetry: pulso anónimo (device_id UUID, mode app|html,
 *   active_seconds 0..300, installed). Sin IP en claro (solo ip_hash para el
 *   rate limit). Si hay sesión, el dispositivo y el uso quedan vinculados al
 *   usuario para la gestión de usuarios.
 * - GET /api/admin/stats (superadmin): usuarios por rol, instalaciones PWA,
 *   App vs HTML, tiempo/días activos, concurrencia (online_now y pico diario)
 *   y serie diaria de 14 días.
 *
 * Tablas: client_devices, usage_daily, usage_peaks y telemetry_rate (009).
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

const TELEMETRY_ACTIVE_MAX = 300;
const TELEMETRY_ONLINE_WINDOW_SECONDS = 180;   // «a la vez»: últimos 3 minutos
const TELEMETRY_SESSION_GAP_SECONDS = 90;      // heartbeat 45 s: > 90 s = nueva sesión
const TELEMETRY_RATE_WINDOW_MIN = 10;
// 600/10 min por IP (varios dispositivos tras una misma NAT) y 40/10 min por
// device_id (el heartbeat real es 1 pulso/45 s ≈ 13 por ventana).
const TELEMETRY_RATE_IP_MAX = 600;
const TELEMETRY_RATE_DEVICE_MAX = 40;

/** UUID canónico en minúsculas o null. */
function telemetry_uuid(mixed $value): ?string
{
    $id = is_string($value) ? strtolower(trim($value)) : '';
    if (preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/', $id) !== 1) {
        return null;
    }
    return $id;
}

/** Rate limit por ip_hash y por dispositivo: 40/10 min por device, 600 por IP. */
function telemetry_rate_check(string $deviceId): void
{
    $ip = ip_hash();
    $deviceKey = hash('sha256', 'device:' . $deviceId);
    db_exec(
        'DELETE FROM telemetry_rate WHERE created_at < UTC_TIMESTAMP() - INTERVAL ' . TELEMETRY_RATE_WINDOW_MIN . ' MINUTE'
    );
    $ipRow = db_one(
        'SELECT COUNT(*) AS total FROM telemetry_rate
          WHERE ip_hash = :ip AND created_at >= UTC_TIMESTAMP() - INTERVAL ' . TELEMETRY_RATE_WINDOW_MIN . ' MINUTE',
        ['ip' => $ip]
    );
    $deviceRow = db_one(
        'SELECT COUNT(*) AS total FROM telemetry_rate
          WHERE device_key = :device_key AND created_at >= UTC_TIMESTAMP() - INTERVAL ' . TELEMETRY_RATE_WINDOW_MIN . ' MINUTE',
        ['device_key' => $deviceKey]
    );
    if ((int) ($ipRow['total'] ?? 0) >= TELEMETRY_RATE_IP_MAX || (int) ($deviceRow['total'] ?? 0) >= TELEMETRY_RATE_DEVICE_MAX) {
        json_error(429, 'rate_limited', 'Demasiados pulsos de telemetría. Espera unos minutos.', [
            'retry_after_seconds' => TELEMETRY_RATE_WINDOW_MIN * 60,
        ]);
    }
    db_exec(
        'INSERT INTO telemetry_rate (ip_hash, device_key) VALUES (:ip, :device_key)',
        ['ip' => $ip, 'device_key' => $deviceKey]
    );
}

/** Dispositivos conectados ahora mismo (visto en los últimos 3 minutos). */
function telemetry_online_now(): int
{
    $row = db_one(
        'SELECT COUNT(DISTINCT device_id) AS total FROM client_devices
          WHERE last_seen_at >= UTC_TIMESTAMP() - INTERVAL ' . TELEMETRY_ONLINE_WINDOW_SECONDS . ' SECOND'
    );
    return (int) ($row['total'] ?? 0);
}

/**
 * Ingesta un pulso de uso. Valida y acota; devuelve el estado público.
 *
 * @param array<string, mixed> $input
 * @return array<string, mixed>
 */
function telemetry_ingest(array $input): array
{
    $deviceId = telemetry_uuid($input['device_id'] ?? null);
    if ($deviceId === null) {
        json_error(422, 'validation_failed', 'device_id debe ser un UUID válido.', ['field' => 'device_id']);
    }
    telemetry_rate_check($deviceId);
    $modeRaw = strtolower(trim((string) ($input['mode'] ?? 'html')));
    if (!in_array($modeRaw, ['app', 'html'], true)) {
        json_error(422, 'validation_failed', 'mode debe ser «app» o «html».', ['field' => 'mode']);
    }
    $mode = $modeRaw;
    if (array_key_exists('active_seconds', $input) && !is_numeric($input['active_seconds'])) {
        json_error(422, 'validation_failed', 'active_seconds debe ser numérico (0-300).', ['field' => 'active_seconds']);
    }
    $active = (int) round((float) ($input['active_seconds'] ?? 0));
    $active = max(0, min(TELEMETRY_ACTIVE_MAX, $active));
    $installedInput = filter_var($input['installed'] ?? false, FILTER_VALIDATE_BOOLEAN);
    // Standalone confirmado = app instalada, aunque el evento appinstalled no llegara.
    $installed = $installedInput || $mode === 'app';

    $user = session_user();
    $sessionUserId = $user === null ? null : (int) $user['id'];

    $pdo = db();
    $pdo->beginTransaction();
    try {
        $existing = db_one(
            'SELECT id, user_id, TIMESTAMPDIFF(SECOND, last_seen_at, UTC_TIMESTAMP()) AS gap
               FROM client_devices WHERE device_id = :device FOR UPDATE',
            ['device' => $deviceId]
        );
        $newDevice = $existing === null;
        $gap = $existing === null ? null : $existing['gap'];
        $newSession = $newDevice || $gap === null || (int) $gap > TELEMETRY_SESSION_GAP_SECONDS;
        $effectiveUser = $sessionUserId !== null
            ? $sessionUserId
            : ($existing !== null && $existing['user_id'] !== null ? (int) $existing['user_id'] : null);

        if ($newDevice) {
            db_exec(
                'INSERT INTO client_devices (device_id, user_id, mode, installed_at, first_seen_at, last_seen_at, last_pulse_at, total_active_seconds)
                 VALUES (:device, :uid, :mode, :installed, UTC_TIMESTAMP(), UTC_TIMESTAMP(), UTC_TIMESTAMP(), :active)',
                [
                    'device' => $deviceId,
                    'uid' => $effectiveUser,
                    'mode' => $mode,
                    'installed' => $installed ? gmdate('Y-m-d H:i:s') : null,
                    'active' => $active,
                ]
            );
            $deviceRowId = db_last_id();
        } else {
            db_exec(
                'UPDATE client_devices
                    SET user_id = COALESCE(:uid, user_id), mode = :mode,
                        installed_at = COALESCE(installed_at, :installed),
                        last_seen_at = UTC_TIMESTAMP(), last_pulse_at = UTC_TIMESTAMP(),
                        total_active_seconds = total_active_seconds + :active
                  WHERE id = :id',
                [
                    'uid' => $effectiveUser,
                    'mode' => $mode,
                    'installed' => $installed ? gmdate('Y-m-d H:i:s') : null,
                    'active' => $active,
                    'id' => (int) $existing['id'],
                ]
            );
            $deviceRowId = (int) $existing['id'];
        }

        $day = gmdate('Y-m-d');
        db_exec(
            'INSERT INTO usage_daily (day, device_id, user_id, mode, active_seconds, sessions)
             VALUES (:day, :device, :uid, :mode, :active, :sessions)
             ON DUPLICATE KEY UPDATE
               user_id = COALESCE(VALUES(user_id), user_id),
               active_seconds = active_seconds + VALUES(active_seconds),
               sessions = sessions + VALUES(sessions)',
            [
                'day' => $day,
                'device' => $deviceId,
                'uid' => $effectiveUser,
                'mode' => $mode,
                'active' => $active,
                'sessions' => $newSession ? 1 : 0,
            ]
        );

        $onlineNow = telemetry_online_now();
        db_exec(
            'INSERT INTO usage_peaks (day, peak_concurrent) VALUES (:day, :online)
             ON DUPLICATE KEY UPDATE peak_concurrent = GREATEST(peak_concurrent, VALUES(peak_concurrent))',
            ['day' => $day, 'online' => $onlineNow]
        );
        $peakRow = db_one('SELECT peak_concurrent FROM usage_peaks WHERE day = :day', ['day' => $day]);
        $peakToday = (int) ($peakRow['peak_concurrent'] ?? $onlineNow);
        $pdo->commit();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $error;
    }

    return [
        'recorded' => [
            'device_id' => $deviceId,
            'mode' => $mode,
            'active_seconds' => $active,
            'installed' => $installed,
            'new_session' => $newSession,
            'user_linked' => $effectiveUser !== null,
            'device_row' => $deviceRowId,
        ],
        'online_now' => $onlineNow,
        'online_window_seconds' => TELEMETRY_ONLINE_WINDOW_SECONDS,
        'peak_today' => $peakToday,
    ];
}

/**
 * Estadísticas completas del panel (solo superadmin).
 *
 * Forma:
 *   users: total, by_role{5}, new_today, new_7d, new_30d
 *   installations: total, pwa_installed
 *   app_vs_html: app_only_devices, html_only_devices, both_devices,
 *                installed_but_html, installed_but_html_pct,
 *                app_sessions, html_sessions, devices_with_app, devices_with_html
 *   usage: total_active_seconds, total_minutes, total_sessions, active_days,
 *          avg_seconds_per_session, avg_seconds_per_day,
 *          avg_minutes_per_session, avg_minutes_per_day,
 *          active_users, avg_active_days_per_user, total_active_days
 *   concurrency: online_now, window_seconds, peak_today, peak_all_time, peak_all_time_day
 *   daily: [14 days] date, active_users, active_devices, app_sessions,
 *          html_sessions, total_active_seconds, total_minutes, peak_concurrent
 *
 * @return array<string, mixed>
 */
function telemetry_admin_stats(): array
{
    // --- Usuarios registrados ---
    $roleRows = db_all(
        "SELECT role, COUNT(*) AS total FROM users WHERE deleted_at IS NULL GROUP BY role"
    );
    $byRole = array_fill_keys(APP_ROLES, 0);
    foreach ($roleRows as $row) {
        $role = (string) $row['role'];
        if (array_key_exists($role, $byRole)) {
            $byRole[$role] = (int) $row['total'];
        }
    }
    $usersTotal = array_sum($byRole);
    $newToday = (int) (db_one(
        "SELECT COUNT(*) AS total FROM users WHERE deleted_at IS NULL AND created_at >= UTC_DATE()"
    )['total'] ?? 0);
    $new7 = (int) (db_one(
        "SELECT COUNT(*) AS total FROM users WHERE deleted_at IS NULL AND created_at >= UTC_TIMESTAMP() - INTERVAL 7 DAY"
    )['total'] ?? 0);
    $new30 = (int) (db_one(
        "SELECT COUNT(*) AS total FROM users WHERE deleted_at IS NULL AND created_at >= UTC_TIMESTAMP() - INTERVAL 30 DAY"
    )['total'] ?? 0);

    // --- Dispositivos: instalación y modos usados ---
    $devices = db_all(
        'SELECT d.device_id, d.mode AS current_mode, d.installed_at,
                (SELECT GROUP_CONCAT(DISTINCT u.mode) FROM usage_daily u WHERE u.device_id = d.device_id) AS used_modes
           FROM client_devices d'
    );
    $appOnly = 0;
    $htmlOnly = 0;
    $both = 0;
    $devicesWithApp = 0;
    $devicesWithHtml = 0;
    $installedDevices = 0;
    $installedButHtml = 0;
    foreach ($devices as $device) {
        $modes = (string) ($device['used_modes'] ?? '');
        $hasApp = str_contains($modes, 'app') || (string) $device['current_mode'] === 'app';
        $hasHtml = str_contains($modes, 'html') || (string) $device['current_mode'] === 'html';
        if ($hasApp) $devicesWithApp++;
        if ($hasHtml) $devicesWithHtml++;
        if ($hasApp && !$hasHtml) $appOnly++;
        elseif ($hasHtml && !$hasApp) $htmlOnly++;
        elseif ($hasApp && $hasHtml) $both++;
        $installed = $device['installed_at'] !== null;
        if ($installed) {
            $installedDevices++;
            if ($hasHtml) $installedButHtml++;
        }
    }
    $installedPct = $installedDevices > 0 ? round($installedButHtml / $installedDevices * 100, 1) : 0.0;

    // --- Sesiones y tiempo por modo ---
    $modeAgg = db_all(
        'SELECT mode, COALESCE(SUM(sessions), 0) AS sessions, COALESCE(SUM(active_seconds), 0) AS seconds
           FROM usage_daily GROUP BY mode'
    );
    $sessionsByMode = ['app' => 0, 'html' => 0];
    $secondsByMode = ['app' => 0, 'html' => 0];
    foreach ($modeAgg as $row) {
        $mode = (string) $row['mode'];
        if (isset($sessionsByMode[$mode])) {
            $sessionsByMode[$mode] = (int) $row['sessions'];
            $secondsByMode[$mode] = (int) $row['seconds'];
        }
    }
    $totalSessions = $sessionsByMode['app'] + $sessionsByMode['html'];
    $totalSeconds = $secondsByMode['app'] + $secondsByMode['html'];

    $dayAgg = db_all(
        "SELECT COUNT(*) AS active_days, COALESCE(SUM(active_seconds), 0) AS seconds
           FROM (SELECT day, SUM(active_seconds) AS active_seconds FROM usage_daily GROUP BY day) t"
    );
    $activeDays = (int) ($dayAgg[0]['active_days'] ?? 0);

    // Días activos por usuario (solo usuarios con telemetría vinculada).
    $perUserDays = db_all(
        'SELECT user_id, COUNT(DISTINCT day) AS days FROM usage_daily
          WHERE user_id IS NOT NULL GROUP BY user_id'
    );
    $activeUsers = count($perUserDays);
    $totalActiveDays = 0;
    foreach ($perUserDays as $row) {
        $totalActiveDays += (int) $row['days'];
    }

    // --- Concurrencia ---
    $onlineNow = telemetry_online_now();
    $peakTodayRow = db_one('SELECT peak_concurrent FROM usage_peaks WHERE day = :day', ['day' => gmdate('Y-m-d')]);
    $peakToday = (int) ($peakTodayRow['peak_concurrent'] ?? 0);
    $peakAll = db_one('SELECT day, peak_concurrent FROM usage_peaks ORDER BY peak_concurrent DESC, day DESC LIMIT 1');

    // --- Serie diaria de los últimos 14 días (UTC) ---
    $dailyMap = [];
    $dailyRows = db_all(
        "SELECT day, COUNT(DISTINCT device_id) AS devices,
                COUNT(DISTINCT CASE WHEN user_id IS NOT NULL THEN user_id END) AS users,
                COALESCE(SUM(CASE WHEN mode = 'app' THEN sessions ELSE 0 END), 0) AS app_sessions,
                COALESCE(SUM(CASE WHEN mode = 'html' THEN sessions ELSE 0 END), 0) AS html_sessions,
                COALESCE(SUM(active_seconds), 0) AS seconds
           FROM usage_daily
          WHERE day >= UTC_DATE() - INTERVAL 13 DAY
          GROUP BY day"
    );
    foreach ($dailyRows as $row) {
        $dailyMap[(string) $row['day']] = $row;
    }
    $peakRows = db_all('SELECT day, peak_concurrent FROM usage_peaks WHERE day >= UTC_DATE() - INTERVAL 13 DAY');
    $peakMap = [];
    foreach ($peakRows as $row) {
        $peakMap[(string) $row['day']] = (int) $row['peak_concurrent'];
    }
    $daily = [];
    $today = new DateTimeImmutable('now', new DateTimeZone('UTC'));
    for ($i = 13; $i >= 0; $i--) {
        $date = $today->modify('-' . $i . ' days')->format('Y-m-d');
        $row = $dailyMap[$date] ?? null;
        $seconds = $row ? (int) $row['seconds'] : 0;
        $daily[] = [
            'date' => $date,
            'active_users' => $row ? (int) $row['users'] : 0,
            'active_devices' => $row ? (int) $row['devices'] : 0,
            'app_sessions' => $row ? (int) $row['app_sessions'] : 0,
            'html_sessions' => $row ? (int) $row['html_sessions'] : 0,
            'total_active_seconds' => $seconds,
            'total_minutes' => round($seconds / 60, 1),
            'peak_concurrent' => $peakMap[$date] ?? 0,
        ];
    }

    return [
        'users' => [
            'total' => $usersTotal,
            'by_role' => $byRole,
            'new_today' => $newToday,
            'new_7d' => $new7,
            'new_30d' => $new30,
        ],
        'installations' => [
            'total' => $installedDevices,
            'pwa_installed' => $installedDevices,
            'devices_total' => count($devices),
        ],
        'app_vs_html' => [
            'app_only_devices' => $appOnly,
            'html_only_devices' => $htmlOnly,
            'both_devices' => $both,
            'installed_but_html' => $installedButHtml,
            'installed_but_html_pct' => $installedPct,
            'app_sessions' => $sessionsByMode['app'],
            'html_sessions' => $sessionsByMode['html'],
            'devices_with_app' => $devicesWithApp,
            'devices_with_html' => $devicesWithHtml,
            'app_seconds' => $secondsByMode['app'],
            'html_seconds' => $secondsByMode['html'],
        ],
        'usage' => [
            'total_active_seconds' => $totalSeconds,
            'total_minutes' => round($totalSeconds / 60, 1),
            'total_sessions' => $totalSessions,
            'active_days' => $activeDays,
            'avg_seconds_per_session' => $totalSessions > 0 ? round($totalSeconds / $totalSessions, 1) : 0.0,
            'avg_seconds_per_day' => $activeDays > 0 ? round($totalSeconds / $activeDays, 1) : 0.0,
            'avg_minutes_per_session' => $totalSessions > 0 ? round($totalSeconds / $totalSessions / 60, 2) : 0.0,
            'avg_minutes_per_day' => $activeDays > 0 ? round($totalSeconds / $activeDays / 60, 2) : 0.0,
            'active_users' => $activeUsers,
            'total_active_days' => $totalActiveDays,
            'avg_active_days_per_user' => $activeUsers > 0 ? round($totalActiveDays / $activeUsers, 2) : 0.0,
        ],
        'concurrency' => [
            'online_now' => $onlineNow,
            'window_seconds' => TELEMETRY_ONLINE_WINDOW_SECONDS,
            'peak_today' => $peakToday,
            'peak_all_time' => $peakAll === null ? 0 : (int) $peakAll['peak_concurrent'],
            'peak_all_time_day' => $peakAll === null ? null : (string) $peakAll['day'],
        ],
        'daily' => $daily,
    ];
}
