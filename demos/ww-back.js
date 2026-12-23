/* Кнопка «Главный сайт» (как в портфолио WEBWORKS) для примеров, открытых с webworks-studio.com.
   Ведёт на главный сайт, на выбранном языке и в то место, откуда пример открыли (параметр ?ret=). */
(function () {
  if (window.top !== window) return;
  // кнопка есть только у примеров, открытых с главного сайта (в адресе ?ret=<место на главной>)
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var RET = /[?&]ret=([A-Za-z0-9_-]+)/.exec(location.search);
  if (!RET) {   // метки нет (например, страница главного в кэше), но пример открыт с главного сайта — вернём в ленту
    var ref = document.referrer || "", main = LOCAL ? location.origin : "https://webworks-studio.com";
    if (ref.indexOf(main + "/") === 0 && ref.indexOf("demos/") < 0) RET = [0, "g3d"];
  }
  if (!RET) return;
  var HOME = /[?&]home=(http%3A%2F%2F(?:localhost|127\.0\.0\.1)(?:%3A\d+)?)(?:&|$)/.exec(location.search);   // пример открыт с локального сайта — возвращаем на него
  var SITE = (HOME ? decodeURIComponent(HOME[1]) : LOCAL ? location.origin : "https://webworks-studio.com") + "/";
  var T = { en: "Main site", pl: "Strona główna", de: "Zur Hauptseite", fr: "Site principal",
            it: "Sito principale", es: "Sitio principal", ru: "Главный сайт" };
  var BACK = { en: "Back", pl: "Wstecz", de: "Zurück", fr: "Retour", it: "Indietro", es: "Atrás", ru: "Назад" };
  var GLOBE = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="wwb-gLT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8ff5c"/><stop offset="1" stop-color="#5cffc8"/></linearGradient><linearGradient id="wwb-gRain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8ff5c"/><stop offset=".35" stop-color="#5cffc8"/><stop offset=".7" stop-color="#7c5cff"/><stop offset="1" stop-color="#ff6bcb"/></linearGradient><linearGradient id="wwb-gVio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2150"/><stop offset="1" stop-color="#110f22"/></linearGradient><radialGradient id="wwb-gCore" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#3b2f7a"/><stop offset="1" stop-color="#0f0d1e"/></radialGradient><radialGradient id="wwb-gGlobe" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="#5a46d6"/><stop offset=".55" stop-color="#241a63"/><stop offset="1" stop-color="#0c0a1f"/></radialGradient><radialGradient id="wwb-gSheen" cx=".78" cy=".85" r=".6"><stop offset="0" stop-color="#ff6bcb" stop-opacity=".55"/><stop offset="1" stop-color="#ff6bcb" stop-opacity="0"/></radialGradient><radialGradient id="wwb-gTeal" cx=".2" cy=".25" r=".5"><stop offset="0" stop-color="#5cffc8" stop-opacity=".35"/><stop offset="1" stop-color="#5cffc8" stop-opacity="0"/></radialGradient><linearGradient id="wwb-gW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4ffe4"/><stop offset=".45" stop-color="#b8ff5c"/><stop offset="1" stop-color="#5cffc8"/></linearGradient><linearGradient id="wwb-gLand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8ff7a"/><stop offset=".5" stop-color="#5cffc8"/><stop offset="1" stop-color="#2fb98f"/></linearGradient><radialGradient id="wwb-gShade" cx=".36" cy=".32" r=".72"><stop offset=".45" stop-color="#0c0a1f" stop-opacity="0"/><stop offset="1" stop-color="#0c0a1f" stop-opacity=".62"/></radialGradient><linearGradient id="wwb-gVP" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#ff6bcb"/></linearGradient></defs><g transform="translate(0 3.5) rotate(-24 32 32)"><path class="wwb-flow" d="M3 32 A29 6.5 0 0 1 61 32" fill="none" stroke="url(#wwb-gRain)" stroke-width="1.3" stroke-opacity=".55" stroke-dasharray="4.5 3" stroke-linecap="round"/></g><g transform="translate(0 3.5) rotate(24 32 32)"><path d="M3 32 A29 6.5 0 0 1 61 32" fill="none" stroke="url(#wwb-gVP)" stroke-width="1.6" stroke-opacity=".5"/><g><circle r="2.3" fill="#ff6bcb"/><circle r="5" fill="#ff6bcb" opacity=".2"/><animateMotion dur="8s" repeatCount="indefinite" path="M61 32 A29 6.5 0 1 0 3 32 A29 6.5 0 1 0 61 32"/><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.46;.54;.96;1" dur="8s" repeatCount="indefinite"/></g></g><circle cx="32" cy="32" r="18.5" fill="url(#wwb-gGlobe)"/><circle cx="32" cy="32" r="18.5" fill="url(#wwb-gSheen)"/><circle cx="32" cy="32" r="18.5" fill="url(#wwb-gTeal)"/><path class="wwb-land" d="M22.9 23.3L24.5 22.8L25.9 21.1L29.9 20.9L30.1 21.9L32.6 22.5L33.9 22.2L35.8 22.5L36.5 23.3L38.0 26.3L39.6 28.2L41.9 28.2L41.9 28.8L40.4 31.4L39.2 32.6L38.8 35.2L38.7 37.1L36.9 39.5L36.2 41.0L34.7 42.1L32.5 42.6L32.0 41.8L31.1 40.4L30.2 37.4L30.4 35.2L30.1 33.6L29.1 32.3L29.1 30.7L27.9 30.4L25.7 30.4L23.9 30.7L22.6 29.4L21.7 27.5L22.1 25.4ZM41.5 36.8L40.1 39.8L39.5 38.9L39.9 36.2ZM25.9 19.4L27.4 19.1L27.2 18.3L28.8 17.6L30.1 17.0L30.4 16.5L29.8 16.3L30.0 15.7L31.5 14.8L32.2 14.6L33.0 14.5L33.6 14.7L34.7 15.0L35.0 14.8L36.4 14.7L36.3 14.3L36.8 14.3L36.1 14.0L36.7 14.1A18.5 18.5 0 0 1 49.8 26.9L49.8 26.9L49.8 26.9A18.5 18.5 0 0 1 50.1 28.4L50.2 29.1L50.1 28.8L49.9 27.8L50.1 29.4L50.4 31.7L50.3 31.0L50.0 29.4L49.5 26.9L49.3 26.9L48.5 25.1L48.1 25.1L47.8 27.2L47.7 29.4L46.6 26.9L46.0 25.4L44.7 24.2L43.4 24.2L42.5 23.9L42.4 24.5L43.3 25.1L41.9 26.9L40.2 27.8L39.6 27.2L38.1 25.1L36.8 23.3L36.4 22.5L36.7 21.4L35.1 21.1L34.3 20.9L34.0 20.1L33.2 20.1L33.3 20.9L32.8 20.6L32.2 19.6L31.1 18.9L31.5 19.6L32.0 20.1L31.5 20.6L31.3 20.1L30.6 19.6L30.1 19.1L29.5 19.1L28.5 19.4L27.6 20.4L26.9 20.9L25.9 21.1L25.3 20.9ZM28.6 17.6L28.9 17.2L28.5 16.7L28.5 16.3L28.0 16.3L27.9 16.8L28.1 17.0L27.5 17.4L27.4 17.8ZM27.4 17.4L27.7 16.8L27.3 16.8L26.7 17.4ZM50.4 32.6L50.4 33.9L50.4 33.3L50.2 31.7L50.0 30.4ZM23.3 15.7L23.3 15.7L22.8 16.0L21.6 16.8L21.1 17.4L19.7 18.5L18.8 19.1L18.3 19.6L18.0 19.9A18.5 18.5 0 0 1 23.3 15.7ZM28.3 13.9L29.5 13.7L30.3 13.6L30.0 13.8L28.5 14.4L27.7 14.6L25.4 15.2L23.8 16.0L23.9 15.7L25.2 15.0L26.5 14.4L27.6 14.0L28.1 13.9A18.5 18.5 0 0 1 28.3 13.9ZM13.9 28.2L13.9 28.2L14.1 28.5L14.1 29.4L14.7 30.4L14.8 32.0L15.7 32.6L17.3 33.6L17.4 34.9L17.0 36.8L17.3 38.9L16.8 40.1L17.1 41.0L17.5 42.3L17.3 42.6L17.9 43.4L17.8 43.6L18.4 44.4L19.5 45.5L20.1 46.2L20.6 46.6L21.4 47.2L21.1 47.0L21.1 47.0A18.5 18.5 0 0 1 16.6 42.3L16.0 41.2L14.4 37.7L14.3 37.3A18.5 18.5 0 0 1 13.9 28.2ZM25.2 49.2L24.1 48.6L27.8 49.6L30.0 49.4L33.4 49.3L36.8 49.0L39.2 48.9L39.3 49.0A18.5 18.5 0 0 1 25.2 49.2Z" fill="url(#wwb-gLand)"/><circle cx="32" cy="32" r="18.5" fill="url(#wwb-gShade)"/><g fill="none" stroke="url(#wwb-gRain)" stroke-opacity=".32" stroke-width=".9"><g class="wwb-mer"><path d="M32 13.5A5.72 18.5 0 0 0 32 50.5" opacity="1.00"/><path d="M32 13.5A3.85 18.5 0 0 1 32 50.5" opacity="1.00"/><path d="M32 13.5A12.38 18.5 0 0 1 32 50.5" opacity="1.00"/><path d="M32 13.5A17.59 18.5 0 0 1 32 50.5" opacity="0.53"/><path d="M32 13.5A18.10 18.5 0 0 0 32 50.5" opacity="0.35"/><path d="M32 13.5A13.75 18.5 0 0 0 32 50.5" opacity="1.00"/></g><path d="M13.5 32h37M16 23h32M16 41h32"/></g><ellipse cx="25.5" cy="22.5" rx="6.5" ry="3.6" fill="#fff" opacity=".14" transform="rotate(-32 25.5 22.5)"/><circle cx="32" cy="32" r="18.5" fill="none" stroke="url(#wwb-gRain)" stroke-width="2.4"/><path d="M23 26 26.6 38.5 32 29.5 37.4 38.5 41 26" fill="none" stroke="#0b0b10" stroke-opacity=".45" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 26 26.6 38.5 32 29.5 37.4 38.5 41 26" fill="none" stroke="url(#wwb-gW)" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(0 3.5) rotate(24 32 32)"><path d="M61 32 A29 6.5 0 0 1 3 32" fill="none" stroke="url(#wwb-gVP)" stroke-width="1.8"/><g><circle r="2.3" fill="#ff6bcb"/><circle r="5" fill="#ff6bcb" opacity=".2"/><animateMotion dur="8s" repeatCount="indefinite" path="M61 32 A29 6.5 0 1 0 3 32 A29 6.5 0 1 0 61 32"/><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.46;.54;.96;1" dur="8s" repeatCount="indefinite"/></g></g><g transform="translate(0 3.5) rotate(-24 32 32)"><path class="wwb-flow" d="M61 32 A29 6.5 0 0 1 3 32" fill="none" stroke="url(#wwb-gRain)" stroke-width="1.5" stroke-dasharray="4.5 3" stroke-linecap="round"/><g><circle r="6" fill="#b8ff5c" opacity=".22"/><circle r="3" fill="#b8ff5c"/><circle r="1.2" fill="#fff"/><animateMotion dur="6s" repeatCount="indefinite" path="M61 32 A29 6.5 0 1 1 3 32 A29 6.5 0 1 1 61 32"/><animate attributeName="opacity" values="1;1;.12;.12;1" keyTimes="0;.46;.54;.96;1" dur="6s" repeatCount="indefinite"/></g></g><g fill="#fff"><path class="wwb-pulse" d="M0 -3.2 .9 -.9 3.2 0 .9 .9 0 3.2 -.9 .9 -3.2 0 -.9 -.9Z" transform="translate(9 11) scale(.8)"/><path class="wwb-pulse" style="animation-delay:-.6s" d="M0 -3.2 .9 -.9 3.2 0 .9 .9 0 3.2 -.9 .9 -3.2 0 -.9 -.9Z" transform="translate(56 9) scale(.6)" fill="#5cffc8"/><path class="wwb-pulse" style="animation-delay:-1.2s" d="M0 -3.2 .9 -.9 3.2 0 .9 .9 0 3.2 -.9 .9 -3.2 0 -.9 -.9Z" transform="translate(55 55) scale(.7)" fill="#ff6bcb"/></g></svg>';
  var css = document.createElement("style");
  css.textContent = ".ww-back{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(96px,14vh);z-index:2147483000;" +
    "display:inline-flex;align-items:center;height:60px;max-width:320px;overflow:hidden;white-space:nowrap;border-radius:999px;" +
    "color:#fff!important;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;text-decoration:none!important;" +
    "border:2px solid transparent;background:linear-gradient(#121024,#121024) padding-box,linear-gradient(120deg,#b8ff5c,#5cffc8,#7c5cff,#ff6bcb,#b8ff5c) border-box;" +
    "background-size:auto,300% 100%;animation:wwbRim 6s linear infinite;box-shadow:0 12px 30px rgba(0,0,0,.35),0 0 26px -6px rgba(124,92,255,.9);" +
    "transition:max-width .45s ease,opacity .3s,transform .3s}" +
    "@keyframes wwbRim{to{background-position:0 0,300% 0}}" +
    ".ww-back i{flex:none;display:grid;place-items:center;width:48px;height:48px;margin:0 4px;font-style:normal}" +
    ".ww-back i svg{width:48px;height:48px;overflow:visible;filter:drop-shadow(0 3px 8px rgba(124,92,255,.45))}" +
    ".ww-back .wwb-flow{animation:wwbFlow 1.4s linear infinite}@keyframes wwbFlow{to{stroke-dashoffset:-15}}" +
    ".ww-back .wwb-pulse{animation:wwbPulse 1.8s ease-in-out infinite}@keyframes wwbPulse{50%{opacity:.25}}" +
    ".ww-back span{display:flex;flex-direction:column;gap:4px;padding:0 6px 0 6px;line-height:1;transition:opacity .3s}" +
    ".ww-back small{font-size:12px;font-weight:700;letter-spacing:.04em;color:#b8ff5c}" +
    ".ww-back b{font-size:16px;font-weight:800}" +
    ".ww-back em{flex:none;font-style:normal;font-size:20px;padding:0 18px 0 8px;color:#5cffc8;transition:transform .3s}" +
    "@media (hover:hover) and (pointer:fine){.ww-back:hover em,.ww-back:focus-visible em{transform:translateX(4px)}}" +
    ".ww-back.is-away{opacity:0;transform:translateX(-16px);pointer-events:none}" +
    "@media (max-width:600px){.ww-back{height:50px;left:max(10px,env(safe-area-inset-left))}.ww-back i,.ww-back i svg{width:40px;height:40px}" +
    ".ww-back i{margin:0 3px}.ww-back b{font-size:14px}.ww-back small{font-size:10px}" +
    ".ww-back:not(.is-open){max-width:50px}.ww-back:not(.is-open) span,.ww-back:not(.is-open) em{opacity:0}}" +
    "@media (prefers-reduced-motion:reduce){.ww-back,.ww-back svg *{animation:none!important}}" +
    "@media print{.ww-back{display:none}}";
  var a = document.createElement("a");
  a.className = "ww-back is-open"; a.rel = "noopener";
  var shown = "";
  function lang() {
    var l = "";
    try { if (typeof currentLanguage === "string") l = currentLanguage; } catch (e) {}
    var pm = /[?&]lang=([a-z]{2})(&|$)/.exec(location.search);
    l = (l || document.documentElement.getAttribute("lang") || (pm && pm[1]) || "en").slice(0, 2).toLowerCase();
    return T[l] ? l : "en";
  }
  var BACKSEL = 'a[href*="vpauk81.github.io/WEBWORKS"], a.nav__back, a[data-pf], a[data-main-back]';
  var cur = "";
  function retarget() {   // the page's own "Back" links lead to the same place on the main site, in the language chosen here
    var list = document.querySelectorAll(BACKSEL);
    for (var i = 0; i < list.length; i++) {
      if (list[i] === a) continue;
      if (list[i].getAttribute("href") !== cur) list[i].setAttribute("href", cur);
      list[i].removeAttribute("target");
    }
  }
  addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest(BACKSEL);
    if (el && el !== a && cur) { el.setAttribute("href", cur); el.removeAttribute("target"); }
  }, true);
  function update() {
    var l = lang();
    cur = SITE + "?back=1&lang=" + l + "&to=" + RET[1];   // главный сайт без заставки и выбора языка, сразу на нужное место
    retarget();
    if (l === shown) return;
    shown = l;
    var url = cur;
    a.href = url;
    a.innerHTML = "<i>" + GLOBE + "</i><span><small>WebWorks</small><b>" + T[l] + "</b></span><em>→</em>";
    a.title = "WebWorks — " + T[l];
    a.setAttribute("aria-label", "WebWorks — " + T[l]);
  }
  function mount() {
    document.head.appendChild(css); update(); document.body.appendChild(a); setInterval(update, 700);
    setTimeout(function () { a.classList.remove("is-open"); }, 4500);       // phones: full label first, then a compact globe
    var t = 0;                                  // while the page scrolls the button steps aside, back 1 s after it stops
    addEventListener("scroll", function () {
      a.classList.add("is-away"); clearTimeout(t);
      t = setTimeout(function () { a.classList.remove("is-away"); }, 1000);
    }, { passive: true });
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
