// Визуальные эффекты. Сайт полностью работает и без этого файла.
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ---------- Заставка: проценты, салют, занавес ---------- */
  const pre = $(".preloader");
  if (pre && calm) pre.remove();
  else if (pre) {
    const OPEN = 1750;
    const num = pre.querySelector(".preloader__num");
    const start = performance.now();
    const count = (now) => {
      const p = Math.min((now - start) / 1600, 1);
      num.textContent = `${Math.round(p * 100)}%`;
      if (p < 1) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);

    const burst = () => {
      const canvas = pre.querySelector(".preloader__burst");
      const ctx = canvas.getContext("2d");
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      const colors = ["#ff2d75", "#ff5a1f", "#ffb020", "#35e0a1", "#22c3ff", "#8b5cff", "#ffffff"];
      const reach = Math.max(innerWidth, innerHeight) / 55;
      const bits = Array.from({ length: innerWidth < 700 ? 90 : 220 }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = reach * (0.25 + Math.random() * 0.9);
        return { x: innerWidth / 2, y: innerHeight / 2, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color: colors[i % colors.length], size: 2 + Math.random() * 4 };
      });
      const born = performance.now();
      const draw = (now) => {
        const age = (now - born) / 1200;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (age >= 1 || !pre.isConnected) return;
        ctx.globalAlpha = 1 - age * age;
        ctx.lineCap = "round";
        bits.forEach((b) => {
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.965;
          b.vy = b.vy * 0.965 + 0.18;
          ctx.strokeStyle = b.color;
          ctx.lineWidth = b.size;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x - b.vx * 2.5, b.y - b.vy * 2.5);
          ctx.stroke();
        });
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    };

    setTimeout(() => {
      pre.classList.add("is-done");
      burst();
    }, OPEN);
    setTimeout(() => pre.remove(), OPEN + 1300);
  }

  /* ---------- Заголовок по словам (до смены языка) ---------- */
  const title = $(".hero__title");
  if (title && !calm) {
    let i = 0;
    const split = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 1) return split(child);
        if (child.nodeType !== 3) return;
        const parts = child.textContent.split(/(\s+)/).map((part) => {
          if (!part.trim()) return document.createTextNode(part);
          const span = document.createElement("span");
          span.className = "w";
          span.style.setProperty("--i", i++);
          span.textContent = part;
          return span;
        });
        child.replaceWith(...parts);
      });
    };
    split(title);
  }

  /* ---------- Прокрутка: прогресс, параллакс, шаги ---------- */
  const bar = $(".progress");
  const show = $(".showcase");
  const steps = [...$$(".step")];
  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (show && !calm) {
      const r = show.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height);
        show.style.setProperty("--par", `${p * -r.height * 0.22}px`);
      }
    }
    steps.forEach((s, i) => s.classList.toggle("is-lit", s.getBoundingClientRect().top < innerHeight * 0.75 - i * 40));
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(onScroll);
    }
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  onScroll();

  /* ---------- Мышь: свечение, параллакс, наклон, «магнит» ---------- */
  if (mouse && !calm) {
    const glow = $(".cursor-glow");
    const hero = $(".hero");
    addEventListener("pointermove", (e) => {
      if (glow) {
        glow.style.opacity = "1";
        glow.style.translate = `${e.clientX}px ${e.clientY}px`;
      }
      if (scrollY < innerHeight) {
        hero.style.setProperty("--px", `${(e.clientX / innerWidth - 0.5) * -24}px`);
        hero.style.setProperty("--py", `${(e.clientY / innerHeight - 0.5) * -18}px`);
      }
    });
    document.documentElement.addEventListener("pointerleave", () => glow && (glow.style.opacity = "0"));

    const tilt = (selector, deg) =>
      $$(selector).forEach((el) => {
        el.addEventListener("pointermove", (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          el.classList.add("is-tilting");
          el.style.transform = `perspective(900px) rotateX(${-y * deg}deg) rotateY(${x * deg}deg) translateY(-4px)`;
        });
        el.addEventListener("pointerleave", () => {
          el.classList.remove("is-tilting");
          el.style.transform = "";
        });
      });
    tilt(".service", 10);
    tilt(".review", 7);
    tilt(".gauge-card", 9);

    $$(".hero .btn, .showcase .btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      });
      btn.addEventListener("pointerleave", () => (btn.style.translate = ""));
    });
  }

  /* ---------- «Фонарик» на узоре: за курсором, а без мыши плавает сам ---------- */
  const lit = $(".bg__lit");
  if (lit && !calm) {
    const aim = (x, y) => {
      lit.style.setProperty("--cx", `${x}px`);
      lit.style.setProperty("--cy", `${y}px`);
    };
    if (mouse) addEventListener("pointermove", (e) => aim(e.clientX, e.clientY), { passive: true });
    else addEventListener("scroll", () => aim(innerWidth * (0.5 + 0.4 * Math.sin(scrollY / 320)), innerHeight * (0.5 + 0.3 * Math.cos(scrollY / 410))), { passive: true });
  }

  /* ---------- Искры на первом экране ---------- */
  const canvas = $(".hero__sparks");
  const ctx = canvas?.getContext("2d");
  if (ctx && !calm) {
    let w = 0;
    let h = 0;
    let frame = 0;
    let visible = true;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (s = {}, anywhere = false) =>
      Object.assign(s, {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 10,
        vx: (Math.random() - 0.3) * 0.7,
        vy: -(0.4 + Math.random() * 1.4),
        size: 0.6 + Math.random() * 1.8,
        life: 0.4 + Math.random() * 0.6,
      });
    resize();
    addEventListener("resize", resize);
    const sparks = Array.from({ length: w < 700 ? 35 : 90 }, () => spawn({}, true));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      sparks.forEach((s) => {
        s.x += s.vx + Math.sin(s.y / 40) * 0.3;
        s.y += s.vy;
        s.life -= 0.0022;
        if (s.y < -10 || s.life <= 0) spawn(s);
        // хвост искры
        ctx.strokeStyle = `rgba(255, ${110 + Math.round(s.size * 50)}, 40, ${Math.min(s.life, 0.9)})`;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 6, s.y - s.vy * 6);
        ctx.stroke();
      });
      frame = visible ? requestAnimationFrame(draw) : 0;
    };
    // не тратим батарею, когда первый экран не виден
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }).observe(canvas);
  }

  /* ---------- Просмотр фото ---------- */
  const box = $(".lightbox");
  if (box?.showModal) {
    const img = box.querySelector("img");
    const caption = box.querySelector("p");
    $$(".shot").forEach((shot) =>
      shot.addEventListener("click", () => {
        const source = shot.querySelector("img");
        img.src = source.src;
        img.alt = caption.textContent = shot.querySelector("span").textContent;
        box.showModal();
      })
    );
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.closest("button")) box.close();
    });
  }
})();
