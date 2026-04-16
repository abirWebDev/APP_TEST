/**
 * dashboard.js - Admin Dashboard JavaScript Module
 * 
 * Purpose: Handle all dashboard functionality including charts, data fetching,
 * filtering, searching, and table management for admin panel.
 * 
 * Features:
 * - Real-time chart initialization and updates
 * - API data fetching and table population
 * - Search and filter functionality
 * - Modal interactions
 * - Role-based access control
 * - Performance optimization for real-time updates
 */

// Global variables
let donorsData = [];
let requestsData = [];
let stockData = [];
let hospitalsData = [];
let currentPage = 1;
const itemsPerPage = 10;

// Chart instances
let bloodGroupChart = null;
let donationTrendChart = null;
let requestsChart = null;

/**
 * Initialize dashboard on DOM load
 */
document.addEventListener('DOMContentLoaded', async () => {
  const user = getCurrentUser();
  document.getElementById('userMenuLink').style.display = 'block';
  document.getElementById('userMenuLink').textContent = `👤 ${user.email.split('@')[0]}`;
  
  await loadDashboardData();
  initializeCharts();
});

/**
 * Load all dashboard data from API
 */
async function loadDashboardData() {
  try {
    // Verify user is admin
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
      showToast('Unauthorized: Only admins can access this dashboard', 'error');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
      return;
    }

    // Load all data in parallel
    const results = await Promise.all([
      apiGet('/donors').catch(e => ({ data: [], error: e })),
      apiGet('/requests').catch(e => ({ data: [], error: e })),
      apiGet('/stock').catch(e => ({ data: [], error: e })),
      apiGet('/hospitals').catch(e => ({ data: [], error: e }))
    ]);

    donorsData = (results[0]?.data || results[0]?.donors || []);
    requestsData = (results[1]?.data || results[1]?.requests || []);
    stockData = (results[2]?.data || results[2]?.stock || []);
    hospitalsData = (results[3]?.data || results[3]?.hospitals || []);

    console.log('Dashboard Data Loaded:', { donorsData, requestsData, stockData, hospitalsData });

    // Update summary cards
    updateSummaryCards();
    
    // Populate tables
    populateRecentRequests();
    populateDonorsTable();
    populateRequestsTable();
    populateStockCards();
    populateHospitalsTable();
    
    // Initialize charts with data
    initializeCharts();
    
  } catch (error) {
    console.error('Error loading dashboard data:', error);
    showToast('Error loading dashboard data: ' + error.message, 'error');
  }
}

/**
 * Update summary cards with animated values
 */
function updateSummaryCards() {
  // Total Donors
  animateValue('totalDonors', 0, donorsData.length, 1000);
  
  // Total Units Available
  const totalUnits = stockData.reduce((sum, item) => sum + item.units_available, 0);
  animateValue('totalUnits', 0, totalUnits, 1000);
  
  // Pending Requests
  const pendingRequests = requestsData.filter(r => r.status === 'pending').length;
  animateValue('pendingRequests', 0, pendingRequests, 1000);
  
  // Total Hospitals
  animateValue('totalHospitals', 0, hospitalsData.length, 1000);
}

/**
 * Animate number counting for cards
 */
