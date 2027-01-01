// ==========================================================
// WEBWORKS — приём заявок из формы "Расскажите о проекте"
// Тот же принцип и те же приёмы, что на сайте Arduino/ESP32
// Firmware Studio: сайт делает fetch()-POST с полем "data"
// (JSON-строка) на этот скрипт. Два типа запросов:
//   - обычная заявка (name/email/phone/message/...)
//   - "маячок" визита (type: "visit") — для статистики/Дашборда
// ==========================================================

// ID своей Google Таблицы (из её ссылки:
// https://docs.google.com/spreadsheets/d/ЭТОТ_ID/edit)
// Версия кода: меняется при каждом обновлении — проверить развертывание: адрес веб-приложения + ?action=version
const CODE_VERSION = "2027-01-01 time-fix";
const SPREADSHEET_ID = "1bF083S-JgnAWPtx_3f3_PAqDJgmBEAv5nFoEAeXHHhI";
const SHEET_NAME = "Заявки";
// Адрес владельца теперь берётся функцией getOwnerEmail_() (см. ниже): сначала из Свойства скрипта
// OWNER_EMAIL, затем из этой константы, затем из аккаунта, от имени которого работает скрипт.
// ПОСЛЕ того как вы добавите OWNER_EMAIL в Свойства скрипта и убедитесь, что уведомления приходят,
// можно заменить значение справа на "" — и адрес исчезнет из файла.
const LEGACY_OWNER_EMAIL ="s.i.pauchak@gmail.com";

// Имя отправителя, которое видит клиент в почте, вместо голого
// адреса s.i.pauchak@gmail.com — сам адрес не меняется (письма всё
// равно уходят с аккаунта Gmail, авторизованного на отправку).
const SENDER_NAME = "WebWorks";

// Часовой пояс, в котором Я читаю таблицу (это НЕ часовой пояс
// посетителей — их собственный часовой пояс хранится отдельно,
// в столбце "Часовой пояс (посетителя)" листа Visits).
const APP_TIMEZONE = "Europe/Warsaw";

// =======================
// ЗАЯВКИ — столбцы (1 = A) и заголовки
// =======================
const HEADER_ROW = [
  "ID заявки", "Статус", "Email клиенту", "Дата заявки", "Язык",
  "Имя", "Email", "Телефон", "WhatsApp", "Viber", "Telegram", "Описание",
  "Ссылка для клиента (прогресс/демо)"
];

const COL_STATUS = 2;       // B
const COL_CLIENT_EMAIL = 3; // C
const COL_LANG = 5;         // E
const COL_CLIENT_EMAIL_ADDR = 7; // G
const COL_DESCRIPTION = 12; // L
const COL_PROGRESS_LINK = 13; // M — заполняю сам, вручную, только когда хочу
                               // дать клиенту ссылку посмотреть его сайт

function doGet(e) {

  const action = e.parameter.action;

  // Публичных служебных действий нет. Статистику владелец смотрит на закрытом листе "Дашборд"
  // (он обновляется сам), а столбцы листа Visits при необходимости обновляются вручную из редактора:
  // выбрать функцию setupVisitsSheet → ▶ Выполнить. Прежние ?action=stats и ?action=setup отключены.
  if (action === "stats" || action === "setup") {
    return jsonResponse_({ status: "error", message: "unavailable" });
  }

  // ?action=version — только номер версии кода (без данных): видно, что «Новая версия» развертывания действительно включена
  if (action === "version") {
    return jsonResponse_({ status: "ok", version: CODE_VERSION });
  }

  // ?action=reviews&key=… — отзывы с сайта для кабинета (на компьютере владельца). Без правильного ключа
  // (Свойство скрипта REVIEWS_KEY) ничего не отдаётся
  if (action === "reviews") return reviewsForCabinet_(e.parameter.key);

  // ?action=reviewset&key=…&id=…&op=publish|pending|delete — кабинет сообщает таблице, что стало с отзывом
  if (action === "reviewset") return reviewSetStatus_(e.parameter.key, e.parameter.id, e.parameter.op);

  // ?action=reviewmail&key=…&to=…&name=…&link=…&subject=…&text=…&btn=… — письмо клиенту с приглашением оставить отзыв (+ логотип)
  if (action === "reviewmail") return reviewMail_(e.parameter);

  return ContentService.createTextOutput("OK");

}

function doPost(e) {
  try {

    // Тело запроса: поле "data" (JSON-строка) — как отправляет js/script.js
    const raw = e && e.parameter ? e.parameter.data : undefined;
    if (typeof raw !== "string" || raw.length === 0) return jsonResponse_({ status: "error", code: "bad_request" });
    if (raw.length > MAX_REQUEST_CHARS) return jsonResponse_({ status: "error", code: "too_large" });

    let data;
    try {
      data = JSON.parse(raw);
    } catch (parseErr) {
      return jsonResponse_({ status: "error", code: "bad_request" });
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return jsonResponse_({ status: "error", code: "bad_request" });
    }

    // "Маячок" визита — отдельная, гораздо более лёгкая ветка.
    // Не трогает счётчик заявок, не шлёт письма, просто
    // дописывает строку на лист "Visits" и обновляет Дашборд.
    if (data.type === "visit") {

      // Грубая защита от наводнения лист Visits: больше MAX_VISIT_BEACONS_PER_HOUR в час не записываем
      // (обычный трафик — единицы в час). Ответ тот же "ok", чтобы сайт ничего не заметил.
      // «Я ещё на сайте» (раз в минуту от каждой открытой вкладки) в этот счётчик не входит:
      // он ничего не добавляет, только держит 🟢 у уже записанной строки
      if (data.event !== "heartbeat" && visitFloodExceeded_()) return jsonResponse_({ status: "ok" });

      // Заход с компьютера владельца (127.0.0.1 / localhost) — не тест-мусор, а строка "ДИАГНОСТИКА"
      data.diagnostic = isLocalDiagnostic_(data);
      if (data.diagnostic || !isTestVisit(data.pageUrl, data.userAgent)) logVisit(data);
      finishLangFlash_();                                // «Сменил язык 🔴» → через 3 секунды «Смотрит сайт 🔵» (после снятия блокировки)

      // Запасной вариант на случай, если триггер updateOnlineMarks не установлен: любой приходящий сигнал
      // (не чаще раза в минуту) тоже снимает 🟢 у тех, кто давно ушёл
      sweepOnlineThrottled_();

      return jsonResponse_({ status: "ok" });

    }

    // Отзыв клиента с главного сайта: пишется на закрытый лист «Отзывы сайта» (на сайт сам не попадает — одобряете в кабинете)
    if (data.type === "review") return handleReview_(data);

    // Вложения (фото / видео / архив) приходят отдельным полем "files" (JSON-массив {name,type,b64}) — не в "data",
    // чтобы лимит MAX_REQUEST_CHARS по-прежнему относился только к тексту заявки
    return handleInquiry(data, e && e.parameter ? e.parameter.files : "");

  } catch (err) {

    // Подробности — только в журнал скрипта (видит владелец), посетителю — общий ответ
    console.error("doPost: " + err);
    return jsonResponse_({ status: "error", code: "server_error" });

  }
}

// ==========================================================
// ОТЗЫВЫ С ГЛАВНОГО САЙТА (webworks-studio.com) — лист «Отзывы сайта»
// Клиент отправляет форму → строка на листе. На сайт отзыв НЕ попадает: кабинет (на компьютере владельца)
// забирает новые строки через ?action=reviews&key=REVIEWS_KEY, владелец одобряет их в кабинете.
// ==========================================================
const REVIEWS_SHEET_NAME = "Отзывы сайта";
const REVIEWS_HEADERS = ["ID", "Дата", "Имя", "Должность / компания", "Оценка", "Текст", "Язык", "Приглашение", "Статус", "ID визита", "Клиент"];
const REVIEW_STATUS_COL = 9;   // столбец «Статус» (1-based); «ID визита» — следующий: по нему отзыв связан со строкой посетителя в листе Visits
const REVIEW_STATUS_PENDING = "⏳ На проверке";
const REVIEW_STATUS_PUBLISHED = "✅ Опубликован ✓";
const MAX_REVIEWS_PER_HOUR = 40;

// Оценка в таблице — звёзды, как на сайте: 4 → «★★★★☆» (золотые). Кабинет получает из них число (ratingOf_)
function starsOf_(n) { n = Math.max(0, Math.min(5, Math.round(Number(n) || 0))); return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
function ratingOf_(v) {
  if (typeof v === "number") return v;
  const t = String(v || "");
  const filled = (t.match(/★/g) || []).length;
  return filled ? filled : Number(t);
}
// Старые отзывы с оценкой-числом превращаем в звёзды (один раз; уже готовые не трогаем)
function starRatings_(sheet) {
  try {
    const last = sheet.getLastRow();
    if (last < 2) return;
    const rng = sheet.getRange(2, 5, last - 1, 1);
    const vals = rng.getValues();
    if (!vals.some(function(r){ return typeof r[0] === "number"; })) return;
    rng.setValues(vals.map(function(r){ return [typeof r[0] === "number" ? starsOf_(r[0]) : r[0]]; }));
    rng.setFontColor("#f5a623").setHorizontalAlignment("center");
    sheet.setColumnWidth(5, 90);
  } catch (e) { console.error("starRatings_: " + e); }
}

function getReviewsSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(REVIEWS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(REVIEWS_SHEET_NAME);
    sheet.getRange(1, 1, 1, REVIEWS_HEADERS.length).setValues([REVIEWS_HEADERS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  } else if (sheet.getRange(1, REVIEWS_HEADERS.length).getValue() !== REVIEWS_HEADERS[REVIEWS_HEADERS.length - 1]) {
    // лист создан прежней версией — добавляем недостающие столбцы («Статус», «ID визита»)
    sheet.getRange(1, 1, 1, REVIEWS_HEADERS.length).setValues([REVIEWS_HEADERS]).setFontWeight("bold");
  }
  starRatings_(sheet);
  return sheet;
}

function handleReview_(data) {

  if (data.website) return jsonResponse_({ status: "ok" });          // ловушка для ботов

  const name = cut_(String(data.name || "").trim(), 60);
  const role = cut_(String(data.role || "").trim(), 80);
  const text = cut_(String(data.text || "").trim(), 1500);
  const rating = Math.round(Number(data.rating));

  if (!name || text.length < 10 || !(rating >= 1 && rating <= 5) || data.consent !== true) {
    return jsonResponse_({ status: "error", code: "bad_request" });
  }

  // Грубая защита от наводнения: не больше MAX_REVIEWS_PER_HOUR отзывов в час, одинаковый текст — один раз
  try {
    const cache = CacheService.getScriptCache();
    const key = "rv_" + Utilities.formatDate(new Date(), "UTC", "yyyyMMddHH");
    const n = Number(cache.get(key) || 0) + 1;
    cache.put(key, String(n), 3600);
    if (n > MAX_REVIEWS_PER_HOUR) return jsonResponse_({ status: "error", code: "rate_limited" });
    const dup = "rvd_" + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, name + "|" + text));
    if (cache.get(dup)) return jsonResponse_({ status: "ok" });
    cache.put(dup, "1", 21600);
  } catch (e) {
    // кэш недоступен — просто записываем
  }

  const invite = /^[A-Za-z0-9_-]{10,40}$/.test(String(data.invite || "")) ? String(data.invite) : "";
  let visitId = /^[A-Za-z0-9_-]{6,60}$/.test(String(data.visitId || "")) ? String(data.visitId) : "";   // номер визита (устройства) — для связи со строкой в Visits
  if (!visitId) visitId = guessVisitForReview_(data.lang);   // сайт не прислал номер — ищем единственного, кто сейчас на сайте
  const lock = LockService.getScriptLock();
  let locked = false;
  try { lock.waitLock(10000); locked = true; } catch (e) { /* всё равно записываем */ }
  try {
    const rvSheet = getReviewsSheet_();
    rvSheet.appendRow([
      nextReviewId_(rvSheet),
      new Date().toISOString(),
      safeCell_(name), safeCell_(role), starsOf_(rating), safeCell_(text),
      safeCell_(cut_(String(data.lang || ""), 5)), invite, REVIEW_STATUS_PENDING, visitId, invite ? "✓ Проверенный клиент" : ""
    ]);
    rvSheet.getRange(rvSheet.getLastRow(), 5).setFontColor("#f5a623").setHorizontalAlignment("center");   // звёзды золотые
    if (visitId) setVisitReview_(visitId);   // в строке посетителя (лист Visits) — «1/⏳ На проверке» (сколько отзывов / статус)
    SpreadsheetApp.flush();
  } finally {
    if (locked) lock.releaseLock();
  }

  return jsonResponse_({ status: "ok" });
}

// Отзыв пришёл без номера визита (страница открыта на старой версии сайта): автор — тот, кто прямо сейчас на сайте (подавал сигнал
// за последние 2 минуты). Если таких несколько — тот, у кого язык сайта совпадает с языком отзыва; если и так неоднозначно — не связываем
function guessVisitForReview_(lang) {
  try {
    const vs = getOrCreateVisitsSheet();
    const last = vs.getLastRow();
    if (last < 2) return "";
    const from = Math.max(2, last - 599);   // строки отсортированы по числу заходов, а не по времени — смотрим с запасом
    const rows = vs.getRange(from, VCOL.raw + 1, last - from + 1, VCOL.id - VCOL.raw + 1).getValues();
    const cands = [];
    rows.forEach(function(r){
      const id = String(r[VCOL.id - VCOL.raw] || "").trim();
      if (!id || String(r[0]).indexOf("ДИАГНОСТИКА") === 0) return;
      cands.push({ id: id, lang: String(r[VCOL.siteLang - VCOL.raw] || "").trim() });
    });
    const alive = CacheService.getScriptCache().getAll(cands.map(function(c){ return "on:" + c.id; }));
    let on = cands.filter(function(c){ return alive["on:" + c.id]; });
    if (on.length > 1) on = on.filter(function(c){ return c.lang === String(lang || "").trim(); });
    return on.length === 1 ? on[0].id : "";
  } catch (e) { return ""; }
}

// Столбец «Отзыв» в строке посетителя (лист Visits): статус отзыва, оставленного с этого устройства; пусто — отзыва нет
// Ячейка «Отзыв»: «2/⏳ На проверке» — сколько отзывов оставили с этого устройства / статус (как в листе «Отзывы сайта»; если есть ждущий проверки — он,
// иначе статус последнего отзыва). Считается по листу «Отзывы сайта» (столбцы «Статус» и «ID визита»)
function visitReviewTexts_() {
  const out = {};
  const rs = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(REVIEWS_SHEET_NAME) ? getReviewsSheet_() : null;   // getReviewsSheet_ дописывает недостающие столбцы
  const rl = rs ? rs.getLastRow() : 0;
  if (rl < 2) return out;
  rs.getRange(2, REVIEW_STATUS_COL, rl - 1, 2).getValues().forEach(function(r){
    const st = String(r[0] || ""), id = String(r[1] || "").trim();
    if (!id) return;
    const o = out[id] || (out[id] = { n: 0, st: "" });
    o.n += 1;
    if (!o.st || st.indexOf("⏳") === 0 || o.st.indexOf("⏳") !== 0) o.st = st;
  });
  Object.keys(out).forEach(function(id){ out[id] = out[id].n + "/" + out[id].st; });
  return out;
}
function setVisitReview_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return;
  let text = "";
  try { text = visitReviewTexts_()[id] || ""; } catch (e) { console.error("visitReviewTexts_: " + e); return; }
  try {
    const sheet = getOrCreateVisitsSheet();                       // заодно добавит столбец «Отзыв», если его ещё нет
    const last = sheet.getLastRow();
    if (last < 2) return;
    const f = sheet.getRange(2, VCOL.id + 1, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext();
    if (!f) return;
    sheet.getRange(f.getRow(), VCOL.review + 1).setValue(text).setBackground(text.indexOf("/✅") !== -1 ? "#c8e6c9" : null);
  } catch (e) { console.error("setVisitReview_: " + e); }
}

// Сверка: в столбце «Отзыв» листа Visits всегда «число отзывов/статус» из листа «Отзывы сайта» («1/⏳ На проверке», «2/✅ Опубликован ✓» и т.д.),
// даже если статус поменяли вручную в таблице. Если у одного устройства несколько отзывов — статус того, что ждёт проверки (⏳), иначе последнего.
// Вызывается раз в минуту из updateOnlineMarks
function syncVisitReviews_() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const rs = ss.getSheetByName(REVIEWS_SHEET_NAME), vs = ss.getSheetByName(VISITS_SHEET_NAME);
    if (!rs || !vs) return;
    const rl = rs.getLastRow(), vl = vs.getLastRow();
    if (rl < 2 || vl < 2) return;
    if (String(vs.getRange(1, VCOL.review + 1).getValue()) !== REVIEW_HEADER) return;   // столбец «Отзыв» ещё не добавлен
    const want = visitReviewTexts_();
    const ids = vs.getRange(2, VCOL.id + 1, vl - 1, 1).getValues();
    const cur = vs.getRange(2, VCOL.review + 1, vl - 1, 1).getValues();
    ids.forEach(function(r, i){
      const id = String(r[0] || "").trim();
      if (!id || !(id in want)) return;
      if (String(cur[i][0] || "") !== want[id]) {
        vs.getRange(i + 2, VCOL.review + 1).setValue(want[id]).setBackground(want[id].indexOf("/✅") !== -1 ? "#c8e6c9" : null);
      }
    });
  } catch (e) { console.error("syncVisitReviews_: " + e); }
}

// Отзывы для кабинета. Ключ — Свойство скрипта REVIEWS_KEY (Проект → Свойства скрипта); пока не задано — отдаём «unavailable»
function reviewsForCabinet_(key) {
  const want = PropertiesService.getScriptProperties().getProperty("REVIEWS_KEY") || "";
  if (!want || String(key || "") !== want) return jsonResponse_({ status: "error", message: "unavailable" });
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(REVIEWS_SHEET_NAME);
  const last = sheet ? sheet.getLastRow() : 0;
  const rows = last > 1 ? sheet.getRange(2, 1, last - 1, 8).getValues() : [];
  return jsonResponse_({
    status: "ok",
    reviews: rows.map(function(r){
      return { id: String(r[0]), date: String(r[1]), name: String(r[2]), role: String(r[3]), rating: ratingOf_(r[4]),
               text: String(r[5]), lang: String(r[6]), invite: String(r[7]) };
    })
  });
}

// Кабинет сообщает, что стало с отзывом: publish → в столбце «Статус» «Опубликован ✓», pending → «На проверке»,
// delete → строка удаляется с листа. Тот же ключ REVIEWS_KEY
function reviewSetStatus_(key, id, op) {
  const want = PropertiesService.getScriptProperties().getProperty("REVIEWS_KEY") || "";
  if (!want || String(key || "") !== want) return jsonResponse_({ status: "error", message: "unavailable" });
  id = String(id || "").trim();
  if (!/^[A-Za-z0-9-]{4,32}$/.test(id) || ["publish", "pending", "delete"].indexOf(op) === -1) {
    return jsonResponse_({ status: "error", message: "bad_request" });
  }
  const lock = LockService.getScriptLock();
  let locked = false;
  try { lock.waitLock(10000); locked = true; } catch (e) { /* всё равно */ }
  try {
    const sheet = getReviewsSheet_();
    const last = sheet.getLastRow();
    const found = last > 1 ? sheet.getRange(2, 1, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext() : null;
    if (!found) return jsonResponse_({ status: "ok", found: false });
    const row = found.getRow();
    const vid = String(sheet.getRange(row, REVIEW_STATUS_COL + 1).getValue() || "").trim();   // номер визита автора отзыва
    if (op === "delete") sheet.deleteRow(row);
    else sheet.getRange(row, REVIEW_STATUS_COL)
      .setValue(op === "publish" ? REVIEW_STATUS_PUBLISHED : REVIEW_STATUS_PENDING)
      .setBackground(op === "publish" ? "#c8e6c9" : null);
    if (vid) setVisitReview_(vid);   // и в строке посетителя (число отзывов и статус пересчитываются)
    SpreadsheetApp.flush();
    return jsonResponse_({ status: "ok", found: true });
  } finally {
    if (locked) lock.releaseLock();
  }
}

// ==========================================================
// ОБЩИЕ ПОМОЩНИКИ: ответы, ключ статистики, адрес владельца, защита ячеек
// ==========================================================

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Адрес владельца: 1) Свойство скрипта OWNER_EMAIL (основной источник); 2) LEGACY_OWNER_EMAIL (временный резерв,
// пока он есть в файле); 3) аккаунт, от имени которого выполняется скрипт (работает при "Выполнять от моего имени").
// Адрес для писем клиентам и уведомлений всегда берётся ЗДЕСЬ, а не из данных формы.
// Не нашли ни одного корректного адреса — пишем это в журнал скрипта и возвращаем "".
function getOwnerEmail_() {
  const candidates = [
    PropertiesService.getScriptProperties().getProperty("OWNER_EMAIL"),
    LEGACY_OWNER_EMAIL,
    (function(){ try { return Session.getEffectiveUser().getEmail(); } catch (e) { return ""; } })()
  ];
  for (let i = 0; i < candidates.length; i++) {
    const c = String(candidates[i] || "").trim();
    if (c && isValidEmail_(c)) return c;
  }
  console.error("getOwnerEmail_: не удалось определить адрес владельца — задайте OWNER_EMAIL в Свойствах скрипта");
  return "";
}

// Значение, начинающееся с = + - @ (или табуляции / переноса), Google Таблицы считают формулой.
// Ведущий апостроф делает его обычным текстом (сам апостроф в ячейке не виден).
function safeCell_(value) {
  const s = String(value === undefined || value === null ? "" : value);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

// ==========================================================
// ЗАЯВКИ
// ==========================================================

function nextOrderId() {
  // Lock so two inquiries arriving at the same moment can't both read the
  // same counter and get the same ID. Held only for this tiny read+write.
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    let last = Number(props.getProperty("ORDER_NUM") || 0);
    last++;
    props.setProperty("ORDER_NUM", String(last));
    return "WW-" + String(last).padStart(5, "0");
  } finally {
    lock.releaseLock();
  }
}

function ensureHeaderRow(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADER_ROW);
    sheet.getRange(1, 1, 1, HEADER_ROW.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
    return;
  }

  // Таблица уже существует (со старыми заявками) — дописываем в конец
  // только недостающие заголовки (например, новую колонку со ссылкой
  // для клиента), не трогая уже имеющиеся столбцы и данные.
  const lastCol = sheet.getLastColumn();
  if (lastCol < HEADER_ROW.length) {
    const missing = HEADER_ROW.slice(lastCol);
    sheet.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
    sheet.getRange(1, lastCol + 1, 1, missing.length).setFontWeight("bold");
  }
}

// Выпадающий список статусов в столбце B — перевызываем при каждой
// заявке, чтобы список точно охватывал и только что добавленную строку.
function setupStatusDropdown(sheet) {
  const options = ["new","checking","payment","working","ready","sent","completed","cancelled"]
    .map(function(k){ return STATUS_LANG.ru[k]; });

  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(options, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, COL_STATUS, 998, 1).setDataValidation(rule);
}

// Google Таблицы принимают строку, начинающуюся с "+", "-", "=", за
// начало формулы ("Ошибка. Синтаксическая ошибка в формуле."). Ведущий
// апостроф форсирует текстовый формат и сам не отображается в ячейке —
// тот же приём, что и в Arduino-проекте (forceText).
function forceText(value) {
  const str = String(value || "").trim();
  if (!str) return "";
  return "'" + str;
}

// Длинное описание никогда не идёт в саму ячейку (иначе строка
// растягивается на весь текст) — в ячейке всегда одна и та же
// короткая пометка, а полный текст лежит в примечании (наведение
// мышью), точно как previewText()/attachFullDescriptionNotes() в
// Arduino-проекте.
function previewText(value) {
  const full = String(value || "").trim();
  if (!full) return "";
  return "📝 см. примечание";
}

function attachDescriptionNote(sheet, row, description) {
  const full = String(description || "").trim();
  sheet.getRange(row, COL_DESCRIPTION).setNote(full || null);
}

// Определяем статус по ключевому слову, а не по точному совпадению
// строки с эмодзи — надёжнее, если где-то эмодзи сохранится другими
// байтами. Сравнение без учёта регистра.
function detectStatusKey(status) {
  const s = String(status || "").toLowerCase();
  if (s.includes("нов"))                                 return "new";
  if (s.includes("провер"))                              return "checking";
  if (s.includes("оплат"))                                return "payment";
  if (s.includes("работ"))                                return "working";
  if (s.includes("готов"))                                return "ready";
  if (s.includes("отправлен") || s.includes("отправк"))   return "sent";
  if (s.includes("заверш"))                               return "completed";
  if (s.includes("отмен"))                                return "cancelled";
  return null;
}

function statusColor(status) {
  switch (detectStatusKey(status)) {
    case "new":       return "#65fa4b";
    case "checking":  return "#fff3b0";
    case "payment":   return "#f29407";
    case "working":   return "#bbdefb";
    case "ready":     return "#e1bee7";
    case "sent":      return "#c97526";
    case "completed": return "#a5d6a7";
    case "cancelled": return "#fa4b5c";
    default:          return "#ffffff";
  }
}

function colorRow(sheet, row) {
  const status = sheet.getRange(row, COL_STATUS).getValue();
  sheet.getRange(row, 1, 1, HEADER_ROW.length).setBackground(statusColor(status));
}

const QUOTA_WARNING_TEXT =
  "⚠ email не отправлен: превышен суточный лимит писем Gmail. " +
  "Попробуйте позже (лимит обновляется около полуночи по тихоокеанскому времени)";

function formatNowLabel() {
  return Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm");
}

