// A CV of any length: its parts are poured from sheet to sheet, so that nothing that was written is ever left out.
const PROOF_LINE = (x, key) => `<p class="pf" data-f="${key}">${x.what ? `<span class="wh">${esc(x.what)}</span>` : ''}${x.where ? `<span>${esc(x.where)}</span>` : ''}${x.when ? `${x.where ? ', ' : ''}<span class="nb">${esc(x.when)}</span>` : ''}</p>`;
const sizeOf = x => [x.what, x.where, x.when].join(' ').length;
// The pieces of each part, small enough to be told apart when a sheet ends.
function itemsOf(key, d, t, one) {
  const proofs = (list, k) => { const out = []; let pair = []; const flush = () => { if (pair.length) out.push(pair.length > 1 || list.length > 4 ? `<div class="duo">${pair.join('')}</div>` : pair[0]); pair = []; }; for (const x of list) { if (list.length < 5 || sizeOf(x) > 170) { flush(); out.push(PROOF_LINE(x, k)); } else { pair.push(PROOF_LINE(x, k)); if (pair.length === 2) flush(); } } flush(); return out; };
  switch (key) {
    case 'about': return t.about ? [f('about', t.about, 'p', d.shape === 'mt24' ? 'pr' + dropped(t) : 'pr')] : [];
    case 'work': return t.jobs.map(one); case 'works': return t.works.map(one);
    case 'study': return proofs(t.proofs.study, 'study'); case 'extra': return proofs(t.proofs.extra, 'extra');
    case 'skill': { const all = split(t.skills), tagged = all.filter(s => skillTag(s)[0]); if (tagged.length) return all.map(s => { const [a, b] = skillTag(s); return `<div class="gr" data-f="skills"><b>${esc(a)}</b><p>${esc(b)}</p></div>`; }); const n = all.every(s => s.length < 34) ? 3 : 2; return all.map((_, i) => i % n ? '' : `<div class="tri n${n}" data-f="skills">${all.slice(i, i + n).map(s => `<p>${esc(s)}</p>`).join('')}</div>`).filter(Boolean); }
    case 'tongue': return t.tongues ? [inARow('tongues', t.tongues, ' · ')] : []; case 'fun': return t.fun ? [inARow('fun', t.fun, ', ')] : [];
  }
}
// The same parts as they stand in a narrow place, and how much there is to read in them.
const inShort = (key, t, starred) => ({ skill: starred ? starLines(t) : skillLines(t), tongue: lines('tongues', t.tongues), fun: t.fun && inARow('fun', t.fun, ', '), study: degrees('study', t), extra: degrees('extra', t) })[key];
const lengthOf = (key, t) => (key === 'study' || key === 'extra' ? t.proofs[key].reduce((n, x) => n + sizeOf(x) + 20, 0) : ({ skill: t.skills, tongue: t.tongues, fun: t.fun })[key].length);
const NAMED = { about: 'me', work: 'work', works: 'works', study: 'study', extra: 'extra', skill: 'skill', tongue: 'tongue', fun: 'fun' };

