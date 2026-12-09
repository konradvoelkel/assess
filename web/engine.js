// Adaptive Engine: führt je Konzept eine Wahrscheinlichkeit, dass es sitzt, und wählt die nächste
// Frage. Sie kennt keine Texte und kein DOM, nur IDs, Kanten und Antworten; die Seite und die Tests
// benutzen dieselbe Datei. Die Regeln stehen in DEVELOPMENT_PLAN.md §3.
//
// Kurz: Eine Antwort ändert das Konzept per Bayes (Raten und Patzer je Schwierigkeit), eine richtige
// stützt zusätzlich die Voraussetzungen, eine falsche drückt, was darauf aufbaut. Gefragt wird nur,
// was in Reichweite ist: Alle direkten Voraussetzungen stehen bei mindestens REACH. Nach einem Fehler
// wird zuerst abgestiegen: die Voraussetzungen des verfehlten Konzepts, auch außerhalb des Levels.
// Ist im Level nichts mehr in Reichweite, obwohl nicht alles sitzt, fragt die Runde den Unterbau: die
// Voraussetzungen unterhalb des Levels, an denen das Offene hängt (§3).
// Antworten aus früheren Runden spielt der Konstruktor gedämpft nach Alter ab (§3.1).
// Die Stufe der Frage: Rückfragen zu Voraussetzungen sind leicht, sonst steigt sie mit Fortschritt, p und
// der Form der letzten Antworten; aus einer Gruppe fast gleicher Fragen kommt möglichst nur eine je Runde.

export const PARAMS = Object.freeze({
  maxQuestions: 30,
  chapterMaxQuestions: 20,  // Runde zu einem Kapitel (Deep Link aus dem Skript); meist endet sie früher von selbst
  // Wer ein Level wählt, behauptet, bis dorthin gehört zu haben: Der Prior liegt knapp über REACH,
  // alles im Level ist anfangs in Reichweite, und erst ein Fehler schneidet ab, was darauf aufbaut.
  priorInScope: 0.6,
  priorBelowScope: 0.8,     // Voraussetzungen außerhalb des Levels gelten zunächst als mitgebracht
  mastered: 0.85,
  gap: 0.15,                // eine falsche Antwort allein landet bei 0,19–0,29, eine Lücke braucht zwei
  likely: 0.7,              // nur für die Anzeige: wahrscheinlich beherrscht
  reach: 0.55,
  retryAfter: 5,            // ein einmal verfehltes Konzept kommt frühestens so viele Fragen später wieder
  slip: [0.1, 0.15, 0.2],   // P(falsch | sitzt) je Schwierigkeit 1..3
  guessBonus: [0.1, 0.05, 0], // Teilwissen macht leichte Fragen auch ohne Beherrschung lösbar
  upLift: [0.15, 0.35, 0.5], // richtig: Anteil, um den (1-p) der direkten Voraussetzungen schrumpft;
                            // leichte Fragen werden öfter geraten und heben deshalb weniger
  downDrop: 0.35,           // falsch: Anteil, um den p der direkten Nachfolger fällt
  decay: 0.6,               // je weitere Kante
  maxDiagnoseDepth: 3,
  temperature: 0.15,
  topK: 6,                  // gezogen wird nur unter den besten, sonst verwässert die Masse die Ordnung
  halfLife: 30,             // Tage, nach denen eine frühere Antwort nur noch halb zählt
  seenRight: 3,             // Abzug für eine Frage, die früher richtig beantwortet wurde
  seenWrong: 1.5,           // … und für eine früher falsch beantwortete
  formWindow: 6,            // so viele letzte Antworten bestimmen die Form: fast alle richtig hebt die
                            // Zielstufe um eins, höchstens zwei richtig senkt sie
  sameGroup: 2,             // Abzug für eine Frage, deren Gruppe (fast gleiche Fragen) in dieser Runde schon dran war
});

