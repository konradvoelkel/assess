# Entwicklungsplan

## 1. Entscheidungen (2026-11-08, Konrad)

- **Statische Seite**, HTML + CSS + ES-Module, kein Framework, kein Server-Code. Formeln setzt KaTeX
  beim Bauen (`tools/render.mjs`); der Browser lädt nur CSS und woff2.
- **Ein Repo für alle Kurse**, je Kurs ein Ordner unter `courses/` und ein Pfad `/<kurs>/` auf
  `assess.konradvoelkel.com`. Farbton je Kurs = Farbton des Buchs (EiDL 295°).
- **Drei Level je Kurs**: notwendige Vorkenntnisse, Hälfte der Vorlesung (im Wintersemester: bis zur
  Weihnachtspause), nach der Vorlesung/Klausurvorbereitung. Ein Level ist ein Ausschnitt des einen
  Graphen, nicht ein eigener Test.
- **Fragen generiert**, aus Skript, Folien und Übungsblättern. Code-Fragen gehören dazu.
- **Sofortiges Feedback** nach jeder Antwort: richtig/falsch, Erklärung, Link ins Skript.
- **Runde**: etwa 10–20 Minuten, 20–30 Fragen (höchstens 30), jederzeit abbrechbar zur Auswertung.
  (Bis 2026-11-11 stand hier 5–15; der Durchlauf vom 11.11. rechnete mit den 20 bis 40 Sekunden je
  Frage aus `docs/QUESTION_GUIDE.md` nach, die Begrüßung sagt seitdem 10 bis 20.)
- **Sprache** zunächst Deutsch; Englisch ist im Format vorgesehen (§4).
- **Sichtbarkeit**: zuerst Vorschau mit `noindex`, Banner und gesperrter `robots.txt`, wie hai. Ab 1.0.0
  (Konrad, 2026-11-25) öffentlich: kein `noindex`, `robots.txt` erlaubt alles, `sitemap.xml` mit Start,
  Kursen, Kapitelseiten, Karten und Über. Die Review-Seite (`/<kurs>/review/`, alle Lösungen) bleibt
  bestehen, ist aber nirgends verlinkt, steht nicht in der Sitemap und trägt `noindex`; der Bau bricht ab,
  wenn eine Seite auf sie verlinkt.
- **Aufgeschoben**: öffentliche, anonyme Antwortverteilung je Frage (nach dem Antworten sichtbar, als
  Anteile). Bräuchte einen Schreibpfad auf dem Server und eine neue Datenschutzerklärung.
- **Fortschritt** (2026-11-10, Konrad): Wiederkehrende behalten ihren Stand, ohne dass etwas den
  Browser verlässt. Gespeichert wird nur nach dem Klick „Auf diesem Gerät merken“ (`localStorage`), dazu
  Export und Import als Datei für den Gerätewechsel. Kein Konto, kein Server-Code. Regeln in §3.1.
- **Kapitelseiten** (2026-11-12, Konrad): Jedes Skriptkapitel mit Fragen hat eine eigene Seite, auf die
  das Skript am Kapitelende mit „Prüfe mich dazu“ verlinken kann. Regeln in §3.2.
- **Probleme melden** (2026-11-12, Konrad): Ein kleines „?“ (Tooltip „Probleme melden“) an jeder Frage und
  jeder Rückmeldung öffnet eine vorbereitete E-Mail (`mailto:`) an `melden.an` aus `course.yml` (EiDL: die
  hAInrich2-Adresse), Betreff mit Kurs, Frage-ID und ob Frage oder Rückmeldung, Text mit Anrede und Platz für
  das Problem. Kein Formular, kein Request: Erst wer die E-Mail abschickt, sendet etwas.
- **Logo** (2026-11-12, Konrad): ein Esel (engl. *ass*, assess) im Profil auf einer Eselsbrücke, der Esel
  lila, die Brücke im Aprikosenton. `web/logo.svg` in der Kopfzeile jeder Seite (am Telefon ohne den
  Schriftzug) mit eigener Fassung für den dunklen Modus. `web/favicon.svg` ist eine lila Kachel mit hellem
  Esel und der Brücke am unteren Rand; sie bringt ihren Grund mit und braucht deshalb keine dunkle Fassung.
