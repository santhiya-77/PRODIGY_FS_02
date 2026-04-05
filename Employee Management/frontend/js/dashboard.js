// ── Auth guard ────────────────────────────────────────────
if (!localStorage.getItem('ems_token')) {
  window.location.href = 'login.html';
}

const user = JSON.parse(localStorage.getItem('ems_user') || '{}');
if (document.getElementById('adminName')) {
  document.getElementById('adminName').textContent = user.name || 'Admin';
}

// ── Logout ────────────────────────────────────────────────
function logout() {
  localStorage.removeItem('ems_token');
  localStorage.removeItem('ems_user');
  window.location.href = 'login.html';
}

// ── Section switching ─────────────────────────────────────
function showSection(name) {
  ['dashboard', 'employees', 'addEmployee'].forEach(s => {
    document.getElementById(`${s}Section`).style.display = 'none';
    document.getElementById(`nav-${s}`)?.classList.remove('active');
  });
  document.getElementById(`${name}Section`).style.display = 'block';
  document.getElementById(`nav-${name}`)?.classList.add('active');

  const titles = { dashboard: 'Dashboard', employees: 'Employees', addEmployee: 'Add Employee' };
  document.getElementById('pageTitle').textContent = titles[name] || '';

  if (name === 'employees')   { currentPage = 1; renderEmployeeTable(); }
  if (name === 'dashboard')   { loadStats(); loadRecentEmployees(); }
  if (name === 'addEmployee') { resetForm(); }
}

// ── Stats ─────────────────────────────────────────────────
function loadStats() {
  const all = JSON.parse(localStorage.getItem('ems_employees') || '[]');
  document.getElementById('totalEmployees').textContent    = all.length;
  document.getElementById('activeEmployees').textContent   = all.filter(e => e.status === 'Active').length;
  document.getElementById('onLeaveEmployees').textContent  = all.filter(e => e.status === 'On Leave').length;
  document.getElementById('inactiveEmployees').textContent = all.filter(e => e.status === 'Inactive').length;
}

// ── Recent employees on dashboard ────────────────────────
function loadRecentEmployees() {
  const all    = JSON.parse(localStorage.getItem('ems_employees') || '[]');
  const recent = all.slice().reverse().slice(0, 5);
  const tbody  = document.getElementById('recentTableBody');

  if (!recent.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:20px;color:#888;">No employees yet — add one!</td></tr>`;
    return;
  }
  tbody.innerHTML = recent.map(emp => `
    <tr>
      <td>${emp.employeeId}</td>
      <td>${emp.firstName} ${emp.lastName}</td>
      <td>${emp.department}</td>
      <td>${emp.position}</td>
      <td><span class="badge badge-${emp.status.toLowerCase().replace(' ','')}">${emp.status}</span></td>
    </tr>
  `).join('');
}

// ── Seed demo employees if empty ─────────────────────────
function seedDemoData() {
  if (localStorage.getItem('ems_employees')) return;
  const demo = [
    { id:'e1', employeeId:'EMP0001', firstName:'Ravi',   lastName:'Kumar',  email:'ravi@company.com',   phone:'9876543210', department:'Engineering', position:'Senior Developer', salary:85000,  joiningDate:'2022-03-15', status:'Active',   address:'Chennai, TN', createdAt: new Date().toISOString() },
    { id:'e2', employeeId:'EMP0002', firstName:'Priya',  lastName:'Sharma', email:'priya@company.com',  phone:'9123456780', department:'HR',          position:'HR Manager',      salary:65000,  joiningDate:'2021-07-01', status:'Active',   address:'Bangalore, KA', createdAt: new Date().toISOString() },
    { id:'e3', employeeId:'EMP0003', firstName:'Arjun',  lastName:'Nair',   email:'arjun@company.com',  phone:'9988776655', department:'Finance',     position:'Accountant',      salary:55000,  joiningDate:'2023-01-10', status:'On Leave', address:'Kochi, KL', createdAt: new Date().toISOString() },
    { id:'e4', employeeId:'EMP0004', firstName:'Sneha',  lastName:'Patel',  email:'sneha@company.com',  phone:'9012345678', department:'Marketing',   position:'Marketing Lead',  salary:70000,  joiningDate:'2020-11-20', status:'Active',   address:'Mumbai, MH', createdAt: new Date().toISOString() },
    { id:'e5', employeeId:'EMP0005', firstName:'Vikram', lastName:'Singh',  email:'vikram@company.com', phone:'9765432109', department:'IT',          position:'IT Support',      salary:45000,  joiningDate:'2023-06-05', status:'Inactive', address:'Delhi, DL', createdAt: new Date().toISOString() },
  ];
  localStorage.setItem('ems_employees', JSON.stringify(demo));
}

// ── Init ──────────────────────────────────────────────────
seedDemoData();
loadStats();
loadRecentEmployees();