import { test } from 'node:test';
import assert from 'node:assert/strict';
import { styleIssues } from '../tools/stil.mjs';

const q = (de, extra = {}) => ({ id: 'x-1', type: 'begriff', correct: 0, ...extra, de: { q: 'Was gilt?', options: ['Eins', 'Zwei', 'Drei'], explain: 'Darum.', ...de } });
const msgs = (x, level) => styleIssues(x, 'de').filter((i) => !level || i.level === level).map((i) => i.msg);

test('eine saubere Frage hat keinen Befund', () => {
  assert.deepEqual(msgs(q({})), []);
  assert.deepEqual(msgs(q({ q: 'Welche Aussage gilt **nicht**?', explain: 'Es ist $2$. Der Wert $3$ wäre zu groß, `x` auch.' })), []);
});

test('Positionsverweis in der Erklärung, außer die Reihenfolge steht fest', () => {
  assert.match(msgs(q({ explain: 'Die zweite Option vergisst das Vorzeichen.' }), 'error')[0], /Position/);
  assert.match(msgs(q({ explain: 'Antwort B ist richtig.' }), 'error')[0], /Position/);
  assert.deepEqual(msgs(q({ explain: 'Die letzte Option ist die größte.' }, { shuffle: false })), []);
  assert.deepEqual(msgs(q({ explain: 'Die Kurve ist nach oben offen, die erste Ableitung wächst.' })), []);
});

test('Urteil am Anfang der Erklärung', () => {
  assert.match(msgs(q({ explain: 'Falsch. Es ist umgekehrt.' }), 'error')[0], /Urteil/);
  assert.deepEqual(msgs(q({ explain: 'Falsch wäre es, den Bias zu vergessen.' })), []);
});

test('Formel am Satzende vor Formel, Code oder Zahl am Satzanfang', () => {
  assert.match(msgs(q({ explain: 'Es ist $2$. $3$ wäre zu groß.' }), 'error')[0], /Satz endet mit einer Formel/);
  assert.match(msgs(q({ q: 'Gegeben $x = 1$. `f(x)` ist?' }), 'error')[0], /q: ein Satz/);
  assert.match(msgs(q({ explain: 'Es ist $2$. 3 wäre zu groß.' }), 'error')[0], /Satz endet/);
});

test('einzelne Sterne, Gradzeichen, Tupel mit Dezimalkomma', () => {
  assert.match(msgs(q({ q: 'Was ist *wichtig*?' }), 'error')[0], /einzelnes \*/);
  assert.deepEqual(msgs(q({ q: 'Was ist `a * b` und $a * b$ und **fett**?' })), []);
  assert.match(msgs(q({ options: ['$90°$', 'Zwei', 'Drei'] }), 'error')[0], /\^\\circ/);
  assert.match(msgs(q({ options: ['$(0{,}5, 2)$', 'Zwei', 'Drei'] }), 'warn')[0], /Semikolon/);
  assert.deepEqual(msgs(q({ options: ['$(0{,}5;\\, 2)$', '$(1, 2)$', '$f(0{,}5)$'] })), []);
});

test('Wahr/Falsch: keine eigene Einleitung, zwei feste Optionen', () => {
  const a = (de, extra) => q({ q: 'Die Erde ist rund.', options: ['Wahr', 'Falsch'], ...de }, { type: 'aussage', shuffle: false, ...extra });
  assert.deepEqual(msgs(a({})), []);
  assert.match(msgs(a({ q: 'Wahr oder falsch: Die Erde ist rund.' }), 'error')[0], /Einleitung/);
  assert.match(msgs(a({}, { shuffle: undefined }), 'error')[0], /shuffle: false/);
});

test('Optionen aus einem Satz stehen ohne Schlusspunkt', () => {
  assert.match(msgs(q({ options: ['Sie fällt.', 'Sie steigt.', 'Sie bleibt.'] }), 'error')[0], /endet mit einem Punkt/);
  assert.deepEqual(msgs(q({ options: ['Sie fällt. Danach steigt sie.', 'Sie steigt.', 'Sie bleibt.'] })), []);
  assert.deepEqual(msgs(q({ options: ['ReLU usw.', '$x.$', '`a.b`'] })), []);
});

test('Verneinung in der Frage ohne Fettdruck ist eine Warnung', () => {
  assert.match(msgs(q({ q: 'Welche Aussage gilt nicht?' }), 'warn')[0], /Verneinung/);
  assert.deepEqual(msgs(q({ q: 'Welche Aussage gilt nicht?' }), 'error'), []);
});

test('ohne Sprachblock gelten nur die sprachneutralen Regeln', () => {
  const x = { id: 'x-1', type: 'begriff', correct: 0, en: { q: 'True or false: *x*?', options: ['A.', 'B.', 'C.'], explain: 'Wrong. The second option is it.' } };
  assert.deepEqual(styleIssues(x, 'en').map((i) => i.msg.split(':')[0]).sort(), ['option 0 endet mit einem Punkt; Optionen aus einem Satz stehen ohne', 'q']);
});