// Безопасная отправка письма — проверяет остаток суточной квоты
// Gmail ДО попытки отправки. Когда переданы sheet/row, столбец
// "Email клиенту" всегда получает метку времени ЭТОЙ попытки:
//   успех:  "20.09.2026 17:38 ✅"
//   неудача: "20.09.2026 17:38 ⚠ email не отправлен: ... (письмо клиенту)"
// — context поясняет, какое именно письмо это было (например,
// "письмо клиенту" при создании заявки или "письмо клиенту
// (статус)" при смене статуса).
function safeSendEmail(mailOptions, sheet, row, context) {

  const label = formatNowLabel();
  const suffix = context ? " (" + context + ")" : "";

  if (MailApp.getRemainingDailyQuota() <= 0) {
    if (sheet && row) {
      sheet.getRange(row, COL_CLIENT_EMAIL).setValue(label + " " + QUOTA_WARNING_TEXT + suffix);
    }
    return false;
  }

  const mailOptionsWithName = Object.assign({ name: SENDER_NAME }, mailOptions);

  try {
    MailApp.sendEmail(mailOptionsWithName);
    if (sheet && row) {
      sheet.getRange(row, COL_CLIENT_EMAIL).setValue(label + " ✅");
    }
    return true;
  } catch (mailErr) {
    if (sheet && row) {
      sheet.getRange(row, COL_CLIENT_EMAIL).setValue(label + " " + QUOTA_WARNING_TEXT + suffix);
    }
    return false;
  }

}

// ----------------------------------------------------------
// ПРОВЕРКА ЗАЯВКИ (то, что сайт проверяет у посетителя, сервер проверяет ещё раз —
// запрос можно отправить и в обход формы)
// Правила формы на сайте: имя ≥ 2 символов, корректный e-mail, сообщение ≥ 20 символов,
// телефон необязателен. Сервер мягче по минимуму (сообщение ≥ 10), чтобы не отклонить
// заявку, которую форма сочла правильной, и жёстко по максимумам.
// ----------------------------------------------------------
const MAX_REQUEST_CHARS = 40000;   // с запасом: сообщение 10000 символов в JSON может занять до ~20000 (переносы строк, кавычки)
const LIMITS = { nameMin: 2, nameMax: 100, emailMax: 254, phoneMax: 30, messageMin: 10, messageMax: 10000 };
const ALLOWED_LANGS = ["en", "pl", "de", "fr", "it", "es", "ru"];

// Ограничение частоты (см. reserveInquiry_). Подберите под свой поток заявок.
const RATE = {
  perEmailPerHour: 3,        // с одного e-mail
  globalPerHour: 15,         // всего заявок в час
  globalPerDay: 40,          // всего заявок в сутки (суточный лимит Gmail для обычного аккаунта ≈ 100 писем, а на заявку уходит 2)
  dupTtlSeconds: 21600,      // одинаковая заявка в течение 6 часов — повтор (не создаётся заново)
  pendingTtlSeconds: 120     // пока заявка ещё записывается: отметка "в обработке" живёт столько (потом её заменяет номер заявки)
};
const MAX_VISIT_BEACONS_PER_HOUR = 3000;

const EMAIL_RE = /^[A-Za-z0-9_][A-Za-z0-9._%+\-'!#$&*\/=?^`{|}~]{0,63}@(?:[A-Za-z0-9](?:[A-Za-z0-9\-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;

function isValidEmail_(value) {
  const s = String(value || "");
  if (s.length > LIMITS.emailMax || s.indexOf("..") !== -1) return false;
  const local = s.split("@")[0];
  if (/\.$/.test(local)) return false;
  return EMAIL_RE.test(s);
}

// Строка без управляющих символов; в однострочных полях переносы и серии пробелов -> один пробел
function cleanLine_(value) {
  return String(value === undefined || value === null ? "" : value)
    .replace(new RegExp("[\\u0000-\\u001F\\u007F" + String.fromCharCode(8232, 8233) + "]+", "g"), " ").replace(/\s+/g, " ").trim();
}
function cleanText_(value) {
  return String(value === undefined || value === null ? "" : value)
    .replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

// -> { ok: true, v: {name,email,phone,whatsapp,viber,telegram,message,language} } | { ok: false, code }
function validateInquiry_(data) {

  // значения должны быть строками (или булевыми для галочек) — объекты/массивы/числа отклоняем
  const textFields = ["name", "email", "phone", "message", "language"];
  for (let i = 0; i < textFields.length; i++) {
    const f = data[textFields[i]];
    if (f !== undefined && f !== null && typeof f !== "string") return { ok: false, code: "bad_field_" + textFields[i] };
  }

  const name = cleanLine_(data.name);
  const email = cleanLine_(data.email);
  const phone = cleanLine_(data.phone);
  const message = cleanText_(data.message);

  if (name.length < LIMITS.nameMin) return { ok: false, code: "name_required" };
  if (name.length > LIMITS.nameMax) return { ok: false, code: "name_too_long" };

  if (!email) return { ok: false, code: "email_required" };
  if (email.length > LIMITS.emailMax) return { ok: false, code: "email_too_long" };
  if (!isValidEmail_(email)) return { ok: false, code: "email_invalid" };

  if (phone) {
    const digits = phone.replace(/\D/g, "").length;
    if (phone.length > LIMITS.phoneMax) return { ok: false, code: "phone_too_long" };
    if (!/^[+0-9 ()\-.]+$/.test(phone) || digits < 5 || digits > 20) return { ok: false, code: "phone_invalid" };
  }

  if (message.length < LIMITS.messageMin) return { ok: false, code: "message_required" };
  if (message.length > LIMITS.messageMax) return { ok: false, code: "message_too_long" };

  const lang = cleanLine_(data.language).toLowerCase();

  return {
    ok: true,
    v: {
      name: name, email: email, phone: phone, message: message,
      whatsapp: data.whatsapp === true, viber: data.viber === true, telegram: data.telegram === true,
      language: ALLOWED_LANGS.indexOf(lang) !== -1 ? lang : "en"
    }
  };
}

function phoneDigits_(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function sha256Hex_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text), Utilities.Charset.UTF_8)
    .map(function(b){ return ("0" + ((b < 0 ? b + 256 : b)).toString(16)).slice(-2); }).join("");
}

// Кэш и свойства нужны только для лимитов и защиты от повторов. Их временный сбой НЕ должен лишать посетителя
// возможности отправить заявку: ошибка пишется в журнал, а соответствующая защита на этот раз пропускается.
function cacheGet_(cache, key) {
  try { return cache ? cache.get(key) : null; } catch (e) { console.error("CacheService.get: " + e); return null; }
}
function cachePut_(cache, key, value, ttl) {
  try { if (!cache) return false; cache.put(key, value, ttl); return true; } catch (e) { console.error("CacheService.put: " + e); return false; }
}
function cacheRemove_(cache, key) {
  try { if (cache) cache.remove(key); } catch (e) { console.error("CacheService.remove: " + e); }
}
function getCacheSafe_() {
  try { return CacheService.getScriptCache(); } catch (e) { console.error("CacheService: " + e); return null; }
}
function getPropsSafe_() {
  try { return PropertiesService.getScriptProperties(); } catch (e) { console.error("PropertiesService: " + e); return null; }
}

// Ограничение частоты и защита от повторов. Всё внутри блокировки скрипта (две заявки одновременно не обойдут счётчики).
// Возвращает:
//   { ok:true, dupKey, ... }                    — заявку можно обрабатывать (в slot запомнено, что именно было засчитано);
//   { ok:false, code:"duplicate", orderID }     — такая же заявка уже принята (есть её номер);
//   { ok:false, code:"in_progress" }            — такая же заявка прямо сейчас ещё записывается (не "успех": результат пока неизвестен);
//   { ok:false, code:"rate_limited" | "busy" }  — превышен лимит / не дождались блокировки.
// Ограничения: у Apps Script нет IP-адреса посетителя, поэтому считаются e-mail и общий поток; CacheService —
// «лучшее из возможного» (кэш может быть очищен Google раньше срока, тогда счётчик начнётся заново).
function reserveInquiry_(v) {

  const cache = getCacheSafe_();
  const props = getPropsSafe_();

  let lock;
  try {
    lock = LockService.getScriptLock();
    lock.waitLock(15000);
  } catch (e) {
    return { ok: false, code: "busy" };
  }

  try {

    // Отпечаток повторной заявки: e-mail + телефон (только цифры) + текст — одним хэшем, сами данные в кэш не попадают.
    // Изменился телефон — это уже другая заявка. Один и тот же способ при создании и при проверке.
    const dupKey = "dup_" + sha256Hex_(v.email.toLowerCase() + "|" + phoneDigits_(v.phone) + "|" + v.message);
    const seen = cacheGet_(cache, dupKey);
    if (seen === "pending") return { ok: false, code: "in_progress" };
    if (seen) return { ok: false, code: "duplicate", orderID: seen };

    const emailKey = "em_" + sha256Hex_(v.email.toLowerCase());
    const hourKey = "gl_h_" + Utilities.formatDate(new Date(), "UTC", "yyyyMMddHH");
    const dayStamp = Utilities.formatDate(new Date(), "UTC", "yyyyMMdd");

    const emailCount = Number(cacheGet_(cache, emailKey) || 0);
    const hourCount = Number(cacheGet_(cache, hourKey) || 0);

    let dayCount = 0;
    try {
      const dayRaw = String((props && props.getProperty("RL_DAY")) || "");   // "yyyyMMdd:счётчик"
      const dayParts = dayRaw.split(":");
      dayCount = dayParts[0] === dayStamp ? Number(dayParts[1] || 0) : 0;
    } catch (e) {
      console.error("PropertiesService.getProperty(RL_DAY): " + e);
    }

    if (emailCount >= RATE.perEmailPerHour || hourCount >= RATE.globalPerHour || dayCount >= RATE.globalPerDay) {
      return { ok: false, code: "rate_limited" };
    }

    // Запоминаем, что именно удалось засчитать — именно это вернётся назад, если заявку сохранить не получится
    const slot = { ok: true, dupKey: dupKey, emailKey: emailKey, hourKey: hourKey, dayStamp: dayStamp,
                   countedEmail: false, countedHour: false, countedDay: false };

    slot.countedEmail = cachePut_(cache, emailKey, String(emailCount + 1), 3600);
    slot.countedHour = cachePut_(cache, hourKey, String(hourCount + 1), 3600);
    try {
      if (props) { props.setProperty("RL_DAY", dayStamp + ":" + (dayCount + 1)); slot.countedDay = true; }
    } catch (e) {
      console.error("PropertiesService.setProperty(RL_DAY): " + e);
    }

    // "Записывается": всего пара минут. Полный срок (6 часов) ставится только после того, как строка сохранена
    // (в handleInquiry, вместе с номером заявки) — зависшая или оборванная обработка не блокирует повтор надолго.
    cachePut_(cache, dupKey, "pending", RATE.pendingTtlSeconds);

    return slot;

  } finally {
    try { lock.releaseLock(); } catch (e) { console.error("releaseLock: " + e); }
  }
}

// Заявку сохранить НЕ удалось (ошибка до записи строки): возвращаем засчитанные лимиты и снимаем отметку повтора,
// чтобы временный сбой Google не расходовал лимиты клиента (3 в час / 15 в час / 40 в сутки).
// Вызывается только если строка не записана; в этом случае ни одно письмо не отправлялось, поэтому злоупотребить возвратом нельзя.
function releaseInquiry_(slot) {

  let lock = null;
  let locked = false;
  try {
    lock = LockService.getScriptLock();
    lock.waitLock(10000);
    locked = true;
  } catch (e) {
    // без блокировки — всё равно возвращаем (лучше небольшая неточность, чем потерянный клиент)
  }

  try {

    const cache = getCacheSafe_();
    const props = getPropsSafe_();

    if (slot.countedEmail) {
      const n = Number(cacheGet_(cache, slot.emailKey) || 0);
      if (n > 0) cachePut_(cache, slot.emailKey, String(n - 1), 3600);
    }
    if (slot.countedHour) {
      const n = Number(cacheGet_(cache, slot.hourKey) || 0);
      if (n > 0) cachePut_(cache, slot.hourKey, String(n - 1), 3600);
    }
    if (slot.countedDay && props) {
      try {
        const parts = String(props.getProperty("RL_DAY") || "").split(":");
        const n = Number(parts[1] || 0);
        if (parts[0] === slot.dayStamp && n > 0) props.setProperty("RL_DAY", slot.dayStamp + ":" + (n - 1));
      } catch (e) {
        console.error("releaseInquiry_ RL_DAY: " + e);
      }
    }

    cacheRemove_(cache, slot.dupKey);

  } finally {
    if (locked) { try { lock.releaseLock(); } catch (e) { console.error("releaseLock: " + e); } }
  }
}

// Грубое ограничение потока "маячков" визитов (без блокировки: точность тут не нужна)
function visitFloodExceeded_() {
  try {
    const cache = CacheService.getScriptCache();
    const key = "vb_" + Utilities.formatDate(new Date(), "UTC", "yyyyMMddHH");
    const n = Number(cache.get(key) || 0) + 1;
    cache.put(key, String(n), 3600);
    return n > MAX_VISIT_BEACONS_PER_HOUR;
  } catch (e) {
    return false;
  }
}

