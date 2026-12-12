/* Examples gallery: turns the six cards in #gal into a 3D carousel (look: css/gallery.css). */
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

  var dots = cards.map(function (card, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", card.querySelector(".gal-name").textContent);
    b.addEventListener("click", function () { go(i); user(); });
    dotsBox.appendChild(b);
    return b;
  });

  function render(drag) {
    var w = cards[0].offsetWidth, narrow = stage.offsetWidth < 620;
    cards.forEach(function (card, i) {
      var o = ((i - idx) % n + n) % n;
      if (o > n / 2) o -= n;                              // shortest way round
      o += drag || 0;
      var d = Math.abs(o), s = o < 0 ? -1 : 1, k = Math.min(d, 1);
      var x = s * (k * w * (narrow ? 0.62 : 0.66) + Math.max(d - 1, 0) * w * 0.3);
      card.style.transform = "translate3d(" + x + "px,0," + (-d * 170) + "px) rotateY(" + (-s * k * 34) + "deg)";
      card.style.opacity = d > 2.4 ? 0 : 1 - Math.max(d - 1, 0) * 0.45;
      card.style.zIndex = String(100 - Math.round(d * 10));
      card.style.visibility = d > 2.4 ? "hidden" : "";
    });
  }

  var start = Math.max(0, cards.map(function (c) { return c.id; }).indexOf("project1"));
  var yours = gal.querySelector(".gal-card--yours"), shown = -1;   // effects: js/gallery-fx.js

  function go(to) {
    idx = (to % n + n) % n;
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
    render();
  }

  function fit() {
    var h = cards[0].offsetHeight;
    if (h) stage.style.height = (h + 34) + "px";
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

  // drag with the mouse / swipe with a finger
  var x0 = null, dx = 0, moved = false;
  stage.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    x0 = e.clientX; dx = 0; moved = false; user();
  });
  window.addEventListener("pointermove", function (e) {
    if (x0 === null) return;
    dx = e.clientX - x0;
    if (Math.abs(dx) > 6) { moved = true; stage.classList.add("is-drag"); }
    if (moved) render(Math.max(-1, Math.min(1, dx / cards[0].offsetWidth)));
  });
  function drop() {
    if (x0 === null) return;
    x0 = null; stage.classList.remove("is-drag");
    if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1)); else render();
    user();
  }
  window.addEventListener("pointerup", drop);
  window.addEventListener("pointercancel", drop);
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
