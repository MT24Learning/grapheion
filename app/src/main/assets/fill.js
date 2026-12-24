// Filling a document: one screen for each step, one box for each piece of information, and a wheel wherever there is something to choose.

// ---------- What can be chosen instead of written: English, French ----------
const TONGUES = [['Arabic', 'Arabe'], ['French', 'Français'], ['English', 'Anglais'], ['Amazigh', 'Amazighe'], ['Spanish', 'Espagnol'], ['German', 'Allemand'], ['Italian', 'Italien'], ['Portuguese', 'Portugais'], ['Dutch', 'Néerlandais'], ['Turkish', 'Turc'], ['Chinese', 'Chinois'], ['Japanese', 'Japonais'], ['Korean', 'Coréen'], ['Russian', 'Russe'], ['Ukrainian', 'Ukrainien'], ['Polish', 'Polonais'], ['Romanian', 'Roumain'], ['Greek', 'Grec'], ['Swedish', 'Suédois'], ['Hindi', 'Hindi'], ['Persian', 'Persan'], ['Hebrew', 'Hébreu'], ['Sign language', 'Langue des signes']];
const LEVELS = [['Native', 'Langue maternelle', /matern|native|mother/i], ['Proficient (C2)', 'Bilingue (C2)', /bilingu|proficien|ma[iî]tris/i], ['Fluent (C1)', 'Courant (C1)', /coura|fluent/i], ['Upper intermediate (B2)', 'Avancé (B2)', /avanc|upper|advanced/i], ['Intermediate (B1)', 'Intermédiaire (B1)', /interm/i], ['Elementary (A2)', 'Élémentaire (A2)', /[ée]l[ée]ment|scolaire|basic/i], ['Beginner (A1)', 'Débutant (A1)', /d[ée]but|beginner|notions/i]];
const SKILLS = [['Excel', 'Excel'], ['Word', 'Word'], ['Teamwork', 'Travail en équipe'], ['Organisation', 'Organisation'], ['Communication', 'Communication'], ['Customer service', 'Service client'], ['Time management', 'Gestion du temps'], ['Data entry', 'Saisie de données'], ['Problem solving', 'Résolution de problèmes'], ['Stock management', 'Gestion de stock'], ['Accounting', 'Comptabilité'], ['Cash handling', 'Tenue de caisse'], ['Social media', 'Réseaux sociaux'], ['Driving licence (B)', 'Permis B']];
const FUNS = [['Reading', 'Lecture'], ['Football', 'Football'], ['Travel', 'Voyages'], ['Cooking', 'Cuisine'], ['Music', 'Musique'], ['Photography', 'Photographie'], ['Hiking', 'Randonnée'], ['Swimming', 'Natation'], ['Chess', 'Échecs'], ['Drawing', 'Dessin'], ['Volunteering', 'Bénévolat'], ['Gardening', 'Jardinage']];
const JOINED = [['CV', 'CV'], ['Copy of my diploma', 'Copie de mon diplôme'], ['Transcript', 'Relevé de notes'], ['Letter of recommendation', 'Lettre de recommandation'], ['Copy of my identity card', 'Copie de ma carte d’identité'], ['Research proposal', 'Projet de recherche']];
const OPTIONS = {
  kind: [['annual leave', 'un congé annuel'], ['sick leave', 'un congé de maladie'], ['maternity leave', 'un congé de maternité'], ['paternity leave', 'un congé de paternité'], ['unpaid leave', 'un congé sans solde'], ['leave for a family event', 'un congé pour un évènement familial']],
  use: [['an administrative file', 'un dossier administratif'], ['a bank file', 'un dossier bancaire'], ['a visa application', 'une demande de visa'], ['a rental file', 'un dossier de location'], ['a university application', 'une inscription à l’université'], ['a new job', 'un nouvel emploi']],
  doc: [['a copy of my diploma', 'une copie de mon diplôme'], ['my transcript', 'mon relevé de notes'], ['a certificate of enrolment', 'un certificat de scolarité'], ['a birth certificate', 'un acte de naissance'], ['a certificate of residence', 'un certificat de résidence'], ['a salary certificate', 'une attestation de salaire']]
};
const GREETED = { en: ['Mr', 'Ms', 'Dr', 'Professor'], fr: ['Monsieur', 'Madame', 'Docteur', 'Professeur'] };
// Whole sentences to tap. They claim nothing that only the person can know.
const PHRASES = {
  about: [['I learn fast and adapt easily.', 'J’apprends vite et je m’adapte facilement.'], ['At ease in a team and on my own.', 'À l’aise en équipe comme en autonomie.'], ['I am looking for a steady post where I can grow.', 'Je cherche un poste stable où progresser.'], ['Available immediately.', 'Disponible immédiatement.']],
  ask: [['I am available for an interview on the day that suits you.', 'Je suis disponible pour un entretien à la date qui vous convient.'], ['I could come for a trial day.', 'Je peux venir pour une journée d’essai.'], ['I will call you next week to ask whether we can talk.', 'Je vous appellerai la semaine prochaine pour savoir si un échange est possible.']],
  'supervisor.ask': [['Would you give me twenty minutes to discuss the attached proposal?', 'Accepteriez-vous un échange de vingt minutes au sujet du projet joint ?'], ['I can adapt to your calendar.', 'Je m’adapterai à votre calendrier.']],
  'other.ask': [['Please let me have your answer in writing.', 'Je vous remercie de me répondre par écrit.'], ['I would be grateful for an answer before the end of the month.', 'Une réponse avant la fin du mois me serait très utile.']],
  'other.open': [['I would like to ask you to ', 'Je vous prie de bien vouloir ']],
  cover: [['My current files will be finished before I leave.', 'Mes dossiers en cours seront terminés avant mon départ.'], ['A colleague will take over while I am away.', 'La relève sera assurée pendant mon absence.']],
  hand: [['I will finish my current files and hand over the rest to the person you choose.', 'Je terminerai les dossiers en cours et je transmettrai le reste à la personne que vous désignerez.']],
  thanks: [['Thank you for the trust you have placed in me.', 'Je vous remercie de la confiance que vous m’avez accordée.'], ['I will keep a very good memory of these years.', 'Je garderai un très bon souvenir de ces années.']]
};
const DATED = { since: 'day', by: 'day', from: 'day', to: 'day', last: 'day', dates: 'span' }; // questions of the applications whose answer is a date
const ix = l => l === 'fr' ? 1 : 0, other = l => l === 'en' ? 'fr' : 'en', same = (a, b) => bare(a) === bare(b);
const twin = (pairs, text, from) => pairs.find(p => same(p[ix(from)], text))?.[1 - ix(from)];

