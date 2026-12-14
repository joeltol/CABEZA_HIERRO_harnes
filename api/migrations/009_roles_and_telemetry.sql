-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · Fase F19
-- ============================================================================
-- 1. Jerarquía de 5 roles: superadmin, artist, helper, pilot, user.
--    Migración de datos: admin -> superadmin, visitor -> user.
-- 2. users.last_seen_at para la gestión de usuarios del panel.
-- 3. Telemetría ligera App vs HTML: client_devices, usage_daily, usage_peaks
--    y telemetry_rate (rate limit por ip_hash, nunca IP en claro).
-- 4. transfer_codes.user_id para borrar en cascada los códigos FH-XXXX.
-- Idempotente (MariaDB 10.0.2+).
-- ============================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------------
-- 1. Roles: ampliar primero el ENUM (conserva los valores antiguos), migrar
--    datos y dejar el ENUM final con los 5 roles.
-- ---------------------------------------------------------------------------
ALTER TABLE users
  MODIFY COLUMN role ENUM('visitor', 'helper', 'artist', 'admin', 'user', 'pilot', 'superadmin')
  NOT NULL DEFAULT 'visitor';

UPDATE users SET role = 'superadmin' WHERE role = 'admin';
UPDATE users SET role = 'user' WHERE role = 'visitor';

ALTER TABLE users
  MODIFY COLUMN role ENUM('user', 'pilot', 'helper', 'artist', 'superadmin')
  NOT NULL DEFAULT 'user';

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS last_seen_at DATETIME NULL;

ALTER TABLE users
  ADD KEY IF NOT EXISTS idx_users_last_seen (last_seen_at);

-- ---------------------------------------------------------------------------
-- 2. Teléfonos/dispositivos anónimos de la PWA (UUID v4, sin IP en claro)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS client_devices (
  id                    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  device_id             CHAR(36) NOT NULL,
  user_id               BIGINT UNSIGNED NULL,
  mode                  ENUM('app', 'html') NOT NULL DEFAULT 'html',
  installed_at          DATETIME NULL,
  first_seen_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_pulse_at         DATETIME NULL,
  total_active_seconds  BIGINT UNSIGNED NOT NULL DEFAULT 0,
  created_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_client_devices_device (device_id),
  KEY idx_client_devices_user (user_id),
  KEY idx_client_devices_seen (last_seen_at),
  KEY idx_client_devices_installed (installed_at),
  KEY idx_client_devices_mode (mode),
  CONSTRAINT fk_client_devices_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- 3. Uso diario por dispositivo/modo (días activos, tiempo, sesiones)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usage_daily (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  day             DATE NOT NULL,
  device_id       CHAR(36) NOT NULL,
  user_id         BIGINT UNSIGNED NULL,
  mode            ENUM('app', 'html') NOT NULL DEFAULT 'html',
  active_seconds  INT UNSIGNED NOT NULL DEFAULT 0,
  sessions        INT UNSIGNED NOT NULL DEFAULT 0,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usage_daily_day_device_mode (day, device_id, mode),
  KEY idx_usage_daily_user (user_id, day),
  KEY idx_usage_daily_day (day),
  KEY idx_usage_daily_device (device_id),
  CONSTRAINT fk_usage_daily_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pico máximo concurrente registrado por día (ventana de 3 minutos).
CREATE TABLE IF NOT EXISTS usage_peaks (
  day              DATE NOT NULL,
  peak_concurrent  INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (day)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rate limit de POST /api/telemetry por ip_hash y por dispositivo (nunca IP en
-- claro): 600 pulsos/10 min por IP y 40 por device_id (heartbeat 45 s ≈ 13).
CREATE TABLE IF NOT EXISTS telemetry_rate (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ip_hash     CHAR(64) NOT NULL,
  device_key  CHAR(64) NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_telemetry_rate_ip (ip_hash, created_at),
  KEY idx_telemetry_rate_device (device_key, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE telemetry_rate
  ADD COLUMN IF NOT EXISTS device_key CHAR(64) NULL;

ALTER TABLE telemetry_rate
  ADD KEY IF NOT EXISTS idx_telemetry_rate_device (device_key, created_at);

-- ---------------------------------------------------------------------------
-- 4. Códigos FH-XXXX ligados al usuario autenticado que los creó (si lo hay),
--    para poder borrarlos en cascada al eliminar la cuenta.
-- ---------------------------------------------------------------------------
ALTER TABLE transfer_codes
  ADD COLUMN IF NOT EXISTS user_id BIGINT UNSIGNED NULL;

ALTER TABLE transfer_codes
  ADD KEY IF NOT EXISTS idx_transfer_codes_user (user_id);
