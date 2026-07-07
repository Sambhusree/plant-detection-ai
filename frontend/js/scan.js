if (!Auth.requireAuth()) throw new Error('Unauthenticated');

let selectedFile = null;
let scanResult   = null;
let geoLat = null, geoLng = null;

document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  loadSidebarUser();
  setNavActive('scan');
  loadMyPlantsDropdown();
  initDropZone();
});

function initDropZone() {
  const dz = document.getElementById('drop-zone');
  dz.addEventListener('dragover',  e => { e.preventDefault(); dz.classList.add('drag-over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
  dz.addEventListener('drop', e => {
    e.preventDefault();
    dz.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) setFile(file);
  });
}

function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) setFile(file);
}

let lastLocalImage = null;

function setFile(file) {
  selectedFile = file;
  const reader = new FileReader();
  reader.onload = ev => {
    lastLocalImage = ev.target.result;
    document.getElementById('preview-img').src  = lastLocalImage;
    document.getElementById('preview-name').textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    document.getElementById('upload-placeholder').classList.add('hidden');
    document.getElementById('preview-section').classList.remove('hidden');
    document.getElementById('scan-btn').disabled = false;
  };
  reader.readAsDataURL(file);
}

async function loadMyPlantsDropdown() {
  try {
    const res    = await MyPlantsAPI.list();
    const plants = res?.data || res || [];
    const select = document.getElementById('scan-plant-id');
    if (Array.isArray(plants)) {
      plants.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.nickname || p.plant_name;
        select.appendChild(opt);
      });
    }
  } catch (_) {}
}

function getLocation() {
  const btn = document.getElementById('geo-btn');
  const status = document.getElementById('geo-status');
  if (!navigator.geolocation) { status.textContent = 'Geolocation not supported.'; return; }
  btn.disabled = true;
  btn.textContent = '⏳ Getting location…';
  navigator.geolocation.getCurrentPosition(
    pos => {
      geoLat = pos.coords.latitude;
      geoLng = pos.coords.longitude;
      status.textContent = `📍 ${geoLat.toFixed(4)}, ${geoLng.toFixed(4)}`;
      btn.textContent = '✅ Location Set';
    },
    err => {
      status.textContent = 'Could not get location.';
      btn.disabled = false;
      btn.textContent = '📍 Get Location';
    }
  );
}

async function performScan() {
  if (!selectedFile) return;
  const errEl = document.getElementById('scan-error');
  errEl.classList.add('hidden');
  setLoading('scan-btn', true);

  try {
    const base64 = await fileToBase64(selectedFile);
    const plantId = document.getElementById('scan-plant-id').value || undefined;

    const payload = { image_base64: base64 };
    if (geoLat)   payload.latitude     = geoLat;
    if (geoLng)   payload.longitude    = geoLng;
    if (plantId)  payload.user_plant_id = plantId;

    const res  = await ScanAPI.scan(payload);
    scanResult = res?.data || res;
    renderResult(scanResult);

    // Try to fetch treatment if diseased
    if (scanResult?.result && !scanResult?.result?.is_healthy) {
      loadTreatment(scanResult.id);
    }
  } catch (err) {
    errEl.textContent = err.message || 'Scan failed. Please try again.';
    errEl.classList.remove('hidden');
  } finally {
    setLoading('scan-btn', false);
  }
}

