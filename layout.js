/* ===================================================================
   HopeBridge — Shared layout: header, footer, mobile nav, auth-aware nav
=================================================================== */
(function () {
  const NAV_ITEMS = [
    { label: "Home", href: "index.html" },
    { label: "Apply for Help", href: "apply.html" },
    { label: "Donate", href: "donate.html" },
    { label: "Verified Cases", href: "cases.html" },
    { label: "Dashboard", href: "dashboard.html" },
  ];

  const BRAND_SVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7" cy="7" r="3" stroke="white" stroke-width="1.8"/>
      <circle cx="17" cy="7" r="3" stroke="white" stroke-width="1.8"/>
      <path d="M2 20c0-3 2.5-5 5-5s5 2 5 5" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M12 20c0-3 2.5-5 5-5s5 2 5 5" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;

  function currentPage() {
    const p = window.location.pathname.split("/").pop();
    return p === "" ? "index.html" : p;
  }

  function renderHeader() {
    const mount = document.getElementById("site-header");
    if (!mount) return;
    const page = currentPage();
    const user = HB.currentUser();
    const isAdmin = user && user.role === "admin";

    const items = isAdmin
      ? [{ label: "Admin Panel", href: "admin.html" }]
      : NAV_ITEMS.filter(item => item.href !== "dashboard.html" || user);

    const links = items
      .map(item => `<a href="${item.href}" class="${page === item.href ? "active" : ""}">${item.label}</a>`)
      .join("");

    const actions = user
      ? `<div class="nav-user">
           <div class="nav-avatar">${HB.initials(user.name)}</div>
           <span class="nav-user-name">${user.name.split(" ")[0]}</span>
         </div>
         <button class="btn btn-outline" id="logout-btn" type="button">Logout</button>`
      : `<a href="login.html" class="btn btn-outline">Login</a>
         <a href="register.html" class="btn btn-primary-blue">Register</a>`;

    mount.innerHTML = `
      <header class="site-header">
        <div class="nav-wrap">
          <a href="index.html" class="brand">
            <span class="brand-mark">${BRAND_SVG}</span>
            <span class="brand-text">
              <span class="brand-name">Hope<span>Bridge</span></span>
              <span class="brand-tag">Connecting Compassion with Urgent Need.</span>
            </span>
          </a>
          <nav class="nav-links" id="nav-links">${links}</nav>
          <div class="nav-actions">${actions}</div>
          <button class="nav-toggle" id="nav-toggle" aria-label="Toggle menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </header>`;

    const toggle = document.getElementById("nav-toggle");
    const navLinks = document.getElementById("nav-links");
    toggle.addEventListener("click", () => navLinks.classList.toggle("open"));

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        HB.logout();
        window.location.href = "index.html";
      });
    }
  }

  function renderFooter() {
    const mount = document.getElementById("site-footer");
    if (!mount) return;
    const year = new Date().getFullYear();
    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <div class="brand">
                <span class="brand-mark">${BRAND_SVG}</span>
                <span class="brand-name" style="color:#fff;">Hope<span style="color:var(--green);">Bridge</span></span>
              </div>
              <p>Connecting compassion with urgent need &mdash; emergency financial assistance for individuals and families in crisis.</p>
              <div class="footer-social">
                <a href="#" aria-label="Facebook">f</a>
                <a href="#" aria-label="Twitter">x</a>
                <a href="#" aria-label="Instagram">ig</a>
                <a href="#" aria-label="LinkedIn">in</a>
              </div>
            </div>
            <div class="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="index.html">Home</a></li>
                <li><a href="index.html#how-it-works">How It Works</a></li>
                <li><a href="apply.html">Apply for Help</a></li>
                <li><a href="donate.html">Donate</a></li>
                <li><a href="cases.html">Verified Cases</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>For Applicants</h4>
              <ul>
                <li><a href="register.html">Create Account</a></li>
                <li><a href="apply.html">Apply for Assistance</a></li>
                <li><a href="dashboard.html">Check Application Status</a></li>
                <li><a href="#faqs">FAQs</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>For Donors</h4>
              <ul>
                <li><a href="cases.html">Browse Cases</a></li>
                <li><a href="donate.html">How to Donate</a></li>
                <li><a href="donate.html">Donation Methods</a></li>
                <li><a href="#faqs">FAQs</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>Contact Us</h4>
              <ul class="footer-contact">
                <li>&#9742; +1 (555) 123-4567</li>
                <li>&#9993; info@hopebridge.org</li>
                <li>&#128205; 123 Hope Street, Nairobi, Kenya</li>
                <li>&#128337; Mon &ndash; Fri: 8:00 AM &ndash; 6:00 PM</li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; ${year} HopeBridge. All rights reserved.</span>
            <span><a href="#">Privacy Policy</a><a href="#">Terms of Service</a></span>
          </div>
        </div>
      </footer>`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
  });
})();
