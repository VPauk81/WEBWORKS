(function () {
  "use strict";
  const S = window.SHOP, P = S.products;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = matchMedia("(pointer: coarse), (max-width: 700px)").matches || (navigator.hardwareConcurrency || 8) <= 4;
  // шкатулка живёт в корзине как товар с id вида "set:noir,rose,aube"
  const byId = id => {
    if (!String(id).startsWith("set:")) return P.find(p => p.id === id);
    const items = id.slice(4).split(",").map(x => P.find(p => p.id === x));
    if (items.length !== S.set.count || items.some(p => !p || p.hidden || p.stock <= 0)) return undefined;
    return { id, set: true, name: items.map(p => p.name).join(" + "), price: S.set.price, stock: 99, a: items[0].a, b: items[0].b, img: items[0].id };
  };

  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem("aureliq_" + k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("aureliq_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const over = store.get("products", {});
  P.forEach(p => Object.assign(p, over[p.id] || {}));
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const live = () => P.filter(p => !p.hidden);
  let cart = store.get("cart", []).filter(l => byId(l.id) && (byId(l.id).set ? l.ml === S.set.ml : S.sizes.some(s => s[0] === l.ml)) && !byId(l.id).hidden);
  const inCart = id => cart.reduce((s, l) => s + (l.id === id ? l.q : 0), 0);
  // не даём положить больше, чем есть на складе
  cart.forEach(l => { l.q = Math.min(l.q, Math.max(0, byId(l.id).stock - (inCart(l.id) - l.q))); });
  cart = cart.filter(l => l.q > 0);
  const stockLabel = p => p.stock <= 0 ? t("stock.out") : p.stock <= 5 ? t("stock.few", { n: p.stock }) : t("stock.in");
  let favs = store.get("favs", []).filter(byId);
  let promoOn = store.get("promo", false);
  let filter = "all", drawerMode = "cart", heroIdx = 1;

  /* ---------- язык ---------- */
  const asked = new URLSearchParams(location.search).get("lang");
  let lang = [asked, store.get("lang", null), navigator.language.slice(0, 2), "en"].find(l => window.LANGS.includes(l));
  const t = (k, vars) => {
    let s = (window.TEXT[k] || [k])[window.LANGS.indexOf(lang)] || k;
    // суммы в текстах подставляются в валюте выбранного языка
    if (s.includes("{")) {
      const all = Object.assign({ free: money(freeFrom()), cur: cur().code,
        carriers: [...new Set(S.carriers[lang].map(c => c[0]))].join(", "),
        pays: S.payments[lang].map(p => t("pay." + p)).join(", ") }, vars);
      for (const v in all) s = s.replace("{" + v + "}", all[v]);
    }
    return s;
  };
  const cur = () => S.currencies[lang];
  const conv = eur => Math.round(eur * cur().rate / cur().step) * cur().step;
  const freeFrom = () => cur().free ?? conv(S.freeShippingFrom);
  const money = (n, code = cur().code) => new Intl.NumberFormat(cur().locale, { style: "currency", currency: code,
    currencyDisplay: "narrowSymbol", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n);
  const sizeLabel = (p, ml) => (p.set ? S.set.count + " × " : "") + ml + " " + t("ml");
  const price = (p, ml) => conv(p.set ? p.price : Math.round(p.price * S.sizes.find(s => s[0] === ml)[1]));
  const noteList = p => p.notes.flat().map(n => t(n)).join(" · ");

  /* ---------- флаконы: настоящие фото из папки img (имя файла = id товара) ---------- */
  const bottle = p => `<img class="bottle" src="img/${p.img || p.id}.jpg" alt="AURELIQ ${p.name}" width="696" height="1000" decoding="async" draggable="false">`;

  /* ---------- эффекты AURELIQ: шлейф, ноты, капля, лепестки ---------- */
  const canvas = $("#mist"), ctx = canvas.getContext("2d");
  let strands = [], running = false;
  function sizeCanvas() {
    const d = Math.min(devicePixelRatio || 1, lite ? 1.25 : 2);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener("resize", sizeCanvas); sizeCanvas();
  // шлейф аромата: тонкие шёлковые ленты, которые вьются вверх и тают
  function trail(x, y, color) {
    if (calm) return;
    for (let i = 0; i < (lite ? 5 : 9); i++) strands.push({ x, y, color, pts: [], age: -i * 3, ttl: 110,
      a: -1.57 + (Math.random() - .5) * 2.2, v: 2.2 + Math.random() * 2, ph: Math.random() * 6.28, w: .7 + Math.random() * 1.8 });
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = "round";
    strands = strands.filter(s => ++s.age < s.ttl);
    for (const s of strands) {
      if (s.age < 0) continue;
      s.a += Math.sin(s.age / 11 + s.ph) * .075;
      s.v *= .985;
      s.x += Math.cos(s.a) * s.v; s.y += Math.sin(s.a) * s.v - .5;
      s.pts.push([s.x, s.y]); if (s.pts.length > 34) s.pts.shift();
      const fade = Math.min(1, (s.ttl - s.age) / 60);
      ctx.strokeStyle = s.color;
      for (let i = 2; i < s.pts.length; i++) {
        const [ax, ay] = s.pts[i - 2], [bx, by] = s.pts[i - 1], [cx, cy] = s.pts[i], k = i / s.pts.length;
        ctx.globalAlpha = k * fade * .55; ctx.lineWidth = s.w * (1 + (1 - k) * 5);
        ctx.beginPath(); ctx.moveTo((ax + bx) / 2, (ay + by) / 2); ctx.quadraticCurveTo(bx, by, (bx + cx) / 2, (by + cy) / 2); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (strands.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  // временный элемент эффекта: появиться, проиграть анимацию, исчезнуть
  function spawn(cls, style, frames, timing) {
    const el = document.createElement("i");
    el.className = cls; Object.assign(el.style, style); el.setAttribute("aria-hidden", "true");
    document.body.append(el);
    el.animate(frames, Object.assign({ fill: "both" }, timing)).onfinish = () => el.remove();
    return el;
  }
  // названия нот «испаряются» из распылителя
  function riseNotes(p, x, y) {
    if (calm) return;
    p.notes.flat().forEach((n, i) => {
      const dx = (i % 2 ? 1 : -1) * (50 + Math.random() * 60);
      const soft = px => lite ? {} : { filter: `blur(${px}px)` };     // размытие в движении тяжело для телефонов
      spawn("rise", { left: x + "px", top: y + "px" }, [
        { transform: "translate(-50%, 0) scale(.5)", opacity: 0, ...soft(8) },
        { transform: `translate(calc(-50% + ${dx * .5}px), -50px) scale(1)`, opacity: 1, ...soft(0), offset: .3 },
        { transform: `translate(calc(-50% + ${dx}px), -150px) scale(1.1)`, opacity: 0, ...soft(6) }
      ], { duration: 2600, delay: i * 260, easing: "ease-out" }).textContent = t(n);
    });
  }
  function rings(x, y, color) {
    if (calm) return;
    [0, 140, 280].forEach(delay => spawn("ring", { left: x + "px", top: y + "px", borderColor: color },
      [{ transform: "scale(.1)", opacity: 1 }, { transform: "scale(1.2)", opacity: 0 }], { duration: 800, delay, easing: "ease-out" }));
  }
  // капля аромата падает в корзину и расходится кругами
  function pourToCart(from, p) {
    const a = from.getBoundingClientRect(), b = $("#cartBtn").getBoundingClientRect();
    const x = a.left + a.width / 2, y = a.top + a.height * .5, tx = b.left + b.width / 2, ty = b.top + b.height / 2;
    const top = Math.max(12, Math.min(y, ty) - 90);
    spawn("drop", { left: "0", top: "0", background: p.a }, [
      { transform: `translate(${x}px, ${y}px) rotate(45deg) scale(.3)` },
      { transform: `translate(${(x + tx) / 2}px, ${top}px) rotate(45deg) scale(1.5)`, offset: .45 },
      { transform: `translate(${tx}px, ${ty}px) rotate(45deg) scale(.8)` }
    ], { duration: 900, easing: "cubic-bezier(.45,0,.6,1)" });
    setTimeout(() => rings(tx, ty, p.a), 880);
  }
  // лепестки: вспышкой из точки или дождём сверху
  function petals(n, color, origin) {
    if (calm) return;
    for (let i = 0; i < (lite ? Math.ceil(n / 3) : n); i++) {
      const size = 9 + Math.random() * 14, c = color || P[i % P.length].a;
      const x = origin ? origin.x : Math.random() * innerWidth, y = origin ? origin.y : -30;
      const dx = (Math.random() - .5) * (origin ? 160 : 260), dy = origin ? 40 + Math.random() * 90 : innerHeight + 60;
      const turn = 360 + Math.random() * 540;
      spawn("petal", { width: size + "px", height: size * .8 + "px", background: `linear-gradient(135deg, #fff6, ${c} 55%)` }, [
        { transform: `translate(${x}px, ${y}px) rotate3d(1,1,0,0deg)`, opacity: 1 },
        { transform: `translate(${x + dx}px, ${y + (origin ? -40 : dy * .5)}px) rotate3d(1,.4,.3,${turn / 2}deg)`, opacity: 1 },
        { transform: `translate(${x + dx * .4}px, ${y + dy}px) rotate3d(1,1,.6,${turn}deg)`, opacity: 0 }
      ], { duration: origin ? 1100 : 2800 + Math.random() * 1800, delay: origin ? 0 : Math.random() * 1200, easing: "ease-in-out" });
    }
  }

  /* ---------- первый экран ---------- */
  const heroBottle = $("#heroBottle");
  // смена аромата: новый «наливается» поверх прежнего волной снизу вверх
  const wave = level => "polygon(" + Array.from({ length: 13 }, (_, i) =>
    `${i / 12 * 100}% ${level + Math.sin(i / 12 * 12.56 + level / 9) * 4}%`).join(",") + ",100% 110%,0 110%)";
  function setHero(i, animate) {
    heroIdx = (i + P.length) % P.length;
    const p = P[heroIdx];
    if (animate && !calm) {
      heroBottle.insertAdjacentHTML("beforeend", bottle(p));
      const img = heroBottle.lastElementChild;
      img.animate([104, 78, 52, 26, -8].map(l => ({ clipPath: wave(l) })), { duration: 1300, easing: "cubic-bezier(.45,0,.25,1)", fill: "backwards" })
        .onfinish = () => { while (heroBottle.firstElementChild !== img && img.isConnected) heroBottle.firstElementChild.remove(); };
    } else heroBottle.innerHTML = bottle(p);
    $("#heroName").textContent = p.name;
    $("#heroNotes").textContent = noteList(p);
    document.documentElement.style.setProperty("--c1", p.a);
    document.documentElement.style.setProperty("--c2", p.b);
    $$("#heroDots .dot").forEach((d, n) => d.classList.toggle("active", n === heroIdx));
  }
  function spray() {
    const r = heroBottle.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .12, p = P[heroIdx];
    trail(x, y, p.a);
    riseNotes(p, x, y);
  }
  $("#heroDots").innerHTML = P.map(p => `<button class="dot" style="--a:${p.a};--b:${p.b}" aria-label="${p.name}"></button>`).join("");
  let auto = calm ? 0 : setInterval(() => { if (scrollY < innerHeight * .6 && !document.hidden && !document.body.classList.contains("locked")) setHero(heroIdx + 1, true); }, 5000);
  const stopAuto = () => { clearInterval(auto); auto = 0; };
  $$("#heroDots .dot").forEach((d, n) => d.addEventListener("click", () => { stopAuto(); setHero(n, true); setTimeout(spray, 700); }));
  $("#spray").addEventListener("click", () => { stopAuto(); spray(); });

  /* ---------- из чего сделан аромат: ингредиент → духи с этой нотой ---------- */
  const INGREDIENTS = ["rose", "bergamot", "pepper", "saffron", "jasmine", "sage", "cedar", "vanilla"];
  let note = INGREDIENTS[0];
  function renderNotes() {
    $("#noteList").innerHTML = INGREDIENTS.map(n => `<button class="note${n === note ? " active" : ""}" data-note="${n}" aria-pressed="${n === note}"><span><img src="img/notes/${n}.jpg" alt="" loading="lazy"></span>${t(n)}</button>`).join("");
    $("#noteFound").innerHTML = live().filter(p => p.notes.flat().includes(note)).map((p, i) =>
      `<button class="found" style="--a:${p.a};--i:${i}" data-id="${p.id}"><img src="img/${p.id}.jpg" alt=""><span><b>${p.name}</b><small>${money(price(p, 50))} · 50 ${t("ml")}</small></span></button>`).join("");
  }
  $("#noteList").addEventListener("click", e => {
    const b = e.target.closest("[data-note]"); if (!b) return;
    note = b.dataset.note; renderNotes();
    $(`[data-note="${note}"]`).focus({ preventScroll: true });
  });
  $("#noteFound").addEventListener("click", e => {
    const b = e.target.closest("[data-id]"); if (b) openProduct(byId(b.dataset.id));
  });

  /* ---------- миры ароматов: плитка открывает каталог с нужным фильтром ---------- */
  $(".worlds").addEventListener("click", e => {
    const b = e.target.closest("[data-world]"); if (!b) return;
    filter = b.dataset.world; $("#search").value = ""; renderFilters(); renderGrid();
    $("#shop").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  });

  /* ---------- подарочная шкатулка ---------- */
  let box = [];
  function renderGift() {
    const n = S.set.count;
    $("#slots").innerHTML = Array.from({ length: n }, (_, i) => {
      const p = box[i] && byId(box[i]);
      return p ? `<button class="slot full" data-slot="${i}" aria-label="${t("remove")}: ${p.name}"><img src="img/${p.id}.jpg" alt=""><span>${p.name}</span></button>`
        : `<span class="slot">${i + 1}</span>`;
    }).join("");
    $("#pick").innerHTML = live().map(p => `<button class="pick" data-pick="${p.id}" title="${p.name}" aria-label="${p.name}"${p.stock <= 0 ? " disabled" : ""}><img src="img/${p.id}.jpg" alt=""><span>${p.name}</span></button>`).join("");
    $("#giftHint").textContent = box.length < n ? t("set.more", { n: n - box.length }) : t("set.ready");
    $("#giftAdd").textContent = `${t("add")} · ${money(conv(S.set.price))}`;
    $("#giftAdd").disabled = box.length < n;
  }
  $("#pick").addEventListener("click", e => {
    const b = e.target.closest("[data-pick]"); if (!b) return;
    if (box.length >= S.set.count) { toast(t("set.ready")); return; }
    box.push(b.dataset.pick); renderGift();
    $(`[data-pick="${b.dataset.pick}"]`).focus({ preventScroll: true });
  });
  $("#slots").addEventListener("click", e => {
    const b = e.target.closest("[data-slot]"); if (!b) return;
    box.splice(+b.dataset.slot, 1); renderGift();
  });
  $("#giftAdd").addEventListener("click", () => {
    const p = byId("set:" + box.join(",")); if (!p) return;
    const el = $("#box"), btn = $("#giftAdd");
    btn.disabled = true;
    el.classList.add("tied");           // коробку перевязывает лента
    setTimeout(() => add(p, S.set.ml, el), calm ? 0 : 1100);
    setTimeout(() => { el.classList.remove("tied"); box = []; renderGift(); }, calm ? 100 : 2300);
  });

  /* ---------- каталог ---------- */
  function renderFilters() {
    $("#filters").innerHTML = ["all", "floral", "fresh", "woody", "oriental"]
      .map(f => `<button class="chip${f === filter ? " active" : ""}" data-filter="${f}">${t(f)}</button>`).join("");
  }
  function renderGrid() {
    const q = $("#search").value.trim().toLowerCase(), sort = $("#sort").value;
    const list = live().filter(p => (filter === "all" || p.family === filter) && (!q || (p.name + " " + noteList(p)).toLowerCase().includes(q)))
      .sort((a, b) => sort === "up" ? a.price - b.price : sort === "down" ? b.price - a.price : (b.tag === "hit") - (a.tag === "hit"));
    $("#grid").innerHTML = list.map((p, i) => `
      <article class="card" style="--a:${p.a};--i:${i}" data-id="${p.id}">
        <div class="card__pic" data-open>${bottle(p)}</div>
        ${p.tag ? `<span class="card__tag">${t("tag." + p.tag)}</span>` : ""}
        <button class="icon-btn card__fav${favs.includes(p.id) ? " on" : ""}" data-fav aria-pressed="${favs.includes(p.id)}" aria-label="${t("favs")}"><svg class="ico"><use href="#i-heart"/></svg></button>
        <div class="card__body">
          <h3><button data-open>${p.name}</button></h3>
          <p class="card__notes">${noteList(p)}</p>
          <p class="stock${p.stock <= 5 ? " low" : ""}">${stockLabel(p)}</p>
          <div class="card__row"><span class="price">${money(price(p, 50))} <small>/ 50 ${t("ml")}</small></span><button class="btn btn--gold" data-add${p.stock <= 0 ? " disabled" : ""}>${t("add")}</button></div>
        </div>
      </article>`).join("");
    $("#empty").hidden = list.length > 0;
  }
  $("#filters").addEventListener("click", e => {
    const b = e.target.closest("[data-filter]"); if (!b) return;
    filter = b.dataset.filter; renderFilters(); renderGrid();
  });
  $("#search").addEventListener("input", renderGrid);
  $("#sort").addEventListener("change", renderGrid);
  $("#grid").addEventListener("click", e => {
    const card = e.target.closest(".card"); if (!card) return;
    const p = byId(card.dataset.id);
    if (e.target.closest("[data-add]")) add(p, 50, $(".bottle", card));
    else if (e.target.closest("[data-fav]")) toggleFav(p.id, e.target.closest("[data-fav]"));
    else if (e.target.closest("[data-open]")) openProduct(p);
  });
  /* ---------- корзина и избранное ---------- */
  // перевозчики страны выбранного языка + самовывоз
  const methods = () => [...S.carriers[lang].map(([name, type, eur]) => ({ label: name + " · " + t("d." + type), eur, icon: window.ICONS.ship(name, type) })), { label: t("d.pickup"), eur: 0, pickup: true, icon: window.ICONS.ship("", "pickup") }];
  function totals(method = 0) {
    const sub = cart.reduce((s, l) => s + price(byId(l.id), l.ml) * l.q, 0);
    const off = promoOn ? Math.round(sub * S.promo.percent) / 100 : 0;
    const ship = !sub || sub - off >= freeFrom() ? 0 : conv(methods()[method].eur);
    return { sub, off, ship, total: sub - off + ship };
  }
  function counts() {
    for (const [el, n] of [[$("#cartCount"), cart.reduce((s, l) => s + l.q, 0)], [$("#favCount"), favs.length]]) {
      el.hidden = !n;
      if (el.textContent !== String(n)) { el.textContent = n; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
    }
  }
  function save() { store.set("cart", cart); store.set("favs", favs); store.set("promo", promoOn); acc.update({ favs }); counts(); }
  function add(p, ml, from) {
    if (inCart(p.id) >= p.stock) { toast(t(p.stock <= 0 ? "stock.out" : "stock.max")); return; }
    const line = cart.find(l => l.id === p.id && l.ml === ml);
    if (line) line.q++; else cart.push({ id: p.id, ml, q: 1 });
    if (from && !calm) pourToCart(from, p);
    save(); toast(t("added"));
  }
  function toggleFav(id, btn) {
    const on = !favs.includes(id);
    favs = on ? [...favs, id] : favs.filter(f => f !== id);
    if (btn) {
      btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on);
      if (on) { const r = btn.getBoundingClientRect(); petals(14, "#ff7d9c", { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }
    }
    save();
  }
  function renderDrawer() {
    const isCart = drawerMode === "cart";
    $("#drawerTitle").textContent = t(isCart ? "cart" : "favs");
    const items = isCart ? cart : favs.map(id => ({ id, ml: 50 }));
    $("#drawerBody").innerHTML = items.length ? items.map((l, i) => {
      const p = byId(l.id);
      return `<div class="line" data-i="${i}" data-id="${p.id}">${bottle(p)}
        <div><b>${p.name}</b><small>${sizeLabel(p, l.ml)}</small><br>
          ${isCart ? `<span class="qty"><button data-q="-1" aria-label="−">−</button>${l.q}<button data-q="1" aria-label="+">+</button></span>` : `<button class="link" data-unfav>${t("remove")}</button>`}</div>
        <div class="line__end"><div class="price">${money(price(p, l.ml) * (l.q || 1))}</div>
          ${isCart ? `<button class="link" data-del>${t("remove")}</button>` : `<button class="btn btn--ghost" data-add>${t("add")}</button>`}</div>
      </div>`;
    }).join("") : `<p class="empty">${t(isCart ? "cart.empty" : "favs.empty")}</p>`;
    const s = totals();
    $("#drawerFoot").innerHTML = isCart && cart.length ? `
      <div class="ship">${s.ship ? t("ship.left", { x: money(freeFrom() - (s.sub - s.off)) }) : t("ship.ok")}
        <div><i style="width:${Math.min(100, (s.sub - s.off) / freeFrom() * 100)}%"></i></div></div>
      ${promoOn ? "" : `<form class="promo" id="promo"><input class="field" placeholder="${t("promo")}: ${S.promo.code}" aria-label="${t("promo")}"><button class="btn btn--ghost">${t("apply")}</button></form>`}
      ${s.off ? `<div class="sum"><span>${t("discount")}</span><span>−${money(s.off)}</span></div>` : ""}
      <div class="sum"><span>${t("delivery")}</span><span>${money(s.ship)}</span></div>
      <div class="sum sum--total"><span>${t("total")}</span><span>${money(s.total)}</span></div>
      <button class="btn btn--gold btn--wide" id="checkout">${t("checkout")}</button>` : "";
  }
  $("#drawerBody").addEventListener("click", e => {
    const row = e.target.closest(".line"); if (!row) return;
    const i = +row.dataset.i, b = e.target.closest("button"); if (!b) return;
    if (b.dataset.q === "1" && inCart(cart[i].id) >= byId(cart[i].id).stock) toast(t("stock.max"));
    else if (b.dataset.q) { cart[i].q = Math.min(99, cart[i].q + +b.dataset.q); if (cart[i].q < 1) cart.splice(i, 1); }
    else if (b.hasAttribute("data-del")) cart.splice(i, 1);
    else if (b.hasAttribute("data-unfav")) { toggleFav(row.dataset.id); renderGrid(); }
    else if (b.hasAttribute("data-add")) add(byId(row.dataset.id), 50);
    save(); renderDrawer();
  });
  $("#drawerFoot").addEventListener("submit", e => {
    e.preventDefault();
    promoOn = $("input", e.target).value.trim().toUpperCase() === S.promo.code;
    toast(t(promoOn ? "promo.ok" : "promo.bad")); save();
    if (promoOn) renderDrawer();
  });
  $("#drawerFoot").addEventListener("click", e => { if (e.target.closest("#checkout")) openCheckout(); });

  /* ---------- окна ---------- */
  const drawer = $("#drawer"), modal = $("#modal");
  let opener = null;
  function show(el) {
    if (!document.body.classList.contains("locked")) opener = document.activeElement;
    for (const w of [drawer, modal]) {
      const on = w === el;
      w.classList.toggle("on", on); w.inert = !on; w.setAttribute("aria-hidden", !on);
    }
    $("#veil").classList.toggle("on", !!el);
    document.body.classList.toggle("locked", !!el);
    if (el) setTimeout(() => $("[data-close]", el).focus(), 60);
    else if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  }
  $("#veil").addEventListener("click", () => show(null));
  $$("[data-close]").forEach(b => b.addEventListener("click", () => show(null)));
  addEventListener("keydown", e => { if (e.key === "Escape") show(null); });
  $("#cartBtn").addEventListener("click", () => { drawerMode = "cart"; renderDrawer(); show(drawer); });
  $("#favBtn").addEventListener("click", () => { drawerMode = "favs"; renderDrawer(); show(drawer); });

  function openProduct(p) {
    let ml = 50;
    $("#modalBody").innerHTML = `<div class="pdp" style="--a:${p.a}">
      <div class="pdp__pic">${bottle(p)}</div>
      <div class="pdp__info">
        <p class="kicker">${t(p.family)}</p><h3>${p.name}</h3>
        <p class="pdp__desc">${t("d." + p.id)}</p>
        <p class="stock${p.stock <= 5 ? " low" : ""}">${stockLabel(p)}</p>
        <div class="pyramid">${["top", "heart", "base"].map((k, i) => `<div><span>${t(k)}</span>${p.notes[i].map(n => t(n)).join(", ")}</div>`).join("")}</div>
        <div class="chips">${S.sizes.map(([v]) => `<button class="chip${v === ml ? " active" : ""}" data-ml="${v}">${v} ${t("ml")}</button>`).join("")}</div>
        <div class="pdp__buy"><span class="price" id="pdpPrice">${money(price(p, 50))}</span><button class="btn btn--gold" id="pdpAdd"${p.stock <= 0 ? " disabled" : ""}>${t("add")}</button></div>
      </div></div>`;
    $$("#modalBody [data-ml]").forEach(b => b.addEventListener("click", () => {
      ml = +b.dataset.ml;
      $$("#modalBody [data-ml]").forEach(x => x.classList.toggle("active", x === b));
      $("#pdpPrice").textContent = money(price(p, ml));
    }));
    $("#pdpAdd").addEventListener("click", () => {
      const r = $("#modalBody .bottle").getBoundingClientRect();
      trail(r.left + r.width / 2, r.top + r.height * .2, p.a);
      add(p, ml, $("#modalBody .bottle"));
    });
    show(modal); modal.scrollTop = 0;
  }

  function openCheckout() {
    const field = (name, type, auto) => `<label>${t("f." + name)}<input class="field" name="${name}" type="${type}" autocomplete="${auto}" maxlength="120"></label>`;
    const radio = (name, value, i, icon, label, note = "") => `<label><input type="radio" name="${name}" value="${value}"${i ? "" : " checked"}><span>${icon}<span>${label}${note ? `<small>${note}</small>` : ""}</span></span></label>`;
    $("#modalBody").innerHTML = `<form class="form" id="order" novalidate>
      <h3>${t("checkout")}</h3>
      ${field("name", "text", "name")}
      <div class="form__row">${field("phone", "tel", "tel")}${field("email", "email", "email")}</div>
      <fieldset><legend>${t("d.method")}</legend>${methods().map((m, i) => radio("method", i, i, m.icon, m.label, m.eur ? money(conv(m.eur)) : money(0))).join("")}</fieldset>
      ${field("address", "text", "street-address")}
      <fieldset><legend>${t("f.pay")}</legend>${S.payments[lang].map((p, i) => radio("pay", p, i, window.ICONS.pay(p), t("pay." + p))).join("")}</fieldset>
      <label id="bankBlock" hidden>${t("pay.pick")}<select class="field" name="bankName">${[...S.banks[lang], t("pay.other")].map(b => `<option>${b}</option>`).join("")}</select></label>
      <p class="acc__note">${t("pay.demo")}</p>
      <label>${t("f.note")}<input class="field" name="note" maxlength="300"></label>
      <label class="agree"><input type="checkbox" name="wrap"><span>${t("gift.wrap")} +${money(conv(S.giftWrap))}</span></label>
      <div id="giftBlock" hidden>
        <label>${t("gift.msg")}<textarea class="field" name="msg" rows="2" maxlength="160"></textarea></label>
        <div class="postcard"><svg aria-hidden="true"><use href="#logo"/></svg><p id="postText"></p></div>
      </div>
      <div id="summary"></div>
      <label class="agree"><input type="checkbox" name="agree"><span>${t("f.agree")}</span></label>
      <p class="agree__links"><button type="button" class="link" data-doc="terms">${t("i.terms")}</button> · <button type="button" class="link" data-doc="privacy">${t("i.privacy")}</button></p>
      <div id="doc" class="doc" hidden></div>
      <button class="btn btn--gold btn--wide">${t("f.pay.btn")}</button></form>`;
    const form = $("#order"), el = form.elements;
    function summary() {
      const method = +el.method.value, s = totals(method);
      $("#bankBlock").hidden = el.pay.value !== "online";
      const extra = el.wrap.checked ? conv(S.giftWrap) : 0;
      $("#giftBlock").hidden = !el.wrap.checked;
      $("#postText").textContent = el.msg.value.trim() || t("gift.msg");
      el.address.closest("label").hidden = !!methods()[method].pickup;
      $("#summary").innerHTML = cart.map(l => `<div class="sum"><span>${byId(l.id).name} · ${sizeLabel(byId(l.id), l.ml)} × ${l.q}</span><span>${money(price(byId(l.id), l.ml) * l.q)}</span></div>`).join("")
        + (s.off ? `<div class="sum"><span>${t("discount")}</span><span>−${money(s.off)}</span></div>` : "")
        + `<div class="sum"><span>${t("delivery")}</span><span>${money(s.ship)}</span></div>`
        + (extra ? `<div class="sum"><span>${t("gift.wrap")}</span><span>${money(extra)}</span></div>` : "")
        + `<div class="sum sum--total"><span>${t("total")}</span><span>${money(s.total + extra)}</span></div>`;
    }
    form.addEventListener("change", e => { if (["method", "pay", "wrap"].includes(e.target.name)) summary(); });
    form.addEventListener("input", e => { if (e.target.name === "msg") $("#postText").textContent = e.target.value.trim() || t("gift.msg"); });
    form.addEventListener("click", e => {
      const b = e.target.closest("[data-doc]"); if (!b) return;
      const box = $("#doc");
      box.hidden = false; box.innerHTML = infoHtml(b.dataset.doc);
    });
    const user = acc.me();                   // данные из кабинета подставляются сами
    if (user) for (const k of ["name", "phone", "email", "address"]) el[k].value = user[k] || "";
    summary();
    form.addEventListener("submit", e => {
      e.preventDefault();
      const method = +el.method.value, chosen = methods()[method];
      const rules = { name: v => v.length > 1, phone: v => v.replace(/\D/g, "").length >= 7, email: v => /^\S+@\S+\.\S+$/.test(v), address: v => chosen.pickup || v.length > 4 };
      let bad = null;
      for (const k in rules) {
        const inp = el[k], ok = rules[k](inp.value.trim());
        inp.classList.toggle("bad", !ok); inp.setAttribute("aria-invalid", !ok);
        if (!ok && !bad) bad = inp;
      }
      el.agree.closest("label").classList.toggle("bad", !el.agree.checked);
      if (!bad && !el.agree.checked) bad = el.agree;
      if (bad) { bad.focus(); toast(t("f.err")); return; }
      // Демо: заказ сохраняется в браузере и виден в admin.html. Здесь подключаются сервер и оплата.
      const s = totals(method), orders = store.get("orders", []);
      const n = "AQ-" + Date.now().toString(36).toUpperCase().slice(-6);
      orders.unshift({ n, user: user ? user.email : undefined, date: Date.now(), status: "new", method: chosen.label, pay: el.pay.value,
        payName: t("pay." + el.pay.value) + (el.pay.value === "online" ? " · " + el.bankName.value : ""),
        name: el.name.value.trim(), phone: el.phone.value.trim(), email: el.email.value.trim(),
        address: chosen.pickup ? "" : el.address.value.trim(), note: el.note.value.trim(),
        items: cart.map(l => ({ id: l.id, name: byId(l.id).name, ml: l.ml, size: sizeLabel(byId(l.id), l.ml), q: l.q, price: price(byId(l.id), l.ml) })),
        off: s.off, ship: s.ship, total: s.total + (el.wrap.checked ? conv(S.giftWrap) : 0), cur: cur().code, rate: cur().rate,
        gift: el.wrap.checked ? { msg: el.msg.value.trim() } : null });
      store.set("orders", orders);
      if (user) acc.update({ phone: el.phone.value.trim(), address: el.address.value.trim() || user.address });
      const fresh = store.get("products", {});
      cart.forEach(l => { const p = byId(l.id); if (p.set) return; p.stock = Math.max(0, p.stock - l.q); fresh[p.id] = Object.assign(fresh[p.id] || {}, { stock: p.stock }); });
      store.set("products", fresh);
      cart = []; promoOn = false; save(); renderGrid();
      $("#modalBody").innerHTML = `<div class="done"><svg><use href="#logo"/></svg><h3>${t("ok.title")}</h3><p>${t("ok.text", { n })}</p><div class="quiz__opts"><button class="btn btn--gold" id="okBtn">${t("ok.btn")}</button><button class="btn btn--ghost" id="myBtn">${t("orders")}</button></div></div>`;
      $("#okBtn").addEventListener("click", () => show(null));
      $("#myBtn").addEventListener("click", openOrders);
      petals(90);
    });
    show(modal); modal.scrollTop = 0;
  }

  /* ---------- личный кабинет ---------- */
  const acc = window.initAccount({ $, $$, t, esc, store, toast, show, modal, money, conv, openOrders,
    lang: () => lang, getFavs: () => favs,
    setFavs: list => { favs = list.filter(byId); save(); renderGrid(); },
    openFavs: () => { drawerMode = "favs"; renderDrawer(); show(drawer); } });

  /* ---------- служебные страницы и «мои заказы» ---------- */
  function infoHtml(key) {
    const lines = ids => ids.map(i => `<p>${t(key + "." + i)}</p>`).join("");
    if (key === "faq") return `<h3>${t("i.faq")}</h3>` + [1, 2, 3].map(i => `<details><summary>${t("q." + i)}</summary><p>${t("a." + i)}</p></details>`).join("");
    if (key === "contacts") return `<h3>${t("i.contacts")}</h3><p><a href="tel:${S.contacts.phone.replace(/\s/g, "")}">${S.contacts.phone}</a></p><p><a href="mailto:${S.contacts.email}">${S.contacts.email}</a></p><p>${S.contacts.address || t("addr")}</p><p>${t("hours")}</p>`;
    return `<h3>${t("i." + key)}</h3>` + lines([1, 2, 3]);
  }
  function openInfo(key) {
    $("#modalBody").innerHTML = `<div class="form doc">${infoHtml(key)}</div>`;
    show(modal); modal.scrollTop = 0;
  }
  function openOrders() {
    // у вошедшего — заказы его кабинета, у гостя — сделанные без входа
    const user = acc.me(), steps = ["new", "pack", "sent", "done"];
    const orders = store.get("orders", []).filter(o => user ? o.user === user.email : !o.user);
    $("#modalBody").innerHTML = `<div class="form"><h3>${t("orders")}</h3>${orders.length ? orders.map(o => `
      <article class="order"><header><b>${esc(o.n)}</b><span>${new Date(o.date).toLocaleDateString(lang)} · ${money(o.total, o.cur || "EUR")}</span></header>
        <p>${o.items.map(l => `${esc(l.name)} · ${esc(sizeLabel({ set: String(l.id).startsWith("set:") }, l.ml))} × ${l.q}`).join(", ")}</p>
        ${o.status === "cancel" ? `<p class="stock low">${t("st.cancel")}</p>` : `<ol class="track">${steps.map((s, i) => `<li class="${i <= steps.indexOf(o.status) ? "on" : ""}">${t("st." + s)}</li>`).join("")}</ol>`}
        <button type="button" class="btn btn--ghost order__again" data-again="${esc(o.n)}">${t("acc.repeat")}</button>
      </article>`).join("") : `<p class="empty">${t("orders.empty")}</p>`}</div>`;
    $$("#modalBody [data-again]").forEach(b => b.addEventListener("click", () => {
      const order = orders.find(o => o.n === b.dataset.again);
      order.items.forEach(l => { const p = byId(l.id); if (p && !p.hidden) for (let i = 0; i < l.q; i++) add(p, l.ml); });
      drawerMode = "cart"; renderDrawer(); show(drawer);
    }));
    show(modal); modal.scrollTop = 0;
  }
  $$("[data-info]").forEach(b => b.addEventListener("click", () => openInfo(b.dataset.info)));
  $("#ordersBtn").addEventListener("click", openOrders);
  $("#cookie").hidden = store.get("cookie", false);
  $("#cookieOk").addEventListener("click", () => { store.set("cookie", true); $("#cookie").hidden = true; });

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 2200);
  }

  /* ---------- подбор аромата ---------- */
  const questions = [
    ["q1", "time", [["day", "day"], ["night", "night"]]],
    ["q2", "family", [["floral", "a.floral"], ["fresh", "a.fresh"], ["woody", "a.woody"], ["oriental", "a.oriental"]]],
    ["q3", "depth", [["light", "light"], ["deep", "deep"]]]
  ];
  let answers = [];
  function renderQuiz() {
    const i = answers.length, body = $("#quizBody");
    $("#quizBar").style.width = (i / questions.length * 100) + "%";
    if (i < questions.length) {
      const [q, , opts] = questions[i];
      body.innerHTML = `<div class="quiz__step"><h3>${t(q)}</h3><div class="quiz__opts">${opts.map(([v, k]) => `<button class="btn btn--ghost" data-answer="${v}">${t(k)}</button>`).join("")}</div></div>`;
      return;
    }
    const score = p => questions.reduce((s, [, key], n) => s + (p[key] === answers[n] ? (key === "family" ? 3 : 1) : 0), 0);
    const best = live().sort((a, b) => score(b) - score(a))[0];
    body.innerHTML = `<div class="quiz__step quiz__result">${bottle(best)}<div>
      <h3>${best.name}</h3><p class="lead">${t("d." + best.id)}</p>
      <div class="hero__cta quiz__opts"><button class="btn btn--gold" data-result="${best.id}">${t("add")} · ${money(price(best, 50))}</button><button class="btn btn--ghost" data-again>${t("quiz.again")}</button></div></div></div>`;
  }
  $("#quizBody").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.answer) { answers.push(b.dataset.answer); renderQuiz(); if (answers.length === questions.length) {
      const r = $("#quizBody .bottle").getBoundingClientRect(); rings(r.left + r.width / 2, r.top + r.height / 2, "#fff1d6"); } }
    else if (b.dataset.result) add(byId(b.dataset.result), 50, $("#quizBody .bottle"));
    else if (b.hasAttribute("data-again")) { answers = []; renderQuiz(); }
  });

  /* ---------- выбор языка: флаги нарисованы здесь же, поэтому видны и в Windows ---------- */
  const flag = body => `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${body}</svg>`;
  const rect = (c, x, y, w, h) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}h${-w}z"/>`;
  const rows = (a, b, c) => rect(a, 0, 0, 30, 20) + rect(b, 0, 6.67, 30, 6.67) + rect(c, 0, 13.33, 30, 6.67);
  const cols = (a, b, c) => rect(a, 0, 0, 10, 20) + rect(b, 10, 0, 10, 20) + rect(c, 20, 0, 10, 20);
  const LANG_LIST = {
    en: ["English", flag(rect("#fff", 0, 0, 30, 20) + [0, 1, 2, 3, 4, 5, 6].map(i => rect("#b22234", 0, i * 3.08, 30, 1.54)).join("") + rect("#3c3b6e", 0, 0, 13, 10.8)
      + [2.5, 5.5, 8.5].map(y => [2, 5, 8, 11].map(x => `<circle cx="${x}" cy="${y}" r=".7" fill="#fff"/>`).join("")).join(""))],
    pl: ["Polski", flag(rect("#fff", 0, 0, 30, 20) + rect("#dc143c", 0, 10, 30, 10))],
    de: ["Deutsch", flag(rows("#000", "#d00", "#ffce00"))],
    fr: ["Français", flag(cols("#0055a4", "#fff", "#ef4135"))],
    it: ["Italiano", flag(cols("#009246", "#fff", "#ce2b37"))],
    es: ["Español", flag(rect("#aa151b", 0, 0, 30, 20) + rect("#f1bf00", 0, 5, 30, 10))],
    uk: ["Українська", flag(rect("#0057b7", 0, 0, 30, 20) + rect("#ffd700", 0, 10, 30, 10))],
    ru: ["Русский", flag(rows("#fff", "#0039a6", "#d52b1e"))]
  };
  const langBox = $("#lang"), langBtn = $("#langBtn"), langMenu = $("#langMenu");
  langMenu.innerHTML = Object.keys(LANG_LIST).map(l => `<button type="button" data-lang="${l}" lang="${l}">${LANG_LIST[l][1]}<span>${LANG_LIST[l][0]}</span><small>${S.currencies[l].code}</small></button>`).join("");
  function openLang(on) {
    langMenu.hidden = !on; langBtn.setAttribute("aria-expanded", on);
    if (on) $(`[data-lang="${lang}"]`, langMenu).focus({ preventScroll: true });
  }
  langBtn.addEventListener("click", () => openLang(langMenu.hidden));
  addEventListener("click", e => { if (!langBox.contains(e.target)) openLang(false); });
  langBox.addEventListener("keydown", e => { if (e.key === "Escape" && !langMenu.hidden) { openLang(false); langBtn.focus(); } });

  /* ---------- объявление над шапкой ---------- */
  function renderTopbar() {
    $("#barFree").textContent = t("bar.free");
    const h = S.holiday;
    $("#barNote").hidden = !h;
    if (!h) return;
    const noon = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12);     // по местной дате посетителя, без сдвигов часовых поясов
    const today = noon(new Date()), start = new Date(h.anchor + "T12:00:00Z").getTime();
    const base = start + Math.floor(Math.round((today - start) / 864e5) / h.step) * h.step * 864e5;
    const day = ms => new Intl.DateTimeFormat(cur().locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(ms));
    $("#barNote").textContent = t("bar.holiday", { from: day(base - h.before * 864e5), ship: day(base + h.after * 864e5) });
  }

  const extras = window.initExtras({ $, $$, t, esc, store, toast, show, modal, live, acc,
    lang: () => lang, locale: () => cur().locale });

  /* ---------- язык: применить ко всей странице ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    langBtn.innerHTML = `${LANG_LIST[lang][1]}<span>${lang === "uk" ? "UA" : lang.toUpperCase()}</span>`;
    $$("[data-lang]", langMenu).forEach(b => b.setAttribute("aria-current", b.dataset.lang === lang));
    $$("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
    $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); el.setAttribute("aria-label", el.placeholder); });
    acc.header();
    renderTopbar();
    extras.render();
    document.title = "AURELIQ — " + t("page.title");
    $('meta[name="description"]').content = t("page.desc");
    $$("[data-close]").forEach(b => b.setAttribute("aria-label", t("aria.close")));
    $("#sort").setAttribute("aria-label", t("aria.sort"));
    $("#favBtn").setAttribute("aria-label", t("favs"));
    $("#cartBtn").setAttribute("aria-label", t("cart"));
    langBtn.setAttribute("aria-label", t("aria.lang"));
    renderGift(); renderNotes(); renderFilters(); renderGrid(); renderQuiz(); setHero(heroIdx);
  }
  langMenu.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]"); if (!b) return;
    openLang(false); langBtn.focus();
    lang = b.dataset.lang; store.set("lang", lang);
    const u = new URL(location.href);
    if (u.searchParams.has("lang")) { u.searchParams.set("lang", lang); history.replaceState(history.state, "", u); }
    applyLang();
    setBack();
  });

  /* ---------- шапка, появление блоков ---------- */
  addEventListener("scroll", () => $("#nav").classList.toggle("solid", scrollY > 20), { passive: true });
  const io = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: .08 });
  $$(".reveal").forEach(el => io.observe(el));

  // кнопка «Назад» ведёт на главный сайт, к блоку «Примеры моих работ», на языке магазина
  const setBack = () => {
    if (/[?&]pf=1(&|$)/.test(location.search)) return;   // opened from the portfolio gallery: Back leads to its card (script at the top of index.html)
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const hm = /[?&]home=(http%3A%2F%2F(?:localhost|127\.0\.0\.1)(?:%3A\d+)?)(?:&|$)/.exec(location.search);
    const base = hm ? decodeURIComponent(hm[1]) : local ? location.origin : "https://webworks-studio.com";
    const ret = (/[?&]ret=([A-Za-z0-9_-]+)/.exec(location.search) || [])[1] || "aqWorlds";
    const href = `${base}/?back=1&lang=${lang === "uk" ? "en" : lang}&to=${ret}`;
    $$('a[href="https://vpauk81.github.io/WEBWORKS/"], a[data-main-back]').forEach(a => { a.href = href; a.dataset.mainBack = ""; a.removeAttribute("target"); });
  };
  applyLang();
  setBack();
  counts();
  // переход с главного сайта по плитке «мира»: ?world=floral открывает каталог с этим фильтром
  const wParam = new URLSearchParams(location.search).get("world");
  if (["floral", "fresh", "woody", "oriental"].includes(wParam)) {
    filter = wParam; renderFilters(); renderGrid();
    setTimeout(() => $("#shop").scrollIntoView({ behavior: "auto" }), calm ? 0 : 1500);
  }
  setTimeout(() => {
    $("#preloader").classList.add("done");
    document.body.classList.remove("loading");
    setTimeout(spray, 500);
  }, calm ? 0 : 1400);
})();
