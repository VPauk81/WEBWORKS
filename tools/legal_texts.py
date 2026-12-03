# -*- coding: utf-8 -*-
"""
Texts of the legal pages of WEBWORKS: Privacy Policy (xx/privacy/) and Legal Notice / Impressum (xx/impressum/),
in the seven site languages. Read by tools/build_langs.py - do not open xx/privacy/ or xx/impressum/ by hand.

STATUS: DRAFT. Every detail that only the site owner can supply is written as [[hint]] and is shown on the page as
    [REQUIRES OWNER INPUT] - hint
Nothing about the owner (name, address, registration, contacts, legal bases, retention periods, authorities) has been
invented. The statements about what the website collects and does come from the code of the site
(js/script.js, src/page-template.html, google-apps-script/Web_Code.gs, demos/*) - see the list in the project report.
The finished texts must be checked by the owner and, because the legal requirements depend on the country of the
provider and on its legal status, by a qualified specialist, BEFORE tools/site.config.json "legal_pages_ready" is set to true.

Mini markup inside a body:
    blank line          -> new paragraph
    lines "- text"      -> bullet list
    [[hint]]            -> highlighted owner placeholder
    {ref:section_id}    -> link to a section of the same page (text = its heading)
    {impressum} {privacy} -> link to the other legal page (text = its title)
Every language must have the same sections, the same number of bullets and the same number of placeholders
(build_langs.py checks this and stops otherwise).
"""

LEGAL = {}

