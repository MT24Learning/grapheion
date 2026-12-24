// Reads an old CV: from the letters on the pages of a PDF to name, contact, posts, education, skills and languages. Nothing leaves the phone.
const bare = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const HEADINGS = {
  jobs: /^((work|professional|employment|relevant|career|job) )*(experiences?|history|employment)$|^(mes |parcours |experiences? )*(professionnel(le)?s?|experiences?)( professionnel(le)?s?)?( (et )?(stages?|internships?))?$|^(parcours|career|carriere|stages?( et emplois?)?|experiences?( et| and)? stages?|internships?|emplois?)$/,
  study: /^(academic |my )?(education|studies|qualifications|academic background|background)( and (training|qualifications))?$|^(mes |ma )?(formations?|etudes|diplomes?|cursus|scolarite|parcours (scolaire|academique|universitaire))( (et|initiales?|academiques?|scolaires?|universitaires?|professionnelles?)( diplomes?| formations?)?)?$|^(education|diplomes?|etudes) (and|et) (training|formations?|diplomes?)$/,
  skills: /^((key|core|technical|digital|personal|professional|soft|hard|it|computer) )*(skills?|competenc(e|ies)|expertise|tools)( and tools| summary)?$|^(mes )?(competences?|savoir faire|atouts|informatique|logiciels|outils|qualites)( (cles|techniques|informatiques|personnelles|professionnelles|digitales|numeriques|et .*))?$/,
  tongues: /^(langues?|languages?|competences linguistiques|language skills|linguistic skills)( (parlees|spoken|et .*|and .*))?$/,
  extra: /^(certificates?|certifications?|certificats?|courses|licen[cs]es( and certifications)?|training|awards|prizes|formations? (complementaires?|continues?|courtes)|attestations?|distinctions|(training|courses) and certificat(es|ions))$/,
  about: /^((professional|personal|career) )?(summary|profile|statement|objective)$|^(about( me)?|profil( professionnel| personnel)?|a propos( de moi)?|objectif(s)?( professionnels?)?|presentation|resume|qui suis je)$/,
  reach: /^(contacts?|contact (details|me|information)|me contacter|coordonnees|personal (details|information)|informations?( personnelles?)?|etat civil|adresse|address)$/,
  fun: /^((personal )?interests?|hobbies( and interests)?|centres? d interets?|loisirs|passions?)$/,
  works: /^((key|selected|personal|main|mes|principaux|side|open source|research|academic) )*(projets?|projects?|realisations?|publications?)( (cles?|personnels?|professionnels?|realises?|academiques?|scolaires?|universitaires?|principaux|techniques?|menes?|de fin d etudes?|open source|zenodo|(et|and) .*))?$|^(research|recherches?|travaux)( (et|and|scientifiques?|publications?|experience|projects?|academi\w+)( .*)?)?$|^(activites?( .*)?|volunteer(ing)?( experience| work)?|benevolat|vie associative|engagements?( .*)?)$/,
  more: /^(divers|autres?( informations?)?|additional information|informations? complementaires?|miscellaneous|other)$/,
  other: /^(references?|referees?)$/
};
const LOOSE = Object.entries(HEADINGS).map(([k, r]) => [k, new RegExp(r.source.replace(/ /g, ' ?'))]); // for headings set l i k e t h i s
const headingOf = s => { if (s.length > 90) return ''; const b = bare(s.replace(/^[\d.\s]+/, '')), w = b.split(' '); if (!b || b.length > 60) return ''; if (w.length > 4 && b.length / w.length < 3.1) { const one = b.replace(/ /g, ''); for (const [k, r] of LOOSE) if (r.test(one)) return k; } if (b.length < 43) for (const k in HEADINGS) if (HEADINGS[k].test(b)) return k; return ''; };
const MONTH = '(?:jan(?:uary|vier|v)?|f[ée]v(?:rier|r)?|feb(?:ruary)?|mar(?:ch|s)?|apr(?:il)?|avr(?:il)?|may|mai|june?|juin|juil(?:let)?|july?|aug(?:ust)?|ao[uû]t|sep(?:t(?:ember|embre)?)?|oct(?:ober|obre)?|nov(?:ember|embre)?|d[ée]c(?:ember|embre)?)\\.?';
const POINT = `(?:(?:\\d{1,2}\\s+)?${MONTH}\\s*,?\\s*(?:19|20)\\d\\d|(?:\\d{1,2}[/.])?\\d{1,2}[/.-](?:19|20)\\d\\d|(?<!\\d)(?:19|20)\\d\\d)(?![\\d.,]\\d|\\d)`, NOW = "(?:today|present|now|current|date|ongoing|aujourd['’]?hui|pr[ée]sent|actuel(?:lement)?|en cours|ce jour|maintenant)";
const RANGE = new RegExp(`(?:(?:depuis|since|from|de|du|d['’])\\s+)?(${POINT}|${MONTH})\\s*(?:[–—−-]+|→|/|\\s(?:to|until|a|à|au)\\s|jusqu['’]?[àa]u?)\\s*(${POINT}|${NOW})`, 'i'), SINCE = new RegExp(`(?:depuis|since)\\s+(?:le\\s+)?${POINT}`, 'i'), ONE = new RegExp(POINT, 'i');
const HALF = new RegExp(`^\\s*(?:${POINT}|${MONTH})\\s*[–—−-]\\s*(?:${MONTH})?\\s*$`, 'i'), EVERY = new RegExp(POINT, 'gi'), dateIn = (s, single) => (RANGE.exec(s) || SINCE.exec(s) || single && s.match(EVERY)?.slice(-1) || [''])[0]; // of several single dates the last one counts: ISO 9001:2015, May 2022
const BULLET = /^\s*(?:[•●○◦▪■□◆◇➢➤►▶✓✔❖*·∙\uf0b7\uf0a7\uf0d8§]|[-–—](?=\s))\s*/u, MAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/, PHONE = /(?:\+|\b0)[\d\s().-]{8,18}\d/, ORCID = /\b\d{4}-\d{4}-\d{4}-\d{3}[\dX]\b/, LINK = /(?:https?:\/\/|www\.)\S+|\b(?:linkedin|github|gitlab|orcid)\.\w+\/\S+/i;
const LAND = /\b(?:maroc|morocco|france|belgi(?:um|que)|suisse|switzerland|canada|usa|united states|états-unis|uk|united kingdom|royaume-uni|algérie|algeria|tunisie|tunisia|spain|espagne|germany|allemagne|italy|italie|sénégal|senegal|[A-Z]{2})\s*$/i, STREET = /\b(?:rue|avenue|av\.|boulevard|bd|lotissement|quartier|hay|résidence|appt?|street|st\.|road|rd\.|lane|drive)\b/i, isPlace = s => s.length < 70 && !/[.!;]$/.test(s) && (STREET.test(s) && /^\W*(?:\d|n°|\p{L}+\.?\s)/u.test(s) && /\d/.test(s) && !/[£$€%]/.test(s) || /,/.test(s) && LAND.test(s) && !TITLE.test(s));
const TITLE = /\b(?:engineer|manager|technician|assistant|analyst|teacher|tutor|developer|director|officer|nurse|designer|consultant|intern|trainee|supervisor|coordinator|accountant|driver|cashier|researcher|lecturer|head|lead|ing[ée]nieure?|technicien(?:ne)?|responsable|chef(?:fe)?|assistante?|comptable|infirmi[eè]re?|enseignante?|professeure?|d[ée]veloppeu(?:r|se)|direct(?:eur|rice)|charg[ée]e?|stagiaire|agente?|coordinat(?:eur|rice)|superviseu(?:r|se)|vendeu(?:r|se)|caissi[eè]re?|conduct(?:eur|rice)|ouvri[eè]re?|secr[ée]taire|op[ée]rat(?:eur|rice)|consultante?)\b/i, PRIVATE = /^(?:n[ée]e?\s+le|date (?:de naissance|of birth)|born|birth|nationalit|situation (?:familiale|de famille)|marital|c[ée]libataire|mari[ée]e?\b|single\b|married|permis\b|driving licen|\d+ ans)/i;
const ORG = /\b(?:ltd|limited|inc|llc|plc|gmbh|sarl|sas|s\.a\.?|school|college|university|hospital|group|company|co\.|société|groupe|école|lycée|collège|université|hôpital|clinique|cabinet|h[ôo]tel|banque|bank|commune|ministère|ministry|laboratoires?|agency|agence|restaurant|office|council)\b/i;
const trimmed = s => s.replace(BULLET, '').replace(/^[\s|,;:–—-]+|[\s|,;:–—-]+$/g, '').replace(/\s+/g, ' ').trim();

