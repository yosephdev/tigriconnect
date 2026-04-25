import { Hono } from 'hono';
import type { Bindings, User } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const users = new Hono<{ Bindings: Bindings }>();

// Get all users (community directory)
users.get('/', async (c) => {
  try {
    const { DB } = c.env;
    const diaspora = c.req.query('diaspora');

    let query = 'SELECT id, email, full_name, location, bio, is_diaspora, profile_image, created_at FROM users';
    const params: string[] = [];

    if (diaspora) {
      query += ' WHERE is_diaspora = ?';
      params.push(diaspora === 'true' ? '1' : '0');
    }

    query += ' ORDER BY created_at DESC';

    const stmt = DB.prepare(query);
    const result = params.length > 0 
      ? await stmt.bind(...params).all<User>()
      : await stmt.all<User>();

    return c.json({ users: result.results });
  } catch (error) {
    console.error('Get users error:', error);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

// Get single user profile
users.get('/:id', async (c) => {
  try {
    const { DB } = c.env;
    const id = c.req.param('id');

    const user = await DB.prepare(`
      SELECT id, email, full_name, location, bio, is_diaspora, profile_image, created_at
      FROM users WHERE id = ?
    `).bind(id).first<User>();

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Get user's statistics
    const stats = await DB.prepare(`
      SELECT 
        (SELECT COUNT(*) FROM quiz_results WHERE user_id = ?) as quizzes_completed,
        (SELECT COUNT(*) FROM stories WHERE author_id = ? AND is_published = 1) as stories_published,
        (SELECT COUNT(*) FROM comments WHERE user_id = ?) as comments_made
    `).bind(id, id, id).first();

    return c.json({ 
      user,
      stats
    });
  } catch (error) {
    console.error('Get user error:', error);
    return c.json({ error: 'Failed to fetch user' }, 500);
  }
});

// Update user profile
users.put('/:id', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = parseInt(c.req.param('id'));

    // Check if user is updating their own profile
    if (authUser.userId !== userId) {
      return c.json({ error: 'Permission denied' }, 403);
    }

    const { DB } = c.env;
    const { full_name, location, bio, is_diaspora, profile_image } = await c.req.json();

    await DB.prepare(`
      UPDATE users 
      SET full_name = ?, location = ?, bio = ?, is_diaspora = ?, profile_image = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(full_name, location, bio, is_diaspora ? 1 : 0, profile_image, userId).run();

    const updatedUser = await DB.prepare(`
      SELECT id, email, full_name, location, bio, is_admin, is_diaspora, profile_image, created_at
      FROM users WHERE id = ?
    `).bind(userId).first<User>();

    return c.json({ 
      message: 'Profile updated',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

export default users;
