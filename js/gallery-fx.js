/* Examples gallery effects: star field that rushes when you flip, light sweep, 3D tilt, and the show for
   "your website could be here" (letters, fireworks, confetti). Listens to "gal:change" from js/gallery.js. */
(function () {
  var gal = document.getElementById("gal");
  if (!gal || !gal.classList.contains("is-3d")) return;
  var stage = gal.querySelector(".gal-stage"), big = gal.querySelector(".gy-big");

  // the headline letter by letter (words stay whole)
  if (big) {
    var text = big.textContent.trim(), k = 0;
    big.setAttribute("aria-label", text);
    big.textContent = "";
    text.split(/\s+/).forEach(function (word, w) {
      if (w) big.appendChild(document.createTextNode(" "));
      var wrap = document.createElement("span");
      wrap.className = "gy-w";
      wrap.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (ch) {
        var l = document.createElement("span");
        l.className = "gy-l"; l.textContent = ch; l.style.setProperty("--i", k++);
        wrap.appendChild(l);
      });
      big.appendChild(wrap);
    });
  }

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var lite = /perf-lite/.test(document.documentElement.className), slow = 0, frames = 0, tick = 0;

  // the chosen card leans towards the mouse, with a glare
  if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    stage.addEventListener("pointermove", function (e) {
      var link = e.target.closest && e.target.closest(".gal-card.is-active .gal-link");
      if (!link || stage.classList.contains("is-drag")) return;
      var r = link.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      link.style.setProperty("--ry", ((x - 0.5) * 14).toFixed(2) + "deg");
      link.style.setProperty("--rx", ((0.5 - y) * 11).toFixed(2) + "deg");
      link.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      link.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });
    var level = function () {
      [].forEach.call(stage.querySelectorAll(".gal-link"), function (l) { l.style.removeProperty("--rx"); l.style.removeProperty("--ry"); });
    };
    stage.addEventListener("pointerleave", level);
    gal.addEventListener("gal:change", level);
  }

  function layer(cls) {
    var c = document.createElement("canvas");
    c.className = cls; c.setAttribute("aria-hidden", "true");
    return c;
  }
  var back = layer("gal-fx gal-fx--back"), front = layer("gal-fx gal-fx--front");
  gal.insertBefore(back, gal.firstChild);
  gal.appendChild(front);
  var b = back.getContext("2d"), f = front.getContext("2d");
  if (!b || !f) return;

  var W = 0, H = 0, dpr = 1;
  var stars = [], sparks = [], rings = [], confetti = [], sweep = null, speed = 0, color = "#38bdf8", yours = false;
  var visible = false, raf = 0, last = 0, nextShot = 0, timers = [];
  var RAINBOW = ["#b8ff5c", "#5cffc8", "#7c5cff", "#ff6bcb", "#ffd166", "#67e8f9", "#ffffff"];

  function rnd(a, z) { return a + Math.random() * (z - a); }
  function pick() { return RAINBOW[(Math.random() * RAINBOW.length) | 0]; }
  function size() {
    W = gal.clientWidth; H = gal.clientHeight;
    [back, front].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; });
    b.setTransform(dpr, 0, 0, dpr, 0, 0); f.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = lite ? 50 : W < 620 ? 90 : 190;
    stars = [];
    for (var i = 0; i < want; i++) stars.push({ x: rnd(0, W), y: rnd(0, H), z: rnd(0.25, 1), t: rnd(0, 6.3), c: Math.random() < 0.3 });
  }
  function center() { return { x: stage.offsetLeft + stage.offsetWidth / 2, y: stage.offsetTop + stage.offsetHeight * 0.45 }; }

  function firework(x, y, power, count) {
    var main = pick(), n = lite ? count >> 1 : count;
    for (var i = 0; i < n; i++) {
      var a = rnd(0, 6.283), v = rnd(0.25, 1) * power;
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: rnd(0.55, 1), c: Math.random() < 0.7 ? main : pick(), r: rnd(1.2, 3) });
    }
    rings.push({ x: x, y: y, r: 6, v: power * 0.9, life: 0.8, c: main, w: 2 });
  }
  function rain(count) {
    for (var i = 0; i < (lite ? count >> 1 : count); i++)
      confetti.push({ x: rnd(0, W), y: rnd(-H * 0.5, -10), vy: rnd(90, 230), sway: rnd(20, 60), a: rnd(0, 6.3), va: rnd(3, 9), w: rnd(5, 11), h: rnd(8, 16), c: pick() });
  }
  function show() {                      // the big moment
    if (!visible) return;
    var p = center(), w = Math.min(W * 0.36, 380);
    firework(p.x, p.y, 520, 80);
    rings.push({ x: p.x, y: p.y, r: 40, v: 900, life: 1, c: "#ffffff", w: 4 });
    rain(W < 620 ? 45 : 90);
    var shots = lite ? 2 : 4;
    [[-1, -0.5, 300], [1, -0.4, 650], [-0.7, 0.3, 1000], [0.8, 0.2, 1350]].slice(0, shots).forEach(function (s) {
      timers.push(setTimeout(function () { firework(p.x + s[0] * w, p.y + s[1] * 150, 310, 45); }, s[2]));
    });
    nextShot = performance.now() + 2600;
  }

  gal.addEventListener("gal:change", function (e) {
    var d = e.detail;
    color = d.color || color;
    if (d.dir) {
      speed = -d.dir * (lite ? 900 : 2200);
      sweep = { dir: d.dir, t: 0, c: color };
      var p = center();
      rings.push({ x: p.x, y: p.y, r: 120, v: 620, life: 0.5, c: color, w: 2 });
    }
    timers.forEach(clearTimeout); timers = [];
    yours = d.yours;
    if (yours) timers.push(setTimeout(show, 280));
    else confetti = [];
  });

  function glow(ctx, x, y, r, c, a) {
    ctx.globalAlpha = a; ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    // a device that cannot keep up gets fewer stars and smaller fireworks
    if (!lite) {
      if (tick && now - tick > 30) slow++;
      tick = now;
      if (++frames === 90) {
        if (slow > 20) { lite = true; size(); }
        frames = slow = 0;
      }
    }
    // only the quiet star field is left to draw: half the frames are enough
    var quiet = !yours && !sweep && !rings.length && !sparks.length && !confetti.length && Math.abs(speed) < 20;
    if (quiet && now - last < 30) return;
    var dt = Math.max(0, Math.min((now - last) / 1000 || 0.016, 0.05)); last = now;   // the first frame's time can precede run()
    b.clearRect(0, 0, W, H); f.clearRect(0, 0, W, H);
    speed *= Math.pow(0.04, dt);

    b.globalCompositeOperation = "lighter";
    stars.forEach(function (s) {
      var vx = (8 + speed) * s.z;
      s.x += vx * dt; s.y -= 4 * s.z * dt; s.t += dt * 2.4;
      if (s.x < -60) s.x += W + 100; if (s.x > W + 60) s.x -= W + 100;
      if (s.y < -5) s.y = H + 5;
      var a = 0.25 + 0.55 * s.z * (0.6 + 0.4 * Math.sin(s.t)), len = Math.min(Math.abs(vx) * 0.045, 90), c = s.c ? color : "#cfd3ff";
      if (len > 3) {
        b.globalAlpha = a; b.strokeStyle = c; b.lineWidth = s.z * 2;
        b.beginPath(); b.moveTo(s.x, s.y); b.lineTo(s.x - (vx > 0 ? len : -len), s.y); b.stroke();
      } else glow(b, s.x, s.y, s.z * 1.5, c, a);
    });
    if (sweep) {
      sweep.t += dt * 1.6;
      if (sweep.t >= 1) sweep = null;
      else {
        var x = sweep.dir > 0 ? W * (1.3 - 1.6 * sweep.t) : W * (-0.3 + 1.6 * sweep.t);
        var g = b.createLinearGradient(x - 180, 0, x + 180, 0);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, sweep.c); g.addColorStop(1, "rgba(0,0,0,0)");
        b.globalAlpha = 0.28 * Math.sin(sweep.t * 3.14); b.fillStyle = g;
        b.fillRect(x - 180, 0, 360, H);
      }
    }

    f.globalCompositeOperation = "lighter";
    rings = rings.filter(function (r) {
      r.r += r.v * dt; r.life -= dt * 1.4;
      if (r.life <= 0) return false;
      f.globalAlpha = r.life * 0.6; f.strokeStyle = r.c; f.lineWidth = r.w;
      f.beginPath(); f.arc(r.x, r.y, r.r, 0, 6.283); f.stroke();
      return true;
    });
    sparks = sparks.filter(function (s) {
      s.life -= dt * s.fade;
      if (s.life <= 0) return false;
      var px = s.x, py = s.y;
      s.vx *= Math.pow(0.22, dt); s.vy = s.vy * Math.pow(0.22, dt) + 150 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      var a = Math.min(1, s.life * 1.6) * (s.life < 0.3 && Math.random() < 0.4 ? 0.2 : 1);   // twinkle out
      f.globalAlpha = a; f.strokeStyle = s.c; f.lineWidth = s.r; f.lineCap = "round";
      f.beginPath(); f.moveTo(px - s.vx * 0.035, py - s.vy * 0.035); f.lineTo(s.x, s.y); f.stroke();
      if (!lite) glow(f, s.x, s.y, s.r * 2.6, s.c, a * 0.18);
      return true;
    });
    f.globalCompositeOperation = "source-over";
    confetti = confetti.filter(function (c) {
      c.y += c.vy * dt; c.a += c.va * dt; c.x += Math.sin(c.a * 0.6) * c.sway * dt;
      if (c.y > H + 20) return false;
      f.save(); f.translate(c.x, c.y); f.rotate(c.a * 0.4); f.globalAlpha = 0.95; f.fillStyle = c.c;
      f.fillRect(-c.w / 2, -c.h / 2 * Math.abs(Math.cos(c.a)), c.w, c.h * Math.abs(Math.cos(c.a)) + 1);
      f.restore();
      return true;
    });

    if (yours) {                                     // while the card stays: twinkles around it and a rocket now and then
      var p = center();
      if (sparks.length < 260 && Math.random() < dt * 9)
        sparks.push({ x: p.x + rnd(-330, 330) * Math.min(1, W / 800), y: p.y + rnd(-190, 190), vx: rnd(-12, 12), vy: rnd(-70, -20), life: rnd(0.5, 1), fade: 0.8, c: pick(), r: rnd(1, 2.6) });
      if (now > nextShot) {
        firework(p.x + (Math.random() < 0.5 ? -1 : 1) * rnd(W * 0.22, W * 0.4), p.y + rnd(-160, 60), 260, 32);
        nextShot = now + rnd(2000, 3200);
      }
    }
    f.globalAlpha = b.globalAlpha = 1;
  }

  function run() {
    var on = visible && !document.hidden;
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; tick = 0; }
  }

  size();
  if (window.ResizeObserver) new ResizeObserver(function () { if (gal.clientWidth !== W || Math.abs(gal.clientHeight - H) > 4) size(); }).observe(gal);
  document.addEventListener("visibilitychange", run);
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) {
      var was = visible;
      visible = es[0].isIntersecting; run();
      if (visible && !was && yours) show();
    }, { threshold: 0.25 }).observe(stage);
  } else { visible = true; run(); }
})();
