if (!Auth.requireAuth()) throw new Error('Unauthenticated');

document.addEventListener('DOMContentLoaded', () => {
  initSidebar(); loadSidebarUser(); setNavActive('treatments');
  loadTreatments();
});

async function loadTreatments() {
  const el = document.getElementById('treatments-list');
  try {
    const res      = await TreatmentAPI.getAll();
    const treats   = res?.data || res || [];
    if (!Array.isArray(treats) || !treats.length) {
      el.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">💊</div>
        <div class="empty-state-title">No treatment plans yet</div>
        <div class="empty-state-text">Treatment plans are generated automatically when a disease is detected in a scan.</div>
        <a href="scan.html" class="btn-primary">Scan a Plant</a>
      </div>`;
      return;
    }
    el.innerHTML = treats.map(plan => renderPlan(plan)).join('');
  } catch (err) {
    el.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

function renderPlan(plan) {
  const severityClass = { mild:'badge-yellow', moderate:'badge-orange', severe:'badge-red', critical:'badge-red' };
  const steps = plan.steps || plan.treatment_steps || [];
  return `
  <div class="treatment-card" style="margin-bottom:20px">
    <div class="treatment-header">
      <div class="treatment-icon">🌿</div>
      <div style="flex:1">
        <div style="font-size:1.05rem;font-weight:700;margin-bottom:4px">${plan.disease_name}</div>
        <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:8px">on ${plan.plant_name}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          ${plan.severity ? `<span class="badge ${severityClass[plan.severity]||'badge-gray'}">${plan.severity}</span>` : ''}
          ${plan.total_duration_weeks ? `<span class="badge badge-blue">⏱ ${plan.total_duration_weeks} weeks</span>` : ''}
          <span style="font-size:0.75rem;color:var(--text-muted);margin-left:auto">${formatDate(plan.created_at)}</span>
        </div>
        ${plan.overview ? `<div style="margin-top:10px;font-size:0.85rem;color:var(--text-secondary);line-height:1.6">${plan.overview}</div>` : ''}
      </div>
    </div>
    ${steps.length ? `
    <div class="treatment-steps">
      ${steps.map(s => `
        <div class="step-item">
          <div class="step-week">Week ${s.week_number}</div>
          <div class="step-body">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <div class="step-title">${s.title}</div>
              ${s.priority ? `<span class="badge ${s.priority==='high'?'badge-red':s.priority==='low'?'badge-gray':'badge-yellow'}">${s.priority}</span>` : ''}
            </div>
            ${s.description ? `<div class="step-desc">${s.description}</div>` : ''}
            <div class="step-meta">
              ${s.dosage             ? `<span class="step-meta-item">💧 ${s.dosage}</span>` : ''}
              ${s.frequency          ? `<span class="step-meta-item">🔁 ${s.frequency}</span>` : ''}
              ${s.timing             ? `<span class="step-meta-item">⏰ ${s.timing}</span>` : ''}
              ${s.application_method ? `<span class="step-meta-item">🧴 ${s.application_method}</span>` : ''}
            </div>
          </div>
        </div>
      `).join('')}
    </div>` : ''}
    ${plan.environmental_adjustments ? `
    <div style="padding:16px 20px;border-top:1px solid var(--border);background:rgba(52,211,153,0.03)">
      <div style="font-size:0.8rem;font-weight:600;color:var(--accent);margin-bottom:6px">🌡️ Environmental Adjustments</div>
      <div style="font-size:0.82rem;color:var(--text-secondary);line-height:1.6">${plan.environmental_adjustments}</div>
    </div>` : ''}
    ${plan.signs_of_recovery ? `
    <div style="padding:16px 20px;border-top:1px solid var(--border);background:rgba(74,222,128,0.03)">
      <div style="font-size:0.8rem;font-weight:600;color:var(--success);margin-bottom:6px">✅ Signs of Recovery</div>
      <div style="font-size:0.82rem;color:var(--text-secondary);line-height:1.6">${plan.signs_of_recovery}</div>
    </div>` : ''}
    ${plan.escalation_triggers ? `
    <div style="padding:16px 20px;border-top:1px solid var(--border);background:rgba(248,113,113,0.03)">
      <div style="font-size:0.8rem;font-weight:600;color:var(--danger);margin-bottom:6px">🚨 Escalation Triggers</div>
      <div style="font-size:0.82rem;color:var(--text-secondary);line-height:1.6">${plan.escalation_triggers}</div>
    </div>` : ''}
    <div style="padding:14px 20px;border-top:1px solid var(--border);display:flex;gap:10px">
      <a href="scan-detail.html?id=${plan.scan_id}" class="btn-secondary" style="font-size:0.82rem;padding:8px 14px">🔬 View Scan</a>
    </div>
  </div>`;
}