// Вложения заявки: до FILES_MAX файлов, всего до FILES_MAX_BYTES (письмо Gmail до 25 МБ), только фото / видео / архивы.
// -> { ok: true, blobs: [Blob] } | { ok: false }. Пустое поле — вложений нет
const FILES_MAX = 6;
const FILES_MAX_BYTES = 15 * 1024 * 1024;
const FILES_EXT_RE = /\.(jpe?g|png|gif|webp|heic|heif|bmp|mp4|mov|m4v|webm|avi|mkv|3gp|zip|rar|7z)$/i;
function parseInquiryFiles_(raw) {
  if (typeof raw !== "string" || !raw) return { ok: true, blobs: [] };
  let list;
  try { list = JSON.parse(raw); } catch (e) { return { ok: false }; }
  if (!Array.isArray(list) || list.length > FILES_MAX) return { ok: false };
  const blobs = [];
  let total = 0;
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (!f || typeof f.b64 !== "string" || !f.b64 || typeof f.name !== "string") return { ok: false };
    // имя файла — без путей и управляющих символов (оно попадает только в название вложения)
    const name = cleanLine_(f.name).replace(/[\\\/:*?"<>|]/g, "_").slice(0, 100) || ("file" + (i + 1));
    if (!FILES_EXT_RE.test(name)) return { ok: false };
    let bytes;
    try { bytes = Utilities.base64Decode(f.b64); } catch (e) { return { ok: false }; }
    total += bytes.length;
    if (!bytes.length || total > FILES_MAX_BYTES) return { ok: false };
    blobs.push(Utilities.newBlob(bytes, "application/octet-stream", name));
  }
  return { ok: true, blobs: blobs };
}

function handleInquiry(data, filesRaw) {

  // 1. Проверка данных
  const checked = validateInquiry_(data);
  if (!checked.ok) return jsonResponse_({ status: "error", code: checked.code });
  const v = checked.v;
  const files = parseInquiryFiles_(filesRaw);
  if (!files.ok) return jsonResponse_({ status: "error", code: "bad_files" });

  // 2. Повтор / ограничение частоты
  const slot = reserveInquiry_(v);
  if (!slot.ok) {
    // Та же заявка уже ПРИНЯТА (двойная отправка, повтор после обрыва; в кэше есть её номер) — для сайта это успех,
    // строка не дублируется. Если такая заявка ещё только записывается ("in_progress"), результат пока неизвестен —
    // честная ошибка, а не ложный успех (сайт предложит отправить письмом).
    if (slot.code === "duplicate") return jsonResponse_({ status: "ok", orderID: slot.orderID });
    return jsonResponse_({ status: "error", code: slot.code });
  }

  // saved = строка заявки УЖЕ записана в таблицу. Всё, что случилось до этого момента, — "заявка не принята"
  // (отметку повтора снимаем, можно отправить снова). Всё после — заявка принята, при любых сбоях дальше
  // посетитель получает успех, а сбой идёт только в журнал скрипта.
  let saved = false;
  let orderID = "";

  try {

    const sheet = SpreadsheetApp
      .openById(SPREADSHEET_ID)
      .getSheetByName(SHEET_NAME);

    ensureHeaderRow(sheet);
    setupStatusDropdown(sheet);

    orderID = nextOrderId();

    const createdLabel = Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm");

    sheet.appendRow([
      orderID,
      STATUS_LANG.ru.new,
      "…",
      createdLabel,
      v.language,
      safeCell_(v.name),
      safeCell_(v.email),
      forceText(v.phone),
      v.whatsapp ? "✔" : "",
      v.viber ? "✔" : "",
      v.telegram ? "✔" : "",
      previewText(v.message),
      "" // Ссылка для клиента — пустая, заполняю сам вручную при желании
    ]);

    // ---- С этой строки заявка принята ----
    saved = true;

    // повторная отправка той же заявки теперь получит этот же orderID
    runStep_("отметка повтора", function(){ CacheService.getScriptCache().put(slot.dupKey, orderID, RATE.dupTtlSeconds); });

    // каждый следующий шаг независим: сбой одного не отменяет остальные и не превращает успех в ошибку
    let row = 0;
    runStep_("номер строки", function(){ row = sheet.getLastRow(); });
    runStep_("примечание", function(){ attachDescriptionNote(sheet, row, v.message); });
    runStep_("цвет строки", function(){ colorRow(sheet, row); });

    let ownerEmail = "";
    runStep_("адрес владельца", function(){ ownerEmail = getOwnerEmail_(); });

    // Письмо клиенту — "спасибо, получил заявку". Только на e-mail, прошедший проверку выше.
    // safeSendEmail сама пишет в столбец C метку времени + ✅ или причину ошибки.
    runStep_("письмо клиенту", function(){
      // на языке, на котором клиент смотрел сайт
      const T = STATUS_LANG[v.language] || STATUS_LANG.ru;
      // имя в приветствии — только если оно похоже на имя (буквы, пробел, точка, апостроф, дефис)
      const greetName = /^[\p{L}\p{M}][\p{L}\p{M} .'’\-]{0,99}$/u.test(v.name) ? v.name : "";
      const clientMail = {
        to: v.email,
        subject: T.thanksSubject + " — WEBWORKS",
        body:
          T.greeting + (greetName ? ", " + greetName : "") + (T.greetingEnd || "!") + "\n\n" +
          T.thanksBody.replace("{id}", orderID) + "\n\n" +
          T.regards + "\nWEBWORKS"
      };
      if (ownerEmail) clientMail.replyTo = ownerEmail;
      safeSendEmail(clientMail, sheet, row, "письмо клиенту");
    });

    // Письмо владельцу — уведомление о новой заявке (не критично, если
    // не дойдёт: строка в таблице уже сохранена как основная запись).
    runStep_("письмо владельцу", function(){
      if (!ownerEmail) {
        console.error("handleInquiry: адрес владельца не найден — уведомление не отправлено (задайте OWNER_EMAIL в Свойствах скрипта)");
        return;
      }
      safeSendEmail({
        to: ownerEmail,
        subject: "WEBWORKS — новая заявка " + orderID + " от " + v.name,
        body:
          "Заявка: " + orderID + "\n" +
          "Имя: " + v.name + "\n" +
          "Email: " + v.email + "\n" +
          "Телефон: " + (v.phone || "—") + "\n" +
          "WhatsApp: " + (v.whatsapp ? "да" : "нет") + "\n" +
          "Viber: " + (v.viber ? "да" : "нет") + "\n" +
          "Telegram: " + (v.telegram ? "да" : "нет") + "\n" +
          "Язык сайта: " + v.language + "\n" +
          (files.blobs.length ? "Вложений: " + files.blobs.length + " (во вложении письма)\n" : "") + "\n" +
          v.message,
        attachments: files.blobs
      }, null, null);
    });

    runStep_("обновление Дашборда", function(){ updateDashboard(); });

    return jsonResponse_({ status: "ok", orderID: orderID });

  } catch (err) {

    if (saved) {
      // не должно произойти (все шаги после записи защищены), но если произошло — заявка в таблице, клиенту успех
      console.error("handleInquiry: сбой после сохранения заявки " + orderID + ": " + err);
      return jsonResponse_({ status: "ok", orderID: orderID });
    }

    // Заявка не записана — снимаем отметку "повтор" и возвращаем засчитанные лимиты, чтобы посетитель мог отправить её ещё раз
    releaseInquiry_(slot);
    throw err;

  }

}

// Шаг после сохранения заявки: сбой пишется в журнал скрипта и не прерывает остальные шаги
function runStep_(label, fn) {
  try {
    fn();
  } catch (err) {
    console.error("handleInquiry: шаг «" + label + "» не выполнен: " + err);
  }
}

// ==========================================================
// СМЕНА СТАТУСА — триггер onEdit (устанавливается вручную,
// см. README): перекрашивает строку и шлёт клиенту письмо о
// новом статусе на языке, на котором была заявка.
//
// ⚠ Это INSTALLABLE-триггер — просто функция onEdit(e) в файле
// сама не сработает с MailApp (у простых триггеров нет доступа
// к отправке писем). Нужно один раз вручную добавить триггер:
// Триггеры (⏰ слева) → Добавить триггер → функция
// checkStatusChanges → источник "Из таблицы" → тип "При
// редактировании" → Сохранить.
// ==========================================================
const STATUS_LANG = {

  ru: {
    new: "🟢 Новый", checking: "🟡 Проверяется", payment: "🟠 Ожидает оплаты",
    working: "🔵 В работе", ready: "🟣 Готово", sent: "📦 Отправлен",
    completed: "✔️ Завершён", cancelled: "❌ Отменён",

    hello: "Здравствуйте!",
    received: "Ваша заявка успешно получена.",
    verify: "Я начал проверку вашей заявки.",
    paymentText: "Ваш проект готов к оплате.",
    workingText: "Я приступил к разработке.",
    readyText: "Ваш проект выполнен.",
    sentText: "Материалы по вашему проекту отправлены.",
    completedText: "Ваш проект полностью завершён.",
    cancelledText: "К сожалению, ваша заявка была отменена.",
    order: "Номер заявки", orderWord: "Заявка", status: "Статус",
    progressLink: "Посмотреть текущий прогресс по вашему сайту:",
    thanksSubject: "Спасибо за заявку", greeting: "Здравствуйте", regards: "С уважением,",
    thanksBody: "Я получил вашу заявку ({id}) и отвечу вам в течение 24 часов."
  },

  pl: {
    new: "🟢 Nowe", checking: "🟡 Weryfikacja", payment: "🟠 Oczekuje na płatność",
    working: "🔵 W realizacji", ready: "🟣 Gotowe", sent: "📦 Wysłano",
    completed: "✔️ Zakończono", cancelled: "❌ Anulowano",

    hello: "Dzień dobry!",
    received: "Twoje zgłoszenie zostało przyjęte.",
    verify: "Rozpocząłem weryfikację Twojego zgłoszenia.",
    paymentText: "Twój projekt oczekuje na płatność.",
    workingText: "Rozpocząłem pracę nad Twoim projektem.",
    readyText: "Twój projekt jest gotowy.",
    sentText: "Materiały zostały wysłane.",
    completedText: "Projekt został zakończony.",
    cancelledText: "Niestety zgłoszenie zostało anulowane.",
    order: "Numer zgłoszenia", orderWord: "Zgłoszenie", status: "Status",
    progressLink: "Zobacz aktualny postęp Twojej strony:",
    thanksSubject: "Dziękuję za zgłoszenie", greeting: "Dzień dobry", regards: "Z poważaniem,",
    thanksBody: "Otrzymałem Twoje zgłoszenie ({id}) i odpowiem w ciągu 24 godzin."
  },

  en: {
    new: "🟢 New", checking: "🟡 Under review", payment: "🟠 Waiting for payment",
    working: "🔵 In progress", ready: "🟣 Ready", sent: "📦 Sent",
    completed: "✔️ Completed", cancelled: "❌ Cancelled",

    hello: "Hello!",
    received: "Your inquiry has been received.",
    verify: "I have started reviewing your inquiry.",
    paymentText: "Your project is waiting for payment.",
    workingText: "I have started working on your project.",
    readyText: "Your project is ready.",
    sentText: "The files for your project have been sent.",
    completedText: "Your project has been completed.",
    cancelledText: "Unfortunately your inquiry has been cancelled.",
    order: "Inquiry number", orderWord: "Inquiry", status: "Status",
    progressLink: "See the current progress on your website:",
    thanksSubject: "Thank you for your inquiry", greeting: "Hello", regards: "Best regards,",
    thanksBody: "I have received your inquiry ({id}) and will reply within 24 hours."
  },

  de: {
    new: "🟢 Neu", checking: "🟡 Wird geprüft", payment: "🟠 Zahlung ausstehend",
    working: "🔵 In Bearbeitung", ready: "🟣 Fertig", sent: "📦 Versendet",
    completed: "✔️ Abgeschlossen", cancelled: "❌ Storniert",

    hello: "Hallo!",
    received: "Ihre Anfrage ist erfolgreich eingegangen.",
    verify: "Ich habe mit der Prüfung Ihrer Anfrage begonnen.",
    paymentText: "Ihr Projekt wartet auf die Zahlung.",
    workingText: "Ich habe mit der Entwicklung begonnen.",
    readyText: "Ihr Projekt ist fertig.",
    sentText: "Die Dateien zu Ihrem Projekt wurden versendet.",
    completedText: "Ihr Projekt ist vollständig abgeschlossen.",
    cancelledText: "Leider wurde Ihre Anfrage storniert.",
    order: "Anfragenummer", orderWord: "Anfrage", status: "Status",
    progressLink: "Aktuellen Fortschritt Ihrer Website ansehen:",
    thanksSubject: "Vielen Dank für Ihre Anfrage", greeting: "Hallo", regards: "Mit freundlichen Grüßen",
    thanksBody: "Ich habe Ihre Anfrage ({id}) erhalten und antworte innerhalb von 24 Stunden."
  },

  fr: {
    new: "🟢 Nouvelle", checking: "🟡 En vérification", payment: "🟠 En attente de paiement",
    working: "🔵 En cours", ready: "🟣 Prête", sent: "📦 Envoyée",
    completed: "✔️ Terminée", cancelled: "❌ Annulée",

    hello: "Bonjour !",
    received: "Votre demande a bien été reçue.",
    verify: "J'ai commencé à examiner votre demande.",
    paymentText: "Votre projet est en attente de paiement.",
    workingText: "J'ai commencé à travailler sur votre projet.",
    readyText: "Votre projet est prêt.",
    sentText: "Les fichiers de votre projet ont été envoyés.",
    completedText: "Votre projet est entièrement terminé.",
    cancelledText: "Malheureusement, votre demande a été annulée.",
    order: "Numéro de demande ", orderWord: "Demande", status: "Statut ",   // по-французски перед ":" пробел
    progressLink: "Voir l'avancement actuel de votre site :",
    thanksSubject: "Merci pour votre demande", greeting: "Bonjour", greetingEnd: " !", regards: "Cordialement,",
    thanksBody: "J'ai bien reçu votre demande ({id}) et je vous réponds sous 24 heures."
  },

  it: {
    new: "🟢 Nuova", checking: "🟡 In verifica", payment: "🟠 In attesa di pagamento",
    working: "🔵 In lavorazione", ready: "🟣 Pronta", sent: "📦 Inviata",
    completed: "✔️ Completata", cancelled: "❌ Annullata",

    hello: "Buongiorno!",
    received: "La tua richiesta è stata ricevuta.",
    verify: "Ho iniziato a esaminare la tua richiesta.",
    paymentText: "Il tuo progetto è in attesa di pagamento.",
    workingText: "Ho iniziato a lavorare al tuo progetto.",
    readyText: "Il tuo progetto è pronto.",
    sentText: "I file del tuo progetto sono stati inviati.",
    completedText: "Il tuo progetto è completato.",
    cancelledText: "Purtroppo la tua richiesta è stata annullata.",
    order: "Numero richiesta", orderWord: "Richiesta", status: "Stato",
    progressLink: "Guarda l'avanzamento attuale del tuo sito:",
    thanksSubject: "Grazie per la tua richiesta", greeting: "Buongiorno", regards: "Cordiali saluti,",
    thanksBody: "Ho ricevuto la tua richiesta ({id}) e ti rispondo entro 24 ore."
  },

  es: {
    new: "🟢 Nueva", checking: "🟡 En revisión", payment: "🟠 Pendiente de pago",
    working: "🔵 En curso", ready: "🟣 Lista", sent: "📦 Enviada",
    completed: "✔️ Completada", cancelled: "❌ Cancelada",

    hello: "¡Hola!",
    received: "He recibido tu solicitud.",
    verify: "He empezado a revisar tu solicitud.",
    paymentText: "Tu proyecto está pendiente de pago.",
    workingText: "He empezado a trabajar en tu proyecto.",
    readyText: "Tu proyecto está listo.",
    sentText: "Los archivos de tu proyecto se han enviado.",
    completedText: "Tu proyecto se ha completado.",
    cancelledText: "Lamentablemente, tu solicitud se ha cancelado.",
    order: "Número de solicitud", orderWord: "Solicitud", status: "Estado",
    progressLink: "Consulta el avance actual de tu sitio:",
    thanksSubject: "Gracias por tu solicitud", greeting: "¡Hola", regards: "Un saludo,",
    thanksBody: "He recibido tu solicitud ({id}) y te responderé en 24 horas."
  }

};

function checkStatusChanges(e) {

  // Галочки очистки статистики (Visits / Дашборд) обрабатываем тем же
  // установленным триггером — отдельный не нужен
  if (handleControlEdit_(e)) return;

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(5000);
  } catch (err) {
    return; // кто-то уже обрабатывает это изменение
  }

  try {

    const sheet = e.range.getSheet();
    if (sheet.getName() !== SHEET_NAME) return;

    const editedCol = e.range.getColumn();
    const isStatusEdit = editedCol === COL_STATUS;
    const isLinkEdit = editedCol === COL_PROGRESS_LINK;
    if (!isStatusEdit && !isLinkEdit) return;

    const row = e.range.getRow();
    if (row < 2) return;

    if (isStatusEdit) {
      colorRow(sheet, row);
    }

    const status = sheet.getRange(row, COL_STATUS).getValue();
    const email = sheet.getRange(row, COL_CLIENT_EMAIL_ADDR).getValue();
    if (!email) return;

    const key = detectStatusKey(status);
    if (!key) return;

    // Ссылку на прогресс/демо добавляю сам, вручную, только для тех
    // заявок и на тех статусах, где хочу её показать клиенту — если
    // ячейка пустая, письмо уходит как обычно, без единой ссылки.
    const progressLink = String(sheet.getRange(row, COL_PROGRESS_LINK).getValue() || "").trim();
    const progressStatuses = {
      checking: true, payment: true, working: true,
      ready: true, sent: true, completed: true
    };

    // Правку самой ссылки обрабатываем, только если она реально что-то
    // меняет в письме (иначе смысла слать письмо нет — статус тот же).
    if (isLinkEdit && !(progressLink && progressStatuses[key])) return;

    const lang = sheet.getRange(row, COL_LANG).getValue() || "ru";
    const T = STATUS_LANG[lang] || STATUS_LANG.ru;
    const orderID = sheet.getRange(row, 1).getValue();

    const MESSAGES = {
      new: T.received, checking: T.verify, payment: T.paymentText,
      working: T.workingText, ready: T.readyText, sent: T.sentText,
      completed: T.completedText, cancelled: T.cancelledText
    };

    // статус в таблице всегда по-русски, а клиенту — на языке его заявки
    const subject = T.orderWord + " " + orderID + " — " + T[key];
    const body =
      T.hello + "\n\n" +
      MESSAGES[key] + "\n\n" +
      (progressLink && progressStatuses[key] ? T.progressLink + " " + progressLink + "\n\n" : "") +
      T.order + ": " + orderID + "\n" +
      T.status + ": " + T[key] + "\n\n" +
      "WEBWORKS";

    // Адрес берётся из строки таблицы (старые заявки / ручные правки) — отправляем только на корректный e-mail
    const statusTo = String(email).trim();
    if (!isValidEmail_(statusTo)) {
      sheet.getRange(row, COL_CLIENT_EMAIL).setValue(formatNowLabel() + " ⚠ письмо не отправлено: некорректный e-mail в заявке (статус)");
      return;
    }

    const statusMail = { to: statusTo, subject: subject, body: body };
    const statusOwner = getOwnerEmail_();
    if (statusOwner) statusMail.replyTo = statusOwner;
    safeSendEmail(statusMail, sheet, row, "письмо клиенту, статус");

  } finally {
    lock.releaseLock();
  }

}

// ==========================================================
// СТАТИСТИКА ПОСЕЩЕНИЙ (лист "Visits")
// Лёгкие "маячки" без IP/геолокации — только то, что браузер
// отдаёт сам (язык, часовой пояс, referrer, устройство). Страна —
// это ДОГАДКА по часовому поясу самого посетителя (см. TZ_BY_COUNTRY
// ниже), а не настоящая геолокация по IP.
// ==========================================================
const VISITS_SHEET_NAME = "Visits";

// Один посетитель = одна строка. Она создаётся при первом действии
// и ОБНОВЛЯЕТСЯ по мере следующих: "Событие" всегда показывает ПОСЛЕДНЕЕ
// действие, "Путь посетителя" — всю цепочку. Порядок столбцов не менять:
// на него завязаны индексы VCOL ниже. Новые поля — только в конец.
const VISITS_HEADERS = [
  "Дата/время", "Вход / выход", "Событие", "Смотрели примеры", "Играли в игру",
  "Язык сайта", "Язык браузера", "Просмотр видео", "Отзыв", "Часовой пояс (посетителя)",
  "Источник (домен)", "Referrer (полный)", "UTM Source", "UTM Medium",
  "UTM Campaign", "Устройство", "Разрешение экрана", "Страница",
  "User-Agent", "Страна (догадка по часовому поясу)",
  "Время у посетителя", "ID визита", "Путь посетителя", "Языки",
  "Последнее действие", "Метка времени (raw)"
];

// Номера столбцов (0-based) листа "Visits"
const VCOL = {
  time: 0, raw: 1, event: 2, demos: 3, game: 4, siteLang: 5, browserLang: 6, video: 7, review: 8, timezone: 9,
  domain: 10, device: 15, page: 17, ua: 18, country: 19,
  localTime: 20, id: 21, path: 22, langs: 23, last: 24, rawKeep: 25
};
const REVIEW_HEADER = "Отзыв";
const DEMOS_HEADER = "Смотрели примеры";
const GAME_HEADER = "Играли в игру";

// Примеры работ: ключ (приходит с сайта) -> короткое имя в таблице. Порядок — как в портфолио
const DEMO_NAMES = {
  live: "ESP32 Firmware Studio (живой)",
  autoservice: "AutoService",
  barbershop: "Crown & Blade",
  electronics: "VoltForge",
  "business-tools": "OrderFlow",
  "contact-forms": "ClearForm",
  women: "Bloom",
  aureliq: "AURELIQ"
};
const DEMO_KEYS = Object.keys(DEMO_NAMES);

// Ячейка «Смотрели примеры»: все открытые примеры одной строкой, в порядке портфолио.
// Открыли все — в начале «✅ Все N:» (N — число примеров в DEMO_NAMES, сейчас 8)
function demosCellText_(keys) {
  const list = DEMO_KEYS.filter(function(k){ return keys.indexOf(k) !== -1; });
  if (!list.length) return "";
  const names = list.map(function(k){ return DEMO_NAMES[k]; }).join(", ");
  return (list.length === DEMO_KEYS.length ? "✅ Все " + DEMO_KEYS.length + ": " : list.length + " из " + DEMO_KEYS.length + ": ") + names;
}

// Текст ячейки -> ключи примеров (для дописывания нового)
function demosFromCell_(text) {
  const s = String(text || "");
  return DEMO_KEYS.filter(function(k){ return s.indexOf(DEMO_NAMES[k]) !== -1; });
}
const VIDEO_HEADER = "Просмотр видео";
const VIDEO_NOT_WATCHED = "— Видео не смотрел";

// Строка посетителя по ID визита. Запись самой строки (первый заход) идёт
// медленнее, чем быстрые обновления видео / "Покинул сайт": если посетитель
// быстро ушёл, его обновление приходит РАНЬШЕ строки — поэтому ждём её
// появления (до ~6 сек), а не теряем событие.
function findVisitRowWithRetry_(sheet, visitId, attempts) {
  const id = String(visitId || "").trim();
  if (!sheet || !id) return 0;
  const tries = attempts || 5;
  for (let attempt = 0; attempt < tries; attempt++) {
    const last = sheet.getLastRow();
    if (last > 1) {
      const found = sheet.getRange(2, VCOL.id + 1, last - 1, 1)
        .createTextFinder(id).matchEntireCell(true).findNext();
      if (found) return found.getRow();
    }
    if (attempt < tries - 1) Utilities.sleep(1500);
  }
  return 0;
}

// Время для ячейки "Просмотр видео": 92 -> "1 мин 32 сек"
function videoTimeLabel_(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  return (m ? m + " мин " : "") + (s % 60) + " сек";
}

// Пишет в ячейку "Просмотр видео" строки посетителя:
//   досмотрел до конца  -> зелёная, "✅ Досмотрел — смотрел 1 мин 28 сек из 1 мин 30 сек"
//   остановил посередине -> жёлтая,  "⏸ Остановил на 42 сек (видео 1 мин 30 сек)"
//   только нажал play    -> голубая,  "▶ Начал смотреть"
//   play после паузы     -> голубая,  "▶ Продолжил смотреть с 42 сек"
//   закрыл сайт во время -> оранжевая "🚪 Вышел с сайта на 42 сек (видео …)"
// Если досмотрел один раз, повторные просмотры зелёную отметку не затирают.
function writeVideoCell_(sheet, row, data) {
  const cell = sheet.getRange(row, VCOL.video + 1);
  if (String(cell.getValue() || "").indexOf("✅") === 0) return;

  const duration = Number(data.videoDuration) || 0;
  const position = Number(data.videoPosition) || 0;
  const watched = Number(data.videoWatched) || 0;
  const state = String(data.videoState || (data.videoEnded ? "end" : "stop"));

  // Отчёты могут прийти не по порядку (позже отправленный — раньше): новее побеждает
  const ts = Number(data.videoTs) || 0;
  if (ts && data.visitId) {
    try {
      const cache = CacheService.getScriptCache();
      const key = "vts:" + data.visitId;
      const prev = Number(cache.get(key)) || 0;
      if (ts < prev) return;
      cache.put(key, String(ts), 21600);
    } catch (e) { /* кэша нет — пишем как есть */ }
  }

  // Пока видео играет — раз в 15 сек: где сейчас (если страницу убьют без сигнала, видно, докуда дошёл)
  if (state === "progress") {
    cell.setValue("▶ Смотрит, сейчас на " + videoTimeLabel_(position) +
      " (видео " + videoTimeLabel_(duration) + ")").setBackground("#bbdefb");
    return;
  }

  // Первый play — только если ячейка ещё пустая
  if (state === "start") {
    const now_ = String(cell.getValue() || "").trim();
    if (now_ === "" || now_ === VIDEO_NOT_WATCHED) {
      cell.setValue("▶ Начал смотреть").setBackground("#bbdefb");
    }
    return;
  }

  // После паузы нажали play снова
  if (state === "resume") {
    cell.setValue("▶ Продолжил смотреть с " + videoTimeLabel_(position)).setBackground("#bbdefb");
    return;
  }

  if (watched < 1 && state !== "end") return;

  // Закрыли вкладку / ушли с сайта во время просмотра
  if (state === "left") {
    cell.setValue("🚪 Вышел с сайта на " + videoTimeLabel_(position) +
      " (видео " + videoTimeLabel_(duration) + ")").setBackground("#ffcc80");
    return;
  }

  if (state === "end") {
    cell.setValue("✅ Досмотрел — смотрел " + videoTimeLabel_(watched || duration) +
      " из " + videoTimeLabel_(duration)).setBackground("#a5d6a7");
  } else {
    cell.setValue("⏸ Остановил на " + videoTimeLabel_(position) +
      " (видео " + videoTimeLabel_(duration) + ")").setBackground("#fff3b0");
  }
}

// Пишет в ячейку "Играли в игру" строки посетителя (игра «Живая раскраска», /game/):
//   нажал на карточку игры на сайте -> голубая,  "👀 Открыл игру"
//   начал играть (тронул игру)      -> голубая,  "🎮 Начал играть"
//   играет (раз в минуту)           -> голубая,  "🎮 Играет — 2 мин 10 сек"
//   ушёл из игры                    -> зелёная (от минуты) / жёлтая (короче), "🎮 Играл — 3 мин 5 сек"
// «Открыл» никогда не затирает «Играл»; отчёты, пришедшие не по порядку, игнорируются (побеждает новее).
function writeGameCell_(sheet, row, data) {
  const cell = sheet.getRange(row, VCOL.game + 1);
  const raw = String(cell.getValue() || "").trim();
  // В ячейке «N/статус»: N — сколько раз открывал игру (1/👀 Открыл игру, 2/🎮 Играл — 3 мин 5 сек)
  const m = raw.match(/^(\d+)\/(.*)$/);
  let count = m ? Number(m[1]) : (raw ? 1 : 0);
  const cur = m ? m[2] : raw;
  const state = String(data.gameState || "");
  const secs = Math.max(0, Math.round(Number(data.gameSeconds) || 0));

  const ts = Number(data.gameTs) || 0;
  if (ts && data.visitId) {
    try {
      const cache = CacheService.getScriptCache();
      const key = "gts:" + data.visitId;
      const prev = Number(cache.get(key)) || 0;
      if (ts < prev) return;
      cache.put(key, String(ts), 21600);
    } catch (e) { /* кэша нет — пишем как есть */ }
  }

  if (state === "open") {
    count += 1;
    if (cur === "") cell.setValue(count + "/👀 Открыл игру").setBackground("#e3f2fd");
    else cell.setValue(count + "/" + cur);   // статус («Играл…») не затираем, растёт только счётчик
    return;
  }
  if (count < 1) count = 1;   // игра открыта без клика по карточке (прямая ссылка с номером визита)
  if (state === "play") {
    if (cur.indexOf("🎮 Играл") === 0) return;   // уже играл раньше — не затираем
    cell.setValue(count + "/🎮 Начал играть").setBackground("#bbdefb");
    return;
  }
  if (state === "progress") {
    cell.setValue(count + "/🎮 Играет — " + videoTimeLabel_(secs)).setBackground("#bbdefb");
    return;
  }
  if (state === "left") {
    cell.setValue(count + "/🎮 Играл — " + videoTimeLabel_(secs)).setBackground(secs >= 60 ? "#a5d6a7" : "#fff3b0");
  }
}

// Настоящий посетитель = страница открыта с живого адреса сайта и не
// автоматическим браузером. Локальные копии (file://, Live Server на
// 127.0.0.1) и тесты/Lighthouse раздували статистику — такие визиты
// не записываются и не учитываются (сами строки в листе не удаляются).
// Живые адреса: портфолио WEBWORKS и основной сайт WebWorks (webworks-studio.com — он шлёт те же события,
// с тем же ID визита: посетитель, перешедший с основного сайта в портфолио, остаётся одной строкой).
const SITE_ORIGIN = "https://vpauk81.github.io/";
const SITE_ORIGINS = [SITE_ORIGIN, "https://webworks-studio.com/", "https://www.webworks-studio.com/"];
function isTestVisit(pageUrl, userAgent) {
  const url = String(pageUrl || "");
  if (url && !SITE_ORIGINS.some(function(o){ return url.indexOf(o) === 0; })) return true;
  return /Headless|Lighthouse|PageSpeed/i.test(String(userAgent || ""));
}

// Роботы (превью ссылок в мессенджерах, поисковики, проверялки сайта)
// не должны попадать в статистику посетителей
const BOT_USER_AGENT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|headless|lighthouse|pingdom|uptime|monitor|curl\/|wget|python|httpclient|okhttp|go-http/i;
function isBotUserAgent_(ua) {
  const s = String(ua || "");
  return !s || BOT_USER_AGENT.test(s);
}

function cut_(value, max) {
  const s = String(value || "");
  return s.length > max ? s.slice(0, max) : s;
}

// Столбец "Событие" — человекочитаемое название. Статистика сравнивает
// по техническим ключам и переводит обратно через eventKeyFromLabel()
const EVENT_LABELS = {
  pageview: "Я здесь",
  language_view: "Смена языка",
  // Нажали «Написать мне», форма открылась, но данные ещё не вводят
  inquiry_form_opened: "Открыли описание",
  // Начали вводить свои данные в форме
  inquiry_started: "Пишут свои данные",
  inquiry_sent: "Отправили заявку",
  // Открыл пример работы (в «Событии» — «Открыл пример: Bloom»)
  demo_view: "Открыл пример",
  // Закрыли вкладку / ушли с сайта / свернули браузер
  site_left: "Покинул сайт"
};

function eventLabel(key) {
  return EVENT_LABELS[key] || key;
}

// Подпись -> технический ключ. Если подпись неизвестна (старые строки
// могут хранить ключ как есть) — возвращаем её же
function eventKeyFromLabel(label) {
  if (String(label).indexOf(EVENT_LABELS.demo_view) === 0) return "demo_view";
  const found = Object.keys(EVENT_LABELS).find(function(key){ return EVENT_LABELS[key] === label; });
  return found || LEGACY_EVENT_LABELS[label] || label;
}

// Прежние названия событий — в уже записанных строках, цепочках и
// сводке они остаются, поэтому по-прежнему узнаются при подсчёте
// (В старых строках "Пишут свои данные" означало открытие формы, теперь это
// ввод данных — такие старые строки в воронке могут считаться как "начали".)
const LEGACY_EVENT_LABELS = {
  "Просмотр страницы": "pageview",
  "Открыли форму заявки": "inquiry_form_opened",
  "Начали заполнять заявку": "inquiry_started"
};

// В "Пути посетителя" есть шаг этого события (по новому или старому названию)?
function pathHasEvent_(path, key) {
  if (path.indexOf(EVENT_LABELS[key]) !== -1) return true;
  return Object.keys(LEGACY_EVENT_LABELS).some(function(old){
    return LEGACY_EVENT_LABELS[old] === key && path.indexOf(old) !== -1;
  });
}

// =======================
// СТРАНА ПОСЕТИТЕЛЯ — без IP и сторонних сервисов (GDPR): по часовому
// поясу браузера, а если он общий/неизвестен ("UTC") — по региону и
// языку браузера. Страна определяется в 3 шага, от точного к грубому, и
// НИКОГДА не остаётся пустой — для любого языка сайта:
//   1) часовой пояс браузера — самое точное. Таблица ниже — ПОЛНЫЙ
//      официальный список часовых поясов IANA (tzdata, zone.tab): 418
//      зон + 131 старое название, которое браузеры ещё отдают
//      (Asia/Calcutta, Europe/Kiev, …) = 549 названий, 247 стран;
//   2) регион/язык самого браузера ("de-AT" → Австрия, "cs" → Чехия) —
//      помечается "(по браузеру)";
//   3) язык, на котором смотрели сайт — помечается "(по языку)".
// ISO-код страны -> часовые пояса IANA через пробел
// =======================
const TZ_BY_COUNTRY = {
  AD: "Europe/Andorra",
  AE: "Asia/Dubai",
  AF: "Asia/Kabul",
  AG: "America/Antigua",
  AI: "America/Anguilla",
  AL: "Europe/Tirane",
  AM: "Asia/Yerevan",
  AO: "Africa/Luanda",
  AQ: "Antarctica/Casey Antarctica/Davis Antarctica/DumontDUrville Antarctica/Mawson Antarctica/McMurdo Antarctica/Palmer Antarctica/Rothera Antarctica/Syowa Antarctica/Troll Antarctica/Vostok",
  AR: "America/Argentina/Buenos_Aires America/Argentina/Catamarca America/Argentina/ComodRivadavia America/Argentina/Cordoba America/Argentina/Jujuy America/Argentina/La_Rioja America/Argentina/Mendoza America/Argentina/Rio_Gallegos America/Argentina/Salta America/Argentina/San_Juan America/Argentina/San_Luis America/Argentina/Tucuman America/Argentina/Ushuaia America/Buenos_Aires America/Catamarca America/Cordoba America/Jujuy America/Mendoza America/Rosario",
  AS: "Pacific/Pago_Pago Pacific/Samoa US/Samoa",
  AT: "Europe/Vienna",
  AU: "Antarctica/Macquarie Australia/ACT Australia/Adelaide Australia/Brisbane Australia/Broken_Hill Australia/Canberra Australia/Currie Australia/Darwin Australia/Eucla Australia/Hobart Australia/LHI Australia/Lindeman Australia/Lord_Howe Australia/Melbourne Australia/NSW Australia/North Australia/Perth Australia/Queensland Australia/South Australia/Sydney Australia/Tasmania Australia/Victoria Australia/West Australia/Yancowinna",
  AW: "America/Aruba",
  AX: "Europe/Mariehamn",
  AZ: "Asia/Baku",
  BA: "Europe/Sarajevo",
  BB: "America/Barbados",
  BD: "Asia/Dacca Asia/Dhaka",
  BE: "CET Europe/Brussels MET",
  BF: "Africa/Ouagadougou",
  BG: "Europe/Sofia",
  BH: "Asia/Bahrain",
  BI: "Africa/Bujumbura",
  BJ: "Africa/Porto-Novo",
  BL: "America/St_Barthelemy",
  BM: "Atlantic/Bermuda",
  BN: "Asia/Brunei",
  BO: "America/La_Paz",
  BQ: "America/Kralendijk",
  BR: "America/Araguaina America/Bahia America/Belem America/Boa_Vista America/Campo_Grande America/Cuiaba America/Eirunepe America/Fortaleza America/Maceio America/Manaus America/Noronha America/Porto_Acre America/Porto_Velho America/Recife America/Rio_Branco America/Santarem America/Sao_Paulo Brazil/Acre Brazil/DeNoronha Brazil/East Brazil/West",
  BS: "America/Nassau",
  BT: "Asia/Thimbu Asia/Thimphu",
  BW: "Africa/Gaborone",
  BY: "Europe/Minsk",
  BZ: "America/Belize",
  CA: "America/Atikokan America/Blanc-Sablon America/Cambridge_Bay America/Creston America/Dawson America/Dawson_Creek America/Edmonton America/Fort_Nelson America/Glace_Bay America/Goose_Bay America/Halifax America/Inuvik America/Iqaluit America/Moncton America/Montreal America/Nipigon America/Pangnirtung America/Rainy_River America/Rankin_Inlet America/Regina America/Resolute America/St_Johns America/Swift_Current America/Thunder_Bay America/Toronto America/Vancouver America/Whitehorse America/Winnipeg America/Yellowknife Canada/Atlantic Canada/Central Canada/Eastern Canada/Mountain Canada/Newfoundland Canada/Pacific Canada/Saskatchewan Canada/Yukon",
  CC: "Indian/Cocos",
  CD: "Africa/Kinshasa Africa/Lubumbashi",
  CF: "Africa/Bangui",
  CG: "Africa/Brazzaville",
  CH: "Europe/Zurich",
  CI: "Africa/Abidjan Africa/Timbuktu Iceland",
  CK: "Pacific/Rarotonga",
  CL: "America/Coyhaique America/Punta_Arenas America/Santiago Chile/Continental Chile/EasterIsland Pacific/Easter",
  CM: "Africa/Douala",
  CN: "Asia/Chongqing Asia/Chungking Asia/Harbin Asia/Kashgar Asia/Shanghai Asia/Urumqi PRC",
  CO: "America/Bogota",
  CR: "America/Costa_Rica",
  CU: "America/Havana Cuba",
  CV: "Atlantic/Cape_Verde",
  CW: "America/Curacao",
  CX: "Indian/Christmas",
  CY: "Asia/Famagusta Asia/Nicosia Europe/Nicosia",
  CZ: "Europe/Prague",
  DE: "Atlantic/Jan_Mayen Europe/Berlin Europe/Busingen",
  DJ: "Africa/Djibouti",
  DK: "Europe/Copenhagen",
  DM: "America/Dominica",
  DO: "America/Santo_Domingo",
  DZ: "Africa/Algiers",
  EC: "America/Guayaquil Pacific/Galapagos",
  EE: "Europe/Tallinn",
  EG: "Africa/Cairo Egypt",
  EH: "Africa/El_Aaiun",
  ER: "Africa/Asmara",
  ES: "Africa/Ceuta Atlantic/Canary Europe/Madrid",
  ET: "Africa/Addis_Ababa",
  FI: "Europe/Helsinki",
  FJ: "Pacific/Fiji",
  FK: "Atlantic/Stanley",
  FM: "Pacific/Chuuk Pacific/Kosrae Pacific/Pohnpei",
  FO: "Atlantic/Faeroe Atlantic/Faroe",
  FR: "Europe/Paris",
  GA: "Africa/Libreville",
  GB: "Europe/Belfast Europe/London GB GB-Eire",
  GD: "America/Grenada",
  GE: "Asia/Tbilisi",
  GF: "America/Cayenne",
  GG: "Europe/Guernsey",
  GH: "Africa/Accra",
  GI: "Europe/Gibraltar",
  GL: "America/Danmarkshavn America/Godthab America/Nuuk America/Scoresbysund America/Thule",
  GM: "Africa/Banjul",
  GN: "Africa/Conakry",
  GP: "America/Guadeloupe",
  GQ: "Africa/Malabo",
  GR: "EET Europe/Athens",
  GS: "Atlantic/South_Georgia",
  GT: "America/Guatemala",
  GU: "Pacific/Guam",
  GW: "Africa/Bissau",
  GY: "America/Guyana",
  HK: "Asia/Hong_Kong Hongkong",
  HN: "America/Tegucigalpa",
  HR: "Europe/Zagreb",
  HT: "America/Port-au-Prince",
  HU: "Europe/Budapest",
  ID: "Asia/Jakarta Asia/Jayapura Asia/Makassar Asia/Pontianak Asia/Ujung_Pandang",
  IE: "Eire Europe/Dublin",
  IL: "Asia/Jerusalem Asia/Tel_Aviv Israel",
  IM: "Europe/Isle_of_Man",
  IN: "Asia/Calcutta Asia/Kolkata",
  IO: "Indian/Chagos",
  IQ: "Asia/Baghdad",
  IR: "Asia/Tehran Iran",
  IS: "Atlantic/Reykjavik",
  IT: "Europe/Rome",
  JE: "Europe/Jersey",
  JM: "America/Jamaica Jamaica",
  JO: "Asia/Amman",
  JP: "Asia/Tokyo Japan",
  KE: "Africa/Asmera Africa/Nairobi",
  KG: "Asia/Bishkek",
  KH: "Asia/Phnom_Penh",
  KI: "Pacific/Enderbury Pacific/Kanton Pacific/Kiritimati Pacific/Tarawa",
  KM: "Indian/Comoro",
  KN: "America/St_Kitts",
  KP: "Asia/Pyongyang",
  KR: "Asia/Seoul ROK",
  KW: "Asia/Kuwait",
  KY: "America/Cayman",
  KZ: "Asia/Almaty Asia/Aqtau Asia/Aqtobe Asia/Atyrau Asia/Oral Asia/Qostanay Asia/Qyzylorda",
  LA: "Asia/Vientiane",
  LB: "Asia/Beirut",
  LC: "America/St_Lucia",
  LI: "Europe/Vaduz",
  LK: "Asia/Colombo",
  LR: "Africa/Monrovia",
  LS: "Africa/Maseru",
  LT: "Europe/Vilnius",
  LU: "Europe/Luxembourg",
  LV: "Europe/Riga",
  LY: "Africa/Tripoli Libya",
  MA: "Africa/Casablanca",
  MC: "Europe/Monaco",
  MD: "Europe/Chisinau Europe/Tiraspol",
  ME: "Europe/Podgorica",
  MF: "America/Marigot",
  MG: "Indian/Antananarivo",
  MH: "Kwajalein Pacific/Kwajalein Pacific/Majuro",
  MK: "Europe/Skopje",
  ML: "Africa/Bamako",
  MM: "Asia/Rangoon Asia/Yangon",
  MN: "Asia/Choibalsan Asia/Hovd Asia/Ulaanbaatar Asia/Ulan_Bator",
  MO: "Asia/Macao Asia/Macau",
  MP: "Pacific/Saipan",
  MQ: "America/Martinique",
  MR: "Africa/Nouakchott",
  MS: "America/Montserrat",
  MT: "Europe/Malta",
  MU: "Indian/Mauritius",
  MV: "Indian/Maldives",
  MW: "Africa/Blantyre",
  MX: "America/Bahia_Banderas America/Cancun America/Chihuahua America/Ciudad_Juarez America/Ensenada America/Hermosillo America/Matamoros America/Mazatlan America/Merida America/Mexico_City America/Monterrey America/Ojinaga America/Santa_Isabel America/Tijuana Mexico/BajaNorte Mexico/BajaSur Mexico/General",
  MY: "Asia/Kuala_Lumpur Asia/Kuching",
  MZ: "Africa/Maputo",
  NA: "Africa/Windhoek",
  NC: "Pacific/Noumea",
  NE: "Africa/Niamey",
  NF: "Pacific/Norfolk",
  NG: "Africa/Lagos",
  NI: "America/Managua",
  NL: "Europe/Amsterdam",
  NO: "Europe/Oslo",
  NP: "Asia/Kathmandu Asia/Katmandu",
  NR: "Pacific/Nauru",
  NU: "Pacific/Niue",
  NZ: "Antarctica/South_Pole NZ NZ-CHAT Pacific/Auckland Pacific/Chatham",
  OM: "Asia/Muscat",
  PA: "America/Coral_Harbour America/Panama EST",
  PE: "America/Lima",
  PF: "Pacific/Gambier Pacific/Marquesas Pacific/Tahiti",
  PG: "Pacific/Bougainville Pacific/Port_Moresby Pacific/Truk Pacific/Yap",
  PH: "Asia/Manila",
  PK: "Asia/Karachi",
  PL: "Europe/Warsaw Poland",
  PM: "America/Miquelon",
  PN: "Pacific/Pitcairn",
  PR: "America/Puerto_Rico America/Virgin",
  PS: "Asia/Gaza Asia/Hebron",
  PT: "Atlantic/Azores Atlantic/Madeira Europe/Lisbon Portugal WET",
  PW: "Pacific/Palau",
  PY: "America/Asuncion",
  QA: "Asia/Qatar",
  RE: "Indian/Reunion",
  RO: "Europe/Bucharest",
  RS: "Europe/Belgrade",
  RU: "Asia/Anadyr Asia/Barnaul Asia/Chita Asia/Irkutsk Asia/Kamchatka Asia/Khandyga Asia/Krasnoyarsk Asia/Magadan Asia/Novokuznetsk Asia/Novosibirsk Asia/Omsk Asia/Sakhalin Asia/Srednekolymsk Asia/Tomsk Asia/Ust-Nera Asia/Vladivostok Asia/Yakutsk Asia/Yekaterinburg Europe/Astrakhan Europe/Kaliningrad Europe/Kirov Europe/Moscow Europe/Samara Europe/Saratov Europe/Ulyanovsk Europe/Volgograd W-SU",
  RW: "Africa/Kigali",
  SA: "Asia/Riyadh",
  SB: "Pacific/Guadalcanal Pacific/Ponape",
  SC: "Indian/Mahe",
  SD: "Africa/Khartoum",
  SE: "Europe/Stockholm",
  SG: "Asia/Singapore Singapore",
  SH: "Atlantic/St_Helena",
  SI: "Europe/Ljubljana",
  SJ: "Arctic/Longyearbyen",
  SK: "Europe/Bratislava",
  SL: "Africa/Freetown",
  SM: "Europe/San_Marino",
  SN: "Africa/Dakar",
  SO: "Africa/Mogadishu",
  SR: "America/Paramaribo",
  SS: "Africa/Juba",
  ST: "Africa/Sao_Tome",
  SV: "America/El_Salvador",
  SX: "America/Lower_Princes",
  SY: "Asia/Damascus",
  SZ: "Africa/Mbabane",
  TC: "America/Grand_Turk",
  TD: "Africa/Ndjamena",
  TF: "Indian/Kerguelen",
  TG: "Africa/Lome",
  TH: "Asia/Bangkok",
  TJ: "Asia/Dushanbe",
  TK: "Pacific/Fakaofo",
  TL: "Asia/Dili",
  TM: "Asia/Ashgabat Asia/Ashkhabad",
  TN: "Africa/Tunis",
  TO: "Pacific/Tongatapu",
  TR: "Asia/Istanbul Europe/Istanbul Turkey",
  TT: "America/Port_of_Spain",
  TV: "Pacific/Funafuti",
  TW: "Asia/Taipei ROC",
  TZ: "Africa/Dar_es_Salaam",
  UA: "Europe/Kiev Europe/Kyiv Europe/Simferopol Europe/Uzhgorod Europe/Zaporozhye",
  UG: "Africa/Kampala",
  UM: "Pacific/Midway Pacific/Wake",
  US: "America/Adak America/Anchorage America/Atka America/Boise America/Chicago America/Denver America/Detroit America/Fort_Wayne America/Indiana/Indianapolis America/Indiana/Knox America/Indiana/Marengo America/Indiana/Petersburg America/Indiana/Tell_City America/Indiana/Vevay America/Indiana/Vincennes America/Indiana/Winamac America/Indianapolis America/Juneau America/Kentucky/Louisville America/Kentucky/Monticello America/Knox_IN America/Los_Angeles America/Louisville America/Menominee America/Metlakatla America/New_York America/Nome America/North_Dakota/Beulah America/North_Dakota/Center America/North_Dakota/New_Salem America/Phoenix America/Shiprock America/Sitka America/Yakutat HST MST Navajo Pacific/Honolulu Pacific/Johnston US/Alaska US/Aleutian US/Arizona US/Central US/East-Indiana US/Eastern US/Hawaii US/Indiana-Starke US/Michigan US/Mountain US/Pacific",
  UY: "America/Montevideo",
  UZ: "Asia/Samarkand Asia/Tashkent",
  VA: "Europe/Vatican",
  VC: "America/St_Vincent",
  VE: "America/Caracas",
  VG: "America/Tortola",
  VI: "America/St_Thomas",
  VN: "Asia/Ho_Chi_Minh Asia/Saigon",
  VU: "Pacific/Efate",
  WF: "Pacific/Wallis",
  WS: "Pacific/Apia",
  YE: "Asia/Aden",
  YT: "Indian/Mayotte",
  ZA: "Africa/Johannesburg",
  ZM: "Africa/Lusaka",
  ZW: "Africa/Harare",
};

const COUNTRY_NAMES_RU = {
  AD: "Андорра", AE: "ОАЭ", AF: "Афганистан", AG: "Антигуа и Барбуда",
  AI: "Ангилья", AL: "Албания", AM: "Армения", AO: "Ангола",
  AQ: "Антарктида", AR: "Аргентина", AS: "Американское Самоа", AT: "Австрия",
  AU: "Австралия", AW: "Аруба", AX: "Аландские о-ва", AZ: "Азербайджан",
  BA: "Босния и Герцеговина", BB: "Барбадос", BD: "Бангладеш", BE: "Бельгия",
  BF: "Буркина-Фасо", BG: "Болгария", BH: "Бахрейн", BI: "Бурунди",
  BJ: "Бенин", BL: "Сен-Бартелеми", BM: "Бермудские о-ва", BN: "Бруней",
  BO: "Боливия", BQ: "Бонэйр, Синт-Эстатиус и Саба", BR: "Бразилия", BS: "Багамы",
  BT: "Бутан", BV: "о-в Буве", BW: "Ботсвана", BY: "Беларусь",
  BZ: "Белиз", CA: "Канада", CC: "Кокосовые о-ва", CD: "Конго - Киншаса",
  CF: "Центрально-Африканская Республика", CG: "Конго - Браззавиль", CH: "Швейцария", CI: "Кот-д’Ивуар",
  CK: "о-ва Кука", CL: "Чили", CM: "Камерун", CN: "Китай",
  CO: "Колумбия", CR: "Коста-Рика", CU: "Куба", CV: "Кабо-Верде",
  CW: "Кюрасао", CX: "о-в Рождества", CY: "Кипр", CZ: "Чехия",
  DE: "Германия", DJ: "Джибути", DK: "Дания", DM: "Доминика",
  DO: "Доминиканская Республика", DZ: "Алжир", EC: "Эквадор", EE: "Эстония",
  EG: "Египет", EH: "Западная Сахара", ER: "Эритрея", ES: "Испания",
  ET: "Эфиопия", FI: "Финляндия", FJ: "Фиджи", FK: "Фолклендские о-ва",
  FM: "Федеративные Штаты Микронезии", FO: "Фарерские о-ва", FR: "Франция", GA: "Габон",
  GB: "Великобритания", GD: "Гренада", GE: "Грузия", GF: "Французская Гвиана",
  GG: "Гернси", GH: "Гана", GI: "Гибралтар", GL: "Гренландия",
  GM: "Гамбия", GN: "Гвинея", GP: "Гваделупа", GQ: "Экваториальная Гвинея",
  GR: "Греция", GS: "Южная Георгия и Южные Сандвичевы о-ва", GT: "Гватемала", GU: "Гуам",
  GW: "Гвинея-Бисау", GY: "Гайана", HK: "Гонконг", HM: "о-ва Херд и Макдональд",
  HN: "Гондурас", HR: "Хорватия", HT: "Гаити", HU: "Венгрия",
  ID: "Индонезия", IE: "Ирландия", IL: "Израиль", IM: "О-в Мэн",
  IN: "Индия", IO: "Британская территория в Индийском океане", IQ: "Ирак", IR: "Иран",
  IS: "Исландия", IT: "Италия", JE: "Джерси", JM: "Ямайка",
  JO: "Иордания", JP: "Япония", KE: "Кения", KG: "Киргизия",
  KH: "Камбоджа", KI: "Кирибати", KM: "Коморы", KN: "Сент-Китс и Невис",
  KP: "Северная Корея", KR: "Южная Корея", KW: "Кувейт", KY: "о-ва Кайман",
  KZ: "Казахстан", LA: "Лаос", LB: "Ливан", LC: "Сент-Люсия",
  LI: "Лихтенштейн", LK: "Шри-Ланка", LR: "Либерия", LS: "Лесото",
  LT: "Литва", LU: "Люксембург", LV: "Латвия", LY: "Ливия",
  MA: "Марокко", MC: "Монако", MD: "Молдова", ME: "Черногория",
  MF: "Сен-Мартен", MG: "Мадагаскар", MH: "Маршалловы о-ва", MK: "Северная Македония",
  ML: "Мали", MM: "Мьянма", MN: "Монголия", MO: "Макао",
  MP: "Северные Марианские о-ва", MQ: "Мартиника", MR: "Мавритания", MS: "Монтсеррат",
  MT: "Мальта", MU: "Маврикий", MV: "Мальдивы", MW: "Малави",
  MX: "Мексика", MY: "Малайзия", MZ: "Мозамбик", NA: "Намибия",
  NC: "Новая Каледония", NE: "Нигер", NF: "о-в Норфолк", NG: "Нигерия",
  NI: "Никарагуа", NL: "Нидерланды", NO: "Норвегия", NP: "Непал",
  NR: "Науру", NU: "Ниуэ", NZ: "Новая Зеландия", OM: "Оман",
  PA: "Панама", PE: "Перу", PF: "Французская Полинезия", PG: "Папуа — Новая Гвинея",
  PH: "Филиппины", PK: "Пакистан", PL: "Польша", PM: "Сен-Пьер и Микелон",
  PN: "о-ва Питкэрн", PR: "Пуэрто-Рико", PS: "Палестина", PT: "Португалия",
  PW: "Палау", PY: "Парагвай", QA: "Катар", RE: "Реюньон",
  RO: "Румыния", RS: "Сербия", RU: "Россия", RW: "Руанда",
  SA: "Саудовская Аравия", SB: "Соломоновы о-ва", SC: "Сейшельские о-ва", SD: "Судан",
  SE: "Швеция", SG: "Сингапур", SH: "о-в Св. Елены", SI: "Словения",
  SJ: "Шпицберген и Ян-Майен", SK: "Словакия", SL: "Сьерра-Леоне", SM: "Сан-Марино",
  SN: "Сенегал", SO: "Сомали", SR: "Суринам", SS: "Южный Судан",
  ST: "Сан-Томе и Принсипи", SV: "Сальвадор", SX: "Синт-Мартен", SY: "Сирия",
  SZ: "Эсватини", TC: "Тёркс и Кайкос", TD: "Чад", TF: "Французские Южные территории",
  TG: "Того", TH: "Таиланд", TJ: "Таджикистан", TK: "Токелау",
  TL: "Восточный Тимор", TM: "Туркменистан", TN: "Тунис", TO: "Тонга",
  TR: "Турция", TT: "Тринидад и Тобаго", TV: "Тувалу", TW: "Тайвань",
  TZ: "Танзания", UA: "Украина", UG: "Уганда", UM: "Внешние малые о-ва (США)",
  US: "США", UY: "Уругвай", UZ: "Узбекистан", VA: "Ватикан",
  VC: "Сент-Винсент и Гренадины", VE: "Венесуэла", VG: "Виргинские о-ва (Великобритания)", VI: "Виргинские о-ва (США)",
  VN: "Вьетнам", VU: "Вануату", WF: "Уоллис и Футуна", WS: "Самоа",
  YE: "Йемен", YT: "Майотта", ZA: "ЮАР", ZM: "Замбия",
  ZW: "Зимбабве",
  XK: "Косово"
};

// Язык браузера без региона -> страна (грубо, только когда нет региона)
const BROWSER_LANG_COUNTRY = {
  pl: "PL", fr: "FR", it: "IT", es: "ES", nl: "NL", cs: "CZ", sk: "SK",
  uk: "UA", be: "BY", lt: "LT", lv: "LV", et: "EE", hu: "HU", ro: "RO",
  bg: "BG", hr: "HR", sl: "SI", sr: "RS", el: "GR", pt: "PT", da: "DK",
  sv: "SE", fi: "FI", nb: "NO", no: "NO", tr: "TR", ka: "GE", hy: "AM"
};

const LANG_COUNTRY_FALLBACK = {
  pl: "Польша (по языку)",
  de: "Германия/Австрия/Швейцария (по языку)",
  ru: "Россия/СНГ (по языку)",
  fr: "Франция/франкоязычные страны (по языку)",
  it: "Италия (по языку)",
  es: "Испания/испаноязычные страны (по языку)",
  en: "Англоязычный регион (по языку)"
};

// Название зоны (и старой, и новой) -> ISO-код страны; "" если зона не
// привязана к стране (UTC, Etc/GMT+1, …)
let TZ_LOOKUP_ = null;
function tzCountryIso_(timezone) {
  const name = String(timezone || "").trim();
  if (!name) return "";

  if (!TZ_LOOKUP_) {
    TZ_LOOKUP_ = {};
    Object.keys(TZ_BY_COUNTRY).forEach(function(iso){
      TZ_BY_COUNTRY[iso].split(" ").forEach(function(zone){ TZ_LOOKUP_[zone] = iso; });
    });
  }

  return TZ_LOOKUP_[name] || "";
}

function guessCountry(timezone, browserLang, siteLang) {
  const iso = tzCountryIso_(timezone);
  if (iso) return COUNTRY_NAMES_RU[iso] || iso;

  const lang = String(browserLang || "");
  let region = (lang.match(/[-_]([A-Za-z]{2})(?:[-_]|$)/) || [])[1];
  region = region ? region.toUpperCase() : "";
  if (region === "UK") region = "GB";
  if (region && COUNTRY_NAMES_RU[region]) return COUNTRY_NAMES_RU[region] + " (по браузеру)";

  const byLang = BROWSER_LANG_COUNTRY[lang.split(/[-_]/)[0].toLowerCase()];
  if (byLang) return COUNTRY_NAMES_RU[byLang] + " (по браузеру)";

  return LANG_COUNTRY_FALLBACK[String(siteLang || "")] || "Не определено";
}

// Убирает пометку "(по браузеру)"/"(по языку)" — чтобы на Дашборде
// "Польша" и "Польша (по браузеру)" считались одной страной.
function countryKey(label) {
  return String(label || "Не определено").replace(/\s*\(по [^)]*\)\s*$/, "") || "Не определено";
}

