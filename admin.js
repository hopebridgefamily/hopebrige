/* ===================================================================
   HopeBridge — admin.html logic
   Reads the same localStorage records the user-facing pages write
   (hb_users, hb_applications, hb_donations, hb_reviews) so every
   registration, application, donation, and review made by a user
   shows up here. Status changes and notes written here are saved
   back to hb_applications, so the user's own dashboard reflects
   them the next time it loads — that's how users and admin stay
   in sync without a real backend.
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const admin = HB.requireAdmin("login.html");
  if (!admin) return;

  document.getElementById("admin-greeting").textContent = `Admin Panel — ${admin.name.split(" ")[0]}`;

  const STATUS_OPTIONS = ["Under Review", "Approved", "Funded", "Rejected"];
  let appsFilter = "all";

  function getApplications() { return JSON.parse(localStorage.getItem("hb_applications") || "[]"); }
  function saveApplications(list) { localStorage.setItem("hb_applications", JSON.stringify(list)); }
  function getDonations() { return JSON.parse(localStorage.getItem("hb_donations") || "[]"); }
  function saveDonations(list) { localStorage.setItem("hb_donations", JSON.stringify(list)); }
  function getReviews() { return JSON.parse(localStorage.getItem("hb_reviews") || "[]"); }
  function saveReviews(list) { localStorage.setItem("hb_reviews", JSON.stringify(list)); }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  function renderAll() {
    const users = HB.getUsers();
    const applications = getApplications();
    const donations = getDonations();
    const reviews = getReviews();

    // ---- Stats (raw, internal numbers — not the public marketing blend) ----
    document.getElementById("stat-users").textContent = users.length;
    document.getElementById("stat-apps").textContent = applications.length;
    document.getElementById("stat-dons").textContent = donations.length;
    const totalRaised = donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);
    document.getElementById("stat-raised").textContent = hbFormatCurrency(totalRaised);

    const countrySet = new Set();
    users.forEach(u => u.country && countrySet.add(u.country));
    applications.forEach(a => a.country && countrySet.add(a.country));
    document.getElementById("stat-countries").textContent = countrySet.size;

    const ratings = reviews.map(r => Number(r.rating)).filter(n => !isNaN(n) && n > 0);
    document.getElementById("stat-rating").textContent = ratings.length
      ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) + " / 5"
      : "—";

    // ---- Applications table ----
    const appsBody = document.getElementById("apps-tbody");
    const filtered = appsFilter === "all" ? applications : applications.filter(a => a.status === appsFilter);
    document.getElementById("apps-empty").style.display = filtered.length ? "none" : "block";
    appsBody.innerHTML = filtered
      .slice()
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
      .map(app => `
        <tr data-id="${app.id}">
          <td>
            <strong>${escapeHtml(app.name)}</strong>
            <div class="table-sub">${escapeHtml(app.userEmail)}</div>
          </td>
          <td>${escapeHtml(app.categoryLabel || app.category)}</td>
          <td>${escapeHtml(app.country || "—")}</td>
          <td>${hbFormatCurrency(app.amount)}</td>
          <td>${new Date(app.submittedAt).toLocaleDateString()}</td>
          <td>
            <select class="input status-select" data-id="${app.id}">
              ${STATUS_OPTIONS.map(s => `<option value="${s}" ${s === app.status ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td>
            <input class="input note-input" data-id="${app.id}" type="text" placeholder="Add a note for the applicant&hellip;" value="${escapeHtml(app.adminNote || "")}" style="min-width:200px;">
          </td>
          <td><button type="button" class="btn-ghost delete-app" data-id="${app.id}">Delete</button></td>
        </tr>
      `).join("");

    // ---- Donations table ----
    const donsBody = document.getElementById("dons-tbody");
    document.getElementById("dons-empty").style.display = donations.length ? "none" : "block";
    donsBody.innerHTML = donations
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(d => `
        <tr data-id="${d.id}">
          <td>
            <strong>${escapeHtml(d.donorName)}</strong>
            <div class="table-sub">${escapeHtml(d.donorEmail)}</div>
          </td>
          <td>${escapeHtml(d.caseName)}</td>
          <td>${hbFormatCurrency(d.amount)}</td>
          <td>${d.monthly ? "Monthly" : "One-time"}</td>
          <td>${new Date(d.date).toLocaleDateString()}</td>
          <td><button type="button" class="btn-ghost delete-don" data-id="${d.id}">Delete</button></td>
        </tr>
      `).join("");

    // ---- Users table ----
    const usersBody = document.getElementById("users-tbody");
    usersBody.innerHTML = users
      .map(u => {
        const userApps = applications.filter(a => a.userEmail === u.email).length;
        const userDons = donations.filter(d => d.donorEmail === u.email).length;
        return `
          <tr>
            <td><strong>${escapeHtml(u.name)}</strong></td>
            <td>${escapeHtml(u.email)}</td>
            <td>${escapeHtml(u.phone || "—")}</td>
            <td>${escapeHtml(u.country || "—")}</td>
            <td><span class="badge ${u.role === "admin" ? "badge-purple" : "badge-blue"}">${escapeHtml(u.role)}</span></td>
            <td>${userApps}</td>
            <td>${userDons}</td>
          </tr>
        `;
      }).join("");

    // ---- Reviews table ----
    const reviewsBody = document.getElementById("reviews-tbody");
    document.getElementById("reviews-empty").style.display = reviews.length ? "none" : "block";
    reviewsBody.innerHTML = reviews
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(r => `
        <tr data-id="${r.id}">
          <td>
            <strong>${escapeHtml(r.name)}</strong>
            <div class="table-sub">${escapeHtml(r.email || "")}</div>
          </td>
          <td>${escapeHtml(r.country || "—")}</td>
          <td>${"&#9733;".repeat(r.rating)}${"&#9734;".repeat(5 - r.rating)}</td>
          <td style="max-width:320px;">${escapeHtml(r.comment)}</td>
          <td>${new Date(r.date).toLocaleDateString()}</td>
          <td><button type="button" class="btn-ghost delete-review" data-id="${r.id}">Delete</button></td>
        </tr>
      `).join("");

    // Re-attach handlers each render since the tbody HTML is rebuilt
    appsBody.querySelectorAll(".status-select").forEach(sel => {
      sel.addEventListener("change", () => {
        const list = getApplications();
        const record = list.find(a => a.id === sel.dataset.id);
        if (!record) return;
        record.status = sel.value;
        saveApplications(list);
        hbToast(`Status updated to "${sel.value}" for ${record.name}.`, "success");
        renderAll();
      });
    });

    appsBody.querySelectorAll(".note-input").forEach(input => {
      input.addEventListener("change", () => {
        const list = getApplications();
        const record = list.find(a => a.id === input.dataset.id);
        if (!record) return;
        record.adminNote = input.value.trim();
        saveApplications(list);
        hbToast("Note saved — the applicant will see it on their dashboard.", "success");
      });
    });

    appsBody.querySelectorAll(".delete-app").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this application? This cannot be undone.")) return;
        saveApplications(getApplications().filter(a => a.id !== btn.dataset.id));
        renderAll();
      });
    });

    donsBody.querySelectorAll(".delete-don").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this donation record? This cannot be undone.")) return;
        saveDonations(getDonations().filter(d => d.id !== btn.dataset.id));
        renderAll();
      });
    });

    reviewsBody.querySelectorAll(".delete-review").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this review? This cannot be undone.")) return;
        saveReviews(getReviews().filter(r => r.id !== btn.dataset.id));
        renderAll();
      });
    });
  }

  // ---- Tabs ----
  document.querySelectorAll(".admin-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".admin-panel").forEach(p => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`panel-${tab.dataset.tab}`).classList.add("active");
    });
  });

  // ---- Filter ----
  document.getElementById("apps-filter").addEventListener("change", (e) => {
    appsFilter = e.target.value;
    renderAll();
  });

  // ---- Manual refresh ----
  document.getElementById("refresh-btn").addEventListener("click", renderAll);

  // ---- Auto-refresh when a user updates data in another tab ----
  window.addEventListener("storage", (e) => {
    if (["hb_users", "hb_applications", "hb_donations", "hb_reviews"].includes(e.key)) {
      renderAll();
    }
  });

  renderAll();
});
