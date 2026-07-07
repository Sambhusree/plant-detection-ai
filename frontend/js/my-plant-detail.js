if (!Auth.requireAuth()) throw new Error('Unauthenticated');

const plantId = new URLSearchParams(location.search).get('id');
let currentPlant = null;

document.addEventListener('DOMContentLoaded', () => {
  initSidebar(); loadSidebarUser(); setNavActive('my-plants');
  if (!plantId) { document.getElementById('plant-detail-content').innerHTML = '<div class="alert alert-error">No plant ID provided.</div>'; return; }
  loadPlantDetail();
});

async function loadPlantDetail() {
  const el = document.getElementById('plant-detail-content');
  try {
    const res   = await MyPlantsAPI.detail(plantId);
    currentPlant = res?.data || res;
    renderPlant(currentPlant, el);
  } catch (err) {
    el.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

function renderPlant(plant, el) {
  document.getElementById('topbar-plant-name').textContent = plant.nickname || plant.plant_name;
  const healthMap = { healthy: 'badge-green', warning: 'badge-yellow', critical: 'badge-red' };
  const scans = plant.scans || [];

  el.innerHTML = `
    <!-- Hero -->
    <div style="background:linear-gradient(135deg,rgba(16,185,129,0.1),rgba(20,184,166,0.05));border:1px solid var(--border);border-radius:var(--radius-xl);overflow:hidden;margin-bottom:20px">
      ${plant.image_url ? `<img src="${plant.image_url}" alt="${plant.plant_name}" style="width:100%;height:220px;object-fit:cover" onerror="this.style.display='none'" />` : '<div style="width:100%;height:120px;display:flex;align-items:center;justify-content:center;font-size:4rem;background:rgba(52,211,153,0.06)">🪴</div>'}
      <div style="padding:24px">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <div style="font-size:1.5rem;font-weight:800;margin-bottom:4px">${plant.nickname || plant.plant_name}</div>
            ${plant.nickname ? `<div style="font-size:0.875rem;color:var(--text-muted);margin-bottom:10px">${plant.plant_name}</div>` : ''}
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <span class="badge ${healthMap[plant.health_status]||'badge-gray'}">${plant.health_status}</span>
              ${plant.location ? `<span class="badge badge-blue">${plant.location}</span>` : ''}
              <span class="badge badge-gray">📋 ${plant.scan_count||scans.length} scans</span>
            </div>
          </div>
          <a href="scan.html" class="btn-primary" style="font-size:0.85rem;padding:9px 18px">🔬 New Scan</a>
        </div>
        ${plant.notes ? `<div style="margin-top:14px;padding:12px 14px;background:rgba(255,255,255,0.04);border-radius:10px;font-size:0.85rem;color:var(--text-secondary);line-height:1.6">📝 ${plant.notes}</div>` : ''}
        <div style="font-size:0.75rem;color:var(--text-muted);margin-top:12px">Added ${formatDate(plant.created_at)}</div>
      </div>
    </div>

    <!-- Scan history -->
    <div class="section-header" style="margin-bottom:14px">
      <h2 class="section-title">Scan History</h2>
      <a href="scan-history.html" class="link-sm">View all →</a>
    </div>
    ${scans.length ? scans.map(s => `
      <a href="scan-detail.html?id=${s.id}" class="scan-card" style="margin-bottom:10px">
        <div class="scan-thumb">
          ${s.image_url ? `<img src="${s.image_url}" alt="scan" />` : '🔬'}
        </div>
        <div class="scan-info">
          <div class="scan-plant">${s.result?.identified_plant_name || plant.plant_name}</div>
          <div class="scan-meta">
            <span>${formatDate(s.created_at)}</span>
            ${s.result?.disease_name ? `<span>· ${s.result.disease_name}</span>` : ''}
            ${statusBadge(s.status)}
          </div>
        </div>
        <div class="scan-right">${healthBadge(s.result?.disease_severity, s.result?.is_healthy !== false)}</div>
      </a>
    `).join('') : `<div class="empty-state" style="padding:40px 20px">
      <div class="empty-state-icon">🔬</div>
      <div class="empty-state-title">No scans yet</div>
      <div class="empty-state-text">Scan this plant to monitor its health.</div>
      <a href="scan.html" class="btn-primary" style="margin-top:10px">Start Scanning</a>
    </div>`}
  `;
}

async function deletePlant() {
  if (!currentPlant) return;
  const name = currentPlant.nickname || currentPlant.plant_name;
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
  const btn = document.getElementById('delete-btn');
  btn.disabled = true; btn.textContent = '⏳ Deleting…';
  try {
    await MyPlantsAPI.delete(plantId);
    showToast(`"${name}" deleted.`, 'info');
    setTimeout(() => window.location.href = 'my-plants.html', 1000);
  } catch (err) {
    showToast(err.message || 'Failed to delete.', 'error');
    btn.disabled = false; btn.innerHTML = '🗑 Delete';
  }
}
