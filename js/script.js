(function(){
  "use strict";

  /* Open the page from the top - but ONLY until the visitor starts to touch / scroll / type.
     (An earlier version also did this on the window "load" event; on a slow phone that event can
     arrive seconds later and yanked people back to the top while they were already watching the video.) */
  (function(){
    try { if ("scrollRestoration" in history){ history.scrollRestoration = "manual"; } } catch (e) { /* ignore */ }
    var touched = false;
    ["wheel", "touchstart", "touchmove", "mousedown", "keydown", "pointerdown"].forEach(function(evt){
      window.addEventListener(evt, function(){ touched = true; }, { once: true, passive: true });
    });
    function toTop(){ if (!touched && !location.hash && window.pageYOffset > 0){ window.scrollTo(0, 0); } }
    toTop();
    document.addEventListener("DOMContentLoaded", toTop);
    window.addEventListener("pageshow", function(e){ if (e.persisted) toTop(); });
  })();


  /* ========================================================
     TRANSLATIONS
     Edit the text on the right-hand side of each ":" to change
     what appears on the site. Keys must stay the same, since
     they are matched to data-i18n="..." attributes in the HTML.
     ======================================================== */
  var TRANSLATIONS = {
    en: {
      meta_title: "Web Development & Business Solutions | WEBWORKS",
      meta_description: "Websites, online calculators, product configurators and business tools for small and medium businesses across Europe.",

      nav_services: "Services", nav_projects: "Projects", nav_process: "Process", nav_contact: "Contact", nav_cta: "Start a Project",

      hero_title: "Web tools for business that simply work.",
      fold_show: "Show", fold_hide: "Hide",
      hero_sub: "Websites, calculators, configurators and order systems for businesses across Europe.",
      hero_cta_primary: "View Projects", hero_cta_secondary: "Start a Project", hero_cta_video: "Video guide",
      video_title: "See it in two minutes", video_intro: "A short video about the services and the six demo websites — with a voice-over in your language.", video_aria: "Introduction video", video_play: "Play video", video_sound: "The video has sound: turn it on or put on headphones.", video_vol_group: "Volume", video_quieter: "Quieter", video_louder: "Louder", video_mute_toggle: "Sound on / off", video_playpause: "Play / pause", video_full: "Fullscreen", video_seek: "Position",
      stat_languages: "languages supported", stat_services: "services offered", stat_mobile: "mobile-friendly",

      services_title: "Services",
      services_intro: "From a landing page to a full configurator.",
      service_1_t: "Business Websites", service_1_d: "Clear, fast websites that explain what you do and make it easy to get in touch.",
      service_2_t: "Landing Pages", service_2_d: "Focused single-page sites built around one offer and one clear action.",
      service_3_t: "Online Calculators", service_3_d: "Interactive price or estimate calculators your customers can use themselves.",
      service_4_t: "Product Configurators", service_4_d: "Step-by-step configurators for choosing components, options and add-ons.",
      service_5_t: "Order Forms", service_5_d: "Structured forms that collect exactly the information you need, cleanly.",
      service_6_t: "Google Sheets Integration", service_6_d: "Orders and form submissions saved automatically to a spreadsheet you already use.",
      service_7_t: "Automatic Email Notifications", service_7_d: "You and your customer are both notified the moment an order comes in.",
      service_8_t: "Custom Business Tools", service_8_d: "Small internal tools built around how your business actually works.",
      service_9_t: "Mobile-friendly Websites", service_9_d: "Every project is built and tested to work properly on a phone first.",

      build_title: "What I Build",
      build_intro: "Core pieces, combined for each business.",
      build_1_t: "Business Websites", build_1_d: "A clear online presence for your business.",
      build_2_t: "Online Calculators", build_2_d: "Instant estimates based on customer input.",
      build_3_t: "Product Configurators", build_3_d: "Guided selection of components and options.",
      build_4_t: "Order Systems", build_4_d: "Structured requests from customer to inbox.",
      build_5_t: "Google Sheets Integrations", build_5_d: "Orders logged where you already work.",
      build_6_t: "Email Automation", build_6_d: "Automatic notifications for every order.",
      build_7_t: "Custom Web Applications", build_7_d: "Small tools shaped around your workflow.",
      build_8_t: "Mobile-first Design", build_8_d: "Built for a phone screen, not just a desktop.",

      projects_title: "Selected Projects",
      projects_intro: "Demo concepts built to show how the finished product could look and work — not live client projects.",
      project_demo_tag: "Demo concept",

      featured_badge: "Live project — not a demo",
      featured_title: "Arduino / ESP32 Firmware Studio",
      featured_desc: "A real, working ordering site: pick the options, the price is calculated automatically, and the order goes straight to the owner. I can build one like it for your business.",
      featured_cta: "Open Live Site →",
      featured_device_mobile: "Works great on phones",
      featured_device_tablet: "on tablets",
      featured_device_desktop: "and on computers",

      p1_category: "Auto Service", p1_title: "Car Service Website",
      p1_desc: "A complete website for a car service: services with prices, a price list, reviews, FAQ and online booking.",
      p1_feat_1: "7 languages: EN / PL / DE / FR / IT / ES / RU",
      p1_feat_2: "Online booking: make, model, year and engine type",
      p1_feat_3: "Price list with tabs, GDPR consent in the form",
      p1_feat_4: "Works on phones, tablets and computers",
      p1_cta: "Open demo site →",

      p2_category: "Barbershop", p2_title: "Booking Website",
      p2_desc: "A complete website for a barbershop: services and prices, barbers, reviews, FAQ and a 4-step online booking.",
      p2_feat_1: "7 languages: EN / PL / DE / FR / IT / ES / RU",
      p2_feat_2: "Booking: services, barber, day and free time slot",
      p2_feat_3: "Confirmation with a booking code and calendar file",
      p2_feat_4: "Works on phones, tablets and computers",
      p2_cta: "Open demo site →",

      p3_category: "Electronics", p3_title: "Product Configurator",
      p3_desc: "A complete site for custom Arduino / ESP32 devices: a configurator with live price and build time, ready-made kits and a quote request with the e-mails you and your customer receive.",      p3_feat_1: "7 languages: EN / PL / DE / FR / IT / ES / RU", p3_feat_2: "Working configurator: pick parts, see the price and build time",      p3_feat_3: "Ready-made kits and a quote request you can try", p3_feat_4: "Works on phones, tablets and computers",      p3_cta: "Open demo site →",
      p3_mock_title: "Board Configurator", p3_mock_label1: "Controller", p3_mock_label2: "Display", p3_mock_total_label: "Configuration total",
      p3_opt_b1: "Arduino Uno", p3_opt_b2: "ESP8266", p3_opt_b3: "ESP32",
      p3_opt_d1: "None", p3_opt_d2: "LCD 16x2", p3_opt_d3: "OLED", p3_opt_d4: "TFT touch",
      p3_mod1: "Wi-Fi module", p3_mod2: "Relay module", p3_mod3: "Sensor kit",

      p4_category: "Business Tools", p4_title: "Order Management",
      p4_desc: "A complete site for order management: order form, Google Sheets view, status board and the e-mail the customer receives.",
      p4_feat_1: "7 languages: EN / PL / DE / FR / IT / ES / RU", p4_feat_2: "Working demo: place an order and change its status",
      p4_feat_3: "Automatic e-mail preview at every status change", p4_feat_4: "Works on phones, tablets and computers",
      p4_cta: "Open demo site →",
      p4_mock_title: "Orders", p4_status_new: "New", p4_status_progress: "Processing", p4_status_done: "Shipped",

      p5_category: "Contact Forms", p5_title: "Clear Contact Form",
      p5_desc: "A complete site for contact forms: live validation, a phone field with a country picker, an inbox view and the e-mails you and your customer receive.",
      p5_feat_1: "7 languages: EN / PL / DE / FR / IT / ES / RU", p5_feat_2: "Working demo: send a message and see your inbox",
      p5_feat_3: "Phone check by country, e-mail and name validation", p5_feat_4: "Works on phones, tablets and computers",
      p5_cta: "Open demo site →",
      p6_category: "Beauty Salon", p6_title: "Beauty Studio Website",
      p6_desc: "A complete website for a women's beauty studio: services with prices, a nail-shade picker, masters, online booking in four steps and the e-mails you and your client receive.",
      p6_feat_1: "7 languages: EN / PL / DE / FR / IT / ES / RU", p6_feat_2: "Try a nail shade and add it to your booking",
      p6_feat_3: "Pick a master, a day and a time, then confirm", p6_feat_4: "Works on phones, tablets and computers",
      p6_cta: "Open demo site →",
      alt_p6: "Screenshot of the Bloom beauty studio demo website",
      p5_mock_title: "New Order", p5_label_name: "Name", p5_ph_name: "John Smith",
      p5_label_email: "Email", p5_ph_email: "name@mail.com",
      p5_label_phone: "Phone", p5_ph_phone: "512 345 678",
      p5_submit: "Send Request",
      p5_demo_sent: "Demo only — this is where a real submission confirmation would appear.",
      p5_email_latin_only: "⚠ Email can only be entered using Latin letters and digits (Cyrillic and special characters like * / are not allowed)",

      process_title: "How It Works", process_intro: "A short, clear process from first message to a live site.",
      process_1_t: "Discuss", process_1_d: "We talk through what you need, who it's for, and what success looks like.",
      process_2_t: "Build", process_2_d: "I design and build the site or tool, keeping you updated as it takes shape.",
      process_3_t: "Review", process_3_d: "You test everything, and we adjust the details so it fits how you work.",
      process_4_t: "Launch", process_4_d: "The project goes live, and you get everything you need to keep running it.",

      why_title: "Why Work With Me", why_intro: "No agency overhead, no inflated promises — just a direct way of working.",
      why_1_t: "Practical solutions", why_1_d: "Built around what your business actually needs, not extra features you'll never use.",
      why_2_t: "Mobile-friendly", why_2_d: "Every project works properly on a phone, not only on a desktop screen.",
      why_3_t: "Clear communication", why_3_d: "You'll always know what stage the project is at and what happens next.",
      why_4_t: "Custom functionality", why_4_d: "Calculators, configurators and forms built around your exact process.",
      why_5_t: "Fast development", why_5_d: "Small, focused projects that move quickly without cutting corners.",
      why_6_t: "Transparent process", why_6_d: "No hidden steps — you can see the project as it's being built.",

      case_label: "Case study",
      case_title: "How the Firmware Studio works — from task to result",
      case_task_t: "Task",
      case_task_d: "Let customers put together a custom Arduino / ESP32 firmware order on their own and see the price right away — without phone calls or long back-and-forth messages.",
      case_solution_t: "Solution",
      case_sol_1: "Configurator: Arduino ⇄ ESP32, controller, displays, LEDs and 4 categories of modules",
      case_sol_2: "Live price in PLN plus the current EUR exchange rate",
      case_sol_3: "Prices come from a Google Sheets price list — change it there, and the site updates",
      case_sol_4: "Orders land in a spreadsheet with an ID and status; the client gets an email in their language at every status change",
      case_result_t: "Result",
      case_result_d: "The customer builds the order and sees the price on their own — in their language, on a phone or a computer. I get a complete, structured order in a spreadsheet and by email, and the customer is kept up to date automatically.",
      case_fact_langs: "site languages",
      case_fact_countries: "countries in the phone picker",
      case_fact_statuses: "order statuses with auto-emails",
      case_fact_bp: "Lighthouse Best Practices",

      guar_title: "Guarantees",
      guar_intro: "What you can count on when we work together.",
      guar_1_t: "Reply within 24 hours",
      guar_1_d: "Every inquiry gets a personal reply — in your language — within a day.",
      guar_2_t: "30 days of free fixes",
      guar_2_d: "After launch, I fix any bugs and make small text or image changes free of charge for 30 days.",
      guar_3_t: "The site is 100% yours",
      guar_3_d: "You get the full source code, the domain and every login — no lock-in, no hidden subscriptions.",
      quality_title: "Measured quality",
      quality_note: "Google Lighthouse results for this very site — mobile test, 26.09.2026.",
      q_perf: "Performance", q_a11y: "Accessibility", q_bp: "Best Practices", q_seo: "SEO",

      share_copy: "Copy Link", share_copied: "Copied!", share_button: "Share", share_channel_title: "Share the site",

      contact_line1: "Have a project?", contact_line2: "Let's build it.", contact_cta: "Contact Me",

      inquiry_title: "Tell me about your project", inquiry_intro: "Write in whatever language is easiest for you — describe what you want, and I'll reply by email.",
      inquiry_label_name: "Your name", inquiry_ph_name: "John Smith",
      inquiry_label_email: "Your email", inquiry_ph_email: "name@mail.com",
      inquiry_label_phone: "Phone (optional)", inquiry_ph_phone: "512 345 678",
      inquiry_messenger_question: "This number also has:",
      inquiry_messenger_none: "None",
      inquiry_label_message: "What do you want on your site?", inquiry_ph_message: "Describe your business, what the site should do, any examples you like...",
      inquiry_err_name: "Please enter your name.",
      inquiry_err_email_required: "Please enter your email.",
      inquiry_err_email_invalid: "Please enter a valid email address.",
      inquiry_err_phone_invalid: "Check the phone number for the selected country.",
      inquiry_err_message: "Please describe your project in more detail (at least 20 characters).",
      inquiry_msg_counter: "Characters entered: {len} (minimum {min})",
      inquiry_submit: "Send",
      inquiry_sending: "Sending...",
      inquiry_send_again: "To send another one, change or add something to the project description.",
      inquiry_note: "Sent straight to me — write in your own language, no phone call needed.",
      inquiry_sent: "Sent! I'll get back to you by email.",
      inquiry_sent_btn: "Sent ✓",
      contact_whatsapp_link: "Message me",
      contact_github_link: "View on GitHub",
      footer_rights: "All rights reserved.",

      /* Attribute texts: screen-reader labels, image alt text, hover tooltips */
      aria_nav_main: "Main menu", aria_nav_mobile: "Mobile menu", aria_nav_footer: "Footer menu",
      aria_lang: "Language", aria_menu: "Menu",
      alt_hero: "Writing code for a client project",
      alt_featured: "Screenshot of the live Arduino / ESP32 Firmware Studio site",
      alt_p1: "Screenshot of the AutoService demo website",
      alt_p2: "Screenshot of the Crown & Blade barbershop demo website", alt_p3: "Screenshot of the VoltForge electronics demo website", alt_p4: "Screenshot of the OrderFlow business tools demo website", alt_p5: "Screenshot of the ClearForm contact forms demo website",
      title_p5_demo: "Demo interface — not a live order form",
      title_inquiry_submit: "Sends your message"
    },

    pl: {
      meta_title: "Tworzenie stron i rozwiązania biznesowe | WEBWORKS",
      meta_description: "Strony internetowe, kalkulatory online, konfiguratory produktów i narzędzia biznesowe dla małych i średnich firm w Europie.",

      nav_services: "Usługi", nav_projects: "Projekty", nav_process: "Proces", nav_contact: "Kontakt", nav_cta: "Rozpocznij projekt",

      hero_title: "Narzędzia webowe dla firm, które po prostu działają.",
      fold_show: "Pokaż", fold_hide: "Ukryj",
      hero_sub: "Strony, kalkulatory, konfiguratory i systemy zamówień dla firm w całej Europie.",
      hero_cta_primary: "Zobacz projekty", hero_cta_secondary: "Rozpocznij projekt", hero_cta_video: "Wideo-instrukcja",
      video_title: "Zobacz w dwie minuty", video_intro: "Krótki film o usługach i sześciu stronach demo — z lektorem w Twoim języku.", video_aria: "Film wprowadzający", video_play: "Odtwórz wideo", video_sound: "Wideo ma dźwięk: włącz go lub załóż słuchawki.", video_vol_group: "Głośność", video_quieter: "Ciszej", video_louder: "Głośniej", video_mute_toggle: "Dźwięk wł./wył.", video_playpause: "Odtwórz / pauza", video_full: "Pełny ekran", video_seek: "Pozycja",
      stat_languages: "obsługiwanych języków", stat_services: "oferowanych usług", stat_mobile: "gotowe na telefony",

      services_title: "Usługi",
      services_intro: "Od prostej strony po pełny konfigurator.",
      service_1_t: "Strony firmowe", service_1_d: "Przejrzyste, szybkie strony, które jasno pokazują, czym się zajmujesz, i ułatwiają kontakt.",
      service_2_t: "Strony docelowe (Landing Page)", service_2_d: "Jednostronicowe witryny skupione wokół jednej oferty i jednego jasnego działania.",
      service_3_t: "Kalkulatory online", service_3_d: "Interaktywne kalkulatory cen lub wycen, z których klienci korzystają samodzielnie.",
      service_4_t: "Konfiguratory produktów", service_4_d: "Konfiguratory krok po kroku do wyboru komponentów, opcji i dodatków.",
      service_5_t: "Formularze zamówień", service_5_d: "Uporządkowane formularze zbierające dokładnie te informacje, których potrzebujesz.",
      service_6_t: "Integracja z Google Sheets", service_6_d: "Zamówienia i zgłoszenia z formularzy zapisywane automatycznie w arkuszu, z którego już korzystasz.",
      service_7_t: "Automatyczne powiadomienia e-mail", service_7_d: "Ty i Twój klient otrzymujecie powiadomienie w chwili złożenia zamówienia.",
      service_8_t: "Narzędzia biznesowe na zamówienie", service_8_d: "Niewielkie narzędzia wewnętrzne dopasowane do sposobu działania Twojej firmy.",
      service_9_t: "Strony przyjazne urządzeniom mobilnym", service_9_d: "Każdy projekt jest budowany i testowany tak, by dobrze działać na telefonie.",

      build_title: "Co tworzę",
      build_intro: "Te same elementy, dopasowane do każdej firmy.",
      build_1_t: "Strony firmowe", build_1_d: "Przejrzysta obecność online dla Twojej firmy.",
      build_2_t: "Kalkulatory online", build_2_d: "Natychmiastowe wyceny na podstawie danych klienta.",
      build_3_t: "Konfiguratory produktów", build_3_d: "Prowadzony wybór komponentów i opcji.",
      build_4_t: "Systemy zamówień", build_4_d: "Uporządkowane zgłoszenia od klienta aż do skrzynki mailowej.",
      build_5_t: "Integracje z Google Sheets", build_5_d: "Zamówienia zapisywane tam, gdzie już pracujesz.",
      build_6_t: "Automatyzacja e-mail", build_6_d: "Automatyczne powiadomienia o każdym zamówieniu.",
      build_7_t: "Aplikacje webowe na zamówienie", build_7_d: "Niewielkie narzędzia dopasowane do Twojego procesu pracy.",
      build_8_t: "Design mobile-first", build_8_d: "Zaprojektowane pod ekran telefonu, nie tylko pod komputer.",

      projects_title: "Wybrane projekty",
      projects_intro: "Koncepcje demonstracyjne pokazujące, jak mógłby wyglądać i działać gotowy produkt — nie są to realizacje dla klientów.",
      project_demo_tag: "Koncepcja demo",

      featured_badge: "Prawdziwy projekt — to nie demo",
      featured_title: "Arduino / ESP32 Firmware Studio",
      featured_desc: "Prawdziwa, działająca strona zamówień: wybierasz opcje, cena liczy się automatycznie, a zamówienie trafia od razu do właściciela. Taką samą mogę zbudować dla Twojej firmy.",
      featured_cta: "Otwórz działającą stronę →",
      featured_device_mobile: "Świetnie działa na telefonie",
      featured_device_tablet: "na tablecie",
      featured_device_desktop: "i na komputerze",

      p1_category: "Serwis samochodowy", p1_title: "Strona serwisu samochodowego",
      p1_desc: "Kompletna strona dla serwisu samochodowego: usługi z cenami, cennik, opinie, FAQ i rezerwacja online.",
      p1_feat_1: "7 języków: EN / PL / DE / FR / IT / ES / RU",
      p1_feat_2: "Rezerwacja online: marka, model, rok i rodzaj silnika",
      p1_feat_3: "Cennik z zakładkami, zgoda RODO w formularzu",
      p1_feat_4: "Działa na telefonach, tabletach i komputerach",
      p1_cta: "Otwórz stronę demo →",

      p2_category: "Barbershop", p2_title: "Strona z rezerwacją",
      p2_desc: "Kompletna strona dla barbershopu: usługi i ceny, fryzjerzy, opinie, FAQ i 4-krokowa rezerwacja online.",
      p2_feat_1: "7 języków: EN / PL / DE / FR / IT / ES / RU",
      p2_feat_2: "Rezerwacja: usługi, fryzjer, dzień i wolny termin",
      p2_feat_3: "Potwierdzenie z kodem rezerwacji i plikiem kalendarza",
      p2_feat_4: "Działa na telefonach, tabletach i komputerach",
      p2_cta: "Otwórz stronę demo →",

      p3_category: "Elektronika", p3_title: "Konfigurator produktu",
      p3_desc: "Kompletna strona urządzeń Arduino / ESP32 na zamówienie: konfigurator z ceną i czasem budowy na żywo, gotowe zestawy i zapytanie o wycenę z e-mailami dla Ciebie i klienta.",      p3_feat_1: "7 języków: EN / PL / DE / FR / IT / ES / RU", p3_feat_2: "Działający konfigurator: wybierz części i zobacz cenę oraz czas budowy",      p3_feat_3: "Gotowe zestawy i zapytanie o wycenę do wypróbowania", p3_feat_4: "Działa na telefonach, tabletach i komputerach",      p3_cta: "Otwórz stronę demo →",
      p3_mock_title: "Konfigurator płytki", p3_mock_label1: "Sterownik", p3_mock_label2: "Wyświetlacz", p3_mock_total_label: "Suma konfiguracji",
      p3_opt_b1: "Arduino Uno", p3_opt_b2: "ESP8266", p3_opt_b3: "ESP32",
      p3_opt_d1: "Brak", p3_opt_d2: "LCD 16x2", p3_opt_d3: "OLED", p3_opt_d4: "TFT dotykowy",
      p3_mod1: "Moduł Wi-Fi", p3_mod2: "Moduł przekaźnikowy", p3_mod3: "Zestaw czujników",

      p4_category: "Narzędzia biznesowe", p4_title: "Zarządzanie zamówieniami",
      p4_desc: "Kompletna strona do zarządzania zamówieniami: formularz, widok Google Sheets, tablica statusów i e-mail, który dostaje klient.",
      p4_feat_1: "7 języków: EN / PL / DE / FR / IT / ES / RU", p4_feat_2: "Działające demo: złóż zamówienie i zmień jego status",
      p4_feat_3: "Podgląd e-maila przy każdej zmianie statusu", p4_feat_4: "Działa na telefonach, tabletach i komputerach",
      p4_cta: "Otwórz stronę demo →",
      p4_mock_title: "Zamówienia", p4_status_new: "Nowe", p4_status_progress: "W realizacji", p4_status_done: "Wysłane",

      p5_category: "Formularze kontaktowe", p5_title: "Przejrzysty formularz kontaktowy",
      p5_desc: "Kompletna strona o formularzach kontaktowych: walidacja na żywo, pole telefonu z wyborem kraju, widok skrzynki i e-maile dla Ciebie i klienta.",
      p5_feat_1: "7 języków: EN / PL / DE / FR / IT / ES / RU", p5_feat_2: "Działające demo: wyślij wiadomość i zobacz skrzynkę",
      p5_feat_3: "Kontrola telefonu wg kraju, walidacja e-maila i imienia", p5_feat_4: "Działa na telefonach, tabletach i komputerach",
      p5_cta: "Otwórz stronę demo →",
      p6_category: "Salon urody", p6_title: "Strona studia urody",
      p6_desc: "Kompletna strona damskiego studia urody: usługi z cenami, dobór koloru paznokci, mistrzynie, rezerwacja online w czterech krokach oraz e-maile dla Ciebie i klientki.",
      p6_feat_1: "7 języków: EN / PL / DE / FR / IT / ES / RU", p6_feat_2: "Wypróbuj kolor paznokci i dodaj go do rezerwacji",
      p6_feat_3: "Wybierz mistrzynię, dzień i godzinę, a potem potwierdź", p6_feat_4: "Działa na telefonach, tabletach i komputerach",
      p6_cta: "Otwórz stronę demo →",
      alt_p6: "Zrzut ekranu strony demo studia urody Bloom",
      p5_mock_title: "Nowe zamówienie", p5_label_name: "Imię", p5_ph_name: "Jan Kowalski",
      p5_label_email: "E-mail", p5_ph_email: "imie@mail.com",
      p5_label_phone: "Telefon", p5_ph_phone: "512 345 678",
      p5_submit: "Wyślij zapytanie",
      p5_demo_sent: "Tylko demo — tu pojawiłoby się potwierdzenie prawdziwego zgłoszenia.",
      p5_email_latin_only: "⚠ Adres e-mail można wpisywać tylko literami łacińskimi i cyframi (cyrylica i znaki specjalne, takie jak * /, są niedozwolone)",

      process_title: "Jak wygląda współpraca", process_intro: "Krótki, jasny proces od pierwszej wiadomości do działającej strony.",
      process_1_t: "Rozmowa", process_1_d: "Omawiamy, czego potrzebujesz, dla kogo jest strona i jak wygląda sukces projektu.",
      process_2_t: "Budowa", process_2_d: "Projektuję i buduję stronę lub narzędzie, informując Cię na bieżąco o postępach.",
      process_3_t: "Weryfikacja", process_3_d: "Testujesz wszystko, a my dopracowujemy szczegóły, by pasowały do Twojej pracy.",
      process_4_t: "Publikacja", process_4_d: "Projekt trafia online, a Ty otrzymujesz wszystko, czego potrzebujesz, by nim zarządzać.",

      why_title: "Dlaczego warto ze mną pracować", why_intro: "Bez kosztów agencji, bez wyolbrzymionych obietnic — po prostu bezpośrednia współpraca.",
      why_1_t: "Praktyczne rozwiązania", why_1_d: "Dopasowane do realnych potrzeb Twojej firmy, bez zbędnych funkcji, których nigdy nie użyjesz.",
      why_2_t: "Wygoda na telefonie", why_2_d: "Każdy projekt działa poprawnie na telefonie, nie tylko na ekranie komputera.",
      why_3_t: "Jasna komunikacja", why_3_d: "Zawsze wiesz, na jakim etapie jest projekt i co będzie dalej.",
      why_4_t: "Funkcje na zamówienie", why_4_d: "Kalkulatory, konfiguratory i formularze dopasowane do Twojego procesu.",
      why_5_t: "Szybka realizacja", why_5_d: "Niewielkie, skoncentrowane projekty realizowane sprawnie i bez uproszczeń.",
      why_6_t: "Przejrzysty proces", why_6_d: "Żadnych ukrytych etapów — widzisz projekt na każdym kroku jego powstawania.",

      case_label: "Studium przypadku",
      case_title: "Jak działa Firmware Studio — od zadania do efektu",
      case_task_t: "Zadanie",
      case_task_d: "Pozwolić klientom samodzielnie skompletować zamówienie na firmware Arduino / ESP32 i od razu zobaczyć cenę — bez telefonów i długiej wymiany wiadomości.",
      case_solution_t: "Rozwiązanie",
      case_sol_1: "Konfigurator: Arduino ⇄ ESP32, sterownik, wyświetlacze, diody LED i 4 kategorie modułów",
      case_sol_2: "Cena liczona na bieżąco w PLN oraz aktualny kurs EUR",
      case_sol_3: "Ceny pochodzą z cennika w Google Sheets — zmiana tam od razu aktualizuje stronę",
      case_sol_4: "Zamówienia trafiają do arkusza z numerem i statusem; klient dostaje e-mail w swoim języku przy każdej zmianie statusu",
      case_result_t: "Efekt",
      case_result_d: "Klient sam składa zamówienie i widzi cenę — w swoim języku, na telefonie lub komputerze. Ja dostaję kompletne, uporządkowane zamówienie w arkuszu i na e-mail, a klient jest automatycznie informowany o postępach.",
      case_fact_langs: "języków strony",
      case_fact_countries: "krajów w wyborze numeru",
      case_fact_statuses: "statusów z automatycznym e-mailem",
      case_fact_bp: "Lighthouse: dobre praktyki",

      guar_title: "Gwarancje",
      guar_intro: "Na co możesz liczyć, współpracując ze mną.",
      guar_1_t: "Odpowiedź w ciągu 24 godzin",
      guar_1_d: "Każde zapytanie dostaje osobistą odpowiedź — w Twoim języku — w ciągu doby.",
      guar_2_t: "30 dni bezpłatnych poprawek",
      guar_2_d: "Po starcie przez 30 dni bezpłatnie poprawiam błędy i wprowadzam drobne zmiany tekstów lub zdjęć.",
      guar_3_t: "Strona jest w 100% Twoja",
      guar_3_d: "Dostajesz pełny kod źródłowy, domenę i wszystkie dostępy — bez uzależnienia i ukrytych abonamentów.",
      quality_title: "Zmierzona jakość",
      quality_note: "Wyniki Google Lighthouse dla tej strony — test mobilny, 26.09.2026.",
      q_perf: "Wydajność", q_a11y: "Dostępność", q_bp: "Dobre praktyki", q_seo: "SEO",

      share_copy: "Kopiuj link", share_copied: "Skopiowano!", share_button: "Udostępnij", share_channel_title: "Udostępnij stronę",

      contact_line1: "Masz projekt?", contact_line2: "Zbudujmy go.", contact_cta: "Napisz do mnie",

      inquiry_title: "Opowiedz mi o swoim projekcie", inquiry_intro: "Napisz w języku, w którym Ci najwygodniej — opisz, czego potrzebujesz, a odpowiem mailem.",
      inquiry_label_name: "Twoje imię", inquiry_ph_name: "Jan Kowalski",
      inquiry_label_email: "Twój e-mail", inquiry_ph_email: "imie@mail.com",
      inquiry_label_phone: "Telefon (opcjonalnie)", inquiry_ph_phone: "512 345 678",
      inquiry_messenger_question: "Pod tym numerem dostępne są też:",
      inquiry_messenger_none: "Brak",
      inquiry_label_message: "Co ma się znaleźć na Twojej stronie?", inquiry_ph_message: "Opisz swoją firmę, co strona powinna robić, przykłady, które Ci się podobają...",
      inquiry_err_name: "Podaj swoje imię.",
      inquiry_err_email_required: "Podaj swój e-mail.",
      inquiry_err_email_invalid: "Podaj poprawny adres e-mail.",
      inquiry_err_phone_invalid: "Sprawdź numer telefonu dla wybranego kraju.",
      inquiry_err_message: "Opisz swój projekt dokładniej (co najmniej 20 znaków).",
      inquiry_msg_counter: "Wpisano znaków: {len} (minimum {min})",
      inquiry_submit: "Wyślij",
      inquiry_sending: "Wysyłanie...",
      inquiry_send_again: "Aby wysłać kolejne zgłoszenie, zmień lub dopisz coś w opisie projektu.",
      inquiry_note: "Trafia prosto do mnie — pisz w swoim języku, bez dzwonienia.",
      inquiry_sent: "Wysłano! Odpowiem mailem.",
      inquiry_sent_btn: "Wysłano ✓",
      contact_whatsapp_link: "Napisz do mnie",
      contact_github_link: "Zobacz na GitHub",
      footer_rights: "Wszelkie prawa zastrzeżone.",

      aria_nav_main: "Menu główne", aria_nav_mobile: "Menu mobilne", aria_nav_footer: "Menu w stopce",
      aria_lang: "Język", aria_menu: "Menu",
      alt_hero: "Pisanie kodu do projektu klienta",
      alt_featured: "Zrzut ekranu działającej strony Arduino / ESP32 Firmware Studio",
      alt_p1: "Zrzut ekranu strony demo AutoService",
      alt_p2: "Zrzut ekranu strony demo barbershopu Crown & Blade", alt_p3: "Zrzut ekranu strony demo elektroniki VoltForge", alt_p4: "Zrzut ekranu strony demo narzędzi biznesowych OrderFlow", alt_p5: "Zrzut ekranu strony demo formularzy kontaktowych ClearForm",
      title_p5_demo: "Interfejs demo — to nie jest prawdziwy formularz zamówienia",
      title_inquiry_submit: "Wysyła Twoją wiadomość"
    },

    de: {
      meta_title: "Webentwicklung & Business-Lösungen | WEBWORKS",
      meta_description: "Websites, Online-Rechner, Produktkonfiguratoren und Business-Tools für kleine und mittlere Unternehmen in Europa.",

      nav_services: "Leistungen", nav_projects: "Projekte", nav_process: "Ablauf", nav_contact: "Kontakt", nav_cta: "Projekt starten",

      hero_title: "Web-Tools für Unternehmen, die einfach funktionieren.",
      fold_show: "Anzeigen", fold_hide: "Ausblenden",
      hero_sub: "Websites, Rechner, Konfiguratoren und Bestellsysteme für Unternehmen in ganz Europa.",
      hero_cta_primary: "Projekte ansehen", hero_cta_secondary: "Projekt starten", hero_cta_video: "Video-Anleitung",
      video_title: "In zwei Minuten erklärt", video_intro: "Ein kurzes Video über die Leistungen und die sechs Demo-Websites — mit Sprecherin in Ihrer Sprache.", video_aria: "Einführungsvideo", video_play: "Video abspielen", video_sound: "Das Video hat Ton: schalten Sie ihn ein oder setzen Sie Kopfhörer auf.", video_vol_group: "Lautstärke", video_quieter: "Leiser", video_louder: "Lauter", video_mute_toggle: "Ton an/aus", video_playpause: "Wiedergabe / Pause", video_full: "Vollbild", video_seek: "Position",
      stat_languages: "unterstützte Sprachen", stat_services: "angebotene Leistungen", stat_mobile: "mobilfreundlich",

      services_title: "Leistungen",
      services_intro: "Von der Landingpage bis zum vollständigen Konfigurator.",
      service_1_t: "Business-Websites", service_1_d: "Klare, schnelle Websites, die zeigen, was Sie tun, und die Kontaktaufnahme leicht machen.",
      service_2_t: "Landingpages", service_2_d: "Fokussierte Einzelseiten, aufgebaut um ein Angebot und eine klare Handlung.",
      service_3_t: "Online-Rechner", service_3_d: "Interaktive Preis- oder Kostenrechner, die Ihre Kunden selbst bedienen können.",
      service_4_t: "Produktkonfiguratoren", service_4_d: "Schrittweise Konfiguratoren zur Auswahl von Komponenten, Optionen und Zusätzen.",
      service_5_t: "Bestellformulare", service_5_d: "Strukturierte Formulare, die genau die Informationen erfassen, die Sie brauchen.",
      service_6_t: "Google-Sheets-Integration", service_6_d: "Bestellungen und Formulareingaben werden automatisch in einer Tabelle gespeichert, die Sie bereits nutzen.",
      service_7_t: "Automatische E-Mail-Benachrichtigungen", service_7_d: "Sie und Ihr Kunde werden benachrichtigt, sobald eine Bestellung eingeht.",
      service_8_t: "Individuelle Business-Tools", service_8_d: "Kleine interne Tools, gebaut nach der Arbeitsweise Ihres Unternehmens.",
      service_9_t: "Mobilfreundliche Websites", service_9_d: "Jedes Projekt wird zuerst für das Smartphone gebaut und getestet.",

      build_title: "Was ich baue",
      build_intro: "Bausteine, passend kombiniert für jedes Unternehmen.",
      build_1_t: "Business-Websites", build_1_d: "Eine klare Online-Präsenz für Ihr Unternehmen.",
      build_2_t: "Online-Rechner", build_2_d: "Sofortige Kostenvoranschläge auf Basis von Kundeneingaben.",
      build_3_t: "Produktkonfiguratoren", build_3_d: "Geführte Auswahl von Komponenten und Optionen.",
      build_4_t: "Bestellsysteme", build_4_d: "Strukturierte Anfragen vom Kunden bis ins Postfach.",
      build_5_t: "Google-Sheets-Integrationen", build_5_d: "Bestellungen werden dort erfasst, wo Sie bereits arbeiten.",
      build_6_t: "E-Mail-Automatisierung", build_6_d: "Automatische Benachrichtigung bei jeder Bestellung.",
      build_7_t: "Individuelle Web-Anwendungen", build_7_d: "Kleine Tools, zugeschnitten auf Ihren Arbeitsablauf.",
      build_8_t: "Mobile-First-Design", build_8_d: "Gebaut für den Smartphone-Bildschirm, nicht nur für den Desktop.",

      projects_title: "Ausgewählte Projekte",
      projects_intro: "Demo-Konzepte, die zeigen, wie das fertige Produkt aussehen und funktionieren könnte — keine echten Kundenprojekte.",
      project_demo_tag: "Demo-Konzept",

      featured_badge: "Live-Projekt — keine Demo",
      featured_title: "Arduino / ESP32 Firmware Studio",
      featured_desc: "Eine echte, funktionierende Bestellseite: Optionen wählen, der Preis wird automatisch berechnet, und die Bestellung geht direkt an den Betreiber. So eine Seite baue ich auch für Ihr Unternehmen.",
      featured_cta: "Live-Seite öffnen →",
      featured_device_mobile: "Funktioniert super auf dem Smartphone",
      featured_device_tablet: "auf dem Tablet",
      featured_device_desktop: "und am Computer",

      p1_category: "Kfz-Service", p1_title: "Website für eine Kfz-Werkstatt",
      p1_desc: "Eine komplette Website für eine Kfz-Werkstatt: Leistungen mit Preisen, Preisliste, Bewertungen, FAQ und Online-Terminbuchung.",
      p1_feat_1: "7 Sprachen: EN / PL / DE / FR / IT / ES / RU",
      p1_feat_2: "Online-Termin: Marke, Modell, Baujahr und Motorart",
      p1_feat_3: "Preisliste mit Tabs, DSGVO-Einwilligung im Formular",
      p1_feat_4: "Funktioniert auf Smartphones, Tablets und Computern",
      p1_cta: "Demo-Website öffnen →",

      p2_category: "Barbershop", p2_title: "Buchungswebsite",
      p2_desc: "Eine komplette Website für einen Barbershop: Leistungen und Preise, Barber, Bewertungen, FAQ und Online-Buchung in 4 Schritten.",
      p2_feat_1: "7 Sprachen: EN / PL / DE / FR / IT / ES / RU",
      p2_feat_2: "Buchung: Leistungen, Barber, Tag und freier Termin",
      p2_feat_3: "Bestätigung mit Buchungscode und Kalenderdatei",
      p2_feat_4: "Funktioniert auf Smartphones, Tablets und Computern",
      p2_cta: "Demo-Website öffnen →",

      p3_category: "Elektronik", p3_title: "Produktkonfigurator",
      p3_desc: "Eine komplette Website für Arduino- / ESP32-Geräte nach Maß: Konfigurator mit Live-Preis und Bauzeit, fertige Sets und eine Preisanfrage samt E-Mails an Sie und Ihren Kunden.",      p3_feat_1: "7 Sprachen: EN / PL / DE / FR / IT / ES / RU", p3_feat_2: "Funktionierender Konfigurator: Teile wählen, Preis und Bauzeit sehen",      p3_feat_3: "Fertige Sets und eine Preisanfrage zum Ausprobieren", p3_feat_4: "Funktioniert auf Smartphones, Tablets und Computern",      p3_cta: "Demo-Website öffnen →",
      p3_mock_title: "Board-Konfigurator", p3_mock_label1: "Controller", p3_mock_label2: "Display", p3_mock_total_label: "Konfigurationssumme",
      p3_opt_b1: "Arduino Uno", p3_opt_b2: "ESP8266", p3_opt_b3: "ESP32",
      p3_opt_d1: "Kein Display", p3_opt_d2: "LCD 16x2", p3_opt_d3: "OLED", p3_opt_d4: "TFT Touch",
      p3_mod1: "WLAN-Modul", p3_mod2: "Relaismodul", p3_mod3: "Sensor-Kit",

      p4_category: "Business-Tools", p4_title: "Bestellverwaltung",
      p4_desc: "Eine komplette Website zur Bestellverwaltung: Bestellformular, Google-Sheets-Ansicht, Status-Board und die E-Mail an den Kunden.",
      p4_feat_1: "7 Sprachen: EN / PL / DE / FR / IT / ES / RU", p4_feat_2: "Funktionierende Demo: Bestellung aufgeben und Status ändern",
      p4_feat_3: "E-Mail-Vorschau bei jeder Statusänderung", p4_feat_4: "Funktioniert auf Smartphones, Tablets und Computern",
      p4_cta: "Demo-Website öffnen →",
      p4_mock_title: "Bestellungen", p4_status_new: "Neu", p4_status_progress: "In Bearbeitung", p4_status_done: "Versendet",

      p5_category: "Kontaktformulare", p5_title: "Übersichtliches Kontaktformular",
      p5_desc: "Eine komplette Website zu Kontaktformularen: Live-Prüfung, Telefonfeld mit Länderauswahl, Posteingang und die E-Mails an Sie und Ihren Kunden.",
      p5_feat_1: "7 Sprachen: EN / PL / DE / FR / IT / ES / RU", p5_feat_2: "Funktionierende Demo: Nachricht senden und Posteingang ansehen",
      p5_feat_3: "Telefonprüfung nach Land, E-Mail- und Namensprüfung", p5_feat_4: "Funktioniert auf Smartphones, Tablets und Computern",
      p5_cta: "Demo-Website öffnen →",
      p6_category: "Beautysalon", p6_title: "Website eines Beautystudios",
      p6_desc: "Eine komplette Website für ein Frauen-Beautystudio: Leistungen mit Preisen, Nagelfarben-Auswahl, Meisterinnen, Online-Buchung in vier Schritten und die E-Mails an Sie und Ihre Kundin.",
      p6_feat_1: "7 Sprachen: EN / PL / DE / FR / IT / ES / RU", p6_feat_2: "Nagelfarbe ausprobieren und zur Buchung hinzufügen",
      p6_feat_3: "Meisterin, Tag und Uhrzeit wählen und bestätigen", p6_feat_4: "Funktioniert auf Smartphones, Tablets und Computern",
      p6_cta: "Demo-Website öffnen →",
      alt_p6: "Screenshot der Bloom-Beautystudio-Demo-Website",
      p5_mock_title: "Neue Bestellung", p5_label_name: "Name", p5_ph_name: "Max Mustermann",
      p5_label_email: "E-Mail", p5_ph_email: "name@mail.com",
      p5_label_phone: "Telefon", p5_ph_phone: "123 4567890",
      p5_submit: "Anfrage senden",
      p5_demo_sent: "Nur Demo — hier würde die Bestätigung einer echten Anfrage erscheinen.",
      p5_email_latin_only: "⚠ E-Mail darf nur mit lateinischen Buchstaben und Ziffern eingegeben werden (Kyrillisch und Sonderzeichen wie * / sind nicht erlaubt)",

      process_title: "So läuft es ab", process_intro: "Ein kurzer, klarer Ablauf von der ersten Nachricht bis zur Live-Website.",
      process_1_t: "Besprechen", process_1_d: "Wir klären, was Sie brauchen, für wen es ist und wie Erfolg für Sie aussieht.",
      process_2_t: "Umsetzen", process_2_d: "Ich entwerfe und baue die Website oder das Tool und halte Sie dabei auf dem Laufenden.",
      process_3_t: "Prüfen", process_3_d: "Sie testen alles, und wir passen Details an, damit es zu Ihrer Arbeitsweise passt.",
      process_4_t: "Live gehen", process_4_d: "Das Projekt geht online, und Sie erhalten alles, was Sie zur Verwaltung brauchen.",

      why_title: "Warum mit mir arbeiten", why_intro: "Kein Agentur-Overhead, keine übertriebenen Versprechen — einfach direkte Zusammenarbeit.",
      why_1_t: "Praktische Lösungen", why_1_d: "Gebaut nach dem, was Ihr Unternehmen wirklich braucht — nicht nach Funktionen, die nie genutzt werden.",
      why_2_t: "Mobilfreundlich", why_2_d: "Jedes Projekt funktioniert auf dem Smartphone genauso gut wie am Desktop.",
      why_3_t: "Klare Kommunikation", why_3_d: "Sie wissen immer, in welcher Phase das Projekt ist und was als Nächstes passiert.",
      why_4_t: "Individuelle Funktionen", why_4_d: "Rechner, Konfiguratoren und Formulare, gebaut für Ihren genauen Ablauf.",
      why_5_t: "Schnelle Umsetzung", why_5_d: "Kleine, fokussierte Projekte, die zügig vorankommen, ohne Abstriche bei der Qualität.",
      why_6_t: "Transparenter Prozess", why_6_d: "Keine versteckten Schritte — Sie sehen das Projekt während der Entstehung.",

      case_label: "Fallstudie",
      case_title: "So funktioniert das Firmware Studio — von der Aufgabe zum Ergebnis",
      case_task_t: "Aufgabe",
      case_task_d: "Kunden sollen eine individuelle Arduino-/ESP32-Firmware selbst zusammenstellen und den Preis sofort sehen — ohne Anrufe und langes Hin und Her.",
      case_solution_t: "Lösung",
      case_sol_1: "Konfigurator: Arduino ⇄ ESP32, Controller, Displays, LEDs und 4 Modulkategorien",
      case_sol_2: "Live-Preis in PLN plus aktueller EUR-Kurs",
      case_sol_3: "Preise kommen aus einer Google-Sheets-Preisliste — dort ändern, und die Website ist sofort aktuell",
      case_sol_4: "Bestellungen landen mit Nummer und Status in einer Tabelle; der Kunde bekommt bei jeder Statusänderung eine E-Mail in seiner Sprache",
      case_result_t: "Ergebnis",
      case_result_d: "Der Kunde stellt die Bestellung selbst zusammen und sieht den Preis — in seiner Sprache, am Handy oder am Computer. Ich erhalte eine vollständige, strukturierte Bestellung in der Tabelle und per E-Mail, und der Kunde wird automatisch auf dem Laufenden gehalten.",
      case_fact_langs: "Sprachen der Website",
      case_fact_countries: "Länder bei der Vorwahl-Auswahl",
      case_fact_statuses: "Bestellstatus mit automatischer E-Mail",
      case_fact_bp: "Lighthouse Best Practices",

      guar_title: "Garantien",
      guar_intro: "Worauf Sie sich bei der Zusammenarbeit verlassen können.",
      guar_1_t: "Antwort innerhalb von 24 Stunden",
      guar_1_d: "Jede Anfrage bekommt innerhalb eines Tages eine persönliche Antwort — in Ihrer Sprache.",
      guar_2_t: "30 Tage kostenlose Korrekturen",
      guar_2_d: "Nach dem Start behebe ich 30 Tage lang kostenlos Fehler und ändere kleinere Texte oder Bilder.",
      guar_3_t: "Die Website gehört zu 100 % Ihnen",
      guar_3_d: "Sie erhalten den kompletten Quellcode, die Domain und alle Zugänge — keine Bindung, keine versteckten Abos.",
      quality_title: "Gemessene Qualität",
      quality_note: "Google-Lighthouse-Ergebnisse für genau diese Website — Mobil-Test, 26.09.2026.",
      q_perf: "Leistung", q_a11y: "Barrierefreiheit", q_bp: "Best Practices", q_seo: "SEO",

      share_copy: "Link kopieren", share_copied: "Kopiert!", share_button: "Teilen", share_channel_title: "Seite teilen",

      contact_line1: "Haben Sie ein Projekt?", contact_line2: "Lassen Sie es uns umsetzen.", contact_cta: "Kontaktieren Sie mich",

      inquiry_title: "Erzählen Sie mir von Ihrem Projekt", inquiry_intro: "Schreiben Sie in der Sprache, die Ihnen am leichtesten fällt — beschreiben Sie, was Sie möchten, und ich antworte per E-Mail.",
      inquiry_label_name: "Ihr Name", inquiry_ph_name: "Max Mustermann",
      inquiry_label_email: "Ihre E-Mail", inquiry_ph_email: "name@mail.com",
      inquiry_label_phone: "Telefon (optional)", inquiry_ph_phone: "512 345 678",
      inquiry_messenger_question: "Unter dieser Nummer erreichbar auch über:",
      inquiry_messenger_none: "Keine",
      inquiry_label_message: "Was soll auf Ihrer Website stehen?", inquiry_ph_message: "Beschreiben Sie Ihr Unternehmen, was die Website tun soll, Beispiele, die Ihnen gefallen ...",
      inquiry_err_name: "Bitte geben Sie Ihren Namen ein.",
      inquiry_err_email_required: "Bitte geben Sie Ihre E-Mail-Adresse ein.",
      inquiry_err_email_invalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      inquiry_err_phone_invalid: "Überprüfen Sie die Telefonnummer für das ausgewählte Land.",
      inquiry_err_message: "Bitte beschreiben Sie Ihr Projekt genauer (mindestens 20 Zeichen).",
      inquiry_msg_counter: "Eingegebene Zeichen: {len} (mindestens {min})",
      inquiry_submit: "Senden",
      inquiry_sending: "Wird gesendet...",
      inquiry_send_again: "Um eine weitere Anfrage zu senden, ändern oder ergänzen Sie etwas in der Projektbeschreibung.",
      inquiry_note: "Geht direkt an mich — schreiben Sie in Ihrer eigenen Sprache, kein Anruf nötig.",
      inquiry_sent: "Gesendet! Ich melde mich per E-Mail.",
      inquiry_sent_btn: "Gesendet ✓",
      contact_whatsapp_link: "Schreiben Sie mir",
      contact_github_link: "Auf GitHub ansehen",
      footer_rights: "Alle Rechte vorbehalten.",

      aria_nav_main: "Hauptmenü", aria_nav_mobile: "Mobiles Menü", aria_nav_footer: "Fußzeilenmenü",
      aria_lang: "Sprache", aria_menu: "Menü",
      alt_hero: "Code für ein Kundenprojekt schreiben",
      alt_featured: "Screenshot der Live-Website Arduino / ESP32 Firmware Studio",
      alt_p1: "Screenshot der AutoService-Demo-Website",
      alt_p2: "Screenshot der Crown & Blade Barbershop-Demo-Website", alt_p3: "Screenshot der VoltForge Elektronik-Demo-Website", alt_p4: "Screenshot der OrderFlow Business-Tools-Demo-Website", alt_p5: "Screenshot der ClearForm Kontaktformular-Demo-Website",
      title_p5_demo: "Demo-Oberfläche — kein echtes Bestellformular",
      title_inquiry_submit: "Sendet Ihre Nachricht"
    },

    fr: {
      meta_title: "Création de sites web et solutions pour les entreprises | WEBWORKS",
      meta_description: "Sites web, calculateurs en ligne, configurateurs de produits et outils métier pour les petites et moyennes entreprises en Europe.",

      nav_services: "Services", nav_projects: "Projets", nav_process: "Méthode", nav_contact: "Contact", nav_cta: "Lancer un projet",

      hero_title: "Des outils web pour les entreprises, qui fonctionnent, tout simplement.",
      fold_show: "Afficher", fold_hide: "Masquer",
      hero_sub: "Sites web, calculateurs, configurateurs et systèmes de commande pour les entreprises en Europe.",
      hero_cta_primary: "Voir les projets", hero_cta_secondary: "Lancer un projet", hero_cta_video: "Guide vidéo",
      video_title: "Découvrez en deux minutes", video_intro: "Une courte vidéo sur les services et les six sites de démonstration — avec une voix off dans votre langue.", video_aria: "Vidéo de présentation", video_play: "Lire la vidéo", video_sound: "La vidéo a du son : activez-le ou mettez vos écouteurs.", video_vol_group: "Volume", video_quieter: "Baisser le son", video_louder: "Monter le son", video_mute_toggle: "Son activé / coupé", video_playpause: "Lecture / pause", video_full: "Plein écran", video_seek: "Position",
      stat_languages: "langues disponibles", stat_services: "services proposés", stat_mobile: "adapté aux mobiles",

      services_title: "Services",
      services_intro: "De la page d'accueil unique au configurateur complet.",
      service_1_t: "Sites d'entreprise", service_1_d: "Des sites clairs et rapides qui expliquent votre activité et facilitent la prise de contact.",
      service_2_t: "Pages d'atterrissage", service_2_d: "Des sites d'une page, centrés sur une offre et une action claire.",
      service_3_t: "Calculateurs en ligne", service_3_d: "Des calculateurs de prix ou de devis que vos clients utilisent eux-mêmes.",
      service_4_t: "Configurateurs de produits", service_4_d: "Des configurateurs étape par étape pour choisir composants, options et suppléments.",
      service_5_t: "Formulaires de commande", service_5_d: "Des formulaires structurés qui recueillent exactement les informations nécessaires.",
      service_6_t: "Intégration Google Sheets", service_6_d: "Commandes et formulaires enregistrés automatiquement dans le tableur que vous utilisez déjà.",
      service_7_t: "Notifications e-mail automatiques", service_7_d: "Vous et votre client êtes prévenus dès qu'une commande arrive.",
      service_8_t: "Outils métier sur mesure", service_8_d: "De petits outils internes adaptés à la façon dont votre entreprise travaille.",
      service_9_t: "Sites adaptés aux mobiles", service_9_d: "Chaque projet est conçu et testé d'abord sur téléphone.",

      build_title: "Ce que je crée",
      build_intro: "Des briques essentielles, combinées pour chaque entreprise.",
      build_1_t: "Sites d'entreprise", build_1_d: "Une présence en ligne claire pour votre activité.",
      build_2_t: "Calculateurs en ligne", build_2_d: "Des estimations immédiates à partir des données du client.",
      build_3_t: "Configurateurs de produits", build_3_d: "Un choix guidé des composants et des options.",
      build_4_t: "Systèmes de commande", build_4_d: "Des demandes structurées, du client à votre boîte mail.",
      build_5_t: "Intégrations Google Sheets", build_5_d: "Les commandes notées là où vous travaillez déjà.",
      build_6_t: "Automatisation des e-mails", build_6_d: "Une notification automatique pour chaque commande.",
      build_7_t: "Applications web sur mesure", build_7_d: "De petits outils taillés pour votre façon de travailler.",
      build_8_t: "Conception mobile d'abord", build_8_d: "Pensé pour l'écran d'un téléphone, pas seulement pour l'ordinateur.",

      projects_title: "Projets choisis",
      projects_intro: "Des concepts de démonstration qui montrent à quoi le produit fini pourrait ressembler et comment il fonctionnerait — ce ne sont pas des projets clients en ligne.",
      project_demo_tag: "Concept de démo",

      featured_badge: "Projet en ligne — pas une démo",
      featured_title: "Arduino / ESP32 Firmware Studio",
      featured_desc: "Un vrai site de commande qui fonctionne : choisissez les options, le prix se calcule automatiquement et la commande arrive directement chez le propriétaire. Je peux en créer un semblable pour votre entreprise.",
      featured_cta: "Ouvrir le site en ligne →",
      featured_device_mobile: "Fonctionne très bien sur téléphone",
      featured_device_tablet: "sur tablette",
      featured_device_desktop: "et sur ordinateur",

      p1_category: "Garage automobile", p1_title: "Site pour un garage",
      p1_desc: "Un site complet pour un garage : services avec prix, tarifs, avis, FAQ et prise de rendez-vous en ligne.",
      p1_feat_1: "7 langues : EN / PL / DE / FR / IT / ES / RU",
      p1_feat_2: "Rendez-vous en ligne : marque, modèle, année et motorisation",
      p1_feat_3: "Tarifs par onglets, consentement RGPD dans le formulaire",
      p1_feat_4: "Fonctionne sur téléphone, tablette et ordinateur",
      p1_cta: "Ouvrir le site de démo →",

      p2_category: "Barbier", p2_title: "Site de réservation",
      p2_desc: "Un site complet pour un barbier : services et prix, barbiers, avis, FAQ et réservation en ligne en 4 étapes.",
      p2_feat_1: "7 langues : EN / PL / DE / FR / IT / ES / RU",
      p2_feat_2: "Réservation : services, barbier, jour et créneau libre",
      p2_feat_3: "Confirmation avec code de réservation et fichier agenda",
      p2_feat_4: "Fonctionne sur téléphone, tablette et ordinateur",
      p2_cta: "Ouvrir le site de démo →",

      p3_category: "Électronique", p3_title: "Configurateur de produit",
      p3_desc: "Un site complet pour des appareils Arduino / ESP32 sur mesure : configurateur avec prix et délai en direct, kits prêts à l'emploi et demande de devis avec les e-mails reçus par vous et votre client.", p3_feat_1: "7 langues : EN / PL / DE / FR / IT / ES / RU", p3_feat_2: "Configurateur fonctionnel : choisissez les pièces, voyez le prix et le délai", p3_feat_3: "Kits prêts à l'emploi et demande de devis à essayer", p3_feat_4: "Fonctionne sur téléphone, tablette et ordinateur", p3_cta: "Ouvrir le site de démo →",
      p3_mock_title: "Configurateur de carte", p3_mock_label1: "Contrôleur", p3_mock_label2: "Écran", p3_mock_total_label: "Total de la configuration",
      p3_opt_b1: "Arduino Uno", p3_opt_b2: "ESP8266", p3_opt_b3: "ESP32",
      p3_opt_d1: "Aucun", p3_opt_d2: "LCD 16x2", p3_opt_d3: "OLED", p3_opt_d4: "TFT tactile",
      p3_mod1: "Module Wi-Fi", p3_mod2: "Module relais", p3_mod3: "Kit de capteurs",

      p4_category: "Outils métier", p4_title: "Gestion des commandes",
      p4_desc: "Un site complet de gestion des commandes : formulaire, vue Google Sheets, tableau des statuts et l'e-mail reçu par le client.",
      p4_feat_1: "7 langues : EN / PL / DE / FR / IT / ES / RU", p4_feat_2: "Démo fonctionnelle : passez une commande et changez son statut",
      p4_feat_3: "Aperçu de l'e-mail automatique à chaque changement de statut", p4_feat_4: "Fonctionne sur téléphone, tablette et ordinateur",
      p4_cta: "Ouvrir le site de démo →",
      p4_mock_title: "Commandes", p4_status_new: "Nouvelle", p4_status_progress: "En cours", p4_status_done: "Expédiée",

      p5_category: "Formulaires de contact", p5_title: "Formulaire de contact clair",
      p5_desc: "Un site complet sur les formulaires de contact : vérification en direct, champ téléphone avec choix du pays, boîte de réception et les e-mails reçus par vous et votre client.",
      p5_feat_1: "7 langues : EN / PL / DE / FR / IT / ES / RU", p5_feat_2: "Démo fonctionnelle : envoyez un message et consultez la boîte de réception",
      p5_feat_3: "Vérification du téléphone selon le pays, de l'e-mail et du nom", p5_feat_4: "Fonctionne sur téléphone, tablette et ordinateur",
      p5_cta: "Ouvrir le site de démo →",
      p6_category: "Institut de beauté", p6_title: "Site pour un studio de beauté",
      p6_desc: "Un site complet pour un studio de beauté : services avec prix, choix de la teinte des ongles, praticiennes, réservation en quatre étapes et les e-mails reçus par vous et votre cliente.",
      p6_feat_1: "7 langues : EN / PL / DE / FR / IT / ES / RU", p6_feat_2: "Essayez une teinte et ajoutez-la à votre réservation",
      p6_feat_3: "Choisissez la praticienne, le jour et l'heure, puis confirmez", p6_feat_4: "Fonctionne sur téléphone, tablette et ordinateur",
      p6_cta: "Ouvrir le site de démo →",
      alt_p6: "Capture d'écran du site de démo du studio de beauté Bloom",
      p5_mock_title: "Nouvelle commande", p5_label_name: "Nom", p5_ph_name: "Jean Dupont",
      p5_label_email: "E-mail", p5_ph_email: "nom@mail.com",
      p5_label_phone: "Téléphone", p5_ph_phone: "512 345 678",
      p5_submit: "Envoyer la demande",
      p5_demo_sent: "Démo uniquement — la confirmation d'un vrai envoi apparaîtrait ici.",
      p5_email_latin_only: "⚠ L'e-mail ne peut contenir que des lettres latines et des chiffres (le cyrillique et les caractères spéciaux comme * / ne sont pas autorisés)",

      process_title: "Comment ça se passe", process_intro: "Un processus court et clair, du premier message au site en ligne.",
      process_1_t: "Échange", process_1_d: "Nous parlons de votre besoin, du public visé et du résultat attendu.",
      process_2_t: "Création", process_2_d: "Je conçois et développe le site ou l'outil en vous tenant informé de l'avancement.",
      process_3_t: "Vérification", process_3_d: "Vous testez tout et nous ajustons les détails selon votre façon de travailler.",
      process_4_t: "Mise en ligne", process_4_d: "Le projet est publié et vous recevez tout ce qu'il faut pour le faire fonctionner.",

      why_title: "Pourquoi travailler avec moi", why_intro: "Pas de frais d'agence, pas de promesses gonflées — une collaboration directe.",
      why_1_t: "Des solutions pratiques", why_1_d: "Construites autour des vrais besoins de votre entreprise, sans fonctions inutiles.",
      why_2_t: "Adapté aux mobiles", why_2_d: "Chaque projet fonctionne correctement sur téléphone, pas seulement sur ordinateur.",
      why_3_t: "Communication claire", why_3_d: "Vous savez toujours où en est le projet et quelle est la prochaine étape.",
      why_4_t: "Fonctions sur mesure", why_4_d: "Calculateurs, configurateurs et formulaires adaptés à votre processus.",
      why_5_t: "Développement rapide", why_5_d: "Des projets ciblés qui avancent vite, sans bâcler le travail.",
      why_6_t: "Processus transparent", why_6_d: "Aucune étape cachée : vous voyez le projet se construire.",

      case_label: "Étude de cas",
      case_title: "Comment fonctionne le Firmware Studio — de la demande au résultat",
      case_task_t: "Objectif",
      case_task_d: "Permettre au client de composer seul sa commande de firmware Arduino / ESP32 et de voir le prix immédiatement — sans appels ni longs échanges de messages.",
      case_solution_t: "Solution",
      case_sol_1: "Configurateur : Arduino ⇄ ESP32, contrôleur, écrans, LED et 4 catégories de modules",
      case_sol_2: "Prix en direct en PLN avec le taux de change EUR du jour",
      case_sol_3: "Les prix viennent d'une liste Google Sheets : modifiez-la, le site se met à jour",
      case_sol_4: "Les commandes arrivent dans un tableur avec numéro et statut ; le client reçoit un e-mail dans sa langue à chaque changement",
      case_result_t: "Résultat",
      case_result_d: "Le client compose sa commande et voit le prix tout seul — dans sa langue, sur téléphone ou ordinateur. Je reçois une commande complète et structurée dans un tableur et par e-mail, et le client est informé automatiquement.",
      case_fact_langs: "langues du site",
      case_fact_countries: "pays dans le choix du téléphone",
      case_fact_statuses: "statuts avec e-mail automatique",
      case_fact_bp: "Lighthouse : bonnes pratiques",

      guar_title: "Garanties",
      guar_intro: "Ce sur quoi vous pouvez compter en travaillant avec moi.",
      guar_1_t: "Réponse sous 24 heures",
      guar_1_d: "Chaque demande reçoit une réponse personnelle — dans votre langue — en moins d'un jour.",
      guar_2_t: "30 jours de corrections offertes",
      guar_2_d: "Après la mise en ligne, je corrige les erreurs et fais de petites retouches de texte ou d'images gratuitement pendant 30 jours.",
      guar_3_t: "Le site est à vous à 100 %",
      guar_3_d: "Vous recevez tout le code source, le domaine et tous les accès — sans dépendance ni abonnement caché.",
      quality_title: "Qualité mesurée",
      quality_note: "Résultats Google Lighthouse pour ce site — test mobile, 26.09.2026.",
      q_perf: "Performance", q_a11y: "Accessibilité", q_bp: "Bonnes pratiques", q_seo: "SEO",

      share_copy: "Copier le lien", share_copied: "Copié !", share_button: "Partager", share_channel_title: "Partager le site",

      contact_line1: "Vous avez un projet ?", contact_line2: "Réalisons-le.", contact_cta: "Me contacter",

      inquiry_title: "Parlez-moi de votre projet", inquiry_intro: "Écrivez dans la langue qui vous convient — décrivez ce que vous voulez et je vous réponds par e-mail.",
      inquiry_label_name: "Votre nom", inquiry_ph_name: "Jean Dupont",
      inquiry_label_email: "Votre e-mail", inquiry_ph_email: "nom@mail.com",
      inquiry_label_phone: "Téléphone (facultatif)", inquiry_ph_phone: "512 345 678",
      inquiry_messenger_question: "Ce numéro dispose aussi de :",
      inquiry_messenger_none: "Aucun",
      inquiry_label_message: "Que voulez-vous sur votre site ?", inquiry_ph_message: "Décrivez votre activité, ce que le site doit faire, les exemples qui vous plaisent...",
      inquiry_err_name: "Veuillez saisir votre nom.",
      inquiry_err_email_required: "Veuillez saisir votre e-mail.",
      inquiry_err_email_invalid: "Veuillez saisir une adresse e-mail valide.",
      inquiry_err_phone_invalid: "Vérifiez le numéro pour le pays sélectionné.",
      inquiry_err_message: "Décrivez votre projet plus en détail (au moins 20 caractères).",
      inquiry_msg_counter: "Caractères saisis : {len} (minimum {min})",
      inquiry_submit: "Envoyer",
      inquiry_sending: "Envoi...",
      inquiry_send_again: "Pour en envoyer un autre, modifiez ou complétez la description du projet.",
      inquiry_note: "Votre message m'arrive directement — écrivez dans votre langue, aucun appel nécessaire.",
      inquiry_sent: "Envoyé ! Je vous réponds par e-mail.",
      inquiry_sent_btn: "Envoyé ✓",
      contact_whatsapp_link: "Écrivez-moi",
      contact_github_link: "Voir sur GitHub",
      footer_rights: "Tous droits réservés.",

      aria_nav_main: "Menu principal", aria_nav_mobile: "Menu mobile", aria_nav_footer: "Menu de bas de page",
      aria_lang: "Langue", aria_menu: "Menu",
      alt_hero: "Écriture de code pour un projet client",
      alt_featured: "Capture d'écran du site en ligne Arduino / ESP32 Firmware Studio",
      alt_p1: "Capture d'écran du site de démo AutoService",
      alt_p2: "Capture d'écran du site de démo du barbier Crown & Blade", alt_p3: "Capture d'écran du site de démo d'électronique VoltForge", alt_p4: "Capture d'écran du site de démo d'outils métier OrderFlow", alt_p5: "Capture d'écran du site de démo de formulaires ClearForm",
      title_p5_demo: "Interface de démonstration — pas un vrai formulaire de commande",
      title_inquiry_submit: "Envoie votre message"
    },

    it: {
      meta_title: "Siti web e soluzioni per le imprese | WEBWORKS",
      meta_description: "Siti web, calcolatori online, configuratori di prodotto e strumenti aziendali per piccole e medie imprese in tutta Europa.",

      nav_services: "Servizi", nav_projects: "Progetti", nav_process: "Metodo", nav_contact: "Contatti", nav_cta: "Avvia un progetto",

      hero_title: "Strumenti web per la tua impresa: semplici e che funzionano.",
      fold_show: "Mostra", fold_hide: "Nascondi",
      hero_sub: "Siti web, calcolatori, configuratori e sistemi di ordini per imprese in tutta Europa.",
      hero_cta_primary: "Guarda i progetti", hero_cta_secondary: "Avvia un progetto", hero_cta_video: "Guida video",
      video_title: "Scoprilo in due minuti", video_intro: "Un breve video sui servizi e sui sei siti dimostrativi — con voce narrante nella tua lingua.", video_aria: "Video di presentazione", video_play: "Riproduci il video", video_sound: "Il video ha l'audio: attivalo o indossa le cuffie.", video_vol_group: "Volume", video_quieter: "Abbassa il volume", video_louder: "Alza il volume", video_mute_toggle: "Audio sì / no", video_playpause: "Riproduci / pausa", video_full: "Schermo intero", video_seek: "Posizione",
      stat_languages: "lingue disponibili", stat_services: "servizi offerti", stat_mobile: "ottimizzato per mobile",

      services_title: "Servizi",
      services_intro: "Dalla landing page al configuratore completo.",
      service_1_t: "Siti aziendali", service_1_d: "Siti chiari e veloci che spiegano cosa fai e rendono facile contattarti.",
      service_2_t: "Landing page", service_2_d: "Siti a pagina singola costruiti attorno a un'offerta e a un'azione chiara.",
      service_3_t: "Calcolatori online", service_3_d: "Calcolatori di prezzi o preventivi che i clienti usano da soli.",
      service_4_t: "Configuratori di prodotto", service_4_d: "Configuratori passo dopo passo per scegliere componenti, opzioni ed extra.",
      service_5_t: "Moduli d'ordine", service_5_d: "Moduli strutturati che raccolgono esattamente le informazioni che ti servono.",
      service_6_t: "Integrazione con Google Sheets", service_6_d: "Ordini e moduli salvati automaticamente nel foglio di calcolo che già usi.",
      service_7_t: "Notifiche e-mail automatiche", service_7_d: "Tu e il tuo cliente venite avvisati appena arriva un ordine.",
      service_8_t: "Strumenti aziendali su misura", service_8_d: "Piccoli strumenti interni costruiti sul modo in cui lavora davvero la tua impresa.",
      service_9_t: "Siti ottimizzati per mobile", service_9_d: "Ogni progetto è realizzato e provato prima di tutto sul telefono.",

      build_title: "Cosa realizzo",
      build_intro: "Elementi di base, combinati per ogni impresa.",
      build_1_t: "Siti aziendali", build_1_d: "Una presenza online chiara per la tua attività.",
      build_2_t: "Calcolatori online", build_2_d: "Stime immediate in base ai dati del cliente.",
      build_3_t: "Configuratori di prodotto", build_3_d: "Scelta guidata di componenti e opzioni.",
      build_4_t: "Sistemi di ordini", build_4_d: "Richieste ordinate, dal cliente alla tua casella.",
      build_5_t: "Integrazioni Google Sheets", build_5_d: "Ordini registrati dove già lavori.",
      build_6_t: "Automazione e-mail", build_6_d: "Notifiche automatiche per ogni ordine.",
      build_7_t: "Applicazioni web su misura", build_7_d: "Piccoli strumenti modellati sul tuo flusso di lavoro.",
      build_8_t: "Design mobile-first", build_8_d: "Pensato per lo schermo del telefono, non solo per il computer.",

      projects_title: "Progetti selezionati",
      projects_intro: "Concept dimostrativi che mostrano come potrebbe apparire e funzionare il prodotto finito — non sono progetti reali di clienti.",
      project_demo_tag: "Concept demo",

      featured_badge: "Progetto reale — non è una demo",
      featured_title: "Arduino / ESP32 Firmware Studio",
      featured_desc: "Un vero sito di ordini funzionante: scegli le opzioni, il prezzo si calcola da solo e l'ordine arriva direttamente al titolare. Posso crearne uno simile per la tua impresa.",
      featured_cta: "Apri il sito online →",
      featured_device_mobile: "Funziona benissimo sul telefono",
      featured_device_tablet: "sul tablet",
      featured_device_desktop: "e sul computer",

      p1_category: "Autofficina", p1_title: "Sito per autofficina",
      p1_desc: "Un sito completo per un'autofficina: servizi con prezzi, listino, recensioni, FAQ e prenotazione online.",
      p1_feat_1: "7 lingue: EN / PL / DE / FR / IT / ES / RU",
      p1_feat_2: "Prenotazione online: marca, modello, anno e motore",
      p1_feat_3: "Listino a schede, consenso GDPR nel modulo",
      p1_feat_4: "Funziona su telefono, tablet e computer",
      p1_cta: "Apri il sito demo →",

      p2_category: "Barbiere", p2_title: "Sito di prenotazione",
      p2_desc: "Un sito completo per un barbiere: servizi e prezzi, barbieri, recensioni, FAQ e prenotazione online in 4 passi.",
      p2_feat_1: "7 lingue: EN / PL / DE / FR / IT / ES / RU",
      p2_feat_2: "Prenotazione: servizi, barbiere, giorno e orario libero",
      p2_feat_3: "Conferma con codice di prenotazione e file per il calendario",
      p2_feat_4: "Funziona su telefono, tablet e computer",
      p2_cta: "Apri il sito demo →",

      p3_category: "Elettronica", p3_title: "Configuratore di prodotto",
      p3_desc: "Un sito completo per dispositivi Arduino / ESP32 su misura: configuratore con prezzo e tempi in diretta, kit pronti e richiesta di preventivo con le e-mail ricevute da te e dal cliente.", p3_feat_1: "7 lingue: EN / PL / DE / FR / IT / ES / RU", p3_feat_2: "Configuratore funzionante: scegli i pezzi, vedi prezzo e tempi", p3_feat_3: "Kit pronti e richiesta di preventivo da provare", p3_feat_4: "Funziona su telefono, tablet e computer", p3_cta: "Apri il sito demo →",
      p3_mock_title: "Configuratore scheda", p3_mock_label1: "Controller", p3_mock_label2: "Display", p3_mock_total_label: "Totale configurazione",
      p3_opt_b1: "Arduino Uno", p3_opt_b2: "ESP8266", p3_opt_b3: "ESP32",
      p3_opt_d1: "Nessuno", p3_opt_d2: "LCD 16x2", p3_opt_d3: "OLED", p3_opt_d4: "TFT touch",
      p3_mod1: "Modulo Wi-Fi", p3_mod2: "Modulo relè", p3_mod3: "Kit sensori",

      p4_category: "Strumenti aziendali", p4_title: "Gestione ordini",
      p4_desc: "Un sito completo per gestire gli ordini: modulo d'ordine, vista Google Sheets, bacheca degli stati e l'e-mail che riceve il cliente.",
      p4_feat_1: "7 lingue: EN / PL / DE / FR / IT / ES / RU", p4_feat_2: "Demo funzionante: fai un ordine e cambiane lo stato",
      p4_feat_3: "Anteprima dell'e-mail automatica a ogni cambio di stato", p4_feat_4: "Funziona su telefono, tablet e computer",
      p4_cta: "Apri il sito demo →",
      p4_mock_title: "Ordini", p4_status_new: "Nuovo", p4_status_progress: "In lavorazione", p4_status_done: "Spedito",

      p5_category: "Moduli di contatto", p5_title: "Modulo di contatto chiaro",
      p5_desc: "Un sito completo sui moduli di contatto: controllo in tempo reale, campo telefono con scelta del paese, casella dei messaggi e le e-mail ricevute da te e dal cliente.",
      p5_feat_1: "7 lingue: EN / PL / DE / FR / IT / ES / RU", p5_feat_2: "Demo funzionante: invia un messaggio e guarda la casella",
      p5_feat_3: "Controllo del telefono per paese, dell'e-mail e del nome", p5_feat_4: "Funziona su telefono, tablet e computer",
      p5_cta: "Apri il sito demo →",
      p6_category: "Salone di bellezza", p6_title: "Sito per studio di bellezza",
      p6_desc: "Un sito completo per uno studio di bellezza femminile: servizi con prezzi, scelta del colore unghie, specialiste, prenotazione online in quattro passi e le e-mail ricevute da te e dalla cliente.",
      p6_feat_1: "7 lingue: EN / PL / DE / FR / IT / ES / RU", p6_feat_2: "Prova un colore e aggiungilo alla prenotazione",
      p6_feat_3: "Scegli la specialista, il giorno e l'ora, poi conferma", p6_feat_4: "Funziona su telefono, tablet e computer",
      p6_cta: "Apri il sito demo →",
      alt_p6: "Schermata del sito demo dello studio di bellezza Bloom",
      p5_mock_title: "Nuovo ordine", p5_label_name: "Nome", p5_ph_name: "Mario Rossi",
      p5_label_email: "E-mail", p5_ph_email: "nome@mail.com",
      p5_label_phone: "Telefono", p5_ph_phone: "512 345 678",
      p5_submit: "Invia richiesta",
      p5_demo_sent: "Solo demo — qui comparirebbe la conferma di un invio reale.",
      p5_email_latin_only: "⚠ L'e-mail può contenere solo lettere latine e cifre (non sono ammessi cirillico e caratteri speciali come * /)",

      process_title: "Come funziona", process_intro: "Un percorso breve e chiaro, dal primo messaggio al sito online.",
      process_1_t: "Confronto", process_1_d: "Parliamo di cosa ti serve, per chi è e quale risultato ti aspetti.",
      process_2_t: "Realizzazione", process_2_d: "Progetto e sviluppo il sito o lo strumento, tenendoti aggiornato.",
      process_3_t: "Verifica", process_3_d: "Provi tutto e sistemiamo i dettagli secondo il tuo modo di lavorare.",
      process_4_t: "Pubblicazione", process_4_d: "Il progetto va online e ricevi tutto il necessario per gestirlo.",

      why_title: "Perché lavorare con me", why_intro: "Niente costi d'agenzia né promesse gonfiate — un rapporto diretto.",
      why_1_t: "Soluzioni pratiche", why_1_d: "Costruite sulle reali esigenze della tua impresa, senza funzioni inutili.",
      why_2_t: "Ottimizzato per mobile", why_2_d: "Ogni progetto funziona bene sul telefono, non solo sul computer.",
      why_3_t: "Comunicazione chiara", why_3_d: "Sai sempre a che punto è il progetto e qual è il passo successivo.",
      why_4_t: "Funzioni su misura", why_4_d: "Calcolatori, configuratori e moduli adattati al tuo processo.",
      why_5_t: "Sviluppo rapido", why_5_d: "Progetti mirati che procedono in fretta senza scorciatoie.",
      why_6_t: "Processo trasparente", why_6_d: "Nessun passaggio nascosto: vedi il progetto mentre prende forma.",

      case_label: "Caso studio",
      case_title: "Come funziona il Firmware Studio — dall'obiettivo al risultato",
      case_task_t: "Obiettivo",
      case_task_d: "Permettere al cliente di comporre da solo l'ordine di un firmware Arduino / ESP32 e vedere subito il prezzo — senza telefonate né lunghi scambi di messaggi.",
      case_solution_t: "Soluzione",
      case_sol_1: "Configuratore: Arduino ⇄ ESP32, controller, display, LED e 4 categorie di moduli",
      case_sol_2: "Prezzo in diretta in PLN con il cambio EUR aggiornato",
      case_sol_3: "I prezzi arrivano da un listino in Google Sheets: lo modifichi lì e il sito si aggiorna",
      case_sol_4: "Gli ordini finiscono in un foglio con numero e stato; il cliente riceve un'e-mail nella sua lingua a ogni cambio",
      case_result_t: "Risultato",
      case_result_d: "Il cliente compone l'ordine e vede il prezzo da solo — nella sua lingua, da telefono o computer. Io ricevo un ordine completo e ordinato in un foglio di calcolo e via e-mail, e il cliente viene aggiornato automaticamente.",
      case_fact_langs: "lingue del sito",
      case_fact_countries: "paesi nel selettore telefonico",
      case_fact_statuses: "stati con e-mail automatica",
      case_fact_bp: "Lighthouse: buone pratiche",

      guar_title: "Garanzie",
      guar_intro: "Su cosa puoi contare lavorando con me.",
      guar_1_t: "Risposta entro 24 ore",
      guar_1_d: "Ogni richiesta riceve una risposta personale — nella tua lingua — entro un giorno.",
      guar_2_t: "30 giorni di correzioni gratuite",
      guar_2_d: "Dopo la pubblicazione correggo gli errori e faccio piccole modifiche a testi e immagini gratis per 30 giorni.",
      guar_3_t: "Il sito è tuo al 100%",
      guar_3_d: "Ricevi tutto il codice sorgente, il dominio e ogni accesso — senza vincoli né abbonamenti nascosti.",
      quality_title: "Qualità misurata",
      quality_note: "Risultati Google Lighthouse di questo stesso sito — test mobile, 26.09.2026.",
      q_perf: "Prestazioni", q_a11y: "Accessibilità", q_bp: "Buone pratiche", q_seo: "SEO",

      share_copy: "Copia link", share_copied: "Copiato!", share_button: "Condividi", share_channel_title: "Condividi il sito",

      contact_line1: "Hai un progetto?", contact_line2: "Realizziamolo.", contact_cta: "Contattami",

      inquiry_title: "Parlami del tuo progetto", inquiry_intro: "Scrivi nella lingua che preferisci — descrivi cosa ti serve e ti rispondo via e-mail.",
      inquiry_label_name: "Il tuo nome", inquiry_ph_name: "Mario Rossi",
      inquiry_label_email: "La tua e-mail", inquiry_ph_email: "nome@mail.com",
      inquiry_label_phone: "Telefono (facoltativo)", inquiry_ph_phone: "512 345 678",
      inquiry_messenger_question: "Questo numero ha anche:",
      inquiry_messenger_none: "Nessuno",
      inquiry_label_message: "Cosa vuoi nel tuo sito?", inquiry_ph_message: "Descrivi la tua attività, cosa deve fare il sito, gli esempi che ti piacciono...",
      inquiry_err_name: "Inserisci il tuo nome.",
      inquiry_err_email_required: "Inserisci la tua e-mail.",
      inquiry_err_email_invalid: "Inserisci un indirizzo e-mail valido.",
      inquiry_err_phone_invalid: "Controlla il numero per il paese selezionato.",
      inquiry_err_message: "Descrivi il progetto più in dettaglio (almeno 20 caratteri).",
      inquiry_msg_counter: "Caratteri inseriti: {len} (minimo {min})",
      inquiry_submit: "Invia",
      inquiry_sending: "Invio...",
      inquiry_send_again: "Per inviarne un altro, modifica o completa la descrizione del progetto.",
      inquiry_note: "Arriva direttamente a me — scrivi nella tua lingua, non serve telefonare.",
      inquiry_sent: "Inviato! Ti rispondo via e-mail.",
      inquiry_sent_btn: "Inviato ✓",
      contact_whatsapp_link: "Scrivimi",
      contact_github_link: "Guarda su GitHub",
      footer_rights: "Tutti i diritti riservati.",

      aria_nav_main: "Menu principale", aria_nav_mobile: "Menu mobile", aria_nav_footer: "Menu a piè di pagina",
      aria_lang: "Lingua", aria_menu: "Menu",
      alt_hero: "Scrittura di codice per il progetto di un cliente",
      alt_featured: "Schermata del sito online Arduino / ESP32 Firmware Studio",
      alt_p1: "Schermata del sito demo AutoService",
      alt_p2: "Schermata del sito demo del barbiere Crown & Blade", alt_p3: "Schermata del sito demo di elettronica VoltForge", alt_p4: "Schermata del sito demo di strumenti aziendali OrderFlow", alt_p5: "Schermata del sito demo di moduli di contatto ClearForm",
      title_p5_demo: "Interfaccia dimostrativa — non è un vero modulo d'ordine",
      title_inquiry_submit: "Invia il tuo messaggio"
    },

    es: {
      meta_title: "Desarrollo web y soluciones para empresas | WEBWORKS",
      meta_description: "Sitios web, calculadoras en línea, configuradores de productos y herramientas de empresa para pequeñas y medianas empresas en toda Europa.",

      nav_services: "Servicios", nav_projects: "Proyectos", nav_process: "Proceso", nav_contact: "Contacto", nav_cta: "Iniciar un proyecto",

      hero_title: "Herramientas web para tu empresa: sencillas y que funcionan.",
      fold_show: "Mostrar", fold_hide: "Ocultar",
      hero_sub: "Sitios web, calculadoras, configuradores y sistemas de pedidos para empresas de toda Europa.",
      hero_cta_primary: "Ver proyectos", hero_cta_secondary: "Iniciar un proyecto", hero_cta_video: "Videoguía",
      video_title: "Míralo en dos minutos", video_intro: "Un vídeo corto sobre los servicios y los seis sitios de demostración, con voz en off en tu idioma.", video_aria: "Vídeo de presentación", video_play: "Reproducir vídeo", video_sound: "El vídeo tiene sonido: actívalo o ponte auriculares.", video_vol_group: "Volumen", video_quieter: "Bajar volumen", video_louder: "Subir volumen", video_mute_toggle: "Sonido sí / no", video_playpause: "Reproducir / pausa", video_full: "Pantalla completa", video_seek: "Posición",
      stat_languages: "idiomas disponibles", stat_services: "servicios ofrecidos", stat_mobile: "adaptado a móviles",

      services_title: "Servicios",
      services_intro: "Desde una página de aterrizaje hasta un configurador completo.",
      service_1_t: "Sitios para empresas", service_1_d: "Sitios claros y rápidos que explican lo que haces y facilitan el contacto.",
      service_2_t: "Páginas de aterrizaje", service_2_d: "Sitios de una sola página centrados en una oferta y una acción clara.",
      service_3_t: "Calculadoras en línea", service_3_d: "Calculadoras de precios o presupuestos que tus clientes usan por sí mismos.",
      service_4_t: "Configuradores de productos", service_4_d: "Configuradores paso a paso para elegir componentes, opciones y extras.",
      service_5_t: "Formularios de pedido", service_5_d: "Formularios ordenados que recogen exactamente la información que necesitas.",
      service_6_t: "Integración con Google Sheets", service_6_d: "Pedidos y formularios guardados automáticamente en la hoja de cálculo que ya usas.",
      service_7_t: "Avisos automáticos por correo", service_7_d: "Tú y tu cliente recibís un aviso en cuanto llega un pedido.",
      service_8_t: "Herramientas de empresa a medida", service_8_d: "Pequeñas herramientas internas hechas según cómo trabaja de verdad tu empresa.",
      service_9_t: "Sitios adaptados a móviles", service_9_d: "Cada proyecto se crea y se prueba primero en el teléfono.",

      build_title: "Qué creo",
      build_intro: "Piezas básicas, combinadas para cada empresa.",
      build_1_t: "Sitios para empresas", build_1_d: "Una presencia en línea clara para tu negocio.",
      build_2_t: "Calculadoras en línea", build_2_d: "Presupuestos al instante a partir de los datos del cliente.",
      build_3_t: "Configuradores de productos", build_3_d: "Elección guiada de componentes y opciones.",
      build_4_t: "Sistemas de pedidos", build_4_d: "Solicitudes ordenadas, del cliente a tu correo.",
      build_5_t: "Integraciones con Google Sheets", build_5_d: "Pedidos registrados donde ya trabajas.",
      build_6_t: "Automatización del correo", build_6_d: "Avisos automáticos por cada pedido.",
      build_7_t: "Aplicaciones web a medida", build_7_d: "Pequeñas herramientas adaptadas a tu forma de trabajar.",
      build_8_t: "Diseño primero para móvil", build_8_d: "Pensado para la pantalla del teléfono, no solo para el ordenador.",

      projects_title: "Proyectos destacados",
      projects_intro: "Conceptos de demostración que muestran cómo podría verse y funcionar el producto terminado; no son proyectos reales de clientes.",
      project_demo_tag: "Concepto de demo",

      featured_badge: "Proyecto real — no es una demo",
      featured_title: "Arduino / ESP32 Firmware Studio",
      featured_desc: "Un sitio de pedidos real y en funcionamiento: eliges las opciones, el precio se calcula solo y el pedido llega directamente al propietario. Puedo crear uno parecido para tu empresa.",
      featured_cta: "Abrir el sitio en vivo →",
      featured_device_mobile: "Funciona muy bien en el móvil",
      featured_device_tablet: "en la tableta",
      featured_device_desktop: "y en el ordenador",

      p1_category: "Taller mecánico", p1_title: "Sitio para un taller",
      p1_desc: "Un sitio completo para un taller: servicios con precios, tarifas, opiniones, preguntas frecuentes y cita en línea.",
      p1_feat_1: "7 idiomas: EN / PL / DE / FR / IT / ES / RU",
      p1_feat_2: "Cita en línea: marca, modelo, año y tipo de motor",
      p1_feat_3: "Tarifas por pestañas y consentimiento RGPD en el formulario",
      p1_feat_4: "Funciona en móviles, tabletas y ordenadores",
      p1_cta: "Abrir el sitio demo →",

      p2_category: "Barbería", p2_title: "Sitio de reservas",
      p2_desc: "Un sitio completo para una barbería: servicios y precios, barberos, opiniones, preguntas frecuentes y reserva en línea en 4 pasos.",
      p2_feat_1: "7 idiomas: EN / PL / DE / FR / IT / ES / RU",
      p2_feat_2: "Reserva: servicios, barbero, día y hora libre",
      p2_feat_3: "Confirmación con código de reserva y archivo para el calendario",
      p2_feat_4: "Funciona en móviles, tabletas y ordenadores",
      p2_cta: "Abrir el sitio demo →",

      p3_category: "Electrónica", p3_title: "Configurador de producto",
      p3_desc: "Un sitio completo para dispositivos Arduino / ESP32 a medida: configurador con precio y plazo en directo, kits listos y solicitud de presupuesto con los correos que recibís tú y tu cliente.", p3_feat_1: "7 idiomas: EN / PL / DE / FR / IT / ES / RU", p3_feat_2: "Configurador funcional: elige las piezas y ve precio y plazo", p3_feat_3: "Kits listos y solicitud de presupuesto para probar", p3_feat_4: "Funciona en móviles, tabletas y ordenadores", p3_cta: "Abrir el sitio demo →",
      p3_mock_title: "Configurador de placa", p3_mock_label1: "Controlador", p3_mock_label2: "Pantalla", p3_mock_total_label: "Total de la configuración",
      p3_opt_b1: "Arduino Uno", p3_opt_b2: "ESP8266", p3_opt_b3: "ESP32",
      p3_opt_d1: "Ninguna", p3_opt_d2: "LCD 16x2", p3_opt_d3: "OLED", p3_opt_d4: "TFT táctil",
      p3_mod1: "Módulo Wi-Fi", p3_mod2: "Módulo de relés", p3_mod3: "Kit de sensores",

      p4_category: "Herramientas de empresa", p4_title: "Gestión de pedidos",
      p4_desc: "Un sitio completo para gestionar pedidos: formulario, vista de Google Sheets, panel de estados y el correo que recibe el cliente.",
      p4_feat_1: "7 idiomas: EN / PL / DE / FR / IT / ES / RU", p4_feat_2: "Demo funcional: haz un pedido y cambia su estado",
      p4_feat_3: "Vista previa del correo automático en cada cambio de estado", p4_feat_4: "Funciona en móviles, tabletas y ordenadores",
      p4_cta: "Abrir el sitio demo →",
      p4_mock_title: "Pedidos", p4_status_new: "Nuevo", p4_status_progress: "En proceso", p4_status_done: "Enviado",

      p5_category: "Formularios de contacto", p5_title: "Formulario de contacto claro",
      p5_desc: "Un sitio completo sobre formularios de contacto: comprobación en directo, campo de teléfono con selector de país, bandeja de entrada y los correos que recibís tú y tu cliente.",
      p5_feat_1: "7 idiomas: EN / PL / DE / FR / IT / ES / RU", p5_feat_2: "Demo funcional: envía un mensaje y mira la bandeja de entrada",
      p5_feat_3: "Comprobación del teléfono por país, del correo y del nombre", p5_feat_4: "Funciona en móviles, tabletas y ordenadores",
      p5_cta: "Abrir el sitio demo →",
      p6_category: "Salón de belleza", p6_title: "Sitio para un estudio de belleza",
      p6_desc: "Un sitio completo para un estudio de belleza femenino: servicios con precios, selector de color de uñas, profesionales, reserva en línea en cuatro pasos y los correos que recibís tú y tu clienta.",
      p6_feat_1: "7 idiomas: EN / PL / DE / FR / IT / ES / RU", p6_feat_2: "Prueba un color de uñas y añádelo a tu reserva",
      p6_feat_3: "Elige profesional, día y hora, y confirma", p6_feat_4: "Funciona en móviles, tabletas y ordenadores",
      p6_cta: "Abrir el sitio demo →",
      alt_p6: "Captura del sitio demo del estudio de belleza Bloom",
      p5_mock_title: "Nuevo pedido", p5_label_name: "Nombre", p5_ph_name: "Juan García",
      p5_label_email: "Correo", p5_ph_email: "nombre@mail.com",
      p5_label_phone: "Teléfono", p5_ph_phone: "512 345 678",
      p5_submit: "Enviar solicitud",
      p5_demo_sent: "Solo demo: aquí aparecería la confirmación de un envío real.",
      p5_email_latin_only: "⚠ El correo solo puede escribirse con letras latinas y cifras (no se admiten el cirílico ni caracteres especiales como * /)",

      process_title: "Cómo funciona", process_intro: "Un proceso corto y claro, desde el primer mensaje hasta el sitio publicado.",
      process_1_t: "Hablamos", process_1_d: "Vemos qué necesitas, para quién es y qué resultado esperas.",
      process_2_t: "Creación", process_2_d: "Diseño y desarrollo el sitio o la herramienta y te mantengo al tanto.",
      process_3_t: "Revisión", process_3_d: "Lo pruebas todo y ajustamos los detalles a tu forma de trabajar.",
      process_4_t: "Publicación", process_4_d: "El proyecto se publica y recibes todo lo necesario para mantenerlo en marcha.",

      why_title: "Por qué trabajar conmigo", why_intro: "Sin sobrecostes de agencia ni promesas infladas: trato directo.",
      why_1_t: "Soluciones prácticas", why_1_d: "Hechas según lo que tu empresa necesita de verdad, sin funciones que sobran.",
      why_2_t: "Adaptado a móviles", why_2_d: "Cada proyecto funciona bien en el teléfono, no solo en el ordenador.",
      why_3_t: "Comunicación clara", why_3_d: "Siempre sabrás en qué fase está el proyecto y qué viene después.",
      why_4_t: "Funciones a medida", why_4_d: "Calculadoras, configuradores y formularios adaptados a tu proceso.",
      why_5_t: "Desarrollo rápido", why_5_d: "Proyectos concretos que avanzan deprisa sin recortar calidad.",
      why_6_t: "Proceso transparente", why_6_d: "Sin pasos ocultos: ves el proyecto mientras se construye.",

      case_label: "Caso práctico",
      case_title: "Cómo funciona Firmware Studio: del objetivo al resultado",
      case_task_t: "Objetivo",
      case_task_d: "Que el cliente prepare por sí mismo su pedido de firmware Arduino / ESP32 y vea el precio al momento, sin llamadas ni largas cadenas de mensajes.",
      case_solution_t: "Solución",
      case_sol_1: "Configurador: Arduino ⇄ ESP32, controlador, pantallas, LED y 4 categorías de módulos",
      case_sol_2: "Precio en directo en PLN con el cambio actual del EUR",
      case_sol_3: "Los precios salen de una lista en Google Sheets: la cambias allí y el sitio se actualiza",
      case_sol_4: "Los pedidos llegan a una hoja con número y estado; el cliente recibe un correo en su idioma en cada cambio",
      case_result_t: "Resultado",
      case_result_d: "El cliente arma su pedido y ve el precio por sí mismo, en su idioma, desde el móvil o el ordenador. Yo recibo un pedido completo y ordenado en una hoja de cálculo y por correo, y el cliente está informado automáticamente.",
      case_fact_langs: "idiomas del sitio",
      case_fact_countries: "países en el selector de teléfono",
      case_fact_statuses: "estados con correo automático",
      case_fact_bp: "Lighthouse: buenas prácticas",

      guar_title: "Garantías",
      guar_intro: "Con lo que puedes contar cuando trabajamos juntos.",
      guar_1_t: "Respuesta en 24 horas",
      guar_1_d: "Cada consulta recibe una respuesta personal, en tu idioma, en menos de un día.",
      guar_2_t: "30 días de arreglos gratis",
      guar_2_d: "Tras la publicación, corrijo errores y hago pequeños cambios de texto o imágenes gratis durante 30 días.",
      guar_3_t: "El sitio es 100% tuyo",
      guar_3_d: "Recibes todo el código fuente, el dominio y todos los accesos: sin ataduras ni suscripciones ocultas.",
      quality_title: "Calidad medida",
      quality_note: "Resultados de Google Lighthouse para este mismo sitio — prueba móvil, 26.09.2026.",
      q_perf: "Rendimiento", q_a11y: "Accesibilidad", q_bp: "Buenas prácticas", q_seo: "SEO",

      share_copy: "Copiar enlace", share_copied: "¡Copiado!", share_button: "Compartir", share_channel_title: "Compartir el sitio",

      contact_line1: "¿Tienes un proyecto?", contact_line2: "Hagámoslo realidad.", contact_cta: "Escríbeme",

      inquiry_title: "Cuéntame tu proyecto", inquiry_intro: "Escribe en el idioma que te resulte más cómodo: describe lo que quieres y te respondo por correo.",
      inquiry_label_name: "Tu nombre", inquiry_ph_name: "Juan García",
      inquiry_label_email: "Tu correo", inquiry_ph_email: "nombre@mail.com",
      inquiry_label_phone: "Teléfono (opcional)", inquiry_ph_phone: "512 345 678",
      inquiry_messenger_question: "Este número también tiene:",
      inquiry_messenger_none: "Ninguno",
      inquiry_label_message: "¿Qué quieres en tu sitio?", inquiry_ph_message: "Describe tu negocio, qué debe hacer el sitio, ejemplos que te gusten...",
      inquiry_err_name: "Escribe tu nombre.",
      inquiry_err_email_required: "Escribe tu correo.",
      inquiry_err_email_invalid: "Escribe una dirección de correo válida.",
      inquiry_err_phone_invalid: "Revisa el número para el país seleccionado.",
      inquiry_err_message: "Describe tu proyecto con más detalle (al menos 20 caracteres).",
      inquiry_msg_counter: "Caracteres escritos: {len} (mínimo {min})",
      inquiry_submit: "Enviar",
      inquiry_sending: "Enviando...",
      inquiry_send_again: "Para enviar otro, cambia o añade algo en la descripción del proyecto.",
      inquiry_note: "Me llega directamente: escribe en tu idioma, no hace falta llamar.",
      inquiry_sent: "¡Enviado! Te responderé por correo.",
      inquiry_sent_btn: "Enviado ✓",
      contact_whatsapp_link: "Escríbeme",
      contact_github_link: "Ver en GitHub",
      footer_rights: "Todos los derechos reservados.",

      aria_nav_main: "Menú principal", aria_nav_mobile: "Menú móvil", aria_nav_footer: "Menú del pie",
      aria_lang: "Idioma", aria_menu: "Menú",
      alt_hero: "Programando un proyecto para un cliente",
      alt_featured: "Captura del sitio en vivo Arduino / ESP32 Firmware Studio",
      alt_p1: "Captura del sitio demo AutoService",
      alt_p2: "Captura del sitio demo de la barbería Crown & Blade", alt_p3: "Captura del sitio demo de electrónica VoltForge", alt_p4: "Captura del sitio demo de herramientas de empresa OrderFlow", alt_p5: "Captura del sitio demo de formularios de contacto ClearForm",
      title_p5_demo: "Interfaz de demostración: no es un formulario de pedido real",
      title_inquiry_submit: "Envía tu mensaje"
    },

    ru: {
      meta_title: "Разработка сайтов и бизнес-решения | WEBWORKS",
      meta_description: "Сайты, онлайн-калькуляторы, конфигураторы продукции и бизнес-инструменты для малого и среднего бизнеса в Европе.",

      nav_services: "Услуги", nav_projects: "Проекты", nav_process: "Процесс", nav_contact: "Контакты", nav_cta: "Начать проект",

      hero_title: "Веб-инструменты для бизнеса, которые просто работают.",
      fold_show: "Показать", fold_hide: "Скрыть",
      hero_sub: "Сайты, калькуляторы, конфигураторы и системы заказов для бизнеса в Европе.",
      hero_cta_primary: "Смотреть проекты", hero_cta_secondary: "Начать проект", hero_cta_video: "Видео-инструкция",
      video_title: "Посмотрите за две минуты", video_intro: "Короткий ролик об услугах и шести демо-сайтах — с озвучкой на вашем языке.", video_aria: "Видео-презентация", video_play: "Воспроизвести видео", video_sound: "В видео есть звук: включите его или наденьте наушники.", video_vol_group: "Громкость", video_quieter: "Тише", video_louder: "Громче", video_mute_toggle: "Звук вкл./выкл.", video_playpause: "Пуск / пауза", video_full: "На весь экран", video_seek: "Перемотка",
      stat_languages: "поддерживаемых языков", stat_services: "видов услуг", stat_mobile: "адаптация под мобильные",

      services_title: "Услуги",
      services_intro: "От лендинга до полноценного конфигуратора.",
      service_1_t: "Сайты для бизнеса", service_1_d: "Понятные и быстрые сайты, которые ясно объясняют, чем вы занимаетесь, и облегчают связь с вами.",
      service_2_t: "Лендинги", service_2_d: "Одностраничные сайты, построенные вокруг одного предложения и одного чёткого действия.",
      service_3_t: "Онлайн-калькуляторы", service_3_d: "Интерактивные калькуляторы цены или стоимости, которыми клиенты пользуются самостоятельно.",
      service_4_t: "Конфигураторы продукции", service_4_d: "Пошаговые конфигураторы для выбора комплектующих, опций и дополнений.",
      service_5_t: "Формы заказа", service_5_d: "Структурированные формы, которые собирают именно ту информацию, что вам нужна.",
      service_6_t: "Интеграция с Google Sheets", service_6_d: "Заказы и заявки из форм автоматически сохраняются в таблице, которой вы уже пользуетесь.",
      service_7_t: "Автоматические email-уведомления", service_7_d: "Вы и ваш клиент получаете уведомление в момент оформления заказа.",
      service_8_t: "Индивидуальные бизнес-инструменты", service_8_d: "Небольшие внутренние инструменты, созданные под реальные процессы вашего бизнеса.",
      service_9_t: "Сайты для мобильных устройств", service_9_d: "Каждый проект создаётся и тестируется в первую очередь для телефона.",

      build_title: "Что я создаю",
      build_intro: "Одни блоки — под любой бизнес.",
      build_1_t: "Сайты для бизнеса", build_1_d: "Понятное присутствие вашего бизнеса в интернете.",
      build_2_t: "Онлайн-калькуляторы", build_2_d: "Мгновенный расчёт стоимости по данным клиента.",
      build_3_t: "Конфигураторы продукции", build_3_d: "Пошаговый выбор комплектующих и опций.",
      build_4_t: "Системы заказов", build_4_d: "Структурированные заявки от клиента до вашей почты.",
      build_5_t: "Интеграции с Google Sheets", build_5_d: "Заказы фиксируются там, где вы уже работаете.",
      build_6_t: "Автоматизация email", build_6_d: "Автоматические уведомления по каждому заказу.",
      build_7_t: "Индивидуальные веб-приложения", build_7_d: "Небольшие инструменты под ваш рабочий процесс.",
      build_8_t: "Mobile-first дизайн", build_8_d: "Спроектировано под экран телефона, а не только под компьютер.",

      projects_title: "Избранные проекты",
      projects_intro: "Демонстрационные концепты, показывающие, как мог бы выглядеть и работать готовый продукт — это не реальные проекты клиентов.",
      project_demo_tag: "Демо-концепт",

      featured_badge: "Реальный проект — не демо",
      featured_title: "Arduino / ESP32 Firmware Studio",
      featured_desc: "Настоящий, работающий сайт для заказов: выбираете опции, цена считается автоматически, а заказ сразу уходит владельцу. Сделаю такой же для вашего бизнеса.",
      featured_cta: "Открыть рабочий сайт →",
      featured_device_mobile: "Отлично работает на телефоне",
      featured_device_tablet: "на планшете",
      featured_device_desktop: "и на компьютере",

      p1_category: "Автосервис", p1_title: "Сайт автосервиса",
      p1_desc: "Полноценный сайт автосервиса: услуги с ценами, прайс, отзывы, FAQ и онлайн-запись.",
      p1_feat_1: "7 языков: EN / PL / DE / FR / IT / ES / RU",
      p1_feat_2: "Онлайн-запись: марка, модель, год и тип двигателя",
      p1_feat_3: "Прайс с вкладками, согласие GDPR в форме",
      p1_feat_4: "Работает на телефонах, планшетах и компьютерах",
      p1_cta: "Открыть демо-сайт →",

      p2_category: "Барбершоп", p2_title: "Сайт для записи",
      p2_desc: "Полноценный сайт для барбершопа: услуги и цены, барберы, отзывы, FAQ и онлайн-запись в 4 шага.",
      p2_feat_1: "7 языков: EN / PL / DE / FR / IT / ES / RU",
      p2_feat_2: "Запись: услуги, барбер, день и свободное время",
      p2_feat_3: "Подтверждение с кодом записи и файлом для календаря",
      p2_feat_4: "Работает на телефонах, планшетах и компьютерах",
      p2_cta: "Открыть демо-сайт →",

      p3_category: "Электроника", p3_title: "Конфигуратор продукта",
      p3_desc: "Полноценный сайт для устройств на Arduino / ESP32 на заказ: конфигуратор с живым расчётом цены и срока, готовые наборы и заявка на расчёт с письмами, которые получаете вы и ваш клиент.",      p3_feat_1: "7 языков: EN / PL / DE / FR / IT / ES / RU", p3_feat_2: "Рабочий конфигуратор: выберите детали и увидите цену и срок",      p3_feat_3: "Готовые наборы и заявка на расчёт, которую можно попробовать", p3_feat_4: "Работает на телефонах, планшетах и компьютерах",      p3_cta: "Открыть демо-сайт →",
      p3_mock_title: "Конфигуратор платы", p3_mock_label1: "Контроллер", p3_mock_label2: "Дисплей", p3_mock_total_label: "Итоговая стоимость",
      p3_opt_b1: "Arduino Uno", p3_opt_b2: "ESP8266", p3_opt_b3: "ESP32",
      p3_opt_d1: "Без дисплея", p3_opt_d2: "LCD 16x2", p3_opt_d3: "OLED", p3_opt_d4: "TFT сенсорный",
      p3_mod1: "Wi-Fi модуль", p3_mod2: "Модуль реле", p3_mod3: "Набор датчиков",

      p4_category: "Бизнес-инструменты", p4_title: "Управление заказами",
      p4_desc: "Полноценный сайт для управления заказами: форма заказа, вид Google Sheets, доска статусов и письмо, которое получает клиент.",
      p4_feat_1: "7 языков: EN / PL / DE / FR / IT / ES / RU", p4_feat_2: "Рабочее демо: оформите заказ и смените его статус",
      p4_feat_3: "Превью письма при каждой смене статуса", p4_feat_4: "Работает на телефонах, планшетах и компьютерах",
      p4_cta: "Открыть демо-сайт →",
      p4_mock_title: "Заказы", p4_status_new: "Новый", p4_status_progress: "В обработке", p4_status_done: "Отправлен",

      p5_category: "Контактные формы", p5_title: "Понятная контактная форма",
      p5_desc: "Полноценный сайт о контактных формах: проверка на лету, поле телефона с выбором страны, входящие и письма, которые получаете вы и ваш клиент.",
      p5_feat_1: "7 языков: EN / PL / DE / FR / IT / ES / RU", p5_feat_2: "Рабочее демо: отправьте сообщение и посмотрите входящие",
      p5_feat_3: "Проверка телефона по стране, email и имени", p5_feat_4: "Работает на телефонах, планшетах и компьютерах",
      p5_cta: "Открыть демо-сайт →",
      p6_category: "Салон красоты", p6_title: "Сайт студии красоты",
      p6_desc: "Полноценный сайт женской студии красоты: услуги с ценами, подбор оттенка ногтей, мастера, онлайн-запись в четыре шага и письма, которые получаете вы и ваша клиентка.",
      p6_feat_1: "7 языков: EN / PL / DE / FR / IT / ES / RU", p6_feat_2: "Примерьте оттенок ногтей и добавьте его в запись",
      p6_feat_3: "Выберите мастера, день и время и подтвердите запись", p6_feat_4: "Работает на телефонах, планшетах и компьютерах",
      p6_cta: "Открыть демо-сайт →",
      alt_p6: "Скриншот демо-сайта студии красоты Bloom",
      p5_mock_title: "Новый заказ", p5_label_name: "Имя", p5_ph_name: "Иван Иванов",
      p5_label_email: "Email", p5_ph_email: "name@mail.com",
      p5_label_phone: "Телефон", p5_ph_phone: "512 345 678",
      p5_submit: "Отправить заявку",
      p5_demo_sent: "Только демо — здесь появилось бы подтверждение реальной заявки.",
      p5_email_latin_only: "⚠ Email можно вводить только латинскими буквами и цифрами (кириллица и спецсимволы вроде * / не допускаются)",

      process_title: "Как проходит работа", process_intro: "Короткий и понятный процесс — от первого сообщения до работающего сайта.",
      process_1_t: "Обсуждение", process_1_d: "Обсуждаем, что вам нужно, для кого это и каким должен быть результат.",
      process_2_t: "Разработка", process_2_d: "Проектирую и создаю сайт или инструмент, держу вас в курсе по ходу работы.",
      process_3_t: "Проверка", process_3_d: "Вы тестируете всё, а мы дорабатываем детали под ваш рабочий процесс.",
      process_4_t: "Запуск", process_4_d: "Проект публикуется, и вы получаете всё необходимое для дальнейшей работы с ним.",

      why_title: "Почему стоит работать со мной", why_intro: "Без наценки агентства, без завышенных обещаний — просто работа напрямую.",
      why_1_t: "Практичные решения", why_1_d: "Создаются под реальные потребности вашего бизнеса, без лишних функций, которыми вы никогда не воспользуетесь.",
      why_2_t: "Удобство на мобильных", why_2_d: "Каждый проект корректно работает на телефоне, а не только на экране компьютера.",
      why_3_t: "Понятная коммуникация", why_3_d: "Вы всегда знаете, на каком этапе находится проект и что будет дальше.",
      why_4_t: "Индивидуальный функционал", why_4_d: "Калькуляторы, конфигураторы и формы создаются под ваш конкретный процесс.",
      why_5_t: "Быстрая разработка", why_5_d: "Небольшие, сфокусированные проекты, которые движутся быстро без потери качества.",
      why_6_t: "Прозрачный процесс", why_6_d: "Никаких скрытых этапов — вы видите проект по мере его создания.",

      case_label: "Кейс",
      case_title: "Как устроен Firmware Studio — от задачи до результата",
      case_task_t: "Задача",
      case_task_d: "Дать клиенту самому собрать заказ на прошивку Arduino / ESP32 и сразу увидеть цену — без звонков и долгой переписки.",
      case_solution_t: "Решение",
      case_sol_1: "Конфигуратор: Arduino ⇄ ESP32, контроллер, дисплеи, светодиоды и 4 категории модулей",
      case_sol_2: "Цена считается на лету в PLN плюс актуальный курс EUR",
      case_sol_3: "Цены берутся из прайс-листа в Google Таблицах — достаточно изменить их там, и сайт обновится",
      case_sol_4: "Заказы попадают в таблицу с номером и статусом; клиент получает письмо на своём языке при каждой смене статуса",
      case_result_t: "Результат",
      case_result_d: "Клиент сам собирает заказ и видит цену — на своём языке, с телефона или компьютера. Я получаю полный, структурированный заказ в таблицу и на почту, а клиент автоматически в курсе, на каком этапе его заказ.",
      case_fact_langs: "языков сайта",
      case_fact_countries: "стран в выборе номера",
      case_fact_statuses: "статусов с автописьмом клиенту",
      case_fact_bp: "Lighthouse: лучшие практики",

      guar_title: "Гарантии",
      guar_intro: "На что вы можете рассчитывать, работая со мной.",
      guar_1_t: "Ответ в течение 24 часов",
      guar_1_d: "На каждую заявку — личный ответ на вашем языке в течение суток.",
      guar_2_t: "30 дней бесплатных правок",
      guar_2_d: "После запуска 30 дней бесплатно исправляю ошибки и вношу небольшие правки в тексты и фото.",
      guar_3_t: "Сайт на 100% ваш",
      guar_3_d: "Вы получаете весь исходный код, домен и все доступы — без привязки и скрытых подписок.",
      quality_title: "Измеренное качество",
      quality_note: "Результаты Google Lighthouse для этого сайта — мобильный тест, 26.09.2026.",
      q_perf: "Скорость", q_a11y: "Доступность", q_bp: "Лучшие практики", q_seo: "SEO",

      share_copy: "Копировать ссылку", share_copied: "Скопировано!", share_button: "Поделиться", share_channel_title: "Поделиться сайтом",

      contact_line1: "Есть проект?", contact_line2: "Давайте его реализуем.", contact_cta: "Написать мне",

      inquiry_title: "Расскажите о своём проекте", inquiry_intro: "Пишите на любом удобном вам языке — опишите, что вам нужно, и я отвечу по email.",
      inquiry_label_name: "Ваше имя", inquiry_ph_name: "Иван Иванов",
      inquiry_label_email: "Ваш email", inquiry_ph_email: "name@mail.com",
      inquiry_label_phone: "Телефон (необязательно)", inquiry_ph_phone: "512 345 678",
      inquiry_messenger_question: "На этом номере также есть:",
      inquiry_messenger_none: "Нет",
      inquiry_label_message: "Что вы хотите видеть на сайте?", inquiry_ph_message: "Опишите свой бизнес, что должен уметь сайт, примеры, которые вам нравятся...",
      inquiry_err_name: "Пожалуйста, введите ваше имя.",
      inquiry_err_email_required: "Пожалуйста, введите ваш email.",
      inquiry_err_email_invalid: "Введите корректный адрес email.",
      inquiry_err_phone_invalid: "Проверьте номер телефона для выбранной страны.",
      inquiry_err_message: "Опишите проект подробнее (минимум 20 символов).",
      inquiry_msg_counter: "Введено символов: {len} (минимум {min})",
      inquiry_submit: "Отправить",
      inquiry_sending: "Отправка...",
      inquiry_send_again: "Чтобы отправить ещё раз — измените или допишите что-то в описании проекта.",
      inquiry_note: "Придёт прямо мне — пишите на своём языке, звонить не нужно.",
      inquiry_sent: "Отправлено! Я отвечу вам по email.",
      inquiry_sent_btn: "Отправлено ✓",
      contact_whatsapp_link: "Написать мне",
      contact_github_link: "Смотреть на GitHub",
      footer_rights: "Все права защищены.",

      aria_nav_main: "Главное меню", aria_nav_mobile: "Мобильное меню", aria_nav_footer: "Меню в подвале",
      aria_lang: "Язык", aria_menu: "Меню",
      alt_hero: "Написание кода для клиентского проекта",
      alt_featured: "Скриншот работающего сайта Arduino / ESP32 Firmware Studio",
      alt_p1: "Скриншот демо-сайта AutoService",
      alt_p2: "Скриншот демо-сайта барбершопа Crown & Blade", alt_p3: "Скриншот демо-сайта электроники VoltForge", alt_p4: "Скриншот демо-сайта бизнес-инструментов OrderFlow", alt_p5: "Скриншот демо-сайта контактных форм ClearForm",
      title_p5_demo: "Демо-интерфейс — не настоящая форма заказа",
      title_inquiry_submit: "Отправляет ваше сообщение"
    }
  };

  /* ========================================================
     APPLY LANGUAGE
     ======================================================== */
  var SUPPORTED = ["en", "pl", "de", "fr", "it", "es", "ru"];

  /* Intro video: one file per language, in two shapes — landscape 16:9 for wide screens
     and a portrait 3:4 version (bigger text) for phones held upright. */
  var introVideoLang = "en";
  var portraitQuery = window.matchMedia ? window.matchMedia("(max-width: 700px) and (orientation: portrait)") : null;
  function syncIntroVideo(lang){
    var v = document.getElementById("introVideo");
    if (!v) return;
    if (lang) introVideoLang = lang;
    var portrait = !!(portraitQuery && portraitQuery.matches);
    var key = introVideoLang + (portrait ? "-m" : "");
    if (v.getAttribute("data-key") === key) return;
    v.setAttribute("data-key", key);
    v.pause();
    var frame = v.parentNode;
    if (frame && frame.classList){ frame.classList.toggle("is-portrait", portrait); }
    v.setAttribute("data-poster", "images/video-poster-" + key + ".jpg?v=4");
    if (v.getAttribute("data-near")){ v.setAttribute("poster", v.getAttribute("data-poster")); }
    v.setAttribute("src", "videos/webworks-" + key + ".mp4?v=7");
    try { v.load(); } catch (e) { /* ignore */ }
  }
  if (portraitQuery){
    var onPortraitChange = function(){
      var v = document.getElementById("introVideo");
      if (v && v.paused) syncIntroVideo();
    };
    if (portraitQuery.addEventListener){ portraitQuery.addEventListener("change", onPortraitChange); }
    else if (portraitQuery.addListener){ portraitQuery.addListener(onPortraitChange); }
  }

  function applyLanguage(lang){
    if (SUPPORTED.indexOf(lang) === -1) lang = "en";
    var dict = TRANSLATIONS[lang];

    document.documentElement.setAttribute("lang", lang);

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++){
      var node = nodes[i];
      var key = node.getAttribute("data-i18n");
      if (dict[key] === undefined) continue;

      /* <meta> and <link> tags don't render textContent — they need their
         content/href attribute set instead. Everything else (headings,
         paragraphs, buttons, the <title> tag) uses textContent as before. */
      if (node.tagName === "META"){
        node.setAttribute("content", dict[key]);
      } else {
        node.textContent = dict[key];
      }
    }

    var placeholderNodes = document.querySelectorAll("[data-i18n-placeholder]");
    for (var pi = 0; pi < placeholderNodes.length; pi++){
      var pNode = placeholderNodes[pi];
      var pKey = pNode.getAttribute("data-i18n-placeholder");
      if (dict[pKey] !== undefined){ pNode.setAttribute("placeholder", dict[pKey]); }
    }

    /* Same idea for attributes that aren't visible text but still get
       read out or shown: image alt text (screen readers / search),
       hover tooltips (title) and screen-reader labels (aria-label). */
    var ATTR_MAP = [
      ["data-i18n-alt", "alt"],
      ["data-i18n-title", "title"],
      ["data-i18n-aria", "aria-label"]
    ];
    for (var ai = 0; ai < ATTR_MAP.length; ai++){
      var attrNodes = document.querySelectorAll("[" + ATTR_MAP[ai][0] + "]");
      for (var an = 0; an < attrNodes.length; an++){
        var aKey = attrNodes[an].getAttribute(ATTR_MAP[ai][0]);
        if (dict[aKey] !== undefined){ attrNodes[an].setAttribute(ATTR_MAP[ai][1], dict[aKey]); }
      }
    }

    if (dict.meta_title){ document.title = dict.meta_title; }

    var buttons = document.querySelectorAll(".lang-switch button");
    for (var j = 0; j < buttons.length; j++){
      var isActive = buttons[j].getAttribute("data-lang") === lang;
      buttons[j].setAttribute("aria-pressed", isActive ? "true" : "false");
    }


    syncIntroVideo(lang);
    refreshInquiryTextsForLanguage();
    refreshCountryNames();
  }

  /* ========================================================
     UI CLICK SOUNDS
     Short tones synthesized with the Web Audio API — no audio
     files to load. A single AudioContext is created lazily on
     the first click (browsers block audio until a user gesture
     anyway) and reused for every sound after that.
     ======================================================== */
  var uiAudioCtx = null;

  function getUiAudioContext(){
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!uiAudioCtx){ uiAudioCtx = new Ctx(); }
    // "suspended" (not unlocked yet) or iOS "interrupted" (after a call,
    // Siri, switching apps) — both need resume() to make sound again.
    if (uiAudioCtx.state !== "running"){ try { uiAudioCtx.resume(); } catch (e) { /* ignore */ } }
    return uiAudioCtx;
  }

  // Same helper as the Arduino/ESP32 site's playTone(): one short tone,
  // optionally sliding from startFreq to endFreq.
  function playTone(startFreq, endFreq, duration, waveType, volume, startDelay){
    try {
      var ctx = getUiAudioContext();
      if (!ctx) return;
      var now = ctx.currentTime + (startDelay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = waveType || "sine";
      osc.frequency.setValueAtTime(startFreq, now);
      if (endFreq && endFreq !== startFreq){
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.7);
      }
      var vol = volume || 0.1;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + duration * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (e) { /* Web Audio unavailable — silently skip the sound */ }
  }

  // Checkboxes — a short "tick", different for checking vs unchecking
  // (copied from the Arduino/ESP32 site's playCheckboxSound()).
  function playCheckboxSound(isChecked){
    if (isChecked){ playTone(720, 980, 0.07, "triangle", 0.09); }
    else { playTone(520, 340, 0.07, "triangle", 0.07); }
  }

  // Language switch — a quick, light two-note "pop".
  function playLangClickSound(){
    try {
      var ctx = getUiAudioContext();
      if (!ctx) return;
      var now = ctx.currentTime;

      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "sine";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(1080, now + 0.09);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.start(now);
      osc.stop(now + 0.17);
    } catch (e) { /* Web Audio unavailable — silently skip the sound */ }
  }

  // Main call-to-action buttons (View Projects / Start a Project / Contact
  // Me) — a warmer, richer ascending chime (two layered notes, a major
  // third apart) so it reads as a bigger, more deliberate action than the
  // language switch's light pop.
  function playCtaClickSound(){
    try {
      var ctx = getUiAudioContext();
      if (!ctx) return;
      var now = ctx.currentTime;

      var notes = [523.25, 659.25]; // C5, E5
      for (var i = 0; i < notes.length; i++){
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = "triangle";
        var startAt = now + i * 0.045;
        osc.frequency.setValueAtTime(notes[i], startAt);

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.14, startAt + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.32);

        osc.start(startAt);
        osc.stop(startAt + 0.34);
      }
    } catch (e) { /* Web Audio unavailable — silently skip the sound */ }
  }

  // Top nav links (Services / Projects / Process / Contact) — a very
  // short, quiet "tick", lighter and more neutral than the other two
  // sounds since these are frequent, low-weight navigation clicks.
  function playNavClickSound(){
    try {
      var ctx = getUiAudioContext();
      if (!ctx) return;
      var now = ctx.currentTime;

      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "square";
      osc.frequency.setValueAtTime(920, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.05, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) { /* Web Audio unavailable — silently skip the sound */ }
  }

  // "Copy Link" — a bright, quick two-step "ding" confirming the copy
  // succeeded, distinct from the nav tick, lang pop and CTA chime.
  function playCopyClickSound(){
    try {
      var ctx = getUiAudioContext();
      if (!ctx) return;
      var now = ctx.currentTime;

      var notes = [880, 1320];
      for (var i = 0; i < notes.length; i++){
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = "sine";
        var startAt = now + i * 0.07;
        osc.frequency.setValueAtTime(notes[i], startAt);

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.13, startAt + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.18);

        osc.start(startAt);
        osc.stop(startAt + 0.2);
      }
    } catch (e) { /* Web Audio unavailable — silently skip the sound */ }
  }

  var langButtons = document.querySelectorAll(".lang-switch button");
  for (var k = 0; k < langButtons.length; k++){
    langButtons[k].addEventListener("click", function(){
      playLangClickSound();
      applyLanguage(this.getAttribute("data-lang"));
      closeMobilePanel();
      sendVisitBeacon("language_view");
    });
  }

  var ctaButtons = document.querySelectorAll(".cta-btn");
  for (var c = 0; c < ctaButtons.length; c++){
    // the sound is played right AFTER the click is handled, so creating the audio engine never delays opening a link
    ctaButtons[c].addEventListener("click", function(){ setTimeout(playCtaClickSound, 0); });
  }

  var navLinkButtons = document.querySelectorAll(".nav-links a");
  for (var n = 0; n < navLinkButtons.length; n++){
    navLinkButtons[n].addEventListener("click", playNavClickSound);
  }

  // The site is for all of Europe: every visit — direct, shared link or
  // copied link — starts in English, and each visitor picks their own
  // language with the switcher. The choice is deliberately not saved.
  applyLanguage("en");

  /* ========================================================
     MOBILE NAV
     ======================================================== */
  var navToggle = document.getElementById("navToggle");
  var mobilePanel = document.getElementById("mobilePanel");

  function closeMobilePanel(){
    mobilePanel.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  navToggle.addEventListener("click", function(){
    var isOpen = mobilePanel.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  var mobileLinks = mobilePanel.querySelectorAll("a");
  for (var m = 0; m < mobileLinks.length; m++){
    mobileLinks[m].addEventListener("click", closeMobilePanel);
  }

  /* ========================================================
     DEMO CONFIGURATOR — Electronics / Arduino / ESP32
     ======================================================== */
  var calc3Board = document.getElementById("calc3Board");
  var calc3Display = document.getElementById("calc3Display");
  var calc3Modules = document.querySelectorAll(".calc3module");
  var calc3Total = document.getElementById("calc3Total");

  function updateCalc3(){
    var total = Number(calc3Board.value) + Number(calc3Display.value);
    for (var n = 0; n < calc3Modules.length; n++){
      if (calc3Modules[n].checked) total += Number(calc3Modules[n].value);
    }
    calc3Total.textContent = total;
  }
  if (calc3Board && calc3Display){
    calc3Board.addEventListener("change", updateCalc3);
    calc3Display.addEventListener("change", updateCalc3);
    for (var p = 0; p < calc3Modules.length; p++){
      calc3Modules[p].addEventListener("change", updateCalc3);
    }
    updateCalc3();
  }

  /* ========================================================
     ORDER FORM DEMO — Project 5 "Clear Contact Form"
     Client-side only: validates Name / Email / Phone live using
     the same checks as my other order forms (realistic-email
     check against a list of real TLDs, phone checked against
     the expected digit count for the selected country) and
     shows a "demo" confirmation note on submit. No data is sent
     anywhere — to wire this up to a real backend, replace the
     body of the submit handler below with a fetch() call to a
     Google Apps Script Web App / Formspree endpoint / etc.
     ======================================================== */

  // Format-only check — any domain/TLD is accepted as long as the
  // address looks like a real email (name@domain.tld).
  function isRealisticEmail(email){
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/.test(email);
  }

  // Countries most relevant for advertising across Europe (Poland,
  // Germany and the rest of the EU/EEA), plus a couple of neighbours.
  // "digits" = expected phone digits AFTER the dial code.
  var COUNTRY_CODES = [
    { name:"Poland",          code:"+48",  iso2:"pl", digits:9  },
    { name:"Germany",         code:"+49",  iso2:"de", digits:10 },
    { name:"United Kingdom",  code:"+44",  iso2:"gb", digits:10 },
    { name:"France",          code:"+33",  iso2:"fr", digits:9  },
    { name:"Italy",           code:"+39",  iso2:"it", digits:10 },
    { name:"Spain",           code:"+34",  iso2:"es", digits:9  },
    { name:"Netherlands",     code:"+31",  iso2:"nl", digits:9  },
    { name:"Belgium",         code:"+32",  iso2:"be", digits:9  },
    { name:"Austria",         code:"+43",  iso2:"at", digits:10 },
    { name:"Switzerland",     code:"+41",  iso2:"ch", digits:9  },
    { name:"Czechia",         code:"+420", iso2:"cz", digits:9  },
    { name:"Slovakia",        code:"+421", iso2:"sk", digits:9  },
    { name:"Portugal",        code:"+351", iso2:"pt", digits:9  },
    { name:"Denmark",         code:"+45",  iso2:"dk", digits:8  },
    { name:"Norway",          code:"+47",  iso2:"no", digits:8  },
    { name:"Sweden",          code:"+46",  iso2:"se", digits:9  },
    { name:"Finland",         code:"+358", iso2:"fi", digits:9  },
    { name:"Ireland",         code:"+353", iso2:"ie", digits:9  },
    { name:"Greece",          code:"+30",  iso2:"gr", digits:10 },
    { name:"Hungary",         code:"+36",  iso2:"hu", digits:9  },
    { name:"Romania",         code:"+40",  iso2:"ro", digits:9  },
    { name:"Bulgaria",        code:"+359", iso2:"bg", digits:9  },
    { name:"Ukraine",         code:"+380", iso2:"ua", digits:9  },
    { name:"Russia",          code:"+7",   iso2:"ru", digits:10 }
  ];

  var orderNameInput = document.getElementById("orderName");
  var orderEmailInput = document.getElementById("orderEmail");
  var orderPhoneNumberInput = document.getElementById("orderPhoneNumber");
  var orderDemoSubmit = document.getElementById("orderDemoSubmit");
  var orderDemoStatus = document.getElementById("orderDemoStatus");

  // Reusable country/dial-code picker (flag + code + digit count),
  // shared by the Project 5 demo form and the real inquiry form below
  // — same behavior, own instance per set of element IDs.
  // Country name in the page's current language ("Polska", "Польша", …)
  // via the browser's own Intl data; English name as the fallback.
  function localCountryName(c){
    try {
      var lang = document.documentElement.getAttribute("lang") || "en";
      return new Intl.DisplayNames([lang], { type: "region" }).of(c.iso2.toUpperCase()) || c.name;
    } catch (e) { return c.name; }
  }

  // Called from applyLanguage() — which also runs once before
  // COUNTRY_CODES is assigned, hence the guard.
  function refreshCountryNames(){
    if (!COUNTRY_CODES) return;
    var opts = document.querySelectorAll(".country-option");
    for (var i = 0; i < opts.length; i++){
      var c = COUNTRY_CODES[Number(opts[i].getAttribute("data-index"))];
      var nameEl = opts[i].querySelector(".country-option-name");
      if (c && nameEl){ nameEl.textContent = localCountryName(c); }
    }
    // Selected-country buttons: hover tooltip + flag alt in the current language
    var pickers = document.querySelectorAll(".country-select-btn[data-country-index]");
    for (var k = 0; k < pickers.length; k++){
      var sel = COUNTRY_CODES[Number(pickers[k].getAttribute("data-country-index"))];
      if (!sel) continue;
      pickers[k].title = localCountryName(sel);
      var flag = pickers[k].querySelector("img");
      if (flag){ flag.alt = localCountryName(sel); }
    }
  }

  function createCountrySelect(ids, onSelect){
    var btn = document.getElementById(ids.btn);
    var box = document.getElementById(ids.box);
    var dropdown = document.getElementById(ids.dropdown);
    var flagImg = document.getElementById(ids.flagImg);
    var codeText = document.getElementById(ids.codeText);

    var selected = COUNTRY_CODES[0];
    var api = { getSelectedCountry: function(){ return selected; } };

    if (!btn || !dropdown) return api;

    var optionsBuilt = false;
    function buildOptions(){
      if (optionsBuilt) return;
      optionsBuilt = true;
      dropdown.innerHTML = COUNTRY_CODES.map(function(c, i){
        return '<div class="country-option" role="option" data-index="' + i + '" tabindex="-1">' +
          // Decorative: the country name is written right next to the flag
          '<img class="country-flag-img" src="https://flagcdn.com/24x18/' + c.iso2 + '.png" alt="" loading="lazy">' +
          '<span class="country-option-code">' + c.code + '</span>' +
          '<span class="country-option-name">' + localCountryName(c) + '</span>' +
          '</div>';
      }).join("");
    }

    function selectCountry(country){
      selected = country;
      codeText.textContent = country.code;
      flagImg.src = "https://flagcdn.com/24x18/" + country.iso2 + ".png";
      flagImg.alt = localCountryName(country);
      btn.title = localCountryName(country);
      btn.setAttribute("data-country-index", COUNTRY_CODES.indexOf(country));
      if (onSelect){ onSelect(country); }
    }

    selectCountry(COUNTRY_CODES[0]);

    function closeDropdown(){
      dropdown.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }
    function openDropdown(){
      buildOptions();
      dropdown.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
    }

    btn.addEventListener("click", function(e){
      e.stopPropagation();
      if (dropdown.classList.contains("open")){ closeDropdown(); } else { openDropdown(); }
    });

    dropdown.addEventListener("click", function(e){
      var opt = e.target.closest ? e.target.closest(".country-option") : null;
      if (!opt) return;
      selectCountry(COUNTRY_CODES[Number(opt.getAttribute("data-index"))]);
      closeDropdown();
    });

    document.addEventListener("click", function(e){
      if (box && !box.contains(e.target)){ closeDropdown(); }
    });
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape"){ closeDropdown(); }
    });

    return api;
  }

  var orderCountrySelect = null;

  function validateOrderField(input, isValid){
    var field = input.closest(".order-field");
    if (field){ field.classList.toggle("is-valid", isValid); }
    return isValid;
  }

  function checkOrderName(){ return validateOrderField(orderNameInput, orderNameInput.value.trim().length >= 2); }

  // Same rule as my other order forms: only Latin letters, digits and
  // standard email symbols (. _ % + - @) are allowed. Anything else —
  // Cyrillic, emoji, stray characters like "*" or "/" — is stripped out
  // as the visitor types/pastes, so something like "ddj@djd.ig*/.co"
  // gets auto-corrected to "ddj@djd.ig.co" and a warning appears.
  var orderEmailInlineError = document.getElementById("orderEmailInlineError");
  var emailHadInvalidChars = false;

  function updateEmailInlineError(){
    if (!orderEmailInlineError) return;
    orderEmailInlineError.classList.toggle("visible", emailHadInvalidChars);
  }

  function sanitizeOrderEmail(){
    var cleaned = orderEmailInput.value.replace(/[^a-zA-Z0-9._%+\-@]/g, "");
    emailHadInvalidChars = cleaned !== orderEmailInput.value;
    if (emailHadInvalidChars){ orderEmailInput.value = cleaned; }
    updateEmailInlineError();
  }

  function checkOrderEmail(){
    return validateOrderField(orderEmailInput, !emailHadInvalidChars && isRealisticEmail(orderEmailInput.value.trim()));
  }

  function checkOrderPhone(){
    var digits = orderPhoneNumberInput.value.replace(/\D/g, "").length;
    var country = orderCountrySelect ? orderCountrySelect.getSelectedCountry() : null;
    var expected = country ? country.digits : 6;
    return validateOrderField(orderPhoneNumberInput, digits === expected);
  }

  // Same underscore mask as the real inquiry form's phone field
  // (buildInquiryPhonePlaceholder(), defined further below — function
  // declarations are hoisted, so it's available here already).
  // The select calls onSelect(country) once during its own creation,
  // before orderCountrySelect is assigned — so use the passed country.
  function updateOrderPhonePlaceholder(country){
    if (!orderPhoneNumberInput) return;
    country = country || (orderCountrySelect ? orderCountrySelect.getSelectedCountry() : null);
    var expected = country ? country.digits : COUNTRY_CODES[0].digits;
    orderPhoneNumberInput.placeholder = buildInquiryPhonePlaceholder(expected);
  }

  if (orderNameInput && orderEmailInput && orderPhoneNumberInput && orderDemoSubmit){
    orderCountrySelect = createCountrySelect({
      btn: "countrySelectBtn", box: "countrySelectBox", dropdown: "countrySelectDropdown",
      flagImg: "countrySelectFlagImg", codeText: "countrySelectCodeText"
    }, function(country){
      updateOrderPhonePlaceholder(country);
      if (orderCountrySelect){ checkOrderPhone(); }
    });

    orderNameInput.addEventListener("input", checkOrderName);

    orderEmailInput.addEventListener("input", function(){
      sanitizeOrderEmail();
      checkOrderEmail();
    });
    orderEmailInput.addEventListener("paste", function(){
      setTimeout(function(){
        sanitizeOrderEmail();
        checkOrderEmail();
      }, 0);
    });

    orderPhoneNumberInput.addEventListener("input", checkOrderPhone);

    orderDemoSubmit.addEventListener("click", function(){
      var nameOk = checkOrderName();
      var emailOk = checkOrderEmail();
      var phoneOk = checkOrderPhone();
      if (nameOk && emailOk && phoneOk){
        orderDemoStatus.classList.add("is-shown");
      }
    });
  }

  /* ========================================================
     PROJECT INQUIRY FORM — Contact section
     Real, working submission — no backend. Lets a client describe
     what they want in their own language, in writing, instead of
     a phone call. Building a mailto: from the filled-in fields and
     opening it sends everything straight to my inbox via the
     visitor's own email client.
     ======================================================== */
  // Same backend approach as the Arduino/ESP32 Firmware Studio site:
  // POST a "data" field (JSON string) to a Google Apps Script Web App,
  // which appends a row to a Google Sheet and emails a notification.
  // See google-apps-script/Web_Code.gs for the script to deploy. Until a
  // real URL is set here, submissions fall back to mailto: (still a
  // real, working send — just via the visitor's own email app).
  var WEBWORKS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxcdVTHhxzfBV_wGtIFaM089sVgyTaMsQl_28nspfn6khEd59jac_ONeplNrmmbtZFY8g/exec";

  /* ========================================================
     VISIT TRACKING — same approach as the Arduino/ESP32 site:
     light "beacons" to the same Apps Script (type: "visit"),
     logged to a separate "Visits" sheet — no IP/geolocation,
     just what the browser already exposes (language, timezone,
     referrer, device). A failed beacon never affects the site.
     ======================================================== */
  function buildVisitorContext(){
    var params = new URLSearchParams(location.search);
    return {
      siteLang: document.documentElement.getAttribute("lang") || "en",
      browserLang: navigator.language || navigator.userLanguage || "",
      referrer: document.referrer || "",
      pageUrl: location.href,
      utmSource: params.get("utm_source") || "",
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || "",
      timezone: (Intl.DateTimeFormat().resolvedOptions().timeZone) || "",
      screen: screen.width + "x" + screen.height,
      device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "desktop",
      userAgent: navigator.userAgent,
      // a visit from the owner's own computer (Live Server 127.0.0.1 / localhost): the sheet marks it "ДИАГНОСТИКА"
      diagnostic: isLocalTest()
    };
  }

  function isLocalTest(){
    return /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  }

  // Only count real visitors: the live GitHub Pages address, not a local
  // copy (file://, VS Code Live Server on 127.0.0.1) and not automated
  // browsers (tests, Lighthouse) — those were inflating the statistics.
  function isRealVisit(){
    // the live site counts as a visitor; the owner's local copy is sent too, but only as the single "ДИАГНОСТИКА" row
    if (location.hostname !== "vpauk81.github.io" && !isLocalTest()) return false;
    if (navigator.webdriver) return false;
    return !/Headless|Lighthouse|PageSpeed/i.test(navigator.userAgent || "");
  }

  // One visitor = one row in the Visits sheet. Each visit gets a random ID
  // that lives only as long as the tab is open (sessionStorage — nothing
  // is kept between visits); every event of the visit carries it, and the
  // sheet updates that visitor's row: Page view → Language change → …
  // Each event is sent once per visit (a language: once per language).
  var visitSession = null;

  function getVisitSession(){
    if (visitSession) return visitSession;
    // local test: every page load is a new visit, so each load restarts the "ДИАГНОСТИКА" row
    if (!isLocalTest()) try {
      var saved = JSON.parse(sessionStorage.getItem("ww_visit") || "null");
      if (saved && saved.id && saved.sent) visitSession = saved;
    } catch (err) { /* storage unavailable — keep the visit in memory only */ }
    if (!visitSession){
      visitSession = {
        id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10),
        sent: {}
      };
    }
    return visitSession;
  }

  function saveVisitSession(){
    try { sessionStorage.setItem("ww_visit", JSON.stringify(visitSession)); } catch (err) { /* ignore */ }
  }

  function sendVisitBeacon(eventName){
    if (WEBWORKS_SCRIPT_URL.indexOf("REPLACE_WITH") !== -1) return;
    if (!isRealVisit()) return;
    try {
      var session = getVisitSession();
      var lang = document.documentElement.getAttribute("lang") || "en";
      var sentKey = eventName === "language_view" ? eventName + ":" + lang : eventName;
      if (session.sent[sentKey]) return;
      session.sent[sentKey] = 1;
      saveVisitSession();

      var payload = Object.assign({ type: "visit", event: eventName, visitId: session.id }, buildVisitorContext());
      var formData = new URLSearchParams();
      formData.append("data", JSON.stringify(payload));
      fetch(WEBWORKS_SCRIPT_URL, { method: "POST", body: formData, keepalive: true }).catch(function(){});
    } catch (err) { /* statistics must never break the site */ }
  }

  // "Left the site": tab closed / page left / browser minimised. Not de-duplicated per visit (the visitor
  // may come back and act again), only against the pagehide + visibilitychange pair firing together.
  var lastLeftSent = 0;
  function sendLeftBeacon(){
    if (WEBWORKS_SCRIPT_URL.indexOf("REPLACE_WITH") !== -1 || !isRealVisit()) return;
    var now = Date.now();
    if (now - lastLeftSent < 2000) return;
    lastLeftSent = now;
    try {
      var payload = Object.assign({ type: "visit", event: "site_left", visitId: getVisitSession().id }, buildVisitorContext());
      var fd = new URLSearchParams();
      fd.append("data", JSON.stringify(payload));
      fetch(WEBWORKS_SCRIPT_URL, { method: "POST", body: fd, keepalive: true }).catch(function(){});
    } catch (err) { /* statistics must never break the site */ }
  }
  window.addEventListener("pagehide", sendLeftBeacon);
  document.addEventListener("visibilitychange", function(){ if (document.hidden) sendLeftBeacon(); });

  var sentFunnelEvents = {};
  function trackEvent(eventName){
    if (sentFunnelEvents[eventName]) return;
    sentFunnelEvents[eventName] = true;
    sendVisitBeacon(eventName);
  }

  sendVisitBeacon("pageview");

  var inquiryNameInput = document.getElementById("inquiryName");
  var inquiryEmailInput = document.getElementById("inquiryEmail");
  var inquiryMessageInput = document.getElementById("inquiryMessage");
  var inquirySubmitBtn = document.getElementById("inquirySubmit");
  var inquiryStatus = document.getElementById("inquiryStatus");
  var contactCtaBtn = document.getElementById("contactCtaBtn");

  function checkInquiryField(input, isValid){
    var field = input.closest(".order-field");
    if (field){ field.classList.toggle("is-valid", isValid); }
    return isValid;
  }

  // Same behavior as the Arduino/ESP32 order form: the green
  // checkmark never flickers while typing — it's hidden on every
  // keystroke and only reappears once the visitor leaves the field
  // (blur) with a valid value.
  function hideInquiryCheck(input){ checkInquiryField(input, false); }

  var inquiryPhoneNumberInput = document.getElementById("inquiryPhoneNumber");
  var inquiryWhatsappCheck = document.getElementById("inquiryWhatsapp");
  var inquiryViberCheck = document.getElementById("inquiryViber");
  var inquiryTelegramCheck = document.getElementById("inquiryTelegram");
  var inquiryMsgNoneCheck = document.getElementById("inquiryMsgNone");
  var inquiryFormError = document.getElementById("inquiryFormError");
  var inquiryNameField = document.getElementById("inquiryNameField");
  var inquiryEmailField = document.getElementById("inquiryEmailField");
  var inquiryPhoneField = document.getElementById("inquiryPhoneField");
  var inquiryMessageField = document.getElementById("inquiryMessageField");
  var inquirySendAgainNotice = document.getElementById("inquirySendAgainNotice");

  // "Нет" исключает выбор мессенджеров, и наоборот — тот же приём,
  // что в Arduino/ESP32 order form.
  var inquiryMessengerCheckboxes = [inquiryWhatsappCheck, inquiryViberCheck, inquiryTelegramCheck];
  if (inquiryMsgNoneCheck){
    inquiryMsgNoneCheck.addEventListener("change", function(){
      if (inquiryMsgNoneCheck.checked){
        inquiryMessengerCheckboxes.forEach(function(cb){ if (cb) cb.checked = false; });
      }
    });
  }
  inquiryMessengerCheckboxes.forEach(function(cb){
    if (!cb) return;
    cb.addEventListener("change", function(){
      if (cb.checked && inquiryMsgNoneCheck){ inquiryMsgNoneCheck.checked = false; }
    });
  });

  var inquiryCountrySelect = createCountrySelect({
    btn: "inquiryCountrySelectBtn", box: "inquiryCountrySelectBox", dropdown: "inquiryCountrySelectDropdown",
    flagImg: "inquiryCountrySelectFlagImg", codeText: "inquiryCountrySelectCodeText"
  }, function(country){
    updateInquiryPhonePlaceholder(country);
    if (inquiryCountrySelect){
      checkInquiryField(inquiryPhoneNumberInput, isInquiryPhoneFilledAndValid());
      updateInquiryMessengerVisibility();
    }
  });

  var inquiryAlreadySent = false;

  // Same rule as the Arduino/ESP32 order form: once sent, the button
  // stays locked (no accidental double-send) — it only unlocks again
  // once the visitor changes or adds something to the project
  // description, which is also what the notice under the button tells
  // them to do.
  function resetInquirySubmitLock(){
    if (!inquiryAlreadySent) return;
    inquiryAlreadySent = false;
    inquirySubmitBtn.disabled = false;
    inquirySubmitBtn.classList.remove("sending", "loading", "error");
    var langReset = document.documentElement.getAttribute("lang") || "en";
    inquirySubmitBtn.textContent = (TRANSLATIONS[langReset] && TRANSLATIONS[langReset].inquiry_submit) || "Send";
    if (inquiryStatus){ inquiryStatus.classList.remove("is-shown"); }
    if (inquirySendAgainNotice){ inquirySendAgainNotice.classList.remove("visible"); }
    if (typeof syncInquirySubmitReady === "function"){ syncInquirySubmitReady(); }
  }

  /* --------------------------------------------------------
     VALIDATION — same approach as the Arduino/ESP32 order form:
     one combined error line above the button (always showing
     the FIRST problem, top-to-bottom in field order), a red
     border+tint on every invalid field, a short shake + scroll
     on the first invalid field when the visitor actually presses
     Send, and a short "buzz" sound — but only once per distinct
     message, so it doesn't beep on every keystroke.
     -------------------------------------------------------- */
  var lastShownInquiryError = "";
  var currentInquiryErrorKey = "";

  function inquiryErrorText(key){
    var lang = document.documentElement.getAttribute("lang") || "en";
    var dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    return (dict && dict[key]) || (TRANSLATIONS.en && TRANSLATIONS.en[key]) || "";
  }

  function playInquiryErrorSound(){
    try {
      var ctx = getUiAudioContext();
      if (!ctx) return;
      var now = ctx.currentTime;
      var tones = [{ f1: 300, f2: 220, delay: 0 }, { f1: 260, f2: 180, delay: 0.1 }];
      for (var ti = 0; ti < tones.length; ti++){
        var t = tones[ti];
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "square";
        var startAt = now + t.delay;
        var dur = 0.09;
        osc.frequency.setValueAtTime(t.f1, startAt);
        osc.frequency.exponentialRampToValueAtTime(t.f2, startAt + dur * 0.7);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.06, startAt + dur * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
        osc.start(startAt);
        osc.stop(startAt + dur + 0.03);
      }
    } catch (e) { /* Web Audio unavailable — silently skip the sound */ }
  }

  // Same cheerful rising major arpeggio as the Arduino/ESP32 order
  // form's "заявка успешно отправлена" chime (E5-G5-B5-E6, sine).
  function playInquirySendSuccessSound(){
    try {
      var ctx = getUiAudioContext();
      if (!ctx) return;
      var now = ctx.currentTime;
      var tones = [
        { f: 659,  dur: 0.10, vol: 0.09, delay: 0 },    // E5
        { f: 784,  dur: 0.10, vol: 0.09, delay: 0.08 }, // G5
        { f: 988,  dur: 0.10, vol: 0.09, delay: 0.16 }, // B5
        { f: 1319, dur: 0.22, vol: 0.12, delay: 0.24 }  // E6
      ];
      for (var ti = 0; ti < tones.length; ti++){
        var t = tones[ti];
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        var startAt = now + t.delay;
        osc.frequency.setValueAtTime(t.f, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(t.vol, startAt + t.dur * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + t.dur);
        osc.start(startAt);
        osc.stop(startAt + t.dur + 0.03);
      }
    } catch (e) { /* Web Audio unavailable — silently skip the sound */ }
  }

  function clearInquiryErrorMarks(){
    var marked = document.querySelectorAll("#projectForm .error-field");
    for (var mi = 0; mi < marked.length; mi++){ marked[mi].classList.remove("error-field"); }
    var shaken = document.querySelectorAll("#projectForm .error-scroll");
    for (var si = 0; si < shaken.length; si++){ shaken[si].classList.remove("error-scroll"); }
  }

  // Minimum length of the project description (same rule as on the Arduino / ESP32 site).
  var INQUIRY_MESSAGE_MIN = 20;
  function updateInquiryMessageCounter(){
    var box = document.getElementById("inquiryMessageCounter");
    if (!box || !inquiryMessageInput) return;
    var len = inquiryMessageInput.value.trim().length;
    var tpl = inquiryErrorText("inquiry_msg_counter") || "Characters entered: {len} (minimum {min})";
    box.textContent = tpl.split("{len}").join(len).split("{min}").join(INQUIRY_MESSAGE_MIN);
    box.classList.toggle("desc-counter-warning", len < INQUIRY_MESSAGE_MIN);
  }

  // Is the whole form filled in correctly? (same rules as validateInquiryForm, but silent)
  function isInquiryFormValid(){
    var name = inquiryNameInput.value.trim();
    var email = inquiryEmailInput.value.trim();
    var message = inquiryMessageInput.value.trim();
    var phoneRaw = inquiryPhoneNumberInput ? inquiryPhoneNumberInput.value.trim() : "";
    if (!name || message.length < INQUIRY_MESSAGE_MIN) return false;
    if (inquiryEmailHadInvalidChars || !email || !isRealisticEmail(email)) return false;
    if (phoneRaw){
      var digits = phoneRaw.replace(/\D/g, "").length;
      var country = inquiryCountrySelect.getSelectedCountry();
      if (digits !== (country ? country.digits : 6)) return false;
    }
    return true;
  }

  // The Send button looks (and behaves) inactive until every field is filled in correctly.
  function syncInquirySubmitReady(){
    if (!inquirySubmitBtn) return;
    var ready = !inquiryAlreadySent && isInquiryFormValid();
    inquirySubmitBtn.classList.toggle("is-ready", ready);
    inquirySubmitBtn.setAttribute("aria-disabled", ready ? "false" : "true");
  }

  function validateInquiryForm(scrollToError){
    var name = inquiryNameInput.value.trim();
    var email = inquiryEmailInput.value.trim();
    var message = inquiryMessageInput.value.trim();
    var phoneDigitsRaw = inquiryPhoneNumberInput ? inquiryPhoneNumberInput.value.trim() : "";

    var errors = [];

    if (!name){
      errors.push({ key: "inquiry_err_name", el: inquiryNameField });
    }

    if (inquiryEmailHadInvalidChars){
      errors.push({ key: "p5_email_latin_only", el: inquiryEmailField, playSound: true });
    } else if (!email){
      errors.push({ key: "inquiry_err_email_required", el: inquiryEmailField });
    } else if (!isRealisticEmail(email)){
      errors.push({ key: "inquiry_err_email_invalid", el: inquiryEmailField, playSound: true });
    }

    // Phone is optional — only validated once the visitor actually
    // starts typing a number.
    if (phoneDigitsRaw){
      var digitCount = phoneDigitsRaw.replace(/\D/g, "").length;
      var country = inquiryCountrySelect.getSelectedCountry();
      var expectedDigits = country ? country.digits : 6;
      if (digitCount !== expectedDigits){
        errors.push({ key: "inquiry_err_phone_invalid", el: inquiryPhoneField, playSound: true });
      }
    }

    if (message.length < INQUIRY_MESSAGE_MIN){
      errors.push({ key: "inquiry_err_message", el: inquiryMessageField });
    }

    for (var mi2 = 0; mi2 < errors.length; mi2++){ errors[mi2].msg = inquiryErrorText(errors[mi2].key); }

    clearInquiryErrorMarks();

    if (errors.length > 0){
      currentInquiryErrorKey = errors[0].key;
      if (inquiryFormError){ inquiryFormError.textContent = errors[0].msg; }

      for (var ei = 0; ei < errors.length; ei++){
        if (errors[ei].el){ errors[ei].el.classList.add("error-field"); }
      }

      if (errors[0].playSound){
        if (errors[0].msg !== lastShownInquiryError){
          playInquiryErrorSound();
          lastShownInquiryError = errors[0].msg;
        }
      } else {
        lastShownInquiryError = "";
      }

      if (scrollToError && errors[0].el){
        errors[0].el.scrollIntoView({ behavior: "smooth", block: "center" });
        errors[0].el.classList.add("error-scroll");
      }

      syncInquirySubmitReady();
      return false;
    }

    currentInquiryErrorKey = "";
    if (inquiryFormError){ inquiryFormError.textContent = ""; }
    lastShownInquiryError = "";
    syncInquirySubmitReady();
    return true;
  }

  // Texts that JS writes at runtime (error line, button state) aren't
  // covered by data-i18n — re-render them whenever the language changes.
  // Called from applyLanguage(), which also runs once before these vars
  // are assigned, hence the guards.
  function refreshInquiryTextsForLanguage(){
    updateInquiryMessageCounter();
    if (inquiryFormError && currentInquiryErrorKey){
      inquiryFormError.textContent = inquiryErrorText(currentInquiryErrorKey);
      // Same message, just translated — don't buzz again for it.
      lastShownInquiryError = inquiryFormError.textContent;
    }
    if (inquirySubmitBtn){
      if (inquirySubmitBtn.classList.contains("sending")){
        inquirySubmitBtn.textContent = inquiryErrorText("inquiry_sending");
      } else if (inquiryAlreadySent){
        inquirySubmitBtn.textContent = inquiryErrorText("inquiry_sent_btn");
      }
    }
  }

  // Same rule as everywhere else on the site: only Latin letters,
  // digits and standard email symbols (. _ % + - @) are allowed —
  // Cyrillic and stray characters are stripped as you type/paste,
  // with a warning shown right under the field.
  var inquiryEmailInlineError = document.getElementById("inquiryEmailInlineError");
  var inquiryEmailHadInvalidChars = false;

  function updateInquiryEmailInlineError(){
    if (!inquiryEmailInlineError) return;
    inquiryEmailInlineError.classList.toggle("visible", inquiryEmailHadInvalidChars);
  }

  function sanitizeInquiryEmail(){
    var cleaned = inquiryEmailInput.value.replace(/[^a-zA-Z0-9._%+\-@]/g, "");
    inquiryEmailHadInvalidChars = cleaned !== inquiryEmailInput.value;
    if (inquiryEmailHadInvalidChars){ inquiryEmailInput.value = cleaned; }
    updateInquiryEmailInlineError();
  }

  function isInquiryPhoneValid(){
    if (!inquiryPhoneNumberInput) return true;
    var digits = inquiryPhoneNumberInput.value.replace(/\D/g, "").length;
    if (!digits) return true; // optional field — empty counts as "fine"
    var country = inquiryCountrySelect ? inquiryCountrySelect.getSelectedCountry() : null;
    var expected = country ? country.digits : 6;
    return digits === expected;
  }

  // Placeholder like "_ _ _  _ _ _  _ _ _" — groups of 3, shorter last
  // group if it doesn't divide evenly. Same helper as the Arduino/ESP32
  // order form's buildPhonePlaceholder()/updatePhonePlaceholder().
  function buildInquiryPhonePlaceholder(digitCount){
    var groups = [];
    var remaining = digitCount;
    while (remaining > 0){
      var take = Math.min(3, remaining);
      groups.push(new Array(take + 1).join("_ ").trim());
      remaining -= take;
    }
    // Two NON-BREAKING spaces between groups — plain spaces get
    // collapsed to one by the browser when rendering a placeholder,
    // which would blur the "_ _ _  _ _ _  _ _ _" grouping into one
    // long run of underscores.
    return groups.join("  ");
  }

  function updateInquiryPhonePlaceholder(country){
    if (!inquiryPhoneNumberInput) return;
    country = country || (inquiryCountrySelect ? inquiryCountrySelect.getSelectedCountry() : null);
    var expected = country ? country.digits : COUNTRY_CODES[0].digits;
    inquiryPhoneNumberInput.placeholder = buildInquiryPhonePlaceholder(expected);
  }

  // For the green checkmark only: an EMPTY optional phone is fine for
  // validation, but must not show a checkmark.
  function isInquiryPhoneFilledAndValid(){
    if (!inquiryPhoneNumberInput) return false;
    var digits = inquiryPhoneNumberInput.value.replace(/\D/g, "").length;
    return digits > 0 && isInquiryPhoneValid();
  }

  var inquiryMessengerField = document.getElementById("inquiryMessengerField");

  // Same behavior as the Arduino/ESP32 order form: the "This number
  // also has: WhatsApp/Viber/Telegram" box stays hidden until the
  // phone number is fully and correctly typed in, then appears
  // highlighted. If the number becomes incomplete/invalid again,
  // any previously checked messenger is cleared so it can't stay
  // "invisibly" checked.
  function updateInquiryMessengerVisibility(){
    if (!inquiryMessengerField || !inquiryPhoneNumberInput) return;
    var digits = inquiryPhoneNumberInput.value.replace(/\D/g, "").length;
    var country = inquiryCountrySelect ? inquiryCountrySelect.getSelectedCountry() : null;
    var expected = country ? country.digits : 6;
    var phoneIsValid = digits === expected;

    inquiryMessengerField.classList.toggle("visible", phoneIsValid);

    if (!phoneIsValid){
      if (inquiryWhatsappCheck) inquiryWhatsappCheck.checked = false;
      if (inquiryViberCheck) inquiryViberCheck.checked = false;
      if (inquiryTelegramCheck) inquiryTelegramCheck.checked = false;
      if (inquiryMsgNoneCheck) inquiryMsgNoneCheck.checked = false;
    }
  }

  if (inquiryNameInput && inquiryEmailInput && inquiryMessageInput && inquirySubmitBtn){
    inquiryNameInput.addEventListener("input", function(){
      validateInquiryForm(false);
      hideInquiryCheck(inquiryNameInput);
    });
    inquiryNameInput.addEventListener("blur", function(){
      checkInquiryField(inquiryNameInput, !!inquiryNameInput.value.trim());
    });

    inquiryEmailInput.addEventListener("input", function(){
      sanitizeInquiryEmail();
      validateInquiryForm(false);
      hideInquiryCheck(inquiryEmailInput);
    });
    inquiryEmailInput.addEventListener("paste", function(){
      setTimeout(function(){
        sanitizeInquiryEmail();
        validateInquiryForm(false);
      }, 0);
    });
    inquiryEmailInput.addEventListener("blur", function(){
      var email = inquiryEmailInput.value.trim();
      checkInquiryField(inquiryEmailInput, !inquiryEmailHadInvalidChars && !!email && isRealisticEmail(email));
    });

    if (inquiryPhoneNumberInput){
      inquiryPhoneNumberInput.addEventListener("input", function(){
        var cursorPos = inquiryPhoneNumberInput.selectionStart;
        var cleaned = inquiryPhoneNumberInput.value.replace(/[^0-9\-\s()]/g, "");

        var digitsBeforeCursor = inquiryPhoneNumberInput.value
          .slice(0, cursorPos)
          .replace(/\D/g, "").length;

        // Auto-format in groups of 3 with a space: "789 946 055"
        var digitsOnly = cleaned.replace(/\D/g, "").slice(0, 12);
        var formatted = digitsOnly.replace(/(\d{3})(?=\d)/g, "$1 ");

        inquiryPhoneNumberInput.value = formatted;

        // Put the cursor back after the same number of digits, so
        // the inserted spaces don't shove it to the end.
        var pos = 0, seen = 0;
        while (pos < formatted.length && seen < digitsBeforeCursor){
          if (/\d/.test(formatted[pos])) seen++;
          pos++;
        }
        inquiryPhoneNumberInput.setSelectionRange(pos, pos);

        validateInquiryForm(false);
        hideInquiryCheck(inquiryPhoneNumberInput);
        updateInquiryMessengerVisibility();
      });
      inquiryPhoneNumberInput.addEventListener("blur", function(){
        checkInquiryField(inquiryPhoneNumberInput, isInquiryPhoneFilledAndValid());
        updateInquiryMessengerVisibility();
      });
    }

    inquiryMessageInput.addEventListener("input", function(){
      updateInquiryMessageCounter();
      validateInquiryForm(false);
      resetInquirySubmitLock();
    });

    inquirySubmitBtn.addEventListener("click", function(){
      // One inquiry per page load — stops accidental double-sends
      // from extra clicks while a request is in flight or after it
      // already went through.
      if (inquiryAlreadySent || inquirySubmitBtn.disabled) return;

      if (!validateInquiryForm(true)) return;

      var name = inquiryNameInput.value.trim();
      var email = inquiryEmailInput.value.trim();
      var message = inquiryMessageInput.value.trim();
      var lang = document.documentElement.getAttribute("lang") || "en";

      // Phone is optional — only include a dial code if a number was
      // actually typed.
      var phoneDigits = inquiryPhoneNumberInput ? inquiryPhoneNumberInput.value.trim() : "";
      var phone = "";
      if (phoneDigits){
        var country = inquiryCountrySelect.getSelectedCountry();
        phone = (country ? country.code : "") + " " + phoneDigits;
      }
      var whatsapp = !!(inquiryWhatsappCheck && inquiryWhatsappCheck.checked);
      var viber = !!(inquiryViberCheck && inquiryViberCheck.checked);
      var telegram = !!(inquiryTelegramCheck && inquiryTelegramCheck.checked);

      function markAsSent(){
        inquiryAlreadySent = true;
        inquirySubmitBtn.disabled = true;
        inquirySubmitBtn.classList.remove("sending", "loading", "error");
        var lang2 = document.documentElement.getAttribute("lang") || "en";
        inquirySubmitBtn.textContent = (TRANSLATIONS[lang2] && TRANSLATIONS[lang2].inquiry_sent_btn) || "Sent ✓";
        if (inquiryStatus){ inquiryStatus.classList.add("is-shown"); }
        if (inquirySendAgainNotice){ inquirySendAgainNotice.classList.add("visible"); }
        playInquirySendSuccessSound();
        sendVisitBeacon("inquiry_sent");
      }

      function sendByEmailInstead(){
        var subject = "New project inquiry from " + name;
        var body =
          "Name: " + name + "\n" +
          "Email: " + email + "\n" +
          (phone ? "Phone: " + phone + "\n" : "") +
          (whatsapp ? "WhatsApp: yes\n" : "") +
          (viber ? "Viber: yes\n" : "") +
          (telegram ? "Telegram: yes\n" : "") +
          "\n" + message;
        window.location.href =
          "mailto:s.i.pauchak@gmail.com" +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);
        markAsSent();
      }

      playCtaClickSound();

      if (WEBWORKS_SCRIPT_URL.indexOf("REPLACE_WITH") !== -1){
        // Script not deployed yet — mailto still works right now.
        sendByEmailInstead();
        return;
      }

      var formData = new URLSearchParams();
      formData.append("data", JSON.stringify({
        name: name, email: email, phone: phone,
        whatsapp: whatsapp, viber: viber, telegram: telegram,
        message: message, language: lang
      }));

      // Visible "sending" state — same idea as the Arduino/ESP32 order
      // form: button greys out, gets a spinning loader and its label
      // changes to "Sending...", so it's obvious the click registered
      // and a request is actually in flight.
      inquirySubmitBtn.disabled = true;
      inquirySubmitBtn.classList.add("sending", "loading");
      inquirySubmitBtn.textContent = inquiryErrorText("inquiry_sending") || "Sending...";

      fetch(WEBWORKS_SCRIPT_URL, { method: "POST", body: formData })
        .then(function(){
          markAsSent();
        })
        .catch(function(){
          inquirySubmitBtn.classList.remove("sending", "loading");
          inquirySubmitBtn.classList.add("error");
          setTimeout(function(){
            inquirySubmitBtn.classList.remove("error");
            inquirySubmitBtn.disabled = false;
            inquirySubmitBtn.textContent = inquiryErrorText("inquiry_submit");
            sendByEmailInstead();
          }, 1200);
        });
    });
  }

  // "Написать мне" toggles the inquiry form open/closed, instead of
  // jumping to it or opening a blank mailto: immediately.
  var projectFormEl = document.getElementById("projectForm");
  if (contactCtaBtn && projectFormEl && inquiryNameInput){
    contactCtaBtn.addEventListener("click", function(){
      var isOpen = projectFormEl.classList.toggle("is-open");
      contactCtaBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen){
        projectFormEl.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(function(){ inquiryNameInput.focus(); }, 350);
        trackEvent("inquiry_form_opened");
      }
    });
  }


  // Phone length depends on the chosen country, and the button must start in its "not ready" look.
  (function(){
    var dd = document.getElementById("inquiryCountrySelectDropdown");
    if (dd){ dd.addEventListener("click", function(){ setTimeout(syncInquirySubmitReady, 0); }); }
    syncInquirySubmitReady();
    updateInquiryMessageCounter();
  })();

  // "Начали заполнять заявку" — первый ввод в любое из полей формы
  ["inquiryName", "inquiryEmail", "inquiryPhoneNumber"].forEach(function(id){
    var el = document.getElementById(id);
    if (el){ el.addEventListener("input", function(){ trackEvent("inquiry_started"); }, { once: true }); }
  });

  /* ========================================================
     SHARE THIS SITE — Copy Link + Share menu (Contact section)
     Fixed to the real public GitHub Pages URL so it's always the
     correct link to share, even when this page is opened locally
     from disk during editing/testing.
     ======================================================== */
  /* ========================================================
     SOUND ON EVERY BUTTON + reliable audio on phones
     ======================================================== */
  // Phones (iPhone especially) only allow audio that starts inside a
  // real tap, and drop sounds played a moment later (e.g. "Copied!"
  // after the clipboard answers). Unlocking the shared AudioContext on
  // every first touch/key — with a 1-sample silent buffer — keeps it
  // running so all later sounds are audible.
  function unlockUiAudio(){
    var ctx = getUiAudioContext();
    if (!ctx) return;
    try {
      var src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) { /* ignore */ }
  }
  ["pointerdown", "touchstart", "keydown"].forEach(function(evt){
    document.addEventListener(evt, unlockUiAudio, { capture: true, passive: true });
  });

  // Every clickable thing that doesn't already have its own sound gets
  // the short nav "tick": Share + its WhatsApp/Telegram/Viber/Email
  // items, the country picker and its options, the case-study / demo
  // fold-out buttons, contact links, the demo form button, footer links…
  // Capture phase, so handlers that stopPropagation() (Share) still count.
  var OWN_SOUND = ".lang-switch button, .cta-btn, .nav-links a, #copyLinkBtn";
  document.addEventListener("click", function(e){
    var el = e.target && e.target.closest ? e.target.closest("button, a, summary, .country-option, [role='button']") : null;
    if (!el || el.matches(OWN_SOUND)) return;
    playNavClickSound();
  }, true);

  // Checkboxes (messengers, calculator modules, "None") and dropdowns.
  document.addEventListener("change", function(e){
    var t = e.target;
    if (!t) return;
    if (t.type === "checkbox" || t.type === "radio"){ playCheckboxSound(t.checked); }
    else if (t.tagName === "SELECT"){ playNavClickSound(); }
  }, true);

  var SITE_URL = "https://vpauk81.github.io/WEBWORKS/";

  var copyLinkBtn = document.getElementById("copyLinkBtn");
  var shareWrap = document.getElementById("shareWrap");
  var shareToggleBtn = document.getElementById("shareToggleBtn");
  var shareMenu = document.getElementById("shareMenu");

  if (copyLinkBtn){
    copyLinkBtn.addEventListener("click", function(){
      // Play right on the tap — phones drop sounds that start later,
      // and the clipboard can take a moment (or ask permission) first.
      playCopyClickSound();
      var label = copyLinkBtn.querySelector("span");
      var originalKey = label ? label.getAttribute("data-i18n") : null;

      function showCopied(){
        copyLinkBtn.classList.add("is-copied");
        if (label){
          var lang = document.documentElement.getAttribute("lang") || "en";
          label.textContent = (TRANSLATIONS[lang] && TRANSLATIONS[lang].share_copied) || "Copied!";
        }
        setTimeout(function(){
          copyLinkBtn.classList.remove("is-copied");
          if (label && originalKey){
            var lang2 = document.documentElement.getAttribute("lang") || "en";
            label.textContent = (TRANSLATIONS[lang2] && TRANSLATIONS[lang2][originalKey]) || "Copy Link";
          }
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(SITE_URL).then(showCopied, function(){
          fallbackCopyText(SITE_URL);
          showCopied();
        });
      } else {
        fallbackCopyText(SITE_URL);
        showCopied();
      }
    });
  }

  function fallbackCopyText(text){
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  if (shareToggleBtn && shareMenu && shareWrap){
    shareToggleBtn.addEventListener("click", function(e){
      e.stopPropagation();
      var isOpen = shareMenu.classList.toggle("is-open");
      shareToggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    document.addEventListener("click", function(e){
      if (!shareWrap.contains(e.target)){
        shareMenu.classList.remove("is-open");
        shareToggleBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape"){
        shareMenu.classList.remove("is-open");
        shareToggleBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Share only the bare link — no page title/caption attached, on any
    // platform or in any site language. Where a platform requires some
    // kind of label (email's subject line), it's a fixed Russian string
    // rather than the visitor's currently selected site language.
    var SHARE_EMAIL_SUBJECT = "Ссылка на сайт WEBWORKS";

    var shareItems = shareMenu.querySelectorAll(".share-menu-item");
    for (var shi = 0; shi < shareItems.length; shi++){
      shareItems[shi].addEventListener("click", function(){
        var platform = this.getAttribute("data-share");
        var target = "";

        if (platform === "whatsapp"){
          target = "https://wa.me/?text=" + encodeURIComponent(SITE_URL);
        } else if (platform === "telegram"){
          target = "https://t.me/share/url?url=" + encodeURIComponent(SITE_URL);
        } else if (platform === "viber"){
          target = "viber://forward?text=" + encodeURIComponent(SITE_URL);
        } else if (platform === "email"){
          window.location.href = "mailto:?subject=" + encodeURIComponent(SHARE_EMAIL_SUBJECT) + "&body=" + encodeURIComponent(SITE_URL);
        }

        if (target){ window.open(target, "_blank", "noopener"); }

        shareMenu.classList.remove("is-open");
        shareToggleBtn.setAttribute("aria-expanded", "false");
      });
    }
  }

  /* ========================================================
     DEEP LINK TO A DEMO CARD — e.g. .../WEBWORKS/#project1
     The AutoService demo's "Back" buttons link here: open that
     card (a collapsed <details>) and scroll it into view below
     the sticky header.
     ======================================================== */
  function openCardFromHash(){
    var id = decodeURIComponent(location.hash.slice(1));
    if (!/^project\d+$/.test(id)) return;
    var card = document.getElementById(id);
    if (!card || card.tagName !== "DETAILS") return;
    card.open = true;
    var offset = 12;
    var header = document.querySelector("header");
    if (header){
      var pos = window.getComputedStyle(header).position;
      if (pos === "fixed" || pos === "sticky"){ offset += header.offsetHeight; }
    }
    var top = card.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo(0, Math.max(0, top));
  }
  openCardFromHash();
  window.addEventListener("hashchange", openCardFromHash);

  /* In-page links (menu, hero buttons, "Video guide", ...): on phones the sticky header is three rows tall, so a
     plain #anchor jump leaves the section heading hidden under it; and the sections below are rendered lazily
     (content-visibility), so their height changes while the page scrolls and a long jump can stop short.
     Here the target is scrolled to just under the header and re-aligned a few times until the layout settles. */
  var scrollToken = 0;
  ["touchstart", "wheel", "keydown", "mousedown"].forEach(function(evt){
    window.addEventListener(evt, function(){ scrollToken++; }, { passive: true });   // the visitor took over
  });
  function headerOffset(){
    var offset = 8;
    var header = document.querySelector("header");
    if (header){
      var pos = window.getComputedStyle(header).position;
      if (pos === "fixed" || pos === "sticky"){ offset += header.offsetHeight; }
    }
    return offset;
  }
  function scrollGoal(target){
    return target ? Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - headerOffset()) : 0;
  }
  function goToTarget(target){
    var token = ++scrollToken;
    try { window.scrollTo({ top: scrollGoal(target), behavior: "smooth" }); }
    catch (err) { window.scrollTo(0, scrollGoal(target)); }
    [600, 1300, 2200].forEach(function(ms){
      setTimeout(function(){
        if (token !== scrollToken) return;
        var goal = scrollGoal(target);
        if (Math.abs(goal - window.pageYOffset) > 3){ window.scrollTo(0, goal); }
      }, ms);
    });
  }
  document.addEventListener("click", function(e){
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = decodeURIComponent(a.getAttribute("href").slice(1));
    if (!id || /^project\d+$/.test(id)) return;          // demo cards keep their own deep-link handling
    var target = id === "top" ? null : document.getElementById(id);
    if (id !== "top" && !target) return;
    e.preventDefault();
    openFoldFor(id);                                      // Services / What I Build open first, then we scroll
    try { history.replaceState(null, "", "#" + id); } catch (err) { /* ignore */ }
    goToTarget(target);
  });

  /* Collapsible Services / What I Build sections: opening them from a nav link or a #hash. */
  function openFoldFor(id){
    var el = id ? document.getElementById(id) : null;
    var fold = el ? el.querySelector("details.fold") : null;
    if (fold && !fold.open){ fold.open = true; }
  }
  window.addEventListener("hashchange", function(){ openFoldFor(decodeURIComponent(location.hash.slice(1))); });
  openFoldFor(decodeURIComponent(location.hash.slice(1)));
  document.addEventListener("click", function(e){
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (a){ openFoldFor(a.getAttribute("href").slice(1)); }
  });
  // Images above the card can still shift the layout while loading —
  // re-align once everything is in, unless the visitor already scrolled.
  var userScrolled = false;
  ["wheel", "touchstart", "keydown"].forEach(function(evt){
    window.addEventListener(evt, function(){ userScrolled = true; }, { once: true, passive: true });
  });
  window.addEventListener("load", function(){ if (!userScrolled){ openCardFromHash(); } });


  /* ========================================================
     HERO ANIMATION
     Scrolling code streams drawn on canvases: one over the hero photo and one
     across the whole hero background (visible in the side margins on wide screens).
     Each pauses when off-screen and does nothing when the visitor prefers reduced motion.
     ======================================================== */
  function initCodeFx(box, cv, o){
    if (!box || !cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    var W = 0, H = 0, dpr = 1;
    var TOKENS = ["const","let","if (","return","function","=> {","</div>","<a href>","fetch(","await","{ }","[ ]","();","== 1","0x1F","for (","import","class",".map(","true","null","$('#','&& ","/* */","gpio","wifi"];
    var cols = [];

    function rnd(a, b){ return a + Math.random() * (b - a); }
    function makeLines(n){
      var out = [];
      for (var i = 0; i < n; i++){
        var l = "";
        var k = 1 + Math.floor(Math.random() * 2);
        for (var j = 0; j < k; j++) l += TOKENS[Math.floor(Math.random() * TOKENS.length)] + " ";
        out.push({ t: l, indent: Math.floor(Math.random() * 3) });
      }
      return out;
    }
    function buildColumns(){
      cols = [];
      var fs = o.fs ? o.fs : Math.max(8, Math.round(H / 24));
      for (var z = 0; z < o.zones.length; z++){
        var x0 = o.zones[z][0] * W, x1 = o.zones[z][1] * W;
        var gap = fs * o.gap * (W < 700 ? 0.62 : 1);
        for (var x = x0; x < x1; x += gap){
          cols.push({ x: x + rnd(0, gap * 0.4), y0: o.zones[z][2] * H, y1: o.zones[z][3] * H,
                      fs: fs, speed: rnd(8, 22), off: rnd(0, 400), items: makeLines(14) });
        }
      }
    }
    function resize(){
      dpr = (window.innerWidth < 860) ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      W = box.clientWidth; H = box.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildColumns();
    }

    var last = 0, running = true, tick = 0;
    function frame(ts){
      if (!running){ return; }
      requestAnimationFrame(frame);
      if (document.hidden) return;
      if (ts - last < ((window.innerWidth < 860 || document.documentElement.classList.contains("perf-lite")) ? 83 : 42)) return;   // ~15 fps on phones, ~24 fps elsewhere
      last = ts; tick += 1;
      ctx.clearRect(0, 0, W, H);
      ctx.textBaseline = "top";
      for (var c = 0; c < cols.length; c++){
        var col = cols[c];
        var lh = col.fs * 1.5;
        var span = col.y1 - col.y0;
        var total = col.items.length * lh;
        var shift = ((ts / 1000) * col.speed + col.off) % total;
        ctx.font = col.fs + "px Consolas, 'Courier New', monospace";
        for (var i = 0; i < col.items.length; i++){
          var y = col.y0 + ((i * lh - shift) % total + total) % total;
          if (y > col.y1 - lh) continue;
          var rel = (y - col.y0) / span;
          var a = Math.sin(Math.PI * rel);       // fade at the top and bottom of the stream
          if (a <= 0.05) continue;
          var hot = ((tick + i * 7 + c * 3) % 60) < 2;
          ctx.fillStyle = hot ? "rgba(190,255,235," + (o.alpha * 2 * a) + ")" : "rgba(90,220,190," + (o.alpha * a) + ")";
          ctx.fillText(Array(col.items[i].indent + 1).join("  ") + col.items[i].t, col.x, y);
        }
      }
    }

    resize();
    window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window){
      new IntersectionObserver(function(entries){
        var vis = entries[0].isIntersecting;
        if (vis && !running){ running = true; requestAnimationFrame(frame); }
        if (!vis){ running = false; }
      }).observe(box);
    }
    requestAnimationFrame(frame);
  }

  if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)){
    // code streams over the photo
    initCodeFx(document.getElementById("heroPhoto"), document.getElementById("codeFx"),
               { zones: [[0.02, 0.36, 0.04, 0.98], [0.72, 0.99, 0.02, 0.48]], alpha: 0.4, gap: 8.2 });
    // code streams across the whole hero background (masked to the side margins in CSS);
    // skipped on weak devices ("perf-lite", set in <head>) and on phones
    if (!document.documentElement.classList.contains("perf-lite") && window.innerWidth >= 700){
      initCodeFx(document.querySelector(".hero"), document.getElementById("heroBg"),
                 { zones: [[0, 1, 0.02, 0.98]], alpha: 0.28, gap: 11, fs: 13 });
    }
  }


  /* ========================================================
     PROCESS ANIMATION
     When "How It Works" scrolls into view the line grows and steps 01 -> 04 light up
     one after another; it resets when the section leaves the screen, so it replays.
     ======================================================== */
  (function(){
    var grid = document.querySelector(".process-grid");
    if (!grid) return;
    var steps = grid.querySelectorAll(".process-step");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timers = [];
    function clearTimers(){ while (timers.length){ clearTimeout(timers.pop()); } }
    function reset(){
      clearTimers();
      grid.classList.remove("is-running");
      for (var i = 0; i < steps.length; i++){ steps[i].classList.remove("is-on"); }
    }
    function run(){
      reset();
      void grid.offsetWidth;                       // restart the CSS transitions
      if (reduce){ for (var k = 0; k < steps.length; k++){ steps[k].classList.add("is-on"); } return; }
      grid.classList.add("is-running");
      for (var i = 0; i < steps.length; i++){
        (function(step, n){ timers.push(setTimeout(function(){ step.classList.add("is-on"); }, 250 + n * 900)); })(steps[i], i);
      }
    }
    grid.classList.add("js-process");
    if (!("IntersectionObserver" in window)){ run(); return; }
    var visible = false;
    new IntersectionObserver(function(entries){
      var e = entries[0];
      if (e.isIntersecting && !visible){ visible = true; run(); }
      else if (!e.isIntersecting && visible){ visible = false; reset(); }
    }, { threshold: 0.45 }).observe(grid);
  })();

  /* ========================================================
     WHY ANIMATION — the six "Why work with me" cards pop in one after another
     when the list scrolls into view (CSS does the rest).
     ======================================================== */
  (function(){
    var list = document.getElementById("whyList");
    if (!list) return;
    list.classList.add("js-why");
    if (!("IntersectionObserver" in window)){ list.classList.add("is-in"); return; }
    var io = new IntersectionObserver(function(entries){
      if (entries[0].isIntersecting){ list.classList.add("is-in"); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(list);
  })();

  /* ========================================================
     GUARANTEES ANIMATION — cards pop in with counting numbers; the Lighthouse rings
     fill up and count to their score when the panel scrolls into view.
     ======================================================== */
  (function(){
    var grid = document.getElementById("guarGrid");
    var box = document.getElementById("qualityBox");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function countTo(el, to, suffix, ms, delay){
      if (reduce){ el.textContent = to + suffix; return; }
      var t0 = null;
      el.textContent = "0" + suffix;
      function step(ts){
        if (t0 === null) t0 = ts;
        var k = Math.min(1, Math.max(0, (ts - t0 - delay) / ms));
        var e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * e) + suffix;
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    function onSeen(el, fn, threshold){
      if (!el) return;
      if (!("IntersectionObserver" in window)){ fn(); return; }
      var io = new IntersectionObserver(function(entries){
        if (entries[0].isIntersecting){ fn(); io.disconnect(); }
      }, { threshold: threshold });
      io.observe(el);
    }
    if (grid){
      grid.classList.add("js-guar");
      onSeen(grid, function(){
        grid.classList.add("is-in");
        var nums = grid.querySelectorAll(".g-count");
        for (var i = 0; i < nums.length; i++){
          countTo(nums[i], parseFloat(nums[i].getAttribute("data-to")), nums[i].getAttribute("data-suffix") || "", 1100, i * 160 + 300);
        }
      }, 0.2);
    }
    if (box){
      var scores = box.querySelectorAll(".score");
      for (var s = 0; s < scores.length; s++){ scores[s].querySelector(".score-ring").style.setProperty("--p", "0"); }
      onSeen(box, function(){
        for (var i = 0; i < scores.length; i++){
          (function(sc, n){
            var ring = sc.querySelector(".score-ring");
            var num = sc.querySelector(".score-num");
            var to = parseFloat(sc.style.getPropertyValue("--score")) || 0;
            if (reduce){ ring.style.setProperty("--p", to); return; }
            var t0 = null, delay = n * 180, ms = 1500;
            function step(ts){
              if (t0 === null) t0 = ts;
              var k = Math.min(1, Math.max(0, (ts - t0 - delay) / ms));
              var e = 1 - Math.pow(1 - k, 3);
              ring.style.setProperty("--p", to * e);
              num.textContent = Math.round(to * e);
              if (k < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
          })(scores[i], i);
        }
      }, 0.35);
    }
  })();

  /* ========================================================
     PERFORMANCE - pause every CSS animation while its section is off-screen, and stop the
     code canvases when the tab is hidden, so phones only animate what is actually visible.
     ======================================================== */
  (function(){
    if (!("IntersectionObserver" in window)) return;
    var secs = document.querySelectorAll("section, .site-footer");
    var io = new IntersectionObserver(function(entries){
      for (var i = 0; i < entries.length; i++){
        entries[i].target.classList.toggle("anim-paused", !entries[i].isIntersecting);
      }
    }, { rootMargin: "80px 0px" });
    for (var s = 0; s < secs.length; s++){ io.observe(secs[s]); }
  })();

  /* Inquiry card theme: ?formtheme=1..4 previews the other looks (default 2). */
  (function(){
    var f = document.getElementById("projectForm");
    if (!f) return;
    var t = "2";
    try { var q = new URLSearchParams(location.search).get("formtheme"); if (q && /^[1-4]$/.test(q)) t = q; } catch (e) { /* ignore */ }
    f.setAttribute("data-theme", t);
  })();

  /* Intro video poster: fetched only when the video block is close to the screen. */
  (function(){
    var v = document.getElementById("introVideo");
    if (!v) return;
    function attach(){
      v.setAttribute("data-near", "1");
      var p = v.getAttribute("data-poster") || ("images/video-poster-" + (v.getAttribute("data-key") || "en") + ".jpg?v=4");
      v.setAttribute("poster", p);
    }
    if (!("IntersectionObserver" in window)){ attach(); return; }
    var io = new IntersectionObserver(function(e){ if (e[0].isIntersecting){ attach(); io.disconnect(); } }, { rootMargin: "400px 0px" });
    io.observe(v);
  })();

  /* Big play button on top of the intro video (some phones show no native play control while the
     video is not loaded yet). It starts the video and disappears while it plays. */
  (function(){
    var v = document.getElementById("introVideo");
    var b = document.getElementById("videoPlay");
    if (!v || !b) return;
    var frame = v.parentNode;
    function show(){ frame.classList.remove("is-playing"); }
    function hide(){ frame.classList.add("is-playing"); }
    b.addEventListener("click", function(){
      hide();
      var p = v.play();
      if (p && p.catch){ p.catch(function(){ show(); }); }
    });
    v.addEventListener("play", hide);
    v.addEventListener("playing", hide);
    v.addEventListener("ended", show);
    v.addEventListener("emptied", show);          // a new file was chosen (language / phone rotation)
  })();

  /* Own volume buttons over the intro video: on narrow phone screens the browser's built-in player
     hides its volume / mute control. - / mute / + always stay visible. (iPhone ignores page volume,
     so there only the mute button is shown.) */
  (function(){
    var v = document.getElementById("introVideo");
    var frame = v ? v.parentNode : null;
    var dn = document.getElementById("volDown"), up = document.getElementById("volUp"), mu = document.getElementById("volMute");
    if (!v || !dn || !up || !mu) return;
    try { v.volume = 0.5; if (Math.abs(v.volume - 0.5) > 0.01){ frame.classList.add("no-vol-set"); } v.volume = 1; } catch (e) { frame.classList.add("no-vol-set"); }
    function render(){
      var m = v.muted || v.volume === 0;
      frame.classList.toggle("is-muted", m);
      frame.setAttribute("data-vol", m ? "0" : String(Math.max(1, Math.ceil(v.volume * 3))));
    }
    function setVol(x){
      v.muted = false;
      v.volume = Math.min(1, Math.max(0, Math.round(x * 10) / 10));
      render();
    }
    dn.addEventListener("click", function(){ setVol(v.volume - 0.2); });
    up.addEventListener("click", function(){ setVol(v.volume + 0.2); });
    mu.addEventListener("click", function(){
      if (v.muted || v.volume === 0){ v.muted = false; if (v.volume === 0) v.volume = 0.6; } else { v.muted = true; }
      render();
    });
    v.addEventListener("volumechange", render);
    render();
  })();

  /* Own control bar under the intro video: play / pause, time, seek, volume (- / mute / +), fullscreen.
     (The browser's own bar hides the volume control on narrow phone screens.) */
  (function(){
    var v = document.getElementById("introVideo");
    var frame = v ? v.parentNode : null;
    var pp = document.getElementById("vbPlay"), cur = document.getElementById("vbCur"), dur = document.getElementById("vbDur");
    var seek = document.getElementById("vbSeek"), full = document.getElementById("vbFull");
    if (!v || !pp || !seek) return;
    var dragging = false;
    function fmt(t){
      if (!isFinite(t) || t < 0) return "--:--";
      var m = Math.floor(t / 60), s = Math.floor(t % 60);
      return m + ":" + (s < 10 ? "0" : "") + s;
    }
    function paint(){
      var d = v.duration;
      cur.textContent = fmt(v.currentTime);
      dur.textContent = fmt(d);
      if (!dragging && isFinite(d) && d > 0){ seek.value = Math.round(v.currentTime / d * 1000); }
      seek.style.setProperty("--p", (seek.value / 10) + "%");
    }
    function state(){ frame.classList.toggle("is-running", !v.paused && !v.ended); }
    pp.addEventListener("click", function(){
      if (v.paused || v.ended){ var p = v.play(); if (p && p.catch){ p.catch(function(){}); } } else { v.pause(); }
    });
    v.addEventListener("click", function(){ pp.click(); });
    ["play", "pause", "ended", "emptied"].forEach(function(e){ v.addEventListener(e, state); });
    ["timeupdate", "loadedmetadata", "durationchange", "emptied"].forEach(function(e){ v.addEventListener(e, paint); });
    seek.addEventListener("input", function(){
      dragging = true;
      var d = v.duration;
      if (isFinite(d) && d > 0){ v.currentTime = seek.value / 1000 * d; }
      paint();
    });
    seek.addEventListener("change", function(){ dragging = false; });
    function fsEl(){ return document.fullscreenElement || document.webkitFullscreenElement; }
    full.addEventListener("click", function(){
      if (fsEl()){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      if (frame.requestFullscreen){ frame.requestFullscreen(); }
      else if (frame.webkitRequestFullscreen){ frame.webkitRequestFullscreen(); }
      else if (v.webkitEnterFullscreen){ v.webkitEnterFullscreen(); }   // iPhone: only the video itself can go fullscreen
    });
    paint(); state();
  })();

  /* Intro video watching -> the visitor's row in the Visits sheet ("Просмотр видео" cell):
     finished = green with the watched time, stopped = the minute/second where they stopped.
     Real playing time is counted from timeupdate; pause is debounced, leaving the page sends at once. */
  (function(){
    var v = document.getElementById("introVideo");
    if (!v) return;
    var watched = 0, lastT = null, timer = 0, ended = false;
    var startedSent = false;
    var wasPaused = false;
    var beat = 0;
    function send(state){
      clearTimeout(timer);
      if (!state) state = ended ? "end" : "stop";
      if (state === "stop" && watched < 1) return;
      if (WEBWORKS_SCRIPT_URL.indexOf("REPLACE_WITH") !== -1 || !isRealVisit()) return;
      try {
        var payload = Object.assign({ type: "visit", event: "video_progress", visitId: getVisitSession().id }, buildVisitorContext(), {
          videoPosition: Math.round(v.currentTime),
          videoDuration: Math.round(v.duration || 0),
          videoWatched: Math.round(watched),
          videoEnded: ended,
          videoState: state,
          videoTs: Date.now()                     // the sheet keeps the newest report if they arrive out of order
        });
        var fd = new URLSearchParams();
        fd.append("data", JSON.stringify(payload));
        fetch(WEBWORKS_SCRIPT_URL, { method: "POST", body: fd, keepalive: true }).catch(function(){});
      } catch (err) { /* statistics must never break the site */ }
    }
    v.addEventListener("playing", function(){
      clearTimeout(timer); ended = false; lastT = v.currentTime;
      if (!startedSent){ startedSent = true; wasPaused = false; send("start"); }
      else if (wasPaused){ wasPaused = false; send("resume"); }
      // While the video really plays, report the position every 15 s: if the phone kills the page without any
      // leave event, the sheet still shows how far they got. Idle (paused / hidden / ended) = nothing is sent.
      if (!beat){
        beat = setInterval(function(){
          if (!v.paused && !v.ended && !document.hidden && !gone){ send("progress"); }
        }, 15000);
      }
    });
    v.addEventListener("timeupdate", function(){
      var t = v.currentTime;
      if (lastT !== null && t >= lastT && t - lastT < 1.5 && !v.paused){ watched += t - lastT; }
      lastT = t;
    });
    v.addEventListener("seeking", function(){ lastT = null; });
    v.addEventListener("pause", function(){
      if (v.ended) return;
      wasPaused = true;
      // The browser pauses the video itself when the tab is closed / hidden: that pause is not
      // the visitor's, and its "stopped" beacon would overwrite the "left the site" status.
      if (gone || document.hidden) return;
      send("stop");
    });
    v.addEventListener("ended", function(){ ended = true; send(); });
    v.addEventListener("emptied", function(){ startedSent = false; });
    v.addEventListener("emptied", function(){ watched = 0; lastT = null; ended = false; });
    // Left the site (or hid the tab) while the video was playing; coming back with it still playing = "resume"
    // (also when the video was paused: the visitor started it and then left the site)
    var gone = false;
    function leaving(){
      if (gone) return;
      gone = true;
      if (startedSent && !v.ended && !ended) send("left");
    }
    window.addEventListener("pagehide", leaving);
    window.addEventListener("pageshow", function(){ gone = false; });
    document.addEventListener("visibilitychange", function(){
      if (document.hidden){ leaving(); wasPaused = true; }
      else {
        gone = false;
        if (!startedSent || v.ended || ended) return;
        if (!v.paused){ wasPaused = false; send("resume"); } else { send("stop"); }
      }
    });
  })();
})();
