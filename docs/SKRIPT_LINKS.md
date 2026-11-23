# Links aus dem Skript auf assess

Konrad, 2026-11-23: Die Skripte verlinken assess, **aber erst nach dem Launch** (`STAGING=0` ausgeliefert,
`noindex` auch im Server-Repo weg). Bis dahin ist hier alles vorbereitet; im Skript steht noch nichts.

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

## Ablauf nach dem Launch

1. Konrads Wort für die Änderung im Skript-Repo einholen (das gehört nicht zu assess).
2. Einen eigenen Worktree des Skripts anlegen, nicht im Checkout unter `quellen` arbeiten (den nutzen auch
   andere Sitzungen): `git -C <skript> worktree add <pfad> origin/main`.
3. `node tools/skriptlinks.mjs eidl --einfuegen <pfad>`, dann `node tools/skriptlinks.mjs eidl --pruefen <pfad>`
   (Exit 0: jede Kapitelseite genau einmal verlinkt, keine Datei verlinkt eine Seite, die es nicht gibt).
4. Im Skript `devnotes/check_doku.py` laufen lassen. Am 2026-11-23 an einer Kopie von EiDL `f71f0fd`
   probiert: 27 Dateien, je zwei Zeilen; `check_doku.py` meldet danach dasselbe wie vorher.
5. Im Skript gehört die neue Zeile in dessen `CLAUDE.md` („Das Ende eines Kapitels“, dann drei kursive
   Zeilen) und am besten in `check_doku.py` (genau ein assess-Link je Kapitel mit Seite). Das ist Arbeit im
   Skript-Repo und dessen Commit.
6. Später, wenn ein Kapitel eine Seite bekommt oder verliert: `--pruefen` gegen den Checkout meldet es.
