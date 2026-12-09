# Prüfung gegen Modern Web Guidance (2026-11-21)

Auftrag von Konrad über die Sitzung „VPS config“: jedes Projekt nachweislich gegen
[GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) prüfen.
Quelle fest auf Commit `64a6d708f5a43f2cd3fde5d4d7db3905ba1bdf65` (2026-11-16, Apache-2.0), die Leitfäden
als Markdown gelesen; das Werkzeug (`npx modern-web-guidance`) lief nicht. Geprüft am assess-Commit
`18646b0`, nur eigener Code (`web/`, `tools/build.mjs`, `tools/render.mjs`, `texte/`), der gebaute Baum
nur zum Nachsehen. Drei unabhängige Durchgänge; die wichtigsten Abweichungen danach im Code nachgesehen.
Die Messungen (Überlauf bei 320/375 px, wie `color-mix` aufgelöst wird) liefen in Chrome; Firefox und
WebKit sind noch nicht gegengeprüft.

(a) erfüllt, (b) Abweichung, (c) bewusst anders. Die Rohzahlen enthalten etwa sechs Doppelungen zwischen
den Durchgängen (z. B. `body{font:16px}`, Fokusringe in Forced Colors, der JSON-Parse).

| Leitfaden | a | b | c |
|---|---|---|---|
| html/html | 14 | 8 | 1 |
| accessibility/accessibility | 15 | 7 | 1 |
| accessibility/accessible-generated-content | 3 | 3 | 0 |
| accessibility/accessible-error-announcement | 2 | 0 | 0 |
| accessibility/respect-os-text-scale | 5 | 3 | 1 |
| forms/forms | 4 | 1 | 1 |
| ui-components/accordion | 4 | 1 | 0 |
| ui-components/breadcrumbs | 1 | 1 | 0 |
| ui-behaviors/search-hidden-content | 1 | 1 | 0 |
| css/css | 4 | 3 | 2 |
| css/css-layout | 6 | 3 | 2 |
| css/responsive-design | 3 | 1 | 0 |
| visual-design/typography | 6 | 2 | 3 |
| visual-design/improve-text-layout-and-legibility | 0 | 1 | 0 |
| visual-design/dark-mode | 4 | 2 | 0 |
| visual-design/color | 4 | 5 | 1 |
| visual-design/browser-ui-theming | 4 | 0 | 1 |
| ui-behaviors/motion | 5 | 4 | 0 |
| ui-behaviors/scroll-target-on-load | 1 | 0 | 0 |
| ui-behaviors/2d-panning | 6 | 3 | 2 |
| js/js | 7 | 3 | 0 |
| performance/performance | 9 | 4 | 0 |
| performance/optimize-preload-priority | 4 | 0 | 0 |
| performance/optimize-script-priority | 3 | 0 | 0 |
| performance/break-up-long-tasks | 1 | 2 | 0 |
| performance/defer-rendering-heavy-content | 1 | 2 | 0 |
| security/security | 6 | 1 | 2 |
| security/sanitize-untrusted-html | 1 | 1 | 1 |
| privacy/privacy | 10 | 0 | 1 |
| **Summe** | **134** | **62** | **19** |

Nicht anwendbar: ui-components/checkbox (keine Checkboxen; „Auf diesem Gerät merken“ ist ein Knopf),
visual-design/visually-stable-font-fallbacks (nur Systemschriften, KaTeX-Schriften liegen bei). Die
Kopfzeilen-Leitfäden (security/restrict-outbound-connections, trusted-types, secure-external-subresources)
prüft die Serverkonfiguration (außerhalb dieses Repos).

## Abweichungen (b), nach Gewicht

Behoben in 0.11.0-alpha (2026-11-22): Barrierefreiheit 1–3 und 5 und der fehlende `color-scheme`-Meta.
Die Antwortknöpfe tragen dazu `aria-labelledby` auf ihren eigenen Text, weil Chrome MathML nicht in einen
Namen aus dem Inhalt aufnimmt.

Behoben in 0.12.0-alpha (2026-11-22): Barrierefreiheit 4 bis auf die Lage der Kapitelüberschriften, die
kleineren Punkte bis auf `hidden="until-found"` und das `h3` im `summary` (`aria-label="Zoom"` kommt jetzt
aus `i18n.js`); aus Farbe und Gestaltung Kontrast von Meldelink und Punkten, `color-mix` in oklab, Trackpad,
Pfeiltasten; aus JS `cloneNode` und der Anker. Behoben in 0.13.0-alpha (2026-11-23): die Lage der Kapitelüberschriften der Karte, Kartenränder
`--plank` auf 3:1, logische Eigenschaften, die Leistung der Karte beim Ziehen, eingeklappte Listen erst
beim Öffnen. Offen bleiben `hidden="until-found"`, `text-wrap`, Reduced Motion für `.cards a`,
`modulepreload`, `content-visibility` für alte Runden, das Schreiben des Fortschritts je Antwort und die
Teilung der Kursdaten. Die Liste unten ist der Stand der Prüfung vom 2026-11-21.

