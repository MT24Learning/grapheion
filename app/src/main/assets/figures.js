// Figures drawn from the numbers that were typed. One figure is a strip 568 wide and 75 high; several share one frame.
const star = (x, y, r) => { let d = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, k = i % 2 ? r * .765 : r; d += `${i ? 'L' : 'M'}${(x + k * Math.cos(a)).toFixed(2)} ${(y + k * Math.sin(a)).toFixed(2)}`; } return d + 'z'; };
const SERIES5 = ['#2a3cb4', '#17734f', '#b8451f', '#7a3a86', '#9c6206'], GREY = '#a9a99c';
const amount = (s, fr) => { const m = /-?\d[\d\s\u202f\u00a0]*(?:[.,]\d+)*/.exec(s || ''); if (!m) return 0; const n = m[0].replace(/[\s\u202f\u00a0]/g, ''); return parseFloat(!fr && /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(n) ? n.replace(/,/g, '') : n.replace(',', '.')); }; // 1,250 is a thousand in English
// "with a twin: 99%" gives a name, a size, and the words to print.
const rowsOf = (data, fr) => split(data).map(l => { const i = l.lastIndexOf(':'); return i < 0 ? { name: '', value: amount(l, fr), say: l } : { name: l.slice(0, i).trim(), value: amount(l.slice(i + 1), fr), say: l.slice(i + 1).trim() }; });

function strip(g, i, pics, dress) {
  const y0 = i * 75, c = dress.colours[i % dress.colours.length], ink = dress.ink, t = (x, y, s, fill, size, o = '') => s ? `<text x="${x}" y="${y0 + y}" fill="${fill}" font-size="${size}" ${o}>${esc(s)}</text>` : '';
  const fits = (s, size, room) => Math.min(size, room / Math.max(1, s.length) / dress.wide);
  const title = `FIG. ${i + 1}${g.title ? ' · ' + g.title.replace(PALE, '').toUpperCase() : ''}`, notes = split(g.notes || '');
  let s = t(14, 25, title, c, fits(title, 15.5, g.tag ? 400 : 540).toFixed(1), `letter-spacing="${dress.track}"`) + t(554, 25, (g.tag || '').toUpperCase(), ink, 15, `letter-spacing="${dress.track}" text-anchor="end"`);
  s += notes.slice(0, 2).map((n, k) => t(357, 49 + k * 21, n, k ? ink : c, fits(n, 14, 200).toFixed(1), k ? '' : 'font-weight="700"')).join('');
  const room = notes.length ? 330 : 540;
  if (g.type === 'stars') { // so many out of so many
    const [a, b] = (g.data.replace(PALE, '').match(/\d+/g) || ['0', '10']).map(Number), n = Math.min(Math.max(b || 10, 1), 80), k = Math.round(a / Math.max(1, b || 10) * n), per = Math.ceil(n / 2), step = Math.min(24, (room - 14) / per), r = Math.min(8.2, step * .47);
    for (let j = 0; j < n; j++) s += `<path d="${star(20 + r + j % per * step, y0 + 44 + (j / per | 0) * 19.5, r)}" ${j < k ? `fill="${c}"` : `fill="none" stroke="${dress.alarm}" stroke-width="1.6"`}/>`;
  } else if (g.type === 'columns') {
    const rows = rowsOf(g.data, dress.fr).slice(0, 12), top = Math.max(...rows.map(r => r.value), 1e-9), w = Math.min(61, (room - 30) / Math.max(1, rows.length));
    s += `<path stroke="${ink}" stroke-width="1.2" d="M17 ${y0 + 65.5}H${17 + w * rows.length}"/>` + rows.map((r, j) => `<path fill="${c}" d="M${23 + j * w} ${y0 + 65 - Math.max(0, r.value) / top * 24}h${(w * .58).toFixed(1)}V${y0 + 65}h-${(w * .58).toFixed(1)}z"/>` + t(23 + j * w + w * .29, 77, r.name, ink, fits(r.name, 11, w - 3).toFixed(1), 'text-anchor="middle"') + t(23 + j * w + w * .29, 62 - r.value / top * 24, r.say, c, fits(r.say, 9.5, w - 2).toFixed(1), 'font-weight="700" text-anchor="middle"')).join('');
  } else if (g.type === 'picture') {
    if (pics?.[g.pic]) s += `<image href="${pics[g.pic]}" x="14" y="${y0 + 32}" width="${room}" height="42" preserveAspectRatio="xMinYMid meet"/>`;
  } else {
    const rows = rowsOf(g.data, dress.fr).slice(0, 4), many = rows.length > 2, step = many ? 42 / rows.length : 21, tall = many ? step - 3 : 14, per = rows.some(r => /%/.test(r.say)), top = Math.max(...rows.map(r => r.value), per ? 100 : 1e-9), named = rows.some(r => r.name), x = named ? 116 : 23, long = Math.max(...rows.map(r => r.say.length), 1) * 13 * dress.wide + 12, w = Math.max(40, room - 14 - (x - 14) - long);
    rows.forEach((r, j) => { const y = y0 + 34 + j * step, col = j ? dress.alarm : c, size = many ? 10.5 : 13, len = Math.max(1.6, r.value / top * w); s += (per ? `<path fill="${dress.rail}" d="M${x} ${y}h${w}v${tall}H${x}z"/>` : '') + `<path fill="${col}" d="M${x} ${y}h${len.toFixed(1)}v${tall}H${x}z"/>` + t(110, y - y0 + tall - 2, r.name, ink, fits(r.name, size, 96).toFixed(1), 'text-anchor="end"') + t(x + (per ? w : len) + 6, y - y0 + tall - 2, r.say, col, size, 'font-weight="700"'); });
  }
  return `<g data-f="g${g.at ?? i}" class="${ghost(g.data || '')}">${s}</g>`;
}
const DRESS = {
  mt24: { ink: '#171a2e', alarm: '#b32c22', rail: '#ece4d6', face: 'JetBrains Mono', wide: .62, track: 1.6 },
  other: c => ({ colours: [c.text], ink: '#0c1526', alarm: '#5c6b85', rail: c.tint, face: 'Commissioner', wide: .56, track: .4 })
};
const figures = (figs, pics, dress) => figs.length ? `<svg class="figs" viewBox="0 0 568 ${figs.length * 75 + 14}" font-family="${dress.face}" aria-hidden="true">${figs.map((g, i) => strip(g, i, pics, dress)).join('')}</svg>` : '';
// One figure on its own, in the full paper: a picture takes its whole width there.
function figure(g, i, pics, dress, lib, fr) {
  if (g.type === 'picture' && !pics?.[g.pic] && !pale(g.title || '')) return '';
  const inside = g.type === 'picture' && pics?.[g.pic] ? `<img alt="" src="${pics[g.pic]}">` : `<svg viewBox="0 ${i * 75 + 28} 568 52" font-family="${dress.face}" aria-hidden="true">${strip(g, i, pics, dress)}</svg>`;
  return `<figure data-f="g${i}" class="${ghost(g.title || '')}">${inside}<figcaption><b>Figure ${i + 1}.</b> ${[g.title, split(g.notes || '').join('. ')].filter(Boolean).map(x => rich(x, lib, fr)).join('. ')}</figcaption></figure>`;
}
