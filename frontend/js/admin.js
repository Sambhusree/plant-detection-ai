if (!Auth.requireAdmin()) throw new Error('Unauthorized');

let allUsers = [], currentUserPage = 1;
const USER_PAGE_SIZE = 20;

document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  loadDashboard();
  loadUsers();
});

function showTab(tab, el) {
  document.getElementById('tab-dashboard').classList.add('hidden');
  document.getElementById('tab-users').classList.add('hidden');
  document.getElementById(`tab-${tab}`).classList.remove('hidden');
  document.getElementById('tab-title').textContent = tab === 'dashboard' ? 'Dashboard' : 'Users';
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');
}

async function loadDashboard() {
  const statsEl = document.getElementById('admin-stats');
  const extraEl = document.getElementById('dashboard-extra');
  statsEl.innerHTML = Array(4).fill('<div class="stat-card skeleton" style="height:88px"></div>').join('');
  try {
    const res  = await AdminAPI.dashboard();
    const data = res?.data || res || {};

    statsEl.innerHTML = `
      <div class="stat-card" style="--stat-color:#60a5fa;--stat-bg:rgba(59,130,246,0.12)">
        <div class="stat-icon">👥</div>
        <div class="stat-body">
          <div class="stat-label">Total Users</div>
          <div class="stat-value">${data.total_users ?? data.users ?? '—'}</div>
        </div>
      </div>
      <div class="stat-card" style="--stat-color:#34d399;--stat-bg:rgba(52,211,153,0.12)">
        <div class="stat-icon">🔬</div>
        <div class="stat-body">
          <div class="stat-label">Total Scans</div>
          <div class="stat-value">${data.total_scans ?? data.scans ?? '—'}</div>
        </div>
      </div>
      <div class="stat-card" style="--stat-color:#fb923c;--stat-bg:rgba(251,146,60,0.12)">
        <div class="stat-icon">⚠️</div>
        <div class="stat-body">
          <div class="stat-label">Diseases Found</div>
          <div class="stat-value">${data.total_diseases ?? data.diseases ?? '—'}</div>
        </div>
      </div>
      <div class="stat-card" style="--stat-color:#818cf8;--stat-bg:rgba(129,140,248,0.12)">
        <div class="stat-icon">💊</div>
        <div class="stat-body">
          <div class="stat-label">Treatment Plans</div>
          <div class="stat-value">${data.total_treatments ?? data.treatments ?? '—'}</div>
        </div>
      </div>
    `;

    // Extra info
    const extras = [];
    if (data.active_users  != null) extras.push(`<span class="badge badge-green">✅ ${data.active_users} active users</span>`);
    if (data.verified_users!= null) extras.push(`<span class="badge badge-blue">✓ ${data.verified_users} verified</span>`);
    if (data.healthy_scans != null) extras.push(`<span class="badge badge-green">🌿 ${data.healthy_scans} healthy scans</span>`);
    if (extras.length) {
      extraEl.innerHTML = `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">${extras.join('')}</div>`;
    } else {
      extraEl.innerHTML = '';
    }
  } catch (err) {
    statsEl.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1">${err.message}</div>`;
  }
}

async function loadUsers() {
  try {
    const res   = await AdminAPI.users(1, 200);
    const data  = res?.data || res || {};
    allUsers    = data.users || data.items || (Array.isArray(data) ? data : []);
    renderUsers();
  } catch (err) {
    document.getElementById('users-tbody').innerHTML =
      `<tr><td colspan="6" style="text-align:center;padding:40px"><div class="alert alert-error">${err.message}</div></td></tr>`;
  }
}

function filterUsers() {
  currentUserPage = 1;
  renderUsers();
}

function getFilteredUsers() {
  const q = (document.getElementById('user-search')?.value || '').toLowerCase();
  return allUsers.filter(u =>
    !q ||
    (u.username   || '').toLowerCase().includes(q) ||
    (u.email      || '').toLowerCase().includes(q) ||
    (u.full_name  || '').toLowerCase().includes(q)
  );
}

function renderUsers() {
  const filtered = getFilteredUsers();
  const start    = (currentUserPage - 1) * USER_PAGE_SIZE;
  const paged    = filtered.slice(start, start + USER_PAGE_SIZE);
  const tbody    = document.getElementById('users-tbody');

  if (!paged.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--text-muted)">No users found.</td></tr>`;
    document.getElementById('users-pagination').innerHTML = '';
    return;
  }

  tbody.innerHTML = paged.map(u => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#3b82f6,#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:700;color:#fff;flex-shrink:0">
            ${(u.full_name || u.username || 'U')[0].toUpperCase()}
          </div>
          <div>
            <div style="font-weight:600;font-size:0.875rem">${u.full_name || u.username}</div>
            <div style="font-size:0.75rem;color:var(--text-muted)">@${u.username}</div>
          </div>
        </div>
      </td>
      <td style="font-size:0.85rem;color:var(--text-secondary)">${u.email}</td>
      <td>${u.is_active ? '<span class="badge badge-green">Active</span>' : '<span class="badge badge-red">Inactive</span>'}</td>
      <td>${u.is_verified ? '<span class="badge badge-blue">✓ Yes</span>' : '<span class="badge badge-gray">No</span>'}</td>
      <td style="font-size:0.8rem;color:var(--text-muted)">${u.city ? `${u.city}${u.country ? ', '+u.country : ''}` : '—'}</td>
      <td style="font-size:0.8rem;color:var(--text-muted)">${formatDate(u.created_at)}</td>
    </tr>
  `).join('');

  renderUserPagination(filtered.length);
}

function renderUserPagination(total) {
  const pages = Math.ceil(total / USER_PAGE_SIZE);
  const el    = document.getElementById('users-pagination');
  if (pages <= 1) { el.innerHTML = ''; return; }
  let html = `<button class="page-btn" onclick="goUserPage(${currentUserPage-1})" ${currentUserPage===1?'disabled':''}>‹</button>`;
  for (let i = 1; i <= pages; i++)
    html += `<button class="page-btn ${i===currentUserPage?'active':''}" onclick="goUserPage(${i})">${i}</button>`;
  html += `<button class="page-btn" onclick="goUserPage(${currentUserPage+1})" ${currentUserPage===pages?'disabled':''}>›</button>`;
  el.innerHTML = html;
}
function goUserPage(p) { currentUserPage = p; renderUsers(); window.scrollTo(0,0); }

function adminLogout() {
  Auth.clearAdmin();
  window.location.href = 'admin-login.html';
}
