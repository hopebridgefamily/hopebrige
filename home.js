/* ===================================================================
   HopeBridge — index.html interactive behaviour
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  applyLiveStats();
  animateCounters();
  initCaseCarousel();
  initTestimonialCarousel();
  renderReviews();
  initFaqAccordion();
});

/* ---- Pull real numbers from localStorage into the stat bar before animating ---- */
function applyLiveStats() {
  const stats = hbComputeStats();
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.dataset.count = value;
  };
  set("stat-families", stats.families);
  set("stat-funds", stats.funds);
  set("stat-donors", stats.donors);
  set("stat-cases", stats.cases);
  set("stat-countries", stats.countries);

  const ratingEl = document.getElementById("stat-avg-rating");
  if (ratingEl) ratingEl.textContent = stats.avgRating.toFixed(1);
  const countEl = document.getElementById("stat-review-count");
  if (countEl) countEl.textContent = stats.reviewCount ? `From ${stats.reviewCount} reviews` : "From families and donors";

  const summaryRating = document.getElementById("review-summary-rating");
  if (summaryRating) summaryRating.textContent = stats.avgRating.toFixed(1);
  const summaryStars = document.getElementById("review-summary-stars");
  if (summaryStars) {
    const full = Math.round(stats.avgRating);
    summaryStars.innerHTML = "&#9733;".repeat(full) + "&#9734;".repeat(5 - full);
  }
  const summaryCount = document.getElementById("review-summary-count");
  if (summaryCount) summaryCount.textContent = stats.reviewCount
    ? `Average rating across ${stats.reviewCount} review${stats.reviewCount === 1 ? "" : "s"}`
    : "Be the first to leave a review from your dashboard";
}

/* ---- Render real user reviews (falls back to a friendly empty state) ---- */
function renderReviews() {
  const wrap = document.getElementById("review-grid");
  if (!wrap) return;
  const reviews = JSON.parse(localStorage.getItem("hb_reviews") || "[]")
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  if (!reviews.length) {
    wrap.innerHTML = `
      <div class="dash-empty" style="grid-column:1/-1;">
        <p>No reviews yet — be the first to share your experience from your dashboard.</p>
      </div>`;
    return;
  }

  wrap.innerHTML = reviews.map(r => `
    <div class="review-card">
      <span class="review-stars-display">${"&#9733;".repeat(r.rating)}${"&#9734;".repeat(5 - r.rating)}</span>
      <p>${escapeHtmlHome(r.comment)}</p>
      <div class="review-author">${escapeHtmlHome(r.name)}</div>
      <div class="review-country">${escapeHtmlHome(r.country || "")}</div>
    </div>
  `).join("");
}

function escapeHtmlHome(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

/* ---- FAQ accordion ---- */
function initFaqAccordion() {
  document.querySelectorAll(".faq-item").forEach(item => {
    const question = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    question.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(other => {
        if (other !== item) {
          other.classList.remove("open");
          other.querySelector(".faq-answer").style.maxHeight = null;
        }
      });
      item.classList.toggle("open", !isOpen);
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + "px" : null;
    });
  });
}

/* ---- Animated stat counters, triggered once visible ---- */
function animateCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = prefix + value.toLocaleString("en-US") + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + target.toLocaleString("en-US") + suffix;
    }
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(c => io.observe(c));
}

/* ---- Verified cases: horizontal scroll carousel with arrows ---- */
function initCaseCarousel() {
  const track = document.getElementById("case-grid");
  const prev = document.getElementById("case-prev");
  const next = document.getElementById("case-next");
  if (!track || !prev || !next) return;

  const scrollAmount = () => track.querySelector(".case-card")?.offsetWidth + 22 || 300;

  prev.addEventListener("click", () => track.scrollBy({ left: -scrollAmount(), behavior: "smooth" }));
  next.addEventListener("click", () => track.scrollBy({ left: scrollAmount(), behavior: "smooth" }));

  // animate progress bars into view
  const bars = document.querySelectorAll(".progress-fill[data-pct]");
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.width = el.dataset.pct + "%";
        io.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => io.observe(b));
}

/* ---- Testimonials: paginated groups of 3, with dot navigation ---- */
function initTestimonialCarousel() {
  const groups = document.querySelectorAll(".testi-group");
  const dotsWrap = document.getElementById("testi-dots");
  if (!groups.length || !dotsWrap) return;

  let index = 0;
  let timer;

  groups.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", "Show testimonial group " + (i + 1));
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(i) {
    groups[index].classList.remove("active");
    dotsWrap.children[index].classList.remove("active");
    index = i;
    groups[index].classList.add("active");
    dotsWrap.children[index].classList.add("active");
    restart();
  }

  function nextGroup() {
    goTo((index + 1) % groups.length);
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(nextGroup, 5500);
  }

  restart();
}
