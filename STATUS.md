# Status

Stand 2026-11-10.

## Läuft (Vorschau, noindex)

- Ausgeliefert am 2026-11-10 mit Skriptstand `cfbb330` (`data.de.json` live gleich dem Bau). Gegenüber
  `0513757` (die Befunde vom 10.11. im Skript behoben): 9 Fragen und 5 Konzepte angepasst, davon 6 Fragen
  nur der Begriff „Layer Normalization“; dazu für `cfbb330` (Schranke 4⁻¹⁰ für Gewichtsmatrizen, die
  nicht verlängern) eine Konzeptbeschreibung und eine Erklärung.
- `assess.konradvoelkel.com/eidl/`: Chat mit drei Levels, sofortigem Feedback und Auswertung; auf dem Handy
  (375 px) bis zur Auswertung durchgespielt. `/eidl/review/` zeigt Graph und alle Fragen mit Lösung.
- Server: DNS (A/AAAA, MX für `mail@assess…`), Rolle `assess`, Zertifikat, CSP, `X-Robots-Tag noindex`,
  Wache; ohne Zugriffsprotokoll.
- EiDL-Graph: 216 Konzepte (48 Vorkenntnisse, 168 aus Kap. 1–25), Tiefe 17. Skriptstand `cfbb330` (EiDL),
  `926d3bb` (DS); `node tools/skriptstand.mjs` gibt Exit 0.
- Fragenbank: 915 Fragen, jede Rechnung und Code-Ausgabe vom Generator und unabhängig von einer
  Durchsicht nachgerechnet. Durchsicht: eine als richtig markierte Option war falsch (`odds-logit-3`),
  sonst 25 fachliche Korrekturen (meist Ablenker, die bei wohlwollender Lesart doch stimmten, und
  Erklärungen über das Skript hinaus), rund 90 handwerkliche (Länge verrät die Antwort, unfettes
  „nicht“, Bezüge auf Kontext außerhalb der Frage), 3 Fragen ersetzt.
- `npm test` (Engine samt Abspielen früherer Runden, Fortschritt und Speicher, Renderer, i18n), `tools/check.mjs --strict`, `tools/simulate.mjs` (Zahlen in
  DEVELOPMENT_PLAN §3).
- Nachzug auf `0513757` (2026-11-10, Ablauf `docs/SKRIPT_NACHZUG.md`, erster Lauf): 28 Fragen neu, 20
  angepasst, ein Konzept neu (`layer-normalisierung`), 22 Konzepte angepasst, eine Kante neu
  (`gan-mode-collapse` → `vanishing-gradient-sigmoid`). Die Durchsicht der 48 Fragen und 22 Konzepte fand
  5 fachliche und 7 handwerkliche Fehler, alle behoben, keine Frage ersetzt.
- Befunde am Skript: `docs/befunde-skript-eidl-2026-11-08.md` (im Skript nachgezogen),
  `docs/befunde-skript-eidl-2026-11-10.md` (nachgezogen in `47662f1` und `cfbb330` bis auf den Anker in Kap. 14).

## Gebaut, nicht ausgeliefert

- Fortschritt über Runden (DEVELOPMENT_PLAN §1, §3.1): Nach einer Runde „Auf diesem Gerät merken“
  (`localStorage`), „Als Datei sichern“, beim Start „Fortschritt aus Datei laden“ und „Gespeicherten
  Fortschritt löschen“ (mit Rückfrage). Die Engine spielt das Antwortprotokoll gedämpft nach Alter ab
  (Halbwertszeit 30 Tage). Datenschutzerklärung zuerst angepasst. Im Browser-Panel unter der CSP des
  Servers durchgespielt: ohne Klick bleibt der Speicher leer, nach „merken“ steht das Protokoll drin,
  nach dem Neuladen begrüßt die Seite mit der Zahl der Antworten und rechnet sie mit, Import (auch
  falscher Kurs, kaputte Datei) und Löschen gehen, keine CSP-Verletzung. Simulation über vier Runden
  („kann alles“, Level klausur): eingeordnet 15, 33, 51, 69 %, keine Frage doppelt.

## Nicht geprüft

- Kein Mensch hat die Fragen gelesen. Die Review-Seite ist dafür da.
- Desktop-Browser nur nebenbei, Safari/Firefox gar nicht; Bildschirmleser nicht.
- Lokale Vorschau im Browser-Panel der Desktop-App lud am 2026-11-08 keine Unterressourcen von
  `localhost`; am 2026-11-10 ging es.
- Fortschritt: Ob die Exportdatei wirklich im Download-Ordner landet, zeigt das Browser-Panel nicht (es
  verschluckt Downloads); geprüft ist nur, dass der Link mit `blob:` und Dateinamen entsteht. Der echte Dateidialog
  ist nicht bedient (Import geprüft über das Dateifeld). Die Einordnung unter § 25 Abs. 2 Nr. 2 TDDDG ist nicht juristisch geprüft.
