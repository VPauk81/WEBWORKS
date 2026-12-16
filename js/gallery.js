/* Examples gallery: turns the cards in #gal into a 3D deck that moves like the one on the main site
   (look: css/gallery.css; fireworks: js/gallery-fx.js). */
(function () {
  var gal = document.getElementById("gal");
  if (!gal) return;
  var stage = gal.querySelector(".gal-stage"),
      cards = [].slice.call(gal.querySelectorAll(".gal-card")),
      panels = [].slice.call(gal.querySelectorAll(".gal-panel")),
      dotsBox = gal.querySelector(".gal-dots"),
      prev = gal.querySelector(".gal-prev"), next = gal.querySelector(".gal-next"),
      n = cards.length, idx = 0, timer = 0, touched = false, visible = false, teased = false;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var T = {   // hint, previous, next
    en: ["Swipe or use the arrows, then tap the card to open the example", "Previous example", "Next example"],
    pl: ["Przesuń lub użyj strzałek, potem kliknij kartę, aby otworzyć przykład", "Poprzedni przykład", "Następny przykład"],
    de: ["Wischen oder Pfeile nutzen, dann die Karte antippen, um das Beispiel zu öffnen", "Vorheriges Beispiel", "Nächstes Beispiel"],
    fr: ["Faites glisser ou utilisez les flèches, puis touchez la carte pour ouvrir l’exemple", "Exemple précédent", "Exemple suivant"],
    it: ["Scorri o usa le frecce, poi tocca la scheda per aprire l’esempio", "Esempio precedente", "Esempio successivo"],
    es: ["Desliza o usa las flechas y toca la tarjeta para abrir el ejemplo", "Ejemplo anterior", "Ejemplo siguiente"],
    ru: ["Листайте или нажимайте стрелки, затем нажмите на карточку, чтобы открыть пример", "Предыдущий пример", "Следующий пример"]
  };
  var t = T[(document.documentElement.getAttribute("lang") || "en").slice(0, 2)] || T.en;
  gal.querySelector(".gal-hint").textContent = t[0];
  prev.setAttribute("aria-label", t[1]);
  next.setAttribute("aria-label", t[2]);

  // the description card says which example it describes
  panels.forEach(function (p, i) {
    var card = cards[i], head = document.createElement("p"), name = document.createElement("strong"), cat = document.createElement("span");
    head.className = "gal-panel-head";
    name.textContent = card.querySelector(".gal-name").textContent;
    cat.textContent = card.querySelector(".gal-cat").textContent;
    head.appendChild(name); head.appendChild(cat);
    p.insertBefore(head, p.firstChild);
  });

  var dots = cards.map(function (card, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", card.querySelector(".gal-name").textContent);
    b.addEventListener("click", function () { go(i); user(); });
    dotsBox.appendChild(b);
    return b;
  });

  // the deck: the position is fractional, so the cards follow the finger and settle on a spring
  var pos = 0, target = 0, vel = 0, raf = 0, then = 0;
  var dims = cards.map(function (c) { return c.querySelector(".gal-dim"); });
  function mod(v) { return ((v % n) + n) % n; }
  function wrap(o) { return mod(o + n / 2) - n / 2; }            // shortest way round
  function stepW() { return Math.max(cards[0].offsetWidth * 0.66, Math.min(stage.clientWidth * 0.26, 290)); }
  function render() {
    var step = stepW();
    cards.forEach(function (card, i) {
      var o = wrap(i - pos), d = Math.abs(o), s = o < 0 ? -1 : 1, k = Math.min(d, 1), far = Math.max(d - 1, 0);
      var op = d > 2.4 ? Math.max(0, 1 - (d - 2.4) * 2) : 1;
      card.style.transform = "translateX(-50%) translate3d(" + (s * (k * step + far * step * 0.58)).toFixed(1) + "px,0," +
        (-(k * 200 + far * 120)).toFixed(1) + "px) rotateY(" + (-s * (k * 44 + far * 6)).toFixed(2) + "deg) scale(" + (1 - Math.min(d, 3) * 0.05).toFixed(3) + ")";
      card.style.opacity = op.toFixed(2);
      card.style.zIndex = String(100 - Math.round(d * 10));
      card.style.visibility = op <= 0 ? "hidden" : "";
      dims[i].style.opacity = Math.min(0.45, d * 0.18).toFixed(2);
    });
  }
  function tick(now) {
    raf = 0;
    if (!(x0 !== null && moved)) {
      var steps = Math.max(1, Math.min(4, Math.round((now - then) / 16.7)));   // same speed on slow devices
      while (steps--) { vel += (target - pos) * 0.075; vel *= 0.76; pos += vel; }
      then = now;
      if (Math.abs(target - pos) < 0.001 && Math.abs(vel) < 0.001) { pos = target; render(); return; }
    }
    render();
    raf = requestAnimationFrame(tick);
  }
  function kick() {
    if (still) { pos = target; vel = 0; render(); return; }
    if (!raf) { then = performance.now() - 16.7; raf = requestAnimationFrame(tick); }
  }

  var start = Math.max(0, cards.map(function (c) { return c.id; }).indexOf("project1"));
  var yours = gal.querySelector(".gal-card--yours"), shown = -1;   // effects: js/gallery-fx.js

  function go(to) {
    idx = mod(to);
    target = Math.round(target) + wrap(idx - mod(Math.round(target)));
    cards.forEach(function (card, i) {
      card.classList.toggle("is-active", i === idx);
      card.querySelector(".gal-link").tabIndex = i === idx ? 0 : -1;
    });
    panels.forEach(function (p, i) { p.classList.toggle("is-active", i === idx); });
    dots.forEach(function (d, i) { d.classList.toggle("active", i === idx); });
    gal.style.setProperty("--g2", cards[idx].style.getPropertyValue("--g2"));
    var isYours = cards[idx] === yours;
    gal.classList.toggle("is-yours", isYours);
    if (shown !== idx) {
      var step = ((idx - shown) % n + n) % n;
      gal.dispatchEvent(new CustomEvent("gal:change", { detail: {
        dir: shown < 0 ? 0 : (step <= n / 2 ? 1 : -1), yours: isYours, color: cards[idx].style.getPropertyValue("--g2")
      } }));
    }
    shown = idx;
    kick();
  }

  function fit() {
    var h = Math.max.apply(null, cards.map(function (c) { return c.offsetHeight; }));
    if (h) stage.style.height = (h + 22) + "px";
    render();
  }

  // Self-turning: the first step from the opening example goes straight to the
  // "your website could be here" card, which stays long enough to be read; then
  // round the circle. After the visitor's own action it waits longer and resumes.
  var SHOW = 4500, READ = 12000, IDLE = 10000;
  function plan(wait) {
    clearTimeout(timer);
    if (still || !visible || x0 !== null) return;
    if (!wait) wait = touched ? IDLE : SHOW;
    if (cards[idx] === yours) wait = Math.max(wait, READ);
    timer = setTimeout(function () {
      var first = !touched && !teased && yours;
      teased = true; touched = false;
      go(first ? cards.indexOf(yours) : idx + 1);
      plan();
    }, wait);
  }
  function user() { touched = true; plan(); }

  prev.addEventListener("click", function () { go(idx - 1); user(); });
  next.addEventListener("click", function () { go(idx + 1); user(); });
  gal.addEventListener("pointermove", function () { plan(); });   // a moving pointer restarts the countdown
  gal.addEventListener("focusin", user);
  gal.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { go(idx - 1); user(); }
    if (e.key === "ArrowRight") { go(idx + 1); user(); }
  });
  cards.forEach(function (card, i) {       // a side card only comes to the front
    card.querySelector(".gal-dim").addEventListener("click", function () { go(i); user(); });
  });

  // drag with the mouse / swipe with a finger, with inertia
  var x0 = null, moved = false, p0 = 0, lx = 0, lt = 0, speed = 0;
  stage.addEventListener("dragstart", function (e) { e.preventDefault(); });
  stage.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    x0 = e.clientX; moved = false; user();
  });
  window.addEventListener("pointermove", function (e) {
    if (x0 === null) return;
    var now = performance.now();
    if (!moved) {
      if (Math.abs(e.clientX - x0) < 7) return;
      moved = true; x0 = lx = e.clientX; lt = now; p0 = pos; vel = 0; speed = 0;
      stage.classList.add("is-drag");
    }
    speed = speed * 0.55 + ((e.clientX - lx) / Math.max(1, now - lt)) * 0.45;
    lx = e.clientX; lt = now;
    pos = p0 - (e.clientX - x0) / stepW();
    render();
  }, { passive: true });
  function drop() {
    if (x0 === null) return;
    x0 = null; stage.classList.remove("is-drag");
    if (moved) {
      var step = stepW();
      if (performance.now() - lt > 90) speed = 0;          // the finger stopped: no throw
      vel = -speed * 16 / step;
      target = Math.round(Math.max(pos - 3, Math.min(pos + 3, pos - speed * 230 / step)));
      go(target);
    }
    user();
  }
  window.addEventListener("pointerup", drop);
  window.addEventListener("pointercancel", drop);

  // sideways scrolling on a touchpad
  var wheel = 0, lock = 0;
  stage.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    wheel += e.deltaX;
    var now = performance.now();
    if (Math.abs(wheel) > 50 && now > lock) { go(idx + (wheel > 0 ? 1 : -1)); wheel = 0; lock = now + 420; user(); }
  }, { passive: false });

  window.addEventListener("click", function (e) {      // a drag must not open the example (nor count in statistics)
    if (moved && stage.contains(e.target)) { e.preventDefault(); e.stopPropagation(); moved = false; }
  }, true);

  // .../#project3 (the "Back" button of an example) — show that card
  function fromHash() {
    var m = /^#project([1-6])$/.exec(location.hash);
    if (!m) return;
    cards.forEach(function (c, i) { if (c.id === "project" + m[1]) { go(i); user(); } });
    var align = function () { gal.scrollIntoView({ block: "start" }); };
    align();
    setTimeout(align, 400);                            // sections above are rendered lazily
  }

  gal.classList.add("is-3d");
  pos = target = start;
  go(start);
  fit();
  if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(fit); }).observe(cards[0]);
  window.addEventListener("resize", fit);
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; plan(); }, { threshold: 0.35 }).observe(stage);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
