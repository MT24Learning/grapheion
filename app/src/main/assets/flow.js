// Laying out: measures sheets at their real size, off the screen, and carries writing from column to column.
const bench = document.createElement('div'); bench.id = 'bench'; bench.className = 'ink'; bench.setAttribute('aria-hidden', 'true');
const benched = (html, h = 1188) => { bench.innerHTML = `<div class="pg" style="--h:${h}">${html}</div>`; return bench.firstElementChild.firstElementChild; };

// Does the writing run past the sheet, or under a block that is fixed to its foot?
function runsOver(sheet) {
  if (sheet.scrollHeight > sheet.clientHeight + 2) return true;
  const low = e => e.getBoundingClientRect().bottom, end = low(sheet), foot = sheet.querySelector('.three:not(.mt .three), .ref'), above = [...sheet.querySelectorAll('.two, .txt')].at(-1);
  if (sheet.classList.contains('mt')) return false;
  if (foot && above && low(above) > foot.getBoundingClientRect().top + 1) return true;
  const lb = sheet.querySelector('.lb'); if (lb) return low(lb.lastElementChild) > end - 34;
  return [...sheet.querySelectorAll('.last, .body, .main, .col, .row')].some(x => x.lastElementChild && [...x.children].some(k => low(k) > end - (x.className === 'col' ? 60 : sheet.querySelector('.pn.one') ? 48 : 12)));
}

// An equation wider than its column is set smaller until it fits. Gives back whether one was.
function shrinkEquations(box) {
  let any = false; for (const e of box.matches('.eq') ? [box] : box.querySelectorAll('.eq')) { const k = e.querySelector('.katex-html, .katex'), wide = k && Math.max(e.scrollWidth, ...[...e.querySelectorAll('.base')].map(b => b.getBoundingClientRect().right - e.getBoundingClientRect().left)); if (wide > e.clientWidth + 1) { e.style.fontSize = Math.max(.4, e.clientWidth / wide * .98).toFixed(2) + 'em'; any = true; } } return any;
}
// Pours blocks into columns, sheet after sheet. first and next give a sheet's frame with #COLUMNS# in it.
function pour(first, next, blocks, wide) {
  const frame = '<div class="c2' + (wide ? ' one' : '') + '"><div class="cl"></div>' + (wide ? '' : '<div class="cl"></div>') + '</div>', sheets = [];
  let cols = [], col = null, sheet = null, full = false;
  const fits = () => col.scrollHeight <= col.clientHeight + 1;
  const open = () => { if (sheet) sheets.push(sheet); const holder = document.createElement('div'); holder.className = 'pg'; holder.style.setProperty('--h', 1188); holder.innerHTML = (sheets.length ? next : first).replace('#COLUMNS#', frame); bench.append(holder); sheet = holder.firstElementChild; cols = [...sheet.querySelectorAll('.cl')]; col = cols.shift(); };
  const turn = () => { // headings go along with what follows them
    const titles = []; for (let e = col.lastElementChild; e && /^H[23]$/.test(e.tagName); e = e.previousElementSibling) titles.unshift(e); if (titles.length && titles.length === col.children.length) return false;
    titles.forEach(e => e.remove()); if (cols.length) col = cols.shift(); else open(); col.append(...titles); return true;
  };
  bench.innerHTML = ''; open();
  for (const html of blocks) {
    const t = document.createElement('template'); t.innerHTML = html; let e = t.content.firstElementChild; if (!e) continue;
    for (let guard = 0; e && guard < 60; guard++) {
      col.append(e); if (e.classList.contains('eq')) shrinkEquations(e); if (fits()) break;
      const rest = e.tagName === 'P' ? cut(e, fits) : null; // a paragraph may continue in the next column
      if (rest) { e = rest; if (!turn()) break; continue; }
      if (col.children.length === 1 || (col.children.length === 2 && col.firstElementChild.tagName === 'H2')) { full = true; break; } // taller than a whole column: the page says so
      e.remove(); if (!turn()) break;
    }
  }
  sheets.push(sheet);
  const done = sheets.map((s, i) => s.outerHTML.replace('#PAGE#', sheets.length > 1 ? `${i + 1} / ${sheets.length}` : '')); done.full = full; return done;
}
// Keeps in e as many words as fit and gives back the rest, or null when fewer than two lines would stay.
function cut(e, fits) {
  const words = [], take = (n, wrap) => { if (n.nodeType === 3) n.data.split(/(?<=\s)/).forEach(w => words.push(wrap(document.createTextNode(w)))); else if (/^[BI]$/.test(n.tagName) || n.tagName === 'SPAN' && n.dataset.f) [...n.childNodes].forEach(c => take(c, x => { const b = n.cloneNode(false); b.append(x); return wrap(b); })); else words.push(wrap(n)); }; [...e.childNodes].forEach(n => take(n, x => x));
  const put = (box, list) => box.replaceChildren(...list), line = parseFloat(getComputedStyle(e).lineHeight) || 20;
  let a = 0, b = words.length; while (a < b) { const m = Math.ceil((a + b) / 2); put(e, words.slice(0, m)); if (fits()) a = m; else b = m - 1; }
  put(e, words.slice(0, a)); const tall = e.getBoundingClientRect().height;
  if (a < 4 || tall < line * 1.8 || words.length - a < 4) { put(e, words); return null; }
  const rest = e.cloneNode(false); put(rest, words.slice(a)); rest.classList.remove('drop'); rest.classList.add('rest'); e.classList.add('cut'); return rest;
}
