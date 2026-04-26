# TigriConnect API Documentation

**Version:** 2.0.0  
**Base URL:** `https://tigriconnect.pages.dev/api` (or your deployment URL)

## Overview

TigriConnect provides a RESTful API for the Tigrinya language learning and cultural preservation platform. The API supports user authentication, language lessons, cultural stories, news, community features, and more.

### Rate Limiting

All API endpoints are rate-limited:
- **Authentication endpoints:** 10 requests/minute
- **Standard API endpoints:** 100 requests/minute
- **Heavy operations (crawling, batch):** 5 requests/minute

Rate limit headers are included in all responses:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Requests remaining
- `X-RateLimit-Reset`: Unix timestamp when limit resets

## Authentication

Most endpoints require authentication via JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Get token by logging in via `/api/auth/login` or registering via `/api/auth/register`.

---

## Authentication Endpoints

### Register New User
`POST /api/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "location": "Mekelle, Tigray",
  "bio": "Tigrinya speaker and culture enthusiast",
  "is_diaspora": true
}
```

**Response:** `201 Created`
```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "location": "Mekelle, Tigray",
    "bio": "Tigrinya speaker and culture enthusiast",
    "is_admin": 0,
    "is_diaspora": 1,
    "profile_image": null,
    "created_at": "2025-11-20T00:00:00Z"
  }
}
```

### Login
`POST /api/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGc...",
  "user": { /* user object */ }
}
```

### Get Current User
`GET /api/auth/me`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "user": { /* user object */ }
}
```

---

## Lessons Endpoints

### Get All Lessons
`GET /api/lessons?level={level}&type={type}`

**Query Parameters:**
- `level` (optional): `beginner`, `intermediate`, `advanced`
- `type` (optional): `geez_script`, `audio`, `quiz`, `translation`

**Response:** `200 OK`
```json
{
  "lessons": [
    {
      "id": 1,
      "title": "Introduction to Ge'ez Script",
      "title_ti": "መእተዊ ናብ ፊደል ግእዝ",
      "description": "Learn the basics of the Ge'ez alphabet",
      "description_ti": "መሰረታዊ ፊደላት ግእዝ ተማሃር",
      "level": "beginner",
      "lesson_type": "geez_script",
      "content": "{\"characters\": [...]}",
      "audio_url": null,
      "order_index": 1,
      "is_published": 1,
      "created_at": "2025-11-20T00:00:00Z"
    }
  ]
}
```

### Get Single Lesson
`GET /api/lessons/:id`

**Response:** `200 OK`
```json
{
  "lesson": { /* lesson object with full content */ }
}
```

### Submit Quiz Result
`POST /api/lessons/:id/quiz`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "score": 8,
  "total_questions": 10
}
```

**Response:** `201 Created`
```json
{
  "message": "Quiz result saved",
  "result_id": 1,
  "score": 8,
  "total_questions": 10,
  "percentage": 80
}
```

