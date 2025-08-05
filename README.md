Here is your **complete `README.md`** file in **copy-paste format**, tailored for your **ERMDT (Educational Remote Device Management Tool)** project:

---

````markdown
# ERMDT – Educational Remote Device Management Tool

**ERMDT** is a powerful, modular, Firebase-powered Android client & web-based admin panel built for IT, security, and educational testing environments.

This system allows instructors, testers, or administrators to:
- View device logs remotely
- Manage remote services
- Monitor connected devices
- Restrict dashboard access to authorized admins only
- Push status or custom updates

---

## 📦 Project Structure

```bash
ERMDT/
├── android-client/             # Android APK source code (Firebase-based)
├── web-admin/                  # Web Admin dashboard
│   ├── index.html
│   ├── app/
│   │   ├── app.js
│   │   └── style.css
│   ├── components/
│   │   ├── auth.js
│   │   └── dashboard.js
│   └── firebase/
│       └── firebase-config.js
└── README.md
````

---

## ✅ Features

### Android Client (ERMDT Client)

* Realtime Firebase connectivity
* Auto-start background service
* Device info logging
* Remote push service support
* Minimal UI for stealth operation

### Web Admin

* ✅ Realtime DB Viewer (device logs, activities)
* ✅ Logs download support
* ✅ Connected device list
* ✅ Send Firebase push updates (WIP)
* ✅ Dashboard restricted to admin-only Firebase users

---

## 🚀 Getting Started

### Prerequisites

* Firebase Project setup
* Firebase Realtime Database enabled
* Firebase Authentication (Email/Password) enabled
* Node.js and npm (for future upgrades)

---

## 🔧 Setup Instructions

### Android App

1. Clone the repo:

   ```bash
   git clone https://github.com/mystery2323/ERMDT.git
   ```
2. Open `android-client/` in Android Studio
3. Replace Firebase config in `google-services.json`
4. Build APK or AAB for your device.

---

### Web Admin Panel

#### 📁 Folder Structure

All files are in pure HTML + JS (no Node server required):

```bash
web-admin/
├── index.html
├── app/
│   ├── app.js
│   └── style.css
├── components/
│   ├── auth.js
│   └── dashboard.js
└── firebase/
    └── firebase-config.js
```

#### ✅ How to Run Locally

Use a simple HTTP server:

```bash
cd web-admin
python3 -m http.server 5173
```

Then visit: [http://localhost:5173](http://localhost:5173)

---

## 🌐 Firebase Configuration Example

In `web-admin/firebase/firebase-config.js`:

```js
const firebaseConfig = {
  apiKey: "AIzaSyD1hSOy6_3ALpLo61i3zAbt3FoZDXlXaI0",
  authDomain: "remoteadmin-a1089.firebaseapp.com",
  databaseURL: "https://remoteadmin-a1089-default-rtdb.firebaseio.com",
  projectId: "remoteadmin-a1089",
  storageBucket: "remoteadmin-a1089.appspot.com",
  messagingSenderId: "187299377871",
  appId: "1:187299377871:web:178af56dc1a34020d23dba",
  measurementId: "G-V0JQEH6X1C"
};
```

---

## ☁️ Deploying on Hostinger Shared Hosting

1. Upload entire `web-admin/` contents to `public_html/ermdt/`
2. Set Firebase config in `firebase-config.js`
3. Update `.htaccess` to handle routing if needed (optional)
4. Access via: `https://yourdomain.com/ermdt/`

---

## 🔐 Admin Restriction Setup

1. Firebase Auth allows only email/password login
2. In Realtime DB, store allowed admin UIDs
3. JS will check current user's UID against admin list before dashboard access

---

## 🧪 Testing Tips

* Install Android APK manually
* Logcat check with:

  ```bash
  adb logcat | findstr com.system.service
  ```
* Test Web Admin with dummy logs in Firebase

---

## 📄 License

This project is for educational and ethical testing purposes only. You **must** have consent from any device/user before using it.

---

## 👥 Credits & Contributions

Maintained by: [@mystery2323](https://github.com/mystery2323)

Feel free to fork or open PRs to add:

* Role-based access
* Enhanced log viewer
* Firebase FCM trigger
* Export to CSV, etc.

```

---

Let me know once you've pasted and committed this. I’ll guide you through the push to GitHub and optionally uploading to Hostinger shared hosting.
```
