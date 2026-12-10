-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · F7 (estructura multilingüe NO / EN)
-- ============================================================================
-- Columnas opcionales de traducción y preferencia de idioma del usuario.
-- Idempotente: se puede aplicar tantas veces como haga falta.
-- ============================================================================

SET NAMES utf8mb4;

-- Traducción al inglés de la pista y de la historia de cada cabeza.
-- Vacío/NULL = fallback limpio al noruego en la lectura pública.
ALTER TABLE heads
  ADD COLUMN IF NOT EXISTS hint_en TEXT NULL,
  ADD COLUMN IF NOT EXISTS story_en TEXT NULL;

-- Idioma preferido de la interfaz (no por defecto).
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS preferred_lang VARCHAR(5) NOT NULL DEFAULT 'no';
