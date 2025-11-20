import type { D1Database } from "@cloudflare/workers-types";

export type Bindings = {
  DB: D1Database;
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
