// The screens: a roll of documents, a desk to write on, and the files that leave it.
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)');
let state, ui = 'en', shelf = 'make', open = null, near = null, leaf = 0, made = null;
// view: page (the finished document), write (one step of it), look. run: the steps still being walked through, one after the other. item: the post, diploma or figure in hand.
let view = 'page', step = '', run = null, item = null, untouched = null, listed = false; // listed: this step was opened from the list of parts, and closing it leads back there
const S = () => SAY[ui], wide = matchMedia('(min-width: 40rem)');
const day = t => new Date(t).toLocaleDateString(ui === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' }).replace(/^1 (?=.*[a-zéû]$)/, ui === 'fr' ? '1er ' : '1 ');
const dayOf = iso => day(iso + 'T12:00');

// ---------- What the phone does for the page ----------
let calls = 0; const waiting = {};
const native = (what, ...rest) => new Promise(done => { waiting[++calls] = done; Native[what](calls, ...rest); });
const phone = {
  done(call, ok, more) { waiting[call]?.({ ok, more }); delete waiting[call]; }
};
let saving = 0;
const keepNow = () => { clearTimeout(saving); saving = 0; const done = Native.save(JSON.stringify(state)); if (open) $('#saved').textContent = done ? S().saved : S().unsaved; if (!done) tell(S().noRoom, [], true); };
const keep = () => { clearTimeout(saving); $('#saved').textContent = ''; saving = setTimeout(keepNow, 350); };
document.addEventListener('visibilitychange', () => { if (document.hidden && saving) keepNow(); });
const touch = () => { open.changed = Date.now(); untouched = null; keep(); };

// A line at the foot of the screen, with what can be done about it.
let hush = 0;
function tell(text, doing = [], stay) {
  const t = $('#tell'); clearTimeout(hush); t.style.setProperty('--foot', open ? $('.deed').offsetHeight + 'px' : '0px'); t.innerHTML = `<div class="wide"><p>${esc(text)}</p>${doing.map(([name], i) => `<button data-i="${i}">${esc(name)}</button>`).join('')}</div>`; t.hidden = false;
  t.onclick = e => { const b = e.target.closest('button'); if (!stay || b || !doing.length) t.hidden = true; if (b) doing[b.dataset.i][1](); };
  if (!stay) hush = setTimeout(() => t.hidden = true, doing.length ? 9000 : 5000);
}
const quiet = () => { $('#tell').hidden = true; };
// A question that comes up from below. The answer is the value of the button that was pressed, '' for none.
function ask(html, ready) {
  const box = $('#ask'); quiet(); if (box.open) box.close(''); box.innerHTML = `<form method="dialog">${html}</form>`; box.returnValue = ''; box.showModal(); box.scrollTop = 0; ready?.(box);
  return new Promise(done => box.addEventListener('close', () => done(box.returnValue), { once: true }));
}
$('#ask').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(''); });
const choices = (list, now) => list.map(([k, v]) => `<button class="choice${k === now ? ' now' : ''}" value="${k}"${k === now ? ' aria-current="true"' : ''}>${esc(v)}</button>`).join('');
const acts = (go, no = S().close) => `<div class="acts"><button value="">${esc(no)}</button><button class="go" value="go">${esc(go)}</button></div>`;

// ---------- Home ----------
const G = { cx: 49, cy: 50, rx: 27, ry: 29, from: -40, to: -322, up: [72, 53.5], bar: [51, 53.5], nib: 46, w: 26 };
function drawMark(upTo = 1) {
  $('#home .mark').innerHTML = markPieces(G, upTo).map(p => `<path d="${p.d}" fill="${p.side ? '#0f2549' : '#fff'}"/>`).join('') + (upTo === 1 ? markLines(G).map(d => `<path d="${d}" fill="none" stroke="#1f5fe3" stroke-width="1.7" stroke-linecap="round"/>`).join('') : '');
}
const kept = () => [...state.docs].sort((a, b) => b.changed - a.changed);
const firstLine = s => split(s || '')[0] || '';
function called(d) {
  const w = d.words[d.lang] || {};
  if (d.kind === 'cv') return w.role?.trim().split(/\s+[·|]\s+/)[0] || 'CV';
  if (d.kind === 'letter') return [LETTERS[d.type][ui].name, firstLine(w.house) || firstLine(w.title)].filter(Boolean).join(', ');
  return w.title?.trim() || S().untitled;
}
// Drawing a page takes a moment, so only the ones near the middle of the roll are drawn, and kept while they do not change.
const drawnPages = new Map();
function pageOf(d, show = false) {
  const key = `${d.changed} ${state.me.changed || 0} ${d.shape} ${d.hue} ${d.lang}`, old = drawnPages.get(d.id); if (old?.key === key) return old.html;
  let html; try { html = framed(d, compose({ ...d, form: d.form === 'tex' ? 'full' : d.form, peek: true }, show))[0]; } catch (e) { console.error(e); html = '<div class="a4" style="--h:1188"></div>'; } drawnPages.set(d.id, { key, html }); return html;
}
const inSight = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting && !e.target.firstElementChild) { const d = state.docs.find(x => x.id === e.target.dataset.page); if (d) { e.target.innerHTML = pageOf(d); fit(e.target); } } }), { root: $('#home'), rootMargin: '300px' });
const DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="12" cy="19" r="1.900"/></svg>';
// The first screen has two sides: what can be made, and what has been made.
function home() {
  const s = S(), list = kept(); $('#lang').setAttribute('aria-label', s.languages); $('footer span').textContent = s.open; inSight.disconnect();
  $('.shelves').innerHTML = [['make', s.make], ['mine', s.mine]].map(([k, v]) => `<label><input type="radio" name="shelf" value="${k}" ${k === shelf ? 'checked' : ''}><span>${v}${k === 'mine' && list.length ? ` <i>${list.length}</i>` : ''}</span></label>`).join(''); $('#home').dataset.shelf = shelf;
  $('.goods').innerHTML = shelf === 'make' ? Object.entries(s.kinds).map(([k, [a, b]]) => `<button class="scroll" data-kind="${k}"><i class="rod"></i><span class="band"><span><b class="flare">${a}</b><small>${b}</small></span><span class="peek" aria-hidden="true"></span></span><i class="rod"></i></button>`).join('')
    : `<div class="kept">${list.map(d => `<div class="doc"><button data-open="${d.id}"><span class="thumb" aria-hidden="true" data-page="${d.id}"></span><span><b>${esc(called(d))}</b><small>${esc(`${s.kinds[d.kind][0]}, ${day(d.changed)}`)}</small></span></button><button class="round" data-more="${d.id}" aria-label="${esc(s.more(called(d)))}">${DOTS}</button></div>`).join('') || `<p class="none">${s.none}</p>`}</div><button class="moving">${s.backup}</button>`;
  $('.goods').querySelectorAll('[data-page]').forEach(e => inSight.observe(e)); if (shelf === 'make') $('.goods').querySelectorAll('.scroll').forEach(b => { const d = { ...model(b.dataset.kind, ui), id: 'model ' + b.dataset.kind + ui, changed: 1 }; b.querySelector('.peek').innerHTML = pageOf(d, true); fit(b); });
}
const swap = go => document.startViewTransition && !still.matches ? document.startViewTransition(go) : go();
function enter(d, from, first = 'page') {
  const a = from?.querySelector('.a4'); quiet(); if (a) a.style.viewTransitionName = 'paper';
  swap(() => { if (a) a.style.viewTransitionName = ''; open = d; near = item = null; leaf = 0; if (first !== 'write') run = null; $('#home').hidden = true; $('#desk').hidden = false; show(first); $('#saved').textContent = ''; });
}
function leave() {
  if (saving) keepNow(); const was = open, blankOne = untouched === was; quiet();
  if (blankOne) { state.docs.splice(state.docs.indexOf(was), 1); untouched = null; keepNow(); } else shelf = 'mine'; // begun, and left before the first word: nothing to keep
  swap(() => {
    open = run = item = null; $('#desk').hidden = true; $('#home').hidden = false; home(); const t = $(`[data-page="${was.id}"]`); $('#home').scrollTop = 0; if (!t) return;
    t.innerHTML = pageOf(was); fit(t); const a = t.firstElementChild; a.style.viewTransitionName = 'paper'; setTimeout(() => a.style.viewTransitionName = '', 600); t.closest('button').focus({ preventScroll: true });
  });
}
// The back gesture of the phone: true when there was something to close.
function goBack() {
  if ($('#ask').open) { $('#ask').close(''); return true; }
  if (!open) return false; if (near) { document.activeElement?.blur(); lean(null); }
  if (item) closeItem(); else if (view === 'write' && run) { const i = run.indexOf(step); tidy(); if (i > 0) turnStep(run[i - 1], -1); else leave(); } else if (view === 'page') leave(); else homeward();
  return true;
}

