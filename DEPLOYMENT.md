# TigriConnect Deployment Guide

This guide provides step-by-step instructions for deploying TigriConnect to Cloudflare Pages with D1 database.

## Prerequisites

Before deploying, ensure you have:

1. **Cloudflare Account**: Sign up at https://dash.cloudflare.com/sign-up
2. **Node.js**: Version 18+ installed
3. **Git**: For version control
4. **Wrangler CLI**: Cloudflare's deployment tool (included in project)

## Step 1: Prepare Your Cloudflare Account

### 1.1 Get Cloudflare API Token

1. Log in to Cloudflare Dashboard
2. Go to "My Profile" → "API Tokens"
3. Click "Create Token"
4. Select "Edit Cloudflare Workers" template
5. Configure permissions:
   - Account: Cloudflare Pages (Edit)
   - Account: D1 (Edit)
6. Copy the generated token

### 1.2 Set Up Wrangler Authentication

```bash
# Login with your API token
npx wrangler login

# Or set environment variable
export CLOUDFLARE_API_TOKEN=your_token_here
```

## Step 2: Create Production Database

### 2.1 Create D1 Database

```bash
# Create the production database
npx wrangler d1 create tigriconnect-production

# Output will show:
# ✅ Successfully created DB 'tigriconnect-production'
# 
# [[d1_databases]]
# binding = "DB"
# database_name = "tigriconnect-production"
# database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

### 2.2 Update wrangler.jsonc

Copy the `database_id` from the output and update `wrangler.jsonc`:

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "tigriconnect",
  "main": "src/index.tsx",
  "compatibility_date": "2025-11-20",
  "compatibility_flags": ["nodejs_compat"],
  "pages_build_output_dir": "./dist",
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "tigriconnect-production",
      "database_id": "paste-your-database-id-here"  // ← UPDATE THIS
    }
  ]
}
```

### 2.3 Apply Migrations to Production

```bash
# Apply database schema to production
npx wrangler d1 migrations apply tigriconnect-production

# Seed production database with sample data (optional)
npx wrangler d1 execute tigriconnect-production --file=./seed.sql
```

## Step 3: Build and Deploy

### 3.1 Build the Application

```bash
# Install dependencies (if not already done)
npm install

# Build for production
npm run build

# Verify build output
ls -la dist/
# Should see: _worker.js, _routes.json, and static assets
```

### 3.2 Create Cloudflare Pages Project

```bash
# Create the Pages project
npx wrangler pages project create tigriconnect \
  --production-branch main \
  --compatibility-date 2025-11-20
```

### 3.3 Deploy to Cloudflare Pages

```bash
# Deploy the built application
npx wrangler pages deploy dist --project-name tigriconnect

# Or use the npm script
npm run deploy:prod
```

### 3.4 Deployment Output

After successful deployment, you'll see:

```
✨ Deployment complete! Take a peek over at https://xxxxxxxx.tigriconnect.pages.dev
✨ Your deployment is available at:
   - Production: https://tigriconnect.pages.dev
   - Preview: https://main.tigriconnect.pages.dev
```

## Step 4: Verify Deployment

### 4.1 Test API Endpoints

```bash
# Test health endpoint
curl https://tigriconnect.pages.dev/api/health

# Test lessons endpoint
curl https://tigriconnect.pages.dev/api/lessons

# Test users endpoint
curl https://tigriconnect.pages.dev/api/users
```

### 4.2 Test Frontend

1. Visit https://tigriconnect.pages.dev in your browser
2. Register a new account
3. Login with demo credentials:
   - Email: admin@tigriconnect.com
   - Password: admin123
4. Navigate through all sections:
   - Home
   - Learn (Language Lessons)
   - Community
   - News
   - Stories
   - Profile
   - Admin Dashboard

## Step 5: Configure Custom Domain (Optional)

### 5.1 Add Custom Domain

```bash
# Add your custom domain
npx wrangler pages domain add yourdomain.com --project-name tigriconnect
```

### 5.2 Update DNS Records

1. Go to your domain registrar
2. Add CNAME record:
   - Name: `@` or `www`
   - Target: `tigriconnect.pages.dev`
3. Wait for DNS propagation (usually 5-30 minutes)

### 5.3 Verify Custom Domain

```bash
# Test with your custom domain
curl https://yourdomain.com/api/health
```

## Step 6: Set Environment Variables (If Needed)

If you need to add API keys or secrets:

```bash
# Add secrets (interactive prompt)
npx wrangler pages secret put API_KEY --project-name tigriconnect
npx wrangler pages secret put DATABASE_URL --project-name tigriconnect

# List secrets
npx wrangler pages secret list --project-name tigriconnect
```

## Step 7: Monitor and Maintain

### 7.1 View Logs

```bash
# View real-time logs
npx wrangler pages deployment tail --project-name tigriconnect
```

### 7.2 Monitor Database

```bash
# Check database size and usage
npx wrangler d1 info tigriconnect-production

# Query database
npx wrangler d1 execute tigriconnect-production \
  --command="SELECT COUNT(*) as total_users FROM users"

# Backup database
npx wrangler d1 execute tigriconnect-production \
  --command="SELECT * FROM users" > backup.sql
```

