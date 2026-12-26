// ============================================================
//  ДАННЫЕ МАГАЗИНА — замените на свои под каждого заказчика.
//  Названия, цены, цвета и ноты товаров меняются здесь.
//  Фото товара: img/<id>.jpg (вертикальное, примерно 7:10).
//  Демо-фото сделаны из снимка Kier in Sight Archives (Unsplash,
//  лицензия Unsplash), цвет и надпись добавлены нами.
// ============================================================
window.SHOP = {
  // цены в товарах — в евро; в других валютах пересчитываются по этому курсу и округляются до step
  // курс постоянный: перед сдачей заказчику проверьте и поправьте
  // free — круглый порог бесплатной доставки в этой валюте (в евро — freeShippingFrom)
  currencies: {
    en: { code: "USD", free: 139, rate: 1.17, step: 1, locale: "en-US" },
    pl: { code: "PLN", free: 499, rate: 4.25, step: 1, locale: "pl-PL" },
    ru: { code: "RUB", free: 10900, rate: 95, step: 10, locale: "ru-RU" },
    uk: { code: "UAH", free: 5900, rate: 49, step: 10, locale: "uk-UA" },
    de: { code: "EUR", rate: 1, step: 1, locale: "de-DE" },
    fr: { code: "EUR", rate: 1, step: 1, locale: "fr-FR" },
    it: { code: "EUR", rate: 1, step: 1, locale: "it-IT" },
    es: { code: "EUR", rate: 1, step: 1, locale: "es-ES" }
  },
  freeShippingFrom: 120,          // бесплатная доставка от этой суммы
  shippingPrice: 9,
  // объявление вверху «заказы с … отправим …»: даты сами двигаются вперёд каждые step дней.
  // В день anchor (и ещё step-1 дней) показывается: с (anchor − before) отправим (anchor + after), считая сам день за первый.
  // Даты стоят на месте и сдвигаются сразу на step дней, когда они прошли (step: 1 — каждый день); null — не показывать объявление.
  holiday: { anchor: "2026-12-23", step: 5, before: 4, after: 14 },
  // перевозчики по странам: [название, тип: courier | locker | point, цена в евро]; самовывоз добавляется сам
  carriers: {
    en: [["USPS", "courier", 6], ["UPS", "courier", 9], ["FedEx", "courier", 10], ["DHL Express", "courier", 12]],
    pl: [["InPost", "locker", 3.5], ["InPost", "courier", 4.7], ["DPD", "courier", 5.2], ["DPD Pickup", "point", 3.5], ["DHL", "courier", 5.6], ["Orlen Paczka", "locker", 2.6], ["Poczta Polska", "point", 3.3]],
    de: [["DHL", "courier", 4.9], ["DHL Packstation", "locker", 4.5], ["Hermes", "point", 4.5], ["DPD", "courier", 5.2], ["GLS", "courier", 5]],
    fr: [["Colissimo", "courier", 6.5], ["Mondial Relay", "point", 4.5], ["Chronopost", "courier", 9.9], ["DPD", "courier", 6]],
    it: [["Poste Italiane", "courier", 6], ["BRT", "courier", 7], ["GLS", "courier", 6.5], ["DHL", "courier", 9], ["InPost", "locker", 4]],
    es: [["Correos", "courier", 5.5], ["SEUR", "courier", 6.5], ["MRW", "courier", 6.5], ["DHL", "courier", 9], ["InPost", "locker", 4]],
    ru: [["СДЭК", "point", 3.5], ["СДЭК", "courier", 5.3], ["Почта России", "point", 3.2], ["Boxberry", "point", 3], ["Яндекс Доставка", "courier", 3.8]],
    uk: [["Нова пошта", "point", 2], ["Нова пошта", "locker", 1.8], ["Нова пошта", "courier", 3], ["Укрпошта", "point", 1.2], ["Meest", "point", 1.8]]
  },
  // банки для онлайн-перевода и способы оплаты по странам (в демо деньги не списываются)
  banks: {
    en: ["Chase", "Bank of America", "Wells Fargo", "Citibank", "Revolut", "Wise"],
    pl: ["PKO Bank Polski", "Pekao", "mBank", "ING", "Santander", "Millennium", "Alior", "BNP Paribas", "Credit Agricole", "VeloBank", "Revolut"],
    de: ["Sparkasse", "Volksbank", "Deutsche Bank", "Commerzbank", "ING", "DKB", "N26"],
    fr: ["BNP Paribas", "Crédit Agricole", "Société Générale", "La Banque Postale", "Crédit Mutuel", "BoursoBank", "Revolut"],
    it: ["Intesa Sanpaolo", "UniCredit", "BancoPosta", "Banco BPM", "FinecoBank", "Revolut"],
    es: ["CaixaBank", "Santander", "BBVA", "Sabadell", "Bankinter", "Revolut"],
    ru: ["Сбербанк", "Т-Банк", "Альфа-Банк", "ВТБ", "Газпромбанк", "СБП"],
    uk: ["ПриватБанк", "monobank", "Ощадбанк", "ПУМБ", "Raiffeisen Bank", "А-Банк", "Sense Bank"]
  },
  payments: {
    en: ["card", "online", "apple", "google", "paypal", "bank", "cash"],
    pl: ["blik", "online", "card", "apple", "google", "paypal", "bank", "cash"],
    de: ["card", "online", "apple", "google", "paypal", "bank", "cash"],
    fr: ["card", "online", "apple", "google", "paypal", "bank", "cash"],
    it: ["card", "online", "apple", "google", "paypal", "bank", "cash"],
    es: ["card", "online", "apple", "google", "paypal", "bank", "cash"],
    ru: ["card", "online", "bank", "cash"],
    uk: ["card", "online", "apple", "google", "paypal", "bank", "cash"]
  },
  // контакты магазина (замените на настоящие)
  contacts: { phone: "+00 000 000 000", email: "shop@example.com", address: "" },   // пустой адрес — подставится пример на языке посетителя
  // подарочная шкатулка (3 аромата по 10 мл) и упаковка с открыткой
  set: { price: 49, count: 3, ml: 10 },
  giftWrap: 5,
  promo: { code: "AURA10", percent: 10 },
  // объёмы: [мл, множитель цены от цены за 50 мл]
  sizes: [[30, 0.7], [50, 1], [100, 1.6]],
  // family: floral | fresh | woody | oriental; shape: 1 | 2 | 3
  // time: day | night; depth: light | deep — используются в подборе аромата
  products: [
    { id: "noir",  name: "Noir Velvet", family: "woody",    price: 89, stock: 14,  a: "#8d6bd8", b: "#2e1f5e", shape: 1, time: "night", depth: "deep",  tag: "hit", notes: [["pepper"], ["iris"], ["cedar", "musk"]] },
    { id: "rose",  name: "Rose Ember",  family: "floral",   price: 79, stock: 9,  a: "#ff7d9c", b: "#8a1f4a", shape: 2, time: "night", depth: "light", tag: "hit", notes: [["pinkpepper"], ["rose", "peony"], ["amber"]] },
    { id: "aube",  name: "Citrus Aube", family: "fresh",    price: 65, stock: 20,  a: "#ffd45c", b: "#d9731f", shape: 3, time: "day",   depth: "light", notes: [["bergamot", "lemon"], ["neroli"], ["musk"]] },
    { id: "dune",  name: "Amber Dune",  family: "oriental", price: 95, stock: 3,  a: "#f0a154", b: "#7a3513", shape: 2, time: "night", depth: "deep",  notes: [["saffron"], ["amber"], ["vanilla", "sandal"]] },
    { id: "sea",   name: "Sea Glass",   family: "fresh",    price: 69, stock: 11,  a: "#63d8d0", b: "#155a78", shape: 1, time: "day",   depth: "light", tag: "new", notes: [["salt", "lemon"], ["sage"], ["cedar"]] },
    { id: "iris",  name: "Iris Nuit",   family: "floral",   price: 85, stock: 7,  a: "#8fa6ff", b: "#35297f", shape: 3, time: "night", depth: "light", notes: [["bergamot"], ["iris", "violet"], ["musk"]] },
    { id: "oud",   name: "Oud Mirage",  family: "woody",    price: 129, stock: 5, a: "#c98a5e", b: "#3d1d14", shape: 3, time: "night", depth: "deep",  notes: [["saffron"], ["rose"], ["oud", "cedar"]] },
    { id: "sol",   name: "Vanilla Sol", family: "oriental", price: 72, stock: 16,  a: "#ffc98a", b: "#a85a3c", shape: 1, time: "day",   depth: "deep",  tag: "new", notes: [["mandarin"], ["jasmine"], ["vanilla"]] }
  ]
};
