// The shapes of a page. Each takes the person's words and gives back one sheet, 840 px wide.
// main: fills. on: writing on main. text: writing on white. tint: quiet ground. lit: writing on deep.
const COLOURS = {
  sea:    { deep: '#0f2549', main: '#22e6d4', on: '#0f2549', text: '#0b7a73', tint: '#dffaf6', lit: '#22e6d4' },
  aegean: { deep: '#12307e', main: '#1f5fe3', on: '#ffffff', text: '#1f5fe3', tint: '#e4edfb', lit: '#9dbdff' },
  olive:  { deep: '#2f3a12', main: '#b5cc3c', on: '#2f3a12', text: '#5d6b14', tint: '#f1f5da', lit: '#b5cc3c' },
  clay:   { deep: '#4a1509', main: '#f07a48', on: '#4a1509', text: '#b2401a', tint: '#fdebe2', lit: '#ff9a70' },
  murex:  { deep: '#3a1145', main: '#a352ba', on: '#ffffff', text: '#7b2d8f', tint: '#f5e9f8', lit: '#e0b2ee' },
  honey:  { deep: '#3d2a00', main: '#f6bb2b', on: '#3d2a00', text: '#8a5e00', tint: '#fdf3d7', lit: '#f6bb2b' }
};
// The colours of the MT24 Learning shape. bar: the bands. gold: writing on them. c: the five colours that take turns. tiles: the strip of tiles.
const HUES = {
  indigo:  { bar: '#232f9c', gold: '#f3c55c', rim: '#e0a526', paper: '#f7f4ea', net: '#efe9d9', c: ['#2a3cb4', '#17734f', '#b8451f', '#7a3a86', '#9c6206'], tiles: ['#e0a526', '#2f9a6b', '#d65f38', '#f1ead0'] },
  sea:     { bar: '#0f2549', gold: '#22e6d4', rim: '#22c9ba', paper: '#f5fbfb', net: '#e2f0f0', c: ['#0b7069', '#1f55cf', '#b2401a', '#6f2c86', '#31528c'], tiles: ['#22e6d4', '#1f5fe3', '#f7fdfd', '#8fc2ff'] },
  emerald: { bar: '#0b5946', gold: '#f4cd6a', rim: '#d9a32b', paper: '#f6f6ec', net: '#e8ead9', c: ['#0b6b52', '#2b4fae', '#a84a16', '#86406f', '#75600a'], tiles: ['#d9a32b', '#4d7fdc', '#d9673a', '#eef0d8'] },
  garnet:  { bar: '#7a1833', gold: '#f6cd72', rim: '#dda42e', paper: '#faf5ee', net: '#f1e6db', c: ['#8f1d3e', '#1f6a5a', '#a54d14', '#34528f', '#76590a'], tiles: ['#dda42e', '#4aa08a', '#d8607a', '#f5e7d4'] },
  saffron: { bar: '#94470a', gold: '#ffe08a', rim: '#f0a81c', paper: '#fdf8ea', net: '#f4ebd2', c: ['#a04d08', '#1f6b57', '#9c2f2f', '#3b4a9c', '#75600a'], tiles: ['#f0a81c', '#3a9c82', '#fff3d0', '#d95438'] },
  plum:    { bar: '#4a2064', gold: '#f3b9e0', rim: '#d98ac4', paper: '#faf6fb', net: '#efe6f1', c: ['#6a2f8f', '#1b6f74', '#b0375b', '#3347a8', '#82560c'], tiles: ['#d98ac4', '#5bb0b5', '#f0c35c', '#f3e6f5'] }
};
const hueOf = d => HUES[d.hue] || HUES.indigo;
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const coloursOf = d => { if (d.shape !== 'mt24') return COLOURS[d.colour] || COLOURS.sea; const h = hueOf(d); return { deep: '#171a2e', main: h.c[0], on: '#ffffff', text: h.bar, tint: mix(h.c[0], '#ffffff', .89), lit: h.gold }; };
const paint = d => { const c = coloursOf(d), h = hueOf(d); return `--deep:${c.deep};--main:${c.main};--on:${c.on};--text:${c.text};--tint:${c.tint};--lit:${c.lit}` + (d.shape === 'mt24' ? `;--bar:${h.bar};--gold:${h.gold};--rim:${h.rim};--ground:${h.paper};--net:${h.net};--base:${mix(h.bar, '#000000', .3)};--glint:${mix(h.bar, '#ffffff', .52)};${h.c.map((x, i) => `--c${i}:${x};--b${i}:${mix(x, '#ffffff', .885)};--e${i}:${mix(x, h.paper, .62)}`).join(';')};${h.tiles.map((x, i) => `--t${i}:${x}`).join(';')}` : ''); };
const HEAD = {
  en: { work: 'Experience', works: 'Projects', study: 'Education', skill: 'Skills', tongue: 'Languages', extra: 'Certificates', fun: 'Interests', me: 'Profile', reach: 'Contact' },
  fr: { work: 'Expérience', works: 'Projets', study: 'Formation', skill: 'Compétences', tongue: 'Langues', extra: 'Certificats', fun: 'Centres d’intérêt', me: 'Profil', reach: 'Contact' }
};

