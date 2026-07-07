if (!Auth.requireAuth()) throw new Error('Unauthenticated');

let currentPage = 1, totalNotifs = 0, unreadIds = [];
const PAGE_SIZE = 20;

document.addEventListener('DOMContentLoaded', () => {
  initSidebar(); loadSidebarUser(); setNavActive('notifs');
  loadNotifs();
});

async function loadNotifs() {
  const el = document.getElementById('notif-list');
  try {
    const res   = await NotifAPI.list(currentPage, PAGE_SIZE);
    const data  = res?.data || res || {};
    const items = data.notifications || data.items || data || [];
    totalNotifs = data.total || (Array.isArray(items) ? items.length : 0);

    document.getElementById('notif-summary').textContent =
      `${totalNotifs} notification${totalNotifs !== 1 ? 's' : ''}`;

    unreadIds = Array.isArray(items) ? items.filter(n => !n.is_read).map(n => n.id) : [];

    if (!Array.isArray(items) || !items.length) {
      el.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">🔔</div>
        <div class="empty-state-title">No notifications</div>
        <div class="empty-state-text">You're all caught up! Notifications will appear here when there's activity.</div>
      </div>`;
      document.getElementById('pagination').innerHTML = '';
      return;
    }

    const typeIcons = {
      scan_reminder: '🔬', treatment_update: '💊',
      system: '⚙️', promotional: '🎁',
    };

    el.innerHTML = items.map(n => `
      <div class="notif-item ${n.is_read ? '' : 'unread'}" id="notif-${n.id}" onclick="markRead('${n.id}', this)">
        <div class="notif-icon">${typeIcons[n.notification_type] || '🔔'}</div>
        <div class="notif-body">
          <div class="notif-title">${n.title}</div>
          <div class="notif-text">${n.body}</div>
          <div class="notif-time">${timeAgo(n.created_at)} · ${n.notification_type.replace(/_/g,' ')}</div>
        </div>
        ${!n.is_read ? '<div style="width:8px;height:8px;background:var(--accent);border-radius:50%;flex-shrink:0;margin-top:6px"></div>' : ''}
      </div>
    `).join('');

    renderPagination(totalNotifs);
  } catch (err) {
    el.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function markRead(id, el) {
  if (el?.classList.contains('unread')) {
    el.classList.remove('unread');
    const dot = el.querySelector('[style*="border-radius:50%"]');
    if (dot) dot.remove();
    try { await NotifAPI.markRead([id]); } catch (_) {}
  }
}

async function markAllRead() {
  if (!unreadIds.length) { showToast('All notifications are already read.', 'info'); return; }
  try {
    await NotifAPI.markRead(unreadIds);
    document.querySelectorAll('.notif-item.unread').forEach(el => {
      el.classList.remove('unread');
      const dot = el.querySelector('[style*="border-radius:50%"]');
      if (dot) dot.remove();
    });
    unreadIds = [];
    showToast('All marked as read.', 'success');
  } catch (err) {
    showToast(err.message || 'Failed.', 'error');
  }
}

function renderPagination(total) {
  const pages = Math.ceil(total / PAGE_SIZE);
  const el    = document.getElementById('pagination');
  if (pages <= 1) { el.innerHTML = ''; return; }
  let html = `<button class="page-btn" onclick="goPage(${currentPage-1})" ${currentPage===1?'disabled':''}>‹</button>`;
  for (let i = 1; i <= pages; i++)
    html += `<button class="page-btn ${i===currentPage?'active':''}" onclick="goPage(${i})">${i}</button>`;
  html += `<button class="page-btn" onclick="goPage(${currentPage+1})" ${currentPage===pages?'disabled':''}>›</button>`;
  el.innerHTML = html;
}
function goPage(p) { currentPage = p; loadNotifs(); window.scrollTo(0,0); }
