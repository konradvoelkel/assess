// tools/links.mjs: eine Seite, die nur per JavaScript erreichbar ist, gilt als verwaist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { verwaist, ohneEinH1, verlinktAuf } from '../tools/links.mjs';

function baum(seiten) {
  const out = mkdtempSync(join(tmpdir(), 'links-test-'));
  for (const [rel, html] of Object.entries(seiten)) { mkdirSync(join(out, rel, '..'), { recursive: true }); writeFileSync(join(out, rel), html); }
  return out;
}
const pruefe = (seiten, opts) => { const out = baum(seiten); try { return verwaist(out, opts); } finally { rmSync(out, { recursive: true, force: true }); } };

test('verlinkte Seiten sind erreicht, relativ und über ../', () => {
  assert.deepEqual(pruefe({
    'index.html': '<a href="kurs/">Kurs</a>',
    'kurs/index.html': '<a href="../">Start</a> <a href="kapitel/#x">Kapitel</a>',
    'kurs/kapitel/index.html': '<a href="../">Kurs</a>',
  }), []);
});

test('nur per Skript, nur auf sich selbst oder gar nicht verlinkt heißt verwaist', () => {
  const w = pruefe({
    'index.html': '<a href="./">Start</a><script>a.href = "kurs/js/"</script>',
    'kurs/js/index.html': '<a href="./">ich</a>',
    'kurs/fremd/index.html': '<a href="https://example.org/kurs/fremd/">x</a>',
  });
  assert.deepEqual(w.sort(), ['kurs/fremd/index.html', 'kurs/js/index.html']);
});

test('ausgenommene Seiten zählen weder als Waise noch als Quelle', () => {
  assert.deepEqual(pruefe({
    'index.html': '',
    'kurs/review/index.html': '<a href="../geheim/">x</a>',
    'kurs/geheim/index.html': '',
  }, { ohne: ['kurs/review'] }), ['kurs/geheim/index.html']);
});

test('genau ein h1 je Seite', () => {
  const out = baum({ 'index.html': '<h1>A</h1>', 'a/index.html': '<h1 class="x">A</h1><h1>B</h1>', 'b/index.html': '<h2>nur</h2><header class="h1">' });
  try { assert.deepEqual(ohneEinH1(out).sort(), [['a/index.html', 2], ['b/index.html', 0]]); } finally { rmSync(out, { recursive: true, force: true }); }
});

test('versteckte Seiten: ein Link von außen fällt auf, Links von innen und Fremdadressen nicht', () => {
  const out = baum({
    'index.html': '<a href="kurs/">Kurs</a>',
    'kurs/index.html': '<a href="review/">Lösungen</a> <a href="https://example.org/kurs/review/">fremd</a>',
    'kurs/review/index.html': '<a href="../">zum Chat</a> <a href="./#k1">Kapitel 1</a>',
  });
  try { assert.deepEqual(verlinktAuf(out, ['kurs/review']), [['kurs/index.html', 'kurs/review/index.html']]); } finally { rmSync(out, { recursive: true, force: true }); }
});

// Wer über eine Suche auf „Über“ landet, sah dort keinen Weg zum Chat (Konrad, 2026-12-04): ein Knopf vor dem ersten
// Abschnitt führt zur Startseite.
test('Über: Knopf „Ausprobieren“ zur Startseite steht vor dem ersten Abschnitt', async () => {
  const { readFileSync } = await import('node:fs');
  const lies = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const ueber = lies('texte/ueber.md');
  assert.ok(ueber.indexOf('__AUSPROBIEREN__') > 0 && ueber.indexOf('__AUSPROBIEREN__') < ueber.indexOf('\n## '));
  assert.match(lies('tools/build.mjs'), /AUSPROBIEREN: '<a class="ausprobieren" href="\.\.\/"><strong>Ausprobieren<\/strong><small>ohne Anmeldung<\/small><\/a>'/);
});
