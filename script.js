// ----- Year
document.getElementById("year").textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)")
  .matches;

// ----- Header shadow on scroll + scroll progress bar
const header = document.querySelector(".site-header");
const progress = document.querySelector(".scroll-progress");

const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 8);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (y / max) * 100 : 0;
  progress.style.width = pct + "%";
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ----- Mobile nav toggle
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

// ----- Auto-tag elements for reveal
const revealSelectors = [
  ".section-head",
  ".about-grid > *",
  ".service-card",
  ".work-item",
  ".timeline li",
  ".contact-inner > *",
  ".hero .eyebrow",
  ".hero .lede",
  ".hero-cta",
  ".hero-meta",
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

// ----- Split / reveal hero heading word-by-word
document.querySelectorAll("[data-split]").forEach((root) => {
  root.querySelectorAll("span").forEach((wordWrap, idx) => {
    // wrap inner text in another span if not already
    if (!wordWrap.querySelector("span")) {
      const text = wordWrap.textContent;
      wordWrap.textContent = "";
      const inner = document.createElement("span");
      inner.textContent = text;
      inner.style.setProperty("--word-delay", `${idx * 0.18 + 0.2}s`);
      wordWrap.appendChild(inner);
    }
  });
  // trigger reveal shortly after load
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

// ----- The rest only makes sense with a fine pointer
if (isFinePointer && !prefersReducedMotion) {
  // ----- Custom cursor
  const cursor = document.querySelector(".cursor");
  const dot = cursor.querySelector(".cursor-dot");
  const ring = cursor.querySelector(".cursor-ring");
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
  });

  const animateRing = () => {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(animateRing);
  };
  animateRing();

  const hoverable = "a, button, .btn, .service-card, .work-item, .stat-num";
  document.querySelectorAll(hoverable).forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () =>
      cursor.classList.remove("is-hover")
    );
  });

  // Invert cursor over dark sections
  const darkSection = document.querySelector(".contact");
  if (darkSection) {
    const darkObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // approximate: if dark section overlaps cursor area (top-center)
          cursor.classList.toggle("on-dark", entry.isIntersecting);
        });
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: 0 }
    );
    darkObserver.observe(darkSection);
  }

  // ----- Hero glow follows cursor
  const hero = document.querySelector(".hero");
  if (hero) {
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      hero.style.setProperty("--mx-x", x + "%");
      hero.style.setProperty("--mx", y + "%");
    });
  }

  // ----- Magnetic buttons
  document.querySelectorAll(".magnetic").forEach((btn) => {
    const strength = 18;
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${(x / r.width) * strength}px, ${
        (y / r.height) * strength
      }px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  // ----- 3D tilt
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    const max = 8;
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${
        px * max
      }deg) rotateX(${-py * max}deg) translateY(-6px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  // ----- Service card spotlight
  document.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--cx", `${e.clientX - r.left}px`);
      card.style.setProperty("--cy", `${e.clientY - r.top}px`);
    });
  });
}
