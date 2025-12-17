/**
 * Cloudflare Worker - Backend API for Personal Toolbox
 * Handles tool CRUD operations with KV storage
 */

const TOOLS_KV_KEY = 'toolbox:tools';

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const path = url.pathname;

        // CORS headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        };

        // Handle CORS preflight
        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        // Verify admin token for write operations
        if (['POST', 'PUT', 'DELETE'].includes(request.method)) {
            const token = request.headers.get('X-Admin-Token');
            if (token !== env.ADMIN_TOKEN) {
                return new Response(
                    JSON.stringify({ error: 'Unauthorized' }),
                    { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                );
            }
        }

        // Routes
        if (path === '/api/tools' && request.method === 'GET') {
            return getTools(env, corsHeaders);
        } else if (path === '/api/tools' && request.method === 'POST') {
            return saveTools(request, env, corsHeaders);
        } else if (path.match(/^\/api\/tools\/[^\/]+$/) && request.method === 'GET') {
            const id = path.split('/').pop();
            return getTool(id, env, corsHeaders);
        } else if (path.match(/^\/api\/tools\/[^\/]+$/) && request.method === 'PUT') {
            const id = path.split('/').pop();
            return updateTool(id, request, env, corsHeaders);
        } else if (path.match(/^\/api\/tools\/[^\/]+$/) && request.method === 'DELETE') {
            const id = path.split('/').pop();
            return deleteTool(id, env, corsHeaders);
        }

        return new Response(
            JSON.stringify({ error: 'Not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    },
};

// Get all tools
async function getTools(env, corsHeaders) {
    try {
        const data = await env.TOOLBOX_KV.get(TOOLS_KV_KEY);
        const tools = data ? JSON.parse(data) : [];
        return new Response(
            JSON.stringify(tools),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        return new Response(
            JSON.stringify({ error: 'Failed to retrieve tools' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
}

// Get single tool
async function getTool(id, env, corsHeaders) {
    try {
        const data = await env.TOOLBOX_KV.get(TOOLS_KV_KEY);
        const tools = data ? JSON.parse(data) : [];
        const tool = tools.find(t => t.id === id);
        
        if (!tool) {
            return new Response(
                JSON.stringify({ error: 'Tool not found' }),
                { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }
        
        return new Response(
            JSON.stringify(tool),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        return new Response(
            JSON.stringify({ error: 'Failed to retrieve tool' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
}

// Save all tools (batch update)
async function saveTools(request, env, corsHeaders) {
    try {
        const tools = await request.json();
        
        if (!Array.isArray(tools)) {
            return new Response(
                JSON.stringify({ error: 'Invalid format: expected array' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        await env.TOOLBOX_KV.put(TOOLS_KV_KEY, JSON.stringify(tools));
        
        return new Response(
            JSON.stringify({ success: true, count: tools.length }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        return new Response(
            JSON.stringify({ error: 'Failed to save tools: ' + error.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
}

// Update single tool
async function updateTool(id, request, env, corsHeaders) {
    try {
        const data = await env.TOOLBOX_KV.get(TOOLS_KV_KEY);
        let tools = data ? JSON.parse(data) : [];
        const toolIndex = tools.findIndex(t => t.id === id);
        
        if (toolIndex === -1) {
            return new Response(
                JSON.stringify({ error: 'Tool not found' }),
                { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        const updates = await request.json();
        tools[toolIndex] = { ...tools[toolIndex], ...updates };
        
        await env.TOOLBOX_KV.put(TOOLS_KV_KEY, JSON.stringify(tools));
        
        return new Response(
            JSON.stringify(tools[toolIndex]),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        return new Response(
            JSON.stringify({ error: 'Failed to update tool' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
}

// Delete single tool
async function deleteTool(id, env, corsHeaders) {
    try {
        const data = await env.TOOLBOX_KV.get(TOOLS_KV_KEY);
        let tools = data ? JSON.parse(data) : [];
        const toolIndex = tools.findIndex(t => t.id === id);
        
        if (toolIndex === -1) {
            return new Response(
                JSON.stringify({ error: 'Tool not found' }),
                { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        const deleted = tools[toolIndex];
        tools.splice(toolIndex, 1);
        
        await env.TOOLBOX_KV.put(TOOLS_KV_KEY, JSON.stringify(tools));
        
        return new Response(
            JSON.stringify({ success: true, deleted }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        return new Response(
            JSON.stringify({ error: 'Failed to delete tool' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
}