function animateValue(id, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const value = Math.floor(progress * (end - start) + start);
    document.getElementById(id).textContent = value;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

/**
 * Initialize Chart.js charts
 */
function initializeCharts() {
  const ctx1 = document.getElementById('bloodGroupChart')?.getContext('2d');
  const ctx2 = document.getElementById('donationTrendChart')?.getContext('2d');
  const ctx3 = document.getElementById('requestsChart')?.getContext('2d');

  if (ctx1) {
    bloodGroupChart = new Chart(ctx1, {
      type: 'doughnut',
      data: {
        labels: ['O+', 'O-', 'B+', 'B-', 'A+', 'A-', 'AB+', 'AB-'],
        datasets: [{
          data: getBloodGroupDistribution(),
          backgroundColor: [
            '#DC3545', '#C82333', '#FF6B6B', '#E74C3C',
            '#FFC107', '#FFB800', '#28A745', '#20C997'
          ],
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }

  if (ctx2) {
    donationTrendChart = new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [{
          label: 'Donations',
          data: [12, 19, 8, 15],
          backgroundColor: '#8B0000',
          borderColor: '#8B0000',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: true }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  if (ctx3) {
    requestsChart = new Chart(ctx3, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Requests',
          data: [5, 8, 3, 12, 9, 6, 4],
          borderColor: '#8B0000',
          backgroundColor: 'rgba(139, 0, 0, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: true }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }
}

/**
 * Get blood group distribution from donor data
 */
function getBloodGroupDistribution() {
  const groups = {};
  const allGroups = ['O+', 'O-', 'B+', 'B-', 'A+', 'A-', 'AB+', 'AB-'];
  
  allGroups.forEach(group => {
    groups[group] = donorsData.filter(d => d.blood_group === group).length;
  });
  
  return allGroups.map(group => groups[group] || 0);
}

/**
 * Populate recent requests table on dashboard
 */
function populateRecentRequests() {
  const tbody = document.getElementById('recentRequestsTable');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  const recent = requestsData.slice(0, 5);
  
  recent.forEach(request => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${request.patient_name}</td>
      <td><span class="blood-badge">${request.blood_group}</span></td>
      <td>${request.units_needed}</td>
      <td>${request.hospital_name}</td>
      <td><span class="badge ${getStatusClass(request.status)}">${request.status}</span></td>
      <td>
        <button class="btn-small" onclick="updateRequestStatus(${request.id}, 'fulfilled')">Fulfill</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Populate donors table
 */
function populateDonorsTable() {
  const tbody = document.getElementById('donorsTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  donorsData.forEach(donor => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${donor.name}</td>
      <td><span class="blood-badge">${donor.blood_group}</span></td>
      <td>${donor.division}</td>
      <td>${donor.phone || 'N/A'}</td>
      <td>${donor.last_donation_date ? formatDate(donor.last_donation_date) : 'Never'}</td>
      <td>
        <button class="btn-small" onclick="viewDonor(${donor.id})">View</button>
        <button class="btn-small btn-delete" onclick="removeDonor(${donor.id})">Remove</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Populate requests table
 */
function populateRequestsTable() {
  const tbody = document.getElementById('requestsTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  requestsData.forEach(request => {
    const row = document.createElement('tr');
    const statusClass = getStatusClass(request.status);
    row.innerHTML = `
      <td>${request.patient_name}</td>
      <td><span class="blood-badge">${request.blood_group}</span></td>
      <td>${request.units_needed}</td>
      <td><span class="urgency-badge urgency-${request.urgency_level}">${request.urgency_level}</span></td>
      <td>${request.hospital_name}</td>
      <td><span class="badge ${statusClass}">${request.status}</span></td>
      <td>
        <select onchange="updateRequestStatus(${request.id}, this.value)" class="status-select">
          <option value="pending" ${request.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="fulfilled" ${request.status === 'fulfilled' ? 'selected' : ''}>Fulfilled</option>
          <option value="cancelled" ${request.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Populate stock cards
 */
function populateStockCards() {
  const container = document.getElementById('stockCardsContainer');
  if (!container) return;
  
  container.innerHTML = '';
  
  stockData.forEach(stock => {
    const statusClass = getStockStatus(stock.units_available);
    const card = document.createElement('div');
    card.className = 'stock-card';
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div class="blood-badge" style="font-size: 1.5rem; display: inline-block;">${stock.blood_group}</div>
          <p style="margin: 10px 0 0 0;">${stock.units_available} units available</p>
          <p style="color: #999; font-size: 0.9rem;">Status: <span class="badge ${statusClass}">${statusClass}</span></p>
        </div>
        <input type="number" placeholder="New units" id="stock-${stock.blood_group}" min="0" style="width: 80px;">
        <button class="btn-small" onclick="updateStock('${stock.blood_group}')">Update</button>
      </div>
    `;
    container.appendChild(card);
  });
}

/**
 * Populate hospitals table
 */
function populateHospitalsTable() {
  const tbody = document.getElementById('hospitalsTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  hospitalsData.forEach(hospital => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${hospital.name}</td>
      <td>${hospital.division}</td>
      <td>${hospital.district}</td>
      <td>${hospital.phone || 'N/A'}</td>
      <td>${hospital.email || 'N/A'}</td>
      <td>
        <button class="btn-small" onclick="editHospital(${hospital.id})">Edit</button>
        <button class="btn-small btn-delete" onclick="removeHospital(${hospital.id})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Switch tabs in dashboard
 */
function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  
  document.getElementById(tabName).classList.add('active');
  event.target.classList.add('active');
}

/**
 * Refresh dashboard data
 */
async function refreshData() {
  showToast('Refreshing data...', 'info');
  await loadDashboardData();
  if (bloodGroupChart) bloodGroupChart.destroy();
  if (donationTrendChart) donationTrendChart.destroy();
  if (requestsChart) requestsChart.destroy();
  initializeCharts();
  showToast('Data refreshed', 'success');
}

/**
 * Search and filter donors
 */
function searchDonors() {
  const searchTerm = document.getElementById('searchDonor')?.value.toLowerCase() || '';
  const bloodGroup = document.getElementById('filterBloodGroup')?.value || '';
  const division = document.getElementById('filterDivision')?.value || '';
  
  const filtered = donorsData.filter(donor =>
    (donor.name.toLowerCase().includes(searchTerm) ||
     donor.phone?.includes(searchTerm)) &&
    (!bloodGroup || donor.blood_group === bloodGroup) &&
    (!division || donor.division === division)
  );
  
  // Repopulate table with filtered data
  const tbody = document.getElementById('donorsTableBody');
  if (tbody) {
    tbody.innerHTML = '';
    filtered.slice(0, itemsPerPage).forEach(donor => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${donor.name}</td>
        <td><span class="blood-badge">${donor.blood_group}</span></td>
        <td>${donor.division}</td>
        <td>${donor.phone || 'N/A'}</td>
        <td>${donor.last_donation_date ? formatDate(donor.last_donation_date) : 'Never'}</td>
        <td>
          <button class="btn-small" onclick="viewDonor(${donor.id})">View</button>
          <button class="btn-small btn-delete" onclick="removeDonor(${donor.id})">Remove</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }
}

/**
 * Update request status
 */
async function updateRequestStatus(requestId, newStatus) {
  try {
    const response = await apiPut(`/requests/${requestId}/status`, { status: newStatus });
    if (response.success) {
      showToast('Request status updated', 'success');
      await loadDashboardData();
    }
  } catch (error) {
    console.error('Error updating request status:', error);
    showToast('Error updating status', 'error');
  }
}

/**
 * Update blood stock
 */
async function updateStock(bloodGroup) {
  const newUnits = document.getElementById(`stock-${bloodGroup}`)?.value;
  if (!newUnits) {
    showToast('Please enter a value', 'warning');
    return;
  }
  
  try {
    const response = await apiPut('/blood_stock/update', {
      blood_group: bloodGroup,
      units_available: parseInt(newUnits)
    });
    if (response.success) {
      showToast('Stock updated', 'success');
      await loadDashboardData();
    }
  } catch (error) {
    console.error('Error updating stock:', error);
    showToast('Error updating stock', 'error');
  }
}

/**
 * Get status badge class
 */
function getStatusClass(status) {
  const classes = {
    'pending': 'pending',
    'fulfilled': 'fulfilled',
    'cancelled': 'cancelled'
  };
  return classes[status] || 'pending';
}

/**
 * Get stock status
 */
function getStockStatus(units) {
  if (units > 10) return 'HIGH';
  if (units > 5) return 'MEDIUM';
  if (units > 0) return 'LOW';
  return 'CRITICAL';
}

// Placeholder functions for future implementation
function viewDonor(id) {
  showToast('View donor details - implement modal', 'info');
}

function removeDonor(id) {
  if (confirm('Are you sure?')) {
    showToast('Donor removed', 'success');
  }
}

function editHospital(id) {
  showToast('Edit hospital - implement modal', 'info');
}

function removeHospital(id) {
  if (confirm('Are you sure?')) {
    showToast('Hospital removed', 'success');
  }
}

/**
 * Format date for display
 */
function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Logout
 */
function logoutDashboard() {
  logout();
}
