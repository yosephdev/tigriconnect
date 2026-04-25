/// <reference lib="webworker" />
import { Hono } from 'hono';
import type { Bindings, Comment } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const comments = new Hono<{ Bindings: Bindings }>();

// Get comments for content
comments.get('/:type/:contentId', async (c) => {
  try {
    const { DB } = c.env;
    const contentType = c.req.param('type');
    const contentId = c.req.param('contentId');

    if (!['story', 'news'].includes(contentType)) {
      return c.json({ error: 'Invalid content type' }, 400);
    }

    const result = await DB.prepare(`
      SELECT c.*, u.full_name as user_name, u.profile_image as user_image
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.content_type = ? AND c.content_id = ?
      ORDER BY c.created_at DESC
    `).bind(contentType, contentId).all();

    return c.json({ comments: result.results });
  } catch (error) {
    console.error('Get comments error:', error);
    return c.json({ error: 'Failed to fetch comments' }, 500);
  }
});

// Add comment
comments.post('/:type/:contentId', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized - please log in to comment' }, 401);
    }

    const { DB } = c.env;
    const contentType = c.req.param('type');
    const contentId = c.req.param('contentId');
    const { comment_text } = await c.req.json();

    if (!['story', 'news'].includes(contentType)) {
      return c.json({ error: 'Invalid content type' }, 400);
    }

    if (!comment_text || comment_text.trim().length === 0) {
      return c.json({ error: 'Comment text is required' }, 400);
    }

    if (comment_text.length > 2000) {
      return c.json({ error: 'Comment is too long (max 2000 characters)' }, 400);
    }

    // Verify content exists
    let contentExists;
    if (contentType === 'story') {
      contentExists = await DB.prepare('SELECT id FROM stories WHERE id = ?').bind(contentId).first();
    } else {
      contentExists = await DB.prepare('SELECT id FROM news WHERE id = ?').bind(contentId).first();
    }

    if (!contentExists) {
      return c.json({ error: 'Content not found' }, 404);
    }

    const result = await DB.prepare(`
      INSERT INTO comments (user_id, content_type, content_id, comment_text)
      VALUES (?, ?, ?, ?)
    `).bind(authUser.userId, contentType, contentId, comment_text.trim()).run();

    // Get the created comment with user info
    const newComment = await DB.prepare(`
      SELECT c.*, u.full_name as user_name, u.profile_image as user_image
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).bind(result.meta.last_row_id).first();

    return c.json({ 
      message: 'Comment added',
      comment: newComment
    }, 201);
  } catch (error) {
    console.error('Add comment error:', error);
    return c.json({ error: 'Failed to add comment' }, 500);
  }
});

// Delete comment (owner or admin only)
comments.delete('/:commentId', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const commentId = c.req.param('commentId');

    // Get comment to check ownership
    const comment = await DB.prepare('SELECT user_id FROM comments WHERE id = ?')
      .bind(commentId)
      .first<{ user_id: number }>();

    if (!comment) {
      return c.json({ error: 'Comment not found' }, 404);
    }

    // Check if user is admin or comment owner
    const user = await DB.prepare('SELECT is_admin FROM users WHERE id = ?')
      .bind(authUser.userId)
      .first<{ is_admin: number }>();

    if (comment.user_id !== authUser.userId && (!user || user.is_admin !== 1)) {
      return c.json({ error: 'Permission denied' }, 403);
    }

    await DB.prepare('DELETE FROM comments WHERE id = ?').bind(commentId).run();

    return c.json({ message: 'Comment deleted' });
  } catch (error) {
    console.error('Delete comment error:', error);
    return c.json({ error: 'Failed to delete comment' }, 500);
  }
});

// Update comment (owner only)
comments.put('/:commentId', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const commentId = c.req.param('commentId');
    const { comment_text } = await c.req.json();

    if (!comment_text || comment_text.trim().length === 0) {
      return c.json({ error: 'Comment text is required' }, 400);
    }

    // Get comment to check ownership
    const comment = await DB.prepare('SELECT user_id FROM comments WHERE id = ?')
      .bind(commentId)
      .first<{ user_id: number }>();

    if (!comment) {
      return c.json({ error: 'Comment not found' }, 404);
    }

    if (comment.user_id !== authUser.userId) {
      return c.json({ error: 'Permission denied' }, 403);
    }

    await DB.prepare(`
      UPDATE comments SET comment_text = ? WHERE id = ?
    `).bind(comment_text.trim(), commentId).run();

    return c.json({ message: 'Comment updated' });
  } catch (error) {
    console.error('Update comment error:', error);
    return c.json({ error: 'Failed to update comment' }, 500);
  }
});

export default comments;
