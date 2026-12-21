# Status

Stand 2026-12-21.

## 1.6.9: Code-Scanning-Befunde (ausgeliefert am 2026-12-21)

Ausgeliefert 2026-12-21T18:10Z (UTC) aus `50009ee`, Tag `v1.6.9`, vorher gepusht: inhaltlich neu `insel.js`, die Karte und Über (sonst nur Zeitstempel),
nichts gelöscht, live 137 Dateien byte-gleich mit dem Bau; die Inselwelt lädt live ohne Konsolenmeldung.

Von zwölf Befunden sind acht im Code behoben (Nr. 5–12). Nr. 1–4 (`js/xss-through-dom` in `web/karte.js` und `web/insel.js`): Das HTML stammt aus
dem eigenen Bau (eingebettetes JSON), die CSP lässt nur eigene Skripte zu; mit Konrads Zustimmung auf GitHub als Fehlalarm geschlossen.
Der Scan nach dem Push (`a81b140`) führt Nr. 5–15 als behoben, offen ist keiner; 13–15 waren dieselben Stellen wie 8–10, bis Tags wiederholt entfernt wurden.

## 1.6.8: Repo öffentlich, Quellcode verlinkt (ausgeliefert am 2026-12-09)

Ausgeliefert 2026-12-09T22:50Z (UTC) aus `1d1f2c3`, Tag `v1.6.8`, vorher gepusht: inhaltlich neu Über, Impressum, Datenschutz (sonst nur Zeitstempel), nichts gelöscht, live 137 Dateien
byte-gleich mit dem Bau; der GitHub-Link im Impressum antwortet mit 200.

Konrad hat das Repo auf öffentlich gestellt (2026-12-09; anonym erreichbar, GitHub erkennt die AGPL-3.0, Issues an, kein Wiki). Über und Impressum
verlinken jetzt den Quellcode, die Datenschutzerklärung nennt Wikipedia und GitHub als Linkziele. Auf GitHub noch offen (Einstellungen, Konrads Hand):
„Secret scanning“ und „Push protection“ stehen auf „disabled“ (für öffentliche Repos kostenlos einschaltbar), das Community-Profil steht bei 57 %
(fehlen: CONTRIBUTING, Code of Conduct, Issue- und PR-Vorlagen; die README erklärt das Mitmachen).

## 1.6.7: Content-Signal in robots.txt (ausgeliefert am 2026-12-09)

Ausgeliefert 2026-12-09T22:39Z (UTC) aus `2076261`, Tag `v1.6.7`, vorher gepusht: `robots.txt` und die Versionsangabe auf Über geändert, nichts gelöscht, live 137 Dateien
byte-gleich mit dem Bau; `robots.txt` live gelesen mit der Content-Signal-Zeile.

Konrad: auch KI-Training sei erwünscht („why not“). `robots.txt` bekommt in der Gruppe `User-agent: *` die Zeile
`Content-Signal: search=yes, ai-input=yes, ai-train=yes` (Cloudflares Vorschlag; Willenserklärung, keine Durchsetzung; Google wertet sie nicht aus).
Die Lizenzen bleiben, wie sie sind (CC BY-SA 4.0 verlangt Namensnennung und gleiche Weitergabe, die AGPL für Code Offenlegung).

## 1.6.6: favicon.ico, apple-touch-icon und llms.txt (ausgeliefert am 2026-12-09)

Ausgeliefert 2026-12-09T22:35Z (UTC) aus `1a2790b`, Tag `v1.6.6`, vorher gepusht: drei neue Dateien, nichts gelöscht, live 137 Dateien byte-gleich mit dem Bau,
Über zeigt 1.6.6. Live gelesen: `llms.txt` `text/plain; charset=utf-8` (11 444 Bytes), `favicon.ico` `image/vnd.microsoft.icon`, `apple-touch-icon.png` `image/png`, alle 200.

Auf Konrads Wunsch aus dem Audit (`/favicon.ico` lieferte 404, `llms.txt` fehlte). `tools/favicon.mjs` zeichnet aus `web/favicon.svg` mit inkscape
`web/favicon.ico` (drei PNG-Bilder im ICO-Container) und `web/apple-touch-icon.png` (180 px, deckend; iOS füllt Transparenz schwarz); eingecheckt wie die
Vorschaubilder, `--check` bestätigt, dass sie sich byte-gleich neu zeichnen lassen. Der Bau kopiert sie in die Wurzel; alle sechs Vorlagen verlinken sie.
`tools/llms.mjs` erzeugt `llms.txt` (Format von llmstxt.org) aus denselben Daten wie die Seiten. 1.6.5 (KaTeX-Stile nicht doppelt laden) ist ausgeliefert
(2026-12-09T22:28Z, `eecbbe2`, Tag `v1.6.5`). Offen: `lastmod`, „Ausprobieren“ auf `/eidl/`,
Eintrag auf konradvoelkel.com.

## 1.6.4: Weitere Punkte des SEO-Audits (ausgeliefert am 2026-12-09)

Ausgeliefert 2026-12-09T22:18Z (UTC) aus `f82027c`, vorher gepusht: 55 geänderte Dateien, nichts gelöscht, live 134 Dateien byte-gleich mit dem Bau,
Über zeigt 1.6.4. Danach die Serverkonfiguration angewendet (Repo `server`, Rolle `assess`, `make site TAGS=assess`, `changed=2`, Eintrag im Server-
Changelog; dort committet, nicht gepusht): live gelesen versionierte Assets `immutable`, ohne `?v=` `no-cache`, `fragen/*.json` mit `noindex`, zstd.
Im Browser auf der Live-Seite: Frage mit Rückmeldung, keine Konsolenfehler, beim zweiten Laden kommen die versionierten Dateien mit 0 Byte aus dem Cache.
Dabei fiel auf: der Chat lud die KaTeX-Stile zusätzlich unversioniert (der Selektor erkannte `?v=` nicht); Korrektur als 1.6.5 gebaut, noch nicht ausgeliefert.

Umgesetzt: (a) Metadaten (`metaTitel`, `metaBeschreibung` in `tools/build.mjs`, Bau-Check `pruefeMeta` in `tools/og.mjs`: Titel höchstens 62,
Beschreibung höchstens 160 Zeichen; Kapitelseiten tatsächlich höchstens 60 und 155); (b) Über-Seite (du, `__KONZEPTE__` und
`__STAND__` aus dem Bau, Abschnitt „Wer dahintersteht“); Impressum und Datenschutz bleiben beim Sie (Rechtstexte), der Chat und Über
duzen; (c) Tippflächen (Messung im Browser-Panel bei 375 px auf Chat, Karte, Kurs und Über: nichts Wesentliches unter 44 px; Links im Fließtext
sind nach WCAG ausgenommen); (d) Strukturdaten (`seitenLd`, `SITE_AUTOR_TITEL` und `SITE_AUTOR_SAMEAS` in `site/site.env`, 47 gültige Blöcke);
(e) `?v=<Hash>` an Skripten, Stilen und Karten-Symbolen (`tools/versionen.mjs`, Prüfung im Bau, `test/versionen.test.mjs`).
Serverseitig (Repo `server`, Rolle `assess`, Vorlage `assess.caddy.j2`): versionierte Assets mit `web_cache_immutable`, `fragen/*.json` mit
noindex wie `data.<lang>.json` (die Dateien enthalten alle Lösungen). Brotli entfällt: der Server liefert zstd (rund 10 % kleiner als gzip), Brotli
kennt der Standard-Caddy nicht. Nicht umgesetzt aus dem Audit: „Ausprobieren“ direkt auf `/eidl/`, `llms.txt`, `lastmod`, Content-Signal, `favicon.ico`.

## 1.6.3: Die drei hohen Punkte des SEO-Audits (ausgeliefert am 2026-12-09)

Ausgeliefert 2026-12-09T22:05Z (UTC) aus `4450109`, Tag `v1.6.3`, vorher gepusht. Probelauf und echter Lauf gleich: 40 neue Dateien
(`eidl/fragen/*.de.json`), 49 geänderte, nichts gelöscht. Live 134 Dateien byte-gleich mit dem Bau, Über zeigt 1.6.3, Startseite
mit neuem Titel, `data.de.json` 73 KB gzip. Auf der Live-Seite unter der echten CSP durchgespielt: Kapitelseite, erste Frage mit Text,
Antwort mit Rückmeldung, keine Konsolenfehler.

Audit vom 2026-12-09 (Befunde unter `entwuerfe/seo-audit-2026-12-09/`, gitignoriert, Gesamtwert 78/100). Search Console
(Dienstkonto auf `sc-domain:konradvoelkel.com`): Sitemap verarbeitet ohne Fehler, Startseite, Karte und Kapitelseiten im Index,
17 assess-Seiten mit 46 Impressionen und 1 Klick in 90 Tagen; die Anfragen sind Erklärungen („perzeptron einfach erklärt“,
„was ist dimensionsreduktion“, „gradientenabstieg“). Umgesetzt: (1) Startseite Titel, H1 und Unterzeile (`siteTitle`, `siteH1`,
`siteTagline`); (3) statischer Erklärblock je Kapitelseite aus dem Graphen (`details.kapitelinfo`, Lernziele der Konzepte plus
Kapitel davor und danach), `noscript`-Hinweis, Kapitelüberschriften der Simpel-Karte verlinkt; (2) Fragen in `fragen/<kapitel>.<lang>.json`,
Index `data.<lang>.json` ohne Text (`n` statt `options`, `engine.js` liest `q.options?.length ?? q.n`), `ladeKapitel` und `kapitelDerFragen` in
`web/app.js`, Vorlade-Hinweis je Kapitelseite; `fragen` ist als Kapitelname reserviert. Im Browser-Panel geprüft: Kapitelseite (erste Frage
mit Text, Formeln), Runde „Hälfte der Vorlesung“ mit 12 Antworten und 19 nachgeladenen Kapiteldateien, keine Konsolenfehler. Nicht
geprüft: Fehlerweg bei fehlender Kapiteldatei im Browser, langsames Netz, die neue Seite in der Suche. Offen aus dem Audit: Metadaten
kürzen, Über überarbeiten, Tippflächen, Caching und Brotli (Serverkonfiguration), Strukturdaten, konradvoelkel.com verlinken.

## 1.6.2: Vorbereitung auf ein öffentliches Repo (ausgeliefert am 2026-12-09)

Ausgeliefert 2026-12-09T21:15Z (UTC) aus `315dfbe`, Tag `v1.6.2`, vorher gepusht. Probelauf und echter Lauf gleich: neu
`assets/katex/LICENSE`, geändert die Versionsangabe auf Über; live 94 Dateien byte-gleich mit dem Bau. Danach (nur Doku, ohne
neue Version): `LICENSE` enthält jetzt den reinen AGPL-Text, damit GitHub die Lizenz erkennt (ein eigener Kopfteil davor
verhinderte das); der Überblick (Code AGPL, Inhalte CC BY-SA, KaTeX MIT, Beitragsklausel) steht in `NOTICE.md`. Auf GitHub
gesetzt: Beschreibung, Startseite `https://assess.konradvoelkel.com/` und 13 Tags (Repo weiter privat).

Konrad: das Repo soll bald öffentlicher werden (Blogpost). Erledigt: `README.md` (Beschreibung, lokal bauen, Mitmachen mit
Issues und Pull Requests, Lizenz, Drittsoftware); Lizenz des Codes AGPL-3.0-or-later statt MIT (`LICENSE` mit
vollem Text, `package.json`, Plan; Konrads Ziel war, dass niemand ohne ihn mit dem Code Geld verdient; die AGPL verbietet
das nicht, verlangt aber Offenlegung geänderter, auch als Dienst betriebener Fassungen, andere Lizenzen wie PolyForm
Noncommercial wären nötig gewesen); Beitragsklausel (Urheber darf Beiträge auch anders lizenzieren); KaTeX-Lizenztext im Bau
nach `assets/katex/LICENSE`; Skriptpfade (`~/Sciebo/…`) nach `courses/eidl/quellen.local.yml` und Verweise auf interne
Ablagen aus dem Repo genommen (lokal in `CLAUDE.local.md`; beides gitignoriert; die Historie behält sie, Konrad: kein
Geheimnis). Die Commit-Adresse ist auf GitHub bestätigt (Commits sind dem Konto zugeordnet). Offen: nach dem
Public-Gehen im Impressum auf den Quellcode verlinken (AGPL §13 verpflichtet den Urheber dazu nicht, ist aber üblich).

## 1.6.1: Mathematische Grundlagen aus Wikipedia (ausgeliefert am 2026-12-09)

Ausgeliefert 2026-12-09T17:45Z (UTC) aus `2e4858f`, Tag `v1.6.1`, vorher gepusht. Probelauf und echter Lauf gleich: acht
Dateien inhaltlich neu (`eidl/data.de.json`, Kapitelseite, Karte und Simpel-Karte, Review-Seite, Über, Impressum,
`assets/i18n.js`), nichts gelöscht. Live 93 Dateien byte-gleich mit dem Bau, Über zeigt 1.6.1; kein Treffer für das frühere
Skript oder seine Autorinnen und Autoren in Startseite, Kapitelseite, Impressum, Über und den Daten.

Anlass: Das Hochschulskript, aus dem das Kapitel `mathe-grundlagen` stammte, darf als PDF nicht verbreitet werden (enthält
Kopien aus fremden Skripten, Nutzungsvereinbarung nur für die Lehre; Konrad nach einem ersten Gespräch mit einer der
Autorinnen, 2026-12-09). Konrad: für das EiDL-Assessment auf Wikipedia ausweichen, das Skript später als eigenes Spiel mit
den Autorinnen und Autoren, Data Science ebenso. Umgesetzt: neue Quellenart `art: wikipedia` in `werke` (Check,
Bau, Texte; `istWiki`, `wikiUrl` in `tools/course.mjs`), Fundstelle `quelle: {artikel, abschnitt}`, Link aus beiden
gebaut, Kapiteltexte neutral („Grundlage ist Wikipedia“), JSON-LD `WebSite` statt `Book`. Inhalt: 7 Konzepte und 31 Fundstellen
auf 22 Artikel (Titel bei der Wikipedia geprüft, jeder Abschnitt als Überschrift im geholten Artikeltext
nachgewiesen); `\subset` zu `\subseteq` (11 Stellen), `M_{m×n}(ℝ)` zu `ℝ^{m×n}`, `basiswechsel-eigenwerte-1` mit Basiswechselmatrix
$T$ statt Übergangsmatrix (Konvention entspricht dem Artikel „Basiswechsel (Vektorraum)“). Antworten unverändert. Die
Fragen sind eigene Aufgaben (Rechnungen), nicht aus Artikeln übernommen. MafIn aus dem Stand genommen: `werke/mafin.json`
und die Vor-Fassung des Kapitels liegen lokal in `entwuerfe/mafin/`; Seitentexte (Über, Impressum) nennen Wikipedia;
`werke.test.mjs` prüft PDF-Werke an einem Prüfling. `npm test` 153/153, `check --strict` 0/0. Unabhängige Durchsicht durch
einen Subagenten gegen die Artikeltexte: alle 32 Antworten und die neue Basiswechsel-Frage in Ordnung, kein Widerspruch zu den Artikeln;
vier Fundstellen daraufhin genauer gesetzt (Quantoren-Konzept, Negation der Implikation, Koordinaten im Basiswechsel,
Doppelsummen). Offen aus der Durchsicht, bewusst nicht geändert: das Konzept `symbol-sense` und `typisierung-raeume`
nennen je zwei Themen, ihre Fundstelle trägt eines (die Fragen haben eigene). Nicht geprüft: ob die Abschnitte in der Wikipedia in einem Jahr noch so heißen
(Artikel ändern sich; Nachziehen von Hand). Die Git-Historie seit `6bb68a6` zeigt den ersten Anlauf mit dem Hochschulskript (Titel, Autorennamen, Inhaltsverzeichnis,
Fragen); Konrad, 2026-12-09: das ist in Ordnung, auch für ein öffentliches Repo, es wird nichts umgeschrieben und niemand extra gefragt.