// Kleiner, seedbarer Zufall (mulberry32), damit Tests und Simulationen reproduzierbar sind.
export function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ordnet die Konzepte topologisch und gibt je Konzept die Tiefe (längster Weg von einer Wurzel)
// zurück. Wirft bei Zyklen und unbekannten Voraussetzungen; tools/check.mjs ruft das auch.
export function analyseGraph(concepts) {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const depth = new Map();
  const state = new Map(); // 1 = in Arbeit, 2 = fertig
  const order = [];
  const visit = (id, path) => {
    if (state.get(id) === 2) return depth.get(id);
    if (state.get(id) === 1) throw new Error(`Zyklus: ${[...path, id].join(' -> ')}`);
    const c = byId.get(id);
    if (!c) throw new Error(`unbekannte Voraussetzung ${id} (von ${path.at(-1)})`);
    state.set(id, 1);
    let d = 0;
    for (const r of c.requires) d = Math.max(d, visit(r, [...path, id]) + 1);
    state.set(id, 2);
    depth.set(id, d);
    order.push(id);
    return d;
  };
  for (const c of concepts) visit(c.id, []);
  const children = new Map(concepts.map((c) => [c.id, []]));
  for (const c of concepts) for (const r of c.requires) children.get(r).push(c.id);
  return { byId, depth, order, children };
}

// Alle Vorfahren (oder Nachfahren) mit ihrem Abstand, Breitensuche.
function distances(start, next) {
  const dist = new Map();
  let frontier = [start];
  for (let k = 1; frontier.length; k++) {
    const nxt = [];
    for (const id of frontier) for (const n of next(id)) if (!dist.has(n) && n !== start) { dist.set(n, k); nxt.push(n); }
    frontier = nxt;
  }
  return dist;
}

export class Session {
  // data: { concepts: [{id, requires}], questions: [{id, concept, difficulty, type, options, group?}], levels: [{id, scope}] }
  // past: frühere Antworten [{question, correct, day}], älteste zuerst; today: Tag dieser Runde (Tage seit
  // 1970, UTC). Ohne today zählen alle früheren Antworten voll.
  // practice: Üben statt Einschätzen. Gefragt wird nur, was noch nie gestellt wurde (weder früher noch in
  // dieser Runde), auch bei Konzepten, die schon sitzen; Reichweite, Diagnose nach Fehlern und die Regeln
  // der Runde gelten wie sonst.
  constructor(data, levelId, { rng = Math.random, params = {}, past = [], today = null, practice = false } = {}) {
    this.P = { ...PARAMS, ...params };
    this.practice = practice;
    this.rng = rng;
    this.graph = analyseGraph(data.concepts);
    const level = data.levels.find((l) => l.id === levelId);
    if (!level) throw new Error(`unbekanntes Level ${levelId}`);
    this.level = level;
    this.scope = new Set(level.scope);
    const chapter = new Map(data.concepts.map((c) => [c.id, c.chapter]));
    this.chapterOf = (id) => chapter.get(id);
    this.questionsByConcept = new Map(data.concepts.map((c) => [c.id, []]));
    this.questionById = new Map();
    for (const q of data.questions) {
      this.questionsByConcept.get(q.concept)?.push(q);
      this.questionById.set(q.id, q);
    }
    // Was unterhalb des Levels liegt: Vorfahren der Konzepte im Level, die selbst nicht drin sind.
    this.below = new Set();
    for (const id of this.scope) for (const a of distances(id, (x) => this.graph.byId.get(x).requires).keys()) if (!this.scope.has(a)) this.below.add(a);
    this.p = new Map();
    for (const id of this.scope) this.p.set(id, this.P.priorInScope);
    for (const id of this.below) this.p.set(id, this.P.priorBelowScope);
    this.evidence = new Map(); // Konzept -> [richtig, falsch], nur diese Runde
    this.pastEvidence = new Map(); // dasselbe aus früheren Runden
    this.seen = new Map(); // Frage -> früher zuletzt richtig beantwortet?
    this.pastCount = 0;
    this.lastAsked = new Map(); // Konzept -> Index in history
    this.asked = new Set();
    this.groupsAsked = new Set(); // Gruppen fast gleicher Fragen, aus denen diese Runde schon eine kam
    this.history = [];
    this.diagnose = []; // [{id, depth}] Voraussetzungen verfehlter Konzepte, vorne zuerst
    this.pending = null;
    const inScopeDepths = [...this.scope].map((id) => this.graph.depth.get(id));
    this.minDepth = Math.min(...inScopeDepths);
    this.maxDepth = Math.max(...inScopeDepths);
    for (const e of past) {
      const q = this.questionById.get(e.question);
      if (!q) continue; // Frage gibt es nicht mehr (Nachzug)
      const w = today == null ? 1 : 0.5 ** (Math.max(0, today - e.day) / this.P.halfLife);
      this.#update(q, e.correct, w);
      const ev = this.pastEvidence.get(q.concept) ?? [0, 0];
      ev[e.correct ? 0 : 1]++;
      this.pastEvidence.set(q.concept, ev);
      this.seen.set(q.id, e.correct);
      this.pastCount++;
    }
  }

