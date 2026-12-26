// Эффекты «живая плата». Сайт полностью работает и без этого файла.
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  const NS = "http://www.w3.org/2000/svg";

  const fit = (canvas) => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  };

  /* ---------- Загрузка страницы ---------- */
  const boot = $(".boot");
  if (boot && calm) boot.remove();
  else if (boot) {
    const svg = boot.querySelector("svg");
    const W = innerWidth;
    const H = innerHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const add = (tag, attrs, delay) => {
      const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      el.style.setProperty("--d", `${delay}s`);
      svg.appendChild(el);
    };
    // по пять дорожек с каждой стороны чипа
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy], side) => {
      for (let i = -2; i <= 2; i++) {
        const off = i * 30;
        const reach = dx ? W / 2 : H / 2;
        const bend = i * Math.min(46, (dx ? H : W) / 14);
        const p = (along, across) => `${W / 2 + dx * along + Math.abs(dy) * across} ${H / 2 + dy * along + Math.abs(dx) * across}`;
        const k = Math.abs(bend);
        const color = (i + side) % 2 ? "#3fe0ff" : "#b6f23a";
        const delay = Math.abs(i) * 0.12 + side * 0.07;
        add("path", { d: `M${p(reach + 20, off + bend)} L${p(150 + k, off + bend)} L${p(150, off)} L${p(96, off)}`, stroke: color, pathLength: 1 }, delay);
        const [cx, cy] = p(96, off).split(" ");
        add("circle", { cx, cy, r: 5, fill: color }, delay);
      }
    });
    const num = boot.querySelector("span");
    const start = performance.now();
    const count = (now) => {
      const done = Math.min((now - start) / 1600, 1);
      num.textContent = `${Math.round(done * 100)}%`;
      if (done < 1) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
    const open = () => {
      if (boot.classList.contains("is-done")) return;
      boot.classList.add("is-done");
      setTimeout(() => boot.remove(), 900);
    };
    setTimeout(open, 2000);
    boot.addEventListener("pointerdown", open); // нетерпеливые могут пропустить
  }

  /* ---------- Фон: дорожки платы, по которым бежит ток ---------- */
  const bg = document.createElement("canvas");
  bg.className = "pcb-bg";
  bg.setAttribute("aria-hidden", "true");
  document.body.prepend(bg);
  const base = document.createElement("canvas");
  let view;
  let traces = [];
  let pulses = [];
  let rings = [];

  const GRID = 28;
  // дорожка: прямые участки и повороты на 45°, как на настоящей плате
  const route = (w, h) => {
    let x = Math.round((Math.random() * w) / GRID) * GRID;
    let y = Math.round((Math.random() * h) / GRID) * GRID;
    const points = [[x, y]];
    const main = Math.floor(Math.random() * 4) * 2; // 0, 90, 180, 270°
    let dir = main;
    for (let i = 0; i < 5; i++) {
      const len = GRID * (1 + Math.floor(Math.random() * 5));
      const a = (dir * Math.PI) / 4;
      x += Math.round(Math.cos(a)) * len;
      y += Math.round(Math.sin(a)) * len;
      points.push([x, y]);
      dir = dir === main ? (main + (Math.random() < 0.5 ? 1 : 7)) % 8 : main;
    }
    let total = 0;
    const segs = points.slice(1).map((p, i) => {
      const from = points[i];
      const len = Math.hypot(p[0] - from[0], p[1] - from[1]);
      total += len;
      return { from, to: p, len, end: total };
    });
    return { points, segs, total };
  };
  const at = (trace, d) => {
    const s = trace.segs.find((g) => d <= g.end) || trace.segs[trace.segs.length - 1];
    const k = Math.max(0, Math.min(1, 1 - (s.end - d) / s.len));
    return [s.from[0] + (s.to[0] - s.from[0]) * k, s.from[1] + (s.to[1] - s.from[1]) * k];
  };

  const build = () => {
    view = fit(bg);
    const { w, h } = view;
    traces = Array.from({ length: Math.round((w * h) / 26000) + 8 }, () => route(w, h));
    base.width = bg.width;
    base.height = bg.height;
    const c = base.getContext("2d");
    c.setTransform(bg.width / w, 0, 0, bg.height / h, 0, 0);
    c.lineWidth = 1.4;
    c.lineJoin = "round";
    traces.forEach((t, i) => {
      c.strokeStyle = i % 5 ? "rgba(63,224,255,.17)" : "rgba(182,242,58,.17)";
      c.beginPath();
      t.points.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
      [t.points[0], t.points[t.points.length - 1]].forEach(([x, y]) => {
        c.beginPath();
        c.arc(x, y, 3.4, 0, 7);
        c.stroke();
      });
    });
    pulses = [];
    paint();
  };
  const paint = () => {
    view.ctx.clearRect(0, 0, view.w, view.h);
    view.ctx.drawImage(base, 0, 0, view.w, view.h);
  };
  const fire = (trace, hot) => pulses.length < 60 && pulses.push({ trace, d: 0, speed: hot ? 5.5 : 1.6 + Math.random() * 2, color: Math.random() < 0.7 ? "63,224,255" : "182,242,58" });
  // ток из дорожек рядом с точкой (курсор, касание)
  const energize = (x, y, count) => {
    traces
      .filter((t) => Math.hypot(t.points[0][0] - x, t.points[0][1] - y) < 190)
      .slice(0, count)
      .forEach((t) => fire(t, true));
  };

  build();
  let resizeTimer;
  let lastWidth = innerWidth;
  addEventListener("resize", () => {
    // на телефонах высота меняется из-за адресной строки — перестраиваем только при смене ширины
    if (!mouse && innerWidth === lastWidth) return;
    lastWidth = innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 200);
  });

  if (!calm) {
    let lastSpawn = 0;
    let lastMove = 0;
    const tick = (now) => {
      requestAnimationFrame(tick);
      if (now - lastSpawn > 220) {
        lastSpawn = now;
        fire(traces[Math.floor(Math.random() * traces.length)]);
      }
      paint();
      const c = view.ctx;
      c.lineCap = "round";
      pulses = pulses.filter((p) => {
        p.d += p.speed;
        if (p.d > p.trace.total + 60) return false;
        for (let i = 0; i < 9; i++) {
          const d = p.d - i * 6;
          if (d < 0 || d > p.trace.total) continue;
          const [x, y] = at(p.trace, d);
          c.fillStyle = `rgba(${p.color},${0.75 * (1 - i / 9)})`;
          c.beginPath();
          c.arc(x, y, 2.6 - i * 0.2, 0, 7);
          c.fill();
        }
        return true;
      });
      rings = rings.filter((r) => {
        const age = (now - r.born) / 700;
        if (age >= 1) return false;
        c.strokeStyle = `rgba(182,242,58,${1 - age})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(r.x, r.y, Math.max(0, age) * 120, 0, 7);
        c.stroke();
        return true;
      });
    };
    requestAnimationFrame(tick);
    addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (mouse && now - lastMove > 140) {
        lastMove = now;
        energize(e.clientX, e.clientY, 3);
      }
    }, { passive: true });
    addEventListener("pointerdown", (e) => {
      rings.push({ x: e.clientX, y: e.clientY, born: performance.now() });
      energize(e.clientX, e.clientY, 8);
    }, { passive: true });
  }

  /* ---------- Осциллограф внизу первого экрана ---------- */
  const hero = $(".hero");
  if (hero) {
    const scope = document.createElement("canvas");
    scope.className = "hero__scope";
    scope.setAttribute("aria-hidden", "true");
    hero.appendChild(scope);
    let s = fit(scope);
    let t = 0;
    let visible = true;
    let frame = 0;
    const wave = (color, alpha, fn) => {
      const c = s.ctx;
      c.strokeStyle = `rgba(${color},${alpha})`;
      c.shadowColor = `rgb(${color})`;
      c.shadowBlur = 8;
      c.lineWidth = 2;
      c.beginPath();
      for (let x = 0; x <= s.w; x += 4) c[x ? "lineTo" : "moveTo"](x, fn(x));
      c.stroke();
    };
    const draw = () => {
      s.ctx.clearRect(0, 0, s.w, s.h);
      const mid = s.h * 0.62;
      wave("63,224,255", 0.75, (x) => mid + Math.sin(x / 38 - t) * Math.sin(x / 210 + t / 3) * s.h * 0.3);
      wave("182,242,58", 0.5, (x) => mid + (Math.sin(x / 90 - t * 0.7) > 0 ? -1 : 1) * s.h * 0.16);
      t += 0.05;
      frame = visible && !calm ? requestAnimationFrame(draw) : 0;
    };
    draw();
    addEventListener("resize", () => {
      s = fit(scope);
      if (!frame) draw();
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) draw();
    }).observe(scope);
  }

  /* ---------- Ток по дорожкам плат в первом экране и конфигураторе ---------- */
  $$(".pcb").forEach((svg) => {
    const traceGroup = svg.querySelector(".pcb__traces");
    if (!traceGroup) return;
    const current = document.createElementNS(NS, "g");
    current.setAttribute("class", "pcb__current");
    traceGroup.querySelectorAll("path").forEach((p) => current.appendChild(p.cloneNode()));
    traceGroup.after(current);
  });

  /* ---------- Плата поворачивается за мышью ---------- */
  const board = $(".board-card");
  if (board && mouse && !calm) {
    hero.addEventListener("pointermove", (e) => {
      const r = board.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / innerWidth;
      const y = (e.clientY - r.top - r.height / 2) / innerHeight;
      board.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
    });
    hero.addEventListener("pointerleave", () => (board.style.transform = ""));
  }

  /* ---------- Шкала прокрутки ---------- */
  const bar = document.createElement("div");
  bar.className = "flashbar";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Монитор порта: «прошивка» при каждом изменении сборки ---------- */
  const summary = $(".summary");
  const parts = $("#parts");
  if (summary && parts) {
    const box = document.createElement("div");
    box.className = "serial";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = "<div></div><div></div><i><b></b></i>";
    parts.before(box);
    const [first, second] = box.querySelectorAll("div");
    const fill = box.querySelector("b");
    let run = 0;
    const flash = () => {
      const chip = $("#pcbLabel").textContent;
      const id = ++run;
      const start = performance.now();
      first.textContent = `> flash ${chip} @ 115200`;
      const step = (now) => {
        if (id !== run) return;
        const p = calm ? 1 : Math.min(1, (now - start) / 1100);
        fill.style.transform = `scaleX(${p})`;
        second.textContent = p < 1 ? `> writing… ${Math.round(p * 100)}%` : `> OK · ${chip} ready ✔`;
        if (p < 1) requestAnimationFrame(step);
      };
      step(start);
    };
    flash();
    document.addEventListener("change", (e) => e.target.closest(".cfg") && flash());
    $$("[data-load-kit]").forEach((btn) => btn.addEventListener("click", flash));
  }

  /* ---------- Подзаголовки «декодируются» при появлении ---------- */
  if (!calm) {
    const chars = "01<>/{}#$%&*+=";
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          seen.unobserve(target);
          const text = target.textContent;
          let n = 0;
          let shown = text;
          const timer = setInterval(() => {
            if (target.textContent !== shown) return clearInterval(timer); // язык сменили — не мешаем
            n += 0.7;
            shown = [...text].map((ch, i) => (i < n || ch === " " ? ch : chars[Math.floor(Math.random() * chars.length)])).join("");
            target.textContent = shown;
            if (n >= text.length) clearInterval(timer);
          }, 40);
        }),
      { threshold: 1 }
    );
    $$(".kicker").forEach((el) => seen.observe(el));
  }

  /* ---------- Просмотр фото ---------- */
  const lightbox = $(".lightbox");
  if (lightbox?.showModal) {
    const img = lightbox.querySelector("img");
    const caption = lightbox.querySelector("p");
    $$(".shot").forEach((shot) =>
      shot.addEventListener("click", () => {
        const source = shot.querySelector("img");
        img.src = source.src;
        img.alt = caption.textContent = shot.querySelector("span").textContent;
        lightbox.showModal();
      })
    );
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.closest("button")) lightbox.close();
    });
  }
})();
