/* ===================================================================
   HopeBridge — donate.html logic
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const preselect = params.get("case");

  const casePicks = document.querySelectorAll(".case-pick");
  const amtButtons = document.querySelectorAll(".amt-btn");
  const customAmount = document.getElementById("custom-amount");
  const amountLabel = document.getElementById("donate-amount-label");
  const dynamicBanner = document.getElementById("dynamic-case-banner");
  let currentAmount = 25;
  let selectedCase = "general";
  let selectedCaseName = "General Relief Fund";

  if (preselect) {
    const match = document.querySelector(`.case-pick[data-case="${preselect}"]`);
    if (match) {
      selectCase(match);
    } else {
      // Might be a user-submitted application, verified and shown on cases.html
      const apps = JSON.parse(localStorage.getItem("hb_applications") || "[]");
      const appMatch = apps.find(a => a.id === preselect && (a.status === "Approved" || a.status === "Funded"));
      if (appMatch) {
        selectedCase = appMatch.id;
        selectedCaseName = `${appMatch.name} — ${appMatch.categoryLabel || appMatch.category}`;
        if (dynamicBanner) {
          dynamicBanner.style.display = "block";
          dynamicBanner.textContent = `You're donating toward: ${selectedCaseName}`;
        }
      }
    }
  }

  casePicks.forEach(pick => {
    pick.addEventListener("click", () => selectCase(pick));
    pick.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCase(pick); }
    });
  });

  function selectCase(pick) {
    casePicks.forEach(p => p.classList.remove("active"));
    pick.classList.add("active");
    selectedCase = pick.dataset.case;
    selectedCaseName = pick.dataset.name;
    if (dynamicBanner) dynamicBanner.style.display = "none";
  }

  amtButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      amtButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentAmount = Number(btn.dataset.amt);
      customAmount.value = "";
      hbClearFieldError(customAmount);
      updateLabel();
    });
  });

  customAmount.addEventListener("input", () => {
    hbClearFieldError(customAmount);
    if (customAmount.value) {
      amtButtons.forEach(b => b.classList.remove("active"));
      currentAmount = Number(customAmount.value);
    } else {
      currentAmount = Number(document.querySelector(".amt-btn.active")?.dataset.amt || 25);
    }
    updateLabel();
  });

  function updateLabel() {
    amountLabel.textContent = hbFormatCurrency(currentAmount || 0);
  }
  updateLabel();

  // Basic card number spacing
  const cardNumber = document.getElementById("card-number");
  cardNumber.addEventListener("input", () => {
    let digits = cardNumber.value.replace(/\D/g, "").slice(0, 16);
    cardNumber.value = digits.replace(/(.{4})/g, "$1 ").trim();
    hbClearFieldError(cardNumber);
  });
  const cardExpiry = document.getElementById("card-expiry");
  cardExpiry.addEventListener("input", () => {
    let digits = cardExpiry.value.replace(/\D/g, "").slice(0, 4);
    cardExpiry.value = digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
    hbClearFieldError(cardExpiry);
  });
  const cardCvc = document.getElementById("card-cvc");
  cardCvc.addEventListener("input", () => hbClearFieldError(cardCvc));

  const donorName = document.getElementById("donor-name");
  const donorEmail = document.getElementById("donor-email");
  const donorCountry = document.getElementById("donor-country");
  [donorName, donorEmail].forEach(input => input.addEventListener("input", () => hbClearFieldError(input)));
  donorCountry.addEventListener("change", () => hbClearFieldError(donorCountry));

  // Pre-fill if logged in
  const user = HB.currentUser();
  hbPopulateCountrySelect(donorCountry, user ? user.country : "");
  if (user) {
    donorName.value = user.name;
    donorEmail.value = user.email;
  }

  const form = document.getElementById("donate-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    if (!currentAmount || currentAmount <= 0) {
      hbShowFieldError(customAmount, "Choose or enter a donation amount.");
      valid = false;
    }
    if (donorName.value.trim().length < 2) { hbShowFieldError(donorName, "Enter your full name."); valid = false; }
    if (!hbValidEmail(donorEmail.value.trim())) { hbShowFieldError(donorEmail, "Enter a valid email address."); valid = false; }
    if (!donorCountry.value) { hbShowFieldError(donorCountry, "Select your country."); valid = false; }

    const digitsOnly = cardNumber.value.replace(/\D/g, "");
    if (digitsOnly.length !== 16) { hbShowFieldError(cardNumber, "Enter a 16-digit card number."); valid = false; }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.value)) { hbShowFieldError(cardExpiry, "Use MM/YY format."); valid = false; }
    if (!/^\d{3,4}$/.test(cardCvc.value)) { hbShowFieldError(cardCvc, "Enter a valid CVC."); valid = false; }

    if (!valid) return;

    // Record a lightweight donation for the dashboard & admin panel
    const donations = JSON.parse(localStorage.getItem("hb_donations") || "[]");
    donations.push({
      id: "don_" + Date.now(),
      donorEmail: donorEmail.value.trim(),
      donorName: donorName.value.trim(),
      country: donorCountry.value,
      caseId: selectedCase,
      caseName: selectedCaseName,
      amount: currentAmount,
      monthly: document.getElementById("monthly").checked,
      date: new Date().toISOString(),
    });
    localStorage.setItem("hb_donations", JSON.stringify(donations));

    form.style.display = "none";
    document.getElementById("donate-success").classList.add("show");
    hbToast(`Thank you for your ${hbFormatCurrency(currentAmount)} donation!`, "success");
  });
});
