import { Hono } from 'hono';
import type { Bindings } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const words = new Hono<{ Bindings: Bindings }>();

// GET /api/words/today — return today's word (picks from pool if no scheduled entry)
words.get('/today', async (c) => {
  try {
    const { DB } = c.env;
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // First: look for a scheduled entry for today
    let word = await DB.prepare(
      'SELECT * FROM word_of_day WHERE date_shown = ?'
    ).bind(today).first();

    if (!word) {
      // Pick a random unscheduled word from the pool
      word = await DB.prepare(
        'SELECT * FROM word_of_day WHERE date_shown IS NULL ORDER BY RANDOM() LIMIT 1'
      ).first();

      // Assign today's date so it stays consistent for the day
      if (word) {
        await DB.prepare(
          'UPDATE word_of_day SET date_shown = ? WHERE id = ?'
        ).bind(today, (word as any).id).run();
      }
    }

    if (!word) {
      return c.json({ word: null, message: 'No word available yet' });
    }

    return c.json({ word });
  } catch (error) {
    console.error('Word of day error:', error);
    return c.json({ error: 'Failed to fetch word of the day' }, 500);
  }
});

// GET /api/words — list all words (paginated, for admin)
words.get('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId).first<{ is_admin: number }>();
    if (!user || user.is_admin !== 1) return c.json({ error: 'Admin required' }, 403);

    const page  = parseInt(c.req.query('page')  || '1');
    const limit = parseInt(c.req.query('limit') || '50');
    const offset = (page - 1) * limit;

    const result = await DB.prepare(
      'SELECT * FROM word_of_day ORDER BY date_shown DESC, id DESC LIMIT ? OFFSET ?'
    ).bind(limit, offset).all();

    return c.json({ words: result.results });
  } catch (error) {
    return c.json({ error: 'Failed to fetch words' }, 500);
  }
});

// POST /api/words — add a new word (admin only)
words.post('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) return c.json({ error: 'Unauthorized' }, 401);

    const { DB } = c.env;
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId).first<{ is_admin: number }>();
    if (!user || user.is_admin !== 1) return c.json({ error: 'Admin required' }, 403);

    const { tigrinya_word, transliteration, english_meaning,
            example_sentence, example_sentence_ti, audio_url, date_shown } = await c.req.json();

    if (!tigrinya_word || !transliteration || !english_meaning) {
      return c.json({ error: 'Tigrinya word, transliteration, and meaning are required' }, 400);
    }

    const result = await DB.prepare(`
      INSERT INTO word_of_day
        (tigrinya_word, transliteration, english_meaning, example_sentence,
         example_sentence_ti, audio_url, date_shown)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      tigrinya_word, transliteration, english_meaning,
      example_sentence || null, example_sentence_ti || null,
      audio_url || null, date_shown || null
    ).run();

    return c.json({ message: 'Word added', word_id: result.meta.last_row_id }, 201);
  } catch (error) {
    console.error('Add word error:', error);
    return c.json({ error: 'Failed to add word' }, 500);
  }
});

// GET /api/words/archive — recent 7 words (for homepage mini-archive)
words.get('/archive', async (c) => {
  try {
    const { DB } = c.env;
    const result = await DB.prepare(
      "SELECT * FROM word_of_day WHERE date_shown IS NOT NULL AND date_shown < DATE('now') ORDER BY date_shown DESC LIMIT 7"
    ).all();
    return c.json({ words: result.results });
  } catch (error) {
    return c.json({ error: 'Failed to fetch archive' }, 500);
  }
});

export default words;
