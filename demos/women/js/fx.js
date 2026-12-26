// Визуальные эффекты. Сайт полностью работает и без этого файла.
(() => {
  "use strict";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;
  const $ = (sel) => document.querySelector(sel);

  /* ---------- Заставка ---------- */
  const intro = $(".intro");
  const release = () => root.classList.remove("has-intro");
  if (intro && (calm || !root.classList.contains("has-intro"))) {
    intro.remove();
    release();
  } else if (intro) {
    const num = intro.querySelector(".intro__num");
    const start = performance.now();
    const count = (now) => {
      const p = Math.min((now - start) / 1900, 1);
      num.textContent = `${Math.round(p * 100)}%`;
      if (p < 1) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      intro.classList.add("is-done");
      release();
      setTimeout(() => intro.remove(), 1100);
    };
    setTimeout(close, 2300);
    intro.addEventListener("click", close);
  }

  /* ---------- Летящие лепестки на первом экране ---------- */
  const canvas = $(".hero__petals");
  if (canvas && !calm) {
    const ctx = canvas.getContext("2d");
    const colors = ["#ffb5cb", "#f27aa2", "#e8c878", "#ffe0ea", "#c9a6ff"];
    let w = 0;
    let h = 0;
    let petals = [];
    let visible = true;
    let frame = 0;
    const make = (anyY) => ({
      x: Math.random() * w,
      y: anyY ? Math.random() * h : -20,
      r: 4 + Math.random() * 8,
      vy: 0.35 + Math.random() * 0.9,
      sway: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      a: Math.random() * Math.PI,
      color: colors[(Math.random() * colors.length) | 0],
    });
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      petals = Array.from({ length: w < 700 ? 22 : 54 }, () => make(true));
    };
    const draw = () => {
      frame = 0;
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      petals.forEach((p, i) => {
        p.y += p.vy;
        p.sway += 0.014;
        p.x += Math.sin(p.sway) * 0.55;
        p.a += p.spin;
        if (p.y > h + 20) petals[i] = make(false);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.scale(1, 0.45 + Math.abs(Math.sin(p.sway)) * 0.4);
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.7, p.r, 0, p.r);
        ctx.bezierCurveTo(-p.r * 0.7, p.r, -p.r, -p.r * 0.6, 0, -p.r);
        ctx.fill();
        ctx.restore();
      });
      frame = requestAnimationFrame(draw);
    };
    size();
    draw();
    let lastW = window.innerWidth;
    window.addEventListener("resize", () => {
      if (window.innerWidth !== lastW) {
        lastW = window.innerWidth;
        size();
      }
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !frame) draw();
      }).observe(canvas);
    }
  }

  /* ---------- Прокрутка: прогресс и параллакс ---------- */
  const bar = $(".progress");
  const band = $(".band");
  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = root.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    if (band && !calm) {
      const r = band.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        const p = (r.top + r.height / 2 - window.innerHeight / 2) / (window.innerHeight + r.height);
        band.style.setProperty("--par", `${p * -r.height * 0.3}px`);
      }
    }
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(onScroll);
    }
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  onScroll();

  /* ---------- Искры при выборе оттенка ---------- */
  const hand = $(".shades__hand");
  const art = $("#handArt");
  const swatches = $("#swatches");
  if (hand && art && swatches) {
    const sync = () => hand.style.setProperty("--nail", art.style.getPropertyValue("--nail"));
    sync();
    const nails = [[65.8, 36.5], [68.1, 48.2], [69.4, 58.2], [56.0, 63.3], [24.5, 10.8]];
    swatches.addEventListener("click", (e) => {
      if (!e.target.closest(".swatch")) return;
      sync();
      if (calm) return;
      nails.forEach(([x, y]) => {
        const s = document.createElement("span");
        s.className = "spark";
        s.style.left = `${x}%`;
        s.style.top = `${y}%`;
        s.style.setProperty("--c", "#e8b84f");
        hand.appendChild(s);
        setTimeout(() => s.remove(), 850);
      });
    });
  }

  /* ---------- Мышь: свечение, наклон портрета и карточек ---------- */
  if (mouse && !calm) {
    const glow = $(".cursor-glow");
    const hero = $(".hero");
    const arch = $(".arch");
    let tilted = null;
    const reset = () => {
      if (tilted) tilted.style.transform = "";
      tilted = null;
    };
    document.addEventListener("pointermove", (e) => {
      if (glow) {
        glow.classList.add("is-on");
        glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
      if (arch && hero.contains(e.target)) {
        arch.style.setProperty("--ry", `${(e.clientX / window.innerWidth - 0.5) * 12}deg`);
        arch.style.setProperty("--rx", `${(0.5 - e.clientY / window.innerHeight) * 8}deg`);
      }
      const card = e.target.closest && e.target.closest(".svc, .master, .quote");
      if (card !== tilted) reset();
      if (!card) return;
      tilted = card;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      card.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-4px)`;
    });
    document.addEventListener("pointerleave", () => {
      reset();
      if (glow) glow.classList.remove("is-on");
    });
  }
})();
