// components/auth.js
import { auth } from "../firebase/firebase-config.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

export function renderLogin(container, onLoginSuccess) {
  container.innerHTML = `
    <h2 class="text-2xl font-semibold mb-4">Admin Login</h2>
    <input id="email" type="email" placeholder="Email" class="mb-2 p-2 border rounded w-full" />
    <input id="password" type="password" placeholder="Password" class="mb-4 p-2 border rounded w-full" />
    <button id="loginBtn" class="bg-blue-600 text-white px-4 py-2 rounded">Login</button>
    <div id="error" class="text-red-500 mt-2"></div>
  `;

  document.getElementById("loginBtn").addEventListener("click", () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        onLoginSuccess();
      })
      .catch((error) => {
        document.getElementById("error").innerText = error.message;
      });
  });
}

export function handleAuth(container, onLoginSuccess) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      onLoginSuccess();
    } else {
      renderLogin(container, onLoginSuccess);
    }
  });
}

export function logoutUser() {
  return signOut(auth);
}