- **Gestaltung im Stil des Logos** (2026-11-12, Konrad): flach und kräftig, Lila (Kursfarbton) wie der
  Esel, Aprikose wie die Brücke. Planken mit dicker Unterkante: Antwortknöpfe, Frage, Kurskarten; die
  Unterkante der Kopfzeile zeigt je Frage der Runde eine Planke (richtig Aprikose, falsch rot). Die
  Review-Seite nutzt dieselben Bausteine (Kennzahlen, Kapitel, Konzepte, Antworten als Planken). Im
  Fließtext heißt das Projekt „Assessment-Center“, „assess“ bleibt Name von Logo und Domain.
- **Kapitelgraphen auf der Review-Seite** (2026-11-13, Konrad): über jedem Kapitel eine Zeichnung seiner
  Konzepte, geschichtet von der Grundlage nach unten, ohne Kreuzungen (`tools/graphbild.mjs`, beim Bau
  berechnet, kein Skript im Browser). Der ganze Graph und der Kapitelgraph sind nicht planar, darum je
  Kapitel. Fremde Konzepte, die nur an einem Konzept des Kapitels hängen, stehen klein in dessen Karte
  (↑ Voraussetzung, ↓ baut darauf auf); fremde mit mehreren Anschlüssen sind gestrichelte Knoten,
  außer die Zeichnung würde damit kreuzen, dann stehen auch sie in den Karten.
  Jede Zeichnung passt in die Spalte (höchstens 880 px, kein Rollbalken): Komponenten werden gepackt
  statt nebeneinandergereiht, eine zu breite Schicht wird in zwei versetzte Reihen geteilt.
- **Browser** (2026-11-23, Konrad): Untergrenze ist „Baseline Widely available“ (web.dev/baseline). Was
  neuer ist („Newly available“ oder nur in einzelnen Browsern), kommt nur als Verbesserung hinein, ohne die
  die Seite lesbar und bedienbar bleibt: z. B. `backdrop-filter` mit deckendem Grund darunter,
  `hidden="until-found"`, `text-wrap: pretty`. Wer etwas Neues benutzt, nennt den Rückfall im Kommentar
  daneben. Stand der Prüfung: `docs/MODERN_WEB_GUIDANCE.md`, Abschnitt „Browserunterstützung“.
- **Mathematische Grundlagen aus Wikipedia** (2026-11-26 aus einem Hochschulskript, 2026-12-09 auf Wikipedia
  umgestellt, Konrad): ein viertes Level vor den Vorkenntnissen, Kapitel `mathe-grundlagen`. Das erste Skript liegt nur als
  PDF vor und darf nicht verbreitet werden (es enthält Kopien aus fremden Skripten, die Nutzungsvereinbarung deckt nur die
  Lehre; eine Rechteklärung steht aus). Darum nennt das Kapitel jetzt Artikel der deutschen Wikipedia (Artikel und
  Abschnitt, nur verlinkt, kein Wortlaut; die Fragen sind eigene). Das Skript wird später ein eigenes Spiel mit seinen
  Autorinnen und Autoren, so wie Data Science ein eigenes Spiel werden soll; Material dafür liegt lokal in `entwuerfe/`.
  Offen für später: wie Städte oder Inseln Teil mehrerer Welten sein können. Format: `docs/CONTENT_FORMAT.md`.
- **Sichtbarkeit einer Quelle** (2026-11-26, Konrad): ein Schalter je Werk, `sichtbar: versteckt | angezeigt
  | verlinkt`. Für PDF-Werke (derzeit keines im Kurs); Wikipedia ist immer `verlinkt`.
