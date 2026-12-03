# -*- coding: utf-8 -*-
"""German and French legal texts (same structure and markup as tools/legal_texts.py - see the notes there)."""

LEGAL = {}

# =====================================================================================================  GERMAN
LEGAL["de"] = {
    "ui": {"back": "← Zurück zur Website", "updated": "Letzte Aktualisierung:", "date_hint": "Datum der letzten Aktualisierung"},
    "privacy": {
        "title": "Datenschutzerklärung",
        "description": "Wie die Website WEBWORKS personenbezogene Daten verarbeitet: Hosting, Besuchsstatistik, Einführungsvideo und Anfrageformular.",
        "sections": [
            ("controller", "Wer für diese Website verantwortlich ist", """
Verantwortlich für die Verarbeitung personenbezogener Daten auf dieser Website ist:

- Name: [[vollständiger Name oder Firmenname]]
- Anschrift: [[Postanschrift]]
- E-Mail: [[E-Mail-Adresse für Datenschutzanfragen]]
- Telefon (optional): [[Telefonnummer, falls Sie eine angeben möchten]]

Die vollständigen Angaben zum Anbieter finden Sie im {impressum}.
"""),
            ("overview", "Überblick", """
Diese Website stellt einen Service für Webentwicklung und Geschäftslösungen vor. Personenbezogene Daten können in den folgenden Situationen verarbeitet werden, die unten im Einzelnen beschrieben sind:

- beim Aufruf einer Seite ({ref:hosting} und {ref:external});
- während Sie die Website nutzen: Besuchsstatistik ({ref:stats}) und, wenn Sie das Einführungsvideo abspielen, Ihr Wiedergabefortschritt ({ref:video});
- wenn Sie über das Kontaktformular eine Anfrage senden ({ref:form}).

Unter {ref:storage} erfahren Sie, was die Website in Ihrem Browser speichert.
"""),
            ("hosting", "Hosting", """
Die Website wird bei GitHub Pages gehostet, einem Dienst von GitHub, Inc. (USA). [[Hosting-Anbieter und dessen rechtliche Einheit bestätigen; diesen Abschnitt aktualisieren, falls die Website zu einem anderen Hoster oder auf eine andere Domain umzieht]]

Wenn eine Seite, ein Bild, ein Video oder eine andere Datei abgerufen wird, erhalten die Server des Hosting-Anbieters die technischen Daten, die Ihr Browser automatisch sendet, insbesondere Ihre IP-Adresse, Datum und Uhrzeit der Anfrage, die angeforderte Adresse, den Browsertyp und die Seite, von der Sie kommen, und können diese in Server-Logdateien speichern. Diese Logdateien werden vom Hosting-Anbieter nach seiner eigenen Datenschutzerklärung geführt.
"""),
            ("external", "Von den Seiten geladene externe Dateien", """
Zur Darstellung einer Seite lädt Ihr Browser Dateien von Servern anderer Anbieter. Beim Abruf dieser Dateien werden Ihre IP-Adresse und technische Browserdaten an diese Anbieter übermittelt:

- Google Fonts (fonts.googleapis.com, fonts.gstatic.com; Google): die Schriftarten der Website;
- flagcdn.com: die Flaggenbilder in der Sprachauswahl und in der Länderauswahl für die Telefonnummer im Kontaktformular;
- WordPress mshots (s0.wp.com; Automattic): ein Vorschau-Screenshot eines externen Beispielprojekts, der geladen wird, kurz bevor dieser Teil der Seite angezeigt wird;
- luminous-profiterole.netlify.app (Netlify): die Seite bereitet eine Verbindung zu diesem Server im Voraus vor, damit sich das externe Beispielprojekt schneller öffnet; eine Verbindung kann daher schon beim Laden der Seite aufgebaut werden, noch bevor Sie den Link anklicken.

Jeder Anbieter verarbeitet diese Daten nach seiner eigenen Datenschutzerklärung. Links zu anderen Websites (das Live-Beispielprojekt, WhatsApp, Telegram, GitHub) führen Sie beim Anklicken von dieser Website weg; es gilt dann die Datenschutzerklärung der Zielseite.
"""),
            ("stats", "Besuchsstatistik", """
Während Sie die Live-Website nutzen, sendet die Seite kurze technische Meldungen an eine Webanwendung des Website-Betreibers (Google Apps Script), die sie in einer Google-Sheets-Tabelle speichert und in einem Statistikblatt zusammenfasst. Eine Meldung wird gesendet, wenn eine Seite geöffnet wird, wenn Sie eine andere Sprache ansehen, wenn Sie das Anfrageformular öffnen oder mit dem Ausfüllen beginnen, wenn Sie eine Anfrage senden und wenn Sie die Seite verlassen. Jede Meldung enthält:

- eine zufällige Besuchs-ID, die in Ihrem Browser erzeugt wird und nur gilt, solange der Browser-Tab geöffnet ist;
- die Art des Ereignisses (zum Beispiel Seite geöffnet oder Sprache angesehen) sowie Datum und Uhrzeit;
- die Sprache der Website und die Sprache Ihres Browsers;
- die Adresse der Seite einschließlich eventueller Parameter (etwa der Kampagnen-Tags utm_source, utm_medium und utm_campaign);
- die Adresse der Seite, von der Sie kommen (Referrer);
- Ihre Zeitzone, Ihre Bildschirmgröße, die Geräteart (mobil oder Desktop) und den Browser-Kennungstext (User-Agent).

Das Skript des Betreibers schätzt aus Zeitzone und Sprache ein Land. Es liest oder speichert Ihre IP-Adresse nicht und nutzt keine Geolokalisierung; Google, das die Plattform für das Skript bereitstellt, erhält Ihre IP-Adresse jedoch technisch, wenn sich Ihr Browser damit verbindet. Automatisierte Testbrowser senden keine Meldungen. Kann eine Meldung nicht gesendet werden, funktioniert die Website wie gewohnt.

Detaillierte Zeilen bleiben in der Tabelle, bis die Liste über 1.500 Zeilen wächst; Zeilen, die älter als 45 Tage sind, werden dann zu einer Zusammenfassung verdichtet, die Besuchs-ID, User-Agent, Zeitzone und Seitenadresse nicht mehr enthält, sondern nur: Tag, Ereignis, Website-Sprache, Browsersprache, Geräteart, Quelldomain, Land und eine Anzahl. Der Betreiber kann Zeilen auch von Hand löschen. [[Speicherfristen der Statistik bestätigen oder ändern]]
"""),
            ("video", "Einführungsvideo", """
Das Einführungsvideo ist eine Datei, die auf dem eigenen Hosting dieser Website liegt ({ref:hosting}); es wird nicht von einer Videoplattform geladen. Während das Video läuft, meldet die Seite zusätzlich Ihren Wiedergabefortschritt (Position, gesehene Sekunden, ob das Ende erreicht wurde) zusammen mit der Besuchs-ID an das unter {ref:stats} beschriebene Statistiksystem: wenn Sie das Video starten, pausieren, fortsetzen oder beenden, alle 15 Sekunden während der Wiedergabe und wenn Sie die Seite verlassen.
"""),
            ("form", "Kontaktformular (Anfragen)", """
Das Anfrageformular fragt ab:

- Ihren Namen, Ihre E-Mail-Adresse und eine Nachricht zu Ihrem Projekt (Pflichtangaben);
- eine Telefonnummer mit Ländervorwahl (optional) und, wenn Sie eine angeben, ob die Nummer auch über WhatsApp, Viber oder Telegram erreichbar ist (optional);
- die Sprache der von Ihnen genutzten Seite, die automatisch ergänzt wird.

Zweck: Ihre Anfrage zu beantworten sowie ein mögliches Projekt vorzubereiten und durchzuführen. Wenn Sie das Formular absenden, werden die Daten von Ihrem Browser an die Webanwendung des Website-Betreibers (Google Apps Script) übermittelt und in einer Google-Sheets-Tabelle gespeichert, und zwar eine Zeile pro Anfrage mit einer Anfragenummer und einem Bearbeitungsstatus. Über Gmail werden anschließend eine automatische Bestätigung an die von Ihnen angegebene E-Mail-Adresse und eine Benachrichtigung an den Betreiber gesendet. Wenn sich der Status Ihrer Anfrage ändert, kann der Betreiber Ihnen eine E-Mail über den neuen Status senden, und zwar in der Sprache Ihrer Anfrage.

Schlägt das Senden fehl, zeigt die Website einen Fehler an und bietet einen Link, der Ihr eigenes E-Mail-Programm mit vorbereitetem Text öffnet; wenn Sie ihn nutzen, senden Sie die Nachricht selbst über Ihren eigenen E-Mail-Anbieter, und sie läuft nicht über die Webanwendung.
"""),
            ("storage", "Cookies und Browser-Speicher", """
Der eigene Code der Website setzt keine Cookies und nutzt keinen dauerhaften Browser-Speicher (wie Local Storage). Er verwendet den Sitzungsspeicher Ihres Browsers, der beim Schließen des Tabs gelöscht wird, für zwei Zwecke:

- die zufällige Besuchs-ID der Besuchsstatistik ({ref:stats});
- das Merken, welchen Abschnitt und welche Sprache Sie beim Wechsel in eine andere Sprache angesehen haben, damit sich die Seite an derselben Stelle öffnet.

Anbieter, deren Dateien von den Seiten geladen werden ({ref:external}), sind für ihre eigenen Cookies oder ähnlichen Technologien selbst verantwortlich. [[technisch prüfen, welche Cookies oder ähnlichen Technologien die externen Anbieter verwenden, und entscheiden, ob ein Einwilligungshinweis oder -banner erforderlich ist]]
"""),
            ("demos", "Demo-Websites", """
Die im Bereich Projekte verlinkten Demo-Websites sind Beispiele. Ihre Formulare und Rechner laufen nur in Ihrem Browser; der Code der Demos enthält keine Funktion, die eingegebene Daten irgendwohin sendet. Die Demo-Seiten laden Schriften von Google Fonts (die Kontaktformular-Demo lädt außerdem Flaggenbilder von flagcdn.com), wie unter {ref:external} beschrieben. Die unter {ref:stats} beschriebene Besuchsstatistik enthalten sie nicht.
"""),
            ("recipients", "Empfänger und Dienstleister", """
Ihre Daten können von folgenden Dienstleistern verarbeitet werden:

- Google (Google Apps Script, Google Sheets und Gmail): erhält und speichert die Daten des Kontaktformulars und der Besuchsstatistik; [[vertragsschließende Google-Gesellschaft bestätigen und klären, ob ein Auftragsverarbeitungsvertrag besteht]]
- GitHub, Inc.: Hosting der Website;
- die unter {ref:external} aufgeführten Anbieter externer Dateien.

Der Code der Website gibt keine Daten an weitere Empfänger weiter. [[bestätigen, ob Daten nach Vereinbarung eines Projekts an weitere Empfänger weitergegeben werden, zum Beispiel Buchhalter, Steuerberater oder Zahlungsdienstleister]]
"""),
            ("transfers", "Übermittlung in andere Länder", """
Einige der oben genannten Anbieter haben ihren Sitz in den USA oder können Daten in Ländern außerhalb des Europäischen Wirtschaftsraums verarbeiten. [[die für solche Übermittlungen genutzten Garantien beschreiben, zum Beispiel einen Angemessenheitsbeschluss oder Standardvertragsklauseln; rechtliche Prüfung erforderlich]]
"""),
            ("bases", "Rechtsgrundlage und Speicherdauer", """
Rechtsgrundlage und Speicherdauer je Zweck:

- Technische Bereitstellung der Website (Hosting, externe Dateien): [[Rechtsgrundlage]]; Speicherdauer: richtet sich nach dem jeweiligen Anbieter.
- Besuchsstatistik und Wiedergabefortschritt des Videos: [[Rechtsgrundlage]]; Speicherdauer: siehe {ref:stats}.
- Kontaktformular und Korrespondenz: [[Rechtsgrundlage]]; Speicherdauer: [[wie lange Anfragen und Korrespondenz aufbewahrt werden]].
- Status-E-Mails zu einer Anfrage: [[Rechtsgrundlage]]; Speicherdauer: [[wie lange die Statusdaten aufbewahrt werden]].
"""),
            ("rights", "Ihre Rechte", """
Je nach dem für Sie geltenden Recht (für Besucher in der Europäischen Union und im Europäischen Wirtschaftsraum insbesondere die Datenschutz-Grundverordnung, DSGVO) können Ihnen folgende Rechte zustehen:

- Auskunft über Ihre personenbezogenen Daten und Zugang zu ihnen;
- Berichtigung unrichtiger Daten;
- Löschung Ihrer Daten;
- Einschränkung der Verarbeitung;
- Datenübertragbarkeit;
- Widerspruch gegen die Verarbeitung;
- Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft;
- Beschwerde bei einer Datenschutz-Aufsichtsbehörde.

Zur Ausübung dieser Rechte wenden Sie sich an die unter {ref:controller} genannte Stelle. Zuständige Aufsichtsbehörde: [[Name und Kontaktdaten der zuständigen Aufsichtsbehörde]].
"""),
            ("changes", "Änderungen dieser Erklärung", """
Diese Datenschutzerklärung kann aktualisiert werden, zum Beispiel wenn sich die Website oder die genutzten Dienste ändern. Maßgeblich ist die auf dieser Seite veröffentlichte Fassung; das Datum der letzten Aktualisierung steht oben.
"""),
        ],
    },
    "impressum": {
        "title": "Impressum",
        "description": "Anbieterangaben zur Website WEBWORKS.",
        "sections": [
            ("provider", "Anbieter dieser Website", """
- Name: [[vollständiger Name oder Firmenname]]
- Rechtsform: [[Rechtsform, falls der Anbieter ein Unternehmen ist]]
- Vertretungsberechtigte Person: [[Name des Inhabers oder der vertretungsberechtigten Person]]
"""),
            ("address", "Anschrift", """
[[Postanschrift, unter der der Anbieter erreichbar ist]]
"""),
            ("contact", "Kontakt", """
- E-Mail: [[E-Mail-Adresse]]
- Telefon: [[Telefonnummer, falls erforderlich oder gewünscht]]

Sie können auch das Anfrageformular der Website nutzen.
"""),
            ("register", "Registereinträge und steuerliche Angaben", """
- Handels- oder Unternehmensregister und Registernummer: [[falls zutreffend]]
- Umsatzsteuer-Identifikationsnummer: [[falls zutreffend]]
- Steuernummer oder nationale Unternehmenskennnummer: [[falls zutreffend]]
"""),
            ("content", "Verantwortlich für den Inhalt", """
[[Name und Anschrift der für den Inhalt verantwortlichen Person, falls eine solche Angabe erforderlich ist]]
"""),
            ("authority", "Aufsichtsbehörde und berufsrechtliche Regelungen", """
[[falls die Tätigkeit einer Zulassung, Aufsicht oder berufsrechtlichen Regelung unterliegt: die Behörde, die Berufsbezeichnung und die geltenden Regelungen; andernfalls diesen Abschnitt entfernen]]
"""),
            ("disputes", "Verbraucherstreitbeilegung", """
[[Erklärung zur Teilnahme an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle, falls zutreffend]]
"""),
            ("data", "Datenschutz", """
Informationen zur Verarbeitung personenbezogener Daten finden Sie in der {privacy}.
"""),
        ],
    },
}

