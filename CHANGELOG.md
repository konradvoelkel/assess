# Changelog

Versionen nach [Semantic Versioning 2.0.0](https://semver.org/lang/de/). Die Quelle der Version ist
`package.json`; `test/version.test.mjs` hält `package-lock.json`, die oberste Überschrift hier und die
Anzeige auf der Über-Seite gleich. Jeder ausgelieferte Stand bekommt nach dem Deploy das Tag
`v<version>` auf dem ausgelieferten Commit. Die Einzelheiten jedes Schritts stehen in `STATUS.md`.

## 0.10.0-alpha (2026-11-17)

Befunde der SEO-Seitenanalyse von `/eidl/`:

- Die Kursseite verlinkt alle 39 Kapitelseiten statisch (zugeklappt über der Begrüßung). Vorher erreichte
  man sie nur per Klick in der Karte, für Crawler waren sie verwaist. Der Bau bricht jetzt ab, wenn eine
  Seite von keiner anderen statisch verlinkt ist (`tools/links.mjs`).
- Jede Seite hat genau ein `<h1>`: Kursname in der Kopfzeile von Kurs-, Kapitel- und Kartenseite (sieht
  aus wie vorher). Der Bau prüft das.
- Titel nennen den Kurs: „Einführung in Deep Learning: Wissensstand prüfen (EiDL)“, Kapitel
  „Backpropagation: Übungsfragen zu Einführung in Deep Learning“.

## 0.9.0-alpha (2026-11-17)

Erster versionierter Stand; live als Vorschau (`noindex`, Banner) seit 2026-11-08.

- Chat mit drei Levels (Vorkenntnisse, Hälfte der Vorlesung, nach der Vorlesung), Kapitelseiten,
  Auswertung, Karte der Inhalte, Fortschritt nur auf ausdrücklichen Klick.
- Kurs EiDL: 222 Konzepte, 944 Fragen, Skriptstand EiDL `b4868bf`, DS `e0e399a`.
- Neu in diesem Stand: Open Graph auf allen öffentlichen Seiten (Vorschaubilder aus
  `tools/vorschaubild.mjs`, Prüfung des Baums im Bau), `SECURITY.md`, Pre-push-Hook als Tor,
  Review-Seite ohne Überlauf bei 375 px.
