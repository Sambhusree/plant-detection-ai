if (!Auth.requireAuth()) throw new Error('Unauthenticated');

document.addEventListener('DOMContentLoaded', () => {
  initSidebar(); loadSidebarUser(); setNavActive('profile');
  loadProfile(); loadPreferences();
});

function togglePassword(id, btn) {
  const inp = document.getElementById(id);
  inp.type  = inp.type === 'password' ? 'text' : 'password';
  btn.textContent = inp.type === 'password' ? '👁️' : '🙈';
}

async function loadProfile() {
  try {
    const res  = await UserAPI.getProfile();
    const user = res?.data || res;
    Auth.setUser(user);
    loadSidebarUser();

    // Hero
    const av = document.getElementById('profile-avatar');
    if (user.avatar_url) av.innerHTML = `<img src="${user.avatar_url}" alt="avatar" />`;
    else av.textContent = (user.full_name || user.username || 'U')[0].toUpperCase();
    document.getElementById('profile-name').textContent  = user.full_name || user.username;
    document.getElementById('profile-email').textContent = user.email;

    const badges = [];
    if (user.is_verified) badges.push('<span class="badge badge-green">✓ Verified</span>');
    if (user.city)        badges.push(`<span class="badge badge-blue">📍 ${user.city}${user.country ? ', '+user.country : ''}</span>`);
    badges.push(`<span class="badge badge-gray">Joined ${formatDate(user.created_at)}</span>`);
    document.getElementById('profile-badges').innerHTML = badges.join('');

    // Fill edit form
    if (user.full_name) document.getElementById('edit-fullname').value = user.full_name;
    if (user.phone)     document.getElementById('edit-phone').value    = user.phone;
    if (user.avatar_url) document.getElementById('edit-avatar').value  = user.avatar_url;

    // Location info
    if (user.city || user.region) {
      document.getElementById('loc-info').textContent =
        `Current: ${[user.city, user.region, user.country].filter(Boolean).join(', ')}`;
    }
  } catch (err) { showToast(err.message || 'Failed to load profile.', 'error'); }
}

async function loadPreferences() {
  try {
    const res  = await UserAPI.getPreferences();
    const pref = res?.data || res;
    if (!pref) return;
    if (pref.plant_environment) document.getElementById('pref-env').value  = pref.plant_environment;
    if (pref.experience_level)  document.getElementById('pref-exp').value  = pref.experience_level;
    if (pref.soil_type)         document.getElementById('pref-soil').value = pref.soil_type;
    document.getElementById('pref-pets').checked     = !!pref.has_pets;
    document.getElementById('pref-children').checked = !!pref.has_children;
    document.getElementById('pref-notif').checked    = pref.notification_enabled !== false;
  } catch (_) {}
}

async function handleUpdateProfile(e) {
  e.preventDefault();
  document.getElementById('profile-error').classList.add('hidden');
  document.getElementById('profile-success').classList.add('hidden');
  setLoading('profile-btn', true);
  const payload = {
    full_name:  document.getElementById('edit-fullname').value.trim() || undefined,
    phone:      document.getElementById('edit-phone').value.trim()    || undefined,
    avatar_url: document.getElementById('edit-avatar').value.trim()   || undefined,
  };
  try {
    await UserAPI.updateProfile(payload);
    document.getElementById('profile-success').textContent = '✅ Profile updated!';
    document.getElementById('profile-success').classList.remove('hidden');
    loadProfile();
  } catch (err) {
    document.getElementById('profile-error').textContent = err.message || 'Update failed.';
    document.getElementById('profile-error').classList.remove('hidden');
  } finally { setLoading('profile-btn', false); }
}

async function handleUpdatePrefs(e) {
  e.preventDefault();
  document.getElementById('prefs-error').classList.add('hidden');
  document.getElementById('prefs-success').classList.add('hidden');
  setLoading('prefs-btn', true);
  const payload = {
    plant_environment:    document.getElementById('pref-env').value  || undefined,
    experience_level:     document.getElementById('pref-exp').value  || undefined,
    soil_type:            document.getElementById('pref-soil').value || undefined,
    has_pets:             document.getElementById('pref-pets').checked,
    has_children:         document.getElementById('pref-children').checked,
    notification_enabled: document.getElementById('pref-notif').checked,
  };
  try {
    await UserAPI.updatePreferences(payload);
    document.getElementById('prefs-success').textContent = '✅ Preferences saved!';
    document.getElementById('prefs-success').classList.remove('hidden');
  } catch (err) {
    document.getElementById('prefs-error').textContent = err.message || 'Failed to save preferences.';
    document.getElementById('prefs-error').classList.remove('hidden');
  } finally { setLoading('prefs-btn', false); }
}

async function handleChangePassword(e) {
  e.preventDefault();
  document.getElementById('pass-error').classList.add('hidden');
  document.getElementById('pass-success').classList.add('hidden');
  setLoading('pass-btn', true);
  try {
    await AuthAPI.changePassword({
      current_password: document.getElementById('curr-pass').value,
      new_password:     document.getElementById('new-pass').value,
    });
    document.getElementById('pass-success').textContent = '✅ Password changed!';
    document.getElementById('pass-success').classList.remove('hidden');
    e.target.reset();
  } catch (err) {
    document.getElementById('pass-error').textContent = err.message || 'Password change failed.';
    document.getElementById('pass-error').classList.remove('hidden');
  } finally { setLoading('pass-btn', false); }
}

async function updateLocation() {
  const errEl = document.getElementById('loc-error');
  const sucEl = document.getElementById('loc-success');
  errEl.classList.add('hidden'); sucEl.classList.add('hidden');

  if (!navigator.geolocation) {
    errEl.textContent = 'Geolocation not supported.';
    errEl.classList.remove('hidden');
    return;
  }

  const btn = document.getElementById('loc-btn');
  btn.disabled = true;

  navigator.geolocation.getCurrentPosition(async pos => {
    try {
      await UserAPI.updateLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      sucEl.textContent = `✅ Location updated: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
      sucEl.classList.remove('hidden');
      loadProfile();
    } catch (err) {
      errEl.textContent = err.message || 'Failed to update location.';
      errEl.classList.remove('hidden');
    } finally { btn.disabled = false; }
  }, () => {
    errEl.textContent = 'Could not retrieve location.';
    errEl.classList.remove('hidden');
    btn.disabled = false;
  });
}

function confirmLogout() {
  if (confirm('Are you sure you want to sign out?')) logout();
}
