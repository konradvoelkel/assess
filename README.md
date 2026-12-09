# assess

Ein adaptiver Wissens-Check zu Vorlesungsskripten: Ein Chat stellt Multiple-Choice-Fragen (zwei bis vier Antworten),
zeigt nach jeder Antwort, ob sie stimmt und warum, und führt mit einem Klick an die passende Stelle im Skript. Welche
Frage als Nächste kommt, folgt einem Wissensgraphen aus dem Skript: Wer richtig liegt, bekommt Schwereres, wer danebenliegt,
bekommt eine Rückfrage zu den Grundlagen. Am Ende steht eine Auswertung.

**Live:** <https://assess.konradvoelkel.com/> · erster Kurs: [Einführung in Deep Learning](https://assess.konradvoelkel.com/eidl/)
(230 Konzepte, rund 980 Fragen) · die [Karte der Inhalte](https://assess.konradvoelkel.com/eidl/karte/) zeigt als Inselwelt, was
man schon kann.

Ein privates Angebot von Konrad Völkel zu seinen Vorlesungsskripten, nicht der Heinrich-Heine-Universität Düsseldorf.

## Keine Daten verlassen den Browser

Die Seite ist statisch: kein Konto, kein Server-Code, kein Tracking, keine Cookies, kein Request außer an die eigenen Dateien
(die Content-Security-Policy erlaubt nichts anderes). Der Lernstand wird nur nach dem ausdrücklichen Klick „Auf diesem Gerät
merken“ im Browser gespeichert, und nur über [`web/fortschritt.js`](web/fortschritt.js); ein Test prüft, dass ohne diesen Klick
nichts geschrieben wird. Das Teilen eines Stands geschieht im Browser, ohne Server. Siehe
[`texte/datenschutz.md`](texte/datenschutz.md).

## Lokal bauen und ansehen

Voraussetzung: Node.js ab Version 22.

```bash
npm ci
npm test
node tools/check.mjs --strict
node tools/build.mjs
python3 -m http.server -d dist 8765
```

Dann ist die Seite unter <http://localhost:8765/> erreichbar. Die Karte lädt Dateien per `fetch`, braucht also einen Server und
lässt sich nicht aus dem Dateisystem öffnen. `node tools/check.mjs` prüft Format, Formeln, Anker und Graph der Inhalte,
`node tools/build.mjs` schreibt die fertige Seite nach `dist/`.

Nur für die Vorschaubilder (Open Graph) braucht es zusätzlich Inkscape und die Schrift Inter: `node tools/vorschaubild.mjs`.
Die erzeugten Bilder liegen eingecheckt in `web/og/`, der normale Bau braucht beides nicht.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `courses/<kurs>/` | ein Kurs: `course.yml`, Konzepte und Fragen je Kapitel in `content/`, Anker des Skripts |
| `web/` | die Seite: Chat, Karte der Inhalte, Teilen, Texte der Oberfläche (`i18n.js`), Stile |
| `tools/` | Check, Bau, Layout der Inselkarte, Symbole, Vorschaubilder |
| `test/` | Tests (`node --test`) |
| `texte/` | Über, Impressum, Datenschutz |
| `docs/` | Format der Inhalte, Leitfaden für Fragen, Ablauf bei Änderungen am Skript |

Entscheidungen und Regeln der Engine stehen in [`DEVELOPMENT_PLAN.md`](DEVELOPMENT_PLAN.md), der Stand in
[`STATUS.md`](STATUS.md), die Versionen in [`CHANGELOG.md`](CHANGELOG.md). Das Format der Inhalte beschreibt
[`docs/CONTENT_FORMAT.md`](docs/CONTENT_FORMAT.md), der Leitfaden für gute Fragen [`docs/QUESTION_GUIDE.md`](docs/QUESTION_GUIDE.md).

## Mitmachen

Issues und Pull Requests sind willkommen: Fehler in einer Frage, eine unklare Erklärung, ein Fehler in der Seite, eine Idee.
Bei einer Frage hilft die genaue Nennung der Frage und der Stelle im Skript. Sicherheitslücken bitte nicht als öffentliches
Issue, sondern wie in [`SECURITY.md`](SECURITY.md) beschrieben.

Für einen Pull Request:

- Neue oder geänderte Fragen laufen durch `node tools/check.mjs --strict` und brauchen eine fachliche Begründung aus dem Skript
  (oder der genannten Quelle), nicht aus dem Kopf.
- `npm test` muss grün sein. Es gibt keine CI; das Tor ist der Git-Hook `.githooks/pre-push`, einmal einschalten mit
  `git config core.hooksPath .githooks`.
- Jeder UI-Text steht in `web/i18n.js` (nicht im Code), und die Seite bleibt tracking-frei. Wer daran etwas ändert, ändert zuerst
  die Datenschutzerklärung.
- Kleine, einzelne Änderungen sind einfacher zu prüfen als große.

## Lizenz

- **Code** (`web/`, `tools/`, `test/`, `site/`): [GNU Affero General Public License 3.0 oder später](LICENSE) (Überblick und Beitragsklausel: [`NOTICE.md`](NOTICE.md)). Wer eine
  geänderte Fassung weitergibt oder als Dienst im Netz betreibt, muss den Quelltext seiner Änderungen unter derselben Lizenz
  anbieten.
- **Inhalte** (`courses/`, `texte/`): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Sie sind aus den
  Vorlesungsskripten von Konrad Völkel abgeleitet, die unter derselben Lizenz stehen. Wo ein Kapitel Wikipedia als Quelle nennt,
  steht nur ein Verweis auf den Artikel und Abschnitt, kein Wortlaut daraus.

Beiträge stehen unter derselben Lizenz wie der Teil, zu dem sie gehören; mit einem Beitrag räumst du dem Urheber zusätzlich das
Recht ein, ihn auch unter anderen Lizenzen zu verwenden (siehe [`NOTICE.md`](NOTICE.md)).

### Drittsoftware

Die ausgelieferte Seite enthält [KaTeX](https://katex.org/) (MIT-Lizenz, Copyright Khan Academy und Mitwirkende) für die Formeln,
nämlich `katex.min.css` und die Schriften als `assets/katex/`; der Lizenztext liegt in `assets/katex/LICENSE` und in
`node_modules/katex/LICENSE`. Zum Bau wird außerdem das Paket [yaml](https://github.com/eemeli/yaml) (ISC-Lizenz) verwendet; es
ist nicht Teil der ausgelieferten Seite. Weitere Laufzeit-Abhängigkeiten gibt es nicht.
