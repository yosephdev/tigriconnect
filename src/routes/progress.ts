/// <reference lib="webworker" />
import { Hono } from 'hono';
import type { Bindings, UserProgress, Bookmark } from '../types/bindings';
import { getAuthUser } from '../utils/auth';

const progress = new Hono<{ Bindings: Bindings }>();

// Get user's overall learning progress
progress.get('/stats', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;

    // Get lesson progress stats
    const progressStats = await DB.prepare(`
      SELECT 
        COUNT(*) as total_started,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(time_spent_seconds) as total_time_spent
      FROM user_progress
      WHERE user_id = ?
    `).bind(authUser.userId).first();

    // Get quiz stats
    const quizStats = await DB.prepare(`
      SELECT 
        COUNT(*) as quizzes_taken,
        AVG(score * 100.0 / total_questions) as average_score,
        MAX(score * 100.0 / total_questions) as best_score
      FROM quiz_results
      WHERE user_id = ?
    `).bind(authUser.userId).first();

    // Get total lessons available
    const totalLessons = await DB.prepare(`
      SELECT COUNT(*) as total FROM lessons WHERE is_published = 1
    `).first();

    // Get recent activity
    const recentActivity = await DB.prepare(`
      SELECT up.*, l.title, l.level, l.lesson_type
      FROM user_progress up
      JOIN lessons l ON up.lesson_id = l.id
      WHERE up.user_id = ?
      ORDER BY up.updated_at DESC
      LIMIT 5
    `).bind(authUser.userId).all();

    return c.json({
      stats: {
        lessons: {
          total_available: totalLessons?.total || 0,
          started: progressStats?.total_started || 0,
          completed: progressStats?.completed || 0,
          in_progress: progressStats?.in_progress || 0,
          total_time_spent_minutes: Math.round(Number(progressStats?.total_time_spent || 0) / 60)
        },
        quizzes: {
          taken: quizStats?.quizzes_taken || 0,
          average_score: Math.round(Number(quizStats?.average_score || 0)),
          best_score: Math.round(Number(quizStats?.best_score || 0))
        }
      },
      recent_activity: recentActivity.results
    });
  } catch (error) {
    console.error('Get progress stats error:', error);
    return c.json({ error: 'Failed to fetch progress stats' }, 500);
  }
});

// Get progress for a specific lesson
progress.get('/lessons/:lessonId', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const lessonId = c.req.param('lessonId');

    const lessonProgress = await DB.prepare(`
      SELECT * FROM user_progress
      WHERE user_id = ? AND lesson_id = ?
    `).bind(authUser.userId, lessonId).first<UserProgress>();

    if (!lessonProgress) {
      return c.json({
        progress: {
          status: 'not_started',
          progress_percentage: 0,
          time_spent_seconds: 0
        }
      });
    }

    return c.json({ progress: lessonProgress });
  } catch (error) {
    console.error('Get lesson progress error:', error);
    return c.json({ error: 'Failed to fetch lesson progress' }, 500);
  }
});