# =====================================================================================================  ENGLISH
LEGAL["en"] = {
    "ui": {"back": "← Back to the website", "updated": "Last updated:", "date_hint": "date of the last update"},
    "privacy": {
        "title": "Privacy Policy",
        "description": "How the WEBWORKS website processes personal data: hosting, visit statistics, the intro video and the inquiry form.",
        "sections": [
            ("controller", "Who is responsible for this website", """
The party responsible for the processing of personal data on this website is:

- Name: [[full name or company name]]
- Address: [[postal address]]
- E-mail: [[contact e-mail address for privacy matters]]
- Telephone (optional): [[telephone number, if you wish to publish one]]

The provider's full details are in the {impressum}.
"""),
            ("overview", "Overview", """
This website presents a web-development and business-solutions service. Personal data may be processed in the following situations, described in detail below:

- when a page is opened ({ref:hosting} and {ref:external});
- while you use the website: visit statistics ({ref:stats}) and, if you play the introduction video, your viewing progress ({ref:video});
- when you send an inquiry through the contact form ({ref:form}).

{ref:storage} explains what the website stores in your browser.
"""),
            ("hosting", "Hosting", """
The website is hosted on GitHub Pages, a service provided by GitHub, Inc. (USA). [[confirm the hosting provider and its legal entity; update this section if the website moves to another host or domain]]

When a page, image, video or other file is requested, the hosting provider's servers receive the technical data that your browser sends automatically, in particular your IP address, the date and time of the request, the requested address, the browser type and the page you came from, and may record it in server logs. These logs are kept by the hosting provider under its own privacy policy.
"""),
            ("external", "External files loaded by the pages", """
To display a page, your browser loads files from servers of other providers. When the files are requested, your IP address and technical browser data are transmitted to these providers:

- Google Fonts (fonts.googleapis.com, fonts.gstatic.com; Google): the typefaces of the website;
- flagcdn.com: the national flag images in the language switcher and in the telephone country selector of the contact form;
- WordPress mshots (s0.wp.com; Automattic): a preview screenshot of an external example project, loaded when that part of the page is about to be displayed;
- luminous-profiterole.netlify.app (Netlify): the page prepares a connection to this server in advance so that the external example project opens faster, so a connection may be opened when the page loads, before you click the link.

Each provider processes this data under its own privacy policy. Links to other websites (the live example project, WhatsApp, Telegram, GitHub) take you away from this website when you click them; the privacy policy of the target site then applies.
"""),
            ("stats", "Visit statistics", """
While you use the live website, the page sends short technical reports to a web application of the website operator (Google Apps Script), which stores them in a Google Sheets spreadsheet and summarises them in a statistics sheet. A report is sent when a page is opened, when you view another language, when you open or start filling in the inquiry form, when you send an inquiry, and when you leave the page. Each report contains:

- a random visit ID created in your browser and valid only while the browser tab is open;
- the type of event (for example page opened or language viewed) and the date and time;
- the language of the website and the language of your browser;
- the address of the page, including any query parameters (such as the campaign tags utm_source, utm_medium and utm_campaign);
- the address of the page you came from (referrer);
- your time zone, your screen size, the device type (mobile or desktop) and the browser identification text (user agent).

The operator's script estimates a country from your time zone and language. It does not read or store your IP address and does not use geolocation; however, Google, which provides the platform for the script, technically receives your IP address when your browser connects to it. Automated test browsers do not send reports. If a report cannot be sent, the website works as usual.

Detailed rows stay in the spreadsheet until the list grows above 1,500 rows; the rows older than 45 days are then condensed into a summary that no longer contains the visit ID, user agent, time zone or page address, only: day, event, website language, browser language, device type, source domain, country and a count. The operator can also delete rows by hand. [[confirm or change the storage periods of the statistics]]
"""),
            ("video", "Introduction video", """
The introduction video is a file stored on this website's own hosting ({ref:hosting}); it is not loaded from a video platform. While the video plays, the page additionally reports your viewing progress (position, seconds watched, whether you reached the end) to the statistics system described in {ref:stats}, together with the visit ID: when you start, pause, resume or finish the video, every 15 seconds while it plays, and when you leave the page.
"""),
            ("form", "Contact form (inquiries)", """
The inquiry form asks for:

- your name, your e-mail address and a message describing your project (required);
- a telephone number with country code (optional) and, if you give one, whether the number can also be reached through WhatsApp, Viber or Telegram (optional);
- the language of the page you are using, which is added automatically.

Purpose: to answer your inquiry and to prepare and carry out a possible project. When you send the form, the data is transmitted from your browser to the website operator's web application (Google Apps Script) and stored in a Google Sheets spreadsheet, as one row per inquiry with an inquiry number and a processing status. Gmail is then used to send an automatic confirmation to the e-mail address you entered and a notification to the operator. When the status of your inquiry changes, the operator may send you an e-mail about the new status, in the language of your inquiry.

If sending fails, the website shows an error and offers a link that opens your own e-mail program with the text prepared; if you use it, the message is sent by you through your own e-mail provider and does not pass through the web application.
"""),
            ("storage", "Cookies and browser storage", """
The website's own code does not set cookies and does not use persistent browser storage (such as local storage). It uses the session storage of your browser, which is cleared when you close the tab, for two purposes:

- the random visit ID of the visit statistics ({ref:stats});
- remembering which section and language you were viewing when you switch to another language, so that the page opens at the same place.

Providers whose files are loaded by the pages ({ref:external}) are responsible for any cookies or similar technologies of their own. [[verify technically which cookies or similar technologies the external providers use, and decide whether a consent notice or banner is required]]
"""),
            ("demos", "Demo websites", """
The demo websites linked in the Projects section are examples. Their forms and calculators run only in your browser; the code of the demos contains no function that sends entered data anywhere. The demo pages load fonts from Google Fonts (the contact-form demo also loads flag images from flagcdn.com), as described in {ref:external}. They do not contain the visit statistics described in {ref:stats}.
"""),
            ("recipients", "Recipients and service providers", """
Your data may be processed by these service providers:

- Google (Google Apps Script, Google Sheets and Gmail): receives and stores the data of the contact form and of the visit statistics; [[confirm the contracting Google entity and whether a data processing agreement is in place]]
- GitHub, Inc.: hosting of the website;
- the providers of external files listed in {ref:external}.

The code of the website does not pass data on to any other recipients. [[confirm whether data is passed on to other recipients, for example accountants, tax advisers or payment providers, once a project is agreed]]
"""),
            ("transfers", "Transfers to other countries", """
Some of the providers named above are based in the USA or may process data in countries outside the European Economic Area. [[describe the safeguards used for such transfers, for example an adequacy decision or standard contractual clauses; requires legal review]]
"""),
            ("bases", "Legal basis and storage period", """
Legal basis and storage period by purpose:

- Technical delivery of the website (hosting, external files): [[legal basis]]; storage period: set by the respective provider.
- Visit statistics and video viewing progress: [[legal basis]]; storage period: see {ref:stats}.
- Contact form and correspondence: [[legal basis]]; storage period: [[how long inquiries and correspondence are kept]].
- Status e-mails about an inquiry: [[legal basis]]; storage period: [[how long the status data is kept]].
"""),
            ("rights", "Your rights", """
Depending on the law that applies to you (for visitors in the European Union and the European Economic Area in particular the General Data Protection Regulation, GDPR), you may have the right to:

- information about, and access to, your personal data;
- rectification of inaccurate data;
- erasure of your data;
- restriction of processing;
- data portability;
- object to processing;
- withdraw a consent you have given, with effect for the future;
- lodge a complaint with a data-protection supervisory authority.

To exercise these rights, contact the party named in {ref:controller}. Competent supervisory authority: [[name and contact details of the competent supervisory authority]].
"""),
            ("changes", "Changes to this policy", """
This privacy policy may be updated, for example when the website or the services it uses change. The current version is the one published on this page; the date of the last update is shown at the top.
"""),
        ],
    },
    "impressum": {
        "title": "Legal Notice (Impressum)",
        "description": "Provider information for the WEBWORKS website.",
        "sections": [
            ("provider", "Provider of this website", """
- Name: [[full name or company name]]
- Legal form: [[legal form, if the provider is a company]]
- Authorised representative: [[name of the owner or authorised representative]]
"""),
            ("address", "Address", """
[[postal address at which the provider can be reached]]
"""),
            ("contact", "Contact", """
- E-mail: [[e-mail address]]
- Telephone: [[telephone number, if required or desired]]

You can also use the inquiry form of the website.
"""),
            ("register", "Register entries and tax details", """
- Commercial or company register and register number: [[if applicable]]
- VAT identification number: [[if applicable]]
- Tax or national business identification number: [[if applicable]]
"""),
            ("content", "Responsible for the content", """
[[name and address of the person responsible for the content, if such a statement is required]]
"""),
            ("authority", "Supervisory authority and professional rules", """
[[if the activity is subject to authorisation, supervision or professional rules: the authority, the professional title and the rules that apply; otherwise remove this section]]
"""),
            ("disputes", "Consumer dispute resolution", """
[[statement on participation in dispute-resolution procedures before a consumer arbitration body, if applicable]]
"""),
            ("data", "Data protection", """
Information on the processing of personal data is in the {privacy}.
"""),
        ],
    },
}

