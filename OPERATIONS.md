# TigriConnect — operations cheat sheet

Quick reference so you don’t have to look up D1, Wrangler, and Pages behavior every time. The **D1 database name** is defined in `wrangler.jsonc` as `database_name` — use that name in every `wrangler d1` command.

## D1 database name

| Wrong | Right |
|-------|--------|
| `tigriconnect-db` | **`tigriconnect-production`** |

Binding in Workers is `DB`; CLI commands use **`tigriconnect-production`**.

## Local vs remote D1

| Goal | Flag |
|------|------|
| Your machine / `.wrangler/state` dev DB | `--local` |
| Cloudflare-hosted production D1 | `--remote` |

If you omit both, Wrangler defaults to **local** for most D1 commands — don’t assume you’re hitting production.

## Schema: migrations (preferred)

Apply **all pending** SQL migrations from `migrations/` in order:

```bash
# Local
wrangler d1 migrations apply tigriconnect-production --local

# Production (Cloudflare)
wrangler d1 migrations apply tigriconnect-production --remote
```

Use this after pulling new migration files. Don’t rely on `d1 execute` alone to create tables — migrations do that.

**`npm run dev` errors (e.g. `no such table: word_of_day`):** the local D1 in `.wrangler/state` is behind. Run the **local** `migrations apply` command above, then restart Vite. If the dev server is running, it may **lock** the D1 folder on Windows—stop `npm run dev` first if delete/reset fails.

**Fresh DB order:** `0003_system_user_for_fk.sql` inserts a placeholder `users.id = 1` so `0004` story imports satisfy `FOREIGN KEY` (author_id). Without it, `0004` fails and later migrations (including `word_of_day` in `0006`) never run.

## One-off SQL files (seeds, ad-hoc)

```bash
# Example: local
wrangler d1 execute tigriconnect-production --local --file=migrations/0010_seed_resources.sql

# Example: production
wrangler d1 execute tigriconnect-production --remote --file=migrations/0010_seed_resources.sql
```

`npm run` shortcuts for seeds are in `package.json` (`db:seed:news:*`, `db:seed:resources:*`, etc.).

## Git lock errors (Windows)

If you see `index.lock` or `HEAD.lock` already exists:

1. Confirm no `git` process is running (Task Manager / close other tools using the repo).
2. Delete the stale file: `.git/index.lock` or `.git/HEAD.lock` (empty locks are usually safe to remove).

## Cloudflare Pages deploy

Static app output is built to `dist` (see `package.json`).

```bash
npm run deploy:prod
```

This runs **build** then **deploy**. Always build before deploy so `public/static` (JS, CSS, images, `sw.js`) is copied into `dist`.

- **Do not** use a wrong D1 name — it won’t fix Pages; D1 is separate from the static upload.
- The unique URL `https://<hash>.<project>.pages.dev` is one deployment. Your main `*.pages.dev` hostname should match **production** after a successful deploy.

### Custom domain shows old site but `*.pages.dev` is new

Then `connect.ternafit.org` (or similar) is **not** the same as the current deployment path: check **Workers & Pages → project → Custom domains** and the **DNS** `CNAME` for that host in the **ternafit.org** zone. Purge **Cache** for that hostname if needed.

### Stale or “mixed” UI after deploy

The app registers a **service worker** at `/static/sw.js`. If HTML updates but assets feel old, hard-refresh, use a private window, or DevTools → Application → Service Workers → Unregister. After SW/cache changes, bumping cache names in `public/static/sw.js` forces clients to refetch (already done in project history when needed).

## Story images

- Files live under **`public/static/images/`** (e.g. `saint-yared.png`).
- URLs in the DB should be **root-absolute** paths that match what Hono serves, e.g. **`/static/images/saint-yared.png`**, not `/images/...` unless you add a separate route.

## Stale `wrangler` lock (rare)

If D1 or Wrangler errors persist, see Cloudflare’s docs for your OS; updating Wrangler (`npm i wrangler@latest -D`) reduces Windows `UV_HANDLE` shutdown glitches.

---

*Change `tigriconnect` / domain names in this file if you fork or rename the project.*