- **Lizenz** (2026-12-09, Konrad): Code AGPL-3.0 oder später (vorher MIT; das Repo war nie öffentlich, niemand hatte den Code
  unter MIT), Inhalte CC BY-SA 4.0 wie das Skript. Die AGPL verbietet keine kommerzielle Nutzung, verlangt aber, dass
  geänderte Fassungen, auch als Dienst betrieben, ihren Quelltext offenlegen. Beiträge: gleiche Lizenz, dazu das Recht des
  Urhebers auf andere Lizenzen (NOTICE.md). Repo privat bis zur Durchsicht.

## 2. Inhalt

Format: `docs/CONTENT_FORMAT.md`. Ablauf je Kurs:

1. Anker aus dem MyST-Bau einlesen (`tools/skript-anchors.mjs`).
2. Konzepte und Kanten je Kapitel extrahieren; Voraussetzungen über Kapitelgrenzen erst als
   Freitext, dann auf IDs aufgelöst. Kanten zeigen nur rückwärts in Buchreihenfolge, transitiv reduziert.
3. Fragen je Konzept (4–6, mehrere Schwierigkeiten und Typen).
4. Unabhängige inhaltliche Durchsicht jeder Frage gegen das Skript; `tools/check.mjs --strict`.

### 2.1 Skript geändert

`course.yml` hält je Skript den Commit (`skriptstand`), aus dem Graph und Fragen zuletzt nachgezogen sind,
und den lokalen Checkout (`quellen.local.yml`, nicht im Repo). `tools/skriptstand.mjs` vergleicht ihn mit HEAD, ordnet jede geänderte
Zeile über den MyST-Bau ihrem Abschnitt zu und nennt die Konzepte daran (Exit 0 nichts zu tun, 1 nachziehen,
2 Bau fehlt oder ist alt). Muster aus hAInrich2 (`tools/skriptstand.mjs` dort). Der Ablauf danach,
mit den Aufträgen an die Agenten: `docs/SKRIPT_NACHZUG.md`. Ausgelöst wird von Hand; einen Hook im
Skript-Repo gibt es nicht.

## 3. Engine (`web/engine.js`)

- Je Konzept eine Wahrscheinlichkeit p, dass es sitzt. Prior im Level 0,6 (wer ein Level wählt,
  behauptet, bis dorthin gehört zu haben), unterhalb des Levels 0,8.
- Antwort: Bayes mit Raten (1/n plus Bonus für leichte Fragen) und Patzer (je Schwierigkeit).
  Richtig stützt die Vorfahren (abklingend je Kante), falsch drückt die ungeprüften Nachfahren.
- **In Reichweite** ist ein Konzept, wenn alle direkten Voraussetzungen p ≥ 0,55 haben. Gefragt wird
  nur in Reichweite. Nach einem Fehler kommen zuerst die Voraussetzungen des verfehlten Konzepts dran
  (Diagnose, bis drei Stufen tief, auch außerhalb des Levels).
- **Unterbau** (seit 1.1.3): Ist im Level nichts mehr in Reichweite, obwohl nicht alles sitzt, hängt das
  Offene an Voraussetzungen unterhalb des Levels mit p < 0,55, meist nach Fehlern in einer früheren Runde.
  Dann fragt die Runde eine solche Voraussetzung, die selbst in Reichweite ist, zuerst die, an der die
  meisten offenen Konzepte hängen, auf Stufe 1 (früher verfehlte Fragen rücken nach hinten, dann oft Stufe
  2). Vorher endete die Runde, und die Seite bot nur „von vorn“ oder ein anderes Level an.
- Eine Voraussetzung **trägt** (für die Reichweite), wenn p ≥ 0,55 ist oder sie in dieser Runde nur richtig
  beantwortet wurde. Nach Bayes braucht eine alte Lücke (zwei Fehler) drei richtige Antworten, bis p wieder
  über 0,55 steht; im Browser ging so eine ganze Kapitelrunde (20 Fragen) an sieben Grundlagen, das Kapitel
  kam nie dran. Mit der Regel reicht eine je Grundlage, und am echten Kurs kommt jede der 33 Kapitelrunden
  zurück ins Kapitel. Aus demselben Grund ist, was in dieser Runde nur richtig beantwortet wurde, nie
  „Lücke“, sondern höchstens offen: Frühere Fehler darunter drücken ungeprüfte Konzepte bis auf p ≈ 0,04,
  eine richtige Antwort hebt nur auf ≈ 0,1, und die Auswertung zeigte „Lücke, geprüft“ neben 20 von 20
  richtig (in 58 von 190 simulierten Runden).
