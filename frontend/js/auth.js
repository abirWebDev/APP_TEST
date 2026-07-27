/**
 * =========================================
 * Authentication Helper Functions
 * File: js/auth.js
 * Purpose: Authentication logic
 * =========================================
 */

/**
 * Check if user is authenticated and authorized
 * Updated for unified system: all regular users have 'user' role
 */
function checkAuth(requiredRole = null) {
  const user = getCurrentUser();
  
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }

  // If no specific role required, allow logged-in users
  if (!requiredRole) {
    return true;
  }

  // Allow admins to access everything
  if (user.role === 'admin') {
    return true;
  }

  // Allow 'user' role for general pages (donor-portal, requester-portal, etc.)
  if (requiredRole === 'donor' && user.role === 'user') {
    return true;
  }

  if (requiredRole === 'requester' && user.role === 'user') {
    return true;
  }

  // Specific role check
  if (requiredRole && user.role !== requiredRole) {
    window.location.href = 'index.html';
    return false;
  }

  return true;
}

/**
 * Require admin access
 */
function requireAdmin() {
  return checkAuth('admin');
}

/**
 * Require donor access (unified system - check is_donor_available flag)
 */
function requireDonor() {
  const user = getCurrentUser();
  
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }

  // For unified system, donors are 'user' role with is_donor_available=true
  // For now, check if user role or admin
  if (user.role !== 'user' && user.role !== 'admin') {
    window.location.href = 'index.html';
    return false;
  }

  return true;
}

/**
 * Enforce role-based redirects on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser();
  
  if (isLoggedIn() && user) {
    // Update UI with user info
    updateUserDisplay(user);
  }
});

/**
 * Update UI with current user information
 */
function updateUserDisplay(user) {
  const userMenuLink = document.getElementById('userMenuLink');
  if (userMenuLink) {
    userMenuLink.textContent = `👤 ${user.email.split('@')[0]}`;
  }

  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) {
    loginBtn.textContent = '🚪 Logout';
    loginBtn.onclick = (e) => {
      e.preventDefault();
      logout();
    };
  }
}

/**
 * Sync user data with server based on current token
 * Fixes multi-tab login issues by always fetching current user from server
 */
async function syncUserWithServer() {
  try {
    const token = getToken();
    console.log('🔄 syncUserWithServer - Token found:', !!token);
    
    if (!token) {
      console.warn('❌ No token available for sync');
      return false;
    }

    // Fetch current user profile from server
    const response = await fetch('http://localhost:5000/api/auth/profile', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('📡 Server response status:', response.status);

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Server returned user:', data.user?.email);
      
      if (data.success && data.user) {
        // Update both sessionStorage and localStorage with server's current user
        sessionStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('✅ User data synced:', data.user.email);
        return true;
      }
    } else if (response.status === 401) {
      console.warn('⚠️ Token expired or invalid (401)');
      logout();
      return false;
    } else {
      console.error('❌ Server error:', response.status, response.statusText);
      const errorData = await response.json().catch(() => ({}));
      console.error('Error details:', errorData);
    }
  } catch (error) {
    console.error('❌ Error syncing user with server:', error);
  }
  return false;
}

/**
 * Initialize user sync on page load
 * Call this at the beginning of any page that requires authentication
 */
async function initializeUserSync() {
  if (isLoggedIn()) {
    try {
      await syncUserWithServer();
    } catch (error) {
      console.error('Error during user initialization:', error);
    }
  }
}

/**
 * Get current logged-in user
 */
function getCurrentUser() {
  // Check sessionStorage first (per-tab storage, not shared across tabs)
  const sessionUserStr = sessionStorage.getItem('user');
  if (sessionUserStr) {
    try {
      return JSON.parse(sessionUserStr);
    } catch (e) {
      console.error('Error parsing session user data:', e);
    }
  }

  // Fall back to localStorage
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    console.error('Error parsing user data:', e);
    return null;
  }
}

/**
 * Check if user is logged in (checks sessionStorage first)
 */
function isLoggedIn() {
  // Check sessionStorage first
  const sessionToken = sessionStorage.getItem('token');
  const sessionUser = sessionStorage.getItem('user');
  if (sessionToken && sessionUser) return true;
  
  // Fall back to localStorage
  return !!localStorage.getItem('token') && !!localStorage.getItem('user');
}

/**
 * Get auth token (checks sessionStorage first for per-tab isolation)
 */
function getToken() {
  // Check sessionStorage first (per-tab storage, not shared across tabs)
  const sessionToken = sessionStorage.getItem('token');
  if (sessionToken) {
    return sessionToken;
  }
  // Fall back to localStorage
  return localStorage.getItem('token');
}

/**
 * Logout and cleanup (clears both sessionStorage and localStorage)
 */
function logout() {
  // Clear both sessionStorage and localStorage for this tab
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  showToast('Logged out successfully', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 500);
}

function logoutHandler() {
  logout();
}
