# Inhaltsformat

Ein Kurs ist ein Ordner `courses/<kurs>/` mit:

| Datei | Inhalt |
|---|---|
| `course.yml` | Titel, Sprachen, Skript-URLs, Kapitelreihenfolge, Levels |
| `skript-anchors.json` | Überschriften-Anker je Skriptseite, erzeugt von `tools/skript-anchors.mjs` aus dem MyST-Bau |
| `content/<kapitel>.yml` | Konzepte und Fragen eines Kapitels; Dateiname = Kapitel-Schlüssel, `/` wird zu `__` |

`tools/check.mjs` prüft alles hier Beschriebene; `tools/build.mjs` macht daraus je Sprache eine
JSON-Datei für die Seite.

## Sprachen

Jeder Text steht unter einem Sprachschlüssel (`de:`, später `en:`), alles Sprachneutrale (IDs,
Kanten, Lösungsindex, Schwierigkeit) daneben. Eine Übersetzung ergänzt nur die `en:`-Blöcke; der
Check verlangt jede Sprache aus `course.yml` in jedem Block und gleich viele Antwortoptionen.

## Konzepte

```yaml
chapter: logistische-regression
concepts:
  - id: odds-logit                 # global eindeutig, kebab-case, ASCII
    requires: [bernoulli, logarithmus]   # direkte Voraussetzungen (transitiv reduziert), beliebige Kapitel
    anchor: wahrscheinlichkeiten-und-chancen-odds   # optional, aus skript-anchors.json
    de:
      label: Odds und Logit        # kurz, wie eine Lernziel-Überschrift
      summary: >-                  # ein Satz: was man können muss
        Odds p/(1−p) aus einer Wahrscheinlichkeit bilden und den Logit als ihren Logarithmus deuten.
```

- **Ein Konzept** ist eine prüfbare Einheit, die man kann oder nicht kann, in der Größe eines
  Lernziels. 3–8 je Kapitel.
- **`requires`** heißt: Ohne A versteht man B nicht. Nur direkte Voraussetzungen; was über eine
  andere Voraussetzung ohnehin folgt, wird weggelassen. Kanten zeigen nur auf Konzepte, die im Buch
  vorher kommen (oder in den Vorkenntnissen); der Graph ist azyklisch.

## Fragen

```yaml
questions:
  - id: odds-logit-2               # <konzept>-<n>
    concept: odds-logit
    difficulty: 2                  # 1 wiedererkennen, 2 anwenden, 3 übertragen/Klausurniveau
    type: rechnen                  # begriff | aussage | rechnen | formel | code | warum | fehler
    correct: 1                     # Index in options, 0-basiert
    de:
      q: |
        Ein Ereignis hat Wahrscheinlichkeit $p = 0{,}8$. Wie groß sind die Odds?
      options:
        - "$0{,}2$"
        - "$4$"
        - "$0{,}25$"
      explain: >-
        Odds sind $p/(1-p) = 0{,}8/0{,}2 = 4$. $0{,}25$ wären die Odds des Gegenereignisses.
```

- 2–4 Optionen; die Reihenfolge mischt die Seite, `shuffle: false` hält sie fest (nur für
  geordnete Skalen).
- Mathe in `$…$` bzw. `$$…$$` (KaTeX), Code in Markdown-Codeblöcken mit Sprachangabe, sonst kein
  Markdown außer `**fett**` und `` `code` ``.
- `explain` sagt in 1–3 Sätzen, warum die richtige Antwort stimmt und was hinter dem
  naheliegendsten Fehler steckt.
- Optional `anchor:` an der Frage, wenn sie auf eine andere Stelle zeigt als ihr Konzept.
