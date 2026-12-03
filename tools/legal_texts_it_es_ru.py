# -*- coding: utf-8 -*-
"""Italian, Spanish and Russian legal texts (same structure and markup as tools/legal_texts.py - see the notes there)."""

LEGAL = {}

# =====================================================================================================  ITALIAN
LEGAL["it"] = {
    "ui": {"back": "← Torna al sito", "updated": "Ultimo aggiornamento:", "date_hint": "data dell'ultimo aggiornamento"},
    "privacy": {
        "title": "Informativa sulla privacy",
        "description": "Come il sito WEBWORKS tratta i dati personali: hosting, statistiche delle visite, video di presentazione e modulo di richiesta.",
        "sections": [
            ("controller", "Chi è responsabile di questo sito", """
Il responsabile del trattamento dei dati personali su questo sito è:

- Nome: [[nome e cognome o ragione sociale]]
- Indirizzo: [[indirizzo postale]]
- E-mail: [[indirizzo e-mail per le questioni di protezione dei dati]]
- Telefono (facoltativo): [[numero di telefono, se desideri indicarne uno]]

I dati completi del fornitore si trovano nelle {impressum}.
"""),
            ("overview", "Panoramica", """
Questo sito presenta un servizio di sviluppo web e soluzioni per le aziende. I dati personali possono essere trattati nelle seguenti situazioni, descritte in dettaglio più avanti:

- quando si apre una pagina (sezioni «{ref:hosting}» e «{ref:external}»);
- mentre usi il sito: statistiche delle visite (sezione «{ref:stats}») e, se avvii il video di presentazione, i tuoi progressi di visione (sezione «{ref:video}»);
- quando invii una richiesta tramite il modulo di contatto (sezione «{ref:form}»).

La sezione «{ref:storage}» spiega che cosa il sito memorizza nel tuo browser.
"""),
            ("hosting", "Hosting", """
Il sito è ospitato su GitHub Pages, un servizio di GitHub, Inc. (USA). [[confermare il fornitore di hosting e la sua entità giuridica; aggiornare questa sezione se il sito passa a un altro host o a un altro dominio]]

Quando viene richiesta una pagina, un'immagine, un video o un altro file, i server del fornitore di hosting ricevono i dati tecnici che il tuo browser invia automaticamente, in particolare il tuo indirizzo IP, la data e l'ora della richiesta, l'indirizzo richiesto, il tipo di browser e la pagina da cui provieni, e possono registrarli nei log del server. Questi log sono gestiti dal fornitore di hosting secondo la propria informativa sulla privacy.
"""),
            ("external", "File esterni caricati dalle pagine", """
Per mostrare una pagina, il tuo browser carica file dai server di altri fornitori. Quando questi file vengono richiesti, il tuo indirizzo IP e i dati tecnici del browser vengono trasmessi a tali fornitori:

- Google Fonts (fonts.googleapis.com, fonts.gstatic.com; Google): i caratteri del sito;
- flagcdn.com: le immagini delle bandiere nel selettore della lingua e nel selettore del prefisso internazionale del modulo di contatto;
- WordPress mshots (s0.wp.com; Automattic): uno screenshot di anteprima di un progetto di esempio esterno, caricato poco prima che questa parte della pagina venga mostrata;
- luminous-profiterole.netlify.app (Netlify): la pagina prepara in anticipo una connessione a questo server perché il progetto di esempio esterno si apra più in fretta; una connessione può quindi essere aperta già al caricamento della pagina, prima che tu clicchi sul link.

Ogni fornitore tratta questi dati secondo la propria informativa sulla privacy. I link ad altri siti (il progetto di esempio online, WhatsApp, Telegram, GitHub) ti portano fuori da questo sito quando li clicchi; si applica allora l'informativa sulla privacy del sito di destinazione.
"""),
            ("stats", "Statistiche delle visite", """
Mentre usi il sito online, la pagina invia brevi rapporti tecnici a un'applicazione web del gestore del sito (Google Apps Script), che li memorizza in un foglio di calcolo Google Sheets e li riassume in un foglio di statistiche. Un rapporto viene inviato quando si apre una pagina, quando visualizzi un'altra lingua, quando apri il modulo di richiesta o inizi a compilarlo, quando invii una richiesta e quando lasci la pagina. Ogni rapporto contiene:

- un ID di visita casuale creato nel tuo browser e valido solo finché la scheda del browser resta aperta;
- il tipo di evento (per esempio pagina aperta o lingua visualizzata) e la data e l'ora;
- la lingua del sito e la lingua del browser;
- l'indirizzo della pagina, inclusi eventuali parametri (come i tag di campagna utm_source, utm_medium e utm_campaign);
- l'indirizzo della pagina da cui provieni (referrer);
- il tuo fuso orario, la dimensione dello schermo, il tipo di dispositivo (mobile o desktop) e il testo di identificazione del browser (user agent).

Lo script del gestore stima un paese in base al fuso orario e alla lingua. Non legge né memorizza il tuo indirizzo IP e non usa la geolocalizzazione; tuttavia Google, che fornisce la piattaforma dello script, riceve tecnicamente il tuo indirizzo IP quando il tuo browser si connette. I browser di prova automatizzati non inviano rapporti. Se un rapporto non può essere inviato, il sito funziona normalmente.

Le righe dettagliate restano nel foglio finché l'elenco non supera 1.500 righe; le righe più vecchie di 45 giorni vengono allora riunite in un riepilogo che non contiene più l'ID di visita, lo user agent, il fuso orario né l'indirizzo della pagina, ma solo: giorno, evento, lingua del sito, lingua del browser, tipo di dispositivo, dominio di provenienza, paese e un conteggio. Il gestore può anche eliminare righe a mano. [[confermare o modificare i periodi di conservazione delle statistiche]]
"""),
            ("video", "Video di presentazione", """
Il video di presentazione è un file archiviato sull'hosting di questo stesso sito (sezione «{ref:hosting}»); non viene caricato da una piattaforma video. Durante la riproduzione la pagina segnala inoltre i tuoi progressi di visione (posizione, secondi guardati, se hai raggiunto la fine) al sistema di statistiche descritto nella sezione «{ref:stats}», insieme all'ID di visita: quando avvii, metti in pausa, riprendi o termini il video, ogni 15 secondi durante la riproduzione e quando lasci la pagina.
"""),
            ("form", "Modulo di contatto (richieste)", """
Il modulo di richiesta chiede:

- il tuo nome, il tuo indirizzo e-mail e un messaggio che descrive il tuo progetto (obbligatori);
- un numero di telefono con prefisso internazionale (facoltativo) e, se lo indichi, se il numero è raggiungibile anche tramite WhatsApp, Viber o Telegram (facoltativo);
- la lingua della pagina che stai usando, aggiunta automaticamente.

Finalità: rispondere alla tua richiesta e preparare e realizzare un eventuale progetto. Quando invii il modulo, i dati vengono trasmessi dal tuo browser all'applicazione web del gestore del sito (Google Apps Script) e memorizzati in un foglio Google Sheets, in una riga per richiesta con un numero di richiesta e uno stato di lavorazione. Gmail viene poi usato per inviare una conferma automatica all'indirizzo e-mail indicato e una notifica al gestore. Quando lo stato della tua richiesta cambia, il gestore può inviarti un'e-mail sul nuovo stato, nella lingua della tua richiesta.

Se l'invio non riesce, il sito mostra un errore e offre un link che apre il tuo programma di posta con il testo già preparato; se lo usi, il messaggio viene inviato da te tramite il tuo fornitore di posta e non passa dall'applicazione web.
"""),
            ("storage", "Cookie e memoria del browser", """
Il codice del sito non imposta cookie e non usa una memoria permanente del browser (come il local storage). Usa la memoria di sessione del browser, che viene cancellata alla chiusura della scheda, per due scopi:

- l'ID di visita casuale delle statistiche delle visite (sezione «{ref:stats}»);
- ricordare quale sezione e quale lingua stavi guardando quando cambi lingua, così che la pagina si apra nello stesso punto.

I fornitori i cui file vengono caricati dalle pagine (sezione «{ref:external}») sono responsabili degli eventuali cookie o tecnologie analoghe propri. [[verificare tecnicamente quali cookie o tecnologie analoghe usano i fornitori esterni e decidere se serve un avviso o un banner di consenso]]
"""),
            ("demos", "Siti dimostrativi", """
I siti dimostrativi collegati nella sezione Progetti sono esempi. I loro moduli e calcolatori funzionano solo nel tuo browser; il codice dei demo non contiene alcuna funzione che invii i dati inseriti da qualche parte. Le pagine demo caricano i caratteri da Google Fonts (il demo del modulo di contatto carica anche le immagini delle bandiere da flagcdn.com), come descritto nella sezione «{ref:external}». Non contengono le statistiche delle visite descritte nella sezione «{ref:stats}».
"""),
            ("recipients", "Destinatari e fornitori di servizi", """
I tuoi dati possono essere trattati dai seguenti fornitori di servizi:

- Google (Google Apps Script, Google Sheets e Gmail): riceve e conserva i dati del modulo di contatto e delle statistiche delle visite; [[confermare l'entità Google contraente e se è in vigore un accordo sul trattamento dei dati]]
- GitHub, Inc.: hosting del sito;
- i fornitori di file esterni elencati nella sezione «{ref:external}».

Il codice del sito non trasmette dati ad altri destinatari. [[confermare se i dati vengono trasmessi ad altri destinatari, per esempio commercialisti, consulenti fiscali o fornitori di pagamenti, una volta concordato un progetto]]
"""),
            ("transfers", "Trasferimenti verso altri paesi", """
Alcuni dei fornitori sopra indicati hanno sede negli Stati Uniti o possono trattare dati in paesi al di fuori dello Spazio economico europeo. [[descrivere le garanzie adottate per tali trasferimenti, per esempio una decisione di adeguatezza o clausole contrattuali standard; richiede verifica legale]]
"""),
            ("bases", "Base giuridica e periodo di conservazione", """
Base giuridica e periodo di conservazione per finalità:

- Messa a disposizione tecnica del sito (hosting, file esterni): [[base giuridica]]; periodo di conservazione: stabilito dal rispettivo fornitore.
- Statistiche delle visite e progressi di visione del video: [[base giuridica]]; periodo di conservazione: vedi la sezione «{ref:stats}».
- Modulo di contatto e corrispondenza: [[base giuridica]]; periodo di conservazione: [[per quanto tempo vengono conservate le richieste e la corrispondenza]].
- E-mail sullo stato di una richiesta: [[base giuridica]]; periodo di conservazione: [[per quanto tempo vengono conservati i dati sullo stato]].
"""),
            ("rights", "I tuoi diritti", """
A seconda della legge applicabile a te (per i visitatori nell'Unione europea e nello Spazio economico europeo in particolare il Regolamento generale sulla protezione dei dati, GDPR) puoi avere il diritto di:

- ottenere informazioni sui tuoi dati personali e accedervi;
- ottenere la rettifica di dati inesatti;
- ottenere la cancellazione dei tuoi dati;
- ottenere la limitazione del trattamento;
- ottenere la portabilità dei dati;
- opporti al trattamento;
- revocare un consenso dato, con effetto per il futuro;
- proporre reclamo a un'autorità di controllo per la protezione dei dati.

Per esercitare questi diritti, rivolgiti al soggetto indicato nella sezione «{ref:controller}». Autorità di controllo competente: [[nome e recapiti dell'autorità di controllo competente]].
"""),
            ("changes", "Modifiche a questa informativa", """
Questa informativa sulla privacy può essere aggiornata, per esempio quando cambiano il sito o i servizi che utilizza. Vale la versione pubblicata in questa pagina; la data dell'ultimo aggiornamento è indicata in alto.
"""),
        ],
    },
    "impressum": {
        "title": "Note legali (Impressum)",
        "description": "Informazioni sul fornitore del sito WEBWORKS.",
        "sections": [
            ("provider", "Fornitore di questo sito", """
- Nome: [[nome e cognome o ragione sociale]]
- Forma giuridica: [[forma giuridica, se il fornitore è un'impresa]]
- Rappresentante legale: [[nome del titolare o del rappresentante legale]]
"""),
            ("address", "Indirizzo", """
[[indirizzo postale al quale il fornitore è raggiungibile]]
"""),
            ("contact", "Contatti", """
- E-mail: [[indirizzo e-mail]]
- Telefono: [[numero di telefono, se richiesto o desiderato]]

Puoi anche usare il modulo di richiesta del sito.
"""),
            ("register", "Iscrizioni nei registri e dati fiscali", """
- Registro delle imprese o registro commerciale e numero di iscrizione: [[se applicabile]]
- Partita IVA: [[se applicabile]]
- Codice fiscale o numero nazionale di identificazione dell'impresa: [[se applicabile]]
"""),
            ("content", "Responsabile dei contenuti", """
[[nome e indirizzo della persona responsabile dei contenuti, se tale indicazione è richiesta]]
"""),
            ("authority", "Autorità di vigilanza e norme professionali", """
[[se l'attività è soggetta ad autorizzazione, vigilanza o norme professionali: l'autorità, il titolo professionale e le norme applicabili; altrimenti rimuovere questa sezione]]
"""),
            ("disputes", "Risoluzione extragiudiziale delle controversie dei consumatori", """
[[dichiarazione sulla partecipazione a procedure di risoluzione delle controversie dinanzi a un organismo di conciliazione dei consumatori, se applicabile]]
"""),
            ("data", "Protezione dei dati", """
Le informazioni sul trattamento dei dati personali si trovano nell'{privacy}.
"""),
        ],
    },
}

