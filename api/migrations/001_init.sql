-- ============================================================================
-- Jernhoder · Esquema MySQL/MariaDB · Fase F0
-- ============================================================================
-- Diseñado para hosting compartido (Domeneshop: PHP 8.1+ / MySQL-MariaDB) y para
-- el entorno local portable. Idempotente: se puede ejecutar varias veces.
-- Sin tablas de feed social/follows: el contrato es progreso personal, reseñas
-- moderadas, estadísticas agregadas, push y QR; la capa social se limita a
-- compartir la postal (100 % cliente).
-- ============================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------------
-- Identidad y consentimiento
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email          VARCHAR(190) NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  display_name   VARCHAR(80) NOT NULL DEFAULT 'Utforsker',
  role           ENUM('visitor', 'artist', 'admin') NOT NULL DEFAULT 'visitor',
  locale         VARCHAR(12) NOT NULL DEFAULT 'nb',
  push_optin     TINYINT(1) NOT NULL DEFAULT 0,
  analytics_optin TINYINT(1) NOT NULL DEFAULT 1,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at     DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id        BIGINT UNSIGNED NOT NULL,
  selector       CHAR(24) NOT NULL,
  validator_hash CHAR(64) NOT NULL,
  user_agent     VARCHAR(255) NOT NULL DEFAULT '',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at     DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_sessions_selector (selector),
  KEY idx_sessions_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS consents (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     BIGINT UNSIGNED NULL,
  purpose     ENUM('account', 'push', 'analytics', 'photo', 'review') NOT NULL,
  version     VARCHAR(16) NOT NULL,
  granted     TINYINT(1) NOT NULL DEFAULT 1,
  ip_hash     CHAR(64) NULL,
  recorded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_consents_user_purpose (user_id, purpose),
  CONSTRAINT fk_consents_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Contenido: regiones, cabezas y fotos
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS regions (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug         VARCHAR(40) NOT NULL,
  name         VARCHAR(80) NOT NULL,
  chapter      ENUM('flekkefjord', 'knaben', 'aseral', 'rodloper') NOT NULL,
  subtitle     VARCHAR(160) NOT NULL DEFAULT '',
  external_url VARCHAR(255) NULL,
  published    TINYINT(1) NOT NULL DEFAULT 1,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_regions_slug (slug),
  UNIQUE KEY uq_regions_chapter (chapter)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS heads (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  region_id   BIGINT UNSIGNED NOT NULL,
  serial      INT UNSIGNED NOT NULL,
  slug        VARCHAR(80) NOT NULL,
  name        VARCHAR(120) NOT NULL,
  zone        VARCHAR(80) NOT NULL DEFAULT '',
  latitude    DECIMAL(9, 6) NOT NULL,
  longitude   DECIMAL(9, 6) NOT NULL,
  description TEXT NULL,
  image_path  VARCHAR(255) NULL,
  published   TINYINT(1) NOT NULL DEFAULT 0,
  publish_at  DATETIME NULL,
  notified_at DATETIME NULL,
  created_by  BIGINT UNSIGNED NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_heads_slug (slug),
  UNIQUE KEY uq_heads_serial (serial),
  KEY idx_heads_region (region_id),
  KEY idx_heads_published (published, publish_at),
  KEY idx_heads_zone (zone),
  CONSTRAINT fk_heads_region FOREIGN KEY (region_id) REFERENCES regions (id) ON DELETE RESTRICT,
  CONSTRAINT fk_heads_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS head_photos (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  head_id     BIGINT UNSIGNED NOT NULL,
  path        VARCHAR(255) NOT NULL,
  width       INT UNSIGNED NULL,
  height      INT UNSIGNED NULL,
  status      ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  uploaded_by BIGINT UNSIGNED NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_head_photos_head (head_id, status),
  CONSTRAINT fk_head_photos_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE CASCADE,
  CONSTRAINT fk_head_photos_user FOREIGN KEY (uploaded_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Progreso personal (privado)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS visits (
  id       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id  BIGINT UNSIGNED NOT NULL,
  head_id  BIGINT UNSIGNED NOT NULL,
  source   ENUM('qr', 'gps', 'manual') NOT NULL DEFAULT 'manual',
  found_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_visits_user_head (user_id, head_id),
  KEY idx_visits_head (head_id),
  CONSTRAINT fk_visits_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_visits_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_settings (
  user_id     BIGINT UNSIGNED NOT NULL,
  json_settings JSON NOT NULL,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bucketlist (
  id       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id  BIGINT UNSIGNED NOT NULL,
  head_id  BIGINT UNSIGNED NULL,
  title    VARCHAR(160) NOT NULL,
  done     TINYINT(1) NOT NULL DEFAULT 0,
  position INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_bucketlist_user (user_id, position),
  CONSTRAINT fk_bucketlist_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_bucketlist_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Reseñas con moderación (por cabeza)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      BIGINT UNSIGNED NULL,
  head_id      BIGINT UNSIGNED NOT NULL,
  rating       TINYINT UNSIGNED NULL,
  note         TEXT NULL,
  status       ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  moderated_by BIGINT UNSIGNED NULL,
  moderated_at DATETIME NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reviews_head_status (head_id, status),
  KEY idx_reviews_pending (status, created_at),
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT fk_reviews_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_moderator FOREIGN KEY (moderated_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews_agg (
  head_id        BIGINT UNSIGNED NOT NULL,
  avg_rating     DECIMAL(3, 2) NOT NULL DEFAULT 0,
  count_approved INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (head_id),
  CONSTRAINT fk_reviews_agg_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Hitos / logros (gamificación sobria, sin rankings públicos)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS achievements (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code        VARCHAR(60) NOT NULL,
  title       VARCHAR(120) NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  rule_json   JSON NOT NULL,
  active      TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_achievements_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id        BIGINT UNSIGNED NOT NULL,
  achievement_id BIGINT UNSIGNED NOT NULL,
  unlocked_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, achievement_id),
  CONSTRAINT fk_user_ach_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_user_ach_ach FOREIGN KEY (achievement_id) REFERENCES achievements (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Estadísticas (sin PII en eventos; agregados por cabeza)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS analytics_events (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_uid CHAR(36) NOT NULL,
  event       VARCHAR(60) NOT NULL,
  head_id     BIGINT UNSIGNED NULL,
  region_slug VARCHAR(40) NULL,
  props       JSON NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_analytics_event_time (event, created_at),
  KEY idx_analytics_head (head_id),
  KEY idx_analytics_session (session_uid),
  CONSTRAINT fk_analytics_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS head_metrics (
  head_id      BIGINT UNSIGNED NOT NULL,
  views        BIGINT UNSIGNED NOT NULL DEFAULT 0,
  found_count  BIGINT UNSIGNED NOT NULL DEFAULT 0,
  shares       BIGINT UNSIGNED NOT NULL DEFAULT 0,
  reviews_count BIGINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (head_id),
  CONSTRAINT fk_head_metrics_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Web Push (VAPID)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      BIGINT UNSIGNED NULL,
  endpoint     VARCHAR(512) NOT NULL,
  p256dh       VARCHAR(128) NOT NULL,
  auth         VARCHAR(64) NOT NULL,
  user_agent   VARCHAR(255) NOT NULL DEFAULT '',
  enabled      TINYINT(1) NOT NULL DEFAULT 1,
  last_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_push_endpoint (endpoint(191)),
  KEY idx_push_user (user_id),
  CONSTRAINT fk_push_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS push_log (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  subscription_id BIGINT UNSIGNED NULL,
  head_id         BIGINT UNSIGNED NULL,
  title           VARCHAR(160) NOT NULL,
  sent_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  http_status     SMALLINT NULL,
  error           VARCHAR(255) NULL,
  PRIMARY KEY (id),
  KEY idx_push_log_head (head_id),
  CONSTRAINT fk_push_log_sub FOREIGN KEY (subscription_id) REFERENCES push_subscriptions (id) ON DELETE SET NULL,
  CONSTRAINT fk_push_log_head FOREIGN KEY (head_id) REFERENCES heads (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- QR / DQRS y auditoría
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS qr_links (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code        VARCHAR(24) NOT NULL,
  target_type ENUM('head', 'region', 'trail') NOT NULL,
  target_id   BIGINT UNSIGNED NOT NULL,
  campaign    VARCHAR(80) NOT NULL DEFAULT '',
  utm_source  VARCHAR(80) NOT NULL DEFAULT '',
  active      TINYINT(1) NOT NULL DEFAULT 1,
  created_by  BIGINT UNSIGNED NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_qr_code (code),
  KEY idx_qr_target (target_type, target_id),
  CONSTRAINT fk_qr_creator FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS qr_scans (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  qr_link_id  BIGINT UNSIGNED NOT NULL,
  session_uid CHAR(36) NULL,
  ip_hash     CHAR(64) NULL,
  user_agent  VARCHAR(255) NOT NULL DEFAULT '',
  scanned_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_qr_scans_link_time (qr_link_id, scanned_at),
  CONSTRAINT fk_qr_scans_link FOREIGN KEY (qr_link_id) REFERENCES qr_links (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_log (
  id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_id  BIGINT UNSIGNED NULL,
  action    VARCHAR(60) NOT NULL,
  entity    VARCHAR(40) NOT NULL,
  entity_id BIGINT UNSIGNED NULL,
  ip_hash   CHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_audit_entity (entity, entity_id),
  KEY idx_audit_actor (actor_id, created_at),
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
