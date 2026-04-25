import type { D1Database } from "@cloudflare/workers-types";

export type Bindings = {
  DB: D1Database;
  FIRECRAWL_API_KEY: string;
};

export type User = {
  id: number;
  email: string;
  full_name: string;
  location?: string;
  bio?: string;
  is_admin: number;
  is_diaspora: number;
  profile_image?: string;
  created_at: string;
  updated_at: string;
};

export type Lesson = {
  id: number;
  title: string;
  title_ti?: string;
  description: string;
  description_ti?: string;
  level: string;
  lesson_type: string;
  content: string;
  audio_url?: string;
  order_index: number;
  is_published: number;
  created_at: string;
  updated_at: string;
};

export type News = {
  id: number;
  title: string;
  title_ti?: string;
  content: string;
  content_ti?: string;
  author_id: number;
  category?: string;
  image_url?: string;
  is_published: number;
  published_at: string;
  created_at: string;
  updated_at: string;
};

export type Story = {
  id: number;
  title: string;
  title_ti?: string;
  content: string;
  content_ti?: string;
  author_id: number;
  story_type: string;
  audio_url?: string;
  image_url?: string;
  is_published: number;
  published_at: string;
  created_at: string;
  updated_at: string;
};

export type QuizResult = {
  id: number;
  user_id: number;
  lesson_id: number;
  score: number;
  total_questions: number;
  completed_at: string;
};

export type Comment = {
  id: number;
  user_id: number;
  content_type: string;
  content_id: number;
  comment_text: string;
  created_at: string;
};

export type UserProgress = {
  id: number;
  user_id: number;
  lesson_id: number;
  status: 'not_started' | 'in_progress' | 'completed';
  progress_percentage: number;
  time_spent_seconds: number;
  last_position?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
};

export type Bookmark = {
  id: number;
  user_id: number;
  content_type: 'story' | 'news' | 'lesson';
  content_id: number;
  created_at: string;
};

export type ContentModeration = {
  id: number;
  content_type: 'story' | 'comment';
  content_id: number;
  status: 'pending' | 'approved' | 'rejected';
  submitted_by: number;
  reviewed_by?: number;
  rejection_reason?: string;
  submitted_at: string;
  reviewed_at?: string;
};

export type CrawledContent = {
  id: number;
  source_url: string;
  title: string;
  title_ti?: string;
  content: string;
  content_ti?: string;
  content_type: 'educational' | 'news' | 'cultural';
  source_name?: string;
  language: string;
  crawled_at: string;
  is_processed: number;
  is_published: number;
  metadata?: string;
  created_at: string;
};

export type UserSettings = {
  id: number;
  user_id: number;
  dark_mode: number;
  preferred_language: string;
  notifications_enabled: number;
  audio_autoplay: number;
  settings_json?: string;
  updated_at: string;
};