## 1.6.0: Teilen auf der Karte (ausgeliefert am 2026-12-09)

Ausgeliefert 2026-12-09T17:22Z (UTC) aus `f7ca0e0`, Tag `v1.6.0`, vorher auf `main` gepusht. Neu `assets/teilen.js`, geändert `eidl/karte/index.html`, `datenschutz/index.html`, `assets/i18n.js`, `insel.js`, `insel.css`; live `teilen.js` byte-gleich mit dem Bau.


Neu `web/teilen.js` (Bild, Link, Web Share, Kopieren, Speichern), Dialog in `web/insel.html`/`insel.js`, Texte `inselTeilen…`,
Abschnitt „Teilen“ in `texte/datenschutz.md`, `test/teilen.test.mjs`. Im Browser-Panel geprüft (Desktop, 375 px): Dialog,
Haken, Plakat 1080×1350 (Beitrag) und 1080×1920 (Story) in beiden Bildarten (Karte: Ausschnitt um die Inseln mit Stand, mit Häusern; Balken je Insel), Text. Nicht geprüft: Web Share auf echtem Gerät (im Panel gibt es `navigator.share` nicht, der Knopf bleibt
dort verborgen), Einfügen des Bilds in Messenger/Mastodon/LinkedIn, Kopieren in die Zwischenablage auf echten Geräten,
Bild in Dunkelmodus. Der Kartenausschnitt nutzt den Zeichenweg der Seite (`kartenFoto` in `insel.js`) mit anderer Kamera; bei weit verstreutem Stand ist die Karte im Plakat klein. Linkvorschau bleibt für alle das allgemeine Kartenbild.

## 1.5.4: Vorschaubild der Inselkarte (ausgeliefert am 2026-12-04)

Ausgeliefert 2026-12-04T01:56Z (UTC) aus `0b97f04`, Tag `v1.5.4`, vorher gepusht. Probelauf und echter Lauf gleich: neu
`assets/og/eidl-karte.de.png`, geändert `eidl/karte/index.html`, `assets/i18n.js` und die Versionsangabe auf Über. Live
92 Dateien byte-gleich mit dem Bau; das Bild antwortet mit 200 (image/png), `/eidl/karte/` nennt es als `og:image`.
Offen: wie es in einer echten Vorschau aussieht (Messenger, Mastodon; Caches der Dienste halten das alte Bild eine Weile).

Konrad: ist die Inselwelt auch das Vorschaubild der Karte? War sie nicht (`/eidl/karte/` teilte `eidl.de.png`).
Gewählt: im Bau erzeugt statt abfotografiert. `tools/karte-daten.mjs` (aus `build.mjs` gezogen, Bau byte-gleich:
`karte.de.json` unverändert) liefert dieselbe Geometrie wie die Seite; `tools/insel-vorschau.mjs` zeichnet daraus eine
SVG-Szene wie `insel.js` mit den Endfarben (alles ausgemalt, alle Fenster hell, Dekor, Schiffe), ohne Wunder und
Schatzinsel; `tools/vorschaubild.mjs` legt eine Tafel wie `.info` darüber (Textmessung mit inkscape) und schreibt
`web/og/eidl-karte.de.png` (1200×630, 444 KB). Ausschnitt: Zielinseln Neuron und Netz, Training im rechten Bereich,
dadurch alle drei Kontinente in ihren Farben im Bild, oben links Meer für die Tafel. `karten.json` führt je Inselbild
einen Hash der Szene; ändert sich Layout oder Symbol, meldet `npm test` das Bild als veraltet. `og:image:alt` beschreibt
das Bild (`ogKarteBild`). `--check` bestätigt: byte-gleich reproduzierbar. Die Farben in `insel-vorschau.mjs` sind
Kopien der Endfarben aus `insel.js`; ändern sie sich dort, hier mitziehen (kein Test merkt das).

## 1.5.3: Liste der Karte fest im HTML (ausgeliefert am 2026-12-04)

Ausgeliefert 2026-12-04T01:48Z (UTC) aus `89504f3`, Tag `v1.5.3`, vorher gepusht. Probelauf und echter Lauf gleich:
inhaltlich neu `eidl/karte/index.html`, `assets/insel.js`, `assets/i18n.js` und die Versionsangabe auf Über. Live 91
Dateien byte-gleich mit dem Bau; `/eidl/karte/` enthält 230 Konzepte im HTML.

SEO-Prüfung der neuen Seiten (Konrad: `/seo`, nur das Neue): Kopfdaten, Canonical, Open Graph, Sitemap (45 Adressen) und
robots stimmen auf `/eidl/karte/`, `/eidl/karte/simpel/` und `/ueber/`. Befund: `/eidl/karte/` hatte seit 1.5.0 im HTML
0 Konzepte, 6 Links und 2 h2 (bis 1.4.x an derselben Adresse 230 Konzepte, 240 Links, 41 h2), weil die Welt ein Canvas
ist und `baueListe()` die Liste erst im Browser baute; der Hinweis ohne JS versprach diese Liste. Jetzt schreibt
`inselListe()` in `tools/build.mjs` sie ins HTML (230 Konzepte, 40 Kapitel, weiterhin hinter dem Knopf „Liste“ mit
`hidden`), `baueListe()` hängt nur Stand und Klicks an. Ohne JS: Hinweis mit Link auf `simpel/`. Beschreibung auf
125 Zeichen gekürzt (vorher 187). Ladegewicht der Inselkarte etwa 190 KB gzip (Seite 69, Daten 62, Symbole 41, Skript
19); der Server liefert gzip, nicht Brotli. Im Browser-Panel geprüft: Liste vollständig, Stand je Konzept einmal,
Klick auf Konzept und Kapitel öffnet die Tafel. Offen: kein eigenes Vorschaubild für die Inselkarte (teilt das Kursbild).

## 1.5.2: Knopf „Ausprobieren“ auf Über (ausgeliefert am 2026-12-04)

Ausgeliefert 2026-12-04T01:41Z (UTC) aus `b3b73a0`, Tag `v1.5.2`, vorher gepusht. Probelauf und echter Lauf gleich:
inhaltlich neu nur `assets/style.css` und `ueber/index.html`. Live 91 Dateien byte-gleich mit dem Bau, Über zeigt
1.5.2 und den Knopf.

Konrad: wer über Google auf `/ueber/` landet, sieht nicht, wie man es ausprobiert; vor „Adaptiv, …“ gehört ein Knopf
„Ausprobieren“ mit Untertitel „ohne Anmeldung“ zur Hauptseite. `texte/ueber.md`: Platzhalter `__AUSPROBIEREN__` nach dem
ersten Absatz, `tools/build.mjs` setzt ihn wie `__VERSION__` ein (Link `../`), Stil `.page .ausprobieren` in
`web/style.css` (Planke in Markenfarbe). Test in `test/links.test.mjs`. Im Browser-Panel angesehen (hell).

## 1.5.1: Tipp zur Karte in der Auswertung, freundlicherer Rand am Desktop (ausgeliefert am 2026-12-04)

Ausgeliefert 2026-12-04T01:37Z (UTC) aus `be55951`, Tag `v1.5.1`, vorher nach GitHub gepusht (pre-push grün). Probelauf und
echter Lauf gleich: inhaltlich neu alle 42 Chatseiten (Wort „Karte“ im Kopf), `assets/{app.js,i18n.js,style.css}` und
Über, nichts gelöscht. Live 91 Dateien byte-gleich mit dem Bau, Über zeigt 1.5.1.

Konrad: die Karte ist vom Chat aus zu dezent verlinkt, die Auswertung soll auf sie hinweisen; der Chat könnte
freundlicher sein, vor allem nicht so dunkel links und rechts am Desktop (am Handy passt es). Gesehen: im Dunkelmodus
ist der Grund `oklch(0.18 …)`, neben der 46rem-Spalte nur leere, fast schwarze Fläche. `web/app.js`: `kartenTipp()` am
Ende jeder Auswertung (auch ohne Antwort in der Runde), Text nach `fortschritt.saving`, Knopf `${base}karte/` in neuem
Tab; nur Lesen, kein Speicher. `web/course.html`: Wort „Karte“ (`mapKurz`) neben dem Symbol ab 40rem, in
Markenfarbe. `web/style.css`: `body.chat` ab 52rem mit Wellenmuster wie die Vektorkarte neben einer 48rem-Spalte im
Grund mit feiner Kante; im Dunkelmodus Seitenfarbe aus `--tint-strong` (L ≈ 0,31) statt Grund (0,18). Im Browser-Panel
hell und dunkel geprüft: Rand, Tipp (Text für gemerkten Fortschritt, Link `/eidl/karte/`, `_blank`), Wort im Kopf;
Kapitelseite verlinkt `../karte/`. Nicht geprüft: Text ohne gemerkten Fortschritt im Bild (nur im Code), echtes Gerät.

## 1.5.0: Inselwelt wird die Karte der Inhalte, Ansicht Simpel/Schön/Schnucklig (ausgeliefert am 2026-12-04)

Ausgeliefert 2026-12-04T01:29Z (UTC) aus `d98f818`, Tag `v1.5.0`. Probelauf und echter Lauf gleich: neu
`eidl/karte/simpel/`, geändert `eidl/karte/`, `sitemap.xml`, `assets/{insel,karte}.{js,css}`, `assets/i18n.js` und die
Versionsangabe auf Über, gelöscht `eidl/inselkarte/`. Live 91 Dateien byte-gleich mit dem Bau; `/eidl/karte/` und
`/eidl/karte/simpel/` antworten mit 200 (mit CSP), `/eidl/inselkarte/` mit 404, Über zeigt 1.5.0.

Wünsche von Konrad: Schalter mit drei Stufen statt Schlicht/Schnucklig (Simpel = bisherige Karte), und die Inselwelt
ersetzt die Karte unter `eidl/karte/`, `eidl/inselkarte/` entfällt. Entschieden: gleich mit 1.5.0, die bisherige Karte
als Unterseite `karte/simpel/`, drei Knöpfe nebeneinander.

Bau (`tools/build.mjs`): `insel.html` nach `<kurs>/karte/` mit Titel, Beschreibung und Open Graph wie eine normale Seite
(`{{robots}}`, `{{og}}` statt festem noindex), `karte.html` nach `<kurs>/karte/simpel/` (Pfade eine Ebene tiefer,
Übungslinks über `karteBody(…, up)`), beide in der Sitemap; `inselkarte` aus den versteckten Seiten und `RESERVED`
entfernt. `karte` in `course.yml` ist Pflicht (`tools/course.mjs`). Schalter: Gruppe `#ansicht` auf beiden Seiten,
Stile gemeinsam in `web/karte.css` (`.karte-knoepfe`, `.karte-ansicht`); auf der Inselwelt Simpel als Link `simpel/`
mit dem gewählten Konzept im Anker, Schön/Schnucklig als Knöpfe (`aria-pressed`), `?ansicht=schoen` wählt Schön beim
Laden; auf Simpel Links `../?ansicht=schoen` und `../`, `web/karte.js` hängt den Anker an. Texte `inselSimpel`,
`inselSchoen`, `mapSimpelTitle`, neue `inselDescription`; `inselPageTitle`, `inselHeading`, `inselSchlicht` entfallen.
Hinweis auf beiden Karten oben unter dem Kopf; Tafel `max-height: calc(100dvh − 13,5rem)`, damit sie bei niedrigen
Fenstern die Knöpfe nicht verdeckt (vorher 9rem; mit der längeren Knopfzeile ging ein Klick auf Simpel ins Leere).

Im Browser-Panel geprüft (1024×768 und 375×812): `/eidl/karte/` zeichnet die Inselwelt; Konzept wählen, Simpel öffnet
`/eidl/karte/simpel/#definitionen-einsetzen` mit offener Tafel, Chat- und Übungslinks richtig, Schön führt zu
`/eidl/karte/?ansicht=schoen#definitionen-einsetzen` mit Schön gedrückt und offener Tafel; auf dem Handy liegen Knöpfe,
Legende und Zoom ohne Überdeckung. Nicht geprüft: echtes Handy, Ladezeit auf einem Handy von 2020. Wer
`/eidl/inselkarte/` als Lesezeichen hat, bekommt nach dem Ausliefern 404 (war unverlinkt und noindex).

## 1.4.2: Kein Springen auf dem Handy, Hilfe (ausgeliefert am 2026-12-04)

Ausgeliefert 2026-12-04T01:11Z (UTC) aus `01c91cf`, Tag `v1.4.2`. Probelauf und echter Lauf gleich: inhaltlich neu
`assets/insel.js`, `assets/insel.css`, `assets/i18n.js`, `eidl/inselkarte/index.html` und die Versionsangabe auf Über,
nichts gelöscht. Live 91 Dateien byte-gleich mit dem Bau; `/eidl/inselkarte/` antwortet mit 200 und der CSP und enthält
den Dialog, Über zeigt 1.4.2.

