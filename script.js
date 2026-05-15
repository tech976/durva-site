// Year
document.getElementById("year").textContent = new Date().getFullYear();

// Header shadow on scroll
const header = document.querySelector(".site-header");
const onScroll = () => {
  header.classList.toggle("scrolled", window.scrollY > 8);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile nav toggle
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

// Auto-tag elements for reveal
const revealSelectors = [
  ".hero-inner > *",
  ".section-head",
  ".about-grid > *",
  ".service-card",
  ".work-item",
  ".timeline li",
  ".contact-inner > *",
];
document.querySelectorAll(revealSelectors.join(",")).forEach((el, i) => {
  el.setAttribute("data-reveal", "");
  el.style.setProperty("--delay", `${(i % 6) * 0.06}s`);
});

// Intersection observer for reveal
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
