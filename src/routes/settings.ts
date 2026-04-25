/// <reference lib="webworker" />
import { Hono } from 'hono';
import type { Bindings, UserSettings } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const settings = new Hono<{ Bindings: Bindings }>();

// Get user settings
settings.get('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      // Return default settings for non-authenticated users
      return c.json({
        settings: {
          dark_mode: 0,
          preferred_language: 'en',
          notifications_enabled: 1,
          audio_autoplay: 0
        }
      });
    }

    const { DB } = c.env;

    let userSettings = await DB.prepare(`
      SELECT * FROM user_settings WHERE user_id = ?
    `).bind(authUser.userId).first<UserSettings>();

    if (!userSettings) {
      // Create default settings
      await DB.prepare(`
        INSERT INTO user_settings (user_id) VALUES (?)
      `).bind(authUser.userId).run();

      userSettings = {
        id: 0,
        user_id: authUser.userId,
        dark_mode: 0,
        preferred_language: 'en',
        notifications_enabled: 1,
        audio_autoplay: 0,
        updated_at: new Date().toISOString()
      };
    }

    return c.json({ settings: userSettings });
  } catch (error) {
    console.error('Get settings error:', error);
    return c.json({ error: 'Failed to fetch settings' }, 500);
  }
});

// Update user settings
settings.put('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const { dark_mode, preferred_language, notifications_enabled, audio_autoplay, settings_json } = await c.req.json();

    // Check if settings exist
    const existing = await DB.prepare(`
      SELECT id FROM user_settings WHERE user_id = ?
    `).bind(authUser.userId).first();

    if (existing) {
      await DB.prepare(`
        UPDATE user_settings
        SET dark_mode = COALESCE(?, dark_mode),
            preferred_language = COALESCE(?, preferred_language),
            notifications_enabled = COALESCE(?, notifications_enabled),
            audio_autoplay = COALESCE(?, audio_autoplay),
            settings_json = COALESCE(?, settings_json),
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
      `).bind(
        dark_mode, 
        preferred_language, 
        notifications_enabled, 
        audio_autoplay, 
        settings_json,
        authUser.userId
      ).run();
    } else {
      await DB.prepare(`
        INSERT INTO user_settings (user_id, dark_mode, preferred_language, notifications_enabled, audio_autoplay, settings_json)
        VALUES (?, ?, ?, ?, ?, ?)
      `).bind(
        authUser.userId,
        dark_mode ?? 0,
        preferred_language ?? 'en',
        notifications_enabled ?? 1,
        audio_autoplay ?? 0,
        settings_json ?? null
      ).run();
    }

    return c.json({ message: 'Settings updated' });
  } catch (error) {
    console.error('Update settings error:', error);
    return c.json({ error: 'Failed to update settings' }, 500);
  }
});

// Toggle dark mode (quick endpoint)
settings.post('/dark-mode', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const { enabled } = await c.req.json();

    // Check if settings exist
    const existing = await DB.prepare(`
      SELECT id, dark_mode FROM user_settings WHERE user_id = ?
    `).bind(authUser.userId).first<{ id: number; dark_mode: number }>();

    const newValue = enabled !== undefined ? (enabled ? 1 : 0) : (existing ? 1 - existing.dark_mode : 1);

    if (existing) {
      await DB.prepare(`
        UPDATE user_settings SET dark_mode = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?
      `).bind(newValue, authUser.userId).run();
    } else {
      await DB.prepare(`
        INSERT INTO user_settings (user_id, dark_mode) VALUES (?, ?)
      `).bind(authUser.userId, newValue).run();
    }

    return c.json({ dark_mode: newValue });
  } catch (error) {
    console.error('Toggle dark mode error:', error);
    return c.json({ error: 'Failed to toggle dark mode' }, 500);
  }
});

export default settings;
