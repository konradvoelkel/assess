// Fortschritt über Runden: das Antwortprotokoll dieser Sitzung, auf ausdrücklichen Wunsch auch im
// localStorage des Browsers, dazu Export und Import als Datei. Die einzige Stelle, die Browser-Storage
// anfasst (CLAUDE.md, Punkt 2; test/fortschritt.test.mjs). Regeln in DEVELOPMENT_PLAN §3.1.
//
// Eintrag im Protokoll: [Frage-ID, 1 richtig | 0 falsch, Tag], Tag = Tage seit 1970-01-01 (UTC).

export const FORMAT = 'assess-fortschritt';
const MAX_ENTRIES = 20000;

export const today = (now = Date.now()) => Math.floor(now / 86400000);

function defaultStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; } // gesperrt, z. B. Sandbox
}

// { log } oder { error: 'format' | 'kurs' }. Einträge, die nicht passen, fallen still heraus.
export function parse(text, kurs, now = today()) {
  let d;
  try { d = JSON.parse(text); } catch { return { error: 'format' }; }
  if (!d || d.format !== FORMAT || d.v !== 1 || !Array.isArray(d.log)) return { error: 'format' };
  if (d.kurs !== kurs) return { error: 'kurs' };
  const log = d.log.filter((e) => Array.isArray(e) && e.length === 3
    && typeof e[0] === 'string' && e[0].length <= 200
    && (e[1] === 0 || e[1] === 1)
    && Number.isInteger(e[2]) && e[2] >= 0 && e[2] <= now + 1);
  return { log: log.slice(-MAX_ENTRIES) };
}

export class Fortschritt {
  constructor(kurs, storage = defaultStorage()) {
    this.kurs = kurs;
    this.storage = storage;
    this.key = `assess:${kurs}:fortschritt`;
    this.log = [];
    // Gespeichert wird nur, wenn schon ein Eintrag da ist, also früher jemand „merken“ gewählt hat.
    this.saving = false;
    let raw = null;
    try { raw = storage?.getItem(this.key) ?? null; } catch { /* nicht lesbar: wie leer */ }
    if (raw != null) {
      const r = parse(raw, kurs);
      if (r.log) { this.log = r.log; this.saving = true; }
    }
  }

  // Für Session({ past }).
  get past() { return this.log.map(([question, r, day]) => ({ question, correct: r === 1, day })); }
  get lastDay() { return this.log.at(-1)?.[2] ?? null; }

  record(question, correct, day = today()) {
    this.log.push([question, correct ? 1 : 0, day]);
    if (this.log.length > MAX_ENTRIES) this.log.splice(0, this.log.length - MAX_ENTRIES);
    if (this.saving) this.#put();
  }

  // Ab jetzt im Browser speichern. false, wenn der Browser das nicht zulässt (privates Fenster, voll).
  enable() {
    this.saving = true;
    if (this.#put()) return true;
    this.saving = false;
    return false;
  }

  // Vergisst alles, im Browser und in dieser Sitzung.
  forget() {
    this.log = [];
    this.saving = false;
    try { this.storage?.removeItem(this.key); } catch { /* war nicht lesbar, ist nicht da */ }
  }

  serialize() { return this.#text(); }

  // Führt eine Datei mit dem Protokoll zusammen: gleiche Einträge einmal, nach Tag geordnet.
  // { added } oder { error }.
  import(text) {
    const r = parse(text, this.kurs);
    if (r.error) return r;
    const have = new Set(this.log.map((e) => e.join('\u0000')));
    const fresh = r.log.filter((e) => !have.has(e.join('\u0000')));
    // Stabil sortiert: Innerhalb eines Tages bleibt die Reihenfolge der Antworten erhalten.
    this.log = [...this.log, ...fresh].sort((a, b) => a[2] - b[2]).slice(-MAX_ENTRIES);
    if (this.saving) this.#put();
    return { added: fresh.length };
  }

  #text() { return JSON.stringify({ format: FORMAT, v: 1, kurs: this.kurs, log: this.log }); }

  #put() {
    try { this.storage.setItem(this.key, this.#text()); return true; } catch { return false; }
  }
}
