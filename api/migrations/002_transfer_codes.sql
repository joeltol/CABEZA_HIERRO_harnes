-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · Fase F1
-- ============================================================================
-- Transfer codes (traspaso anónimo web → app), rate limiting de login y la
-- columna client_id de bucketlist para una sincronización idempotente sin
-- pérdida. Idempotente: se puede ejecutar varias veces (MariaDB 10.0.2+).
-- ============================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------------
-- Traspaso anónimo web → app (sin obligar a crear cuenta)
-- ---------------------------------------------------------------------------
-- Código corto de 6 caracteres alfanuméricos (p. ej. FH4829, mostrado como
-- FH-4829), payload JSON con `visits` y `bucketlist`, TTL de 15 minutos y un
-- solo uso. Se borra en cascada con una limpieza periódica (véase index.php).
CREATE TABLE IF NOT EXISTS transfer_codes (
  code        CHAR(6) NOT NULL,
  payload     JSON NOT NULL,
  ip_hash     CHAR(64) NULL,
  claimed     TINYINT(1) NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at  DATETIME NOT NULL,
  claimed_at  DATETIME NULL,
  PRIMARY KEY (code),
  KEY idx_transfer_claimed_exp (claimed, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Rate limiting de login (fuerza bruta)
-- ---------------------------------------------------------------------------
-- Filas append-only por intento fallido, clave por hash de `ip` o `ip|email`.
-- Las filas antiguas se podan en cada intento (véase api/lib/auth.php).
CREATE TABLE IF NOT EXISTS login_throttle (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  key_hash   CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_throttle_key_time (key_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Sincronización idempotente de bucketlist
-- ---------------------------------------------------------------------------
-- Cada item lleva un client_id estable del dispositivo para hacer merge sin
-- duplicar y sin perder items de otros dispositivos. NULL conserva el
-- comportamiento de las filas sembradas antes de F1.
ALTER TABLE bucketlist
  ADD COLUMN IF NOT EXISTS client_id VARCHAR(64) NULL,
  ADD COLUMN IF NOT EXISTS meta VARCHAR(160) NULL,
  ADD COLUMN IF NOT EXISTS trail_id VARCHAR(80) NULL,
  ADD UNIQUE KEY IF NOT EXISTS uq_bucketlist_user_client (user_id, client_id);