// first and next are the frames of a sheet: .flow holds the running text, .aside the small parts beside it.
const pageFoot = t => `<p class="pn"><span>${esc(t.name)}</span><span>#PAGE#</span></p>`;
const LONG = {
  mt24: {
    side: ['skill', 'tongue', 'study', 'fun', 'extra'], end: true, title: x => `<h2 class="fr">${x}</h2>`, one: (j, k) => seriesPost(j, k), box: (title, body, i) => `<div class="sk" style="--p:var(--c${i});--b:var(--b${i});--e:var(--e${i})"><h2 class="fr">${title}</h2>${body}</div>`, hues: { skill: 2, tongue: 0, study: 1, fun: 3, extra: 4 },
    first: (d, t) => `<div class="in mt cv long" style="--ns:${nameSize(t.name)}px">${net()}${seal(d, t.name)}${f('name', t.name, 'p', 'mast fr')}${f('role', t.role, 'p', 'series') || '<p class="series"></p>'}<div data-f="reach">${waysBar(t)}</div><div class="flow"><div class="aside" style="width:${t.photo ? 193 : 218}px">${photo(d, t)}</div></div><div class="grad"></div>${pageFoot(t)}</div>`,
    next: (d, t) => `<div class="in mt cv long">${net()}<p class="again fr">${esc(t.name)}</p>${zellige()}<div class="flow"></div><div class="grad"></div>${pageFoot(t)}</div>`
  },
  stele: {
    rows: true, first: (d, t) => `<div class="in stele long">${steleTop(d, t)}<div class="flow"></div>${pageFoot(t)}</div>`,
    next: (d, t) => { const l = [...t.name.replace(PALE, '').normalize('NFC').toUpperCase()]; return `<div class="in stele long"><div class="top thin"><div class="cut flare" style="--n:${l.length};--c:${Math.min(24, 700 / l.length).toFixed(1)}px">${l.map(x => `<span>${esc(x.trim())}</span>`).join('')}</div></div><div class="flow"></div>${pageFoot(t)}</div>`; }
  },
  stoa: {
    side: ['skill', 'tongue', 'study', 'fun', 'extra'], end: true, column: true, box: (title, body) => part(title, body),
    first: (d, t, h) => `<div class="in stoa long"><div class="col aside">${photo(d, t)}${stoaReach(t, h)}</div><div class="main">${fitted(t, 74, 436)}${f('role', t.role, 'p', 'rl')}<div class="flow"></div>${pageFoot(t)}</div></div>`,
    next: (d, t) => `<div class="in stoa long on"><div class="shaft"></div><div class="main"><p class="again flare">${esc(t.name)}</p><div class="flow"></div>${pageFoot(t)}</div></div>`
  },
  fold: {
    rows: true, bare: true, one: (j, k) => postCard(j, true, k),
    first: (d, t) => `<div class="in fold long"><div class="top">${photo(d, t)}${fitted(t, 92, 529)}${f('role', t.role, 'p', 'rl')}${reachRow(t)}</div><div class="flow"></div>${pageFoot(t)}</div>`,
    next: (d, t) => `<div class="in fold long on"><div class="flow"></div>${pageFoot(t)}</div>`
  },
  frieze: {
    end: true, two: true, lead: () => true, box: (title, body) => part(title, body),
    first: (d, t) => `<div class="in frieze long">${fitted(t, 79, 730, true)}${f('role', t.role, 'p', 'rl')}${reachRow(t)}<div class="mid">${wave()}${photo(d, t)}</div><div style="--gap:${t.photo ? 67 : 30}px">${f('about', t.about, 'p', 'pr')}</div><div class="run"><div class="flow"></div><div class="flow"></div></div>${pageFoot(t)}<div class="foot">${wave()}</div></div>`,
    next: (d, t) => `<div class="in frieze long on">${wave()}<p class="again flare">${esc(t.name)}</p><div class="run"><div class="flow"></div><div class="flow"></div></div>${pageFoot(t)}<div class="foot">${wave()}</div></div>`
  },
  theatre: {
    side: ['tongue', 'study', 'fun', 'extra'], end: true, lead: t => t.about.length < 330, box: (title, body) => part(title, body),
    first: (d, t, h) => `<div class="in theatre long">${theatreTop(d, t.about.length < 330 ? t : { ...t, about: '' })}<div class="flow"><div class="aside">${part(h.reach, t.reach && `<div data-f="reach">${reach(t, 24.5).map(x => `<p>${x}</p>`).join('')}</div>`)}</div></div>${pageFoot(t)}</div>`,
    next: (d, t) => `<div class="in theatre long on">${arcs(d)}<p class="again flare">${esc(t.name)}</p><div class="flow"></div>${pageFoot(t)}</div>`
  }
};
const reachRow = t => t.reach ? `<p class="ct" data-f="reach">${reach(t).join('')}</p>` : '';
const arcs = d => { const c = coloursOf(d); return `<svg class="arcs" viewBox="0 0 100 100" aria-hidden="true">${[92, 74, 56, 38].map((r, i) => `<circle cx="100" cy="0" r="${r}" fill="${[c.main, c.deep, c.main, c.tint][i]}"/>`).join('')}</svg>`; };