// ---------- Boxes that hold a part of a longer text ----------
// own.skills#2: the third line. w.house#+: every line after the first. fig.0.data#1:n and :v: the name and the value on a line.
// w.issue|0: a part between bars. fig.0.data/0: the first of two numbers. w.reader^t and ^n: the title and the name.
const cutKey = key => { const m = /^([\w.]+?)([#|/^].*)?$/.exec(key); return [m[1], m[2] || '']; };
const halves = (line, base) => { const at = /\.data$/.test(base) ? line.lastIndexOf(':') : line.indexOf(' '); return at < 0 ? [line, ''] : [line.slice(0, at).trim(), line.slice(at + 1).trim()]; };
const readerParts = s => { const m = /^(Mr|Ms|Dr|Professor|Monsieur|Madame|Docteur|Professeur)(?:\s+(.*))?$/.exec(s.trim()); return m ? [m[1], m[2] || ''] : ['', s]; };
function getPart(text, cut, base) {
  if (cut === '#+') return text.split('\n').slice(1).join('\n'); const [, n, side] = /^.(\w+)(?::(\w))?$/.exec(cut);
  if (cut[0] === '|') return (text.split('|')[n] || '').trim(); if (cut[0] === '/') return (text.split(/\s*(?:\/|of|sur|de)\s*/i)[n] || '').trim(); if (cut[0] === '^') return readerParts(text)[n === 't' ? 0 : 1];
  const line = text.split('\n')[n] || ''; return side ? halves(line, base)[side === 'n' ? 0 : 1] : line;
}
function putPart(text, cut, value, base) {
  const [first, ...rest] = text.split('\n'); if (cut === '#+') return [first, value].join('\n'); const [, n, side] = /^.(\w+)(?::(\w))?$/.exec(cut), fill = (l, tie) => { while (l.length <= n) l.push(''); l[n] = value; return l.join(tie); };
  if (cut[0] === '|') return fill(text.split('|').map(x => x.trim()), ' | ').replace(/( \| ?)+$/, ''); if (cut[0] === '/') return fill(text.split(/\s*(?:\/|of|sur|de)\s*/i), ' / '); if (cut[0] === '^') { const p = readerParts(text); p[n === 't' ? 0 : 1] = value; return p.filter(Boolean).join(' '); }
  if (side) { const h = halves(text.split('\n')[n] || '', base); h[side === 'n' ? 0 : 1] = value; const tie = /\.data$/.test(base) ? ': ' : ' '; if (tie === ' ') h[0] = h[0].replace(/ /g, '\u00a0'); value = h.join(tie); } return fill([first, ...rest], '\n');
}
const valueOf = key => { const [base, cut] = cutKey(key), [x, k] = place(base), v = x[k] ?? ''; return cut ? getPart(v, cut, base) : v; };
// The same thing in both languages at once: numbers, dates and words that were chosen, not written.
function writeBoth(key, text) { const was = open.lang; for (const l of ['en', 'fr']) { open.lang = l; const [x, k] = place(key); x[k] = text(l, x[k] || ''); } open.lang = was; if (ofMe(key)) state.me.changed = Date.now(); touch(); redraw(); repanel(); }

// ---------- Dates ----------
const MONTHS = ['en-GB', 'fr-FR'].map(l => Array.from({ length: 12 }, (_, i) => new Date(2024, i, 1).toLocaleDateString(l, { month: 'long' })));
const monthNo = word => { const w = bare(word); if (w.length < 3) return 0; for (const l of MONTHS) { const i = l.findIndex(m => bare(m).startsWith(w)); if (i >= 0) return i + 1; } return 0; };
const TODAY = /^(present|today|now|current|ongoing|aujourd hui|en cours|actuel(lement)?|(a )?ce jour|maintenant)$/;
function monthIn(s) {
  s = (s || '').replace(/^\s*(depuis|since|de|du|from)\s+(le\s+)?/i, '').trim(); if (TODAY.test(bare(s))) return 'now'; let m = /^(\d{1,2})\s*[/.-]\s*(\d{4})$/.exec(s); if (m) return +m[1] > 0 && +m[1] < 13 ? { m: +m[1], y: +m[2] } : null;
  if ((m = /^(\d{4})$/.exec(s))) return { m: 0, y: +m[1] }; m = /^([\p{L}.]+)\s*,?\s*(\d{4})$/u.exec(s); return m && monthNo(m[1]) ? { m: monthNo(m[1]), y: +m[2] } : null;
}
// Two dates in a text such as 07/2025 – 08/2025; null when they are written in a way of their own.
function spanOf(text) { const p = (text || '').trim().split(/\s*[–—]\s*|\s+-\s+|(?<=\d{4})-(?=\d)|\s+(?:to|until|à|au)\s+/), a = monthIn(p[0]), b = monthIn(p[1]); return p[0] && !a || p[1] && !b || p.length > 2 ? null : { a, b }; }
const monthText = (d, l) => !d ? '' : d === 'now' ? ['present', 'présent'][ix(l)] : (d.m ? String(d.m).padStart(2, '0') + '/' : '') + d.y;
const spanText = (s, l) => [s.a, s.b].filter(Boolean).map(d => monthText(d, l)).join(' – ');
const order = d => !d ? 0 : d === 'now' ? 1e6 : d.y * 13 + d.m;
const pad = n => String(n).padStart(2, '0'), isoNow = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const DAY_IN = /(\d{1,2})(?:er|st|nd|rd|th)?\s+([\p{L}.]{3,})\s*,?\s*(\d{4})?|([\p{L}.]{3,})\s+(\d{1,2}),?\s+(\d{4})/gu;
const daysIn = text => [...(text || '').matchAll(DAY_IN)].map(m => { const mo = monthNo(m[2] || m[4]); return mo ? `${m[3] || m[6] || new Date().getFullYear()}-${pad(mo)}-${pad(+(m[1] || m[5]))}` : ''; }).filter(Boolean);
const dayText = (iso, l) => daysOf[l](new Date(iso + 'T12:00'), open.to === 'us');

// ---------- Wheels ----------
// sets: [{ name, list: [[value, words]], at }]. Gives back { how, values, typed }, or null when it was closed.
async function wheels(title, sets, o = {}) {
  let got = null; const s = S(), H = w => w.firstElementChild.offsetHeight || 44, at = w => Math.max(0, Math.min(w.children.length - 1, Math.round(w.scrollTop / H(w))));
  const how = await ask(`<h2>${esc(title)}</h2><div class="wheels">${sets.map((x, i) => `<div class="wheel" role="listbox" tabindex="0" aria-label="${esc(x.name || title)}" style="--w:${Math.max(5, Math.min(13, ...[Math.max(...x.list.map(v => v[1].length))]))}" data-i="${i}">${x.list.map(([v, t], n) => `<div role="option" id="o${i}-${n}" data-v="${esc(v)}">${esc(t)}</div>`).join('')}</div>`).join('')}</div>${o.typed ? `<div class="field typed" hidden><label><span>${esc(o.typed)}</span><input value="${esc(o.had || '')}" autocapitalize="sentences" autocomplete="off"></label></div>` : ''}${o.now ? `<button class="soft" value="now">${esc(o.now)}</button>` : ''}<div class="acts">${o.clear ? `<button value="clear">${esc(s.clear)}</button>` : `<button value="">${esc(s.close)}</button>`}<button class="go" value="go">${esc(s.done)}</button></div>`, box => {
    const all = [...box.querySelectorAll('.wheel')], typed = box.querySelector('.typed'), mark = w => { const n = at(w); if (w.dataset.at === String(n)) return; w.dataset.at = n; w.querySelector('.on')?.classList.remove('on'); const e = w.children[n]; e.classList.add('on'); for (const c of w.children) c.setAttribute('aria-selected', c === e); w.setAttribute('aria-activedescendant', e.id); if (typed && w === all[0]) typed.hidden = e.dataset.v !== '*'; };
    all.forEach((w, i) => {
      w.scrollTop = (sets[i].at || 0) * H(w); mark(w); w.addEventListener('scroll', () => mark(w), { passive: true }); const go = n => w.scrollTo({ top: Math.max(0, Math.min(w.children.length - 1, n)) * H(w), behavior: still.matches ? 'auto' : 'smooth' });
      w.addEventListener('click', e => { const c = e.target.closest('[role=option]'); if (c) go([...w.children].indexOf(c)); });
      w.addEventListener('keydown', e => { const n = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5, Home: -1e4, End: 1e4 }[e.key]; if (n) { e.preventDefault(); go(at(w) + n); } });
    });
    box.querySelector('form').addEventListener('submit', () => { got = { values: all.map(w => w.children[at(w)].dataset.v), typed: typed?.querySelector('input').value.trim() }; });
  });
  return how && got ? { how, ...got } : null;
}
const YEARS = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [String(a + i), String(a + i)]);
const monthList = none => [...(none ? [['0', none]] : []), ...MONTHS[ix(ui)].map((m, i) => [String(i + 1), m])];
async function pickMonth(title, now, still) {
  const y = new Date().getFullYear(), from = Math.min(1965, now?.y || 9999), d = now && now !== 'now' ? now : { m: new Date().getMonth() + 1, y }, r = await wheels(title, [{ name: S().month, list: monthList(S().noMonth), at: d.m }, { name: S().year, list: YEARS(from, y + 8), at: d.y - from }], { clear: true, now: still });
  return !r ? undefined : r.how === 'clear' ? null : r.how === 'now' ? 'now' : { m: +r.values[0], y: +r.values[1] };
}
async function pickDate(title, iso, from, clear) {
  const y = new Date().getFullYear(), [a, b, c] = (iso || isoNow()).split('-').map(Number), first = Math.min(from, a), r = await wheels(title, [{ name: S().dayOf, list: YEARS(1, 31), at: c - 1 }, { name: S().month, list: monthList(), at: b - 1 }, { name: S().year, list: YEARS(first, y + 8), at: a - first }], { clear });
  if (!r) return undefined; if (r.how === 'clear') return ''; const [d, m, n] = r.values.map(Number); return `${n}-${pad(m)}-${pad(Math.min(d, new Date(n, m, 0).getDate()))}`;
}

// ---------- Languages ----------
const levelNo = s => { const c = /\b([ABC][12])\b/i.exec(s || ''); return c ? LEVELS.findIndex(l => l[0].includes(c[1].toUpperCase())) : LEVELS.findIndex(l => l[2].test(s || '')); };
const tongueOf = line => { const [name] = line.split(/\s*[,:;(–—]\s*|\s+-\s+/), rest = line.slice(name.length).replace(/^\s*[,:;(–—-]\s*/, ''); return { name: name.trim(), level: rest.trim() }; };
const small1 = s => s.charAt(0).toLowerCase() + s.slice(1), big1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const tongueLine = (name, level, l) => name + (level >= 0 ? ', ' + small1(LEVELS[level][ix(l)]) : ''), tongueIn = (text, from, to) => split(text).map(x => { const g = tongueOf(x), n = levelNo(g.level); return n < 0 && g.level ? (twin(TONGUES, g.name, from) || g.name) + ', ' + g.level : tongueLine(twin(TONGUES, g.name, from) || g.name, n, to); }).join('\n'); // the same languages, said in the other one
function putTongue(i, name, level) { // the line i of this language, and its counterpart in the other one; no name: it goes
  const l = open.lang, o = other(l), had = split(ownerOf(open)[l].tongues)[i], old = had && tongueOf(had).name;
  writeBoth('me.tongues', (lang, text) => {
    const list = split(text), n = lang === l ? i : old ? list.findIndex(x => same(tongueOf(x).name, old) || same(tongueOf(x).name, twin(TONGUES, old, l) || old)) : -1; if (!name) { if (n >= 0) list.splice(n, 1); return list.join('\n'); }
    const line = tongueLine(lang === l ? name : twin(TONGUES, name, l) || name, level, lang); if (n >= 0 && n < list.length) list[n] = line; else list.push(line); return list.join('\n');
  });
}

// ---------- The steps ----------
const longAsks = d => LETTERS[d.type][ui].ask.filter(a => a[3]).map(a => a[0]);
function stepsOf(d) {
  if (d.kind === 'cv') return ['who', 'contact', 'jobs', 'study', 'skills', 'tongues', 'fun', 'about'];
  if (d.kind === 'letter') return LETTERS[d.type].pages ? [...longAsks(d).filter(k => k !== 'refs').map(k => 'q.' + k), 'refs', 'who'] : ['facts', ...longAsks(d).map(k => 'q.' + k), 'reader', 'who', 'close'];
  const mine = d.shape === 'mt24', one = d.form === 'summary', series = mine || d.form === 'tex';
  return ['title', 'abstract', ...(one ? [] : ['secs']), ...(one && !mine ? ['number'] : ['points']), 'method', 'figs', 'refs', 'chks', ...(series ? ['series'] : []), ...(series && one ? ['round', 'links'] : [])];
}
const LATER = ['chks', 'series', 'round', 'links']; // parts of a paper that wait under Edit: nobody is led through them
const runOf = d => stepsOf(d).filter(id => !LATER.includes(id));
const ASIDE = ['fun', 'figs', 'number', ...LATER, 'q.thanks', 'q.limits']; // steps that nobody has to fill
// Which step holds a field.
const HOME = { cv: { 'me.name': 'who', 'own.role': 'who', 'me.born': 'who', 'own.skills': 'skills', 'own.about': 'about', 'me.tongues': 'tongues', 'me.fun': 'fun', job: 'jobs', prj: 'jobs', stu: 'study', crt: 'study' }, paper: { lead: 'title', author: 'title', orcid: 'title', eq: 'method', num: 'number', found: 'number', mast: 'series', issue: 'series', kick: 'round', inside: 'round', can: 'round', avoid: 'round', project: 'round', next: 'links', where: 'links', sec: 'secs', fig: 'figs', chk: 'chks' } };
function stepWith(key) {
  const d = open; if (stepsOf(d).includes(key)) return key; key = cutKey(key)[0]; const [a, b] = key.split('.');
  if (d.kind === 'cv') return HOME.cv[key] || HOME.cv[a] || 'contact'; if (d.kind === 'paper') return HOME.paper[a] || HOME.paper[b] || b;
  return a === 'me' || b === 'role' ? 'who' : ['house', 'reader'].includes(b) ? 'reader' : b === 'refs' ? 'refs' : ['day', 'with'].includes(b) ? 'close' : longAsks(d).includes(b) ? 'q.' + b : stepsOf(d)[0];
}

// ---------- The pieces a step is made of ----------
const chooser = (act, label, value, hint, data) => `<button type="button" class="field wheeled" data-act="${act}" ${data}><span>${esc(label)}</span><b${value ? '' : ' class="pale"'}>${esc(value || hint)}</b></button>`;
const adder = (kind, words) => `<button type="button" class="plus" data-act="add" data-kind="${kind}">${icon('plus')}<span>${esc(words || S().add[kind])}</span></button>`;
const cardsOf = (kind, list, show) => list.map((x, i) => { const [a, b] = show(x, i), id = `${kind}.${x.id || i}`; return `<button type="button" class="entry" data-act="item" data-id="${id}"><span><b>${esc(a)}</b>${b ? `<small>${esc(b)}</small>` : ''}</span>${icon('pen')}</button>`; }).join('');
// Lines of a text, each in a box of its own.
function linesOf(key, hint, o = {}) {
  const [x, k] = place(key), tie = o.tie || '#', list = (x[k] || '').split(tie === '|' ? '|' : '\n'), n = Math.max(o.least || 1, list.length);
  return `<div class="lines">${Array.from({ length: n }, (_, i) => `<div class="cell">${o.pair ? ['n', 'v'].map((side, j) => `<input data-k="${key}#${i}:${side}" value="${esc(valueOf(`${key}#${i}:${side}`))}" placeholder="${esc(o.pair[j])}" aria-label="${esc(o.pair[j])}" autocomplete="off">`).join('') : (list[i] || '').trim().length > 36 ? `<textarea rows="1" data-k="${key}${tie}${i}" aria-label="${esc(o.name || hint[0])}">${esc(list[i].trim())}</textarea>` : `<input data-k="${key}${tie}${i}" value="${esc((list[i] || '').trim())}" placeholder="${esc(hint[Math.min(i, hint.length - 1)])}" aria-label="${esc(o.name || hint[0])}" autocomplete="off" autocapitalize="sentences">`}${n > 1 || list[0] ? `<button type="button" class="round" data-act="cutLine" data-for="${key}" data-tie="${tie}" data-i="${i}" aria-label="${S().drop}">${icon('drop')}</button>` : ''}</div>`).join('')}</div><button type="button" class="plus" data-act="moreLine" data-for="${key}" data-tie="${tie}">${icon('plus')}<span>${S().addLine}</span></button>`;
}
const chips = (pairs, key, how) => { const l = open.lang, have = valueOf(key), left = pairs.map((p, i) => [p[ix(l)], i]).filter(([w]) => how === 'line' ? !split(have).some(x => same(x, w)) : !have.includes(w.trim())); return left.length ? `<div class="chips">${left.map(([w, i]) => `<button type="button" data-act="chip" data-for="${key}" data-how="${how}" data-i="${i}">${esc(w.trim())}</button>`).join('')}</div>` : ''; };
const pairsFor = (key, how) => key === 'own.skills' ? SKILLS : key === 'me.fun' ? FUNS : key === 'w.with' ? JOINED : PHRASES[`${open.type}.${key.split('.')[1]}`] || PHRASES[key.split('.')[1]] || [];
const saying = key => { const p = pairsFor(key); return p.length ? chips(p, key, 'say') : ''; };
function whenBoxes(key, single) {
  const q = S().q, text = valueOf(key), span = spanOf(text), to = `data-for="${key}"`; if (single) return chooser('month', q.got, text, S().pick, to + ' data-end="0" data-single="1"');
  return `<div class="pair">${chooser('month', q.from, span ? monthText(span.a, open.lang) : text, S().pick, to + ' data-end="0"')}${chooser('month', q.to, span ? monthText(span.b, open.lang) : '', S().pick, to + ' data-end="1"')}</div>`;
}
const dayBox = (key, label, hint) => chooser('day', label, valueOf(key), hint || S().pick, `data-for="${key}"`);
const isoBox = (key, label, none) => { const v = valueOf(key); return chooser('iso', label, v && new Date(v + 'T12:00').toLocaleDateString(ui === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), none || S().pick, `data-for="${key}"`); };

// What stands on the screen of one step: { title, how, html }.
function bodyOf(d, id) {
  const s = S(), q = s.q, l = d.lang, w = d.words[l], me = ownerOf(d), h = HINT[d.kind][l], p = HINT.cv[l], cv = d.kind === 'cv'; let title = s.steps[id], how = s.hows[id] || '', html = '';
  const one = d.form === 'summary', marks = one ? ['eq', 'it'] : ['cite', 'eq', 'fig', 'li', 'it'], t = (k, many, o) => field('w.' + k, q[k], many, { hint: h[k], ...o });
  const asks = d.kind === 'letter' ? LETTERS[d.type][ui].ask.map(a => [...a.slice(0, 2), LETTERS[d.type][l].ask.find(b => b[0] === a[0])[2], a[3]]) : [];
  if (id.startsWith('q.')) {
    const k = id.slice(2), a = asks.find(x => x[0] === k), long = LETTERS[d.type].pages; title = a[1]; how = '';
    html = (long && k === asks[0][0] ? `<p class="say">${esc(LETTERS[d.type][ui].note)}</p>` : '') + field('w.' + k, '', k === 'title' ? 2 : 6, { hint: a[2], name: a[1], tools: long && k !== 'title' && ['cite', 'eq', 'li', 'it'] }) + saying('w.' + k) + (long && k === asks[0][0] ? field('d.limit', s.limit, 0, { mode: 'numeric' }) : '') + (long && k !== 'title' ? '<p class="say" id="count" role="status"></p>' : '');
  } else if (id === 'who') {
    if (cv) html = line('fromPdf', icon('sheet'), s.fromPdf, me.jobs.length || me.studies.length ? '' : s.fromPdfHow);
    if (d.photo) html += `<button type="button" class="face" data-act="photo">${PICS[me.photo] ? `<img alt="" src="${PICS[me.photo]}">` : `<i>${icon('face')}</i>`}<span>${me.photo ? s.changePhoto : s.choosePhoto}<small>${s.photoHow}</small></span></button>${me.photo ? line('dropPhoto', icon('drop'), s.dropPhoto) : ''}`;
    html += field('me.name', q.name, 0, { hint: p.name, auto: 'name' }) + (cv ? field('own.role', q.role, 0, { hint: p.post }) + (l === 'fr' ? isoBox('me.born', q.born, s.leaveOut) : '') : field('w.role', q.role, 0, { hint: lastRole(l) || p.post }) + reachBoxes(q, p));
  } else if (id === 'contact') html = reachBoxes(q, p);
  else if (id === 'jobs') { const show = j => [j[l].post || j[other(l)].post || s.unnamed, [j[l].place, j[l].when].filter(Boolean).join(', ')]; html = cardsOf('job', me.jobs, show) + adder('job') + `<div class="gap"></div>` + cardsOf('prj', me.works, show) + adder('prj'); }
  else if (id === 'study') { const show = x => [x[l].what || x[other(l)].what || s.unnamed, [x[l].where, x[l].when].filter(Boolean).join(', ')]; html = cardsOf('stu', me.studies, show) + adder('stu') + `<div class="gap"></div>` + cardsOf('crt', me.certs, show) + adder('crt'); }
  else if (id === 'skills') html = linesOf('own.skills', split(p.skills)) + chips(SKILLS, 'own.skills', 'line');
  else if (id === 'tongues') html = split(me[l].tongues).map((x, i) => { const g = tongueOf(x), n = levelNo(g.level); return `<div class="duo">${chooser('tongue', q.tongue, g.name, '', `data-i="${i}"`)}${chooser('tongue', q.level, n < 0 ? g.level : LEVELS[n][ix(l)], s.pick, `data-i="${i}"`)}<button type="button" class="round" data-act="dropTongue" data-i="${i}" aria-label="${s.drop}">${icon('drop')}</button></div>`; }).join('') + adder('tongue');
  else if (id === 'fun') html = linesOf('me.fun', [s.funHint]) + chips(FUNS, 'me.fun', 'line');
  else if (id === 'about') html = field('own.about', '', 6, { hint: p.about, name: title }) + saying('own.about');
  else if (id === 'facts') {
    title = LETTERS[d.type][ui].name; how = LETTERS[d.type][ui].note || '';
    html = asks.filter(a => !a[3]).map(([k, label, hint]) => {
      const key = 'w.' + k; if (DATED[k] === 'day') return dayBox(key, label, hint); if (OPTIONS[k]) return chooser('option', label, w[k], hint, `data-for="${key}"`);
      if (DATED[k] === 'span') { const days = daysIn(w[k]); return `<div class="pair">${[q.from, q.to].map((n, i) => chooser('days', n, days[i] ? new Date(days[i] + 'T12:00').toLocaleDateString(l === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : i ? '' : w[k], s.pick, `data-for="${key}" data-end="${i}"`)).join('')}</div>`; }
      return field(key, label, 0, { hint });
    }).join('');
  } else if (id === 'reader') html = field('w.house#0', q.place1, 0, { hint: s.placeHint }) + field('w.house#+', q.address, 2, { hint: split(HINT.letter[l].house).slice(2).join('\n') }) + `<div class="pair">${chooser('greet', q.greet, valueOf('w.reader^t'), s.pick, '')}${field('w.reader^n', q.reader, 0, { hint: s.ifKnown })}</div>`;
  else if (id === 'close') html = line('sign', icon('pen'), me.sign ? s.signAgain : s.sign, s.photoHow) + (me.sign ? line('dropSign', icon('drop'), s.clear) : '') + isoBox('d.day', q.day, s.today) + field('w.with', q.with, 0) + chips(JOINED, 'w.with', 'list');
  else if (id === 'title') html = t('title', 2) + (stepsOf(d).includes('series') ? t('lead', 2) : '') + t('author', 0, { auto: 'name' }) + t('orcid', 0, { mode: 'text' });
  else if (id === 'abstract') html = field('w.abstract', '', 8, { hint: h.abstract, name: title, tools: marks });
  else if (id === 'secs') html = cardsOf('sec', w.sections, (x, i) => [x.title || `${s.part} ${i + 1}`, x.text.slice(0, 70)]) + adder('sec');
  else if (id === 'points') html = linesOf('w.points', split(h.points));
  else if (id === 'method') html = field('w.method', '', 7, { hint: h.method, name: title, tools: marks }) + t('eq', 0, { mode: 'text' });
  else if (id === 'figs') html = cardsOf('fig', w.figs, (g, i) => [g.title || `${s.figure} ${i + 1}`, s.kindsOfFig[g.type]]) + adder('fig');
  else if (id === 'chks') html = cardsOf('chk', w.checks, (c, i) => [c.belief || `${s.misreading} ${i + 1}`, c.truth.slice(0, 70)]) + adder('chk');
  else if (id === 'refs') { const all = parseBib(w.refs || ''); html = all.map((e, i) => `<div class="cited"><p>${esc(e.raw || `${shortNames(e, l === 'fr')} (${yearOf(e)}). ${e.title || ''}`)}</p><button type="button" class="round" data-act="cutRef" data-i="${i}" aria-label="${s.drop}">${icon('drop')}</button></div>`).join('') + adder('ref') + adder('bib'); }
  else if (id === 'number') html = t('num') + t('found', 2);
  else if (id === 'series') html = t('mast') + t('series', 2) + `<p class="label">${q.issue}</p>` + linesOf('w.issue', h.issue.split('|').map(x => x.trim()), { tie: '|', least: 2, name: q.issue });
  else if (id === 'round') html = t('kick') + `<p class="label">${q.inside}</p>` + linesOf('w.inside', split(h.inside), { name: q.inside }) + t('can', 2) + t('avoid', 2) + t('project', 2);
  else if (id === 'links') html = field('w.next#0', q.next, 0, { hint: split(h.next)[0] }) + field('w.next#+', q.nextLine, 0, { hint: split(h.next)[1] }) + `<p class="label">${q.where}</p>` + linesOf('w.where', [], { pair: s.pairs.where }) + `<p class="label">${q.links}</p>` + linesOf('w.links', [], { pair: s.pairs.links });
  return { title, how, html };
}
const reachBoxes = (q, p) => field('me.phone', q.phone, 0, { hint: p.phone, mode: 'tel', auto: 'tel' }) + field('me.mail', q.mail, 0, { hint: p.mail, mode: 'email', auto: 'email' }) + field('me.town', q.town, 0, { hint: p.town }) + split(valueOf('me.link')).map((x, i) => `<div class="linked">${linkRow(linkOf(x))}<button type="button" class="round" data-act="cutLink" data-i="${i}" aria-label="${S().drop}">${icon('drop')}</button></div>`).join('') + adder('link');

// One post, diploma, certificate, part, figure or misreading, on a screen of its own.
function itemOf(d, id) {
  const s = S(), q = s.q, l = d.lang, [kind, n] = id.split('.'), h = HINT[d.kind][l], one = d.form === 'summary', marks = one ? ['eq', 'it'] : ['cite', 'eq', 'fig', 'li', 'it'], k = x => `${id}.${x}`; let html = '';
  if (kind === 'job' || kind === 'prj') html = field(k('post'), kind === 'job' ? q.post : q.project1, 0, { hint: kind === 'job' ? h.post : '' }) + field(k('place'), kind === 'job' ? q.place : q.partner, 0, { hint: kind === 'job' ? h.place : '' }) + whenBoxes(k('when')) + field(k('did'), q.did, 4, { hint: s.didHint }) + (state.docs.filter(x => x.kind === 'cv').length > 1 ? onOff('job.' + n, s.showPost, !d.hide.includes(n)) : '');
  if (kind === 'stu') html = field(k('what'), q.diploma, 0, { hint: h.what }) + field(k('where'), q.school, 0, { hint: h.where }) + whenBoxes(k('when'));
  if (kind === 'crt') html = field(k('what'), q.cert, 0, { hint: h.cert }) + field(k('where'), q.giver, 0, { hint: h.giver }) + whenBoxes(k('when'), true);
  if (kind === 'sec') html = field(k('title'), q.secTitle, 0, { hint: h.sections[0][0] }) + field(k('text'), q.secText, 9, { tools: marks });
  if (kind === 'chk') html = field(k('belief'), q.belief, 2, { hint: h.checks[0][0] }) + field(k('truth'), q.truth, 3, { hint: h.checks[0][1] }) + field(k('source'), q.source, 0, { hint: h.checks[0][2] });
  if (kind === 'fig') {
    const g = d.words[l].figs[n]; html = pick('plainly', q.figType, 'type.' + n, s.kindsOfFig, g.type, { in: 4 }) + field(k('title'), q.figTitle, 0, { hint: h.figs[0][1] });
    html += g.type === 'picture' ? line('pic', PICS[g.pic] ? `<img alt="" src="${PICS[g.pic]}">` : icon('sheet'), g.pic ? s.changePicture : s.choosePicture, '', ` data-id="${n}"`) : g.type === 'stars' ? `<div class="pair">${field(k('data/0'), q.some, 0, { hint: '28', mode: 'numeric' })}${field(k('data/1'), q.ofAll, 0, { hint: '36', mode: 'numeric' })}</div>` : `<p class="label">${q.figData}</p>` + linesOf(k('data'), [], { pair: s.pairs.data, least: 2 });
    html += field(k('notes'), q.figNotes, 2, { hint: h.figs[0][3] }) + (one ? field(k('tag'), q.figTag) : '');
  }
  const [list, i] = listOf(id), up = ['sec', 'fig', 'chk'].includes(kind) && i > 0;
  return { title: s.one[kind], how: '', html: html + `<div class="gap"></div>${up ? line('up', icon('up'), s.up, '', ` data-id="${id}"`) : ''}${line('drop', icon('bin'), s.drop, '', ` data-id="${id}"`).replace('class="line"', 'class="line no"')}` };
}
const isEmpty = x => !['en', 'fr'].some(l => x[l]) ? !['title', 'text', 'belief', 'truth', 'source', 'data', 'notes', 'tag', 'pic'].some(k => (x[k] || '').trim()) : ['en', 'fr'].every(l => Object.values(x[l]).every(v => !v.trim()));

// Has anything been written on this step? In one short line, or ''.
function gist(d, id) {
  const s = S(), l = d.lang, w = d.words[l], me = ownerOf(d), first = (...x) => (x.find(v => v && v.trim()) || '').trim().split('\n')[0].slice(0, 60), many = (n, k) => n ? s.many[k](n) : '';
  if (id.startsWith('q.')) return first(w[id.slice(2)]);
  switch (id) {
    case 'who': return first(me[l].name, d.kind === 'cv' ? w.role : ''); case 'contact': return waysOf(me[l]).map(wayText).join(', ').slice(0, 60);
    case 'jobs': return [many(me.jobs.length, 'job'), many(me.works.length, 'prj')].filter(Boolean).join(', '); case 'study': return [many(me.studies.length, 'stu'), many(me.certs.length, 'crt')].filter(Boolean).join(', '); case 'skills': return split(w.skills).join(', ').slice(0, 60);
    case 'tongues': return split(me[l].tongues).map(x => tongueOf(x).name).join(', '); case 'fun': return split(me[l].fun).join(', ').slice(0, 60); case 'about': return first(w.about);
    case 'facts': return first(...LETTERS[d.type][l].ask.filter(a => !a[3]).map(a => w[a[0]])); case 'reader': return first(w.house, w.reader); case 'close': return first(w.with) || (me.sign ? s.signed : '');
    case 'secs': return many(w.sections.length, 'sec'); case 'figs': return many(w.figs.length, 'fig'); case 'chks': return many(w.checks.length, 'chk'); case 'refs': return many(parseBib(w.refs || '').length, 'ref'); case 'points': return many(split(w.points).length, 'point');
    case 'number': return first(w.num, w.found); case 'series': return first(w.mast, w.series, w.issue); case 'round': return first(w.kick, w.inside, w.can, w.avoid, w.project); case 'links': return first(w.next, w.where, w.links);
    default: return first(w[id]);
  }
}
const nameOf = (d, id) => id.startsWith('q.') ? LETTERS[d.type][ui].ask.find(a => a[0] === id.slice(2))[1] : id === 'facts' ? S().steps.facts : S().steps[id];
const contents = d => stepsOf(d).map(id => { const g = gist(d, id); return `<button class="choice step" value="${id}" data-act="step" data-id="${id}"><b>${esc(nameOf(d, id))}</b><small>${esc(g || S().empty)}</small></button>`; }).join('');