// One question before the first step: which letter, or what comes out of the paper, and always in which language.
async function begin(kind) {
  const own = state.docs.filter(d => d.kind === kind && !d.model).sort((a, b) => b.changed - a.changed)[0], s = S(), rows = list => list.map(([k, a, b]) => `<button class="choice step" value="${k}"><b>${a}</b>${b ? `<small>${b}</small>` : ''}</button>`).join(''); let lang = state.lang || ui, d;
  const which = kind === 'cv' ? '' : pick('plainly', s.lang, 'tongue', s.langs, lang);
  const what = await ask(kind === 'cv' ? `<h2>${s.lang}</h2>${choices(Object.entries(s.langs), lang)}` : kind === 'paper' ? `<h2>${s.form}</h2>${which}${rows(Object.entries(s.forms).map(([k, v]) => [k, v, s.formHow[k]]))}` : `<h2>${s.choose}</h2>${which}${Object.entries(s.groups).map(([g, name]) => `<h3>${name}</h3>${choices(Object.entries(LETTERS).filter(([, l]) => l.group === g).map(([k, l]) => [k, l[ui].name]))}`).join('')}`, box => { box.onchange = e => { if (e.target.name === 'tongue') lang = e.target.value; }; });
  if (!what) return; if (kind === 'cv') lang = what; state.lang = lang; const to = lang === 'fr' ? 'ma' : 'uk', like = own || state.docs.filter(x => x.kind === 'cv').sort((a, b) => b.changed - a.changed)[0];
  if (kind === 'cv') d = newCv(own, to); else if (kind === 'letter') {
    d = newLetter(what, to); if (what !== 'post' && LETTERS[what][lang].ask.some(a => a[0] === 'post')) for (const l of ['en', 'fr']) if (lastRole(l)) d.words[l].post = small1(lastRole(l)); // the post one asks about is the post one has
  } else { d = newPaper(lang, own); d.form = what; for (const l of ['en', 'fr']) d.words[l].author ||= state.me[l].name; }
  if (like && kind !== 'paper') { d.shape = like.shape; d.colour = like.colour; } if (like?.hue) d.hue = like.hue; // the same look as the one before
  state.docs.unshift(d); open = d; untouched = d; const same = kind === 'cv' && own && d.words[lang].role?.trim() && state.me.jobs.some(j => j[lang].post.trim());
  if (same) { enter(d); tell(s.carried); } else { run = runOf(d).filter(id => !(kind === 'letter' && id === 'who' && ['name', 'phone', 'mail', 'town'].every(k => state.me[lang][k].trim()))); step = run[0]; enter(d, null, 'write'); } keepNow();
}

// ---------- The desk: the page above ----------
function draw() {
  const st = $('.stage'), d = open, s = S(), tex = d?.form === 'tex' && d.kind === 'paper'; if (!d) return;
  if (view === 'write' && !wide.matches) { $('#mini').innerHTML = tex ? pageOf({ ...d, id: d.id + 'x' }) : framed(d, compose({ ...d, peek: true }, false))[0]; fit($('#mini')); $('#mini .a4').style.viewTransitionName = 'paper'; tally(); return; }
  $('#mini').innerHTML = '';
  if (tex) { const old = st.querySelector('pre'), y = old?.scrollTop || 0; st.innerHTML = `<pre tabindex="0" aria-label="LaTeX">${esc(texOf(d).tex)}</pre>`; st.firstElementChild.scrollTop = y; made = { sheets: [] }; return; }
  made = compose(d, false); const n = made.sheets.length; leaf = Math.min(leaf, n - 1);
  const w = Math.min((st.clientHeight - 22) / made.tall * 840, st.clientWidth - 24);
  st.innerHTML = `<div class="strip">${framed(d, made).join('')}</div>${n > 1 ? `<div class="turn"><button class="round" data-act="prev" aria-label="${s.prev}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M14.5 5l-7 7 7 7"/></svg></button><span></span><button class="round" data-act="next" aria-label="${s.next}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M9.5 5l7 7-7 7"/></svg></button></div>` : ''}${made.full || made.less ? `<p class="full-note" role="status">${made.full ? s.full : s.less[d.shape]}</p>` : ''}`;
  st.querySelectorAll('.a4').forEach(a => a.style.width = w + 'px'); fit(st); if (!near && still) { const a = st.querySelectorAll('.a4')[leaf]; if (a) a.style.viewTransitionName = 'paper'; }
  tally(); lean(near, false);
}
const tally = () => { const c = $('#count'); if (c) c.textContent = S().count(wordsIn(open), open.limit); };
let drawing = 0, took = 0;
const redraw = () => { clearTimeout(drawing); drawing = setTimeout(() => { const t = performance.now(); if (open) draw(); took = performance.now() - t; }, took > 50 ? 260 : 60); };
// Which words of the page a field writes.
function spot(key) {
  const [a, b, c] = cutKey(key)[0].split('.');
  if (a === 'job') return c + ownerOf(open).jobs.findIndex(j => j.id === b); if (a === 'prj') return c + 'w' + ownerOf(open).works.findIndex(j => j.id === b);
  if (a === 'stu' || a === 'crt') return a === 'stu' ? 'study' : 'extra';
  if (a === 'sec' || a === 'chk' || a === 'fig') return { sec: 's', chk: 'c', fig: 'g' }[a] + b;
  if (a === 'me' && ['phone', 'mail', 'town', 'link', 'born'].includes(b) && open.kind === 'cv') return 'reach';
  if (open.kind === 'letter' && !open.type.startsWith('proposal') && (a === 'me' || b === 'role')) return 'name';
  return b === 'day' ? 'town' : b;
}
// Which field, or which step, writes these words of the page.
function fieldOf(f) {
  const d = open, own = /^(post|place|when|did)(w?)(\d+)$/.exec(f), many = /^([scg])(\d+)$/.exec(f);
  if (d.kind === 'cv') { if (own) { const j = ownerOf(d)[own[2] ? 'works' : 'jobs'][own[3]]; return j ? `${own[2] ? 'prj' : 'job'}.${j.id}.${own[1]}` : 'jobs'; } return { name: 'me.name', role: 'own.role', about: 'own.about', reach: 'contact', extra: 'study' }[f] || f; }
  if (d.kind === 'letter') return f === 'name' ? 'me.name' : f === 'town' ? d.lang === 'en' ? 'close' : 'me.town' : f === 'refs' ? f : 'w.' + f;
  return many ? { s: `sec.${many[2]}.text`, c: `chk.${many[2]}.belief`, g: `fig.${many[2]}.title` }[many[1]] : ['points', 'refs', 'links', 'where', 'inside', 'next', 'issue'].includes(f) ? stepWith('w.' + f) : 'w.' + f;
}
// Leans in to the words of one field, or steps back to show one whole sheet.
function lean(key, soft = true) {
  const st = $('.stage'), strip = st.querySelector('.strip'); near = key; if (!strip) return;
  strip.classList.toggle('soft', soft); strip.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
  const W = st.clientWidth, Hh = st.clientHeight, all = [...strip.children], f = key && spot(key), e = f && strip.querySelector(`[data-f="${f}"]`), home = e?.closest('.a4'); if (home) leaf = all.indexOf(home);
  const a = all[leaf], w = a.offsetWidth, h = a.offsetHeight, left = a.offsetLeft; let k = 1, x = (W - w) / 2 - left, y = 10;
  if (e) {
    const p = a.getBoundingClientRect(), r = e.getBoundingClientRect(), z = p.width / w, l = (r.left - p.left) / z, t = (r.top - p.top) / z, ew = r.width / z, eh = r.height / z;
    k = Math.max(W / w, Math.min(3.4, W * .86 / ew, Hh * .8 / eh)); x = Math.min(0, Math.max(W - w * k, W / 2 - (l + ew / 2) * k)) - left * k; y = Math.min(10, Math.max(Hh - h * k - 10, eh * k > Hh ? 12 - t * k : Hh / 2 - (t + eh / 2) * k)); e.classList.add('now');
  }
  strip.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  const n = st.querySelector('.turn span'); if (n) { n.textContent = `${leaf + 1} / ${all.length}`; st.querySelector('[data-act=prev]').disabled = !leaf; st.querySelector('[data-act=next]').disabled = leaf === all.length - 1; }
}
const turnTo = n => { if (made && n >= 0 && n < made.sheets.length) { leaf = n; document.activeElement?.blur(); lean(null); } };

