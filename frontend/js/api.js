/**
 * PlantAI API Client
 * All communication with the FastAPI backend at /api/v1
 */

const API_BASE = '/api/v1';

// ── Token helpers ──────────────────────────────────────────────
const Auth = {
  getToken()        { return localStorage.getItem('access_token'); },
  getRefresh()      { return localStorage.getItem('refresh_token'); },
  getUser()         { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; },
  setTokens(a, r)   { localStorage.setItem('access_token', a); localStorage.setItem('refresh_token', r); },
  setUser(u)        { localStorage.setItem('user', JSON.stringify(u)); },
  clear()           { localStorage.removeItem('access_token'); localStorage.removeItem('refresh_token'); localStorage.removeItem('user'); },
  isLoggedIn()      { return !!this.getToken(); },
  requireAuth()     {
    if (!this.isLoggedIn()) {
      window.location.href = '/static/index.html';
      return false;
    }
    return true;
  },
  requireAdmin()    {
    if (!localStorage.getItem('admin_token')) {
      window.location.href = '/static/admin-login.html';
      return false;
    }
    return true;
  },
  getAdminToken()   { return localStorage.getItem('admin_token'); },
  setAdminToken(t)  { localStorage.setItem('admin_token', t); },
  clearAdmin()      { localStorage.removeItem('admin_token'); },
};

// ── Core fetch wrapper ─────────────────────────────────────────
async function apiFetch(path, options = {}, isAdmin = false) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const token = isAdmin ? Auth.getAdminToken() : Auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // Try token refresh on 401
  if (res.status === 401 && !isAdmin && Auth.getRefresh()) {
    try {
      const refresh = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: Auth.getRefresh() }),
      });
      if (refresh.ok) {
        const data = await refresh.json();
        const tokens = (data.data || data).tokens || (data.data || data);
        const { access_token, refresh_token } = tokens;
        Auth.setTokens(access_token, refresh_token);
        headers['Authorization'] = `Bearer ${access_token}`;
        const retry = await fetch(`${API_BASE}${path}`, { ...options, headers });
        if (!retry.ok) throw await buildError(retry);
        return retry.json();
      }
    } catch (_) {}
    Auth.clear();
    window.location.href = '/static/index.html';
    return;
  }

  if (!res.ok) throw await buildError(res);
  return res.json();
}

async function buildError(res) {
  let msg = `HTTP ${res.status}`;
  try {
    const body = await res.json();
    msg = body.message || body.detail || msg;
  } catch (_) {}
  const err = new Error(msg);
  err.status = res.status;
  return err;
}

// Multipart upload (no JSON content-type)
async function apiUpload(path, formData) {
  const headers = {};
  const token = Auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { method: 'POST', headers, body: formData });
  if (!res.ok) throw await buildError(res);
  return res.json();
}

