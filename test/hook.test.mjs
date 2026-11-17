// Haelt .githooks/pre-push gegen die Skripte in package.json. Dieses Repo hat keine CI; das Tor ist der
// Hook. "Der Hook prueft alles" ist ein Satz, bis etwas ihn festhaelt: ein neues Skript in package.json,
// das der Hook nicht aufruft, waere ein Push, der hier gruen ist und nie geprueft wurde.
// Den Hook selbst laufen zu lassen geht hier nicht: er ruft npm test, also diese Datei.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const hook = readFileSync(join(root, '.githooks', 'pre-push'), 'utf8')
  .split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const scripts = Object.keys(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts);

test('package.json wird ueberhaupt gelesen', () => {
  assert.deepEqual(scripts.sort(), ['build', 'check', 'test']);
});

test('der Hook ruft jedes Skript aus package.json auf, check mit --strict', () => {
  const aufruf = (name) => (name === 'test' ? /^npm test\b/ : new RegExp(`(^|\\s)npm run ${name}\\b`));
  for (const name of scripts) assert.ok(hook.some((l) => aufruf(name).test(l)), `der Hook ruft nicht: ${name}`);
  assert.ok(hook.some((l) => /^npm run check -- --strict$/.test(l)), 'check ohne --strict');
});

test('der Hook bricht beim ersten Fehler ab und prueft die Pakete', () => {
  assert.ok(hook.includes('set -euo pipefail'));
  assert.ok(hook.includes('npm ls --all >/dev/null'));
});

test('der Hook baut nicht nach dist/, sondern daneben', () => {
  // dist/ ist der Baum, den deploy.sh hochlaedt; ein Push darf ihn nicht still ersetzen.
  const bau = hook.find((l) => /npm run build/.test(l));
  assert.match(bau, /^ASSESS_OUT="\$tmp\//);
});

test('der Hook ist ausfuehrbar', () => {
  assert.ok(statSync(join(root, '.githooks', 'pre-push')).mode & 0o111);
});
