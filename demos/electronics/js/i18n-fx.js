// Тексты для фотогалереи и подписи внизу. Подключается после i18n.js, до script.js.
(() => {
  const add = {
    en: {
      "bench.kicker": "From our bench", "bench.title": "Real boards, real solder", "bench.lead": "What a device looks like on its way from an idea to your desk. Tap a photo to enlarge it.",
      "ph.solder": "Soldering by hand", "ph.oled": "OLED screen showing live data", "ph.leds": "LED effects on Arduino Nano", "ph.nano": "Power on: first test", "ph.esp": "ESP32 traffic light prototype", "ph.pcb": "A finished circuit board up close",
      "credits": "Photo credits", "offer.made": "Website by",
    },
    ru: {
      "bench.kicker": "С нашего стола", "bench.title": "Настоящие платы, настоящая пайка", "bench.lead": "Так устройство выглядит на пути от идеи до вашего стола. Нажмите на фото, чтобы увеличить.",
      "ph.solder": "Пайка вручную", "ph.oled": "OLED-экран с живыми данными", "ph.leds": "Светодиодные эффекты на Arduino Nano", "ph.nano": "Подаём питание: первый тест", "ph.esp": "Прототип светофора на ESP32", "ph.pcb": "Готовая плата крупным планом",
      "credits": "Авторы фотографий", "offer.made": "Сайт создан",
    },
    pl: {
      "bench.kicker": "Z naszego warsztatu", "bench.title": "Prawdziwe płytki, prawdziwe lutowanie", "bench.lead": "Tak wygląda urządzenie w drodze od pomysłu na Twoje biurko. Dotknij zdjęcia, aby je powiększyć.",
      "ph.solder": "Lutowanie ręczne", "ph.oled": "Ekran OLED z danymi na żywo", "ph.leds": "Efekty LED na Arduino Nano", "ph.nano": "Włączamy zasilanie: pierwszy test", "ph.esp": "Prototyp sygnalizatora na ESP32", "ph.pcb": "Gotowa płytka z bliska",
      "credits": "Autorzy zdjęć", "offer.made": "Stronę wykonało",
    },
    de: {
      "bench.kicker": "Von unserer Werkbank", "bench.title": "Echte Platinen, echtes Lötzinn", "bench.lead": "So sieht ein Gerät auf dem Weg von der Idee auf Ihren Schreibtisch aus. Zum Vergrößern auf ein Foto tippen.",
      "ph.solder": "Löten von Hand", "ph.oled": "OLED-Display mit Live-Daten", "ph.leds": "LED-Effekte auf dem Arduino Nano", "ph.nano": "Strom an: erster Test", "ph.esp": "Ampel-Prototyp mit ESP32", "ph.pcb": "Eine fertige Platine aus der Nähe",
      "credits": "Bildnachweis", "offer.made": "Website von",
    },
    fr: {
      "bench.kicker": "Sur notre établi", "bench.title": "De vraies cartes, de la vraie soudure", "bench.lead": "Voici à quoi ressemble un appareil entre l'idée et votre bureau. Touchez une photo pour l'agrandir.",
      "ph.solder": "Soudure à la main", "ph.oled": "Écran OLED avec données en direct", "ph.leds": "Effets LED sur Arduino Nano", "ph.nano": "Mise sous tension : premier test", "ph.esp": "Prototype de feu tricolore sur ESP32", "ph.pcb": "Une carte terminée en gros plan",
      "credits": "Crédits photo", "offer.made": "Site créé par",
    },
    it: {
      "bench.kicker": "Dal nostro banco", "bench.title": "Schede vere, saldature vere", "bench.lead": "Ecco com'è un dispositivo nel percorso dall'idea alla tua scrivania. Tocca una foto per ingrandirla.",
      "ph.solder": "Saldatura a mano", "ph.oled": "Schermo OLED con dati in tempo reale", "ph.leds": "Effetti LED su Arduino Nano", "ph.nano": "Accensione: primo test", "ph.esp": "Prototipo di semaforo su ESP32", "ph.pcb": "Una scheda finita da vicino",
      "credits": "Crediti fotografici", "offer.made": "Sito creato da",
    },
    es: {
      "bench.kicker": "En nuestro banco", "bench.title": "Placas reales, soldadura real", "bench.lead": "Así se ve un dispositivo en su camino de la idea a tu mesa. Toca una foto para ampliarla.",
      "ph.solder": "Soldadura a mano", "ph.oled": "Pantalla OLED con datos en directo", "ph.leds": "Efectos LED en Arduino Nano", "ph.nano": "Encendido: primera prueba", "ph.esp": "Prototipo de semáforo con ESP32", "ph.pcb": "Una placa terminada de cerca",
      "credits": "Créditos de las fotos", "offer.made": "Sitio creado por",
    },
  };
  const dict = (window.I18N = window.I18N || {});
  Object.entries(add).forEach(([lang, words]) => (dict[lang] = Object.assign(dict[lang] || {}, words)));
})();
