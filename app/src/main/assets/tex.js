// The same paper as a LaTeX folder: main.tex, references.bib, and the pictures. Figures are drawn by pgfplots from the numbers that were typed.
const TEX_SIGN = { '≈': '\\approx', '≤': '\\leq', '≥': '\\geq', '≠': '\\neq', '×': '\\times', '÷': '\\div', '±': '\\pm', '−': '-', '→': '\\to', '←': '\\leftarrow', '⇒': '\\Rightarrow', '∈': '\\in', '∞': '\\infty', '∑': '\\sum', '√': '\\surd', '∂': '\\partial', '·': '\\cdot', '°': '^\\circ', 'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta', 'ε': '\\varepsilon', 'θ': '\\theta', 'λ': '\\lambda', 'μ': '\\mu', 'µ': '\\mu', 'π': '\\pi', 'ρ': '\\rho', 'σ': '\\sigma', 'τ': '\\tau', 'φ': '\\varphi', 'χ': '\\chi', 'ω': '\\omega', 'Δ': '\\Delta', 'Σ': '\\Sigma', 'Ω': '\\Omega', 'ζ': '\\zeta', 'η': '\\eta', 'ϑ': '\\vartheta', 'ι': '\\iota', 'κ': '\\kappa', 'ν': '\\nu', 'ξ': '\\xi', 'ς': '\\varsigma', 'υ': '\\upsilon', 'ϕ': '\\phi', 'ψ': '\\psi', 'ϵ': '\\epsilon', 'Γ': '\\Gamma', 'Θ': '\\Theta', 'Λ': '\\Lambda', 'Ξ': '\\Xi', 'Π': '\\Pi', 'Φ': '\\Phi', 'Ψ': '\\Psi', '∝': '\\propto', '∼': '\\sim', '≡': '\\equiv', '∫': '\\int', '∏': '\\prod', '∇': '\\nabla', '∀': '\\forall', '∃': '\\exists', '∉': '\\notin', '⊂': '\\subset', '⊆': '\\subseteq', '∪': '\\cup', '∩': '\\cap', '∅': '\\emptyset', '↔': '\\leftrightarrow', '⇔': '\\Leftrightarrow', '↑': '\\uparrow', '↓': '\\downarrow', '⟨': '\\langle', '⟩': '\\rangle', '…': '\\ldots', '′': "'", '″': "''", '✓': '\\checkmark', '★': '\\star', '•': '\\bullet', '‰': '\\permil' };
delete TEX_SIGN['•']; delete TEX_SIGN['…']; delete TEX_SIGN['‰'];
// H₂O, 10⁻³: neighbours go up or down together.
const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱ', DOWN = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎', FLAT = '0123456789+-=()ni', raised = (s, math) => s.replace(new RegExp(`[${UP}]+`, 'g'), m => { const t = `^{${[...m].map(c => FLAT[UP.indexOf(c)]).join('')}}`; return math ? t : `\u0001${t}\u0002`; }).replace(new RegExp(`[${DOWN}]+`, 'g'), m => { const t = `_{${[...m].map(c => FLAT[DOWN.indexOf(c)]).join('')}}`; return math ? t : `\u0001${t}\u0002`; });
const TEX_CHAR = { '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '#': '\\#', '$': '\\$', '%': '\\%', '&': '\\&', '_': '\\_', '^': '\\^{}', '~': '\\~{}', '\u00a0': '~', '\u202f': '\\,', '\u2009': '\\,', '<': '\\textless{}', '>': '\\textgreater{}', '|': '\\textbar{}' };
const known = c => /[\n\t\u0020-\u024f\u2010-\u2015\u2018-\u201f\u2020-\u2022\u2026\u2030\u2039\u203a\u20ac\u2122]/.test(c) || TEX_SIGN[c];
const texEsc = s => raised(String(s).replace(PALE, '').normalize('NFC')).split(/(\u0001.*?\u0002)/).map(p => p[0] === '\u0001' ? `$${p.slice(1, -1)}$` : p.replace(/./gu, c => TEX_CHAR[c] || (TEX_SIGN[c] ? `$${TEX_SIGN[c]}$` : known(c) ? c : '[?]'))).join(''); // a sign pdfLaTeX cannot set is marked, not lost
const texMath = t => raised(t, true).replace(/[^\x00-\x7f]/gu, c => TEX_SIGN[c] ? TEX_SIGN[c] + ' ' : c);
// BibTeX counts bytes, not letters: accents are written the old way, {\\'E}.
const BIB_ACCENT = Object.fromEntries(Object.entries(ACCENT).map(([k, v]) => [v, k])), BIB_LETTER = Object.fromEntries(Object.entries(LETTER_TEX).filter(([k]) => !/^[ij]$/.test(k)).map(([k, v]) => [v, k]));
const texBib = t => t.normalize('NFC').replace(/[^\x00-\x7f]/gu, c => { const [a, m] = c.normalize('NFD'); return m && BIB_ACCENT[m] && a < '\x7f' ? `{\\${BIB_ACCENT[m]}${/[a-z]/i.test(BIB_ACCENT[m]) ? ' ' : ''}${a}}` : BIB_LETTER[c] ? `{\\${BIB_LETTER[c]}}` : { '–': '--', '—': '---', '’': "'", '‘': '`', '“': '``', '”': "''", '\u00a0': '~', '\u202f': '~' }[c] || c; });
const texKey = k => k.replace(/[^\w.-]/g, '-'); // a colon would trip babel-french
function texRich(text) {
  let out = '', at = 0; text = text.replace(PALE, '');
  for (const m of text.matchAll(INLINE)) {
    out += texEsc(text.slice(at, m.index)); at = m.index + m[0].length;
    if (m[1] !== undefined) out += m[1] ? `$${texMath(m[1])}$` : ''; else if (m[2] !== undefined) out += `\\textbf{${texRich(m[2])}}`; else if (m[3] !== undefined) out += `\\emph{${texRich(m[3])}}`;
    else if (m[4] !== undefined) out += `\\citep{${m[4].split(/\s*[;,]\s*/).map(k => texKey(k.replace(/^@/, '').trim())).join(',')}}`; else out += `Figure~\\ref{fig:${m[5]}}`;
  }
  return out + texEsc(text.slice(at));
}
const texEq = raw => { const t = texMath(raw); return /\\begin\{(align|equation|gather|multline)\*?\}/.test(t) ? t : `\\begin{equation}\n  ${t}\n\\end{equation}`; };
function texText(text, figure) {
  const out = []; let list = [];
  const close = () => { if (list.length) out.push('\\begin{itemize}\n' + list.map(l => '  \\item ' + l).join('\n') + '\n\\end{itemize}'); list = []; }, seen = p => { for (const m of p.matchAll(/\[fig:(\d+)\]/g)) { const g = figure?.(+m[1]); if (g) { close(); out.push(g); } } };
  text.replace(PALE, '').split(/(\$\$[\s\S]*?\$\$)/).forEach((piece, i) => {
    if (i % 2) { const t = piece.slice(2, -2).trim(); close(); if (t) out.push(texEq(t)); return; }
    piece.split(/\n\s*\n|\n(?=\s*[-•]\s)|(?<=^\s*[-•]\s.*)\n/m).forEach(p => { p = p.trim(); if (!p) return; const li = /^[-•]\s+/.exec(p); if (li) { list.push(texRich(p.slice(li[0].length))); seen(p); } else { close(); out.push(texRich(p.replace(/\n/g, ' '))); seen(p); } });
  });
  close(); return out.join('\n\n');
}
function texFigure(g, i, fr) {
  const n = i + 1, notes = split(g.notes || '').join('. '), cap = [g.title, notes].filter(x => x && x.trim()).map(texRich).join('. '), foot = `  \\caption{${cap}}\n  \\label{fig:${n}}\n\\end{figure}`, top = '\\begin{figure}[htbp]\n  \\centering\n';
  if (g.type === 'picture') return g.pic ? `${top}  \\includegraphics[width=.85\\linewidth]{figures/figure-${n}.${g.pic.split('.')[1]}}\n${foot}` : '';
  if (g.type === 'stars') {
    const [a, b] = (g.data.match(/\d+/g) || ['0', '10']).map(Number), all = Math.min(Math.max(b || 10, 1), 200), on = Math.round(a / Math.max(1, b || 10) * all), per = Math.min(20, Math.ceil(all / Math.min(4, Math.ceil(all / 20) || 1)));
    return `${top}  \\begin{tikzpicture}\n    \\foreach \\i in {1,...,${all}} {\n      \\pgfmathsetmacro{\\x}{mod(\\i-1,${per})*0.5}\n      \\pgfmathsetmacro{\\y}{-int((\\i-1)/${per})*0.5}\n      \\ifnum\\i>${on}\n        \\node[star, star points=8, star point ratio=1.3, draw=black!60, inner sep=0pt, minimum size=9pt] at (\\x,\\y) {};\n      \\else\n        \\node[star, star points=8, star point ratio=1.3, fill=paper, inner sep=0pt, minimum size=9pt] at (\\x,\\y) {};\n      \\fi\n    }\n  \\end{tikzpicture}\n${foot}`;
  }
  const rows = rowsOf(g.data || '', fr).slice(0, 12), bars = g.type !== 'columns', list = bars ? rows.slice(0, 4) : rows; if (!list.length) return '';
  const top0 = Math.max(...list.map(r => r.value), list.some(r => /%/.test(r.say)) ? 100 : 1), names = list.map(r => `{${texEsc(r.name || ' ')}}`).join(', '), ticks = list.map((_, k) => k).join(',');
  const points = list.map((r, k) => bars ? `(${r.value},${k}) [{${texEsc(r.say)}}]` : `(${k},${r.value}) [{${texEsc(r.say)}}]`).join(' ');
  return bars ? `${top}  \\begin{tikzpicture}\n    \\begin{axis}[xbar, width=.8\\linewidth, height=3.6cm, xmin=0, xmax=${top0 * 1.18}, ytick={${ticks}}, yticklabels={${names}}, y dir=reverse, enlarge y limits=0.6, axis x line=none, axis y line=left, y axis line style={-}, tick style={draw=none}, bar width=11pt, nodes near coords, nodes near coords align={horizontal}, point meta=explicit symbolic]\n      \\addplot[fill=paper, draw=none] coordinates {${points}};\n    \\end{axis}\n  \\end{tikzpicture}\n${foot}`
    : `${top}  \\begin{tikzpicture}\n    \\begin{axis}[ybar, width=.9\\linewidth, height=5.5cm, ymin=0, ymax=${top0 * 1.15}, xtick={${ticks}}, xticklabels={${names}}, enlarge x limits=${(0.6 / list.length + .05).toFixed(2)}, axis y line=none, axis x line=bottom, x axis line style={-}, tick style={draw=none}, bar width=${Math.max(8, Math.round(160 / list.length))}pt, nodes near coords, point meta=explicit symbolic]\n      \\addplot[fill=paper, draw=none] coordinates {${points}};\n    \\end{axis}\n  \\end{tikzpicture}\n${foot}`;
}
function texOf(d) {
  const w = d.words[d.lang], fr = d.lang === 'fr', L = PAPERS[d.lang], entries = parseBib(w.refs || ''), bib = entries.filter(e => e.key), raw = entries.filter(e => e.raw), ieee = d.cite === 'ieee', put = new Set(), body = [], say = s => s && body.push(s);
  const figure = n => { const g = w.figs[n - 1]; if (!g || put.has(n)) return ''; put.add(n); return texFigure(g, n - 1, fr); }, section = s => { if (s.title?.trim() || s.text?.trim()) { say(`\\section{${texRich(s.title || '')}}`); say(texText(s.text || '', figure)); } };
  w.sections.slice(0, 1).forEach(section);
  if (w.method?.trim() || w.eq?.trim()) { say(`\\section{${L.method}}`); say(texText(w.method || '', figure)); if (w.eq?.trim()) say(texEq(w.eq.trim())); }
  w.sections.slice(1).forEach(section);
  const points = split(w.points || ''); if (points.length) say(`\\section{${L.high}}\n\\begin{itemize}\n${points.map(t => '  \\item ' + texRich(t)).join('\n')}\n\\end{itemize}`);
  w.figs.forEach((_, i) => say(figure(i + 1)));
  const checks = w.checks.filter(c => c.belief?.trim() || c.truth?.trim()); if (checks.length) say(`\\section{${L.mis}}\n\\begin{description}\n${checks.map(c => `  \\item[{${fr ? '\\og ' : '``'}${texRich(c.belief || '')}${fr ? '\\fg{}' : "''"}}] ${texRich(c.truth || '')}${c.source?.trim() ? ` {\\small\\itshape ${texRich(c.source)}}` : ''}`).join('\n')}\n\\end{description}`);
  if (bib.length) say(`\\nocite{*}\n\\bibliographystyle{${ieee ? 'ieeetr' : 'apalike'}}\n\\bibliography{references}`);
  if (raw.length) say(bib.length ? `\\begin{itemize}\n${raw.map(e => '  \\item ' + texEsc(e.raw)).join('\n')}\n\\end{itemize}` : `\\begin{thebibliography}{99}\n${raw.map((e, i) => `  \\bibitem{ref${i + 1}} ${texEsc(e.raw)}`).join('\n')}\n\\end{thebibliography}`);
  const drawn = w.figs.some(g => g.type !== 'picture'), from = [w.mast, ...(w.issue || '').split('|').slice(0, 2)].map(x => (x || '').trim()).filter(Boolean).map(texEsc).join('. ');
  const tex = `% ${fr ? 'Fait avec MT24 Grapheion. Compiler avec pdfLaTeX' : 'Made with MT24 Grapheion. Compile with pdfLaTeX'}${bib.length ? ', BibTeX, pdfLaTeX, pdfLaTeX' : ', twice'}.
\\documentclass[11pt,a4paper]{article}
\\usepackage[T1]{fontenc}
\\usepackage[utf8]{inputenc}
\\usepackage[${fr ? 'french' : 'english'}]{babel}
\\usepackage{lmodern,microtype}
\\usepackage[margin=25mm]{geometry}
\\usepackage{amsmath,amssymb}
\\usepackage{graphicx,xcolor}
\\definecolor{paper}{HTML}{${coloursOf(d).text.slice(1).toUpperCase()}}${drawn ? '\n\\usepackage{pgfplots}\n\\pgfplotsset{compat=1.16}\n\\usetikzlibrary{shapes.geometric}' : ''}
\\usepackage[${ieee || !bib.length ? 'numbers,square' : 'round'}]{natbib}
\\usepackage[hidelinks]{hyperref}

\\title{${texRich(w.title?.trim() || 'Title')}${w.lead?.trim() ? `\\\\[.5em]\\large\\itshape ${texRich(w.lead)}` : ''}}
\\author{${texEsc(w.author || '')}${w.orcid?.trim() ? `\\\\\\small ORCID \\href{https://orcid.org/${texEsc(w.orcid.trim())}}{${texEsc(w.orcid.trim())}}` : ''}}
\\date{${from ? `\\small ${from}` : ''}}

\\begin{document}
\\maketitle
${w.abstract?.trim() ? `\n\\begin{abstract}\n${texText(w.abstract)}\n\\end{abstract}\n` : ''}
${body.join('\n\n')}

\\end{document}
`;
  return { tex, bib: bib.map(e => texBib(e.src.replace(/^@(\w+)\s*[{(]\s*([^,\s{}]*)/, (_, a, k) => `@${a}{${texKey(k)}${e.year ? '' : `,\n  year = {${yearOf(e)}}`}`).replace(/\)\s*$/, '}'))).join('\n\n') + '\n', hasBib: bib.length > 0, pics: w.figs.map((g, i) => g.type === 'picture' && g.pic && PICS[g.pic] ? [`figures/figure-${i + 1}.${g.pic.split('.')[1]}`, PICS[g.pic]] : 0).filter(Boolean) };
}
async function texFolder(d) {
  const t = texOf(d), enc = new TextEncoder(), files = [['main.tex', enc.encode(t.tex)]]; if (t.hasBib) files.push(['references.bib', enc.encode(t.bib)]);
  for (const [name, url] of t.pics) files.push([name, new Uint8Array(await (await fetch(url)).arrayBuffer())]);
  return zip(files);
}
// A zip archive without compression: the files are small, and any program opens it.
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc32 = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8; return (c ^ -1) >>> 0; };
function zip(files) {
  const now = new Date(), time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, date = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate(), body = [], index = []; let at = 0;
  const num = (size, ...v) => { const b = new DataView(new ArrayBuffer(size.reduce((a, x) => a + x, 0))); let i = 0; size.forEach((n, k) => { n === 4 ? b.setUint32(i, v[k], true) : b.setUint16(i, v[k], true); i += n; }); return new Uint8Array(b.buffer); };
  for (const [name, data] of files) {
    const n = new TextEncoder().encode(name), crc = crc32(data), head = [20, 0x800, 0, time, date, crc, data.length, data.length, n.length, 0], size = [2, 2, 2, 2, 2, 4, 4, 4, 2, 2];
    index.push(num([4, 2, ...size, 2, 2, 2, 4, 4], 0x02014b50, 20, ...head, 0, 0, 0, 0, at), n); const h = num([4, ...size], 0x04034b50, ...head); body.push(h, n, data); at += h.length + n.length + data.length;
  }
  const long = index.reduce((a, b) => a + b.length, 0), all = [...body, ...index, num([4, 2, 2, 2, 2, 4, 4, 2], 0x06054b50, 0, 0, files.length, files.length, long, at, 0)], out = new Uint8Array(all.reduce((a, b) => a + b.length, 0)); let i = 0; for (const b of all) { out.set(b, i); i += b.length; } return out;
}
