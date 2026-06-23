// ============================================================
// IRIS MARLOWE — MARLOWE & CO.
// Signature interactions + motion
// ============================================================

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ────────────────────────────────────────────────────────────
  // 1. PRELOADER — fade off after first paint
  // ────────────────────────────────────────────────────────────
  window.addEventListener("load", () => {
    setTimeout(() => document.body.classList.add("loaded"), 600);
  });

  // ────────────────────────────────────────────────────────────
  // 2. REVEAL-ON-SCROLL (IntersectionObserver) — staggered
  // ────────────────────────────────────────────────────────────
  const cards = Array.from(document.querySelectorAll(".card"));
  const trackedForSeal = new Set();

  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            trackedForSeal.add(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    cards.forEach((card) => io.observe(card));
  } else {
    cards.forEach((card) => card.classList.add("is-in"));
  }

  // ────────────────────────────────────────────────────────────
  // 3. PARALLAX CARD BREATHING — single rAF loop, staggered
  // ────────────────────────────────────────────────────────────
  if (!reduceMotion) {
    const breathing = cards.map((card, idx) => ({ card, idx }));
    function breathe(t) {
      breathing.forEach(({ card, idx }) => {
        if (!card.classList.contains("is-in")) return;
        const s = 1 + 0.006 * Math.sin(t * 0.0005 + idx * 0.7);
        card.style.setProperty("--breath", s.toFixed(4));
        // Compose with no other transform when not hovered
        if (!card.matches(":hover") && !card.dataset.magnetActive) {
          card.style.transform = `translateY(0) scale(${s.toFixed(4)})`;
        }
      });
      requestAnimationFrame(breathe);
    }
    requestAnimationFrame(breathe);
  }

  // ────────────────────────────────────────────────────────────
  // 4. MAGNETIC CURSOR — buttons + hero portrait
  // ────────────────────────────────────────────────────────────
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    const magnets = document.querySelectorAll(".btn-solid, .card-hero__portrait img, .pill-cta, .ig-pill__follow");
    const RADIUS = 200;
    const MAX = 8;

    magnets.forEach((el) => {
      el.style.transition = "transform 240ms cubic-bezier(.2,.8,.2,1)";
      el.style.willChange = "transform";
    });

    window.addEventListener("mousemove", (e) => {
      magnets.forEach((el) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);

        if (dist < RADIUS) {
          const power = (1 - dist / RADIUS);
          const tx = (dx / RADIUS) * MAX * power;
          const ty = (dy / RADIUS) * MAX * power;
          el.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)`;
        } else {
          el.style.transform = "translate(0, 0)";
        }
      });
    }, { passive: true });

    window.addEventListener("mouseleave", () => {
      magnets.forEach((el) => (el.style.transform = "translate(0,0)"));
    });
  }

  // ────────────────────────────────────────────────────────────
  // 5. WAX SEAL PRESS — 600ms press → stamp next visible card
  // ────────────────────────────────────────────────────────────
  const seal = document.getElementById("waxSeal");
  if (seal) {
    let pressTimer = null;
    let pressed = false;

    const startPress = (ev) => {
      ev.preventDefault();
      pressed = false;
      seal.classList.add("pressing");
      pressTimer = setTimeout(() => {
        pressed = true;
        stampNextCard();
      }, 600);
    };

    const endPress = () => {
      seal.classList.remove("pressing");
      clearTimeout(pressTimer);
      pressTimer = null;
    };

    seal.addEventListener("pointerdown", startPress);
    seal.addEventListener("pointerup", endPress);
    seal.addEventListener("pointerleave", endPress);
    seal.addEventListener("pointercancel", endPress);

    function stampNextCard() {
      // find the next card *below* hero that is currently in view
      const hero = document.querySelector(".card-hero");
      if (!hero) return;
      const heroBottom = hero.getBoundingClientRect().bottom;

      const candidates = cards
        .filter((c) => c !== hero && trackedForSeal.has(c))
        .map((c) => ({ c, rect: c.getBoundingClientRect() }))
        .filter(({ rect }) => rect.top > heroBottom - 100 && rect.top < window.innerHeight)
        .sort((a, b) => a.rect.top - b.rect.top);

      const target = candidates[0]?.c || cards.find((c) => c !== hero);
      if (!target) return;

      const stamp = document.createElement("div");
      stamp.className = "stamped-seal";
      stamp.innerHTML = `
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="currentColor"/>
          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(244,233,214,0.6)" stroke-width="0.8" stroke-dasharray="2 3"/>
          <text x="50" y="46" text-anchor="middle" font-family="Fraunces, serif" font-size="20" fill="#F4E9D6">IM</text>
          <text x="50" y="62" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing="1.2" fill="#F4E9D6">MARLOWE · CO</text>
        </svg>
      `;
      target.appendChild(stamp);

      // ripple shadow
      const ripple = document.createElement("span");
      Object.assign(ripple.style, {
        position: "absolute",
        right: "32px",
        top: "32px",
        width: "32px",
        height: "32px",
        borderRadius: "50%",
        background: "rgba(90, 29, 34, 0.18)",
        pointerEvents: "none",
        zIndex: "4",
        animation: "rippleOut 1s ease-out forwards",
      });
      target.appendChild(ripple);

      setTimeout(() => ripple.remove(), 1000);
      setTimeout(() => stamp.remove(), 5000);

      // replay pour line
      replayPourLine();
    }

    // inject keyframe for ripple if absent
    const styleEl = document.createElement("style");
    styleEl.textContent = `
      @keyframes rippleOut {
        0%   { transform: scale(0.5); opacity: 0.5; }
        100% { transform: scale(6); opacity: 0; }
      }
    `;
    document.head.appendChild(styleEl);
  }

  // ────────────────────────────────────────────────────────────
  // 6. POUR LINE REPLAY
  // ────────────────────────────────────────────────────────────
  function replayPourLine() {
    const line = document.querySelector(".pour-line path");
    if (!line) return;
    line.style.animation = "none";
    // trigger reflow
    void line.getBoundingClientRect();
    line.style.animation = "pourDraw 0.6s cubic-bezier(.55,0,.1,1) forwards";
  }

  // ────────────────────────────────────────────────────────────
  // 7. MONOGRAM EASTER EGG — "im" toggles gold mode for 8s
  // ────────────────────────────────────────────────────────────
  let keyBuffer = "";
  let goldTimer = null;
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!/^[a-z]$/i.test(e.key)) return;
    keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-2);

    if (keyBuffer === "im") {
      document.documentElement.classList.add("gold-mode");
      const note = document.getElementById("eggNote");
      if (note) note.classList.add("show");

      clearTimeout(goldTimer);
      goldTimer = setTimeout(() => {
        document.documentElement.classList.remove("gold-mode");
        if (note) note.classList.remove("show");
      }, 8000);

      keyBuffer = "";
    }
  });

  // ────────────────────────────────────────────────────────────
  // 8. NEWSLETTER / CONTACT FORM — graceful no-op
  // ────────────────────────────────────────────────────────────
  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = form.querySelector("button[type=submit], button");
      if (!btn) return;
      const orig = btn.textContent;
      btn.textContent = "Sent ✓";
      btn.disabled = true;
      replayPourLine();
      setTimeout(() => {
        btn.textContent = orig;
        btn.disabled = false;
        form.reset();
      }, 2400);
    });
  });

  // ────────────────────────────────────────────────────────────
  // 9. SMOOTH-SCROLL NAV LINKS (offset for sticky nav)
  // ────────────────────────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });
})();
