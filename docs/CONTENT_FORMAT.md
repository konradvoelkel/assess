# Inhaltsformat

Ein Kurs ist ein Ordner `courses/<kurs>/` mit:

| Datei | Inhalt |
|---|---|
| `course.yml` | Titel, Sprachen, Skript-URLs, Kapitelreihenfolge, Levels, `melden` (Adresse und Anrede fürs „Probleme melden“) |
| `skript-anchors.json` | Überschriften-Anker je Skriptseite, erzeugt von `tools/skript-anchors.mjs` aus dem MyST-Bau |
| `content/<kapitel>.yml` | Konzepte und Fragen eines Kapitels; Dateiname = Kapitel-Schlüssel, `/` wird zu `__` |
| `werke/<werk>.json` | Gliederung und aufgelöste Fundstellen eines Werks ohne HTML-Fassung, erzeugt von `tools/werkstellen.mjs` aus dem PDF |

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

## Kapitel aus einer anderen Quelle (`werke`)

Manche Grundlagen stehen in keinem der verlinkten Skripte. Solche Quellen stehen unter `werke:` in `course.yml`, es gibt
zwei Arten. Der Kapitelschlüssel trägt das Werk bewusst nicht im Namen (`mathe-grundlagen`, nicht `werk/…`), sonst stünde
es in Adresse und Daten; das Kapitel steht unter `kapitel` des Werks und zusätzlich in `chapters`.

### Wikipedia (`art: wikipedia`)

Das Kapitel `mathe-grundlagen` des Kurses `eidl`. Es wird nur verlinkt, kein Wortlaut übernommen (Wikipedia steht unter
CC BY-SA 4.0; Wortlaut bräuchte Namensnennung):

```yaml
werke:
  wikipedia:
    art: wikipedia
    sichtbar: verlinkt
    url: https://de.wikipedia.org     # Wurzel der Sprachausgabe
    autoren: Wikipedia-Autorinnen und -Autoren
    de:
      titel: Wikipedia
    kapitel:
      mathe-grundlagen:
        de: Mathematische Grundlagen
```

Statt `anchor` trägt jedes Konzept eine Fundstelle (Pflicht), eine Frage darf eine genauere haben:

```yaml
    quelle:
      artikel: Urbild (Mathematik)  # Titel des Artikels, wie in der Wikipedia
      abschnitt: Definition         # optional: Überschrift im Artikel, genau so geschrieben
```

Der Link entsteht daraus (`…/wiki/Urbild_(Mathematik)#Definition`), die Fundstelle steht als Text dabei. Andere Schlüssel
lässt der Check nicht zu. Schreibweisen folgen dem Artikel (⊆ für Teilmenge, ℝ^{m×n} für Matrizen); wo eine Frage von einer
Konvention abhängt, nennt sie die Frage selbst. Ob ein Abschnitt in der Wikipedia noch so heißt, prüft nur der Mensch
beim Nachziehen (Artikel ändern sich).

### Werk als PDF

Ein Werk, das nur als PDF vorliegt und nicht verbreitet werden darf, nennt die Fundstelle als Text:

```yaml
werke:
  mein-werk:
    sichtbar: versteckt             # versteckt | angezeigt | verlinkt
    # url: https://…/skript.pdf     # nur und Pflicht bei verlinkt
    autoren: Erika Muster
    de:
      titel: Ein Werk
    kapitel:
      kapitel-schluessel:
        de: Titel des Kapitels
```

`sichtbar` schaltet, was die Seite vom Werk zeigt:

| Wert | Seite |
|---|---|
| `versteckt` | nennt das Werk nirgends: keine Fundstelle, kein „Grundlage ist …“, kein `isBasedOn`, neutrale Kapiteltexte. Der Bau bricht ab, wenn Titel oder ein Autorenname irgendwo in `dist` steht. |
| `angezeigt` | Fundstelle als Text: „Nachlesen: „Werk“ (Autoren), Abschnitt 1.3 „Abbildungen“, S. 18, Stichwort „Urbild““. |
| `verlinkt` | dieselbe Fundstelle als Link auf die Seite im PDF (`url#page=<n>`). |

Die Fundstellen stehen in allen drei Fällen im Inhalt und werden geprüft; der Schalter ändert nur die Auslieferung.
Texte unter `texte/` sagen mit `{{werk <name>}}…{{sonst}}…{{/werk}}`, was nur bei einem genannten Werk gilt (der Teil nach
`{{sonst}}` gilt bei `versteckt`). Die Fundstelle ist semantisch:

```yaml
    quelle:
      abschnitt: Abbildungen        # Titel des Abschnitts im Werk; mehrdeutig: „Lineare Abbildungen › Anwendung“
      stichwort: Urbild             # optional: ein Wort oder eine Wendung, die wörtlich im Abschnitt steht
```

