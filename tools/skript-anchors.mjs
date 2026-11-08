#!/usr/bin/env node
// Liest die Seiten-JSONs eines MyST-Baus (_build/html/<slug>.json) und schreibt je Seite Titel und
// Überschriften-Anker. Die Inhaltsdateien verweisen mit `chapter` + `anchor` auf diese Liste, und
// tools/check.mjs schlägt fehl, wenn ein Anker im Skript nicht (mehr) existiert.
//
//   node tools/skript-anchors.mjs <prefix>=<myst-build-html-dir> [...] > courses/<kurs>/skript-anchors.json
//
// <prefix> ist leer für das Skript des Kurses selbst, sonst z. B. `ds`; die Schlüssel heißen dann
// `ds/<slug>`.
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
    if (node.type === 'heading' && node.identifier) out[node.identifier] = text(node).trim();
    for (const v of Object.values(node)) if (v && typeof v === 'object') headings(v, out);
  }
  return out;
}

const result = {};
for (const arg of process.argv.slice(2)) {
  const eq = arg.indexOf('=');
  if (eq < 0) { console.error(`erwartet <prefix>=<dir>, bekam ${arg}`); process.exit(2); }
  const prefix = arg.slice(0, eq);
  const dir = arg.slice(eq + 1);
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith('.json')) continue;
    const slug = f.slice(0, -5);
    if (SKIP.has(slug)) continue;
    const page = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    if (!page.mdast) continue;
    const key = prefix ? `${prefix}/${slug}` : slug;
    result[key] = { title: page.frontmatter?.title ?? slug, anchors: headings(page.mdast, {}) };
  }
}
process.stdout.write(JSON.stringify(result, null, 1) + '\n');
