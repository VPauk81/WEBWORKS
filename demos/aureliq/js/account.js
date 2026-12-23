// Личный кабинет: регистрация, вход, профиль, история заказов.
// ДЕМО: аккаунты лежат в localStorage этого браузера. Настоящему магазину нужен сервер
// (проверка пароля, письмо для восстановления, общий кабинет на всех устройствах).
window.initAccount = function (api) {
  "use strict";
  const { $, $$, t, esc, store, toast, show, modal } = api;
  const users = () => store.get("users", []);
  const me = () => users().find(u => u.email === store.get("session", null)) || null;
  function update(changes) {
    const list = users(), u = list.find(x => x.email === store.get("session", null));
    if (u) { Object.assign(u, changes); store.set("users", list); }
  }

  // пароль не хранится открытым текстом
  async function hash(password, salt) {
    const data = new TextEncoder().encode(password);
    if (window.crypto && crypto.subtle) {
      const key = await crypto.subtle.importKey("raw", data, "PBKDF2", false, ["deriveBits"]);
      const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256);
      return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 2166136261;                       // запасной вариант для старых браузеров без crypto.subtle
    for (const ch of salt + password) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return "f" + (h >>> 0).toString(16);
  }

  const initials = name => name.trim().split(/\s+/).slice(0, 2).map(w => Array.from(w)[0]).join("").toUpperCase();
  const avatar = u => u.avatar && u.avatar.startsWith("data:image/jpeg;base64,")
    ? `<span class="ava"><img src="${esc(u.avatar)}" alt=""></span>` : `<span class="ava">${esc(initials(u.name))}</span>`;

  function header() {
    const u = me(), btn = $("#accBtn");
    btn.classList.toggle("in", !!u);
    btn.innerHTML = u ? `${avatar(u)}<span class="acc__name">${esc(u.name.split(/\s+/)[0])}</span>`
      : `<svg class="ico"><use href="#i-user"/></svg><span class="acc__name">${t("acc.login")}</span>`;
    btn.setAttribute("aria-label", u ? `${t("acc.title")}: ${u.name}` : t("acc.login"));
  }

  const field = (label, name, type, auto, value = "") =>
    `<label>${t(label)}<input class="field" name="${name}" type="${type}" autocomplete="${auto}" maxlength="120" value="${esc(value)}"></label>`;
  function open(mode) {
    const u = me();
    if (u) profile(u); else guest(mode || (users().length ? "in" : "up"));
    show(modal); modal.scrollTop = 0;
  }

  function guest(mode) {
    const up = mode === "up";
    $("#modalBody").innerHTML = `<form class="form" id="accForm" novalidate>
      <div class="acc__tabs"><button type="button" class="chip${up ? "" : " active"}" data-tab="in">${t("acc.login")}</button><button type="button" class="chip${up ? " active" : ""}" data-tab="up">${t("acc.register")}</button></div>
      <h3>${t(up ? "acc.hello.new" : "acc.hello")}</h3>
      ${up ? field("f.name", "name", "text", "name") : ""}
      ${field("f.email", "email", "email", "email")}
      ${field("acc.pass", "password", "password", up ? "new-password" : "current-password")}
      <p class="acc__note">${t("acc.note")}</p>
      <button class="btn btn--gold btn--wide">${t(up ? "acc.create" : "acc.login")}</button></form>`;
    const form = $("#accForm"), el = form.elements;
    $$("[data-tab]", form).forEach(b => b.addEventListener("click", () => guest(b.dataset.tab)));
    let busy = false;
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (busy) return;
      const email = el.email.value.trim().toLowerCase(), pass = el.password.value;
      const name = up ? el.name.value.trim() : "";
      const wrong = up && name.length < 2 ? el.name : !/^\S+@\S+\.\S+$/.test(email) ? el.email : pass.length < 6 ? el.password : null;
      $$(".field", form).forEach(i => i.classList.toggle("bad", i === wrong));
      if (wrong) { wrong.focus(); toast(t(wrong === el.password ? "acc.err.pass" : "f.err")); return; }
      busy = true;
      const found = users().find(x => x.email === email);
      if (up) {
        if (found) { busy = false; toast(t("acc.err.exists")); return; }
        const salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
        store.set("users", [...users(), { email, name, salt, pass: await hash(pass, salt), phone: "", address: "", avatar: "", favs: [], since: Date.now() }]);
        // заказы, сделанные здесь до регистрации на этот email, переходят в кабинет
        store.set("orders", store.get("orders", []).map(o => !o.user && (o.email || "").toLowerCase() === email ? Object.assign(o, { user: email }) : o));
      } else if (!found || found.pass !== await hash(pass, found.salt)) {
        busy = false; toast(t("acc.err.login")); return;
      }
      store.set("session", email);
      const user = me();
      api.setFavs([...new Set([...(user.favs || []), ...api.getFavs()])]);
      header();
      toast(t("acc.welcome", { name: user.name }));
      profile(user);
    });
  }

  function profile(u) {
    const mine = store.get("orders", []).filter(o => o.user === u.email);
    const spent = mine.filter(o => o.status !== "cancel").reduce((s, o) => s + o.total / (o.rate || 1), 0);
    $("#modalBody").innerHTML = `<form class="form" id="accForm" novalidate>
      <div class="acc__head">
        <label class="acc__photo" title="${t("acc.photo")}">${avatar(u)}<input type="file" accept="image/*" id="accFile" aria-label="${t("acc.photo")}"><small>${t("acc.photo")}</small></label>
        <div><h3>${esc(u.name)}</h3><p>${esc(u.email)}</p><p class="acc__note">${t("acc.since")} ${new Date(u.since).toLocaleDateString(api.lang())}</p></div>
      </div>
      <div class="acc__stats">
        <button type="button" data-go="orders"><b>${mine.length}</b>${t("orders")}</button>
        <button type="button" data-go="favs"><b>${api.getFavs().length}</b>${t("favs")}</button>
        <div><b>${api.money(api.conv(spent))}</b>${t("acc.spent")}</div>
      </div>
      ${field("f.name", "name", "text", "name", u.name)}
      ${field("f.phone", "phone", "tel", "tel", u.phone)}
      ${field("f.address", "address", "text", "street-address", u.address)}
      <button class="btn btn--gold btn--wide">${t("acc.save")}</button>
      <div class="acc__foot"><button type="button" class="link" data-out>${t("acc.logout")}</button><button type="button" class="link" data-remove>${t("acc.delete")}</button></div></form>`;
    const form = $("#accForm"), el = form.elements;
    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = el.name.value.trim();
      if (name.length < 2) { el.name.classList.add("bad"); el.name.focus(); toast(t("f.err")); return; }
      update({ name, phone: el.phone.value.trim(), address: el.address.value.trim() });
      header(); profile(me()); toast(t("acc.saved"));
    });
    $('[data-go="orders"]', form).addEventListener("click", api.openOrders);
    $('[data-go="favs"]', form).addEventListener("click", api.openFavs);
    $("[data-out]", form).addEventListener("click", () => leave(t("acc.bye")));
    let sure = false;
    $("[data-remove]", form).addEventListener("click", e => {
      if (!sure) { sure = true; e.target.textContent = t("acc.delete.sure"); return; }
      const email = u.email;
      store.set("users", users().filter(x => x.email !== email));
      store.set("orders", store.get("orders", []).map(o => { if (o.user === email) delete o.user; return o; }));
      leave(t("acc.deleted"));
    });
    $("#accFile").addEventListener("change", e => {
      const file = e.target.files[0]; if (!file) return;
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {                       // квадрат 160×160 из середины снимка
        const side = Math.min(img.width, img.height), c = document.createElement("canvas");
        c.width = c.height = 160;
        c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
        URL.revokeObjectURL(url);
        update({ avatar: c.toDataURL("image/jpeg", .85) });
        header(); profile(me());
      };
      img.onerror = () => { URL.revokeObjectURL(url); toast(t("acc.err.photo")); };
      img.src = url;
    });
  }

  function leave(message) {
    store.set("session", null);
    api.setFavs([]);                             // избранное остаётся в кабинете, следующий посетитель его не видит
    header(); show(null); toast(message);
  }

  $("#accBtn").addEventListener("click", () => open());
  return { me, update, header, open };
};
