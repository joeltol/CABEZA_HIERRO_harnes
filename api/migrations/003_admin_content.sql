-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · Fase F2
-- ============================================================================
-- Contenido real + panel del artista. El estudio (admin.html) edita `hint`
-- (pista corta) y `description` (historia); `hint` no existía en F0.
-- Idempotente (MariaDB 10.0.2+).
-- ============================================================================

SET NAMES utf8mb4;

ALTER TABLE heads
  ADD COLUMN IF NOT EXISTS hint TEXT NULL;
