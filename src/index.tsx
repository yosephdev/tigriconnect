import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "hono/cloudflare-workers";
import type { Bindings } from "./types/bindings";

// Import routes
import auth from "./routes/auth";
import lessons from "./routes/lessons";
import news from "./routes/news";
import stories from "./routes/stories";
import users from "./routes/users";
import progress from "./routes/progress";
import comments from "./routes/comments";
import crawl from "./routes/crawl";
import search from "./routes/search";
import settings from "./routes/settings";
import resources from "./routes/resources";
import words from "./routes/words";
import stats from "./routes/stats";
import reports from "./routes/reports";

// Import middleware
import { authRateLimit, apiRateLimit, heavyRateLimit } from "./utils/rateLimit";
import { contentCache, noCache } from "./utils/cache";

const app = new Hono<{ Bindings: Bindings }>();

// Enable CORS for API routes
app.use("/api/*", cors());

// Apply rate limiting to auth endpoints
app.use("/api/auth/*", authRateLimit);

// Apply standard rate limiting to other API endpoints
app.use("/api/*", apiRateLimit);

// Serve static files from public directory with caching
app.use("/static/*", serveStatic({ root: "./public", manifest: {} }));

// API routes
app.route("/api/auth", auth);
app.route("/api/lessons", lessons);
app.route("/api/news", news);
app.route("/api/stories", stories);
app.route("/api/users", users);
app.route("/api/progress", progress);
app.route("/api/comments", comments);
app.route("/api/crawl", crawl);
app.route("/api/search", search);
app.route("/api/settings", settings);
app.route("/api/resources", resources);
app.route("/api/words", words);
app.route("/api/stats", stats);
app.route("/api/reports", reports);

// Health check endpoint
app.get("/api/health", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "TigriConnect API",
    version: "2.0.0"
  });
});

// HTML template with dark mode, PWA support, and improved accessibility
const htmlTemplate = `
<!DOCTYPE html>
<html lang="ti" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="TigriConnect - Learn Tigrinya language and connect with the global Tigrinya-speaking community. Interactive lessons, cultural stories, and diaspora hub.">
    <meta name="keywords" content="Tigrinya, language learning, Ge'ez script, Eritrea, Ethiopia, diaspora, cultural preservation">
    <meta name="author" content="TigriConnect">
    <meta name="theme-color" content="#1d4ed8" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#1e3a5f" media="(prefers-color-scheme: dark)">
    
    <!-- Open Graph / Social -->
    <meta property="og:type" content="website">
    <meta property="og:title" content="TigriConnect - ትግሪኮነክት">
    <meta property="og:description" content="Learn Tigrinya and connect with the global community">
    <meta property="og:url" content="https://tigriconnect.pages.dev">
    
    <!-- PWA -->
    <link rel="icon" type="image/png" href="/static/icon1.png" sizes="96x96" />
    <link rel="icon" type="image/svg+xml" href="/static/favicon.svg" />
    <link rel="shortcut icon" href="/static/favicon.ico" />
    <link rel="apple-touch-icon" sizes="180x180" href="/static/apple-icon.png" />
    <meta name="apple-mobile-web-app-title" content="Ternafit" />
    <link rel="manifest" href="/static/manifest.json">
    
    <title>TigriConnect - ትግሪኮነክት</title>
    
    <!-- Preload critical assets -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://cdn.jsdelivr.net">
    
    <link href="/static/tailwind.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">

    <!-- Dark mode initialization -->
    <script>
      (function() {
        const savedTheme = localStorage.getItem('tigri_theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
          document.documentElement.classList.add('dark');
        }
      })();
    </script>
    
    <style>
      /* Dark mode styles */
      .dark body { background-color: #111827; color: #f3f4f6; }
      .dark .bg-white { background-color: #1f2937 !important; }
      .dark .bg-gray-50 { background-color: #111827 !important; }
      .dark .bg-gray-100 { background-color: #1f2937 !important; }
      .dark .text-gray-800 { color: #f3f4f6 !important; }
      .dark .text-gray-700 { color: #d1d5db !important; }
      .dark .text-gray-600 { color: #9ca3af !important; }
      .dark .border-gray-300 { border-color: #4b5563 !important; }
      .dark .shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3) !important; }
      
      /* Skip to content for accessibility */
      .skip-link {
        position: absolute;
        top: -40px;
        left: 0;
        background: #1d4ed8;
        color: white;
        padding: 8px;
        z-index: 100;
      }
      .skip-link:focus { top: 0; }
      
      /* Loading spinner */
      .loader { animation: spin 1s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
      
      /* Tigrinya font */
      .tigrinya-text { font-family: 'Noto Sans Ethiopic', sans-serif; }
      
      /* Audio player custom styles */
      .audio-player { width: 100%; }
      
      /* Progress indicator */
      .progress-ring { transition: stroke-dashoffset 0.35s; transform: rotate(-90deg); transform-origin: 50% 50%; }
    </style>
</head>
<body class="bg-gray-50 transition-colors duration-300">
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <div id="app" role="main" aria-live="polite"></div>

    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
    <script src="/static/app.js"></script>
    
    <!-- Service Worker Registration -->
    <script>
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('/static/sw.js')
            .then(reg => console.log('SW registered:', reg.scope))
            .catch(err => console.log('SW registration failed:', err));
        });
      }
    </script>
</body>
</html>
`;

// Main frontend application
app.get("/", (c) => {
  return c.html(htmlTemplate);
});

// Catch-all route for SPA navigation
app.get("*", (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ti">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>TigriConnect - ትግሪኮነክት</title>
        <link href="/static/tailwind.css" rel="stylesheet">
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;600;700&display=swap" rel="stylesheet">
    </head>
    <body class="bg-gray-50">
        <div id="app"></div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `);
});

export default app;
