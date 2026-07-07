if (!Auth.requireAuth()) throw new Error('Unauthenticated');

let currentPage = 1, currentCategory = null, searchTimeout = null;
const PAGE_SIZE = 20;

document.addEventListener('DOMContentLoaded', () => {
  initSidebar(); loadSidebarUser(); setNavActive('library');
  loadPlants();
});

function setCategory(cat, el) {
  currentCategory = cat; currentPage = 1;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  if (el) el.classList.add('active');
  loadPlants();
}

function handleSearch() {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => { currentPage = 1; loadPlants(); }, 400);
}

async function loadPlants() {
  const grid = document.getElementById('library-grid');
  const q    = document.getElementById('search-input')?.value.trim();
  grid.innerHTML = Array(6).fill('<div class="plant-card skeleton" style="height:220px"></div>').join('');
  try {
    let res;
    if (q && q.length >= 2) {
      res = await PlantLibraryAPI.search(q);
      const plants = res?.data || res || [];
      renderGrid(Array.isArray(plants) ? plants : []);
      document.getElementById('pagination').innerHTML = '';
    } else {
      res = await PlantLibraryAPI.list(currentPage, PAGE_SIZE, currentCategory);
      const { plants = [], total = 0 } = res?.data || res || {};
      renderGrid(plants);
      renderPagination(total);
    }
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1">${err.message}</div>`;
  }
}

function renderGrid(plants) {
  const grid = document.getElementById('library-grid');
  if (!plants.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-state-icon">📚</div>
      <div class="empty-state-title">No plants found</div>
      <div class="empty-state-text">Try a different search or category.</div>
    </div>`;
    return;
  }
  const careColors = { easy: 'badge-green', moderate: 'badge-yellow', hard: 'badge-red' };
  grid.innerHTML = plants.map(p => `
    <div class="plant-card" onclick="openPlantModal('${p.id}')">
      ${p.image_url
        ? `<img class="plant-card-img" src="${p.image_url}" alt="${p.common_name}" loading="lazy" />`
        : `<div class="plant-card-img-placeholder">🌿</div>`}
      <div class="plant-card-body">
        <div class="plant-card-name">${p.common_name}</div>
        <div class="plant-card-sci">${p.scientific_name || ''}</div>
        <div class="plant-card-tags">
          ${p.category  ? `<span class="badge badge-blue">${p.category}</span>` : ''}
          ${p.care_level ? `<span class="badge ${careColors[p.care_level]||'badge-gray'}">${p.care_level}</span>` : ''}
          ${p.is_toxic_to_pets ? '<span class="badge badge-red">⚠️ Pet toxic</span>' : ''}
        </div>
      </div>
    </div>
  `).join('');
}

function renderPagination(total) {
  const pages = Math.ceil(total / PAGE_SIZE);
  const el    = document.getElementById('pagination');
  if (pages <= 1) { el.innerHTML = ''; return; }
  let html = `<button class="page-btn" onclick="goPage(${currentPage-1})" ${currentPage===1?'disabled':''}>‹</button>`;
  const range = 3;
  for (let i = Math.max(1,currentPage-range); i <= Math.min(pages,currentPage+range); i++) {
    html += `<button class="page-btn ${i===currentPage?'active':''}" onclick="goPage(${i})">${i}</button>`;
  }
  html += `<button class="page-btn" onclick="goPage(${currentPage+1})" ${currentPage===pages?'disabled':''}>›</button>`;
  el.innerHTML = html;
}
function goPage(p) { currentPage = p; loadPlants(); window.scrollTo(0,0); }

async function openPlantModal(id) {
  document.getElementById('plant-modal').classList.remove('hidden');
  document.getElementById('modal-plant-content').innerHTML = '<div style="text-align:center;padding:40px"><span class="spinner spinner-accent"></span></div>';
  try {
    const res   = await PlantLibraryAPI.detail(id);
    const plant = res?.data || res;
    document.getElementById('modal-plant-name').textContent = plant.common_name;
    document.getElementById('modal-plant-content').innerHTML = `
      ${plant.image_url ? `<img src="${plant.image_url}" alt="${plant.common_name}" style="width:100%;height:200px;object-fit:cover;border-radius:12px;margin-bottom:16px" />` : ''}
      ${plant.description ? `<p style="font-size:0.875rem;color:var(--text-secondary);line-height:1.7;margin-bottom:16px">${plant.description}</p>` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
        ${row('Scientific Name', plant.scientific_name)}
        ${row('Family', plant.family)}
        ${row('Category', plant.category)}
        ${row('Care Level', plant.care_level)}
        ${row('Watering', plant.watering_frequency)}
        ${row('Sunlight', plant.sunlight_requirement)}
        ${row('Growth Rate', plant.growth_rate)}
        ${row('Max Height', plant.max_height_cm ? plant.max_height_cm+'cm' : null)}
        ${row('Native Region', plant.native_region)}
        ${row('Toxic to Pets', plant.is_toxic_to_pets ? '⚠️ Yes' : '✅ No')}
        ${row('Toxic to Humans', plant.is_toxic_to_humans ? '⚠️ Yes' : '✅ No')}
      </div>
      ${plant.diseases?.length ? `
        <div><div class="section-title" style="margin-bottom:10px">Known Diseases</div>
        ${plant.diseases.map(d => `<div class="card" style="margin-bottom:8px">
          <div style="font-weight:600;margin-bottom:4px">${d.disease_name}</div>
          <div style="font-size:0.8rem;color:var(--text-muted)">${d.description||''}</div>
          ${d.symptoms ? `<div style="font-size:0.78rem;margin-top:6px;color:var(--text-secondary)">Symptoms: ${d.symptoms}</div>` : ''}
        </div>`).join('')}
        </div>` : ''}
    `;
  } catch (err) {
    document.getElementById('modal-plant-content').innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

function row(label, val) {
  if (!val && val !== 0) return '';
  return `<div style="background:rgba(255,255,255,0.03);border-radius:8px;padding:10px">
    <div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:3px">${label}</div>
    <div style="font-size:0.875rem;font-weight:500">${val}</div>
  </div>`;
}

function closePlantModal() { document.getElementById('plant-modal').classList.add('hidden'); }
