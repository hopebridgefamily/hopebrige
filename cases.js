/* ===================================================================
   HopeBridge — cases.html: category filter + user-submitted cases
   Applications the admin has marked Approved or Funded are rendered
   here alongside the curated cases, so a user's own submission can
   become a real, donate-able public case once verified.
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  renderDynamicCases();
  initFilters();
});

function escapeHtmlCases(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

function renderDynamicCases() {
  const grid = document.getElementById("all-cases-grid");
  if (!grid) return;

  const applications = JSON.parse(localStorage.getItem("hb_applications") || "[]")
    .filter(a => a.status === "Approved" || a.status === "Funded");

  applications.forEach(app => {
    const category = app.category === "Other Urgent Need" ? "Other Urgent Need" : app.category;
    const card = document.createElement("article");
    card.className = "case-card";
    card.dataset.category = category;
    card.innerHTML = `
      <div class="case-media">
        <div style="width:100%; height:100%; background:linear-gradient(135deg,var(--navy),var(--blue)); display:flex; align-items:center; justify-content:center; color:#fff; font-family:var(--font-display); font-size:2rem; font-weight:700;">
          ${escapeHtmlCases((app.name || "?").charAt(0))}
        </div>
        <span class="case-verified">&#10003; ${app.status === "Funded" ? "FUNDED" : "VERIFIED"}</span>
      </div>
      <div class="case-body">
        <span class="case-tag" style="color:var(--blue);">${escapeHtmlCases(app.categoryLabel || app.category)}</span>
        <h3>Help ${escapeHtmlCases((app.name || "").split(" ")[0] || "This Applicant")}</h3>
        <p class="case-desc">${escapeHtmlCases((app.description || "").slice(0, 110))}${(app.description || "").length > 110 ? "&hellip;" : ""}</p>
        <div class="case-amount">Requesting ${hbFormatCurrency(app.amount)}${app.country ? ` <span>&middot; ${escapeHtmlCases(app.country)}</span>` : ""}</div>
        <a href="donate.html?case=${encodeURIComponent(app.id)}" class="btn btn-primary-blue">&#9829; Donate Now</a>
      </div>
    `;
    grid.appendChild(card);
  });
}

function initFilters() {
  const chips = document.querySelectorAll(".filter-chip");
  const cards = document.querySelectorAll("#all-cases-grid .case-card");

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      const filter = chip.dataset.filter;

      cards.forEach(card => {
        const match = filter === "all" || card.dataset.category === filter;
        card.style.display = match ? "" : "none";
      });
    });
  });
}
