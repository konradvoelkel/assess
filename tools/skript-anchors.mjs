#!/usr/bin/env node
// Liest die Seiten-JSONs eines MyST-Baus (_build/html/<slug>.json) und schreibt je Seite Titel und
// Überschriften-Anker. Die Inhaltsdateien verweisen mit `chapter` + `anchor` auf diese Liste, und
// tools/check.mjs schlägt fehl, wenn ein Anker im Skript nicht (mehr) existiert.
//
//   node tools/skript-anchors.mjs <prefix>=<myst-build-html-dir> [...] > courses/<kurs>/skript-anchors.json
//
// <prefix> ist leer für das Skript des Kurses selbst, sonst z. B. `ds`; die Schlüssel heißen dann
// `ds/<slug>`.
import { anchorsOf, readBuild } from './skript.mjs';

const result = {};
for (const arg of process.argv.slice(2)) {
  const eq = arg.indexOf('=');
  if (eq < 0) { console.error(`erwartet <prefix>=<dir>, bekam ${arg}`); process.exit(2); }
  Object.assign(result, anchorsOf(readBuild(arg.slice(0, eq), arg.slice(eq + 1))));
}
process.stdout.write(JSON.stringify(result, null, 1) + '\n');
