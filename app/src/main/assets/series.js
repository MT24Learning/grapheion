// The MT24 Learning shape: its net of stars, its strip of tiles, its seal. Measured on the summaries of the Knowledge Sprint Series.
let nets = 0;
// One row is drawn and then used again below itself. A pattern would do the same on the screen, but in a PDF it becomes a heavy and coarse picture.
const NET = Array.from({ length: 17 }, (_, i) => { const x = i * 56 - 14, p = (a, b) => `${+(x + a).toFixed(1)} ${b}`, h = a => `H${+(x + a).toFixed(1)}`; return `M${p(28, 5.4)} ${p(34.1, 12.2)}${h(43.8)}V22.4L${p(50.4, 28)} ${p(43.8, 33.6)}V43.8${h(34.1)}L${p(28, 50.6)} ${p(21.9, 43.8)}${h(12.2)}V33.6L${p(5.6, 28)} ${p(12.2, 22.4)}V12.2${h(21.9)}zM${p(50.4, 28)}${h(61.6)}M${p(28, 50.6)}V61.4M${p(0, -9)} ${p(9, 0)} ${p(0, 9)} ${p(-9, 0)}z`; }).join('');
const repeated = (id, n, step, way) => Array.from({ length: n }, (_, i) => `<use href="#${id}" ${way}="${+(i * step).toFixed(2)}"/>`).join('');
const net = () => { const id = 'n' + nets++; return `<svg class="net" aria-hidden="true"><defs><path id="${id}" fill="none" stroke="currentColor" stroke-width=".8" d="${NET}"/></defs><g transform="translate(0 -14)">${repeated(id, 22, 56, 'y')}</g></svg>`; };
const zellige = () => { const id = 'n' + nets++; return `<svg class="zel" viewBox="0 0 1000 16" preserveAspectRatio="xMinYMin meet" aria-hidden="true"><defs><g id="${id}">${[0, 1, 2, 3].map(i => `<path style="fill:var(--glint)" d="M${i * 16 - 2} 0h4l-2 2zM${i * 16 - 2} 16h4l-2-2z"/><path style="fill:var(--t${i})" d="${star(i * 16 + 8, 8, 8.3)}"/>`).join('')}</g></defs><path style="fill:var(--base)" d="M0 0h1728v16H0z"/>${repeated(id, 27, 64, 'x')}</svg>`; };
// The seal belongs to whoever signs the page: their name around it, their letters or word inside.
const initials = n => n.replace(PALE, '').split(/[\s—-]+/).filter(Boolean).slice(0, 3).map(x => x[0]).join('').toUpperCase();
const sealWords = (d, owner) => [(d.sealName ?? '').trim() || owner.replace(PALE, ''), (d.sealWord ?? '').trim() || (d.kind === 'paper' ? 'VIP' : initials(owner))];
const seal = (d, owner) => {
  if (!d.seal) return ''; const id = 'n' + nets++, [name, word] = sealWords(d, owner), one = name.replace(/\s*—\s*/g, ' ').toUpperCase().slice(0, 34) + ' ✦ ', ring = one.length > 19 ? one : one + one, n = [...ring].length;
  return `<svg class="seal" viewBox="0 0 120 120" role="img" aria-label="${esc(name)}, ${esc(word)}"><path style="fill:var(--rim)" d="${star(60, 60, 59)}"/><path style="fill:var(--bar)" d="${star(60, 60, 55)}"/><circle cx="60" cy="60" r="38.5" fill="none" style="stroke:var(--gold)"/><circle cx="60" cy="60" r="24.5" style="fill:var(--ground)"/><path id="${id}" fill="none" d="M60 88.5A28.5 28.5 0 1 1 60.1 88.5"/><text font-family="JetBrains Mono" font-weight="700" font-size="${Math.min(8, 270 / n).toFixed(2)}" fill="#fff"><textPath href="#${id}" textLength="176" lengthAdjust="spacing">${esc(ring.trimEnd())}</textPath></text><text x="60" y="${60 + 6.8 * Math.min(1, 3.4 / word.length)}" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${(20 * Math.min(1, 3.4 / Math.max(1, word.length))).toFixed(1)}" style="fill:var(--bar)">${esc(word)}</text></svg>`;
};
const pill = (n, i) => `<span class="pill" style="--p:var(--c${i % 5})">${esc(n)}</span>`;
// The bar stays on one line as long as slightly smaller letters allow it, then takes two or three even ones. parts: [letters, html]; room: the letters that fit.
const wideOf = parts => parts.reduce((n, p) => n + p[0], 0) + (parts.length - 1) * 3, widest = rows => Math.max(...rows.map(wideOf));
const evenly = (parts, n) => n < 2 || parts.length < 2 ? [parts] : parts.slice(1).map((_, i) => [parts.slice(0, i + 1), ...evenly(parts.slice(i + 1), n - 1)]).reduce((a, b) => widest(b) < widest(a) ? b : a);
const bar = (parts, cls = '', room = 78) => {
  let n = 1, rows = [parts]; while (n < 3 && widest(rows) * (n > 1 ? .9 : .82) > room) rows = evenly(parts, ++n); const z = Math.max(.82, Math.min(1, room / Math.max(1, widest(rows)))).toFixed(3);
  return rows.map(r => `<div class="bar mono${cls}${n > 1 ? ' many' : ''}" style="--z:${z}">${r.map(p => p[1]).join('')}</div>`).join('') + zellige();
};
const waysBar = t => bar(t.ways.map(x => [wayText(x).length + 2.5, way(x)]), ' wy');
// Lines that all begin with a number bring their own marks; otherwise they are counted, and their words stay whole.
const numbered = s => { const l = split(s), own = l.every(x => /^\d{1,3}\s+\S/.test(x)); return l.map((x, i) => own ? [/^\d+/.exec(x)[0], x.replace(/^\d+\s+/, '')] : [String(i + 1), x]); };
const lastHue = t => { const w = t.replace(PALE, '').trim().split(/\s+/), e = w.length > 1 ? w.pop() : ''; return `${esc(w.join(' '))} ${e ? `<em class="hue">${esc(e)}</em>` : ''}`; };


