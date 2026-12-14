-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · Fase F2.5
-- ============================================================================
-- Masterarkivet: samlinger åpne/lukkede, 107 verk (4 uten koordinater), mykt
-- slett, rollen `helper` og køen med forslag. Idempotent (MariaDB 10.0.2+).
-- ============================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------------
-- Samlinger under Hiddenheads: åpne for nye verk eller lukkede (bare korreksjon)
-- ---------------------------------------------------------------------------
ALTER TABLE regions
  ADD COLUMN IF NOT EXISTS status ENUM('open', 'closed') NOT NULL DEFAULT 'open';

-- Jernhoder Flekkefjord er lukket for nye verk; bare korrigeringer tillates.
UPDATE regions SET status = 'closed' WHERE slug = 'flekkefjord';

-- ---------------------------------------------------------------------------
-- 107 verk: koordinater kan mangle (de 4 ventende) og sletting er myk
-- ---------------------------------------------------------------------------
ALTER TABLE heads
  MODIFY COLUMN latitude DECIMAL(9, 6) NULL,
  MODIFY COLUMN longitude DECIMAL(9, 6) NULL,
  ADD COLUMN IF NOT EXISTS deleted_at DATETIME NULL;

-- ---------------------------------------------------------------------------
-- Roller: helper = entusiast i piloten (sender forslag, publiserer ikke)
-- ---------------------------------------------------------------------------
-- F19: se incluyen también los roles nuevos para que re-aplicar la migración
-- sobre una base ya migrada no trunque datos; 009 fija el ENUM final de 5.
ALTER TABLE users
  MODIFY COLUMN role ENUM('visitor', 'helper', 'artist', 'admin', 'user', 'pilot', 'superadmin') NOT NULL DEFAULT 'visitor';

-- ---------------------------------------------------------------------------
-- Kø med forslag fra helper (koordinater, foto, rapport eller nytt verk)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS head_proposals (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  head_id     BIGINT UNSIGNED NULL,
  region_id   BIGINT UNSIGNED NOT NULL,
  proposed_by BIGINT UNSIGNED NOT NULL,
  type        ENUM('coords', 'photo', 'report', 'new') NOT NULL,
  payload_json JSON NOT NULL,
  photo_path  VARCHAR(255) NULL,
  status      ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_by BIGINT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_proposals_status (status, created_at),
  KEY idx_proposals_head (head_id),
  KEY idx_proposals_user (proposed_by),
  CONSTRAINT fk_proposals_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE SET NULL,
  CONSTRAINT fk_proposals_region FOREIGN KEY (region_id) REFERENCES regions (id) ON DELETE CASCADE,
  CONSTRAINT fk_proposals_user FOREIGN KEY (proposed_by) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_proposals_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índice para acelerar el filtro público (borrados y sin coordenadas).
CREATE INDEX IF NOT EXISTS idx_heads_visibility ON heads (published, deleted_at, publish_at);
