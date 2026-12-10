-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · F4 fix (ejes de valoración)
-- ============================================================================
-- Los sliders de valoración reutilizan EXACTAMENTE los ejes de los filtros de
-- la app (pantalla «Filtrer turer»): Område, Vanskelighetsgrad, Tilgjengelighet
-- y Maks avstand. Cada eje se valora de 1 a 5.
--
-- Nota: convive con `005_push_and_reviews.sql` (F3). El runner aplica todas las
-- migraciones en orden lexicográfico; ambas son idempotentes.
-- ============================================================================

SET NAMES utf8mb4;

-- Valoración por eje (1–5). `rating` sigue existiendo como media redondeada
-- para compatibilidad con la vista de moderación.
ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS rating_area TINYINT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS rating_difficulty TINYINT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS rating_accessibility TINYINT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS rating_distance TINYINT UNSIGNED NULL;

-- Promedios por eje (1–5) junto al promedio global `avg_rating`.
ALTER TABLE reviews_agg
  ADD COLUMN IF NOT EXISTS avg_area DECIMAL(3, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS avg_difficulty DECIMAL(3, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS avg_accessibility DECIMAL(3, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS avg_distance DECIMAL(3, 2) NOT NULL DEFAULT 0;
