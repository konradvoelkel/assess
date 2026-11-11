# Auftrag: alle Fragen von assess/eidl einmal durchspielen

Prompt für einen Agenten (Claude Fable 5.2, Effort `high`) mit Zugriff auf ein Chrome mit Remote-Debugging
(DevTools-Werkzeuge) und auf dieses Repo. Alles unterhalb der Linie ist der Prompt.

---

## Worum es geht

`assess` ist ein adaptiver Wissensstands-Check zu Konrad Völkels Vorlesung „Einführung in Deep Learning“
(EiDL): Ein Chat stellt Multiple-Choice-Fragen mit 2–4 Optionen, zeigt nach jeder Antwort, ob sie stimmt,
eine Erklärung und einen Link in die passende Stelle des Skripts, und wertet am Ende aus, welche Konzepte
sitzen. Die Auswahl folgt einem Wissensgraphen (216 Konzepte, 915 Fragen). Die Fragen sind aus dem Skript
generiert und einmal von Agenten durchgesehen, aber noch nie von jemandem gespielt worden, der sie nicht
kennt. Das sollst du jetzt tun: alle 915 Fragen einmal so beantworten, wie es eine gut vorbereitete
Studentin täte, und dabei aufschreiben, was an Fragen, Erklärungen, Links, Darstellung und am Chat besser
werden kann.

Das Ergebnis ist eine Liste von Befunden, die Konrad danach prüft und einarbeiten lässt. Du änderst selbst
nichts an den Fragen.

Repo: `/home/konrad/files/work/__drafts/assess`. Lies vorher `CLAUDE.md`, `docs/QUESTION_GUIDE.md` (was eine
gute Frage ist; daran misst du) und `DEVELOPMENT_PLAN.md` §3 (wie der Chat die Fragen wählt). Das Skript
liegt gebaut unter `https://eidl-skript-131e30.pages.cs.uni-duesseldorf.de/`, dorthin führen die Links im
Chat; die Quelle unter `/home/konrad/Sciebo/hhu/eidl-26/eidl-skript`. Manche Konzepte stammen aus
dem Data-Science-Skript (`https://voelkel.pages.cs.uni-duesseldorf.de/ds-skript/`, Quelle
`/home/konrad/Sciebo/hhu/ds2026/ds-skript`).

## Blind antworten

Du spielst die Fragen wie jemand, der die Lösung nicht kennt. Öffne deshalb vor dem Ende eines Blocks
nicht `courses/eidl/content/*.yml`, nicht `/eidl/review/` und nicht die Felder `correct` und `explain` in
`data.de.json`. Für den Fragetext gibt es den Export unten, der nur Frage und Optionen zeigt. Dein Urteil
fällst du vor dem Klick; erst danach liest du Rückmeldung und Erklärung im Chat. Wo du danebenlagst oder
die Lösung bezweifelst, liest du im Skript nach und entscheidest, ob die Frage oder du falsch lag.

## Ablauf

**Vorbereitung.** Im Repo `node tools/build.mjs`, dann `python3 -m http.server -d dist 8765` im
Hintergrund, im Chrome `http://localhost:8765/eidl/`.

**Durchlauf in Blöcken zu 40 Fragen** (Nr. 0–39, 40–79, …, 880–914). Je Block:

1. Fragen des Blocks ohne Lösung ausgeben:

   ```bash
   node --input-type=module -e "
   import { loadCourse } from './tools/course.mjs';
   const [from, to] = process.argv.slice(1).map(Number);
   const l = loadCourse('courses/eidl');
   const qs = l.docs.flatMap((d) => (d.doc.questions ?? []).map((q) => ({ ...q, kapitel: d.doc.chapter })));
   for (let i = from; i < Math.min(to, qs.length); i++) { const q = qs[i]; console.log(JSON.stringify({ nr: i, id: q.id, kapitel: q.kapitel, schwierigkeit: q.difficulty, frage: q.de.q.trim(), optionen: q.de.options })); }
   " 0 40
   ```

   Je Frage legst du deine Antwort (Optionstext) und deine Gewissheit fest, bevor du spielst.

