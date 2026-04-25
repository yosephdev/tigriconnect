import { Hono } from 'hono';
import type { Bindings, Lesson, QuizResult } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const lessons = new Hono<{ Bindings: Bindings }>();

// Get all lessons
lessons.get('/', async (c) => {
  try {
    const { DB } = c.env;
    const level = c.req.query('level');
    const type = c.req.query('type');

    let query = 'SELECT * FROM lessons WHERE is_published = 1';
    const params: string[] = [];

    if (level) {
      query += ' AND level = ?';
      params.push(level);
    }

    if (type) {
      query += ' AND lesson_type = ?';
      params.push(type);
    }

    query += ' ORDER BY order_index ASC';

    const stmt = DB.prepare(query);
    const result = params.length > 0 
      ? await stmt.bind(...params).all<Lesson>()
      : await stmt.all<Lesson>();

    return c.json({ lessons: result.results });
  } catch (error) {
    console.error('Get lessons error:', error);
    return c.json({ error: 'Failed to fetch lessons' }, 500);
  }
});

// Get single lesson
lessons.get('/:id', async (c) => {
  try {
    const { DB } = c.env;
    const id = c.req.param('id');

    const lesson = await DB.prepare('SELECT * FROM lessons WHERE id = ? AND is_published = 1')
      .bind(id)
      .first<Lesson>();

    if (!lesson) {
      return c.json({ error: 'Lesson not found' }, 404);
    }

    return c.json({ lesson });
  } catch (error) {
    console.error('Get lesson error:', error);
    return c.json({ error: 'Failed to fetch lesson' }, 500);
  }
});

// Submit quiz result
lessons.post('/:id/quiz', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const lessonId = c.req.param('id');
    const { score, total_questions } = await c.req.json();

    if (typeof score !== 'number' || typeof total_questions !== 'number') {
      return c.json({ error: 'Invalid quiz data' }, 400);
    }

    const result = await DB.prepare(`
      INSERT INTO quiz_results (user_id, lesson_id, score, total_questions)
      VALUES (?, ?, ?, ?)
    `).bind(authUser.userId, lessonId, score, total_questions).run();

    return c.json({ 
      message: 'Quiz result saved',
      result_id: result.meta.last_row_id,
      score,
      total_questions,
      percentage: Math.round((score / total_questions) * 100)
    }, 201);
  } catch (error) {
    console.error('Save quiz error:', error);
    return c.json({ error: 'Failed to save quiz result' }, 500);
  }
});

// Get user's quiz results
lessons.get('/results/me', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;

    const results = await DB.prepare(`
      SELECT qr.*, l.title, l.level, l.lesson_type
      FROM quiz_results qr
      JOIN lessons l ON qr.lesson_id = l.id
      WHERE qr.user_id = ?
      ORDER BY qr.completed_at DESC
    `).bind(authUser.userId).all();

    return c.json({ results: results.results });
  } catch (error) {
    console.error('Get quiz results error:', error);
    return c.json({ error: 'Failed to fetch quiz results' }, 500);
  }
});

// Admin: Create lesson
lessons.post('/', async (c) => {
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

    const { title, title_ti, description, description_ti, level, lesson_type, content, audio_url, order_index } = await c.req.json();

    if (!title || !description || !level || !lesson_type || !content) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const result = await DB.prepare(`
      INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, audio_url, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(title, title_ti, description, description_ti, level, lesson_type, content, audio_url, order_index || 0).run();

    return c.json({ 
      message: 'Lesson created',
      lesson_id: result.meta.last_row_id
    }, 201);
  } catch (error) {
    console.error('Create lesson error:', error);
    return c.json({ error: 'Failed to create lesson' }, 500);
  }
});

// Admin: Update lesson
lessons.put('/:id', async (c) => {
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

    const lessonId = c.req.param('id');
    const { title, title_ti, description, description_ti, level, lesson_type, content, audio_url, order_index, is_published } = await c.req.json();

    await DB.prepare(`
      UPDATE lessons 
      SET title = ?, title_ti = ?, description = ?, description_ti = ?, 
          level = ?, lesson_type = ?, content = ?, audio_url = ?, 
          order_index = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(title, title_ti, description, description_ti, level, lesson_type, content, audio_url, order_index, is_published, lessonId).run();

    return c.json({ message: 'Lesson updated' });
  } catch (error) {
    console.error('Update lesson error:', error);
    return c.json({ error: 'Failed to update lesson' }, 500);
  }
});

// Admin: Delete lesson
lessons.delete('/:id', async (c) => {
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

    const lessonId = c.req.param('id');

    await DB.prepare('DELETE FROM lessons WHERE id = ?').bind(lessonId).run();

    return c.json({ message: 'Lesson deleted' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    return c.json({ error: 'Failed to delete lesson' }, 500);
  }
});

export default lessons;