Konrad nach 1.4.1: Antippen klappt, aber die Karte „springt manchmal komisch“; dazu Wunsch nach einem Knopf Hilfe mit
Erklärung der Navigation. Ursachen des Springens in `web/insel.js`: (1) nach dem Zoomen mit zwei Fingern rechnete der
verbliebene Finger von `start` aus der Zeit vor dem Zoomen, die Karte sprang um den ganzen Fingerweg; jetzt beginnt er
neu an seiner Lage. (2) Der Browser meldet doppeltes Antippen auch als `dblclick`, das zoomte zusätzlich zum Öffnen der
Tafel; jetzt nur mit der Maus. (3) Ein laufender Flug (380 ms) überschrieb Ziehen und Zoomen; jede Eingabe hält ihn an.
(4) Flugziele werden vorab begrenzt statt am Ende nachzurucken; auf schmalen Schirmen landet das Ziel über der Tafel
statt dahinter. Zoomen mit zwei Fingern hält den Kartenpunkt zwischen den Fingern fest (vorher nur der Maßstab um die
jeweilige Mitte). Hilfe: `<dialog>` in `web/insel.html`, Abschnitte aus `inselHilfe…` in `web/i18n.js`
(`HILFE_TEILE` in `tools/build.mjs`); Hinweis nennt die Hilfe und liegt auf dem Handy über den Knöpfen statt auf ihnen.
Im Browser-Panel (375×812, nachgestellte Touch-Ereignisse) geprüft: nach Zwei-Finger-Zoom und Abheben eines Fingers folgt
die Karte dem anderen ohne Sprung; doppeltes Antippen zoomt nicht, Doppelklick mit der Maus schon; Dialog öffnet modal,
scrollt, Escape schließt. Nicht geprüft: echtes Handy. `npm test` 145/145, `check --strict` 0/0.

## 1.4.1: Antippen auf dem Handy (ausgeliefert am 2026-12-04)

Ausgeliefert 2026-12-04T00:49Z (UTC) aus `6424ec6`, Tag `v1.4.1`. Probelauf und echter Lauf gleich: inhaltlich neu nur
`assets/insel.js` und die Versionsangabe auf Über, nichts gelöscht. Live 91 Dateien byte-gleich mit dem Bau;
`/eidl/inselkarte/` antwortet mit 200 und der CSP, Über zeigt 1.4.1.

Fehler in 1.4.0, gemeldet von Konrad: auf dem Handy wählte kein Antippen etwas aus (auch nicht langes oder doppeltes).
Ursache: nach jedem Touch feuert `pointerleave`, und `web/insel.js` setzte dort die vorgemerkte Auswahl (`schwebe`)
zurück; das zweite Antippen fand also nie ein erstes. Jetzt nur noch bei der Maus. Dazu: Touch gilt erst ab 12 px
Bewegung als Ziehen (Maus 5 px); ein zweites Antippen innerhalb 1,5 s und 30 px bestätigt die vorgemerkte Auswahl, auch
wenn es knapp daneben trifft; `setPointerCapture` in try/catch; vorgemerkte Stadt gestrichelt, gewählte durchgezogen
umrandet; Antippen von freiem Inselland in der Übersicht (Zoom unter 0,5) fliegt zur Insel. Regressionstest in
`test/insel.test.mjs`. Im Browser-Panel mit nachgestellten Touch-Ereignissen geprüft (Server mit echter CSP): doppeltes
Antippen öffnet die Tafel, auch mit 5–9 px Versatz; erstes Antippen öffnet sie nicht; Inselland zoomt. Nicht geprüft:
echtes Handy. `npm test` 143/143, `check --strict` 0/0.

## 1.4.0: Wissenskarte, Phasen 3 bis 5 (ausgeliefert am 2026-12-04)

Ausgeliefert 2026-12-04T00:31Z (UTC) aus `2e54086` (enthält auch 1.2.0 und 1.3.0, die nicht einzeln ausgeliefert
wurden), Tag `v1.4.0`. Probelauf und echter Lauf gleich: 8 Dateien neu (Inselkarte, `karte.de.json`, Symbole, Renderer),
`assets/i18n.js` geändert, nichts gelöscht. Live 91 Dateien byte-gleich mit dem Bau (Seiten über ihre Verzeichnisadresse,
`…/index.html` leitet mit 308 um); `/eidl/inselkarte/` antwortet mit 200 und der CSP, Über zeigt 1.4.0.

Neue Seite `dist/eidl/inselkarte/` aus `web/insel.html`, `web/insel.js`, `web/insel.css` und `web/karte-geo.js` (Form der
Inseln, gemeinsam mit `tools/karte-layout.mjs`); der Bau führt sie wie die Review-Seite als versteckt (noindex, kein
Open Graph, nicht in der Sitemap, Waisenprüfung ausgenommen). Der Renderer zeichnet ins Canvas (Gelände in Kacheln, Symbole
als `Path2D` aus dem Sprite, weil die CSP `img-src 'self'` keine `data:`/`blob:`-Bilder erlaubt). `test/insel.test.mjs`
mit 8 Tests (kein Speicher, nur eigene Dateien, Texte aus i18n, Schwellen, gleiche Geometrie, versteckte Seite,
Geheimhaltung der Wahrzeichen, keine Bewegung bei reduzierter Bewegung).

Sichtprüfung im Browser-Panel mit einem Server, der die CSP der echten Seite schickt (keine Konsolenfehler), und
Testprotokollen im Speicher des Testbrowsers: unbesucht (ganze Skizze, Hinweis zum Merken), halb gelernt (Farben je
Insel, Fenster hell/dunkel/leer, Wahrzeichen als Bauplatz, Skizze und Farbe), alles gelernt (drei Wunder, Schatzinsel
mit Banner aus i18n), Konzepttafel mit Formeln und Wegen (ReLU: 6 Voraussetzungen, 76 freischaltbar), Liste,
Handybreite. Unterwegs behoben: Fahrzeuge im leeren Meer (negativer Rest bei `%`), Punkte- und Fensterzeile der Tafel,
Flug zur Tafel links, Ankerwechsel ohne Neuladen, Knöpfe über der Fußzeile, Namen bei kleinem Zoom.
Nicht geprüft: Leistung auf einem Handy von 2020 (Ziel 1,5 s bis zum ersten Bild, ≥ 30 Bilder/s), Touch auf einem
echten Gerät, Dunkelmodus der Tafel. Nicht gebaut: Ausmal-Animation für neu Gelerntes (im Plan optional).
`npm test` 142/142, `check --strict` 0/0.

## 1.3.0: Wissenskarte, Phase 2 (gebaut 2026-12-04, ausgeliefert mit 1.4.0)

Symbole nach Node portiert: `tools/karte-symbole/lib.mjs` (Zeichenbibliothek) von Hand, die Motive (`wz-mathe-ds.mjs`,
`wz-eidl.mjs`, `haeuser.mjs`, `dekor.mjs`, `wunder.mjs`) von drei Subagenten. Abnahme mit einem Vergleichsskript
(nur lokal, `entwuerfe/karte-proto/vergleich.mjs`): jedes der 96 portierten Symbole Element für Element und Zahl für
Zahl (auf 0,11) gleich der Python-Fassung, Fensterplätze gleich `fenster.json`; selbst nachgeprüft. Neu dazu der
Bauplatz. `tools/karte-symbole.mjs` sammelt alles, erzeugt die Skizzen, nimmt den Bannertext der Schatzinsel heraus
und schreibt Sprite (`assets/karte-symbole.svg`, 493 KB roh) und Manifest (`assets/karte-symbole.json`), zusammen
27 KB Brotli. `test/karte-symbole.test.mjs` mit 9 Tests. Kontaktbogen aus Node gegen den Prototyp angesehen: gleich.
`npm test` 134/134, `check --strict` 0/0. Der Python-Prototyp wird nicht mehr gebraucht. Committet als `a5ee8e9`.

## 1.2.0: Wissenskarte, Phase 1 (gebaut 2026-12-04, ausgeliefert mit 1.4.0)

`karte` in `courses/eidl/course.yml` (3 Kontinente, 9 Inseln, 40 Wahrzeichen mit Motiv), Check in
`tools/course.mjs`, Layout `tools/karte-layout.mjs` (portiert aus dem Prototyp; Zufälle je Insel aus der Id
statt einer durchlaufenden Folge, kein Lernstand im Layout, Dekor mit festen Schwellen), der Bau schreibt
`dist/eidl/karte.de.json` (254 KB roh, 47 KB Brotli). `test/karte.test.mjs` mit 12 Tests (Check-Regeln,
Determinismus, keine Überlappung, Netz zusammenhängend, Leserichtung, Schilder, Dekor, Budget, Schnappschuss
`test/karte-lage.json`). Gesamtbild aus den Baudaten gegen den letzten Prototyp-Stand verglichen: gleiche
Anordnung. `npm test` 125/125, `check --strict` 0/0. Committet als `60fe03c`.

## Search Console (2026-11-27, nichts ausgeliefert)

Die Sitemap war seit dem 2026-11-26 eingereicht (gelesen am 26.11., Erfolg, 43 Seiten); live hat sie seit 1.1.0
44 Adressen. Am 2026-11-27 neu eingereicht, damit Google sie neu liest. Offen: ob der nächste Lesestand 44
Seiten zeigt.

## 1.1.5: Aufräumen vor dem Öffentlichmachen (ausgeliefert am 2026-12-01)

Aus `fe011ab`, Tag `v1.1.5`. Probelauf: nur `ueber/index.html` inhaltlich neu, sonst Zeitstempel. Live 84 Dateien
byte-gleich mit dem Bau. Der Durchlauf vom 2026-11-11 liegt nicht mehr im Repo (`entwuerfe/`, ignoriert), die Quellenpfade
stehen mit `~`, Verweise auf alte Klausuren sind entfernt. Vor dem Public-Gehen offen: die Sichtbarkeit von MafIn
(Namen und Titel stehen im Repo und in der Historie) und ob die Historie bleibt, wie sie ist.

## 1.1.4: Lücken der Fragenbank (ausgeliefert am 2026-11-27)

Ausgeliefert 2026-11-27T15:33Z (UTC) aus `62d80c6`, Tag `v1.1.4`: alle 84 Dateien live byteweise gleich dem
Bau, Über zeigt 1.1.4.

Die Liste „Offen, weil es am Skript hängt oder neue Fragen bräuchte“ (Abschnitt vom 2026-11-11) war
größtenteils schon erledigt. Nachgesehen am 2026-11-27: ohne Frage der Stufe 3 waren nur noch
`destillation-anwendungen`, `typisierung-raeume` und `strukturelle-substitution`; `deep-learning-definition-5`
gibt es nicht mehr; `vae-elbo-einordnung-2` (linearer AE gegen PCA) hängt richtig, weil das VAE-Kapitel
genau das im Absatz „Was hat das mit PCA und EM zu tun?“ behandelt; zu BLEU gibt es 4 Fragen, nicht 7.
Cross-Attention nennt das Skript nur in einer Bildbeschreibung und in Lesetipps; eine Frage ginge über das
Skript hinaus, also keine.

Neu: `destillation-anwendungen-5`, `typisierung-raeume-5`, `strukturelle-substitution-6` (Stufe 3; die
beiden aus MafIn gegen das PDF geprüft, Definition der Potenzmenge und der Komposition) und
`modell-auf-gpu-5` (Colab, Stufe 1; das Konzept nennt Colab jetzt in der Zusammenfassung). Jedes Konzept hat
damit eine Frage der Stufe 3. Unabhängige Durchsicht durch einen Subagenten gegen Skript und PDF: alle
Lösungen richtig, Rechnungen nachgerechnet; übernommen: die richtige Option der Destillationsfrage
umformuliert (sonst fast wörtlich aus dem Skript, also kein Transfer), $M = \{1, 2, 3\}$ statt der Menge
aus `typisierung-raeume-3`, Erklärung zu $\{\emptyset\} \subset \mathcal{P}(M)$ ausdrücklich, Klammern
in $f \circ (g \circ f^{-1})$ (MafIn definiert nur die zweistellige Komposition), ein plausiblerer
Ablenker (`accelerate`) statt „das einzige Modell ohne GPU“. `check --strict` 0/0, 983 Fragen, `npm test` 113.

## 1.1.3: Unterbau statt Sackgasse (ausgeliefert am 2026-11-27)

Ausgeliefert 2026-11-27T15:03Z (UTC) aus `b2a0a1b`, Tag `v1.1.3`: alle 84 Dateien live byteweise gleich dem
Bau (HTML über die Verzeichnisadresse, `…/index.html` leitet mit 308 dorthin um), Über zeigt 1.1.3.

Bis 1.1.2: Wer die Voraussetzungen eines Levels oder Kapitels früher verfehlt hatte, kam dort nicht weiter
(`levelStand` „fest“, die Runde endete ohne Frage, angeboten nur „von vorn“ und ein anderes Level). Am echten
Kurs traf das, mit den direkten Voraussetzungen je zweimal verfehlt, 33 Kapitelseiten. Jetzt fragt die Runde,
wenn im Level nichts mehr in Reichweite ist, den Unterbau (`#nextFoundation` in `web/engine.js`, DEVELOPMENT_PLAN
§3): die nicht tragenden Voraussetzungen darunter, die selbst in Reichweite sind, zuerst die, an der am
meisten hängt, leicht, mit einer Hinweiszeile im Chat (`foundation` in `web/i18n.js`). Dazu zwei Regeln:
Eine Voraussetzung trägt auch, wenn sie in dieser Runde nur richtig beantwortet wurde (`carries`), und so ein
Konzept ist nie „Lücke“. Ohne die erste ging im Browser die ganze Kapitelrunde Backpropagation (20 Fragen) an
den Unterbau; ohne die zweite stand „Lücke, geprüft“ neben 20 von 20 richtig (58 von 190 simulierten Runden).
„fest“ bleibt nur, wenn der Unterbau keine Fragen hat; am echten Kurs hat jedes Konzept welche.

`npm test` 113 (neu: Unterbau am Spielgraphen, Kapitelrunden nach verfehlten Voraussetzungen am echten Kurs für
vier Kapitel und fünf Seeds), `check --strict` 0/0. `tools/simulate.mjs` (Runden ohne Vorgeschichte) praktisch
unverändert. Am echten Kurs, alles richtig nach verfehlten direkten Voraussetzungen: jede der 33 Kapitelrunden
kommt ins Kapitel, meist nach so vielen Unterbau-Fragen, wie es direkte Voraussetzungen gibt. Im Browser-Panel
unter der CSP auf `/eidl/backpropagation/` mit 14 verfehlten Antworten im Speicher: Hinweiszeile, vier
Unterbau-Fragen, dann das Kapitel, eingestreut weitere Grundlagen; 20 von 20, „Das sitzt“ drei
Kapitelkonzepte, als Lücke nur ein Konzept aus den früheren Fehlern, das in der Runde nicht dran war; danach
„Noch eine Runde“. Nur eigene Anfragen, Speicher danach geleert.

## 1.1.2: Weiter üben mit Fragen, die noch nicht dran waren (ausgeliefert am 2026-11-26)

Ausgeliefert 2026-11-26T22:28Z (UTC) aus `b348966`, Tag `v1.1.2`. Geändert: `app.js`, `engine.js`,
`i18n.js` und die Versionsanzeige auf der Über-Seite; danach alle 84 Dateien live byte-gleich mit `dist`.

