-- Migration: Add new features for TigriConnect
-- User progress tracking, bookmarks, comments enhancement, content moderation, crawled content

-- User lesson progress tracking
CREATE TABLE IF NOT EXISTS user_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  lesson_id INTEGER NOT NULL,
  status TEXT DEFAULT 'not_started', -- not_started, in_progress, completed
  progress_percentage INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  last_position TEXT, -- JSON for storing last position in lesson
  started_at DATETIME,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, lesson_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
);

-- User bookmarks for stories and news
CREATE TABLE IF NOT EXISTS bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  content_type TEXT NOT NULL, -- story, news, lesson
  content_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, content_type, content_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Content moderation workflow for user-submitted content
CREATE TABLE IF NOT EXISTS content_moderation (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content_type TEXT NOT NULL, -- story, comment
  content_id INTEGER NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, approved, rejected
  submitted_by INTEGER NOT NULL,
  reviewed_by INTEGER,
  rejection_reason TEXT,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Crawled content from Firecrawl
CREATE TABLE IF NOT EXISTS crawled_content (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_url TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  title_ti TEXT,
  content TEXT NOT NULL,
  content_ti TEXT,
  content_type TEXT NOT NULL, -- educational, news, cultural
  source_name TEXT,
  language TEXT DEFAULT 'en', -- en, ti, mixed
  crawled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_processed INTEGER DEFAULT 0,
  is_published INTEGER DEFAULT 0,
  metadata TEXT, -- JSON for additional crawl metadata
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User settings for preferences (dark mode, language, etc.)
CREATE TABLE IF NOT EXISTS user_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  dark_mode INTEGER DEFAULT 0,
  preferred_language TEXT DEFAULT 'en', -- en, ti, both
  notifications_enabled INTEGER DEFAULT 1,
  audio_autoplay INTEGER DEFAULT 0,
  settings_json TEXT, -- JSON for additional settings
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Search index for full-text search across content
CREATE VIRTUAL TABLE IF NOT EXISTS content_search USING fts5(
  content_type,
  content_id,
  title,
  title_ti,
  content,
  content_ti,
  tokenize='unicode61'
);

-- Add indexes for new tables
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_lesson ON user_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_status ON user_progress(status);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_content ON bookmarks(content_type, content_id);
CREATE INDEX IF NOT EXISTS idx_moderation_status ON content_moderation(status);
CREATE INDEX IF NOT EXISTS idx_moderation_content ON content_moderation(content_type, content_id);
CREATE INDEX IF NOT EXISTS idx_crawled_source ON crawled_content(source_url);
CREATE INDEX IF NOT EXISTS idx_crawled_type ON crawled_content(content_type);
CREATE INDEX IF NOT EXISTS idx_crawled_published ON crawled_content(is_published);

-- Add additional indexes for existing tables to improve query performance
CREATE INDEX IF NOT EXISTS idx_lessons_order ON lessons(order_index);
CREATE INDEX IF NOT EXISTS idx_news_category ON news(category);
CREATE INDEX IF NOT EXISTS idx_news_published_at ON news(published_at);
CREATE INDEX IF NOT EXISTS idx_stories_published_at ON stories(published_at);
CREATE INDEX IF NOT EXISTS idx_quiz_results_lesson ON quiz_results(lesson_id);
CREATE INDEX IF NOT EXISTS idx_comments_user ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_created ON comments(created_at);