**Barrierefreiheit, schwer**

1. Formeln sind für Screenreader stumm: `tools/render.mjs:18` rendert `output: 'html'` mit
   `aria-hidden`, MathML fehlt. 1143 von 3640 Antwortknöpfen bestehen nur aus Formel und haben damit
   keinen zugänglichen Namen; 514 von 944 Fragen enthalten Formeln. Fix: `output: 'htmlAndMathml'`,
   `katexChildren`/`K_OPEN` überspringen den `.katex-mathml`-Teil; die Kursdaten werden größer.
2. Chat: `main#log` ist als Ganzes `aria-live` (`web/course.html:28`) und sagt auch das Echo der eigenen
   Antwort, Links, Punkte und die ganze Auswertung an; zugleich springt der Fokus auf den neuen Knopf
   (`web/app.js:98`). Die Antwortgruppe hat keinen Namen (`app.js:86-99`); nach dem Klick fällt der Fokus
   auf `body` (`app.js:95`). Fix: Live-Region nur für das Urteil, `#choices` als `role=group` mit
   `aria-labelledby` auf die Frage, Fokus vor `replaceChildren` auf `#choices`, in `finish()` auf die
   Überschrift der Auswertung.
3. Fokusringe verschwinden in Forced Colors: `outline: none` mit Rand/Schatten in `style.css:256`,
   `karte.css:20/143/168/187`, `review.css:19/62/75` (das × der Karte hat dann gar keinen). Fix:
   `outline: 2px solid transparent` statt `none`, dazu ein kleiner `@media (forced-colors: active)`-Block
   (auch für `.kk.an` und die Legende).
4. Karte für Tastatur und Screenreader: kein `<main>`, `role="application"` mit Anleitung im Label
   (`karte.html:19`), die Infotafel wird beim Wählen nicht fokussiert und kommt im DOM nach 222 Links,
   Escape wirkt darin nicht (`karte.js:308`), × und ersetzte Knöpfe verlieren den Fokus
   (`karte.js:182/203`), Kapitel-`h2` stehen getrennt von ihren Karten (`build.mjs:169-178`), Stand
   „wahrscheinlich“/„Lücke“ nur als Farbe ohne Text für Hilfsmittel.
5. `body { font: 16px/1.5 }` (`style.css:59`) übergeht die eingestellte Schriftgröße. Fix: `100%/1.5`.
   Danach optional `<meta name="text-scale" content="scale">` (begrenzt verfügbar, anderswo harmlos).

**Barrierefreiheit, kleiner**

- Schwierigkeitspunkte als `aria-label` auf `span` ohne Rolle (`app.js:234`): `role="img"`.
- Generierter Inhalt wird vorgelesen: `" →"` (`style.css:341`), `"—"` für „keine“ (`karte.css:182`),
  `▸`/`✓` auf der Review-Seite. Fix: `content: " →" / ""` mit Einwertform davor; „keine“ ins DOM.
- `h3` im `summary` der Kapitelwahl (`app.js:357-359`).
- Kapitelseiten: Pfad nur als Link im `h1` (`build.mjs:351`); besser `nav` + `ol` + `aria-current`.
- Karte in der Übersicht `visibility: hidden` (`karte.css:83-85`), Suche im Browser findet nichts; Fix
  `hidden="until-found"` mit `beforematch` → `fliege()`.
- Ziffernkürzel wirken seitenweit (`app.js:102-107`, WCAG 2.1.4): nur bei Fokus in `#choices`.
- Gleich benannte Meldelinks für Frage und Erklärung (`app.js:131`); Kürzel nur im `title`
  (`karte.html:33-35`); `aria-label="Zoom"` nicht aus `i18n.js` (`karte.html:32`); Listen mit
  `list-style: none` ohne `role=list` (Safari).

**Farbe und Gestaltung**

- `<meta name="color-scheme" content="light dark">` fehlt in allen fünf Vorlagen (laut Leitfaden Pflicht,
  sonst weißes Aufblitzen).