  get count() { return this.history.length; }
  get done() { return this.count >= this.P.maxQuestions; }

  prob(id) { return this.p.get(id) ?? 0; }
  tested(id) { return this.evidence.has(id); }
  testedEver(id) { return this.evidence.has(id) || this.pastEvidence.has(id); }

  // Eine Lücke ist nie, was in dieser Runde nur richtig beantwortet wurde: p kann dann noch tief stehen, weil
  // frühere Fehler darunter es gedrückt haben, aber „Lücke, geprüft“ neben lauter richtigen Antworten wäre
  // falsch. Es bleibt offen und darf in der Runde noch einmal drankommen.
  status(id) {
    const p = this.prob(id);
    if (p >= this.P.mastered) return 'mastered';
    if (p >= this.P.likely) return 'likely';
    if (p <= this.P.gap && !this.#onlyRight(id)) return 'gap';
    return 'open';
  }

  #onlyRight(id) {
    const ev = this.evidence.get(id);
    return !!ev && ev[0] > 0 && ev[1] === 0;
  }

  // Eine Voraussetzung trägt, wenn p ≥ REACH ist oder sie in dieser Runde nur richtig beantwortet wurde: Eine
  // alte Lücke braucht nach Bayes mehrere richtige Antworten, bis p wieder über REACH steht, aber wer sie
  // gerade gezeigt hat, soll nicht an alten Fehlern hängen (§3.1).
  carries(id) { return this.prob(id) >= this.P.reach || this.#onlyRight(id); }

  inReach(id) {
    return this.graph.byId.get(id).requires.every((r) => !this.p.has(r) || this.carries(r));
  }

  unasked(id) { return this.questionsByConcept.get(id).filter((q) => !this.asked.has(q.id)); }
  // Noch nie gestellt: weder früher noch in dieser Runde.
  fresh(id) { return this.unasked(id).filter((q) => !this.seen.has(q.id)); }

  // Die nächste Frage oder null, wenn die Runde vorbei ist. reason: 'diagnose' | 'frontier' | 'foundation'.
  next() {
    if (this.pending) return this.pending;
    if (this.done) return null;
    let pick = this.#nextDiagnose();
    let reason = 'diagnose';
    if (!pick) { pick = this.#nextFrontier(); reason = 'frontier'; }
    if (!pick) { pick = this.#nextFoundation(); reason = 'foundation'; }
    if (!pick) return null;
    const question = this.#chooseQuestion(pick, reason);
    this.pending = { question, concept: pick, reason };
    return this.pending;
  }

  #nextDiagnose() {
    while (this.diagnose.length) {
      const { id } = this.diagnose[0];
      if (this.prob(id) < this.P.mastered && !this.#failedTwice(id) && this.unasked(id).length) return id;
      this.diagnose.shift();
    }
    return null;
  }

  #failedTwice(id) { return (this.evidence.get(id)?.[1] ?? 0) >= 2; }

  // Nach einer falschen Antwort kommt dasselbe Konzept erst wieder, wenn genug anderes gefragt
  // worden ist (meist die Diagnose der Voraussetzungen). Das ist die zweite Chance: Eine Lücke
  // braucht zwei Fehler.
  #coolingDown(id) {
    const i = this.lastAsked.get(id);
    return i != null && !this.history[i].correct && this.count - i < this.P.retryAfter;
  }

  #nextFrontier() {
    const last = this.history.at(-1);
    const lastChapter = last && this.chapterOf(last.concept);
    const seenChapters = new Set(this.history.map((h) => this.chapterOf(h.concept)));
    const progress = this.count / this.P.maxQuestions;
    const span = Math.max(1, this.maxDepth - this.minDepth);
    const cands = [];
    const cooling = [];
    for (const id of this.scope) {
      if ((this.prob(id) >= this.P.mastered && !this.practice) || this.#failedTwice(id)) continue;
      if (this.status(id) === 'gap' && this.tested(id)) continue;
      if (!(this.practice ? this.fresh(id) : this.unasked(id)).length || !this.inReach(id)) continue;
      if (this.#coolingDown(id)) { cooling.push({ id, score: 0 }); continue; }
      const p = this.prob(id);
      const depthNorm = (this.graph.depth.get(id) - this.minDepth) / span;
      // Die Tiefe folgt dem Fortschritt der Runde: vorn Grundlagen, hinten Aufbau. Das ist der steigende
      // Schwierigkeitsgrad über die Runde; innerhalb eines Konzepts steigt ihn #chooseQuestion.
      let score = 4 * p * (1 - p) - 1.2 * Math.abs(depthNorm - (0.05 + 0.9 * progress));
      if (last && id === last.concept) score -= 1;
      if (lastChapter && this.chapterOf(id) === lastChapter) score -= 0.3;
      if (!seenChapters.has(this.chapterOf(id))) score += 0.3;
      cands.push({ id, score });
    }
    // Ist sonst nichts mehr offen, kommt die zweite Chance eben früher.
    if (!cands.length) return cooling.length ? softmaxPick(cooling, this.P.temperature, this.rng) : null;
    return softmaxPick(cands, this.P.temperature, this.rng, this.P.topK);
  }

  // Unterbau: Im Level ist nichts mehr zu fragen, aber was nicht sitzt, ist außer Reichweite, weil
  // Voraussetzungen unterhalb des Levels nicht tragen (meist nach Fehlern in einer früheren Runde,
  // die Diagnose dieser Runde hat sie nicht erreicht). Bis 1.1.2 endete die Runde dann, und levelStand
  // meldete „fest“. Gefragt wird jetzt eine solche Voraussetzung, die selbst in Reichweite ist; zuerst
  // die, an denen die meisten offenen Konzepte des Levels hängen. Die Regeln der Runde gelten wie sonst:
  // Eine richtige Antwort reicht, damit sie trägt (carries); zwei Fehler oder eine in dieser Runde geprüfte
  // Lücke beenden es für das Konzept, nach einem Fehler kühlt es ab.
  #nextFoundation() {
    const requires = (x) => this.graph.byId.get(x).requires;
    const blocked = [...this.scope].filter((id) => this.prob(id) < this.P.mastered && this.questionsByConcept.get(id).length && !this.inReach(id));
    const hangs = new Map(); // Voraussetzung unterhalb des Levels -> wie viele blockierte Konzepte an ihr hängen
    for (const id of blocked) {
      for (const a of distances(id, requires).keys()) {
        if (this.scope.has(a) || this.carries(a)) continue;
        hangs.set(a, (hangs.get(a) ?? 0) + 1);
      }
    }
    const cands = [];
    const cooling = [];
    for (const [id, n] of hangs) {
      if (!this.inReach(id) || !this.unasked(id).length || this.#failedTwice(id)) continue;
      if (this.status(id) === 'gap' && this.tested(id)) continue;
      (this.#coolingDown(id) ? cooling : cands).push({ id, score: n / blocked.length });
    }
    if (!cands.length) return cooling.length ? softmaxPick(cooling, this.P.temperature, this.rng) : null;
    return softmaxPick(cands, this.P.temperature, this.rng, this.P.topK);
  }

  // Zielstufe der nächsten Frage. Eine Rückfrage zu einer Voraussetzung (Diagnose) will wissen, ob die
  // Grundlage sitzt: Das klärt die leichteste Frage, nicht die Transferfrage. Sonst steigt die Stufe mit
  // dem Fortschritt der Runde, mit p und mit der Form: Wer zuletzt fast alles richtig hatte, bekommt
  // schwerere Fragen, auch wenn das Konzept zum ersten Mal drankommt. Der Unterbau zielt wie die Diagnose
  // auf Stufe 1.
  #targetDifficulty(id, reason) {
    if (reason === 'diagnose' || reason === 'foundation') return 1;
    const p = this.prob(id);
    let target = 1 + Math.round((this.count / this.P.maxQuestions) * 1.5);
    if (p >= 0.7) target += 1;
    if (p < 0.4) target -= 1;
    const recent = this.history.slice(-this.P.formWindow);
    if (recent.length === this.P.formWindow) {
      const right = recent.filter((h) => h.correct).length;
      if (right >= this.P.formWindow - 1) target += 1;
      else if (right <= 2) target -= 1;
    }
    return Math.min(3, Math.max(1, target));
  }

  #chooseQuestion(id, reason) {
    const qs = this.practice && reason === 'frontier' ? this.fresh(id) : this.unasked(id);
    const target = this.#targetDifficulty(id, reason);
    const lastTypes = this.history.slice(-2).map((h) => this.questionById.get(h.question).type);
    const seen = (q) => (!this.seen.has(q.id) ? 0 : this.seen.get(q.id) ? this.P.seenRight : this.P.seenWrong);
    const group = (q) => (q.group && this.groupsAsked.has(q.group) ? this.P.sameGroup : 0);
    const scored = qs.map((q) => ({
      q,
      score: -Math.abs(q.difficulty - target) - (lastTypes.includes(q.type) ? 0.5 : 0) - seen(q) - group(q) + this.rng() * 0.3,
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored[0].q;
  }

  // Antwort auf die ausstehende Frage. Gibt { correct, before, after } für das Konzept zurück.
  answer(questionId, chosen) {
    if (!this.pending || this.pending.question.id !== questionId) throw new Error(`keine offene Frage ${questionId}`);
    const q = this.pending.question;
    const c = q.concept;
    const correct = chosen === q.correct;
    const reason = this.pending.reason;
    this.pending = null;
    // Ein Diagnoseschritt ist mit einer Antwort erledigt, ob richtig oder falsch.
    const diagDepth = reason === 'diagnose' ? this.diagnose.shift().depth : 0;
    this.asked.add(q.id);
    if (q.group) this.groupsAsked.add(q.group);
    const before = this.prob(c);
    const after = this.#update(q, correct, 1);
    const ev = this.evidence.get(c) ?? [0, 0];
    ev[correct ? 0 : 1]++;
    this.evidence.set(c, ev);

    if (!correct) {
      // Absteigen: die Voraussetzungen des verfehlten Konzepts vorn in die Diagnose.
      const depth = diagDepth + 1;
      if (depth <= this.P.maxDiagnoseDepth) {
        const reqs = this.graph.byId.get(c).requires
          .filter((r) => this.p.has(r) && this.prob(r) < this.P.mastered && this.unasked(r).length)
          .map((r) => ({ id: r, depth }));
        this.diagnose.unshift(...shuffle(reqs, this.rng));
      }
    }
    this.lastAsked.set(c, this.history.length);
    this.history.push({ question: q.id, concept: c, correct, reason, before, after });
    return { correct, before, after };
  }

  // Bayes für das Konzept der Frage, dann Vorfahren heben oder Nachfahren senken. w < 1 dämpft eine
  // frühere Antwort: Die Likelihood geht mit Exponent w ein, Hebung und Senkung mit Faktor w.
  #update(q, correct, w) {
    const c = q.concept;
    const d = q.difficulty - 1;
    const slip = this.P.slip[d];
    const guess = Math.min(0.9, 1 / (q.options?.length ?? q.n) + this.P.guessBonus[d]);
    if (this.p.has(c)) {
      const before = this.prob(c);
      const l1 = (correct ? 1 - slip : slip) ** w;
      const l0 = (correct ? guess : 1 - guess) ** w;
      this.p.set(c, (before * l1) / (before * l1 + (1 - before) * l0));
    }
    if (correct) {
      const lift = this.P.upLift[d] * w;
      for (const [a, k] of distances(c, (x) => this.graph.byId.get(x).requires)) {
        if (!this.p.has(a)) continue;
        const f = lift * this.P.decay ** (k - 1);
        this.p.set(a, 1 - (1 - this.prob(a)) * (1 - f));
      }
    } else {
      for (const [x, k] of distances(c, (y) => this.graph.children.get(y))) {
        if (!this.p.has(x) || this.testedEver(x)) continue;
        this.p.set(x, this.prob(x) * (1 - this.P.downDrop * w * this.P.decay ** (k - 1)));
      }
    }
    return this.prob(c);
  }

  // Auswertung: je Konzept im Level (und darunter, falls geprüft) Status und ob geprüft oder erschlossen.
  summary() {
    const rows = [];
    for (const id of [...this.scope, ...this.below]) {
      if (!this.scope.has(id) && !this.testedEver(id)) continue;
      rows.push({ id, inScope: this.scope.has(id), p: this.prob(id), status: this.status(id), tested: this.testedEver(id), evidence: this.evidence.get(id) ?? [0, 0], reachable: this.inReach(id) });
    }
    const order = new Map(this.graph.order.map((id, i) => [id, i]));
    rows.sort((a, b) => order.get(a.id) - order.get(b.id));
    // Als Nächstes dran: in Reichweite und offen. Was die Runde gerade richtig beantwortet hat oder was
    // schon wahrscheinlich sitzt, gehört nicht dazu.
    const next = rows
      .filter((r) => r.inScope && r.reachable && (r.status === 'open' || r.status === 'gap') && !(r.evidence[0] > 0 && r.evidence[1] === 0))
      .sort((a, b) => this.graph.depth.get(a.id) - this.graph.depth.get(b.id) || order.get(a.id) - order.get(b.id));
    return {
      past: this.pastCount,
      answered: this.count,
      correct: this.history.filter((h) => h.correct).length,
      rows,
      wrong: rows.filter((r) => r.evidence[1] > 0), // in dieser Runde mindestens einmal falsch beantwortet
      gaps: rows.filter((r) => r.status === 'gap'),
      next,
    };
  }
}

// Wie ein Level nach allen bisherigen Antworten dasteht, bevor eine Runde beginnt: 'offen' (eine Runde hätte
// etwas zu fragen), 'fertig' (jedes Konzept mit Fragen sitzt) oder 'fest' (nichts zu fragen, obwohl nicht
// alles sitzt: was offen ist, hängt an Voraussetzungen, die nicht sitzen und auch nicht mehr gefragt werden
// können). Die Seite bietet nach 'fertig' und 'fest' keine leere Runde an; bis 1.1.0 startete „Noch eine
// Runde“ dann und endete ohne Frage. Seit 1.1.3 fragt eine Runde den Unterbau (#nextFoundation), 'fest' ist
// damit selten: Jede Voraussetzung hat Fragen, und die Regeln der Runde gelten nur in ihr.
export function levelStand(data, levelId, { params = {}, past = [], today = null } = {}) {
  const s = new Session(data, levelId, { rng: seededRng(1), params, past, today });
  if (s.next()) return 'offen';
  return [...s.scope].every((id) => !s.questionsByConcept.get(id).length || s.status(id) === 'mastered') ? 'fertig' : 'fest';
}

// Wie viele Fragen eines Levels noch nie gestellt wurden (past wie bei Session). Sitzt alles, bietet die Seite
// damit „Weiter üben“ an; bis 1.1.1 hieß es dort, eine weitere Runde hätte nichts mehr zu fragen.
export function ungestellt(data, levelId, past = []) {
  const level = data.levels.find((l) => l.id === levelId);
  const scope = new Set(level.scope);
  const gestellt = new Set(past.map((e) => e.question));
  return data.questions.filter((q) => scope.has(q.concept) && !gestellt.has(q.id)).length;
}

function softmaxPick(cands, temperature, rng, topK = Infinity) {
  cands = [...cands].sort((a, b) => b.score - a.score).slice(0, topK);
  const max = cands[0].score;
  const w = cands.map((c) => Math.exp((c.score - max) / temperature));
  const total = w.reduce((s, x) => s + x, 0);
  let r = rng() * total;
  for (let i = 0; i < cands.length; i++) { r -= w[i]; if (r <= 0) return cands[i].id; }
  return cands.at(-1).id;
}

export function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