const nameSize = n => (Math.min(8, 98 / Math.max(6, n.length)) * 8.4).toFixed(1); // leaves room for the seal
const checksBox = (w, L, lib, fr, from = 0, to = 99) => { const list = w.checks.map((c, i) => [c, i]).slice(from, to).filter(([c]) => c.belief || c.truth); return list.length ? `<div class="chk"><h2 class="fr">${L.mis}</h2>${list.map(([c, i]) => `<div data-f="c${i}" class="${ghost(c.belief)}">${c.belief ? `<s>${L.lq}${esc(c.belief)}${L.rq}</s>` : ''}${c.truth ? `<p><span class="mono ok">${L.ok}</span>${rich(c.truth, lib, fr)}</p>` : ''}${c.source ? `<i>${esc(c.source)}</i>` : ''}</div>`).join('')}</div>` : ''; };
const issueBar = (w, n = 9) => w.issue ? `<div data-f="issue">${bar(w.issue.replace(PALE, '').split('|').map(s => s.trim()).filter(Boolean).slice(0, n).map(x => [x.length, `<span>${esc(x)}</span>`]), ghost(w.issue), n > 3 ? 97 : 88)}</div>` : zellige();
const pairs = s => split(s).map(l => { const i = l.indexOf(' '); return i < 0 ? ['', l] : [l.slice(0, i), l.slice(i + 1)]; });

// A paper that belongs to no series carries the name of its author at the top.
const masthead = w => (w.mast ? f('mast', w.mast, 'p', 'mast fr') : w.author ? f('author', w.author, 'p', 'mast fr') : '<p class="mast fr">&nbsp;</p>') + (f('series', w.series, 'p', 'series') || '<p class="series"></p>');

