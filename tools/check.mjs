#!/usr/bin/env node
// Prüft alle Kurse unter courses/ (oder die genannten). Exit 1 bei Fehlern.
//   node tools/check.mjs [--strict] [--stats] [kurs ...]
// --strict: Jedes Konzept, das in einem Level liegt, braucht mindestens drei Fragen.
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCourse, validate } from './course.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const stats = args.includes('--stats');
const names = args.filter((a) => !a.startsWith('--'));
const courses = names.length ? names : readdirSync(join(root, 'courses'));

let failed = false;
for (const name of courses) {
  const res = validate(loadCourse(join(root, 'courses', name)), { strict });
  for (const w of res.warnings) console.log(`warn  ${name}: ${w}`);
  for (const e of res.errors) console.log(`FEHLER ${name}: ${e}`);
  const depth = res.graph ? Math.max(...res.graph.depth.values()) : '?';
  console.log(`${name}: ${res.concepts.length} Konzepte, ${res.questions.length} Fragen, Tiefe ${depth}, ${res.errors.length} Fehler, ${res.warnings.length} Warnungen`);
  if (stats) {
    const by = (k) => Object.entries(res.questions.reduce((m, q) => ((m[q[k]] = (m[q[k]] ?? 0) + 1), m), {})).map(([a, b]) => `${a}:${b}`).join(' ');
    console.log(`  Typen ${by('type')}\n  Schwierigkeit ${by('difficulty')}`);
  }
  if (res.errors.length) failed = true;
}
process.exit(failed ? 1 : 0);
