// Redirect if already logged in
if (Auth.isLoggedIn()) window.location.href = 'dashboard.html';

function showTab(tab) {
  document.getElementById('form-login').classList.add('hidden');
  document.getElementById('form-register').classList.add('hidden');
  document.getElementById('form-forgot').classList.add('hidden');
  document.getElementById('tab-login').classList.remove('active');
  document.getElementById('tab-register').classList.remove('active');

  if (tab === 'login') {
    document.getElementById('form-login').classList.remove('hidden');
    document.getElementById('tab-login').classList.add('active');
  } else if (tab === 'register') {
    document.getElementById('form-register').classList.remove('hidden');
    document.getElementById('tab-register').classList.add('active');
  } else if (tab === 'forgot') {
    document.getElementById('form-forgot').classList.remove('hidden');
  }
}

function showForgotPassword(e) {
  e.preventDefault();
  showTab('forgot');
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁️';
  }
}

function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.classList.remove('hidden');
}
function hideError(id) {
  document.getElementById(id).classList.add('hidden');
}
function showSuccess(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.classList.remove('hidden');
}

async function handleLogin(e) {
  e.preventDefault();
  hideError('login-error');
  setLoading('login-btn', true);

  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const res  = await AuthAPI.login({ email, password });
    const data = res.data || res;
    
    // Fix: access_token and refresh_token are nested inside the 'tokens' object
    const tokens = data.tokens || data;
    Auth.setTokens(tokens.access_token, tokens.refresh_token);

    // Fetch and cache user profile
    const profile = await UserAPI.getProfile();
    Auth.setUser(profile.data || profile);

    showToast('Welcome back! 🌿', 'success');
    window.location.href = 'dashboard.html';
  } catch (err) {
    showError('login-error', err.message || 'Login failed. Please check your credentials.');
  } finally {
    setLoading('login-btn', false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  hideError('register-error');
  document.getElementById('register-success').classList.add('hidden');
  setLoading('register-btn', true);

  const payload = {
    email:     document.getElementById('reg-email').value.trim(),
    username:  document.getElementById('reg-username').value.trim(),
    password:  document.getElementById('reg-password').value,
    full_name: document.getElementById('reg-fullname').value.trim() || undefined,
    phone:     document.getElementById('reg-phone').value.trim()    || undefined,
  };

  try {
    await AuthAPI.register(payload);
    showSuccess('register-success', '🎉 Account created! Please sign in.');
    document.getElementById('register-form').reset();
    setTimeout(() => showTab('login'), 1800);
  } catch (err) {
    showError('register-error', err.message || 'Registration failed. Please try again.');
  } finally {
    setLoading('register-btn', false);
  }
}

async function handleForgotPassword(e) {
  e.preventDefault();
  hideError('forgot-error');
  document.getElementById('forgot-success').classList.add('hidden');

  const email = document.getElementById('forgot-email').value.trim();
  const btn   = e.submitter;
  if (btn) btn.disabled = true;

  try {
    await AuthAPI.forgotPassword(email);
    showSuccess('forgot-success', '📧 If that email exists, a reset link has been sent.');
  } catch (err) {
    showError('forgot-error', err.message || 'Something went wrong. Please try again.');
  } finally {
    if (btn) btn.disabled = false;
  }
}
