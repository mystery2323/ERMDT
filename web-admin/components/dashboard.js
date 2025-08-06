// components/dashboard.js
import { auth } from "../firebase/firebase-config.js";
import { logoutUser } from "./auth.js";
import { db } from "../firebase/firebase-config.js";
import {
  ref,
  onValue,
  push,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

let devicesData = {};
let logsData = {};
let isOnline = navigator.onLine;

export function renderDashboard(container) {
  container.innerHTML = `
    <div class="min-h-screen bg-gray-50">
      <!-- Top Navigation -->
      <nav class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <div class="flex items-center">
              <div class="flex-shrink-0 flex items-center">
                <div class="h-8 w-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <i class="fas fa-shield-alt text-white text-sm"></i>
                </div>
                <h1 class="ml-3 text-xl font-bold text-gray-900">ERMDT Admin</h1>
              </div>
              <div class="ml-6 flex items-center space-x-2">
                <span class="text-sm text-gray-500">Welcome,</span>
                <span class="text-sm font-medium text-gray-900" id="userEmail">Loading...</span>
                <div class="flex items-center ml-2">
                  <div id="connectionStatus" class="h-2 w-2 rounded-full bg-green-400 pulse-dot"></div>
                  <span class="ml-2 text-xs text-gray-500">Online</span>
                </div>
              </div>
            </div>
            
            <div class="flex items-center space-x-4">
              <!-- Refresh Button -->
              <button id="refreshBtn" class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all">
                <i class="fas fa-sync-alt mr-2"></i>Refresh
              </button>
              
              <!-- Logout Button -->
              <button id="logoutBtn" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all">
                <i class="fas fa-sign-out-alt mr-2"></i>Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <!-- Stats Overview -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div class="bg-white overflow-hidden shadow-sm rounded-lg card-hover">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="h-8 w-8 bg-blue-100 rounded-md flex items-center justify-center">
                    <i class="fas fa-mobile-alt text-blue-600"></i>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Connected Devices</dt>
                    <dd id="totalDevices" class="text-2xl font-bold text-gray-900">0</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow-sm rounded-lg card-hover">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="h-8 w-8 bg-green-100 rounded-md flex items-center justify-center">
                    <i class="fas fa-check-circle text-green-600"></i>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Active Devices</dt>
                    <dd id="activeDevices" class="text-2xl font-bold text-gray-900">0</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow-sm rounded-lg card-hover">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="h-8 w-8 bg-yellow-100 rounded-md flex items-center justify-center">
                    <i class="fas fa-file-alt text-yellow-600"></i>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Total Logs</dt>
                    <dd id="totalLogs" class="text-2xl font-bold text-gray-900">0</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow-sm rounded-lg card-hover">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="h-8 w-8 bg-purple-100 rounded-md flex items-center justify-center">
                    <i class="fas fa-bell text-purple-600"></i>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Notifications</dt>
                    <dd id="totalNotifications" class="text-2xl font-bold text-gray-900">0</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tabs Navigation -->
        <div class="bg-white shadow-sm rounded-lg mb-6">
          <div class="border-b border-gray-200">
            <nav class="-mb-px flex space-x-8 px-6" aria-label="Tabs">
              <button id="devicesTab" class="tab-button border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm active">
                <i class="fas fa-mobile-alt mr-2"></i>Devices
              </button>
              <button id="logsTab" class="tab-button border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm">
                <i class="fas fa-file-alt mr-2"></i>Activity Logs
              </button>
              <button id="smsTab" class="tab-button border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm">
                <i class="fas fa-sms mr-2"></i>SMS Control
              </button>
              <button id="databaseTab" class="tab-button border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm">
                <i class="fas fa-database mr-2"></i>Database
              </button>
            </nav>
          </div>
        </div>

        <!-- Tab Content -->
        <div id="tabContent" class="fade-in">
          ${renderDevicesTab()}
        </div>
      </div>
    </div>
  `;

  initializeDashboard();
}

function renderDevicesTab() {
  return `
    <!-- Devices Tab -->
    <div id="devicesContent" class="tab-content">
      <!-- Search and Filter -->
      <div class="bg-white shadow-sm rounded-lg p-6 mb-6">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div class="flex-1 max-w-lg">
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fas fa-search text-gray-400"></i>
              </div>
              <input id="deviceSearch" type="text" placeholder="Search devices by name, ID, or model..." class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500">
            </div>
          </div>
          <div class="flex space-x-3">
            <select id="statusFilter" class="block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
              <option value="">All Status</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
            <button id="sendBroadcastSMS" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <i class="fas fa-broadcast-tower mr-2"></i>Broadcast SMS
            </button>
          </div>
        </div>
      </div>

      <!-- Devices Grid -->
      <div id="devicesGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div class="flex items-center justify-center h-48 bg-white rounded-lg shadow-sm">
          <div class="text-center">
            <i class="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
            <p class="text-gray-500">Loading devices...</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLogsTab() {
  return `
    <!-- Logs Tab -->
    <div id="logsContent" class="tab-content hidden">
      <div class="bg-white shadow-sm rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 class="text-lg font-medium text-gray-900">Activity Logs</h3>
          <div class="flex space-x-3">
            <select id="logFilter" class="block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
              <option value="">All Logs</option>
              <option value="call">Calls</option>
              <option value="sms">SMS</option>
              <option value="app">App Activity</option>
              <option value="system">System</option>
            </select>
            <button id="downloadLogs" class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <i class="fas fa-download mr-2"></i>Download
            </button>
            <button id="clearLogs" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
              <i class="fas fa-trash mr-2"></i>Clear
            </button>
          </div>
        </div>
        <div id="logsContainer" class="max-h-96 overflow-y-auto">
          <div class="flex items-center justify-center h-48">
            <div class="text-center">
              <i class="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
              <p class="text-gray-500">Loading logs...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderSMSTab() {
  return `
    <!-- SMS Tab -->
    <div id="smsContent" class="tab-content hidden">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Send SMS -->
        <div class="bg-white shadow-sm rounded-lg p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Send SMS</h3>
          <form id="smsForm" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Target Device</label>
              <select id="targetDevice" class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md" required>
                <option value="">Select a device...</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <input id="phoneNumber" type="tel" placeholder="+1234567890" class="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea id="smsMessage" rows="4" placeholder="Enter your message..." class="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" required></textarea>
              <p class="mt-1 text-sm text-gray-500"><span id="charCount">0</span>/160 characters</p>
            </div>
            <button type="submit" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <i class="fas fa-paper-plane mr-2"></i>Send SMS
            </button>
          </form>
        </div>

        <!-- SMS History -->
        <div class="bg-white shadow-sm rounded-lg p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">SMS History</h3>
          <div id="smsHistory" class="space-y-3 max-h-96 overflow-y-auto">
            <div class="text-center text-gray-500 py-8">
              <i class="fas fa-inbox text-3xl mb-2"></i>
              <p>No SMS history yet</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDatabaseTab() {
  return `
    <!-- Database Tab -->
    <div id="databaseContent" class="tab-content hidden">
      <div class="bg-white shadow-sm rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 class="text-lg font-medium text-gray-900">Firebase Realtime Database</h3>
          <div class="flex space-x-3">
            <button id="expandAll" class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              <i class="fas fa-expand mr-2"></i>Expand All
            </button>
            <button id="collapseAll" class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              <i class="fas fa-compress mr-2"></i>Collapse All
            </button>
          </div>
        </div>
        <div class="p-6">
          <pre id="databaseViewer" class="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 overflow-auto max-h-96 border">Loading database...</pre>
        </div>
      </div>
    </div>
  `;
}

function initializeDashboard() {
  // Set user email
  const userEmail = document.getElementById("userEmail");
  if (auth.currentUser && userEmail) {
    userEmail.textContent = auth.currentUser.email;
  }

  // Connection status monitoring
  const connectionStatus = document.getElementById("connectionStatus");
  window.addEventListener('online', () => {
    isOnline = true;
    connectionStatus.className = "h-2 w-2 rounded-full bg-green-400 pulse-dot";
    connectionStatus.nextElementSibling.textContent = "Online";
  });

  window.addEventListener('offline', () => {
    isOnline = false;
    connectionStatus.className = "h-2 w-2 rounded-full bg-red-400";
    connectionStatus.nextElementSibling.textContent = "Offline";
  });

  // Event listeners
  document.getElementById("logoutBtn").onclick = () => {
    logoutUser().then(() => location.reload());
  };

  document.getElementById("refreshBtn").onclick = () => {
    location.reload();
  };

  // Tab switching
  const tabButtons = document.querySelectorAll('.tab-button');
  tabButtons.forEach(button => {
    button.addEventListener('click', () => switchTab(button.id.replace('Tab', '')));
  });

  // Initialize Firebase listeners
  setupFirebaseListeners();

  // Setup tab content
  setupTabContent();
}

function switchTab(tabName) {
  // Update tab buttons
  document.querySelectorAll('.tab-button').forEach(btn => {
    btn.classList.remove('active', 'border-blue-500', 'text-blue-600');
    btn.classList.add('border-transparent', 'text-gray-500');
  });

  const activeTab = document.getElementById(tabName + 'Tab');
  activeTab.classList.add('active', 'border-blue-500', 'text-blue-600');
  activeTab.classList.remove('border-transparent', 'text-gray-500');

  // Update content
  const tabContent = document.getElementById('tabContent');
  let content = '';

  switch(tabName) {
    case 'devices':
      content = renderDevicesTab();
      break;
    case 'logs':
      content = renderLogsTab();
      break;
    case 'sms':
      content = renderSMSTab();
      break;
    case 'database':
      content = renderDatabaseTab();
      break;
  }

  tabContent.innerHTML = content;
  tabContent.className = 'fade-in';

  // Re-setup event listeners for the new content
  setupTabContent();
}

function setupTabContent() {
  // Device search
  const deviceSearch = document.getElementById('deviceSearch');
  if (deviceSearch) {
    deviceSearch.addEventListener('input', filterDevices);
  }

  // Status filter
  const statusFilter = document.getElementById('statusFilter');
  if (statusFilter) {
    statusFilter.addEventListener('change', filterDevices);
  }

  // SMS form
  const smsForm = document.getElementById('smsForm');
  if (smsForm) {
    setupSMSForm();
  }

  // Database viewers
  const databaseViewer = document.getElementById('databaseViewer');
  if (databaseViewer) {
    setupDatabaseViewer();
  }

  // Logs
  const downloadLogs = document.getElementById('downloadLogs');
  if (downloadLogs) {
    setupLogsViewer();
  }
}

function setupFirebaseListeners() {
  // Listen to devices
  const devicesRef = ref(db, "/devices");
  onValue(devicesRef, (snapshot) => {
    devicesData = snapshot.val() || {};
    updateDevicesDisplay();
    updateStats();
  });

  // Listen to logs
  const logsRef = ref(db, "/logs");
  onValue(logsRef, (snapshot) => {
    logsData = snapshot.val() || {};
    updateLogsDisplay();
    updateStats();
  });

  // Listen to all database changes for database viewer
  const dataRef = ref(db, "/");
  onValue(dataRef, (snapshot) => {
    const data = snapshot.val();
    const databaseViewer = document.getElementById("databaseViewer");
    if (databaseViewer) {
      databaseViewer.textContent = JSON.stringify(data, null, 2);
    }
  });
}

function updateDevicesDisplay() {
  const devicesGrid = document.getElementById('devicesGrid');
  if (!devicesGrid) return;

  if (Object.keys(devicesData).length === 0) {
    devicesGrid.innerHTML = `
      <div class="col-span-full flex items-center justify-center h-48 bg-white rounded-lg shadow-sm">
        <div class="text-center">
          <i class="fas fa-mobile-alt text-3xl text-gray-400 mb-4"></i>
          <p class="text-gray-500">No devices connected</p>
        </div>
      </div>
    `;
    return;
  }

  const devicesHTML = Object.entries(devicesData).map(([id, device]) => {
    const isOnline = device.lastSeen && (Date.now() - device.lastSeen < 300000); // 5 minutes
    const batteryLevel = device.batteryLevel || 0;
    const batteryColor = batteryLevel > 50 ? 'text-green-500' : batteryLevel > 20 ? 'text-yellow-500' : 'text-red-500';

    return `
      <div class="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 device-card" data-device-id="${id}">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center">
            <div class="h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <i class="fas fa-mobile-alt text-gray-600"></i>
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-gray-900">${device.deviceName || 'Unknown Device'}</h3>
              <p class="text-xs text-gray-500">${device.deviceModel || 'Unknown Model'}</p>
            </div>
          </div>
          <div class="flex items-center">
            <div class="h-2 w-2 rounded-full ${isOnline ? 'bg-green-400 pulse-dot' : 'bg-gray-400'}"></div>
            <span class="ml-2 text-xs ${isOnline ? 'text-green-600' : 'text-gray-500'}">
              ${isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-gray-500">Device ID:</span>
            <span class="text-gray-900 font-mono text-xs">${id.substring(0, 12)}...</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-500">OS Version:</span>
            <span class="text-gray-900">${device.osVersion || 'Unknown'}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-500">Battery:</span>
            <span class="${batteryColor}">
              <i class="fas fa-battery-${batteryLevel > 75 ? 'full' : batteryLevel > 50 ? 'three-quarters' : batteryLevel > 25 ? 'half' : 'quarter'}"></i>
              ${batteryLevel}%
            </span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-500">Last Seen:</span>
            <span class="text-gray-900">${device.lastSeen ? new Date(device.lastSeen).toLocaleString() : 'Never'}</span>
          </div>
        </div>

        <div class="mt-4 flex space-x-2">
          <button class="flex-1 bg-blue-50 text-blue-700 px-3 py-2 rounded-md text-xs font-medium hover:bg-blue-100 transition-colors" onclick="viewDeviceDetails('${id}')">
            <i class="fas fa-eye mr-1"></i>Details
          </button>
          <button class="flex-1 bg-green-50 text-green-700 px-3 py-2 rounded-md text-xs font-medium hover:bg-green-100 transition-colors" onclick="sendSMSToDevice('${id}')">
            <i class="fas fa-sms mr-1"></i>SMS
          </button>
        </div>
      </div>
    `;
  }).join('');

  devicesGrid.innerHTML = devicesHTML;
}

function updateLogsDisplay() {
  const logsContainer = document.getElementById('logsContainer');
  if (!logsContainer) return;

  if (Object.keys(logsData).length === 0) {
    logsContainer.innerHTML = `
      <div class="flex items-center justify-center h-48">
        <div class="text-center">
          <i class="fas fa-file-alt text-3xl text-gray-400 mb-2"></i>
          <p class="text-gray-500">No logs available</p>
        </div>
      </div>
    `;
    return;
  }

  const logsHTML = Object.entries(logsData)
    .sort(([,a], [,b]) => (b.timestamp || 0) - (a.timestamp || 0))
    .map(([id, log]) => {
      const logTypeColor = {
        'call': 'bg-blue-100 text-blue-800',
        'sms': 'bg-green-100 text-green-800',
        'app': 'bg-purple-100 text-purple-800',
        'system': 'bg-gray-100 text-gray-800'
      };

      return `
        <div class="border-b border-gray-200 p-4 hover:bg-gray-50">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${logTypeColor[log.type] || logTypeColor['system']}">
                ${log.type || 'system'}
              </span>
              <span class="text-sm font-medium text-gray-900">${log.title || 'Unknown Event'}</span>
            </div>
            <span class="text-xs text-gray-500">${log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Unknown time'}</span>
          </div>
          <p class="mt-1 text-sm text-gray-600">${log.description || 'No description available'}</p>
          ${log.deviceId ? `<p class="mt-1 text-xs text-gray-500">Device: ${log.deviceId.substring(0, 12)}...</p>` : ''}
        </div>
      `;
    }).join('');

  logsContainer.innerHTML = logsHTML;
}

function updateStats() {
  // Update device stats
  const totalDevicesEl = document.getElementById('totalDevices');
  const activeDevicesEl = document.getElementById('activeDevices');
  const totalLogsEl = document.getElementById('totalLogs');

  if (totalDevicesEl) {
    totalDevicesEl.textContent = Object.keys(devicesData).length;
  }

  if (activeDevicesEl) {
    const activeCount = Object.values(devicesData).filter(device => 
      device.lastSeen && (Date.now() - device.lastSeen < 300000)
    ).length;
    activeDevicesEl.textContent = activeCount;
  }

  if (totalLogsEl) {
    totalLogsEl.textContent = Object.keys(logsData).length;
  }
}

function filterDevices() {
  const searchTerm = document.getElementById('deviceSearch')?.value.toLowerCase() || '';
  const statusFilter = document.getElementById('statusFilter')?.value || '';

  document.querySelectorAll('.device-card').forEach(card => {
    const deviceId = card.dataset.deviceId;
    const device = devicesData[deviceId];
    const isOnline = device.lastSeen && (Date.now() - device.lastSeen < 300000);
    
    const matchesSearch = !searchTerm || 
      (device.deviceName && device.deviceName.toLowerCase().includes(searchTerm)) ||
      (device.deviceModel && device.deviceModel.toLowerCase().includes(searchTerm)) ||
      deviceId.toLowerCase().includes(searchTerm);

    const matchesStatus = !statusFilter ||
      (statusFilter === 'online' && isOnline) ||
      (statusFilter === 'offline' && !isOnline);

    card.style.display = matchesSearch && matchesStatus ? 'block' : 'none';
  });
}

function setupSMSForm() {
  const smsMessage = document.getElementById('smsMessage');
  const charCount = document.getElementById('charCount');
  const smsForm = document.getElementById('smsForm');
  const targetDevice = document.getElementById('targetDevice');

  if (smsMessage && charCount) {
    smsMessage.addEventListener('input', () => {
      charCount.textContent = smsMessage.value.length;
    });
  }

  // Populate device dropdown
  if (targetDevice) {
    const options = Object.entries(devicesData).map(([id, device]) => 
      `<option value="${id}">${device.deviceName || 'Unknown Device'} (${id.substring(0, 8)}...)</option>`
    ).join('');
    targetDevice.innerHTML = '<option value="">Select a device...</option>' + options;
  }

  if (smsForm) {
    smsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendSMS();
    });
  }
}

function setupDatabaseViewer() {
  const expandAll = document.getElementById('expandAll');
  const collapseAll = document.getElementById('collapseAll');

  // These would implement JSON tree expansion/collapse functionality
  if (expandAll) {
    expandAll.addEventListener('click', () => {
      // Implement expand all functionality
      console.log('Expand all clicked');
    });
  }

  if (collapseAll) {
    collapseAll.addEventListener('click', () => {
      // Implement collapse all functionality
      console.log('Collapse all clicked');
    });
  }
}

function setupLogsViewer() {
  const downloadLogs = document.getElementById('downloadLogs');
  const clearLogs = document.getElementById('clearLogs');
  const logFilter = document.getElementById('logFilter');

  if (downloadLogs) {
    downloadLogs.addEventListener('click', () => {
      const content = JSON.stringify(logsData, null, 2);
      const blob = new Blob([content], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `ermdt-logs-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  if (logFilter) {
    logFilter.addEventListener('change', () => {
      // Implement log filtering
      updateLogsDisplay();
    });
  }
}

function sendSMS() {
  const targetDeviceId = document.getElementById('targetDevice').value;
  const phoneNumber = document.getElementById('phoneNumber').value;
  const message = document.getElementById('smsMessage').value;

  if (!targetDeviceId || !phoneNumber || !message) {
    alert('Please fill in all fields');
    return;
  }

  // Send SMS command to Firebase
  const smsCommandRef = ref(db, `commands/${targetDeviceId}/sms`);
  push(smsCommandRef, {
    phoneNumber: phoneNumber,
    message: message,
    timestamp: serverTimestamp(),
    status: 'pending'
  }).then(() => {
    alert('SMS command sent successfully');
    document.getElementById('smsForm').reset();
    document.getElementById('charCount').textContent = '0';
  }).catch((error) => {
    alert('Failed to send SMS command: ' + error.message);
  });
}

// Global functions for device actions
window.viewDeviceDetails = function(deviceId) {
  const device = devicesData[deviceId];
  if (!device) return;

  // Create modal or detailed view
  alert(`Device Details:\n\nName: ${device.deviceName || 'Unknown'}\nModel: ${device.deviceModel || 'Unknown'}\nOS: ${device.osVersion || 'Unknown'}\nBattery: ${device.batteryLevel || 0}%\nLast Seen: ${device.lastSeen ? new Date(device.lastSeen).toLocaleString() : 'Never'}`);
};

window.sendSMSToDevice = function(deviceId) {
  // Switch to SMS tab and pre-select device
  switchTab('sms');
  setTimeout(() => {
    const targetDevice = document.getElementById('targetDevice');
    if (targetDevice) {
      targetDevice.value = deviceId;
    }
  }, 100);
};
