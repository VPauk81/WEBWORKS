# WEBWORKS

Landing page / portfolio site for web development and business solutions — websites, online calculators, product configurators and order-automation tools for small and medium businesses across Europe.

Static site, no framework — plain HTML/CSS/JS. One small build step (Python, no packages) writes the seven language pages.

## Structure

```
index.html               Root address: redirects to en/ (keeps #hash, e.g. #project1)
en/ pl/ de/ fr/ it/ es/ ru/   index.html of each language — GENERATED, do not edit by hand
src/page-template.html   Source of the language pages (English text + markup)
tools/build_langs.py     Builds the seven language pages from the template + TRANSLATIONS
index-legacy.html        Old single page (language switched by JS) — kept until the new pages are approved
css/style.css            All styles (shared by every language)
js/script.js             TRANSLATIONS, language switcher, demo calculators, order form (shared)
js/emblem.js             WebWorks logo: rotating globe with W (header of every page + browser-tab icon)
images/                  Site images / screenshots
demos/autoservice/       Full "Auto Service" demo website (own index.html, css/, js/) —
                         opened from the Project 1 card; its screenshot is images/autoservice-demo.jpg
google-apps-script/      Backend for the "Tell me about your project" form (see below)
```

## Features

- **7 languages** (EN / PL / DE / FR / IT / ES / RU), each at its own address: `/WEBWORKS/en/`, `/pl/`, `/de/`, `/fr/`, `/it/`, `/es/`, `/ru/`. The flags are ordinary links between these pages; the root address opens English. All texts live in the `TRANSLATIONS` object at the top of `js/script.js` (matched via `data-i18n="key"`); markup lives in `src/page-template.html`. After changing either, run `python tools/build_langs.py` and commit the regenerated `xx/index.html` files too.
- **Demo project mockups** — service calculator, booking widget, product configurator, order list, and a contact form with live validation (name / email format / phone with a real country-code picker), all client-side only.
- SEO basics wired in: Open Graph, Twitter Card, JSON-LD (`ProfessionalService`), canonical URL — search `REPLACE_WITH_YOUR_DOMAIN` in `index.html` once the site has a real domain.

## SEO and the site address

- The public address of the site lives in ONE place: `tools/site.config.json` (`base_url`). `python tools/build_langs.py` writes it into every language page (canonical, hreflang, Open Graph, JSON-LD), `sitemap.xml`, `robots.txt` and the root redirect.
- After buying a domain: change `base_url`, rebuild, then also update `SITE_URL` and the `vpauk81.github.io` host check (`isRealVisit`) in `js/script.js`, and the "Back" links in `demos/*`.
- Note: search engines read `robots.txt` only at the root of a host. On `vpauk81.github.io/WEBWORKS/` it is not at the root, so submit `sitemap.xml` in Google Search Console / Bing Webmaster Tools instead; with a custom domain `robots.txt` works as written.

## Local preview

Run `python -m http.server` in the site folder and open http://localhost:8000/en/ (the language pages load the shared files from `../`).

## "Tell me about your project" form — connecting the real backend

Same approach as the Arduino/ESP32 Firmware Studio site: the page POSTs to a Google Apps Script Web App, which appends a row to a Google Sheet and emails a notification. Until this is set up, the form still works via a `mailto:` fallback.

1. Create a new Google Sheet, add a sheet/tab named `Заявки` (or change `SHEET_NAME` in the script to match).
2. In the Sheet, open **Extensions → Apps Script**, delete the placeholder code, and paste in `google-apps-script/Web_Code.gs`.
3. Replace `SPREADSHEET_ID` in the script with the Sheet's ID (from its URL: `.../spreadsheets/d/THIS_PART/edit`).
4. **Deploy → New deployment → Web app** — Execute as **Me**, Who has access **Anyone** — Deploy, and copy the Web App URL.
5. In `js/script.js`, replace `WEBWORKS_SCRIPT_URL = "REPLACE_WITH_YOUR_APPS_SCRIPT_WEB_APP_URL"` with that URL.
6. **One extra one-time step for the status-change emails to work:** in the Apps Script editor, open **Триггеры** (the clock icon on the left) → **Добавить триггер** → function `checkStatusChanges` → event source "Из таблицы" → event type "При редактировании" → Save (and authorize again when asked). Without this trigger, the status dropdown in column B still works, but changing it won't email the client or recolor the row.

Whenever `google-apps-script/Web_Code.gs` changes in this repo afterwards, re-paste it into the same Apps Script project and redeploy as a **new version** of the *same* deployment (Deploy → Manage deployments → ✏️ → Version: New version) — this keeps the same Web App URL, no need to touch `WEBWORKS_SCRIPT_URL` again.

### What the sheet does

- **Заявки** (main sheet) — one row per inquiry: ID, status (dropdown, see below), whether the client confirmation email sent, date, language, name, email, phone (forced to plain text so `+48...` doesn't trigger a formula error), WhatsApp/Viber/Telegram checkmarks, and description (shown as "📝 см. примечание" — hover the cell to read the full text, kept in a note instead of stretching the row).
- **Статус column** — click any cell to pick from 🟢 Новый → 🟡 Проверяется → 🟠 Ожидает оплаты → 🔵 В работе → 🟣 Готово → 📦 Отправлен → ✔️ Завершён → ❌ Отменён. The row's background color updates to match, and (once the trigger from step 6 is installed) the client automatically gets an email about the new status, written in whichever language they used the site in.
- **Visits** sheet — created automatically on first visit. Lightweight, no-IP/geolocation beacons (page language, browser language, timezone, referrer, device, screen size) for `pageview`, `language_view`, `inquiry_form_opened` and `inquiry_started` events.
- **Дашборд** sheet — the statistics (visits/inquiries today/yesterday/7d/30d/all-time, languages, top referrers, device and country breakdown, 35-day calendar), rebuilt automatically from the Visits and Заявки sheets. It is visible only to people who can open the Google Sheet; the numbers are computed inside the script by `computeStats()` / `updateDashboard()` and are **not** served over the web.
- **Public service routes are disabled.** The Web App no longer returns statistics: `?action=stats` and `?action=setup` both answer `{"status":"error","message":"unavailable"}` (there is no `STATS_KEY` any more). Do not rely on any public statistics URL. If the Visits columns ever need refreshing by hand, open the Apps Script editor, pick the function `setupVisitsSheet` in the function list and press **Run** (they are also checked automatically on visits).
- **Owner e-mail** — notifications go to the address in the `OWNER_EMAIL` script property (Project settings → Script properties); if it is not set, the script falls back to `LEGACY_OWNER_EMAIL` in `Web_Code.gs`, then to the account the script runs as.

## To do before going live

- Replace the `[ЦЕНА]` placeholders in the Prices section with the real prices (all seven languages share them: search `[ЦЕНА]` in `src/page-template.html`, then rebuild).
- Add an Impressum / privacy policy page (required for advertising to a German audience; the visit statistics also send language, time zone, device and referrer to the Apps Script).
- Set the `OWNER_EMAIL` script property in Apps Script (then the address can be removed from `LEGACY_OWNER_EMAIL` in `Web_Code.gs`). Statistics are no longer public (see "What the sheet does"), nothing to configure for that.
- If a custom domain is bought: see "SEO and the site address" above.
- After any change to the Apps Script file: re-paste `google-apps-script/Web_Code.gs` and redeploy (see above).
- `index-legacy.html` (old single-page version) can be deleted once the language pages are live and approved.

`_config.yml` keeps the working folders (`src/`, `tools/`, `google-apps-script/`, `index-legacy.html`, `README.md`) out of the published site; it changes no GitHub Pages setting.
