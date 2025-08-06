// components/auth.js
import { auth } from "../firebase/firebase-config.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export function renderLogin(container, onLoginSuccess) {
  container.innerHTML = `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="max-w-md w-full">
        <!-- Logo/Brand -->
        <div class="text-center mb-8">
          <div class="mx-auto h-16 w-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-lg">
            <i class="fas fa-shield-alt text-2xl text-blue-600"></i>
          </div>
          <h1 class="text-3xl font-bold text-white mb-2">ERMDT Admin</h1>
          <p class="text-blue-100">Educational Remote Device Management</p>
        </div>

        <!-- Login Form -->
        <div class="glass-effect rounded-2xl p-8 shadow-2xl">
          <h2 class="text-2xl font-semibold text-white mb-6 text-center">Admin Login</h2>
          
          <form id="loginForm" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-blue-100 mb-2">
                <i class="fas fa-envelope mr-2"></i>Email Address
              </label>
              <input 
                id="email" 
                type="email" 
                placeholder="admin@example.com"
                class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all"
                required
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-blue-100 mb-2">
                <i class="fas fa-lock mr-2"></i>Password
              </label>
              <input 
                id="password" 
                type="password" 
                placeholder="Enter your password"
                class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all"
                required
              />
            </div>
            
            <button 
              id="loginBtn" 
              type="submit"
              class="w-full bg-white text-blue-600 py-3 px-4 rounded-lg font-semibold hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span id="loginBtnText">
                <i class="fas fa-sign-in-alt mr-2"></i>Sign In
              </span>
              <span id="loginSpinner" class="hidden">
                <i class="fas fa-spinner fa-spin mr-2"></i>Signing In...
              </span>
            </button>
          </form>
          
          <div id="error" class="mt-4 p-3 bg-red-500/20 border border-red-300/30 rounded-lg text-red-100 text-sm hidden">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            <span id="errorText"></span>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="text-center mt-8">
          <p class="text-blue-200 text-sm">
            <i class="fas fa-info-circle mr-1"></i>
            For educational and authorized testing purposes only
          </p>
        </div>
      </div>
    </div>
  `;

  const loginForm = document.getElementById("loginForm");
  const loginBtn = document.getElementById("loginBtn");
  const loginBtnText = document.getElementById("loginBtnText");
  const loginSpinner = document.getElementById("loginSpinner");
  const errorDiv = document.getElementById("error");
  const errorText = document.getElementById("errorText");

  function showError(message) {
    errorText.textContent = message;
    errorDiv.classList.remove("hidden");
  }

  function hideError() {
    errorDiv.classList.add("hidden");
  }

  function setLoading(loading) {
    loginBtn.disabled = loading;
    if (loading) {
      loginBtnText.classList.add("hidden");
      loginSpinner.classList.remove("hidden");
    } else {
      loginBtnText.classList.remove("hidden");
      loginSpinner.classList.add("hidden");
    }
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    hideError();
    
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
      showError("Please fill in all fields");
      return;
    }

    setLoading(true);

    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        onLoginSuccess();
      })
      .catch((error) => {
        setLoading(false);
        let errorMessage = "Login failed. Please try again.";
        
        switch (error.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
            errorMessage = "Invalid email or password";
            break;
          case 'auth/too-many-requests':
            errorMessage = "Too many failed attempts. Please try again later";
            break;
          case 'auth/network-request-failed':
            errorMessage = "Network error. Please check your connection";
            break;
        }
        
        showError(errorMessage);
      });
  });
}

export function handleAuth(container, onLoginSuccess) {
  // Hide loading screen after a short delay
  setTimeout(() => {
    const loadingScreen = document.getElementById("loadingScreen");
    if (loadingScreen) {
      loadingScreen.style.opacity = "0";
      setTimeout(() => loadingScreen.remove(), 300);
    }
  }, 1000);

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