# =====================================================================================================  POLISH
LEGAL["pl"] = {
    "ui": {"back": "← Wróć do strony", "updated": "Ostatnia aktualizacja:", "date_hint": "data ostatniej aktualizacji"},
    "privacy": {
        "title": "Polityka prywatności",
        "description": "Jak strona WEBWORKS przetwarza dane osobowe: hosting, statystyki odwiedzin, film wprowadzający i formularz zapytania.",
        "sections": [
            ("controller", "Kto odpowiada za tę stronę", """
Podmiotem odpowiedzialnym za przetwarzanie danych osobowych na tej stronie jest:

- Imię i nazwisko lub nazwa firmy: [[imię i nazwisko lub nazwa firmy]]
- Adres: [[adres pocztowy]]
- E-mail: [[adres e-mail w sprawach ochrony danych]]
- Telefon (opcjonalnie): [[numer telefonu, jeśli ma być podany]]

Pełne dane dostawcy znajdują się w dokumencie {impressum}.
"""),
            ("overview", "Przegląd", """
Ta strona przedstawia usługę tworzenia stron internetowych i rozwiązań dla firm. Dane osobowe mogą być przetwarzane w następujących sytuacjach, opisanych szczegółowo poniżej:

- przy otwarciu strony ({ref:hosting} i {ref:external});
- podczas korzystania ze strony: statystyki odwiedzin ({ref:stats}) oraz, jeśli odtwarzasz film wprowadzający, postęp oglądania ({ref:video});
- przy wysłaniu zapytania przez formularz kontaktowy ({ref:form}).

W sekcji {ref:storage} wyjaśniamy, co strona zapisuje w Twojej przeglądarce.
"""),
            ("hosting", "Hosting", """
Strona jest hostowana w GitHub Pages, usłudze firmy GitHub, Inc. (USA). [[potwierdź dostawcę hostingu i jego podmiot prawny; zaktualizuj tę sekcję, jeśli strona zostanie przeniesiona na inny hosting lub domenę]]

Gdy pobierana jest strona, obraz, film lub inny plik, serwery dostawcy hostingu otrzymują dane techniczne wysyłane automatycznie przez przeglądarkę, w szczególności adres IP, datę i godzinę żądania, żądany adres, typ przeglądarki oraz stronę, z której przychodzisz, i mogą zapisywać je w dziennikach serwera. Dzienniki te prowadzi dostawca hostingu na podstawie własnej polityki prywatności.
"""),
            ("external", "Zewnętrzne pliki ładowane przez strony", """
Aby wyświetlić stronę, przeglądarka pobiera pliki z serwerów innych dostawców. Przy pobieraniu tych plików Twój adres IP i dane techniczne przeglądarki są przekazywane tym dostawcom:

- Google Fonts (fonts.googleapis.com, fonts.gstatic.com; Google): krój pisma strony;
- flagcdn.com: obrazy flag w przełączniku języka i w wyborze kierunkowego kraju w formularzu kontaktowym;
- WordPress mshots (s0.wp.com; Automattic): podgląd (zrzut ekranu) zewnętrznego projektu przykładowego, ładowany tuż przed wyświetleniem tej części strony;
- luminous-profiterole.netlify.app (Netlify): strona z wyprzedzeniem przygotowuje połączenie z tym serwerem, aby zewnętrzny projekt przykładowy otwierał się szybciej, więc połączenie może zostać nawiązane już przy ładowaniu strony, przed kliknięciem linku.

Każdy dostawca przetwarza te dane zgodnie z własną polityką prywatności. Linki do innych stron (projekt przykładowy na żywo, WhatsApp, Telegram, GitHub) po kliknięciu prowadzą poza tę stronę; obowiązuje wtedy polityka prywatności strony docelowej.
"""),
            ("stats", "Statystyki odwiedzin", """
Gdy korzystasz z działającej strony, strona wysyła krótkie raporty techniczne do aplikacji internetowej operatora strony (Google Apps Script), która zapisuje je w arkuszu Google Sheets i podsumowuje w arkuszu ze statystykami. Raport jest wysyłany, gdy otwierana jest strona, gdy oglądasz inną wersję językową, gdy otwierasz lub zaczynasz wypełniać formularz zapytania, gdy wysyłasz zapytanie oraz gdy opuszczasz stronę. Każdy raport zawiera:

- losowy identyfikator wizyty utworzony w Twojej przeglądarce i ważny tylko, dopóki karta przeglądarki jest otwarta;
- rodzaj zdarzenia (na przykład otwarcie strony lub obejrzenie wersji językowej) oraz datę i godzinę;
- język strony i język przeglądarki;
- adres strony wraz z ewentualnymi parametrami (takimi jak znaczniki kampanii utm_source, utm_medium i utm_campaign);
- adres strony, z której przychodzisz (referrer);
- Twoją strefę czasową, rozmiar ekranu, rodzaj urządzenia (mobilne lub komputer) oraz tekst identyfikujący przeglądarkę (user agent).

Skrypt operatora szacuje kraj na podstawie strefy czasowej i języka. Nie odczytuje ani nie zapisuje Twojego adresu IP i nie korzysta z geolokalizacji; jednak Google, dostarczający platformę dla skryptu, technicznie otrzymuje Twój adres IP, gdy przeglądarka się z nią łączy. Automatyczne przeglądarki testowe nie wysyłają raportów. Jeśli raportu nie można wysłać, strona działa normalnie.

Szczegółowe wiersze pozostają w arkuszu, dopóki lista nie przekroczy 1500 wierszy; wiersze starsze niż 45 dni są wtedy scalane w podsumowanie, które nie zawiera już identyfikatora wizyty, user agenta, strefy czasowej ani adresu strony, a jedynie: dzień, zdarzenie, język strony, język przeglądarki, rodzaj urządzenia, domenę źródła, kraj i liczbę. Operator może też usuwać wiersze ręcznie. [[potwierdź lub zmień okresy przechowywania statystyk]]
"""),
            ("video", "Film wprowadzający", """
Film wprowadzający jest plikiem przechowywanym na hostingu tej strony ({ref:hosting}); nie jest ładowany z platformy wideo. Podczas odtwarzania strona dodatkowo zgłasza postęp oglądania (pozycję, sekundy obejrzane, czy dotarto do końca) do systemu statystyk opisanego w {ref:stats}, razem z identyfikatorem wizyty: gdy zaczynasz, wstrzymujesz, wznawiasz lub kończysz film, co 15 sekund podczas odtwarzania oraz gdy opuszczasz stronę.
"""),
            ("form", "Formularz kontaktowy (zapytania)", """
Formularz zapytania prosi o:

- Twoje imię, adres e-mail i wiadomość opisującą projekt (wymagane);
- numer telefonu z kodem kraju (opcjonalnie) oraz, jeśli go podasz, informację, czy numer jest dostępny także w WhatsApp, Viber lub Telegram (opcjonalnie);
- język używanej strony, który jest dodawany automatycznie.

Cel: odpowiedź na zapytanie oraz przygotowanie i realizacja ewentualnego projektu. Po wysłaniu formularza dane są przesyłane z Twojej przeglądarki do aplikacji internetowej operatora strony (Google Apps Script) i zapisywane w arkuszu Google Sheets, w jednym wierszu na zapytanie, z numerem zapytania i statusem obsługi. Następnie Gmail służy do wysłania automatycznego potwierdzenia na podany adres e-mail oraz powiadomienia do operatora. Gdy zmieni się status zapytania, operator może wysłać Ci e-mail o nowym statusie, w języku zapytania.

Jeśli wysyłka się nie powiedzie, strona pokazuje błąd i oferuje link otwierający Twój program pocztowy z przygotowaną treścią; jeśli z niego skorzystasz, wiadomość wysyłasz sam(a) przez własnego dostawcę poczty i nie przechodzi ona przez aplikację internetową.
"""),
            ("storage", "Pliki cookie i pamięć przeglądarki", """
Własny kod strony nie ustawia plików cookie i nie korzysta z trwałej pamięci przeglądarki (takiej jak local storage). Korzysta z pamięci sesji przeglądarki, czyszczonej po zamknięciu karty, w dwóch celach:

- losowy identyfikator wizyty w statystykach odwiedzin ({ref:stats});
- zapamiętanie, którą sekcję i wersję językową oglądasz przy zmianie języka, aby strona otworzyła się w tym samym miejscu.

Dostawcy, z których serwerów strony ładują pliki ({ref:external}), odpowiadają za własne pliki cookie lub podobne technologie. [[sprawdź technicznie, jakich plików cookie lub podobnych technologii używają zewnętrzni dostawcy, i zdecyduj, czy potrzebna jest informacja lub baner zgody]]
"""),
            ("demos", "Strony demonstracyjne", """
Strony demonstracyjne, do których prowadzą linki w sekcji Projekty, są przykładami. Ich formularze i kalkulatory działają wyłącznie w Twojej przeglądarce; kod demo nie zawiera funkcji wysyłającej wpisane dane gdziekolwiek. Strony demo ładują czcionki z Google Fonts (demo formularza kontaktowego ładuje też obrazy flag z flagcdn.com), jak opisano w {ref:external}. Nie zawierają statystyk odwiedzin opisanych w {ref:stats}.
"""),
            ("recipients", "Odbiorcy i dostawcy usług", """
Twoje dane mogą być przetwarzane przez następujących dostawców usług:

- Google (Google Apps Script, Google Sheets i Gmail): otrzymuje i przechowuje dane formularza kontaktowego oraz statystyk odwiedzin; [[potwierdź podmiot Google zawierający umowę oraz czy zawarto umowę powierzenia przetwarzania]]
- GitHub, Inc.: hosting strony;
- dostawcy plików zewnętrznych wymienieni w {ref:external}.

Kod strony nie przekazuje danych żadnym innym odbiorcom. [[potwierdź, czy dane są przekazywane innym odbiorcom, na przykład księgowym, doradcom podatkowym lub operatorom płatności, po uzgodnieniu projektu]]
"""),
            ("transfers", "Przekazywanie danych do innych krajów", """
Niektórzy z wymienionych dostawców mają siedzibę w USA lub mogą przetwarzać dane w krajach poza Europejskim Obszarem Gospodarczym. [[opisz zabezpieczenia stosowane przy takim przekazywaniu, na przykład decyzję o stwierdzeniu odpowiedniego stopnia ochrony lub standardowe klauzule umowne; wymaga weryfikacji prawnej]]
"""),
            ("bases", "Podstawa prawna i okres przechowywania", """
Podstawa prawna i okres przechowywania według celu:

- Techniczne udostępnianie strony (hosting, pliki zewnętrzne): [[podstawa prawna]]; okres przechowywania: określa odpowiedni dostawca.
- Statystyki odwiedzin i postęp oglądania filmu: [[podstawa prawna]]; okres przechowywania: zob. {ref:stats}.
- Formularz kontaktowy i korespondencja: [[podstawa prawna]]; okres przechowywania: [[jak długo przechowywane są zapytania i korespondencja]].
- E-maile o statusie zapytania: [[podstawa prawna]]; okres przechowywania: [[jak długo przechowywane są dane o statusie]].
"""),
            ("rights", "Twoje prawa", """
W zależności od prawa właściwego dla Ciebie (dla odwiedzających z Unii Europejskiej i Europejskiego Obszaru Gospodarczego w szczególności ogólne rozporządzenie o ochronie danych, RODO) możesz mieć prawo do:

- informacji o swoich danych osobowych i dostępu do nich;
- sprostowania nieprawidłowych danych;
- usunięcia danych;
- ograniczenia przetwarzania;
- przenoszenia danych;
- sprzeciwu wobec przetwarzania;
- wycofania udzielonej zgody ze skutkiem na przyszłość;
- wniesienia skargi do organu nadzorczego ds. ochrony danych.

Aby skorzystać z tych praw, skontaktuj się z podmiotem wskazanym w {ref:controller}. Właściwy organ nadzorczy: [[nazwa i dane kontaktowe właściwego organu nadzorczego]].
"""),
            ("changes", "Zmiany tej polityki", """
Polityka prywatności może być aktualizowana, na przykład gdy zmieni się strona lub używane przez nią usługi. Obowiązuje wersja opublikowana na tej stronie; data ostatniej aktualizacji jest podana na górze.
"""),
        ],
    },
    "impressum": {
        "title": "Informacje prawne (Impressum)",
        "description": "Dane dostawcy strony WEBWORKS.",
        "sections": [
            ("provider", "Dostawca tej strony", """
- Imię i nazwisko lub nazwa firmy: [[imię i nazwisko lub nazwa firmy]]
- Forma prawna: [[forma prawna, jeśli dostawcą jest firma]]
- Osoba uprawniona do reprezentacji: [[imię i nazwisko właściciela lub osób uprawnionych do reprezentacji]]
"""),
            ("address", "Adres", """
[[adres pocztowy, pod którym można skontaktować się z dostawcą]]
"""),
            ("contact", "Kontakt", """
- E-mail: [[adres e-mail]]
- Telefon: [[numer telefonu, jeśli jest wymagany lub pożądany]]

Możesz też skorzystać z formularza zapytania na stronie.
"""),
            ("register", "Wpisy do rejestrów i dane podatkowe", """
- Rejestr handlowy lub przedsiębiorców i numer rejestrowy: [[jeśli dotyczy]]
- Numer identyfikacyjny VAT: [[jeśli dotyczy]]
- Numer podatkowy lub krajowy numer identyfikacyjny działalności: [[jeśli dotyczy]]
"""),
            ("content", "Odpowiedzialny za treść", """
[[imię, nazwisko i adres osoby odpowiedzialnej za treść, jeśli takie oznaczenie jest wymagane]]
"""),
            ("authority", "Organ nadzorczy i zasady wykonywania zawodu", """
[[jeśli działalność wymaga zezwolenia, podlega nadzorowi lub zasadom wykonywania zawodu: organ, tytuł zawodowy i obowiązujące zasady; w przeciwnym razie usuń tę sekcję]]
"""),
            ("disputes", "Pozasądowe rozwiązywanie sporów konsumenckich", """
[[oświadczenie o udziale w postępowaniach w sprawie rozstrzygania sporów przed konsumenckim organem polubownym, jeśli dotyczy]]
"""),
            ("data", "Ochrona danych", """
Informacje o przetwarzaniu danych osobowych znajdują się w dokumencie {privacy}.
"""),
        ],
    },
}
