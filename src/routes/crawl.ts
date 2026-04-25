/// <reference lib="webworker" />
import { Hono } from 'hono';
import type { Bindings, CrawledContent } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const crawl = new Hono<{ Bindings: Bindings }>();

// Firecrawl API configuration
const FIRECRAWL_API_URL = 'https://api.firecrawl.dev/v1';

// Helper function to call Firecrawl API
async function firecrawlScrape(url: string, apiKey: string): Promise<any> {
  const response = await fetch(`${FIRECRAWL_API_URL}/scrape`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      url,
      formats: ['markdown', 'html'],
      onlyMainContent: true
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Firecrawl API error: ${error}`);
  }

  return response.json();
}

// Predefined sources for Tigrinya content
const TIGRINYA_SOURCES = [
  {
    url: 'https://en.wikipedia.org/wiki/Tigrinya_language',
    type: 'educational',
    name: 'Wikipedia'
  },
  {
    url: 'https://en.wikipedia.org/wiki/Tigrinya_people',
    type: 'cultural',
    name: 'Wikipedia'
  },
  {
    url: 'https://en.wikipedia.org/wiki/Eritrea',
    type: 'cultural',
    name: 'Wikipedia'
  },
  {
    url: 'https://en.wikipedia.org/wiki/Tigray_Region',
    type: 'cultural',
    name: 'Wikipedia'
  },
  {
    url: 'https://en.wikipedia.org/wiki/Ge%27ez_script',
    type: 'educational',
    name: 'Wikipedia'
  },
  {
    url: 'https://en.wikipedia.org/wiki/Ethiopian_cuisine',
    type: 'cultural',
    name: 'Wikipedia'
  },
  {
    url: 'https://en.wikipedia.org/wiki/Music_of_Eritrea',
    type: 'cultural',
    name: 'Wikipedia'
  },
  {
    url: 'https://en.wikipedia.org/wiki/Ethiopian_Orthodox_Tewahedo_Church',
    type: 'cultural',
    name: 'Wikipedia'
  }
];

// Get all crawled content (admin only)
crawl.get('/', async (c) => {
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

    const contentType = c.req.query('type');
    const published = c.req.query('published');

    let query = 'SELECT * FROM crawled_content WHERE 1=1';
    const params: (string | number)[] = [];

    if (contentType) {
      query += ' AND content_type = ?';
      params.push(contentType);
    }

    if (published !== undefined) {
      query += ' AND is_published = ?';
      params.push(published === 'true' ? 1 : 0);
    }

    query += ' ORDER BY crawled_at DESC';

    const stmt = DB.prepare(query);
    const result = params.length > 0 
      ? await stmt.bind(...params).all()
      : await stmt.all();

    return c.json({ crawled_content: result.results });
  } catch (error) {
    console.error('Get crawled content error:', error);
    return c.json({ error: 'Failed to fetch crawled content' }, 500);
  }
});

// Get published crawled content (public)
crawl.get('/public', async (c) => {
  try {
    const { DB } = c.env;
    const contentType = c.req.query('type');
    const limit = parseInt(c.req.query('limit') || '20');

    let query = 'SELECT id, title, title_ti, content_type, source_name, language, crawled_at FROM crawled_content WHERE is_published = 1';
    const params: (string | number)[] = [];

    if (contentType) {
      query += ' AND content_type = ?';
      params.push(contentType);
    }

    query += ' ORDER BY crawled_at DESC LIMIT ?';
    params.push(limit);

    const stmt = DB.prepare(query);
    const result = await stmt.bind(...params).all();

    return c.json({ content: result.results });
  } catch (error) {
    console.error('Get public crawled content error:', error);
    return c.json({ error: 'Failed to fetch content' }, 500);
  }
});

// Get single crawled content
crawl.get('/:id', async (c) => {
  try {
    const { DB } = c.env;
    const id = c.req.param('id');

    const content = await DB.prepare(`
      SELECT * FROM crawled_content WHERE id = ? AND is_published = 1
    `).bind(id).first<CrawledContent>();

    if (!content) {
      return c.json({ error: 'Content not found' }, 404);
    }

    return c.json({ content });
  } catch (error) {
    console.error('Get crawled content error:', error);
    return c.json({ error: 'Failed to fetch content' }, 500);
  }
});

// Crawl a specific URL (admin only)
crawl.post('/scrape', async (c) => {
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

    const { url, content_type, source_name } = await c.req.json();

    if (!url) {
      return c.json({ error: 'URL is required' }, 400);
    }

    // Check if URL already crawled
    const existing = await DB.prepare('SELECT id FROM crawled_content WHERE source_url = ?')
      .bind(url)
      .first();

    if (existing) {
      return c.json({ error: 'URL already crawled', existing_id: existing.id }, 400);
    }

    // Call Firecrawl API
    const crawlResult = await firecrawlScrape(url, c.env.FIRECRAWL_API_KEY);

    if (!crawlResult.success || !crawlResult.data) {
      return c.json({ error: 'Failed to crawl URL' }, 500);
    }

    const { data } = crawlResult;
    const title = data.metadata?.title || 'Untitled';
    const content = data.markdown || data.html || '';

    // Store in database
    const result = await DB.prepare(`
      INSERT INTO crawled_content (source_url, title, content, content_type, source_name, metadata)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      url,
      title,
      content,
      content_type || 'educational',
      source_name || new URL(url).hostname,
      JSON.stringify(data.metadata || {})
    ).run();

    return c.json({
      message: 'Content crawled successfully',
      content_id: result.meta.last_row_id,
      title
    }, 201);
  } catch (error) {
    console.error('Crawl error:', error);
    return c.json({ error: `Failed to crawl URL: ${error}` }, 500);
  }
});

