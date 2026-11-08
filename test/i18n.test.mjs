import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, t } from '../web/i18n.js';

test('alle Sprachen haben dieselben Schlüssel und Platzhalter', () => {
  const [base, ...rest] = Object.keys(STRINGS);
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const l of rest) {
    assert.deepEqual(Object.keys(STRINGS[l]).sort(), Object.keys(STRINGS[base]).sort(), l);
    for (const k of Object.keys(STRINGS[base])) assert.equal(ph(STRINGS[l][k]), ph(STRINGS[base][k]), `${l}.${k}`);
  }
});

test('t ersetzt Platzhalter', () => {
  assert.equal(t('de', 'questionOf', { n: 3 }), 'Frage 3');
});