// ── Auth endpoints ─────────────────────────────────────────────
const AuthAPI = {
  register: (data)         => apiFetch('/auth/register',        { method: 'POST', body: JSON.stringify(data) }),
  login:    (data)         => apiFetch('/auth/login',           { method: 'POST', body: JSON.stringify(data) }),
  refresh:  (token)        => apiFetch('/auth/refresh',         { method: 'POST', body: JSON.stringify({ refresh_token: token }) }),
  forgotPassword: (email)  => apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  changePassword: (data)   => apiFetch('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),
};

// ── User endpoints ─────────────────────────────────────────────
const UserAPI = {
  getProfile:        ()     => apiFetch('/users/me'),
  updateProfile:     (data) => apiFetch('/users/me',             { method: 'PUT', body: JSON.stringify(data) }),
  updateLocation:    (data) => apiFetch('/users/me/location',    { method: 'PUT', body: JSON.stringify(data) }),
  getPreferences:    ()     => apiFetch('/users/me/preferences'),
  updatePreferences: (data) => apiFetch('/users/me/preferences', { method: 'PUT', body: JSON.stringify(data) }),
  registerFCMToken:  (tok)  => apiFetch('/users/me/fcm-token',   { method: 'POST', body: JSON.stringify({ fcm_token: tok }) }),
};

// ── Scan endpoints ─────────────────────────────────────────────
const ScanAPI = {
  scan:       (data)                         => apiFetch('/scan',          { method: 'POST', body: JSON.stringify(data) }),
  history:    (page = 1, pageSize = 20)      => apiFetch(`/scan/history?page=${page}&page_size=${pageSize}`),
  detail:     (id)                           => apiFetch(`/scan/${id}`),
};

// ── Treatment endpoints ────────────────────────────────────────
const TreatmentAPI = {
  getByScan:   (scanId) => apiFetch(`/treatment/scan/${scanId}`),
  getAll:      ()       => apiFetch('/treatment'),
};

// ── Plants library ─────────────────────────────────────────────
const PlantLibraryAPI = {
  list:   (page = 1, pageSize = 20, category = null, search = null) => {
    let url = `/plants?page=${page}&page_size=${pageSize}`;
    if (category) url += `&category=${encodeURIComponent(category)}`;
    if (search)   url += `&search=${encodeURIComponent(search)}`;
    return apiFetch(url);
  },
  search: (q)   => apiFetch(`/plants/search?q=${encodeURIComponent(q)}`),
  detail: (id)  => apiFetch(`/plants/${id}`),
};

// ── My Plants ──────────────────────────────────────────────────
const MyPlantsAPI = {
  save:   (data) => apiFetch('/my-plants',        { method: 'POST',   body: JSON.stringify(data) }),
  list:   ()     => apiFetch('/my-plants'),
  detail: (id)   => apiFetch(`/my-plants/${id}`),
  delete: (id)   => apiFetch(`/my-plants/${id}`,  { method: 'DELETE' }),
};

// ── Notifications ──────────────────────────────────────────────
const NotifAPI = {
  list:     (page = 1, pageSize = 20) => apiFetch(`/notifications?page=${page}&page_size=${pageSize}`),
  markRead: (ids)                     => apiFetch('/notifications/mark-read', { method: 'POST', body: JSON.stringify({ notification_ids: ids }) }),
};

// ── Admin ──────────────────────────────────────────────────────
const AdminAPI = {
  login:     (email, password) => apiFetch('/admin/login',    { method: 'POST', body: JSON.stringify({ email, password }) }, true),
  dashboard: ()                => apiFetch('/admin/dashboard', {}, true),
  users:     (page = 1, size = 20) => apiFetch(`/admin/users?page=${page}&page_size=${size}`, {}, true),
};

// ── Toast helper ───────────────────────────────────────────────
function showToast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}

// ── Loading button helper ──────────────────────────────────────
function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const text   = btn.querySelector('.btn-text');
  const loader = btn.querySelector('.btn-loader');
  btn.disabled = loading;
  if (text)   text.classList.toggle('hidden', loading);
  if (loader) loader.classList.toggle('hidden', !loading);
}

// ── Image → base64 ────────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ── Format helpers ─────────────────────────────────────────────
function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60)   return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60)   return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24)   return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30)   return `${d}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function pct(val) {
  return val != null ? `${(val * 100).toFixed(1)}%` : '—';
}

function healthBadge(severity, isHealthy) {
  if (isHealthy) return '<span class="badge badge-green">✓ Healthy</span>';
  const map = { mild: 'badge-yellow', moderate: 'badge-orange', severe: 'badge-red', critical: 'badge-red' };
  const cls = map[severity] || 'badge-gray';
  return `<span class="badge ${cls}">${severity || 'Disease'}</span>`;
}

function statusBadge(status) {
  const map = { completed: 'badge-green', pending: 'badge-gray', processing: 'badge-blue', failed: 'badge-red' };
  return `<span class="badge ${map[status] || 'badge-gray'}">${status}</span>`;
}

// ── Sidebar active state ───────────────────────────────────────
function setNavActive(page) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const link = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (link) link.classList.add('active');
}

// ── Mobile sidebar toggle ──────────────────────────────────────
function initSidebar() {
  const sidebar  = document.getElementById('sidebar');
  const hamburger = document.getElementById('hamburger');
  if (!sidebar || !hamburger) return;

  let overlay = null;
  hamburger.addEventListener('click', () => {
    sidebar.classList.add('open');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'sidebar-overlay';
      overlay.onclick = () => { sidebar.classList.remove('open'); overlay.remove(); overlay = null; };
      document.body.appendChild(overlay);
    }
  });
}

// ── Load user info into sidebar ────────────────────────────────
function loadSidebarUser() {
  const user = Auth.getUser();
  if (!user) return;
  const nameEl  = document.getElementById('sidebar-user-name');
  const emailEl = document.getElementById('sidebar-user-email');
  const avatarEl = document.getElementById('sidebar-avatar');
  if (nameEl)  nameEl.textContent  = user.full_name || user.username || 'User';
  if (emailEl) emailEl.textContent = user.email || '';
  if (avatarEl) {
    if (user.avatar_url) {
      avatarEl.innerHTML = `<img src="${user.avatar_url}" alt="avatar" />`;
    } else {
      const name = user.full_name || user.username || 'U';
      avatarEl.textContent = name[0].toUpperCase();
    }
  }
}

function logout() {
  Auth.clear();
  window.location.href = '/static/index.html';
}
