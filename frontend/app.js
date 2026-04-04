const API_URL = 'http://localhost:3000';

// State
let currentUser = null;
let currentToken = null;

// DOM Elements
const views = {
  track: document.getElementById('view-track'),
  auth: document.getElementById('view-auth'),
  dashboard: document.getElementById('view-dashboard')
};

const navItems = {
  track: document.getElementById('nav-track'),
  login: document.getElementById('nav-login'),
  dashboard: document.getElementById('nav-dashboard'),
  userMenu: document.getElementById('nav-user-menu')
};

// Modals
const modals = {
  create: document.getElementById('modal-create'),
  updateStatus: document.getElementById('modal-update-status'),
  assign: document.getElementById('modal-assign')
};

// Setup Event Listeners on Load
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  setupNav();
  setupAuthTabs();
  setupForms();
  setupModals();
});

// Navigation & Auth State
function switchView(viewName) {
  Object.values(views).forEach(v => v.classList.remove('active'));
  Object.values(navItems).forEach(n => n?.classList.remove('active'));
  
  if (views[viewName]) {
    views[viewName].classList.add('active');
  }
  
  const navKey = viewName === 'auth' ? 'login' : viewName;
  if (navKey && navItems[navKey]) {
    navItems[navKey].classList.add('active');
  }

  // Load dashboard data if opening dashboard
  if (viewName === 'dashboard') {
    loadDashboard();
  }
}

function setupNav() {
  navItems.track.addEventListener('click', (e) => { e.preventDefault(); switchView('track'); });
  navItems.login.addEventListener('click', (e) => { e.preventDefault(); switchView('auth'); });
  navItems.dashboard.addEventListener('click', (e) => { e.preventDefault(); switchView('dashboard'); });
  document.getElementById('user-greeting').addEventListener('click', (e) => { e.preventDefault(); switchView('dashboard'); });
  document.getElementById('btn-logout').addEventListener('click', logout);
}

function checkAuth() {
  const token = sessionStorage.getItem('courier_token');
  const userStr = sessionStorage.getItem('courier_user');
  
  if (token && userStr) {
    currentToken = token;
    currentUser = JSON.parse(userStr);
    
    // Update UI
    navItems.login.classList.add('hidden');
    navItems.dashboard.classList.remove('hidden');
    navItems.userMenu.classList.remove('hidden');
    document.getElementById('user-greeting').textContent = `${currentUser.name} (${currentUser.role})`;
    
    switchView('dashboard');
  } else {
    // Guest
    navItems.login.classList.remove('hidden');
    navItems.dashboard.classList.add('hidden');
    navItems.userMenu.classList.add('hidden');
    switchView('track');
  }
}

// Auth Tabs (Login/Signup toggle)
function setupAuthTabs() {
  const tabs = document.querySelectorAll('.auth-tab');
  const forms = {
    login: document.getElementById('form-login'),
    signup: document.getElementById('form-signup')
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      Object.values(forms).forEach(f => f.classList.remove('active'));
      
      tab.classList.add('active');
      forms[tab.dataset.target].classList.add('active');
    });
  });
}

// API Helpers
async function apiCall(endpoint, method = 'GET', body = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (currentToken) {
    headers['Authorization'] = `Bearer ${currentToken}`;
  }

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  try {
    const res = await fetch(`${API_URL}${endpoint}`, config);
    const data = await res.json();
    return data; // Even if false, we return data structure to let caller handle it.
  } catch (err) {
    console.error('API Error:', err);
    return { success: false, message: 'Network error. Make sure the server is running.' };
  }
}