// t.photo is a picture; true stands for the plain figure that keeps its place while one is chosen.
const photo = (d, t) => {
  if (!t.photo) return ''; if (t.photo !== true) return `<img class="ph" alt="" src="${t.photo}">`; const c = coloursOf(d);
  return `<svg class="ph ghost" viewBox="0 0 100 118" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${c.tint}" d="M0 0h100v118H0z"/><circle cx="50" cy="46" r="20" fill="${c.main}"/><path fill="${c.main}" d="M12 118c1-29 16-43 38-43s37 14 38 43z"/></svg>`;
};
const did = (j, i) => split(j.did).length ? `<ul data-f="did${i}" class="${ghost(j.did)}">${split(j.did).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const joined = (...x) => x.filter(Boolean).join(', ');
// Two dates break between them, never inside one.
const twoDates = (key, text, cls = '') => { const p = text ? text.split(/(?<= [–—-]) /) : []; return p.length > 1 && !pale(text) ? `<span data-f="${key}" class="${cls}">${p.map(x => `<span class="nb">${esc(x)}</span>`).join(' ')}</span>` : f(key, text, 'span', cls); };
const postCard = (j, panel, k = 0) => `<div class="jb ${k % 2 ? 'ev' : 'od'}">${panel ? `<div class="pan flare up">${twoDates('when' + j.at, j.when)}</div>` : ''}<div class="jh">${f('post' + j.at, j.post, 'b')}<i>${joined(f('place' + j.at, j.place.replace(/[.,;]+$/, '')), !panel && f('when' + j.at, j.when, 'span', 'nb'))}</i></div>${did(j, j.at)}</div>`;
const jobs = (list, panel, from = 0) => list.map((j, k) => postCard(j, panel, k + from)).join('');
// A line such as "Software : Excel, Word" is a small heading and what belongs to it.
const skillTag = s => { const m = /^([^:]{3,60}?)\s*:\s+(\S.*)$/.exec(s); return m ? [m[1], m[2]] : ['', s]; };
const skillText = s => { const [a, b] = skillTag(s); return a ? `<span class="wh">${esc(a)}</span> ${esc(b)}` : esc(s); };
const skillLines = t => t.skills ? `<div data-f="skills" class="${ghost(t.skills)}">${split(t.skills).map(s => `<p>${skillText(s)}</p>`).join('')}</div>` : '';
// ---------- The ways to reach someone: a small sign, then the shortest form of the address ----------
const SIGNS = {
  pin: '<path d="M12 21c4-5 7-8 7-11.500a7 7 0 0 0-14 0c0 3.500 3 6.500 7 11.500z"/><circle cx="12" cy="9.500" r="2.400"/>', mail: '<path d="M3 6h18v12.500H3zM3.500 7l8.500 6.500L20.500 7"/>', phone: '<path d="M7 3.500l2.800 4.700-2 2.100c1.100 2.500 3.200 4.700 5.900 5.900l2.100-2 4.700 2.800-1.600 3.500C11 20.500 3.500 13 3.500 5.100z"/>',
  born: '<path d="M4.500 20v-7h15v7M4.500 16.500c2.500 1.800 5 0 7.500 0s5 1.800 7.500 0M2.500 20h19M12 13V9.500M12 6.500v-1"/>', work: '<path d="M3 8h18v11.500H3zM9 8V4.500h6V8M3 13h18"/>', code: '<path d="M7.500 7l-5 5 5 5M16.500 7l5 5-5 5M13.700 5l-3.400 14"/>', id: '<path d="M3 5h18v14H3zM6 16c.6-2 4.900-2 5.500 0M14.500 10H18M14.500 14H18"/><circle cx="8.700" cy="10.300" r="1.900"/>',
  book: '<path d="M12 7C9.500 5 6 5 3 6v12.500c3-1 6.500-1 9 1 2.500-2 6-2 9-1V6c-3-1-6.500-1-9 1zM12 7v12"/>', archive: '<path d="M3 4.500h18v5H3zM5 9.500V20h14V9.500M10 13.500h4"/>', camera: '<path d="M3 7.500h4.200L9 4.500h6l1.800 3H21v12H3z"/><circle cx="12" cy="13" r="3.500"/>', play: '<path d="M3 5h18v14H3zM10 9l5 3-5 3z"/>', talk: '<path d="M3.500 5h17v11.500H11l-5 4v-4H3.500z"/>',
  brush: '<path d="M14.500 3.500l6 6L11 19H5v-6zM12 6l6 6"/>', note: '<path d="M9 17.500V6l10-2.500V15"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15" r="2.500"/>', pen: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.700 2.600 4 5.600 4 9s-1.300 6.400-4 9c-2.700-2.600-4-5.600-4-9s1.300-6.400 4-9z"/>'
};
const glyph = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${SIGNS[n]}</svg>`;
// Known places: [address, name, sign, where the person's own name stands in it].
const PLACES = [['linkedin.com', 'LinkedIn', 'work', /^\/(?:in|company|school|pub)\/([^/]+)/], ['github.com', 'GitHub', 'code', /^\/([^/]+(?:\/[^/]+)?)/], ['gitlab.com', 'GitLab', 'code'], ['kaggle.com', 'Kaggle', 'code'], ['huggingface.co', 'Hugging Face', 'code'], ['stackoverflow.com', 'Stack Overflow', 'code', /^\/users\/\d+\/([^/]+)/], ['orcid.org', 'ORCID', 'id'], ['scholar.google', 'Google Scholar', 'book', /^$/], ['researchgate.net', 'ResearchGate', 'book', /^\/profile\/([^/]+)/], ['academia.edu', 'Academia', 'book'], ['zenodo.org', 'Zenodo', 'archive', /^\/(?:communities|records?)\/([^/]+)/], ['osf.io', 'OSF', 'archive'],
  ['youtube.com', 'YouTube', 'play', /^\/(?:c\/|channel\/|user\/)?@?([^/]+)/], ['vimeo.com', 'Vimeo', 'play'], ['instagram.com', 'Instagram', 'camera'], ['facebook.com', 'Facebook', 'talk', /^\/(?!profile\.php)([^/]+)/], ['x.com', 'X', 'talk'], ['twitter.com', 'X', 'talk'], ['threads.net', 'Threads', 'talk'], ['threads.com', 'Threads', 'talk'], ['bsky.app', 'Bluesky', 'talk', /^\/profile\/([^/]+)/], ['t.me', 'Telegram', 'talk'], ['wa.me', 'WhatsApp', 'phone'], ['tiktok.com', 'TikTok', 'note'], ['soundcloud.com', 'SoundCloud', 'note'], ['behance.net', 'Behance', 'brush'], ['dribbble.com', 'Dribbble', 'brush'], ['medium.com', 'Medium', 'pen'], ['malt.fr', 'Malt', 'work', /^\/profile\/([^/]+)/]];