# =====================================================================================================  SPANISH
LEGAL["es"] = {
    "ui": {"back": "← Volver al sitio", "updated": "Última actualización:", "date_hint": "fecha de la última actualización"},
    "privacy": {
        "title": "Política de privacidad",
        "description": "Cómo el sitio WEBWORKS trata los datos personales: alojamiento, estadísticas de visitas, vídeo de presentación y formulario de consulta.",
        "sections": [
            ("controller", "Quién es responsable de este sitio", """
El responsable del tratamiento de los datos personales en este sitio es:

- Nombre: [[nombre completo o razón social]]
- Dirección: [[dirección postal]]
- Correo electrónico: [[correo electrónico para asuntos de protección de datos]]
- Teléfono (opcional): [[número de teléfono, si deseas indicar uno]]

Los datos completos del proveedor figuran en el {impressum}.
"""),
            ("overview", "Resumen", """
Este sitio presenta un servicio de desarrollo web y soluciones para empresas. Los datos personales pueden tratarse en las situaciones siguientes, descritas en detalle más abajo:

- al abrir una página (secciones «{ref:hosting}» y «{ref:external}»);
- mientras usas el sitio: estadísticas de visitas (sección «{ref:stats}») y, si reproduces el vídeo de presentación, tu progreso de visionado (sección «{ref:video}»);
- cuando envías una consulta mediante el formulario de contacto (sección «{ref:form}»).

La sección «{ref:storage}» explica qué guarda el sitio en tu navegador.
"""),
            ("hosting", "Alojamiento", """
El sitio está alojado en GitHub Pages, un servicio de GitHub, Inc. (EE. UU.). [[confirmar el proveedor de alojamiento y su entidad jurídica; actualizar esta sección si el sitio cambia de alojamiento o de dominio]]

Cuando se solicita una página, una imagen, un vídeo u otro archivo, los servidores del proveedor de alojamiento reciben los datos técnicos que tu navegador envía automáticamente, en particular tu dirección IP, la fecha y la hora de la solicitud, la dirección solicitada, el tipo de navegador y la página de la que vienes, y pueden registrarlos en archivos de registro del servidor. Estos registros los lleva el proveedor de alojamiento conforme a su propia política de privacidad.
"""),
            ("external", "Archivos externos que cargan las páginas", """
Para mostrar una página, tu navegador carga archivos desde servidores de otros proveedores. Al solicitar esos archivos, tu dirección IP y datos técnicos del navegador se transmiten a dichos proveedores:

- Google Fonts (fonts.googleapis.com, fonts.gstatic.com; Google): las tipografías del sitio;
- flagcdn.com: las imágenes de banderas del selector de idioma y del selector de prefijo telefónico del formulario de contacto;
- WordPress mshots (s0.wp.com; Automattic): una captura de pantalla de vista previa de un proyecto de ejemplo externo, que se carga justo antes de mostrar esa parte de la página;
- luminous-profiterole.netlify.app (Netlify): la página prepara de antemano una conexión con este servidor para que el proyecto de ejemplo externo se abra más rápido; por eso puede abrirse una conexión ya al cargar la página, antes de que hagas clic en el enlace.

Cada proveedor trata estos datos conforme a su propia política de privacidad. Los enlaces a otros sitios (el proyecto de ejemplo en línea, WhatsApp, Telegram, GitHub) te sacan de este sitio al hacer clic en ellos; entonces se aplica la política de privacidad del sitio de destino.
"""),
            ("stats", "Estadísticas de visitas", """
Mientras usas el sitio en línea, la página envía breves informes técnicos a una aplicación web del responsable del sitio (Google Apps Script), que los guarda en una hoja de cálculo de Google Sheets y los resume en una hoja de estadísticas. Se envía un informe cuando se abre una página, cuando ves otro idioma, cuando abres el formulario de consulta o empiezas a rellenarlo, cuando envías una consulta y cuando abandonas la página. Cada informe contiene:

- un identificador de visita aleatorio creado en tu navegador y válido solo mientras la pestaña del navegador permanece abierta;
- el tipo de evento (por ejemplo, página abierta o idioma visto) y la fecha y la hora;
- el idioma del sitio y el idioma de tu navegador;
- la dirección de la página, incluidos los posibles parámetros (como las etiquetas de campaña utm_source, utm_medium y utm_campaign);
- la dirección de la página de la que vienes (referente);
- tu zona horaria, el tamaño de tu pantalla, el tipo de dispositivo (móvil o escritorio) y el texto de identificación del navegador (user agent).

El script del responsable estima un país a partir de tu zona horaria y tu idioma. No lee ni guarda tu dirección IP y no usa geolocalización; no obstante, Google, que proporciona la plataforma del script, recibe técnicamente tu dirección IP cuando tu navegador se conecta a ella. Los navegadores de prueba automatizados no envían informes. Si no se puede enviar un informe, el sitio funciona con normalidad.

Las filas detalladas permanecen en la hoja hasta que la lista supera las 1.500 filas; las filas con más de 45 días se condensan entonces en un resumen que ya no contiene el identificador de visita, el user agent, la zona horaria ni la dirección de la página, sino solo: día, evento, idioma del sitio, idioma del navegador, tipo de dispositivo, dominio de origen, país y un recuento. El responsable también puede borrar filas a mano. [[confirmar o modificar los plazos de conservación de las estadísticas]]
"""),
            ("video", "Vídeo de presentación", """
El vídeo de presentación es un archivo almacenado en el propio alojamiento de este sitio (sección «{ref:hosting}»); no se carga desde una plataforma de vídeo. Mientras se reproduce, la página comunica además tu progreso de visionado (posición, segundos vistos, si llegaste al final) al sistema de estadísticas descrito en la sección «{ref:stats}», junto con el identificador de visita: cuando inicias, pausas, reanudas o terminas el vídeo, cada 15 segundos durante la reproducción y cuando abandonas la página.
"""),
            ("form", "Formulario de contacto (consultas)", """
El formulario de consulta solicita:

- tu nombre, tu correo electrónico y un mensaje que describa tu proyecto (obligatorios);
- un número de teléfono con prefijo del país (opcional) y, si lo indicas, si ese número también se puede contactar por WhatsApp, Viber o Telegram (opcional);
- el idioma de la página que estás usando, que se añade automáticamente.

Finalidad: responder a tu consulta y preparar y ejecutar un posible proyecto. Al enviar el formulario, los datos se transmiten desde tu navegador a la aplicación web del responsable del sitio (Google Apps Script) y se guardan en una hoja de cálculo de Google Sheets, en una fila por consulta con un número de consulta y un estado de tramitación. Después se usa Gmail para enviar una confirmación automática al correo que indicaste y una notificación al responsable. Cuando cambia el estado de tu consulta, el responsable puede enviarte un correo sobre el nuevo estado, en el idioma de tu consulta.

Si el envío falla, el sitio muestra un error y ofrece un enlace que abre tu propio programa de correo con el texto preparado; si lo usas, el mensaje lo envías tú a través de tu propio proveedor de correo y no pasa por la aplicación web.
"""),
            ("storage", "Cookies y almacenamiento del navegador", """
El código propio del sitio no establece cookies y no usa almacenamiento persistente del navegador (como el almacenamiento local). Usa el almacenamiento de sesión de tu navegador, que se borra al cerrar la pestaña, con dos fines:

- el identificador de visita aleatorio de las estadísticas de visitas (sección «{ref:stats}»);
- recordar qué sección e idioma estabas viendo cuando cambias de idioma, para que la página se abra en el mismo punto.

Los proveedores cuyos archivos cargan las páginas (sección «{ref:external}») son responsables de sus propias cookies o tecnologías similares. [[comprobar técnicamente qué cookies o tecnologías similares usan los proveedores externos y decidir si hace falta un aviso o banner de consentimiento]]
"""),
            ("demos", "Sitios de demostración", """
Los sitios de demostración enlazados en la sección Proyectos son ejemplos. Sus formularios y calculadoras funcionan solo en tu navegador; el código de las demos no contiene ninguna función que envíe a ningún sitio los datos introducidos. Las páginas de demostración cargan tipografías de Google Fonts (la demo del formulario de contacto carga además imágenes de banderas de flagcdn.com), como se describe en la sección «{ref:external}». No incluyen las estadísticas de visitas descritas en la sección «{ref:stats}».
"""),
            ("recipients", "Destinatarios y proveedores de servicios", """
Tus datos pueden ser tratados por los siguientes proveedores de servicios:

- Google (Google Apps Script, Google Sheets y Gmail): recibe y conserva los datos del formulario de contacto y de las estadísticas de visitas; [[confirmar la entidad de Google que contrata y si existe un acuerdo de encargo de tratamiento]]
- GitHub, Inc.: alojamiento del sitio;
- los proveedores de archivos externos indicados en la sección «{ref:external}».

El código del sitio no transmite datos a otros destinatarios. [[confirmar si los datos se transmiten a otros destinatarios, por ejemplo contables, asesores fiscales o proveedores de pago, una vez acordado un proyecto]]
"""),
            ("transfers", "Transferencias a otros países", """
Algunos de los proveedores citados tienen su sede en EE. UU. o pueden tratar datos en países fuera del Espacio Económico Europeo. [[describir las garantías utilizadas para estas transferencias, por ejemplo una decisión de adecuación o cláusulas contractuales tipo; requiere revisión jurídica]]
"""),
            ("bases", "Base jurídica y plazo de conservación", """
Base jurídica y plazo de conservación según la finalidad:

- Puesta a disposición técnica del sitio (alojamiento, archivos externos): [[base jurídica]]; plazo de conservación: el que fije cada proveedor.
- Estadísticas de visitas y progreso de visionado del vídeo: [[base jurídica]]; plazo de conservación: véase la sección «{ref:stats}».
- Formulario de contacto y correspondencia: [[base jurídica]]; plazo de conservación: [[durante cuánto tiempo se conservan las consultas y la correspondencia]].
- Correos sobre el estado de una consulta: [[base jurídica]]; plazo de conservación: [[durante cuánto tiempo se conservan los datos de estado]].
"""),
            ("rights", "Tus derechos", """
Según la ley que te sea aplicable (para los visitantes de la Unión Europea y del Espacio Económico Europeo, en particular el Reglamento General de Protección de Datos, RGPD), puedes tener derecho a:

- obtener información sobre tus datos personales y acceder a ellos;
- la rectificación de datos inexactos;
- la supresión de tus datos;
- la limitación del tratamiento;
- la portabilidad de los datos;
- oponerte al tratamiento;
- retirar un consentimiento otorgado, con efecto para el futuro;
- presentar una reclamación ante una autoridad de control de protección de datos.

Para ejercer estos derechos, dirígete a la parte indicada en la sección «{ref:controller}». Autoridad de control competente: [[nombre y datos de contacto de la autoridad de control competente]].
"""),
            ("changes", "Cambios en esta política", """
Esta política de privacidad puede actualizarse, por ejemplo cuando cambien el sitio o los servicios que utiliza. Rige la versión publicada en esta página; la fecha de la última actualización figura arriba.
"""),
        ],
    },
    "impressum": {
        "title": "Aviso legal (Impressum)",
        "description": "Información sobre el proveedor del sitio WEBWORKS.",
        "sections": [
            ("provider", "Proveedor de este sitio", """
- Nombre: [[nombre completo o razón social]]
- Forma jurídica: [[forma jurídica, si el proveedor es una empresa]]
- Representante legal: [[nombre del titular o del representante legal]]
"""),
            ("address", "Dirección", """
[[dirección postal en la que se puede localizar al proveedor]]
"""),
            ("contact", "Contacto", """
- Correo electrónico: [[dirección de correo electrónico]]
- Teléfono: [[número de teléfono, si es obligatorio o deseado]]

También puedes usar el formulario de consulta del sitio.
"""),
            ("register", "Inscripciones registrales y datos fiscales", """
- Registro mercantil o de empresas y número de inscripción: [[si procede]]
- Número de identificación a efectos del IVA: [[si procede]]
- Número de identificación fiscal o número nacional de identificación empresarial: [[si procede]]
"""),
            ("content", "Responsable del contenido", """
[[nombre y dirección de la persona responsable del contenido, si se exige esa indicación]]
"""),
            ("authority", "Autoridad de supervisión y normas profesionales", """
[[si la actividad está sujeta a autorización, supervisión o normas profesionales: la autoridad, el título profesional y las normas aplicables; en caso contrario, eliminar esta sección]]
"""),
            ("disputes", "Resolución extrajudicial de litigios de consumo", """
[[declaración sobre la participación en procedimientos de resolución de litigios ante un organismo de arbitraje de consumo, si procede]]
"""),
            ("data", "Protección de datos", """
La información sobre el tratamiento de datos personales figura en la {privacy}.
"""),
        ],
    },
}

