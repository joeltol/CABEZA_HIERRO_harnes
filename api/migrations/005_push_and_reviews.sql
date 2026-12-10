-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · Fase F3/F4
-- ============================================================================
-- F3: deduplicación de notificaciones por (cabeza, suscripción).
-- F4: ip_hash para reseñas anónimas y moderación por estado.
-- Idempotente (MariaDB 10.0.2+).
-- ============================================================================

SET NAMES utf8mb4;

-- Dedup Web Push: una notificación por cabeza y suscripción.
ALTER TABLE push_log
  ADD UNIQUE KEY IF NOT EXISTS uq_push_log_head_sub (head_id, subscription_id);

-- Reseñas: hash de IP para el rate limit de envíos anónimos.
ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS ip_hash CHAR(64) NULL;

-- Moderación por estado (cola de pendientes).
ALTER TABLE reviews
  ADD INDEX IF NOT EXISTS idx_reviews_status_time (status, created_at);