// Form Handlers
function setupForms() {
  // Login
  document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.textContent = 'Signing in...';
    btn.disabled = true;

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const res = await apiCall('/auth/login', 'POST', { email, password });
    
    if (res.success) {
      handleAuthSuccess(res);
      showToast('Login successful!');
    } else {
      showToast(res.message, 'error');
    }
    
    btn.textContent = 'Sign In';
    btn.disabled = false;
  });

  // Signup
  document.getElementById('form-signup').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.textContent = 'Creating account...';
    btn.disabled = true;

    const body = {
      name: document.getElementById('signup-name').value,
      email: document.getElementById('signup-email').value,
      password: document.getElementById('signup-password').value,
      role: document.getElementById('signup-role').value
    };

    const res = await apiCall('/auth/signup', 'POST', body);
    
    if (res.success) {
      handleAuthSuccess(res);
      showToast('Account created successfully!');
    } else {
      showToast(res.message, 'error');
    }

    btn.textContent = 'Create Account';
    btn.disabled = false;
  });

  // Track Public
  document.getElementById('btn-track').addEventListener('click', async () => {
    const id = document.getElementById('track-id-input').value.trim();
    if (!id) return showToast('Please enter a tracking ID', 'error');

    const btn = document.getElementById('btn-track');
    btn.textContent = 'Tracking...';
    btn.disabled = true;

    const res = await apiCall(`/parcel/track/${id}`, 'GET');
    
    if (res.success) {
      displayTrackingResult(res.data);
    } else {
      showToast(res.message, 'error');
    }

    btn.textContent = 'Track Now';
    btn.disabled = false;
  });

  // Dashboard Refresh
  document.getElementById('btn-refresh-dash').addEventListener('click', loadDashboard);

  // Modal Forms
  document.getElementById('form-create-parcel').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      receiverName: document.getElementById('cp-name').value,
      receiverAddress: document.getElementById('cp-address').value
    };
    const res = await apiCall('/parcel/create', 'POST', body);
    if (res.success) {
      showToast('Parcel created successfully');
      hideModal('create');
      loadDashboard();
      e.target.reset();
    } else {
      showToast(res.message, 'error');
    }
  });

  document.getElementById('form-update-status').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('us-id').value;
    const body = { status: document.getElementById('us-status').value };
    
    const res = await apiCall(`/parcel/status/${id}`, 'PUT', body);
    if (res.success) {
      showToast('Status updated');
      hideModal('updateStatus');
      loadDashboard();
    } else {
      showToast(res.message, 'error');
    }
  });

  document.getElementById('form-assign-agent').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('aa-id').value;
    const body = { agentId: document.getElementById('aa-agent-id').value };
    
    const res = await apiCall(`/parcel/assign/${id}`, 'PUT', body);
    if (res.success) {
      showToast('Agent assigned');
      hideModal('assign');
      loadDashboard();
      e.target.reset();
    } else {
      showToast(res.message, 'error');
    }
  });

  // Password Visibility Toggle
  document.querySelectorAll('.btn-toggle-password').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="eye-off-icon"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';
      } else {
        input.type = 'password';
        btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="eye-icon"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
      }
    });
  });

}

function handleAuthSuccess(res) {
  sessionStorage.setItem('courier_token', res.token);
  sessionStorage.setItem('courier_user', JSON.stringify(res.data));
  checkAuth();
}

function logout() {
  sessionStorage.removeItem('courier_token');
  sessionStorage.removeItem('courier_user');
  currentUser = null;
  currentToken = null;

  // Clear sensitive form entries on logout
  document.getElementById('form-login').reset();
  document.getElementById('form-signup').reset();

  checkAuth();
  showToast('Logged out');
}

// Modals Handling
function setupModals() {
  document.querySelectorAll('.btn-close-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const modal = e.target.closest('.modal-overlay');
      if (modal) modal.classList.add('hidden');
    });
  });
}

function openModal(modalName, data = null) {
  modals[modalName].classList.remove('hidden');
  
  if (modalName === 'updateStatus' && data) {
    document.getElementById('us-id').value = data._id;
    document.getElementById('us-status').value = data.status;
  }
  if (modalName === 'assign' && data) {
    document.getElementById('aa-id').value = data._id;
  }
}

function hideModal(modalName) {
  modals[modalName].classList.add('hidden');
}

// Toast Notifications
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <!-- SVG Icon based on type -->
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      ${type === 'success' 
        ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>' 
        : '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'}
    </svg>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Dashboard Logic