// Один раз заново определяет "Страну" у строк Visits, где она пустая
// или была слабой догадкой ("по языку", "Не определено") — теперь, с
// полной таблицей часовых поясов, многие из них определятся точно.
// Точные ответы не трогаем.
function backfillVisitCountries(sheet) {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty("VISITS_COUNTRY_BACKFILL_V3") === "done") return;

  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const rows = sheet.getRange(2, 1, lastRow - 1, VISITS_HEADERS.length).getValues();
    const countries = rows.map(function(r){
      const current = String(r[VCOL.country] || "").trim();
      if (current && !/\(по |Не определено/.test(current)) return [current];
      return [guessCountry(r[VCOL.timezone], r[VCOL.browserLang], r[VCOL.siteLang])];
    });
    sheet.getRange(2, VCOL.country + 1, countries.length, 1).setValues(countries);
  }

  props.setProperty("VISITS_COUNTRY_BACKFILL_V3", "done");
}

// Время визита у самого посетителя (по его часовому поясу)
function visitorLocalTime(date, timezone) {
  try {
    return Utilities.formatDate(date, String(timezone || "").trim(), "dd.MM.yyyy HH:mm");
  } catch (e) {
    return "";
  }
}

// "de-DE" / "de_DE" -> "de"; пустое -> "unknown"
function normalizeLangCode(value) {
  const s = String(value || "").toLowerCase().trim();
  if (!s) return "unknown";
  return s.split("-")[0].split("_")[0];
}

function getOrCreateVisitsSheet(force) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(VISITS_SHEET_NAME);

  // Заголовки и служебные ячейки проверяем не на каждое событие, а раз в 6 часов (и при ручном запуске setupVisitsSheet) —
  // иначе каждый визит тратит время на лишние чтения листа, и строка обновляется с задержкой
  const cache = CacheService.getScriptCache();
  if (!force && sheet && cache.get("visits:ready:v7")) return sheet;

  if (!sheet) {
    sheet = ss.insertSheet(VISITS_SHEET_NAME);
  }

  // Заголовки обновляются, только если что-то изменилось (так лишний раз
  // не пишем в Таблицу на каждое событие); новые столбцы — в конец,
  // существующие данные не трогаем.
  const hasAny = sheet.getLastRow() > 0;

  // Один раз вставляем столбец "Смотрели примеры" сразу после "Событие":
  // существующие данные сдвигаются вправо вместе со столбцами
  if (hasAny && String(sheet.getRange(1, VCOL.demos + 1).getValue()) !== DEMOS_HEADER) {
    sheet.insertColumnAfter(VCOL.event + 1);
  }

  // Один раз вставляем столбец "Играли в игру" сразу после "Смотрели примеры":
  // существующие данные сдвигаются вправо вместе со столбцами
  if (hasAny && String(sheet.getRange(1, VCOL.game + 1).getValue()) !== GAME_HEADER) {
    sheet.insertColumnAfter(VCOL.demos + 1);
  }

  // Один раз вставляем столбец "Просмотр видео" после "Язык браузера":
  // существующие данные и галочки сдвигаются вправо вместе со столбцами
  if (hasAny && String(sheet.getRange(1, VCOL.video + 1).getValue()) !== VIDEO_HEADER) {
    sheet.insertColumnAfter(VCOL.browserLang + 1);
  }

  // Один раз вставляем столбец "Отзыв" после "Просмотр видео" (статус отзыва, оставленного с этого устройства)
  if (hasAny && String(sheet.getRange(1, VCOL.review + 1).getValue()) !== REVIEW_HEADER) {
    sheet.insertColumnAfter(VCOL.video + 1);
  }

  const current = hasAny
    ? sheet.getRange(1, 1, 1, VISITS_HEADERS.length).getValues()[0]
    : [];
  const changed = VISITS_HEADERS.some(function(title, i){ return String(current[i] || "") !== title; });

  if (changed) {
    sheet.getRange(1, 1, 1, VISITS_HEADERS.length).setValues([VISITS_HEADERS]).setFontWeight("bold");
    sheet.setFrozenRows(1);

    // Столбец "Страна" выделен цветом, чтобы его было сразу видно
    sheet.getRange(1, VCOL.country + 1).setBackground("#1baf7a").setFontColor("#ffffff");
    sheet.setColumnWidth(1, 190);
    sheet.setColumnWidth(VCOL.event + 1, 190);
    sheet.setColumnWidth(VCOL.demos + 1, 260);
    sheet.setColumnWidth(VCOL.game + 1, 230);
    sheet.setColumnWidth(VCOL.video + 1, 300);
    sheet.setColumnWidth(VCOL.review + 1, 150);
    sheet.setColumnWidth(VCOL.raw + 1, 280);
    sheet.setColumnWidth(VCOL.timezone + 1, 170);
    sheet.setColumnWidth(VCOL.country + 1, 200);
    sheet.setColumnWidth(VCOL.path + 1, 420);
    sheet.setColumnWidth(VCOL.langs + 1, 100);
    sheet.setColumnWidth(VCOL.last + 1, 150);
  }

  backfillVisitCountries(sheet);
  ensureVisitsControls_(sheet);

  // Столбец A: всегда текст вида «12.11.2026 17:45» (Таблица не превращает его в дату) и всё по правому краю
  const colA = sheet.getRange(1, 1, sheet.getMaxRows(), 1);
  colA.setNumberFormat("@");
  colA.setHorizontalAlignment("right");

  try { cache.put("visits:ready:v7", "1", 21600); } catch (e) { /* без кэша — проверяем при каждом обращении */ }

  return sheet;
}

// Ручной запуск (выбрать функцию в редакторе → Выполнить): приводит лист
// Visits к актуальным столбцам сразу, без ожидания нового посетителя
function setupVisitsSheet() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getOrCreateVisitsSheet(true);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