2. Seite neu laden und vor der Levelwahl den Durchlauf-Modus einschalten. Er ersetzt die adaptive Auswahl
   durch die Fragen des Blocks in dieser Reihenfolge; die Nummern stimmen mit dem Export überein. Als
   Funktion im Seitenkontext ausführen (`from`/`to` anpassen):

   ```js
   async () => {
     const from = 0, to = 40;
     const m = await import('/assets/engine.js');
     const data = await (await fetch('data.de.json')).json();
     const queue = data.questions.slice(from, to).map((q, i) => ({ q, nr: from + i }));
     const S = m.Session.prototype;
     S.next = function () {
       if (this.pending) return this.pending;
       const e = queue.shift();
       if (!e) return null;
       window.__aktuell = { nr: e.nr, id: e.q.id };
       return (this.pending = { question: e.q, concept: e.q.concept, reason: 'frontier' });
     };
     Object.defineProperty(S, 'done', { configurable: true, get() { return !this.pending && queue.length === 0; } });
     return `Durchlauf ${from}–${to - 1} bereit`;
   }
   ```

   Dann das Level „Nach der Vorlesung“ wählen. `window.__aktuell` sagt jederzeit, welche Frage gerade
   steht. Nach der letzten Frage des Blocks zeigt der Chat die Auswertung; die ist im Durchlauf-Modus
   bedeutungslos.

3. Jede Frage im Chat beantworten: die Option anklicken, deren Text deiner Antwort entspricht (die
   Reihenfolge der Optionen ist im Chat gemischt). Danach Rückmeldung und Erklärung lesen und einen
   Screenshot von Frage und Rückmeldung ansehen. Den Block abwechselnd am Desktop und in 375 px Breite
   spielen, damit beide Darstellungen über alle Kapitel vorkommen.

4. Den Skript-Link öffnen bei jeder Frage, bei der du danebenlagst oder die Lösung bezweifelst, und bei
   jeder zehnten sonst: Landet er an der Stelle, die die Frage behandelt, und steht dort, was die
   Erklärung behauptet?

5. Je Frage eine Zeile in `fragen.jsonl` schreiben (Format unten), bevor der nächste Block beginnt. Die
   Datei ist auch dein Stand: Wenn du unterbrochen wirst, machst du nach der letzten Nummer weiter.

**Danach der Chat, wie er gedacht ist** (ohne Durchlauf-Modus, Seite frisch geladen): je Level zwei
Runden, eine als starke Studentin (so gut du kannst) und eine als schwache (ab der Hälfte bewusst
falsch). Achte darauf, ob Reihenfolge, Abstieg zu Grundlagen nach Fehlern, Schwierigkeit, Tempo und
Auswertung zu dem passen, was du gezeigt hast. Einmal „Auf diesem Gerät merken“, neu laden, eine weitere
Runde, dann „Gespeicherten Fortschritt löschen“.

## Worauf du achtest

Je Frage, soweit es zutrifft:

- **Fachlich**: Die markierte Lösung ist falsch, oder eine zweite Option ist bei vernünftiger Lesart
  ebenfalls richtig. Die Erklärung enthält einen Fehler oder behauptet mehr als das Skript.
- **Erratbar**: Die Lösung verrät sich ohne Wissen (längste Option, einzige mit Fachwort aus der Frage,
  Ausschlussprinzip, Grammatik).
- **Unklar**: Die Frage lässt sich ohne Kontext außerhalb der Frage nicht beantworten, ist missverständlich
  formuliert, oder Optionen sind nicht sauber voneinander getrennt.
- **Schwierigkeit**: Die Einstufung (1–3 Punkte) passt nicht zum Aufwand.
- **Erklärung**: Sie erklärt nicht, warum die falschen Optionen falsch sind, wo das hilfreich wäre, oder
  sie ist zu lang für den Chat.
