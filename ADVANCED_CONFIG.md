# Advanced Configuration Guide

Customize your Personal Toolbox to match your workflow perfectly.

---

## Theme Customization 🎨

### Change Color Scheme

Edit `public/styles.css` (lines 6-20):

```css
:root {
    --bg-primary: #0a0f0c;        /* Main background */
    --bg-surface: #101814;        /* Cards, panels */
    --bg-hover: #151b18;          /* Hover state */
    --primary: #00e676;           /* Main accent - CHANGE THIS */
    --primary-light: #1aff7a;     /* Lighter accent */
    --secondary: #00c853;         /* Secondary color */
    --accent: #00e676;            /* Accent highlights */
    --text-primary: #eafff3;      /* Main text */
    --text-secondary: #9fbfb0;    /* Secondary text */
    --text-tertiary: #6a8f7f;     /* Tertiary text */
    --border: #1a2a24;            /* Border color */
    --shadow: 0 8px 24px rgba(0, 230, 118, 0.1);
    --shadow-hover: 0 12px 32px rgba(0, 230, 118, 0.15);
}
```

### Popular Color Schemes

#### Blue Theme
```css
--primary: #00a8e8;
--secondary: #0077b6;
--accent: #03dac6;
```

#### Purple Theme
```css
--primary: #b366ff;
--secondary: #7c3aed;
--accent: #d8b4fe;
```

#### Red/Orange Theme
```css
--primary: #ff6b6b;
--secondary: #ff922b;
--accent: #ffa94d;
```

---

## Fonts & Typography 🔤

### Change Font Family

Edit `public/styles.css` line 28:

```css
body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 
                 'Oxygen', 'Ubuntu', 'Cantarell', 'Inter', 'JetBrains Mono', sans-serif;
}
```

#### Popular Font Choices:
- **Monospace (Hacker style)**: `'JetBrains Mono', 'Courier New', monospace`
- **Modern/Clean**: `'Inter', 'Segoe UI', sans-serif`
- **Elegant**: `'Playfair Display', serif`
- **Minimal**: `'Space Mono', monospace`

### Change Font Sizes

In `styles.css`:
```css
.tool-title {
    font-size: 1.25rem;  /* Change this */
}

.logo {
    font-size: 1.5rem;   /* Or this */
}
```

---

## Layout & Grid Customization 📐

### Change Tool Card Grid

Edit `public/styles.css` line 215:

```css
.tools-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    /* Adjust minmax value:
       - Smaller: more cards per row (e.g., minmax(200px, 1fr))
       - Larger: fewer cards per row (e.g., minmax(350px, 1fr))
    */
}
```

### Mobile Breakpoints

Adjust responsive behavior in `styles.css` around line 430:

```css
@media (max-width: 768px) {
    .tools-grid {
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 1rem;
    }
}

@media (max-width: 480px) {
    .tools-grid {
        grid-template-columns: 1fr;  /* One column on mobile */
    }
}
```

---

## Animations & Effects ✨

### Disable Animations (for accessibility)

Add to `public/styles.css`:

```css
@media (prefers-reduced-motion: reduce) {
    * {
        animation: none !important;
        transition: none !important;
    }
}
```

### Adjust Animation Timing

Edit `public/styles.css` line 16:

```css
--transition: all 150ms cubic-bezier(0.4, 0, 0.2, 1);
/* Change 150ms to:
   - 100ms: faster
   - 250ms: slower
*/
```

### Custom Animation Effects

Add new animations in `public/styles.css`:

```css
@keyframes slideInLeft {
    from {
        opacity: 0;
        transform: translateX(-20px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.tool-card {
    animation: slideInLeft 0.4s ease-out;
}
```

---

## Admin Panel Customization 🔐

### Change Default Admin Password

Edit `public/app.js` line ~250:

```javascript
const correctPassword = 'your_super_secret_password';
```

**For production, use environment variables:**

Create `.env.local`:
```
VITE_ADMIN_PASSWORD=your_secure_password
```

Or use Cloudflare secrets:
```bash
wrangler secret put ADMIN_PASSWORD --env production
```

### Add 2FA (Two-Factor Authentication)

Modify `public/app.js` to add email verification:

```javascript
async function submitAdminLogin() {
    const password = document.getElementById('adminPassword').value;
    const email = document.getElementById('adminEmail').value;
    
    // Send verification code to email
    const response = await fetch('/api/send-verification', {
        method: 'POST',
        body: JSON.stringify({ email })
    });
    
    // Wait for code input
    const code = prompt('Enter verification code sent to your email:');
    
    // Verify code and password
}
```

---

## Storage & Data Customization 💾

### Use Cloudflare D1 Instead of KV

1. Create D1 database:
   ```bash
   wrangler d1 create toolbox
   ```

