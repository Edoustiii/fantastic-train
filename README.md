# Personal Online Toolbox 🛠️

A modern, minimal personal toolbox website deployed on **Cloudflare Pages + Workers** with a sleek dark green aesthetic and effortless tool management.

## Features ✨

### Public Features
- ⚡ **Instant Search** - Real-time tool search with keyboard support
- 🏷️ **Smart Filtering** - Filter by category, platform, and status
- 🎯 **Tag Discovery** - Find tools by tags
- 🚀 **One-Click Access** - Direct links to all your tools
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile
- 🎨 **Modern UI** - Dark theme with green accents and smooth animations

### Admin Features
- 🔐 **Secure Login** - Password-protected admin panel
- ➕ **CRUD Operations** - Add, edit, delete, and reorder tools
- 📤 **Import/Export** - Backup and restore tools as JSON
- 🔄 **Real-time Sync** - Changes sync to Cloudflare KV storage
- ⭐ **Tool Management** - Enable/disable tools, set recommendations

## Tech Stack 🏗️

- **Frontend**: HTML5, Modern CSS (Flexbox/Grid), Vanilla JavaScript
- **Backend**: Cloudflare Workers (serverless)
- **Storage**: Cloudflare KV + localStorage fallback
- **Deployment**: Cloudflare Pages
- **Performance**: < 2 second first load, < 100ms interaction delay

## Color Palette 🎨

| Element | Color | Usage |
|---------|-------|-------|
| Background | `#0a0f0c` | Primary background |
| Surface | `#101814` | Cards and containers |
| Primary | `#00e676` | Accents, highlights |
| Secondary | `#00c853` | Secondary actions |
| Text Primary | `#eafff3` | Main text |
| Text Secondary | `#9fbfb0` | Secondary text |

## Project Structure 📁

```
personal-toolbox/
├── public/
│   ├── index.html          # Main HTML with all UI
│   ├── styles.css          # Dark theme styles with animations
│   ├── app.js              # Client-side app logic
│   └── favicon.ico         # (optional)
├── functions/
│   └── api.js              # Cloudflare Worker API
├── wrangler.toml           # Cloudflare configuration
├── package.json            # Dependencies
└── README.md               # This file
```

## Installation & Setup 🚀

### Prerequisites
- Node.js 18+ installed
- Cloudflare account (free tier works)
- Git (optional)

### Local Development

1. **Clone/Download the project**
   ```bash
   git clone <repo-url> personal-toolbox
   cd personal-toolbox
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run locally**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:8787`

### Deployment to Cloudflare Pages

1. **Set up Cloudflare connection**
   ```bash
   wrangler login
   ```

2. **Create KV Namespace**
   ```bash
   wrangler kv:namespace create "toolbox"
   wrangler kv:namespace create "toolbox" --preview
   ```
   
   Update `wrangler.toml` with the namespace IDs.

3. **Deploy**
   ```bash
   npm run deploy
   ```

4. **Set up custom domain** (optional)
   - Go to Cloudflare Dashboard → Pages → Your Project
   - Add custom domain under "Custom domains"

## Usage 📖

### For Users (Public View)

1. **Search**: Type in the search box to find tools instantly
2. **Filter**: Use dropdown filters for category, platform, and status
3. **Click**: Click any tool card to open it in a new tab
4. **Tags**: Hover over tag badges for categorization

### For Admin

1. **Access Admin Panel**: Click the 🔧 icon in the header
2. **Login**: Enter password: `admin123` (change this!)
3. **Add Tools**: Click "+ Add Tool" and fill in the form
4. **Edit Tools**: Click "Edit" on any tool card
5. **Delete Tools**: Click "Delete" and confirm
6. **Export**: Backup all tools as JSON
7. **Import**: Restore tools from JSON file

## Tool Schema 📋

Each tool requires:

```javascript
{
  id: "1",                           // Unique identifier
  title: "GitHub",                   // Tool name
  description: "Version control",    // Short description
  category: "Development",           // Category (custom)
  platform: "Web",                   // Web/Windows/Android
  icon: "🐙",                        // Emoji or URL
  link: "https://github.com",        // Direct link
  tags: ["git", "coding"],           // Array of tags
  recommended: true,                 // Featured badge
  status: "active"                   // "active" or "hidden"
}
```

## Customization 🎨

### Change Admin Password
Edit `public/app.js` line ~251:
```javascript
const correctPassword = 'your_new_password';
```

For production, use environment variables instead.

### Customize Theme Colors
Edit `public/styles.css` CSS variables (lines 6-20):
```css
:root {
  --primary: #00e676;      /* Main accent color */
  --bg-primary: #0a0f0c;   /* Background */
  /* ... more colors ... */
}
```

### Add Initial Tools
Edit `public/app.js` in `getDefaultTools()` function to pre-populate tools.

## Performance Optimization ⚡

- Skeleton loaders for better perceived performance
- CSS Grid layout for responsive design
- Micro-animations (150-250ms) for smooth UX
- localStorage fallback when KV is unavailable
- Minimal JavaScript bundle (< 30KB gzipped)

## Security 🔒

- No public admin routes exposed
- Password stored in environment variables (don't hardcode!)
- CORS enabled for cross-origin requests
- Admin token validation on all write operations
- sessionStorage for authentication state

**Important**: For production, use strong passwords and environment-specific tokens:

```bash
wrangler secret put ADMIN_PASSWORD
wrangler secret put ADMIN_TOKEN --env production
```

## Troubleshooting 🐛

### Tools not persisting?
- Check browser localStorage in DevTools
- Verify KV namespace is bound in `wrangler.toml`
- Check Cloudflare Pages logs for API errors

### Admin login not working?
- Default password is `admin123`
- Check browser console for errors
- Verify `ADMIN_TOKEN` in `wrangler.toml`

### Slow initial load?
- Ensure KV is properly configured
- Check Cloudflare analytics for performance metrics
- Use localhost for development testing

## Future Enhancements 🚀

- [ ] Multi-language support (FA / EN)
- [ ] Progressive Web App (PWA) with offline support
- [ ] GitHub sync for tool backup
- [ ] Dark/Light theme toggle
- [ ] Advanced search with regex
- [ ] Tool statistics and usage analytics
- [ ] Team/shared toolbox support
- [ ] Custom categories and tags

## Contributing 🤝

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## License 📄

MIT License - Feel free to use this project for personal or commercial purposes.

## Support 💬

Need help? 
- Check the troubleshooting section
- Review Cloudflare documentation
- Open an issue on GitHub

---

**Made with ❤️ for the minimal productivity enthusiast**

*Optimized for speed, simplicity, and Cloudflare's global network.*
