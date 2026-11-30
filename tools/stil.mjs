// Stilregeln für Fragen, die sich als Muster fassen lassen (docs/QUESTION_GUIDE.md, „Handwerk“). Sie
// stammen aus dem Durchlauf aller Fragen im Chat vom 2026-11-11 (Bericht nicht im Repo): Jedes Muster
// hier ist dort mehrfach aufgefallen. validate() in course.mjs ruft styleIssues() je Frage und Sprache.
const noCode = (s) => String(s ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, ' C ');
const noMath = (s) => s.replace(/\$\$[\s\S]*?\$\$/g, ' F ').replace(/\$[^$]*\$/g, ' F ');
const formulas = (s) => [...String(s ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, ' ').matchAll(/\$\$?([^$]*)\$\$?/g)].map((m) => m[1]);

// Was von der Sprache abhängt. Eine neue Sprache bekommt hier ihren Block; ohne Block gelten nur die
// sprachneutralen Regeln.
const LANG = {
  de: {
    // „die zweite Option“, „Antwort B“: Die Seite mischt die Reihenfolge.
    position: /\b(erste|zweite|dritte|vierte|letzte|vorletzte|oberste|unterste|mittlere)[nrsm]?\s+(Option|Wahl|Antwort|Antwortmöglichkeit|Möglichkeit|Auswahl|Formel)\b|\b(Option|Antwort)\s+\(?[A-D1-4]\)?(?![\w,])|\b(ersten|letzten) beiden (Optionen|Antworten)\b/i,
    // Die Seite sagt selbst „Richtig.“ oder „Nicht ganz.“; ein zweites Urteil davor widerspricht ihr oft.
    verdict: /^(Falsch|Wahr|Richtig|Stimmt nicht|Stimmt|Nein|Ja)\b[.,:!]/,
    trueFalseLead: /^\s*(\*\*)?Wahr oder falsch\b/i,
    negation: /\b(Welche[rsnm]?|Was|Wer|Wo|Wann)\b[^?]*\b(nicht|kein|keine|keinen|keiner|keinem|nie)\b[^?]*\?/,
    abbreviation: /(usw|etc|z\. B|u\. a|o\. ä|bzw|ca)\.$/,
  },
};

// Gibt [{ level: 'error' | 'warn', msg }] zurück. q: Frage aus der YAML-Datei, t = q[lang].
export function styleIssues(q, lang) {
  const out = [];
  const err = (msg) => out.push({ level: 'error', msg });
  const warn = (msg) => out.push({ level: 'warn', msg });
  const L = LANG[lang] ?? {};
  const t = q[lang];
  if (!t || !Array.isArray(t.options)) return out;
  const qq = String(t.q ?? '');
  const ex = String(t.explain ?? '');
  const opts = t.options.map(String);
  const fields = [['q', qq], ['explain', ex], ...opts.map((o, i) => [`option ${i}`, o])];

  if (L.position && q.shuffle !== false) {
    const m = ex.match(L.position);
    if (m) err(`explain verweist auf eine Position („${m[0]}“), die Reihenfolge wird gemischt`);
  }
  if (L.verdict) {
    const m = ex.trim().match(L.verdict);
    if (m) err(`explain beginnt mit einem Urteil („${m[0]}“); das Urteil spricht die Seite`);
  }
  // Satz endet mit Formel, der nächste beginnt mit Formel, Code oder Zahl: liest sich wie eine Rechnung.
  for (const [name, text] of [['q', qq], ['explain', ex]]) {
    const m = text.replace(/```[\s\S]*?```/g, ' ').match(/\$\.\s+(\$[^$]*\$|`[^`]*`|\d)/);
    if (m) err(`${name}: ein Satz endet mit einer Formel und der nächste beginnt mit „${m[1].slice(0, 20)}“; ein Wort davor setzen`);
  }
  for (const [name, text] of fields) {
    const s = noMath(noCode(text)).replace(/\*\*[^*]+\*\*/g, ' ');
    if (s.includes('*')) err(`${name}: einzelnes * (kursiv gibt es nicht, fett ist **…**)`);
    for (const tex of formulas(text)) {
      if (tex.includes('°')) err(`${name}: ° in einer Formel, stattdessen ^\\circ`);
      // (0{,}5, 2): Komma als Dezimalzeichen und als Trenner. Semikolon trennt dann eindeutig.
      for (const p of tex.matchAll(/\(([^()]*)\)/g)) {
        if (/\d\{,\}\d/.test(p[1]) && /,/.test(p[1].replace(/\{,\}/g, '').replace(/\\,/g, ''))) warn(`${name}: Tupel (${p[1]}) mit Dezimalkomma und Komma als Trenner; Semikolon nehmen`);
      }
    }
  }
  if (q.type === 'aussage') {
    if (L.trueFalseLead?.test(qq)) err('q beginnt mit „Wahr oder falsch“; die Einleitung setzt die Seite (i18n: aussageLead)');
    if (opts.length !== 2 || q.shuffle !== false) err('aussage braucht genau zwei Optionen und shuffle: false');
  } else {
    // Optionen sind Stichworte oder ein Satz ohne Schlusspunkt; nur mehrere Sätze behalten ihre Punkte.
    const bare = (o) => noMath(noCode(o)).trim();
    const several = opts.some((o) => /[.!?] \S/.test(bare(o).replace(/\.$/, '')));
    if (!several) {
      const i = opts.findIndex((o) => /[^.]\.$/.test(bare(o)) && !L.abbreviation?.test(bare(o)));
      if (i >= 0) err(`option ${i} endet mit einem Punkt; Optionen aus einem Satz stehen ohne`);
    }
    if (L.negation) {
      const s = noMath(noCode(qq)).replace(/\*\*[^*]+\*\*/g, ' FETT ');
      const last = s.trim().split(/(?<=[.:])\s+/).at(-1) ?? s;
      if (L.negation.test(last)) warn('q fragt mit einer Verneinung, die nicht fett ist');
    }
  }
  return out;
}