- **Link**: Er landet falsch, auf einem zu groben Abschnitt oder an einer Stelle, die den Inhalt nicht
  hat.
- **Darstellung**: Formel, Code oder Tabelle bricht, läuft über (besonders in 375 px), ist schlecht
  lesbar.
- **Sprache**: Tippfehler, holprige Formulierung, uneinheitliche Begriffe (das Skript ist Maßstab).

Dazu, was dir über viele Fragen hinweg auffällt: wiederkehrende Muster, Kapitel mit auffällig vielen
Problemen, Lücken (Stoff im Skript, zu dem keine Frage passt), Fragen, die einander zu ähnlich sind.

## Ergebnis

Alles in `docs/durchlauf-<Datum>/` im Repo, sonst schreibst du nirgends:

- `fragen.jsonl`, eine Zeile je Frage:
  `{"nr": 0, "id": "...", "meine_antwort": "...", "gewissheit": "sicher|eher|geraten", "richtig": true,
  "befunde": [{"art": "fachlich|erratbar|unklar|schwierigkeit|erklärung|link|darstellung|sprache",
  "was": "ein Satz", "zitat": "die betroffene Stelle wörtlich", "vorschlag": "konkreter neuer Wortlaut
  oder Änderung", "gewissheit": "sicher|wahrscheinlich|genau prüfen"}]}`.
  `befunde` bleibt leer, wenn nichts auffällt. Bei Darstellungsbefunden den Screenshot unter
  `screenshots/<id>.png` ablegen.
- `bericht.md`: zuerst eine Kurzfassung mit den wichtigsten Befunden (fachliche Fehler vor allem
  anderen), dann Zahlen (wie viele Fragen richtig, wie viele mit Befund, nach Art und Kapitel), dann die
  Befunde nach Art geordnet, dann deine Beobachtungen zum Chat und zur Auswertung, zuletzt Ideen, die über
  einzelne Fragen hinausgehen. Jeder Befund nennt die Frage-ID, zitiert die Stelle, sagt, was das Problem
  ist, schlägt eine Lösung vor und schätzt, wie sicher Problem und Lösung sind: „sicher“ heißt, Konrad kann
  es ohne Nachprüfen übernehmen; „genau prüfen“ heißt, er sollte selbst ins Skript schauen.

Der Vorschlag ist ein Vorschlag: Konrad lässt jede Änderung noch einmal unabhängig durchsehen.

## Grenzen

- Im Repo nur lesen; schreiben nur in `docs/durchlauf-<Datum>/`. Kein Commit, kein Push, keine
  Auslieferung, nichts an den Skript-Repos.
- Die Seite speichert nur nach „merken“ etwas im Browser; lösche das am Ende wieder.
- Außer `localhost` und den Skript-Seiten, auf die der Chat verlinkt, rufst du nichts auf.

## Bis zum Ende arbeiten

Die Aufgabe ist erst fertig, wenn alle 915 Fragen in `fragen.jsonl` stehen und `bericht.md` geschrieben
ist. Hör nicht vorher auf, um zu fragen, ob du weitermachen sollst, und biete nicht an, den Rest später zu
machen. Gewöhnliche Hindernisse (ein Klick geht ins Leere, die Seite lädt nicht, ein Werkzeug hängt)
untersuchst du und arbeitest dich durch: neu laden, anders auslesen, den Block neu beginnen. Eine kurze
Statuszeile nach jedem Block ist willkommen.

## Den Bericht schreiben

Schreib für eine kluge Leserin, die deine Werkzeugaufrufe, Screenshots und Gedanken nicht gesehen hat.
Die wichtigsten Punkte zuerst. Klare, ganze Sätze, ein Gedanke pro Satz, für dieselbe Sache immer dasselbe
Wort. Keine Begriffe, die du dir während der Arbeit ausgedacht hast. Fließtext, wo Gedanken
zusammenhängen, Aufzählungen nur für getrennte Einzelpunkte.