// ---------- The desk: the fields below ----------
const ICON = { up: '<path d="M12 19V5M6 11l6-6 6 6"/>', drop: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', pen: '<path d="M4 20l1-4L16.5 4.500l3 3L8 19z"/>', face: '<circle cx="12" cy="9" r="4"/><path d="M4.500 20c.6-4 3.500-6 7.500-6s6.900 2 7.500 6"/>', sheet: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', copy: '<path d="M9 8h10v12H9zM15 8V4H5v12h4"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', look: '<path d="M4 4h9v9H4zM11 11h9v9h-9z"/>', send: '<path d="M4 12l16-8-6 16-3-7z"/>' };
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">${ICON[n]}</svg>`;
// The object and the property that a field writes to.
function place(key) {
  const [a, b, c] = key.split('.'), d = open, w = d.words[d.lang], me = ownerOf(d), row = list => list.find(j => j.id === b)?.[d.lang] || {};
  return a === 'me' ? [me[d.lang], b] : a === 'job' ? [row(me.jobs), c] : a === 'prj' ? [row(me.works), c] : a === 'stu' ? [row(me.studies), c] : a === 'crt' ? [row(me.certs), c] : a === 'd' ? [d, b] : a === 'sec' ? [w.sections[b], c] : a === 'chk' ? [w.checks[b], c] : a === 'fig' ? [w.figs[b], c] : [w, b];
}
const tools = (key, ...names) => `<div class="tools">${names.map(n => `<button type="button" data-act="tool" data-tool="${n}" data-for="${key}">${S().tools[n]}</button>`).join('')}</div>`;
// The same thing as it was written in the other language, to translate from.
function elsewhere(key) { if (!/^(job|prj|stu|crt|own|me)\./.test(key)) return ''; const was = open.lang; open.lang = other(was); const v = valueOf(key); open.lang = was; return v; }
function field(key, label, many, o = {}) {
  const v = valueOf(key), there = v ? '' : elsewhere(key), hint = there || o.hint ? ` placeholder="${esc(there || o.hint)}"` : '', name = label ? `<span>${esc(label)}</span>` : '', aria = label ? '' : ` aria-label="${esc(o.name || '')}"`;
  return `<div class="field"><label>${name}${many || v.length > 34 && !o.mode ? `<textarea rows="${many || 1}" data-k="${key}"${hint}${aria}>${esc(v)}</textarea>` : `<input data-k="${key}" value="${esc(v)}"${hint}${aria} autocomplete="${o.auto || 'off'}" type="text" enterkeyhint="next"${o.mode ? ` inputmode="${o.mode}"` : ''} autocapitalize="${o.mode ? 'off' : 'sentences'}">`}</label>${o.tools ? tools(key, ...o.tools) : ''}</div>`;
}
const pick = (cls, legend, name, opts, now, o = {}) => `<fieldset class="pick ${cls}" style="--in:${o.in || 2}"><legend>${legend}</legend><div>${Object.entries(opts).map(([k, v]) => `<label><input type="radio" name="${name}" value="${k}" ${k === String(now) ? 'checked' : ''}${cls === 'colour' ? ` aria-label="${v}"` : ''}>${o.draw?.(k) || ''}${cls === 'colour' ? '' : `<span>${v}</span>`}</label>`).join('')}</div>${o.say ? `<p>${o.say}</p>` : ''}</fieldset>`;
const line = (act, ic, text, small = '', more = '') => `<button type="button" class="line${act === 'remove' ? ' no' : ''}" data-act="${act}"${more}>${ic}<span>${esc(text)}${small ? `<small>${esc(small)}</small>` : ''}</span></button>`;
const onOff = (what, label, on) => `<label class="switch"><span>${label}</span><input type="checkbox" role="switch" data-on="${what}" ${on ? 'checked' : ''}></label>`;

function lookPanel(d) {
  const s = S(), some = (...k) => Object.fromEntries(k.map(x => [x, s.shapes[x]])), paper = d.kind === 'paper', tex = paper && d.form === 'tex', thumb = k => `<div class="thumb${k === 'mt24' ? ' vip' : ''}" data-shape="${k}" style="aspect-ratio:${paper && k === 'mt24' && d.form === 'summary' ? '4/5' : '210/297'}"></div>`;
  return (paper ? pick('plainly', s.form, 'form', s.forms, d.form, { in: 3 }) : '') + (tex ? '' : pick('shape', s.shape, 'shape', paper ? some('mt24', 'pinax') : some('mt24', 'stele', 'stoa', 'fold', 'frieze', 'theatre'), d.shape, { in: 3, draw: thumb }))
    + (tex ? '' : d.shape === 'mt24' ? pick('colour', s.colour, 'hue', s.hues, d.hue || 'indigo', { in: 6, draw: k => `<i style="background:linear-gradient(135deg,${HUES[k].bar} 50%,${HUES[k].gold} 50%)"></i>` }) + onOff('seal', s.seal, d.seal) : pick('colour', s.colour, 'colour', s.colours, d.colour, { in: 6, draw: k => `<i style="background:linear-gradient(135deg,${COLOURS[k].main} 50%,${COLOURS[k].deep} 50%)"></i>` }))
    + (d.kind === 'cv' ? onOff('photo', s.photo, d.photo) : '') + (paper && d.form !== 'summary' ? pick('plainly', s.cite, 'cite', s.cites, d.cite) : '');
}
const grow = t => { t.style.height = 'auto'; t.style.height = Math.max(28, t.scrollHeight) + 'px'; };

