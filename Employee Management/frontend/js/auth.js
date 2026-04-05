// ── Seed a default admin account if none exists ──
function seedAdmin() {
  const users = JSON.parse(localStorage.getItem('ems_users') || '[]');
  if (!users.find(u => u.email === 'admin@ems.com')) {
    users.push({ id: 'u1', name: 'Admin', email: 'admin@ems.com', password: 'admin123', role: 'admin' });
    localStorage.setItem('ems_users', JSON.stringify(users));
  }
}
seedAdmin();

// Redirect if already logged in
if (localStorage.getItem('ems_token')) {
  window.location.href = 'dashboard.html';
}

function switchTab(tab) {
  document.getElementById('loginForm').style.display    = tab === 'login'    ? 'block' : 'none';
  document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', (tab === 'login' && i === 0) || (tab === 'register' && i === 1));
  });
}

function handleLogin() {
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl    = document.getElementById('loginError');
  errEl.textContent = '';

  if (!email || !password) { errEl.textContent = 'Please fill in all fields.'; return; }

  const users = JSON.parse(localStorage.getItem('ems_users') || '[]');
  const user  = users.find(u => u.email === email && u.password === password);

  if (!user) { errEl.textContent = 'Invalid email or password.'; return; }

  // Create a simple token (email + timestamp encoded)
  const token = btoa(`${user.id}:${Date.now()}`);
  localStorage.setItem('ems_token', token);
  localStorage.setItem('ems_user', JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role }));
  window.location.href = 'dashboard.html';
}

function handleRegister() {
  const name     = document.getElementById('regName').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const errEl    = document.getElementById('registerError');
  const sucEl    = document.getElementById('registerSuccess');
  errEl.textContent = '';
  sucEl.textContent = '';

  if (!name || !email || !password) { errEl.textContent = 'Please fill in all fields.'; return; }
  if (password.length < 6)          { errEl.textContent = 'Password must be at least 6 characters.'; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)){ errEl.textContent = 'Please enter a valid email.'; return; }

  const users = JSON.parse(localStorage.getItem('ems_users') || '[]');
  if (users.find(u => u.email === email)) { errEl.textContent = 'Email already registered.'; return; }

  const newUser = { id: 'u' + Date.now(), name, email, password, role: 'admin' };
  users.push(newUser);
  localStorage.setItem('ems_users', JSON.stringify(users));

  sucEl.textContent = 'Registered successfully! Redirecting to login...';
  setTimeout(() => switchTab('login'), 1500);
}