// The box with more to say gets more of the width, so that the row stays low.
const shares = list => { if (list.length < 3) return `repeat(${list.length < 2 ? 3 : 2}, 1fr)`; const n = list.map(x => Math.sqrt(Math.max(60, x.replace(/<[^>]*>/g, '').length))), low = Math.min(...n); return n.map(x => Math.min(2, x / low).toFixed(2) + 'fr').join(' '); };

const SERIES = {
  summary(d, w, lib) {
    const L = PAPERS[d.lang], fr = d.lang === 'fr', p = numbered(w.points.replace(PALE, '')), first = w.title.replace(PALE, '').trim().replace(/\s+\S+$/, '').length, figs = w.figs.slice(0, 5), text = (k, t) => `<p data-f="${k}" class="${k === 'abstract' ? 'drop' : ''}${ghost(t)}">${rich(t, lib, fr)}</p>`;
    const left = `${part(L.abs, w.abstract && text('abstract', w.abstract), 'fr')}${part(L.high, w.points && `<div data-f="points" class="${ghost(w.points)}">${p.map(([n, t], i) => `<div class="pt">${pill(n, i)}<p>${rich(t, lib, fr)}</p></div>`).join('')}</div>`, 'fr')}${part(L.method, w.method && text('method', w.method), 'fr')}`;
    const right = checksBox(w, L, lib, fr, 0, 5) + (w.inside ? `<div class="issue"><h2 class="mono">${L.issue}</h2><div data-f="inside" class="${ghost(w.inside)}">${numbered(w.inside.replace(PALE, '')).map(([n, t], i) => `<p>${pill(n, i)}<span>${esc(t)}</span><u>✓</u></p>`).join('')}</div></div>` : '');
    const three = ['can', 'avoid', 'project'].filter(k => w[k]), next = split(w.next), where = pairs(w.where), links = pairs(w.links);
    const refs = lib.short().join(' · ');
    return `<div class="in mt" style="--ts:${(Math.max(3.4, Math.min(5.2, 97 / Math.max(1, first))) * 8.4).toFixed(1)}px">${net()}${seal(d, w.mast || w.author)}${masthead(w)}${issueBar(w)}
    <div class="open${figs.length ? '' : ' broad'}"><div>${f('kick', w.kick, 'p', 'kick mono')}<p class="ttl fr${ghost(w.title)}" data-f="title">${lastHue(w.title)}</p>${f('lead', w.lead, 'p', 'lead')}<p class="by"><b data-f="author" class="${ghost(w.author)}">${esc(w.author)}</b>${w.orcid ? `<span data-f="orcid" class="${ghost(w.orcid)}"> · ORCID ${esc(w.orcid)}</span>` : ''} ${split(w.points).every(x => /^\d{1,3}\s+\S/.test(x)) && w.points ? p.map(([n], i) => pill(n, i)).join(' ') : ''}</p></div>${figs.length ? `<div>${figures(figs, PICS, dressOf(d))}</div>` : ''}</div><div class="rule"></div>
    <div class="body${right ? '' : ' broad'}"><div>${left}</div>${right ? `<div>${right}</div>` : ''}</div>
    ${three.length ? `<div class="three">${three.map(k => `<div><h2 class="fr">${L[k]}</h2>${f(k, w[k], 'p')}</div>`).join('')}</div>` : ''}${refs || next.length ? `<div class="end">${refs ? `<p data-f="refs" class="${ghost(w.refs)}"><span class="mono">${L.ref}</span> ${refs}</p>` : '<p></p>'}${next.length ? `<div class="nx${ghost(w.next)}" data-f="next"><p class="mono">${L.next}</p><p class="fr">${esc(next[0])}</p>${next[1] ? `<i>${esc(next[1])}</i>` : ''}</div>` : ''}</div>` : ''}
    <div class="grad"></div><div class="fine"><i>${[w.author, w.title].filter(Boolean).map(esc).join(' — ')}</i>${where.length ? `<div data-f="where" class="${ghost(w.where)}">${where.map(([a, b]) => `<p class="mono">${esc(a.toUpperCase())} · <b>${esc(b)}</b></p>`).join('')}</div>` : ''}</div>${links.length ? `<div class="soc${ghost(w.links)}" data-f="links">${links.map(([a, b]) => `<p><span>${esc(a)}</span><b>${esc(b)}</b></p>`).join('')}</div>` : '<div class="soc"></div>'}</div>`;
  },
  cv(d, t, h) {
    const side = photo(d, t) + (t.skills ? `<div class="sk"><h2 class="fr">${h.skill}</h2>${starLines(t)}</div>` : ''), three = [part(h.study, degrees('study', t), 'fr'), part(h.extra, degrees('extra', t), 'fr'), part(h.tongue, lines('tongues', t.tongues), 'fr'), part(h.fun, inARow('fun', t.fun, ', '), 'fr')].filter(Boolean); if (three.length > 3) three.push(three.splice(2).join('')); // three places at the foot
    return `<div class="in mt cv" style="--ns:${nameSize(t.name)}px">${net()}${seal(d, t.name)}${f('name', t.name, 'p', 'mast fr')}${f('role', t.role, 'p', 'series') || '<p class="series"></p>'}<div data-f="reach">${waysBar(t)}</div>
    <div class="cols" style="--side:${side ? t.photo ? 193 : 218 : 0}px"><div>${part(h.me, f('about', t.about, 'p', dropped(t)), 'fr')}${part(h.work, t.jobs.map(seriesPost).join(''), 'fr')}${part(h.works, t.works.map(seriesPost).join(''), 'fr')}</div><div>${side}</div></div>
    ${three.length ? `<div class="three" style="grid-template-columns:${shares(three)}">${three.map(box).join('')}</div>` : ''}<div class="grad"></div><div class="fine"></div></div>`;
  },
  // The full paper: a first sheet with its title, then sheets with columns only.
  first: (d, w) => `<div class="in mt fu">${net()}${seal(d, w.mast || w.author)}${masthead(w)}${issueBar(w, 3)}<p class="ttl fr${ghost(w.title)}" data-f="title">${lastHue(w.title)}</p>${f('lead', w.lead, 'p', 'lead')}<p class="by"><b data-f="author" class="${ghost(w.author)}">${esc(w.author)}</b>${w.orcid ? `<span data-f="orcid" class="${ghost(w.orcid)}"> · ORCID ${esc(w.orcid)}</span>` : ''}</p><div class="rule"></div>#COLUMNS#<div class="grad"></div>${footer(w)}</div>`,
  next: (d, w) => `<div class="in mt fu">${net()}<p class="mono again">${esc(w.mast || w.author)}</p>${zellige()}<div style="height:22px"></div>#COLUMNS#<div class="grad"></div>${footer(w)}</div>`
};
const footer = w => `<p class="fo"><i>${[w.author, w.title].filter(Boolean).map(esc).join(' — ')}</i><span>#PAGE#</span></p>`;
const dropped = t => t.about.length > 110 ? ' drop' : ''; // a large first letter needs a few lines beside it
const starLines = t => t.skills ? `<div data-f="skills" class="stars${ghost(t.skills)}">${split(t.skills).map((s, i) => `<p><svg viewBox="-10 -10 20 20" aria-hidden="true"><path fill="var(--c${i % 5})" d="${star(0, 0, 10)}"/></svg><span>${skillText(s)}</span></p>`).join('')}</div>` : '';
const seriesPost = (j, k) => `<div class="jb" style="--p:var(--c${k % 5})"><div class="up">${twoDates('when' + j.at, j.when, 'pill')}</div><div><div class="jh">${f('post' + j.at, j.post, 'b')}<i>${f('place' + j.at, j.place)}</i></div>${did(j, j.at)}</div></div>`;
