// Переводы новых блоков (галерея и фотополоса). Английский берётся из index.html.
(() => {
  const add = {
    "pl": {
      "ft.made": "Stronę stworzyło",
      "gl.kicker": "Nasze prace",
      "gl.title": "Efekty, które kochają klientki",
      "gl.lead": "Paznokcie, włosy, skóra i ciało — tak wygląda zwykły dzień w Bloom.",
      "gl.1": "Zdobienie paznokci",
      "gl.2": "Stylizacja",
      "gl.3": "Manicure",
      "gl.4": "Makijaż",
      "bd.title": "Twoja godzina. Twój blask.",
      "bd.text": "Zwolnij, odetchnij i zostaw resztę naszym specjalistkom."
    },
    "de": {
      "ft.made": "Website erstellt von",
      "gl.kicker": "Unsere Arbeiten",
      "gl.title": "Looks, die unsere Kundinnen lieben",
      "gl.lead": "Nägel, Haare, Haut und Körper — ein Blick in einen ganz normalen Tag bei Bloom.",
      "gl.1": "Nageldesign",
      "gl.2": "Styling",
      "gl.3": "Maniküre",
      "gl.4": "Make-up",
      "bd.title": "Deine Stunde. Dein Strahlen.",
      "bd.text": "Komm zur Ruhe, atme durch und überlass den Rest unseren Stylistinnen."
    },
    "fr": {
      "ft.made": "Site créé par",
      "gl.kicker": "Nos réalisations",
      "gl.title": "Les looks préférés de nos clientes",
      "gl.lead": "Ongles, cheveux, peau et corps — un aperçu d’une journée ordinaire chez Bloom.",
      "gl.1": "Nail art",
      "gl.2": "Coiffage",
      "gl.3": "Manucure",
      "gl.4": "Maquillage",
      "bd.title": "Votre heure. Votre éclat.",
      "bd.text": "Ralentissez, respirez et laissez nos expertes s’occuper du reste."
    },
    "it": {
      "ft.made": "Sito realizzato da",
      "gl.kicker": "I nostri lavori",
      "gl.title": "I look più amati dalle clienti",
      "gl.lead": "Unghie, capelli, pelle e corpo — uno sguardo a una giornata qualunque da Bloom.",
      "gl.1": "Nail art",
      "gl.2": "Piega e styling",
      "gl.3": "Manicure",
      "gl.4": "Make-up",
      "bd.title": "La tua ora. La tua luce.",
      "bd.text": "Rallenta, respira e lascia il resto alle nostre specialiste."
    },
    "es": {
      "ft.made": "Sitio creado por",
      "gl.kicker": "Nuestros trabajos",
      "gl.title": "Los looks que enamoran a nuestras clientas",
      "gl.lead": "Uñas, cabello, piel y cuerpo: así es un día cualquiera en Bloom.",
      "gl.1": "Nail art",
      "gl.2": "Peinado",
      "gl.3": "Manicura",
      "gl.4": "Maquillaje",
      "bd.title": "Tu hora. Tu brillo.",
      "bd.text": "Baja el ritmo, respira y deja el resto en manos de nuestras especialistas."
    },
    "ru": {
      "ft.made": "Сайт создан",
      "gl.kicker": "Наши работы",
      "gl.title": "Образы, в которые влюбляются клиентки",
      "gl.lead": "Ногти, волосы, кожа и тело — обычный день в Bloom.",
      "gl.1": "Дизайн ногтей",
      "gl.2": "Укладка",
      "gl.3": "Маникюр",
      "gl.4": "Макияж",
      "bd.title": "Твой час. Твоё сияние.",
      "bd.text": "Замедлись, выдохни — остальное сделают наши мастера."
    }
  };
  const dict = (window.I18N = window.I18N || {});
  Object.entries(add).forEach(([lang, texts]) => (dict[lang] = Object.assign(dict[lang] || {}, texts)));
})();
