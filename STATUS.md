# Status

Stand 2026-11-10.

## Läuft (Vorschau, noindex)

- Ausgeliefert am 2026-11-10 mit Skriptstand `47662f1` (`data.de.json` live gleich dem Bau). Gegenüber
  `0513757` (die Befunde vom 10.11. im Skript behoben): 9 Fragen und 5 Konzepte angepasst, davon 6 Fragen
  nur der Begriff „Layer Normalization“. Nachzug auf `cfbb330` (Schranke 4⁻¹⁰ für Gewichtsmatrizen, die
  nicht verlängern): eine Konzeptbeschreibung und eine Erklärung, nicht ausgeliefert.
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
- `npm test` (Engine, Renderer, i18n), `tools/check.mjs --strict`, `tools/simulate.mjs` (Zahlen in
  DEVELOPMENT_PLAN §3).
- Nachzug auf `0513757` (2026-11-10, Ablauf `docs/SKRIPT_NACHZUG.md`, erster Lauf): 28 Fragen neu, 20
  angepasst, ein Konzept neu (`layer-normalisierung`), 22 Konzepte angepasst, eine Kante neu
  (`gan-mode-collapse` → `vanishing-gradient-sigmoid`). Die Durchsicht der 48 Fragen und 22 Konzepte fand
  5 fachliche und 7 handwerkliche Fehler, alle behoben, keine Frage ersetzt.
- Befunde am Skript: `docs/befunde-skript-eidl-2026-11-08.md` (im Skript nachgezogen),
  `docs/befunde-skript-eidl-2026-11-10.md` (nachgezogen in `47662f1` und `cfbb330` bis auf den Anker in Kap. 14).

## Nicht geprüft

- Kein Mensch hat die Fragen gelesen. Die Review-Seite ist dafür da.
- Desktop-Browser nur nebenbei, Safari/Firefox gar nicht; Bildschirmleser nicht.
- Lokale Vorschau im Browser-Panel der Desktop-App lädt keine Unterressourcen von `localhost`; getestet
  wurde deshalb auf der Vorschau-Domain.
