// Die Version steht an vier Stellen: package.json (die Quelle), package-lock.json, die oberste
// Überschrift in CHANGELOG.md und die Über-Seite (über __VERSION__ aus dem Bau). Laufen sie auseinander,
// nennt die Seite einen Stand, zu dem es kein Tag und keinen Changelog-Eintrag gibt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const { version } = JSON.parse(read('package.json'));

// Das Muster aus semver.org, ohne Build-Metadaten (die tragen hier nichts).
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?$/;

test('die Version ist SemVer', () => {
  assert.match(version, SEMVER);
  assert.doesNotMatch('0.9', SEMVER);
  assert.doesNotMatch('v0.9.0', SEMVER);
});

test('package-lock.json nennt dieselbe Version', () => {
  const lock = JSON.parse(read('package-lock.json'));
  assert.equal(lock.version, version);
  assert.equal(lock.packages[''].version, version);
});

test('die oberste Überschrift im Changelog ist diese Version, mit Datum', () => {
  const first = read('CHANGELOG.md').match(/^## (.+)$/m)?.[1];
  assert.match(first ?? '', new RegExp(`^${version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\(\\d{4}-\\d{2}-\\d{2}\\)$`));
});

test('die Über-Seite zeigt die Version', () => {
  assert.match(read('texte/ueber.md'), /Version __VERSION__\./);
});
