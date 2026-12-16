/* Contact buttons, the same as on webworks-studio.com: WhatsApp, Telegram, Viber, e-mail (with a window to pick
   the mail service). Buttons: src/page-template.html; look: css/contacts.css. */
(function () {
  var box = document.querySelector(".contacts");
  if (!box) return;
  var T = {
 "ru": {
  "ct.chat": "написать в чат",
  "ct.tgChannel": "Telegram-канал",
  "ct.mail": "Почта",
  "ct.mailSub": "выбрать, как отправить",
  "mail.title": "Как отправить письмо?",
  "mail.sub": "Выберите удобный способ — письмо откроется с уже заполненным адресом и темой.",
  "mail.inBrowser": "в браузере",
  "mail.yandex": "Яндекс Почта",
  "mail.app": "Почтовая программа",
  "mail.appSub": "на компьютере или телефоне",
  "mail.copy": "Скопировать адрес",
  "mail.copySub": "и вставить в любое письмо",
  "mail.subject": "Сайт WebWorks: вопрос",
  "toast.opening": "✉ Открываю: {name}…",
  "toast.openApp": "✉ Открываю почтовую программу…",
  "toast.copied": "✓ Адрес почты скопирован — вставьте его в письмо",
  "toast.copyFail": "Не удалось скопировать — попробуйте другой способ",
  "toast.viber": "Если Viber не открылся — установите приложение Viber или напишите в Telegram / WhatsApp",
  "aria.close": "Закрыть",
  "or": "или"
 },
 "en": {
  "ct.chat": "send a message",
  "ct.tgChannel": "Telegram channel",
  "ct.mail": "Email",
  "ct.mailSub": "choose how to send",
  "mail.title": "How to send the email?",
  "mail.sub": "Pick a convenient option — the email opens with the address and subject already filled in.",
  "mail.inBrowser": "in the browser",
  "mail.yandex": "Yandex Mail",
  "mail.app": "Email app",
  "mail.appSub": "on your computer or phone",
  "mail.copy": "Copy address",
  "mail.copySub": "and paste it into any email",
  "mail.subject": "WebWorks website: question",
  "toast.opening": "✉ Opening {name}…",
  "toast.openApp": "✉ Opening your email app…",
  "toast.copied": "✓ Email address copied — paste it into your message",
  "toast.copyFail": "Couldn't copy — try another option",
  "toast.viber": "If Viber didn't open — install the Viber app or message me on Telegram / WhatsApp",
  "aria.close": "Close",
  "or": "or"
 },
 "pl": {
  "ct.chat": "napisz na czacie",
  "ct.tgChannel": "Kanał na Telegramie",
  "ct.mail": "E-mail",
  "ct.mailSub": "wybierz sposób wysyłki",
  "mail.title": "Jak wysłać wiadomość?",
  "mail.sub": "Wybierz wygodny sposób — wiadomość otworzy się z wypełnionym adresem i tematem.",
  "mail.inBrowser": "w przeglądarce",
  "mail.yandex": "Yandex Mail",
  "mail.app": "Program pocztowy",
  "mail.appSub": "na komputerze lub telefonie",
  "mail.copy": "Kopiuj adres",
  "mail.copySub": "i wklej do dowolnej wiadomości",
  "mail.subject": "Strona WebWorks: pytanie",
  "toast.opening": "✉ Otwieram: {name}…",
  "toast.openApp": "✉ Otwieram program pocztowy…",
  "toast.copied": "✓ Adres e-mail skopiowany — wklej go do wiadomości",
  "toast.copyFail": "Nie udało się skopiować — spróbuj innego sposobu",
  "toast.viber": "Jeśli Viber się nie otworzył — zainstaluj aplikację Viber lub napisz na Telegramie / WhatsAppie",
  "aria.close": "Zamknij",
  "or": "lub"
 },
 "de": {
  "ct.chat": "Nachricht schreiben",
  "ct.tgChannel": "Telegram-Kanal",
  "ct.mail": "E-Mail",
  "ct.mailSub": "Versandart wählen",
  "mail.title": "Wie möchten Sie die E-Mail senden?",
  "mail.sub": "Wählen Sie eine Option — die E-Mail öffnet sich mit bereits ausgefüllter Adresse und Betreff.",
  "mail.inBrowser": "im Browser",
  "mail.yandex": "Yandex Mail",
  "mail.app": "E-Mail-Programm",
  "mail.appSub": "auf Computer oder Handy",
  "mail.copy": "Adresse kopieren",
  "mail.copySub": "und in jede E-Mail einfügen",
  "mail.subject": "WebWorks-Website: Frage",
  "toast.opening": "✉ Öffne {name}…",
  "toast.openApp": "✉ Öffne das E-Mail-Programm…",
  "toast.copied": "✓ E-Mail-Adresse kopiert — fügen Sie sie in Ihre Nachricht ein",
  "toast.copyFail": "Kopieren fehlgeschlagen — versuchen Sie eine andere Option",
  "toast.viber": "Falls Viber sich nicht geöffnet hat — installieren Sie die Viber-App oder schreiben Sie über Telegram / WhatsApp",
  "aria.close": "Schließen",
  "or": "oder"
 },
 "fr": {
  "ct.chat": "envoyer un message",
  "ct.tgChannel": "Canal Telegram",
  "ct.mail": "E-mail",
  "ct.mailSub": "choisir comment envoyer",
  "mail.title": "Comment envoyer l'e-mail ?",
  "mail.sub": "Choisissez une option — l'e-mail s'ouvrira avec l'adresse et l'objet déjà remplis.",
  "mail.inBrowser": "dans le navigateur",
  "mail.yandex": "Yandex Mail",
  "mail.app": "Application de messagerie",
  "mail.appSub": "sur ordinateur ou téléphone",
  "mail.copy": "Copier l'adresse",
  "mail.copySub": "et la coller dans n'importe quel e-mail",
  "mail.subject": "Site WebWorks : question",
  "toast.opening": "✉ Ouverture de {name}…",
  "toast.openApp": "✉ Ouverture de l'application de messagerie…",
  "toast.copied": "✓ Adresse e-mail copiée — collez-la dans votre message",
  "toast.copyFail": "Impossible de copier — essayez une autre option",
  "toast.viber": "Si Viber ne s'est pas ouvert — installez l'application Viber ou écrivez-moi sur Telegram / WhatsApp",
  "aria.close": "Fermer",
  "or": "ou"
 },
 "it": {
  "ct.chat": "scrivi in chat",
  "ct.tgChannel": "Canale Telegram",
  "ct.mail": "Email",
  "ct.mailSub": "scegli come inviare",
  "mail.title": "Come inviare l'email?",
  "mail.sub": "Scegli l'opzione più comoda — l'email si aprirà con indirizzo e oggetto già compilati.",
  "mail.inBrowser": "nel browser",
  "mail.yandex": "Yandex Mail",
  "mail.app": "App di posta",
  "mail.appSub": "su computer o telefono",
  "mail.copy": "Copia indirizzo",
  "mail.copySub": "e incollalo in qualsiasi email",
  "mail.subject": "Sito WebWorks: domanda",
  "toast.opening": "✉ Apro {name}…",
  "toast.openApp": "✉ Apro l'app di posta…",
  "toast.copied": "✓ Indirizzo email copiato — incollalo nel messaggio",
  "toast.copyFail": "Impossibile copiare — prova un'altra opzione",
  "toast.viber": "Se Viber non si è aperto — installa l'app Viber o scrivimi su Telegram / WhatsApp",
  "aria.close": "Chiudi",
  "or": "oppure"
 },
 "es": {
  "ct.chat": "escribir al chat",
  "ct.tgChannel": "Canal de Telegram",
  "ct.mail": "Correo",
  "ct.mailSub": "elegir cómo enviar",
  "mail.title": "¿Cómo enviar el correo?",
  "mail.sub": "Elige la opción que prefieras — el correo se abrirá con la dirección y el asunto ya rellenados.",
  "mail.inBrowser": "en el navegador",
  "mail.yandex": "Yandex Mail",
  "mail.app": "App de correo",
  "mail.appSub": "en el ordenador o el móvil",
  "mail.copy": "Copiar dirección",
  "mail.copySub": "y pegarla en cualquier correo",
  "mail.subject": "Sitio WebWorks: consulta",
  "toast.opening": "✉ Abriendo {name}…",
  "toast.openApp": "✉ Abriendo la app de correo…",
  "toast.copied": "✓ Dirección de correo copiada — pégala en tu mensaje",
  "toast.copyFail": "No se pudo copiar — prueba otra opción",
  "toast.viber": "Si Viber no se abrió — instala la app de Viber o escríbeme por Telegram / WhatsApp",
  "aria.close": "Cerrar",
  "or": "o"
 }
};
  var t = T[(document.documentElement.getAttribute("lang") || "en").slice(0, 2)] || T.en;
  [].forEach.call(document.querySelectorAll("#contact [data-ct]"), function (el) { el.textContent = t[el.getAttribute("data-ct")]; });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  var toast = el("div", "ct-toast"), hide;
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  function say(msg) {
    toast.textContent = msg; toast.classList.add("is-on");
    clearTimeout(hide); hide = setTimeout(function () { toast.classList.remove("is-on"); }, 3500);
  }

  // the address is put together here, so it does not stand in the page for robots (as on the main site)
  function address() {
    var dec = function (b) { return atob(b).split("").reverse().join(""); };
    return dec("a2FoY3VhcC5pLnM=") + "@" + dec("bW9jLmxpYW1n");
  }
  var su = encodeURIComponent(t["mail.subject"]);
  var WEB = [
    ["G", "#EA4335", "Gmail", function (a) { return "https://mail.google.com/mail/?view=cm&fs=1&to=" + a + "&su=" + su; }],
    ["O", "#0A64D2", "Outlook", function (a) { return "https://outlook.live.com/mail/0/deeplink/compose?to=" + a + "&subject=" + su; }],
    ["Я", "#FC3F1D", t["mail.yandex"], function (a) { return "https://mail.yandex.ru/compose?to=" + a + "&subject=" + su; }],
    ["@", "#005FF9", "Mail.ru", function (a) { return "https://e.mail.ru/compose/?to=" + a + "&subject=" + su; }]
  ];

  var modal = el("div", "ct-modal"), dialog = el("div", "ct-dialog"), list = el("div", "ct-list"), back = null;
  modal.hidden = true;
  dialog.setAttribute("role", "dialog"); dialog.setAttribute("aria-modal", "true"); dialog.setAttribute("aria-labelledby", "ctTitle");
  var x = el("button", "ct-x", "✕"); x.type = "button"; x.setAttribute("aria-label", t["aria.close"]);
  var title = el("h3", "ct-title", t["mail.title"]); title.id = "ctTitle";
  dialog.appendChild(x); dialog.appendChild(title); dialog.appendChild(el("p", "ct-sub", t["mail.sub"])); dialog.appendChild(list);
  modal.appendChild(dialog);
  document.body.appendChild(modal);

  function close() { modal.hidden = true; if (back) back.focus(); }
  function option(ico, color, name, sub, run) {
    var b = el("button", "ct-opt"), i = el("span", "ct-ico", ico), txt = el("span");
    b.type = "button"; b.style.setProperty("--c", color);
    txt.appendChild(el("b", "", name)); txt.appendChild(el("small", "", sub));
    b.appendChild(i); b.appendChild(txt);
    b.addEventListener("click", function () { close(); run(); });
    list.appendChild(b);
  }
  WEB.forEach(function (w) {
    option(w[0], w[1], w[2], t["mail.inBrowser"], function () {
      window.open(w[3](address()), "_blank", "noopener");
      say(t["toast.opening"].replace("{name}", w[2]));
    });
  });
  option("✉", "#7c5cff", t["mail.app"], t["mail.appSub"], function () {
    location.href = "mailto:" + address() + "?subject=" + su;
    say(t["toast.openApp"]);
  });
  option("⧉", "#3a3a4a", t["mail.copy"], t["mail.copySub"], function () {
    var done = function () { say(t["toast.copied"]); }, fail = function () { say(t["toast.copyFail"]); };
    if (navigator.clipboard) navigator.clipboard.writeText(address()).then(done, fail); else fail();
  });

  box.querySelector("[data-mail]").addEventListener("click", function (e) {
    e.preventDefault(); back = e.currentTarget; modal.hidden = false; x.focus();
  });
  x.addEventListener("click", close);
  modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });

  // Viber without the app installed does nothing: say what to do (as on the main site)
  box.querySelector("[data-viber]").addEventListener("click", function () {
    var left = false, gone = function () { left = true; };
    window.addEventListener("blur", gone, { once: true });
    document.addEventListener("visibilitychange", gone, { once: true });
    setTimeout(function () { window.removeEventListener("blur", gone); if (!left) say(t["toast.viber"]); }, 1800);
  });
})();
