// Liest einen MyST-Bau (_build/html/<slug>.json): je Seite Titel, Quelldatei und Überschriften mit Anker und
// Zeile. skript-anchors.mjs schreibt daraus skript-anchors.json, skriptstand.mjs ordnet damit geänderte Zeilen
// einem Abschnitt zu.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SKIP = new Set(['config', 'public', 'myst.search', 'myst.xref', 'index']);

function text(node) {
  if (node == null) return '';
  if (typeof node.value === 'string') return node.value;
  return (node.children ?? []).map(text).join('');
}

function headings(node, out) {
  if (Array.isArray(node)) { for (const n of node) headings(n, out); return out; }
  if (node && typeof node === 'object') {
    if (node.type === 'heading' && node.identifier) out.push({ id: node.identifier, text: text(node).trim(), line: node.position?.start?.line ?? null });
    for (const v of Object.values(node)) if (v && typeof v === 'object') headings(v, out);
  }
  return out;
}

/** { <key>: { title, file, headings: [{id, text, line}] } }; key = slug, mit Präfix `ds/slug`. file relativ zur Skript-Wurzel. */
export function readBuild(prefix, htmlDir) {
  const pages = {};
  for (const f of readdirSync(htmlDir).sort()) {
    if (!f.endsWith('.json')) continue;
    const slug = f.slice(0, -5);
    if (SKIP.has(slug)) continue;
    const page = JSON.parse(readFileSync(join(htmlDir, f), 'utf8'));
    if (!page.mdast) continue;
    const key = prefix ? `${prefix}/${slug}` : slug;
    pages[key] = { title: page.frontmatter?.title ?? slug, file: (page.location ?? '').replace(/^\//, ''), headings: headings(page.mdast, []) };
  }
  return pages;
}

/** Das Format von skript-anchors.json. Bei doppelten Identifiern gewinnt wie im Skript-Link die erste Überschrift. */
export function anchorsOf(pages) {
  const out = {};
  for (const [key, p] of Object.entries(pages)) {
    const anchors = {};
    for (const h of p.headings) anchors[h.id] ??= h.text;
    out[key] = { title: p.title, anchors };
  }
  return out;
}

/** Der Abschnitt, in dem eine Zeile steht: die letzte Überschrift davor, sonst null (Kapitelanfang). */
export function sectionOf(headings, line) {
  let best = null;
  for (const h of headings) if (h.line != null && h.line <= line && (!best || h.line >= best.line)) best = h;
  return best?.id ?? null;
}

/** Hunks aus `git diff -U0`: je Datei die Zeilen im neuen Stand, dazu wie viele Zeilen weg und neu sind. */
export function parseDiff(diff) {
  const files = new Map();
  let cur = null;
  for (const line of diff.split('\n')) {
    let m;
    // Bei Namen mit Leerzeichen hängt git einen Tabulator an.
    if ((m = line.match(/^\+\+\+ (?:b\/)?(.*?)\t?$/))) {
      cur = m[1] === '/dev/null' ? null : m[1].replace(/^"|"$/g, '');
      if (cur && !files.has(cur)) files.set(cur, []);
    } else if (cur && (m = line.match(/^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/))) {
      const del = m[1] == null ? 1 : Number(m[1]);
      const add = m[3] == null ? 1 : Number(m[3]);
      // Bei einer reinen Löschung nennt git die Zeile davor; der Abschnitt ist derselbe.
      files.get(cur).push({ line: Math.max(1, Number(m[2])), del, add });
    }
  }
  return files;
}
