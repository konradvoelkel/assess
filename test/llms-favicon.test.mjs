// llms.txt (tools/llms.mjs) und die Symbole für Crawler und Geräte (tools/favicon.mjs): 1.6.6
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { llmsTxt } from '../tools/llms.mjs';
import { ico } from '../tools/favicon.mjs';

const lies = (f) => readFileSync(new URL(`../${f}`, import.meta.url));
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test('llms.txt: H1, Zitatblock, Abschnitte, Listen im Format von llmstxt.org', () => {
  const t = llmsTxt({
    name: 'assess', zusammenfassung: 'Kurzer Satz.', absaetze: ['Noch ein Absatz.'],
    kurse: [{ titel: 'Kurs A', url: 'https://x.example/a/', beschreibung: 'Beschreibung A.', karte: { titel: 'Karte', url: 'https://x.example/a/karte/', beschreibung: 'Karte A.' },
      kapitel: [{ titel: 'Kap 1', url: 'https://x.example/a/k1/', beschreibung: 'Eins.' }, { titel: 'Kap 2', url: 'https://x.example/a/k2/' }] }],
    seiten: [{ titel: 'Über', url: 'https://x.example/ueber/', beschreibung: 'Wie es arbeitet.' }],
  });
  assert.match(t, /^# assess\n\n> Kurzer Satz\.\n\nNoch ein Absatz\.\n\n## Kurs A\n/);
  assert.match(t, /- \[Karte\]\(https:\/\/x\.example\/a\/karte\/\): Karte A\./);
  assert.match(t, /### Kapitel \(2\)\n\n- \[Kap 1\]\(https:\/\/x\.example\/a\/k1\/\): Eins\.\n- \[Kap 2\]\(https:\/\/x\.example\/a\/k2\/\)\n/);   // ohne Beschreibung kein Doppelpunkt
  assert.match(t, /## Über das Angebot\n\n- \[Über\]/);
  assert.ok(t.endsWith('\n'));
});

test('Der Bau schreibt llms.txt aus den Seitendaten und kopiert favicon.ico und apple-touch-icon.png in die Wurzel', () => {
  const build = lies('tools/build.mjs').toString();
  assert.match(build, /write\(join\(out, 'llms\.txt'\), llmsTxt\(\{/);
  assert.match(build, /for \(const f of \['favicon\.ico', 'apple-touch-icon\.png'\]\)/);
  assert.match(build, /llmsKurs\.kapitel\.push\(\{ titel: d\.chapters\[ch\]\.title, url: kapUrl, beschreibung \}\)/);
});

test('favicon.ico: drei PNG-Bilder (16, 32, 48 px) im ICO-Container, apple-touch-icon.png 180 × 180', () => {
  const f = lies('web/favicon.ico');
  assert.equal(f.readUInt16LE(0), 0); assert.equal(f.readUInt16LE(2), 1); assert.equal(f.readUInt16LE(4), 3);
  const groessen = [0, 1, 2].map((i) => f[6 + 16 * i]);
  assert.deepEqual(groessen, [16, 32, 48]);
  for (let i = 0; i < 3; i++) {
    const laenge = f.readUInt32LE(6 + 16 * i + 8), offset = f.readUInt32LE(6 + 16 * i + 12);
    assert.deepEqual(f.subarray(offset, offset + 8), PNG, `Bild ${i} ist kein PNG`);
    assert.ok(offset + laenge <= f.length);
  }
  const a = lies('web/apple-touch-icon.png');
  assert.deepEqual(a.subarray(0, 8), PNG);
  assert.deepEqual([a.readUInt32BE(16), a.readUInt32BE(20)], [180, 180]);
});

test('ico(): Einträge zeigen auf die Daten', () => {
  const x = Buffer.concat([PNG, Buffer.from('a')]), y = Buffer.concat([PNG, Buffer.from('bb')]);
  const f = ico([{ px: 16, daten: x }, { px: 32, daten: y }]);
  assert.equal(f.readUInt16LE(4), 2);
  assert.equal(f.readUInt32LE(6 + 8), x.length); assert.equal(f.readUInt32LE(6 + 12), 6 + 32);
  assert.equal(f.readUInt32LE(6 + 16 + 12), 6 + 32 + x.length);
});

test('alle Vorlagen verlinken favicon.ico und apple-touch-icon.png unter ihren Standardadressen', () => {
  for (const v of ['course', 'page', 'landing', 'review', 'insel', 'karte']) {
    const h = lies(`web/${v}.html`).toString();
    assert.match(h, /<link rel="icon" href="\/favicon\.ico" sizes="48x48">/, v);
    assert.match(h, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png">/, v);
  }
});

test('robots.txt: alles erlaubt, Content-Signal in der Gruppe, Sitemap-Zeile (1.6.7)', () => {
  const build = lies('tools/build.mjs').toString();
  assert.match(build, /const CONTENT_SIGNAL = 'search=yes, ai-input=yes, ai-train=yes';/);
  assert.match(build, /`User-agent: \*\\nContent-Signal: \$\{CONTENT_SIGNAL\}\\nAllow: \/\\n\\nSitemap: \$\{site\.SITE_ORIGIN\}\/sitemap\.xml\\n`/);
});
