# Fragen schreiben

Anleitung für das Erzeugen und Durchsehen von Fragen. Das Format steht in `CONTENT_FORMAT.md`, durchgesetzt von
`tools/check.mjs`.

## Wofür

Ein Chat prüft in etwa 10–20 Minuten mit 20–30 Fragen, wie gut jemand im Stoff steht. Nach jeder Antwort sieht man
richtig/falsch, die Erklärung und den Link ins Skript. Eine Frage hat also **20–40 Sekunden**: kurz,
eindeutig, ohne Rechner lösbar (die Klausur ist ohne Hilfsmittel).

## Quellen

- Grundlage ist das Skript: Jede Frage muss sich aus dem Kapitel ihres Konzepts (und dessen Voraussetzungen)
  beantworten lassen, in dessen Notation und Konventionen (Vorzeichen, Formeln, Shape-Reihenfolge,
  Begriffe). Was das Skript nicht sagt, wird nicht gefragt.
- Folien, Übungsblätter und die kurzen Übungen am Kapitelende zeigen, was geübt wird.
- Die alten Klausuren dienen **nur zum Kalibrieren** von Stil und Schwierigkeit (Stufe 3 ≈ Klausurniveau).
  Keine Aufgabe, kein Zahlenbeispiel und kein Wortlaut daraus wird übernommen oder nachgebaut.

## Je Konzept

- **4 Fragen**, mindestens 3; mindestens zwei Schwierigkeitsstufen, möglichst alle drei; mindestens zwei
  verschiedene Typen.
- Stufe 1 **wiedererkennen** (Begriff, Definition, Aussage), Stufe 2 **anwenden** (kleine Rechnung,
  Code lesen, Formel einsetzen), Stufe 3 **übertragen** (Warum, Fehler finden, neue Situation, Klausurniveau).
- Typen: `begriff`, `aussage` (Wahr/Falsch, genau zwei Optionen `["Wahr", "Falsch"]` mit `shuffle: false`),
  `rechnen`, `formel`, `code`, `warum`, `fehler`. Über ein Kapitel gemischt; `code` und `rechnen` dort,
  wo das Skript Code bzw. Rechnungen hat. `aussage` sparsam (höchstens eine je Konzept).

## Handwerk

- Frage höchstens etwa 50 Wörter (Stufe 3 mit Codeblock bis etwa 10 Zeilen Code). Optionen kurz.
- **3–4 Optionen** (außer `aussage`). Genau eine ist richtig, eindeutig und vollständig richtig.
- **Ablenker** sind echte Fehlvorstellungen oder typische Rechenfehler (Vorzeichen vergessen, Achse
  verwechselt, Ableitung von σ falsch, Transponieren vergessen), nicht absurd und nicht trivial ausschließbar.
- Optionen gleich gebaut und ähnlich lang; die richtige ist **nicht** systematisch die längste oder
  genaueste. Kein „alle genannten“, kein „keine davon“. Keine doppelte Verneinung; wenn „nicht“, dann
  **fett**.
- Die Frage verrät die Antwort nicht (kein Stichwort aus nur einer Option).
- **Jede Frage steht für sich.** Die Reihenfolge ist adaptiv; „dieselbe Funktion wie eben“, „das Netz
  aus der vorigen Frage“ gibt es nicht. Formel und Daten stehen in der Frage selbst.
- Zahlen so wählen, dass man im Kopf rechnet: kleine ganze Zahlen, $\sigma(0)=\tfrac12$, $\ln 1 = 0$,
  $e^0=1$. Dezimalkomma im Fließtext und in Formeln (`0{,}5`), Punkt im Code.
- Code wie im Skript (PyTorch/NumPy), lauffähig, als Markdown-Codeblock mit `python`.
- `explain`: 1–3 Sätze. Warum die richtige Antwort stimmt, und was hinter dem naheliegendsten Ablenker
  steckt. Kein „Die richtige Antwort ist B“ und kein „die zweite Option“ (die Reihenfolge wird gemischt).
  Kein Urteil am Anfang („Falsch.“, „Richtig.“): Das Urteil spricht die Seite, und nach ihrem „Richtig.“
  liest sich ein „Falsch.“ wie ein Widerspruch.
- Kein Satz beginnt mit einer Formel, Zahl oder Code, wenn der vorige mit einer Formel endet:
  „… ist $2$. Der Wert $3$ wäre …“ statt „… ist $2$. $3$ wäre …“.
- Optionen beginnen groß und stehen ohne Schlusspunkt, auch wenn sie ein ganzer Satz sind; klein bleibt,
  was klein geschrieben wird (`tanh`, top-k, Beispielwörter). Nur Optionen aus mehreren Sätzen haben Punkte.
- Wahr/Falsch-Fragen beginnen direkt mit der Aussage; „Wahr oder falsch?“ setzt die Seite davor.
- Tupel mit Dezimalzahlen trennt ein Semikolon: $(0{,}5;\, 2)$. Grad als `^\circ`.
- Fragt ein anderes Konzept fast dasselbe (Grundlagen- und Hauptkapitel), bekommen beide Fragen
  dieselbe `group:` (siehe `CONTENT_FORMAT.md`).
- Anrede: neutral oder „du“, nie „Sie“.
- `correct` ist der Index in `options` (0-basiert). Die Seite mischt die Reihenfolge, also kann die
  richtige Option im YAML ruhig vorn stehen, aber **nicht immer** an derselben Stelle.

## Nachweis

- **Jede Rechnung und jede Code-Ausgabe nachrechnen**, mit Python, nicht im Kopf. NumPy und torch:
  `/home/konrad/Sciebo/hhu/eidl-26/eidl-skript/.venv/bin/python` (nur benutzen, nichts installieren).
- Danach `node tools/check.mjs --stats` im Repo `/home/konrad/files/work/__drafts/assess`: 0 Fehler.
  Warnungen über fehlende Fragen in fremden Kapiteln ignorieren.

## Durchsicht

Jede Frage sieht ein zweites Modell durch, das sie nicht geschrieben hat, mit Skript und Python, nicht mit
der Erklärung des Autors. Eine falsche Frage richtet mehr Schaden an als eine fehlende.

1. **Richtig und einzig richtig**: Stimmt die Option unter `correct` (0-basiert)? Ist jeder Ablenker auch bei
   wohlwollender Lesart eindeutig falsch?
2. **Nachrechnen**: Jede Rechnung, jede Code-Ausgabe selbst ausführen.
3. **Skripttreue**: Notation, Konventionen und Inhalt wie im Skript; beantwortbar aus Konzept und
   Voraussetzungen. Steht etwas nur in Foliennotizen oder gar nicht im Skript, wird die Frage umgebaut.
4. **Erklärung** stimmt und verweist nicht auf eine Optionsposition.
5. **Handwerk** wie oben: nichts verraten (Länge, Stichwort, Grammatik), keine „alle/keine“-Optionen,
   kein unfettes „nicht“, in 20–40 Sekunden lösbar, Stufe plausibel.

Fehler werden in der Datei behoben (Option, `correct`, Erklärung, Wortlaut, Stufe). Ist eine Frage nicht
zu retten, kommt an ihre Stelle eine neue, ebenso nachgerechnete mit derselben ID. Jedes Konzept behält
mindestens drei Fragen; `concepts:` bleibt unverändert. Danach `node tools/check.mjs --stats` mit 0 Fehlern.
Fällt am Skript selbst etwas auf (Fehler, Widerspruch zu den Folien), kommt es in den Bericht.
