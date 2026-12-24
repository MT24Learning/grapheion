"""Documents that need more than one page: nothing may be lost, on the screen or in the file. The people are invented."""
import asyncio, difflib, json, pathlib, re, subprocess, sys
from playwright.async_api import async_playwright
from phone import phone, serve, until
from layouts import FR, gutter, BASE
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/pages'); n, bad = 0, []
def ok(what, good, more=''):
    global n; n += 1
    if not good: bad.append(what); print('FAIL', what, str(more)[:400])
words = lambda s: re.findall(r'\w+', s.replace('\u00a0', ' ').lower())
def missing(want, have): # words that stand less often in the file than they were written
    from collections import Counter
    h, joined = Counter(words(have)), ''.join(words(have)); return [w for w, k in Counter(words(want)).items() if h[w] < k and w not in joined]
SET = '''([jobs, works, certs, skills, about]) => { const row = (keys, v) => ({ id: newId(), en: blank(keys), fr: { ...blank(keys), ...Object.fromEntries(keys.map((k, i) => [k, Array.isArray(v[i]) ? v[i].join('\\n') : v[i]])) } }), me = state.me = nobody();
  Object.assign(me.fr, { name: 'Samira El Fassi', phone: '+212 6 11 22 33 44', mail: 'samira.elfassi@example.com', town: 'Fès, Maroc', link: 'linkedin.com/in/samira-elfassi\\ngithub.com/samira-elfassi', tongues: 'Arabe, langue maternelle\\nFrançais, courant (C1)', fun: 'Randonnée\\nPhotographie' });
  me.jobs = jobs.map(x => row(JOB, x)); me.works = works.map(x => row(JOB, x)); me.studies = [['Diplôme d’ingénieur', 'École nationale d’agriculture, Meknès', '2012 – 2017']].map(x => row(PROOF, x)); me.certs = certs.map(x => row(PROOF, x)); me.changed = Date.now();
  const d = newCv(null, 'ma'); Object.assign(d.words.fr, { role: 'Ingénieure qualité', skills, about }); state.docs = [d]; enter(d); return Object.values(me.fr).join(' ') }'''
