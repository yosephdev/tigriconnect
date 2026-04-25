import { Hono } from 'hono';
import type { Bindings, Story } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const stories = new Hono<{ Bindings: Bindings }>();

// Get all stories
stories.get('/', async (c) => {
  try {
    const { DB } = c.env;
    const type = c.req.query('type');

    let query = `
      SELECT s.*, u.full_name as author_name 
      FROM stories s
      JOIN users u ON s.author_id = u.id
      WHERE s.is_published = 1
    `;
    const params: string[] = [];

    if (type) {
      query += ' AND s.story_type = ?';
      params.push(type);
    }

    query += ' ORDER BY s.published_at DESC';

    const stmt = DB.prepare(query);
    const result = params.length > 0 
      ? await stmt.bind(...params).all()
      : await stmt.all();

    return c.json({ stories: result.results });
  } catch (error) {
    console.error('Get stories error:', error);
    return c.json({ error: 'Failed to fetch stories' }, 500);
  }
});

// Get single story
stories.get('/:id', async (c) => {
  try {
    const { DB } = c.env;
    const id = c.req.param('id');

    const story = await DB.prepare(`
      SELECT s.*, u.full_name as author_name, u.profile_image as author_image
      FROM stories s
      JOIN users u ON s.author_id = u.id
      WHERE s.id = ? AND s.is_published = 1
    `).bind(id).first();

    if (!story) {
      return c.json({ error: 'Story not found' }, 404);
    }

    // Get comments
    const comments = await DB.prepare(`
      SELECT c.*, u.full_name as user_name, u.profile_image as user_image
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.content_type = 'story' AND c.content_id = ?
      ORDER BY c.created_at DESC
    `).bind(id).all();

    return c.json({ 
      story: story,
      comments: comments.results
    });
  } catch (error) {
    console.error('Get story error:', error);
    return c.json({ error: 'Failed to fetch story' }, 500);
  }
});

// Create story (requires authentication)
stories.post('/', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const { title, title_ti, content, content_ti, story_type, audio_url, image_url } = await c.req.json();

    if (!title || !content || !story_type) {
      return c.json({ error: 'Title, content, and story type are required' }, 400);
    }

    // All registered users can submit any story type.
    // Admin submissions auto-publish; community submissions go to pending review.
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId)
      .first<{ is_admin: number }>();

    const isAdmin = user?.is_admin === 1;
    // Admin stories publish immediately; community submissions need review
    const isPublished     = isAdmin ? 1 : 0;
    const moderationStatus = isAdmin ? 'approved' : 'pending';

    const result = await DB.prepare(`
      INSERT INTO stories (title, title_ti, content, content_ti, author_id, story_type, audio_url, image_url, is_published, moderation_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(title, title_ti || null, content, content_ti || null, authUser.userId, story_type, audio_url || null, image_url || null, isPublished, moderationStatus).run();

    return c.json({
      message: isAdmin
        ? 'Story published successfully'
        : 'Story submitted! It will appear after admin review — usually within 24 hours.',
      story_id: result.meta.last_row_id,
      pending_review: !isAdmin
    }, 201);
  } catch (error) {
    console.error('Create story error:', error);
    return c.json({ error: 'Failed to create story' }, 500);
  }
});

// Update story
stories.put('/:id', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const storyId = c.req.param('id');

    // Get story to check ownership
    const story = await DB.prepare('SELECT author_id FROM stories WHERE id = ?')
      .bind(storyId)
      .first<{ author_id: number }>();

    if (!story) {
      return c.json({ error: 'Story not found' }, 404);
    }

    // Check if user is admin or story owner
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId)
      .first<{ is_admin: number }>();

    if (story.author_id !== authUser.userId && (!user || user.is_admin !== 1)) {
      return c.json({ error: 'Permission denied' }, 403);
    }

    const { title, title_ti, content, content_ti, story_type, audio_url, image_url, is_published } = await c.req.json();

    await DB.prepare(`
      UPDATE stories 
      SET title = ?, title_ti = ?, content = ?, content_ti = ?, 
          story_type = ?, audio_url = ?, image_url = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(title, title_ti, content, content_ti, story_type, audio_url, image_url, is_published, storyId).run();

    return c.json({ message: 'Story updated' });
  } catch (error) {
    console.error('Update story error:', error);
    return c.json({ error: 'Failed to update story' }, 500);
  }
});

// Delete story
stories.delete('/:id', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const storyId = c.req.param('id');

    // Get story to check ownership
    const story = await DB.prepare('SELECT author_id FROM stories WHERE id = ?')
      .bind(storyId)
      .first<{ author_id: number }>();

    if (!story) {
      return c.json({ error: 'Story not found' }, 404);
    }

    // Check if user is admin or story owner
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId)
      .first<{ is_admin: number }>();

    if (story.author_id !== authUser.userId && (!user || user.is_admin !== 1)) {
      return c.json({ error: 'Permission denied' }, 403);
    }

    await DB.prepare('DELETE FROM stories WHERE id = ?').bind(storyId).run();

    return c.json({ message: 'Story deleted' });
  } catch (error) {
    console.error('Delete story error:', error);
    return c.json({ error: 'Failed to delete story' }, 500);
  }
});

// Add comment to story
stories.post('/:id/comments', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const storyId = c.req.param('id');
    const { comment_text } = await c.req.json();

    if (!comment_text) {
      return c.json({ error: 'Comment text is required' }, 400);
    }

    const result = await DB.prepare(`
      INSERT INTO comments (user_id, content_type, content_id, comment_text)
      VALUES (?, 'story', ?, ?)
    `).bind(authUser.userId, storyId, comment_text).run();

    return c.json({ 
      message: 'Comment added',
      comment_id: result.meta.last_row_id
    }, 201);
  } catch (error) {
    console.error('Add comment error:', error);
    return c.json({ error: 'Failed to add comment' }, 500);
  }
});

export default stories;
