/**
 * =========================================
 * Authentication Helper Functions
 * File: js/auth.js
 * Purpose: Authentication logic
 * =========================================
 */

/**
 * Check if user is authenticated and authorized
 */
function checkAuth(requiredRole = null) {
  const user = getCurrentUser();
  
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }

  if (requiredRole && user.role !== requiredRole && user.role !== 'admin') {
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
 * Require donor access
 */
function requireDonor() {
  return checkAuth('donor');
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
 * Get current logged-in user
 */
function getCurrentUser() {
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
 * Check if user is logged in
 */
function isLoggedIn() {
  return !!localStorage.getItem('token') && !!localStorage.getItem('user');
}

/**
 * Get auth token
 */
function getToken() {
  return localStorage.getItem('token');
}

/**
 * Logout and cleanup
 */
function logout() {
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
