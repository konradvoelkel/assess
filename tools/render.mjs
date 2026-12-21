// Inhaltstext -> HTML, beim Bauen. Erlaubt sind Absätze, Codeblöcke (```lang), `code`, **fett** und
// Mathe in $…$ und $$…$$; alles andere wird escaped. KaTeX läuft hier und nicht im Browser: Die Seite
// lädt nur CSS und Schriften, und ein LaTeX-Fehler bricht den Check statt eine Frage zu zerstören.
//
// Umbrüche (Durchlauf 2026-11-11): Der Browser darf vor und nach jeder Formel umbrechen, auch vor einem
// Satzzeichen. Deshalb wandert, was direkt an einer Formel klebt, in ihr erstes bzw. letztes Stück
// (.katex-base bricht nie um); kurze Formeln und kurzer Code bleiben ganz zusammen (.nb), und ein Codeblock
// besteht aus Zeilen (.ln), die mit hängendem Einzug umbrechen statt aus der Blase zu laufen.
import katex from 'katex';

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const SHORT_MATH = 16; // sichtbare Zeichen, bis zu denen eine Formel nicht umbricht
export const SHORT_CODE = 24;

// Mit MathML (2026-11-22, Modern Web Guidance): Das sichtbare HTML von KaTeX ist aria-hidden, ohne
// MathML hatten Screenreader nichts zu lesen, und 1143 Antwortknöpfe aus reiner Formel waren namenlos.
// Die TeX-Annotation fällt weg, sie verdoppelt nur die Daten.
function math(tex, displayMode, where) {
  let html;
  try {
    html = katex.renderToString(tex, { displayMode, throwOnError: true, strict: 'error', output: 'htmlAndMathml' });
  } catch (e) {
    throw new Error(`${where}: KaTeX: ${e.message.split('\n')[0]}`, { cause: e });
  }
  return html.replace(/<annotation encoding="application\/x-tex">[^<]*<\/annotation>/g, '').replace(/<\/?semantics>/g, '');
}

const K_OPEN = '<span class="katex">';
const K_HTML = '<span class="katex-html" aria-hidden="true">';
const K_CLOSE = '</span></span>';
const BASE = '<span class="katex-base">';
const MATHML = /^<span class="katex-mathml">(<math[^>]*>)([^]*?)<\/math><\/span>/;

// Eine Inline-Formel zerlegt: der MathML-Teil (Kopf und Inhalt) und die Kinder von .katex-html, jedes ein
// <span>…</span>; null, wenn die Ausgabe anders aussieht als erwartet.
function katexParts(html) {
  if (!html.startsWith(K_OPEN) || !html.endsWith(K_CLOSE)) return null;
  const m = html.slice(K_OPEN.length).match(MATHML);
  if (!m || m[2].includes('<span')) return null;
  const rest = html.slice(K_OPEN.length + m[0].length);
  if (!rest.startsWith(K_HTML)) return null;
  const inner = rest.slice(K_HTML.length, -K_CLOSE.length);
  const kids = [];
  let depth = 0;
  let start = 0;
  const re = /<span\b[^>]*>|<\/span>/g;
  for (let m; (m = re.exec(inner));) {
    if (m[0][1] !== '/') { if (depth === 0) start = m.index; depth++; }
    else if (--depth === 0) kids.push(inner.slice(start, re.lastIndex));
  }
  return depth === 0 && kids.join('') === inner ? { mathOpen: m[1], mathInner: m[2], kids, visible: inner } : null;
}

// Was direkt vor oder hinter einer Formel steht und nicht von ihr getrennt werden darf.
const BEFORE = /[(\[„‚«]+$/;
const AFTER = /^(?:-[\p{L}\p{N}]{1,24})?[.,;:!?)\]“”’»…]{0,3}/u;
const pt = (s) => (s ? `<span class="pt">${esc(s)}</span>` : '');

// Sichtbarer Text ohne Tags; wiederholt, bis sich nichts mehr ändert, damit kein Tag aus Resten neu entsteht.
export function ohneTags(html) {
  let vorher;
  let text = html;
  do { vorher = text; text = text.replace(/<[^>]*>/g, ''); } while (text !== vorher);
  return text;
}

