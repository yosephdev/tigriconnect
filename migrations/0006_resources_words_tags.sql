-- Migration 0006: Resource Hub, Word of Day, User Tags, News Tips, Content Reports
-- TigriConnect Product Strategy Audit Implementation
-- April 2026

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. WORD OF DAY TABLE
--    Seed with entries; one row per calendar date displayed to all visitors
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS word_of_day (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tigrinya_word TEXT NOT NULL,
  transliteration TEXT NOT NULL,
  english_meaning TEXT NOT NULL,
  example_sentence TEXT,
  example_sentence_ti TEXT,
  audio_url TEXT,
  date_shown DATE UNIQUE,         -- YYYY-MM-DD, NULL = unscheduled pool
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_word_date ON word_of_day(date_shown);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. RESOURCES TABLE
--    Curated links for the Resource Hub (replaces Development Center)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS resources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  title_ti TEXT,
  description TEXT NOT NULL,
  description_ti TEXT,
  url TEXT NOT NULL,
  category TEXT NOT NULL,         -- language_tools | legal | health | education | diaspora_orgs | media | culture | business
  country_tags TEXT,              -- comma-separated ISO codes: US,SE,DE,ET,ER
  language_availability TEXT,     -- tigrinya | english | amharic | multilingual
  is_verified INTEGER DEFAULT 0,  -- 1 = admin-verified
  is_active INTEGER DEFAULT 1,    -- 0 = link dead / archived
  submitted_by INTEGER,           -- user_id, NULL = admin-curated
  upvotes INTEGER DEFAULT 0,
  last_checked DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_resources_category ON resources(category);
CREATE INDEX IF NOT EXISTS idx_resources_verified  ON resources(is_verified);
CREATE INDEX IF NOT EXISTS idx_resources_active    ON resources(is_active);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. RESOURCE UPVOTES (prevent duplicate votes)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS resource_upvotes (
  user_id INTEGER NOT NULL,
  resource_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, resource_id),
  FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. USER TAGS  (profession / interests for richer directory)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  tag TEXT NOT NULL,              -- e.g. Teacher, Doctor, Engineer, Student, Artist
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_user_tags_user ON user_tags(user_id);
CREATE INDEX IF NOT EXISTS idx_user_tags_tag  ON user_tags(tag);

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. PROFILE VISIBILITY  (add private toggle to users)
-- ─────────────────────────────────────────────────────────────────────────────
-- Add is_profile_public column (1=public default, 0=private)
ALTER TABLE users ADD COLUMN is_profile_public INTEGER DEFAULT 1;

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. NEWS TIPS (community-submitted news leads)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS news_tips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  source_url TEXT,
  submitter_name TEXT,            -- optional, can be anonymous
  submitter_email TEXT,           -- optional contact
  submitted_by INTEGER,           -- user_id if logged in
  is_reviewed INTEGER DEFAULT 0,
  admin_notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. CONTENT REPORTS  (community flagging for moderation)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS content_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reporter_id INTEGER NOT NULL,
  content_type TEXT NOT NULL,     -- news | story | comment
  content_id INTEGER NOT NULL,
  reason TEXT NOT NULL,           -- spam | hate_speech | misinformation | inappropriate | other
  details TEXT,
  status TEXT DEFAULT 'pending',  -- pending | reviewed | dismissed | actioned
  reviewed_by INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME,
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON content_reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_content ON content_reports(content_type, content_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. STORY MODERATION STATUS  (add pending_review status to stories)
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE stories ADD COLUMN moderation_status TEXT DEFAULT 'approved';
-- Values: pending | approved | rejected
-- New community submissions default to 'pending'; admin sets to 'approved'

-- Update existing published stories to approved
UPDATE stories SET moderation_status = 'approved' WHERE is_published = 1;

-- ─────────────────────────────────────────────────────────────────────────────
-- 9. LESSON FEEDBACK  (thumbs up/down on lessons)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lesson_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  lesson_id INTEGER NOT NULL,
  is_helpful INTEGER NOT NULL,    -- 1=helpful, 0=not helpful
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, lesson_id),
  FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
);
