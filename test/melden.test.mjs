// „Probleme melden“: Die Datenschutzerklärung nennt die Adresse jedes Kurses, an die das ? eine E-Mail
// vorbereitet (texte/datenschutz.md, Abschnitt „Probleme melden“).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { loadCourse } from '../tools/course.mjs';

const root = new URL('..', import.meta.url).pathname;

test('die Datenschutzerklärung nennt jede Meldeadresse', () => {
  const ds = readFileSync(`${root}texte/datenschutz.md`, 'utf8');
  for (const name of readdirSync(`${root}courses`)) {
    const { course } = loadCourse(`${root}courses/${name}`);
    if (course.melden) assert.ok(ds.includes(course.melden.an), `${name}: ${course.melden.an} fehlt in texte/datenschutz.md`);
  }
});