async def main():
    async with async_playwright() as pw:
        f = await phone(pw, serve(), OUT, locale='fr-FR'); p = f.page
        text = lambda name: subprocess.run(['pdftotext', str(OUT / name), '-'], capture_output=True, text=True).stdout
        pages = lambda name: int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', str(OUT / name)], capture_output=True, text=True).stdout)[1])
        for size, k in (('two', 1), ('four', 3), ('eight', 6)):
            jobs = [[f'{j[0]} {i}{x}', j[1], j[2], j[3]] for x in range(k) for i, j in enumerate(FR['jobs'])]; works = [[f'{j[0]} {x}', j[1], j[2], j[3]] for x in range(k) for j in FR['works']]; certs = [[f'{c[0]} no {x}', c[1], c[2]] for x in range(k * 2) for c in FR['certs']]; skills = '\n'.join(FR['skills']) if k == 1 else 'Qualité : audit interne · HACCP · ISO 22000 · statistiques de production\nOutils : Power BI · Excel · Python\nTerrain : autoclaves · eau de rinçage · formation d’équipe'
            await p.evaluate(SET, [jobs, works, certs, skills, FR['about']]); await p.wait_for_timeout(150); want = ' '.join([FR['name'], FR['about'], skills, 'Ingénieure qualité Arabe Randonnée Diplôme'] + [' '.join(j[:3] + j[3]) for j in jobs + works] + [' '.join(c) for c in certs])
            for shape in ['mt24', 'stele', 'stoa', 'fold', 'frieze', 'theatre']:
                await p.evaluate("async s => { open.shape = s; touch(); draw(); await produce(); }", shape); made = await p.evaluate("[made.sheets.length, [...document.querySelectorAll('.stage .flow')].filter(e => e.scrollHeight > e.clientHeight + 2).length, [...document.querySelectorAll('.stage .in')].filter(e => e.scrollHeight > e.clientHeight + 2).length]"); name = 'CV Samira El Fassi.pdf'; lost = missing(want, text(name))
                ok(f'{size}, {shape}: every word is in the file', not lost, lost); ok(f'{size}, {shape}: as many pages as on the screen', pages(name) == made[0] and made[0] >= (1 if k == 1 else 2), (pages(name), made)); ok(f'{size}, {shape}: nothing is cut off', not made[1] and not made[2], made); dom = await p.evaluate("(() => { const x = document.createElement('div'), o = []; x.innerHTML = made.sheets.join(' '); const w = document.createTreeWalker(x, 4); while (w.nextNode()) if (!w.currentNode.parentElement.closest('svg')) o.push(w.currentNode.data); return o.join(' ') })()"); near = difflib.SequenceMatcher(None, words(dom), words(subprocess.run(['pdftotext', '-raw', str(OUT / name), '-'], capture_output=True, text=True).stdout), autojunk=False).ratio(); ok(f'{size}, {shape}: other programs read it in the order of the page', near > .95, round(near, 3)); ok(f'{size}, {shape}: and find the name in it', 'samira el fassi' in ' '.join(words(text(name)))); ok(f'{size}, {shape}: a light file', (OUT / name).stat().st_size < 900_000, (OUT / name).stat().st_size)
        # The colours of the MT24 shape
        seen = set()
        for hue in await p.evaluate("Object.keys(HUES)"): seen.add(await p.evaluate("h => { open.shape = 'mt24'; open.hue = h; touch(); draw(); return getComputedStyle(document.querySelector('.stage .bar')).backgroundColor }", hue))
        ok('six sets of colours', len(seen) == 6, seen)
        # From the list, a document is sent without being opened
        await p.evaluate("leave()"); await p.wait_for_timeout(150); await p.click('[data-more]'); await p.click('#ask [value=send]'); await p.wait_for_timeout(4000); ok('sent from the list', any(l.startswith('send CV Samira El Fassi.pdf') for l in f.log) and pages('CV Samira El Fassi.pdf') > 3, f.log[-2:])
        # An old CV takes the place of what is there, and can be undone
        q = await (await f.browser.new_context()).new_page(); await q.set_content(f'<meta charset=utf-8><style>{BASE}</style>{gutter(FR)}'); await q.pdf(path=str(OUT / 'old.pdf'), prefer_css_page_size=True)
        for how, jobs in (('all', 3), ('add', 21)):
            await p.evaluate("enter(state.docs[0]); turnStep('who')"); await p.wait_for_timeout(100)
            async with p.expect_file_chooser() as fc: await p.click('[data-act=fromPdf]')
            await (await fc.value).set_files(str(OUT / 'old.pdf')); await until(p, "document.querySelector('#ask').open"); await p.click(f'#ask [value={how}]'); await until(p, "view === 'page'"); await p.wait_for_timeout(200); now = await p.evaluate("[state.me.jobs.length, state.me.works.length, state.me.fr.tongues, open.words.fr.skills.split('\\n').length]"); ok(f'import, {how}', now[0] == jobs and (how == 'add' or now[1] == 1 and now[3] == 5), now)
            await p.click('#tell button'); await p.wait_for_timeout(150); ok(f'and undone, {how}', await p.evaluate("state.me.jobs.length") == 18, await p.evaluate("state.me.jobs.length"))
        await p.evaluate(SET, [[FR['jobs'][0]], [], [], 'HACCP', 'Je cherche un poste utile.']); await p.evaluate("async () => { open.shape = 'stele'; touch(); draw(); await produce(); }"); ok('a short CV cut into letters still says the name', pages('CV Samira El Fassi.pdf') == 1 and 'samira el fassi' in ' '.join(words(text('CV Samira El Fassi.pdf'))))
        # A letter and a one-page paper that grow
        long = ' '.join(f'Phrase numéro {i} de cette lettre.' for i in range(150))
        for shape in ['mt24', 'stele', 'stoa', 'fold', 'frieze', 'theatre']:
            await p.evaluate("([t, s]) => { const d = newLetter('post', 'ma'); d.shape = s; const k = LETTERS.post.fr.ask.filter(a => a[3]).map(a => a[0]); d.words.fr = { post: 'ingénieure', house: 'Maison\\nFès', [k[0]]: t }; state.docs = [d]; enter(d) }", [long, shape]); await p.wait_for_timeout(150); await p.evaluate("produce()"); name = await p.evaluate("open.files[0].name"); t = re.sub(r'\s+', ' ', text(name)); lost = [i for i in range(150) if not re.search(rf'\b{i}\b', t)]; ok(f'a long letter loses nothing, {shape}', not lost and pages(name) > 1 and 'salutations distinguées' in t, (pages(name), lost[:5]))
        for shape in ['mt24', 'pinax']:
            await p.evaluate("([t, s]) => { const d = newPaper('fr'); d.shape = s; Object.assign(d.words.fr, { title: 'Un titre', author: 'Samira El Fassi', abstract: t }); state.docs = [d]; enter(d) }", [long * 3, shape]); await p.wait_for_timeout(200); await p.evaluate("produce()"); name = await p.evaluate("open.files[0].name"); t = re.sub(r'\s+', ' ', text(name)); ok(f'a paper too long for one page continues, {shape}', pages(name) > 1 and all(re.search(rf'numéro {i}\b', t) for i in range(150)), pages(name))
        ok('no script errors', not f.errors, f.errors); await f.browser.close()
    print(f'{n - len(bad)} of {n} passed'); sys.exit(bool(bad))
asyncio.run(main())