- Auswahl unter den Kandidaten: Informationsgewinn p(1−p), Tiefe passend zum Fortschritt der Runde
  (vorn Grundlagen, hinten Aufbau), Abwechslung bei Kapitel und Fragetyp; gezogen wird per Softmax
  unter den besten sechs (über alle Kandidaten verwässert die Masse die Ordnung, auf der Vorschau gesehen).
- Schwierigkeit der Frage steigt mit dem Fortschritt, mit p und mit der Form: Von den letzten sechs
  Antworten fünf oder sechs richtig hebt die Zielstufe um eins, höchstens zwei richtig senkt sie. So
  sieht eine starke Runde Stufe 3 auch bei Konzepten, die zum ersten Mal drankommen (vorher: in den
  großen Levels gar nicht). Rückfragen zu Voraussetzungen (Diagnose) zielen immer auf Stufe 1: Sie
  sollen klären, ob die Grundlage sitzt (vorher: meist Stufe 3, weil die Voraussetzung als mitgebracht galt).
- Fragen mit derselben `group` (fast gleiche Fragen, meist aus Grundlagen- und Hauptkapitel) kommen
  möglichst nicht in dieselbe Runde: Abzug bei der Wahl der Frage, kein Verbot.
- Status: beherrscht ab 0,85, wahrscheinlich ab 0,7, Lücke bis 0,15. Eine falsche Antwort allein landet
  bei 0,19–0,29, eine Lücke braucht also zwei; das verfehlte Konzept kommt frühestens fünf Fragen später
  wieder (dazwischen meist die Diagnose), außer sonst ist nichts mehr offen.
- Simulation (`tools/simulate.mjs`, 2026-11-11, echte Fragen, 200 Runden): falsche Einordnungen 0–2 % bei
  „kann alles“ und „kann bis Kapitel k“, 3–5 % bei zufälligen Lücken, 5–10 % bei „kann nichts im Level“
  (geratene Treffer gegen den optimistischen Prior; am 2026-11-08 waren es 10–14 %). Jede Runde kommt
  bis ins letzte Kapitel des Levels.
- Auswertung, in dieser Reihenfolge und jedes Konzept nur einmal: falsch beantwortet (jedes Konzept mit
  einem Fehler in dieser Runde, mit Link und Lernziel), Lücken (mit Marke geprüft/erschlossen), „als
  Nächstes dran“ (in Reichweite, offen, in dieser Runde nicht richtig beantwortet, flachste zuerst, fünf),
  beherrscht und wahrscheinlich (ab 13 Einträgen eingeklappt), je Kapitel „richtig von gefragt“.
- Ablauf im Chat: Nach einer falschen Antwort kommt die nächste Frage erst auf „Weiter“. Nach einer
  richtigen kommt sie von selbst, wenn Rückmeldung und Frage zusammen in den sichtbaren Verlauf passen,
  sonst ebenfalls auf „Weiter“. Die Runde endet mit „Zur Auswertung“, nicht von selbst.

### 3.1 Fortschritt über Runden (`web/fortschritt.js`)

- Gespeichert wird das **Antwortprotokoll**, nicht die Wahrscheinlichkeiten: je Antwort Frage-ID,
  richtig/falsch und der Tag. Eine neue Runde spielt es gegen die aktuellen Fragen ab, vom Prior des
  gewählten Levels aus. So überlebt der Stand einen Nachzug (Fragen, die es nicht mehr gibt, fallen
  heraus) und eine geänderte Engine.