function laid(d, t, h, k, peek) {
  const X = LONG[d.shape], sheets = [], low = e => e.getBoundingClientRect().bottom, has = key => key === 'work' ? t.jobs.length : key === 'works' ? t.works.length : key === 'study' || key === 'extra' ? t.proofs[key].length : t[{ about: 'about', skill: 'skills', tongue: 'tongues', fun: 'fun' }[key]];
  let cols = [], col = null; bench.innerHTML = '';
  const open = () => { const holder = document.createElement('div'); holder.className = 'pg'; holder.style.setProperty('--h', 1188); holder.innerHTML = X[sheets.length ? 'next' : 'first'](d, t, h); bench.append(holder); const s = holder.firstElementChild; s.style.setProperty('--k', k); sheets.push(s); cols = [...s.querySelectorAll('.flow')]; col = cols.shift(); };
  open(); const beside = new Set(), aside = sheets[0].querySelector('.aside'), room = () => X.column ? aside.scrollHeight <= aside.clientHeight + 1 : aside.offsetHeight <= col.clientHeight * .96;
  for (const key of X.side || []) { if (!has(key) || lengthOf(key, t) > (X.column ? 720 : 430)) continue; const n = aside.children.length; aside.insertAdjacentHTML('beforeend', X.box(h[NAMED[key]], inShort(key, t, X.hues), X.hues?.[key])); if (room()) beside.add(key); else while (aside.children.length > n) aside.lastElementChild.remove(); }
  if (aside && !aside.childElementCount) aside.remove();
  const rest = ['about', 'work', 'works', 'study', 'extra', 'skill', 'tongue', 'fun'].filter(key => has(key) && !beside.has(key) && !(key === 'about' && X.lead?.(t))), small = X.end ? rest.filter(key => ['study', 'extra', 'skill', 'tongue', 'fun'].includes(key) && lengthOf(key, t) < 430) : [], end = small.length > 1 ? small : [];
  const boxes = end.map(key => `<h2 class="${d.shape === 'mt24' ? 'fr' : 'hd'}">${h[NAMED[key]]}</h2>${inShort(key, t, X.hues)}`); if (boxes.length > 3) boxes.push(boxes.splice(2).join('')); const last = boxes.length ? `<div class="three" style="grid-template-columns:repeat(${boxes.length}, 1fr)">${boxes.map(box).join('')}</div>` : '';
  const html = rest.filter(key => !end.includes(key)).flatMap(key => { const items = itemsOf(key, d, t, X.one || (j => postCard(j))), title = h[NAMED[key]]; if (X.rows && !(X.one && /^works?$/.test(key))) return items.map((x, i) => `<div class="row${i ? '' : ' new'}"><h2 class="hd up">${i ? '' : title}</h2><div>${x}</div></div>`); return X.bare && key === 'work' ? items : [X.title ? X.title(title) : `<h2 class="hd">${title}</h2>`, ...items]; }).join('') + (X.two ? '' : last);
  const bag = document.createElement('template'); bag.innerHTML = html; let queue = [...bag.content.children];
  for (let guard = 0; queue.length && guard < 60 && !(peek && sheets.length > 1); guard++) {
    const bare = !col.children.length && guard && sheets.length > 1, had = queue.length; queue = fill(col, queue);
    if (bare && queue.length === had && !col.children.length) col.append(queue.shift()); // taller than a whole sheet: it stays
    if (queue.length) { if (cols.length) col = cols.shift(); else open(); }
  }
  if (peek && queue.length) return { sheets: [sheets[0].outerHTML.replace('#PAGE#', '')] }; let s = sheets.at(-1); if (X.two) { even(s); if (last) { const put = () => { s.querySelector('.run').insertAdjacentHTML('afterend', last); return s.querySelector('.three'); }, x = put(); if (s.scrollHeight > s.clientHeight + 1) { x.remove(); open(); s = sheets.at(-1); s.querySelector('.run').remove(); s.querySelector('.again').insertAdjacentHTML('afterend', last); } } }
  const flow = s.querySelector('.flow'), used = flow && !X.two ? (Math.max(0, ...[...flow.children].map(low)) - flow.getBoundingClientRect().top) / flow.clientHeight : .5;
  const n = sheets.length; return { sheets: sheets.map((x, i) => x.outerHTML.replace('#PAGE#', n > 1 ? `${i + 1} / ${n}` : '')), cost: n + (n > 1 && used < .2 ? .4 : 0) + (1 - k) * 2.2 };
}
// A post may end on the next sheet: what was done there follows without its heading.
function parted(e, fits) {
  if (e.tagName === 'P') return cut(e, fits); const list = e.querySelector('ul'); if (!list) return null; const li = [...list.children]; let n = li.length; while (n && !fits()) li[--n].remove(); if (!n || !fits()) { list.replaceChildren(...li); return null; }
  const rest = e.cloneNode(true); rest.classList.add('rest'); rest.classList.remove('new'); rest.querySelector('ul').replaceChildren(...li.slice(n)); rest.querySelectorAll('.jh').forEach(x => x.remove()); rest.querySelectorAll('.up').forEach(x => x.replaceChildren()); return rest;
}
// Puts into a column what fits and gives back what does not. A heading goes along with what follows it.
function fill(col, queue) {
  const low = e => e.getBoundingClientRect().bottom, end = col.getBoundingClientRect().top + col.clientHeight + .5; col.append(...queue); const i = queue.findIndex(e => low(e) > end); if (i < 0) return [];
  const over = queue[i], after = queue.slice(i + 1); after.forEach(e => e.remove()); const more = parted(over, () => low(over) <= end), back = [more || over];
  if (!more) { over.remove(); for (let e = col.lastElementChild; e?.tagName === 'H2'; e = col.lastElementChild) { e.remove(); back.unshift(e); } } return [...back, ...after];
}
// Two columns that end at about the same height on the last sheet.
function even(sheet) {
  const run = sheet.querySelector('.run'), [a, b] = run.children, had = a.childElementCount, items = [...a.children, ...b.children], tall = a.clientHeight; if (items[had]?.classList.contains('rest')) { items[had - 1].querySelector('ul').append(...items[had].querySelectorAll('li')); items.splice(had, 1); } // one post again
  const fits = h => { run.style.height = h + 'px'; const now = items.map(e => e.cloneNode(true)); a.replaceChildren(); b.replaceChildren(); return !fill(b, fill(a, now)).length; }; run.classList.add('free'); let lo = 20, hi = tall; if (!fits(hi)) return; while (hi - lo > 6) { const m = (lo + hi) / 2; if (fits(m)) hi = m; else lo = m; } fits(hi);
}
// Smaller letters are taken only where they save a sheet. The size found is kept while the text stays about as long.
const sizes = new Map();
function longCv(d, t, h) {
  const about = [d.id, d.shape, d.lang, !!t.photo, Math.round(JSON.stringify([t.jobs, t.works, t.proofs, t.skills, t.about]).length / 240)].join(), had = sizes.get(about); if (d.peek) return laid(d, t, h, had || .9, true).sheets; if (had) return laid(d, t, h, had).sheets; // peek: only the first sheet will be seen, as small as a stamp
  let best = null; for (const k of [1, .95, .9, .86, .83]) { const x = laid(d, t, h, k); if (!best || x.cost < best.cost) best = { ...x, k }; if (sizes.size > 60) sizes.clear(); } sizes.set(about, best.k); return best.sheets;
}

