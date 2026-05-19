document.getElementById("year").textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)")
  .matches;

// ----- Header + scroll progress
const header = document.querySelector(".site-header");
const progress = document.querySelector(".scroll-progress");
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 8);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ----- Mobile nav
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// ----- Reveal on scroll
const revealSelectors = [
  ".cover > *",
  ".section > .folio",
  ".about-grid > *",
  ".about-stats li",
  ".pullquote > *",
  ".practice-list li",
  ".gallery .plate",
  ".cv-list li",
  ".contact-inner > *",
  ".hero-cta",
];
document.querySelectorAll(revealSelectors.join(",")).forEach((el, i) => {
  el.setAttribute("data-reveal", "");
  el.style.setProperty("--delay", `${(i % 6) * 0.06}s`);
});

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

// ----- Word split (hero name reveal)
document.querySelectorAll("[data-split]").forEach((root) => {
  root.querySelectorAll("span").forEach((wordWrap, idx) => {
    if (!wordWrap.querySelector("span")) {
      const text = wordWrap.textContent;
      wordWrap.textContent = "";
      const inner = document.createElement("span");
      inner.textContent = text;
      inner.style.setProperty("--word-delay", `${idx * 0.18 + 0.2}s`);
      wordWrap.appendChild(inner);
    }
  });
  requestAnimationFrame(() => {
    setTimeout(() => root.classList.add("is-visible"), 120);
  });
});

// ----- Stat counters
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || "";
      const duration = 1400;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObserver.unobserve(el);
    });
  },
  { threshold: 0.5 }
);
document
  .querySelectorAll(".stat-num[data-count]")
  .forEach((el) => countObserver.observe(el));