// Домен источника перехода допускается только в виде обычного имени хоста (с портом, если есть), начинающегося с буквы,
// цифры или "[" (IPv6); дальше — буквы, цифры, точка, дефис, подчёркивание, двоеточие, скобки. Всё остальное — "Другое".
// Пусто -> "Прямой заход" (как раньше).
function safeDomain_(domain) {
  const s = String(domain === undefined || domain === null ? "" : domain).trim();
  if (!s) return "Прямой заход";
  if (s === "Прямой заход") return s;
  return /^[A-Za-z0-9\[][A-Za-z0-9._:\-\[\]]{0,99}$/.test(s) ? s : "Другое";   // первый символ — буква, цифра или "[": значение на - . _ : не пройдёт
}

function extractDomain(url) {
  const str = String(url || "").trim();
  if (!str) return "Прямой заход";
  try {
    const host = str.replace(/^https?:\/\//i, "").split("/")[0];
    return host || "Прямой заход";
  } catch (e) {
    return "Прямой заход";
  }
}

// =======================
// ЗАПИСЬ ВИЗИТА — как на сайте Arduino/ESP32:
//  1. Роботы не записываются.
//  2. Один посетитель = одна строка. ID визита создаёт сайт (случайный,
//     живёт, пока открыта вкладка). Первое событие создаёт строку, все
//     следующие ОБНОВЛЯЮТ её:
//       "Событие"            — последнее действие ("Смена языка", …)
//       "Путь посетителя"    — вся цепочка: Просмотр страницы → … → …
//       "Языки"              — языки сайта, которые он видел (en, ru, …)
//       "Язык сайта"         — текущий язык
//       "Последнее действие" — время последнего события
//  3. Длинные поля (User-Agent, referrer, страница) обрезаются.
//  4. Когда подробных строк больше VISITS_MAX_ROWS, старые (старше
//     VISITS_KEEP_DAYS дней) сами сворачиваются в сводный лист
//     "VisitsArchive" — цифры в статистике не меняются.
//  5. Дашборд пересобирается не на каждое событие, а не чаще раза в
//     DASHBOARD_REFRESH_SECONDS.
// =======================
const VISITS_KEEP_DAYS = 45;
const VISITS_MAX_ROWS = 1500;
const DASHBOARD_REFRESH_SECONDS = 120;

// Сырая дата визита для статистики: у новых строк она в последнем столбце (столбец B теперь текст
// «Вход/Kiev - вход 16:30» → «Вход/Kiev - выход 16:35»), у старых — по-прежнему в B. Диагностика даты не имеет
function rawDateOf_(row) {
  const a = row[VCOL.raw];
  if (Object.prototype.toString.call(a) === "[object Date]") return a;
  const b = row[VCOL.rawKeep];
  return Object.prototype.toString.call(b) === "[object Date]" ? b : null;
}

// "Europe/Kiev" -> "Kiev", "America/New_York" -> "New York"; неизвестный пояс -> "?"
function cityOfTz_(tz) {
  const s = String(tz || "").trim();
  if (!s) return "?";
  return s.split("/").pop().replace(/_/g, " ");
}

// Город в «1/Вход/Город»: из часового пояса браузера. Некоторые браузеры (Chrome с нераспознанным поясом, режимы приватности)
// отдают «Etc/Unknown», «UTC» или пусто — тогда вместо «Unknown» пишем страну по языку браузера / сайта (или «?»)
function cityOfData_(data) {
  const city = cityOfTz_(data && data.timezone);
  if (city !== "?" && !/^(unknown|utc|gmt|undefined|null|universal|zulu|uct)$/i.test(city) && !/^(etc|gmt)\//i.test(String(data.timezone))) return city;
  const country = countryKey(guessCountry(data && data.timezone, data && data.browserLang, data && data.siteLang));
  return country && country !== "Не определено" ? country : "?";
}

// "12.11.2026 16:30" -> "16:30"
function timeOnly_(text) {
  return String(text || "").split(" ").pop();
}

// Заход с компьютера владельца: страница открыта с 127.0.0.1 / localhost
function isLocalDiagnostic_(data) {
  return !!data.diagnostic && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(String(data.pageUrl || ""));
}

// ---------- 🟢 «сейчас на сайте» ----------
// В «Событии» после подписи стоит 🟢, пока посетитель на сайте (так видно, сколько человек смотрят сайт прямо сейчас).
// Открытая вкладка раз в минуту шлёт «heartbeat»; время последнего сигнала — в кэше скрипта (ключ on:<ID визита>).
// «Покинул сайт» снимает 🟢 сразу; если сигналов нет больше ONLINE_TIMEOUT_SEC (закрыли без сигнала, пропал интернет) —
// 🟢 снимает updateOnlineMarks (запускается раз в минуту триггером: один раз выполните setupOnlineTrigger)
// Значок «на сайте» — символ ● (есть в любом шрифте), которому ячейка красит ТОЛЬКО этот символ в зелёный (paintOnline_).
// Эмодзи 🟢 и квадраты 🟩 (Unicode 12) на части телефонов (старый Android) рисуются пустым квадратиком, а ● — всегда.
// Старые 🟢 / 💚 / 🟩 в уже записанных строках распознаются и заменяются.
const ONLINE_ICON = "🔵";   // синий шар, как глобус 🌐 в строке ДИАГНОСТИКА (рисуется на любом телефоне)
const ONLINE_COLOR = "#00c853";
const ONLINE_ROW_HEIGHT = 21;   // высота строки листа Visits (как при создании строки)
const ONLINE_SIZE = 16;   // размер значка ● (обычный текст — 10): крупный шарик, как 🌐
const ONLINE_MARK = " " + ONLINE_ICON;
function hasOnline_(s) { return /🟢|💚|🟩|●|🔵|🔴/.test(String(s || "")); }
// Красит в зелёный последний символ ● в ячейке; text — то, что только что записано в ячейку (ошибка краски запись не ломает)
function paintOnline_(cell, text) {
  try {
    const t = String(text || "");
    if (!/●\s*$/.test(t)) return;
    const i = t.lastIndexOf(ONLINE_ICON);
    const green = SpreadsheetApp.newTextStyle().setForegroundColor(ONLINE_COLOR).setFontSize(ONLINE_SIZE).setBold(true).build();
    cell.setRichTextValue(SpreadsheetApp.newRichTextValue().setText(t).setTextStyle(i, i + 1, green).build());
    cell.getSheet().setRowHeight(cell.getRow(), ONLINE_ROW_HEIGHT);   // крупный шарик не раздвигает строку
  } catch (e) { console.error("paintOnline_: " + e); }
}
const ONLINE_TIMEOUT_SEC = 120;

function stripOnline_(s) {
  return String(s || "").replace(/\s*(?:🟢|💚|🟩|●|🔵|🔴)\s*$/, "");
}

function markSeen_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return;
  try { CacheService.getScriptCache().put("on:" + id, "1", ONLINE_TIMEOUT_SEC); } catch (e) {}
}

function forgetSeen_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return;
  try { CacheService.getScriptCache().remove("on:" + id); } catch (e) {}
}

// Снимает 🟢 у всех, от кого больше ONLINE_TIMEOUT_SEC не было сигнала (вызывается триггером раз в минуту)
function updateOnlineMarks() {
  const lk = acquireVisitsLock_();   // строки не должны переезжать, пока идёт обход
  try { updateOnlineMarksLocked_(); } finally { releaseVisitsLock_(lk); }
}

// Таблица сама превращает «01.01.2027 9:12» в дату. getValue() тогда отдаёт Date, а String(Date) кончается словами «…стандартное время)»:
// в «Вход / выход» и «Событии» попадало «выход время)». Приводим дату обратно к виду «дд.мм.гггг чч:мм» (в часовом поясе таблицы)
function cellDateText_(v, sheet) {
  if (Object.prototype.toString.call(v) === "[object Date]") {
    if (isNaN(v.getTime())) return "";
    let tz = APP_TIMEZONE;
    try { tz = sheet.getParent().getSpreadsheetTimeZone() || APP_TIMEZONE; } catch (e) {}
    return Utilities.formatDate(v, tz, "dd.MM.yyyy HH:mm");
  }
  return String(v || "").trim();
}

// Разовая починка уже записанных строк: вместо «время)» ставит время из «Последнего действия» (или «Даты/времени»).
// Запустить один раз вручную: выбрать fixBrokenTimes в Apps Script и нажать «Выполнить»
function fixBrokenTimes() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
  const last = sheet ? sheet.getLastRow() : 0;
  if (last < 2) return 0;
  const n = last - 1, w = VCOL.last + 1;
  const vals = sheet.getRange(2, 1, n, w).getValues();
  let fixed = 0;
  for (let i = 0; i < n; i++) {
    const b = String(vals[i][VCOL.raw] || ""), c = String(vals[i][VCOL.event] || "");
    if (b.indexOf("время)") === -1 && c.indexOf("время)") === -1) continue;
    const src = cellDateText_(vals[i][VCOL.last], sheet) || cellDateText_(vals[i][VCOL.time], sheet);
    const m = src.match(/(\d{1,2}:\d{2})\s*$/);
    if (!m) continue;
    if (b.indexOf("время)") !== -1) sheet.getRange(i + 2, VCOL.raw + 1).setValue(b.replace("время)", m[1]));
    if (c.indexOf("время)") !== -1) sheet.getRange(i + 2, VCOL.event + 1).setValue(c.replace("время)", m[1]));
    fixed++;
  }
  return fixed;
}

// Посетитель ушёл, а «Покинул сайт» не пришёл (закрыл вкладку на телефоне, пропал интернет): сигналов нет дольше ONLINE_TIMEOUT_SEC —
// пишем «Покинул сайт – время последнего сигнала «сколько смотрел»» сами. Возвращает true, если записали
function markLeftByTimeout_(sheet, row, id, label, bText) {
  try {
    if (!id || isLeftText_(label) || bText.indexOf("ДИАГНОСТИКА") === 0 || label.indexOf("Перешёл") === 0) return false;
    const lastText = cellDateText_(sheet.getRange(row, VCOL.last + 1).getValue(), sheet);
    if (!/\d{1,2}:\d{2}/.test(lastText)) return false;
    const leftAt = timeOnly_(lastText);
    let watched = "";
    try {
      const st = Number(cgs_("st:" + id));
      const d = Utilities.parseDate(lastText, APP_TIMEZONE, "dd.MM.yyyy HH:mm");
      if (st && hasViewing_(id)) watched = " «" + fmtWatch_(Math.max(0, d.getTime() - st)) + "»";
    } catch (e) {}
    const gotPf = pfHistText_(id);
    sheet.getRange(row, VCOL.event + 1).setValue("Покинул сайт – " + leftAt + watched + gotPf + (cgs_("ok:" + id) ? " ✅" : ""));
    setLeftInB_(sheet, row, lastText);
    return true;
  } catch (e) { console.error("markLeftByTimeout_: " + e); return false; }
}

function updateOnlineMarksLocked_() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
  if (!sheet) return;
  const last = sheet.getLastRow();
  if (last < 2) return;
  syncVisitReviews_();                           // «Отзыв» в Visits = «Статус» в листе «Отзывы сайта»
  sweepPfAbandoned_(sheet, last);                // ДИАГНОСТИКА: с портфолио давно ушли — «Покинул 💼 …»
  // читаем со столбца B (там у ДИАГНОСТИКИ тоже стоит 🟢 — на телефоне виден только он) до столбца с ID визита
  const width = VCOL.id - VCOL.raw + 1;
  const rows = sheet.getRange(2, VCOL.raw + 1, last - 1, width).getValues();
  const online = [];
  rows.forEach(function(r, i){
    const bText = String(r[0]), eText = String(r[VCOL.event - VCOL.raw]);
    if (hasOnline_(eText) || hasOnline_(bText)) {
      online.push({ row: i + 2, label: eText, b: bText, id: String(r[width - 1] || "").trim() });
    }
  });
  if (!online.length) return;
  let alive = {};
  try {
    const keys = online.filter(function(o){ return o.id; }).map(function(o){ return "on:" + o.id; });
    for (let i = 0; i < keys.length; i += 100) Object.assign(alive, CacheService.getScriptCache().getAll(keys.slice(i, i + 100)));
  } catch (e) { return; }                 // кэш недоступен — лучше ничего не снимать, чем снять у всех
  online.forEach(function(o){
    if (!o.id || !alive["on:" + o.id]) {
      if (markLeftByTimeout_(sheet, o.row, o.id, o.label, o.b)) return;
      if (hasOnline_(o.label)) sheet.getRange(o.row, VCOL.event + 1).setValue(stripOnline_(o.label));
      if (hasOnline_(o.b)) sheet.getRange(o.row, VCOL.raw + 1).setValue(stripOnline_(o.b));
    } else {
      // ещё на сайте, но в ячейке прежний зелёный значок (🟢 / ● / 💚 / 🟩) — меняем на синий шар
      if (/🟢|💚|🟩|●/.test(o.label)) sheet.getRange(o.row, VCOL.event + 1).setValue(stripOnline_(o.label) + ONLINE_MARK);
      if (/🟢|💚|🟩|●/.test(o.b)) sheet.getRange(o.row, VCOL.raw + 1).setValue(stripOnline_(o.b) + ONLINE_MARK);
    }
  });
  SpreadsheetApp.flush();
}

// Не чаще раза в минуту: снимает устаревшие 🟢 (ошибки никогда не мешают записи визита)
function sweepOnlineThrottled_() {
  try {
    const cache = CacheService.getScriptCache();
    if (cache.get("sweep_on")) return;
    cache.put("sweep_on", "1", 60);
    updateOnlineMarks();
  } catch (e) {
    console.error("sweepOnlineThrottled_: " + e);
  }
}

// Один раз запустить вручную (в редакторе: выбрать setupOnlineTrigger → «Выполнить», разрешить доступ):
// ставит триггер «updateOnlineMarks раз в минуту». Повторный запуск не создаёт второй триггер
function setupOnlineTrigger() {
  ScriptApp.getProjectTriggers().forEach(function(t){
    if (t.getHandlerFunction() === "updateOnlineMarks") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("updateOnlineMarks").timeBased().everyMinutes(1).create();
}

// ДИАГНОСТИКА: с какого редактора владелец — 🌐 главный сайт (127.0.0.1:5500), 💼 портфолио WEBWORKS (127.0.0.1:5501)
function diagMark_(data) {
  return siteKind_(data) === "pf" ? " 💼" : " 🌐";
}

// Какой сайт прислал сигнал: "pf" — портфолио (vpauk81.github.io/WEBWORKS или локально :5501), "main" — главный сайт
function siteKind_(data) {
  const url = String((data && data.pageUrl) || "");
  if (data && data.event === "demo_view") return "pf";   // открыли пример (работа из портфолио / netlify) — это «💼», с какого бы сайта ни кликнули
  if (/github\.io\/WEBWORKS/i.test(url) || /:5501(\/|$)/.test(url)) return "pf";
  if (/:5500(\/|$)/.test(url) || /webworks-studio\.com/i.test(url)) return "main";
  return data && data.site === "main" ? "main" : "pf";
}

// Запоминаем время и сайт последнего события визита (не heartbeat), чтобы отличить переход между сайтами от выхода
const LEFT_GRACE_MS = 6000;
function markActive_(visitId, data) {
  const id = String(visitId || "").trim();
  if (!id) return;
  try { CacheService.getScriptCache().put("act:" + id, Date.now() + "|" + siteKind_(data), 300); } catch (e) {}
}
// «Выход» устарел, если после него (пока мы ждали) пришло любое новое событие визита — вернулись на вкладку, обновили страницу —
// или незадолго до него пришло событие с ДРУГОГО сайта (переход главный сайт ↔ портфолио)
function movedToOtherSite_(visitId, leftKind, leftAt) {
  const id = String(visitId || "").trim();
  if (!id) return false;
  try {
    const parts = String(CacheService.getScriptCache().get("act:" + id) || "").split("|");
    const ts = Number(parts[0]);
    if (!ts) return false;
    return ts > leftAt || (ts >= leftAt - 8000 && !!parts[1] && parts[1] !== leftKind);
  } catch (e) { return false; }
}

// «Сколько смотрел сайт»: время начала просмотра (ДИАГНОСТИКА) хранится в кэше скрипта до 6 часов
function setWatchStart_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return;
  try { CacheService.getScriptCache().put("st:" + id, String(Date.now()), 21600); } catch (e) {}
}
function watchMs_(visitId) {
  const id = String(visitId || "").trim();
  try {
    const cache = CacheService.getScriptCache();
    const t = Number(cache.get("st:" + id));
    if (t) return Math.max(0, Date.now() - t);
    setWatchStart_(id);                                   // начала не нашли — считаем с этого момента
  } catch (e) {}
  return 0;
}
// «Сайт уже показан» (заставка с выбором языка и приветствием прошла): отметка на 6 часов. Пока её нет — в «Событии» «Я здесь 🔵»,
// когда есть — «Смотрит сайт 03:25 🔵»
function setViewing_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return;
  try { CacheService.getScriptCache().put("vw:" + id, "1", 21600); } catch (e) {}
}
function clearViewing_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return;
  try { CacheService.getScriptCache().remove("vw:" + id); } catch (e) {}
}
function hasViewing_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return false;
  try { return !!CacheService.getScriptCache().get("vw:" + id); } catch (e) { return false; }
}
// Ввод данных в форму (ДИАГНОСТИКА): время последнего ввода; «Пишут свои данные» возвращается в «Смотрит сайт», когда ввод прекратился
const TYPING_STALE_MS = 15000;
function setTypingStamp_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return;
  try { CacheService.getScriptCache().put("ty:" + id, String(Date.now()), 600); } catch (e) {}
}
function typingStale_(visitId) {
  const id = String(visitId || "").trim();
  try {
    const t = Number(CacheService.getScriptCache().get("ty:" + id));
    return !t || Date.now() - t > TYPING_STALE_MS;
  } catch (e) { return true; }
}

// ДИАГНОСТИКА и портфолио (💼). Пока вы на портфолио (любая его страница, примеры, даже netlify-сайт — это одна вкладка/цепочка вкладок):
// «Событие» «Перешёл 💼 – 21:29». Закрыли или свернули страницу портфолио — запись остаётся, а в историю пишется «💼 – 21:35 «00:08»»
// (время ухода и сколько пробыли на портфолио). Вернулись на главный — «Смотрит сайт 🔵 💼 – 21:35 «00:08»». Совсем ушли —
// «Покинул сайт – 21:58 «02:35» 💼 – 21:35 «00:08»» (время на главном сайте и визиты на портфолио)
function isLeftText_(s) { return String(s || "").indexOf("Покинул") === 0; }
function cgs_(k) { try { return CacheService.getScriptCache().get(k); } catch (e) { return null; } }
function cps_(k, v) { try { CacheService.getScriptCache().put(k, String(v), 21600); } catch (e) {} }
function cds_(k) { try { CacheService.getScriptCache().remove(k); } catch (e) {} }
const PF_ABANDON_MS = 90 * 1000;      // с портфолио ушли и 1,5 минуты тишины — считаем, что ушли совсем
// Портфолио в истории — ОДНА запись на заход: «💼 – время последнего ухода «сколько всего пробыл на портфолио»». Если вы несколько раз
// переключались между главным и портфолио, времена складываются, а запись обновляется (а не растёт список повторов)
function pfEntries_(id) {
  const t = cgs_("pfe:" + id);
  return t ? ["💼 – " + t + " «" + fmtWatch_(Number(cgs_("pfm:" + id)) || 0) + "»"] : [];
}
function pfHistText_(id) { const a = pfEntries_(id); return a.length ? " " + a.join(" ") : ""; }
// запись визита на портфолио в историю (один раз за заход на портфолио)
function addPfEntry_(id, hhmm, ms) {
  if (cgs_("pfo:" + id)) return;
  cps_("pfm:" + id, (Number(cgs_("pfm:" + id)) || 0) + ms);     // всего на портфолио
  cps_("pfe:" + id, hhmm);                                       // когда ушли в последний раз
  cps_("pfo:" + id, "1");
}
// Где посетитель сейчас: "main" (главный сайт) или "pf" (портфолио). Помним в кэше; у ДИАГНОСТИКИ запасной источник — значок в B (🌐 / 💼)
function curKind_(visitId, bText) {
  const k = cgs_("sk:" + String(visitId || "").trim());
  if (k === "main" || k === "pf") return k;
  return String(bText || "").indexOf("💼") !== -1 ? "pf" : "main";
}
function markKind_(visitId, kind) {
  const id = String(visitId || "").trim();
  if (!id) return;
  cps_("sk:" + id, kind);
  if (kind === "main") cps_("sm:" + id, "1");              // на главном сайте уже были — тогда заход на портфолио это «переход», а не прямой вход
}

// Новый заход: забываем всё, что накопилось у этого визита (история портфолио, время на главном, отметки)
function resetDiagSession_(visitId) {
  const id = String(visitId || "").trim();
  ["sk:", "sm:", "pfe:", "pfm:", "pfo:", "pft:", "pfx:", "pfc:", "mt:", "ok:", "vw:", "lc:", "ty:", "act:"].forEach(function(p){ cds_(p + id); });
}
function addMainTime_(id, ms) { cps_("mt:" + id, (Number(cgs_("mt:" + id)) || 0) + ms); }
function mainMs_(id, withCurrent) { return (Number(cgs_("mt:" + id)) || 0) + (withCurrent ? watchMs_(id) : 0); }

