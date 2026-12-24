// Writing: from what was typed to what stands on the page.

// Example words, shown pale until the person writes their own. They never reach a finished file.
const PALE = '\u2063', pale = s => s.startsWith(PALE);
const esc = s => String(s).replace(PALE, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ghost = s => pale(s) ? ' ghost' : '';
const split = s => s.replace(PALE, '').split('\n').map(x => x.trim()).filter(Boolean);
// data-f names the field a piece comes from, so that the page can lean in to it.
const f = (key, text, tag = 'span', cls = '') => text ? `<${tag} data-f="${key}" class="${cls}${ghost(text)}">${esc(text)}</${tag}>` : '';
const lines = (key, text) => text ? `<div data-f="${key}" class="${ghost(text)}">${split(text).map(s => `<p>${esc(s)}</p>`).join('')}</div>` : '';
const part = (title, body, cls = 'hd') => body ? `<h2 class="${cls}">${title}</h2>${body}` : '';
const copy = x => JSON.parse(JSON.stringify(x));

// ---------- Equations ----------
const drawn = new Map();
function equation(tex, big) {
  const key = (big ? 'b' : 's') + tex;
  if (!drawn.has(key)) { if (drawn.size > 400) drawn.clear(); drawn.set(key, katex.renderToString(tex, { displayMode: big, throwOnError: false, output: 'html', strict: 'ignore', maxSize: 20 })); }
  return drawn.get(key);
}

// ---------- References ----------
const ACCENT = { '`': '\u0300', "'": '\u0301', '^': '\u0302', '~': '\u0303', '"': '\u0308', '=': '\u0304', '.': '\u0307', c: '\u0327', v: '\u030c', u: '\u0306', H: '\u030b', r: '\u030a', k: '\u0328' };
const LETTER_TEX = { ss: 'ß', ae: 'æ', AE: 'Æ', oe: 'œ', OE: 'Œ', o: 'ø', O: 'Ø', l: 'ł', L: 'Ł', aa: 'å', AA: 'Å', i: 'i', j: 'j' };
const plainTex = s => s.replace(/\\([`'^~"=.])\s*\{?\\?([a-zA-Z])\}?/g, (_, a, l) => (l + ACCENT[a]).normalize('NFC')).replace(/\\([cvuHrk])(?:\s+|\s*\{)([a-zA-Z])\}?/g, (_, a, l) => (l + ACCENT[a]).normalize('NFC'))
  .replace(/\\(ss|ae|AE|oe|OE|aa|AA|o|O|l|L|i|j)(?![a-zA-Z])\s*/g, (_, k) => LETTER_TEX[k]).replace(/\\(?:textit|emph|textbf|url|texttt)\s*/g, '').replace(/\\([&%$#_])/g, '$1').replace(/---/g, '—').replace(/--/g, '–').replace(/~/g, ' ').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();

// Reads BibTeX as Google Scholar, Zotero and publishers give it. A line that is not BibTeX is kept as it was typed.
function parseBib(text) {
  const found = [], src = text.replace(PALE, ''); let i = 0, plain = '';
  while (i < src.length) {
    const m = /^@(\w+)\s*[{(]\s*([^,\s{}]*)\s*,/.exec(src.slice(i));
    if (!m) { plain += src[i++]; continue; }
    let j = i + m[0].length, depth = 1, body = '', open = 0;
    const nextEntry = /\n\s*@\w+\s*[{(]/.exec(src.slice(j)), stop = nextEntry ? j + nextEntry.index : src.length;
    while (j < src.length && depth) { const c = src[j++]; if (c === '{') depth++; else if (c === '}') depth--; if (depth) body += c; }
    if (depth && stop < j) { j = stop; body = src.slice(i + m[0].length, stop); open = Math.max(1, (body.match(/\{/g) || []).length - (body.match(/\}/g) || []).length + 1); } // its braces never close: it ends where the next one begins
    const kind = m[1].toLowerCase(), fields = {};
    if (!['comment', 'string', 'preamble'].includes(kind)) {
      let k = 0;
      while (k < body.length) {
        const n = /^[\s,]*([\w-]+)\s*=\s*/.exec(body.slice(k)); if (!n) break; k += n[0].length; let v = '';
        if (body[k] === '{') { let d = 0; do { const c = body[k++]; if (c === '{') d++; if (c === '}') d--; v += c; } while (d && k < body.length); v = v.slice(1, -1); }
        else if (body[k] === '"') { k++; let d = 0; while (k < body.length && (body[k] !== '"' || d)) { if (body[k] === '\\') v += body[k++]; else if (body[k] === '{') d++; else if (body[k] === '}') d--; v += body[k++] ?? ''; } k++; }
        else { const w = /^[^,]*/.exec(body.slice(k))[0]; k += w.length; v = w.trim(); }
        fields[n[1].toLowerCase()] = plainTex(v);
      }
      found.push({ ...fields, key: m[2], kind, src: src.slice(i, j) + '}'.repeat(open) });
    }
    i = j; plain += '\n';
  }
  return found.concat(plain.split('\n').map(s => s.trim()).filter(Boolean).map(raw => ({ raw })));
}
const people = s => (s || '').split(/\s+and\s+/i).filter(Boolean).map(n => { if (/^others$/i.test(n)) return { last: 'others', others: true }; const [a, b] = n.split(/\s*,\s*/); if (b !== undefined) return { last: a, first: b }; const w = n.split(' '); let k = w.length - 1; while (k > 0 && /^[a-zà-ÿ]/.test(w[k - 1])) k--; return { last: w.slice(k).join(' '), first: w.slice(0, k).join(' ') }; });
const initialsOf = s => (s || '').split(/[\s.]+/).filter(Boolean).map(x => x.split('-').map(y => y[0].toUpperCase() + '.').join('-')).join(' ');
const yearOf = e => e.year || (e.date || '').slice(0, 4) || 'n.d.';
const whereOf = e => e.journal || e.journaltitle || e.booktitle || e.publisher || e.school || e.institution || e.howpublished || '';
const doiOf = e => e.doi ? 'https://doi.org/' + e.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '') : e.url || '';
const shortNames = (e, fr) => { const p = people(e.author || e.editor); if (!p.length) return e.title || ''; const real = p.filter(x => !x.others); return real.length > 2 || real.length < p.length ? real[0].last + ' et al.' : real.map(x => x.last).join(fr ? ' et ' : ' & '); };
function reference(e, style, fr) {
  if (e.raw) return esc(e.raw);
  const p = people(e.author || e.editor), it = s => s ? `<i>${esc(s)}</i>` : '', pages = (e.pages || '').replace(/-+/g, '–'), link = doiOf(e), where = whereOf(e), title = (e.title || '').replace(/\.$/, '');
  if (style === 'ieee') {
    const names = p.map(x => x.others ? 'et al.' : `${initialsOf(x.first)} ${x.last}`.trim()), who = names.length > 6 ? names[0] + ' et al.' : names.length > 1 ? names.slice(0, -1).join(', ') + (names.at(-1) === 'et al.' ? ' ' : names.length > 2 ? ', and ' : ' and ') + names.at(-1) : names[0] || '';
    const book = e.kind === 'book' || e.kind === 'phdthesis';
    return [esc(who), book ? it(title) : `“${esc(title)},”`, !book && where && (e.booktitle ? 'in ' : '') + it(where), book && esc(where), e.volume && 'vol. ' + esc(e.volume), e.number && 'no. ' + esc(e.number), pages && (/–/.test(pages) ? 'pp. ' : 'p. ') + esc(pages), esc(yearOf(e))].filter(Boolean).join(', ').replace(',”,', ',”') + '.' + (link ? ' ' + esc(link) : '');
  }
  const names = p.map(x => x.others ? 'et al.' : x.first ? `${x.last}, ${initialsOf(x.first)}` : x.last), who = names.length > 20 ? names.slice(0, 19).join(', ') + ', … ' + names.at(-1) : names.length > 1 ? names.slice(0, -1).join(', ') + (names.at(-1) === 'et al.' ? ', ' : ', & ') + names.at(-1) : names[0] || '';
  const book = ['book', 'phdthesis', 'mastersthesis', 'techreport'].includes(e.kind), vol = e.volume ? `<i>${esc(e.volume)}</i>` : '', num = e.number ? `(${esc(e.number)})` : '';
  return `${who ? esc(who).replace(/\.?$/, '.') + ' ' : ''}(${esc(yearOf(e))}). ${book ? it(title) : esc(title)}${title ? '. ' : ''}${e.booktitle ? 'In ' : ''}${book ? esc(where) : it(where)}${vol || num ? ', ' + vol + num : ''}${pages ? ', ' + esc(pages) : ''}${where ? '.' : ''}${link ? ' ' + esc(link) : ''}`;
}
const shortReference = e => e.raw || `${shortNames(e)} (${yearOf(e)}) ${whereOf(e)}${e.volume ? ' ' + e.volume : ''}${e.number ? `(${e.number})` : ''}`;

// The citations of one paper: numbers by first appearance (IEEE), or names and years (APA).
function library(text, style, fr) {
  const all = parseBib(text), byKey = new Map(all.filter(e => e.key).map(e => [e.key, e])), order = [];
  const number = e => { if (!order.includes(e)) order.push(e); return order.indexOf(e) + 1; };
  return {
    all,
    cite(keys) {
      const es = keys.split(/\s*[;,]\s*@?/).map(k => k.replace(/^@/, '').trim()).filter(Boolean).map(k => byKey.get(k) || k);
      if (style === 'ieee') return es.map(e => typeof e === 'string' ? `<span class="lost">[${esc(e)}?]</span>` : `[${number(e)}]`).join(', ');
      return '(' + es.map(e => typeof e === 'string' ? `<span class="lost">${esc(e)}?</span>` : (number(e), `${esc(shortNames(e, fr))}, ${esc(yearOf(e))}`)).join('; ') + ')';
    },
    // One line for each, in the order of the list; with its number where the text cites by number.
    short: () => style === 'ieee' ? order.concat(all.filter(e => !order.includes(e))).map((e, i) => `[${i + 1}] ${esc(shortReference(e))}`) : all.map(e => esc(shortReference(e))),
    list() {
      const rest = all.filter(e => !order.includes(e));
      if (style === 'ieee') return order.concat(rest).map((e, i) => `[${i + 1}] ${reference(e, style, fr)}`);
      return all.slice().sort((a, b) => (a.raw || shortNames(a) + yearOf(a)).localeCompare(b.raw || shortNames(b) + yearOf(b))).map(e => reference(e, style, fr));
    }
  };
}

// ---------- Paragraphs: *italic*, **bold**, $equation$, [@key], [fig:2], "- " for a list ----------
const INLINE = /\$(?=[^\s$])([^$\n]*?[^\s$]|)\$(?!\d)|\*\*(.+?)\*\*|\*(?=\S)(.+?)\*|\[(@[^\]]+)\]|\[fig:(\d+)\]/g;
function rich(text, lib, fr, seen) {
  let out = '', at = 0; text = text.replace(PALE, '');
  for (const m of text.matchAll(INLINE)) {
    out += esc(text.slice(at, m.index)); at = m.index + m[0].length;
    if (m[1] !== undefined) out += `<span class="tex">${equation(m[1], false)}</span>`;
    else if (m[2] !== undefined) out += `<b>${rich(m[2], lib, fr, seen)}</b>`;
    else if (m[3] !== undefined) out += `<i>${rich(m[3], lib, fr, seen)}</i>`;
    else if (m[4] !== undefined) out += lib ? lib.cite(m[4]) : esc(m[0]);
    else { seen?.add(+m[5]); out += lib?.figs !== undefined && !(+m[5] >= 1 && +m[5] <= lib.figs) ? '<span class="lost">Figure ?</span>' : `Figure ${m[5]}`; }
  }
  return out + esc(text.slice(at));
}
// Blocks for the pages: paragraphs, list lines, equations. A figure follows the paragraph that first names it.
function paragraphs(text, key, lib, fr, figure) {
  const out = [], cls = ghost(text), seen = new Set(), placed = new Set();
  const say = (tag, kind, words) => { out.push(`<${tag} data-f="${key}" class="${kind}${cls}">${rich(words, lib, fr, seen)}</${tag}>`); if (figure) for (const n of seen) if (!placed.has(n)) { placed.add(n); const g = figure(n); if (g) out.push(g); } };
  text.replace(PALE, '').split(/(\$\$[\s\S]*?\$\$)/).forEach((piece, i) => {
    if (i % 2) { const t = piece.slice(2, -2).trim(); if (t) out.push(`<div data-f="${key}" class="eq${cls}">${equation(t, true)}</div>`); return; }
    piece.split(/\n\s*\n|\n(?=\s*[-•]\s)|(?<=^\s*[-•]\s.*)\n/m).forEach(p => { p = p.trim(); if (!p) return; const li = /^[-•]\s+/.exec(p); say('p', li ? 'li' : '', li ? p.slice(li[0].length) : p.replace(/\n/g, ' ')); });
  });
  return out;
}
