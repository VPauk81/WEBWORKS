// Визуальные эффекты. Сайт полностью работает и без этого файла.
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ---------- Заставка: проценты, разрез, занавес, искры и срезанные волоски ---------- */
  const pre = $(".preloader");
  if (pre && calm) pre.remove();
  else if (pre) {
    pre.style.animation = "none";
    const CUT = 2100;
    const num = pre.querySelector(".pre__num");
    const start = performance.now();
    const count = (now) => {
      const p = Math.min((now - start) / 1900, 1);
      num.textContent = `${Math.round(p * 100)}%`;
      if (p < 1) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);

    const burst = () => {
      const canvas = pre.querySelector(".preloader__burst");
      const ctx = canvas.getContext("2d");
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      const colors = ["#e9cf8a", "#fff6d8", "#c9a24a", "#c8342c", "#5b8fe0", "#f5efe4"];
      const bits = Array.from({ length: innerWidth < 700 ? 110 : 260 }, (_, i) => ({
        x: Math.random() * innerWidth,
        y: innerHeight / 2,
        vx: (Math.random() - 0.5) * 7,
        vy: (Math.random() - 0.5) * 15,
        len: 4 + Math.random() * 12,
        a: Math.random() * 6.3,
        color: colors[i % colors.length],
        at: Math.random() * 120,
      }));
      const born = performance.now();
      const draw = (now) => {
        const age = now - born;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (age > 1500 || !pre.isConnected) return;
        ctx.lineCap = "round";
        ctx.lineWidth = 2.4;
        bits.forEach((b) => {
          if (age < b.x / innerWidth * 500 + b.at) return; // волоски летят вслед за ножницами
          b.x += b.vx;
          b.y += b.vy;
          b.vy = b.vy * 0.97 + 0.25;
          b.a += 0.15;
          ctx.globalAlpha = Math.max(0, 1 - age / 1500);
          ctx.strokeStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.len, b.a, b.a + 1.4);
          ctx.stroke();
        });
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    };

    setTimeout(() => {
      pre.classList.add("is-cut");
      burst();
    }, CUT);
    setTimeout(() => {
      pre.remove();
      setTimeout(() => document.documentElement.classList.add("is-seen"), 2200); // смена языка — заголовок без паузы
    }, CUT + 1600);
  }

  /* ---------- Заголовок по словам ---------- */
  const title = $(".hero__title");
  const split = () => {
    if (!title || calm || title.querySelector(".w")) return;
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 1) return walk(child);
        if (child.nodeType !== 3) return;
        const parts = child.textContent.split(/( +)/).map((part) => {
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
    walk(title);
  };
  split();
  if (title) new MutationObserver(split).observe(title, { childList: true }); // после смены языка

  /* ---------- Прокрутка: полоса-прогресс и параллакс ---------- */
  const bar = $(".progress");
  const show = $(".showcase");
  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (show && !calm) {
      const r = show.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height);
        show.style.setProperty("--par", `${p * -r.height * 0.3}px`);
      }
    }
  };
  addEventListener("scroll", () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ---------- Счётчики ---------- */
  const counters = $$("[data-count]");
  if ("IntersectionObserver" in window && !calm) {
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      const el = entry.target;
      const to = Number(el.dataset.count);
      const digits = Number(el.dataset.digits || 0);
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min((now - t0) / 1600, 1);
        el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(digits) + (el.dataset.suffix || "");
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    counters.forEach((el) => io.observe(el));
  }

  /* ---------- Галерея: просмотр фото ---------- */
  const box = $(".lightbox");
  if (box?.showModal) {
    const big = box.querySelector("img");
    $$(".shot").forEach((shot) => shot.addEventListener("click", () => {
      big.src = shot.querySelector("img").src;
      big.alt = shot.textContent.trim();
      box.showModal();
    }));
    box.addEventListener("click", (e) => e.target !== big && box.close());
  }

  /* ---------- Мышь: свечение, параллакс, наклон, «магнит» ---------- */
  const lit = $(".bg__lit");
  const aim = (x, y) => {
    lit?.style.setProperty("--cx", `${x}px`);
    lit?.style.setProperty("--cy", `${y}px`);
  };
  if (mouse && !calm) {
    const glow = $(".cursor-glow");
    const hero = $(".hero");
    addEventListener("pointermove", (e) => {
      aim(e.clientX, e.clientY);
      if (glow) {
        glow.style.opacity = "1";
        glow.style.translate = `${e.clientX}px ${e.clientY}px`;
      }
      if (scrollY < innerHeight) {
        hero.style.setProperty("--px", `${(e.clientX / innerWidth - 0.5) * -22}px`);
        hero.style.setProperty("--py", `${(e.clientY / innerHeight - 0.5) * -16}px`);
      }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => glow && (glow.style.opacity = "0"));

    $$(".barber, .review, .ritual__step").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add("is-tilting");
        el.style.transform = `perspective(900px) rotateX(${-y * 9}deg) rotateY(${x * 9}deg) translateY(-6px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-tilting");
        el.style.transform = "";
      });
    });
    $$(".hero .btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.16}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      });
      btn.addEventListener("pointerleave", () => (btn.style.translate = ""));
    });
  } else if (!calm) {
    addEventListener("scroll", () => aim(innerWidth * (0.5 + 0.4 * Math.sin(scrollY / 320)), innerHeight * (0.5 + 0.3 * Math.cos(scrollY / 410))), { passive: true });
  }

  /* ---------- Золотая пыль на первом экране ---------- */
  const canvas = $(".hero__dust");
  const ctx = canvas?.getContext("2d");
  if (ctx && !calm) {
    let w = 0;
    let h = 0;
    let frame = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener("resize", resize);
    const dust = Array.from({ length: w < 700 ? 40 : 100 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2, v: 0.15 + Math.random() * 0.5, p: Math.random() * 6.3,
    }));
    const draw = (now) => {
      ctx.clearRect(0, 0, w, h);
      dust.forEach((d) => {
        d.y -= d.v / h;
        if (d.y < 0) d.y = 1;
        ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(now / 900 + d.p));
        ctx.fillStyle = "#e9cf8a";
        ctx.beginPath();
        ctx.arc(d.x * w + Math.sin(now / 1400 + d.p) * 14, d.y * h, d.r, 0, 6.3);
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (entries[0].isIntersecting) frame = requestAnimationFrame(draw);
    }).observe(canvas);
  }
})();
