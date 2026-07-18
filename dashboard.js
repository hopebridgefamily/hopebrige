/* ===================================================================
   HopeBridge — dashboard.html logic
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const user = HB.requireAuth("login.html");
  if (!user) return;

  if (user.role === "admin") {
    window.location.href = "admin.html";
    return;
  }

  document.getElementById("dash-greeting").textContent = `Welcome back, ${user.name.split(" ")[0]}`;

  const applications = JSON.parse(localStorage.getItem("hb_applications") || "[]")
    .filter(a => a.userEmail === user.email);
  const donations = JSON.parse(localStorage.getItem("hb_donations") || "[]")
    .filter(d => d.donorEmail === user.email);

  document.getElementById("stat-applications").textContent = applications.length;
  document.getElementById("stat-donations").textContent = donations.length;
  const total = donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  document.getElementById("stat-total-donated").textContent = hbFormatCurrency(total);

  const appsList = document.getElementById("applications-list");
  if (!applications.length) {
    appsList.innerHTML = `
      <div class="dash-empty">
        <p style="margin-bottom:14px;">You haven't submitted any applications yet.</p>
        <a href="apply.html" class="btn btn-primary-green">Apply for Help</a>
      </div>`;
  } else {
    appsList.innerHTML = applications.map(app => `
      <div class="dash-card" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <strong>${escapeHtml(app.categoryLabel || app.category)}</strong>
            <div style="font-size:.85rem; color:var(--text-soft);">
              Submitted ${new Date(app.submittedAt).toLocaleDateString()}${app.country ? " &middot; " + escapeHtml(app.country) : ""} &middot; Requested ${hbFormatCurrency(app.amount)}
            </div>
          </div>
          <span class="badge ${hbStatusBadgeClass(app.status)}">${escapeHtml(app.status)}</span>
        </div>
        ${app.adminNote ? `
          <div style="margin-top:12px; padding:12px 14px; background:var(--bg); border-radius:10px; font-size:.85rem; color:var(--text-muted);">
            <strong style="color:var(--navy);">Note from HopeBridge:</strong> ${escapeHtml(app.adminNote)}
          </div>` : ""}
      </div>
    `).join("");
  }

  const donsList = document.getElementById("donations-list");
  if (!donations.length) {
    donsList.innerHTML = `
      <div class="dash-empty">
        <p style="margin-bottom:14px;">You haven't made any donations yet.</p>
        <a href="donate.html" class="btn btn-primary-blue">Browse Cases &amp; Donate</a>
      </div>`;
  } else {
    donsList.innerHTML = donations.map(d => `
      <div class="dash-card" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:10px;">
        <div>
          <strong>${escapeHtml(d.caseName)}</strong>
          <div style="font-size:.85rem; color:var(--text-soft);">${new Date(d.date).toLocaleDateString()}${d.monthly ? " &middot; Monthly" : ""}</div>
        </div>
        <span style="font-weight:700; color:var(--green-dark);">${hbFormatCurrency(d.amount)}</span>
      </div>
    `).join("");
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  // ---- Reviews ----
  const starButtons = document.querySelectorAll("#review-stars .star-btn");
  const starsWrap = document.getElementById("review-stars");
  const commentBox = document.getElementById("review-comment");
  const submittedNote = document.getElementById("review-submitted-note");

  function getReviews() { return JSON.parse(localStorage.getItem("hb_reviews") || "[]"); }
  function saveReviews(list) { localStorage.setItem("hb_reviews", JSON.stringify(list)); }

  function paintStars(rating) {
    starButtons.forEach(btn => btn.classList.toggle("active", Number(btn.dataset.value) <= rating));
  }

  // Pre-fill with the user's existing review, if any
  const existingReview = getReviews().find(r => r.email === user.email);
  if (existingReview) {
    starsWrap.dataset.rating = existingReview.rating;
    paintStars(existingReview.rating);
    commentBox.value = existingReview.comment;
  }

  starButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      starsWrap.dataset.rating = btn.dataset.value;
      paintStars(Number(btn.dataset.value));
      document.getElementById("review-rating-error").textContent = "";
      document.getElementById("review-rating-error").classList.remove("show");
    });
  });

  document.getElementById("submit-review-btn").addEventListener("click", () => {
    const rating = Number(starsWrap.dataset.rating || 0);
    const ratingError = document.getElementById("review-rating-error");
    let valid = true;

    if (!rating) {
      ratingError.textContent = "Select a star rating.";
      ratingError.classList.add("show");
      valid = false;
    } else {
      ratingError.classList.remove("show");
    }
    if (commentBox.value.trim().length < 10) {
      hbShowFieldError(commentBox, "Share a few words about your experience (10+ characters).");
      valid = false;
    } else {
      hbClearFieldError(commentBox);
    }
    if (!valid) return;

    const reviews = getReviews().filter(r => r.email !== user.email);
    reviews.push({
      id: "rev_" + Date.now(),
      name: user.name,
      email: user.email,
      country: user.country || "",
      rating,
      comment: commentBox.value.trim(),
      date: new Date().toISOString(),
    });
    saveReviews(reviews);

    submittedNote.style.display = "inline";
    hbToast("Thanks for your review!", "success");
  });
});