// Текст «События» при смене сайта. toPf: на портфолио — «Перешёл 💼 – 21:29»; обратно на главный — «Смотрит сайт 🔵 💼 – 21:35 «00:08»»
function diagSwitchText_(visitId, toPf, hhmm, spentMs) {
  const id = String(visitId || "").trim();
  if (toPf) {
    addMainTime_(id, spentMs);                            // сколько пробыли на главном до перехода
    cds_("pfo:" + id); cds_("pfx:" + id); cds_("pfc:" + id);   // начался новый заход на портфолио
    const t = "Перешёл 💼 – " + hhmm + " «" + fmtWatch_(mainMs_(id, false)) + "»";   // «сколько пробыл на главном сайте до перехода»
    cps_("pft:" + id, t);
    return t;
  }
  addPfEntry_(id, hhmm, spentMs);                         // портфолио закрыли не успев сообщить — записываем здесь
  cds_("pft:" + id);
  return diagViewText_(id, false);
}
function diagViewText_(visitId, isPf) {
  const id = String(visitId || "").trim();
  if (isPf) { const t = cgs_("pft:" + id); if (t) return t; }
  return "Смотрит сайт" + ONLINE_MARK;   // история портфолио в «Событии» не показывается — только в итоговом «Покинул сайт …»
}
// Со страницы портфолио ушли (закрыли, свернули, открыли пример в другой вкладке): «Событие» не меняем, пишем в историю
function recordPfLeft_(sheet, row, visitId, hhmm) {
  const id = String(visitId || "").trim();
  addPfEntry_(id, hhmm, watchMs_(id));
  const bText = String(sheet.getRange(row, VCOL.raw + 1).getValue() || "");
  if (curKind_(id, bText) === "pf") {
    if (!(Number(cgs_("pfx:" + id)) > Date.now())) cps_("pfx:" + id, Date.now());   // на портфолио: если тишина затянется — итог «Покинул сайт …» (пример, открытый кликом, ждём дольше)
  } else {
    const cell = sheet.getRange(row, VCOL.event + 1);       // на главном уже «Смотрит сайт» (переход пришёл раньше) — дописываем историю
    if (String(cell.getValue() || "").indexOf("Смотрит сайт") === 0) cell.setValue(diagViewText_(id, false));
  }
}
// Раз в минуту (updateOnlineMarks): с портфолио давно ушли, ни главный, ни портфолио молчат — «Покинул 💼 – 21:35 «00:08»»
function sweepPfAbandoned_(sheet, last) {
  try {
    const n = last - 1;
    const w = VCOL.id - VCOL.event + 1;
    const rows = sheet.getRange(2, VCOL.event + 1, n, w).getValues();
    rows.forEach(function(r, i){
      const c = String(r[0]), id = String(r[w - 1] || "").trim();
      if (!id || c.indexOf("Перешёл") !== 0) return;
      const px = Number(cgs_("pfx:" + id));
      // отметки «ушли с портфолио» нет (закрыли вкладки, не успев её оставить) — тогда смотрим, давно ли от визита нет ни одного сигнала
      if (px ? Date.now() - px > PF_ABANDON_MS : !cgs_("on:" + id)) {
        // закрыли и сайт, и портфолио: общий итог «Покинул сайт – 17:09 «02:00» 💼 – 17:08 «00:47»» (+ ✅, если отправили заявку)
        const pfLeft = cgs_("pfe:" + id) || timeOnly_(Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm"));
        sheet.getRange(i + 2, VCOL.event + 1).setValue("Покинул сайт – " + pfLeft + " «" + fmtWatch_(mainMs_(id, false)) + "»" + pfHistText_(id) + (cgs_("ok:" + id) ? " ✅" : ""));
        if (String(sheet.getRange(i + 2, VCOL.raw + 1).getValue() || "").indexOf("ДИАГНОСТИКА") !== 0) setLeftInB_(sheet, i + 2, pfLeft);   // у посетителя в B — «выход»
        cds_("pfx:" + id);
      }
    });
  } catch (e) { console.error("sweepPfAbandoned_: " + e); }
}

// Смена языка уже НА САЙТЕ: 3 секунды в «Событии» «Сменил язык 🔴», потом снова «Смотрит сайт 03:25 🔵»
const LANG_FLASH_MS = 3000;
const LANG_MARK = " 🔴";
function setLangStamp_(visitId) {
  const id = String(visitId || "").trim();
  const stamp = String(Date.now());
  if (!id) return stamp;
  try { CacheService.getScriptCache().put("lc:" + id, stamp, 60); } catch (e) {}
  return stamp;
}
// Какую смену языка нужно через 3 секунды вернуть в «Смотрит сайт 🔵»: ставит logVisit, выполняет doPost после того, как блокировка снята
let FLASH_PENDING = null;
function finishLangFlash_() {
  const f = FLASH_PENDING;
  FLASH_PENDING = null;
  if (!f || !f.row) return;
  try {
    Utilities.sleep(LANG_FLASH_MS);
    const cache = CacheService.getScriptCache();
    if (String(cache.get("lc:" + f.id) || "") !== f.stamp) return;          // позже был ещё один выбор языка — вернёт он
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
    const lk = acquireVisitsLock_();
    try {
      // за 3 секунды строки могли переехать — номер строки заново находим по ID визита
      const row = findVisitRowWithRetry_(sheet, f.id, 1) || 0;
      if (!row) return;
      const cell = sheet.getRange(row, VCOL.event + 1);
      if (String(cell.getValue() || "").indexOf("Сменил язык") !== 0) return;   // уже ушли или событие другое — не трогаем
      const isPf = curKind_(f.id, String(sheet.getRange(row, VCOL.raw + 1).getValue() || "")) === "pf";
      cell.setValue(diagViewText_(f.id, isPf));
      SpreadsheetApp.flush();
    } finally { releaseVisitsLock_(lk); }
  } catch (e) { console.error("finishLangFlash_: " + e); }
}
function langFlashActive_(visitId) {
  const id = String(visitId || "").trim();
  if (!id) return false;
  try {
    const t = Number(CacheService.getScriptCache().get("lc:" + id));
    return !!t && Date.now() - t < LANG_FLASH_MS;
  } catch (e) { return false; }
}
// 83000 -> "01:23", 4510000 -> "75:10"
function fmtWatch_(ms) {
  const sec = Math.floor(ms / 1000);
  const m = Math.floor(sec / 60), r = sec % 60;
  return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
}

function isDiagRow_(sheet, row) {
  return String(sheet.getRange(row, VCOL.raw + 1).getValue() || "").indexOf("ДИАГНОСТИКА") === 0;
}

// Столбец B строки обычного посетителя: при выходе «Вход/Berlin - вход 16:45» становится «Вход/Berlin - выход 16:46»
// (старые строки, где в B дата, не трогаем)
// Столбец B посетителя: «2/Вход/Brussels - выход 18:22 «1»» — 2 = сколько раз заходил, «1» = сколько заявок отправил (счётчики хранятся прямо в тексте;
// нет заявок — нет и «»)
function bParse_(t) {
  const m = String(t || "").match(/^(?:(\d+)\/)?Вход\/(.*?) - (вход|выход) (\d{1,2}:\d{2})(?: «(\d+)»)?/);
  return m ? { n: Number(m[1]) || 1, city: m[2], kind: m[3], time: m[4], sent: Number(m[5]) || 0 } : null;
}
function bBuild_(p, kind, time, mark) {
  return (p.n || 1) + "/Вход/" + p.city + " - " + kind + " " + time + (p.sent ? " «" + p.sent + "»" : "") + (mark || "");
}
function setLeftInB_(sheet, row, leftText) {
  const cell = sheet.getRange(row, VCOL.raw + 1);
  const cur = String(cell.getValue() || "");
  const p = bParse_(cur);
  if (!p) { if (hasOnline_(cur)) cell.setValue(stripOnline_(cur)); return; }
  cell.setValue(bBuild_(p, "выход", timeOnly_(leftText), ""));
}

// Строка ДИАГНОСТИКА: «Дата/время» = время входа (12.11.2026 16:17), а при выходе в столбце B
// пишется «ДИАГНОСТИКА – 16:18» (время выхода). startText — новый заход (вход сейчас, B снова «ДИАГНОСТИКА»);
// endText — выход
function setDiagTime_(sheet, row, startText, endText, mark) {

  if (startText) {
    const cell = sheet.getRange(row, VCOL.time + 1);
    cell.setNumberFormat("@");                     // текстом, чтобы Таблица не превратила в дату
    cell.setHorizontalAlignment("right");          // как у всех остальных строк
    cell.setValue(startText);
    const startCell = sheet.getRange(row, VCOL.raw + 1);
    startCell.setValue("ДИАГНОСТИКА – " + timeOnly_(startText) + (mark || ""));   // пока на сайте: время входа и значок сайта (шар — только в «Событии»)
    highlightDiag_(sheet, row);
    return;
  }

  sheet.getRange(row, VCOL.raw + 1).setValue("ДИАГНОСТИКА – " + timeOnly_(endText) + (mark || ""));
  highlightDiag_(sheet, row);

}

// Порядок листа Visits: чем больше заходов у посетителя («5/Вход/…»), тем ниже его строка; самая нижняя — ДИАГНОСТИКА.
// Внутри одного числа заходов — по дате входа (новее — ниже). Ставит строку row на своё место и возвращает её новый номер.
// Вызывается для новой строки посетителя (1 заход) и когда у посетителя стало больше заходов
function placeVisitRow_(sheet, row) {
  try {
    const last = sheet.getLastRow();
    if (row < 2 || row > last) return row;
    const bs = sheet.getRange(2, VCOL.raw + 1, last - 1, 1).getValues();
    const entriesOf = function(t) {
      const text = String(t || "");
      if (text.indexOf("ДИАГНОСТИКА") === 0) return Infinity;
      const p = bParse_(stripOnline_(text));
      return p ? p.n : 1;
    };
    const mine = entriesOf(bs[row - 2][0]);
    if (mine === Infinity) return row;
    let target = 1;                               // после какой строки встать (1 = сразу под заголовком)
    for (let r = 2; r <= last; r++) {
      if (r === row) continue;
      if (entriesOf(bs[r - 2][0]) <= mine) target = r;
    }
    if (target === row || target + 1 === row) return row;   // уже на своём месте
    sheet.moveRows(sheet.getRange(row, 1, 1, VISITS_HEADERS.length), target + 1);
    return target > row ? target : target + 1;
  } catch (e) {
    console.error("placeVisitRow_: " + e);   // порядок — только удобство, на запись визита не влияет
    return row;
  }
}

// ОДИН РАЗ вручную (выбрать функцию в редакторе → ▶ Выполнить): расставляет уже существующие строки листа Visits
// в том же порядке: 1/Вход… сверху, затем 2/…, 3/… и т. д., внутри — по дате входа; ДИАГНОСТИКА — внизу
function sortVisitsByEntries() {
  const sheet = getOrCreateVisitsSheet();
  const last = sheet.getLastRow();
  if (last < 3) return "нечего сортировать";
  const data = sheet.getRange(2, 1, last - 1, VCOL.raw + 1).getValues();
  const keyOf = function(r, i) {
    const b = String(r[VCOL.raw] || "");
    const diag = b.indexOf("ДИАГНОСТИКА") === 0;
    const p = diag ? null : bParse_(stripOnline_(b));
    const m = String(r[VCOL.time] || "").match(/(\d{1,2})\.(\d{1,2})\.(\d{4}) (\d{1,2}):(\d{2})/);
    const t = m ? Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4]), Number(m[5])) : 0;
    return { row: i + 2, n: diag ? 1e9 : (p ? p.n : 1), t: t, i: i };
  };
  const want = data.map(keyOf).sort(function(a, b){ return a.n - b.n || a.t - b.t || a.i - b.i; }).map(function(k){ return k.row; });
  const cur = data.map(function(r, i){ return i + 2; });
  let moved = 0;
  for (let i = 0; i < want.length; i++) {
    if (cur[i] === want[i]) continue;
    const j = cur.indexOf(want[i]);
    sheet.moveRows(sheet.getRange(j + 2, 1, 1, VISITS_HEADERS.length), i + 2);
    cur.splice(i, 0, cur.splice(j, 1)[0]);
    moved++;
  }
  SpreadsheetApp.flush();
  return "готово, перенесено строк: " + moved;
}

// Ячейка «ДИАГНОСТИКА» всегда подсвечена (жёлтый фон, красный жирный текст) — ставится заново при КАЖДОЙ записи,
// поэтому цвет возвращается, даже если раньше потерялся
function highlightDiag_(sheet, row) {
  sheet.getRange(row, VCOL.raw + 1).setBackground("#ffd54f").setFontWeight("bold").setFontColor("#b71c1c");
}

// Переносит строку ДИАГНОСТИКА в самый низ листа (вызывается при новом заходе владельца)
function moveDiagToEnd_(sheet) {

  try {

    const last = sheet.getLastRow();
    if (last < 3) return;

    const found = sheet.getRange(2, VCOL.raw + 1, last - 1, 1)
      .createTextFinder("ДИАГНОСТИКА").matchEntireCell(false).findNext();

    if (!found) return;

    if (found.getRow() !== last) {
      sheet.moveRows(sheet.getRange(found.getRow(), 1, 1, VISITS_HEADERS.length), last + 1);
    }
    highlightDiag_(sheet, sheet.getLastRow());   // после переноса строка ДИАГНОСТИКА — последняя

  } catch (e) {
    // перенос — только удобство, на запись визита не влияет
  }

}

// Строки листа Visits теперь переезжают (новый посетитель, рост числа заходов, ДИАГНОСТИКА — вниз), а «быстрые» события
// (сигнал «я ещё здесь», «сайт показан», «Покинул сайт», видео, смена языка → «Смотрит сайт») раньше писали в строку по её
// номеру БЕЗ блокировки: пока они работали, строку могли сдвинуть, и запись попадала в чужую строку или терялась
// («Сменил язык» не возвращался, «Покинул сайт» не появлялся). Теперь такое событие сначала ждёт (без блокировки), пока строка
// появится, затем берёт блокировку скрипта, заново находит строку и пишет; блокировка снимается в конце logVisit.
let HELD_VISITS_LOCK = null;
function acquireVisitsLock_() {
  try {
    const lk = LockService.getScriptLock();
    lk.waitLock(10000);
    return lk;
  } catch (e) { return null; }   // не дождались — всё равно пишем, как раньше
}
function releaseVisitsLock_(lk) {
  if (!lk) return;
  try { lk.releaseLock(); } catch (e) { console.error("releaseVisitsLock_: " + e); }
}
function findVisitRowLocked_(sheet, visitId, attempts) {
  if (!findVisitRowWithRetry_(sheet, visitId, attempts)) return 0;    // ждём появления строки без блокировки
  if (!HELD_VISITS_LOCK) HELD_VISITS_LOCK = acquireVisitsLock_();
  return findVisitRowWithRetry_(sheet, visitId, 1);                   // под блокировкой строка не сдвинется
}

function logVisit(data) {
  try {
    return logVisitInner_(data);
  } finally {
    releaseVisitsLock_(HELD_VISITS_LOCK);
    HELD_VISITS_LOCK = null;
  }
}

function logVisitInner_(data) {

  if (isBotUserAgent_(data.userAgent)) return;

  // Быстрый путь для видео: без блокировки и без проверки заголовков листа —
  // правится одна ячейка, поэтому статус в таблице появляется сразу
  if (data.event === "video_progress") {
    const vSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
    const vRow = findVisitRowLocked_(vSheet, data.visitId);
    if (vRow) {
      writeVideoCell_(vSheet, vRow, data);
      SpreadsheetApp.flush();
    }
    return;
  }

  // Быстрый путь для игры «Живая раскраска» (как у видео): правится одна ячейка «Играли в игру»
  if (data.event === "game_progress") {
    const gSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
    const gRow = findVisitRowLocked_(gSheet, data.visitId);
    if (gRow) {
      writeGameCell_(gSheet, gRow, data);
      SpreadsheetApp.flush();
    }
    return;
  }

  // Перестали вводить данные (inquiry_idle) или закрыли форму (inquiry_form_closed) — «Пишут свои данные» / «Открыли описание»
  // снова становятся «Смотрит сайт 🔵» (у каждого посетителя в своей строке)
  if (data.event === "inquiry_idle" || data.event === "inquiry_form_closed") {
    const fSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
    const fRow = findVisitRowLocked_(fSheet, data.visitId, 3);
    if (fRow) {
      const fCell = fSheet.getRange(fRow, VCOL.event + 1);
      const fCur = String(fCell.getValue() || "");
      const wasTyping = fCur.indexOf(eventLabel("inquiry_started")) === 0;
      const wasOpened = fCur.indexOf(eventLabel("inquiry_form_opened")) === 0;
      if (wasTyping || (wasOpened && data.event === "inquiry_form_closed")) {
        fCell.setValue(diagViewText_(data.visitId, false));
        SpreadsheetApp.flush();
      }
    }
    return;
  }

  // «Сайт показан» (заставка и приветствие прошли): в «Событии» посетителя «Смотрит сайт 🔵» (в своей строке у каждого)
  if (data.event === "site_view") {
    const svSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
    const svRow = findVisitRowLocked_(svSheet, data.visitId, 3);
    if (svRow) {
      const svCell = svSheet.getRange(svRow, VCOL.event + 1);
      if (isLeftText_(svCell.getValue())) return;   // уже ушли — «Покинул сайт» не перекрываем
      markSeen_(data.visitId);
      markKind_(data.visitId, siteKind_(data));
      if (!hasViewing_(data.visitId)) { setWatchStart_(data.visitId); setViewing_(data.visitId); }   // сайт показался впервые — отсчёт с 00:00
      svCell.setValue(diagViewText_(data.visitId, false));
      SpreadsheetApp.flush();
    }
    return;
  }

  // Быстрый путь для «я ещё на сайте»: только 🟢 у уже записанной строки, без блокировки и новых строк
  if (data.event === "heartbeat") {
    markSeen_(data.visitId);
    const hSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
    const hRow = findVisitRowLocked_(hSheet, data.visitId, 1);
    if (hRow) {
      const hCell = hSheet.getRange(hRow, VCOL.event + 1);
      const hCur = String(hCell.getValue() || "");
      const hB = hSheet.getRange(hRow, VCOL.raw + 1);
      const hBText = String(hB.getValue() || "");
      const hLeft = isLeftText_(hCur);   // «Покинул сайт» не перекрываем: вернувшийся посетитель снова пришлёт «Я здесь»
      const hIsDiag = hBText.indexOf("ДИАГНОСТИКА") === 0;
      if (hCur && !hLeft) {
        // Сигнал пришёл с другого сайта (главный ↔ портфолио), а «переход» не был записан (у портфолио «Я здесь» уже отправлялось) —
        // переключаем по сигналу «я ещё здесь». Если со старого сайта сигналы тоже идут (оба окна открыты), не дёргаем.
        // У обычного посетителя — только если он уже был на главном сайте (прямой заход на портфолио — не «переход»)
        const hKind = siteKind_(data), hNewMark = diagMark_(data);
        const hOldKind = curKind_(data.visitId, hBText);
        const hCanSwitch = hIsDiag || !!cgs_("sm:" + String(data.visitId || "").trim());
        let otherAlive = false;
        try {
          const hCache = CacheService.getScriptCache();
          hCache.put("hbk:" + data.visitId + ":" + hKind, "1", 70);
          otherAlive = !!hCache.get("hbk:" + data.visitId + ":" + hOldKind);
        } catch (e) {}
        if (hCanSwitch && hOldKind !== hKind && !otherAlive) {
          const watchMsBefore = watchMs_(data.visitId);
          const hSwitchNow = visitorLocalTime(new Date(), data.timezone) || Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm");
          if (hIsDiag) { hB.setValue("ДИАГНОСТИКА – " + timeOnly_(hSwitchNow) + hNewMark); highlightDiag_(hSheet, hRow); }
          setWatchStart_(data.visitId); setViewing_(data.visitId); markKind_(data.visitId, hKind);
          hCell.setValue(diagSwitchText_(data.visitId, hKind === "pf", timeOnly_(hSwitchNow), watchMsBefore));
          SpreadsheetApp.flush();
          return;
        }
        markKind_(data.visitId, hOldKind === hKind || !hCanSwitch ? hKind : hOldKind);
        if (hIsDiag && hBText.indexOf(" – ") === -1) {   // старый вид «ДИАГНОСТИКА 🌐 🔵» (без времени) — приводим к «ДИАГНОСТИКА – время 🌐»
          const hNow = visitorLocalTime(new Date(), data.timezone) || Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm");
          hB.setValue("ДИАГНОСТИКА – " + timeOnly_(hNow) + diagMark_(data));
          highlightDiag_(hSheet, hRow);
        }
        // сайт уже показан (сигнал от сайта или отметка о переходе) — «Смотрит сайт 🔵»; пока заставка — остаётся «Я здесь 🔵»
        if (data.viewing === true && !hasViewing_(data.visitId)) setViewing_(data.visitId);
        if (data.viewing === true || hasViewing_(data.visitId)) {
          // Форма заявки: «Открыли описание / Пишут свои данные / Отправили заявку» остаются в «Событии» (с шаром 🔵), «Смотрит сайт» их не затирает
          const hForm = ["inquiry_form_opened", "inquiry_started", "inquiry_sent"].some(function(k){ return hCur.indexOf(eventLabel(k)) === 0; });
          const hTyping = hCur.indexOf(eventLabel("inquiry_started")) === 0;
          if (hTyping && typingStale_(data.visitId)) hCell.setValue(diagViewText_(data.visitId, false));   // сигнал «перестали писать» потерялся — возвращаем сами
          else if (hForm) { if (!hasOnline_(hCur)) hCell.setValue(hCur + ONLINE_MARK); }
          else if (!langFlashActive_(data.visitId)) {
            const hWant = diagViewText_(data.visitId, hOldKind === "pf");   // на портфолио — «Перешёл 💼 – …», на главном — «Смотрит сайт 🔵»
            if (hCur !== hWant) hCell.setValue(hWant);
          }   // 3 секунды после смены языка держится «Сменил язык 🔴»
        } else if (!hasOnline_(hCur)) {
          hCell.setValue(hCur + ONLINE_MARK);
          paintOnline_(hCell, hCur + ONLINE_MARK);
        }
        // обычный посетитель: шар и в столбце B
        if (!hIsDiag && /^(?:\d+\/)?Вход\//.test(hBText) && !hasOnline_(hBText)) {
          hB.setValue(hBText + ONLINE_MARK);
          paintOnline_(hB, hBText + ONLINE_MARK);
        }
        SpreadsheetApp.flush();
      }
    }
    return;
  }

  // Быстрый путь для "Покинул сайт" (как у видео): без блокировки и проверки
  // заголовков — только дописывается в уже существующую строку посетителя
  if (data.event === "site_left") {
    // Переход с главного сайта в портфолио (и обратно) — это не «Покинул сайт»: сначала уходящая страница шлёт
    // site_left, через секунду-две новая — «Я здесь». Ждём немного и смотрим, не пришёл ли сигнал с ДРУГОГО сайта
    const leftAt = Date.now();
    const leftKind = siteKind_(data);
    cds_("hbk:" + String(data.visitId || "").trim() + ":" + leftKind);   // эту вкладку закрыли — её «я ещё здесь» больше не держит строку на старом месте
    if (movedToOtherSite_(data.visitId, leftKind, leftAt)) return;
    Utilities.sleep(LEFT_GRACE_MS);
    if (movedToOtherSite_(data.visitId, leftKind, leftAt)) return;

    const lSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
    forgetSeen_(data.visitId);
    const lRow = findVisitRowLocked_(lSheet, data.visitId, 3);   // 3 попытки: вместе с ожиданием 6 с выход пишется не позже ~10 с
    if (lRow) {
      const lLabel = eventLabel("site_left");
      const leftIsDiag = data.diagnostic || isDiagRow_(lSheet, lRow);
      const leftText0 = visitorLocalTime(new Date(), data.timezone) || Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm");
      // Со страницы портфолио ушли (посетитель до этого был на главном сайте) — это не «Покинул сайт»: возможно, открыт пример в другой вкладке.
      // Пишем в историю. Кто пришёл на портфолио напрямую (не с главного) — для того «Покинул сайт», как раньше
      const lid = String(data.visitId || "").trim();
      if (leftKind === "pf" && (leftIsDiag || cgs_("sm:" + lid))) {
        recordPfLeft_(lSheet, lRow, data.visitId, timeOnly_(leftText0));
        cps_("pfc:" + lid, "1");                                       // портфолио закрыли
        // Главный сайт не подаёт сигналов (за время ожидания он не вернулся) и открытого примера нет — закрыли обе вкладки: сразу «Покинул сайт …», без долгого ожидания
        const holdDemo = Number(cgs_("pfx:" + lid)) > Date.now(), mainAlive = !!cgs_("hbk:" + lid + ":main");
        if (holdDemo || mainAlive) { SpreadsheetApp.flush(); return; }
      }
      // Закрыли/свернули главный сайт, а портфолио ещё открыто — это не выход (выйдет, когда закроют и портфолио)
      if (leftKind === "main" && curKind_(data.visitId, String(lSheet.getRange(lRow, VCOL.raw + 1).getValue() || "")) === "pf" && !cgs_("pfc:" + lid)) { SpreadsheetApp.flush(); return; }
      const pathCell = lSheet.getRange(lRow, VCOL.path + 1);
      const lSteps = String(pathCell.getValue() || "").split(" → ").filter(Boolean);
      if (lSteps[lSteps.length - 1] !== lLabel) lSteps.push(lLabel);
      pathCell.setValue(lSteps.join(" → "));
      const leftText = visitorLocalTime(new Date(), data.timezone) || Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm");
      // в «Событии» — «Покинул сайт – 16:25» (время выхода); в «Пути» шаг остаётся без времени
      // ДИАГНОСТИКА, сайт успели посмотреть: «Покинул сайт – 20:59 «00:55»» (время выхода и сколько минут:секунд смотрел)
      let sentMark = "";
      try { if (CacheService.getScriptCache().get("ok:" + String(data.visitId || "").trim())) sentMark = " ✅"; } catch (e) {}   // заявка была отправлена
      // «Покинул сайт – 21:58 «02:35» 💼 – 21:35 «00:08»»: время на главном сайте (без портфолио) и визиты на портфолио
      const onPf = curKind_(data.visitId, String(lSheet.getRange(lRow, VCOL.raw + 1).getValue() || "")) === "pf";
      const gotPf = pfHistText_(data.visitId);
      const watchedText = ((hasViewing_(data.visitId) || gotPf) ? " «" + fmtWatch_(mainMs_(data.visitId, !onPf)) + "»" : "") + gotPf + sentMark;
      lSheet.getRange(lRow, VCOL.event + 1).setValue(lLabel + " – " + timeOnly_(leftText) + watchedText);
      lSheet.getRange(lRow, VCOL.last + 1).setNumberFormat("@").setValue(leftText);
      // строка ДИАГНОСТИКА: выход пишем и тогда, когда владелец ушёл со страницы live-портфолио (там diagnostic = false)
      if (leftIsDiag) setDiagTime_(lSheet, lRow, "", leftText, diagMark_(data));   // выход владельца
      else setLeftInB_(lSheet, lRow, leftText);

      // Уходя, подтверждаем: видео не запускали (пустая ячейка = неизвестно)
      // (небольшая пауза: статус видео уходит одновременно и не должен быть затёрт)
      Utilities.sleep(700);
      const vCell = lSheet.getRange(lRow, VCOL.video + 1);
      if (String(vCell.getValue() || "").trim() === "") vCell.setValue(VIDEO_NOT_WATCHED);

      SpreadsheetApp.flush();
    }
    return;
  }

  const lock = LockService.getScriptLock();
  let locked = false;

  try {
    lock.waitLock(10000);
    locked = true;
  } catch (e) {
    // не дождались — всё равно записываем
  }

  try {

    const sheet = getOrCreateVisitsSheet();
    const now = new Date();
    const isDemo = data.event === "demo_view";
    const demoKey = isDemo && DEMO_NAMES[data.demo] ? String(data.demo) : "";
    if (isDemo && !demoKey) return;                       // неизвестный пример — не пишем
    const label = isDemo ? eventLabel("demo_view") + ": " + DEMO_NAMES[demoKey] : eventLabel(data.event || "pageview");
    const visitId = String(data.visitId || "").trim();
    const lang = String(data.siteLang || "").trim();
    // Дата/время — по часам самого посетителя (его часовой пояс); если пояс неизвестен — по Варшаве
    const nowText = visitorLocalTime(now, data.timezone) || Utilities.formatDate(now, APP_TIMEZONE, "dd.MM.yyyy HH:mm");

    let row = 0;
    const wasOnline = !!cgs_("on:" + String(visitId || "").trim());   // до этого события от визита были сигналы (иначе — новый заход после паузы)
    markSeen_(visitId);                                   // пишет событие — значит, сейчас на сайте (🟢)
    markActive_(visitId, data);                           // с какого сайта (главный / портфолио) пришло событие

    if (visitId) {
      const last = sheet.getLastRow();
      if (last > 1) {
        const found = sheet.getRange(2, VCOL.id + 1, last - 1, 1)
          .createTextFinder(visitId).matchEntireCell(true).findNext();
        if (found) row = found.getRow();
      }
    }

    // ДИАГНОСТИКА: строка всегда одна. Новый заход владельца (новый ID визита) не создаёт строку,
    // а начинает её заново: вход = сейчас, путь и видео очищаются
    let newDiagEntry = false;
    let prevDiagB = "";                                   // что стояло в B строки ДИАГНОСТИКА до этого захода (🌐 или 💼)

    if (!row && data.diagnostic) {

      const lastD = sheet.getLastRow();
      const foundD = lastD > 1
        ? sheet.getRange(2, VCOL.raw + 1, lastD - 1, 1).createTextFinder("ДИАГНОСТИКА").matchEntireCell(false).findNext()
        : null;

      if (foundD) {
        row = foundD.getRow();
        newDiagEntry = true;
        prevDiagB = String(sheet.getRange(row, VCOL.raw + 1).getValue() || "");
        sheet.getRange(row, VCOL.id + 1).setValue(visitId);
        sheet.getRange(row, VCOL.path + 1, 1, 2).setValues([["", ""]]);
        sheet.getRange(row, VCOL.video + 1).setValue("").setBackground(null); sheet.getRange(row, VCOL.demos + 1).setValue("").setBackground(null);
        sheet.getRange(row, VCOL.game + 1).setValue("").setBackground(null);
      }

    }

    let placeRow = 0;   // строка посетителя, которую нужно поставить на место (по числу заходов) в конце

    if (row) {

      // ---- тот же посетитель: обновляем строку ----
      const cur = sheet.getRange(row, VCOL.event + 1, 1, VCOL.last - VCOL.event + 1).getValues()[0];
      const steps = String(cur[VCOL.path - VCOL.event] || "").split(" → ").filter(Boolean);
      if (steps[steps.length - 1] !== label) steps.push(label);

      const langs = String(cur[VCOL.langs - VCOL.event] || "").split(",")
        .map(function(s){ return s.trim(); }).filter(Boolean);
      if (lang && langs.indexOf(lang) === -1) langs.push(lang);

      let eventText = safeCell_(cut_(label, 60));
      let eventMark = ONLINE_MARK;
      // Владелец перешёл с главного сайта на портфолио (или обратно): в B значок 🌐 ↔ 💼 меняется, «выход» снимается,
      // а в «Событии» вместо «Я здесь» — «Смотрит сайт 🔵»
      // Логика «Смотрит сайт / Перешёл 💼 / история / выход» — у каждого посетителя в своей строке (ДИАГНОСТИКА — тот же код, её адрес 127.0.0.1:5500,
      // у посетителей — webworks-studio.com). Столбец B с «ДИАГНОСТИКА – время 🌐/💼» меняется только у строки ДИАГНОСТИКА
      {
        const rowIsDiag = newDiagEntry || isDiagRow_(sheet, row);
        const bCell = sheet.getRange(row, VCOL.raw + 1);
        const newMark = diagMark_(data);
        const newKind = siteKind_(data);
        const oldB = newDiagEntry ? prevDiagB : String(bCell.getValue() || "");
        const oldKind = curKind_(visitId, oldB);
        const oldMark = oldKind === "pf" ? " 💼" : " 🌐";
        // посетителю «переход» засчитывается, только если он уже был на главном сайте (прямой заход на портфолио — не переход)
        const canSwitch = rowIsDiag || !!cgs_("sm:" + visitId);
        const isReturn = isLeftText_(cur[0]);
        // новый заход: страницу открыли заново, а перед этим были «Покинул сайт» или долгая тишина (не обновление и не возврат во вкладку)
        const newEntry = data.fresh === true && newKind === "main" && (isReturn || !wasOnline);
        const isTransition = canSwitch && oldKind !== newKind && !newEntry;
        // Новый вход на главный сайт (страницу открыли заново или вернулись после выхода, не с портфолио) — всё начинается с нуля:
        // история визитов на портфолио, время на сайте, «заявка отправлена ✅» прошлого захода не переносятся
        const freshMain = (data.fresh === true || isReturn) && !isTransition && newKind === "main" && !newDiagEntry;
        if (freshMain) resetDiagSession_(visitId);
        const spentMs = watchMs_(visitId);                 // сколько пробыл на предыдущем сайте (до сброса отсчёта)
        // новый заход / возврат после выхода / переход на другой сайт — отсчёт «сколько смотрит» начинается заново;
        // заход и возврат начинаются с заставки («Я здесь 🔵»), «Смотрит сайт» включит событие site_view, когда сайт покажется
        if (newDiagEntry || isReturn || isTransition || freshMain) { setWatchStart_(visitId); clearViewing_(visitId); }
        if (data.event === "inquiry_started") setTypingStamp_(visitId);
        if (data.event === "inquiry_sent") { try { CacheService.getScriptCache().put("ok:" + visitId, "1", 21600); } catch (e) {} }   // заявку отправили — в конце «Покинул сайт … ✅»
        if (data.event === "inquiry_sent" && !rowIsDiag) {   // посетитель отправил заявку — ячейка «Вход/выход» (B) зелёная, в конце счётчик заявок «1»
          const pq = bParse_(oldB);
          if (pq) { pq.sent += 1; bCell.setValue(bBuild_(pq, pq.kind, pq.time, hasOnline_(oldB) ? ONLINE_MARK : "")); }
          bCell.setBackground("#a5d6a7");
        }
        const toPf = newKind === "pf";
        // на портфолио: переход, возврат после выхода или возврат в вкладку портфолио (повторное «Я здесь») — «Перешёл 💼 – 21:29»
        if (isTransition || (canSwitch && ((isReturn && toPf) || (toPf && data.event === "pageview" && !newDiagEntry)))) {
          setWatchStart_(visitId); setViewing_(visitId);
          eventText = diagSwitchText_(visitId, toPf, timeOnly_(nowText), isTransition ? spentMs : 0);
          eventMark = "";                                // текст уже с нужным значком: «Перешёл 💼 – 21:29» или «Смотрит сайт 🔵»
        }
        if (eventMark === ONLINE_MARK && (data.event === "language_view" || data.event === "demo_view") && newKind === "pf" && canSwitch && !isTransition) {
          eventText = diagViewText_(visitId, true); eventMark = "";   // на портфолио «Перешёл 💼 – …» держится, смена языка / ещё один пример его не затирают
        } else if (eventMark === ONLINE_MARK && data.event === "language_view") {
          eventText = "Сменил язык";
          if (hasViewing_(visitId)) { eventMark = LANG_MARK; FLASH_PENDING = { id: visitId, row: row, stamp: setLangStamp_(visitId) }; }   // уже на сайте — красный шар на 3 секунды
        }
        if (data.event === "demo_view" && newKind === "pf") cps_("pfx:" + visitId, Date.now() + 27 * 60 * 1000);   // пример открыт в другой вкладке: смотреть его можно долго — итог «Покинул сайт …» только через ~30 минут тишины
        if (rowIsDiag && !newDiagEntry) {                 // новый заход (newDiagEntry) пишет B ниже, в setDiagTime_
          // «ДИАГНОСТИКА – время 🌐»: время входа остаётся, пока вы на том же сайте; после выхода или перехода — текущее время
          const prevLeft = isLeftText_(cur[0]);
          const tm = oldB.match(/ – (\d{1,2}:\d{2})/);
          const bTime = (tm && !prevLeft && !freshMain && oldMark === newMark) ? tm[1] : timeOnly_(nowText);
          bCell.setValue("ДИАГНОСТИКА – " + bTime + newMark);
          highlightDiag_(sheet, row);
        }
        // Один посетитель (устройство) — одна строка: новый заход с того же устройства обновляет её (вход = сейчас), а не добавляет новую
        if (!rowIsDiag && freshMain) {
          const pe = bParse_(oldB) || { n: 1, city: cityOfData_(data), sent: 0 };
          // счётчик заходов: новая страница после выхода (не обновление и не возврат во вкладку) — ещё один заход
          if (newEntry) { pe.n += 1; placeRow = row; }
          bCell.setValue(bBuild_(pe, "вход", timeOnly_(nowText), ONLINE_MARK));
          sheet.getRange(row, VCOL.time + 1).setValue(nowText);
        }
        markKind_(visitId, newKind);
      }
      const evCell = sheet.getRange(row, VCOL.event + 1);
      evCell.setValue(eventText + eventMark);
      paintOnline_(evCell, eventText + ONLINE_MARK);
      // обычный посетитель: 🟢 и в столбце B (диагностика — выше)
      if (!newDiagEntry && !isDiagRow_(sheet, row)) {
        const vB = sheet.getRange(row, VCOL.raw + 1);
        const vBText = String(vB.getValue() || "");
        if (/^(?:\d+\/)?Вход\//.test(vBText) && !hasOnline_(vBText)) { vB.setValue(vBText + ONLINE_MARK); paintOnline_(vB, vBText + ONLINE_MARK); }
      }
      if (demoKey) {
        const demosCell = sheet.getRange(row, VCOL.demos + 1);
        const seen = demosFromCell_(demosCell.getValue());
        if (seen.indexOf(demoKey) === -1) seen.push(demoKey);
        const txt = demosCellText_(seen);
        demosCell.setValue(txt).setBackground(txt.indexOf("✅") === 0 ? "#a5d6a7" : null);
      }
      if (lang) sheet.getRange(row, VCOL.siteLang + 1).setValue(safeCell_(cut_(lang, 20)));
      sheet.getRange(row, VCOL.path + 1, 1, 3).setValues([[safeCell_(steps.join(" → ")), safeCell_(langs.join(", ")), nowText]]);

      // ДИАГНОСТИКА — одна и та же строка: «Дата/время» = время входа, а при выходе в столбце B дописывается «– время выхода»
      if (data.diagnostic && newDiagEntry) setDiagTime_(sheet, row, nowText, "", diagMark_(data));

    } else {

      // ---- новый посетитель: новая строка ----
      sheet.appendRow([
        nowText,
        // заход с компьютера владельца: в столбце B вместо входа/выхода слово ДИАГНОСТИКА (такие строки не идут в статистику)
        // 🟢 и здесь: на телефоне виден в основном столбец B, а «Событие» уезжает за экран
        data.diagnostic ? "ДИАГНОСТИКА – " + timeOnly_(nowText) + diagMark_(data) : "1/Вход/" + cityOfData_(data) + " - вход " + timeOnly_(nowText) + ONLINE_MARK,
        // Всё, что пришло из браузера, пишем через safeCell_ (значение на = + - @ не станет формулой) и с ограничением длины
        safeCell_(cut_(label, 60)) + ONLINE_MARK,
        demoKey ? demosCellText_([demoKey]) : "",   // Смотрели примеры
        "",                                    // Играли в игру — заполняется позже (открыл / играет / сколько играл)
        safeCell_(cut_(lang, 20)),
        safeCell_(cut_(data.browserLang, 40)),
        "",                                    // Просмотр видео — заполняется позже
        "",                                    // Отзыв — «⏳ На проверке» / «✅ Опубликован ✓», если с этого устройства оставили отзыв
        safeCell_(cut_(data.timezone, 60)),
        safeCell_(safeDomain_(extractDomain(data.referrer))),
        safeCell_(cut_(data.referrer, 200)),
        safeCell_(cut_(data.utmSource, 60)),
        safeCell_(cut_(data.utmMedium, 60)),
        safeCell_(cut_(data.utmCampaign, 60)),
        safeCell_(cut_(data.device, 20)),
        safeCell_(cut_(data.screen, 30)),
        safeCell_(cut_(data.pageUrl, 120)),
        safeCell_(cut_(data.userAgent, 140)),
        guessCountry(data.timezone, data.browserLang, data.siteLang),
        visitorLocalTime(now, data.timezone),
        safeCell_(cut_(visitId, 100)),
        safeCell_(cut_(label, 60)),
        safeCell_(cut_(lang, 20)),
        nowText,
        (data.diagnostic ? "" : now)           // сырая дата — для подсчёта статистики (раньше была в столбце B)
      ]);

      const lastRow = sheet.getLastRow();
      if (!data.diagnostic) placeRow = lastRow;
      markKind_(visitId, siteKind_(data));                  // с какого сайта начался визит (главный / портфолио)

      // ячейка «ДИАГНОСТИКА» — другого цвета, чтобы тестовые заходы сразу бросались в глаза
      if (data.diagnostic) highlightDiag_(sheet, lastRow);
      // ● в B и в «Событии» — зелёным
      [VCOL.raw, VCOL.event].forEach(function(c){
        const cell = sheet.getRange(lastRow, c + 1);
        paintOnline_(cell, String(cell.getValue() || ""));
      });

      sheet.getRange(lastRow, 1, 1, VISITS_HEADERS.length).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
      sheet.setRowHeight(lastRow, 21);

      // Лист разросся — сворачиваем старые визиты в сводку
      if (lastRow - 1 > VISITS_MAX_ROWS) {
        archiveVisitsOlderThan_(new Date(now.getTime() - VISITS_KEEP_DAYS * 24 * 60 * 60 * 1000));
      }
    }

    // ДИАГНОСТИКА всегда последняя строка листа: опускается в самый низ и при новом заходе владельца,
    // и когда ниже неё появился новый посетитель
    if (placeRow) {
      const newRow = placeVisitRow_(sheet, placeRow);
      if (FLASH_PENDING && FLASH_PENDING.row === placeRow) FLASH_PENDING.row = newRow;
    }
    if (newDiagEntry || (!data.diagnostic && !row)) moveDiagToEnd_(sheet);

    SpreadsheetApp.flush();

  } finally {
    if (locked) lock.releaseLock();
  }

  refreshDashboardThrottled_();
}

// Что "значит" строка листа Visits для статистики. Старая строка (без
// ID визита) — одно событие. Новая (одна строка на посетителя) —
// просмотр страницы на первом языке, смена языка на каждом следующем
// и по одному событию воронки из "Пути посетителя"
function visitRowEvents_(row) {

  const label = stripOnline_(row[VCOL.event]);
  const id = String(row[VCOL.id] || "").trim();

  if (!id) {
    return [{ event: eventKeyFromLabel(label || "pageview"), siteLang: row[VCOL.siteLang] }];
  }

  const path = String(row[VCOL.path] || "");
  const langs = String(row[VCOL.langs] || "").split(",")
    .map(function(s){ return s.trim(); }).filter(Boolean);
  const out = [{ event: "pageview", siteLang: langs[0] || row[VCOL.siteLang] }];

  langs.slice(1).forEach(function(l){ out.push({ event: "language_view", siteLang: l }); });

  if (pathHasEvent_(path, "inquiry_form_opened")) {
    out.push({ event: "inquiry_form_opened", siteLang: row[VCOL.siteLang] });
  }
  if (pathHasEvent_(path, "inquiry_started")) {
    out.push({ event: "inquiry_started", siteLang: row[VCOL.siteLang] });
  }

  return out;
}

// Дашборд пересобирается не на каждое событие (это тяжело), а не чаще
// раза в DASHBOARD_REFRESH_SECONDS
function refreshDashboardThrottled_() {
  try {
    const cache = CacheService.getScriptCache();
    if (cache.get("dashboard:fresh")) return;
    cache.put("dashboard:fresh", "1", DASHBOARD_REFRESH_SECONDS);
  } catch (e) {
    // кэша нет — просто обновляем
  }
  updateDashboard();
}

// =======================
// ПОДСЧЁТ СТАТИСТИКИ — источник для листа "Дашборд" (наружу не отдаётся). Считает просмотры/события за сегодня,
// вчера, 7 и 30 дней, разбивку по языку показа сайта, устройству,
// источникам перехода, календарь за 35 дней, и заявки (из
// основного листа) — по датам и по языку.
// =======================
function emptyCounter() {
  return { today: 0, yesterday: 0, last7: 0, last30: 0, allTime: 0 };
}

function bump(counter, dateKey, rawDate, todayKey, yesterdayKey, day7, day30) {
  counter.allTime++;
  if (dateKey === todayKey) counter.today++;
  if (dateKey === yesterdayKey) counter.yesterday++;
  if (rawDate >= day7) counter.last7++;
  if (rawDate >= day30) counter.last30++;
}

// "Дата заявки" (столбец D). Скрипт пишет туда строку "27.09.2026 16:05",
// но Google Таблицы сами превращают такую строку в настоящую дату —
// поэтому getValues() возвращает объект Date, а не текст. Раньше код
// ожидал только текст, не находил в "Sun Sep 27 2026 …" точек и молча
// пропускал ВСЕ заявки (на Дашборде: "Пока нет заявок", 0 отправленных).
// Принимаем оба варианта.
function parseInquiryDate(raw) {
  if (Object.prototype.toString.call(raw) === "[object Date]") return isNaN(raw.getTime()) ? null : raw;
  const m = String(raw || "").trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0));
  return isNaN(d.getTime()) ? null : d;
}

