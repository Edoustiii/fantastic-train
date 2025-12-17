// ==================== State Management ====================
let tools = [];
let filteredTools = [];
let isAdmin = false;
let editingToolId = null;

// ==================== Constants ====================
const ADMIN_PASSWORD = localStorage.getItem('adminAuth') || null;
const TOOLS_STORAGE_KEY = 'toolbox_tools';
const API_BASE = '/api';

// ==================== DOM Elements ====================
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const platformFilter = document.getElementById('platformFilter');
const statusFilter = document.getElementById('statusFilter');
const toolsGrid = document.getElementById('toolsGrid');
const noResults = document.getElementById('noResults');
const adminToggle = document.getElementById('adminToggle');
const adminModal = document.getElementById('adminModal');
const closeAdmin = document.getElementById('closeAdmin');
const adminBody = document.getElementById('adminBody');
const editModal = document.getElementById('editModal');
const closeEdit = document.getElementById('closeEdit');
const toolForm = document.getElementById('toolForm');
const cancelForm = document.getElementById('cancelForm');
const editModalTitle = document.getElementById('editModalTitle');

// ==================== Event Listeners ====================
document.addEventListener('DOMContentLoaded', () => {
    loadTools();
    setupEventListeners();
});

function setupEventListeners() {
    // Search and filter
    searchInput.addEventListener('input', filterTools);
    categoryFilter.addEventListener('change', filterTools);
    platformFilter.addEventListener('change', filterTools);
    statusFilter.addEventListener('change', filterTools);

    // Admin
    adminToggle.addEventListener('click', openAdminModal);
    closeAdmin.addEventListener('click', closeAdminModal);
    adminModal.addEventListener('click', (e) => {
        if (e.target === adminModal) closeAdminModal();
    });

    // Edit form
    closeEdit.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });
    toolForm.addEventListener('submit', saveTool);
    cancelForm.addEventListener('click', closeEditModal);

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAdminModal();
            closeEditModal();
        }
    });
}

// ==================== Tools Loading & Storage ====================
async function loadTools() {
    try {
        // Try loading from Cloudflare KV first (via Worker)
        const response = await fetch(`${API_BASE}/tools`);
        if (response.ok) {
            tools = await response.json();
        } else {
            // Fallback to localStorage
            const stored = localStorage.getItem(TOOLS_STORAGE_KEY);
            tools = stored ? JSON.parse(stored) : getDefaultTools();
        }
    } catch (error) {
        console.warn('Failed to load from API, using localStorage:', error);
        const stored = localStorage.getItem(TOOLS_STORAGE_KEY);
        tools = stored ? JSON.parse(stored) : getDefaultTools();
    }

    // Store in localStorage as well
    localStorage.setItem(TOOLS_STORAGE_KEY, JSON.stringify(tools));
    
    renderTools(tools);
    populateFilters();
}

function getDefaultTools() {
    return [
        {
            id: '1',
            title: 'GitHub',
            description: 'Version control and collaboration platform',
            category: 'Development',
            platform: 'Web',
            icon: '🐙',
            link: 'https://github.com',
            tags: ['git', 'coding', 'version-control'],
            recommended: true,
            status: 'active'
        },
        {
            id: '2',
            title: 'VS Code',
            description: 'Lightweight code editor with powerful features',
            category: 'Development',
            platform: 'Windows',
            icon: '💻',
            link: 'https://code.visualstudio.com',
            tags: ['editor', 'coding', 'ide'],
            recommended: true,
            status: 'active'
        },
        {
            id: '3',
            title: 'Figma',
            description: 'Collaborative design and prototyping tool',
            category: 'Design',
            platform: 'Web',
            icon: '🎨',
            link: 'https://figma.com',
            tags: ['design', 'ui', 'ux'],
            recommended: true,
            status: 'active'
        },
        {
            id: '4',
            title: 'Notion',
            description: 'All-in-one workspace for notes and databases',
            category: 'Productivity',
            platform: 'Web',
            icon: '📝',
            link: 'https://notion.so',
            tags: ['notes', 'database', 'wiki'],
            recommended: false,
            status: 'active'
        },
        {
            id: '5',
            title: 'Obsidian',
            description: 'Privacy-focused note-taking with markdown',
            category: 'Productivity',
            platform: 'Windows',
            icon: '🧠',
            link: 'https://obsidian.md',
            tags: ['notes', 'markdown', 'knowledge'],
            recommended: false,
            status: 'active'
        },
        {
            id: '6',
            title: 'Raycast',
            description: 'Productivity launcher for macOS (and Windows)',
            category: 'Utilities',
            platform: 'Windows',
            icon: '⚡',
            link: 'https://raycast.com',
            tags: ['launcher', 'productivity', 'automation'],
            recommended: true,
            status: 'active'
        }
    ];
}

