import { Hono } from 'hono';
import type { Bindings, User } from '../types/bindings';
import { hashPassword, verifyPassword, generateToken } from '../utils/auth';

const auth = new Hono<{ Bindings: Bindings }>();

// Register new user
auth.post('/register', async (c) => {
  try {
    const { email, password, full_name, location, bio, is_diaspora } = await c.req.json();

    if (!email || !password || !full_name) {
      return c.json({ error: 'Email, password, and full name are required' }, 400);
    }

    const { DB } = c.env;

    // Check if user already exists
    const existing = await DB.prepare('SELECT id FROM users WHERE email = ?')
      .bind(email)
      .first();

    if (existing) {
      return c.json({ error: 'Email already registered' }, 400);
    }

    // Create user
    const passwordHash = hashPassword(password);
    const result = await DB.prepare(`
      INSERT INTO users (email, password_hash, full_name, location, bio, is_diaspora)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(email, passwordHash, full_name, location || null, bio || null, is_diaspora ? 1 : 0).run();

    const userId = result.meta.last_row_id;
    const token = generateToken(userId as number);

    const user = await DB.prepare('SELECT id, email, full_name, location, bio, is_admin, is_diaspora, profile_image FROM users WHERE id = ?')
      .bind(userId)
      .first<User>();

    return c.json({ token, user }, 201);
  } catch (error) {
    console.error('Registration error:', error);
    return c.json({ error: 'Registration failed' }, 500);
  }
});

// Login
auth.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const { DB } = c.env;

    const user = await DB.prepare('SELECT * FROM users WHERE email = ?')
      .bind(email)
      .first<User & { password_hash: string }>();

    if (!user || !verifyPassword(password, user.password_hash)) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    const token = generateToken(user.id);

    // Remove password hash from response
    const { password_hash, ...userWithoutPassword } = user;

    return c.json({ token, user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'Login failed' }, 500);
  }
});

// Get current user profile
auth.get('/me', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const token = authHeader.substring(7);
    const { verifyToken } = await import('../utils/auth');
    const payload = verifyToken(token);

    if (!payload) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const { DB } = c.env;
    const user = await DB.prepare('SELECT id, email, full_name, location, bio, is_admin, is_diaspora, profile_image, created_at FROM users WHERE id = ?')
      .bind(payload.userId)
      .first<User>();

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    return c.json({ error: 'Failed to get user' }, 500);
  }
});

export default auth;