// ---------- The desk: what is on it now ----------
function show(next, dir = 0) {
  if (next !== view) quiet(); view = next; if (next !== 'write') { item = null; if (next === 'page') run = null; } $('#desk').dataset.view = next; $('#desk').classList.remove('typing'); near = null; panel(); draw(); $('.panel').scrollTop = 0;
  if (dir && !still.matches) $('.panel .wide').animate([{ transform: `translateX(${dir * 28}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'cubic-bezier(.3,.8,.25,1)' });
}
const toPage = () => { tidy(); quiet(); swap(() => show('page')); };
// A part that was opened from the list closes onto that list; the next step back closes the list itself.
function homeward() { const back = view === 'write' && listed && !wide.matches; listed = false; if (!back) return toPage(); tidy(); show('page'); DO.edit(step); }
const turnStep = (id, dir = 0) => { quiet(); step = id; item = null; show('write', dir); };
// Empty boxes do not stay behind on a step that is left.
function tidy() {
  if (!open || view !== 'write') return; const d = open, w = d.words[d.lang], me = ownerOf(d)[d.lang], neat = (x, k, tie) => { if (typeof x[k] !== 'string') return; const v = x[k].split(tie === '|' ? '|' : '\n').map(l => l.trim()).filter(Boolean).join(tie === '|' ? ' | ' : '\n'); if (v !== x[k]) { x[k] = v; keep(); } };
  if (d.kind === 'cv') { neat(w, 'skills'); neat(me, 'fun'); neat(me, 'link'); } if (d.kind === 'paper') { for (const k of ['points', 'inside', 'where', 'links']) neat(w, k); neat(w, 'issue', '|'); w.figs.forEach(g => neat(g, 'data')); }
}
function closeItem() {
  const [kind] = item.split('.'), [list, i] = listOf(item), l = open.lang; tidy(); if (list[i] && isEmpty(list[i])) { list.splice(i, 1); if (kind === 'fig') renumber(open, n => n === i + 1 ? 0 : n > i + 1 ? n - 1 : n); keep(); }
  if (['job', 'stu', 'crt'].includes(kind)) { const at = list.map(j => spanOf(j[l].when || j[other(l)].when)); if (at.every(x => x && (x.a || x.b))) { const rank = new Map(list.map((j, k) => [j, order(at[k].b || at[k].a) * 1e5 + order(at[k].a)])), was = list.map(j => j.id).join(); list.sort((a, b) => rank.get(b) - rank.get(a)); if (was !== list.map(j => j.id).join()) keep(); } } // the newest first
  item = null; show('write', -1);
}
// The one button at the foot of a step.
function onward() {
  document.activeElement?.blur(); if (item) return closeItem(); if (!run) return homeward();
  tidy(); const i = run.indexOf(step); if (i < run.length - 1) turnStep(run[i + 1], 1); else toPage();
}
const onwardWords = () => { const s = S(); return item || !run ? s.done : step === run.at(-1) ? s.finish[open.kind] : step !== run[0] && !gist(open, step) ? s.skip : s.onward; };
function panel() {
  const d = open, s = S(), i = run ? run.indexOf(step) : -1, body = view !== 'write' ? null : item ? itemOf(d, item) : bodyOf(d, step), tex = d.form === 'tex' && d.kind === 'paper';
  $('#desk h1').textContent = body && run && !item ? s.stepOf(i + 1, run.length) : s.kinds[d.kind][0]; $('#back').setAttribute('aria-label', s.back); $('#mini').setAttribute('aria-label', s.seePage); $('#mini').hidden = view !== 'write' || !!item;
  $('.titled').innerHTML = body ? `${run ? `<div class="track" aria-hidden="true">${run.map((_, k) => `<i${k <= i ? ' class="on"' : ''}></i>`).join('')}</div>` : ''}<h2 class="flare">${esc(body.title)}</h2>${body.how || ASIDE.includes(step) && !item ? `<p>${esc([ASIDE.includes(step) && !item ? s.aside + '.' : '', body.how].filter(Boolean).join(' '))}</p>` : ''}` : view === 'page' ? '' : `<h2 class="flare">${s[view]}</h2>`;
  $('.panel .wide').innerHTML = body ? body.html : view === 'look' ? lookPanel(d) : wide.matches ? contents(d) : '';
  $('.deed .wide').innerHTML = view === 'page' ? `<div class="ways"><button type="button" data-act="edit">${icon('pen')}${s.edit}</button><button type="button" data-act="look">${icon('look')}${s.look}</button></div><button type="button" class="go" id="get">${tex ? s.getTex : s.get}</button>` : `<button type="button" class="go" data-act="onward">${view === 'write' ? onwardWords() : s.done}</button>`;
  $('.panel').querySelectorAll('textarea').forEach(grow); if (view === 'look') thumbs(); tally();
}
// The same panel again, with the same field in hand.
function repanel(focus) {
  const p = $('.panel'), y = p.scrollTop, a = document.activeElement, key = focus || a?.dataset?.k, from = a?.selectionStart, name = a?.name, value = a?.value, radio = a?.type === 'radio'; panel(); p.scrollTop = y;
  const e = key ? p.querySelector(`[data-k="${key}"]`) : radio && name ? p.querySelector(`[name="${name}"][value="${value}"]`) : null; if (!e) return; e.focus({ preventScroll: !focus }); if (!focus && from != null && e.setSelectionRange) e.setSelectionRange(from, from);
}
let round = 0;
async function thumbs() {
  const now = ++round, d = open;
  for (const t of $('.panel').querySelectorAll('[data-shape]')) { await new Promise(r => setTimeout(r, 20)); if (now !== round || open !== d || !t.isConnected) return; const x = { ...d, shape: t.dataset.shape, peek: true }; t.innerHTML = framed(x, compose(x, true))[0]; fit(t); }
}
// Opens the step that writes these words, with its field in hand.
function goTo(key) {
  const id = stepWith(key), one = /^(job|prj|stu|crt|sec|chk|fig)\.(\w+)/.exec(key); quiet(); if (view === 'write') tidy(); else listed = false; run = run && view === 'write' ? run : null; step = id; item = one && listOf(one[0])[0][listOf(one[0])[1]] ? one[0] : null; show('write', 1);
  const e = $(`.panel [data-k="${key}"]`); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center' }); } return true;
}

const ofMe = key => /^(me|job|prj|stu|crt)\./.test(key);
// Names, numbers and addresses are the same in both languages: written once, they stand in both until one of them is changed.
const SAME = { me: ['name', 'phone', 'mail', 'town', 'link', 'born'], job: ['place', 'when'], prj: ['place', 'when'], stu: ['where', 'when'], crt: ['where', 'when'], w: ['author', 'orcid', 'mast', 'eq', 'refs', 'where', 'links'] };
function mirror(key, old, value) {
  const [a, b, c] = key.split('.'), k = c || b; if (!SAME[a]?.includes(k) || a === 'w' && open.kind !== 'paper' || k === 'when' && /\p{L}/u.test(value)) return;
  const was = open.lang; open.lang = other(was); const [x] = place(key); open.lang = was; if (!(x[k] || '').trim() || x[k] === old) x[k] = value;
}
function write(key, value) {
  const [base, cut] = cutKey(key), [x, k] = place(base), old = x[k] ?? '', whole = cut ? putPart(old, cut, value, base) : value; x[k] = whole; mirror(base, old, whole); if (ofMe(base)) state.me.changed = Date.now();
  touch(); redraw(); const b = $('.deed [data-act=onward]'); if (b && view === 'write') b.textContent = onwardWords();
}
const listOf = id => { const [a, b] = id.split('.'), w = open.words[open.lang], me = ownerOf(open), own = { job: me.jobs, prj: me.works, stu: me.studies, crt: me.certs }[a]; return own ? [own, own.findIndex(j => j.id === b)] : [{ sec: w.sections, chk: w.checks, fig: w.figs }[a], +b]; };
async function addTo(kind) {
  if (kind === 'tongue') return turnTongue(-1); if (kind === 'link') return addLink(); if (kind === 'ref' || kind === 'bib') return addRef(kind === 'bib');
  const d = open, w = d.words[d.lang], me = state.me, own = { job: me.jobs, prj: me.works, stu: me.studies, crt: me.certs }[kind]; let id;
  if (own) { const j = kind === 'job' || kind === 'prj' ? { id: newId(), en: blank(JOB), fr: blank(JOB) } : newProof(); own.push(j); me.changed = Date.now(); id = `${kind}.${j.id}`; }
  else { const list = { sec: w.sections, chk: w.checks, fig: w.figs }[kind]; list.push({ sec: { title: '', text: '' }, chk: { belief: '', truth: '', source: '' }, fig: { type: 'bars', title: '', data: '', notes: '' } }[kind]); id = `${kind}.${list.length - 1}`; }
  item = id; show('write', 1); $('.panel input[data-k]')?.focus({ preventScroll: true });
}
async function turnTongue(i) {
  const s = S(), l = open.lang, all = split(ownerOf(open)[l].tongues), had = i < 0 ? null : tongueOf(all[i]), names = TONGUES.slice(0, 3), used = all.map(x => tongueOf(x).name), known = names.findIndex(p => had && same(p[ix(l)], had.name)), free = names.findIndex(p => !used.some(u => same(u, p[ix(l)])));
  const r = await wheels(had ? s.q.tongue : s.add.tongue, [{ name: s.q.tongue, list: [...names.map(p => [p[ix(l)], p[ix(l)]]), ['*', s.elsewhere + '…']], at: had ? known < 0 ? 3 : known : free < 0 ? 3 : free }, { name: s.q.level, list: LEVELS.map((x, n) => [String(n), x[ix(l)]]), at: had ? Math.max(0, levelNo(had.level)) : used.length ? 3 : 0 }], { typed: s.typeIt, had: had && known < 0 ? had.name : '' });
  if (!r) return; const name = r.values[0] === '*' ? big1(r.typed) : r.values[0]; if (name) putTongue(i < 0 ? all.length : i, name, +r.values[1]);
}
// A link is pasted once; what stands on the page is its sign and its shortest form.
const linkRow = x => `${glyph(x.icon)}<span><b>${esc(x.name || x.text)}</b>${x.name && x.text ? `<small>${esc(x.text)}</small>` : ''}</span>`;
async function addLink() {
  let text = ''; const s = S(), r = await ask(`<h2>${s.add.link}</h2><div class="field"><label><span>${s.paste}</span><input inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="linkedin.com/in/…"></label></div><p class="linked" aria-live="polite"></p>${acts(s.done)}`, box => { const i = box.querySelector('input'); i.focus(); i.oninput = () => { text = i.value.trim(); const x = text.includes('.') && linkOf(text); box.querySelector('.linked').innerHTML = x && x.href ? linkRow(x) : ''; }; });
  if (r !== 'go' || !text) return; writeBoth('me.link', (l, had) => split(had).some(x => linkOf(x).href === linkOf(text).href && linkOf(x).href) ? had : [...split(had), text].join('\n'));
}
async function addRef(paste) {
  const s = S(), q = s.q, box = (n, label, mode = '') => `<div class="field"><label><span>${label}</span><input name="${n}" autocomplete="off"${mode}></label></div>`; let got;
  const r = await ask(`<h2>${paste ? s.add.bib : s.add.ref}</h2>${paste ? `<p class="say">${s.bibHow}</p><div class="field"><label><textarea name="bib" rows="7" placeholder="@article{…}" aria-label="BibTeX"></textarea></label></div>` : box('who', q.refWho) + box('year', q.refYear, ' inputmode="numeric" maxlength="4"') + box('title', q.title) + box('where', q.refWhere)}${acts(s.done)}`, b => b.querySelector('form').addEventListener('submit', e => got = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]))));
  if (r !== 'go' || !got) return; let text = got.bib; if (!paste) { if (!got.who && !got.title) return; const safe = x => x.replace(/[{}\\]/g, ''), key = (bare(got.who.split(/[,&]| et | and /)[0]).split(' ').at(-1) || 'ref') + got.year, taken = new Set(parseBib(valueOf('w.refs')).map(e => e.key)); let k = key; for (let n = 98; taken.has(k); n++) k = key + String.fromCharCode(n); text = `@article{${k}, author = {${safe(got.who).replace(/\s*(?:;|&| et )\s*/g, ' and ')}}, year = {${safe(got.year)}}, title = {${safe(got.title)}}, journal = {${safe(got.where)}}}`; }
  if (!text) return; const now = valueOf('w.refs').trim(); write('w.refs', (now ? now + '\n' : '') + text); repanel();
}

// ---------- Photo, pictures, signature ----------
const choose = input => new Promise(done => { const i = $(input); i.value = ''; i.onchange = () => done(i.files[0]); i.oncancel = () => done(null); i.click(); });
async function pictureFrom(file) { const url = URL.createObjectURL(file), img = new Image(); img.src = url; try { await img.decode(); } catch { URL.revokeObjectURL(url); throw 0; } return img; }
function store(canvas, type) { const id = newId() + (type === 'image/png' ? '.png' : '.jpg'); Native.picture(id, canvas.toDataURL(type, .9).split(',')[1]); PICS[id] = 'pic/' + id; return id; }
async function takePhoto() {
  const file = await choose('#pickPicture'); if (!file) return; let img; try { img = await pictureFrom(file); } catch { return tell(S().readFailed); }
  const s = S(), W = 240, H = 283, base = Math.max(W / img.naturalWidth, H / img.naturalHeight); let k = 1, x = (W - img.naturalWidth * base) / 2, y = (H - img.naturalHeight * base) / 3;
  const answer = await ask(`<h2>${s.movePhoto}</h2><div class="crop"></div><label class="field"><span>${s.size}</span><input type="range" min="1" max="3.5" step="0.01" value="1" class="bare"></label>${acts(s.use)}`, box => {
    const c = box.querySelector('.crop'), move = () => { const w = img.naturalWidth * base * k, h = img.naturalHeight * base * k; x = Math.min(0, Math.max(W - w, x)); y = Math.min(0, Math.max(H - h, y)); img.style.transform = `translate(${x}px, ${y}px) scale(${base * k})`; }; img.alt = ''; img.draggable = false; c.append(img); move(); const down = new Map(); let gap = 0;
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.clientX, e.clientY]); };
    c.onpointerup = c.onpointercancel = e => { down.delete(e.pointerId); gap = 0; };
    const zoom = (to, cx = W / 2, cy = H / 2) => { to = Math.min(3.5, Math.max(1, to)); x = cx - (cx - x) * to / k; y = cy - (cy - y) * to / k; k = to; box.querySelector('input').value = k; move(); };
    c.onpointermove = e => { const p = down.get(e.pointerId); if (!p) return; if (down.size === 1) { x += e.clientX - p[0]; y += e.clientY - p[1]; move(); } down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 2) { const [a, b] = [...down.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(k * g / gap); gap = g; } };
    box.querySelector('input').oninput = e => zoom(+e.target.value);
  });
  if (answer === 'go') { const c = document.createElement('canvas'), z = 600 / W; c.width = 600; c.height = 708; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 708); g.drawImage(img, x * z, y * z, img.naturalWidth * base * k * z, img.naturalHeight * base * k * z); state.me.photo = store(c, 'image/jpeg'); state.me.changed = Date.now(); touch(); repanel(); draw(); }
  URL.revokeObjectURL(img.src);
}
async function takePicture(i) {
  const file = await choose('#pickPicture'); if (!file) return; let img; try { img = await pictureFrom(file); } catch { return tell(S().readFailed); }
  const z = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'), png = /png|svg|gif/.test(file.type); c.width = Math.max(1, img.naturalWidth * z); c.height = Math.max(1, img.naturalHeight * z); const g = c.getContext('2d'); if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
  open.words[open.lang].figs[i].pic = store(c, png ? 'image/png' : 'image/jpeg'); touch(); repanel(); draw();
}
async function sign() {
  const s = S(), strokes = []; const answer = await ask(`<h2>${s.signHere}</h2><canvas class="pad"></canvas><div class="acts"><button type="button" id="wipe">${s.clear}</button><button class="go" value="go">${s.use}</button></div>`, box => {
    const c = box.querySelector('canvas'), z = devicePixelRatio || 1, r = c.getBoundingClientRect(), g = c.getContext('2d'); c.width = r.width * z; c.height = r.height * z; const paintAll = () => { g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, r.width, r.height); g.strokeStyle = '#1a2a86'; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(strokes.map(strokePath).join(''))); };
    const at = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); strokes.push([at(e)]); paintAll(); }; c.onpointermove = e => { if (!c.hasPointerCapture(e.pointerId)) return; const l = strokes.at(-1); for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(x), q = l.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.5) l.push(p); } paintAll(); };
    box.querySelector('#wipe').onclick = () => { strokes.length = 0; paintAll(); };
  });
  const all = strokes.flat(); if (answer !== 'go' || !all.length) return;
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]), x = Math.min(...xs) - 4, y = Math.min(...ys) - 4, w = Math.max(...xs) - x + 4, h = Math.max(...ys) - y + 4;
  state.me.sign = { path: strokes.map(strokePath).join(''), box: [x, y, w, h].map(n => +n.toFixed(1)).join(' '), pen: +Math.max(1.6, h / 40).toFixed(1) }; state.me.changed = Date.now(); touch(); repanel(); draw();
}
const strokePath = l => { const p = ([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1); if (l.length < 2) return `M${p(l[0])}l.1 .1`; let d = 'M' + p(l[0]); for (let i = 1; i < l.length - 1; i++) d += `Q${p(l[i])} ${p([(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2])}`; return d + 'L' + p(l.at(-1)); };

async function fromPdf() {
  const file = await choose('#pickPdf'); if (!file) return; const s = S(), d = open; tell(s.reading, [], true); let r; try { r = await readCv(await file.arrayBuffer()); } catch (e) { console.warn(e); return tell(s.readFailed); }
  if (!r) return tell(s.readNothing); if (open !== d) return quiet(); const l = r.lang, o = other(l), mine = state.me, LISTS = [['jobs', 'job', JOB, 'post'], ['works', 'prj', JOB, 'post'], ['studies', 'stu', PROOF, 'what'], ['certs', 'crt', PROOF, 'what']];
  const began = LISTS.some(([k]) => mine[k].length), had = copy({ me: mine, words: d.words, lang: d.lang }), how = began ? await ask(`<h2>${s.fromPdf}</h2>${['all', 'add'].map(k => `<button class="choice step" value="${k}"><b>${s.take[k][0]}</b><small>${s.take[k][1]}</small></button>`).join('')}`) : 'add'; if (!how || open !== d) return;
  const me = mine[l], w = d.words[l], all = how === 'all', n = k => s.q[k].split(',')[0].toLowerCase(), found = [], put = (x, k, v, name) => { if (!v) return; if (name) found.push(name); if (all || !(x[k] || '').trim()) x[k] = v; }; d.lang = l;
  put(me, 'name', r.name, n('name')); put(w, 'role', r.role, n('role')); put(w, 'about', r.about, HEAD[ui].me.toLowerCase()); if (r.reach) { found.push(n('reach')); for (const [k, v] of Object.entries(contactOf(r.reach))) put(me, k, v); } if (r.born && l === 'fr') put(me, 'born', r.born);
  for (const [k, kind, keys, title] of LISTS) { const got = r[k] || []; if (!got.length) continue; found.push(s.many[kind](got.length)); if (all) mine[k] = []; for (const x of got) if (all || !mine[k].some(y => y[l][title] === x[title] && y[l].when === x.when)) { const row = { id: newId(), en: blank(keys), fr: blank(keys) }; row[l] = { ...blank(keys), ...x }; mine[k].push(row); } }
  if (r.tongues) r.tongues = split(r.tongues).flatMap(x => /[,;]/.test(x) && levelNo(x) < 0 && x.split(/\s*[,;]\s*/).every(y => TONGUES.some(t => same(t[0], y) || same(t[1], y))) ? x.split(/\s*[,;]\s*/) : x).join('\n'); if (r.fun) r.fun = split(r.fun).map(big1).join('\n');
  put(w, 'skills', r.skills, n('skills')); put(me, 'tongues', r.tongues, n('tongues')); put(me, 'fun', r.fun, s.steps.fun.toLowerCase());
  for (const k of SAME.me) if (me[k] && (!mine[o][k].trim() || mine[o][k] === had.me[l][k])) mine[o][k] = me[k]; if (me.tongues && (all || !mine[o].tongues.trim())) mine[o].tongues = tongueIn(me.tongues, l, o); // names, addresses and years stand in both languages
  for (const [k, kind] of LISTS) for (const x of mine[k]) for (const p of SAME[kind]) if (!x[o][p] && x[l][p] && !(p === 'when' && /\p{L}/u.test(x[l][p]))) x[o][p] = x[l][p];
  mine.changed = Date.now(); touch(); toPage(); const undo = [[s.undo, () => { state.me = had.me; state.me.changed = Date.now(); d.words = had.words; d.lang = had.lang; d.changed = Date.now(); keepNow(); if (open) show('page'); }]]; tell(found.length ? s.read(found.join(', ')) : s.readNothing, began ? undo : [], true);
}

// ---------- Files ----------
// What the reader sees as the name of the file and the subject of the message: in the language of the document, never the app's own words.
const subjectOf = d => { const who = ownerOf(d)[d.lang].name, w = d.words[d.lang]; return d.kind === 'cv' ? ['CV', who].join(' ') : d.kind === 'paper' ? w.title || 'Article' : LETTERS[d.type].pages ? w.title || PAPERS[d.lang].project : LETTERS[d.type][d.lang].subject(letterWords(d, false)).replace(/[\s:,]*………/g, ''); };
const clean = s => s.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim();
function nameFor(d) {
  const w = d.words[d.lang], who = ownerOf(d)[d.lang].name, few = s => clean(s).split(' ').slice(0, 9).join(' ').slice(0, 60).trim();
  const base = (d.kind === 'cv' ? `CV ${few(who)}` : d.kind === 'letter' ? `${few(subjectOf(d))} ${few(who)}` : few(w.title || 'Article')).replace(/\s+/g, ' ').trim() || 'Grapheion', name = base.charAt(0).toUpperCase() + base.slice(1);
  const taken = n => state.docs.some(x => x !== d && x.file === n); let n = name; for (let i = 2; taken(n); i++) n = `${name} ${i}`; return d.file = n; // two documents never write over each other's files
}
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(s); };
const ready = async box => { await document.fonts.ready; await Promise.all([...box.querySelectorAll('img')].map(i => i.decode().catch(() => 0))); await Promise.all([...box.querySelectorAll('image')].map(i => { const p = new Image(); p.src = i.getAttribute('href'); return p.decode().catch(() => 0); })); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); };
async function toPdf(d, name, sheets, tall) {
  const post = tall === 1050, p = $('#print'), ground = d.shape === 'mt24' ? hueOf(d).paper : '#fff'; p.lang = d.lang; document.title = name;
  p.innerHTML = `<style>@page { size: 210mm ${post ? 262.5 : 297}mm; margin: 0; }</style>` + sheets.map(s => `<div class="leaf ink" style="--paper:${post ? 262.1 : 296.5}mm;${paint(d)};background:${ground}"><div class="pg" style="--h:${tall}">${s}</div></div>`).join(''); await ready(p);
  const r = await native('pdf', name + '.pdf', post); if (r.more === 'dialog') throw 'dialog'; p.innerHTML = ''; document.title = 'Grapheion'; return r; // the dialog of the phone still reads the sheets
}
async function produce(d = open, then) {
  const s = S(), tex = d.kind === 'paper' && d.form === 'tex', name = nameFor(d) + (tex ? ' LaTeX.zip' : '.pdf'), b = $('#get'); document.activeElement?.blur(); if (b) b.disabled = true; tell(s.working, [], true);
  try {
    let r; if (tex) r = await native('put', name, 'application/zip', b64(await texFolder(d))); else { const m = compose(d, false); r = await toPdf(d, name.slice(0, -4), m.sheets, m.tall); } if (!r.ok) throw 0;
    d.files = [{ name }]; keepNow(); if (then) { quiet(); return give(name, then, d); } tell(r.more === 'inside' ? s.noPermission : s.land, [[s.see, () => give(name, 'open', d)], [s.send, () => give(name, 'send', d)]], true);
  } catch (e) { if (e === 'dialog') tell(s.dialog, [], true); else { if (e) console.error(e); tell(s.failed); } } finally { if (b) b.disabled = false; }
}
async function give(name, how, d) { const r = await native(how, name, d ? subjectOf(d).trim() : 'Grapheion'); if (!r.ok) tell(r.more === 'gone' ? S().goneFile : S().noApp); }

// ---------- A copy of everything ----------
async function safe() {
  const pics = {}; for (const id of picturesIn(state)) { try { pics[id] = b64(new Uint8Array(await (await fetch('pic/' + id)).arrayBuffer())); } catch {} }
  const now = new Date(), name = `Grapheion copy ${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.json`, body = JSON.stringify({ app: 'grapheion', v: 2, me: state.me, docs: state.docs, pics });
  const r = await native('put', name, 'application/json', b64(new TextEncoder().encode(body))); if (!r.ok) return tell(S().failed); tell(r.more === 'inside' ? S().noPermission : S().land, [[S().send, () => give(name, 'send')]], true);
}
const picturesIn = s => [...new Set([s.me.photo, ...s.docs.flatMap(d => d.kind === 'paper' ? ['en', 'fr'].flatMap(l => d.words[l].figs.map(g => g.pic)) : [d.who?.photo])].filter(Boolean))];
// A copy comes from outside: only what this app itself would have written is taken from it.
const isId = x => typeof x === 'string' && /^[a-z0-9]{1,40}$/.test(x), str = x => typeof x === 'string' ? x : '', num = x => Number.isFinite(x) ? x : 0, oneOf = (x, list, or) => list.includes(x) ? x : or, texts = (x, keys) => Object.fromEntries((keys || Object.keys(x || {}).filter(k => /^\w{1,20}$/.test(k))).map(k => [k, str(x?.[k])]));
const born = p => ({ ...p, born: /^\d{4}-\d\d-\d\d$/.test(p.born) ? p.born : '' });
const soundRows = (list, keys) => (Array.isArray(list) ? list : []).map(j => j && isId(j.id) ? { id: j.id, en: texts(j.en, keys), fr: texts(j.fr, keys) } : null).filter(Boolean);
const soundMe = m => ({ jobs: soundRows(m.jobs, JOB), works: soundRows(m.works, JOB), studies: soundRows(m.studies, PROOF), certs: soundRows(m.certs, PROOF), en: born(texts(m.en, PERSON)), fr: born(texts(m.fr, PERSON)), photo: PICS[m.photo] ? m.photo : '', sign: m.sign && /^[MLQl\d. -]{5,60000}$/.test(m.sign.path) && /^[\d. -]{7,60}$/.test(m.sign.box) ? { path: m.sign.path, box: m.sign.box, pen: num(m.sign.pen) || 2 } : null, changed: num(m.changed) });
function sound(d) {
  if (!d || !isId(d.id) || !['cv', 'letter', 'paper'].includes(d.kind) || d.kind === 'letter' && !Object.hasOwn(LETTERS, d.type) || d.kind !== 'paper' && !Object.hasOwn(RULES, d.to)) return null;
  const lang = oneOf(d.lang, ['en', 'fr'], 'en'), paper = d.kind === 'paper', list = (x, keys) => (Array.isArray(x) ? x : []).filter(y => y && typeof y === 'object').slice(0, 200).map(y => texts(y, keys));
  const words = l => paper ? { ...texts(d.words?.[l], PAPER_WORDS), sections: list(d.words?.[l]?.sections, ['title', 'text']), checks: list(d.words?.[l]?.checks, ['belief', 'truth', 'source']), figs: list(d.words?.[l]?.figs, ['type', 'title', 'data', 'notes', 'tag', 'pic']).map(g => ({ ...g, type: oneOf(g.type, ['bars', 'columns', 'stars', 'picture'], 'bars'), pic: PICS[g.pic] ? g.pic : '' })) } : d.kind === 'cv' ? texts(d.words?.[l], OWN) : texts(d.words?.[l]);
  const good = { id: d.id, kind: d.kind, lang, shape: oneOf(d.shape, paper ? ['mt24', 'pinax'] : ['mt24', ...Object.keys(CV)], 'mt24'), colour: oneOf(d.colour, Object.keys(COLOURS), 'sea'), hue: oneOf(d.hue, Object.keys(HUES), 'indigo'), seal: d.seal !== false, words: { en: words('en'), fr: words('fr') }, changed: num(d.changed), made: num(d.made), files: [], sentTo: str(d.sentTo), sentOn: /^\d{4}-\d\d-\d\d$/.test(d.sentOn) ? d.sentOn : '', answer: str(d.answer), remind: oneOf(d.remind, [7, 14], 0) };
  for (const k of ['sealName', 'sealWord', 'file']) if (typeof d[k] === 'string') good[k] = d[k]; if (d.model) good.model = true;
  if (paper) Object.assign(good, { form: oneOf(d.form, ['summary', 'full', 'tex'], 'summary'), cite: oneOf(d.cite, ['apa', 'ieee'], 'apa') }); else good.to = d.to;
  if (d.kind === 'cv') Object.assign(good, { photo: !!d.photo, hide: (Array.isArray(d.hide) ? d.hide : []).filter(isId) }); if (d.kind === 'letter') Object.assign(good, { type: d.type, limit: str(d.limit).replace(/\D/g, ''), day: /^\d{4}-\d\d-\d\d$/.test(d.day) ? d.day : '' });
  try { compose(good, true); return good; } catch { return null; }
}
async function restore() {
  const file = await choose('#pickCopy'); if (!file) return; let c; try { c = JSON.parse(await file.text()); } catch {} if (c?.app !== 'grapheion' || !Array.isArray(c.docs) || !c.me?.en || !c.me.fr) return tell(S().notACopy);
  for (const [id, data] of Object.entries(c.pics || {})) if (/^[a-z0-9]+\.(png|jpg)$/.test(id) && typeof data === 'string' && !PICS[id]) { Native.picture(id, data); PICS[id] = 'pic/' + id; }
  let n = 0; for (const raw of c.docs) { const d = sound(raw); if (!d) continue; const i = state.docs.findIndex(x => x.id === d.id); if (i < 0) { state.docs.push(d); n++; } else if (d.changed > state.docs[i].changed) { d.files = state.docs[i].files || []; state.docs[i] = d; n++; } }
  const me = soundMe(upgrade({ ...c.me, en: texts(c.me.en), fr: texts(c.me.fr) })), newer = me.changed > (state.me.changed || 0), first = newer ? me : state.me, second = newer ? state.me : me; for (const k of ['jobs', 'works', 'studies', 'certs']) for (const j of second[k]) if (!first[k].some(x => x.id === j.id || ['studies', 'certs'].includes(k) && ['en', 'fr'].some(l => x[l].what && same(x[l].what, j[l].what)))) first[k].push(j); state.me = first;
  for (const l of ['en', 'fr']) for (const k of PERSON) if (!(first[l][k] || '').trim()) first[l][k] = second[l][k] || ''; first.photo ||= second.photo; first.sign ||= second.sign; // what one of them lacks, the other gives
  shelf = 'mine'; keepNow(); home(); tell(S().restored(n));
}

// The mentions [fig:2] in the text follow their figure when figures are moved or taken out; 0 stands for one that is gone.
function renumber(d, to, lang = d.lang) { const w = d.words[lang], go = (x, k) => { if (typeof x[k] === 'string') x[k] = x[k].replace(/\[fig:(\d+)\]/g, (_, n) => `[fig:${to(+n)}]`); }; ['abstract', 'method', 'points'].forEach(k => go(w, k)); w.sections.forEach(s => go(s, 'text')); w.checks.forEach(c => go(c, 'truth')); }

// ---------- What a tap does ----------
const DO = {
  prev: () => turnTo(leaf - 1), next: () => turnTo(leaf + 1),
  onward, look: () => show('look'), step: b => { run = null; listed = false; turnStep(b.dataset.id, 1); }, item: b => { item = b.dataset.id; show('write', 1); },
  async edit(at) { const id = await ask(`<h2>${S().edit}</h2>${contents(open)}`, box => { const b = typeof at === 'string' && box.querySelector(`[value="${at}"]`); if (b) { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); } }); if (id) { listed = true; turnStep(id, 1); } },
  fromPdf, photo: takePhoto, sign, pic: b => takePicture(+b.dataset.id), add: b => addTo(b.dataset.kind),
  tongue: b => turnTongue(+b.dataset.i), dropTongue: b => putTongue(+b.dataset.i, ''),
  async month(b) { // the first day chosen, the wheel of the last one comes by itself
    const key = b.dataset.for, q = S().q, single = !!b.dataset.single; let end = +b.dataset.end; for (;;) {
      const now = spanOf(valueOf(key)) || { a: null, b: null }, got = await pickMonth(single ? q.got : end ? q.to : q.from, end ? now.b || now.a : now.a, end && !single ? S().still : ''); if (got === undefined) return;
      now[end ? 'b' : 'a'] = got; if (now.a && now.b && order(now.b) < order(now.a)) [now.a, now.b] = [now.b, now.a]; writeBoth(key, l => spanText(now, l)); if (single || end || !got || now.b) return; end = 1;
    }
  },
  async day(b) { const key = b.dataset.for, iso = await pickDate(b.firstElementChild.textContent, daysIn(valueOf(key))[0], 1970, true); if (iso !== undefined) writeBoth(key, l => iso && dayText(iso, l)); },
  async days(b) {
    const key = b.dataset.for, q = S().q, days = daysIn(valueOf(key)); let end = +b.dataset.end; for (;;) {
      const iso = await pickDate(end ? q.to : q.from, days[end] || days[0], new Date().getFullYear() - 1, true); if (iso === undefined) return; days[end] = iso; if (days[0] && days[1] && days[1] < days[0]) days.reverse();
      writeBoth(key, l => { const [x, y] = [0, 1].map(i => days[i] && dayText(days[i], l)); return l === 'fr' ? [x && (y ? 'du ' : 'à partir du ') + x, y && (x ? 'au ' : 'jusqu’au ') + y].filter(Boolean).join(' ') : [x && 'from ' + x, y && (x ? 'to ' : 'until ') + y].filter(Boolean).join(' '); }); if (end || !iso || days[1]) return; end = 1;
    }
  },
  async iso(b) { const key = b.dataset.for, birth = key === 'me.born', had = valueOf(key), iso = await pickDate(b.firstElementChild.textContent, had || (birth ? '1995-01-01' : ''), birth ? 1940 : new Date().getFullYear() - 2, true); if (iso === undefined) return; write(key, iso); repanel(); },
  async option(b) {
    const key = b.dataset.for, l = open.lang, list = OPTIONS[key.split('.')[1]], had = valueOf(key), at = list.findIndex(p => same(p[ix(l)], had)), r = await wheels(b.firstElementChild.textContent, [{ list: [...list.map((p, i) => [String(i), big1(p[ix(l)])]), ['*', S().elsewhere + '…']], at: at >= 0 ? at : had ? list.length : 0 }], { typed: S().typeIt, had: at < 0 ? had : '' });
    if (!r) return; if (r.values[0] === '*') { if (r.typed) { write(key, r.typed); repanel(); } } else writeBoth(key, x => list[r.values[0]][ix(x)]);
  },
  async greet() { const l = open.lang, had = valueOf('w.reader^t'), r = await wheels(S().q.greet, [{ list: GREETED[l].map(x => [x, x]), at: Math.max(0, GREETED[l].indexOf(had)) }], { clear: true }); if (r) { write('w.reader^t', r.how === 'clear' ? '' : r.values[0]); repanel(); } },
  moreLine(b) { const key = b.dataset.for, tie = b.dataset.tie, boxes = $('.panel').querySelectorAll('.cell'), mine = [...boxes].filter(x => x.querySelector(`[data-k^="${key}${tie}"]`)), blankOne = mine.find(x => [...x.querySelectorAll('input')].every(i => !i.value.trim())); if (!blankOne) { const [x, k] = place(key); x[k] = (x[k] || '') + (tie === '|' ? ' | ' : '\n'); panel(); } const at = blankOne ? mine.indexOf(blankOne) : mine.length; $('.panel').querySelector(`[data-k^="${key}${tie}${at}"]`)?.focus(); },
  cutLine(b) {
    const key = b.dataset.for, bar = b.dataset.tie === '|', [x, k] = place(key), l = (x[k] || '').split(bar ? '|' : '\n'), [gone] = l.splice(+b.dataset.i, 1), pairs = pairsFor(key), twinned = ['own.skills', 'me.fun'].includes(key) && twin(pairs, gone || '', open.lang); x[k] = l.join(bar ? '|' : '\n');
    if (twinned) { open.lang = other(open.lang); const [y, m] = place(key); open.lang = other(open.lang); y[m] = split(y[m] || '').filter(v => !same(v, twinned)).join('\n'); } if (ofMe(key)) state.me.changed = Date.now(); touch(); redraw(); repanel();
  },
  chip(b) {
    const key = b.dataset.for, how = b.dataset.how, p = (how === 'line' ? pairsFor(key) : key === 'w.with' ? JOINED : pairsFor(key))[b.dataset.i], had = valueOf(key), add = p[ix(open.lang)];
    if (how === 'line') { writeBoth(key, (l, text) => split(text).some(x => same(x, p[ix(l)])) ? text : [...split(text), p[ix(l)]].join('\n')); return; }
    write(key, how === 'list' ? [had.trim(), add].filter(Boolean).join(', ') : (had.trim() ? had.trim() + ' ' : '') + add); repanel(); if (how === 'say') { const t = $(`.panel [data-k="${key}"]`); if (/\s$/.test(add)) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
  },
  cutRef(b) { const [x, k] = place('w.refs'), had = x[k], e = parseBib(had)[b.dataset.i], piece = e.raw || e.src, at = had.indexOf(piece), now = at < 0 ? parseBib(had).filter((_, i) => i !== +b.dataset.i).map(v => v.raw || v.src).join('\n') : (had.slice(0, at) + had.slice(at + piece.length)).replace(/\n\s*\n+/g, '\n').trim(); write('w.refs', now); repanel(); tell(S().gone, [[S().undo, () => { x[k] = had; keepNow(); if (open) { repanel(); draw(); } }]]); },
  cutLink(b) { const n = +b.dataset.i, gone = split(ownerOf(open)[open.lang].link)[n]; writeBoth('me.link', (l, had) => split(had).filter(x => x !== gone).join('\n')); },
  dropPhoto() { const old = state.me.photo; state.me.photo = ''; state.me.changed = Date.now(); touch(); repanel(); draw(); tell(S().gone, [[S().undo, () => { state.me.photo = old; keepNow(); if (open) { repanel(); draw(); } }]]); },
  dropSign() { const old = state.me.sign; state.me.sign = null; state.me.changed = Date.now(); touch(); repanel(); draw(); tell(S().gone, [[S().undo, () => { state.me.sign = old; keepNow(); if (open) { repanel(); draw(); } }]]); },
  up(b) { const [list, i] = listOf(b.dataset.id); if (i < 1) return; [list[i - 1], list[i]] = [list[i], list[i - 1]]; const [k] = b.dataset.id.split('.'); if (k === 'fig') renumber(open, n => n === i ? i + 1 : n === i + 1 ? i : n); item = `${k}.${i - 1}`; touch(); panel(); draw(); },
  drop(b) { const d = open, [k] = b.dataset.id.split('.'), [list, i] = listOf(b.dataset.id), [gone] = list.splice(i, 1), lang = d.lang, mine = ['job', 'prj', 'stu', 'crt'].includes(k); if (mine) state.me.changed = Date.now(); if (k === 'fig') renumber(d, n => n === i + 1 ? 0 : n > i + 1 ? n - 1 : n); touch(); item = null; show('write', -1); if (gone && !isEmpty(gone)) tell(S().gone, [[S().undo, () => { list.splice(i, 0, gone); d.changed = Date.now(); if (mine) state.me.changed = Date.now(); if (k === 'fig') renumber(d, n => n === 0 ? i + 1 : n > i ? n + 1 : n, lang); keepNow(); if (open) { repanel(); draw(); } }]]); },
  async tool(b) {
    const t = $(`.panel [data-k="${b.dataset.for}"]`), a = t.selectionStart, z = t.selectionEnd, had = t.value.slice(a, z), w = open.words[open.lang]; let put, back = 0;
    if (b.dataset.tool === 'eq') { put = `$${had}$`; back = had ? 0 : 1; } else if (b.dataset.tool === 'it') { put = `*${had}*`; back = had ? 0 : 1; } else if (b.dataset.tool === 'li') put = (a && t.value[a - 1] !== '\n' ? '\n' : '') + '- ' + had;
    else if (b.dataset.tool === 'fig') { const n = w.figs.length; const k = n > 1 ? await ask(`<h2>${S().figure}</h2>${choices(w.figs.map((g, i) => [String(i + 1), `${i + 1}. ${g.title || S().figure}`]))}`) : '1'; if (!k) return; put = `[fig:${k}]`; }
    else { const keys = parseBib(w.refs || '').filter(e => e.key); if (!keys.length) return tell(S().noKeys); const k = await ask(`<h2>${S().chooseCite}</h2>${choices(keys.map(e => [e.key, `${shortNames(e, open.lang === 'fr')} ${yearOf(e)}. ${(e.title || '').slice(0, 70)}`]))}`); if (!k) return; put = `[@${k}]`; }
    t.focus(); t.setRangeText(put, a, z, 'end'); t.selectionStart = t.selectionEnd = a + put.length - back; t.dispatchEvent(new Event('input', { bubbles: true }));
  }
};
$('#desk').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) DO[b.dataset.act](b); else if (e.target.closest('#get')) produce(); });
$('.shelves').addEventListener('change', e => { shelf = e.target.value; home(); $('#home').scrollTop = 0; $(`.shelves [value="${shelf}"]`).focus(); });
$('.goods').addEventListener('click', async e => {
  const b = e.target.closest('button'), s = S(), find = id => state.docs.find(d => d.id === id); if (!b) return; if (b.dataset.kind) return begin(b.dataset.kind); if (b.dataset.open) return enter(find(b.dataset.open), b);
  if (b.dataset.more) { const d = find(b.dataset.more), a = await ask(`<h2>${esc(called(d))}</h2>${choices([['send', d.kind === 'paper' && d.form === 'tex' ? s.sendTex : s.sendPdf], ['again', s.again], ['remove', s.remove]])}`); if (a) (a === 'again' ? again : a === 'remove' ? remove : x => produce(x, 'send'))(d); return; }
  const some = state.docs.length, a = await ask(`<h2>${s.backup}</h2><p class="say">${some ? s.safeHow : s.safeNone}</p>${choices([...some ? [['safe', s.safe]] : [], ['restore', s.restore]])}`); if (a) (a === 'safe' ? safe : restore)();
});
function again(was) { const d = { ...copy(was), id: newId(), changed: Date.now(), files: [], file: '' }; state.docs.unshift(d); keepNow(); home(); }
function remove(d) { const i = state.docs.indexOf(d); state.docs.splice(i, 1); keepNow(); home(); tell(S().gone, [[S().undo, () => { state.docs.splice(i, 0, d); keepNow(); if (!open) home(); }]]); }
$('#back').addEventListener('click', () => { near = null; document.activeElement?.blur(); goBack(); }); $('#mini').addEventListener('click', toPage);
$('#lang').addEventListener('click', async () => { const a = await ask(`<h2>${S().languages}</h2>${choices([['en', 'English'], ['fr', 'Français']], ui)}`); if (!a || a === ui) return; ui = state.ui = a; keepNow(); speak(); });
// A tap on the page opens the field that writes it; a tap while leaning steps back; a stroke sideways turns the sheet.
let from = null;
$('.stage').addEventListener('pointerdown', e => from = [e.clientX, e.clientY]);
$('.stage').addEventListener('pointerup', e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) { from = 'moved'; turnTo(leaf - Math.sign(x)); } });
$('.stage').addEventListener('click', e => { if (from === 'moved' || e.target.closest('button, pre')) return; if (near) { document.activeElement?.blur(); lean(null); return; } const f = e.target.closest('[data-f]')?.dataset.f, key = f && fieldOf(f); if (key) goTo(key); });
const typing = e => $('#desk').classList.toggle('typing', e.type === 'focusin' && !!e.target.dataset.k);
$('.panel').addEventListener('focusin', typing); $('.panel').addEventListener('focusout', typing);
$('.panel').addEventListener('focusin', e => { const k = e.target.dataset.k; if (k) quiet(); if (k && view === 'write' && wide.matches && !/^d\.limit/.test(k)) lean(k); });
$('.panel').addEventListener('input', e => { const t = e.target, k = t.dataset.k; if (!k) return; if (t.tagName === 'TEXTAREA') grow(t); if (k === 'd.limit') t.value = t.value.replace(/\D/g, '').slice(0, 5); write(k, t.value); });
// The key at the corner of the keyboard goes on to the next box; in a list it opens a new one; after the last box the keyboard leaves.
$('.panel').addEventListener('keydown', e => {
  const t = e.target; if (e.key !== 'Enter' || t.tagName !== 'INPUT' && t.rows !== 1 || !t.dataset.k || e.isComposing) return; e.preventDefault(); const all = [...$('.panel').querySelectorAll('input[data-k], textarea[data-k]')], i = all.indexOf(t), list = t.closest('.lines'), more = list?.nextElementSibling;
  if (list && t === [...list.querySelectorAll('input, textarea')].at(-1) && t.value.trim()) return DO.moreLine(more); if (all[i + 1]) all[i + 1].focus(); else t.blur();
});
$('.panel').addEventListener('change', e => {
  const t = e.target, d = open, on = t.dataset.on; if (t.dataset.k) return;
  if (on) { if (on.startsWith('job.')) { const id = on.slice(4); d.hide = d.hide.filter(x => x !== id); if (!t.checked) d.hide.push(id); } else { d[on] = t.checked; } touch(); if (!on.startsWith('job.')) { repanel(); $(`[data-on="${on}"]`)?.focus({ preventScroll: true }); } draw(); return; }
  if (t.name.startsWith('type.')) { d.words[d.lang].figs[t.name.slice(5)].type = t.value; touch(); repanel(); draw(); return; }
  d[t.name] = t.value;
  near = null; leaf = 0; touch(); repanel(); draw();
});
let across = innerWidth;
addEventListener('resize', () => { if (open) { if (across !== innerWidth) { if (view === 'page') panel(); $('.panel').querySelectorAll('textarea').forEach(grow); } if (across !== innerWidth || view !== 'write' || wide.matches) draw(); const a = document.activeElement; if (a?.dataset?.k) a.scrollIntoView({ block: 'nearest' }); } else if (across !== innerWidth) fit($('#home')); across = innerWidth; });

function speak() { document.documentElement.lang = ui; $('#pickPicture').setAttribute('aria-label', S().choosePicture); if (open) { panel(); draw(); } else home(); }
(async () => {
  let news = ''; try { state = JSON.parse(Native.load() || 'null'); if (state) Native.wasGood(); } catch { try { state = JSON.parse(Native.loadOlder()); news = 'older'; } catch { state = null; news = 'lost'; } }
  if (!state) { state = fresh(); state.ui = navigator.language?.startsWith('fr') ? 'fr' : 'en'; }
  upgrade(state.me); state.docs = state.docs.filter(d => !d.sample); state.docs.forEach(d => { upgrade(d.who); for (const k of ['sentTo', 'sentOn', 'answer', 'remind', 'made']) delete d[k]; }); state.v = 2; shelf = state.docs.length ? 'mine' : 'make'; // the examples of the first versions leave the shelf
  ui = state.ui || 'en'; const used = picturesIn(state); used.forEach(id => PICS[id] = 'pic/' + id); if (!news) Native.keepPictures(used.join(' '), state.docs.flatMap(d => (d.files || []).map(f => f.name)).join('\n'));
  document.documentElement.style.setProperty('--phone', Math.min(1.3, Math.max(.9, Native.textSize()))); document.body.append(bench); await Promise.race([document.fonts.load('400 16px Commissioner').then(() => document.fonts.load('900 16px Fraunces')), new Promise(r => setTimeout(r, 1500))]); speak();
  if (still.matches) drawMark(); else { const t0 = performance.now(), go = t => { const k = Math.min(1, (t - t0) / 900); drawMark(Math.max(.02, 1 - (1 - k) ** 2)); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
  document.fonts.addEventListener?.('loadingdone', () => { drawnPages.clear(); if (open) redraw(); }); if (news) tell(S()[news], [], true);
})();