function linkOf(line) {
  const s = line.trim(); let u; try { u = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : 'https://' + s); } catch { return { icon: 'globe', text: s }; } if (!/^https?:$/.test(u.protocol) || !/\.[a-z]{2,}$/i.test(u.hostname)) return { icon: 'globe', text: s };
  const host = u.hostname.replace(/^www\./, ''), known = PLACES.find(p => host === p[0] || host.endsWith('.' + p[0]) || p[0] === 'scholar.google' && host.startsWith(p[0])); let path = u.pathname; try { path = decodeURIComponent(path); } catch {} path = path.replace(/\/+$/, '');
  const own = known && (known[3] || /^\/@?([^/]+)/).exec(path)?.[1]?.replace(/^@/, ''); if (!known || own) u.search = u.hash = ''; // what follows the ? only tells where it was copied
  return known ? { icon: known[2], name: known[1], text: own || '', href: u.href } : { icon: 'globe', text: host + path, href: u.href };
}
const wayText = x => [x.name, x.text.replace(PALE, '')].filter(Boolean).join(' ');
const waysOf = (p, born) => [p.town?.trim() && { icon: 'pin', text: p.town.trim() }, p.mail?.trim() && { icon: 'mail', text: p.mail.trim(), href: 'mailto:' + p.mail.trim() }, p.phone?.trim() && { icon: 'phone', text: p.phone.trim(), href: 'tel:' + p.phone.replace(/[^\d+]/g, '') }, ...split(p.link || '').map(linkOf), born && { icon: 'born', text: born.split('-').reverse().join('/') }].filter(Boolean);
const wayWidth = x => broad(wayText(x)) / .55 + 2.8;
// In a narrow column (most: the letters that fit) a long address is set smaller, down to a point, before it breaks.
const way = (x, most = 99, plain) => { const n = wayWidth(x), tag = x.href ? `a href="${esc(x.href)}"` : 'span'; return `<${tag} class="way${ghost(x.text)}"${n > most ? ` style="font-size:${Math.max(.66, most / n).toFixed(2)}em${most / n < .66 ? ';white-space:normal' : ''}"` : ''}>${plain ? '' : glyph(x.icon)}${esc(wayText(x))}</${tag.split(' ')[0]}>`; };
const reach = (t, most, plain) => t.ways.map(x => way(x, most, plain));
const inARow = (key, text, tie = '; ') => text ? `<p data-f="${key}" class="${ghost(text)}">${split(text).map(esc).join(tie)}</p>` : '';
// Diplomas and certificates: what it is stands out, and its dates stay on one line.
const degrees = (key, t) => !t[key] || pale(t[key]) ? lines(key, t[key]) : `<div data-f="${key}" class="dg">${t.proofs[key].map(x => `<p>${[x.what && `<span class="wh">${esc(x.what)}</span>`, esc(x.where), x.when && `<span class="nb">${esc(x.when)}</span>`].filter(Boolean).join(', ')}</p>`).join('')}</div>`;
let waves = 0;
const wave = () => { const id = 'w' + waves++; return `<svg class="wave" viewBox="0 0 210 15" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><path id="${id}" fill="currentColor" d="M0 15C0 6 4 2.2 9 2.2c4 0 5.6 2.6 5.6 5 0 2.6-1.9 4.1-3.9 4.1-1.7 0-2.9-1.1-2.9-2.500 0-1 .7-1.800 1.700-1.800-1.900-1.300-4.300.2-4.300 2.900 0 3 2.700 5.100 9.800 5.100z"/></defs>${repeated(id, 14, 15, 'x')}</svg>`; };
const row = (title, body) => body ? `<div class="row"><h2 class="hd">${title}</h2>${body}</div>` : '';
const box = body => body ? `<div>${body}</div>` : '';

