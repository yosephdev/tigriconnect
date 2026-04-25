# TigriConnect - Git Repository Setup Guide

This guide will help you create a GitHub repository for your TigriConnect project.

## Before You Commit

### ⚠️ IMPORTANT: Security Checklist

The following files are already in `.gitignore` and should NEVER be committed:

- ✅ `seed.sql` - Contains demo user credentials
- ✅ `update-admin-password.sql` - Contains password update scripts
- ✅ `DEPLOYMENT_SUCCESS.md` - Contains deployment-specific information
- ✅ `.env` and `.dev.vars` - Environment variables
- ✅ `.wrangler/` - Local Wrangler data
- ✅ `node_modules/` - Dependencies
- ✅ `dist/` - Build output

### 🔐 Sensitive Data Already Removed

- ✅ Demo admin credentials removed from documentation
- ✅ Database seed file in .gitignore
- ✅ Password update scripts in .gitignore

## Creating Your GitHub Repository

### Option 1: Using GitHub CLI (Recommended)

```bash
# Install GitHub CLI if you haven't already
# Visit: https://cli.github.com/

# Create a new repository
gh repo create tigriconnect --private --source=. --remote=origin

# Push your code
git add .
git commit -m "Initial commit: TigriConnect platform"
git push -u origin main
```

### Option 2: Using GitHub Web Interface

1. **Go to GitHub**: https://github.com/new

2. **Repository Settings**:

   - **Name**: `tigriconnect`
   - **Description**: "Tigrinya language learning and diaspora community platform"
   - **Visibility**: Choose `Private` (recommended) or `Public`
   - **DO NOT** initialize with README, .gitignore, or license (you already have these)

3. **Connect Your Local Repository**:

```bash
# Initialize git (if not already done)
git init

# Add all files (respecting .gitignore)
git add .

# Commit
git commit -m "Initial commit: TigriConnect platform"

# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/tigriconnect.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Verify Before Pushing

Before pushing, verify that sensitive files are NOT being committed:

```bash
# Check what will be committed
git status

# These files should NOT appear in the list:
# - seed.sql
# - update-admin-password.sql
# - DEPLOYMENT_SUCCESS.md
# - .env or .dev.vars
# - .wrangler/
# - node_modules/

# If any sensitive files appear, they're not in .gitignore!
# Add them to .gitignore before committing:
echo "filename-to-ignore" >> .gitignore
git add .gitignore
git commit -m "Update .gitignore"
```

## Setting Up Repository Secrets (for CI/CD)

If you want to set up automated deployments, add these secrets to your GitHub repository:

1. Go to your repository on GitHub
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Add the following secrets:
   - `CLOUDFLARE_API_TOKEN` - Your Cloudflare API token
   - `CLOUDFLARE_ACCOUNT_ID` - Your Cloudflare account ID

## Recommended Repository Structure

Your repository should have this structure:

```
tigriconnect/
├── .github/                 # GitHub workflows (optional)
├── migrations/              # Database migrations ✅
├── public/                  # Static assets ✅
├── src/                     # Source code ✅
├── .gitignore              # Git ignore rules ✅
├── package.json            # Dependencies ✅
├── README.md               # Project documentation ✅
├── wrangler.jsonc          # Cloudflare config ✅
├── tailwind.config.js      # Tailwind config ✅
├── postcss.config.js       # PostCSS config ✅
├── vite.config.ts          # Vite config ✅
└── tsconfig.json           # TypeScript config ✅

# These should NOT be in the repository:
✖ seed.sql                  # Contains credentials
✖ update-admin-password.sql # Contains passwords
✖ DEPLOYMENT_SUCCESS.md     # Contains deployment info
✖ .env                      # Environment variables
✖ .wrangler/                # Local data
✖ node_modules/             # Dependencies
✖ dist/                     # Build output
```

## After Pushing to GitHub

### Update README.md

Add deployment instructions without exposing credentials:

```markdown
## Production Deployment

1. Install dependencies: `npm install`
2. Build Tailwind CSS: `npm run build:css`
3. Build project: `npm run build`
4. Deploy: `npm run deploy:prod`

## Database Setup

1. Create D1 database in Cloudflare
2. Update `wrangler.jsonc` with your database ID
3. Run migrations: `npm run db:migrate:prod`
4. Create admin user through the UI, then promote to admin via Wrangler
```

### Set Repository to Private (Recommended)

If you started with a public repository, you can make it private:

1. Go to **Settings** → **General**
2. Scroll to **Danger Zone**
3. Click **Change visibility** → **Make private**

## Collaboration

To add collaborators:

1. Go to **Settings** → **Collaborators**
2. Click **Add people**
3. Enter their GitHub username or email

## Best Practices

✅ **DO**:

- Keep your repository private if it contains business logic
- Use environment variables for sensitive data
- Review changes before committing: `git diff`
- Write meaningful commit messages
- Create branches for new features
- Use pull requests for code review

❌ **DON'T**:

- Commit API keys, tokens, or passwords
- Commit database credentials
- Commit `.env` files
- Force push to main branch
- Commit large binary files

## Need Help?

- GitHub Docs: https://docs.github.com
- Git Basics: https://git-scm.com/book/en/v2
- GitHub CLI: https://cli.github.com/manual/

---

**Ready to push?** Run:

```bash
git add .
git commit -m "Initial commit: TigriConnect platform"
git push -u origin main
```

🎉 **Congratulations!** Your code is now safely on GitHub!
