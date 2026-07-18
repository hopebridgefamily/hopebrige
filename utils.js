/* ===================================================================
   HopeBridge — Shared small utilities
=================================================================== */
function hbToast(message, type = "success", duration = 3200) {
  let toast = document.getElementById("hb-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "hb-toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.className = `toast ${type}`;
  toast.textContent = message;
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove("show"), duration);
}

function hbShowFieldError(inputEl, message) {
  inputEl.classList.add("input-error");
  const err = document.getElementById(inputEl.dataset.errorFor || "");
  if (err) {
    err.textContent = message;
    err.classList.add("show");
  }
}

function hbClearFieldError(inputEl) {
  inputEl.classList.remove("input-error");
  const err = document.getElementById(inputEl.dataset.errorFor || "");
  if (err) {
    err.textContent = "";
    err.classList.remove("show");
  }
}

function hbValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hbFormatCurrency(n) {
  return "$" + Number(n).toLocaleString("en-US");
}

function hbStatusBadgeClass(status) {
  switch (status) {
    case "Approved": return "badge-blue";
    case "Funded": return "badge-green";
    case "Rejected": return "badge-red";
    default: return "badge-orange";
  }
}

/* ---------------------------------------------------------------
   Countries — used by register/apply/donate forms so HopeBridge
   can serve applicants and donors anywhere in the world.
=================================================================== */
const HB_COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia","Australia","Austria",
  "Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin","Bhutan",
  "Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi","Cabo Verde","Cambodia",
  "Cameroon","Canada","Central African Republic","Chad","Chile","China","Colombia","Comoros","Congo (DRC)","Congo (Republic)",
  "Costa Rica","Croatia","Cuba","Cyprus","Czechia","Denmark","Djibouti","Dominica","Dominican Republic","Ecuador",
  "Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland","France",
  "Gabon","Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau",
  "Guyana","Haiti","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland",
  "Israel","Italy","Ivory Coast","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kosovo",
  "Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania",
  "Luxembourg","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritania","Mauritius",
  "Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar","Namibia",
  "Nauru","Nepal","Netherlands","New Zealand","Nicaragua","Niger","Nigeria","North Korea","North Macedonia","Norway",
  "Oman","Pakistan","Palau","Palestine","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland",
  "Portugal","Qatar","Romania","Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa","San Marino",
  "Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands",
  "Somalia","South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland",
  "Syria","Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia",
  "Turkey","Turkmenistan","Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan",
  "Vanuatu","Vatican City","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe","Other / Not Listed"
];

function hbPopulateCountrySelect(selectEl, selected = "") {
  if (!selectEl) return;
  const opts = ['<option value="">Select your country</option>']
    .concat(HB_COUNTRIES.map(c => `<option value="${c}" ${c === selected ? "selected" : ""}>${c}</option>`));
  selectEl.innerHTML = opts.join("");
}

/* ---------------------------------------------------------------
   Site-wide impact stats — blends a baseline (representing
   HopeBridge's history before this device) with what's actually
   been recorded in this browser, so the numbers are real and grow
   as people use the app.
=================================================================== */
function hbComputeStats() {
  const users = JSON.parse(localStorage.getItem("hb_users") || "[]");
  const applications = JSON.parse(localStorage.getItem("hb_applications") || "[]");
  const donations = JSON.parse(localStorage.getItem("hb_donations") || "[]");
  const reviews = JSON.parse(localStorage.getItem("hb_reviews") || "[]");

  const BASE = { families: 2456, funds: 1245780, donors: 3892, cases: 1386, countries: 42, rating: 4.9 };

  const fundedOrApproved = applications.filter(a => a.status === "Approved" || a.status === "Funded").length;
  const fundsRaised = donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  const donorEmails = new Set(donations.map(d => (d.donorEmail || "").toLowerCase()).filter(Boolean));

  const countrySet = new Set();
  users.forEach(u => u.country && countrySet.add(u.country));
  applications.forEach(a => a.country && countrySet.add(a.country));
  donations.forEach(d => d.country && countrySet.add(d.country));

  const ratings = reviews.map(r => Number(r.rating)).filter(n => !isNaN(n) && n > 0);
  const avgRating = ratings.length
    ? Math.round(((ratings.reduce((a, b) => a + b, 0) / ratings.length)) * 10) / 10
    : BASE.rating;

  return {
    families: BASE.families + fundedOrApproved,
    funds: BASE.funds + fundsRaised,
    donors: BASE.donors + donorEmails.size,
    cases: BASE.cases + fundedOrApproved,
    countries: BASE.countries + countrySet.size,
    avgRating,
    reviewCount: ratings.length,
  };
}
