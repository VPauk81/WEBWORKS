// Отзывы и блок «доставка и оплата».

// Логотипы служб и банков лежат в logos.js; где логотипа нет (наличные, перевод, самовывоз) — значок нарисован здесь.
(function () {
  "use strict";
  // рисунки 32×32: fill="currentColor" с прозрачностью даёт «объём», контур — сверху
  const soft = d => `<path d="${d}" fill="currentColor" fill-opacity=".28" stroke="none"/>`;
  const line = d => `<path d="${d}"/>`;
  const ART = {
    courier: soft("M3 8h16v14H3z") + line("M3 8h16v14H3zM19 13h5.500l4.500 4.500V22h-10M2 12h6M1 16h5") + '<circle cx="9" cy="23" r="2.600"/><circle cx="23" cy="23" r="2.600"/>',
    locker: soft("M6 4h20v24H6z") + line("M6 4h20v24H6zM16 4v24M6 12h20M6 20h20M13 8v1M19 8v1M13 16v1M19 16v1M13 24v1M19 24v1M9 28v2M23 28v2"),
    point: soft("M16 3a10 10 0 0 1 10 10c0 7-10 16-10 16S6 20 6 13A10 10 0 0 1 16 3Z") + line("M16 3a10 10 0 0 1 10 10c0 7-10 16-10 16S6 20 6 13A10 10 0 0 1 16 3ZM11 11l5-2.500 5 2.500v5.500L16 19l-5-2.500ZM11 11l5 2.500 5-2.500M16 13.500V19"),
    pickup: soft("M6 11h20l-2 18H8z") + line("M6 11h20l-2 18H8zM11 14V9a5 5 0 0 1 10 0v5M13 21l2.500 2.500L20 19"),
    card: soft("M3 7h26v18H3z") + line("M3 9a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 12.500h26M7 17h6v4H7zM18 21h7"),
    online: soft("M4 12 16 4l12 8Z") + line("M4 12 16 4l12 8ZM7 15v9M13 15v9M19 15v9M25 15v9M4 28h24"),
    bank: soft("M4 7h24v18H4z") + line("M7 12h17l-4-4M25 20H8l4 4"),
    blik: soft("M9 3h14v26H9z") + line("M9 6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3ZM14 25h4") + '<path d="M13 11h.100M16 11h.100M19 11h.100M13 15h.100M16 15h.100M19 15h.100" stroke-width="2.600"/>',
    apple: soft("M5 4h13v24H5z") + line("M5 7a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3ZM10 24h3M22 12a7 7 0 0 1 0 8M26 8a13 13 0 0 1 0 16"),
    google: soft("M4 13h24v14H4z") + line("M4 10a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM4 13h24M22 17h6v6h-6a3 3 0 0 1 0-6ZM8 4h15"),
    paypal: soft("M13 5a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z") + line("M13 5a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM20 10a9 9 0 1 1-8 15M10.500 18V10h3.500a2.500 2.500 0 0 1 0 5h-3.500"),
    cash: soft("M3 8h26v16H3z") + line("M3 8h26v16H3zM16 12a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM7 12v.100M25 20v.100")
  };
  const YELLOW = "#ffcc00", DARK = "#2a1a05";
  const BRAND = {
    "InPost": [YELLOW, DARK], "DPD": ["#dc0032"], "DPD Pickup": ["#dc0032"], "DHL": [YELLOW, "#c4000f"], "DHL Express": [YELLOW, "#c4000f"], "DHL Packstation": [YELLOW, "#c4000f"],
    "Orlen Paczka": ["#e2001a"], "Poczta Polska": ["#d2232a"], "Hermes": ["#0091cd"], "GLS": ["#061ab1", YELLOW], "Colissimo": ["#f7a600", DARK], "Mondial Relay": ["#96154a"],
    "Chronopost": ["#00a3e0"], "Poste Italiane": ["#ffd800", "#003f87"], "BRT": ["#d50032"], "Correos": [YELLOW, "#00326e"], "SEUR": ["#e4002b"], "MRW": ["#e30613"],
    "USPS": ["#004b87"], "UPS": ["#4a2a1d", "#ffb500"], "FedEx": ["#4d148c", "#ff8a33"], "СДЭК": ["#1ab248"], "Почта России": ["#0055a5"], "Boxberry": ["#ed1651"], "Яндекс Доставка": ["#fc3f1d"],
    "Нова пошта": ["#e4002b"], "Укрпошта": ["#ffc627", DARK], "Meest": ["#0b4ea2"],
    "PKO Bank Polski": ["#003574"], "Pekao": ["#d2232a"], "mBank": ["#d4003a"], "ING": ["#ff6200"], "Santander": ["#ec0000"], "Millennium": ["#bd004f"], "Alior": ["#8b1c41"],
    "BNP Paribas": ["#00915a"], "Credit Agricole": ["#007d55"], "Crédit Agricole": ["#007d55"], "VeloBank": ["#00a651"], "Revolut": ["#1b1b22"], "Chase": ["#117aca"], "Bank of America": ["#012169"],
    "Wells Fargo": ["#b31b1b", "#ffcd41"], "Citibank": ["#056dae"], "Wise": ["#9fe870", "#163300"], "Sparkasse": ["#e00000"], "Volksbank": ["#0066b3", "#ff8200"], "Deutsche Bank": ["#0018a8"],
    "Commerzbank": [YELLOW, DARK], "DKB": ["#148dea"], "N26": ["#36a18b"], "Société Générale": ["#e60028"], "La Banque Postale": ["#003da5"], "Crédit Mutuel": ["#c40d20"], "BoursoBank": ["#d20073"],
    "Intesa Sanpaolo": ["#007a33"], "UniCredit": ["#e2001a"], "BancoPosta": ["#ffd800", "#003f87"], "Banco BPM": ["#005a3c"], "FinecoBank": ["#004b93"], "CaixaBank": ["#007eae"], "BBVA": ["#004481"],
    "Sabadell": ["#0093d6"], "Bankinter": ["#ff6a00"], "Сбербанк": ["#21a038"], "Т-Банк": ["#ffdd2d", "#1a1a1a"], "Альфа-Банк": ["#ef3124"], "ВТБ": ["#0a2896"], "Газпромбанк": ["#1a4f95"], "СБП": ["#5b2d8e"],
    "ПриватБанк": ["#4a9b2f"], "monobank": ["#16161a"], "Ощадбанк": ["#007a3d", YELLOW], "ПУМБ": ["#e30613"], "Raiffeisen Bank": [YELLOW, DARK], "А-Банк": ["#009640"], "Sense Bank": ["#6b2bd9"]
  };
  const PAYS = { card: ["#3b5bdb"], online: ["#7048e8"], bank: ["#0c8599"], cash: ["#2b8a3e"], blik: ["#14141a", "#ff4d8d"], apple: ["#20202a"], google: ["#1a73e8"], paypal: ["#003087", "#7ec8ff"] };
  const badge = (colors, inner) => `<span class="badge" style="--c:${colors[0]};--i:${colors[1] || "#fff"}" aria-hidden="true">${inner}</span>`;
  const svg = k => `<svg viewBox="0 0 32 32">${ART[k]}</svg>`;
  const mono = name => { const w = name.replace(/[^\p{L}\p{N} -]/gu, "").split(/[ -]+/); return w.length > 1 ? w[0][0] + w[1][0] : name.slice(0, 2); };
  // настоящий логотип на плитке
  const logo = name => {
    const l = window.LOGOS[name];
    return l && `<span class="badge badge--logo${l[1] ? " full" : ""}${name === "InPost" ? " dark" : ""}" aria-hidden="true"><img src="${l[0]}" alt=""></span>`;
  };
  const mark = inner => `<span class="badge badge--logo" aria-hidden="true">${inner}</span>`;
  const word = k => `<svg class="word" viewBox="0 5 24 14"><path d="${window.MARKS[k]}"/></svg>`;
  const WALLET = {
    apple: () => mark(word("applepay")),
    google: () => mark(word("googlepay")),
    card: () => mark(`<svg class="cards" viewBox="0 0 32 32"><g transform="translate(4 1)"><path fill="#1434cb" d="${window.MARKS.visa}"/></g>`
      + `<circle cx="12.5" cy="23" r="5.5" fill="#eb001b"/><circle cx="19.500" cy="23" r="5.5" fill="#f79e1b" fill-opacity=".9"/></svg>`),
    blik: () => logo("BLIK"),
    paypal: () => logo("PayPal")
  };
  window.ICONS = {
    ship: (name, type) => logo(name.replace(/ (Pickup|Express|Packstation)$/, "")) || badge(BRAND[name] || ["#8a5a9e"], svg(type)),
    pay: kind => WALLET[kind] ? WALLET[kind]() : badge(PAYS[kind] || ["#8a5a9e"], svg(kind)),
    bank: name => logo(name) || badge(["#6b5a78"], svg("online"))
  };
})();