function renderResult(scan) {
  const r = scan?.result;
  document.getElementById('upload-section').classList.add('hidden');
  document.getElementById('result-section').classList.remove('hidden');

  // Parse extra data if it exists
  let extra = {};
  try {
    const rawExtra = r?.extra_data;
    extra = typeof rawExtra === 'string' ? JSON.parse(rawExtra) : (rawExtra || {});
  } catch (e) { console.error("Failed to parse extra_data", e); }

  const care = extra.care || {};
  const diagPoints = extra.diagnostic_points || [];

  const healthClass = r?.is_healthy !== false ? 'healthy' : 'diseased';
  const healthIcon  = r?.is_healthy !== false ? '✨' : '⚠️';
  const healthTitle = r?.is_healthy !== false ? 'Plant is Healthy' : 'Disease Detected';
  const healthSub   = r?.is_healthy !== false ? 'Everything looks good! Keep up the great care.' : `Detected: ${r?.disease_name || 'Unknown Disease'}`;

  // Use the local preview if the image URL is missing or failed (common when Cloudinary isn't setup)
  const currentPreview = document.getElementById('preview-img').src;
  const imageSrc = (scan.image_url && scan.image_url.startsWith('http')) ? scan.image_url : (currentPreview || lastLocalImage);

  document.getElementById('result-content').innerHTML = `
    <div class="result-layout">
      <!-- Hero Section with AI Animation -->
      <div class="result-hero glass-card" style="border:none; background: #0a0a0a;">
        <div class="scan-container">
          <div class="hero-glow"></div>
          <div class="ai-scan-line"></div>
          <img class="result-hero-img scan-image-fade" src="${imageSrc}" alt="scanned plant" style="object-fit: cover; width: 100%; height: 100%;" />
        </div>
        <div class="result-hero-overlay">
          <div class="result-hero-info">
            <h2>${r?.identified_plant_name || 'Unknown Plant'}</h2>
            <p>${r?.identified_scientific_name || ''}</p>
          </div>
          <div class="badge badge-lg" style="background:rgba(255,255,255,0.2);backdrop-filter:blur(10px)">
            ${pct(r?.plant_confidence)} Match
          </div>
        </div>
      </div>

      <!-- Health Status Banner -->
      <div class="health-banner ${healthClass}">
        <div class="health-banner-icon">${healthIcon}</div>
        <div class="health-banner-text">
          <h3>${healthTitle}</h3>
          <p>${healthSub}</p>
        </div>
        <div style="margin-left:auto">
          <span class="badge ${healthClass === 'healthy' ? 'badge-success' : 'badge-error'}">${r?.disease_severity || 'Normal'}</span>
        </div>
      </div>

      <div class="result-grid">
        <!-- Identification Card -->
        <div class="res-card">
          <div class="res-card-title"><span>🌿</span> Identification</div>
          <div class="res-info-item">
            <span class="res-info-label">Species</span>
            <span class="res-info-value">${r?.identified_plant_name || 'N/A'}</span>
          </div>
          <div class="res-info-item">
            <span class="res-info-label">Scientific Name</span>
            <span class="res-info-value">${r?.identified_scientific_name || 'N/A'}</span>
          </div>
          <div class="res-info-item">
            <span class="res-info-label">Confidence Score</span>
            <span class="res-info-value">${pct(r?.plant_confidence)}</span>
          </div>
          ${scan.city ? `
          <div class="res-info-item">
            <span class="res-info-label">Location</span>
            <span class="res-info-value">${scan.city}${scan.region ? ', ' + scan.region : ''}</span>
          </div>` : ''}
        </div>

        <!-- Care Requirements Card -->
        <div class="res-card">
          <div class="res-card-title"><span>☀️</span> Care Requirements</div>
          <div class="care-grid">
            <div class="care-item">
              <div class="care-item-icon">💧</div>
              <div class="care-item-label">Water</div>
              <div class="care-item-val">${care.water?.level || 'Medium'}</div>
            </div>
            <div class="care-item">
              <div class="care-item-icon">🧴</div>
              <div class="care-item-label">Fertilizer</div>
              <div class="care-item-val">${care.fertilizer?.level || 'Medium'}</div>
            </div>
            <div class="care-item">
              <div class="care-item-icon">🔆</div>
              <div class="care-item-label">Sunlight</div>
              <div class="care-item-val">${care.sunlight || 'Partial'}</div>
            </div>
            <div class="care-item">
              <div class="care-item-icon">☁️</div>
              <div class="care-item-label">Humidity</div>
              <div class="care-item-val">${care.humidity || 'Normal'}</div>
            </div>
          </div>
        </div>

        <!-- Health & Disease Details (If any) -->
        ${r?.is_healthy === false ? `
        <div class="res-card">
          <div class="res-card-title"><span>🔬</span> Disease Analysis</div>
          <div class="res-info-item">
            <span class="res-info-label">Diagnosis</span>
            <span class="res-info-value">${r.disease_name}</span>
          </div>
          <div class="res-info-item">
            <span class="res-info-label">Certainty</span>
            <span class="res-info-value">${pct(r.disease_confidence)}</span>
          </div>
          <div class="res-info-item">
            <span class="res-info-label">Severity</span>
            <span class="res-info-value" style="color:var(--error)">${r.disease_severity}</span>
          </div>
          <div class="mt-4">
            <div class="res-info-label mb-2">Description & Cause</div>
            <p style="font-size:0.85rem;line-height:1.5;color:var(--text-secondary);margin-bottom:12px">${r.disease_description || r.disease_cause || 'No detailed description available.'}</p>
            
            ${(extra.remedies || []).length ? `
              <div class="res-info-label mb-2" style="color:var(--accent)">Steps to Fix</div>
              <ul style="font-size:0.85rem;padding-left:18px;color:var(--text-primary);margin-bottom:12px">
                ${(extra.remedies || []).map(step => `<li>${step}</li>`).join('')}
              </ul>
            ` : ''}

            ${(extra.prevention || []).length ? `
              <div class="res-info-label mb-2" style="color:var(--warning)">Prevention</div>
              <p style="font-size:0.85rem;line-height:1.5;color:var(--text-secondary)">${extra.prevention.join(', ')}</p>
            ` : ''}
          </div>
        </div>
        ` : ''}

        <!-- Diagnostic Points (Visual AI Insight) -->
        ${diagPoints.length ? `
        <div class="res-card">
          <div class="res-card-title"><span>🎯</span> AI Diagnostic Points</div>
          <div class="diag-point-list">
            ${diagPoints.map(p => `
              <div class="diag-point-item">
                <div class="diag-point-title">${p.label}</div>
                <div class="diag-point-desc">${p.detail}</div>
              </div>
            `).join('')}
          </div>
        </div>
        ` : ''}

        <!-- Care Advice Card -->
        <div class="res-card">
          <div class="res-card-title"><span>💡</span> Caring Suggestions</div>
          <div class="diag-point-list">
            ${(extra.care_advice || []).map(tip => `
              <div class="diag-point-item" style="border-left-color:var(--success)">
                <div class="diag-point-desc" style="color:var(--text-primary); font-weight:500">${tip}</div>
              </div>
            `).join('')}
            ${(!extra.care_advice || extra.care_advice.length === 0) ? `
              <div class="text-muted text-sm">No specific tips available for this species.</div>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div style="display:flex;gap:12px;margin-top:8px;flex-wrap:wrap">
        <a href="scan-detail.html?id=${scan.id}" class="btn-secondary" style="height:44px;display:flex;align-items:center">🔍 Full Diagnostic Report</a>
      </div>
    </div>
  `;

  // Show / hide the dedicated save-plant section
  const saveSection = document.getElementById('save-plant-section');
  if (saveSection) {
    if (r?.identified_plant_name) {
      saveSection.classList.remove('hidden');
    } else {
      saveSection.classList.add('hidden');
    }
  }
}

async function loadTreatment(scanId) {
  const section = document.getElementById('treatment-section');
  const content = document.getElementById('treatment-content');
  try {
    const res  = await TreatmentAPI.getByScan(scanId);
    const plan = res?.data || res;
    if (!plan) return;
    section.classList.remove('hidden');
    const steps = plan.steps || plan.treatment_steps || [];
    content.innerHTML = `
      <div class="treatment-card">
        <div class="treatment-header">
          <div class="treatment-icon">💊</div>
          <div>
            <div style="font-weight:800;font-size:1.1rem;letter-spacing:-0.3px">${plan.disease_name} Treatment</div>
            <div style="font-size:0.85rem;color:var(--text-muted);margin-top:4px">
              <span style="color:var(--accent)">${plan.plant_name}</span> · ${plan.severity || 'Medium'} severity · ${plan.total_duration_weeks || '?'} weeks
            </div>
          </div>
        </div>
        
        ${plan.overview ? `
        <div style="padding:20px 24px;background:rgba(255,255,255,0.02);border-bottom:1px solid var(--border)">
          <div style="font-size:0.7rem;text-transform:uppercase;color:var(--text-muted);font-weight:700;margin-bottom:8px">Clinical Overview</div>
          <p style="font-size:0.88rem;line-height:1.6;color:var(--text-secondary)">${plan.overview}</p>
        </div>` : ''}

        ${steps.length ? `
        <div class="treatment-steps" style="padding:24px">
          <div style="font-size:0.7rem;text-transform:uppercase;color:var(--text-muted);font-weight:700;margin-bottom:20px">Step-by-Step Recovery Plan</div>
          <div class="timeline">
            ${steps.map(s => `
              <div class="step-item" style="border-bottom:none;padding-bottom:24px;position:relative">
                <div class="step-week" style="background:var(--accent);color:var(--bg-primary);border:none;min-width:70px">Week ${s.week_number}</div>
                <div class="step-body" style="padding-left:10px">
                  <div class="step-title" style="font-size:1rem;color:var(--text-primary)">${s.title}</div>
                  ${s.description ? `<div class="step-desc" style="font-size:0.85rem;margin-top:6px">${s.description}</div>` : ''}
                  <div class="step-meta" style="margin-top:12px">
                    ${s.dosage    ? `<span class="badge" style="background:rgba(255,255,255,0.05);font-size:0.7rem">💧 ${s.dosage}</span>` : ''}
                    ${s.frequency ? `<span class="badge" style="background:rgba(255,255,255,0.05);font-size:0.7rem">🔁 ${s.frequency}</span>` : ''}
                    ${s.timing    ? `<span class="badge" style="background:rgba(255,255,255,0.05);font-size:0.7rem">⏰ ${s.timing}</span>` : ''}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>` : ''}
      </div>
    `;
  } catch (_) {}
}