- Abspielen ist dieselbe Bayes-Rechnung wie beim Antworten, aber gedämpft: Die Likelihood geht mit dem
  Gewicht w = 0,5^(Alter in Tagen / 30) ein, die Hebung der Vorfahren und die Senkung der Nachfahren
  ebenso. Wissen kann verblassen, und wer seitdem gelernt hat, soll nicht an alten Fehlern hängen.
- Was früher geprüft wurde, zählt in der Auswertung als geprüft. Die Regeln der Runde (zweiter Fehler,
  Abkühlen, Lücke nicht wieder fragen) gelten nur für die Antworten der Runde selbst: Eine alte Lücke
  darf wieder drankommen, wenn ihre Voraussetzungen in Reichweite sind.
- Fragen, die früher richtig beantwortet wurden, kommen nur, wenn das Konzept sonst keine hat; früher
  falsch beantwortete werden ebenfalls nach hinten gestellt, aber weniger.
- Auch ohne Speichern zählen die Runden derselben Sitzung im Tab weiter („Noch eine Runde“).
- „Noch eine Runde“ gibt es nur, wenn eine Runde mit den bisherigen Antworten etwas zu fragen hätte
  (`levelStand` in `web/engine.js`: offen, fertig, fest). Sonst sagt die Seite, dass alles sitzt (fertig)
  oder dass Offenes an Voraussetzungen hängt, die nicht sitzen und nicht mehr gefragt werden können (fest,
  seit dem Unterbau in §3 nur noch ohne Fragen dazu), und bietet das nächste Level und
  ein anderes an; dasselbe, wenn man ein solches Level wählt. `test/runden.test.mjs` spielt dafür das erste
  Level und ein Kapitel am echten Kurs über mehrere Runden durch.
- „Sitzt alles“ heißt nicht „alle Fragen gestellt“: Die Einschätzung braucht je Konzept ein, zwei Fragen.
  Dann gibt es **Üben** (`practice` in der Session, „Weiter üben (neue Fragen: k)“): nur Fragen, die noch nie
  gestellt wurden (`ungestellt`), auch zu Konzepten, die sitzen; Reichweite und Diagnose wie sonst, ein
  Fehler macht das Level wieder offen. „Von vorn, ohne frühere Antworten“ (wiederholt Fragen) gibt es erst,
  wenn keine neue Frage übrig ist (Konrad, 2026-11-26: Fragen auf der Review-Seite, die nie drankamen).
- Datei: `{"format":"assess-fortschritt","v":1,"kurs":…,"log":[[frage,1|0,tag],…]}`, Tag = Tage seit
  1970-01-01 (UTC). Der Import prüft Format und Kurs und verwirft Einträge, die nicht passen.

### 3.2 Kapitelseiten (Deep Links aus dem Skript)

- Pfad `/<kurs>/<kapitel>/`, `<kapitel>` ist der Slug der Seite im Skript, also derselbe Schlüssel wie in
  `course.yml` → `chapters` (`/eidl/word2vec/`, fürs DS-Skript `/eidl/ds/numpy/`). Das Skript kann den
  Link aus dem eigenen Seitennamen bilden. Eine Seite gibt es nur für Kapitel mit Fragen; die
  Reservekapitel haben keine.
- Die Seite ist dieselbe wie `/<kurs>/` mit `data-chapter` am `<body>`. Die Runde beginnt ohne Levelwahl:
  Ihr Level ist das Kapitel (alle seine Konzepte mit Fragen), höchstens `chapterMaxQuestions` = 20 Fragen,
  Voraussetzungen aus anderen Kapiteln nur in der Diagnose nach einem Fehler. Meist endet die Runde
  früher, weil das Kapitel erschöpft ist (simuliert: Median 4–18 je Kapitel). Danach geht es mit
  „Anderes Level“ in die Level des ganzen Kurses; der Fortschritt ist derselbe wie dort.