### 7.3 Update Deployment

```bash
# Make changes to code
git add .
git commit -m "Your changes"

# Rebuild and deploy
npm run build
npm run deploy:prod
```

## Troubleshooting

### Issue: Build Fails

**Solution:**
```bash
# Clear cache and rebuild
rm -rf node_modules dist .wrangler
npm install
npm run build
```

### Issue: Database Connection Errors

**Solution:**
```bash
# Verify database configuration
npx wrangler d1 list

# Re-apply migrations
npx wrangler d1 migrations apply tigriconnect-production
```

### Issue: 404 Errors on Routes

**Solution:**
- Check that `_routes.json` exists in `dist/` after build
- Verify `wrangler.jsonc` has correct `pages_build_output_dir`
- Ensure all static files are in `public/static/`

### Issue: Authentication Not Working

**Solution:**
- Check browser console for CORS errors
- Verify API endpoints are accessible
- Ensure JWT token is being stored in localStorage
- Test with demo credentials first

### Issue: Tigrinya Text Not Displaying

**Solution:**
- Check that Noto Sans Ethiopic font is loading
- Verify `.tigrinya-text` CSS class is applied
- Test with different browsers
- Check browser font settings

## Production Checklist

Before going live, ensure:

- [ ] Production database created and migrated
- [ ] Seed data loaded (or real content added)
- [ ] Environment variables configured
- [ ] Custom domain set up (if applicable)
- [ ] All API endpoints tested
- [ ] Frontend fully functional
- [ ] Authentication working correctly
- [ ] Admin features tested
- [ ] Mobile responsiveness verified
- [ ] Performance tested (Lighthouse score)
- [ ] Security headers configured
- [ ] Backup strategy established
- [ ] Monitoring set up

## Performance Optimization

### Enable Caching

Add to `wrangler.jsonc`:

```jsonc
{
  "routes": [
    {
      "pattern": "/static/*",
      "custom_headers": {
        "Cache-Control": "public, max-age=31536000, immutable"
      }
    }
  ]
}
```

### Compress Assets

Cloudflare automatically compresses assets, but ensure:
- Images are optimized (use WebP format)
- JavaScript is minified (done by Vite)
- CSS is minified (done by Tailwind)

### Use CDN for External Libraries

Already using CDN for:
- Tailwind CSS
- Font Awesome
- Axios
- Google Fonts (Noto Sans Ethiopic)

## Security Best Practices

### Implemented

✅ CORS configured for API routes  
✅ SQL injection protection (prepared statements)  
✅ Admin permission checks  
✅ User ownership verification  
✅ JWT token-based authentication

### Recommended for Production

1. **Upgrade Password Hashing**
   - Replace placeholder with bcrypt
   - Use strong password policies

2. **Use httpOnly Cookies**
   - Move from localStorage to secure cookies
   - Set SameSite and Secure flags

3. **Rate Limiting**
   - Add Cloudflare rate limiting rules
   - Protect login and registration endpoints

4. **Environment Variables**
   - Store secrets in Cloudflare Pages secrets
   - Never commit sensitive data to git

5. **Content Security Policy**
   - Add CSP headers
   - Restrict inline scripts

6. **HTTPS Only**
   - Enforce HTTPS (automatic on Cloudflare)
   - Set HSTS headers

## Scaling Considerations

### Current Limits (Cloudflare Free Plan)

- **D1 Database**: 10 GB storage, 5 million reads/day
- **Pages Functions**: 100,000 requests/day
- **Bandwidth**: Unlimited

### When to Upgrade

- Database > 5 GB: Consider Pro plan
- Requests > 50,000/day: Monitor and optimize
- Need analytics: Enable Cloudflare Analytics

### Optimization Tips

1. **Database Queries**
   - Use indexes on frequently queried columns
   - Limit result sets with pagination
   - Cache frequently accessed data

2. **API Response**
   - Implement pagination for lists
   - Use conditional requests (ETags)
   - Compress large responses

3. **Frontend**
   - Implement lazy loading
   - Use service workers for offline support
   - Cache static assets aggressively

## Continuous Deployment

### Option 1: GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Cloudflare Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          command: pages deploy dist --project-name tigriconnect
```

### Option 2: Cloudflare Git Integration

1. Go to Cloudflare Pages Dashboard
2. Click "Connect to Git"
3. Select your repository
4. Configure build settings:
   - Build command: `npm run build`
   - Build output: `dist`
5. Cloudflare will automatically deploy on git push

## Support and Resources

- **Cloudflare Docs**: https://developers.cloudflare.com/pages/
- **D1 Documentation**: https://developers.cloudflare.com/d1/
- **Hono Framework**: https://hono.dev/
- **Wrangler CLI**: https://developers.cloudflare.com/workers/wrangler/

## Rollback Strategy

If deployment fails or has issues:

```bash
# List recent deployments
npx wrangler pages deployment list --project-name tigriconnect

# Rollback to previous deployment (use deployment ID from list)
npx wrangler pages deployment rollback DEPLOYMENT_ID --project-name tigriconnect
```

---

**Remember**: Always test in staging environment before deploying to production!

**Need Help?** Check Cloudflare Community Forums or open an issue in the project repository.
