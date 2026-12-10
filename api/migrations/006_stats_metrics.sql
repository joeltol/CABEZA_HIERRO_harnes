-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · F6 (estadística anónima)
-- ============================================================================
-- Amplía las tablas de 001_init.sql para ingesta de eventos con ip_hash
-- (nunca IP en claro) y agregados por cabeza (QR y valoración media).
-- ============================================================================

SET NAMES utf8mb4;

-- ip_hash anónimo para el rate limit básico de POST /api/events.
ALTER TABLE analytics_events
  ADD COLUMN IF NOT EXISTS ip_hash CHAR(64) NULL;

ALTER TABLE analytics_events
  ADD KEY IF NOT EXISTS idx_analytics_ip (ip_hash, created_at);

-- Agregados por cabeza: QR scans, nota media y ratio de conversión.
-- conversion_rate puede superar 100 % (hallazgos sin vista registrada), por eso
-- DECIMAL(7,2) en lugar de DECIMAL(5,2).
ALTER TABLE head_metrics
  ADD COLUMN IF NOT EXISTS qr_scans BIGINT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS avg_rating DECIMAL(3, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS conversion_rate DECIMAL(7, 2) NOT NULL DEFAULT 0;

-- Idempotente: ajusta el tipo si una versión previa creó DECIMAL(5,2).
ALTER TABLE head_metrics
  MODIFY COLUMN conversion_rate DECIMAL(7, 2) NOT NULL DEFAULT 0;