- Für Suchmaschinen und für eine Vorschau beim Teilen steht im HTML schon, worum es geht: eigener
  `<title>` und `description` mit dem Kapitelnamen, `canonical`, und die erste Sprechblase nennt Kapitel
  und Themen (die Konzepte), auch ohne JavaScript. Ohne Vorschau (`STAGING=0`) schreibt der Bau
  `sitemap.xml` mit Kurs- und Kapitelseiten und nennt sie in `robots.txt`.
- Im Skript am Ende einer Kapiteldatei eine kursive Zeile über der Forumszeile, **erst nach dem Launch**
  (Konrad, 2026-11-23), im EiDL-Skript seit 2026-11-26. Wortlaut und Ablauf: `docs/SKRIPT_LINKS.md`; `tools/skriptlinks.mjs` listet,
  fügt ein und prüft. `test/kapitel.test.mjs` spielt jede Kapitelrunde.

### 3.3 Karte der Inhalte (`/<kurs>/karte/`, 2026-11-13, Konrad; seit 1.5.0 unter `/<kurs>/karte/simpel/`, §3.4)

- Eine Seite, die das Fenster füllt, ohne Rollbalken, bedient wie eine Landkarte: ziehen verschiebt,
  Mausrad, zwei Finger und +/− zoomen, 0 zeigt alles, Pfeiltasten verschieben. Gedacht als eigenständige
  Darstellung der Vorlesung, auch unabhängig vom Chat.
- Graph im Graphen: jedes Kapitel ein Kasten mit seinen Konzepten (gezeichnet wie die Kapitelgraphen,
  nur Kanten innerhalb des Kapitels, kreuzungsfrei), die Kästen von links nach rechts als Graph der
  Kapitel geschichtet. Zwischen Kästen nur die transitive Reduktion (63 von 146 Kapitelkanten), Strich
  umso breiter, je mehr Konzeptkanten dahinterstehen. Der Kapitelgraph ist nicht planar; die Karte hat
  23 Kreuzungen zwischen Kapitelkanten. Links nach rechts, weil die Welt dann etwa 2,8 : 1 ist (von oben
  nach unten 0,47 : 1) und auf Querformat-Bildschirme passt.
- Semantischer Zoom: unter Zoom 0,42 werden Kapitel zu Flächen mit Nummer (immer gleich groß am
  Bildschirm) und Namen (sobald er in den Kasten passt), Konzepte zu blassen Kacheln. Darüber stehen die
  Konzepttexte.
- Ein Klick auf ein Konzept öffnet eine Tafel (Zusammenfassung, „Im Skript“, „Kapitel üben“,
  Voraussetzungen und Nachfolger zum Anspringen) und zieht Linien zu allen direkten Voraussetzungen
  (lila) und Nachfolgern (aprikot), auch über Kapitel hinweg. Die Auswahl steht im Anker (`#konzept`),
  ein Link darauf öffnet die Karte dort.
- Alles Layout rechnet der Bau (`courseMap` in `tools/graphbild.mjs`, etwa 2,5 s); `web/karte.js` bewegt
  nur. Die Daten der Tafel stehen als JSON-Datenblock in der Seite: keine weitere Anfrage, kein Speicher.
- Verlinkt von der Startseite, unter der Karte des Kurses; in der Sitemap, sobald `STAGING=0`.
- Wasser als Grund (kleine Wellenbögen in der Kursfarbe, sie ziehen beim Verschieben mit). Bedienung
  und Aufbau bleiben wie oben; das Thema soll nicht von der Benutzbarkeit ablenken (Konrad, 2026-11-13).
