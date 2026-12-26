// Тексты нового раздела «Путь сообщения» и подписи внизу. Подключается после i18n.js, до script.js.
(() => {
  const keys = ["jr.kicker", "jr.title", "jr.lead", "jr.form", "jr.formS", "jr.check", "jr.checkS", "jr.mail", "jr.mailS", "jr.sheet", "jr.sheetS", "jr.reply", "jr.replyS", "made"];
  const add = {
    en: ["Message journey", "One click — and it is everywhere you need it", "Watch a message travel: checked on the way, then delivered to all your channels at once.",
      "Visitor presses Send", "Name, e-mail and phone", "Checked on the way", "Spam and typos stay outside", "Your e-mail", "A clear message in your inbox", "Google Sheets", "A new row, nothing lost", "Auto-reply", "The customer knows you got it", "Website by"],
    ru: ["Путь сообщения", "Один клик — и оно везде, где вам нужно", "Посмотрите, как идёт сообщение: по дороге проверяется и сразу попадает во все ваши каналы.",
      "Посетитель жмёт «Отправить»", "Имя, email и телефон", "Проверка по дороге", "Спам и опечатки не проходят", "Ваш email", "Понятное письмо во входящих", "Google Таблица", "Новая строка, ничего не теряется", "Автоответ", "Клиент знает, что вы получили", "Сайт создан"],
    pl: ["Droga wiadomości", "Jedno kliknięcie — i jest wszędzie, gdzie trzeba", "Zobacz, jak wędruje wiadomość: po drodze jest sprawdzana i od razu trafia do wszystkich Twoich kanałów.",
      "Gość klika „Wyślij”", "Imię, e-mail i telefon", "Kontrola po drodze", "Spam i literówki nie przechodzą", "Twój e-mail", "Czytelna wiadomość w skrzynce", "Arkusze Google", "Nowy wiersz, nic nie ginie", "Autoodpowiedź", "Klient wie, że ją masz", "Stronę stworzyło"],
    de: ["Der Weg der Nachricht", "Ein Klick — und sie ist überall, wo Sie sie brauchen", "So reist eine Nachricht: Unterwegs wird sie geprüft und landet gleichzeitig in all Ihren Kanälen.",
      "Besucher klickt auf „Senden“", "Name, E-Mail und Telefon", "Prüfung unterwegs", "Spam und Tippfehler bleiben draußen", "Ihre E-Mail", "Klare Nachricht im Postfach", "Google Sheets", "Neue Zeile, nichts geht verloren", "Auto-Antwort", "Der Kunde weiß, dass sie ankam", "Website erstellt von"],
    fr: ["Le trajet du message", "Un clic — et il est partout où vous en avez besoin", "Suivez le message : vérifié en route, puis livré d'un coup sur tous vos canaux.",
      "Le visiteur clique sur « Envoyer »", "Nom, e-mail et téléphone", "Vérifié en route", "Spam et fautes restent dehors", "Votre e-mail", "Un message clair dans votre boîte", "Google Sheets", "Une nouvelle ligne, rien ne se perd", "Réponse automatique", "Le client sait qu'il est arrivé", "Site créé par"],
    it: ["Il viaggio del messaggio", "Un clic — ed è ovunque ti serve", "Segui il messaggio: controllato lungo la strada, poi consegnato subito a tutti i tuoi canali.",
      "Il visitatore preme «Invia»", "Nome, e-mail e telefono", "Controllato in viaggio", "Spam ed errori restano fuori", "La tua e-mail", "Un messaggio chiaro in posta", "Google Sheets", "Una nuova riga, nulla va perso", "Risposta automatica", "Il cliente sa che è arrivato", "Sito realizzato da"],
    es: ["El viaje del mensaje", "Un clic — y está donde lo necesitas", "Sigue el mensaje: se comprueba por el camino y llega a la vez a todos tus canales.",
      "El visitante pulsa «Enviar»", "Nombre, e-mail y teléfono", "Revisado en el camino", "El spam y las erratas no pasan", "Tu e-mail", "Un mensaje claro en tu bandeja", "Google Sheets", "Una fila nueva, nada se pierde", "Respuesta automática", "El cliente sabe que ha llegado", "Sitio creado por"],
  };
  const dict = (window.I18N = window.I18N || {});
  Object.entries(add).forEach(([lang, words]) => (dict[lang] = Object.assign(dict[lang] || {}, Object.fromEntries(keys.map((k, i) => [k, words[i]])))));
})();