Konrad am 2026-11-26 nach 1.1.1: Die Kapitelrunde sagte „sitzt alles … hätte nichts mehr zu fragen“, die
Review-Seite zeigte aber zahlreiche Fragen, die nie gestellt wurden. Ursache: Die Engine fragt ein Konzept,
bis es sitzt (p ≥ 0,85), meist nach ein, zwei Fragen; im ersten Level waren nach 9–11 Fragen alle 7
Konzepte sicher, 19–21 von 30 Fragen nie gestellt. Die Meldung aus 1.1.1 war damit falsch. Neu: Üben
(`practice` in der Session, `ungestellt` in `web/engine.js`): nur noch nie gestellte Fragen, auch bei
Konzepten, die sitzen, mit Reichweite und Diagnose wie sonst. Die Meldung nennt die Zahl, das Menü bietet
„Weiter üben (neue Fragen: k)“ an, „von vorn“ erst, wenn keine neue übrig ist.

`test/runden.test.mjs` um drei Tests erweitert: erstes Level, 10 Seeds, nach der ersten Runde kommt beim
Üben jede übrige Frage genau einmal (eine Übungsrunde); das größte Kapitel (`autograd-berechnungsgraph`,
40 Fragen, Kapitelrunde höchstens 20) über mehrere Übungsrunden durch alle Fragen; Patzer beim Üben
machen das Level wieder offen. `npm test` 111. Im Browser-Panel unter der CSP auf der Kapitelseite
`/eidl/mathe-grundlagen/` alles richtig gespielt: 9 Fragen, Meldung mit „(21)“, „Weiter üben“ 20 neue,
dann 1, danach „alle Fragen dazu hattest du schon“ und „Von vorn“; 30 Fragen, keine doppelt, Konsole leer.

## 1.1.1: keine leere „Noch eine Runde“ (ausgeliefert am 2026-11-26)

Ausgeliefert 2026-11-26T22:20Z (UTC) aus `03d523e`, Tag `v1.1.1`. Geändert: `app.js`, `engine.js`,
`i18n.js` und die Versionsanzeige auf der Über-Seite; danach alle 84 Dateien live byte-gleich mit `dist`.

Konrad am 2026-11-26: nach dem ersten Level ganz durchgespielt sei es seltsam, dass „Noch eine Runde“ in der
Auswertung landet, ohne dass es weitergeht oder zu Ende ist. Ursache: Die neue Runde rechnet die Antworten
der ersten mit, alles sitzt, `next()` ist sofort null, die Seite ging ohne Frage in die Auswertung
(„Noch keine Frage beantwortet“) und bot dasselbe Menü wieder an. Mit den echten Daten nachgestellt: wer
alles richtig hat, ist nach 10–14 Fragen fertig, jede weitere Runde hätte 0 Fragen. Neu `levelStand` in
`web/engine.js` (offen, fertig, fest), die Seite fragt es nach jeder Runde und beim Start eines Levels.
`fest` (nichts zu fragen, obwohl nicht alles sitzt) gibt es wirklich: Wer Voraussetzungen unterhalb eines
Levels früher verfehlt hat, kommt an dessen Konzepte nicht heran; `test/engine.test.mjs` zeigt es am
Spielgraphen.

`test/runden.test.mjs` (neu): erstes Level, 20 Seeds alles richtig, 10 Seeds nichts richtig über vier
Runden, 20 Seeds gemischt bis fertig; nie eine angebotene Runde ohne Frage. `npm test` 108. Im
Browser-Panel unter der CSP das erste Level ganz durchgespielt (11 von 11): danach die Meldung und „Weiter
mit „Notwendige Vorkenntnisse““, „Anderes Level“, „Von vorn, ohne frühere Antworten“; das Level noch einmal
gewählt gibt keine leere Runde, „von vorn“ und „Weiter mit“ starten Runden, Konsole leer.

Offen:
- Ein Ende-zu-Ende-Test im echten Browser (Klicks durch die Seite) bräuchte eine neue Abhängigkeit, etwa
  Playwright; bisher gibt es nur den Test an Engine und Fortschritt und den Durchlauf im Browser-Panel.

## 1.1.0: Mathematische Grundlagen aus MafIn (ausgeliefert am 2026-11-26)

Ausgeliefert 2026-11-26T22:05Z (UTC) aus `ae00763`, Tag `v1.1.0`. Probelauf vorher: eine neue Seite
(`eidl/mathe-grundlagen/`), 14 geänderte Dateien, nichts gelöscht. Danach alle 84 Dateien live byte-gleich mit
`dist`; die Kapitelseite antwortet 200 ohne `X-Robots-Tag`, die Review-Seite weiter mit noindex.

**Quelle versteckt** (Konrad, 2026-11-26): `werke.mafin.sichtbar: versteckt`, bis Andreas Rätz und Nadja
Valentin Rückmeldung gegeben haben. Die Seite nennt MafIn dann nirgends; der Bau bricht ab, wenn Titel oder
ein Autorenname in einer Textdatei von `dist` steht. Dafür heißt das Kapitel jetzt `mathe-grundlagen` statt
`mafin/mathe-grundlagen` (Adresse `/eidl/mathe-grundlagen/`, vorher noch nicht ausgeliefert), und das Werk
steht nur in `course.yml`. Impressum und Über sagen bei versteckt „bei den mathematischen Grundlagen vorerst
noch nicht“ statt der Quelle; die Lizenzzeile gilt jetzt für alle Fragen der Seite. Alle drei Stellungen
gebaut und angesehen: versteckt im Browser-Panel unter der CSP (Kapitelseite ohne Quellzeile und mit neutraler
Beschreibung, Rückmeldung nur mit „?“, Karte ohne Fundstelle und ohne Skript-Knopf, Impressum, Konsole leer);
angezeigt und verlinkt (Platzhalter-URL) nur in den gebauten Dateien: Quellzeile, `isBasedOn`, Fundstelle,
`#page=27` für S. 18. `werke/mafin.json` trägt dafür die PDF-Seite je Fundstelle. `npm test` 103.