async function loadDashboard() {
  if (!currentUser) return;

  const title = document.getElementById('dash-title');
  const actions = document.getElementById('dash-actions');
  const statsGrid = document.getElementById('dash-stats');
  const tbody = document.getElementById('parcels-tbody');
  
  // Reset
  tbody.innerHTML = '<tr><td colspan="6" style="text-align: center">Loading parcels...</td></tr>';
  actions.innerHTML = '';
  document.getElementById('empty-state').classList.add('hidden');

  let endpoint = '';
  if (currentUser.role === 'customer') {
    title.textContent = 'My Parcels';
    endpoint = '/parcel/my';
    actions.innerHTML = '<button class="btn btn-primary" onclick="openModal(\'create\')">Create Parcel</button>';
    statsGrid.classList.add('hidden');
  } else if (currentUser.role === 'admin') {
    title.textContent = 'All Parcels Overview';
    endpoint = '/parcel/all';
    statsGrid.classList.remove('hidden');
  } else if (currentUser.role === 'agent') {
    title.textContent = 'Assigned Deliveries';
    endpoint = '/parcel/agent';
    statsGrid.classList.remove('hidden');
  }

  const res = await apiCall(endpoint, 'GET');
  
  if (res.success) {
    let parcels = res.data;
    
    renderTable(parcels);
    
    // Update Stats if visible
    if (!statsGrid.classList.contains('hidden')) {
      document.getElementById('stat-total').textContent = parcels.length;
      document.getElementById('stat-transit').textContent = parcels.filter(p => p.status === 'In Transit').length;
      document.getElementById('stat-delivered').textContent = parcels.filter(p => p.status === 'Delivered').length;
    }
  } else {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #ef4444;">${res.message}</td></tr>`;
  }
}

function renderTable(parcels) {
  const tbody = document.getElementById('parcels-tbody');
  tbody.innerHTML = '';
  
  if (!parcels || parcels.length === 0) {
    document.getElementById('empty-state').classList.remove('hidden');
    return;
  }

  parcels.forEach(p => {
    const tr = document.createElement('tr');
    
    // Status Badge Component
    const statusClass = p.status.replace(' ', '').toLowerCase();
    
    // Action Buttons based on role
    let actionHtml = '';
    if (currentUser.role === 'admin') {
      actionHtml = `<button class="btn btn-outline text-xs" onclick='window.assignedData=${JSON.stringify(p)}; openModal("assign", window.assignedData)'>Assign Agent</button>`;
    } else if (currentUser.role === 'agent' && p.status !== 'Delivered') {
      actionHtml = `<button class="btn btn-primary text-xs" onclick='window.assignedData=${JSON.stringify(p)}; openModal("updateStatus", window.assignedData)'>Update Status</button>`;
    }

    tr.innerHTML = `
      <td>
        <div style="font-weight: 500">${p._id}</div>
        <div class="text-xs">Created: ${new Date(p.createdAt).toLocaleDateString()}</div>
      </td>
      <td>
        <div>${p.receiverName}</div>
      </td>
      <td><div class="text-sm" style="max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${p.receiverAddress}">${p.receiverAddress}</div></td>
      <td><span class="status-badge status-${statusClass}">${p.status}</span></td>
      <td>
        <div class="text-sm">${p.assignedAgent ? p.assignedAgent.name : '<span style="opacity: 0.5">Unassigned</span>'}</div>
      </td>
      <td class="actions-col">
        ${actionHtml}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function displayTrackingResult(data) {
  document.getElementById('track-result').classList.remove('hidden');
  
  // Fill Data
  document.getElementById('res-id').textContent = data._id;
  document.getElementById('res-sender').textContent = data.sender ? data.sender.name : 'Unknown';
  document.getElementById('res-receiver').textContent = data.receiverName;
  document.getElementById('res-destination').textContent = data.receiverAddress;
  document.getElementById('res-agent').textContent = data.assignedAgent ? data.assignedAgent.name : 'Pending Assignment';
  document.getElementById('res-date').textContent = new Date(data.updatedAt).toLocaleString();
  
  const statusEl = document.getElementById('res-status');
  statusEl.textContent = data.status;
  statusEl.className = `status-badge status-${data.status.replace(' ', '').toLowerCase()}`;

  // Update Progress Bar
  const steps = ['Created', 'Assigned', 'Picked', 'In Transit', 'Delivered'];
  const currentIndex = steps.indexOf(data.status);
  
  // Progress Line Width
  const progressPercent = currentIndex === 0 ? 0 : (currentIndex / (steps.length - 1)) * 100;
  document.getElementById('progress-bar').style.width = `${progressPercent}%`;

  // Step Highlight
  const stepNodes = document.querySelectorAll('.progress-step');
  stepNodes.forEach((node, idx) => {
    if (idx <= currentIndex) {
      node.classList.add('active');
    } else {
      node.classList.remove('active');
    }
  });

  // Scroll to results cleanly
  document.getElementById('track-result').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Add global exposed utility to handle dynamic onClick bindings properly since using innerHTML for simplicity.
window.openModal = openModal;