// Update lesson progress
progress.post('/lessons/:lessonId', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const lessonId = c.req.param('lessonId');
    const { status, progress_percentage, time_spent_seconds, last_position } = await c.req.json();

    // Check if progress record exists
    const existing = await DB.prepare(`
      SELECT id FROM user_progress WHERE user_id = ? AND lesson_id = ?
    `).bind(authUser.userId, lessonId).first();

    if (existing) {
      // Update existing progress
      await DB.prepare(`
        UPDATE user_progress
        SET status = COALESCE(?, status),
            progress_percentage = COALESCE(?, progress_percentage),
            time_spent_seconds = time_spent_seconds + COALESCE(?, 0),
            last_position = COALESCE(?, last_position),
            completed_at = CASE WHEN ? = 'completed' THEN CURRENT_TIMESTAMP ELSE completed_at END,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ? AND lesson_id = ?
      `).bind(status, progress_percentage, time_spent_seconds, last_position, status, authUser.userId, lessonId).run();
    } else {
      // Create new progress record
      await DB.prepare(`
        INSERT INTO user_progress (user_id, lesson_id, status, progress_percentage, time_spent_seconds, last_position, started_at)
        VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).bind(
        authUser.userId, 
        lessonId, 
        status || 'in_progress', 
        progress_percentage || 0, 
        time_spent_seconds || 0,
        last_position || null
      ).run();
    }

    return c.json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error('Update progress error:', error);
    return c.json({ error: 'Failed to update progress' }, 500);
  }
});

// Get all bookmarks for user
progress.get('/bookmarks', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const contentType = c.req.query('type');

    let query = `
      SELECT b.*, 
        CASE 
          WHEN b.content_type = 'story' THEN s.title
          WHEN b.content_type = 'news' THEN n.title
          WHEN b.content_type = 'lesson' THEN l.title
        END as content_title,
        CASE 
          WHEN b.content_type = 'story' THEN s.title_ti
          WHEN b.content_type = 'news' THEN n.title_ti
          WHEN b.content_type = 'lesson' THEN l.title_ti
        END as content_title_ti
      FROM bookmarks b
      LEFT JOIN stories s ON b.content_type = 'story' AND b.content_id = s.id
      LEFT JOIN news n ON b.content_type = 'news' AND b.content_id = n.id
      LEFT JOIN lessons l ON b.content_type = 'lesson' AND b.content_id = l.id
      WHERE b.user_id = ?
    `;

    if (contentType) {
      query += ` AND b.content_type = ?`;
    }

    query += ' ORDER BY b.created_at DESC';

    const stmt = DB.prepare(query);
    const result = contentType 
      ? await stmt.bind(authUser.userId, contentType).all()
      : await stmt.bind(authUser.userId).all();

    return c.json({ bookmarks: result.results });
  } catch (error) {
    console.error('Get bookmarks error:', error);
    return c.json({ error: 'Failed to fetch bookmarks' }, 500);
  }
});

// Add bookmark
progress.post('/bookmarks', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const { content_type, content_id } = await c.req.json();

    if (!content_type || !content_id) {
      return c.json({ error: 'Content type and ID are required' }, 400);
    }

    if (!['story', 'news', 'lesson'].includes(content_type)) {
      return c.json({ error: 'Invalid content type' }, 400);
    }

    // Check if bookmark already exists
    const existing = await DB.prepare(`
      SELECT id FROM bookmarks WHERE user_id = ? AND content_type = ? AND content_id = ?
    `).bind(authUser.userId, content_type, content_id).first();

    if (existing) {
      return c.json({ message: 'Already bookmarked', bookmark_id: existing.id });
    }

    const result = await DB.prepare(`
      INSERT INTO bookmarks (user_id, content_type, content_id)
      VALUES (?, ?, ?)
    `).bind(authUser.userId, content_type, content_id).run();

    return c.json({ 
      message: 'Bookmark added',
      bookmark_id: result.meta.last_row_id
    }, 201);
  } catch (error) {
    console.error('Add bookmark error:', error);
    return c.json({ error: 'Failed to add bookmark' }, 500);
  }
});

// Remove bookmark
progress.delete('/bookmarks/:type/:contentId', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { DB } = c.env;
    const contentType = c.req.param('type');
    const contentId = c.req.param('contentId');

    await DB.prepare(`
      DELETE FROM bookmarks WHERE user_id = ? AND content_type = ? AND content_id = ?
    `).bind(authUser.userId, contentType, contentId).run();

    return c.json({ message: 'Bookmark removed' });
  } catch (error) {
    console.error('Remove bookmark error:', error);
    return c.json({ error: 'Failed to remove bookmark' }, 500);
  }
});

// Check if content is bookmarked
progress.get('/bookmarks/:type/:contentId', async (c) => {
  try {
    const authUser = getAuthUser(c.req.header('Authorization'));
    if (!authUser) {
      return c.json({ is_bookmarked: false });
    }

    const { DB } = c.env;
    const contentType = c.req.param('type');
    const contentId = c.req.param('contentId');

    const bookmark = await DB.prepare(`
      SELECT id FROM bookmarks WHERE user_id = ? AND content_type = ? AND content_id = ?
    `).bind(authUser.userId, contentType, contentId).first();

    return c.json({ is_bookmarked: !!bookmark });
  } catch (error) {
    console.error('Check bookmark error:', error);
    return c.json({ error: 'Failed to check bookmark' }, 500);
  }
});

export default progress;
