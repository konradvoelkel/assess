# Status

Stand 2026-11-08.

## Läuft (Vorschau, noindex)

- `assess.konradvoelkel.com/eidl/`: Chat mit drei Levels, sofortigem Feedback und Auswertung; auf dem Handy
  (375 px) bis zur Auswertung durchgespielt. `/eidl/review/` zeigt Graph und alle Fragen mit Lösung.
- Server: DNS (A/AAAA, MX für `mail@assess…`), Rolle `assess`, Zertifikat, CSP, `X-Robots-Tag noindex`,
  Wache; ohne Zugriffsprotokoll.
- EiDL-Graph: 215 Konzepte (48 Vorkenntnisse, 167 aus Kap. 1–25), Tiefe 16.
- Fragenbank: 887 Fragen, jede Rechnung und Code-Ausgabe vom Generator und unabhängig von einer
  Durchsicht nachgerechnet. Durchsicht: keine falsche Lösung gefunden; 19 fachliche und rund 90
  handwerkliche Korrekturen (Ablenker, die doch stimmten; Erklärungen über das Skript hinaus; Bezüge
  auf Kontext außerhalb der Frage), 4 Fragen ersetzt.
- `npm test` (Engine, Renderer, i18n), `tools/check.mjs --strict`, `tools/simulate.mjs` (Zahlen in
  DEVELOPMENT_PLAN §3).
- Befunde am Skript: `docs/befunde-skript-eidl-2026-11-08.md`.

## Nicht geprüft

- Kein Mensch hat die Fragen gelesen. Die Review-Seite ist dafür da.
- Desktop-Browser nur nebenbei, Safari/Firefox gar nicht; Bildschirmleser nicht.
- Lokale Vorschau im Browser-Panel der Desktop-App lädt keine Unterressourcen von `localhost`; getestet
  wurde deshalb auf der Vorschau-Domain.
