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
  assert.equal(render('vor\n```python\nx = 1 < 2\n```\nnach'), '<p>vor</p><pre><code class="lang-python"><span class="ln">x = 1 &lt; 2</span></code></pre><p>nach</p>');
});

test('Codeblock: jede Zeile ein Stück mit ihrem Einzug, Leerzeilen bleiben', () => {
  assert.equal(
    render('```python\nfor i in x:\n    y = 1\n\nz\n```'),
    '<pre><code class="lang-python"><span class="ln">for i in x:</span><span class="ln" style="--i:4">    y = 1</span><span class="ln"></span><span class="ln">z</span></code></pre>',
  );
});

test('kurzer Code mit Leerzeichen bricht nicht um, langer darf', () => {
  assert.equal(render('`a - b`'), '<p><code class="nb">a - b</code></p>');
  assert.equal(render('`x = torch.zeros(3, 4, requires_grad=True)`'), '<p><code>x = torch.zeros(3, 4, requires_grad=True)</code></p>');
});

// Sichtbarer Text ohne Tags; was an der Formel klebt, steht in .pt innerhalb der Formel.
const ohneMathml = (html) => html.replace(/<span class="katex-mathml">[^]*?<\/math><\/span>/g, '');
const text = (html) => ohneMathml(html).replace(/<[^>]*>?/g, '');
const pts = (html) => [...html.matchAll(/<span class="pt">([^<]*)<\/span>/g)].map((m) => m[1]);

test('Satzzeichen, Klammern und Bindestrich-Wörter bleiben an der Formel', () => {
  const h = render('Ist ($x$) klein? Dann $n$-Gramme, „$y$“; und $z$.', '?', { block: false });
  assert.deepEqual(pts(h), ['(', ')', '-Gramme,', '„', '“;', '.']);
  assert.equal(text(h), 'Ist (x) klein? Dann n-Gramme, „y“; und z.');
  // Dasselbe steht in der MathML, die das aria-hidden HTML für Screenreader ersetzt.
  const ml = [...h.matchAll(/<math[^>]*>([^]*?)<\/math>/g)].map((m) => m[1].replace(/<[^>]*>?/g, '')).join('|');
  assert.equal(ml, '(x)|n-Gramme,|„y“;|z.');
  // Das Angeklebte steht im ersten bzw. letzten .katex-base, denn nur dort gilt nowrap.
  assert.match(h, /<span class="katex-base"><span class="pt">\(<\/span>/);
  assert.match(h, /<span class="pt">\.<\/span><\/span><\/span><\/span>$/);
  // Ein Satzzeichen nach einem Leerzeichen gehört nicht zur Formel.
  assert.deepEqual(pts(render('$x$ . $y$ - $z$', '?', { block: false })), []);
});

test('kurze Formeln aus mehreren Stücken brechen nicht um, lange dürfen', () => {
  assert.match(render('$a = b$', '?', { block: false }), /^<span class="nb"><span class="katex">/);
  assert.match(render('$x$', '?', { block: false }), /^<span class="katex">/);
  assert.match(render('$a = b + c + d + e + f + g + h + i + j + k$', '?', { block: false }), /^<span class="katex">/);
});

test('Fehler nennen die Stelle', () => {
  assert.throws(() => render('$\\frac{1}$', 'q1'), /q1: KaTeX/);
  assert.throws(() => render('$offen', 'q2'), /q2: offenes \$/);
  assert.throws(() => render('**offen', 'q3'), /q3: offenes \*\*/);
});

test('einzelne Sterne bleiben Text', () => {
  assert.equal(render('a*b'), '<p>a*b</p>');
});

test('jede Formel trägt MathML ohne TeX-Annotation, das HTML bleibt aria-hidden', () => {
  for (const src of ['$x^2$', '$a = b + c + d + e + f + g + h + i + j + k$', '$$\\sum_i x_i$$', '($\\alpha$)']) {
    const h = render(src, '?', { block: false });
    assert.match(h, /<span class="katex-mathml"><math xmlns="http:\/\/www.w3.org\/1998\/Math\/MathML"[^>]*>/, src);
    assert.match(h, /<span class="katex-html" aria-hidden="true">/, src);
    assert.doesNotMatch(h, /<annotation|<semantics/, src);
  }
});
