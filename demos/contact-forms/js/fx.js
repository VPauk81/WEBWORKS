// Эффекты ClearForm. Сайт полностью работает и без этого файла.
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  const NS = "http://www.w3.org/2000/svg";

  /* ---------- Шкала прокрутки ---------- */
  const bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Путь сообщения: линии между карточками и летящие по ним огни ---------- */
  const map = $(".journey");
  if (map) {
    const svg = map.querySelector("svg");
    const source = map.querySelector(".node--source");
    const hub = map.querySelector(".node--hub");
    const targets = [...map.querySelectorAll(".node--target")];
    const make = (tag, attrs, parent = svg) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      parent.appendChild(el);
      return el;
    };
    // offset-координаты не зависят от анимации появления
    const box = (el) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    const draw = () => {
      svg.textContent = "";
      svg.setAttribute("viewBox", `0 0 ${map.offsetWidth} ${map.offsetHeight}`);
      const tall = box(hub).y > box(source).y + box(source).h - 4; // телефон: всё в столбик
      const link = (from, to, color, delay) => {
        const a = box(from);
        const b = box(to);
        let d;
        if (tall) {
          const x = a.x + a.w / 2;
          d = `M${x} ${a.y + a.h} L${x} ${b.y}`;
        } else {
          const x1 = a.x + a.w;
          const y1 = a.y + a.h / 2;
          const x2 = b.x;
          const y2 = b.y + b.h / 2;
          const mid = (x1 + x2) / 2;
          d = `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`;
        }
        make("path", { d, stroke: color, class: "journey__line" });
        if (calm) return;
        const dot = make("circle", { r: 6, fill: color, class: "journey__dot" });
        make("animateMotion", { dur: "2.4s", begin: `${delay}s`, repeatCount: "indefinite", path: d }, dot);
      };
      link(source, hub, "#ff8f70", 0);
      if (tall) [hub, ...targets].slice(0, -1).forEach((from, i) => link(from, targets[i], "#2fd0a4", i * 0.5));
      else targets.forEach((t, i) => link(hub, t, "#2fd0a4", 0.8 + i * 0.35));
    };
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(map);
    else draw();
  }

  if (calm) return;

  /* ---------- Первый экран: сеть точек и бумажные самолётики позади содержимого ---------- */
  const hero = $(".hero");
  if (hero) {
    const canvas = document.createElement("canvas");
    canvas.className = "hero__sky";
    canvas.setAttribute("aria-hidden", "true");
    hero.querySelector(".hero__glow").after(canvas);
    const c = canvas.getContext("2d");
    let w = 0, h = 0, dots = [], planes = [], visible = true, frame = 0;
    const pointer = { x: -999, y: -999 };
    const plane = (anywhere) => ({
      x: anywhere ? Math.random() * w : -60,
      y: h * (0.08 + Math.random() * 0.8),
      s: 9 + Math.random() * 11,
      v: 0.5 + Math.random() * 0.9,
      p: Math.random() * 7,
      color: Math.random() < 0.5 ? "255,143,112" : "47,208,164",
      trail: [],
    });
    const fit = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = Array.from({ length: Math.min(70, Math.round((w * h) / 14000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
      planes = Array.from({ length: w < 700 ? 3 : 6 }, () => plane(true));
    };
    const draw = () => {
      c.clearRect(0, 0, w, h);
      dots.forEach((d) => {
        d.x = (d.x + d.vx + w) % w;
        d.y = (d.y + d.vy + h) % h;
      });
      const all = [...dots, pointer];
      dots.forEach((d, i) => {
        c.fillStyle = "rgba(160,240,215,.55)";
        c.beginPath();
        c.arc(d.x, d.y, 1.7, 0, 7);
        c.fill();
        for (let j = i + 1; j < all.length; j++) {
          const o = all[j];
          const near = o === pointer ? 180 : 110;
          const dist = Math.hypot(d.x - o.x, d.y - o.y);
          if (dist > near) continue;
          c.strokeStyle = `rgba(47,208,164,${(1 - dist / near) * (o === pointer ? 0.6 : 0.22)})`;
          c.beginPath();
          c.moveTo(d.x, d.y);
          c.lineTo(o.x, o.y);
          c.stroke();
        }
      });
      planes.forEach((p, i) => {
        p.x += p.v;
        p.p += 0.018;
        const y = p.y + Math.sin(p.p) * 26;
        const tilt = Math.atan2(Math.cos(p.p) * 26 * 0.018, p.v);
        p.trail.push([p.x, y]);
        if (p.trail.length > 46) p.trail.shift();
        c.fillStyle = `rgba(${p.color},.5)`;
        p.trail.forEach(([tx, ty], k) => k % 5 === 0 && c.fillRect(tx - p.s, ty, 2.4, 2.4));
        c.save();
        c.translate(p.x, y);
        c.rotate(tilt);
        c.fillStyle = `rgba(${p.color},.85)`;
        c.beginPath();
        c.moveTo(p.s, 0);
        c.lineTo(-p.s, -p.s * 0.7);
        c.lineTo(-p.s * 0.45, 0);
        c.lineTo(-p.s, p.s * 0.7);
        c.closePath();
        c.fill();
        c.restore();
        if (p.x > w + 80) planes[i] = plane(false);
      });
      frame = visible ? requestAnimationFrame(draw) : 0;
    };
    fit();
    draw();
    let lastWidth = w;
    addEventListener("resize", () => {
      if (canvas.clientWidth === lastWidth) return;
      lastWidth = canvas.clientWidth;
      fit();
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) draw();
    }).observe(hero);
    if (mouse) {
      hero.addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        pointer.x = e.clientX - r.left;
        pointer.y = e.clientY - r.top;
      });
      hero.addEventListener("pointerleave", () => (pointer.x = pointer.y = -999));
    }
  }

  /* ---------- 3D-наклон и подсветка под курсором ---------- */
  if (mouse) {
    const panel = $(".panel");
    if (panel && hero) {
      hero.addEventListener("pointermove", (e) => {
        const r = panel.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / innerWidth;
        const y = (e.clientY - r.top - r.height / 2) / innerHeight;
        panel.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
      });
      hero.addEventListener("pointerleave", () => (panel.style.transform = ""));
    }
    $$(".card, .step, .plan, .quote").forEach((el) => {
      el.classList.add("tilt");
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${x * 100}%`);
        el.style.setProperty("--my", `${y * 100}%`);
        el.style.transform = `perspective(800px) rotateY(${(x - 0.5) * 9}deg) rotateX(${(0.5 - y) * 9}deg) translateY(-6px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- Цены «набегают», когда карточка появляется ---------- */
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        seen.unobserve(target);
        const end = Number(target.textContent.replace(/\D/g, ""));
        const start = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - start) / 1200);
          target.textContent = `€${Math.round(end * (1 - (1 - k) ** 3))}`;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    { threshold: 1 }
  );
  $$(".plan__price").forEach((el) => seen.observe(el));

  /* ---------- Отправка формы: самолётик летит во «Входящие», салют ---------- */
  const form = $("#contactForm");
  const stat = $("#statMsgs");
  let count = Number(stat.textContent);
  const confetti = (x, y) => {
    const colors = ["#ff6b4a", "#2fd0a4", "#f5a524", "#7c5cff", "#38bdf8"];
    for (let i = 0; i < 44; i++) {
      const bit = document.createElement("i");
      bit.className = "confetti";
      bit.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
      document.body.appendChild(bit);
      const a = Math.random() * Math.PI * 2;
      const r = 60 + Math.random() * 130;
      bit.animate(
        [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r + 90}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
        ],
        { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.4,1)" }
      ).onfinish = () => bit.remove();
    }
  };
  // script.js уже обработал отправку: счётчик вырос — значит форма заполнена верно
  form.addEventListener("submit", () => {
    const now = Number(stat.textContent);
    const sent = now > count;
    count = now;
    if (!sent) return;
    const from = form.querySelector('[type="submit"]').getBoundingClientRect();
    const inbox = $("#inbox");
    let to = inbox.getBoundingClientRect();
    let shift = 0;
    if (to.top < 80 || to.top > innerHeight - 120) {
      shift = to.top - 120;
      scrollBy({ top: shift, behavior: "smooth" });
    }
    const x1 = from.left + from.width / 2, y1 = from.top + from.height / 2 - shift;
    const x2 = to.left + 40, y2 = to.top + 30 - shift;
    const fly = document.createElement("div");
    fly.className = "flyer";
    fly.innerHTML = '<svg viewBox="0 0 24 24"><path d="M2 3 23 12 2 21l4-9z"/></svg>';
    document.body.appendChild(fly);
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    fly.animate(
      [
        { transform: `translate(${x1}px, ${y1}px) rotate(-40deg) scale(.6)` },
        { transform: `translate(${(x1 + x2) / 2}px, ${Math.min(y1, y2) - 120}px) rotate(${angle / 2}deg) scale(1.7)`, offset: 0.5 },
        { transform: `translate(${x2}px, ${y2}px) rotate(${angle}deg) scale(.8)` },
      ],
      { duration: 1000, easing: "ease-in-out", fill: "forwards" }
    ).onfinish = () => {
      fly.remove();
      const r = inbox.getBoundingClientRect();
      confetti(r.left + 40, r.top + 30);
    };
  });
  $("#resetDemo").addEventListener("click", () => (count = Number(stat.textContent)));
})();