- Kontrast: Meldelink „?“ mit `opacity: .6` 2,6:1 hell (`style.css:192`); Schwierigkeitspunkte 2,4:1
  hell (`style.css:185`); Kartenränder `--plank` auf `--panel` 2,0:1 (`style.css:24`); Aprikosentext
  auf Aprikosengrund dunkel 1,27:1 (`karte.css:96-100`).
- `color-mix(in oklch …)` über Farbtöne driftet: das dunkle „wahrscheinlich“ wird malvenfarben, die
  helle Kante von „gemeistert“ rotbraun wie die Lückenfarbe (`karte.css:93/98/103`, in Chrome
  nachgemessen). Fix: `in oklab`.
- Kein `text-wrap: balance`/`pretty`; Review-Text bis ~110 Zeichen je Zeile (`review.css:3`).
- Bewegung: `.cards a` ohne Reduced-Motion-Regel (`style.css:333`); die Reduce-Regeln schalten auch
  bloße Farbübergänge ab; `matchMedia` nur einmal gelesen (`app.js:29`, `karte.js:23`).
- Karte: Trackpad kann nicht schieben, jedes Rad zoomt (`karte.js:260-266`); Pfeiltasten wirken nicht,
  solange eine Karte den Fokus hat (`karte.js:311`); `viewport-fit=cover` ohne `safe-area-inset`
  (`karte.css:115/136/154/160`); verschachtelte Scroller ohne `overscroll-behavior: contain`.
- Review-Seite läuft bei 320 px 22 px über (`review.css:50-52`, nur Vorschau).
- Physische statt logischer Eigenschaften (`text-align: left` u. a.), doppeltes `.choices:empty`, totes
  `.meter .l`.

**JS und Performance**

- `karte.js:138/176` kopieren `innerHTML` aus dem eigenen DOM: `cloneNode` statt Serialisieren; das
  halbiert die HTML-Senken und hilft späteren Trusted Types.
- `decodeURIComponent(location.hash)` wirft bei `#%E0` (`karte.js:365`): try/catch.
- Karte: `getBoundingClientRect` je Zeiger- und Radereignis, `--px/--py` auf dem Vorfahren der ganzen
  Welt (`karte.js:40-46`): Rechteck cachen, `apply()` je Frame bündeln, Hintergrund direkt setzen.
- 6,3 MB `res.json()` im Hauptthread (`app.js:450`): die schon geplante Teilung der Daten; erst auf
  einem Mittelklassehandy messen (PageSpeed TBT 10 ms).
- `modulepreload` für die Modulketten; `finish()` baut auch zugeklappte Listen sofort; der Chatverlauf
  wächst über die Runden (`content-visibility` für alte Runden); bei eingeschaltetem Merken wird jede
  Antwort synchron ganz geschrieben (`fortschritt.js:52/88`).
- Kleinigkeiten: `toSorted` (`engine.js:347`), `{ cause: e }` (`render.mjs:20`).

## Bewusst anders (c)

- Antworten als Knöpfe, nicht als Radiogruppe: Auswahl ist Abgabe (sofortiges Feedback,
  DEVELOPMENT_PLAN §1); der Leitfaden verbietet Abschicken beim Ändern eines Radios.
- Karte: `touch-action: none`, Zoom per Rad, keine Scrollbalken, Geometrie in px aus dem Bau,
  `user-select: none` (DEVELOPMENT_PLAN §3.3).
- `innerHTML` aus dem Bau (`app.js:81`, `karte.js:177`): nur eigene, im Bau maskierte Inhalte; `setHTML`
  passt nicht, weil es KaTeX’ `style` entfernt. KaTeX zur Bauzeit verlangt `style-src-attr
  'unsafe-inline'` (42 572 Inline-Stile).
- Fortschritt ohne Ablaufdatum: bleibt bis zum Löschen, so in `texte/datenschutz.md`.
- `body.chat { overflow: hidden }`, nur der Verlauf scrollt; einzeiliges `h1` mit Ellipse.

## Browserunterstützung

Festgelegt am 2026-11-23 (Konrad, DEVELOPMENT_PLAN §1 „Browser“): Baseline Widely available als
Untergrenze; Neueres nur als Verbesserung, die ohne sie lesbar bleibt. Stand der benutzten Funktionen:
`oklch()`/`color-mix()` sind seit etwa 2025-11 Widely available (ohne Fallback, das ist jetzt erlaubt),
`:has()` seit etwa 2026-06; `backdrop-filter` ist nur Newly available und hat einen lesbaren Grund darunter.
