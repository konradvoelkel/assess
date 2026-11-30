# Skript geändert: nachziehen

Graph und Fragen sind aus einem bestimmten Stand der Skripte erzeugt; `skriptstand` in `course.yml` nennt
den Commit je Skript. Ändert sich ein Skript, laufen diese Schritte der Reihe nach. Jeder Schritt hat ein
Ergebnis, das der nächste braucht; übersprungen wird keiner.

## 1. Bestand aufnehmen (ohne Modell)

1. Jedes geänderte Skript bauen (`myst build --html`, Befehle in dessen `CLAUDE.md`). `tools/skriptstand.mjs`
   bricht mit Exit 2 ab, solange ein Bau älter ist als der letzte Commit an den Seiten.
   Steht der Checkout auf einem fremden Zweig oder baut dort gerade jemand anderes, den Stand in einem
   Worktree bauen (`git -C <root> worktree add --detach <scratch>/skript origin/main`, Bau nach dessen
   `CLAUDE.md`) und `skriptstand` mit `--quelle '=<scratch>/skript'` darauf zeigen lassen (in zsh mit
   Anführungszeichen, sonst sucht die Shell einen Befehl namens `=…`). So am 2026-11-18.
2. `node tools/skriptstand.mjs eidl --json <scratch>/worklist.json`: geänderte Kapitel mit Zeilen und
   Abschnitten, die Konzepte mit Anker in diesen Abschnitten, Abschnitte ohne Konzept, geänderte Folien,
   Anker weg/neu. Exit 0 heißt: fertig.
3. Anker neu einlesen (Befehl in `CLAUDE.md`), `node tools/check.mjs --strict`. Fehlt ein benutzter Anker,
   wird er in Schritt 2 umgehängt.

4. Den Diff einmal ganz lesen. Sind die neuen Zeilen nur Zusammenfassungen dessen, was schon dasteht
   (Einleitungen, „In Worten“, Alt-Texte, Navigation, Herkunftszeilen), und keine gestrichene Zeile trägt
   eine Frage, haben Schritt 2 bis 4 nichts zu tun: festhalten, welche Stellen eigens geprüft wurden, und
   weiter mit Schritt 5. So am 2026-11-18 (248 Zeilen, keine Frage betroffen).

## 2. Nachziehen (je Kapitelgruppe ein Agent)

Die geänderten Kapitel in Gruppen von 3–5 benachbarten Kapiteln teilen, die geänderten Folien der Gruppe
ihres Kapitels zuordnen. Jeder Agent bekommt den Auftrag unten mit seiner Kapitelliste und schreibt nur in
die Inhaltsdateien seiner Kapitel.

> Lies `docs/SKRIPT_NACHZUG.md` (Abschnitt 2), `docs/CONTENT_FORMAT.md` und `docs/QUESTION_GUIDE.md` im
> Repo: das assess-Repo (dein Arbeitsverzeichnis). Deine Kapitel: <Liste mit Inhaltsdatei>. Deine Folien:
> <Liste>. Skript-Checkout, alter und neuer Stand: <root> `<stand>..<head>`. Arbeitsliste:
> `<scratch>/worklist.json`. Bericht nach `<scratch>/nachzug-<gruppe>.json`.

Für jeden Hunk in `git -C <root> diff <stand> <head> -- <datei>`:

1. **Lesen**, was sich geändert hat, im Zusammenhang des neuen Abschnitts, nicht nur der Diffzeilen.
2. **Bestehende Fragen und Konzepte prüfen**, die daran hängen. Nicht nur die mit Anker im Abschnitt:
   auch Fragen anderer Konzepte des Kapitels, deren Frage, Option oder Erklärung den alten Wortlaut, eine
   alte Zahl oder eine alte Behauptung benutzt (grep nach den Stichwörtern des Hunks über alle eigenen
   Dateien). Je Fund eine Entscheidung:
   - **bleibt**: stimmt mit dem neuen Text überein;
   - **anpassen**: Wortlaut, Erklärung, Option oder `correct` an den neuen Text angleichen;
   - **ersetzen**: die Frage passt nicht mehr, eine neue mit derselben ID;
   - **Konzept anpassen**: `summary`, `label`, `anchor` oder `requires`.
3. **Neuen Stoff einordnen.** Ist ein Abschnitt neu oder kommt in einem bestehenden prüfbarer Stoff dazu
   (eine Definition, eine Formel, eine Begründung), dann entweder ein neues Konzept mit 4 Fragen (Kanten
   nur rückwärts, transitiv reduziert, ID kebab-case, global eindeutig) oder 1–2 Fragen an einem
   bestehenden Konzept, wenn der Stoff zu dessen Lernziel gehört. Nicht jeder neue Satz braucht eine Frage:
   Hinweise, Ausblicke, Kästen „zum Weiterlesen“ und reine Umformulierungen bleiben frei.
4. **Kanten in fremde Kapitel** setzt der Agent nicht selbst. Sollte ein Konzept einer anderen Gruppe das
   neue Konzept voraussetzen, steht das im Bericht unter `kanten`.
5. Jede neue oder geänderte Rechnung mit Python nachrechnen (QUESTION_GUIDE, Nachweis), dann
   `node tools/check.mjs --strict`: 0 Fehler in den eigenen Dateien.

Bericht als JSON:

```json
{
  "gruppe": "G3",
  "hunks": [{"datei": "...", "zeile": 45, "abschnitt": "...", "was": "ein Satz", "folge": "keine | angepasst | neu"}],
  "fragen": [{"id": "...", "aktion": "angepasst | ersetzt | neu", "grund": "ein Satz"}],
  "konzepte": [{"id": "...", "aktion": "angepasst | neu", "grund": "ein Satz"}],
  "kanten": [{"von": "<konzept in fremdem Kapitel>", "braucht": "<neues konzept>", "grund": "..."}],
  "offen": ["was der Agent nicht entscheiden konnte"]
}
```

## 3. Kanten und Graph

Die `kanten` aus allen Berichten prüfen und in die fremden Dateien eintragen, wenn sie stimmen (die
Voraussetzung kommt im Buch vorher, die Kante ist nicht schon transitiv da). `node tools/check.mjs --strict`.

## 4. Durchsicht

Jede in Schritt 2 neue, ersetzte oder angepasste Frage geht an eine unabhängige Durchsicht nach
`QUESTION_GUIDE.md` (Abschnitt Durchsicht), gegen den **neuen** Skriptstand. Die Liste kommt aus den
Berichten (`fragen`), aufgeteilt auf 2–3 Agenten, die die Fragen nicht geschrieben haben.

## 5. Abschluss

1. `npm test`, `node tools/check.mjs --strict --stats`, `node tools/simulate.mjs` (Zahlen mit
   DEVELOPMENT_PLAN §3 vergleichen), `node tools/build.mjs`.
2. `skriptstand` in `course.yml` auf den neuen Commit, `node tools/skriptstand.mjs` muss Exit 0 geben.
3. `STATUS.md` nachziehen (Konzepte, Fragen, Skriptstand), ein Commit mit Arbeit und Status. Die
   Commit-Nachricht nennt die Zahlen aus den Berichten (angepasst, ersetzt, neu) und das Offene.
4. Ausliefern nur mit Konrads Zustimmung, zuerst `DRY_RUN=1 site/deploy.sh`.
