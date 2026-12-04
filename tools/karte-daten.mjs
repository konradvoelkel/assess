// Kartendaten der Inselwelt (<kurs>/karte.<lang>.json): Geometrie aus tools/karte-layout.mjs, dazu Namen und
// Motivbeschreibungen in der Sprache. Gemeinsam für den Bau (tools/build.mjs) und das Vorschaubild
// (tools/insel-vorschau.mjs), damit das Bild dieselbe Lage zeigt wie die Seite: Die Schilderbreiten hängen an den
// Kapitelnamen, deshalb rechnet das Layout mit denselben Titeln wie die Seite (Skript-Anker, bei Werken der Titel aus
// course.yml).
import { karteLayout } from './karte-layout.mjs';
import { werkVon } from './course.mjs';

export function kapitelTitel({ course, anchors }, lang) {
  return (ch) => { const w = werkVon(course, ch); return w ? course.werke[w].kapitel[ch][lang] : anchors[ch]?.title ?? ch; };
}

export function karteDaten(loaded, res, lang) {
  const { course } = loaded, K = course.karte, inseln = new Map(K.kontinente.flatMap((k) => k.inseln.map((i) => [i.id, i])));
  const titel = { kapitel: kapitelTitel(loaded, lang), insel: (id) => inseln.get(id)[lang].titel, kontinent: (id) => K.kontinente.find((k) => k.id === id)[lang].titel };
  const lay = karteLayout({ concepts: res.concepts.map((c) => ({ id: c.id, chapter: c.chapter, requires: c.requires })), chapters: course.chapters, karte: K, titel });
  for (const k of lay.kontinente) k.titel = titel.kontinent(k.id);
  for (const i of lay.inseln) i.titel = titel.insel(i.id);
  for (const s of lay.staedte) s.wahrzeichen.motiv = K.wahrzeichen[s.k][lang].motiv;
  return lay;
}
