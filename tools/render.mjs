// Inhaltstext -> HTML, beim Bauen. Erlaubt sind Absätze, Codeblöcke (```lang), `code`, **fett** und
// Mathe in $…$ und $$…$$; alles andere wird escaped. KaTeX läuft hier und nicht im Browser: Die Seite
// lädt nur CSS und Schriften, und ein LaTeX-Fehler bricht den Check statt eine Frage zu zerstören.
import katex from 'katex';

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function math(tex, displayMode, where) {
  try {
    return katex.renderToString(tex, { displayMode, throwOnError: true, strict: 'error', output: 'html' });
  } catch (e) {
    throw new Error(`${where}: KaTeX: ${e.message.split('\n')[0]}`);
  }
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
      out += `<code>${esc(src.slice(i + 1, j))}</code>`;
      i = j + 1;
    } else if (ch === '$') {
      const display = src[i + 1] === '$';
      const open = display ? 2 : 1;
      const j = src.indexOf(display ? '$$' : '$', i + open);
      if (j < 0) throw new Error(`${where}: offenes ${display ? '$$' : '$'}`);
      out += math(src.slice(i + open, j), display, where);
      i = j + open;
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
    if (p.code != null) {
      html += `<pre><code${p.lang ? ` class="lang-${esc(p.lang)}"` : ''}>${esc(p.code)}</code></pre>`;
      continue;
    }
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
