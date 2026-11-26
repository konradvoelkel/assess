// Verwaiste Seiten: jede gebaute Seite außer der Startseite muss von einer anderen gebauten Seite aus
// über einen gewöhnlichen <a href> erreichbar sein. Links, die erst JavaScript setzt (Karte, Chat),
// zählen nicht: die sieht kein Crawler. Bis 2026-11-17 waren so alle 39 Kapitelseiten verwaist.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';

function pages(dir, rel = '') {
  return readdirSync(join(dir, rel)).flatMap((f) => {
    const r = join(rel, f);
    if (statSync(join(dir, r)).isDirectory()) return pages(dir, r);
    return f === 'index.html' ? [r] : [];
  });
}

// Ziele der gewöhnlichen relativen <a href> einer Seite, als index.html-Pfade relativ zu out.
function ziele(out, p) {
  const out_ = [];
  for (const m of readFileSync(join(out, p), 'utf8').matchAll(/<a\b[^>]*\bhref="([^"#?:]*)(?:[#?][^"]*)?"/g)) {
    const href = m[1];
    if (href === '' || href.startsWith('/')) continue;
    let ziel = normalize(join(dirname(p), href));
    if (href.endsWith('/') || href === '.' || href === './') ziel = join(ziel, 'index.html');
    if (ziel !== p) out_.push(ziel);
  }
  return out_;
}

/** Seiten (relativ zu out, als index.html-Pfade), auf die keine andere Seite verlinkt. */
export function verwaist(out, { ohne = [] } = {}) {
  const alle = pages(out).filter((p) => !ohne.some((o) => p.startsWith(o)));
  const erreicht = new Set(alle.flatMap((p) => ziele(out, p)));
  return alle.filter((p) => p !== 'index.html' && !erreicht.has(p));
}

/** Seiten außerhalb von `versteckt`, die auf eine Seite darin verlinken (Review-Seite: nirgends verlinkt,
 *  Konrad, 2026-11-25). Gibt [[quelle, ziel]] zurück. */
export function verlinktAuf(out, versteckt) {
  const drin = (p) => versteckt.some((v) => p.startsWith(`${v}/`));
  return pages(out).filter((p) => !drin(p)).flatMap((p) => ziele(out, p).filter(drin).map((z) => [p, z]));
}

/** Seiten, die nicht genau eine Überschrift erster Ordnung haben. */
export function ohneEinH1(out) {
  return pages(out).map((p) => [p, (readFileSync(join(out, p), 'utf8').match(/<h1[\s>]/g) ?? []).length]).filter(([, n]) => n !== 1);
}

// Textdateien in dist, die eines der Wörter enthalten (für versteckte Werke: Titel und Autorennamen).
// Bilder prüft das nicht; Vorschaubilder tragen nur Kurs- und Seitentitel.
export function nenntIrgendwo(out, woerter) {
  const alle = (rel = '') => readdirSync(join(out, rel)).flatMap((f) => {
    const r = join(rel, f);
    return statSync(join(out, r)).isDirectory() ? alle(r) : [r];
  });
  const treffer = [];
  for (const f of alle().filter((x) => /\.(html|js|mjs|json|xml|txt|css|svg|webmanifest)$/.test(x))) {
    const text = readFileSync(join(out, f), 'utf8');
    for (const w of woerter) if (w && text.includes(w)) treffer.push([f, w]);
  }
  return treffer;
}