Nie Nummern oder Seiten: Die leitet `tools/werkstellen.mjs` aus dem PDF ab (`werke/<werk>.json`), und mit einer neuen
Fassung des Werks laufen sie von selbst nach. Das Werkzeug prüft, dass es den Abschnitt gibt und das Stichwort darin steht;
der Check verlangt, dass jede Fundstelle aufgelöst ist. Für `verlinkt` schreibt es auch die PDF-Seite dazu (die gedruckte
Seitenzahl weicht davon ab).

## Fragen

```yaml
questions:
  - id: odds-logit-2               # <konzept>-<n>
    concept: odds-logit
    difficulty: 2                  # 1 wiedererkennen, 2 anwenden, 3 übertragen
    type: rechnen                  # begriff | aussage | rechnen | formel | code | warum | fehler
    group: odds-aus-p              # optional: Gruppe fast gleicher Fragen, auch über Konzepte hinweg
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
- Optional `group:` (kebab-case, mindestens zwei Fragen je Gruppe): Fragen, die fast dasselbe fragen,
  etwa weil ein Grundlagen- und ein Hauptkapitel denselben Punkt prüfen. Aus einer Gruppe stellt der
  Chat je Runde möglichst nur eine Frage.
- `aussage` hat genau die Optionen `["Wahr", "Falsch"]` mit `shuffle: false` und beginnt direkt mit der
  Aussage; die Einleitung „Wahr oder falsch?“ setzt die Seite.

## Darstellung

`tools/render.mjs` macht aus dem Text HTML und sorgt dabei für die Umbrüche: Was ohne Leerzeichen an
einer Formel steht (Satzzeichen, Klammer, „$n$-Gramm“), bleibt an ihr; Formeln bis 16 sichtbare Zeichen
und Code bis 24 Zeichen brechen gar nicht um; Codeblöcke brechen zeilenweise mit hängendem Einzug um.
Beim Schreiben muss man darauf nicht achten.

## Wissenskarte (`karte` in `course.yml`)

Pflicht. Teilt die Kapitel auf Kontinente und Inseln auf und gibt jedem Kapitel ein Wahrzeichen
(DEVELOPMENT_PLAN §3.4). `tools/karte-layout.mjs` rechnet daraus die Lage, der Bau schreibt
`<kurs>/karte.<lang>.json`. Pflicht seit 1.5.0, weil die Inselwelt die Karte der Inhalte ist.

```yaml
karte:
  kontinente:
    - id: ds                      # kebab-case, eindeutig über Kontinente und Inseln
      richtung: [25, 65]          # optional: wohin der Kontinent vom vorigen rückt, Bildschirmgrad (0 rechts, 90 unten)
      de: { titel: Data Science }
      inseln:
        - id: werkzeugkasten
          de: { titel: Werkzeugkasten }
          kapitel: [ds/intro-python, ds/numpy]
  wahrzeichen:
    ds/numpy:
      kennung: kistenlager        # Name des Symbols aus tools/karte-symbole/, eindeutig
      de: { motiv: "Lagerhaus mit exakt gleich gestapelten Kisten im Raster" }
```

Der Check verlangt: jedes Kapitel aus `chapters` auf genau einer Insel, keine unbekannten Kapitel, Titel
und Motiv in jeder Sprache, eindeutige Ids und Kennungen (der Bau prüft, dass es jede Kennung als Symbol gibt), `richtung` als [von, bis] zwischen −90 und 180.
Die Reihenfolge der Kontinente und Inseln in der Datei ist egal: Inseln ordnet das Layout nach dem
Median ihrer Kapitel in `chapters`, Kontinente nach ihrer Reihenfolge hier. Ändert sich die Lage, schlägt
`test/karte.test.mjs` an; ist es gewollt, den Schnappschuss neu schreiben (siehe CLAUDE.md).

## Stilregeln, die der Check durchsetzt

`tools/stil.mjs`, je Frage und Sprache. Fehler brechen den Bau ab, Warnungen nicht.

| Regel | Stufe |
|---|---|
| `explain` verweist auf eine Position („die zweite Option“, „Antwort B“), außer bei `shuffle: false` | Fehler |
| `explain` beginnt mit einem Urteil („Falsch.“, „Richtig.“, „Stimmt nicht:“); das Urteil spricht die Seite | Fehler |
| Ein Satz endet mit einer Formel, der nächste beginnt mit Formel, Code oder Zahl („… $2$. $3$ wäre …“) | Fehler |
| Einzelnes `*` außerhalb von Formeln und Code | Fehler |
| `°` in einer Formel statt `^\circ` | Fehler |
| `aussage` mit eigener Einleitung „Wahr oder falsch“, mit mehr als zwei Optionen oder ohne `shuffle: false` | Fehler |
| Option aus einem Satz endet mit Punkt (mehrere Sätze in einer Option behalten ihre Punkte) | Fehler |
| Tupel mit Dezimalkomma und Komma als Trenner, `(0{,}5, 2)`; eindeutig ist `(0{,}5;\, 2)` | Warnung |
| Frage mit Verneinung, die nicht fett ist („Welche … nicht …?“) | Warnung |
| Gruppe mit nur einer Frage | Warnung |
