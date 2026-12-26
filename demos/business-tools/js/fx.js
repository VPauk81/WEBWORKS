// Визуальные эффекты. Сайт полностью работает и без этого файла.
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ---------- Заставка: проценты, этапы, створки ---------- */
  const pre = $(".preloader");
  if (pre && calm) pre.remove();
  else if (pre) {
    pre.style.animation = "none";
    const num = pre.querySelector(".pre__num");
    const steps = pre.querySelectorAll(".pre__steps li");
    const start = performance.now();
    const count = (now) => {
      const p = Math.max(0, Math.min((now - start) / 2000, 1));
      num.textContent = `${Math.round(p * 100)}%`;
      steps.forEach((li, i) => li.classList.toggle("on", p > 0.12 + i * 0.3));
      if (p < 1) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
    setTimeout(() => pre.classList.add("is-done"), 2250);
    setTimeout(() => {
      pre.remove();
      setTimeout(() => document.documentElement.classList.add("is-seen"), 2200); // смена языка — заголовок без паузы
    }, 3700);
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

  /* ---------- Прокрутка: полоса, параллакс, путь заказа ---------- */
  const bar = $(".progress");
  const show = $(".showcase");
  const track = $(".track");
  const stations = [...$$(".station")];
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
    if (track) {
      const r = track.getBoundingClientRect();
      const vertical = innerWidth <= 900;
      // на телефоне посылка идёт вниз вместе с прокруткой, на компьютере — вправо
      const raw = vertical ? (innerHeight * 0.7 - r.top) / r.height : (innerHeight * 0.92 - r.top) / (innerHeight * 0.6);
      const p = calm ? 1 : Math.max(0, Math.min(raw, 1));
      track.style.setProperty("--p", p.toFixed(3));
      stations.forEach((s, i) => s.classList.toggle("on", p >= (i / stations.length) * 0.98 + (i ? 0.04 : 0)));
    }
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(onScroll);
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  onScroll();

  /* ---------- Счётчики ---------- */
  if ("IntersectionObserver" in window && !calm) {
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      const el = entry.target;
      const to = Number(el.dataset.count);
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.max(0, Math.min((now - t0) / 1500, 1));
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    $$("[data-count]").forEach((el) => io.observe(el));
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

  /* ---------- Живая панель на первом экране: приходят новые заказы ---------- */
  const panel = $(".panel");
  const total = $(".panel__total strong");
  const names = ["E. Rossi", "P. García", "I. Petrova", "T. Novak", "S. Martin", "O. Weber"];
  let next = 1043;
  let sum = 2480;
  const say = (el, key) => {
    el.dataset.i18n = key;
    el.textContent = window.I18N[document.documentElement.lang]?.[key] ?? window.I18N.en[key];
  };
  const badge = (row, key, cls) => {
    const em = row.querySelector(".badge");
    em.className = `badge badge--${cls}`;
    say(em, key);
  };
  if (panel && !calm) {
    setInterval(() => {
      if (document.hidden || scrollY > innerHeight) return;
      const rows = panel.querySelectorAll(".panel__row");
      const row = rows[rows.length - 1];
      badge(rows[0], "st.progress", "progress");
      badge(rows[1], "st.shipped", "done");
      row.querySelector("span").textContent = `#${next} · ${names[next % names.length]}`;
      badge(row, "st.new", "new");
      rows[0].before(row);
      row.classList.remove("is-in-row");
      void row.offsetWidth;
      row.classList.add("is-in-row");
      sum += [49, 89, 149][next % 3];
      next += 1;
      total.textContent = `€ ${String(sum).replace(/\B(?=(\d{3})+$)/g, " ")}`;
    }, 3200);
  }

  /* ---------- Заказ и смена статуса: летящее письмо и конфетти ---------- */
  const fly = (x, y) => {
    const mail = $("#mailBox");
    if (calm || !mail || mail.hidden) return;
    const r = mail.getBoundingClientRect();
    const tx = r.left + r.width / 2;
    const ty = Math.max(60, Math.min(r.top + 30, innerHeight - 60));
    const el = document.createElement("div");
    el.className = "fx-fly";
    el.innerHTML = '<svg class="ico"><use href="#i-mail" /></svg>';
    document.body.appendChild(el);
    el.animate([
      { transform: `translate(${x - 27}px, ${y - 20}px) scale(.4) rotate(0)` },
      { transform: `translate(${(x + tx) / 2 - 27}px, ${Math.min(y, ty) - 150}px) scale(1.5) rotate(-18deg)`, offset: 0.5 },
      { transform: `translate(${tx - 27}px, ${ty - 20}px) scale(.6) rotate(8deg)`, opacity: 0.2 },
    ], { duration: 950, easing: "cubic-bezier(.45,0,.35,1)" }).onfinish = () => el.remove();
  };
  const confetti = (x, y) => {
    if (calm) return;
    const colors = ["#7c7cff", "#14b8a6", "#b8ff5c", "#f5a524", "#ff6bcb"];
    for (let i = 0; i < 46; i++) {
      const el = document.createElement("i");
      el.className = "fx-bit";
      el.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
      document.body.appendChild(el);
      const dx = (Math.random() - 0.5) * Math.min(520, innerWidth * 0.8);
      const up = 90 + Math.random() * 220;
      el.animate([
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${dx * 0.6}px, ${-up}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${dx}px, ${140 + Math.random() * 120}px) rotate(${Math.random() * 900}deg)`, opacity: 0 },
      ], { duration: 1200 + Math.random() * 600, easing: "cubic-bezier(.2,.6,.4,1)" }).onfinish = () => el.remove();
    }
  };
  const form = $("#orderForm");
  form?.addEventListener("submit", () => {
    if (form.querySelector(".is-error") || !$("#consentErr").hidden) return;
    const r = form.querySelector('[type="submit"]').getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top);
    fly(r.left + r.width / 2, r.top);
  });
  $("#orderRows")?.addEventListener("click", (e) => {
    // строка уже перерисована скриптом, но координаты щелчка остаются
    if (e.target.closest(".status-btn")) fly(e.clientX, e.clientY);
  });

  /* ---------- Мышь: свечение, наклон ---------- */
  if (mouse && !calm) {
    const glow = $(".cursor-glow");
    const visual = $(".hero__visual");
    addEventListener("pointermove", (e) => {
      if (glow) {
        glow.style.opacity = "1";
        glow.style.translate = `${e.clientX}px ${e.clientY}px`;
      }
      if (visual && scrollY < innerHeight) {
        visual.style.setProperty("--ry", `${(e.clientX / innerWidth - 0.5) * 12}deg`);
        visual.style.setProperty("--rx", `${(e.clientY / innerHeight - 0.5) * -9}deg`);
      }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => glow && (glow.style.opacity = "0"));
    $$(".card, .plan, .quote, .step").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
        el.classList.add("is-tilting");
        el.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-6px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-tilting");
        el.style.transform = "";
      });
    });
  }

  /* ---------- Сеть на первом экране: точки, связи и «посылки» по ним ---------- */
  const canvas = $(".hero__net");
  const ctx = canvas?.getContext("2d");
  if (ctx && !calm) {
    let w = 0;
    let h = 0;
    let frame = 0;
    let dots = [];
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = Array.from({ length: w < 700 ? 28 : 64 }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
    };
    resize();
    addEventListener("resize", () => canvas.clientWidth !== w && resize());
    const draw = (now) => {
      ctx.clearRect(0, 0, w, h);
      dots.forEach((d, i) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        ctx.fillStyle = "rgba(160,165,255,.8)";
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.8, 0, 6.3);
        ctx.fill();
        for (let j = i + 1; j < dots.length; j++) {
          const e = dots[j];
          const dist = Math.hypot(d.x - e.x, d.y - e.y);
          if (dist > 130) continue;
          ctx.strokeStyle = `rgba(124,124,255,${(1 - dist / 130) * 0.4})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(e.x, e.y);
          ctx.stroke();
          if ((i + j) % 11 === 0) {
            const t = (now / 1300 + i * 0.17) % 1;
            ctx.fillStyle = "#3ee6cf";
            ctx.fillRect(d.x + (e.x - d.x) * t - 2.5, d.y + (e.y - d.y) * t - 2.5, 5, 5);
          }
        }
      });
      frame = requestAnimationFrame(draw);
    };
    new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (entries[0].isIntersecting) frame = requestAnimationFrame(draw);
    }).observe(canvas);
  }
})();
