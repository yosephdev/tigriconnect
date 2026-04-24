import { Hono } from 'hono';
import type { Bindings } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const resources = new Hono<{ Bindings: Bindings }>();

// GET /api/resources — list resources, optionally filtered by category
resources.get('/', async (c) => {
  try {
    const { DB } = c.env;
    const category = c.req.query('category');
    const country  = c.req.query('country');

    let query = `
      SELECT r.*, u.full_name as submitted_by_name
      FROM resources r
      LEFT JOIN users u ON r.submitted_by = u.id
      WHERE r.is_active = 1
    `;
    const params: (string | number)[] = [];

    if (category) {
      query += ' AND r.category = ?';
      params.push(category);
    }
    if (country) {
      query += " AND (',' || r.country_tags || ',' LIKE ?)";
      params.push(`%,${country},%`);
    }

    query += ' ORDER BY r.is_verified DESC, r.upvotes DESC, r.created_at DESC';

    const stmt  = DB.prepare(query);
    const result = params.length > 0
      ? await stmt.bind(...params).all()
      : await stmt.all();

    return c.json({ resources: result.results });
  } catch (error) {
    console.error('Get resources error:', error);
    return c.json({ error: 'Failed to fetch resources' }, 500);
  }
});

// GET /api/resources/:id — single resource
resources.get('/:id', async (c) => {
  try {
    const { DB } = c.env;
    const id = c.req.param('id');

    const resource = await DB.prepare(
      'SELECT * FROM resources WHERE id = ? AND is_active = 1'
    ).bind(id).first();

    if (!resource) return c.json({ error: 'Resource not found' }, 404);
    return c.json({ resource });
  } catch (error) {
    return c.json({ error: 'Failed to fetch resource' }, 500);
  }
});

// POST /api/resources — submit a new resource (any logged-in user)
resources.post('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const { title, title_ti, description, description_ti, url, category,
            country_tags, language_availability } = await c.req.json();

    if (!title || !description || !url || !category) {
      return c.json({ error: 'Title, description, URL, and category are required' }, 400);
    }

    // Check if admin — admin submissions auto-verified
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId).first<{ is_admin: number }>();
    const isVerified = user?.is_admin === 1 ? 1 : 0;

    const result = await DB.prepare(`
      INSERT INTO resources
        (title, title_ti, description, description_ti, url, category,
         country_tags, language_availability, is_verified, submitted_by, last_checked)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, DATE('now'))
    `).bind(
      title, title_ti || null, description, description_ti || null,
      url, category, country_tags || null, language_availability || 'english',
      isVerified, authUser.userId
    ).run();

    return c.json({
      message: isVerified
        ? 'Resource added successfully'
        : 'Resource submitted for review — thank you!',
      resource_id: result.meta.last_row_id
    }, 201);
  } catch (error) {
    console.error('Create resource error:', error);
    return c.json({ error: 'Failed to submit resource' }, 500);
  }
});

// POST /api/resources/:id/upvote — toggle upvote
resources.post('/:id/upvote', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const resourceId = c.req.param('id');

    const existing = await DB.prepare(
      'SELECT 1 FROM resource_upvotes WHERE user_id = ? AND resource_id = ?'
    ).bind(authUser.userId, resourceId).first();

    if (existing) {
      // Remove upvote
      await DB.prepare(
        'DELETE FROM resource_upvotes WHERE user_id = ? AND resource_id = ?'
      ).bind(authUser.userId, resourceId).run();
      await DB.prepare(
        'UPDATE resources SET upvotes = MAX(0, upvotes - 1) WHERE id = ?'
      ).bind(resourceId).run();
      return c.json({ message: 'Upvote removed', voted: false });
    } else {
      // Add upvote
      await DB.prepare(
        'INSERT INTO resource_upvotes (user_id, resource_id) VALUES (?, ?)'
      ).bind(authUser.userId, resourceId).run();
      await DB.prepare(
        'UPDATE resources SET upvotes = upvotes + 1 WHERE id = ?'
      ).bind(resourceId).run();
      return c.json({ message: 'Upvoted', voted: true });
    }
  } catch (error) {
    return c.json({ error: 'Failed to update upvote' }, 500);
  }
});

// PUT /api/resources/:id — admin update/verify
resources.put('/:id', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId).first<{ is_admin: number }>();
    if (!user || user.is_admin !== 1) return c.json({ error: 'Admin required' }, 403);

    const resourceId = c.req.param('id');
    const { title, title_ti, description, description_ti, url, category,
            country_tags, language_availability, is_verified, is_active } = await c.req.json();

    await DB.prepare(`
      UPDATE resources
      SET title = ?, title_ti = ?, description = ?, description_ti = ?,
          url = ?, category = ?, country_tags = ?, language_availability = ?,
          is_verified = ?, is_active = ?, last_checked = DATE('now'),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      title, title_ti || null, description, description_ti || null,
      url, category, country_tags || null, language_availability || 'english',
      is_verified ?? 1, is_active ?? 1, resourceId
    ).run();

    return c.json({ message: 'Resource updated' });
  } catch (error) {
    return c.json({ error: 'Failed to update resource' }, 500);
  }
});

// DELETE /api/resources/:id — admin delete
resources.delete('/:id', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId).first<{ is_admin: number }>();
    if (!user || user.is_admin !== 1) return c.json({ error: 'Admin required' }, 403);

    await DB.prepare('UPDATE resources SET is_active = 0 WHERE id = ?')
      .bind(c.req.param('id')).run();

    return c.json({ message: 'Resource removed' });
  } catch (error) {
    return c.json({ error: 'Failed to remove resource' }, 500);
  }
});

export default resources;