// ДЕМО: примеры отзывов вымышлены и помечены как примеры; отзывы посетителей лежат только в его браузере.
window.initExtras = function (api) {
  "use strict";
  const { $, t, esc, store, toast, show, modal, live, acc } = api;
  // [имя, оценка, дней назад, id аромата]
  const SAMPLES = [
    ["Anna K.", 5, 6, "rose"], ["Marta W.", 5, 12, "iris"], ["Piotr Z.", 5, 19, "oud"],
    ["Julia S.", 4, 27, "dune"], ["Olena B.", 5, 41, "noir"], ["Thomas R.", 5, 68, "sea"]
  ];
  const stars = n => `<span class="stars" role="img" aria-label="${n}/5">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>`;
  function ago(days) {
    const f = new Intl.RelativeTimeFormat(api.locale(), { numeric: "auto" });
    return days < 7 ? f.format(-days, "day") : days < 30 ? f.format(-Math.floor(days / 7), "week") : f.format(-Math.floor(days / 30), "month");
  }

  function render() {
    const lang = api.lang(), S = window.SHOP;
    const tile = (icon, name, note = "") => `<li>${icon}<b>${name}</b>${note ? `<small>${note}</small>` : ""}</li>`;
    const ships = new Map();                     // одна плитка на службу, под названием — что она умеет
    S.carriers[lang].forEach(([name, type]) => ships.set(name, [...(ships.get(name) || []), type]));
    $("#carrierList").innerHTML = [...ships].map(([name, types]) => tile(window.ICONS.ship(name, types[0]), name, types.map(x => t("d." + x)).join(" · "))).join("")
      + tile(window.ICONS.ship("", "pickup"), t("d.pickup"), money0());
    $("#payList").innerHTML = S.payments[lang].map(p => tile(window.ICONS.pay(p), t("pay." + p))).join("");
    $("#bankList").innerHTML = [...S.banks[lang], t("pay.other")].map(n => tile(window.ICONS.bank(n), n)).join("");

    const own = store.get("reviews", []).map(r => ({ name: r.name, rate: r.rate, days: Math.max(0, Math.floor((Date.now() - r.date) / 864e5)), id: r.id, text: r.text }));
    const all = [...own, ...SAMPLES.map(([name, rate, days, id], i) => ({ name, rate, days, id, text: t("rev." + (i + 1)), sample: true }))];
    const average = all.reduce((s, r) => s + r.rate, 0) / all.length;
    $("#rating").innerHTML = `<b>${average.toLocaleString(api.locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</b>${stars(Math.round(average))}<br>${t("rev.count", { n: all.length })}`;
    $("#reviewList").innerHTML = all.slice(0, 9).map(r => {
      const product = window.SHOP.products.find(p => p.id === r.id);
      return `<article class="review"><header><span class="ava">${esc(Array.from(r.name)[0] || "?")}</span><div><b>${esc(r.name)}</b><small>${ago(r.days)}${product ? " · " + product.name : ""}</small></div>${r.sample ? `<em>${t("rev.sample")}</em>` : ""}</header>
        ${stars(Math.min(5, Math.max(1, r.rate | 0)))}<p>${esc(r.text)}</p></article>`;
    }).join("");
  }

  const money0 = () => new Intl.NumberFormat(api.locale(), { style: "currency", currency: window.SHOP.currencies[api.lang()].code, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(0);

  function write() {
    const user = acc.me();
    $("#modalBody").innerHTML = `<form class="form" id="reviewForm" novalidate>
      <h3>${t("rev.write")}</h3>
      <label>${t("f.name")}<input class="field" name="name" autocomplete="name" maxlength="40" value="${esc(user ? user.name : "")}"></label>
      <div>${t("rev.rating")}<div class="rate">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="rate" id="rate${n}" value="${n}"${n === 5 ? " checked" : ""}><label for="rate${n}" title="${n}/5">★</label>`).join("")}</div></div>
      <label>${t("rev.product")}<select class="field" name="id">${live().map(p => `<option value="${p.id}">${p.name}</option>`).join("")}</select></label>
      <label>${t("rev.text")}<textarea class="field" name="text" rows="4" maxlength="400"></textarea></label>
      <button class="btn btn--gold btn--wide">${t("rev.send")}</button></form>`;
    const form = $("#reviewForm"), el = form.elements;
    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = el.name.value.trim(), text = el.text.value.trim();
      const bad = name.length < 2 ? el.name : text.length < 5 ? el.text : null;
      for (const i of [el.name, el.text]) i.classList.toggle("bad", i === bad);
      if (bad) { bad.focus(); toast(t("f.err")); return; }
      store.set("reviews", [{ name, text, rate: +el.rate.value, id: el.id.value, date: Date.now() }, ...store.get("reviews", [])].slice(0, 30));
      render(); show(null); toast(t("rev.thanks"));
    });
    show(modal); modal.scrollTop = 0;
  }

  $("#reviewBtn").addEventListener("click", write);
  return { render };
};
