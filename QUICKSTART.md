# Quick Start Guide ⚡

Get your Personal Toolbox running in 5 minutes.

---

## 1️⃣ Install Wrangler

```bash
npm install -g wrangler
wrangler login
```

---

## 2️⃣ Create KV Namespace

```bash
wrangler kv:namespace create "toolbox"
wrangler kv:namespace create "toolbox" --preview
```

Copy the `id` and `preview_id` from the output and paste them into `wrangler.toml`:

```toml
[[kv_namespaces]]
binding = "TOOLBOX_KV"
id = "YOUR_ID_HERE"
preview_id = "YOUR_PREVIEW_ID_HERE"
```

---

## 3️⃣ Run Locally

```bash
npm install
npm run dev
```

Visit: **http://localhost:8787**

---

## 4️⃣ Test Admin Panel

1. Click 🔧 icon
2. Login with: `admin123`
3. Add a test tool
4. Verify it appears on the page

---

## 5️⃣ Deploy to Cloudflare Pages

### Option A: GitHub (Recommended)
```bash
git init
git add .
git commit -m "Initial toolbox"
git push -u origin main
```

Then connect your repo in [Cloudflare Pages Dashboard](https://dash.cloudflare.com/?to=/:account/pages)

### Option B: Direct Deployment
```bash
npm run deploy
```

---

## 🎉 Done!

Your toolbox is now live at:
- **Pages URL**: `https://your-project.pages.dev`
- **With custom domain**: `https://yourdomain.com`

---

## Default Credentials

- **Admin Password**: `admin123` (⚠️ CHANGE THIS!)
- **Default Tools**: 12 sample tools included

---

## Key Features

✅ **Search** - Real-time instant search  
✅ **Filter** - By category, platform, tags  
✅ **Admin Panel** - Add/edit/delete tools  
✅ **Import/Export** - Backup tools as JSON  
✅ **Responsive** - Works on all devices  
✅ **Dark Theme** - Green accents, zero clutter  
✅ **Fast** - < 2 seconds initial load  

---

## Next Steps

1. **Change Admin Password** → See [ADVANCED_CONFIG.md](ADVANCED_CONFIG.md)
2. **Customize Colors** → Edit `public/styles.css`
3. **Add Your Tools** → Use admin panel
4. **Share Your Toolbox** → Send the URL

---

## File Structure

```
personal-toolbox/
├── public/
│   ├── index.html      ← Main UI
│   ├── styles.css      ← Theme & styling
│   ├── app.js          ← Frontend logic
│   └── sample-tools.json
├── functions/
│   └── api.js          ← Backend API
├── wrangler.toml       ← Cloudflare config
├── package.json
├── README.md           ← Full documentation
├── DEPLOYMENT.md       ← Deployment guide
└── ADVANCED_CONFIG.md  ← Customization guide
```

---

## Troubleshooting

### Tools Not Saving?
- Check browser DevTools (F12) → Application → localStorage
- Verify KV namespace ID in wrangler.toml

### Admin Login Failed?
- Default password is `admin123`
- Check browser console for errors (F12)

### Slow Performance?
- Use production deployment (faster than dev server)
- Check Cloudflare Analytics dashboard

---

## Commands Reference

```bash
# Development
npm run dev              # Start local server
npm run deploy          # Deploy to Cloudflare

# Wrangler Commands
wrangler login          # Authenticate
wrangler kv:namespace create "toolbox"  # Create KV
wrangler tail           # View logs
wrangler secret put ADMIN_PASSWORD     # Set secrets
```

---

## Useful Links

- 📚 [Full README](README.md)
- 🚀 [Deployment Guide](DEPLOYMENT.md)
- 🎨 [Advanced Config](ADVANCED_CONFIG.md)
- ☁️ [Cloudflare Docs](https://developers.cloudflare.com/)

---

## Need Help?

1. Check the [Troubleshooting](#troubleshooting) section
2. Read [DEPLOYMENT.md](DEPLOYMENT.md) for detailed setup
3. Review [ADVANCED_CONFIG.md](ADVANCED_CONFIG.md) for customization

**You're all set!** Enjoy your personal toolbox. 🎉
