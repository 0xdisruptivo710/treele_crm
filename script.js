/* ============================================================
   Treele CRM — script.js
   microinterações: cursor, reveal, contadores, barras
   ============================================================ */
(function () {
  "use strict";

  /* -------- Cursor follower -------- */
  const cursor = document.querySelector(".cursor");
  let cursorRaf = null;
  let cx = 0, cy = 0, tx = 0, ty = 0;

  function moveCursor() {
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;
    if (cursor) cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    cursorRaf = requestAnimationFrame(moveCursor);
  }

  if (cursor && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      document.body.classList.add("has-cursor");
    }, { passive: true });

    window.addEventListener("mouseleave", () => {
      document.body.classList.remove("has-cursor");
    });

    const hoverables = document.querySelectorAll("a, button, .bento__item, .flow__node, .diag, .kpi, .panel-card, .next li, .invest__step, .mock__conv");
    hoverables.forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });

    moveCursor();
  }

  /* -------- Reveal on scroll -------- */
  const revealSelectors = [
    ".sec-head",
    ".diag",
    ".flow__node",
    ".principles article",
    ".bento__item",
    ".kpi",
    ".panel-card",
    ".compare__row",
    ".escopo__item",
    ".timeline li",
    ".invest__step",
    ".next li",
    ".finale",
  ];

  const revealEls = document.querySelectorAll(revealSelectors.join(","));
  revealEls.forEach((el, i) => {
    el.classList.add("fade-up");
    el.style.transitionDelay = `${Math.min(i * 20, 260)}ms`;
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

  revealEls.forEach((el) => io.observe(el));

  /* -------- Rank bar fill on scroll -------- */
  const rankLists = document.querySelectorAll(".rank");
  rankLists.forEach((list) => {
    list.querySelectorAll(".rank__bar i").forEach((bar) => {
      const w = bar.style.width;
      bar.style.setProperty("--w", w);
      bar.style.width = "0";
    });
  });

  const rankIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        entry.target.querySelectorAll(".rank__bar i").forEach((bar) => {
          bar.style.width = bar.style.getPropertyValue("--w");
        });
        rankIo.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  rankLists.forEach((list) => rankIo.observe(list));

  /* -------- Team bar animation -------- */
  const teamBars = document.querySelectorAll(".team__bar i");
  teamBars.forEach((bar) => {
    const w = bar.style.width;
    bar.dataset.width = w;
    bar.style.width = "0";
  });

  const teamIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        bar.style.transition = "width 1.1s cubic-bezier(.2,.8,.2,1)";
        bar.style.width = bar.dataset.width;
        teamIo.unobserve(bar);
      }
    });
  }, { threshold: 0.4 });

  teamBars.forEach((bar) => teamIo.observe(bar));

  /* -------- Parallax sutil no mockup -------- */
  const mockup = document.querySelector(".mock");
  const mockupWrap = document.querySelector(".hero__mock");
  if (mockup && mockupWrap && window.matchMedia("(hover: hover)").matches) {
    let rafParallax = null;
    mockupWrap.addEventListener("mousemove", (e) => {
      const rect = mockupWrap.getBoundingClientRect();
      const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (rafParallax) cancelAnimationFrame(rafParallax);
      rafParallax = requestAnimationFrame(() => {
        mockup.style.transform = `rotate(${-0.8 + rx * 0.9}deg) rotateY(${rx * 2.5}deg) rotateX(${-ry * 2}deg) translateZ(0)`;
      });
    });
    mockupWrap.addEventListener("mouseleave", () => {
      mockup.style.transform = "rotate(-0.8deg)";
    });
  }

  /* -------- Active nav link -------- */
  const navLinks = document.querySelectorAll(".nav a");
  const sections = Array.from(navLinks).map((link) => {
    const id = link.getAttribute("href");
    return id ? document.querySelector(id) : null;
  }).filter(Boolean);

  const navIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = "#" + entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === id);
        });
      }
    });
  }, { rootMargin: "-40% 0px -50% 0px" });

  sections.forEach((sec) => navIo.observe(sec));

  /* -------- Counter animation (KPI & invest) -------- */
  const counters = document.querySelectorAll("[data-count]");
  const counterIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterIo.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  counters.forEach((c) => counterIo.observe(c));

  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;

    const duration = 1600;
    const start = performance.now();
    const isDecimal = String(el.dataset.count).includes(".");
    const suffixNode = el.querySelector("em");
    const originalSuffix = suffixNode ? suffixNode.outerHTML : "";

    const formatted = (n) => {
      if (isDecimal) {
        const mins = Math.floor(n);
        const secs = Math.round((n - mins) * 60);
        return `${mins}:${String(secs).padStart(2, "0")}`;
      }
      return new Intl.NumberFormat("pt-BR").format(Math.round(n));
    };

    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      el.innerHTML = formatted(current) + originalSuffix;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* -------- Smooth anchor com offset do header -------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const headerHeight = 84;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

})();
