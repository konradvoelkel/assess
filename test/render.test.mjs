import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../tools/render.mjs';

test('escaped HTML, auch in Code', () => {
  assert.equal(render('a < b & c'), '<p>a &lt; b &amp; c</p>');
  assert.equal(render('`x<y`'), '<p><code>x&lt;y</code></p>');
});

test('Dollar in Code ist kein Mathe, \\$ ist ein Dollar', () => {
  assert.equal(render('`$HOME`'), '<p><code>$HOME</code></p>');
  assert.equal(render('kostet 5 \\$'), '<p>kostet 5 $</p>');
});

test('Mathe inline und abgesetzt', () => {
  assert.match(render('$x^2$'), /class="katex"/);
  assert.match(render('$$\\sum_i x_i$$'), /katex-display/);
});

test('fett, Absätze, Codeblock', () => {
  assert.equal(render('**ja** und\nnein\n\nzwei'), '<p><strong>ja</strong> und nein</p><p>zwei</p>');
  assert.equal(render('vor\n```python\nx = 1 < 2\n```\nnach'), '<p>vor</p><pre><code class="lang-python">x = 1 &lt; 2</code></pre><p>nach</p>');
});

test('Fehler nennen die Stelle', () => {
  assert.throws(() => render('$\\frac{1}$', 'q1'), /q1: KaTeX/);
  assert.throws(() => render('$offen', 'q2'), /q2: offenes \$/);
  assert.throws(() => render('**offen', 'q3'), /q3: offenes \*\*/);
});

test('einzelne Sterne bleiben Text', () => {
  assert.equal(render('a*b'), '<p>a*b</p>');
});
