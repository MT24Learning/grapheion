// The mark: one strip of paper folded into a G, moved like a broad pen held at a fixed angle.
// Where the strip turns over, its other face shows. Coordinates run from 0 to 100.
const MARK = (() => {
  const pts = [], arc = (cx, cy, rx, ry, a, b, n) => { for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * Math.PI / 180; pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } };
  const line = (x, y, n) => { const [a, b] = pts.at(-1); for (let i = 1; i <= n; i++) pts.push([a + (x - a) * i / n, b + (y - b) * i / n]); };
  return { pts, arc, line };
})();
function markPieces(o, upTo = 1) {
  const { pts, arc, line } = MARK; pts.length = 0;
  arc(o.cx, o.cy, o.rx, o.ry, o.from, o.to, 90); line(o.up[0], o.up[1], 14); line(o.bar[0], o.bar[1], 14);
  const a = o.nib * Math.PI / 180, nx = Math.cos(a) * o.w / 2, ny = -Math.sin(a) * o.w / 2, out = []; let cur = null;
  for (let i = 1; i < pts.length * upTo; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], side = (x1 - x0) * ny - (y1 - y0) * nx > 0;
    if (!cur || cur.side !== side) out.push(cur = { side, at: i, a: [[x0 - nx, y0 - ny]], b: [[x0 + nx, y0 + ny]] });
    cur.a.push([x1 - nx, y1 - ny]); cur.b.push([x1 + nx, y1 + ny]);
  }
  return out.map(p => ({ side: p.side, at: p.at, d: 'M' + p.a.concat(p.b.reverse()).map(q => q.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z' }));
}
// Writing that runs along the paper face.
function markLines(o) {
  const ps = markPieces(o), k = ps.findIndex(p => !p.side), s = ps[k].at, e = ps[k + 1].at, { pts } = MARK, a = o.nib * Math.PI / 180, nx = Math.cos(a) * o.w / 2, ny = -Math.sin(a) * o.w / 2;
  return [[-.45, .24, .8], [0, .2, .86], [.45, .18, .62]].map(([n, f, t]) => 'M' + pts.slice(Math.round(s + (e - s) * f), Math.round(s + (e - s) * t)).map(([x, y]) => (x + nx * n).toFixed(2) + ' ' + (y + ny * n).toFixed(2)).join('L'));
}
