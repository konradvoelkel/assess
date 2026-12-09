# assess

Adaptiver Wissensstands-Check zu Konrad Völkels Vorlesungsskripten: Ein Chat stellt Multiple-Choice-Fragen
(2–4 Optionen), die Auswahl folgt einem Wissensgraphen aus dem Skript. Statische Seite unter
`assess.konradvoelkel.com/<kurs>/`, erster Kurs `eidl` (Einführung in Deep Learning). Verantwortlich ist
Konrad Völkel privat, nicht die HHU.

Der Server (Caddy, Kopfzeilen, Zertifikat, DNS) liegt außerhalb dieses Repos; dieses Repo liefert nur Dateien.

## Dokumente

| Datei | Aufgabe |
|---|---|
| `DEVELOPMENT_PLAN.md` | Entscheidungen, Engine-Regeln, Phasen. Stabile Abschnittsnummern. |
| `STATUS.md` | Was existiert, was geprüft ist, was nicht. Gleicher Commit wie die Arbeit. |
| `CHANGELOG.md` | Je Version, was sie bringt. Oberste Überschrift = Version in `package.json`. |
| `SECURITY.md` | Wohin Sicherheitslücken gehen und was nicht dazuzählt. |
| `docs/CONTENT_FORMAT.md` | Format von Graph und Fragen; `tools/check.mjs` setzt es durch. |
| `docs/SKRIPT_NACHZUG.md` | Ablauf, wenn sich ein Skript geändert hat. |
| `docs/SKRIPT_LINKS.md` | Links aus dem Skript auf assess: erst nach dem Launch, Wortlaut und Ablauf. |

## Befehle

Das Tor vor jedem Push ist `.githooks/pre-push` (keine CI): `npm ls`, `npm test`, `check --strict` und der
Bau, am gepushten Commit in einem eigenen Worktree. Einmal je Checkout einschalten:

```bash
git config core.hooksPath .githooks
```

```bash
npm test
```

```bash
node tools/check.mjs --stats
```

```bash
node tools/build.mjs
```

```bash
python3 -m http.server -d dist 8765
```

Vorschaubilder für Open Graph neu zeichnen, wenn sich Kurstitel, Ton, Logo, die `og…`-Texte in `web/i18n.js` oder
die Inselwelt (Layout, Symbole) geändert haben (braucht inkscape und Inter; `npm test` meldet ein veraltetes Bild):

```bash
node tools/vorschaubild.mjs
```

`favicon.ico` und `apple-touch-icon.png` neu zeichnen, wenn sich `web/favicon.svg` geändert hat (braucht inkscape; `--check` vergleicht):

```bash
node tools/favicon.mjs
```

**Versionen** nach SemVer, Quelle `package.json` (in der Vorschau `0.x.y-alpha`). Jede Änderung, die
ausgeliefert wird, hebt die Version und bekommt einen Eintrag in `CHANGELOG.md`; nach dem Deploy das
Tag `v<version>` auf den ausgelieferten Commit. `1.0.0` ist das Ende der Vorschau.

Anker neu einlesen, wenn sich die Gliederung eines Skripts geändert hat (erst das Skript bauen):

```bash
node tools/skript-anchors.mjs "=<eidl-skript>/_build/html" "ds=<ds-skript>/_build/html" > courses/eidl/skript-anchors.json
```

Fundstellen in einem Werk als PDF neu auflösen (derzeit hat der Kurs keines; Wikipedia-Fundstellen sind Artikel und
Abschnitt und brauchen das nicht; PDF lokal unter `quellen/<werk>/`, nicht im Repo; braucht `pdftotext`):

```bash
node tools/werkstellen.mjs <kurs> <werk> quellen/<werk>/<datei>.pdf
```

Ob sich ein Skript seit dem Stand der Fragen geändert hat und was das trifft (erst das Skript bauen; Ablauf
danach in `docs/SKRIPT_NACHZUG.md`):

```bash
node tools/skriptstand.mjs eidl
```

Lage der Wissenskarte neu festschreiben, wenn sie sich gewollt verschoben hat (vorher das Gesamtbild vorher/nachher
vergleichen; `test/karte.test.mjs` schlägt sonst an):

```bash
KARTE_LAGE_NEU=1 node --test test/karte.test.mjs
```

Die Karte der Inhalte (Inselwelt) liegt nach dem Bau unter `dist/<kurs>/karte/`, die Vektorkarte als Ansicht „Simpel“
unter `dist/<kurs>/karte/simpel/`; die Inselwelt lädt Dateien per `fetch`, also über einen Server ansehen
(`python3 -m http.server -d dist 8765`, dann `/eidl/karte/`).

Symbole der Wissenskarte als Kontaktbogen ansehen (Farbe und Skizze nebeneinander), z. B. nach einer Änderung an
`tools/karte-symbole/`:

```bash
node tools/karte-symbole.mjs --kontakt /tmp/kontakt.svg
```

Ausliefern braucht die Zustimmung des Eigentümers, zuerst immer der Probelauf:

```bash
DRY_RUN=1 site/deploy.sh
```

## Drei Dinge, die beißen

1. **Inhalte sind generiert, aber geprüft.** Fragen kommen aus dem Skript, nicht aus dem Kopf. Jede neue
   oder geänderte Frage läuft durch `tools/check.mjs` (Format, KaTeX, Anker, Graph) und eine unabhängige
   inhaltliche Durchsicht; das Impressum verspricht beides.
2. **Keine Daten verlassen den Browser.** Kein Cookie, kein Request außer den eigenen Dateien. Storage
   nur nach ausdrücklichem Klick („Auf diesem Gerät merken“) und nur über `web/fortschritt.js`; ein Test
   prüft, dass ohne diesen Klick nichts geschrieben wird. Die Datenschutzerklärung sagt das; wer das
   ändert (z. B. Antwortstatistiken), ändert zuerst `texte/datenschutz.md`.
3. **Zweisprachig angelegt.** Jeder Inhaltstext steht unter einem Sprachschlüssel, jeder UI-Text in
   `web/i18n.js`. Neue Sprache = Eintrag in `languages` der `course.yml` plus fehlende Blöcke; Check und
   Tests verlangen Parität.