// ---------- A letter that needs a second sheet ----------
function longLetter(d, t, html) {
  const mine = d.shape === 'mt24', sheets = [], first = benched(html), bodyOfIt = first.querySelector('.lb'), end = document.createElement('div'); let on = false; end.className = 'close';
  const queue = [...bodyOfIt.children].flatMap(e => { if (e.classList.contains('tx')) { on = true; const ps = [...e.children], bye = ps.pop(); end.append(bye); return ps; } if (on) { end.append(e); return []; } return [e]; }); queue.push(end); // the greeting at the end is never parted from the name
  const flow = document.createElement('div'); flow.className = 'flow'; bodyOfIt.replaceChildren(flow); first.classList.add('long'); sheets.push(first); let left = fill(flow, queue);
  for (let guard = 0; left.length && guard < 20; guard++) {
    const holder = document.createElement('div'); holder.className = 'pg'; holder.style.setProperty('--h', 1188); holder.innerHTML = mine ? `<div class="in mt lt letter long on">${net()}<p class="again fr">${esc(t.name)}</p>${zellige()}<div class="lb"><div class="flow"></div></div><div class="grad"></div><div class="fine"></div></div>` : `<div class="in letter long on"><div class="lb"><p class="again flare">${esc(t.name)}</p><div class="flow"></div></div></div>`;
    bench.append(holder); sheets.push(holder.firstElementChild); const col = holder.querySelector('.flow'), n = left.length; left = fill(col, left); if (left.length === n && !col.children.length) col.append(left.shift());
  }
  return sheets.map(x => x.outerHTML);
}