function computeStats() {

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const visitsSheet = ss.getSheetByName(VISITS_SHEET_NAME);
  const tz = APP_TIMEZONE;
  const now = new Date();

  const todayKey = Utilities.formatDate(now, tz, "yyyy-MM-dd");
  const yesterdayKey = Utilities.formatDate(new Date(now.getTime() - 86400000), tz, "yyyy-MM-dd");
  const day7 = new Date(now.getTime() - 7 * 86400000);
  const day30 = new Date(now.getTime() - 30 * 86400000);
  const day35 = new Date(now.getTime() - 34 * 86400000);

  const totalsByEvent = {
    pageview: emptyCounter(),
    inquiry_form_opened: emptyCounter(),
    inquiry_started: emptyCounter()
  };
  const bySiteLang = {};
  const byDevice = {};
  const byDomain = {};
  const byCountry = {};
  const dailyMap = {};

  // Для свёрнутых визитов известен только день, поэтому окна 7 / 30
  // дней сравниваем по дате
  const day7Key = Utilities.formatDate(day7, tz, "yyyy-MM-dd");
  const day30Key = Utilities.formatDate(day30, tz, "yyyy-MM-dd");

  function bumpW(counter, dateKey, rawDate, weight, byDay) {
    counter.allTime += weight;
    if (dateKey === todayKey) counter.today += weight;
    if (dateKey === yesterdayKey) counter.yesterday += weight;
    if (byDay ? dateKey >= day7Key : rawDate >= day7) counter.last7 += weight;
    if (byDay ? dateKey >= day30Key : rawDate >= day30) counter.last30 += weight;
  }

  // weight — сколько визитов представляет запись (1 для строки листа
  // "Visits", число из колонки "Количество" для сводки "VisitsArchive")
  function addVisit(eventName, dateKey, rawDate, siteLang, device, domain, country, weight, byDay) {

    if (!totalsByEvent[eventName]) totalsByEvent[eventName] = emptyCounter();
    bumpW(totalsByEvent[eventName], dateKey, rawDate, weight, byDay);

    // Язык, который реально был на экране: и при заходе, и при каждой
    // смене языка (сайт всегда открывается на английском)
    if (eventName === "pageview" || eventName === "language_view") {
      const sl = siteLang || "en";
      bySiteLang[sl] = (bySiteLang[sl] || 0) + weight;
    }

    // Устройство / источник / страна / дни — только по заходу на сайт,
    // иначе один визит задвоился бы через события воронки
    if (eventName === "pageview") {
      const dev = device || "unknown";
      byDevice[dev] = (byDevice[dev] || 0) + weight;
      // Домен приходит из ячейки листа (Visits / VisitsArchive), а туда его мог прислать кто угодно: чужие значения
      // (например, текст формулы) сливаются в "Другое" и на Дашборд не попадают
      const dom = safeDomain_(domain);
      byDomain[dom] = (byDomain[dom] || 0) + weight;
      byCountry[country] = (byCountry[country] || 0) + weight;
      dailyMap[dateKey] = (dailyMap[dateKey] || 0) + weight;
    }
  }

  const rows = (visitsSheet && visitsSheet.getLastRow() > 1)
    ? visitsSheet.getRange(2, 1, visitsSheet.getLastRow() - 1, VISITS_HEADERS.length).getValues()
    : [];

  rows.forEach(function(r){
    const rawDate = rawDateOf_(r);
    if (Object.prototype.toString.call(rawDate) !== "[object Date]" || isNaN(rawDate.getTime())) return;
    if (isTestVisit(r[VCOL.page], r[VCOL.ua])) return;

    const country = countryKey(r[VCOL.country] ||
      guessCountry(r[VCOL.timezone], r[VCOL.browserLang], r[VCOL.siteLang]));
    const dateKey = Utilities.formatDate(rawDate, tz, "yyyy-MM-dd");

    // Одна строка = один посетитель: из неё получаем просмотр, смены
    // языка и шаги воронки (см. visitRowEvents_)
    visitRowEvents_(r).forEach(function(ev){
      addVisit(ev.event, dateKey, rawDate, ev.siteLang, r[VCOL.device], r[VCOL.domain], country, 1, false);
    });
  });

  // Свёрнутые (старые) визиты из листа "VisitsArchive"
  readVisitsArchive_().forEach(function(a){
    addVisit(a.event, a.date, a.rawDate, a.siteLang, a.device, a.domain, countryKey(a.country), a.count, true);
  });

  const totals = {
    pageviews: totalsByEvent.pageview,
    formOpened: totalsByEvent.inquiry_form_opened,
    inquiryStarted: totalsByEvent.inquiry_started
  };

  // Календарь — последние 35 дней, включая дни без единого визита
  const dailySeries = [];
  for (let i = 0; i < 35; i++) {
    const d = new Date(day35.getTime() + i * 86400000);
    const key = Utilities.formatDate(d, tz, "yyyy-MM-dd");
    dailySeries.push({ date: key, count: dailyMap[key] || 0 });
  }

  const topReferrers = Object.keys(byDomain)
    .map(function(k){ return { domain: k, count: byDomain[k] }; })
    .sort(function(a, b){ return b.count - a.count; })
    .slice(0, 10);

  const topCountries = Object.keys(byCountry)
    .map(function(k){ return { country: k, count: byCountry[k] }; })
    .sort(function(a, b){ return b.count - a.count; })
    .slice(0, 10);

  // Заявки — считаем прямо из основного листа (столбец D — дата
  // создания, столбец E — язык).
  const sheet = ss.getSheetByName(SHEET_NAME);
  const inquiriesSent = emptyCounter();
  const byInquiryLang = {};
  const lastRow = sheet.getLastRow();

  if (lastRow >= 2) {
    const data = sheet.getRange(2, 4, lastRow - 1, 2).getValues();
    data.forEach(function(r){
      const asDate = parseInquiryDate(r[0]);
      if (!asDate) return;
      const lang = String(r[1] || "").trim().toLowerCase() || "unknown";
      const dateKey = Utilities.formatDate(asDate, tz, "yyyy-MM-dd");

      bump(inquiriesSent, dateKey, asDate, todayKey, yesterdayKey, day7, day30);
      byInquiryLang[lang] = (byInquiryLang[lang] || 0) + 1;
    });
  }

  return {
    totals: {
      pageviews: totals.pageviews,
      formOpened: totals.formOpened,
      inquiryStarted: totals.inquiryStarted,
      inquiriesSent: inquiriesSent
    },
    bySiteLang: bySiteLang,
    byInquiryLang: byInquiryLang,
    byDevice: byDevice,
    topReferrers: topReferrers,
    topCountries: topCountries,
    dailySeries: dailySeries
  };

}

// =======================
// СВОДНЫЙ ЛИСТ "VisitsArchive" — сжатая таблица прошлых визитов: одна
// строка на сочетание день + событие + языки + устройство + источник +
// страна и число таких визитов. Статистика читает и подробный лист
// "Visits", и этот, поэтому после очистки/сворачивания цифры остаются.
// =======================
const VISITS_ARCHIVE_SHEET_NAME = "VisitsArchive";
const VISITS_ARCHIVE_HEADERS = [
  "Дата", "Событие", "Язык сайта", "Язык браузера",
  "Устройство", "Источник (домен)", "Страна", "Количество"
];

function getOrCreateVisitsArchiveSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(VISITS_ARCHIVE_SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(VISITS_ARCHIVE_SHEET_NAME);
    sheet.getRange(1, 1, 1, VISITS_ARCHIVE_HEADERS.length)
      .setValues([VISITS_ARCHIVE_HEADERS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, VISITS_ARCHIVE_HEADERS.length, 130);
    // текстом — чтобы даты/языки не превращались в другие типы
    sheet.getRange(1, 1, sheet.getMaxRows(), 7).setNumberFormat("@");
  }

  return sheet;
}

// Строки сводки как объекты (для computeStats)
function readVisitsArchive_() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_ARCHIVE_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return [];

  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, VISITS_ARCHIVE_HEADERS.length).getValues();
  const out = [];

  rows.forEach(function(r){
    const count = Number(r[7]) || 0;
    if (!count) return;

    const date = Object.prototype.toString.call(r[0]) === "[object Date]"
      ? Utilities.formatDate(r[0], APP_TIMEZONE, "yyyy-MM-dd")
      : String(r[0] || "").trim();

    const m = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return;

    out.push({
      date: date,
      rawDate: new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0),
      event: eventKeyFromLabel(String(r[1] || "pageview")),
      siteLang: String(r[2] || ""),
      browserLang: String(r[3] || ""),
      device: String(r[4] || ""),
      domain: String(r[5] || ""),
      country: String(r[6] || ""),
      count: count
    });
  });

  return out;
}

// Если удалить все строки до самого низа листа, Таблицы ругаются
// ("нельзя удалить все не закреплённые строки") — оставляем запасную
function ensureSpareRow_(sheet) {
  if (sheet.getMaxRows() <= sheet.getLastRow()) {
    sheet.insertRowsAfter(sheet.getMaxRows(), 1);
  }
}

// Сворачивает в сводку все подробные визиты раньше cutoff и удаляет их
// из листа "Visits". Тестовые визиты (с localhost и т.п.) в сводку не
// попадают — они просто удаляются. Возвращает, сколько строк убрано.
function archiveVisitsOlderThan_(cutoff) {

  const sheet = getOrCreateVisitsSheet();
  const last = sheet.getLastRow();
  if (last < 2) return 0;

  const tz = APP_TIMEZONE;
  const rows = sheet.getRange(2, 1, last - 1, VISITS_HEADERS.length).getValues();

  const agg = {};        // ключ -> строка сводки
  const oldRows = [];    // номера строк листа (1-based), подлежащие удалению

  rows.forEach(function(r, i){

    const raw = rawDateOf_(r);
    if (Object.prototype.toString.call(raw) !== "[object Date]" || isNaN(raw.getTime()) || raw >= cutoff) return;

    oldRows.push(i + 2);
    if (isTestVisit(r[VCOL.page], r[VCOL.ua])) return;

    const country = countryKey(r[VCOL.country] ||
      guessCountry(r[VCOL.timezone], r[VCOL.browserLang], r[VCOL.siteLang]));

    visitRowEvents_(r).forEach(function(ev){
      const rec = [
        Utilities.formatDate(raw, tz, "yyyy-MM-dd"),
        eventLabel(ev.event),
        String(ev.siteLang || ""),
        normalizeLangCode(r[VCOL.browserLang]),
        String(r[VCOL.device] || ""),
        String(r[VCOL.domain] || "") || "Прямой заход",
        country
      ];
      const key = rec.join("\u0001");
      if (!agg[key]) agg[key] = rec.concat([0]);
      agg[key][7]++;
    });
  });

  if (!oldRows.length) return 0;

  // Добавляем к уже имеющейся сводке
  const arch = getOrCreateVisitsArchiveSheet_();

  if (arch.getLastRow() > 1) {
    arch.getRange(2, 1, arch.getLastRow() - 1, VISITS_ARCHIVE_HEADERS.length).getValues().forEach(function(r){
      const date = Object.prototype.toString.call(r[0]) === "[object Date]"
        ? Utilities.formatDate(r[0], tz, "yyyy-MM-dd") : String(r[0] || "").trim();
      const rec = [date, String(r[1] || ""), String(r[2] || ""), String(r[3] || ""),
        String(r[4] || ""), String(r[5] || ""), String(r[6] || "")];
      const key = rec.join("\u0001");
      if (!agg[key]) agg[key] = rec.concat([0]);
      agg[key][7] += Number(r[7]) || 0;
    });
  }

  const out = Object.keys(agg).map(function(k){ return agg[k]; })
    .sort(function(a, b){ return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });

  if (out.length) {
    arch.getRange(2, 1, Math.max(arch.getMaxRows() - 1, 1), VISITS_ARCHIVE_HEADERS.length).clearContent();

    if (arch.getMaxRows() < out.length + 1) {
      arch.insertRowsAfter(arch.getMaxRows(), out.length + 1 - arch.getMaxRows());
    }

    arch.getRange(2, 1, out.length, 7).setNumberFormat("@");
    arch.getRange(2, 1, out.length, VISITS_ARCHIVE_HEADERS.length).setValues(out);
  }

  ensureSpareRow_(sheet);

  // Удаляем убранные строки снизу вверх сплошными блоками
  let end = oldRows.length - 1;
  while (end >= 0) {
    let start = end;
    while (start > 0 && oldRows[start - 1] === oldRows[start] - 1) start--;
    sheet.deleteRows(oldRows[start], end - start + 1);
    end = start - 1;
  }

  return oldRows.length;
}

