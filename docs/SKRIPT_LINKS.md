# Links aus dem Skript auf assess

Konrad, 2026-11-23: Die Skripte verlinken assess, **aber erst nach dem Launch** (`STAGING=0` ausgeliefert,
`noindex` auch in der Serverkonfiguration weg). Der Launch war am 2026-11-25 (1.0.0); seit dem 2026-11-26 stehen die
Zeilen im EiDL-Skript (Commit `a2b00dc` dort, mit Konrads Wort gepusht). Das Skript prüft sie in
`devnotes/check_doku.py`, seine `CLAUDE.md` beschreibt sie unter „Das Ende eines Kapitels“, und
`tools/freshness.py` dort zählt die Zeile zu den Fußzeilen (verschiebt also kein „Stand“-Datum).

## Was hineinkommt

Je Kapitel mit eigener Seite (DEVELOPMENT_PLAN §3.2) eine kursive Zeile am Kapitelende, als eigener Absatz
direkt **über der Forumszeile**: Das Skript sammelt dort seine Verweise nach außen (seine `CLAUDE.md`,
„Das Ende eines Kapitels“). Wortlaut, in der Anrede des Skripts (Sie):

> *Sitzt dieses Kapitel? [Prüfen Sie sich im Assessment-Center](https://assess.konradvoelkel.com/eidl/backpropagation/): Multiple-Choice-Fragen mit Rückmeldung, Ihre Antworten bleiben im Browser.*

Am 2026-11-23 sind das 27 Kapitel: die beiden Hintergrundkapitel und Kap. 1–25. Die Reservekapitel 26
(Optimierer) und 27 (Adversarial Attacks) haben keine Seite und bekommen keine Zeile. Die Liste mit Datei
und Zeile je Kapitel gibt `node tools/skriptlinks.mjs` aus; welche Kapitel eine Seite haben, entscheidet
dieselbe Regel wie im Bau (ein Konzept des Kapitels hat eine Frage).

Nicht vorbereitet, Konrads Entscheidung:

- **DS-Skript**: Die Vorkenntnis-Seiten (`/eidl/ds/numpy/` usw.) prüfen DS-Stoff, aber als Teil von EiDL.
  Ein Link aus dem DS-Skript schickte DS-Studierende in einen fremden Kurs; darum ohne Zeile, bis Konrad
  etwas anderes sagt. Das Werkzeug lässt `ds/`-Kapitel aus.
- **Startseite des Skripts** oder „Über dieses Skript“: ein Satz mit Link auf `/eidl/`, falls gewünscht.

## Ablauf (so am 2026-11-26)

1. Konrads Wort für die Änderung im Skript-Repo einholen (das gehört nicht zu assess).
2. Einen eigenen Worktree des Skripts anlegen, nicht im Checkout unter `quellen` arbeiten (den nutzen auch
   andere Sitzungen): `git -C <skript> worktree add <pfad> origin/main`.
3. `node tools/skriptlinks.mjs eidl --einfuegen <pfad>`, dann `node tools/skriptlinks.mjs eidl --pruefen <pfad>`
   (Exit 0: jede Kapitelseite genau einmal verlinkt, keine Datei verlinkt eine Seite, die es nicht gibt).
4. Im Skript `uv run --no-project devnotes/check_doku.py`: Es prüft seit 2026-11-26 auch die assess-Zeile.
   Im Worktree meldet es zusätzlich gitignorierte Ordner (`transcripts/`, `uebungen-2025/`, `_build/` …),
   die dort fehlen; das ist kein Befund.
5. Im Worktree auf einem Zweig committen, mit Konrads Wort auf `main` des Skripts pushen (das veröffentlicht:
   CI und öffentlicher GitHub-Spiegel), danach nachsehen, dass die Seiten ausgeliefert sind.
6. Bekommt ein Kapitel eine Seite oder verliert es eine: `--pruefen` gegen den Checkout meldet es, und die
   Liste `ohne_assess` in `check_doku.py` des Skripts zieht mit.