// How wide a word is in the letters of the names, in ems.
const broad = w => [...w.normalize('NFD')].reduce((n, c) => n + (/\p{M}/u.test(c) ? 0 : /[mwMW]/.test(c) ? .93 : /[iljIJ’'. ]/.test(c) ? .3 : /\p{Lu}/u.test(c) ? .72 : /[ftrcs-]/.test(c) ? .45 : /\d/.test(c) ? .62 : .58), 0);
// The longest word decides the size of a name, so that it never runs into the drawing beside it.
const fitted = (t, base, room, whole) => `<p data-f="name" class="nm flare${ghost(t.name)}" style="font-size:${Math.min(base, room / Math.max(3.2, ...(whole ? [t.name] : t.name.split(/\s+/)).map(broad))).toFixed(1)}px">${esc(t.name)}</p>`;

const steleTop = (d, t) => {
    const words = t.name.replace(PALE, '').normalize('NFC').toUpperCase().split(/\s+/).filter(Boolean).map(w => [...w]), n = Math.max(8, ...words.map(w => w.length)), c = Math.min(7.9, (t.photo ? 68 : 88) / n) * 8.4;
    const cut = words.map(w => Array.from({ length: n }, (_, i) => `<span>${esc(w[i] || '')}</span>`).join('')).join('');
    return `<div class="top">${photo(d, t)}<div data-f="name" class="cut flare${ghost(t.name)}" style="--n:${n};--c:${c.toFixed(2)}px">${cut}</div>${f('role', t.role, 'p', 'rl')}<p class="ct" data-f="reach">${reach(t).join('')}</p></div>`;
};
const stoaReach = (t, h) => part(h.reach, t.reach && `<div data-f="reach">${reach(t, 21.5).map(x => `<p>${x}</p>`).join('')}</div>`);
const CV = {
  stele: (d, t, h) => `${steleTop(d, t)}
    ${row(h.me, f('about', t.about, 'p', 'pr'))}${row(h.work, box(jobs(t.jobs)))}${row(h.works, box(jobs(t.works)))}${row(h.study, degrees('study', t))}${row(h.skill, t.skills && `<div data-f="skills" class="cols${ghost(t.skills)}">${split(t.skills).map(s => `<span${skillTag(s)[0] ? ' style="grid-column:1/-1"' : ''}>${skillText(s)}</span>`).join('')}</div>`)}${row(h.extra, degrees('extra', t))}${row(h.tongue, inARow('tongues', t.tongues))}${row(h.fun, inARow('fun', t.fun, ', '))}<p class="pn one">${esc(t.name)}</p>`, // the large name is cut into letters: other programs read this one
  stoa: (d, t, h) => `<div class="col">${photo(d, t)}${stoaReach(t, h)}${part(h.skill, skillLines(t))}${part(h.tongue, lines('tongues', t.tongues))}${part(h.study, degrees('study', t))}${part(h.extra, degrees('extra', t))}${part(h.fun, inARow('fun', t.fun, ', '))}</div>
    <div class="main">${fitted(t, 74, 436)}${f('role', t.role, 'p', 'rl')}${f('about', t.about, 'p', 'pr')}${part(h.work, jobs(t.jobs))}${part(h.works, jobs(t.works))}</div>`,
  fold: (d, t, h) => `<div class="top">${photo(d, t)}${fitted(t, 92, 529)}${f('role', t.role, 'p', 'rl')}${f('about', t.about, 'p', 'pr')}</div><div>${jobs(t.jobs, true)}${t.works.length ? `<h2 class="hd mid">${h.works}</h2>${jobs(t.works, true)}` : ''}</div>
    <div class="last">${[part(h.study, degrees('study', t)) + part(h.extra, degrees('extra', t)), part(h.skill, skillLines(t)), part(h.tongue, lines('tongues', t.tongues)) + part(h.fun, inARow('fun', t.fun, ', '))].map(box).join('')}<div style="grid-column:1/-1">${part(h.reach, t.reach && `<p data-f="reach" style="display:flex;gap:0 25px;flex-wrap:wrap">${reach(t).join('')}</p>`)}</div></div>`,
  frieze: (d, t, h) => `${fitted(t, 79, 730, true)}${f('role', t.role, 'p', 'rl')}<div class="mid">${wave()}${photo(d, t)}</div><div style="--gap:${t.photo ? 67 : 34}px">${f('about', t.about, 'p', 'pr')}</div><div class="two">${jobs(t.jobs)}${[part(h.works, jobs(t.works)), part(h.study, degrees('study', t)), part(h.extra, degrees('extra', t))].filter(Boolean).map(x => `<div class="jb">${x}</div>`).join('')}</div>
    <div class="three">${[part(h.skill, skillLines(t)), part(h.tongue, lines('tongues', t.tongues)) + part(h.fun, inARow('fun', t.fun, ', ')), part(h.reach, t.reach && `<div data-f="reach">${reach(t, 30).map(x => `<p>${x}</p>`).join('')}</div>`)].map(box).join('')}</div><div class="foot">${wave()}</div>`,
  theatre: (d, t, h) => { const more = split(t.skills), rest = more.slice(5).concat(more.slice(0, 5).filter(s => skillTag(s)[0])); return `${theatreTop(d, t)}
    <div class="body"><div>${part(h.work, jobs(t.jobs))}${part(h.works, jobs(t.works))}</div><div class="side">${part(h.study, degrees('study', t))}${part(h.extra, degrees('extra', t))}${part(h.skill, rest.map(x => `<p>${skillText(x)}</p>`).join(''))}${part(h.tongue, lines('tongues', t.tongues))}${part(h.fun, inARow('fun', t.fun, ', '))}${part(h.reach, t.reach && `<div data-f="reach">${reach(t, 24.5).map(x => `<p>${x}</p>`).join('')}</div>`)}</div></div>`; }
};
function theatreTop(d, t) {
    const c = coloursOf(d), all = split(t.skills).map(s => skillTag(s)[0] || s).filter(s => s.length < 46), s = all.slice(0, 5), r0 = 34, step = Math.min(13, 62 / Math.max(4, s.length)), id = 't' + waves++;
    const ring = s.map((x, i) => { const r = r0 + step * i, m = r + step / 2 - 1.2, room = m * 1.25; return `<path d="M100 ${r}A${r} ${r} 0 0 1 ${100 - r} 0H${100 - r - step + 1.3}A${r + step - 1.3} ${r + step - 1.3} 0 0 0 100 ${r + step - 1.3}z" fill="${[c.main, c.deep][i % 2]}"/><path id="${id}s${i}" d="M${100 - m} 0A${m} ${m} 0 0 0 100 ${m}" fill="none"/><text fill="${[c.on, '#fff'][i % 2]}" text-anchor="middle" style="font-size:${Math.min(3.3, room / x.length / .56).toFixed(2)}px"><textPath href="#${id}s${i}" startOffset="50%">${esc(x)}</textPath></text>`; }).reverse().join('');
    return `<svg class="seats${ghost(t.skills)}" viewBox="0 0 100 100" data-f="skills"><path d="M100 32.5A32.5 32.5 0 0 1 67.5 0H100z" fill="${c.tint}"/>${ring}</svg>${photo(d, t)}<div class="top">${fitted(t, 60, 270)}${f('role', t.role, 'p', 'rl')}${f('about', t.about, 'p', 'pr')}</div>`;
}
const cvSheet = (d, t) => d.shape === 'mt24' ? SERIES.cv(d, t, HEAD[d.lang]) : `<div class="in ${d.shape}">${CV[d.shape](d, t, HEAD[d.lang])}</div>`;

// ---------- The letter ----------
const daysOf = { en: (d, us) => d.toLocaleDateString(us ? 'en-US' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), fr: d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ') };
function letterSheet(d, t, w, when) {
  const type = LETTERS[d.type][d.lang], c = coloursOf(d), us = d.to === 'us', fr = d.lang === 'fr', mine = d.shape === 'mt24', who = w.reader && !pale(w.reader) ? w.reader.trim() : '';
  const hello = fr ? (who || 'Madame, Monsieur') + ',' : `Dear ${who || (us ? 'Hiring Manager' : LETTERS[d.type].group === 'work' ? 'Hiring Team' : 'Sir or Madam')},`;
  const bye = fr ? `Je vous prie d’agréer, ${who || 'Madame, Monsieur'}, l’expression de mes salutations distinguées.` : us ? 'Sincerely,' : who ? 'Yours sincerely,' : 'Yours faithfully,';
  let head = {
    theatre: `<svg style="position:absolute;inset:0 0 auto auto;width:252px" viewBox="0 0 100 100" aria-hidden="true">${[92, 74, 56, 38].map((r, i) => `<circle cx="100" cy="0" r="${r}" fill="${[c.main, c.deep, c.main, c.tint][i]}"/>`).join('')}</svg>`,
    stele: `<div style="position:absolute;inset:0 0 auto;height:59px;background:${c.deep}"></div>`, stoa: `<div style="position:absolute;inset:0 auto 0 0;width:42px;background:repeating-linear-gradient(90deg,${c.deep} 0 10px,${c.main} 10px 12.6px)"></div>`,
    fold: `<svg style="position:absolute;inset:0 auto auto 0;width:185px" viewBox="0 0 44 40" aria-hidden="true"><path fill="${c.main}" d="M6 0h22l8 20H14z"/><path fill="${c.deep}" d="M14 20h22l-8 20H6z"/></svg>`,
    frieze: `<div class="frieze" style="position:absolute;inset:0 0 auto">${wave()}</div>`
  }[d.shape];
  if (mine) head = `${net()}${seal(d, t.name)}<p class="mast fr${ghost(t.name)}">${esc(t.name)}</p><p class="series${ghost(t.role)}">${esc(t.role)}</p>${waysBar(t)}`;
  const top = mine ? 0 : { fold: 210, theatre: fr ? 193 : us ? 101 : 252, stoa: 76 }[d.shape] || 109;
  const me = `<div data-f="name"><p class="who flare${ghost(t.name)}">${esc(t.name)}</p>${t.role ? `<p class="${ghost(t.role)}">${esc(t.role)}</p>` : ''}${reach(t, 99, true).map(x => `<p>${x}</p>`).join('')}</div>`;
  const them = `<div data-f="house" class="${ghost(w.house)}">${split(w.house).map(x => `<p>${esc(x)}</p>`).join('')}</div>`;
  const say = ps => ps.map(p => { const s = p.map(([k, x]) => k ? f(k, x) : esc(x)).filter(Boolean).join(' '); return s && `<p>${s}</p>`; }).join('');
  return `<div class="in letter ${mine ? 'mt lt ' : ''}${us ? 'block' : fr ? '' : 'swap'}" style="--ns:${nameSize(t.name)}px">${head}<div class="lb"${mine ? '' : ` style="padding-block-start:${top}px"`}>
    <div class="adr">${me}${them}</div><p data-f="town">${fr ? (w.town ? `${f('town', w.town)}, le ` : 'Le ') : ''}${daysOf[d.lang](when, us)}</p><p class="sb">${fr ? 'Objet : ' : ''}${esc(type.subject(w))}</p>
    <div class="tx"><p data-f="reader">${esc(hello)}</p>${say(type.body(w))}<p>${esc(bye)}</p></div>${t.sign ? `<svg class="sg" viewBox="${t.sign.box}" aria-hidden="true"><path fill="none" stroke="#1a2a86" stroke-width="${t.sign.pen}" stroke-linecap="round" stroke-linejoin="round" d="${t.sign.path}"/></svg>` : '<div class="nosign"></div>'}<p class="${ghost(t.name)}">${esc(t.name)}</p>${w.with ? `<p class="with">${fr ? 'PJ : ' : us ? 'Enclosure: ' : 'Enclosed: '}${f('with', w.with)}</p>` : ''}</div>${mine ? '<div class="grad"></div><div class="fine"></div>' : ''}</div>`;
}

// ---------- The other paper: Pinax ----------
const PAPERS = {
  en: { method: 'Methods', result: 'What it means', no: 'Common misreading', ok: 'Checked', abs: 'Abstract', high: 'Highlights', ref: 'References', mis: 'Common Misreadings, Checked', lq: '“', rq: '”', issue: 'In this issue', can: 'Now I Can', avoid: 'Mistakes Avoided', project: 'Project', next: 'Next issue', mark: n => `Each mark is 1%. ${n} of them open in two.`, page: (a, b) => `${a} / ${b}` },
  fr: { method: 'Méthode', result: 'Ce que cela veut dire', no: 'Idée reçue', ok: 'Vérifié', abs: 'Résumé', high: 'Points forts', ref: 'Références', mis: 'Idées reçues, vérifiées', lq: '« ', rq: ' »', issue: 'Dans ce numéro', can: 'Je sais maintenant', avoid: 'Erreurs évitées', project: 'Projet', next: 'Prochain numéro', mark: n => `Chaque trait est 1 %. ${n} d’entre eux s’ouvrent en deux.`, page: (a, b) => `${a} / ${b}` }
};
const hundred = (n, a, b) => `<svg class="marks" viewBox="0 0 100 100" fill="none" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => { const x = i % 10 * 10 + 5, y = (i / 10 | 0) * 10 + 5, two = Math.floor((i + 1) * n / 100) > Math.floor(i * n / 100); return `<path stroke="${two ? a : b}" d="${two ? `M${x - 2.6} ${y - 3.1}L${x} ${y + 2.6}L${x + 2.6} ${y - 3.1}` : `M${x} ${y - 3.1}V${y + 2.6}`}"/>`; }).join('')}</svg>`;
const byline = w => `<p class="by">${f('author', w.author)}${w.orcid ? `<br><span data-f="orcid" class="${ghost(w.orcid)}">ORCID ${esc(w.orcid)}</span>` : ''}</p>`;
function pinax(d, w, lib, most = 2) {
  const c = coloursOf(d), fr = d.lang === 'fr', L = PAPERS[d.lang], n = /%/.test(w.num) ? Math.round(amount(w.num)) : 0, k = w.checks.find(x => x.belief || x.truth), figs = w.figs.slice(0, most);
  const texts = `${box(part(L.abs, w.abstract && `<p data-f="abstract" class="${ghost(w.abstract)}">${rich(w.abstract, lib, fr)}</p>`))}${box(part(L.method, w.method && `<p data-f="method" class="${ghost(w.method)}">${rich(w.method, lib, fr)}</p>${w.eq ? `<div data-f="eq" class="eq${ghost(w.eq)}">${equation(w.eq.replace(PALE, ''), true)}</div>` : ''}`))}`, wrong = k ? `<div class="mis" data-f="c${w.checks.indexOf(k)}"><div><h2 class="hd">${L.no}</h2><s class="${ghost(k.belief)}">${esc(k.belief)}</s></div><div><h2 class="hd">${L.ok}</h2><p class="${ghost(k.truth)}">${rich(k.truth, lib, fr)}</p></div></div>` : '', refs = lib.short(); // the list comes after the texts, which decide its order
  return `<div class="in sum" style="--ts:${w.title.length < 24 ? 74 : w.title.length < 48 ? 55 : 44}px"><div class="top"><div>${f('title', w.title, 'p', 'nm flare')}${byline(w)}</div><div>${n > 0 && n <= 100 ? `<div class="${ghost(w.num)}">${hundred(n, c.lit, 'rgb(255 255 255 / .55)')}<p class="cap">${L.mark(n)}</p></div>` : ''}</div></div>
    ${w.num || w.found ? `<div class="big">${f('num', w.num, 'strong', 'flare')}${f('found', w.found, 'p')}</div>` : ''}<div class="txt">${texts}
    ${figs.length ? `<div class="bars">${figures(figs, PICS, { ...DRESS.other(c), fr })}</div>` : ''}${wrong}</div>
    <div class="ref"><p data-f="refs" class="${ghost(w.refs)}">${refs.slice(0, 5).join(' · ')}</p></div></div>`;
}
