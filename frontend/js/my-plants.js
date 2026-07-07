if (!Auth.requireAuth()) throw new Error('Unauthenticated');

let allPlants = [], currentFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  initSidebar(); loadSidebarUser(); setNavActive('my-plants');
  loadPlants();
});

async function loadPlants() {
  const grid = document.getElementById('plants-grid');
  try {
    const res = await MyPlantsAPI.list();
    allPlants = res?.data || res || [];
    if (!Array.isArray(allPlants)) allPlants = [];
    renderPlants();
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1">${err.message}</div>`;
  }
}

function setFilter(f, el) {
  currentFilter = f;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  if (el) el.classList.add('active');
  renderPlants();
}

function filterPlants() { renderPlants(); }

function getFiltered() {
  const q = (document.getElementById('search-input')?.value || '').toLowerCase();
  return allPlants.filter(p => {
    const matchQ = !q || (p.plant_name || '').toLowerCase().includes(q) || (p.nickname || '').toLowerCase().includes(q);
    let matchF = true;
    if (currentFilter === 'healthy')  matchF = p.health_status === 'healthy';
    if (currentFilter === 'warning')  matchF = p.health_status === 'warning';
    if (currentFilter === 'critical') matchF = p.health_status === 'critical';
    if (currentFilter === 'indoor')   matchF = p.location === 'indoor';
    if (currentFilter === 'outdoor')  matchF = p.location === 'outdoor';
    return matchQ && matchF;
  });
}

function renderPlants() {
  const grid     = document.getElementById('plants-grid');
  const filtered = getFiltered();
  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-state-icon">🪴</div>
      <div class="empty-state-title">No plants found</div>
      <div class="empty-state-text">Add a plant or adjust your filters.</div>
      <button class="btn-primary" onclick="openAddModal()">+ Add Plant</button>
    </div>`;
    return;
  }
  grid.innerHTML = filtered.map(p => {
    const badge = p.health_status === 'healthy' ? 'badge-green' : p.health_status === 'warning' ? 'badge-yellow' : 'badge-red';
    return `
    <div class="plant-card" onclick="window.location.href='my-plant-detail.html?id=${p.id}'">
      ${p.image_url
        ? `<img class="plant-card-img" src="${p.image_url}" alt="${p.plant_name}" loading="lazy" />`
        : `<div class="plant-card-img-placeholder">🪴</div>`}
      <div class="plant-card-body">
        <div class="plant-card-name">${p.nickname || p.plant_name}</div>
        ${p.nickname ? `<div class="plant-card-sci">${p.plant_name}</div>` : ''}
        <div class="plant-card-tags" style="justify-content:space-between;align-items:center">
          <span class="badge ${badge}">${p.health_status}</span>
          <span style="font-size:0.75rem;color:var(--text-muted)">${p.location || '—'} · ${p.scan_count||0} scans</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px">
          <a href="my-plant-detail.html?id=${p.id}" class="btn-secondary" style="flex:1;padding:8px;font-size:0.8rem" onclick="event.stopPropagation()">Details</a>
          <button class="btn-danger" style="padding:8px 12px;font-size:0.8rem" onclick="event.stopPropagation();deletePlant('${p.id}','${p.nickname||p.plant_name}')">🗑</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function openAddModal()  { document.getElementById('add-modal').classList.remove('hidden'); }
function closeAddModal() { document.getElementById('add-modal').classList.add('hidden'); document.getElementById('add-plant-error').classList.add('hidden'); }

async function handleAddPlant(e) {
  e.preventDefault();
  document.getElementById('add-plant-error').classList.add('hidden');
  setLoading('add-plant-btn', true);
  const payload = {
    plant_name: document.getElementById('add-plant-name').value.trim(),
    nickname:   document.getElementById('add-plant-nick').value.trim() || undefined,
    location:   document.getElementById('add-plant-loc').value  || undefined,
    image_url:  document.getElementById('add-plant-img').value.trim()  || undefined,
    notes:      document.getElementById('add-plant-notes').value.trim() || undefined,
  };
  try {
    await MyPlantsAPI.save(payload);
    closeAddModal();
    showToast('Plant added! 🪴', 'success');
    e.target.reset();
    loadPlants();
  } catch (err) {
    const errEl = document.getElementById('add-plant-error');
    errEl.textContent = err.message || 'Failed to add plant.';
    errEl.classList.remove('hidden');
  } finally {
    setLoading('add-plant-btn', false);
  }
}

async function deletePlant(id, name) {
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
  try {
    await MyPlantsAPI.delete(id);
    showToast(`"${name}" deleted.`, 'info');
    loadPlants();
  } catch (err) {
    showToast(err.message || 'Failed to delete.', 'error');
  }
}
