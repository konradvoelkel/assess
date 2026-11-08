// Oberflächentexte. Jede Sprache hat dieselben Schlüssel (test/i18n.test.mjs); Inhalte (Fragen,
// Konzepte) kommen aus data.<lang>.json und nicht von hier. {n} usw. sind Platzhalter.
export const STRINGS = {
  de: {
    staging: 'Vorschau: Inhalte noch ungeprüft, die Seite kann sich jederzeit ändern.',
    evaluate: 'Auswertung',
    questionOf: 'Frage {n}',
    hello: 'Hallo! Ich finde heraus, wie gut du in „{course}“ stehst. Ich stelle Fragen mit {min} bis {max} Antworten, je nach Antwort leichter oder schwerer. Nach jeder Frage siehst du, ob sie stimmt und warum.',
    pickLevel: 'Welchen Stand willst du prüfen?',
    levelChosen: '{level}',
    start: 'Los geht’s. Bis zu {max} Fragen, etwa 5–15 Minuten. Mit „Auswertung“ oben kannst du jederzeit aufhören.',
    correct: 'Richtig.',
    wrong: 'Nicht ganz. Richtig ist: {answer}',
    inSkript: 'Im Skript',
    diagnose: [
      'Schauen wir uns eine Grundlage dazu an.',
      'Einen Schritt zurück: Was steckt darunter?',
      'Dafür braucht man etwas anderes. Prüfen wir das.',
    ],
    noMore: 'Mehr gibt es in diesem Level gerade nicht sinnvoll zu fragen.',
    summaryTitle: 'Auswertung',
    summaryScore: '{c} von {n} Antworten richtig.',
    summaryNone: 'Noch keine Frage beantwortet. Bis zum nächsten Mal!',
    mastered: 'Das sitzt',
    masteredHint: 'geprüft oder aus richtigen Antworten erschlossen',
    likely: 'Wahrscheinlich',
    likelyHint: 'sieht gut aus, aber noch nicht sicher',
    gaps: 'Lücken',
    gapsHint: 'hier lohnt sich das Nachlesen',
    next: 'Als Nächstes dran',
    nextHint: 'in Reichweite, aber noch nicht sicher',
    chapters: 'Nach Kapiteln',
    chapterRow: '{label}: {m} von {n}',
    tested: 'geprüft',
    inferred: 'erschlossen',
    again: 'Noch eine Runde',
    otherLevel: 'Anderes Level',
    difficulty: 'Schwierigkeit {d} von 3',
    keyHint: 'Tasten 1–{n} wählen eine Antwort.',
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    about: 'Über',
    loadError: 'Die Fragen ließen sich nicht laden. Bitte die Seite neu laden.',
    you: 'Du',
    bot: 'Assessment',
  },
};

export function t(lang, key, vars = {}) {
  let s = STRINGS[lang]?.[key] ?? STRINGS.de[key];
  if (Array.isArray(s)) s = s[Math.floor(Math.random() * s.length)];
  return String(s).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}