2. Update `wrangler.toml`:
   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "toolbox"
   database_id = "YOUR_DB_ID"
   ```

3. Migrate Worker code in `functions/api.js`:
   ```javascript
   const result = await env.DB.prepare('SELECT * FROM tools').all();
   ```

### Import Default Tools on First Load

Edit `public/app.js`:

```javascript
async function loadTools() {
    // ... existing code ...
    
    if (tools.length === 0) {
        tools = await getDefaultTools();
        saveTools();
    }
}
```

---

## Performance Tuning ⚡

### Enable Service Worker (PWA)

Create `public/sw.js`:

```javascript
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open('toolbox-v1').then(cache => {
            return cache.addAll([
                '/',
                '/index.html',
                '/styles.css',
                '/app.js'
            ]);
        })
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        })
    );
});
```

Register in `public/app.js`:
```javascript
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
}
```

### Add Page Loading Progress Bar

Add to `public/styles.css`:

```css
.progress-bar {
    position: fixed;
    top: 0;
    left: 0;
    height: 3px;
    background: linear-gradient(to right, var(--primary), var(--secondary));
    animation: progress 2s ease-in-out;
    z-index: 999;
}

@keyframes progress {
    0% { width: 0%; }
    100% { width: 100%; }
}
```

---

## SEO & Meta Tags 🔍

Edit `public/index.html` head:

```html
<meta name="description" content="Your personal toolbox description">
<meta name="keywords" content="tools, productivity, utilities">
<meta name="author" content="Your Name">
<meta property="og:title" content="My Personal Toolbox">
<meta property="og:description" content="Quick access to my favorite tools">
<meta property="og:image" content="https://yoursite.com/og-image.png">
<link rel="canonical" href="https://yoursite.com">
```

---

## Multi-Language Support 🌐

Add language switcher in `public/index.html`:

```html
<select id="languageSelect">
    <option value="en">English</option>
    <option value="fa">فارسی</option>
</select>
```

Create `public/i18n.js`:

```javascript
const translations = {
    en: {
        search: 'Search tools...',
        category: 'Category:',
        noResults: 'No tools found'
    },
    fa: {
        search: 'جستجوی ابزارها...',
        category: 'دسته‌بندی:',
        noResults: 'ابزاری یافت نشد'
    }
};

function setLanguage(lang) {
    document.documentElement.lang = lang;
    document.querySelector('.search-input').placeholder = translations[lang].search;
}
```

---

## Custom API Endpoints 🔌

Add new routes in `functions/api.js`:

```javascript
// Search endpoint
if (path === '/api/search') {
    return search(request, env, corsHeaders);
}

// Stats endpoint
if (path === '/api/stats') {
    return getStats(env, corsHeaders);
}

async function search(request, env, corsHeaders) {
    const url = new URL(request.url);
    const query = url.searchParams.get('q');
    // Implement search logic
}
```

---

## Deployment Customization 🚀

### Rename Project

In `wrangler.toml`:
```toml
name = "my-custom-toolbox-name"
```

### Add Custom Domain Routing

```toml
routes = [
  { pattern = "tools.mydomain.com/*", zone_name = "mydomain.com" }
]
```

### Set Environment-Specific Variables

```toml
[env.production]
name = "toolbox-prod"
routes = [
  { pattern = "toolbox.mydomain.com/*", zone_name = "mydomain.com" }
]

[env.staging]
name = "toolbox-staging"
routes = [
  { pattern = "staging.toolbox.mydomain.com/*", zone_name = "mydomain.com" }
]
```

---

## Monitoring & Analytics 📊

### Add Custom Events Tracking

In `public/app.js`:

```javascript
function trackEvent(action, label) {
    if (window.gtag) {
        gtag('event', action, {
            'event_category': 'toolbox',
            'event_label': label
        });
    }
}

// Usage
function openTool(link) {
    trackEvent('tool_opened', link);
    window.open(link, '_blank');
}
```

### Monitor Worker Logs

```bash
# Real-time logs
wrangler tail --env production

# Export logs
wrangler tail --env production --format json > logs.json
```

---

## Backup & Disaster Recovery 🛡️

### Scheduled Backups

Add to your deployment script:

```bash
#!/bin/bash
DATE=$(date +%Y-%m-%d)
wrangler kv:key list --namespace-id=YOUR_ID > backup_$DATE.json
```

### Version Control

Keep your tools in Git:
```bash
git add public/sample-tools.json
git commit -m "Update toolbox tools"
git push
```

---

## Troubleshooting Tips 🐛

### Debug Mode

Add to `public/app.js`:

```javascript
window.DEBUG = true;

function log(message) {
    if (window.DEBUG) {
        console.log('[TOOLBOX]', message);
    }
}
```

### Performance Profiling

```javascript
console.time('loadTools');
// ... code to profile ...
console.timeEnd('loadTools');
```

---

## Need More Help?

- Cloudflare Workers Docs: https://developers.cloudflare.com/workers/
- CSS-Tricks: https://css-tricks.com/
- MDN Web Docs: https://developer.mozilla.org/

Enjoy your customized Personal Toolbox! 🎉
