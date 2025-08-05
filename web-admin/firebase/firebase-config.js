// firebase/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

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

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
