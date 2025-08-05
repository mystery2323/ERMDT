// app/app.js
import { handleAuth } from "../components/auth.js";
import { renderDashboard } from "../components/dashboard.js";

const app = document.getElementById("app");

handleAuth(app, () => {
  renderDashboard(app);
});
