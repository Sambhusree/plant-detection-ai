if (!Auth.requireAuth()) throw new Error('Unauthenticated');

let allScans = [], currentFilter = 'all', currentPage = 1;
const PAGE_SIZE = 20;

document.addEventListener('DOMContentLoaded', () => {
  initSidebar(); loadSidebarUser(); setNavActive('history');
  loadScans();
});

async function loadScans() {
  try {
    const res  = await ScanAPI.history(1, 100);
    allScans   = res?.data?.scans || res?.scans || [];
    renderScans();
  } catch (err) {
    document.getElementById('scans-list').innerHTML =
      `<div class="alert alert-error">${err.message}</div>`;
  }
}

function setFilter(f, el) {
  currentFilter = f; currentPage = 1;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  if (el) el.classList.add('active');
  renderScans();
}

function filterScans() { currentPage = 1; renderScans(); }

function getFiltered() {
  const q = (document.getElementById('search-input')?.value || '').toLowerCase();
  return allScans.filter(s => {
    const matchQ = !q || (s.plant_name || '').toLowerCase().includes(q) || (s.disease_name || '').toLowerCase().includes(q);
    let matchF = true;
    if (currentFilter === 'healthy')   matchF = s.is_healthy !== false;
    if (currentFilter === 'diseased')  matchF = s.is_healthy === false;
    if (currentFilter === 'completed') matchF = s.status === 'completed';
    if (currentFilter === 'pending')   matchF = s.status === 'pending' || s.status === 'processing';
    return matchQ && matchF;
  });
}

function renderScans() {
  const filtered = getFiltered();
  const start    = (currentPage - 1) * PAGE_SIZE;
  const paged    = filtered.slice(start, start + PAGE_SIZE);
  const el       = document.getElementById('scans-list');

  if (!paged.length) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-state-icon">🔬</div>
      <div class="empty-state-title">No scans found</div>
      <div class="empty-state-text">Try adjusting filters or scan a new plant.</div>
      <a href="scan.html" class="btn-primary">Scan Now</a>
    </div>`;
    document.getElementById('pagination').innerHTML = '';
    return;
  }

  el.innerHTML = paged.map(s => `
    <a href="scan-detail.html?id=${s.id}" class="scan-card" style="margin-bottom:10px">
      <div class="scan-thumb">
        ${s.image_url ? `<img src="${s.image_url}" alt="scan" />` : '🌿'}
      </div>
      <div class="scan-info">
        <div class="scan-plant">${s.plant_name || 'Unknown Plant'}</div>
        <div class="scan-meta">
          <span>${formatDate(s.created_at)}</span>
          ${s.disease_name ? `<span>· ${s.disease_name}</span>` : ''}
          ${statusBadge(s.status)}
        </div>
      </div>
      <div class="scan-right">${healthBadge(s.disease_severity, s.is_healthy !== false)}</div>
    </a>
  `).join('');

  renderPagination(filtered.length);
}

function renderPagination(total) {
  const pages = Math.ceil(total / PAGE_SIZE);
  const el    = document.getElementById('pagination');
  if (pages <= 1) { el.innerHTML = ''; return; }
  let html = `<button class="page-btn" onclick="goPage(${currentPage-1})" ${currentPage===1?'disabled':''}>‹</button>`;
  for (let i = 1; i <= pages; i++) {
    html += `<button class="page-btn ${i===currentPage?'active':''}" onclick="goPage(${i})">${i}</button>`;
  }
  html += `<button class="page-btn" onclick="goPage(${currentPage+1})" ${currentPage===pages?'disabled':''}>›</button>`;
  el.innerHTML = html;
}

function goPage(p) { currentPage = p; renderScans(); window.scrollTo(0,0); }