# =====================================================================================================  FRENCH
LEGAL["fr"] = {
    "ui": {"back": "← Retour au site", "updated": "Dernière mise à jour :", "date_hint": "date de la dernière mise à jour"},
    "privacy": {
        "title": "Politique de confidentialité",
        "description": "Comment le site WEBWORKS traite les données personnelles : hébergement, statistiques de visite, vidéo de présentation et formulaire de demande.",
        "sections": [
            ("controller", "Qui est responsable de ce site", """
Le responsable du traitement des données personnelles sur ce site est :

- Nom : [[nom complet ou raison sociale]]
- Adresse : [[adresse postale]]
- E-mail : [[adresse e-mail pour les questions de protection des données]]
- Téléphone (facultatif) : [[numéro de téléphone, si vous souhaitez en indiquer un]]

Les coordonnées complètes de l'éditeur figurent dans les {impressum}.
"""),
            ("overview", "Aperçu", """
Ce site présente un service de développement web et de solutions pour les entreprises. Des données personnelles peuvent être traitées dans les situations suivantes, décrites en détail ci-dessous :

- à l'ouverture d'une page ({ref:hosting} et {ref:external}) ;
- pendant votre utilisation du site : statistiques de visite ({ref:stats}) et, si vous lancez la vidéo de présentation, votre progression de lecture ({ref:video}) ;
- lorsque vous envoyez une demande par le formulaire de contact ({ref:form}).

La section {ref:storage} explique ce que le site enregistre dans votre navigateur.
"""),
            ("hosting", "Hébergement", """
Le site est hébergé sur GitHub Pages, un service de GitHub, Inc. (États-Unis). [[confirmer l'hébergeur et son entité juridique ; mettre à jour cette section si le site change d'hébergeur ou de domaine]]

Lorsqu'une page, une image, une vidéo ou un autre fichier est demandé, les serveurs de l'hébergeur reçoivent les données techniques que votre navigateur envoie automatiquement, notamment votre adresse IP, la date et l'heure de la requête, l'adresse demandée, le type de navigateur et la page d'où vous venez, et peuvent les consigner dans des journaux de serveur. Ces journaux sont tenus par l'hébergeur selon sa propre politique de confidentialité.
"""),
            ("external", "Fichiers externes chargés par les pages", """
Pour afficher une page, votre navigateur charge des fichiers depuis les serveurs d'autres prestataires. Lors de la demande de ces fichiers, votre adresse IP et des données techniques du navigateur sont transmises à ces prestataires :

- Google Fonts (fonts.googleapis.com, fonts.gstatic.com ; Google) : les polices du site ;
- flagcdn.com : les images de drapeaux du sélecteur de langue et du sélecteur d'indicatif du formulaire de contact ;
- WordPress mshots (s0.wp.com ; Automattic) : une capture d'écran d'aperçu d'un projet d'exemple externe, chargée juste avant l'affichage de cette partie de la page ;
- luminous-profiterole.netlify.app (Netlify) : la page prépare à l'avance une connexion à ce serveur pour que le projet d'exemple externe s'ouvre plus vite ; une connexion peut donc être établie dès le chargement de la page, avant que vous ne cliquiez sur le lien.

Chaque prestataire traite ces données selon sa propre politique de confidentialité. Les liens vers d'autres sites (le projet d'exemple en ligne, WhatsApp, Telegram, GitHub) vous font quitter ce site lorsque vous cliquez dessus ; la politique de confidentialité du site de destination s'applique alors.
"""),
            ("stats", "Statistiques de visite", """
Pendant que vous utilisez le site en ligne, la page envoie de courts rapports techniques à une application web de l'exploitant du site (Google Apps Script), qui les enregistre dans une feuille de calcul Google Sheets et les résume dans une feuille de statistiques. Un rapport est envoyé à l'ouverture d'une page, lorsque vous consultez une autre langue, lorsque vous ouvrez le formulaire de demande ou commencez à le remplir, lorsque vous envoyez une demande et lorsque vous quittez la page. Chaque rapport contient :

- un identifiant de visite aléatoire créé dans votre navigateur et valable uniquement tant que l'onglet reste ouvert ;
- le type d'événement (par exemple page ouverte ou langue consultée) ainsi que la date et l'heure ;
- la langue du site et la langue de votre navigateur ;
- l'adresse de la page, y compris les éventuels paramètres (comme les balises de campagne utm_source, utm_medium et utm_campaign) ;
- l'adresse de la page d'où vous venez (référent) ;
- votre fuseau horaire, la taille de votre écran, le type d'appareil (mobile ou ordinateur) et le texte d'identification du navigateur (user agent).

Le script de l'exploitant estime un pays à partir de votre fuseau horaire et de votre langue. Il ne lit ni ne conserve votre adresse IP et n'utilise pas la géolocalisation ; toutefois, Google, qui fournit la plateforme du script, reçoit techniquement votre adresse IP lorsque votre navigateur s'y connecte. Les navigateurs de test automatisés n'envoient aucun rapport. Si un rapport ne peut pas être envoyé, le site fonctionne normalement.

Les lignes détaillées restent dans la feuille jusqu'à ce que la liste dépasse 1 500 lignes ; les lignes de plus de 45 jours sont alors regroupées dans un récapitulatif qui ne contient plus l'identifiant de visite, le user agent, le fuseau horaire ni l'adresse de la page, mais seulement : le jour, l'événement, la langue du site, la langue du navigateur, le type d'appareil, le domaine d'origine, le pays et un nombre. L'exploitant peut aussi supprimer des lignes à la main. [[confirmer ou modifier les durées de conservation des statistiques]]
"""),
            ("video", "Vidéo de présentation", """
La vidéo de présentation est un fichier stocké sur l'hébergement propre de ce site ({ref:hosting}) ; elle n'est pas chargée depuis une plateforme vidéo. Pendant la lecture, la page signale en outre votre progression (position, secondes regardées, fin atteinte ou non) au système de statistiques décrit dans {ref:stats}, avec l'identifiant de visite : lorsque vous démarrez, mettez en pause, reprenez ou terminez la vidéo, toutes les 15 secondes pendant la lecture et lorsque vous quittez la page.
"""),
            ("form", "Formulaire de contact (demandes)", """
Le formulaire de demande vous demande :

- votre nom, votre adresse e-mail et un message décrivant votre projet (obligatoires) ;
- un numéro de téléphone avec indicatif du pays (facultatif) et, si vous en indiquez un, si ce numéro est aussi joignable par WhatsApp, Viber ou Telegram (facultatif) ;
- la langue de la page que vous utilisez, ajoutée automatiquement.

Finalité : répondre à votre demande, puis préparer et réaliser un éventuel projet. Lorsque vous envoyez le formulaire, les données sont transmises de votre navigateur à l'application web de l'exploitant du site (Google Apps Script) et enregistrées dans une feuille Google Sheets, à raison d'une ligne par demande, avec un numéro de demande et un statut de traitement. Gmail sert ensuite à envoyer une confirmation automatique à l'adresse e-mail saisie et une notification à l'exploitant. Lorsque le statut de votre demande change, l'exploitant peut vous envoyer un e-mail sur le nouveau statut, dans la langue de votre demande.

Si l'envoi échoue, le site affiche une erreur et propose un lien qui ouvre votre propre messagerie avec le texte préparé ; si vous l'utilisez, le message est envoyé par vous-même via votre propre fournisseur de messagerie et ne passe pas par l'application web.
"""),
            ("storage", "Cookies et stockage du navigateur", """
Le code propre du site ne dépose pas de cookies et n'utilise pas de stockage persistant du navigateur (comme le stockage local). Il utilise le stockage de session de votre navigateur, effacé à la fermeture de l'onglet, à deux fins :

- l'identifiant de visite aléatoire des statistiques de visite ({ref:stats}) ;
- mémoriser la section et la langue que vous consultiez lorsque vous changez de langue, afin que la page s'ouvre au même endroit.

Les prestataires dont les fichiers sont chargés par les pages ({ref:external}) sont responsables de leurs propres cookies ou technologies similaires. [[vérifier techniquement quels cookies ou technologies similaires les prestataires externes utilisent, et décider si un avis ou un bandeau de consentement est nécessaire]]
"""),
            ("demos", "Sites de démonstration", """
Les sites de démonstration liés dans la section Projets sont des exemples. Leurs formulaires et calculateurs fonctionnent uniquement dans votre navigateur ; le code des démos ne contient aucune fonction qui envoie les données saisies où que ce soit. Les pages de démonstration chargent des polices depuis Google Fonts (la démo du formulaire de contact charge aussi des images de drapeaux depuis flagcdn.com), comme décrit dans {ref:external}. Elles ne contiennent pas les statistiques de visite décrites dans {ref:stats}.
"""),
            ("recipients", "Destinataires et prestataires", """
Vos données peuvent être traitées par les prestataires suivants :

- Google (Google Apps Script, Google Sheets et Gmail) : reçoit et conserve les données du formulaire de contact et des statistiques de visite ; [[confirmer l'entité Google contractante et l'existence d'un accord de traitement des données]]
- GitHub, Inc. : hébergement du site ;
- les prestataires de fichiers externes indiqués dans {ref:external}.

Le code du site ne transmet pas de données à d'autres destinataires. [[confirmer si des données sont transmises à d'autres destinataires, par exemple comptables, conseillers fiscaux ou prestataires de paiement, une fois un projet convenu]]
"""),
            ("transfers", "Transferts vers d'autres pays", """
Certains des prestataires cités ci-dessus sont établis aux États-Unis ou peuvent traiter des données dans des pays situés en dehors de l'Espace économique européen. [[décrire les garanties utilisées pour ces transferts, par exemple une décision d'adéquation ou des clauses contractuelles types ; nécessite une vérification juridique]]
"""),
            ("bases", "Base juridique et durée de conservation", """
Base juridique et durée de conservation selon la finalité :

- Mise à disposition technique du site (hébergement, fichiers externes) : [[base juridique]] ; durée de conservation : définie par le prestataire concerné.
- Statistiques de visite et progression de lecture de la vidéo : [[base juridique]] ; durée de conservation : voir {ref:stats}.
- Formulaire de contact et correspondance : [[base juridique]] ; durée de conservation : [[durée de conservation des demandes et de la correspondance]].
- E-mails de statut d'une demande : [[base juridique]] ; durée de conservation : [[durée de conservation des données de statut]].
"""),
            ("rights", "Vos droits", """
Selon la loi qui vous est applicable (pour les visiteurs de l'Union européenne et de l'Espace économique européen, notamment le Règlement général sur la protection des données, RGPD), vous pouvez avoir le droit :

- d'être informé de vos données personnelles et d'y accéder ;
- de faire rectifier des données inexactes ;
- de faire effacer vos données ;
- d'obtenir la limitation du traitement ;
- à la portabilité des données ;
- de vous opposer au traitement ;
- de retirer un consentement donné, avec effet pour l'avenir ;
- d'introduire une réclamation auprès d'une autorité de contrôle de la protection des données.

Pour exercer ces droits, adressez-vous à l'entité indiquée dans {ref:controller}. Autorité de contrôle compétente : [[nom et coordonnées de l'autorité de contrôle compétente]].
"""),
            ("changes", "Modifications de cette politique", """
Cette politique de confidentialité peut être mise à jour, par exemple lorsque le site ou les services qu'il utilise changent. La version en vigueur est celle publiée sur cette page ; la date de la dernière mise à jour figure en haut.
"""),
        ],
    },
    "impressum": {
        "title": "Mentions légales (Impressum)",
        "description": "Informations sur l'éditeur du site WEBWORKS.",
        "sections": [
            ("provider", "Éditeur de ce site", """
- Nom : [[nom complet ou raison sociale]]
- Forme juridique : [[forme juridique, si l'éditeur est une entreprise]]
- Représentant légal : [[nom du propriétaire ou du représentant légal]]
"""),
            ("address", "Adresse", """
[[adresse postale à laquelle l'éditeur peut être joint]]
"""),
            ("contact", "Contact", """
- E-mail : [[adresse e-mail]]
- Téléphone : [[numéro de téléphone, si requis ou souhaité]]

Vous pouvez aussi utiliser le formulaire de demande du site.
"""),
            ("register", "Inscriptions aux registres et informations fiscales", """
- Registre du commerce ou des sociétés et numéro d'immatriculation : [[le cas échéant]]
- Numéro d'identification à la TVA : [[le cas échéant]]
- Numéro fiscal ou numéro national d'identification de l'entreprise : [[le cas échéant]]
"""),
            ("content", "Responsable du contenu", """
[[nom et adresse de la personne responsable du contenu, si cette mention est requise]]
"""),
            ("authority", "Autorité de contrôle et règles professionnelles", """
[[si l'activité est soumise à autorisation, à contrôle ou à des règles professionnelles : l'autorité, le titre professionnel et les règles applicables ; sinon supprimer cette section]]
"""),
            ("disputes", "Règlement extrajudiciaire des litiges de consommation", """
[[déclaration sur la participation à des procédures de règlement des litiges devant un organisme de médiation de la consommation, le cas échéant]]
"""),
            ("data", "Protection des données", """
Les informations sur le traitement des données personnelles figurent dans la {privacy}.
"""),
        ],
    },
}
