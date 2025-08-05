// components/dashboard.js
import { auth } from "../firebase/firebase-config.js";
import { logoutUser } from "./auth.js";
import { db } from "../firebase/firebase-config.js";
import {
  ref,
  onValue
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

export function renderDashboard(container) {
  container.innerHTML = `
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Dashboard</h2>
      <button id="logoutBtn" class="bg-red-600 text-white px-4 py-1 rounded">Logout</button>
    </div>

    <div id="realtime" class="mb-6">
      <h3 class="text-lg font-semibold mb-2">📡 Realtime Database Data</h3>
      <pre id="dataViewer" class="bg-gray-100 p-3 rounded text-sm text-gray-700">Loading...</pre>
    </div>

    <div id="logs" class="mb-6">
      <h3 class="text-lg font-semibold mb-2">📝 Logs Viewer</h3>
      <button id="downloadLogs" class="bg-gray-800 text-white px-3 py-1 rounded mb-2">Download Logs</button>
      <pre id="logsContent" class="bg-gray-100 p-3 rounded text-sm text-gray-700">Loading logs...</pre>
    </div>

    <div id="devices" class="mb-6">
      <h3 class="text-lg font-semibold mb-2">📱 Connected Devices</h3>
      <ul id="deviceList" class="text-sm text-gray-700 space-y-1">Loading devices...</ul>
    </div>
  `;

  document.getElementById("logoutBtn").onclick = () => {
    logoutUser().then(() => location.reload());
  };

  // Live Database Viewer
  const dataRef = ref(db, "/");
  onValue(dataRef, (snapshot) => {
    const data = snapshot.val();
    document.getElementById("dataViewer").innerText = JSON.stringify(data, null, 2);
  });

  // Fake logs (replace with actual path)
  const logsRef = ref(db, "/logs");
  onValue(logsRef, (snapshot) => {
    const logs = snapshot.val();
    document.getElementById("logsContent").innerText = JSON.stringify(logs || {}, null, 2);
  });

  document.getElementById("downloadLogs").onclick = () => {
    const content = document.getElementById("logsContent").innerText;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "ermdt-logs.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const devicesRef = ref(db, "/devices");
  onValue(devicesRef, (snapshot) => {
    const devices = snapshot.val();
    const list = document.getElementById("deviceList");
    list.innerHTML = "";

    if (devices) {
      Object.entries(devices).forEach(([id, device]) => {
        const item = document.createElement("li");
        item.textContent = `🔌 ${device.name || id} (${device.status || 'Unknown'})`;
        list.appendChild(item);
      });
    } else {
      list.innerHTML = "<li>No devices connected.</li>";
    }
  });
}
