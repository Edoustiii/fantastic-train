# Deployment Guide - Personal Toolbox on Cloudflare

Complete step-by-step guide to deploy your Personal Toolbox to Cloudflare Pages + Workers.

## Prerequisites ✅

- **Cloudflare Account** (free tier works perfectly)
- **Node.js** 18+ installed
- **npm** or **yarn** package manager
- **Git** (recommended for version control)
- **Wrangler CLI** (Cloudflare's deployment tool)

---

## Step 1: Install Wrangler CLI

```bash
npm install -g wrangler
```

Verify installation:
```bash
wrangler --version
```

---

## Step 2: Authenticate with Cloudflare

```bash
wrangler login
```

This opens a browser window to authenticate. Follow the prompts and authorize the Wrangler CLI.

---

## Step 3: Create KV Namespace

The Toolbox uses Cloudflare KV to store your tools persistently.

```bash
# Create production namespace
wrangler kv:namespace create "toolbox"

# Create preview namespace (for testing)
wrangler kv:namespace create "toolbox" --preview
```

The command outputs something like:
```
🌀 Creating kv namespace toolbox
 ✓ Created kv namespace toolbox
 
binding = "TOOLBOX_KV"
id = "xxxxxxxxxxxxxxxx"
preview_id = "yyyyyyyyyyyyyyyy"
```

**Update `wrangler.toml`** with these values:

```toml
[[kv_namespaces]]
binding = "TOOLBOX_KV"
id = "YOUR_PRODUCTION_ID_HERE"
preview_id = "YOUR_PREVIEW_ID_HERE"
```

---

## Step 4: Set Environment Variables & Secrets

### Option A: Local Development (wrangler.toml)

```toml
[env.development]
vars = { ADMIN_TOKEN = "dev_admin_token" }

[env.production]
vars = { ADMIN_TOKEN = "prod_admin_token" }
```

### Option B: Production Secrets (Recommended)

For production, use Wrangler secrets instead of plaintext tokens:

```bash
# Set production admin token securely
wrangler secret put ADMIN_TOKEN --env production

# Wrangler will prompt you to enter the secret value
```

Then update `wrangler.toml`:
```toml
[env.production]
vars = {}
# ADMIN_TOKEN is now a secret, not a var
```

---

## Step 5: Deploy to Cloudflare Pages

### Option A: Using GitHub (Recommended)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/personal-toolbox.git
   git push -u origin main
   ```

2. **Connect in Cloudflare Dashboard**
   - Go to [Cloudflare Pages](https://dash.cloudflare.com/?to=/:account/pages)
   - Click "Create a project"
   - Select "Connect to Git"
   - Authorize GitHub and select your repository
   - Configure build settings:
     - **Framework**: None (or Static)
     - **Build command**: `npm run build` (or leave empty)
     - **Build output directory**: `public`

3. **Deploy**
   - Click "Save and Deploy"
   - Cloudflare automatically deploys on each push to main

### Option B: Direct Deployment with Wrangler

```bash
# Install dependencies
npm install

# Deploy to Pages
npm run deploy
```

Or manually:
```bash
wrangler pages deploy public
```

---

## Step 6: Configure Custom Domain (Optional)

1. Go to Cloudflare Dashboard → Pages → Your Project
2. Navigate to "Custom domain"
3. Enter your domain (e.g., `toolbox.yourdomain.com`)
4. Update DNS records if prompted (or use Cloudflare nameservers)

---

## Step 7: Add Your First Tools

1. **Visit your deployed site**: `https://yoursite.cloudflare.pages.dev`
2. **Open Admin Panel**: Click the 🔧 icon
3. **Login**: Default password is `admin123` (CHANGE THIS!)
4. **Add Tools**: Click "+ Add Tool" and fill in the form
5. **Export backup**: Click "📥 Export" to save your tools

---

## Step 8: Change Default Admin Password

**IMPORTANT**: Change the default password immediately!

### For Development:
Edit `public/app.js` (search for line ~251):
```javascript
const correctPassword = 'your_super_secure_password';
```

### For Production (Better):
Use environment variables:

1. Create `.env` file:
```
ADMIN_PASSWORD=your_secure_password_here
```

2. Update `public/app.js`:
```javascript
const correctPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';
```

Or use Wrangler secrets:
```bash
wrangler secret put ADMIN_PASSWORD --env production
```

---

## Step 9: Set Up CI/CD (Optional but Recommended)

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
      
      - name: Install Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Deploy to Cloudflare
        run: npm run deploy
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

Add these secrets to your GitHub repository settings:
- `CLOUDFLARE_API_TOKEN` (get from [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens))
- `CLOUDFLARE_ACCOUNT_ID` (visible in your Cloudflare Dashboard URL)

---

## Step 10: Verify Deployment

1. **Check Pages Dashboard**
   - Go to Cloudflare Pages in your dashboard
   - Verify deployment status shows "Success"

2. **Test Your Site**
   - Visit your deployment URL
   - Add a test tool via admin panel
   - Verify search and filtering work
   - Check that tools persist after page reload

3. **Monitor Performance**
   - Use Cloudflare Analytics
   - Check worker logs:
     ```bash
     wrangler tail
     ```

---

## Troubleshooting 🐛

### Build Fails
```bash
# Clear cache and rebuild
rm -rf node_modules package-lock.json
npm install
npm run deploy
```

### KV Not Working
```bash
# Verify namespace binding
wrangler kv:namespace list

# Test KV locally
wrangler dev
```

### Admin Login Not Working
- Default password: `admin123`
- Check browser console for errors (F12)
- Verify `ADMIN_TOKEN` environment variable is set

### Tools Not Persisting
- Check browser DevTools → Application → localStorage
- Verify KV namespace is correctly bound in `wrangler.toml`
- Check Cloudflare Pages logs for API errors

### Slow Performance
- Use Cloudflare Analytics to identify bottlenecks
- Optimize large tool images or icons
- Check network tab for slow API calls

---

## Local Development & Testing 🚀

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Visit http://localhost:8787
# Changes auto-reload
```

---

## Backup & Migration

### Export Tools
1. Go to Admin Panel → 📥 Export
2. Save `toolbox-YYYY-MM-DD.json`

### Import Tools
1. Go to Admin Panel → 📤 Import
2. Select saved JSON file
3. Tools automatically sync to KV

### Manual KV Backup
```bash
wrangler kv:key list --namespace-id=YOUR_NAMESPACE_ID
```

---

## Security Checklist ✅

- [ ] Changed default admin password
- [ ] Set `ADMIN_TOKEN` in environment variables
- [ ] Enabled HTTPS (automatic with Cloudflare)
- [ ] Restricted admin routes (no public API exposure)
- [ ] Reviewed CORS settings in `functions/api.js`
- [ ] Set up rate limiting (optional in Cloudflare settings)

---

## Advanced Customization

### Custom Email Notifications
In `functions/api.js`, add email alerts when tools are added/deleted:
```javascript
// Integrate with SendGrid or Mailgun
```

### Database Integration
Replace KV with Cloudflare D1 for relational data:
```toml
[[d1_databases]]
binding = "DB"
database_name = "toolbox"
database_id = "YOUR_DB_ID"
```

### Authentication
Implement OAuth2 with GitHub or Google for multi-user support.

---

## Support & Resources 📚

- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Wrangler CLI Docs](https://developers.cloudflare.com/workers/wrangler/)
- [Cloudflare Workers KV](https://developers.cloudflare.com/workers/runtime-apis/kv/)
- [GitHub Discussions](#) (if available in your repo)

---

## Congratulations! 🎉

Your Personal Toolbox is now live and accessible worldwide via Cloudflare's edge network.

**Next Steps:**
1. Add your favorite tools to the toolbox
2. Share the link with others (or keep it private)
3. Customize the theme to your preference
4. Explore advanced features like PWA or multi-language support

**Happy organizing!** 🚀