function inlineMath(tex, where, pre, post) {
  const html = math(tex, false, where);
  const parts = katexParts(html);
  const kids = parts?.kids;
  if (!kids?.length || !kids[0].startsWith(BASE) || !kids.at(-1).startsWith(BASE)) {
    return pre || post ? `<span class="nb">${esc(pre)}${html}${esc(post)}</span>` : html;
  }
  const short = ohneTags(parts.visible).length <= SHORT_MATH;
  if (pre) kids[0] = BASE + pt(pre) + kids[0].slice(BASE.length);
  if (post) kids[kids.length - 1] = kids.at(-1).slice(0, -'</span>'.length) + pt(post) + '</span>';
  // Was angeklebt im (aria-hidden) HTML steht, braucht auch die MathML, sonst fehlt es beim Vorlesen.
  const mt = (s) => (s ? `<mtext>${esc(s)}</mtext>` : '');
  const mathml = `<span class="katex-mathml">${parts.mathOpen}${mt(pre)}${parts.mathInner}${mt(post)}</math></span>`;
  const out = K_OPEN + mathml + K_HTML + kids.join('') + K_CLOSE;
  return short && kids.length > 1 ? `<span class="nb">${out}</span>` : out;
}

// Eine Zeile ohne Codeblöcke: `code` zuerst (darin gilt kein $), dann $$…$$, $…$, **…**.
function inline(src, where) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '`') {
      const j = src.indexOf('`', i + 1);
      if (j < 0) throw new Error(`${where}: offenes \``);
      const code = src.slice(i + 1, j);
      out += `<code${code.length <= SHORT_CODE && /[\s-]/.test(code) ? ' class="nb"' : ''}>${esc(code)}</code>`;
      i = j + 1;
    } else if (ch === '$') {
      const display = src[i + 1] === '$';
      const open = display ? 2 : 1;
      const j = src.indexOf(display ? '$$' : '$', i + open);
      if (j < 0) throw new Error(`${where}: offenes ${display ? '$$' : '$'}`);
      const tex = src.slice(i + open, j);
      i = j + open;
      if (display) { out += math(tex, true, where); continue; }
      const pre = out.match(BEFORE)?.[0] ?? '';
      if (pre) out = out.slice(0, -pre.length);
      const post = src.slice(i).match(AFTER)[0];
      out += inlineMath(tex, where, pre, post);
      i += post.length;
    } else if (ch === '\\' && src[i + 1] === '$') {
      out += '$';
      i += 2;
    } else if (src.startsWith('**', i)) {
      const j = src.indexOf('**', i + 2);
      if (j < 0) throw new Error(`${where}: offenes **`);
      out += `<strong>${inline(src.slice(i + 2, j), where)}</strong>`;
      i = j + 2;
    } else {
      let j = i + 1;
      while (j < src.length && !'`$\\*'.includes(src[j])) j++;
      if (src[j] === '\\' && src[j + 1] !== '$') j++;
      if (src[j] === '*' && src[j + 1] !== '*') j++;
      out += esc(src.slice(i, j));
      i = j;
    }
  }
  return out;
}

// Jede Codezeile ein Block mit ihrem Einzug als --i: So kann sie umbrechen, und die Fortsetzung steht
// tiefer eingerückt als der Zeilenanfang (style.css, .ln).
function codeBlock(code, lang) {
  const lines = code.split('\n').map((l) => {
    const indent = l.match(/^ */)[0].length;
    return `<span class="ln"${indent ? ` style="--i:${indent}"` : ''}>${esc(l)}</span>`;
  });
  return `<pre><code${lang ? ` class="lang-${esc(lang)}"` : ''}>${lines.join('')}</code></pre>`;
}

// Ganzer Text: Codeblöcke heraus, der Rest in Absätze (Leerzeile trennt).
export function render(src, where = '?', { block = true } = {}) {
  src = String(src ?? '').replace(/\s+$/, '');
  if (!block) return inline(src.replace(/\s*\n\s*/g, ' '), where);
  const parts = [];
  const re = /^```([\w+-]*)\n([\s\S]*?)\n```$/gm;
  let last = 0;
  for (let m; (m = re.exec(src));) {
    parts.push({ text: src.slice(last, m.index) });
    parts.push({ code: m[2], lang: m[1] });
    last = m.index + m[0].length;
  }
  parts.push({ text: src.slice(last) });
  let html = '';
  for (const p of parts) {
    if (p.code != null) { html += codeBlock(p.code, p.lang); continue; }
    if (p.text.includes('```')) throw new Error(`${where}: Codeblock nicht geschlossen oder nicht am Zeilenanfang`);
    for (const para of p.text.split(/\n\s*\n/)) {
      const t = para.trim();
      if (t) html += `<p>${inline(t.replace(/\s*\n\s*/g, ' '), where)}</p>`;
    }
  }
  return html;
}

// Reiner Text für Längenvergleiche und Suche (ohne Markup, Mathe als Quelltext).
export function plain(src) {
  return String(src ?? '').replace(/```[\s\S]*?```/g, ' code ').replace(/[`*$\\{}]/g, '').replace(/\s+/g, ' ').trim();
}