// Batch crawl predefined Tigrinya sources (admin only)
crawl.post('/batch', async (c) => {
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

    const results: { url: string; status: string; title?: string; error?: string }[] = [];

    for (const source of TIGRINYA_SOURCES) {
      try {
        // Check if already crawled
        const existing = await DB.prepare('SELECT id FROM crawled_content WHERE source_url = ?')
          .bind(source.url)
          .first();

        if (existing) {
          results.push({ url: source.url, status: 'skipped', error: 'Already crawled' });
          continue;
        }

        // Crawl the URL
        const crawlResult = await firecrawlScrape(source.url, c.env.FIRECRAWL_API_KEY);

        if (!crawlResult.success || !crawlResult.data) {
          results.push({ url: source.url, status: 'failed', error: 'Crawl failed' });
          continue;
        }

        const { data } = crawlResult;
        const title = data.metadata?.title || 'Untitled';
        const content = data.markdown || data.html || '';

        // Store in database
        await DB.prepare(`
          INSERT INTO crawled_content (source_url, title, content, content_type, source_name, metadata)
          VALUES (?, ?, ?, ?, ?, ?)
        `).bind(
          source.url,
          title,
          content,
          source.type,
          source.name,
          JSON.stringify(data.metadata || {})
        ).run();

        results.push({ url: source.url, status: 'success', title });
      } catch (error) {
        results.push({ url: source.url, status: 'failed', error: String(error) });
      }
    }

    return c.json({
      message: 'Batch crawl completed',
      results,
      summary: {
        total: results.length,
        success: results.filter(r => r.status === 'success').length,
        skipped: results.filter(r => r.status === 'skipped').length,
        failed: results.filter(r => r.status === 'failed').length
      }
    });
  } catch (error) {
    console.error('Batch crawl error:', error);
    return c.json({ error: 'Failed to perform batch crawl' }, 500);
  }
});

// Publish/unpublish crawled content (admin only)
crawl.patch('/:id', async (c) => {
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

    const id = c.req.param('id');
    const { is_published, title_ti, content_ti } = await c.req.json();

    await DB.prepare(`
      UPDATE crawled_content 
      SET is_published = COALESCE(?, is_published),
          title_ti = COALESCE(?, title_ti),
          content_ti = COALESCE(?, content_ti),
          is_processed = CASE WHEN ? IS NOT NULL THEN 1 ELSE is_processed END
      WHERE id = ?
    `).bind(is_published, title_ti, content_ti, title_ti, id).run();

    return c.json({ message: 'Content updated' });
  } catch (error) {
    console.error('Update crawled content error:', error);
    return c.json({ error: 'Failed to update content' }, 500);
  }
});

// Delete crawled content (admin only)
crawl.delete('/:id', async (c) => {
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

    const id = c.req.param('id');
    await DB.prepare('DELETE FROM crawled_content WHERE id = ?').bind(id).run();

    return c.json({ message: 'Content deleted' });
  } catch (error) {
    console.error('Delete crawled content error:', error);
    return c.json({ error: 'Failed to delete content' }, 500);
  }
});

// Get available sources for crawling
crawl.get('/sources/available', async (c) => {
  return c.json({ sources: TIGRINYA_SOURCES });
});

export default crawl;
