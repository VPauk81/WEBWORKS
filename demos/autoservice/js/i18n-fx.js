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
  const offerKeys = ["offer.over", "offer.title", "offer.lead", "offer.btn", "offer.made"];
  const offer = {
    ru: ["Это демонстрация моей работы", 'Нравится <span class="accent">такой сайт?</span>', "Бренд, цены и запись здесь демонстрационные. Если вам понравилась моя работа, перейдите на мой сайт: там мои контакты и можно оставить заявку.", "Перейти на мой сайт", "Сайт создан"],
    pl: ["To przykład mojej pracy", 'Podoba Ci się <span class="accent">taka strona?</span>', "Marka, ceny i rezerwacje są tu przykładowe. Jeśli podoba Ci się moja praca, wejdź na moją stronę: znajdziesz tam mój kontakt i możesz zostawić zgłoszenie.", "Przejdź na moją stronę", "Strona stworzona przez"],
    de: ["Ein Beispiel meiner Arbeit", 'Gefällt Ihnen <span class="accent">diese Website?</span>', "Marke, Preise und Buchungen dienen hier nur der Demonstration. Wenn Ihnen meine Arbeit gefällt, besuchen Sie meine Website: Dort finden Sie meine Kontaktdaten und können eine Anfrage senden.", "Zu meiner Website", "Website erstellt von"],
    fr: ["Un exemple de mon travail", 'Ce site <span class="accent">vous plaît ?</span>', "La marque, les prix et les réservations sont ici fictifs. Si mon travail vous plaît, visitez mon site : vous y trouverez mes coordonnées et pourrez envoyer une demande.", "Visiter mon site", "Site créé par"],
    it: ["Un esempio del mio lavoro", 'Ti piace <span class="accent">questo sito?</span>', "Marchio, prezzi e prenotazioni qui sono solo dimostrativi. Se ti piace il mio lavoro, visita il mio sito: troverai i miei contatti e potrai inviare una richiesta.", "Vai al mio sito", "Sito realizzato da"],
    es: ["Una muestra de mi trabajo", '¿Te gusta <span class="accent">esta web?</span>', "La marca, los precios y las reservas son solo de demostración. Si te gusta mi trabajo, visita mi web: allí encontrarás mis datos de contacto y podrás enviar una solicitud.", "Visitar mi web", "Web creada por"],
  };
  Object.entries(offer).forEach(([lang, list]) => {
    offerKeys.forEach((key, i) => ((window.I18N[lang] ||= {})[key] = list[i]));
  });
  Object.entries(texts).forEach(([lang, list]) => {
    keys.forEach((key, i) => ((window.I18N[lang] ||= {})[key] = list[i]));
  });
})();