- Fortschritt (2026-11-13): Hat jemand im Chat „Auf diesem Gerät merken“ gewählt, liest die Karte
  dasselbe Protokoll, nur lesend über `fortschritt.js`, und rechnet mit `web/stand.js` den Stand je
  Konzept genau wie die Auswertung im Chat (`Session` mit `past`, alle Konzepte als ein Level, Prior
  0,6). Was sitzt, wird eine Sandinsel in Aprikose (wie die Brücke im Logo), was wahrscheinlich sitzt,
  heller Sand, eine Lücke rot; Offenes liegt blass und gestrichelt unter Wasser. Kanten zwischen zwei
  Inseln werden Brücken aus Planken. In der Übersicht färbt sich jedes Kapitel nach seinem Anteil an
  Land. Dazu eine Legende mit Zahlen und in der Tafel eine Zeile zum Stand (geprüft oder erschlossen).
  Ohne gemerkten Fortschritt sieht die Karte aus wie vorher. Die Fragenliste dafür (ID, Konzept,
  Schwierigkeit, Zahl der Antworten) steht im Datenblock der Seite; `data.de.json` (6 MB) lädt die
  Karte nicht. Die Datenschutzerklärung nennt das Lesen.

### 3.4 Wissenskarte als Inselwelt (geplant, 2026-12-03/04, Konrad)

Die Karte aus §3.3 wird durch eine isometrische Inselwelt ersetzt, in sechs Phasen, jede einzeln
auslieferbar. Bis Phase 6 bleibt §3.3 die ausgelieferte Karte.

- Bild: drei Kontinente (Mathe-Grundlagen, Data Science, EiDL) als Archipele aus neun Inseln, Kapitel als
  Städte, Konzepte als Häuser, Fragen als Fenster (hell, wenn zuletzt richtig beantwortet). Beim ersten
  Besuch eine Bleistiftskizze; Häuser malen sich nach dem Anteil heller Fenster von unten nach oben aus.
  Eine große zoombare Karte, Grafik als Vektorsymbole aus Code.
- Lage: Städte, Inseln und Kontinente folgen grob der Buchreihenfolge von links oben nach rechts unten;
  Inseln eines Kontinents dicht und im Zickzack, Kontinente in festen Richtungen (`karte.kontinente[].richtung`).
  Die Lage hängt nur an der Struktur, nie an Fragenzahl oder Lernstand; ein Schnappschuss-Test hält sie fest.
- Netz: Brücken, Fähren und Schiffsrouten zwischen den Inseln, Gleise (gebündelt, mit Bahnhof je Stadt)
  auf den Inseln; jede Stadt ist erreichbar. Bezüge zwischen Konzepten zeigt die Karte als Weg durch dieses
  Netz, Fahrzeuge fahren immer von der Voraussetzung zu dem, was darauf aufbaut, und nur dort, wo gelernt
  wurde. Eine Auswahl hebt alle (auch indirekten) Voraussetzungen und alles Freischaltbare hervor.
- Wahrzeichen je Kapitel (`karte.wahrzeichen`) enthüllen sich: Bauplatz, bis min(4, ⌈n/2⌉) richtige
  Antworten im Kapitel gegeben sind (n = Fragen im Kapitel), dann Skizze, ab min(14, n) ganz in Farbe.
  Vorher nennt die Seite das Motiv nirgends.
- Ist ein Kontinent ganz gelernt (alle Fenster hell), taucht ein Kontinent-Wunder aus dem Meer auf; sind
  es alle, eine Schatzinsel. Reine Deko, nirgends erwähnt, Platz im Meer immer reserviert.
- Datenschutz unverändert: lesen wie §3.3, nichts schreiben; der Schalter der Ansicht gilt nur für die Sitzung:
  „Simpel“ ist ein Link zur bisherigen Karte (mit dem gewählten Konzept im Anker), „Schön“ ohne Dekor und Bewegung,
  „Schnucklig“ mit allem (seit 1.5.0; vorher „schlicht/schnucklig“).
- Phasen: (1) Daten und Layout, (2) Symbole, (3) Grundbild unter eigenem Pfad, (4) Tafel und Bezüge,
  (5) Leben (Dekor, Fahrzeuge, Easter Eggs), (6) Umstellung und Level auf Kontinente.
- Phase 1 (1.2.0): `karte` in `course.yml` mit Check, Layout in `tools/karte-layout.mjs`, der Bau schreibt
  `<kurs>/karte.<lang>.json` (Geometrie im isometrischen Weltmaß; Bildschirm = (x − y, (x + y) / 2)).
  Sichtbar ändert sich nichts.
