import { Hono } from 'hono';
import type { Bindings } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const reports = new Hono<{ Bindings: Bindings }>();

// POST /api/reports — submit a content report (any logged-in user)
reports.post('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const { content_type, content_id, reason, details } = await c.req.json();

    if (!content_type || !content_id || !reason) {
      return c.json({ error: 'content_type, content_id, and reason are required' }, 400);
    }

    const validTypes   = ['news', 'story', 'comment'];
    const validReasons = ['spam', 'hate_speech', 'misinformation', 'inappropriate', 'other'];

    if (!validTypes.includes(content_type)) {
      return c.json({ error: 'Invalid content type' }, 400);
    }
    if (!validReasons.includes(reason)) {
      return c.json({ error: 'Invalid reason' }, 400);
    }

    // Prevent duplicate reports from the same user for the same content
    const existing = await DB.prepare(
      'SELECT id FROM content_reports WHERE reporter_id = ? AND content_type = ? AND content_id = ? AND status = ?'
    ).bind(authUser.userId, content_type, content_id, 'pending').first();

    if (existing) {
      return c.json({ message: 'You have already reported this content' });
    }

    await DB.prepare(`
      INSERT INTO content_reports (reporter_id, content_type, content_id, reason, details)
      VALUES (?, ?, ?, ?, ?)
    `).bind(authUser.userId, content_type, content_id, reason, details || null).run();

    return c.json({ message: 'Thank you — your report has been submitted for review.' }, 201);
  } catch (error) {
    console.error('Report error:', error);
    return c.json({ error: 'Failed to submit report' }, 500);
  }
});

// GET /api/reports — admin list of pending reports
reports.get('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId).first<{ is_admin: number }>();
    if (!user || user.is_admin !== 1) return c.json({ error: 'Admin required' }, 403);

    const status = c.req.query('status') || 'pending';

    const result = await DB.prepare(`
      SELECT cr.*, u.full_name as reporter_name
      FROM content_reports cr
      JOIN users u ON cr.reporter_id = u.id
      WHERE cr.status = ?
      ORDER BY cr.created_at DESC
    `).bind(status).all();

    return c.json({ reports: result.results });
  } catch (error) {
    return c.json({ error: 'Failed to fetch reports' }, 500);
  }
});

// PUT /api/reports/:id — admin update report status
reports.put('/:id', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId).first<{ is_admin: number }>();
    if (!user || user.is_admin !== 1) return c.json({ error: 'Admin required' }, 403);

    const reportId = c.req.param('id');
    const { status } = await c.req.json();

    const validStatuses = ['pending', 'reviewed', 'dismissed', 'actioned'];
    if (!validStatuses.includes(status)) {
      return c.json({ error: 'Invalid status' }, 400);
    }

    await DB.prepare(`
      UPDATE content_reports
      SET status = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(status, authUser.userId, reportId).run();

    return c.json({ message: 'Report updated' });
  } catch (error) {
    return c.json({ error: 'Failed to update report' }, 500);
  }
});

// POST /api/reports/news-tip — anonymous/user news tip submission
reports.post('/news-tip', async (c) => {
  try {
    const { DB } = c.env;
    const authUser = getAuthUser(c.req.header('Authorization'));

    const { title, description, source_url, submitter_name, submitter_email } = await c.req.json();

    if (!title || !description) {
      return c.json({ error: 'Title and description are required' }, 400);
    }

    await DB.prepare(`
      INSERT INTO news_tips
        (title, description, source_url, submitter_name, submitter_email, submitted_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      title, description, source_url || null,
      submitter_name || null, submitter_email || null,
      authUser?.userId || null
    ).run();

    return c.json({ message: 'News tip submitted — thank you! We will review it shortly.' }, 201);
  } catch (error) {
    console.error('News tip error:', error);
    return c.json({ error: 'Failed to submit news tip' }, 500);
  }
});

// GET /api/reports/news-tips — admin list of news tips
reports.get('/news-tips', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId).first<{ is_admin: number }>();
    if (!user || user.is_admin !== 1) return c.json({ error: 'Admin required' }, 403);

    const result = await DB.prepare(
      'SELECT * FROM news_tips ORDER BY created_at DESC'
    ).all();

    return c.json({ tips: result.results });
  } catch (error) {
    return c.json({ error: 'Failed to fetch tips' }, 500);
  }
});

export default reports;
