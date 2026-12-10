-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · F8 (ajustes de app + puerta de piloto)
-- ============================================================================
-- Tabla clave/valor para la configuración gestionable desde el panel:
-- puerta de piloto y módulos facturables. Idempotente.
-- ============================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS app_settings (
  setting_key VARCHAR(64) NOT NULL,
  value_json  TEXT NOT NULL,
  updated_by  INT NULL,
  updated_at  DATETIME NOT NULL,
  PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