### Get User Quiz Results
`GET /api/lessons/results/me`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "results": [
    {
      "id": 1,
      "user_id": 1,
      "lesson_id": 5,
      "score": 8,
      "total_questions": 10,
      "completed_at": "2025-11-20T00:00:00Z",
      "title": "Quiz: Basic Ge'ez",
      "level": "beginner",
      "lesson_type": "quiz"
    }
  ]
}
```

### Create Lesson (Admin Only)
`POST /api/lessons`

**Headers:** `Authorization: Bearer <token>` (admin required)

**Request Body:**
```json
{
  "title": "Advanced Ge'ez",
  "title_ti": "ዝለዓለ ግእዝ",
  "description": "Advanced Ge'ez script",
  "description_ti": "ዝለዓለ ፊደል ግእዝ",
  "level": "advanced",
  "lesson_type": "geez_script",
  "content": "{\"characters\": [...]}",
  "audio_url": "https://...",
  "order_index": 10
}
```

**Response:** `201 Created`

---

## Users Endpoints

### Get All Users (Community Directory)
`GET /api/users?diaspora={true|false}`

**Query Parameters:**
- `diaspora` (optional): `true` for diaspora only, `false` for local only

**Response:** `200 OK`
```json
{
  "users": [
    {
      "id": 1,
      "email": "user@example.com",
      "full_name": "John Doe",
      "location": "Mekelle, Tigray",
      "bio": "Community member",
      "is_diaspora": 0,
      "profile_image": null,
      "created_at": "2025-11-20T00:00:00Z"
    }
  ]
}
```

### Get User Profile with Stats
`GET /api/users/:id`

**Response:** `200 OK`
```json
{
  "user": { /* user object */ },
  "stats": {
    "quizzes_completed": 5,
    "stories_published": 2,
    "comments_made": 10
  }
}
```

### Update User Profile
`PUT /api/users/:id`

**Headers:** `Authorization: Bearer <token>` (own profile only)

**Request Body:**
```json
{
  "full_name": "John Doe",
  "location": "Washington DC, USA",
  "bio": "Updated bio",
  "is_diaspora": true,
  "profile_image": "https://..."
}
```

**Response:** `200 OK`

---

## News Endpoints

### Get All News
`GET /api/news?category={category}`

**Query Parameters:**
- `category` (optional): `community`, `event`, `announcement`, `general`

**Response:** `200 OK`
```json
{
  "news": [
    {
      "id": 1,
      "title": "Welcome to TigriConnect",
      "title_ti": "እንኳዕናብ ትግሪኮነክት ብደሓን መፃእኩም",
      "content": "We are excited...",
      "content_ti": "ተሓጒስና...",
      "author_id": 1,
      "author_name": "Admin User",
      "category": "announcement",
      "image_url": null,
      "is_published": 1,
      "published_at": "2025-11-20T00:00:00Z"
    }
  ]
}
```

### Get Single News Article
`GET /api/news/:id`

**Response:** `200 OK`
```json
{
  "news": { /* news object */ },
  "comments": [
    {
      "id": 1,
      "user_id": 2,
      "user_name": "Test User",
      "user_image": null,
      "comment_text": "Great news!",
      "created_at": "2025-11-20T00:00:00Z"
    }
  ]
}
```

### Create News (Admin Only)
`POST /api/news`

**Headers:** `Authorization: Bearer <token>` (admin required)

**Request Body:**
```json
{
  "title": "New Community Event",
  "title_ti": "ሓድሽ ፍጻሜ ሕብረተሰብ",
  "content": "Join us for...",
  "content_ti": "ተሳተፉልና...",
  "category": "event",
  "image_url": "https://..."
}
```

**Response:** `201 Created`

### Add Comment to News
`POST /api/news/:id/comments`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "comment_text": "Great article!"
}
```

**Response:** `201 Created`

---

## Stories Endpoints

### Get All Stories
`GET /api/stories?type={type}`

**Query Parameters:**
- `type` (optional): `article`, `audio_story`, `community_story`

**Response:** `200 OK`
```json
{
  "stories": [
    {
      "id": 1,
      "title": "The Legend of Queen of Sheba",
      "title_ti": "መፍትሒ ንግስቲ ሰበ",
      "content": "Queen of Sheba...",
      "content_ti": "ንግስቲ ሰበ...",
      "author_id": 1,
      "author_name": "Admin User",
      "story_type": "article",
      "audio_url": null,
      "image_url": null,
      "is_published": 1,
      "published_at": "2025-11-20T00:00:00Z"
    }
  ]
}
```

### Get Single Story
`GET /api/stories/:id`

**Response:** `200 OK`
```json
{
  "story": { /* story object */ },
  "comments": [ /* array of comments */ ]
}
```

### Create Story
`POST /api/stories`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "My Story",
  "title_ti": "ዛንታይ",
  "content": "This is my story...",
  "content_ti": "እዚ ዛንታይ እዩ...",
  "story_type": "community_story",
  "audio_url": "https://...",
  "image_url": "https://..."
}
```

**Notes:**
- `article` and `audio_story` types require admin privileges
- `community_story` can be created by any logged-in user
- Stories are auto-published for `community_story`, pending for others

**Response:** `201 Created`

### Update Story
`PUT /api/stories/:id`

**Headers:** `Authorization: Bearer <token>` (owner or admin)

**Request Body:** Same as create

**Response:** `200 OK`

### Delete Story
`DELETE /api/stories/:id`

**Headers:** `Authorization: Bearer <token>` (owner or admin)

**Response:** `200 OK`

### Add Comment to Story
`POST /api/stories/:id/comments`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "comment_text": "Beautiful story!"
}
```

**Response:** `201 Created`

---

## Error Responses

All endpoints may return these error codes:

