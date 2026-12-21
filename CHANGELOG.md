# Changelog

Versionen nach [Semantic Versioning 2.0.0](https://semver.org/lang/de/). Die Quelle der Version ist
`package.json`; `test/version.test.mjs` hält `package-lock.json`, die oberste Überschrift hier und die
Anzeige auf der Über-Seite gleich. Jeder ausgelieferte Stand bekommt nach dem Deploy das Tag
`v<version>` auf dem ausgelieferten Commit. Die Einzelheiten jedes Schritts stehen in `STATUS.md`.

## 1.6.9 (2026-12-21)

- Befunde aus GitHub Code Scanning behoben. Ein echter Fehler: Auf der Inselwelt wurde `<` in den eingebetteten Daten nicht maskiert. Dazu
  vollständiges Entfernen von Tags und Kommentaren und vollständiges Maskieren für reguläre Ausdrücke in den Werkzeugen und Tests.

## 1.6.8 (2026-12-09)

- Das Repository ist öffentlich (https://github.com/konradvoelkel/assess). Über und Impressum verlinken den Quellcode (AGPL-3.0, Inhalte CC BY-SA 4.0),
  Über nennt, wo Issues willkommen sind. Die Datenschutzerklärung sagt ausdrücklich, dass die Links zu Wikipedia und GitHub erst beim Anklicken
  die Website verlassen.

## 1.6.7 (2026-12-09)

- `robots.txt` nennt ein Content-Signal: `search=yes, ai-input=yes, ai-train=yes`. Suche, Antworten von KI-Diensten und Training sind erwünscht.
  Das ist nur eine Willenserklärung (keine Sperre), und die Lizenzen (Inhalte CC BY-SA 4.0, Code AGPL-3.0) bleiben unberührt.

## 1.6.6 (2026-12-09)

- `favicon.ico` (16, 32, 48 px) und `apple-touch-icon.png` (180 px) unter ihren Standardadressen, aus dem Logo gezeichnet
  (`tools/favicon.mjs`), und in allen Seiten verlinkt. Crawler und Geräte ohne SVG-Favicon fragten bisher ins Leere (404).
- `llms.txt` im Wurzelverzeichnis, beim Bau aus den Seitendaten erzeugt (`tools/llms.mjs`): Name, Zusammenfassung, Kurs, Karten und alle Kapitel
  mit Beschreibung, dazu Über, Impressum und Datenschutz.

## 1.6.5 (2026-12-09)

- Fehler aus 1.6.4: Die KaTeX-Stile wurden zusätzlich ein zweites Mal ohne Version geladen, weil der Chat den Link mit `?v=` nicht
  erkannte. Er erkennt ihn jetzt und gibt die Version des Skripts an den nachgeladenen Link weiter.

## 1.6.4 (2026-12-09)

Weitere Punkte des SEO-Audits vom 2026-12-09:

- Metadaten: Titel der Kapitelseiten höchstens 60 Zeichen (erste passende von „X: Übungsfragen und Quiz (EiDL)“, „X: Quiz (EiDL)“,
  „X (EiDL)“), Beschreibungen höchstens 155 Zeichen mit den Themen des Kapitels statt eines überall gleichen Schlusses; ein Bau-Check
  bricht bei längeren Titeln oder Beschreibungen irgendeiner Seite ab.
- Über: du statt Sie, Konzeptzahl aus dem Graphen (230 statt „gut 200“), ein Abschnitt „Wer dahintersteht“ mit Link zu
  konradvoelkel.com, einheitlich beschriebener Prüfweg, Stand mit Datum, ein Satz zur Lizenz.
- Tippflächen: Links, Knöpfe und das „?“ haben etwa 44 px große Tippflächen (Kopfzeile, Fußzeile, Kartenknöpfe, Kapitelliste),
  ohne dass sich das Bild ändert.
- Strukturdaten: Brotkrumen auf der Kursseite, Seitenknoten (WebPage, AboutPage) mit Brotkrumen für Über, Impressum, Datenschutz und
  beide Karten, Kursknoten auf den Kapitelseiten, Autor mit Beruf und Profilen (ORCID, Wikidata, GND, GitHub) wie auf konradvoelkel.com.
- Caching: Skripte, Stile und Karten-Symbole tragen `?v=<Hash des Inhalts>` in jedem Link (`tools/versionen.mjs`); der Server liefert sie
  damit unveränderlich aus (Serverkonfiguration, außerhalb dieses Repos). Wiederholte Besuche holen sie nicht mehr bei jeder Seite neu.

## 1.6.3 (2026-12-09)

Folgen des SEO-Audits vom 2026-12-09 (die drei hohen Punkte):

- Startseite: Titel „Übungsfragen zu Vorlesungen: Quiz mit Erklärung | assess“ (56 Zeichen), H1 „Übungsfragen zu Vorlesungsskripten“,
  der Markenname steht in der Unterzeile. Vorher führte „Multiple-Choice Assessment-Center“ in der Suche auf Personalauswahl.
- Kapitelseiten: ein eingeklappter, statischer Block „Worum es in diesem Kapitel geht und was dazugehört“ mit dem Lernziel jedes
  Konzepts und den Kapiteln davor und danach (als Links); dazu ein Hinweis ohne JavaScript. Statt rund 70 stehen nun rund 500 Wörter im
  HTML, ohne eine Frage zu verraten. Die Kapitelüberschriften der Simpel-Karte verlinken auf die Kapitelseiten.
- Daten des Chats: `data.<lang>.json` ist nur noch der Index (70 KB statt 534 KB gzip, 0,7 MB statt 8,3 MB roh); die Texte der
  Fragen liegen je Kapitel in `fragen/<kapitel>.<lang>.json`. Der Chat lädt die Kapitel seiner Runde parallel vor und holt ein
  Kapitel, in das die Diagnose absteigt, vor der Frage.

## 1.6.2 (2026-12-09)

- Lizenz: der Code steht unter der GNU Affero General Public License 3.0 oder später (vorher MIT; das Repo war nie
  öffentlich), die Inhalte weiter unter CC BY-SA 4.0. Neue `README.md`. Die ausgelieferte Seite enthält jetzt den
  Lizenztext von KaTeX (`assets/katex/LICENSE`). Skriptpfade und Verweise auf interne Ablagen sind aus dem Repo genommen
  (`courses/<kurs>/quellen.local.yml`, gitignoriert).

## 1.6.1 (2026-12-09)

- Die mathematischen Grundlagen nennen als Quelle jetzt Artikel der deutschen Wikipedia statt eines Hochschulskripts, dessen
  PDF nicht verbreitet werden darf. Jede Erklärung verlinkt Artikel und Abschnitt („Nachlesen: Wikipedia, „Urbild
  (Mathematik)“, Abschnitt „Definition““); Wortlaut wird nicht übernommen. Schreibweisen folgen der Wikipedia (⊆ für
  Teilmenge, ℝ^{m×n} für Matrizen, Basiswechselmatrix statt Übergangsmatrix); die Antworten bleiben, wie sie waren.
- Im Format: Werke der Art `wikipedia` neben PDF-Werken (`docs/CONTENT_FORMAT.md`); `quelle.artikel` und `quelle.abschnitt`.

## 1.6.0 (2026-12-09)

- Knopf „Teilen“ auf der Karte der Inhalte. Der Dialog zeigt einen Text mit Link (änderbar) und leitet ihn auf Klick an
  die Teilen-Funktion des Geräts (Web Share, auf dem Handy auch mit Bild) oder kopiert ihn. Ohne Haken steht kein Stand im
  Text. Mit dem Haken „Meinen Stand mitteilen“ nennt er die Prozentzahl, und der Browser zeichnet ein Plakat im Hochformat
  (Beitrag 1080 × 1350 oder Story 1080 × 1920, für Instagram und Facebook) mit dem Link im Bild: Titel, Ausschnitt der echten Karte mit Häusern, Schiffen und
  Dekor (die Inseln, auf denen schon etwas hell ist) oder wahlweise Fortschrittsbalken je Insel, große Prozentzahl, Link.
  Alles im Browser: kein Server, kein Zähler, keine Kennung im Link. Wunder und Schatzinsel bleiben aus dem Bild.
  Datenschutzerklärung um „Teilen“ ergänzt.

## 1.5.4 (2026-12-04)

- Eigenes Vorschaubild für die Karte der Inhalte: ein Ausschnitt der Inselwelt, ganz ausgemalt, mit einer Tafel
  „Karte der Inhalte · Einführung in Deep Learning · Kapitel als Städte, Konzepte als Häuser“. Wer `eidl/karte/` teilt,
  sieht jetzt die Inseln statt des allgemeinen Kursbilds. Gezeichnet aus denselben Daten und Symbolen wie die Seite.

## 1.5.3 (2026-12-04)

- Karte der Inhalte: die Liste aller Kapitel und Konzepte steht wieder fest in der Seite. Seit 1.5.0 baute sie erst
  das Skript, und weil die Inselwelt ein Bild ist, stand unter `eidl/karte/` für Suchmaschinen kein einziges Konzept
  mehr (vorher alle 230). Ohne JavaScript verweist die Seite jetzt auf die Ansicht „Simpel“, statt eine Liste zu
  versprechen, die es dann nicht gab. Kürzere Beschreibung für Suchergebnisse.

## 1.5.2 (2026-12-04)

- Über: ein großer Knopf „Ausprobieren“ (ohne Anmeldung) vor dem ersten Abschnitt führt zur Startseite. Wer über eine
  Suche auf dieser Seite landete, fand bisher keinen klaren Weg zum Chat.

## 1.5.1 (2026-12-04)

- Chat: die Auswertung endet mit einem Tipp zur Karte der Inhalte und einem Knopf dorthin (neuer Tab, der Verlauf
  bleibt). Wer den Fortschritt merkt, liest, dass er sich dort ausmalt; sonst, dass es dafür „Auf diesem Gerät
  merken“ braucht. Im Kopf steht auf breiten Schirmen neben dem Kartensymbol das Wort „Karte“.
- Chat am Desktop: neben der Chatspalte Wellen in der Kursfarbe wie auf der Karte statt leerer Fläche; im
  Dunkelmodus ist der Rand nicht mehr fast schwarz, sondern ein helleres Lila.

## 1.5.0 (2026-12-04)

- Die Inselwelt ist jetzt die Karte der Inhalte unter `eidl/karte/`; die Vorschau unter `eidl/inselkarte/` entfällt.
  Die bisherige Karte bleibt als Ansicht „Simpel“ unter `eidl/karte/simpel/`. Ein Schalter Simpel | Schön | Schnucklig
  auf beiden Seiten wechselt zwischen ihnen, ein gewähltes Konzept bleibt dabei gewählt. „Schön“ ist die Inselwelt
  ohne Deko und Bewegung (bisher „Schlicht“), „Schnucklig“ zeigt alles. Beide Seiten stehen in der Sitemap.
- Der Hinweis steht auf beiden Karten oben, damit er die Knöpfe nicht verdeckt; die Tafel endet über den Knöpfen.
- `karte` in `course.yml` ist Pflicht.

## 1.4.2 (2026-12-04)

- Inselkarte auf dem Handy: die Karte springt nicht mehr. Nach dem Zoomen mit zwei Fingern zog der verbliebene Finger
  die Karte von der alten Lage aus weiter; doppeltes Antippen zoomte zusätzlich zum Öffnen der Tafel; ein laufender
  Flug überschrieb den Finger. Zoomen mit zwei Fingern hält jetzt den Punkt zwischen den Fingern fest.
- Knopf „Hilfe“ mit einem Dialog, der Karte, Bewegen, Auswählen, Tafel, Fenster, Wege, Speicher und Tasten erklärt.

## 1.4.1 (2026-12-04)

- Inselkarte auf dem Handy: Antippen wählt wieder aus. In 1.4.0 vergaß die Karte das erste Antippen sofort wieder,
  sodass sich auf Touch-Geräten nichts öffnen ließ. Jetzt rahmt das erste Antippen die Stadt ein, das zweite öffnet
  die Tafel (auch wenn der Finger etwas verrutscht); Antippen von freiem Inselland zoomt auf die Insel.

## 1.4.0 (2026-12-04)

- Wissenskarte, Phasen 3 bis 5 (DEVELOPMENT_PLAN §3.4): die Inselkarte als Vorschau unter `eidl/inselkarte/`,
  unverlinkt und mit noindex; die bisherige Karte bleibt Standard. Eine Inselwelt, die sich mit dem gemerkten
  Fortschritt von der Bleistiftskizze zur Farbe ausmalt: Häuser mit einem Fenster je Frage, Wahrzeichen, die sich
  zeigen, Tafeln zu Kapitel und Konzept, Bezüge als Wege über Gleise, Brücken und Schiffsrouten mit kleinen
  Fahrzeugen, eine Liste aller Kapitel und Konzepte, schlichte oder schnucklige Ansicht.

## 1.3.0 (2026-12-04)

- Wissenskarte, Phase 2 (DEVELOPMENT_PLAN §3.4): alle Symbole der künftigen Inselkarte aus Code
  (`tools/karte-symbole/`): 40 Wahrzeichen, 27 Wohnhäuser mit Fensterplätzen, 25 Dekor-Symbole, die
  Kontinent-Wunder, Schatzinsel und Bauplatz, jedes auch als Bleistiftskizze. Der Bau schreibt sie als Sprite
  und Manifest nach `assets/` (27 KB komprimiert). Sichtbar ändert sich weiterhin nichts.

## 1.2.0 (2026-12-04)

- Wissenskarte, Phase 1 (DEVELOPMENT_PLAN §3.4): Die Kapitel liegen jetzt in `course.yml` auf drei
  Kontinenten und neun Inseln, jedes mit einem Wahrzeichen; der Check prüft das. Der Bau rechnet daraus das
  Layout der künftigen Inselkarte (`tools/karte-layout.mjs`) und schreibt `eidl/karte.de.json`: Städte, Häuser,
  Gleise, Brücken und Schiffsrouten, Plätze und Dekor, rund 47 KB komprimiert. Die bisherige Karte bleibt,
  sichtbar ändert sich nichts.

## 1.1.5 (2026-11-30)

- Über-Seite: Der Satz zu alten Klausuren fällt weg. Sonst nur Aufräumen vor dem Öffentlichmachen des Repos
  (Quellenpfade mit `~` statt festem Pfad, Klausurverweise aus den Dokumenten).

## 1.1.4 (2026-11-27)

- Vier neue Fragen: je eine der Stufe 3 zu den Anwendungen der Destillation (wie SDXL Turbo den Schüler
  misst), zu Element und Teilmenge bei Potenzmengen und zu Komposition mit Umkehrfunktion; dazu eine zu
  Google Colab. Damit hat jedes Konzept eine Frage der Stufe 3.

## 1.1.3 (2026-11-27)

- Behoben: Wer die Voraussetzungen eines Levels oder Kapitels in einer früheren Runde verfehlt hatte, kam
  dort nicht weiter. Die Seite sagte „Was noch offen ist, hängt an Voraussetzungen, die noch nicht sitzen“
  und bot nur „von vorn“ oder ein anderes Level an; am echten Kurs traf das 33 Kapitelseiten. Jetzt fragt
  die Runde zuerst diese Grundlagen, mit leichten Fragen und einer Hinweiszeile im Chat. Wer sie inzwischen
  kann, kommt danach zurück ins Kapitel (eine richtige Antwort je Grundlage reicht); wer nicht, sieht sie in
  der Auswertung, und die nächste Runde gibt ihnen wieder eine Chance.
- Behoben: Die Auswertung nennt nichts mehr als Lücke, was in dieser Runde nur richtig beantwortet wurde.

## 1.1.2 (2026-11-26)

- Behoben: Nach einer Runde, in der alles sitzt, hieß es „Eine weitere Runde hätte nichts mehr zu fragen“,
  obwohl die meisten Fragen des Levels oder Kapitels nie drangekommen waren (die Einschätzung braucht je
  Konzept nur ein, zwei Fragen). Jetzt nennt die Meldung die Zahl der Fragen, die man noch nicht hatte, und
  „Weiter üben“ stellt genau diese, auch zu dem, was schon sitzt. Erst wenn keine neue mehr übrig ist,
  gibt es „Von vorn“.

## 1.1.1 (2026-11-26)

- Behoben: Wer ein Level ganz richtig durchgespielt hatte, bekam „Noch eine Runde“ angeboten; die endete
  sofort ohne Frage in „Noch keine Frage beantwortet. Bis zum nächsten Mal!“ und bot dasselbe Menü wieder an.
  Jetzt sagt die Seite nach der Auswertung, dass alles in diesem Level sitzt, und bietet statt „Noch eine
  Runde“ das nächste Level, ein anderes und „von vorn, ohne frühere Antworten“ an. Wählt man ein Level, in
  dem schon alles sitzt, beginnt keine leere Runde. Hängt alles Offene an Voraussetzungen, die nicht
  sitzen, sagt die Seite das.
- Neuer Integrationstest: das erste Level am echten Kurs, über mehrere Runden und Seeds durchgespielt.

## 1.1.0 (2026-11-26)

- Neues Level „Mathematische Grundlagen“ vor den Vorkenntnissen: Kapitel `mathe-grundlagen`
  (`/eidl/mathe-grundlagen/`) mit 7 Konzepten und 30 Fragen (Bild und Urbild, Element und Teilmenge,
  Matrixformate, Komposition und Umkehrfunktion, Quantoren und Verneinung, Summen und Indexverschiebung,
  Rechnen mit Matrizen als Ganzem, Basiswechsel und Eigenbasis). Quelle ist das Skript „Mathematik für
  Informatik“ von Andreas Rätz und Nadja Valentin; die Seite nennt es vorerst nicht.
- Schalter je Quelle ohne HTML-Fassung, `sichtbar: versteckt | angezeigt | verlinkt` in `course.yml`:
  versteckt nennt das Werk nirgends (der Bau prüft das an jeder Textdatei), angezeigt nennt die Fundstelle
  als Text (Abschnitt, Seite, Stichwort) in Rückmeldung, Karte, Kapitel- und Review-Seite, verlinkt dazu mit
  Link auf die PDF-Seite. Impressum und Über passen sich an.
- Impressum: die Lizenz CC BY-SA 4.0 gilt für alle Fragen, Antworten und Erklärungen der Seite, nicht nur
  für die aus dem EiDL-Skript.
- Fundstellen im MafIn-Skript stehen semantisch im Inhalt (Abschnittstitel und Stichwort), Nummern und Seiten
  leitet `tools/werkstellen.mjs` aus dem PDF ab; eine neue Fassung des Skripts braucht nur einen Lauf des
  Werkzeugs. Der Check verlangt jede Fundstelle aufgelöst.
- Anschluss an den Graphen: Skalarprodukt, Hadamard-Produkt, Ableitungsregeln, Zufallsvariable und PCA setzen
  jetzt Konzepte der Grundlagen voraus; die Diagnose kann bei Lücken in den Vorkenntnissen bis dorthin
  absteigen.
- Check: Optionen, die sich nur in Mengenklammern unterscheiden ($4$ gegen $\{4\}$), gelten nicht mehr als
  gleich.

## 1.0.0 (2026-11-25)

Ende der Vorschau: assess ist öffentlich.

- Kein `noindex` mehr, kein Vorschau-Banner; `robots.txt` erlaubt alles und nennt die neue `sitemap.xml`
  (43 Adressen: Start, Kurs, Kapitelseiten, Karte, Über).
- Die Review-Seite mit allen Fragen und Lösungen bleibt erreichbar, ist aber nirgends verlinkt, steht nicht
  in der Sitemap und trägt `noindex`. Der Bau prüft das und bricht sonst ab.

## 0.13.0-alpha (2026-11-23)

Die restlichen Befunde aus Modern Web Guidance, die Konrad am 2026-11-23 freigegeben hat, dazu die
Browserpolitik und die Vorbereitung der Links aus dem Skript:

- Karte: Jedes Kapitel steht im HTML als Abschnitt mit seiner Überschrift und der Liste seiner Konzepte
  (vorher alle Überschriften, dann alle 222 Karten). Ein Screenreader hört „Überschrift, Liste mit 8
  Einträgen“ je Kapitel; der getönte Kasten ist eine eigene, stumme Schicht unter den Kanten.
- Karte beim Ziehen: Die Lage der Karte wird nur beim Start und bei einer Größenänderung gemessen, die
  Welt höchstens einmal je Frame verschoben, die Wellen direkt statt über Variablen auf dem Vorfahren der
  ganzen Welt. In Chrome (headless) sinkt die Stilberechnung beim Ziehen von 35–54 ms auf unter 1 ms je
  Bewegung.
- Ränder der Planken (Antwortknöpfe, Karten, Tafel, Zoomknöpfe) mit mindestens 3:1 Kontrast statt 2:1,
  hell wie dunkel, auch auf dem getönten Kartengrund.
- CSS mit logischen Eigenschaften (`margin-inline-start`, `text-align: start`, `inset-inline-end` …) für
  alles, was der Schreibrichtung folgt; die Geometrie der Karte bleibt in `left`/`top`.
- Auswertung: Eingeklappte Listen („Das sitzt“, „Sitzt wahrscheinlich“) entstehen erst beim ersten
  Aufklappen.
- Browserpolitik festgelegt (DEVELOPMENT_PLAN §1): Untergrenze Baseline Widely available.
- Links aus dem Skript, erst nach dem Launch: Wortlaut und Ablauf in `docs/SKRIPT_LINKS.md`,
  `tools/skriptlinks.mjs` listet, fügt ein und prüft.
- Skript-Nachzug auf EiDL `f71f0fd`: neues Konzept „Knickregel“ (Kap. 11, die vier Rechnungen mit zwei
  ReLUs) mit 5 Fragen; die Interpolation von $x^2$ und die Stufe aus Neuronen setzen es voraus, der Satz
  zur universellen Approximation jetzt Kap. 12 (Multiplikation, Interpolation). 223 Konzepte, 949 Fragen.

## 0.12.0-alpha (2026-11-22)

Weitere Befunde der Prüfung gegen Modern Web Guidance:

- Karte für Tastatur und Screenreader: Sie ist der Hauptbereich der Seite (`main` statt
  `role="application"`), die Tastenhilfe steht in der Beschreibung statt im Namen. Wer ein Konzept mit der
  Tastatur wählt, landet im Titel der Infotafel; Escape schließt sie auch von innen, und der Fokus geht
  zurück auf die Karte. Pfeiltasten verschieben auch, wenn eine Karte den Fokus hat; eine mit Tab erreichte
  Karte rutscht nicht mehr unter die Tafel. Leere Listen sagen „keine“.
- Karte, Fortschritt: Der Stand steht im Namen jeder Karte („… (Lücke)“), eine Lücke hat einen doppelten
  Rand statt nur Rot. Farben werden in oklab gemischt; in oklch drehte sich der Farbton (dunkles
  „wahrscheinlich“ malvenfarben, die Kante von „gemeistert“ rotbraun wie eine Lücke).
- Karte: Mit dem Trackpad seitlich wischen verschiebt statt zu zoomen. In der Übersicht bleiben Kapitel und
  Konzepte für Screenreader und die Suche im Browser da (`opacity` statt `visibility`). Die Infotafel kopiert
  Karteninhalt per `cloneNode` statt über `innerHTML`; ein kaputter Anker (`#%E0`) wirft keinen Fehler mehr.
- Kontrast: Schwierigkeitspunkte 3,8:1 statt 2,4:1, Meldelink „?“ 6:1 statt 2,6:1. Die Punkte haben
  `role="img"`, die beiden Meldelinks je Frage unterschiedliche Namen.
- Kapitelseiten: Der Weg zur Kursseite ist ein Pfad (`nav` mit Liste) vor dem `h1`, sieht aus wie vorher.
- Ziffern wählen eine Antwort nur, wenn der Fokus bei den Antworten (oder nirgends) ist. Listen ohne
  Aufzählungszeichen behalten in Safari ihre Listensemantik (`role="list"`); Schmuckpfeile werden nicht
  vorgelesen.

## 0.11.0-alpha (2026-11-22)

Die fünf wichtigsten Befunde der Prüfung gegen Modern Web Guidance (`docs/MODERN_WEB_GUIDANCE.md`):

- Formeln tragen MathML (ohne TeX-Annotation): Screenreader lesen sie jetzt, und jeder Antwortknopf hat
  einen Namen; vorher waren 1143 von 3640 Knöpfen aus reiner Formel namenlos. Die Kursdaten wachsen
  komprimiert um etwa 34 KB (Brotli 221 → 255 KB).
- Chat: Der Verlauf ist keine Live-Region mehr (er sagte jede Blase an, auch die eigene Antwort). Die
  Antwortknöpfe sind eine benannte Gruppe: Frage, davor das Urteil zur letzten Antwort, nach der Runde die
  Überschrift der Auswertung. Nach dem Klick bleibt der Fokus in der Gruppe, statt auf die Seite zu fallen.
  Fehler ohne neuen Fokus gehen in eine eigene Ansage.
- Fokusringe sind auch im Kontrastmodus (Forced Colors) sichtbar.
- Die im Browser eingestellte Schriftgröße gilt (`100%` statt `16px`).
- `<meta name="color-scheme" content="light dark">` auf allen Seiten.

## 0.10.3-alpha (2026-11-18)

Befunde der SEO-Analyse der Startseite:

- Titel „Multiple-Choice Assessment-Center: Prüfungssimulator für Vorlesungen“, Beschreibung mit
  „Klausur und mündliche Prüfungen vorbereiten“ (159 Zeichen); beides passt jetzt zur Überschrift.
- Unter der Überschrift „Vorlesungsskripte im Chat abfragen“, am Ende eine Zeile, wer dahintersteht
  (privat, nicht die HHU, Link auf Über).
- Vorschaubild der Seite: Titel bleibt „Vorlesungsskripte im Chat abfragen“, darunter jetzt
  „Prüfungssimulator: Klausur und mündliche Prüfungen vorbereiten“. `tools/vorschaubild.mjs` verkleinert
  die Schrift eines Blocks, wenn ein einzelnes Wort nicht in die Spalte passt, statt abzubrechen.

## 0.10.2-alpha (2026-11-18)

- Startseite mit `WebSite`-Knoten (JSON-LD), der die Kursseiten als `hasPart` nennt; die Kursseiten
  verweisen per `isPartOf` zurück.
- Ladezeit: Die Kursseite trägt ihre Begrüßung fertig im HTML, statt sie nach den Kursdaten (6,3 MB,
  komprimiert 350–410 KB) zu schreiben; Kurs- und Kapitelseiten laden die Daten per `preload` vor, parallel
  zu `app.js`. Anlass: Lighthouse mobil, größter Inhalt erst nach 3,0 s.
- Startseite: Überschrift „Multiple-Choice Assessment-Center“ (statt „Wie gut sitzt der Stoff?“), der Text
  nennt den Prüfungssimulator und das Vorbereiten von Klausur und mündlichen Prüfungen.

## 0.10.1-alpha (2026-11-17)

Kleinere Befunde der zweiten SEO-Seitenanalyse:

- Auf Kapitelseiten führt das Kürzel „EiDL“ in der Kopfzeile zur Kursseite, wie die `BreadcrumbList`
  es angibt (sieht aus wie vorher).
- Kapiteltitel kürzer: „Backpropagation: Übungsfragen und Quiz (EiDL)“; der Kursname steht weiter in
  der Beschreibung. Titel von Karte („Karte der Inhalte: Einführung in Deep Learning (EiDL)“) und
  Startseite („Übungsfragen und Quiz zu Vorlesungsskripten · assess“) länger und sprechender.
- Beschreibungen von Über und Datenschutz unter 160 Zeichen.

## 0.10.0-alpha (2026-11-17)

Befunde der SEO-Seitenanalyse von `/eidl/`:

- Die Kursseite verlinkt alle 39 Kapitelseiten statisch (zugeklappt über der Begrüßung). Vorher erreichte
  man sie nur per Klick in der Karte, für Crawler waren sie verwaist. Der Bau bricht jetzt ab, wenn eine
  Seite von keiner anderen statisch verlinkt ist (`tools/links.mjs`).
- Jede Seite hat genau ein `<h1>`: Kursname in der Kopfzeile von Kurs-, Kapitel- und Kartenseite (sieht
  aus wie vorher). Der Bau prüft das.
- Titel und Beschreibungen nennen den Kurs und, was Studierende suchen und was stimmt: „Einführung in
  Deep Learning: Übungsfragen und Quiz (EiDL)“, Kapitel „Backpropagation: Übungsfragen und Quiz zu
  Einführung in Deep Learning“; Beschreibungen mit Multiple-Choice-Test, Klausur und mündlicher Prüfung.
- Ein statischer Satz auf der Kursseite sagt ohne JavaScript, was sie ist, mit Link ins Skript; jede
  Kapitelseite verlinkt ihr Kapitel im Skript gleich im Einstieg.
- Strukturierte Daten (JSON-LD): `LearningResource` (Quiz) auf Kurs- und Kapitelseiten, Autor mit der
  `@id` von konradvoelkel.com, `isBasedOn` das Skript; Kapitelseiten dazu eine `BreadcrumbList`. Der
  Bau prüft JSON und eigene URLs darin.
- Die Kursseite lädt das KaTeX-Stylesheet erst per Skript statt blockierend im Kopf (die erste Formel
  kommt dort erst nach der Wahl des Levels). Kapitelseiten behalten es im Kopf, sie beginnen sofort mit
  einer Frage.

## 0.9.0-alpha (2026-11-17)

Erster versionierter Stand; live als Vorschau (`noindex`, Banner) seit 2026-11-08.

- Chat mit drei Levels (Vorkenntnisse, Hälfte der Vorlesung, nach der Vorlesung), Kapitelseiten,
  Auswertung, Karte der Inhalte, Fortschritt nur auf ausdrücklichen Klick.
- Kurs EiDL: 222 Konzepte, 944 Fragen, Skriptstand EiDL `b4868bf`, DS `e0e399a`.
- Neu in diesem Stand: Open Graph auf allen öffentlichen Seiten (Vorschaubilder aus
  `tools/vorschaubild.mjs`, Prüfung des Baums im Bau), `SECURITY.md`, Pre-push-Hook als Tor,
  Review-Seite ohne Überlauf bei 375 px.
