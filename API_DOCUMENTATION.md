# API Documentation

Complete API reference for the Personal Toolbox backend.

---

## Overview

The API is built with **Cloudflare Workers** and provides RESTful endpoints for tool management. All requests are proxied through the Worker at `/api/*`.

### Base URL
```
Production: https://yoursite.cloudflare.pages.dev/api
Development: http://localhost:8787/api
```

### Authentication
- Write operations require `X-Admin-Token` header
- Token value must match `ADMIN_TOKEN` environment variable

---

## Endpoints

### 1. Get All Tools

**GET** `/api/tools`

Retrieves all tools from KV storage.

**Parameters**: None

**Response** (200 OK):
```json
[
  {
    "id": "1",
    "title": "GitHub",
    "description": "Version control platform",
    "category": "Development",
    "platform": "Web",
    "icon": "🐙",
    "link": "https://github.com",
    "tags": ["git", "coding"],
    "recommended": true,
    "status": "active"
  },
  ...
]
```

**Example**:
```bash
curl https://yoursite.cloudflare.pages.dev/api/tools
```

---

### 2. Get Single Tool

**GET** `/api/tools/{id}`

Retrieves a specific tool by ID.

**Parameters**:
- `id` (string, required) - Tool ID

**Response** (200 OK):
```json
{
  "id": "1",
  "title": "GitHub",
  ...
}
```

**Errors**:
- 404 Not Found - Tool doesn't exist

**Example**:
```bash
curl https://yoursite.cloudflare.pages.dev/api/tools/1
```

---

### 3. Create/Update All Tools

**POST** `/api/tools`

Replaces all tools in storage (batch update). Used by the client to sync local changes.

**Headers**:
```
Content-Type: application/json
X-Admin-Token: your_admin_token
```

**Body** (array of tools):
```json
[
  {
    "id": "1",
    "title": "GitHub",
    ...
  },
  ...
]
```

**Response** (200 OK):
```json
{
  "success": true,
  "count": 12
}
```

**Errors**:
- 400 Bad Request - Invalid format
- 403 Forbidden - Missing/invalid admin token
- 500 Internal Error - KV operation failed

**Example**:
```bash
curl -X POST https://yoursite.cloudflare.pages.dev/api/tools \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: your_token" \
  -d '[{"id":"1","title":"GitHub",...}]'
```

---

### 4. Update Single Tool

**PUT** `/api/tools/{id}`

Updates a single tool. Partial updates supported (only included fields are modified).

**Headers**:
```
Content-Type: application/json
X-Admin-Token: your_admin_token
```

**Parameters**:
- `id` (string, required) - Tool ID

**Body** (partial tool object):
```json
{
  "title": "GitHub Updated",
  "description": "New description"
}
```

**Response** (200 OK):
```json
{
  "id": "1",
  "title": "GitHub Updated",
  "description": "New description",
  ...
}
```

**Errors**:
- 404 Not Found - Tool doesn't exist
- 403 Forbidden - Missing/invalid admin token

**Example**:
```bash
curl -X PUT https://yoursite.cloudflare.pages.dev/api/tools/1 \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: your_token" \
  -d '{"title":"GitHub Updated"}'
```

---

### 5. Delete Tool

**DELETE** `/api/tools/{id}`

Deletes a tool permanently.

**Headers**:
```
X-Admin-Token: your_admin_token
```

**Parameters**:
- `id` (string, required) - Tool ID

**Response** (200 OK):
```json
{
  "success": true,
  "deleted": {
    "id": "1",
    "title": "GitHub",
    ...
  }
}
```

**Errors**:
- 404 Not Found - Tool doesn't exist
- 403 Forbidden - Missing/invalid admin token

**Example**:
```bash
curl -X DELETE https://yoursite.cloudflare.pages.dev/api/tools/1 \
  -H "X-Admin-Token: your_token"
```

---

## Request/Response Format

### Content-Type
All requests and responses use `application/json`.

### Headers
```
Content-Type: application/json
X-Admin-Token: your_admin_token (for write operations)
```

### CORS
CORS is enabled for all origins. Requests include:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

### Error Responses
All errors follow this format:
```json
{
  "error": "Error message description"
}
```

---

## Authentication

### Admin Token

Write operations (POST, PUT, DELETE) require the `X-Admin-Token` header.

**Setting the token**:

1. **Environment Variable** (Production):
   ```bash
   wrangler secret put ADMIN_TOKEN --env production
   ```

2. **wrangler.toml** (Development):
   ```toml
   [env.development]
   vars = { ADMIN_TOKEN = "dev_token" }
   ```

### Example with Authentication

```bash
curl -X POST https://yoursite.cloudflare.pages.dev/api/tools \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: your_secure_token" \
  -d '{"id":"new","title":"My Tool",...}'
```

---

## Status Codes

| Code | Meaning | Cause |
|------|---------|-------|
| 200 | OK | Request succeeded |
| 400 | Bad Request | Invalid JSON or format |
| 403 | Forbidden | Missing/invalid admin token |
| 404 | Not Found | Tool ID doesn't exist |
| 500 | Server Error | KV or Worker error |

---

## Rate Limiting

Currently **no rate limiting** is implemented. Consider adding in production:

```javascript
// In functions/api.js
const rateLimit = new Map();

function checkRateLimit(ip) {
    const now = Date.now();
    const limit = rateLimit.get(ip) || { count: 0, reset: now };
    
    if (now > limit.reset) {
        limit = { count: 0, reset: now + 60000 };
    }
    
    if (limit.count > 100) {
        throw new Error('Rate limit exceeded');
    }
    
    limit.count++;
    rateLimit.set(ip, limit);
}
```

