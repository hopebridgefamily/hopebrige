/* ===================================================================
   HopeBridge — apply.html: multi-step form logic
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const steps = document.querySelectorAll(".pstep");
  const sections = document.querySelectorAll(".form-section");
  const form = document.getElementById("apply-form");
  const successBox = document.getElementById("submit-success");

  const countrySelect = document.getElementById("apply-country");
  const categorySelect = document.getElementById("category");
  const schoolAidField = document.getElementById("school-aid-field");
  const schoolAidType = document.getElementById("school-aid-type");
  const otherCategoryField = document.getElementById("other-category-field");
  const otherCategory = document.getElementById("other-category");

  // Pre-fill country/email from the logged-in user if there is one
  const currentUser = HB.currentUser();
  hbPopulateCountrySelect(countrySelect, currentUser ? currentUser.country : "");
  if (currentUser) {
    document.getElementById("full-name").value = currentUser.name || "";
    document.getElementById("apply-email").value = currentUser.email || "";
  }

  categorySelect.addEventListener("change", () => {
    hbClearFieldError(categorySelect);
    schoolAidField.style.display = categorySelect.value === "School Aid" ? "block" : "none";
    otherCategoryField.style.display = categorySelect.value === "Other Urgent Need" ? "block" : "none";
    if (categorySelect.value !== "School Aid") { schoolAidType.value = ""; hbClearFieldError(schoolAidType); }
    if (categorySelect.value !== "Other Urgent Need") { otherCategory.value = ""; hbClearFieldError(otherCategory); }
  });

  function goToStep(n) {
    sections.forEach(s => s.classList.toggle("active", s.dataset.section === String(n)));
    steps.forEach(s => {
      const stepNum = Number(s.dataset.step);
      s.classList.toggle("active", stepNum === n);
      s.classList.toggle("done", stepNum < n);
    });
    window.scrollTo({ top: document.querySelector(".form-shell").offsetTop - 30, behavior: "smooth" });
    if (n === 3) buildReview();
  }

  document.querySelectorAll(".next-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.next);
      if (target === 2 && !validateStep1()) return;
      if (target === 3 && !validateStep2()) return;
      goToStep(target);
    });
  });

  document.querySelectorAll(".prev-btn").forEach(btn => {
    btn.addEventListener("click", () => goToStep(Number(btn.dataset.prev)));
  });

  function validateStep1() {
    let valid = true;
    const name = document.getElementById("full-name");
    const email = document.getElementById("apply-email");
    const phone = document.getElementById("apply-phone");
    const location = document.getElementById("location");

    [name, email, phone, location, countrySelect].forEach(hbClearFieldError);

    if (name.value.trim().length < 2) { hbShowFieldError(name, "Enter your full name."); valid = false; }
    if (!hbValidEmail(email.value.trim())) { hbShowFieldError(email, "Enter a valid email address."); valid = false; }
    if (phone.value.trim().length < 7) { hbShowFieldError(phone, "Enter a valid phone number."); valid = false; }
    if (location.value.trim().length < 2) { hbShowFieldError(location, "Enter your city or location."); valid = false; }
    if (!countrySelect.value) { hbShowFieldError(countrySelect, "Select your country."); valid = false; }
    return valid;
  }

  function validateStep2() {
    let valid = true;
    const amount = document.getElementById("amount-needed");
    const description = document.getElementById("description");

    [categorySelect, amount, description, schoolAidType, otherCategory].forEach(hbClearFieldError);

    if (!categorySelect.value) { hbShowFieldError(categorySelect, "Select a category."); valid = false; }
    if (categorySelect.value === "School Aid" && !schoolAidType.value) {
      hbShowFieldError(schoolAidType, "Select the type of school aid you need.");
      valid = false;
    }
    if (categorySelect.value === "Other Urgent Need" && otherCategory.value.trim().length < 3) {
      hbShowFieldError(otherCategory, "Briefly describe the type of help you need.");
      valid = false;
    }
    if (!amount.value || Number(amount.value) <= 0) { hbShowFieldError(amount, "Enter the amount you need."); valid = false; }
    if (description.value.trim().length < 40) { hbShowFieldError(description, "Please share a bit more detail (40+ characters)."); valid = false; }
    return valid;
  }

  function categoryLabel() {
    if (categorySelect.value === "School Aid" && schoolAidType.value) {
      return `School Aid — ${schoolAidType.value}`;
    }
    if (categorySelect.value === "Other Urgent Need" && otherCategory.value.trim()) {
      return `Other — ${otherCategory.value.trim()}`;
    }
    return categorySelect.value;
  }

  function buildReview() {
    const box = document.getElementById("review-summary");
    box.innerHTML = `
      <strong>${escapeHtml(document.getElementById("full-name").value)}</strong> &middot; ${escapeHtml(document.getElementById("location").value)}, ${escapeHtml(countrySelect.value)}<br>
      ${escapeHtml(document.getElementById("apply-email").value)} &middot; ${escapeHtml(document.getElementById("apply-phone").value)}
      <hr style="border:none; border-top:1px solid var(--border); margin:14px 0;">
      <strong>Category:</strong> ${escapeHtml(categoryLabel())}<br>
      <strong>Amount requested:</strong> ${hbFormatCurrency(document.getElementById("amount-needed").value || 0)}<br>
      <strong>Situation:</strong> ${escapeHtml(document.getElementById("description").value)}
    `;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const confirmBox = document.getElementById("confirm-truth");
    const confirmError = document.getElementById("confirm-truth-error");
    if (!confirmBox.checked) {
      confirmError.textContent = "Please confirm before submitting.";
      confirmError.classList.add("show");
      return;
    }
    confirmError.classList.remove("show");

    // Save a lightweight record of the application for the dashboard & admin panel
    const user = HB.currentUser();
    const applications = JSON.parse(localStorage.getItem("hb_applications") || "[]");
    applications.push({
      id: "app_" + Date.now(),
      userEmail: user ? user.email : (document.getElementById("apply-email").value || "guest"),
      name: document.getElementById("full-name").value,
      location: document.getElementById("location").value,
      country: countrySelect.value,
      category: categorySelect.value,
      schoolAidType: schoolAidType.value || "",
      customCategory: otherCategory.value.trim() || "",
      categoryLabel: categoryLabel(),
      description: document.getElementById("description").value,
      amount: Number(document.getElementById("amount-needed").value || 0),
      status: "Under Review",
      adminNote: "",
      submittedAt: new Date().toISOString(),
    });
    localStorage.setItem("hb_applications", JSON.stringify(applications));

    form.style.display = "none";
    document.querySelector(".progress-steps").style.display = "none";
    successBox.classList.add("show");
    hbToast("Application submitted successfully!", "success");
  });
});
