/* ===================================================================
   HopeBridge — Mock authentication layer (localStorage based)
   NOTE: This is a client-side demo only. A real app must verify
   credentials and hash passwords on a server.
=================================================================== */
const HB = (function () {
  const USERS_KEY = "hb_users";
  const SESSION_KEY = "hb_session";

  function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  // Seed a built-in admin account once, so there's always a way into
  // the admin panel without exposing "admin" as a public registration
  // option. Demo credentials only — not for production use.
  function seedAdmin() {
    const users = getUsers();
    if (!users.some(u => u.role === "admin")) {
      users.push({
        id: "u_admin_seed",
        name: "HopeBridge Admin",
        email: "admin@hopebridge.org",
        phone: "",
        password: "Admin@123",
        role: "admin",
      });
      saveUsers(users);
    }
  }
  seedAdmin();

  function findUser(email) {
    return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  function register({ name, email, phone, password, role, country }) {
    if (findUser(email)) {
      return { ok: false, message: "An account with that email already exists." };
    }
    const users = getUsers();
    const user = { id: "u_" + Date.now(), name, email, phone, password, role, country: country || "" };
    users.push(user);
    saveUsers(users);
    setSession(user);
    return { ok: true, user };
  }

  function login(email, password) {
    const user = findUser(email);
    if (!user || user.password !== password) {
      return { ok: false, message: "Incorrect email or password." };
    }
    setSession(user);
    return { ok: true, user };
  }

  function setSession(user) {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role, country: user.country || "" })
    );
  }

  function currentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function initials(name) {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(n => n[0].toUpperCase())
      .join("");
  }

  function requireAuth(redirectTo = "login.html") {
    if (!currentUser()) {
      window.location.href = redirectTo;
      return null;
    }
    return currentUser();
  }

  function requireAdmin(redirectTo = "login.html") {
    const user = currentUser();
    if (!user) {
      window.location.href = redirectTo;
      return null;
    }
    if (user.role !== "admin") {
      window.location.href = "dashboard.html";
      return null;
    }
    return user;
  }

  return {
    register,
    login,
    logout,
    currentUser,
    initials,
    requireAuth,
    requireAdmin,
    getUsers,
  };
})();
