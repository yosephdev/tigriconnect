import { Hono } from 'hono';
import type { Bindings, News } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const news = new Hono<{ Bindings: Bindings }>();

// Get all news
news.get('/', async (c) => {
  try {
    const { DB } = c.env;
    const category = c.req.query('category');

    let query = `
      SELECT n.*, u.full_name as author_name 
      FROM news n
      JOIN users u ON n.author_id = u.id
      WHERE n.is_published = 1
    `;
    const params: string[] = [];

    if (category) {
      query += ' AND n.category = ?';
      params.push(category);
    }

    query += ' ORDER BY n.published_at DESC';

    const stmt = DB.prepare(query);
    const result = params.length > 0 
      ? await stmt.bind(...params).all()
      : await stmt.all();

    return c.json({ news: result.results });
  } catch (error) {
    console.error('Get news error:', error);
    return c.json({ error: 'Failed to fetch news' }, 500);
  }
});

// Get single news item
news.get('/:id', async (c) => {
  try {
    const { DB } = c.env;
    const id = c.req.param('id');

    const newsItem = await DB.prepare(`
      SELECT n.*, u.full_name as author_name, u.profile_image as author_image
      FROM news n
      JOIN users u ON n.author_id = u.id
      WHERE n.id = ? AND n.is_published = 1
    `).bind(id).first();

    if (!newsItem) {
      return c.json({ error: 'News not found' }, 404);
    }

    // Get comments
    const comments = await DB.prepare(`
      SELECT c.*, u.full_name as user_name, u.profile_image as user_image
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.content_type = 'news' AND c.content_id = ?
      ORDER BY c.created_at DESC
    `).bind(id).all();

    return c.json({ 
      news: newsItem,
      comments: comments.results
    });
  } catch (error) {
    console.error('Get news item error:', error);
    return c.json({ error: 'Failed to fetch news' }, 500);
  }
});

// Admin: Create news
news.post('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;

    // Check if user is admin
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId)
      .first<{ is_admin: number }>();

    if (!user || user.is_admin !== 1) {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const { title, title_ti, content, content_ti, category, image_url } = await c.req.json();

    if (!title || !content) {
      return c.json({ error: 'Title and content are required' }, 400);
    }

    const result = await DB.prepare(`
      INSERT INTO news (title, title_ti, content, content_ti, author_id, category, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(title, title_ti, content, content_ti, authUser.userId, category, image_url).run();

    return c.json({ 
      message: 'News created',
      news_id: result.meta.last_row_id
    }, 201);
  } catch (error) {
    console.error('Create news error:', error);
    return c.json({ error: 'Failed to create news' }, 500);
  }
});

// Admin: Update news
news.put('/:id', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;

    // Check if user is admin
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId)
      .first<{ is_admin: number }>();

    if (!user || user.is_admin !== 1) {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const newsId = c.req.param('id');
    const { title, title_ti, content, content_ti, category, image_url, is_published } = await c.req.json();

    await DB.prepare(`
      UPDATE news 
      SET title = ?, title_ti = ?, content = ?, content_ti = ?, 
          category = ?, image_url = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(title, title_ti, content, content_ti, category, image_url, is_published, newsId).run();

    return c.json({ message: 'News updated' });
  } catch (error) {
    console.error('Update news error:', error);
    return c.json({ error: 'Failed to update news' }, 500);
  }
});

// Admin: Delete news
news.delete('/:id', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;

    // Check if user is admin
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId)
      .first<{ is_admin: number }>();

    if (!user || user.is_admin !== 1) {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const newsId = c.req.param('id');

    await DB.prepare('DELETE FROM news WHERE id = ?').bind(newsId).run();

    return c.json({ message: 'News deleted' });
  } catch (error) {
    console.error('Delete news error:', error);
    return c.json({ error: 'Failed to delete news' }, 500);
  }
});

// Add comment to news
news.post('/:id/comments', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const newsId = c.req.param('id');
    const { comment_text } = await c.req.json();

    if (!comment_text) {
      return c.json({ error: 'Comment text is required' }, 400);
    }

    const result = await DB.prepare(`
      INSERT INTO comments (user_id, content_type, content_id, comment_text)
      VALUES (?, 'news', ?, ?)
    `).bind(authUser.userId, newsId, comment_text).run();

    return c.json({ 
      message: 'Comment added',
      comment_id: result.meta.last_row_id
    }, 201);
  } catch (error) {
    console.error('Add comment error:', error);
    return c.json({ error: 'Failed to add comment' }, 500);
  }
});

export default news;