Konrad am 2026-11-26: ein viertes Level vor den Vorkenntnissen, Quelle das Skript „Mathematik für Informatik“
(Rätz, Valentin, Fassung vom 5. Mai 2026), Fundstellen möglichst semantisch. Ausgangspunkt war ein Entwurf
(`entwuerfe/hintergrundwissen-grundlagen.yml`, nicht im Repo); was MafIn nicht behandelt, ist weggefallen
(Indikatorfunktionen, Iverson-Klammer, gebundene Variablen, Spur), Fragen auf MafIn-Notation umgeschrieben
(⊂, $M_{m\times n}(\mathbb{R})$, $A^T$, $[v]_B$, $U_B^{B'}$), Fehler des Entwurfs behoben (u. a.
`variablenbindung-scope-4` fachlich falsch, eine symmetrische Verkettung, die die Reihenfolge nicht prüfte).
Unabhängige Durchsicht: alle 30 Lösungen richtig, nichts fachlich falsch; eingearbeitet wurden eine neue
`definitionen-einsetzen-2`, eine umgebaute `quantoren-negation-4` (höchstens eine Wahr/Falsch-Frage je
Konzept), neue Optionen für `symbol-sense-3` (die richtige verriet sich durch Länge), eine Erklärung, eine
Stufe, die Richtung zweier Kanten und genauere Fundstellen. Dabei zwei Schwächen des neuen Werkzeugs gefunden
und behoben: Stichwörter trafen auch Teilwörter und Überschriften.

Alle Rechnungen mit Python nachgerechnet. `check --strict` 230 Konzepte, 979 Fragen, 0/0; `npm test` 100;
23 Fundstellen aufgelöst. Simulation: die alten Levels wie bisher; das neue Level hat nur 7 Konzepte, bei „kann
nichts“ sind 12 % der Einordnungen falsch (geratene Treffer wiegen bei so wenigen Konzepten schwer, Plan §3
nennt 5–10 %). Im Browser-Panel unter der CSP: Kapitelseite nennt MafIn als Grundlage, die Rückmeldung zeigt
„Nachlesen: „Mathematik für Informatik“ (…), Abschnitt 2.1 „Quantoren“, S. 35, Stichwort …“, die Karte statt
des Skript-Knopfs die Fundstelle, Konsole leer.

Offen:
- Rückmeldung von Andreas Rätz und Nadja Valentin (Konrad fragt). Dann `sichtbar: angezeigt` oder, wenn
  verlinkt werden darf, `sichtbar: verlinkt` mit `url`; Version heben, ausliefern.
- Mehr Fragen je Konzept würden die Einordnung im kleinen Level verbessern.

## 1.0.0: Veröffentlichung (ausgeliefert am 2026-11-25)

Ausgeliefert 2026-11-25T16:31Z (UTC) aus `0dbea8c`, Tag `v1.0.0`, nachdem die Sitzung „VPS config“ Caddy um
17:31 Ortszeit ohne das globale `X-Robots-Tag` ausgespielt hatte (`assess_noindex: false`; Review und
Kursdaten behalten `noindex, nofollow`, Konrad dort: „Yes, data noindex“). Live: alle 83 Dateien byteweise
gleich dem Bau; `robots.txt` erlaubt alles und nennt die Sitemap; `sitemap.xml` 43 Adressen, alle 200, keine
Review; `/`, `/eidl/`, Karte, Kapitelseite, Über ohne `X-Robots-Tag`, ohne Meta-`noindex`, ohne Banner;
`/eidl/review/` und `/eidl/data.de.json` mit `X-Robots-Tag: noindex, nofollow`, die Review-Seite dazu mit
Meta-`noindex`; Über zeigt 1.0.0.

Elisas Rückmeldung war positiv; Konrad am 2026-11-25: kein `noindex` mehr, eine Sitemap, die Review-Seite
bleibt nach der Veröffentlichung, aber nirgends verlinkt (und, auf Rückfrage, mit `noindex`). Im Repo:
`STAGING=0`, die Review-Seite wird unabhängig davon gebaut; der Bau bricht ab, wenn eine Seite auf sie
verlinkt, sie kein `noindex` trägt oder in der Sitemap steht (`verlinktAuf` in `tools/links.mjs`, mit Test).
Im Bau: `robots.txt` erlaubt alles und nennt die Sitemap, `sitemap.xml` 43 Adressen ohne Review, Meta-`noindex`
nur auf `eidl/review/`, kein Banner. `npm test` 93 grün, `check --strict` 0/0.

Offen:
- Ob auch das DS-Skript verlinkt, ist offen (`docs/SKRIPT_LINKS.md`). Das EiDL-Skript verlinkt seit 2026-11-26.

## 0.13.0-alpha: Karte, Ränder, Browserpolitik, Nachzug auf EiDL `f71f0fd` (ausgeliefert am 2026-11-23)

Ausgeliefert 2026-11-23T15:54Z (UTC) aus `680d8b1`, Tag `v0.13.0-alpha`. Probelauf vorher: nichts neu, nichts
gelöscht, neun Dateien in der Größe geändert. Live: alle 82 Dateien byteweise gleich dem Bau, Über-Seite
zeigt 0.13.0-alpha; Karte mit 39 Abschnitten und 223 Karten, Ziehen 41–54 ms Stil für 120 Bewegungen,
eingeklappte Liste der Auswertung erst beim Öffnen gebaut, Konsole leer.

Siehe `CHANGELOG.md`. Nachgesehen in Chrome (headless, DevTools-Protokoll, Kopfzeilen der Live-Seite):
39 Abschnitte, je Überschrift und Liste, jede der 222 Karten im eigenen Kapitel; im Baum der Hilfsmittel
folgt auf jede Kapitelüberschrift ihre Liste. Klick auf eine Kapitelüberschrift und in der Übersicht auf
eine Kapitelfläche holt das Kapitel ins Bild, Tafel geht. Ziehen, 3 × 120 Bewegungen: Stilberechnung
78–118 ms gegen 4100–6500 ms live (0.12.0), kein Layout. Ränder: 3,5:1 auf Weiß, 3,1:1 auf dem Kartengrund
(hell), 3,5:1 und 3,3:1 (dunkel). Auswertung mit 61 gemeisterten Konzepten: die Liste ist leer bis zum
Aufklappen, danach 61 Einträge, beim zweiten Aufklappen nicht doppelt. Bei 375 px kein Überlauf auf Start,
Kurs, Kapitel, Karte, Über, Review; Konsole leer; dunkler Modus und Telefon angesehen. `npm test` 92 grün,
`check --strict` 0 Fehler. `tools/skriptlinks.mjs --einfuegen` an einer Kopie von EiDL `f71f0fd`: 27
Dateien, `--pruefen` danach Exit 0, das `check_doku.py` des Skripts meldet dasselbe wie vorher.

Skript-Nachzug auf EiDL `f71f0fd` (25 Commits seit `e65086e`; DS unverändert auf `f6dd65d`), Ablauf
`docs/SKRIPT_NACHZUG.md`. Gebaut in einem Worktree im Scratchpad, der Checkout blieb unberührt. Neuer
prüfbarer Stoff nur in Kap. 11 („Vier Rechnungen mit zwei ReLUs“, Knickregel); Kap. 9 bekam die
Aufzeichnung VL 6 und eine Richtigstellung ($\operatorname{ReLU}(x) + \operatorname{ReLU}(-x) = |x|$, an der Tafel
fälschlich 0), Kap. 12 beruft sich auf die Knickregel, sonst Umformulierungen, „Setzt voraus“-Zeilen und
Forumszeilen. Anker: 0 fehlen, 2 neu. Ein Agent schrieb nach, ein zweiter sah durch:
- Neu: Konzept `relu-knickregel` (Anker `vier-rechnungen-mit-zwei-relus`) mit `relu-knickregel-1` bis `-5`.
  Durchsicht: nichts fachlich falsch; in `-4` ein Ablenker ersetzt, der zu leicht zu verwerfen war.
- Kanten: `relu-interpolation-quadrat` und `stufe-aus-neuronen` setzen `relu-knickregel` voraus;
  `universelle-approximation-satz` setzt `multiplikation-polarisation` und `interpolation-vs-extrapolation`
  voraus (das Skript nennt Kap. 12 als Voraussetzung von Kap. 13); `orthogonalitaet` bei
  `minimale-norm-implizite-regularisierung` fiel dadurch als transitiv weg. Drei Fragen von
  `relu-stueckweise-linear` zeigen auf die neuen Unterabschnitte.
- Keine Frage behauptete den Tafelfehler. Kap. 14 und 21 nennen Kap. 12 als Voraussetzung, gemeint ist das
  PyTorch-Handwerk, und das steht als `linear-relu-layer` schon im Graphen: keine Kante.
- `check --strict` 223 Konzepte, 949 Fragen, 0/0; `npm test` 92; Simulation im Rahmen von DEVELOPMENT_PLAN
  §3; `skriptstand` Exit 0.

Befunde am Skript (nicht geändert, Skript nur auf Konrads Wort):
- Kap. 9 sagt, ein Trainingsschritt koste etwa das Doppelte einer Inferenz, die Folie VL 6 jetzt etwa das
  Dreifache. `forward-backward-pass` (summary, Erklärung von `-4`) folgt dem Skript; zieht das Skript nach,
  ziehen beide Stellen mit.
- Richtigstellung in Kap. 9: „Nachgesehen wurde nur der Fall $x < 0$“ trägt nicht, auch für $x < 0$ ist die
  Summe $-x$, nicht 0. Die Rechnung im Kasten stimmt.
- Kap. 11: „rechnet der übernächste Abschnitt nach“ meint wohl den nächsten.
- Kap. 14 „Setzt voraus“ nennt für das Bauen in PyTorch Kap. 12; es steht in Kap. 11 („Layer, nochmal“).


## 0.12.0-alpha: Karte, Kontrast, Pfad (ausgeliefert am 2026-11-22)

Ausgeliefert 2026-11-22T13:27Z (UTC) aus `4456706`, Tag `v0.12.0-alpha`. Probelauf vorher: nichts neu, nichts
gelöscht, Kursdaten unverändert. Live: alle 82 Dateien byteweise gleich dem Bau; Karte als `main`, Konsole
leer, keine fremde Anfrage, Speicher leer.

Die weiteren Befunde aus `docs/MODERN_WEB_GUIDANCE.md`, siehe `CHANGELOG.md`. Nachgesehen in Chrome (headless,
DevTools-Protokoll, Kopfzeilen der Live-Seite) mit einem eingeschalteten Testfortschritt: alle 222 Karten tragen
den Stand im Namen; Landmarken banner, main „Karte aller Kapitel und Konzepte“, contentinfo; Enter auf einer
Karte setzt den Fokus auf den Titel der Tafel, Escape schließt sie und gibt den Fokus an die Karte zurück, ein
Knopf in der Tafel setzt ihn wieder auf den Titel; Pfeiltaste mit Fokus auf einer Karte verschiebt; Rad mit
`deltaX` verschiebt ohne Zoom; Kante von „gemeistert“ jetzt im Farbton der Aprikose (oklab-Winkel ~48°
statt 11°); `#%E0` ohne Fehler. Kontrast nachgerechnet: Punkte 3,83:1, Meldelink 6,04:1 (hell). Bei 375 px
kein Überlauf auf Start, Kurs, Kapitel, Karte, Über und Review; Konsole leer. `npm test` 88 grün,
`check --strict` 0 Fehler.

Offen:

- Firefox und WebKit gegenprüfen, mit echtem Screenreader hören.
- Nicht gemacht: `hidden="until-found"` für die Suche in der Übersicht; `text-wrap`, Reduced Motion für
  `.cards a`; `modulepreload`. (Die übrigen Punkte dieser Liste in 0.13.0-alpha.)

## 0.11.0-alpha: Befunde aus Modern Web Guidance (ausgeliefert am 2026-11-22)

Ausgeliefert 2026-11-22T12:34Z (UTC) aus `fd3f17e`, Tag `v0.11.0-alpha`. Probelauf vorher: nichts neu, nichts
gelöscht. Live: alle 82 Dateien byteweise gleich dem Bau; Antwortgruppe benannt, alle Knöpfe mit
`aria-labelledby`, MathML im Verlauf, Konsole leer, keine fremde Anfrage.

Geprüft am 2026-11-21 gegen Commit `64a6d70` der Leitfäden (Einzelheiten `docs/MODERN_WEB_GUIDANCE.md`);
die fünf wichtigsten Abweichungen behoben, siehe `CHANGELOG.md`. Nachgesehen in Chrome (headless, über das
DevTools-Protokoll, mit den Kopfzeilen der Live-Seite): jeder der 3640 Antworttexte ergibt einen Knopf mit
Namen (vorher 1143 ohne); die Antwortgruppe heißt wie Frage bzw. Urteil, der Fokus springt nach dem Klick
auf die Gruppe und dann auf den ersten neuen Knopf; Fokusring bei emulierten Forced Colors sichtbar (Chat
und Karte); bei 375 px kein Überlauf, sichtbar unverändert, Konsole leer. `npm test` 88 grün,
`check --strict` 0 Fehler.

## 0.10.3-alpha: Startseite angeglichen (ausgeliefert am 2026-11-18)

Ausgeliefert 2026-11-17T23:44Z (UTC) aus `8e1af26`, Tag `v0.10.3-alpha`. Probelauf vorher: Startseite,
Vorschaubild, `i18n.js`, `style.css`, Über, Impressum, Datenschutz (deren `og:image:alt` folgt dem Bildtext);
nichts neu, nichts gelöscht. Live: alle 82 Dateien byteweise gleich dem Bau; Startseite mit neuem Titel,
Unterzeile und Autorenzeile, Konsole leer, keine fremde Anfrage, Speicher leer.

Aus der SEO-Analyse der Startseite (PageSpeed mobil und Desktop 100, Barrierefreiheit 100; offen waren nur
Texte): Titel und Beschreibung tragen „Assessment-Center“, „Prüfungssimulator“ und „mündliche Prüfungen
vorbereiten“; unter der Überschrift „Vorlesungsskripte im Chat abfragen“ (Konrads Wunsch); eine Zeile, wer
dahintersteht. Vorschaubild neu gezeichnet, `--check` grün. Bei 375 px angesehen, nichts läuft über.

## Skript-Nachzug auf EiDL `e65086e`, DS `f6dd65d` (2026-11-18, nichts auszuliefern)

- EiDL: 26 Commits seit `b4868bf`, 29 Kapiteldateien, 248 neue Zeilen, 7 gestrichene. Alles gelesen (Diff in
  der Arbeitsliste von `skriptstand`): Einleitungsabsätze, die den Kapitelinhalt zusammenfassen, „In
  Worten“-Sätze zu bestehenden Gleichungen, Alt-Texte, Herkunftszeilen, „Setzt voraus“-Zeilen, Glossar-Links,
  „Weiterlesen“-Kästen; die gestrichenen Zeilen sind umformulierte Einleitungen. Kein neuer prüfbarer Stoff.
  Drei Stellen eigens geprüft: Die VAE-Bemerkung „Rauschquelle vs. Prior“ (Grundlage von
  `vae-verlustfunktion-3`) steht weiter da, nur hinter dem neuen „In Worten“; die Breite $d + D + 2$ im neuen
  „In Worten“ zur universellen Approximation steht schon so in `approximation-tiefe-breite`; die Folie VL 6
  hat nur einen umnummerierten Ablaufplan. Ergebnis: keine Frage und kein Konzept geändert, Schritte 2–4 aus
  `docs/SKRIPT_NACHZUG.md` ohne Arbeit, darum ohne Agenten.
- DS: drei Commits, nur Bau und CI (`5a5bb8c`, `85afbb1`, `f6dd65d`), keine Seiten.
- Anker neu eingelesen: unverändert (0 fehlen, 0 weg, 0 neu). `check --strict` 0/0, `npm test` 87, Simulation
  wie bisher, Bau byteweise gleich der Live-Seite.
- Der Checkout des EiDL-Skripts stand auf dem Zweig `theme-2.1.1` einer anderen Sitzung. Gebaut wurde deshalb
  `origin/main` in einem Worktree im Scratchpad; `skriptstand` hat dafür `--quelle <präfix>=<pfad>`.

## 0.10.2-alpha: WebSite-Knoten, Search Console, Ladezeit, Startseite (ausgeliefert am 2026-11-18)

Ausgeliefert 2026-11-17T23:20Z (UTC; 00:20 MEZ am 18.) aus `b87409b`, Tag `v0.10.2-alpha`. Probelauf vorher:
Kurs- und 39 Kapitelseiten, Startseite, `app.js`, nichts neu, nichts gelöscht. Live: alle 82 Dateien
byteweise gleich dem Bau; Startseite mit neuer Überschrift und `WebSite`-Knoten; `/eidl/` mit genau einer
Begrüßung, Daten per preload in einer Anfrage, Konsole leer, keine fremde Anfrage, Speicher leer.
**PageSpeed Insights danach** (`/eidl/`): mobil Performance 100 (vorher 94), LCP 0,8 s (vorher 3,0 s),
CLS 0, TBT 10 ms; Desktop 100, LCP 0,2 s. SEO 69 nur wegen `noindex`.


- **Ladezeit** (aus dem vierten SEO-Lauf, PageSpeed Insights mobil am 2026-11-18: Performance 94, LCP 3,0 s,
  weil die Begrüßung erst nach `data.de.json` kam, 6,3 MB, zstd 349 KB, gzip 409 KB): Die Kursseite bringt
  die Begrüßung als `.msg.bot.hallo` im HTML mit, `app.js` begrüßt dann nicht noch einmal; `course.html`
  lädt die Daten per `<link rel="preload" as="fetch" crossorigin>`. Lokal unter der CSP gemessen: eine
  einzige Anfrage nach den Daten (vom preload, `fetch` übernimmt sie), LCP ist die Begrüßung nach 356 ms,
  genau eine Begrüßung, Konsole leer; auf einer Kapitelseite ebenso eine Anfrage, die Runde startet.
- **Startseite** (Konrads Wunsch, 2026-11-18): Überschrift „Multiple-Choice Assessment-Center“; der Text nennt
  „Prüfungssimulator“ und „mündliche Prüfungen vorbereiten“. Bei 375 px angesehen, nichts läuft über.
- Offen dazu, größerer Umbau: Erklärungen (2,3 MB der 6,3) erst bei Bedarf laden; Kapitelseiten nur mit
  ihren Daten (die Diagnose braucht auch Konzepte außerhalb des Kapitels).

- Startseite trägt einen `WebSite`-Knoten (`@id` `<origin>/#website`, Autor wie überall, `hasPart` die
  Kursseiten); die Kursseiten verweisen per `isPartOf` zurück. Der Bau prüft 41 JSON-LD-Blöcke.
- **Google Search Console**: Domain-Property `assess.konradvoelkel.com` angelegt (2026-11-17), automatisch
  bestätigt über den DNS-Eintrag des Domaininhabers (`konradvoelkel.com` ist dort schon Domain-Property).
  Google verarbeitet die Daten noch; solange die Seite `noindex` trägt, kommt dort wenig an.
- Zum Launch zusätzlich: `sitemap.xml` (entsteht erst mit `STAGING=0`) in dieser Property einreichen.

## 0.10.1-alpha: Kurslink auf Kapitelseiten, Titellängen (ausgeliefert am 2026-11-17)

Ausgeliefert 2026-11-17T19:55Z aus `1ce2e18`, Tag `v0.10.1-alpha`. Probelauf vorher: 40 Seiten unter
`eidl/` (Kapitel und Karte), Start, Über, Datenschutz, `i18n.js`, `style.css`; nichts neu, nichts gelöscht.
Live: alle 82 Dateien byteweise gleich dem Bau; `/eidl/backpropagation/` mit neuem Titel und Kurslink,
erste Frage mit Formel, Konsole leer, keine fremde Anfrage, Speicher und Cookies leer.

Aus der zweiten SEO-Seitenanalyse (Gesamt etwa 76 statt 58):
- Kapitelseiten: „EiDL“ im `<h1>` ist ein Link zur Kursseite (`{{kurs}}` in `web/course.html`), gleich
  gestaltet; im Browser bei 375 px angesehen und geklickt.
- Titel: Kapitel „<Kapitel>: Übungsfragen und Quiz (EiDL)“, Karte und Startseite länger. Gemessen über
  45 Seiten: 16 Titel noch über 60 Zeichen, alle wegen langer Kapitelnamen (bis 91); 19 Beschreibungen
  über 160 (bis 193), ebenfalls nur Kapitelseiten, weil der Kursname dort bewusst bleibt. Google kürzt
  dann die Anzeige am Ende.
- Für den Launch unverändert offen: `noindex` an zwei Stellen (`site/site.env`, Rolle `assess`), keine
  Links aus den Skripten. Nicht geprüft: Googles Rich-Results-Test (erst nach dem Launch möglich).

## 0.10.0-alpha: Kapitelliste, h1, Titel, JSON-LD, KaTeX nachgeladen (ausgeliefert am 2026-11-17)

Ausgeliefert 2026-11-17T19:43Z aus `39d2e8b`, Tag `v0.10.0-alpha`. Probelauf vorher: 44 Seiten, `app.js`,
`i18n.js`, `style.css`, nichts neu, nichts gelöscht; rsync übertrug genau das. Live: alle 82 Dateien
byteweise gleich dem Bau, 40 Seiten mit JSON-LD; `/eidl/` mit Titel, h1, Einstiegssatz, 39 Kapitellinks,
KaTeX nachgeladen, Konsole leer, keine fremde Anfrage, Speicher und Cookies leer.

Aus der SEO-Seitenanalyse von `/eidl/` (die Punkte „hoch“):

- **Kapitelliste**: Die Kursseite trägt über der Begrüßung einen zugeklappten Block „Lieber ein Kapitel
  einzeln üben? (39 Kapitel)“ mit gewöhnlichen Links. Bis dahin verlinkte keine statische Seite die
  Kapitelseiten; erreichbar waren sie nur per Klick in der Karte (JavaScript). `tools/links.mjs` prüft im
  Bau, dass jede Seite außer der Startseite von einer anderen statisch verlinkt ist. Gegenprobe: über den
  Bau des vorigen Stands meldet sie genau die 39 Kapitelseiten, über den neuen keine.
- **h1**: Die Kopfzeile von Kurs-, Kapitel- und Kartenseite ist ein `<h1>` (gleich gestaltet; der Abstand
  zwischen Kürzel und Name ist jetzt ein echtes Leerzeichen, sonst las sich der Text „EiDLEinführung“).
  Der Bau verlangt genau ein `<h1>` je Seite.
- **Titel und Beschreibungen** (`courseTitle`, `chapterTitle`, `courseDescription`, `chapterDescription`,
  `siteDescription` in `web/i18n.js`): „Einführung in Deep Learning: Übungsfragen und Quiz (EiDL)“, Kapitel
  „<Kapitel>: Übungsfragen und Quiz zu Einführung in Deep Learning“; Beschreibungen 150–165 Zeichen mit
  Multiple-Choice-Test, Klausur, mündlicher Prüfung. Bewusst nicht: „Probeklausur“ und „Prüfungsfragen“,
  weil die Seite weder das eine ist noch das andere enthält.
- **Statischer Einstieg**: Die Kursseite sagt ohne JavaScript in einem Satz, was sie ist, mit Link ins
  Skript und Autor; die Kapitelseiten nennen ihr Kapitel im Skript im Einstieg.
- **JSON-LD**: `LearningResource` (Quiz) auf Kurs- und 39 Kapitelseiten (Autor `@id`
  `https://www.konradvoelkel.com/#person` wie auf konradvoelkel.com, `isBasedOn` der Buch-Knoten
  `<skript>#work` bzw. das Kapitel im Skript, `teaches` die Konzepte), Kapitelseiten dazu `BreadcrumbList`.
  Autor steht in `site/site.env`, die Stufe als `niveau` in `course.yml`. `pruefeJsonLd` im Bau: JSON
  gültig, `@context`, eigene URLs zeigen auf gebaute Seiten (40 Blöcke). Unter der CSP keine Meldung.
  Nicht geprüft: mit Googles Rich-Results-Test (geht erst, wenn die Seite indexierbar ist).
- **KaTeX**: Die Kursseite lädt das Stylesheet über `app.js` nach; nach der Wahl eines Levels steht die
  erste Formel in KaTeX_Main. Kapitelseiten behalten es im Kopf (sie zeigen sofort eine Frage).
- Im Browser unter der CSP bei 375 und 1200 px: Block zu und auf, 39 Links, Level-Knöpfe bleiben unten,
  nichts läuft über, Konsole leer.
- Offen aus derselben Analyse: Links aus den Skripten auf assess. Für den Launch: `noindex` steht an zwei Stellen, `STAGING` in
  `site/site.env` und `X-Robots-Tag` fest in der Serverkonfiguration.

## 0.9.0-alpha: Open Graph, SECURITY.md, Version, Review-Karte (ausgeliefert am 2026-11-17)

Ausgeliefert 2026-11-17T18:27Z aus `e900ce1`, Tag `v0.9.0-alpha`. Der Probelauf sagte vorher, was kommt:
45 Seiten mit neuem Kopf, `i18n.js`, `review.css`, zwei neue Bilder, nichts gelöscht; rsync übertrug
genau das (dazu 33 Dateien nur mit neuem Zeitstempel). Live nachgesehen: alle 82 Dateien byteweise gleich
dem Bau, 45 Seiten mit `og:image`, beide Bilder 200 `image/png`, CSP und `X-Robots-Tag noindex` wie
vorher; `/eidl/` startet den Chat, Konsole leer, keine fremde Anfrage, Speicher und Cookies leer, die
Über-Seite nennt „Version 0.9.0-alpha“.


- **Open Graph** auf allen 45 öffentlichen Seiten (Start, Kurs, 39 Kapitel, Karte, drei Textseiten; die
  Review-Seite nicht, sie ist Vorschau mit `noindex`): voller Satz samt `og:image:alt`, `canonical` gleich
  `og:url`, `twitter:card`. Zwei Vorschaubilder 1200×630 (`web/og/site.de.png`, `web/og/eidl.de.png`) aus
  `tools/vorschaubild.mjs`: Logo, Palette (oklch → `#6f59a6`/`#efebff` wie im Ledger), Texte aus
  `web/i18n.js`, Schrift Inter, Adresse bewusst nicht im Bild. Jede Zeile wird mit `inkscape --query-all`
  vermessen; Gegenproben (Wort breiter als die Spalte, Titel bis in den Balken) brechen ab. Zweimal
  gezeichnet, byteweise gleich. `og:image:alt` setzt der Bau aus denselben Texten zusammen;
  `web/og/karten.json` hält fest, woraus die Bilder gezeichnet sind, und `test/og.test.mjs` wird rot, wenn
  ein Text sich ändert und das Bild nicht (Gegenprobe gemacht). Der Bau prüft den fertigen Baum
  (`tools/og.mjs`): Satz vollständig und einmal, Adressen unter `SITE_ORIGIN` und auf Dateien dieses Baus,
  Bildgröße gleich Kopf, Mindestzahl Seiten; die Prüfung scheitert an sieben gebauten Gegenbeispielen.
  Lokal über den Server abgerufen: 45 Seiten mit Karte, beide Bilder 200 `image/png`. Die Textseiten haben
  dafür eine `beschreibung:` im Kopf der Markdown-Datei.
- **Review-Karte**: `xor-netz-von-hand-1` lief 9 px über (Code ohne Leerzeichen, das Gitter der Liste wuchs
  auf seine Mindestbreite). Behoben in `web/review.css`; bei 375 px in Chromium, Firefox und WebKit keine
  Karte mehr über dem Rand.
- **`SECURITY.md`**: Meldeweg per E-Mail, was zählt (Daten aus dem Browser, Speicher ohne Klick, XSS, CSP,
  ausgelieferte Fremddateien), was nicht (Lösungen im Browser sind gewollt, fachliche Fehler, Skript).
- **Version** `0.9.0-alpha` (SemVer) in `package.json`, `package-lock.json`, `CHANGELOG.md` und auf der
  Über-Seite; `test/version.test.mjs` hält sie gleich. Das Tag `v0.9.0-alpha` kommt nach dem Deploy auf den
  ausgelieferten Commit.
- Nicht geprüft: wie Signal, WhatsApp, Mastodon die Karte tatsächlich zeigen (einen Link in einen
  Messenger einfügen; das kann nur ein Mensch).

## Pre-push-Hook (2026-11-17, nichts ausgeliefert)

`.githooks/pre-push` prüft jeden gepushten Commit in einem eigenen Worktree: `npm ls --all`, `npm test`,
`check --strict`, Bau nach `$tmp` (nicht `dist/`). `test/hook.test.mjs` hält ihn gegen die Skripte in
`package.json`. Geprüft: ein absichtlich kaputter Commit (falscher `correct`-Index) wird abgewiesen, der
Worktree ist danach weg; der Push von `9d67d4a` lief durch den Hook (12 s). Gegenproben des Tests: ohne
`--strict` und ohne Bau wird er rot. Nicht im Hook: `simulate.mjs` (gibt Zahlen aus, prüft sie nicht) und
`skriptstand.mjs` (braucht die gebauten Skripte). Eingeschaltet nur in diesem Checkout.

## Offene Punkte vom 11.11. abgearbeitet (ausgeliefert am 2026-11-16)

Live: `assets/review.css`, `eidl/data.de.json`, Karte, Review-Seite, Kapitelseiten Destillation und
„Was ist Deep Learning?“ byte-gleich mit dem Bau (3dabbfe), danach zeigt der Probelauf nichts mehr. Live
nachgesehen: 222 Konzepte, 944 Fragen, beide neuen Konzepte mit je 4 Fragen, keine Konsolenmeldung,
Speicher und Cookies leer. Beide Skripte sind seitdem veröffentlicht: EiDL am 2026-11-16 (Pipeline
#185812), DS am 2026-11-17 (Pipeline #185919; der Anker `gesetz-der-gro-en-zahlen` live nachgesehen).

Aus der Liste „Offen“ und dem Bericht des Durchlaufs vom 2026-11-11 (nicht im Repo):

- **Rundenlänge**: DEVELOPMENT_PLAN §1 und QUESTION_GUIDE sagen jetzt wie die Begrüßung „etwa 10–20
  Minuten“ (vorher 5–15).
- **Frage am falschen Konzept**: `deep-learning-definition-5` (SWE-bench, Harness) ist jetzt
  `modell-und-harness-1`, an einem neuen Konzept `modell-und-harness` (Kap. 1, Anker `nach-2015`) mit drei
  weiteren Fragen. `vae-elbo-einordnung-2` (linearer AE und PCA) bleibt, wo sie ist: Ihr Inhalt
  (Koordinaten nur bis auf eine lineare Abbildung) steht im Skript im VAE-Kapitel, im Kasten zur
  Einordnung, und das Konzept nennt die Abgrenzung vom linearen AE/PCA ausdrücklich. Kein Befund.
- **Stufe 3**: je eine neue Frage für `gan-generator-diskriminator`, `stylegan-mapping`,
  `embedding-bias`, `representation-learning-ziel`, `python-steuersprache-gpu`.
- **Themen ohne Frage**: neues Konzept `destillation-anwendungen` (SDXL Turbo, Gemini Flash, Chain of
  Thought, Anker `anwendungen`) mit 4 Fragen. Cross-Attention und Multi-Head Attention erklärt das Skript
  nicht (nur Leseliste bzw. ein Halbsatz), Colab, Vibecoding und die Zeitleiste vor 2015 sind je ein
  Absatz ohne prüfbaren Inhalt: keine Fragen, nach QUESTION_GUIDE („Was das Skript nicht sagt, wird
  nicht gefragt“).
- **BLEU (7 Fragen)**: keine Änderung. Die Engine wählt erst das Konzept, dann eine Frage daraus
  (`next()` → `#chooseQuestion`); mehr Fragen geben dem Konzept kein größeres Gewicht in der Runde.
- **`modell-auf-gpu-2`** fragt jetzt, ob ein mit `from_pretrained` geladenes Modell von selbst auf der
  GPU rechnet (falsch). Die alte Begründung „installiert kein CUDA“ stimmte nicht: Unter Linux bringt
  PyTorch von PyPI die CUDA-Laufzeit mit (im `uv.lock` des Skripts nachgesehen), und `pipeline()` nimmt in
  transformers 5.20 ohne `device` die erste GPU (Quelltext nachgelesen).
- **`gesetz-der-grossen-zahlen`** zeigt auf den neuen Abschnitt im DS-Skript (siehe unten).

Unabhängige Durchsicht der 16 neuen bzw. umgebauten Fragen: keine falsche Lösung, Rechnungen und Code
nachgerechnet (Schleife gegen Vektor mit NumPy: 770-mal langsamer, gleiches Ergebnis). Nachgebessert:
In 8 von 12 Fragen war die richtige Option die längste; „Destillation“ als Antwort im Kapitel
„Destillation“ verriet `destillation-anwendungen-1` (jetzt Lehrer/Schüler-Rollen); zwei unfette „nicht“;
in `modell-und-harness-1` stand „Agent“, wo das Skript „Modell“ sagt. 222 Konzepte, 944 Fragen,
`check --strict` 0 Fehler, 0 Warnungen, 65 Tests grün, `simulate` im Rahmen von DEVELOPMENT_PLAN §3.

**Skripte** (beide veröffentlicht; die DS-CI scheiterte zuerst daran, dass `book-theme` auf GitHub `main` seit
2026-11-10 v2 ist, repariert in DS `5a5bb8c` (Theme v1.4.1 mitgeliefert), `85afbb1`, `f6dd65d`):
- EiDL `24317b5`: Kap. 4 (PyPI-PyTorch bringt unter Linux CUDA mit, Gerät von `pipeline` und
  `from_pretrained`, Laufzeit neuer als Treiber; CLIP = Contrastive Language-Image Pre-training),
  Kap. 23 (hAInrich ist eine semantische Suche wie in Kap. 24, RAG der Schritt weiter).
- EiDL `b4868bf`, Befunde der Durchsicht: Kap. 1 (Epoch AIs „Scaffold“ = Harness), Kap. 22 (GAN hat keinen
  Encoder; StyleGAN: stochastische Variation aus dem Rauschen je Stufe), Kap. 25 (SDXL Turbo: ein bis
  vier Schritte, Distillation Loss über das neu verrauschte Schülerbild).
- DS `e0e399a`: „Gesetz der großen Zahlen“ und „Rechenregeln für den Erwartungswert“ mit eigener
  Überschrift; vorher stand das Gesetz unter „Exkurs: Erwartungswert allgemein (nicht klausurrelevant)“.
- Beide Skripte bauen ohne Fehler und Warnung. Skriptstand in `course.yml`: EiDL `b4868bf`, DS `e0e399a`;
  `skriptstand.mjs` Exit 0. Bis die Seiten veröffentlicht sind, führt der Link zum Gesetz der großen
  Zahlen an den Seitenanfang.
- Offen, nicht geändert, weil die Quelle fehlt: Kap. 25 „Analog: OpenAIs GPT-Mini-Modelle“ (keine
  Quelle für Destillation); Kap. 1 „Anteil reparierter Tests steigt von 28 % auf 49 %“ (Lewis 2026 nicht
  nachgeprüft; „reparierte Tests“ ist ein anderes Maß als gelöste Aufgaben).

**Firefox und WebKit** (Playwright 1.65.1 aus hainrich2, Firefox 159, WebKit 27.2 unter Linux, CSP-Server,
375 und 1200 px; Skripte im Scratchpad der Session): verhalten sich wie Chromium. Keine Konsolen- oder
CSP-Fehler, nur eigene Anfragen, Speicher und Cookies leer; Review-Seite mit allen Fragen offen: alle
`.pt` an ihrer Formel, kein `.nb` umbrochen, keine Formel und kein Codeblock rollt, in allen Engines
gleich gezählt (die Messung vorher mit absichtlich gebrochenem CSS geeicht). Chat (8 Antworten, davon 3
falsch, und mit festem Zufall dieselbe Runde in allen drei: gleiche Fragen, gleiche „Weiter“), Auswertung,
Karte (Zoom, Klick, Info) gleich. Unterschied nur durch Linux-Schriften: Die Punkte ●○ sind in Firefox und
WebKit breiter, der Kapitelname über der Frage bricht bei 375 px dort zweizeilig um. Nicht geprüft:
echtes Safari (macOS/iOS), Merken/Export/Import, Tastatur, Ziehen und Kneifen auf der Karte, Dunkelmodus.
Gefunden und behoben (alle Engines): Auf der Review-Seite lief bei 375 px in 125 Karten die Antwortzeile
über, die Seite war 618 px breit, weil `li` ein Flex-Container ist und jedes Text- und Formelstück ein
eigenes Element wurde. Jetzt steht der Optionstext in einem `div.opt` (`tools/build.mjs`, `review.css`);
nachgemessen in allen drei: 1 von 944 Karten 2 px zu breit (`xor-netz-von-hand-1`, Code ohne Umbruch),
Seite 375 px.

## KaTeX 0.19.1 und yaml 2.9.1 (ausgeliefert am 2026-11-15)

Live: KaTeX-CSS, `eidl/data.de.json`, Karte, Review-Seite und `netze-von-hand` byte-gleich mit dem Bau
(4be5d0c), danach zeigt der Probelauf nichts mehr. Live auf der Review-Seite: alle 2233 angeklebten
Satzzeichen im `.katex-base`, keine alten Klassen, Schriften laden, keine Konsolenmeldung.

Anlass: Abhängigkeitsdurchsicht vom 2026-11-15, `npm audit` meldete yaml < 2.8.3 (Stapelüberlauf bei
tief verschachteltem YAML, mittel) und KaTeX < 0.18.2 (Prototype Pollution in den Settings, niedrig).
Beide nur beim Bauen, Eingabe nur eigene Dateien. Jetzt `npm audit` 0.

- yaml 2.8.1 → 2.9.1: `dist/` byte-gleich.
- KaTeX 0.16.25 → 0.19.1: 0.18.0 hat die internen Klassen mit `katex-` vorangestellt (`base`, `strut`,
  `sizing`, `accent`, `vbox`, `thinbox`, `inner`, `fix`, `overline`). `tools/render.mjs` klebt
  Satzzeichen an das erste bzw. letzte `.base` und fiel ohne Fehler auf „nicht kleben“ zurück; die
  Tests in `test/render.test.mjs` fingen das, jetzt `katex-base`. Die strengere Prüfung fehlender
  Zeichenmetriken (0.19.0, bei `strict: 'error'` ein Fehler) trifft keine Formel. Eigenes CSS nutzt
  nur `.katex` und `.katex-display`, beide unverändert.
- Vergleich mit dem Bau davor, je Feld von `data.de.json` (Klassen zurückbenannt): sichtbarer Text
  überall gleich; 3103 Felder nur gerundete Maße (≤ 0,001 em); 21 Felder setzen aufeinanderfolgende
  kursive Buchstaben einzeln mit eigener Kursivkorrektur (`vx`, `BCE`); 13 Felder ein `nobreak` nach
  `\not` (≠ bricht nicht mehr um); 3 Optionen mit neu gezeichneter großer Klammer (3×2-Matrizen).
  Unter der CSP auf der Review-Seite angesehen (Jacobi-Matrizen, `ReLU(vx)`, `v ≠ 0`): sauber, alle
  2233 angeklebten Satzzeichen im `.katex-base` mit `nowrap`, Schriften laden.

## Nachzug auf EiDL-Skript `8c24caa`, Kartensymbol im Chat (ausgeliefert am 2026-11-15)

Live: `assets/style.css`, `eidl/data.de.json` und alle Seiten mit der neuen Kopfzeile byte-gleich mit dem
Bau (f47c406), danach zeigt der Probelauf nichts mehr. Live auf der Kapitelseite angesehen: Symbol da,
Link auf `/eidl/karte/`, Runde startet, keine Konsolenmeldung.

Fünf Skript-Commits seit `2a8a3db`, inhaltlich drei Stellen (Ablauf `docs/SKRIPT_NACHZUG.md`):
- Kap. 10 hat einen neuen Abschnitt „Autograd bei der Arbeit: Dreiecke gegen Quadrate“ (Verteilung statt
  Datensatz, Abkürzungen nachmessen, Generator, `IterableDataset`/`DataLoader` mit der Worker-Falle,
  Trainingsschleife über Schritte). Neu: Konzepte `formen-verteilung-abkuerzung`, `generator-datenstrom`,
  `iterable-dataset-dataloader` mit je 4 Fragen.
- Kap. 13 hat „Mehr Daten oder mehr Epochen?“ (gleiches Budget, verschieden viele verschiedene Bilder;
  Interpolationsschwelle als Eigenschaft des Optimierens; Data Augmentation). Neu: Konzept
  `mehr-daten-statt-epochen` mit 4 Fragen.
- Glossar: Sampeln geht auch beim Standard-Autoencoder, trifft aber Löcher und Ausreißer. Angepasst:
  `summary` von `vae-generieren`; die Fragen dazu stimmten schon.

Keine bestehende Frage war falsch, keine weggefallen. Anker neu eingelesen (6 neu, keiner weg).
Unabhängige Durchsicht der 16 Fragen: keine falsche Lösung, 10 handwerklich nachgebessert (Stichwort
oder Länge verrieten die Antwort, Ablenker zu leicht oder bei wohlwollender Lesart nicht sicher falsch),
`mehr-daten-statt-epochen-4` umgebaut. Rechnungen und Code-Ausgaben von beiden in Python nachgerechnet,
die Worker-Falle mit einem echten `DataLoader`. 220 Konzepte, 932 Fragen, `check --strict` 0 Fehler,
65 Tests grün, `simulate` im Rahmen von DEVELOPMENT_PLAN §3, `skriptstand.mjs` Exit 0.
Am Skript aufgefallen: In Kap. 13 standen 295.554 und 384.000 mit Punkt statt wie sonst mit Leerzeichen;
im Skript korrigiert (`faa2ed2`, gepusht und veröffentlicht, Skriptstand darauf; `data.de.json` und
Review-Seite damit am 2026-11-15 live byte-gleich), in `mehr-daten-statt-epochen-3` ebenso. Das
Siezen in Übung 3 ist kein Befund: Das Skript siezt durchgehend, nur die Fragen hier duzen.

Chat (Kurs- und Kapitelseiten): in der Kopfzeile rechts ein gedämpftes Kartensymbol, Link auf
`/<kurs>/karte/`, Name „Karte der Inhalte“ als `aria-label` und `title`. Unter der CSP angesehen,
Desktop und 375 px während einer Runde: passt neben „Auswertung“, kein Überlauf.

## Fortschritt auf der Karte, Link von der Startseite (ausgeliefert am 2026-11-13)

Live: Startseite, Datenschutz, `/eidl/karte/`, `assets/{i18n,karte,stand}.js`, `assets/{karte,style}.css`
byte-gleich mit dem Bau (d0af9d2); live Link der Startseite und Karte geprüft (Wellen, ohne gemerkten
Fortschritt keine Legende, keine Konsolenmeldung, nur Anfragen an die eigene Domain).

Startseite: unter der Kurskarte ein Link „Karte der Inhalte“. Karte (DEVELOPMENT_PLAN §3.3): Wasser
als Grund; mit gemerktem Fortschritt Sandinseln, Brücken, Lücken rot, Offenes unter Wasser, Kapitel in
der Übersicht nach Anteil an Land gefärbt, Legende, Standzeile in der Tafel. Neu: `web/stand.js`,
`test/stand.test.mjs` (kein Stand ohne Protokoll; alles richtig sitzt und ist geprüft, Voraussetzungen
erschlossen; alles falsch ist Lücke; verschwundene Fragen zählen nicht). `texte/datenschutz.md` nennt,
dass die Karte den gemerkten Eintrag liest und nichts schreibt. 65 Tests grün. Im Browser-Panel unter der
CSP mit einem Testprotokoll (213 Antworten, danach gelöscht) angesehen: Übersicht, Kapitel, Tafel, hell,
dunkel, mobil; ohne Protokoll unverändert bis auf die Wellen. Die Karte hat das Protokoll über mehrere
Aufrufe nicht verändert. Nicht geprüft: mit echtem Fortschritt aus dem Chat, Safari, Firefox.

## Karte der Inhalte (ausgeliefert am 2026-11-13)

Live: `/eidl/karte/`, `assets/karte.js`, `assets/karte.css`, `assets/i18n.js` byte-gleich mit dem Bau (6713cde),
gleiche CSP wie in der Vorschau; live mit Direktlink angesehen: Auswahl und Tafel da, kein Rollbalken,
keine Konsolenmeldung, Speicher leer, nur Anfragen an die eigene Domain.

`/eidl/karte/` (DEVELOPMENT_PLAN §3.3): alle 39 Kapitel als Kästen mit ihren 216 Konzepten, Kapitel von
links nach rechts, Zoom und Verschieben wie bei einer Landkarte, Tafel zu einem Konzept mit Linien zu
Voraussetzungen und Nachfolgern. Neu: `courseMap` und `pathD` in `tools/graphbild.mjs`, `karteBody` in
`tools/build.mjs`, `web/karte.html`, `web/karte.js`, `web/karte.css`, Texte in `web/i18n.js`. Welt
10861 × 3908 px, 23 Kreuzungen zwischen Kapitelkanten, Kästen innen kreuzungsfrei. Seite 590 KB (KaTeX-HTML
der Titel und Zusammenfassungen), Bau jetzt etwa 4,5 s. Tests: jedes Konzept in genau einem Kasten und
innerhalb, Kästen ohne Überlappung, Kapitelkanten erhalten jede Abhängigkeit und führen nach rechts;
61 grün. Unter der CSP im Browser-Panel (1024 × 768) angesehen: Übersicht, mittlerer Zoom mit Namen,
Konzeptebene, Auswahl, Sprung über Tafel, Direktlink mit Anker, Klick auf Kapitel, Ziehen, Tasten,
hell und dunkel, mobil 375 px mit Tafel als Blatt unten. Keine Konsolenmeldung, kein Speicher, nur eigene
Dateien geladen; keine Karte läuft über. Nicht geprüft: echtes Touch-Kneifen (nur Maus im Panel),
Safari, Firefox, große Bildschirme. Noch von nirgends verlinkt.

## Kapitelgraphen in Spaltenbreite (ausgeliefert am 2026-11-13)

Live: `/eidl/review/` byte-gleich mit dem Bau (dda13b8); live bei 1200 px angesehen, 39 Graphen ohne
Rollbalken, keine Konsolenmeldung, Speicher leer.

Vorher waren fünf Graphen breiter als die Spalte (bis 1164 px) und brauchten einen Rollbalken: dünn
besetzte Kapitel zerfallen in mehrere Komponenten, die nebeneinanderstanden, und Autoencoder hat ein
Konzept mit fünf Kindern in einer Schicht. Jetzt packt `layout()` die Komponenten in 880 px (Skyline,
größte zuerst), und eine zu breite Komponente bekommt eine Schicht in zwei versetzte Reihen geteilt
(die Teilung mit der kleinsten Fläche ohne zusätzliche Kreuzung). Ein letzter Durchgang von unten
stellt Eltern mittig über ihre Kinder. Breitester Graph jetzt 820 px; neuer Test verlangt höchstens
`MAX_W`. 58 Tests grün. Unter der CSP bei 1200 px angesehen: kein Graph mit Rollbalken, Seite ohne
Überlauf, Autoencoder, Was ist Deep Learning und Gradientenabstieg geprüft. Mobil (375 px) scrollen
die Graphen weiterhin seitlich, weil schon zwei Karten breiter sind als die Spalte.

## Kapitelgraphen auf der Review-Seite (ausgeliefert am 2026-11-13)

Live: `assets/review.css` und `/eidl/review/` byte-gleich mit dem Bau (ac81839); live bei 1200 px
angesehen, 39 Graphen, keine Konsolenmeldung, Seite läuft nicht seitlich über.

Über jedem Kapitel von `/eidl/review/` steht sein Graph (`tools/graphbild.mjs`, eingebunden in
`reviewBody` in `tools/build.mjs`, Stil in `web/review.css`). Befund vorab: Der ganze Graph (216 Konzepte,
360 Kanten) ist nicht planar, der Kapitelgraph auch nach transitiver Reduktion nicht (39 Kapitel,
63 Kanten); jeder Ausschnitt um ein Kapitel ist es. Layout nach Sugiyama mit vier Schichtungen,
Verschieben einzelner Knoten, Baryzentrum mit Neustarts, Prioritätsmethode für x; Komponenten
nebeneinander. Alle 39 Kapitel kreuzungsfrei, im Kapitel „Erwartungswert und Varianz“ erst mit allen
fremden Konzepten in den Karten. `test/graphbild.test.mjs`: keine Kreuzung, keine Überlappung, jede Kante
gezeichnet oder in einer Karte, gleiche Zeichnung bei jedem Bau. Bau dauert etwa 2 s statt 1 s. Kartenhöhen sind aus der
Zeichenzahl geschätzt; im Browser-Panel (Chromium) stimmen sie bis auf eine Karte, die 4 px übersteht.
Hell und dunkel bei 1200 px, mobil bei 375 px angesehen, keine Konsolenmeldung. Nicht geprüft: Safari,
Firefox (foreignObject mit HTML).

## Favicon und Review-Seite im Stil des Logos (ausgeliefert am 2026-11-13)

Live: `assets/favicon.svg`, `assets/review.css` und `/eidl/review/` byte-gleich mit dem Bau;
`/eidl/review/` live angesehen, keine Konsolenmeldung, Speicher leer.

Favicon (`web/favicon.svg`) als lila Kachel: heller Esel, Brücke mit Bogen über den unteren Rand, in 16, 32
und 128 px gerendert und neben dem alten verglichen; bei 16 px sind Ohren und Bogen noch zu erkennen.
Review-Seite (`/eidl/review/`, Markup in `reviewBody` in `tools/build.mjs`, Stil in `web/review.css`):
Kennzahlen als Planken, Inhaltsverzeichnis als Kapitelplanken mit Zähler, Kapitelnummer im lila Klötzchen,
Konzeptkarten mit Tiefe als Etikett und Kanten als Chips, Antworten nummeriert wie im Chat mit grünem Häkchen
an der richtigen, Schwierigkeit als Punkte, Gruppe als Etikett. Im Browser-Panel unter der CSP hell und
dunkel bei 1200 px und dunkel bei 375 px angesehen: nichts läuft über, keine Konsolenmeldung.

## Gestaltung im Stil des Logos (ausgeliefert am 2026-11-12)

Live: alle Seiten, `app.js` und `style.css` byte-gleich mit dem Bau; `/eidl/word2vec/` live angespielt, die
Planke der ersten Antwort färbt sich, keine Konsolenmeldung, Speicher leer.

Aprikose als zweite Farbe neben dem Kurslila (`web/style.css`), Antwortknöpfe, Frage und Kurskarten als
Planken mit dicker Unterkante, Fortschritt als Planken an der Unterkante der Kopfzeile (`#planks`,
`web/app.js`), großes Logo auf der Startseite, kleine Planke unter jeder Zwischenüberschrift der
Textseiten. Im Fließtext von Über-Seite und Impressum heißt das Projekt „Assessment-Center“. Im
Browser-Panel unter der CSP des Servers hell (1200 px) und dunkel (375 px) angesehen und angespielt:
Planken folgen den Antworten, nichts läuft über, keine Konsolenmeldung. Nicht geprüft: Safari, Firefox.

## Nachzug auf EiDL-Skript `2a8a3db` (ausgeliefert am 2026-11-12)

Live mit der Über-Seite: `data.de.json` (mit `skip-gram-5`), `/ueber/` und alle Seiten mit dem neuen Footer
byte-gleich mit dem Bau; `/ueber/` live angesehen, keine Konsolenmeldung.

Fünf Skript-Commits seit `cfbb330`, inhaltlich nur einer: Im word2vec-Kapitel ist Skip-gram jetzt „langsamer
als CBOW, lernt dafür seltene Wörter besser“ und damit die Wahl für kleinere Korpora (vorher umgekehrt). Die
übrigen sind Videolinks zu VL 5, Folienübergänge, eine Folie zum Loss Landscape Explorer und Blatt 5; keine
Frage hängt daran. Angepasst: Konzept `skip-gram` (summary); neu: `skip-gram-5` (Wahl zwischen CBOW und
Skip-gram nach Tempo und Korpus), mit `skip-gram-3` in der Gruppe `skip-gram-wahl`. Unabhängige Durchsicht
ohne Befund, ihr Vorschlag für die Erklärung übernommen. Anker unverändert, `skriptstand.mjs` Exit 0, 916
Fragen. Die Folien erwähnen die Korpusgröße nicht.

## Über-Seite (ausgeliefert am 2026-11-12)

`/ueber/` aus `texte/ueber.md` nach dem Vorbild von hAInrich2: was assess ist, adaptiv entlang des Graphen,
woher die Fragen kommen, Antworten bleiben im Browser, Esel und Brücke, Prototyp. Im Footer jeder Seite
verlinkt, ohne Vorschau in `sitemap.xml`; im Impressum verweist der Satz zu Fehlern jetzt auf das „?“. Im
Browser-Panel unter der CSP des Servers angesehen, schmal, keine Konsolenmeldung.

## Logo (ausgeliefert am 2026-11-12)

Live: alle Seiten, `logo.svg` und `favicon.svg` byte-gleich mit dem Bau (`image/svg+xml`), `/eidl/` live
angesehen, Logo geladen, keine Konsolenmeldung.

Esel auf Eselsbrücke (`web/logo.svg`, `web/favicon.svg`, DEVELOPMENT_PLAN §1) in der Kopfzeile von Start-,
Kurs-, Kapitel-, Rechts- und Review-Seite, dazu als Favicon. Im Browser-Panel unter der CSP des Servers
hell und dunkel, 1200 px und 375 px angesehen: Farben und dunkle Fassung greifen auch als `<img>`, nichts
läuft über, keine Konsolenmeldung. Nicht geprüft: Favicon in der Tableiste echter Browser, Safari.

## Probleme melden (ausgeliefert am 2026-11-12)

Ein „?“ an Frage und Rückmeldung bereitet eine E-Mail an `mail@hai.konradvoelkel.com` vor (Betreff
„EiDL-Check: Frage <id>“ bzw. „… Rückmeldung zu Frage <id>“, Anrede „Liebes hAInrich2-Team“), Adresse und
Anrede in `course.yml` → `melden`. `texte/datenschutz.md` hat dafür den Abschnitt „Probleme melden“ (Art. 6
Abs. 1 lit. f DSGVO, rechtlich nicht geprüft); `test/melden.test.mjs` prüft, dass er die Adresse nennt.
Im Browser-Panel unter der CSP des Servers bei 1200 px und 375 px angesehen: Link, Betreff und Text
stimmen, nichts läuft über, keine Konsolenmeldung. Nicht geprüft: das Öffnen eines echten Mailprogramms
(geklickt wurde nicht). Live: Dateien byte-gleich mit dem Bau, `/eidl/word2vec/` angespielt, das ? trägt den
Link, keine Konsolenmeldung.

## Kapitelseiten (ausgeliefert am 2026-11-12)

Live: alle 39 Kapitelseiten antworten mit 200, HTML, Skripte, Stil und `data.de.json` byte-gleich mit dem
Bau, `/eidl/word2vec/` live angespielt (Runde startet, keine Konsolenmeldung, Speicher und Cookies leer).

Je Skriptkapitel mit Fragen eine Seite `/eidl/<slug>/` (39 Stück, DS-Kapitel unter `/eidl/ds/<slug>/`),
die gleich eine Runde zu diesem Kapitel startet (DEVELOPMENT_PLAN §3.2), mit eigenem Titel,
`description`, `canonical` und statischer Einleitung; ohne Vorschau auch `sitemap.xml`. Geprüft:
`npm test` (neu `test/kapitel.test.mjs`: jede Kapitelrunde bleibt im Kapitel und unter 20 Fragen),
im Browser-Panel unter der CSP des Servers `/eidl/ds/numpy/` (1200 px) und
`/eidl/variational-autoencoder/` (375 px) gespielt, Wechsel zu einem Level des ganzen Kurses, `/eidl/`
unverändert; keine Konsolenmeldung, nur eigene Dateien geladen, Speicher und Cookies leer. Ein Probebau
mit `STAGING=0` schreibt `sitemap.xml` (41 Adressen) und nennt sie in `robots.txt`; live ist das erst ohne
Vorschau. Rund 3 % der Kapitelrunden enden nach
2–3 Fragen, wenn die Grundlage des Kapitels zweimal falsch beantwortet wird (wie im Level auch). Im
Skript gibt es noch keine Links.

## Durchlauf vom 2026-11-11 nachgezogen und ausgeliefert

Der Durchlauf aller 915 Fragen im Chat (Bericht nicht im Repo: 915 von 915 Schlüsseln
bestätigt, 210 Befunde in 192 Fragen) ist nachgezogen (`c9ead12`) und am 2026-11-11 ausgeliefert: HTML,
Skripte, Stil und `data.de.json` live byte-gleich mit dem Bau (`data.de.json` 6,1 MB, komprimiert
337 kB). Live im Browser-Panel unter der CSP des Servers angespielt: keine Konsolenmeldung, „Weiter“
nach falscher Antwort, der Einzug der Codezeilen (Inline-Stil `--i`) greift, Speicher und Cookies leer.

- **Fragen**: 203 Fragen inhaltlich angefasst (115 Satzanfänge nach „Formel.“, 15 Erklärungen ohne
  „Falsch.“ am Anfang, 5 Positionsverweise, 10 gekürzte Erklärungen, Einzelbefunde), 14 Skript-Links an
  Fragen und einer am Konzept neu gesetzt, Optionen einheitlich (in 103 Fragen ohne Schlusspunkt, in 38
  mit großem Anfang), „Wahr oder falsch:“ aus 7 Fragen (die Seite setzt es jetzt vor alle 53), 70
  Konzeptbeschreibungen mit gesetzten Formeln statt Klartext, 70 Fragen in 21 Gruppen fast gleicher
  Fragen. Unabhängige Durchsicht der 202 Fragen und 71 Konzepte (zwei Durchgänge, mit Skript und
  Python): 9 + 6 Befunde, davon einer fachlich schief (`layer-normalisierung-4`, durch die Kürzung),
  alle eingearbeitet. Die zehn Korrekturen aus der Durchsicht selbst hat danach niemand mehr gegengelesen.
- **Zweite Durchsicht** (2026-11-11, ausgeliefert am 2026-11-12, live byte-gleich mit dem Bau; vier Agenten je ein Kapitelblock, mit Skript und Python): alle
  382 in `c9ead12` geänderten Fragen und die geänderten Konzeptbeschreibungen. Kein falscher Schlüssel, keine
  falsche Rechnung, alle neuen Anker tragen den Inhalt. Eingearbeitet: sieben Textstellen (`jacobi-matrix-3`
  als Frage, „Richtig“ mitten in `xor-mit-mlp-2`, missverständlich `xor-mit-mlp-3`, fehlendes Ergebnis in
  `latente-interpolation-1`, $x, y$ im Konzept `softmax`, „für Einheitsvektoren“ in
  `gradient-steilster-anstieg`, `mse-als-gauss-likelihood-3` verrät -2 nicht mehr); Gruppen, die
  verschiedene Paare bündelten, geteilt (`bce-aus-likelihood`, `maximum-likelihood-grundidee`,
  `richtungsableitung-gradient`, `relu-ableitung`), `nor-mit-relu` gestrichen, `pytorch-trainingsschleife-4`
  und `schwache-ableitung-1` ohne Gruppe: jetzt 65 Fragen in 25 Gruppen.
- **Darstellung** (`tools/render.mjs`, `web/style.css`): Satzzeichen, Klammern und „$n$-Gramm“ bleiben an
  der Formel; kurze Formeln und kurzer Code brechen nicht um; Codeblöcke brechen zeilenweise mit
  hängendem Einzug um; die Schwierigkeitspunkte brechen nicht um; Impressum/Datenschutz stehen im Chat
  unter den Antworten statt im Verlauf. Im Browser-Panel an allen 915 Fragen nachgemessen, 375 px /
  1200 px: Codeblock läuft über 0 / 0 (vorher 71 / 6), Satzzeichen allein am Zeilenanfang 0 / 0 (43 / 14),
  Punkte umbrochen 0 / 0 (132 / 0), Blase oder Antwortknopf läuft über 0 / 0.
- **Prüfregeln** (`tools/stil.mjs`, Tabelle in `docs/CONTENT_FORMAT.md`): sieben Muster aus dem Durchlauf
  brechen jetzt den Bau ab, drei warnen. Der Bestand hat 0 Fehler und 0 Warnungen.
- **Engine und Chat** (DEVELOPMENT_PLAN §3): Rückfragen zu Voraussetzungen auf Stufe 1, Zielstufe folgt
  der Form der letzten sechs Antworten, Gruppen, „Weiter“ nach falscher Antwort und wenn Rückmeldung und
  nächste Frage nicht zusammen passen, „Zur Auswertung“ am Rundenende, Auswertung neu gegliedert. Im
  Browser-Panel gespielt (lokaler Bau, byte-gleich mit `dist/`): starke Runde „Nach der Vorlesung“
  (375 px) mit Stufen 6×1, 4×2, 20×3 (vorher keine Stufe 3); schwache Runden mit Rückfragen nur auf
  Stufe 1; „Weiter“ nach richtiger Antwort bei 375 px in 7 bis 16 von 30 Fragen, bei 1200 px in 0 bis 1;
  Auswertung der starken Runde bei 1200 px 1027 px hoch, schwache Runde bei 375 px 4315 px (vorher bis
  6563 px). Merken, Neuladen, Löschen gehen; ohne Klick bleibt der Speicher leer.
- **Offen, weil es am Skript hängt**: hAInrich (RAG oder semantische Suche) und die Schreibweise UND/AND
  folgen dem Skript. (Die Lücken der Fragenbank, die hier standen, sind erledigt oder entfallen, siehe
  1.1.4.) Für das Skript: Der Satz zum Gesetz der großen Zahlen steht ohne eigene Überschrift unter
  „Exkurs (nicht klausurrelevant)“; CLIP heißt dort „Pretrained“ (üblich: „Pre-training“); `04-vortrainierte-modelle.md` sagt, `pip install 'transformers[torch]'` installiere kein
  CUDA, unter Linux x86_64 bringen die torch-Pakete von PyPI die CUDA-Laufzeit aber mit (`modell-auf-gpu-2`
  bleibt richtig, weil ohne `.to("cuda")` nichts auf der GPU rechnet).
- **Nicht geprüft**: echtes Telefon, Safari, Firefox (die Umbruchregeln sind nur in Chromium gemessen);
  das weiche Rollen selbst (das Panel lief im Hintergrund); die Begrüßung nennt jetzt „etwa 10 bis 20
  Minuten“, DEVELOPMENT_PLAN §1 nennt weiter 5–15.

## Läuft (öffentlich seit 1.0.0, 2026-11-25)

- Ausgeliefert am 2026-11-10 mit Skriptstand `cfbb330` (`data.de.json` live gleich dem Bau), abgelöst
  durch die Auslieferung vom 2026-11-11 (oben). Gegenüber
  `0513757` (die Befunde vom 10.11. im Skript behoben): 9 Fragen und 5 Konzepte angepasst, davon 6 Fragen
  nur der Begriff „Layer Normalization“; dazu für `cfbb330` (Schranke 4⁻¹⁰ für Gewichtsmatrizen, die
  nicht verlängern) eine Konzeptbeschreibung und eine Erklärung.
- `assess.konradvoelkel.com/eidl/`: Chat mit drei Levels, sofortigem Feedback und Auswertung; auf dem Handy
  (375 px) bis zur Auswertung durchgespielt. `/eidl/review/` zeigt Graph und alle Fragen mit Lösung.
- Server: DNS (A/AAAA, MX für `mail@assess…`), Rolle `assess`, Zertifikat, CSP, `X-Robots-Tag noindex`,
  Wache; ohne Zugriffsprotokoll.
- EiDL-Graph: 223 Konzepte (48 Vorkenntnisse, 175 aus Kap. 1–25), Tiefe 17. Skriptstand `f71f0fd` (EiDL),
  `f6dd65d` (DS) seit 2026-11-23 bzw. 2026-11-18; `node tools/skriptstand.mjs` gibt Exit 0 (gegen einen Bau von EiDL `main`,
  siehe Abschnitt „Skript-Nachzug“ oben).
- Fragenbank: 949 Fragen, jede Rechnung und Code-Ausgabe vom Generator und unabhängig von einer
  Durchsicht nachgerechnet. Durchsicht: eine als richtig markierte Option war falsch (`odds-logit-3`),
  sonst 25 fachliche Korrekturen (meist Ablenker, die bei wohlwollender Lesart doch stimmten, und
  Erklärungen über das Skript hinaus), rund 90 handwerkliche (Länge verrät die Antwort, unfettes
  „nicht“, Bezüge auf Kontext außerhalb der Frage), 3 Fragen ersetzt.
- `npm test` (Engine samt Abspielen früherer Runden, Fortschritt und Speicher, Renderer, Stilregeln, i18n), `tools/check.mjs --strict`, `tools/simulate.mjs` (Zahlen in
  DEVELOPMENT_PLAN §3).
- Nachzug auf `0513757` (2026-11-10, Ablauf `docs/SKRIPT_NACHZUG.md`, erster Lauf): 28 Fragen neu, 20
  angepasst, ein Konzept neu (`layer-normalisierung`), 22 Konzepte angepasst, eine Kante neu
  (`gan-mode-collapse` → `vanishing-gradient-sigmoid`). Die Durchsicht der 48 Fragen und 22 Konzepte fand
  5 fachliche und 7 handwerkliche Fehler, alle behoben, keine Frage ersetzt.
- Befunde am Skript: `docs/befunde-skript-eidl-2026-11-08.md` (im Skript nachgezogen),
  `docs/befunde-skript-eidl-2026-11-10.md` (nachgezogen in `47662f1` und `cfbb330` bis auf den Anker in Kap. 14).

- Fortschritt über Runden (DEVELOPMENT_PLAN §1, §3.1), ausgeliefert am 2026-11-10, live gleich dem Bau:
  Nach einer Runde „Auf diesem Gerät merken“ (`localStorage`), „Als Datei sichern“, beim Start „Fortschritt aus Datei laden“ und „Gespeicherten
  Fortschritt löschen“ (mit Rückfrage). Die Engine spielt das Antwortprotokoll gedämpft nach Alter ab
  (Halbwertszeit 30 Tage). Datenschutzerklärung zuerst angepasst. Im Browser-Panel unter der CSP des
  Servers durchgespielt: ohne Klick bleibt der Speicher leer, nach „merken“ steht das Protokoll drin,
  nach dem Neuladen begrüßt die Seite mit der Zahl der Antworten und rechnet sie mit, Import (auch
  falscher Kurs, kaputte Datei) und Löschen gehen, keine CSP-Verletzung. Simulation über vier Runden
  („kann alles“, Level klausur): eingeordnet 15, 33, 51, 69 %, keine Frage doppelt.

## Nicht geprüft

- Elisa und Konrad haben einen sehr großen Teil der Fragen gelesen (Konrad, 2026-11-27), nicht alle;
  welche, ist im Repo nicht festgehalten. Die Review-Seite ist dafür da.
- Firefox und WebKit nur unter Linux mit Playwright (2026-11-16, siehe oben); echtes Safari und
  Bildschirmleser nicht.
- Lokale Vorschau im Browser-Panel der Desktop-App lud am 2026-11-08 keine Unterressourcen von
  `localhost`; am 2026-11-10 ging es.
- Fortschritt: Den Export hat nur das Browser-Panel der Desktop-App heruntergeladen (es
  legt sie im Arbeitsordner ab): Die Datei kam an und hatte das richtige Format. Der echte Dateidialog
  ist nicht bedient (Import geprüft über das Dateifeld). Die Einordnung unter § 25 Abs. 2 Nr. 2 TDDDG
  ist nicht juristisch geprüft.
