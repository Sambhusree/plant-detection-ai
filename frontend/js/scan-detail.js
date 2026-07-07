if (!Auth.requireAuth()) throw new Error('Unauthenticated');

const scanId = new URLSearchParams(location.search).get('id');

document.addEventListener('DOMContentLoaded', () => {
  initSidebar(); loadSidebarUser(); setNavActive('history');
  if (!scanId) { document.getElementById('scan-detail-content').innerHTML = '<div class="alert alert-error">No scan ID provided.</div>'; return; }
  loadScanDetail();
});

async function loadScanDetail() {
  const el = document.getElementById('scan-detail-content');
  try {
    const res  = await ScanAPI.detail(scanId);
    const scan = res?.data || res;
    renderScan(scan, el);
    if (scan?.result && scan.result.is_healthy === false) loadTreatment(scanId);
  } catch (err) {
    el.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

function renderScan(scan, el) {
  const r = scan?.result;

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

  const imageSrc = (scan.image_url && scan.image_url !== 'upload_failed') ? scan.image_url : '';

  el.innerHTML = `
    <div class="result-layout">
      <!-- Hero Section -->
      <div class="result-hero glass-card" style="border:none; background: #0a0a0a;">
        <div class="scan-container">
          <div class="hero-glow"></div>
          ${imageSrc ? `<img class="result-hero-img scan-image-fade" src="${imageSrc}" alt="scanned plant" style="object-fit: cover; width: 100%; height: 100%;" />` : `
            <div class="result-hero-img" style="display:flex;align-items:center;justify-content:center;background:var(--bg-card);font-size:4rem">🌿</div>
          `}
        </div>
        <div class="result-hero-overlay">
          <div class="result-hero-info">
            <h2>${r?.identified_plant_name || 'Unknown Plant'}</h2>
            <p>${r?.identified_scientific_name || ''}</p>
          </div>
          <div style="text-align:right">
            <div class="badge badge-lg" style="background:rgba(255,255,255,0.2);backdrop-filter:blur(10px);margin-bottom:8px">
              ${pct(r?.plant_confidence)} Match
            </div>
            <div style="font-size:0.75rem;color:rgba(255,255,255,0.6)">Scanned on ${formatDate(scan.created_at)}</div>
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
        ${r?.identified_plant_name ? `<button class="btn-primary" onclick="saveToMyPlants('${r.identified_plant_name.replace(/'/g, "\\'")}','${scan.image_url||''}','${scan.id}')">🪴 Save to My Plants</button>` : ''}
        <a href="scan-history.html" class="btn-secondary">← Back to History</a>
      </div>

      <div id="treatment-section-detail" style="margin-top:32px"></div>
    </div>
  `;
}

async function loadTreatment(sid) {
  const el = document.getElementById('treatment-section-detail');
  if (!el) return;
  try {
    const res  = await TreatmentAPI.getByScan(sid);
    const plan = res?.data || res;
    if (!plan) return;
    const steps = plan.steps || plan.treatment_steps || [];
    el.innerHTML = `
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

        ${plan.signs_of_recovery || plan.escalation_triggers ? `
        <div style="padding:20px 24px;border-top:1px solid var(--border);display:grid;grid-template-columns:1fr 1fr;gap:20px">
          ${plan.signs_of_recovery ? `<div><div style="font-size:0.7rem;text-transform:uppercase;color:var(--success);font-weight:700;margin-bottom:6px">✅ Signs of Recovery</div><div style="font-size:0.82rem;color:var(--text-secondary)">${plan.signs_of_recovery}</div></div>` : ''}
          ${plan.escalation_triggers ? `<div><div style="font-size:0.7rem;text-transform:uppercase;color:var(--danger);font-weight:700;margin-bottom:6px">🚨 Escalation Triggers</div><div style="font-size:0.82rem;color:var(--text-secondary)">${plan.escalation_triggers}</div></div>` : ''}
        </div>` : ''}
      </div>
    `;
  } catch (_) {}
}

async function saveToMyPlants(plantName, imageUrl, sid) {
  try {
    await MyPlantsAPI.save({ plant_name: plantName, image_url: imageUrl || undefined, scan_id: sid });
    showToast('Plant saved! 🪴', 'success');
  } catch (err) { showToast(err.message || 'Failed to save.', 'error'); }
}
