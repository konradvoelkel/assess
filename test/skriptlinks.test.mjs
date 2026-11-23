import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCourse } from '../tools/course.mjs';
import { fuegeEin, kapitelMitSeite, linkZeile, pruefeText, seitenUrl, slugVonDatei } from '../tools/skriptlinks.mjs';

const origin = 'https://assess.example';
const forum = '*Frage zu diesem Kapitel? Im [Forum](https://forum.example/x/).*';
const text = `# Titel\n\nInhalt.\n\n${forum}\n\n*Herkunft.*\n`;

test('Seitenadresse aus dem Dateinamen', () => {
  assert.equal(slugVonDatei('part-lernen/09-backpropagation.md'), 'backpropagation');
  assert.equal(slugVonDatei('part-grundlagen/hintergrundwissen-analysis.md'), 'hintergrundwissen-analysis');
});

test('die Zeile steht als eigener Absatz über der Forumszeile, einmal', () => {
  const z = linkZeile(seitenUrl(origin, 'eidl', 'tensoren'));
  const neu = fuegeEin(text, z);
  assert.match(neu, new RegExp(`Inhalt\\.\\n\\n${z.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n\\n\\*Frage zu`));
  assert.equal(fuegeEin(neu, z), neu);
  assert.equal(fuegeEin('# ohne Forum\n', z), null);
});

test('Prüfung in beide Richtungen', () => {
  const soll = seitenUrl(origin, 'eidl', 'tensoren');
  assert.deepEqual(pruefeText(text, { origin, soll }), ['kein Link auf die Kapitelseite']);
  assert.deepEqual(pruefeText(fuegeEin(text, linkZeile(soll)), { origin, soll }), []);
  assert.match(pruefeText(fuegeEin(text, linkZeile(seitenUrl(origin, 'eidl', 'rnn'))), { origin, soll })[0], /erwartet/);
  assert.match(pruefeText(fuegeEin(text, linkZeile(soll)), { origin, soll: null })[0], /keine Kapitelseite/);
  assert.deepEqual(pruefeText(text, { origin, soll: null }), []);
});

test('EiDL: Kapitel mit Seite wie im Bau, die Reservekapitel ohne', () => {
  const seiten = kapitelMitSeite(loadCourse(join('courses', 'eidl')));
  assert.ok(seiten.includes('backpropagation') && seiten.includes('destillation'));
  assert.ok(!seiten.includes('optimierer') && !seiten.includes('adversarial-attacks-polysemie'));
});
