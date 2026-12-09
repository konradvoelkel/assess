// Versionierte Assets: Skripte und Stile der Seite tragen `?v=<Hash>` im Link, der Hash ist der Inhalt aller dieser Dateien.
// Dann darf der Server sie ein Jahr lang als unveränderlich ausliefern (Cache-Control: immutable, Serverkonfiguration außerhalb
// dieses Repos); ändert sich eine Datei, ändert sich der Hash und mit ihm jeder Link, und der Browser holt alles neu. HTML und
// Daten bleiben bei no-cache. Ohne das mussten alle zehn Assets bei jedem Besuch erneut angefragt werden (ein Roundtrip je Datei).
//
// Umgeschrieben werden im fertigen Baum: <link href> und <script src> auf assets/*.js und assets/*.css in jeder Seite, die
// Importe zwischen den Skripten (`from './x.js'`, `import('./x.js')`) und die Abrufe von assets/karte-symbole.* in insel.js.
// Danach prüft `pruefeVersionen`, dass nirgends ein Verweis ohne Version übrig ist (sonst liefe ein Modul doppelt oder alt).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const alle = (dir, rel = '') => readdirSync(join(dir, rel)).flatMap((f) => {
  const r = join(rel, f);
  return statSync(join(dir, r)).isDirectory() ? alle(dir, r) : [r];
});

// Was versioniert wird: Skripte, Stile, Symbole der Karte (nicht die Schriften und Bilder, die ändern sich selten und stehen
// in eigenen Pfaden mit eigener Cache-Regel)
export const versioniert = (rel) => /^assets\/[^/]+\.(js|css)$/.test(rel) || rel === 'assets/katex/katex.min.css' || /^assets\/karte-symbole\.(svg|json)$/.test(rel);

export function versionsHash(out) {
  const h = createHash('sha256');
  for (const rel of alle(out).filter(versioniert).sort()) h.update(rel).update('\0').update(readFileSync(join(out, rel))).update('\0');
  return h.digest('hex').slice(0, 10);
}

const IMPORT = /(\bfrom\s*|\bimport\s*\(\s*)(['"])(\.\/[\w.-]+\.js)\2/g;
const ABRUF = /(assets\/karte-symbole\.(?:svg|json))(['"`])/g;
const HTML_ASSET = /\b(href|src)="((?:\.\.?\/)*assets\/[\w./-]+\.(?:js|css))"/g;

/** Hängt `?v=<Hash>` an alle Verweise im Baum `out`. Gibt den Hash zurück. Läuft nur einmal je Baum (zweiter Lauf schriebe doppelt). */
export function versioniere(out) {
  const v = versionsHash(out);   // vor dem Umschreiben: der Hash gilt für den Quelltext
  for (const rel of alle(out)) {
    if (rel.endsWith('.js') && /^assets\/[^/]+\.js$/.test(rel)) {
      const s = readFileSync(join(out, rel), 'utf8');
      const neu = s.replace(IMPORT, (_, a, q, p) => `${a}${q}${p}?v=${v}${q}`).replace(ABRUF, (_, p, q) => `${p}?v=${v}${q}`);
      if (neu !== s) writeFileSync(join(out, rel), neu);
    } else if (rel.endsWith('.html')) {
      const s = readFileSync(join(out, rel), 'utf8');
      const neu = s.replace(HTML_ASSET, (_, a, p) => `${a}="${p}?v=${v}"`);
      if (neu !== s) writeFileSync(join(out, rel), neu);
    }
  }
  return v;
}

/** Fehler (Liste), wenn irgendwo ein Verweis ohne Version stehen geblieben ist oder falsch versioniert wurde. */
export function pruefeVersionen(out, v) {
  const fehler = [];
  for (const rel of alle(out)) {
    if (rel.endsWith('.html')) {
      const s = readFileSync(join(out, rel), 'utf8');
      for (const m of s.matchAll(/\b(?:href|src)="((?:\.\.?\/)*assets\/[\w./-]+\.(?:js|css))(\?v=[0-9a-f]+)?"/g)) {
        if (m[2] !== `?v=${v}`) fehler.push(`${rel}: ${m[1]} ohne passende Version`);
      }
    } else if (/^assets\/[^/]+\.js$/.test(rel)) {
      const s = readFileSync(join(out, rel), 'utf8');
      for (const m of s.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*)(['"])(\.\/[\w.-]+\.js)(\?v=[0-9a-f]+)?\1/g)) if (m[3] !== `?v=${v}`) fehler.push(`${rel}: Import ${m[2]} ohne passende Version`);
      for (const m of s.matchAll(/assets\/karte-symbole\.(?:svg|json)(\?v=[0-9a-f]+)?['"`]/g)) if (m[1] !== `?v=${v}`) fehler.push(`${rel}: Abruf der Karten-Symbole ohne passende Version`);
    }
  }
  return fehler;
}