- Phase 2 (1.3.0): Symbole aus Code in `tools/karte-symbole/` (Zeichenbibliothek, 40 Wahrzeichen, 27 Wohnhäuser
  mit Fensterplätzen, 25 Dekor-Symbole, 3 Kontinent-Wunder, Schatzinsel, Bauplatz), zahlengleich mit dem Prototyp.
  Skizzenfassung aus derselben Quelle (Füllungen auf vier Papier-/Graphittöne nach Helligkeit). Der Bau schreibt
  `assets/karte-symbole.svg` (ein `<symbol>` je Symbol und Fassung) und `assets/karte-symbole.json` (Maße, Anker,
  Gruppe, Fensterplätze) und prüft, dass es jedes Wahrzeichen aus `course.yml` gibt. Text auf Symbolen (Banner der
  Schatzinsel) zeichnet später der Renderer aus `i18n.js`. Kontaktbogen: `node tools/karte-symbole.mjs --kontakt <datei.svg>`.
- Phasen 3 bis 5 (1.4.0): die Inselkarte als Vorschau unter `/<kurs>/inselkarte/` (wie die Review-Seite: noindex,
  nicht in der Sitemap, nirgends verlinkt; die Karte aus §3.3 bleibt Standard). `web/insel.js` zeichnet in ein Canvas:
  Gelände, Wege, Gleise und Brücken in Kacheln je Zoomstufe vorgerendert, darüber je Bild Häuser, Wahrzeichen, Dekor,
  Schilder und Hervorhebungen. Symbole liest es aus dem Sprite als `Path2D` (die CSP erlaubt keine `data:`- oder
  `blob:`-Bilder) und rastert sie je halbe Zoom-Oktave. Fortschritt nur lesend (`fortschritt.js`, `stand.js`); Fenster
  nach der letzten Antwort, Häuser malen sich nach dem Fensteranteil von unten aus. Tafel für Stadt und Konzept, Anker
  `#konzept`, Wege durchs Netz mit Fahrzeugen, transitive Hervorhebung, Liste für Tastatur und Screenreader, Touch in
  zwei Schritten. Dekor, Schiffe und Fahrzeuge nach Lernstand; Wunder und Schatzinsel; Schalter der Ansicht nur
  für die Sitzung (ab 1.5.0 Simpel/Schön/Schnucklig). Offen: Ausmal-Animation für neu Gelerntes (optional), Messung auf einem Handy von 2020.
- Umzug (1.5.0, Konrad 2026-12-04): die Inselwelt ist die Karte der Inhalte unter `/<kurs>/karte/`, die Karte aus
  §3.3 lebt als Ansicht „Simpel“ unter `/<kurs>/karte/simpel/` weiter (gleiche Tafel und Anker `#konzept`, beide in
  der Sitemap); `/<kurs>/inselkarte/` entfällt. Ein Schalter Simpel/Schön/Schnucklig auf beiden Seiten führt
  hin und her, das gewählte Konzept geht im Anker mit, Schön auch über `?ansicht=schoen`. `karte` in `course.yml` ist
  seitdem Pflicht.

## 4. Sprachen

Inhaltstexte unter `de:`/`en:` neben den sprachneutralen Feldern; UI-Texte in `web/i18n.js`. Der Bau
schreibt `data.<lang>.json` je Sprache. Offen: wie die Seite die Sprache wählt (Pfad `/<kurs>/en/`
oder Umschalter) — entscheiden, wenn die erste Übersetzung kommt.

## 5. Betrieb

`site/site.env` (Adresse, Kontakt, Vorschau-Schalter), `site/deploy.sh` (rsync). Caddy-Block, Kopfzeilen (CSP,
`X-Robots-Tag` in der Vorschau) und DNS liegen in der Serverkonfiguration außerhalb dieses Repos. Keine Zugriffsprotokolle, das steht so in der Datenschutzerklärung.