### 400 Bad Request
```json
{
  "error": "Missing required fields"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "error": "Admin access required"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. Recommended limits for production:

- Authentication: 5 requests/minute
- Read operations: 100 requests/minute
- Write operations: 20 requests/minute

---

## CORS

CORS is enabled for all `/api/*` routes. Allowed methods:
- GET, POST, PUT, DELETE, OPTIONS

---

## Content Types

All requests and responses use `application/json` content type.

---

## Testing with cURL

### Register and Login
```bash
# Register
curl -X POST https://tigriconnect.pages.dev/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","full_name":"Test User"}'

# Login
curl -X POST https://tigriconnect.pages.dev/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Get Resources
```bash
# Get lessons
curl https://tigriconnect.pages.dev/api/lessons

# Get specific lesson
curl https://tigriconnect.pages.dev/api/lessons/1

# Get community members
curl https://tigriconnect.pages.dev/api/users

# Get news
curl https://tigriconnect.pages.dev/api/news

# Get stories
curl https://tigriconnect.pages.dev/api/stories

# Search across all content
curl "https://tigriconnect.pages.dev/api/search?q=tigrinya"
```

### Authenticated Requests
```bash
# Set your token
TOKEN="your_jwt_token_here"

# Get current user
curl https://tigriconnect.pages.dev/api/auth/me \
  -H "Authorization: Bearer $TOKEN"

# Submit quiz
curl -X POST https://tigriconnect.pages.dev/api/lessons/5/quiz \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"score":8,"total_questions":10}'

# Create story
curl -X POST https://tigriconnect.pages.dev/api/stories \

---

## Progress Tracking Endpoints (NEW)

### Get User Stats
`GET /api/progress/stats`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "stats": {
    "lessons": {
      "total_available": 20,
      "started": 5,
      "completed": 3,
      "in_progress": 2,
      "total_time_spent_minutes": 120
    },
    "quizzes": {
      "taken": 10,
      "average_score": 85,
      "best_score": 100
    }
  },
  "recent_activity": [...]
}
```

### Get/Update Lesson Progress
`GET /api/progress/lessons/:lessonId`
`POST /api/progress/lessons/:lessonId`

**Request Body (POST):**
```json
{
  "status": "in_progress",
  "progress_percentage": 50,
  "time_spent_seconds": 300
}
```

### Bookmarks
`GET /api/progress/bookmarks?type={type}`
`POST /api/progress/bookmarks`
`DELETE /api/progress/bookmarks/:type/:contentId`

**Request Body (POST):**
```json
{
  "content_type": "lesson",
  "content_id": 5
}
```

---

## Comments Endpoints (NEW)

### Get Comments
`GET /api/comments/:type/:contentId`

**Parameters:**
- `type`: `story` or `news`
- `contentId`: ID of the content

### Add Comment
`POST /api/comments/:type/:contentId`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "comment_text": "Great article!"
}
```

### Delete Comment
`DELETE /api/comments/:commentId`

**Headers:** `Authorization: Bearer <token>`

---

## Search Endpoints (NEW)

### Global Search
`GET /api/search?q={query}&type={type}&limit={limit}`

**Query Parameters:**
- `q` (required): Search query (min 2 characters)
- `type` (optional): `lessons`, `stories`, `news`, `users`, `all`
- `limit` (optional): Max results per category (default: 20)

**Response:** `200 OK`
```json
{
  "query": "tigrinya",
  "total_results": 25,
  "results": {
    "lessons": [...],
    "stories": [...],
    "news": [...],
    "users": [...],
    "crawled": [...]
  }
}
```

### Search Suggestions
`GET /api/search/suggestions?q={query}`

---

## Settings Endpoints (NEW)

### Get User Settings
`GET /api/settings`

### Update User Settings
`PUT /api/settings`

**Request Body:**
```json
{
  "dark_mode": 1,
  "preferred_language": "both",
  "notifications_enabled": 1,
  "audio_autoplay": 0
}
```

### Toggle Dark Mode
`POST /api/settings/dark-mode`

**Request Body:**
```json
{
  "enabled": true
}
```

---

## Content Crawl Endpoints (Admin Only - NEW)

### Get Crawled Content
`GET /api/crawl?type={type}&published={true|false}`

### Crawl Single URL
`POST /api/crawl/scrape`

**Request Body:**
```json
{
  "url": "https://en.wikipedia.org/wiki/Tigrinya_language",
  "content_type": "educational",
  "source_name": "Wikipedia"
}
```

### Batch Crawl Predefined Sources
`POST /api/crawl/batch`

Crawls predefined Tigrinya-related sources from Wikipedia.

### Publish/Update Crawled Content
`PATCH /api/crawl/:id`

**Request Body:**
```json
{
  "is_published": 1,
  "title_ti": "ትግርኛ ቋንቋ"
}
```

---

## Health Check

`GET /api/health`

**Response:** `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2025-01-08T00:00:00.000Z",
  "service": "TigriConnect API",
  "version": "2.0.0"
}
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My Story","content":"...","story_type":"community_story"}'
```

---

## Development

To test locally, replace the base URL with `http://localhost:3000/api`

---

**Version:** 1.0.0  
**Last Updated:** November 2025  
**API Stability:** Stable (MVP)
