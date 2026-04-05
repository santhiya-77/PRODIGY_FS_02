// ── Helpers ──────────────────────────────────────────────
function getEmployees() {
  return JSON.parse(localStorage.getItem('ems_employees') || '[]');
}
function saveEmployees(list) {
  localStorage.setItem('ems_employees', JSON.stringify(list));
}
function generateId() {
  const list = getEmployees();
  const num  = list.length + 1;
  return 'EMP' + String(num).padStart(4, '0');
}

// ── Pagination state ──────────────────────────────────────
let currentPage = 1;
const PAGE_SIZE  = 8;

// ── Render employee table with filters ───────────────────
function renderEmployeeTable() {
  const search     = (document.getElementById('searchInput')?.value || '').toLowerCase();
  const department = document.getElementById('departmentFilter')?.value || '';
  const status     = document.getElementById('statusFilter')?.value || '';

  let list = getEmployees();

  if (search)     list = list.filter(e =>
    e.firstName.toLowerCase().includes(search) ||
    e.lastName.toLowerCase().includes(search)  ||
    e.email.toLowerCase().includes(search)     ||
    e.employeeId.toLowerCase().includes(search)
  );
  if (department) list = list.filter(e => e.department === department);
  if (status)     list = list.filter(e => e.status === status);

  // Sort newest first
  list = list.slice().reverse();

  const totalPages = Math.ceil(list.length / PAGE_SIZE) || 1;
  if (currentPage > totalPages) currentPage = 1;

  const paged = list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const tbody = document.getElementById('employeeTableBody');

  if (!paged.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:#888;">No employees found</td></tr>`;
  } else {
    tbody.innerHTML = paged.map(emp => `
      <tr>
        <td>${emp.employeeId}</td>
        <td>${emp.firstName} ${emp.lastName}</td>
        <td>${emp.email}</td>
        <td>${emp.department}</td>
        <td>${emp.position}</td>
        <td><span class="badge badge-${emp.status.toLowerCase().replace(' ','')}">${emp.status}</span></td>
        <td style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-info"    onclick="viewEmployee('${emp.id}')">View</button>
          <button class="btn btn-sm btn-warning" onclick="editEmployee('${emp.id}')">Edit</button>
          <button class="btn btn-sm btn-danger"  onclick="deleteEmployee('${emp.id}')">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const pag = document.getElementById('pagination');
  if (totalPages <= 1) { pag.innerHTML = ''; return; }
  let html = '';
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goPage(${i})">${i}</button>`;
  }
  pag.innerHTML = html;
}

function goPage(p) { currentPage = p; renderEmployeeTable(); }

function searchEmployees() {
  currentPage = 1;
  clearTimeout(window._st);
  window._st = setTimeout(renderEmployeeTable, 300);
}

// ── View ──────────────────────────────────────────────────
function viewEmployee(id) {
  const emp = getEmployees().find(e => e.id === id);
  if (!emp) return;
  document.getElementById('modalBody').innerHTML = `
    <div class="detail-item"><label>Employee ID</label><p>${emp.employeeId}</p></div>
    <div class="detail-item"><label>Full Name</label><p>${emp.firstName} ${emp.lastName}</p></div>
    <div class="detail-item"><label>Email</label><p>${emp.email}</p></div>
    <div class="detail-item"><label>Phone</label><p>${emp.phone}</p></div>
    <div class="detail-item"><label>Department</label><p>${emp.department}</p></div>
    <div class="detail-item"><label>Position</label><p>${emp.position}</p></div>
    <div class="detail-item"><label>Salary</label><p>₹${Number(emp.salary).toLocaleString()}</p></div>
    <div class="detail-item"><label>Joining Date</label><p>${new Date(emp.joiningDate).toLocaleDateString('en-IN')}</p></div>
    <div class="detail-item"><label>Status</label><p>${emp.status}</p></div>
    <div class="detail-item"><label>Address</label><p>${emp.address || 'N/A'}</p></div>
  `;
  document.getElementById('viewModal').style.display = 'flex';
}

function closeModal() { document.getElementById('viewModal').style.display = 'none'; }
function closeModalOutside(e) { if (e.target.id === 'viewModal') closeModal(); }

// ── Edit ──────────────────────────────────────────────────
function editEmployee(id) {
  const emp = getEmployees().find(e => e.id === id);
  if (!emp) return;
  showSection('addEmployee');
  document.getElementById('formTitle').textContent       = 'Edit Employee';
  document.getElementById('editEmployeeId').value        = emp.id;
  document.getElementById('firstName').value             = emp.firstName;
  document.getElementById('lastName').value              = emp.lastName;
  document.getElementById('empEmail').value              = emp.email;
  document.getElementById('phone').value                 = emp.phone;
  document.getElementById('department').value            = emp.department;
  document.getElementById('position').value              = emp.position;
  document.getElementById('salary').value                = emp.salary;
  document.getElementById('joiningDate').value           = emp.joiningDate;
  document.getElementById('empStatus').value             = emp.status;
  document.getElementById('address').value               = emp.address || '';
  document.getElementById('formError').textContent       = '';
  document.getElementById('formSuccess').textContent     = '';
}

// ── Save (Add / Update) ───────────────────────────────────
function saveEmployee() {
  const editId   = document.getElementById('editEmployeeId').value;
  const errEl    = document.getElementById('formError');
  const sucEl    = document.getElementById('formSuccess');
  errEl.textContent = '';
  sucEl.textContent = '';

  const firstName   = document.getElementById('firstName').value.trim();
  const lastName    = document.getElementById('lastName').value.trim();
  const email       = document.getElementById('empEmail').value.trim();
  const phone       = document.getElementById('phone').value.trim();
  const department  = document.getElementById('department').value;
  const position    = document.getElementById('position').value.trim();
  const salary      = document.getElementById('salary').value;
  const joiningDate = document.getElementById('joiningDate').value;
  const status      = document.getElementById('empStatus').value;
  const address     = document.getElementById('address').value.trim();

  // Validation
  if (!firstName || !lastName || !email || !phone || !department || !position || !salary || !joiningDate) {
    errEl.textContent = 'Please fill in all required fields.'; return;
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    errEl.textContent = 'Please enter a valid email.'; return;
  }
  if (!/^\d{10}$/.test(phone)) {
    errEl.textContent = 'Phone must be exactly 10 digits.'; return;
  }
  if (Number(salary) < 0) {
    errEl.textContent = 'Salary cannot be negative.'; return;
  }

  let list = getEmployees();

  // Check duplicate email (exclude self when editing)
  const duplicate = list.find(e => e.email === email && e.id !== editId);
  if (duplicate) { errEl.textContent = 'This email is already assigned to another employee.'; return; }

  if (editId) {
    // Update
    const idx = list.findIndex(e => e.id === editId);
    if (idx > -1) {
      list[idx] = { ...list[idx], firstName, lastName, email, phone, department, position, salary, joiningDate, status, address };
    }
    saveEmployees(list);
    sucEl.textContent = '✅ Employee updated successfully!';
  } else {
    // Create
    const newEmp = {
      id: 'e' + Date.now(),
      employeeId: generateId(),
      firstName, lastName, email, phone, department,
      position, salary, joiningDate, status, address,
      createdAt: new Date().toISOString()
    };
    list.push(newEmp);
    saveEmployees(list);
    sucEl.textContent = '✅ Employee added successfully!';
  }

  setTimeout(() => { resetForm(); showSection('employees'); }, 1000);
}

// ── Delete ────────────────────────────────────────────────
function deleteEmployee(id) {
  if (!confirm('Are you sure you want to delete this employee?')) return;
  const list = getEmployees().filter(e => e.id !== id);
  saveEmployees(list);
  renderEmployeeTable();
  loadStats();
}

// ── Reset Form ────────────────────────────────────────────
function resetForm() {
  document.getElementById('editEmployeeId').value    = '';
  document.getElementById('formTitle').textContent   = 'Add New Employee';
  ['firstName','lastName','empEmail','phone','position','salary','joiningDate','address']
    .forEach(id => document.getElementById(id).value = '');
  document.getElementById('department').value        = '';
  document.getElementById('empStatus').value         = 'Active';
  document.getElementById('formError').textContent   = '';
  document.getElementById('formSuccess').textContent = '';
}