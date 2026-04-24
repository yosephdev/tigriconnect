import { Hono } from 'hono';
import type { Bindings } from '../types/bindings';

const stats = new Hono<{ Bindings: Bindings }>();

// GET /api/stats — real platform statistics (public, no auth required)
stats.get('/', async (c) => {
  try {
    const { DB } = c.env;

    const [members, stories, lessons, news, resources, countries] = await Promise.all([
      DB.prepare('SELECT COUNT(*) as count FROM users').first<{ count: number }>(),
      DB.prepare("SELECT COUNT(*) as count FROM stories WHERE is_published = 1").first<{ count: number }>(),
      DB.prepare('SELECT COUNT(*) as count FROM lessons WHERE is_published = 1').first<{ count: number }>(),
      DB.prepare('SELECT COUNT(*) as count FROM news WHERE is_published = 1').first<{ count: number }>(),
      DB.prepare('SELECT COUNT(*) as count FROM resources WHERE is_active = 1').first<{ count: number }>(),
      // Count distinct non-null countries from user location field (rough proxy)
      DB.prepare("SELECT COUNT(DISTINCT location) as count FROM users WHERE location IS NOT NULL AND location != ''").first<{ count: number }>(),
    ]);

    return c.json({
      stats: {
        members:   members?.count   ?? 0,
        stories:   stories?.count   ?? 0,
        lessons:   lessons?.count   ?? 0,
        news:      news?.count      ?? 0,
        resources: resources?.count ?? 0,
        countries: countries?.count ?? 0,
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    return c.json({ error: 'Failed to fetch stats' }, 500);
  }
});

export default stats;