// Ручная команда (Выполнить в редакторе): свернуть визиты старше
// VISITS_KEEP_DAYS дней — подробности последних дней остаются
function archiveOldVisits() {
  const moved = archiveVisitsOlderThan_(new Date(Date.now() - VISITS_KEEP_DAYS * 24 * 60 * 60 * 1000));
  updateDashboard();
  Logger.log("Свёрнуто в сводку визитов: " + moved);
}

// =======================
// ГАЛОЧКИ ОЧИСТКИ — в листах "Visits" (X1, Z1) и "Дашборд" (A3, F3).
// Работают и в приложении Google Таблицы на телефоне. После выполнения
// галочка снимается сама, результат пишется рядом (Visits!AB1 и строка
// "Обновлено" на Дашборде).
//   🧹 Очистить лист  — старые визиты сворачиваются в "VisitsArchive",
//                        лист Visits пустой, статистика СОХРАНЯЕТСЯ
//   🗑 Удалить ВСЁ     — стираются Visits и сводка, статистика с НУЛЯ
// (заявки в листе "Заявки" не затрагиваются)
// Срабатывают через уже установленный триггер checkStatusChanges
// ("При редактировании") — отдельный триггер не нужен.
// =======================
// Галочки стоят правее последнего столбца таблицы (поэтому сами сдвигаются, когда в таблицу вставляют новый столбец, как «Отзыв»)
const VISITS_CTRL = { keep: VISITS_HEADERS.length + 1, all: VISITS_HEADERS.length + 3, note: VISITS_HEADERS.length + 5 };
const DASH_CTRL = { row: 3, keep: 1, all: 6 };         // A3, F3
const CLEAR_NOTE_PROP = "VISITS_LAST_ACTION";

function ensureVisitsControls_(sheet) {

  if (sheet.getMaxColumns() < VISITS_CTRL.note + 1) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), VISITS_CTRL.note + 1 - sheet.getMaxColumns());
  }

  if (String(sheet.getRange(1, VISITS_CTRL.keep, 1, 3).getValues()[0].join("")).trim() !== "") return;

  sheet.getRange(1, VISITS_CTRL.keep).insertCheckboxes().setValue(false).setHorizontalAlignment("center");
  sheet.getRange(1, VISITS_CTRL.keep + 1).setValue("🧹 Очистить лист (статистика сохранится)").setFontWeight("bold");

  sheet.getRange(1, VISITS_CTRL.all).insertCheckboxes().setValue(false).setHorizontalAlignment("center");
  sheet.getRange(1, VISITS_CTRL.all + 1).setValue("🗑 Удалить ВСЁ (статистика с нуля)")
    .setFontWeight("bold").setFontColor("#c0392b");

  sheet.setColumnWidth(VISITS_CTRL.keep, 60);
  sheet.setColumnWidth(VISITS_CTRL.keep + 1, 290);
  sheet.setColumnWidth(VISITS_CTRL.all, 60);
  sheet.setColumnWidth(VISITS_CTRL.all + 1, 260);
  sheet.setColumnWidth(VISITS_CTRL.note, 380);
}

// Свернуть всё из Visits в сводку, лист Visits — пустой
function clearVisitsKeepStats_() {
  const moved = archiveVisitsOlderThan_(new Date(Date.now() + 24 * 60 * 60 * 1000));
  updateDashboard();
  return "Visits очищен (визитов убрано: " + moved + "), статистика сохранена";
}

// Удалить и Visits, и сводку
function clearVisitsAll_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const visits = getOrCreateVisitsSheet();
  const last = visits.getLastRow();

  if (last > 1) {
    ensureSpareRow_(visits);
    visits.deleteRows(2, last - 1);
  }

  const arch = ss.getSheetByName(VISITS_ARCHIVE_SHEET_NAME);
  if (arch && arch.getLastRow() > 1) {
    arch.getRange(2, 1, arch.getLastRow() - 1, VISITS_ARCHIVE_HEADERS.length).clearContent();
  }

  updateDashboard();
  return "удалено всё: Visits (" + Math.max(last - 1, 0) + " строк) и сводка — статистика с нуля";
}

// Вызывается из checkStatusChanges(e). Возвращает true, если правка была
// нажатием на галочку очистки (тогда статусы заявок проверять не нужно)
function handleControlEdit_(e) {

  if (!e || !e.range) return false;

  const sheet = e.range.getSheet();
  const name = sheet.getName();
  const col = e.range.getColumn();
  const row = e.range.getRow();

  let action = "";

  if (name === VISITS_SHEET_NAME && row === 1) {
    if (col === VISITS_CTRL.keep) action = "keep";
    if (col === VISITS_CTRL.all) action = "all";
  } else if (name === DASHBOARD_SHEET_NAME && row === DASH_CTRL.row) {
    if (col === DASH_CTRL.keep) action = "keep";
    if (col === DASH_CTRL.all) action = "all";
  }

  if (!action) return false;
  if (e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) return true;
  if (e.range.getValue() !== true) return true;     // галочку сняли — ничего не делаем

  const lock = LockService.getScriptLock();
  let message = "";

  try {
    lock.waitLock(20000);
    message = action === "keep" ? clearVisitsKeepStats_() : clearVisitsAll_();
  } catch (err) {
    message = "ошибка: " + err;
  } finally {
    try { lock.releaseLock(); } catch (x) { /* замок не был взят */ }
  }

  const stamp = Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm") + " — " + message;
  PropertiesService.getScriptProperties().setProperty(CLEAR_NOTE_PROP, stamp);

  const visits = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITS_SHEET_NAME);
  if (visits) {
    visits.getRange(1, VISITS_CTRL.note).setValue(stamp);
    visits.getRange(1, VISITS_CTRL.keep).setValue(false);   // галочки снимаются сами
    visits.getRange(1, VISITS_CTRL.all).setValue(false);
  }

  // Дашборд мог быть пересобран выше — снимаем галочки и на нём
  const dash = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(DASHBOARD_SHEET_NAME);
  if (dash) {
    dash.getRange(DASH_CTRL.row, DASH_CTRL.keep).setValue(false);
    dash.getRange(DASH_CTRL.row, DASH_CTRL.all).setValue(false);
    dash.getRange("A2").setValue(dashboardUpdatedText_());
  }

  return true;
}

// (Публичной выдачи статистики через веб-приложение больше нет — computeStats() работает только для листа "Дашборд".)

// ==========================================================
// ЖИВОЙ ДАШБОРД (лист "Дашборд")
// Полностью пересобирается при каждом визите/заявке — числа,
// таблицы, диаграммы и календарь-теплокарта всегда актуальны, без
// единого запроса извне. Можно запустить и вручную: в редакторе
// выбрать updateDashboard в списке функций сверху → ▶ Выполнить.
// ==========================================================
const DASHBOARD_SHEET_NAME = "Дашборд";

const LANGUAGE_META = {
  ru: { flag: "🇷🇺", name: "Русский" },
  pl: { flag: "🇵🇱", name: "Polski" },
  de: { flag: "🇩🇪", name: "Deutsch" },
  en: { flag: "🇬🇧", name: "English" },
  fr: { flag: "🇫🇷", name: "Français" },
  it: { flag: "🇮🇹", name: "Italiano" },
  es: { flag: "🇪🇸", name: "Español" },
  unknown: { flag: "🌐", name: "Неизвестно" }
};

function langMeta(code) {
  // только собственные ключи: значение вроде "constructor" не должно давать функцию Object вместо подписи
  return Object.prototype.hasOwnProperty.call(LANGUAGE_META, code) ? LANGUAGE_META[code] : { flag: "🌐", name: code };
}

function calendarCellColor(count, maxCount) {
  if (count === 0 || maxCount <= 0) return "#eef2f7";
  const ratio = count / maxCount;
  if (ratio <= 0.25) return "#cde2fb";
  if (ratio <= 0.5) return "#86b6ef";
  if (ratio <= 0.75) return "#3987e5";
  return "#184f95";
}

function calendarTextColor(bgColor) {
  return (bgColor === "#3987e5" || bgColor === "#184f95") ? "#ffffff" : "#0b0b0b";
}

// Раскладывает последние 35 дней в календарную сетку 5 недель ×
// 7 дней (Пн—Вс), как в обычном настенном календаре.
function buildCalendarGrid(dailySeries) {

  const tz = APP_TIMEZONE;
  const dayMs = 24 * 60 * 60 * 1000;

  const map = {};
  dailySeries.forEach(function(d){ map[d.date] = d.count; });

  const lastKey = dailySeries[dailySeries.length - 1].date;
  const lastDate = new Date(lastKey + "T00:00:00");
  const lastDow = (lastDate.getDay() + 6) % 7; // 0=Пн ... 6=Вс

  const weekEnd = new Date(lastDate.getTime() + (6 - lastDow) * dayMs);
  const gridStart = new Date(weekEnd.getTime() - (5 * 7 - 1) * dayMs);

  const grid = [];

  for (let w = 0; w < 5; w++) {
    const row = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(gridStart.getTime() + (w * 7 + d) * dayMs);
      const key = Utilities.formatDate(cellDate, tz, "yyyy-MM-dd");
      row.push({ date: cellDate, key: key, count: map.hasOwnProperty(key) ? map[key] : 0 });
    }
    grid.push(row);
  }

  return grid;

}

function pct(part, total) {
  if (!total) return "0%";
  return Math.round((part / total) * 100) + "%";
}

// Строка "Обновлено" на Дашборде + что делали галочками в последний раз
function dashboardUpdatedText_() {
  let text = "Обновлено: " + Utilities.formatDate(new Date(), APP_TIMEZONE, "dd.MM.yyyy HH:mm");
  const note = PropertiesService.getScriptProperties().getProperty(CLEAR_NOTE_PROP);
  if (note) text += "   ·   Последняя очистка: " + note;
  return text;
}

function updateDashboard() {

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(DASHBOARD_SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(DASHBOARD_SHEET_NAME);
  }

  // Полная переборка: старые диаграммы и содержимое убираем, чтобы
  // не плодить дубли при повторной сборке.
  sheet.getCharts().forEach(function(chart){ sheet.removeChart(chart); });
  sheet.clear();
  sheet.clearConditionalFormatRules();

  const stats = computeStats();
  const tz = APP_TIMEZONE;

  sheet.setColumnWidths(1, 8, 130);
  sheet.setColumnWidth(1, 190);
  sheet.setColumnWidth(6, 190);

  // --- Заголовок -----------------------------------------
  sheet.getRange("A1:H1").merge();
  sheet.getRange("A1")
    .setValue("📊 Статистика сайта — WEBWORKS")
    .setFontSize(16).setFontWeight("bold").setFontColor("#0b0b0b");

  sheet.getRange("A2:H2").merge();
  sheet.getRange("A2")
    .setValue(dashboardUpdatedText_())
    .setFontColor("#898781").setFontStyle("italic");

  // --- Очистка статистики одной галочкой (как на листе Visits) ---------
  // Подписи длиннее ячейки — переливаются на соседние пустые ячейки.
  sheet.getRange(DASH_CTRL.row, DASH_CTRL.keep).insertCheckboxes().setValue(false).setHorizontalAlignment("center");
  sheet.getRange(DASH_CTRL.row, DASH_CTRL.keep + 1)
    .setValue("🧹 Очистить лист Visits (статистика сохранится)").setFontWeight("bold");
  sheet.getRange(DASH_CTRL.row, DASH_CTRL.all).insertCheckboxes().setValue(false).setHorizontalAlignment("center");
  sheet.getRange(DASH_CTRL.row, DASH_CTRL.all + 1)
    .setValue("🗑 Удалить ВСЁ (статистика с нуля)").setFontWeight("bold").setFontColor("#c0392b");

  // --- KPI: просмотры -------------------------------------
  sheet.getRange("A4:E4").merge();
  sheet.getRange("A4").setValue("👁 ПРОСМОТРЫ")
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#2a78d6");

  const kpiLabels = ["Всего", "Сегодня", "Вчера", "За 7 дней", "За 30 дней"];
  const pv = stats.totals.pageviews;
  const kpiValues = [pv.allTime, pv.today, pv.yesterday, pv.last7, pv.last30];

  sheet.getRange(5, 1, 1, 5).setValues([kpiLabels]).setFontColor("#52514e").setFontWeight("bold");
  sheet.getRange(6, 1, 1, 5).setValues([kpiValues])
    .setFontSize(22).setFontWeight("bold").setFontColor("#0b0b0b").setNumberFormat("#,##0");
  sheet.setRowHeight(6, 34);

  // --- Воронка ---------------------------------------------
  sheet.getRange("A8:D8").merge();
  sheet.getRange("A8").setValue("🔻 ВОРОНКА (от посетителя до заявки)")
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#4a3aa7");

  const fo = stats.totals.formOpened.allTime;
  const is_ = stats.totals.inquiryStarted.allTime;
  const sent = stats.totals.inquiriesSent.allTime;

  const funnelRows = [
    ["📝 Пишут свои данные", fo, pct(fo, pv.allTime) + " от просмотров (нажали «Написать мне»)"],
    ["✍️ Начали заполнять", is_, pct(is_, fo) + " от открывших форму"],
    ["✅ Отправили заявку", sent, pct(sent, is_) + " от начавших"]
  ];

  sheet.getRange(9, 1, 3, 3).setValues(funnelRows);
  sheet.getRange(9, 1, 3, 1).setFontWeight("bold");
  sheet.getRange(9, 2, 3, 1).setFontSize(16).setFontWeight("bold").setNumberFormat("#,##0");
  sheet.getRange(9, 3, 3, 1).setFontColor("#898781");

  // --- Заявки по языку (рядом с воронкой) -----------------------
  sheet.getRange("F8:G8").merge();
  sheet.getRange("F8").setValue("🌍 ЗАЯВКИ ПО ЯЗЫКУ")
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#e34948");

  const inquiryLangEntries = Object.keys(stats.byInquiryLang)
    .map(function(code){ return { code: code, count: stats.byInquiryLang[code] }; })
    .sort(function(a, b){ return b.count - a.count; });

  const inquiryLangRows = inquiryLangEntries.length
    ? inquiryLangEntries.map(function(x){ var m = langMeta(x.code); return [m.flag + " " + m.name, x.count]; })
    : [["Пока нет заявок", 0]];

  sheet.getRange(9, 6, inquiryLangRows.length, 2).setValues(inquiryLangRows);
  sheet.getRange(9, 7, inquiryLangRows.length, 1).setNumberFormat("#,##0").setFontWeight("bold");

  // --- Язык просмотра сайта (реальный, не по браузеру) + диаграмма
  sheet.getRange("A13:C13").merge();
  sheet.getRange("A13").setValue("🌐 ЯЗЫК ПРОСМОТРА САЙТА")
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#1baf7a");

  sheet.getRange(14, 1, 1, 2).setValues([["Язык", "Просмотров"]]).setFontWeight("bold").setFontColor("#52514e");

  const langEntries = Object.keys(stats.bySiteLang)
    .map(function(code){ return { code: code, count: stats.bySiteLang[code] }; })
    .sort(function(a, b){ return b.count - a.count; });

  const topLangs = langEntries.slice(0, 5);
  const otherLangsCount = langEntries.slice(5).reduce(function(s, x){ return s + x.count; }, 0);

  const langRows = topLangs.map(function(x){ var m = langMeta(x.code); return [m.flag + " " + m.name, x.count]; });
  while (langRows.length < 5) langRows.push(["—", 0]);
  langRows.push(["🌐 Другие", otherLangsCount]);

  sheet.getRange(15, 1, 6, 2).setValues(langRows);
  sheet.getRange(15, 2, 6, 1).setNumberFormat("#,##0");

  if (pv.allTime > 0) {
    const langChart = sheet.newChart()
      .setChartType(Charts.ChartType.PIE)
      .addRange(sheet.getRange(15, 1, 6, 2))
      .setPosition(13, 4, 0, 0)
      .setOption("title", "Язык просмотра сайта")
      .setOption("pieHole", 0.4)
      .setOption("width", 420).setOption("height", 260)
      .setOption("colors", ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#898781"])
      .build();
    sheet.insertChart(langChart);
  }

  // --- Устройство --------------------------------------------
  sheet.getRange("A28:C28").merge();
  sheet.getRange("A28").setValue("📱 УСТРОЙСТВО")
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#eda100");

  sheet.getRange(29, 1, 1, 2).setValues([["Устройство", "Просмотров"]]).setFontWeight("bold").setFontColor("#52514e");

  const mobileCount = stats.byDevice.mobile || 0;
  const desktopCount = stats.byDevice.desktop || 0;

  sheet.getRange(30, 1, 2, 2).setValues([["📱 Mobile", mobileCount], ["🖥 Desktop", desktopCount]]);
  sheet.getRange(30, 2, 2, 1).setNumberFormat("#,##0");

  if (pv.allTime > 0) {
    const deviceChart = sheet.newChart()
      .setChartType(Charts.ChartType.COLUMN)
      .addRange(sheet.getRange(30, 1, 2, 2))
      .setPosition(28, 4, 0, 0)
      .setOption("title", "Устройства посетителей")
      .setOption("width", 420).setOption("height", 220)
      .setOption("legend", "none").setOption("colors", ["#2a78d6"])
      .build();
    sheet.insertChart(deviceChart);
  }

  // --- Источники перехода --------------------------------------
  sheet.getRange("A43:C43").merge();
  sheet.getRange("A43").setValue("🔗 ИСТОЧНИКИ ПЕРЕХОДА (топ-10)")
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#e34948");

  sheet.getRange(44, 1, 1, 2).setValues([["Источник", "Просмотров"]]).setFontWeight("bold").setFontColor("#52514e");

  const refRows = stats.topReferrers.length
    ? stats.topReferrers.map(function(r){ return [safeCell_(r.domain), r.count]; })
    : [["Пока нет данных", 0]];
  while (refRows.length < 10) refRows.push(["", ""]);

  sheet.getRange(45, 1, 10, 2).setValues(refRows);
  sheet.getRange(45, 2, 10, 1).setNumberFormat("#,##0");

  if (stats.topReferrers.length > 0) {
    const refChart = sheet.newChart()
      .setChartType(Charts.ChartType.BAR)
      .addRange(sheet.getRange(45, 1, Math.min(10, stats.topReferrers.length), 2))
      .setPosition(43, 4, 0, 0)
      .setOption("title", "Топ источников перехода")
      .setOption("width", 420).setOption("height", 260)
      .setOption("legend", "none").setOption("colors", ["#2a78d6"])
      .build();
    sheet.insertChart(refChart);
  }

  // --- Календарь просмотров (теплокарта, 5 недель) -------------
  sheet.getRange("A60:H60").merge();
  sheet.getRange("A60").setValue("📅 КАЛЕНДАРЬ ПРОСМОТРОВ (последние 5 недель)")
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#2a78d6");

  const weekdayLabels = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  sheet.getRange(61, 1, 1, 7).setValues([weekdayLabels])
    .setFontWeight("bold").setFontColor("#52514e").setHorizontalAlignment("center");

  const grid = buildCalendarGrid(stats.dailySeries);
  const maxCount = Math.max.apply(null, [0].concat(stats.dailySeries.map(function(d){ return d.count; })));

  for (let w = 0; w < grid.length; w++) {
    const row = grid[w];
    const rowIndex = 62 + w;

    for (let d = 0; d < row.length; d++) {
      const cell = sheet.getRange(rowIndex, d + 1);
      const info = row[d];
      const bg = calendarCellColor(info.count, maxCount);

      cell.setValue(Utilities.formatDate(info.date, tz, "d"))
        .setBackground(bg).setFontColor(calendarTextColor(bg))
        .setHorizontalAlignment("center").setFontWeight("bold");

      cell.setNote(Utilities.formatDate(info.date, tz, "dd.MM.yyyy") + ": " + info.count + " просм.");
    }

    sheet.setRowHeight(rowIndex, 28);
  }

  // --- Страны посетителей -----------------------------------------
  sheet.getRange("A68:C68").merge();
  sheet.getRange("A68").setValue("🌍 СТРАНЫ ПОСЕТИТЕЛЕЙ (топ-10)")
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#1baf7a");

  sheet.getRange(69, 1, 1, 2).setValues([["Страна", "Просмотров"]]).setFontWeight("bold").setFontColor("#52514e");

  const countryRows = stats.topCountries.length
    ? stats.topCountries.map(function(c){ return [safeCell_(c.country), c.count]; })
    : [["Пока нет данных", 0]];
  while (countryRows.length < 10) countryRows.push(["", ""]);

  sheet.getRange(70, 1, 10, 2).setValues(countryRows);
  sheet.getRange(70, 2, 10, 1).setNumberFormat("#,##0");

  if (stats.topCountries.length > 0) {
    const countryChart = sheet.newChart()
      .setChartType(Charts.ChartType.BAR)
      .addRange(sheet.getRange(70, 1, Math.min(10, stats.topCountries.length), 2))
      .setPosition(68, 4, 0, 0)
      .setOption("title", "Страны посетителей")
      .setOption("width", 420).setOption("height", 260)
      .setOption("legend", "none").setOption("colors", ["#1baf7a"])
      .build();
    sheet.insertChart(countryChart);
  }

  // --- Пояснение внизу -------------------------------------------
  sheet.getRange("A83:H83").merge();
  sheet.getRange("A83")
    .setValue("ℹ️ Без IP/геолокации: страна — догадка по часовому поясу браузера, а если он не распознан — по языку браузера или сайта. Один визит = один посетитель (пока открыта вкладка), язык — какие языки он реально видел. Обновляется автоматически (не чаще раза в пару минут) и при каждой заявке.")
    .setFontColor("#898781").setFontStyle("italic").setWrap(true);

  sheet.setFrozenRows(2);
  sheet.getRange(1, 1, 83, 8).setFontFamily("Arial");

}

// ===== Письмо-приглашение оставить отзыв (кабинет → клиенту) =====
const WW_LOGO_B64 = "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";
function escHtml_(t){ return String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
// Красивый номер отзыва: R-0001, R-0002… (следующий после наибольшего в листе)
function nextReviewId_(sheet) {
  let max = 0;
  const last = sheet.getLastRow();
  if (last > 1) sheet.getRange(2, 1, last - 1, 1).getValues().forEach(function(r){
    const m = String(r[0]).match(/^R-(\d+)$/);
    if (m) max = Math.max(max, Number(m[1]));
  });
  // счётчик хранится отдельно: номер не повторяется, даже если отзывы удалили (иначе кабинет принял бы новый отзыв за удалённый старый)
  const props = PropertiesService.getScriptProperties();
  const next = Math.max(max, Number(props.getProperty("REVIEW_SEQ") || 0)) + 1;
  props.setProperty("REVIEW_SEQ", String(next));
  return "R-" + ("0000" + next).slice(-4);
}
function reviewMail_(p) {
  const want = PropertiesService.getScriptProperties().getProperty("REVIEWS_KEY") || "";
  if (!want || String(p.key || "") !== want) return jsonResponse_({ status: "error", message: "unavailable" });
  const to = String(p.to || "").trim(), link = String(p.link || "");
  if (!isValidEmail_(to)) return jsonResponse_({ status: "error", message: "bad_email" });
  if (link.indexOf("https://webworks-studio.com/") !== 0) return jsonResponse_({ status: "error", message: "bad_link" });
  if (MailApp.getRemainingDailyQuota() <= 0) return jsonResponse_({ status: "error", message: "quota" });
  const subject = String(p.subject || "WebWorks").slice(0, 150), btn = String(p.btn || "Review").slice(0, 60);
  const text = String(p.text || "").slice(0, 800);
  const html = '<div style="background:#f3f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">'
    + '<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:14px;padding:32px 28px;text-align:center;color:#1b2333">'
    + '<img src="cid:wwlogo" width="120" height="120" alt="WebWorks" style="display:block;margin:0 auto 14px;border-radius:26px">'
    + '<div style="font-size:22px;font-weight:700;margin-bottom:18px">WebWorks</div>'
    + '<p style="font-size:16px;line-height:1.55;margin:0 0 24px">' + escHtml_(text).replace(/\n/g, "<br>") + '</p>'
    + '<a href="' + escHtml_(link) + '" style="display:inline-block;background:#3b6cf6;color:#fff;text-decoration:none;font-weight:700;padding:13px 28px;border-radius:10px;font-size:16px">' + escHtml_(btn) + '</a>'
    + '<p style="font-size:12px;color:#8a93a6;margin:22px 0 0;word-break:break-all">' + escHtml_(link) + '</p>'
    + '</div></div>';
  try {
    MailApp.sendEmail({
      to: to, subject: subject, name: SENDER_NAME, body: text + "\n\n" + link, htmlBody: html,
      inlineImages: { wwlogo: Utilities.newBlob(Utilities.base64Decode(WW_LOGO_B64), "image/jpeg", "logo.jpg") }
    });
  } catch (err) { return jsonResponse_({ status: "error", message: "send_failed" }); }
  return jsonResponse_({ status: "ok" });
}
