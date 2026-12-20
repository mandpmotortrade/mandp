// Admin JavaScript for authentication and vehicle management
const SUPABASE_URL = 'https://ikbygpiijppmynbpnqat.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_S4HdinvGCqaVEUkp45VqlQ_UZkLUGA6';

// Simple hardcoded credentials
const ADMIN_CREDENTIALS = {
  username: 'Callum',
  password: 'm4ndPm0t0r!'
};

// Check if user is logged in
function checkAuth() {
  const token = sessionStorage.getItem('admin_token');
  const username = sessionStorage.getItem('admin_username');
  
  if (!token || !username) {
    window.location.href = 'index.html';
    return false;
  }
  
  return true;
}

// Login function
function login(username, password) {
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    sessionStorage.setItem('admin_token', 'authenticated');
    sessionStorage.setItem('admin_username', username);
    window.location.href = 'dashboard.html';
    return true;
  }
  return false;
}

// Logout function
function logout() {
  sessionStorage.removeItem('admin_token');
  sessionStorage.removeItem('admin_username');
  window.location.href = '../index.html';
}

// Vehicle CRUD operations
async function getVehicles() {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/vehicles?order=created_at.desc`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Get vehicles error:', error);
    return [];
  }
}

async function addVehicle(vehicleData) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/vehicles`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(vehicleData)
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Add vehicle error:', error);
    return null;
  }
}

async function updateVehicle(id, vehicleData) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/vehicles?id=eq.${id}`, {
      method: 'PATCH',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(vehicleData)
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Update vehicle error:', error);
    return null;
  }
}

async function deleteVehicle(id) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/vehicles?id=eq.${id}`, {
      method: 'DELETE',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer': 'return=minimal'
      }
    });

    return response.ok;
  } catch (error) {
    console.error('Delete vehicle error:', error);
    return false;
  }
}

// Export functions for use in other scripts
window.adminAuth = { checkAuth, login, logout };
window.vehicleAPI = { getVehicles, addVehicle, updateVehicle, deleteVehicle };

// Login form handler (only if on login page)
if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMsg');
    const loginBtn = document.getElementById('loginBtn');
    
    loginBtn.disabled = true;
    loginBtn.textContent = 'Logging in...';
    errorMsg.textContent = '';
    
    const success = login(username, password);
    
    if (!success) {
      errorMsg.textContent = 'Invalid username or password';
      loginBtn.disabled = false;
      loginBtn.textContent = 'Login';
    }
  });
}
