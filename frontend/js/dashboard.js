if (!Auth.requireAuth()) throw new Error('Unauthenticated');

document.addEventListener('DOMContentLoaded', async () => {
  initSidebar();
  loadSidebarUser();
  setNavActive('dashboard');

  // Set greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const user = Auth.getUser();
  document.getElementById('welcome-msg').textContent =
    `${greeting}, ${user?.full_name?.split(' ')[0] || user?.username || 'there'}! 🌱`;
  document.getElementById('topbar-date').textContent =
    new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  await Promise.all([loadStats(), loadRecentScans(), loadMyPlants(), loadNotifBadge()]);
});

async function loadStats() {
  const grid = document.getElementById('stats-grid');
  try {
    const [histRes, plantsRes, treatRes] = await Promise.all([
      ScanAPI.history(1, 100),
      MyPlantsAPI.list(),
      TreatmentAPI.getAll(),
    ]);

    const scans    = histRes?.data?.scans   || histRes?.scans   || [];
    const plants   = plantsRes?.data        || plantsRes        || [];
    const treats   = treatRes?.data         || treatRes         || [];
    const diseased = scans.filter(s => s.is_healthy === false).length;
    const healthy  = plants.filter(p => p.health_status === 'healthy').length;

    grid.innerHTML = `
      <div class="stat-card" style="--stat-color:var(--emerald-500);--stat-bg:rgba(16,185,129,0.12)">
        <div class="stat-icon">🔬</div>
        <div class="stat-body">
          <div class="stat-label">Total Scans</div>
          <div class="stat-value">${scans.length}</div>
          <div class="stat-change">All time</div>
        </div>
      </div>
      <div class="stat-card" style="--stat-color:var(--teal-500);--stat-bg:rgba(20,184,166,0.12)">
        <div class="stat-icon">🪴</div>
        <div class="stat-body">
          <div class="stat-label">My Plants</div>
          <div class="stat-value">${Array.isArray(plants) ? plants.length : 0}</div>
          <div class="stat-change">${healthy} healthy</div>
        </div>
      </div>
      <div class="stat-card" style="--stat-color:var(--orange-400);--stat-bg:rgba(251,146,60,0.12)">
        <div class="stat-icon">⚠️</div>
        <div class="stat-body">
          <div class="stat-label">Diseases Found</div>
          <div class="stat-value">${diseased}</div>
          <div class="stat-change">Need attention</div>
        </div>
      </div>
      <div class="stat-card" style="--stat-color:var(--blue-400);--stat-bg:rgba(96,165,250,0.12)">
        <div class="stat-icon">💊</div>
        <div class="stat-body">
          <div class="stat-label">Treatments</div>
          <div class="stat-value">${Array.isArray(treats) ? treats.length : 0}</div>
          <div class="stat-change">Active plans</div>
        </div>
      </div>
    `;
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function loadRecentScans() {
  const el = document.getElementById('recent-scans');
  try {
    const res   = await ScanAPI.history(1, 5);
    const scans = res?.data?.scans || res?.scans || [];
    if (!scans.length) {
      el.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">🔬</div>
        <div class="empty-state-title">No scans yet</div>
        <div class="empty-state-text">Scan your first plant to see results here.</div>
        <a href="scan.html" class="btn-primary">Start Scanning</a>
      </div>`;
      return;
    }
    el.innerHTML = scans.map(s => `
      <a href="scan-detail.html?id=${s.id}" class="scan-card">
        <div class="scan-thumb">
          ${s.image_url ? `<img src="${s.image_url}" alt="scan" />` : '🌿'}
        </div>
        <div class="scan-info">
          <div class="scan-plant">${s.plant_name || 'Unknown Plant'}</div>
          <div class="scan-meta">
            <span>${timeAgo(s.created_at)}</span>
            ${s.disease_name ? `<span>· ${s.disease_name}</span>` : ''}
          </div>
        </div>
        <div class="scan-right">${healthBadge(s.disease_severity, s.is_healthy !== false)}</div>
      </a>
    `).join('');
  } catch (err) {
    el.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function loadMyPlants() {
  const el = document.getElementById('my-plants-preview');
  try {
    const res    = await MyPlantsAPI.list();
    const plants = res?.data || res || [];
    if (!Array.isArray(plants) || !plants.length) {
      el.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">🪴</div>
        <div class="empty-state-title">No plants yet</div>
        <div class="empty-state-text">Add plants from your scan results.</div>
        <a href="scan.html" class="btn-primary">Scan a Plant</a>
      </div>`;
      return;
    }
    el.innerHTML = plants.slice(0, 4).map(p => `
      <a href="my-plant-detail.html?id=${p.id}" class="scan-card">
        <div class="scan-thumb">
          ${p.image_url ? `<img src="${p.image_url}" alt="${p.plant_name}" />` : '🪴'}
        </div>
        <div class="scan-info">
          <div class="scan-plant">${p.nickname || p.plant_name}</div>
          <div class="scan-meta">
            <span>${p.location || 'No location'}</span>
            <span>· ${p.scan_count || 0} scans</span>
          </div>
        </div>
        <div class="scan-right">
          <span class="badge ${p.health_status === 'healthy' ? 'badge-green' : p.health_status === 'warning' ? 'badge-yellow' : 'badge-red'}">${p.health_status}</span>
        </div>
      </a>
    `).join('');
  } catch (err) {
    el.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function loadNotifBadge() {
  try {
    const res   = await NotifAPI.list(1, 1);
    const total = res?.data?.total || 0;
    if (total > 0) {
      const dot = document.getElementById('notif-dot');
      const cnt = document.getElementById('notif-count');
      if (dot) dot.classList.remove('hidden');
      if (cnt) { cnt.textContent = total > 99 ? '99+' : total; cnt.style.display = 'inline'; }
    }
  } catch (_) {}
}
