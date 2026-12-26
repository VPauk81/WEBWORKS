// Переводы подписей из фото-блоков (английский — прямо в index.html).
(() => {
  const keys = ["show.kicker", "show.title", "show.sub", "gal.kicker", "gal.title", "gal.1", "gal.2", "gal.3", "gal.4", "gal.close", "credits"];
  const texts = {
    ru: ["Внимание к деталям", 'Ваш автомобиль заслуживает <span class="accent">лучшего</span>', "От обычной замены масла до тонкой диагностики — относимся к каждой машине как к своей.", "Крупным планом", "Работа, которую видно", "Обслуживание двигателя", "Тормозная система", "Электроника и приборы", "Аккумулятор и электрика", "Закрыть", "Авторы фотографий"],
    pl: ["Dbałość o detale", 'Twój samochód zasługuje na <span class="accent">najlepsze</span>', "Od zwykłej wymiany oleju po precyzyjną diagnostykę — każde auto traktujemy jak własne.", "Z bliska", "Pracę widać w szczegółach", "Obsługa silnika", "Układ hamulcowy", "Elektronika i wskaźniki", "Akumulator i elektryka", "Zamknij", "Autorzy zdjęć"],
    de: ["Liebe zum Detail", 'Ihr Auto verdient <span class="accent">das Beste</span>', "Vom einfachen Ölwechsel bis zur feinen Diagnose — wir behandeln jedes Auto wie unser eigenes.", "Aus der Nähe", "Arbeit, die man sieht", "Motorwartung", "Bremsanlage", "Elektronik und Instrumente", "Batterie und Elektrik", "Schließen", "Bildnachweis"],
    fr: ["Le sens du détail", 'Votre voiture mérite <span class="accent">le meilleur</span>', "De la simple vidange au diagnostic pointu, nous traitons chaque voiture comme la nôtre.", "En gros plan", "Un travail qui se voit", "Entretien moteur", "Système de freinage", "Électronique et compteurs", "Batterie et électricité", "Fermer", "Crédits photo"],
    it: ["Cura dei dettagli", 'La tua auto merita <span class="accent">il meglio</span>', "Dal semplice cambio olio alla diagnosi più fine: trattiamo ogni auto come fosse la nostra.", "Da vicino", "Un lavoro che si vede", "Manutenzione motore", "Impianto frenante", "Elettronica e strumenti", "Batteria ed elettrico", "Chiudi", "Crediti fotografici"],
    es: ["Atención al detalle", 'Tu coche merece <span class="accent">lo mejor</span>', "Desde un cambio de aceite hasta el diagnóstico más fino: tratamos cada coche como si fuera nuestro.", "De cerca", "Un trabajo que se ve", "Mantenimiento del motor", "Sistema de frenos", "Electrónica e instrumentos", "Batería y electricidad", "Cerrar", "Créditos de las fotos"],
  };
  const offerKeys = ["offer.made"];
  const offer = {
    ru: ["Сайт создан"],
    pl: ["Strona stworzona przez"],
    de: ["Website erstellt von"],
    fr: ["Site créé par"],
    it: ["Sito realizzato da"],
    es: ["Web creada por"],
  };
  Object.entries(offer).forEach(([lang, list]) => {
    offerKeys.forEach((key, i) => ((window.I18N[lang] ||= {})[key] = list[i]));
  });
  Object.entries(texts).forEach(([lang, list]) => {
    keys.forEach((key, i) => ((window.I18N[lang] ||= {})[key] = list[i]));
  });
})();