function saveTools() {
    localStorage.setItem(TOOLS_STORAGE_KEY, JSON.stringify(tools));
    return fetch(`${API_BASE}/tools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tools)
    }).catch(err => console.warn('Failed to sync with API:', err));
}

// ==================== Filtering & Search ====================
function populateFilters() {
    const categories = [...new Set(tools.map(t => t.category))].sort();
    
    categoryFilter.innerHTML = '<option value="">All Categories</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
    });
}

function filterTools() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const platform = platformFilter.value;
    const status = statusFilter.value;

    filteredTools = tools.filter(tool => {
        const matchesSearch =
            tool.title.toLowerCase().includes(searchTerm) ||
            tool.description.toLowerCase().includes(searchTerm) ||
            (tool.tags && tool.tags.some(tag => tag.toLowerCase().includes(searchTerm)));

        const matchesCategory = !category || tool.category === category;
        const matchesPlatform = !platform || tool.platform === platform;
        const matchesStatus =
            !status ||
            (status === 'active' && tool.status === 'active') ||
            (status === 'recommended' && tool.recommended);

        return matchesSearch && matchesCategory && matchesPlatform && matchesStatus;
    });

    renderTools(filteredTools);
}

// ==================== Rendering ====================
function renderTools(toolsToRender) {
    toolsGrid.innerHTML = '';
    noResults.style.display = 'none';

    if (toolsToRender.length === 0) {
        noResults.style.display = 'block';
        return;
    }

    toolsToRender.forEach(tool => {
        const card = createToolCard(tool);
        toolsGrid.appendChild(card);
    });
}

function createToolCard(tool) {
    const card = document.createElement('div');
    card.className = 'tool-card';
    card.onclick = () => openTool(tool.link);

    const icon = tool.icon || '🔧';
    const tagsHtml = (tool.tags && tool.tags.length > 0)
        ? tool.tags.slice(0, 2).map(tag => `<span class="badge tag">${tag}</span>`).join('')
        : '';

    const recommendedBadge = tool.recommended ? '<span class="badge recommended">⭐ Recommended</span>' : '';
    const platformBadge = tool.platform ? `<span class="badge platform">${tool.platform}</span>` : '';

    card.innerHTML = `
        <div class="tool-icon">${icon}</div>
        <div class="tool-header">
            <div class="tool-title">${escapeHtml(tool.title)}</div>
        </div>
        <p class="tool-description">${escapeHtml(tool.description || 'No description')}</p>
        <div class="tool-meta">
            <span class="badge">${escapeHtml(tool.category)}</span>
            ${platformBadge}
            ${recommendedBadge}
            ${tagsHtml}
        </div>
        ${isAdmin ? `
            <div class="tool-actions">
                <button class="btn-small" onclick="event.stopPropagation(); editTool('${tool.id}')">Edit</button>
                <button class="btn-small" onclick="event.stopPropagation(); deleteTool('${tool.id}')">Delete</button>
            </div>
        ` : ''}
    `;

    return card;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function openTool(link) {
    if (link && link.startsWith('http')) {
        window.open(link, '_blank', 'noopener');
    }
}

// ==================== Admin Panel ====================
function openAdminModal() {
    if (isAdmin) {
        renderAdminPanel();
        adminModal.classList.add('active');
    } else {
        renderLoginForm();
        adminModal.classList.add('active');
    }
}

function closeAdminModal() {
    adminModal.classList.remove('active');
    isAdmin = false;
    adminToggle.innerHTML = '🔧';
}

function renderLoginForm() {
    adminBody.innerHTML = `
        <div class="admin-login">
            <div class="form-group">
                <label for="adminPassword">Admin Password</label>
                <input type="password" id="adminPassword" placeholder="Enter admin password">
            </div>
            <button class="btn-primary" onclick="submitAdminLogin()">Login</button>
            <p style="text-align: center; color: var(--text-tertiary); font-size: 0.9rem;">
                Default password: <code>admin123</code>
            </p>
        </div>
    `;
    document.getElementById('adminPassword').focus();
}

function submitAdminLogin() {
    const password = document.getElementById('adminPassword').value;
    const correctPassword = 'admin123'; // In production, use environment variable

    if (password === correctPassword) {
        isAdmin = true;
        localStorage.setItem('adminAuth', 'true');
        adminToggle.innerHTML = '🔓';
        renderAdminPanel();
    } else {
        alert('Incorrect password');
    }
}

function renderAdminPanel() {
    adminBody.innerHTML = `
        <div class="admin-content">
            <div class="admin-section">
                <h3>📋 Tools Management</h3>
                <div class="admin-button-group">
                    <button class="btn-admin" onclick="addNewTool()">+ Add Tool</button>
                    <button class="btn-admin" onclick="exportTools()">📥 Export</button>
                    <button class="btn-admin" onclick="importToolsUI()">📤 Import</button>
                    <button class="btn-admin danger" onclick="logout()">Logout</button>
                </div>
            </div>

            <div class="admin-section">
                <h3>🛠️ Existing Tools (${tools.length})</h3>
                <div class="tools-list">
                    ${tools.map(tool => `
                        <div class="tools-list-item">
                            <div class="tools-list-item-info">
                                <div class="tools-list-item-title">${tool.icon} ${escapeHtml(tool.title)}</div>
                                <div class="tools-list-item-cat">${tool.category} • ${tool.status}</div>
                            </div>
                            <div class="tools-list-item-actions">
                                <button class="btn-admin" onclick="editTool('${tool.id}')">✏️</button>
                                <button class="btn-admin danger" onclick="deleteTool('${tool.id}')">🗑️</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

// ==================== Tool CRUD Operations ====================
function addNewTool() {
    editingToolId = null;
    editModalTitle.textContent = 'Add New Tool';
    toolForm.reset();
    document.getElementById('toolActive').checked = true;
    editModal.classList.add('active');
}

function editTool(toolId) {
    editingToolId = toolId;
    const tool = tools.find(t => t.id === toolId);
    
    if (tool) {
        editModalTitle.textContent = 'Edit Tool';
        document.getElementById('toolTitle').value = tool.title;
        document.getElementById('toolDescription').value = tool.description || '';
        document.getElementById('toolCategory').value = tool.category;
        document.getElementById('toolPlatform').value = tool.platform || '';
        document.getElementById('toolIcon').value = tool.icon || '';
        document.getElementById('toolLink').value = tool.link;
        document.getElementById('toolTags').value = (tool.tags || []).join(', ');
        document.getElementById('toolRecommended').checked = tool.recommended || false;
        document.getElementById('toolActive').checked = tool.status === 'active';
        
        editModal.classList.add('active');
    }
}

function saveTool(e) {
    e.preventDefault();

    const toolData = {
        title: document.getElementById('toolTitle').value.trim(),
        description: document.getElementById('toolDescription').value.trim(),
        category: document.getElementById('toolCategory').value.trim(),
        platform: document.getElementById('toolPlatform').value || '',
        icon: document.getElementById('toolIcon').value || '🔧',
        link: document.getElementById('toolLink').value.trim(),
        tags: document.getElementById('toolTags').value.split(',').map(t => t.trim()).filter(t => t),
        recommended: document.getElementById('toolRecommended').checked,
        status: document.getElementById('toolActive').checked ? 'active' : 'hidden'
    };

    if (!toolData.title || !toolData.link) {
        alert('Please fill in title and link fields');
        return;
    }

    if (editingToolId) {
        const tool = tools.find(t => t.id === editingToolId);
        if (tool) {
            Object.assign(tool, toolData);
        }
    } else {
        const newTool = {
            id: Date.now().toString(),
            ...toolData
        };
        tools.push(newTool);
    }

    saveTools();
    filterTools();
    renderAdminPanel();
    closeEditModal();
    showNotification('Tool saved successfully!');
}

function deleteTool(toolId) {
    if (confirm('Are you sure you want to delete this tool?')) {
        tools = tools.filter(t => t.id !== toolId);
        saveTools();
        filterTools();
        renderAdminPanel();
        showNotification('Tool deleted');
    }
}

function closeEditModal() {
    editModal.classList.remove('active');
    toolForm.reset();
    editingToolId = null;
}

// ==================== Import/Export ====================
function exportTools() {
    const dataStr = JSON.stringify(tools, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `toolbox-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

function importToolsUI() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const imported = JSON.parse(event.target.result);
                    if (Array.isArray(imported)) {
                        tools = imported;
                        saveTools();
                        loadTools();
                        renderAdminPanel();
                        showNotification('Tools imported successfully!');
                    } else {
                        alert('Invalid file format');
                    }
                } catch (error) {
                    alert('Error parsing file: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

function logout() {
    isAdmin = false;
    localStorage.removeItem('adminAuth');
    adminToggle.innerHTML = '🔧';
    closeAdminModal();
    showNotification('Logged out');
}

// ==================== Utilities ====================
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: var(--primary);
        color: var(--bg-primary);
        padding: 1rem 1.5rem;
        border-radius: 6px;
        font-weight: 500;
        z-index: 2000;
        animation: slideUp 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// ==================== Check for existing admin session ====================
window.addEventListener('load', () => {
    if (localStorage.getItem('adminAuth')) {
        const password = prompt('Enter admin password to continue:');
        if (password === 'admin123') {
            isAdmin = true;
            adminToggle.innerHTML = '🔓';
        } else {
            localStorage.removeItem('adminAuth');
        }
    }
});
