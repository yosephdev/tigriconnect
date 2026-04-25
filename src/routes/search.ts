/// <reference lib="webworker" />
import { Hono } from 'hono';
import type { Bindings } from '../types/bindings';

const search = new Hono<{ Bindings: Bindings }>();

// Global search across all content
search.get('/', async (c) => {
  try {
    const { DB } = c.env;
    const query = c.req.query('q');
    const type = c.req.query('type'); // lessons, stories, news, users, all
    const limit = parseInt(c.req.query('limit') || '20');

    if (!query || query.trim().length < 2) {
      return c.json({ error: 'Search query must be at least 2 characters' }, 400);
    }

    const searchTerm = `%${query.trim().toLowerCase()}%`;
    const results: {
      lessons: any[];
      stories: any[];
      news: any[];
      users: any[];
      crawled: any[];
    } = {
      lessons: [],
      stories: [],
      news: [],
      users: [],
      crawled: []
    };

    // Search lessons
    if (!type || type === 'lessons' || type === 'all') {
      const lessons = await DB.prepare(`
        SELECT id, title, title_ti, description, level, lesson_type, 'lesson' as result_type
        FROM lessons
        WHERE is_published = 1 AND (
          LOWER(title) LIKE ? OR
          LOWER(title_ti) LIKE ? OR
          LOWER(description) LIKE ? OR
          LOWER(description_ti) LIKE ?
        )
        LIMIT ?
      `).bind(searchTerm, searchTerm, searchTerm, searchTerm, limit).all();
      results.lessons = lessons.results || [];
    }

    // Search stories
    if (!type || type === 'stories' || type === 'all') {
      const stories = await DB.prepare(`
        SELECT s.id, s.title, s.title_ti, s.story_type, s.image_url, u.full_name as author_name, 'story' as result_type
        FROM stories s
        JOIN users u ON s.author_id = u.id
        WHERE s.is_published = 1 AND (
          LOWER(s.title) LIKE ? OR
          LOWER(s.title_ti) LIKE ? OR
          LOWER(s.content) LIKE ? OR
          LOWER(s.content_ti) LIKE ?
        )
        LIMIT ?
      `).bind(searchTerm, searchTerm, searchTerm, searchTerm, limit).all();
      results.stories = stories.results || [];
    }

    // Search news
    if (!type || type === 'news' || type === 'all') {
      const news = await DB.prepare(`
        SELECT n.id, n.title, n.title_ti, n.category, n.image_url, n.published_at, u.full_name as author_name, 'news' as result_type
        FROM news n
        JOIN users u ON n.author_id = u.id
        WHERE n.is_published = 1 AND (
          LOWER(n.title) LIKE ? OR
          LOWER(n.title_ti) LIKE ? OR
          LOWER(n.content) LIKE ? OR
          LOWER(n.content_ti) LIKE ?
        )
        LIMIT ?
      `).bind(searchTerm, searchTerm, searchTerm, searchTerm, limit).all();
      results.news = news.results || [];
    }

    // Search users (community members)
    if (!type || type === 'users' || type === 'all') {
      const users = await DB.prepare(`
        SELECT id, full_name, location, bio, is_diaspora, profile_image, 'user' as result_type
        FROM users
        WHERE (
          LOWER(full_name) LIKE ? OR
          LOWER(location) LIKE ? OR
          LOWER(bio) LIKE ?
        )
        LIMIT ?
      `).bind(searchTerm, searchTerm, searchTerm, limit).all();
      results.users = users.results || [];
    }

    // Search crawled content
    if (!type || type === 'crawled' || type === 'all') {
      const crawled = await DB.prepare(`
        SELECT id, title, title_ti, content_type, source_name, 'crawled' as result_type
        FROM crawled_content
        WHERE is_published = 1 AND (
          LOWER(title) LIKE ? OR
          LOWER(title_ti) LIKE ? OR
          LOWER(content) LIKE ?
        )
        LIMIT ?
      `).bind(searchTerm, searchTerm, searchTerm, limit).all();
      results.crawled = crawled.results || [];
    }

    // Calculate total results
    const totalResults = 
      results.lessons.length + 
      results.stories.length + 
      results.news.length + 
      results.users.length +
      results.crawled.length;

    return c.json({
      query,
      total_results: totalResults,
      results
    });
  } catch (error) {
    console.error('Search error:', error);
    return c.json({ error: 'Search failed' }, 500);
  }
});

// Quick search suggestions (autocomplete)
search.get('/suggestions', async (c) => {
  try {
    const { DB } = c.env;
    const query = c.req.query('q');

    if (!query || query.trim().length < 2) {
      return c.json({ suggestions: [] });
    }

    const searchTerm = `${query.trim().toLowerCase()}%`;
    
    // Get quick suggestions from various sources
    const lessons = await DB.prepare(`
      SELECT title as text, 'lesson' as type FROM lessons
      WHERE is_published = 1 AND LOWER(title) LIKE ?
      LIMIT 3
    `).bind(searchTerm).all();

    const stories = await DB.prepare(`
      SELECT title as text, 'story' as type FROM stories
      WHERE is_published = 1 AND LOWER(title) LIKE ?
      LIMIT 3
    `).bind(searchTerm).all();

    const news = await DB.prepare(`
      SELECT title as text, 'news' as type FROM news
      WHERE is_published = 1 AND LOWER(title) LIKE ?
      LIMIT 3
    `).bind(searchTerm).all();

    const suggestions = [
      ...(lessons.results || []),
      ...(stories.results || []),
      ...(news.results || [])
    ].slice(0, 8);

    return c.json({ suggestions });
  } catch (error) {
    console.error('Search suggestions error:', error);
    return c.json({ suggestions: [] });
  }
});

export default search;
