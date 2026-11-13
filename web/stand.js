// Stand je Konzept für die Karte der Inhalte: dieselbe Rechnung wie die Auswertung im Chat (engine.js),
// aus dem gemerkten Antwortprotokoll (fortschritt.js), über alle Konzepte des Kurses als ein Level.
// Nur lesen: Wer nichts gemerkt hat, bekommt null, und die Karte bleibt, wie sie ist.
//
// daten: der Datenblock der Karte, { konzepte: {id: {c, r}}, fragen: [[id, konzept, schwierigkeit, antworten]] }
// past: Fortschritt.past, today: Tag (Tage seit 1970, UTC)
// Ergebnis: Map id -> { status: 'mastered' | 'likely' | 'open' | 'gap', tested: bool }

import { Session } from './engine.js';

export function stand(daten, past, today) {
  if (!past.length) return null;
  const ids = Object.keys(daten.konzepte);
  const data = {
    concepts: ids.map((id) => ({ id, chapter: daten.konzepte[id].c, requires: daten.konzepte[id].r })),
    questions: daten.fragen.map(([id, concept, difficulty, n]) => ({ id, concept, difficulty, options: { length: n } })),
    levels: [{ id: 'karte', scope: ids }],
  };
  const s = new Session(data, 'karte', { past, today });
  return new Map(ids.map((id) => [id, { status: s.status(id), tested: s.testedEver(id) }]));
}