# =====================================================================================================  RUSSIAN
LEGAL["ru"] = {
    "ui": {"back": "← Вернуться на сайт", "updated": "Последнее обновление:", "date_hint": "дата последнего обновления"},
    "privacy": {
        "title": "Политика конфиденциальности",
        "description": "Как сайт WEBWORKS обрабатывает персональные данные: хостинг, статистика посещений, вводное видео и форма заявки.",
        "sections": [
            ("controller", "Кто отвечает за этот сайт", """
Ответственным за обработку персональных данных на этом сайте является:

- Имя или название компании: [[полное имя или название компании]]
- Адрес: [[почтовый адрес]]
- E-mail: [[адрес e-mail по вопросам защиты данных]]
- Телефон (по желанию): [[номер телефона, если вы хотите его указать]]

Полные сведения о владельце сайта приведены в документе «{impressum}».
"""),
            ("overview", "Обзор", """
Этот сайт представляет услугу по веб-разработке и бизнес-решениям. Персональные данные могут обрабатываться в следующих ситуациях, подробно описанных ниже:

- при открытии страницы (разделы «{ref:hosting}» и «{ref:external}»);
- во время использования сайта: статистика посещений (раздел «{ref:stats}») и, если вы запускаете вводное видео, ход его просмотра (раздел «{ref:video}»);
- при отправке заявки через форму обратной связи (раздел «{ref:form}»).

В разделе «{ref:storage}» объясняется, что сайт сохраняет в вашем браузере.
"""),
            ("hosting", "Хостинг", """
Сайт размещён на GitHub Pages, сервисе компании GitHub, Inc. (США). [[подтвердить хостинг-провайдера и его юридическое лицо; обновить этот раздел, если сайт переедет на другой хостинг или домен]]

При запросе страницы, изображения, видео или другого файла серверы хостинг-провайдера получают технические данные, которые ваш браузер отправляет автоматически, в частности ваш IP-адрес, дату и время запроса, запрошенный адрес, тип браузера и страницу, с которой вы пришли, и могут записывать их в журналы сервера. Эти журналы ведёт хостинг-провайдер в соответствии со своей политикой конфиденциальности.
"""),
            ("external", "Внешние файлы, загружаемые страницами", """
Чтобы показать страницу, ваш браузер загружает файлы с серверов других поставщиков. При запросе этих файлов ваш IP-адрес и технические данные браузера передаются этим поставщикам:

- Google Fonts (fonts.googleapis.com, fonts.gstatic.com; Google): шрифты сайта;
- flagcdn.com: изображения флагов в переключателе языка и в выборе кода страны для телефона в форме обратной связи;
- WordPress mshots (s0.wp.com; Automattic): снимок экрана внешнего примера проекта для предпросмотра, который загружается незадолго до показа этой части страницы;
- luminous-profiterole.netlify.app (Netlify): страница заранее готовит соединение с этим сервером, чтобы внешний пример проекта открывался быстрее; поэтому соединение может быть установлено уже при загрузке страницы, ещё до того как вы нажмёте на ссылку.

Каждый поставщик обрабатывает эти данные в соответствии со своей политикой конфиденциальности. Ссылки на другие сайты (действующий пример проекта, WhatsApp, Telegram, GitHub) уводят вас с этого сайта при нажатии; дальше действует политика конфиденциальности сайта назначения.
"""),
            ("stats", "Статистика посещений", """
Пока вы пользуетесь действующим сайтом, страница отправляет короткие технические отчёты в веб-приложение владельца сайта (Google Apps Script), которое сохраняет их в таблице Google Sheets и сводит в листе статистики. Отчёт отправляется при открытии страницы, при просмотре другого языка, при открытии формы заявки или начале её заполнения, при отправке заявки и при уходе со страницы. Каждый отчёт содержит:

- случайный идентификатор посещения, созданный в вашем браузере и действующий только пока открыта вкладка браузера;
- тип события (например, страница открыта или просмотрен язык), а также дату и время;
- язык сайта и язык вашего браузера;
- адрес страницы, включая возможные параметры (например, метки кампаний utm_source, utm_medium и utm_campaign);
- адрес страницы, с которой вы пришли (реферер);
- ваш часовой пояс, размер экрана, тип устройства (мобильное или компьютер) и идентификационную строку браузера (user agent).

Скрипт владельца определяет страну по вашему часовому поясу и языку. Он не считывает и не сохраняет ваш IP-адрес и не использует геолокацию; однако Google, предоставляющий платформу для скрипта, технически получает ваш IP-адрес, когда ваш браузер к ней подключается. Автоматические тестовые браузеры отчёты не отправляют. Если отчёт отправить не удаётся, сайт работает как обычно.

Подробные строки хранятся в таблице, пока список не вырастет больше 1 500 строк; строки старше 45 дней затем сворачиваются в сводку, в которой уже нет идентификатора посещения, user agent, часового пояса и адреса страницы, а есть только: день, событие, язык сайта, язык браузера, тип устройства, домен источника, страна и количество. Владелец также может удалять строки вручную. [[подтвердить или изменить сроки хранения статистики]]
"""),
            ("video", "Вводное видео", """
Вводное видео — это файл, хранящийся на собственном хостинге этого сайта (раздел «{ref:hosting}»); оно не загружается с видеоплатформы. Пока видео воспроизводится, страница дополнительно сообщает ход вашего просмотра (позицию, просмотренные секунды, дошли ли вы до конца) в систему статистики, описанную в разделе «{ref:stats}», вместе с идентификатором посещения: когда вы запускаете, ставите на паузу, возобновляете или заканчиваете видео, каждые 15 секунд во время воспроизведения и при уходе со страницы.
"""),
            ("form", "Форма обратной связи (заявки)", """
В форме заявки запрашиваются:

- ваше имя, адрес e-mail и сообщение с описанием проекта (обязательно);
- номер телефона с кодом страны (по желанию) и, если вы его указали, доступен ли номер также в WhatsApp, Viber или Telegram (по желанию);
- язык используемой вами страницы, который добавляется автоматически.

Цель: ответить на вашу заявку, а также подготовить и выполнить возможный проект. При отправке формы данные передаются из вашего браузера в веб-приложение владельца сайта (Google Apps Script) и сохраняются в таблице Google Sheets: одна строка на заявку с номером заявки и статусом обработки. Затем через Gmail отправляются автоматическое подтверждение на указанный вами адрес e-mail и уведомление владельцу. Когда статус вашей заявки меняется, владелец может отправить вам e-mail о новом статусе на языке вашей заявки.

Если отправка не удалась, сайт показывает ошибку и предлагает ссылку, которая открывает вашу почтовую программу с подготовленным текстом; если вы ею воспользуетесь, письмо отправляете вы сами через своего почтового провайдера, и оно не проходит через веб-приложение.
"""),
            ("storage", "Файлы cookie и хранилище браузера", """
Собственный код сайта не устанавливает файлы cookie и не использует постоянное хранилище браузера (например, local storage). Он использует сессионное хранилище вашего браузера, которое очищается при закрытии вкладки, для двух целей:

- случайный идентификатор посещения для статистики посещений (раздел «{ref:stats}»);
- запоминание раздела и языка, которые вы просматривали, при переключении на другой язык, чтобы страница открылась на том же месте.

Поставщики, чьи файлы загружаются страницами (раздел «{ref:external}»), сами отвечают за свои файлы cookie и подобные технологии. [[технически проверить, какие cookie или подобные технологии используют внешние поставщики, и решить, нужно ли уведомление или баннер о согласии]]
"""),
            ("demos", "Демонстрационные сайты", """
Демонстрационные сайты, на которые ведут ссылки в разделе «Проекты», — это примеры. Их формы и калькуляторы работают только в вашем браузере; код демо не содержит функции, которая отправляла бы введённые данные куда-либо. Страницы демо загружают шрифты с Google Fonts (демо формы обратной связи загружает также изображения флагов с flagcdn.com), как описано в разделе «{ref:external}». Статистики посещений, описанной в разделе «{ref:stats}», в них нет.
"""),
            ("recipients", "Получатели и поставщики услуг", """
Ваши данные могут обрабатываться следующими поставщиками услуг:

- Google (Google Apps Script, Google Sheets и Gmail): получает и хранит данные формы обратной связи и статистики посещений; [[подтвердить договаривающееся юридическое лицо Google и наличие соглашения об обработке данных]]
- GitHub, Inc.: хостинг сайта;
- поставщики внешних файлов, перечисленные в разделе «{ref:external}».

Код сайта не передаёт данные другим получателям. [[подтвердить, передаются ли данные другим получателям, например бухгалтерам, налоговым консультантам или платёжным провайдерам, после согласования проекта]]
"""),
            ("transfers", "Передача данных в другие страны", """
Некоторые из названных выше поставщиков находятся в США или могут обрабатывать данные в странах за пределами Европейской экономической зоны. [[описать меры защиты, применяемые при такой передаче, например решение об адекватности или стандартные договорные условия; требуется юридическая проверка]]
"""),
            ("bases", "Правовое основание и срок хранения", """
Правовое основание и срок хранения по целям:

- Техническое предоставление сайта (хостинг, внешние файлы): [[правовое основание]]; срок хранения: устанавливает соответствующий поставщик.
- Статистика посещений и ход просмотра видео: [[правовое основание]]; срок хранения: см. раздел «{ref:stats}».
- Форма обратной связи и переписка: [[правовое основание]]; срок хранения: [[как долго хранятся заявки и переписка]].
- E-mail о статусе заявки: [[правовое основание]]; срок хранения: [[как долго хранятся данные о статусе]].
"""),
            ("rights", "Ваши права", """
В зависимости от применимого к вам права (для посетителей из Европейского союза и Европейской экономической зоны, в частности, Общего регламента по защите данных, GDPR) вы можете иметь право:

- получать информацию о своих персональных данных и доступ к ним;
- требовать исправления неточных данных;
- требовать удаления своих данных;
- требовать ограничения обработки;
- на переносимость данных;
- возражать против обработки;
- отозвать данное согласие с действием на будущее;
- подать жалобу в надзорный орган по защите данных.

Чтобы воспользоваться этими правами, обратитесь к лицу, указанному в разделе «{ref:controller}». Компетентный надзорный орган: [[название и контактные данные компетентного надзорного органа]].
"""),
            ("changes", "Изменения этой политики", """
Эта политика конфиденциальности может обновляться, например при изменении сайта или используемых им сервисов. Действует версия, опубликованная на этой странице; дата последнего обновления указана вверху.
"""),
        ],
    },
    "impressum": {
        "title": "Правовая информация (Impressum)",
        "description": "Сведения о владельце сайта WEBWORKS.",
        "sections": [
            ("provider", "Владелец этого сайта", """
- Имя или название компании: [[полное имя или название компании]]
- Организационно-правовая форма: [[организационно-правовая форма, если владелец — компания]]
- Уполномоченный представитель: [[имя владельца или уполномоченного представителя]]
"""),
            ("address", "Адрес", """
[[почтовый адрес, по которому можно связаться с владельцем]]
"""),
            ("contact", "Контакты", """
- E-mail: [[адрес e-mail]]
- Телефон: [[номер телефона, если это требуется или желательно]]

Вы также можете воспользоваться формой заявки на сайте.
"""),
            ("register", "Записи в реестрах и налоговые данные", """
- Торговый или корпоративный реестр и регистрационный номер: [[если применимо]]
- Идентификационный номер плательщика НДС: [[если применимо]]
- Налоговый номер или национальный идентификационный номер предприятия: [[если применимо]]
"""),
            ("content", "Ответственный за содержание", """
[[имя и адрес лица, ответственного за содержание, если такое указание требуется]]
"""),
            ("authority", "Надзорный орган и профессиональные правила", """
[[если деятельность требует разрешения, подлежит надзору или профессиональным правилам: орган, профессиональное звание и применимые правила; иначе удалить этот раздел]]
"""),
            ("disputes", "Внесудебное разрешение потребительских споров", """
[[заявление об участии в процедурах разрешения споров в потребительском арбитражном органе, если применимо]]
"""),
            ("data", "Защита данных", """
Сведения об обработке персональных данных приведены в документе «{privacy}».
"""),
        ],
    },
}