// The letters of one page, gathered into pieces of a line, then put in the order in which a person reads them.
function piecesOf(items) {
  const words = items.filter(i => i.str.trim()).map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || i.height || 10, font: i.fontName, url: '', up: Math.abs(i.transform[1]) > Math.abs(i.transform[0]) * .04 })).filter(i => !i.up);
  words.sort((a, b) => b.y - a.y || a.x - b.x); const rows = [];
  for (const w of words) { const r = rows.find(r => Math.abs(r.y - w.y) < Math.min(r.h, w.h) * .45); if (r) r.words.push(w); else rows.push({ y: w.y, h: w.h, words: [w] }); }
  for (const r of rows) r.words = r.words.filter(w => { const home = rows.find(q => q !== r && w.h < q.h * .8 && Math.abs(q.y - w.y) < q.h * .5 && q.words.some(b => w.x - b.x - b.w > -2 && w.x - b.x - b.w < b.h * .3)); if (home) home.words.push(w); return !home; }); // a small raised letter, as in 5e, goes back to its word
  const out = [];
  for (const r of rows) {
    r.words.sort((a, b) => a.x - b.x); let p = null;
    for (const w of r.words) { const gap = p ? w.x - (p.x + p.w) : 0; if (p && gap < Math.max(p.h, w.h) * (BULLET.test(p.s + ' ') && p.s.trim().length < 2 ? 3 : 1.6) && !(gap > p.h * .5 && w.h < p.h * .8 && p.font === w.font) && !(gap > p.h * .9 && p.font !== w.font) && !(gap > p.h * .6 && (onlyDate(p.s) || HALF.test(p.s) || onlyDate(w.s)))) { p.s += (gap > p.h * .16 && !/\s$/.test(p.s) && !/^\s/.test(w.s) ? ' ' : '') + w.s; p.w = Math.max(p.w, w.x + w.w - p.x); p.h = Math.max(p.h, w.h); p.fonts.push([w.font, w.s.trim().length]); p.url ||= w.url; } else out.push(p = { ...w, y: r.y, fonts: [[w.font, w.s.trim().length]] }); }
  }
  return out;
}
function inOrder(pieces, width) {
  let best = null; // a straight gap down the page, with writing on both sides, makes two columns
  for (let x = width * .2; x < width * .8; x += 4) { const cross = pieces.filter(p => p.x < x - 2 && p.x + p.w > x + 2).length, left = pieces.filter(p => p.x + p.w <= x + 2), right = pieces.filter(p => p.x >= x - 2); if (left.length < 5 || right.length < 5 || cross > pieces.length * .14) continue; const score = cross * 4 + Math.max(0, 9 - Math.min(left.length, right.length)); if (!best || score < best.score) best = { x, score, left, right }; }
  const rows = l => l.slice().sort((a, b) => Math.abs(a.y - b.y) < 3 ? a.x - b.x : b.y - a.y), join = l => { const o = []; for (const p of rows(l)) { const q = o.at(-1); if (q && Math.abs(q.y - p.y) < 3) { q.s += ' \t ' + p.s; q.w = p.x + p.w - q.x; q.h = Math.max(q.h, p.h); q.parts.push(p); } else o.push({ ...p, parts: [p] }); } return o; };
  const dated = l => l.filter(p => dateIn(p.s, true) && trimmed(p.s.replace(dateIn(p.s, true), '')).length < 4).length;
  const beside = (a, b) => a.filter(p => b.some(q => Math.abs(p.y - q.y) < 2.5)).length / a.length, short = l => l.reduce((n, p) => n + p.s.length, 0) / l.length < 26, small = best && (best.left.length < best.right.length ? [best.left, best.right] : [best.right, best.left]);
  if (small && short(small[0]) && beside(...small) > .62 && !(small[0] === best.right && small[0].some(p => headingOf(p.s)))) best = null; // notes at the end of the lines, not a column of their own
  // Dates alone on one side belong to the lines beside them: that is one column, not two.
  if (!best || dated(best.left) > best.left.length * .55 || dated(best.right) > best.right.length * .55) return join(pieces);
  const out = [], mid = best.x, wide = pieces.filter(p => p.x < mid - 2 && p.x + p.w > mid + 2).sort((a, b) => b.y - a.y); let L = [], R = [];
  const flush = y => { const a = L.filter(p => p.y > y), b = R.filter(p => p.y > y); L = L.filter(p => p.y <= y); R = R.filter(p => p.y <= y); out.push(...join(a), ...join(b)); }; L = best.left.slice(); R = best.right.slice().filter(p => !L.includes(p));
  // A long line across both columns only divides them when it stands above or below their body.
  const top = Math.max(...L.map(p => p.y), ...R.map(p => p.y)); for (const p of wide) { if (p.y > top - 160) { flush(p.y); out.push(p); } else R.push(p); } flush(-1e9); return out;
}