async function savePlantFromScan() {
  if (!scanResult?.result?.identified_plant_name) return;
  setLoading('save-plant-btn', true);
  try {
    await MyPlantsAPI.save({
      plant_name: scanResult.result.identified_plant_name,
      image_url:  scanResult.image_url,
      scan_id:    scanResult.id,
    });
    showToast('Plant saved to your collection! 🪴', 'success');
    const btn = document.getElementById('save-plant-btn');
    if (btn) {
      btn.disabled = true;
      const t = btn.querySelector('.btn-text');
      if (t) t.textContent = '✅ Saved!';
    }
  } catch (err) {
    showToast(err.message || 'Failed to save plant.', 'error');
    setLoading('save-plant-btn', false);
  }
}

function resetScan() {
  selectedFile = null; lastLocalImage = null; scanResult = null; geoLat = null; geoLng = null;
  document.getElementById('file-input').value = '';
  document.getElementById('preview-img').src  = '';
  document.getElementById('preview-name').textContent = '';
  document.getElementById('upload-placeholder').classList.remove('hidden');
  document.getElementById('preview-section').classList.add('hidden');
  document.getElementById('scan-btn').disabled = true;
  document.getElementById('upload-section').classList.remove('hidden');
  document.getElementById('result-section').classList.add('hidden');
  document.getElementById('treatment-section').classList.add('hidden');
  document.getElementById('scan-error').classList.add('hidden');
  document.getElementById('geo-status').textContent = '';
  document.getElementById('geo-btn').textContent = '📍 Get Location';
  document.getElementById('geo-btn').disabled = false;
  // Reset the save-plant section
  const saveSection = document.getElementById('save-plant-section');
  if (saveSection) saveSection.classList.add('hidden');
  const saveBtn = document.getElementById('save-plant-btn');
  if (saveBtn) { saveBtn.disabled = false; const t = saveBtn.querySelector('.btn-text'); if (t) t.textContent = '🪴 Save to My Plants'; }
}