---

## Data Validation

### Tool Object Schema

All tools must have:
- `id` (string) - Unique identifier
- `title` (string) - Tool name (required)
- `link` (string) - URL (required, must be valid HTTP/HTTPS)

Optional fields:
- `description` (string) - Short description
- `category` (string) - Tool category
- `platform` (string) - "Web" | "Windows" | "Android"
- `icon` (string) - Emoji or image URL
- `tags` (array) - String array of tags
- `recommended` (boolean) - Featured flag
- `status` (string) - "active" | "hidden"

### Validation Rules

```javascript
// Title validation
if (!tool.title || tool.title.length < 1) {
    throw new Error('Title is required');
}

// Link validation
const urlRegex = /^https?:\/\/.+/;
if (!urlRegex.test(tool.link)) {
    throw new Error('Link must be valid HTTP/HTTPS URL');
}

// Tags validation
if (tool.tags && !Array.isArray(tool.tags)) {
    throw new Error('Tags must be an array');
}
```

---

## Usage Examples

### JavaScript/TypeScript

```javascript
// Get all tools
const response = await fetch('/api/tools');
const tools = await response.json();

// Add a tool
const newTool = {
  id: Date.now().toString(),
  title: 'My Tool',
  description: 'Description',
  category: 'Utilities',
  platform: 'Web',
  icon: '🔧',
  link: 'https://example.com',
  tags: ['tool', 'utility'],
  recommended: false,
  status: 'active'
};

const createResponse = await fetch('/api/tools', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Admin-Token': 'your_token'
  },
  body: JSON.stringify([...tools, newTool])
});

// Edit a tool
const editResponse = await fetch('/api/tools/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'X-Admin-Token': 'your_token'
  },
  body: JSON.stringify({ title: 'Updated Title' })
});

// Delete a tool
const deleteResponse = await fetch('/api/tools/1', {
  method: 'DELETE',
  headers: {
    'X-Admin-Token': 'your_token'
  }
});
```

### cURL Examples

```bash
# Get all tools
curl https://yoursite.cloudflare.pages.dev/api/tools

# Get single tool
curl https://yoursite.cloudflare.pages.dev/api/tools/1

# Create tools (replace all)
curl -X POST https://yoursite.cloudflare.pages.dev/api/tools \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: token" \
  -d @tools.json

# Update single tool
curl -X PUT https://yoursite.cloudflare.pages.dev/api/tools/1 \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: token" \
  -d '{"title":"New Title"}'

# Delete tool
curl -X DELETE https://yoursite.cloudflare.pages.dev/api/tools/1 \
  -H "X-Admin-Token: token"
```

---

## Troubleshooting

### 403 Forbidden Error
- Missing `X-Admin-Token` header
- Token doesn't match environment variable
- Token is empty or undefined

**Solution**: Verify token in `wrangler.toml` or `wrangler secret put`

### 500 Internal Server Error
- KV namespace not bound correctly
- KV quota exceeded
- JSON parsing error

**Solution**: Check `wrangler.toml` bindings and Cloudflare logs

### Data Not Persisting
- Using POST correctly? (Must pass entire array)
- KV namespace ID correct in `wrangler.toml`
- Worker deployed successfully?

**Solution**: Test locally first with `npm run dev`

### CORS Issues
- CORS should be handled automatically
- If issues persist, verify headers in `functions/api.js`

---

## Performance Metrics

| Operation | Time | Notes |
|-----------|------|-------|
| GET /tools | 50-100ms | From edge cache |
| POST /tools | 200-500ms | Depends on array size |
| PUT /tools/{id} | 150-300ms | Single tool update |
| DELETE /tools/{id} | 150-300ms | Single tool delete |

---

## Security Considerations

1. **Never expose ADMIN_TOKEN** in client-side code
2. **Use HTTPS only** (Cloudflare ensures this)
3. **Validate all inputs** (already done in Worker)
4. **Use strong tokens** (32+ character, random)
5. **Rotate tokens** periodically
6. **Monitor API logs** for suspicious activity

---

## Future API Enhancements

- [ ] Search endpoint `/api/search?q=term`
- [ ] Pagination `/api/tools?limit=10&offset=0`
- [ ] Bulk operations `/api/tools/bulk`
- [ ] Analytics `/api/stats`
- [ ] Webhooks for tool changes
- [ ] Rate limiting per IP
- [ ] API key management
- [ ] Usage analytics

---

## Integration Examples

### Zapier Integration
```javascript
// Webhook to add tools from external sources
POST /api/tools
{
  "title": "Auto-added tool",
  "link": "https://example.com",
  "category": "Automation",
  ...
}
```

### GitHub Actions
```yaml
- name: Update toolbox
  run: |
    curl -X POST https://yoursite/api/tools \
      -H "X-Admin-Token: ${{ secrets.ADMIN_TOKEN }}" \
      -d @tools.json
```

### Browser Extensions
```javascript
// Quickly add current page as tool
chrome.runtime.sendMessage({
  action: 'addTool',
  title: document.title,
  link: window.location.href,
  icon: 'https://...'
});
```

---

## API Versioning

Current Version: **v1** (implicit)

Future versions will use `/api/v2/` prefix to maintain backward compatibility.

---

## Support

For API issues:
1. Check this documentation
2. Review [DEPLOYMENT.md](DEPLOYMENT.md)
3. Check Cloudflare Worker logs: `wrangler tail`
4. Review error messages in browser console

---

Last Updated: December 17, 2025  
API Status: Production Ready ✅