const DOT = /^\s*[•●○◦▪■□◆◇➢➤►▶✓✔❖*·∙\uf0b7\uf0a7\uf0d8§]\s*/u, softly = (s, dots) => s.replace(dots, '').replace(/\s+/g, ' ').trim();
// ---------- Lists with their dates in a column of their own, on the left or on the right ----------
const onlyDate = s => { const d = dateIn(s, true); return d && trimmed(s.replace(d, '')).replace(/[()]/g, '').trim().length < 3 ? d : ''; };
const strongLine = (l, body) => l.parts.every(p => p.fonts.every(([f, n]) => !n || f !== body)), tidyDate = d => trimmed(d).replace(/\s*[–—−-]+\s*/g, (x, k, all) => /\d[-]\d{4}$/.test(all) && !/\s/.test(x) && k < 3 ? x : ' – ');
const glued = (a, b) => !a ? b : /\p{L}-$/u.test(a) ? (/^\p{Ll}/u.test(b) ? a.slice(0, -1) + b : a + b) : /[\p{L}\d]\/$/u.test(a) ? a + b : a + ' ' + b;
const mainFont = p => p.fonts.reduce((a, b) => b[1] > a[1] ? b : a)[0];
// Does this line only go on because the one above was full? It does when its first word had no room left up there.
function goesOn(a, b, strict) {
  if (!a || !b || a.page !== b.page || Math.abs(a.h - b.h) > .4 || a.y - b.y > a.h * 2.1 || a.y <= b.y) return false; const last = a.parts.at(-1), first = b.parts[0], wide = first.w / Math.max(1, first.s.trim().length), word = first.s.trim().split(/\s+/)[0]; if (mainFont(last) !== mainFont(first) && !/^\p{Ll}/u.test(word)) return false;
  const room = a.edge - (last.x + last.w); if (room > wide * (word.length + 1.6)) return false; return /^[\p{Ll}\d(–—&]/u.test(word) || (strict ? /(?:^|[\s'’])(?:de|du|des|la|le|les|et|en|à|au|aux|pour|of|in|and|the|for|to|at)$|[,&/·•|;–—-]$/i.test(a.s.trim()) : !/[.;:!?]$/.test(a.s.trim()));
}
// Sets a mark on every line that opens an item: by its dot, or where dots are only drawn, by standing further in.
function marked(list, base) {
  const dots = list.some(l => l.parts.some(p => DOT.test(p.s))) ? DOT : list.some(l => BULLET.test(l.s)) ? BULLET : null; if (dots) return list.map(l => ({ ...l, dot: l.parts.some(p => dots.test(p.s) && (p === l.parts[0] || l.parts.length > 1 && onlyDate(l.parts[0].s))) }));
  const inner = l => { const p = l.parts.find(p => !onlyDate(p.s)); return !!p && p.x > base + 4 && p.x < base + 60; }; let before = null; return list.map(l => { const on = inner(l), r = { ...l, dot: on && !(before && inner(before) && goesOn(before, l)), drawn: on }; before = l; return r; });
}
const pitchOf = rows => { const g = rows.slice(1).map((r, i) => rows[i].y - r.y).filter(x => x > 4 && x < 60).sort((a, b) => a - b); return g[g.length >> 2] || 14; };
// Gives back [{ group, what, badge, when, sub, did, lines }], or null when the dates do not stand apart from the writing.
function tabled(list, body) {
  const dots = list.some(l => l.parts.some(p => DOT.test(p.s))) ? DOT : BULLET; list = list.filter(l => l.s.trim()).map(l => ({ ...l, parts: l.parts.map(p => ({ ...p })) })); // where real dots are used, a dash is only a dash
  for (let i = 0; i + 1 < list.length; i++) for (const n of [1, 2]) { const a = list[i], b = list[i + n], p = a.parts[0], q = b?.parts[0]; if (!q || a.parts.length < 2 || a.page !== b.page || Math.abs(p.x - q.x) > 3 || a.y - b.y > a.h * 2.4) continue; const both = p.s.trim() + ' ' + q.s.trim(); if (!RANGE.test(both) || onlyDate(both).length <= onlyDate(p.s).length) continue; p.s = both; b.parts.shift(); if (!b.parts.length) list.splice(i + n, 1); else b.s = b.parts.map(x => x.s).join(' \t '); break; }
  const lead = list.map(l => l.parts.length > 1 && (onlyDate(l.parts[0].s) ? l.parts[1] : onlyDate(l.parts.at(-1).s) && l.parts[0])).filter(Boolean).map(p => p.x).sort((a, b) => a - b), base = lead[lead.length >> 1] ?? 0; list = marked(list, base);
  const rows = list.filter(l => l.s.trim()).map(l => { const p = l.parts, at = p.length < 2 ? -1 : onlyDate(p[0].s) ? 0 : onlyDate(p.at(-1).s) ? p.length - 1 : -1, rest = p.filter((_, i) => i !== at); return { ...l, when: at < 0 ? '' : onlyDate(p[at].s), rest: rest.map(x => softly(x.s, l.drawn ? /^$/ : dots)).filter(Boolean), dot: l.dot && at !== 0 || dots.test(rest[0].s) && !l.drawn, strong: strongLine({ parts: rest }, body), font: mainFont(rest[0]), h: rest[0].h, x: rest[0].x }; });
  const starts = rows.filter(r => r.when), dated = rows.filter(r => !r.dot && dateIn(r.s) && trimmed(r.s).length < 130); if (!starts.length || starts.some(r => r.dot) || starts.length < dated.length * .6) return null;
  const pitch = pitchOf(rows), first = rows.findIndex(r => r.when), heads = rows.filter((r, i) => rows[i + 1]?.when && r.strong && !r.when && !r.dot && r.rest.join(' ').length < 90 && (i === 0 || r.page !== rows[i - 1].page || rows[i - 1].y - r.y > pitch * 1.15));
  if (first > 0 && (!heads.includes(rows[first - 1]) || heads.length > starts.length * .7 || starts.every(r => !r.strong) && heads.length === starts.length)) return null; // the title stands above its date: another kind of list
  const out = []; let group = '', now = null;
  rows.forEach((r, i) => {
    if (heads.includes(r)) { group = r.rest.join(' '); now = null; return; } const before = rows[i - 1], gap = before && before.page === r.page ? before.y - r.y : 0;
    if (r.when) { out.push(now = { group, what: r.rest[0] || '', badge: r.rest.slice(1).join(', '), when: tidyDate(r.when), sub: '', did: [], h: r.h, font: r.font, strong: r.strong, turn: r.rest.length ? 0 : 1, tail: false }); return; }
    if (!now) return; const text = r.rest.join(', ').trim(); if (!text) return;
    if (!now.what || !now.sub && !now.did.length && !r.dot && r.font === now.font && Math.abs(r.h - now.h) < .3 && gap < now.h * 1.75 && goesOn(before, r, !now.strong && !/\s·\s/.test(now.what))) { now.what = glued(now.what, text); return; } // a long title takes a second line
    if (r.dot || now.tail) { if (r.dot || !rows.some(x => x.dot) && !goesOn(before, r) || gap > pitch * 1.35 && !/[,;]$/.test(now.did.at(-1)) || !gap && before?.page !== r.page && /[.;]$/.test(now.did.at(-1))) now.did.push(text); else now.did.push(glued(now.did.pop() || '', text)); now.tail = true; return; }
    if (now.sub && !rows.some(x => x.dot) && !goesOn(before, r)) { now.did.push(text); now.tail = true; return; } now.sub = glued(now.sub, text);
  });
  return out.filter(e => e.what || e.sub);
}
// Labels in one column and what they hold in the next: [{ label, text }], or null.
function labelled(list) {
  const rows = list.filter(l => l.s.trim()), two = rows.filter(r => r.parts.length === 2 && !onlyDate(r.parts[0].s) && !BULLET.test(r.parts[0].s) && r.parts[0].s.trim().length < 45); if (two.length < 2 || two.length < rows.length * .25) return null;
  const x = two.map(r => r.parts[1].x).sort((a, b) => a - b)[two.length >> 1], left = two.map(r => r.parts[0].x).sort((a, b) => a - b)[two.length >> 1]; if (two.filter(r => Math.abs(r.parts[1].x - x) < 6 && Math.abs(r.parts[0].x - left) < 6).length < two.length * .8) return null;
  const pitch = pitchOf(rows), out = []; let had = false;
  rows.forEach((r, i) => { const label = r.parts.length > 1 ? trimmed(r.parts[0].s) : Math.abs(r.parts[0].x - left) < 6 && x - left > 20 ? trimmed(r.s) : '', text = r.parts.length > 1 ? r.parts.slice(1).map(p => p.s.trim()).join(' ') : label ? '' : r.s.trim(), gap = i ? rows[i - 1].y - r.y : 0, more = label && had && (/^\p{Ll}/u.test(label) || gap > 0 && gap <= pitch * 1.08 && rows.some((q, k) => k && rows[k - 1].y - q.y > pitch * 1.15)); if (label && !more) out.push({ label, text: '' }); else if (more) out.at(-1).label += ' ' + label; if (!out.length) return; if (text) out.at(-1).text = glued(out.at(-1).text, text); had = !!label; });
  return out;
}
const pieces = s => { const out = ['']; let deep = 0; for (const c of s) { if (c === '(') deep++; if (c === ')') deep = Math.max(0, deep - 1); if (!deep && /[·•|;▪\t\n]/.test(c)) out.push(''); else out[out.length - 1] += c; } return out.map(trimmed).filter(Boolean); };

// A line in the letters and at the place of the known headings is a heading too, whatever it says.
function otherHeads(lines, heads, body) {
  const look = l => `${l.parts.length === 1} ${Math.round(l.h * 2)} ${Math.round(l.x / 3)} ${strongLine(l, body)} ${l.s === l.s.toUpperCase()}`, known = lines.filter((l, i) => heads[i]), looks = known.map(look), most = looks.sort((a, b) => looks.filter(x => x === b).length - looks.filter(x => x === a).length)[0]; if (known.length < 3 || looks.filter(x => x === most).length < 2) return;
  const least = Math.min(...known.filter(l => looks.filter(x => x === look(l)).length > 1).map(l => l.h)); lines.forEach((l, i) => { if (heads[i] === 'works' && l.h < least - .3) heads[i] = ''; });
  const as = lines.filter(l => look(l) === most); if (as.length > known.length * 2 || looks.filter(x => x === most).length < known.length * .7) return; lines.forEach((l, i) => { if (!heads[i] && look(l) === most && trimmed(l.s).length > 2 && !dateIn(l.s, true)) heads[i] = 'works'; });
}
function sortOut(lines) {
  for (const l of lines) l.cx = l.parts.at(-1).x; for (const l of lines) l.edge = Math.max(...lines.filter(m => Math.abs(m.cx - l.cx) < (m.page === l.page ? 70 : 20)).map(m => m.x + m.w)); // how far its column reaches
  const count = {}; for (const l of lines) for (const p of l.parts) for (const [f, n] of p.fonts) count[f] = (count[f] || 0) + n; const body = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0]; // the letters most of the page is written in
  lines = lines.flatMap(l => { const [a, ...b] = l.parts; return b.length && headingOf(a.s) && !onlyDate(b[0].s) ? [{ ...l, s: a.s, h: a.h, parts: [a] }, { ...l, s: b.map(p => p.s).join(' \t '), x: b[0].x, h: b[0].h, parts: b }] : [l]; }); // a heading that stands beside its first line
  const heads = lines.map(l => headingOf(l.s)); otherHeads(lines, heads, body); const text = lines.map(l => l.s).join('\n'), words = bare(text).split(' '), n = list => words.filter(w => list.includes(w)).length;
  const lang = n(['le', 'la', 'les', 'des', 'du', 'et', 'en', 'pour', 'dans', 'avec', 'une', 'un']) >= n(['the', 'and', 'of', 'in', 'for', 'with', 'to', 'an', 'at', 'on']) ? 'fr' : 'en', r = { lang, jobs: [] }, part = { top: [] }; let now = 'top';
  // The name: the largest words near the top that are not a heading.
  const isName = l => { const s = trimmed(l.s); return /^[\p{L}\p{M}.'’ -]{4,48}$/u.test(s) && s.split(/\s+/).length <= 5 && !/^(curriculum vitae|cv|resume|résumé)$/i.test(s); };
  let at = -1; lines.forEach((l, i) => { if (l.page === 1 && !heads[i] && isName(l) && (at < 0 || l.h > lines[at].h * 1.04) && (l.h > 12 || i < 4)) at = i; }); const used = new Set();
  if (at >= 0) { let name = trimmed(lines[at].s); used.add(at); for (const k of [at - 1, at + 1]) { const l = lines[k]; if (l && !heads[k] && isName(l) && Math.abs(l.h - lines[at].h) < 1 && Math.abs(l.y - lines[at].y) < l.h * 1.9 && name.split(' ').length + trimmed(l.s).split(' ').length <= 5) { name = k < at ? trimmed(l.s) + ' ' + name : name + ' ' + trimmed(l.s); used.add(k); } }
    if (/^(\p{L} ){3,}/u.test(name)) name = name.replace(/(\p{L}) (?=\p{L}( |$))/gu, '$1'); r.name = name === name.toUpperCase() ? name.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu, c => c.toUpperCase()) : name; }
  lines.forEach((l, i) => { if (heads[i]) { now = heads[i]; part[now] ||= []; } else if (used.has(i)) now = 'top'; else part[now].push(l); }); // what follows the name belongs to it, until the next heading

  // Contact: what looks like an address, a number or a page, wherever it stands, and the lines under the heading Contact.
  const reach = [], add = s => { s = trimmed(s); if (s && !headingOf(s) && !/^(personnelles?|personal)$/i.test(s) && !reach.some(x => x.includes(s))) reach.push(s); }, chunk = s => s.split(MAIL.test(s) || PHONE.test(s) ? /\s*(?:\t|\||•|·|;|\s[–—-]\s|\s{3,})\s*/ : /\s*(?:\t|\||•|·|;|\s{3,})\s*/).map(trimmed).filter(Boolean), page = s => LINK.test(s) || /^(?:[\w-]+\.)+[a-z]{2,}\/\S+$/i.test(s), isReach = s => isPlace(s) || MAIL.test(s) || PHONE.test(s) && !dateIn(s) || page(s) || ORCID.test(s);
  const direct = s => MAIL.test(s) || PHONE.test(s) || page(s) || ORCID.test(s), label = s => ORCID.test(s) ? 'orcid.org/' + ORCID.exec(s)[0] : s.replace(/^(t[ée]l([ée]phone)?|phone|mobile|gsm|e-?mail|mail|courriel|adresse|address|linkedin|github|site( web)?|website|web)\.?\s*[:：]\s*/i, ''), urls = l => (l.urls || []).filter(u => /^https?:/.test(u)), take = (l, c, all) => { const u = urls(l); u.forEach(x => add(x)); (l.urls || []).filter(x => /^mailto:/i.test(x)).forEach(x => add(decodeURIComponent(x.slice(7).split('?')[0]))); c.forEach(s => { if (all(s) && !PRIVATE.test(s) && !(u.length && (page(s) || ORCID.test(s)))) add(label(s)); }); };
  const birth = /(?:n[ée]e?\s+le|naissance|born|birth)\D{0,12}(\d{1,2})\s*(?:[/.-]\s*(\d{1,2})\s*[/.-]|\s+(\p{L}+)\s+)\s*((?:19|20)\d\d)/iu.exec(text); if (birth) { const m = +birth[2] || monthNo(birth[3]); if (m) r.born = `${birth[4]}-${pad(m)}-${pad(+birth[1])}`; }
  for (const l of part.reach || []) take(l, chunk(l.s), s => s.length < 70 && !/^(date de naissance|born|nationalit)/i.test(s));
  for (const k in part) if (k !== 'reach' && k !== 'works') part[k] = part[k].filter(l => { const c = chunk(l.s), mine = k === 'top' ? isReach : direct; if (k === 'top' && urls(l).length && !c.some(mine)) { take(l, [], () => false); return c.join('').length > 40; } if (!c.some(mine) || k !== 'top' && l.s.length > 90) return true; if (k === 'top' || c.every(mine)) { take(l, c, s => isReach(s) || s.length < 45); return false; } return true; });
  if (reach.length) r.reach = reach.slice(0, 12).sort((a, b) => direct(a) - direct(b)).join('\n');
  const top = part.top.filter(l => l.page === 1 && !/^(curriculum vitae|cv)$/i.test(trimmed(l.s)) && !PRIVATE.test(trimmed(l.s)) && !/^(poste (vis[ée]|recherch[ée])|emploi (vis[ée]|recherch[ée])|job applied for|position)$/i.test(trimmed(l.s)) && !/^(\p{L} ){3,}\p{L}$/u.test(trimmed(l.s))), roles = [], at0 = top.findIndex(l => { const s = trimmed(l.s); return s.length > 2 && s.length < 110 && !dateIn(s) && !/^\d/.test(s) && !/[.!]$/.test(s); });
  if (at0 >= 0) { roles.push(top[at0]); while (roles.length < 3) { const a = roles.at(-1), b = top[at0 + roles.length]; if (!b || Math.abs(a.h - b.h) > .3 || strongLine(a, body) !== strongLine(b, body) || a.y - b.y > a.h * 1.9 || a.s.length < 45 || /[.!]$/.test(trimmed(b.s))) break; roles.push(b); } r.role = roles.map(l => trimmed(l.s.split('\t')[0])).reduce(glued); if (r.role.length > 160) { roles.length = 0; delete r.role; } }
  const about = part.about?.length ? part.about : top.filter(l => !roles.includes(l) && l.s.length > 45); if (about.length) r.about = about.map(l => trimmed(l.s)).reduce(glued).replace(/(\p{L})- (\p{Ll})/gu, '$1$2').slice(0, 1800);
  const commas = s => s.replace(/\s+·\s+/g, ', '), parting = /^(.{3,70}?)\s*(?:\s[–—|·@]\s|,\s(?![^(]*\))|\schez\s|\sat\s)\s*(.+)$/i, post = e => { const cut = !e.sub && !e.badge && parting.exec(e.what); if (cut) e = { ...e, what: trimmed(cut[1]), sub: trimmed(cut[2]) }; let what = e.what, where = commas([e.badge, e.sub].filter(Boolean).join(' · ')); if (e.sub && ORG.test(what) && !TITLE.test(what) && TITLE.test(e.sub)) [what, where] = [e.sub, [what, e.badge].filter(Boolean).join(', ')]; return { post: what.slice(0, 200), place: where.slice(0, 260), when: e.when, did: e.did.slice(0, 60).join('\n') }; };
  // Projects without dates: a strong line opens each of them.
  const undated = list => { const out = [], some = list.some(l => strongLine(l, body)); for (const l of list) { const s = trimmed(l.s.replace(/\s*\t\s*/g, ', ')), dot = BULLET.test(l.s); if (!s) continue; const p = out.at(-1); if (!p || some && strongLine(l, body) && !dot || !some && !dot && s.length < 60 && p.did.length) out.push({ post: s, place: '', when: '', did: [] }); else if (dot || !p.did.length) p.did.push(s); else p.did.push(glued(p.did.pop(), s)); } return out.map(e => ({ ...e, did: e.did.join('\n') })); };
  if (part.jobs) r.jobs = (tabled(part.jobs, body)?.map(post) || postsIn(part.jobs)).slice(0, 40);
  if (part.works) { const t = tabled(part.works, body)?.map(post), p = t || postsIn(part.works); r.works = (p.length ? p : undated(part.works)).slice(0, 40); }
  const entries = list => {
    const whole = [], out = []; list.forEach((l, i) => { const t = softly(l.s.replace(/\s*\t\s*/g, ', '), BULLET), p = whole.at(-1), closed = p && /[–—-]$/.test(p.s) ? false : p && onlyDate(p.s.slice(-9)) && /^\p{Lu}/u.test(t); if (!t) return; if (p && !BULLET.test(l.s) && !closed && goesOn(list[i - 1], l, true)) { p.s = glued(p.s, l.s.trim()); p.y = l.y; } else whole.push({ s: t, raw: l.s, y: l.y, h: l.h }); }); // a line that was only full goes on
    for (const l of whole) { const s = trimmed(l.s), d = dateIn(s, true), rest = d ? trimmed(s.replace(d, '')).replace(/\(\s*\)/g, '') : s, prev = out.at(-1); if (prev && (!rest || (!prev.date || !d) && prev.n < 3 && !(prev.date && !d && !prev.alone) && !BULLET.test(l.raw) && (prev.rest === '' || Math.abs(prev.y - l.y) < l.h * 1.75))) { if (d) { prev.date ||= d; prev.alone ||= !rest; } if (rest) prev.rest = prev.rest ? prev.rest + ', ' + rest : rest; prev.y = l.y; prev.n++; } else out.push({ rest, date: d, alone: !rest, y: l.y, n: 1 }); }
    return out.map(e => proofOf([e.rest, e.date].filter(Boolean).join(', ').replace(/\s*,\s*,+/g, ','))).filter(e => e.what || e.where);
  };
  const proofs = list => {
    const t = tabled(list, body); if (!t) return entries(list).slice(0, 60); const alone = g => g && t.filter(e => e.group === g).length === 1;
    return t.map(e => { const more = [e.badge, e.sub, ...e.did].filter(Boolean).join(', '), bits = more ? [e.what] : /\s·\s/.test(e.what) ? e.what.split(/\s+·\s+(?![^(]*\))/) : e.what.split(/,\s+(?![^(]*\))/); return bits.length > 4 && alone(e.group) && bits[0].length < 60 && !/\d+ (certificat|cours|course)/i.test(bits[1]) ? { what: e.group, where: bits.join(', '), when: e.when } : { what: bits[0], where: commas([...bits.slice(1), more].filter(Boolean).join(', ')) || (e.group.length < 40 ? e.group : ''), when: e.when }; }).slice(0, 60);
  };
  if (part.study) r.studies = proofs(part.study); if (part.extra) r.certs = proofs(part.extra);
  // Short things in a row or one below the other. A line goes on when something in it is still open.
  const joinedUp = list => { const out = [], dots = list.some(l => BULLET.test(l.s)); for (const l of list) { const p = l.parts.map(x => trimmed(x.s.replace(/[●○■□★☆⬤]+/g, ''))).filter(Boolean), s = p.join(' \t '), a = out.at(-1); if (!s) continue; if (a && !BULLET.test(l.s) && ((a.match(/\(/g) || []).length > (a.match(/\)/g) || []).length || /[·•|,;:]\s*$/.test(a) || /^[·•|,;]/.test(l.s.trim()) || dots && a || /^\p{Ll}/u.test(s) && a.length > 40)) out[out.length - 1] = glued(a, s); else out.push(s); } return out; };
  const apart = (s, least = 2) => { const p = pieces(s); return p.length > 1 || (s.match(/,/g) || []).length < least ? p : s.split(/,(?![^(]*\))/).map(trimmed).filter(Boolean); }, worthy = (l, most) => [...new Set(l.filter(x => /\p{L}/u.test(x)))].slice(0, most).join('\n'), colon = r.lang === 'fr' ? ' : ' : ': ';
  const skillsIn = list => { const t = labelled(list); if (t) return t.map(x => trimmed(x.label) + (x.text ? colon + trimmed(x.text) : '')); const rows = joinedUp(list), tag = s => /^[^:]{3,45}\s?:\s*\S/.test(s); if (rows.filter(tag).length > 1 || rows.length && rows.every(tag)) return rows.reduce((o, s) => { if (tag(s) || !o.length) o.push(s.replace(/\s*\t\s*/g, ' ').replace(/\s*:\s*/, colon)); else o[o.length - 1] = glued(o.at(-1), s); return o; }, []); return rows.flatMap(s => s.length > 130 && !/[·•|;\t]/.test(s) && (s.match(/,/g) || []).length < 3 ? [s] : apart(s)); };
  if (part.skills) r.skills = worthy(skillsIn(part.skills), 40); if (part.more) { const l = joinedUp(part.more).flatMap(pieces).filter(s => s.length < 60); if (l.length) r.skills = worthy([...split(r.skills || ''), ...l], 40); }
  if (part.tongues) r.tongues = worthy(joinedUp(part.tongues).flatMap(s => { const p = s.split(' \t '), named = x => TONGUES.some(t => bare(x).includes(bare(t[0])) || bare(x).includes(bare(t[1]))); return p.length > 1 && !named(p[1]) ? [p.join(', ')] : pieces(s); }).map(s => s.replace(/\s*(?:[–—:]|\s-\s)\s*/, ', ')), 10);
  if (part.fun) r.fun = worthy(joinedUp(part.fun).flatMap(s => apart(s, 1)), 14);
  for (const k in r) if (!r[k] || Array.isArray(r[k]) && !r[k].length && k !== 'jobs') delete r[k];
  return r;
}
// Posts: every line with a period opens one. Whether the title stands above that line or on it is the same through the whole list.
const edge = s => { const d = dateIn(s, true), t = trimmed(s).replace(/[()]/g, ''); return d && (t.startsWith(d) || t.endsWith(d)); }; // a year inside a sentence is not a period
function postsIn(list) {
  const L = marked(list, Math.min(...list.map(l => l.x))).map(l => ({ ...l, s: l.s.trim() })), long = l => l.dot || trimmed(l.s).length > 85, marks = L.map((l, i) => [i, dateIn(l.s) || (trimmed(l.s).length < 70 && !l.dot && edge(l.s) && dateIn(l.s, true) && trimmed(l.s.replace(dateIn(l.s, true), '')).length < 60 ? dateIn(l.s, true) : '')]).filter(([i, d]) => d && !(L[i].dot && trimmed(L[i].s.replace(d, '')).length > 60)); if (!marks.length) return [];
  const lead = Math.min(2, marks[0][0]), out = [], halves = s => { s = s.split('\t').map(trimmed).filter(Boolean); if (s.length > 1) return [s[0], s.slice(1).join(', ')]; const m = /^(.{3,60}?)\s*(?:\s[–—|-]\s|,\s| chez | at |\s\|\s|\s·\s|\s@\s)\s*(.+)$/i.exec(s[0] || ''); return m ? [trimmed(m[1]), trimmed(m[2])] : [s[0] || '', '']; };
  marks.forEach(([i, date], m) => {
    const before = L.slice(Math.max(i - lead, m ? marks[m - 1][0] + 1 : 0), i).filter(l => !long(l)), end = m + 1 < marks.length ? marks[m + 1][0] : L.length; let next = L.slice(i + 1, end), post = '', place = ''; if (m + 1 < marks.length && lead) { let k = 0; while (k < lead && next.length && !long(next.at(-1))) { next.pop(); k++; } }
    const rest = L[i].s.replace(date, '\t').replace(/\(\s*\t?\s*\)/g, '').replace(/^\s*\t|\t\s*$/g, '').trim();
    if (before.length) { post = trimmed(before[0].s.replace(/\s*\t\s*/g, ', ')); place = [before[1] && trimmed(before[1].s.replace(/\s*\t\s*/g, ', ')), trimmed(rest.replace(/\s*\t\s*/g, ', '))].filter(Boolean).join(', '); if (!place && next[0] && !long(next[0]) && trimmed(next[0].s).length < 60) place = trimmed(next.shift().s); }
    else { if (!trimmed(rest) && next[0]) { [post, place] = halves(next.shift().s); } else if (next[0] && !long(next[0]) && TITLE.test(next[0].s) && !TITLE.test(rest)) { post = trimmed(next.shift().s.replace(/\s*\t\s*/g, ', ')); place = trimmed(rest.replace(/\s*\t\s*/g, ', ')); } else [post, place] = halves(rest); if (!place && next[0] && !long(next[0]) && trimmed(next[0].s).length < 60 && !/[.;]$/.test(next[0].s)) place = trimmed(next.shift().s); }
    if (place && ORG.test(post) && !ORG.test(place)) [post, place] = [trimmed(place.split(', ')[0]), [post, ...place.split(', ').slice(1)].join(', ')]; // the house came first
    if (!place && next.some(l => l.dot)) while (next.length && !next[0].dot && place.length < 200 && !/[.;]$/.test(next[0].s.trim())) place = glued(place, trimmed(next.shift().s.replace(/\s*\t\s*/g, ', ')));
    const did = []; for (const l of next) { const s = softly(l.s.replace(/\t/g, ' '), BULLET); if (!s) continue; const p = did.at(-1); if (p !== undefined && !l.dot && (next.some(x => x.dot) || !/[.;:]$/.test(p) && /^[\p{Ll}\d(]/u.test(s))) did[did.length - 1] = glued(p, s); else did.push(s); }
    out.push({ post: post.slice(0, 200), place: place.replace(/\s*,\s*,+/g, ',').replace(/\s+·\s+/g, ', ').slice(0, 260), when: trimmed(date).replace(/\s*[–—−-]+\s*/g, (x, k, all) => /\d[-]\d{4}$/.test(all) && !/\s/.test(x) && k < 3 ? x : ' – '), did: did.slice(0, 60).join('\n') });
  });
  return out.filter(j => j.post || j.place);
}

let pdfjs = null;
async function readCv(buffer) {
  if (!pdfjs) { globalThis.pdfjsWorker = await import('./pdf/pdf.worker.min.mjs'); pdfjs = await import('./pdf/pdf.min.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = './pdf/pdf.worker.min.mjs'; }
  const task = pdfjs.getDocument({ data: buffer, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, verbosity: 0 }), pdf = await task.promise, lines = [];
  for (let n = 1; n <= Math.min(pdf.numPages, 15); n++) { const page = await pdf.getPage(n), { items } = await page.getTextContent(), width = page.getViewport({ scale: 1 }).width; const mine = inOrder(piecesOf(items), width); for (const a of await page.getAnnotations()) if (a.url) { const [x0, y0, x1, y1] = a.rect, l = mine.find(l => l.y >= y0 - 2 && l.y <= y1 && l.x < x1 && l.x + l.w > x0); if (l) (l.urls ||= []).push(a.url); } lines.push(...mine.map(l => ({ ...l, page: n, y: l.y - n * 1e4 }))); }
  await task.destroy(); const often = new Map(); for (const l of lines) { const k = bare(l.s).replace(/\d+/g, '#'); often.set(k, (often.get(k) || new Set()).add(l.page)); } // what stands on every page belongs to none
  for (let i = lines.length - 1; i >= 0; i--) if (/^\s*(page\s*)?\d+\s*((\/|of|sur|de)\s*\d+)?\s*$|\bpage\s*\d+\s*(\/|of|sur|de)\s*\d+\s*$/i.test(lines[i].s) && !dateIn(lines[i].s, true) || pdf.numPages > 1 && lines[i].page > 1 && !dateIn(lines[i].s, true) && often.get(bare(lines[i].s).replace(/\d+/g, '#')).size === pdf.numPages) lines.splice(i, 1); if (lines.reduce((a, l) => a + l.s.trim().length, 0) < 40) return null; return sortOut(lines);
}
