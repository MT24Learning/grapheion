"""Old CVs of invented people, laid out in the ways that people lay them out, read back by the app and compared with what was written."""
import asyncio, base64, html, json, sys, pathlib
from playwright.async_api import async_playwright
from phone import phone, serve
FR = dict(lang='fr', name='Samira El Fassi', role='Ingénieure qualité et environnement', town='Fès, Maroc', phone='+212 6 11 22 33 44', mail='samira.elfassi@example.com', link='linkedin.com/in/samira-elfassi', link2='github.com/samira-elfassi',
  about='Ingénieure qualité dans l’industrie agroalimentaire depuis huit ans, avec une solide pratique des audits internes et de la norme ISO 22000. Je cherche un poste où l’eau, l’énergie et la qualité se décident ensemble.',
  jobs=[('Responsable qualité', 'Laiterie du Saïss, Fès, Maroc', 'mars 2021 – aujourd’hui', ['Pilotage du système qualité et de six auditeurs internes sur deux sites de production, avec un rapport mensuel à la direction générale.', 'Réclamations des clients réduites de 34 % en deux ans.', 'Préparation de la certification ISO 22000, obtenue sans réserve.']), ('Ingénieure process', 'Conserverie Atlas (Groupe Maraîcher), Meknès', 'sept. 2017 – févr. 2021', ['Réglage des autoclaves et suivi des barèmes de stérilisation.', 'Formation de vingt opérateurs aux bonnes pratiques d’hygiène.']), ('Stagiaire laboratoire', 'Office régional de l’eau, Fès', 'févr. 2017 – juin 2017', ['Analyses physico-chimiques de l’eau de forage.'])],
  works=[('Économie d’eau en laiterie', 'Projet interne, trois lignes', 'janv. 2023 – déc. 2023', ['Récupération de l’eau de rinçage : 18 % d’eau en moins par litre de lait.', 'Présentation au salon régional de l’agroalimentaire.'])],
  studies=[('Diplôme d’ingénieur en agroalimentaire', 'École nationale d’agriculture, Meknès', 'sept. 2012 – juin 2017'), ('Baccalauréat sciences de la vie', 'Lycée Moulay Rachid, Fès', '2011 – 2012')],
  certs=[('Auditeur interne ISO 22000', 'Bureau Veritas', 'mai 2022'), ('Lean Six Sigma Green Belt', 'Institut Lean France', 'oct. 2020'), ('Power BI pour l’analyse de données', 'LinkedIn Learning', 'janv. 2020')],
  skills=['Audit interne', 'HACCP', 'Statistiques', 'Power BI', 'Gestion d’équipe'], tongues=[('Arabe', 'langue maternelle'), ('Français', 'courant'), ('Anglais', 'intermédiaire')], fun=['Randonnée', 'Photographie', 'Échecs'],
  heads=dict(about='Profil', jobs='Expérience professionnelle', works='Projets', studies='Formation', certs='Certifications', skills='Compétences', tongues='Langues', fun='Centres d’intérêt', contact='Contact'))
EN = dict(lang='en', name='Daniel Okafor', role='Electrical maintenance technician', town='Leeds, United Kingdom', phone='+44 7700 900123', mail='daniel.okafor@example.com', link='linkedin.com/in/daniel-okafor', link2='github.com/dokafor',
  about='Maintenance technician with nine years in food and water plants. I keep old motors and new controllers running, and I write down what I learn so that the next shift can use it.',
  jobs=[('Senior maintenance technician', 'Aire Water Ltd, Leeds', 'Apr 2020 – Present', ['Lead a team of four on two pumping stations, with a planned stop every quarter instead of every month.', 'Cut unplanned stops by 41% in the first year.', 'Wrote the lock-out procedure now used on every site.']), ('Maintenance technician', 'Northern Bakeries, Bradford', 'Jan 2015 – Mar 2020', ['Kept three oven lines running through two extensions.', 'Moved the packing line from relays to PLC control.'])],
  works=[('Open pump logger', 'Personal project', 'Feb 2022 – Nov 2022', ['A small logger for pump current, shared with full drawings.'])],
  studies=[('BTEC Level 3 Diploma in Electrical Engineering', 'Leeds City College', 'Sep 2012 – Jun 2014')], certs=[('18th Edition Wiring Regulations', 'City & Guilds', 'May 2021'), ('First Aid at Work', 'St John Ambulance', 'Mar 2019'), ('PLC Programming Level 2', 'Siemens', 'Oct 2016')],
  skills=['PLC fault finding', 'Ladder logic', 'Motor control', 'Thermography', 'Risk assessment'], tongues=[('English', 'native'), ('Igbo', 'fluent'), ('French', 'basic')], fun=['Cycling', 'Chess', 'Gardening'],
  heads=dict(about='Profile', jobs='Work Experience', works='Projects', studies='Education', certs='Certifications', skills='Skills', tongues='Languages', fun='Interests', contact='Contact'))
e = html.escape
def ul(l): return '<ul>' + ''.join(f'<li>{e(x)}</li>' for x in l) + '</ul>'
BASE = "body{font:10.5pt/1.4 'DejaVu Sans',sans-serif;margin:0}h1{font-size:22pt;margin:0}h2{font-size:12.5pt;margin:14pt 0 5pt}p{margin:0}ul{margin:2pt 0 6pt;padding-left:14pt}b{font-weight:700}@page{size:A4;margin:16mm}"
def contact(d, tie=' | '): return tie.join(e(x) for x in (d['town'], d['phone'], d['mail'], d['link'], d['link2']))
def gutter(d): # dates in the left margin, labels beside the skills
    row = lambda a, b: f'<div style="display:grid;grid-template-columns:33mm 1fr;gap:5mm;margin-bottom:5pt"><b style="color:#187;font-size:9.5pt">{e(a)}</b><div>{b}</div></div>'; h = d['heads']; head = lambda k: f'<h2 style="text-transform:uppercase;letter-spacing:.14em;border-bottom:1px solid #bbb">{e(h[k])}</h2>'
    one = lambda j: row(j[2], f'<b style="font-size:11pt">{e(j[0])}</b><p style="font-size:9pt;color:#555">{e(j[1])}</p>{ul(j[3])}'); colon = ' : ' if d['lang'] == 'fr' else ': '
    return f"<h1>{e(d['name'])}</h1><p style='color:#187;font-size:12pt;font-weight:700'>{e(d['role'])}</p><p style='font-size:9pt'>{contact(d, ' · ')}</p>{head('about')}<p style='text-align:justify'>{e(d['about'])}</p>{head('jobs')}{''.join(map(one, d['jobs']))}{head('works')}{''.join(map(one, d['works']))}{head('studies')}{''.join(row(x[2], f'<b style=font-size:11pt>{e(x[0])}</b><p style=font-size:9pt>{e(x[1])}</p>') for x in d['studies'])}{head('certs')}{''.join(row(x[2], e(x[0]) + ' · <span style=color:#666>' + e(x[1]) + '</span>') for x in d['certs'])}{head('skills')}<p>{' · '.join(map(e, d['skills']))}</p>{head('tongues')}<p>{' · '.join(e(a) + ' — ' + e(b) for a, b in d['tongues'])}</p>{head('fun')}<p>{', '.join(map(e, d['fun']))}</p>"
def right(d): # the most common one: the date at the end of the line of the title
    h = d['heads']; head = lambda k: f'<h2 style="border-bottom:1.5px solid #000">{e(h[k])}</h2>'; line = lambda a, b: f'<div style="display:flex;justify-content:space-between"><b>{e(a)}</b><span>{e(b)}</span></div>'
    return f"<div style='text-align:center'><h1>{e(d['name'])}</h1><p>{e(d['role'])}</p><p style='font-size:9pt'>{contact(d)}</p></div>{head('about')}<p>{e(d['about'])}</p>{head('jobs')}{''.join(line(j[0], j[2]) + f'<p><i>{e(j[1])}</i></p>' + ul(j[3]) for j in d['jobs'])}{head('works')}{''.join(line(j[0], j[2]) + f'<p><i>{e(j[1])}</i></p>' + ul(j[3]) for j in d['works'])}{head('studies')}{''.join(line(x[0], x[2]) + f'<p>{e(x[1])}</p>' for x in d['studies'])}{head('certs')}{ul(f'{a}, {b}, {c}' for a, b, c in d['certs'])}{head('skills')}{ul(d['skills'])}{head('tongues')}{ul(f'{a} : {b}' if d['lang'] == 'fr' else f'{a}: {b}' for a, b in d['tongues'])}{head('fun')}<p>{', '.join(map(e, d['fun']))}</p>"
def sidebar(d): # two columns, the small things on a dark ground
    h = d['heads']; s = lambda k: f'<h2 style="color:#fff;font-size:11pt">{e(h[k])}</h2>'; m = lambda k: f'<h2 style="color:#a33">{e(h[k])}</h2>'; job = lambda j: f'<p><b>{e(j[0])}</b></p><p>{e(j[1])}</p><p style="color:#777;font-size:9pt">{e(j[2])}</p>{ul(j[3])}'
    return f"<div style='display:grid;grid-template-columns:58mm 1fr;min-height:264mm'><div style='background:#234;color:#fff;padding:7mm 5mm;font-size:9pt'>{s('contact')}<p>{e(d['town'])}</p><p>{e(d['phone'])}</p><p>{e(d['mail'])}</p><p>{e(d['link'])}</p><p>{e(d['link2'])}</p>{s('skills')}{''.join(f'<p>{e(x)}</p>' for x in d['skills'])}{s('tongues')}{''.join(f'<p>{e(a)} ({e(b)})</p>' for a, b in d['tongues'])}{s('fun')}{''.join(f'<p>{e(x)}</p>' for x in d['fun'])}</div><div style='padding:5mm 0 0 8mm'><h1>{e(d['name'])}</h1><p style='font-size:12pt'>{e(d['role'])}</p>{m('about')}<p>{e(d['about'])}</p>{m('jobs')}{''.join(map(job, d['jobs']))}{m('works')}{''.join(map(job, d['works']))}{m('studies')}{''.join(f'<p><b>{e(a)}</b></p><p>{e(b)}</p><p style=color:#777;font-size:9pt>{e(c)}</p>' for a, b, c in d['studies'])}{m('certs')}{''.join(f'<p>{e(a)}, {e(b)}, {e(c)}</p>' for a, b, c in d['certs'])}</div></div>"
def plain(d): # typed in a word processor, everything on lines of its own
    h = d['heads']; head = lambda k: f'<h2 style="font-size:11pt">{e(h[k]).upper()}</h2>'; job = lambda j: f'<p><b>{e(j[2])}</b> : {e(j[0])}, {e(j[1])}</p>' + ''.join(f'<p>- {e(x)}</p>' for x in j[3])
    return f"<style>body{{font-family:'DejaVu Serif',serif;font-size:10pt}}</style><h1 style='font-size:16pt'>{e(d['name'])}</h1><p>{e(d['town'])}</p><p>{e(d['phone'])}</p><p>{e(d['mail'])}</p><p>{e(d['link'])}</p><p>{e(d['link2'])}</p><p style='text-align:center;font-size:13pt;margin-top:8pt'><b>{e(d['role'])}</b></p>{head('about')}<p>{e(d['about'])}</p>{head('jobs')}{''.join(map(job, d['jobs']))}{head('works')}{''.join(map(job, d['works']))}{head('studies')}{''.join(f'<p>{e(c)} : {e(a)}, {e(b)}</p>' for a, b, c in d['studies'])}{head('certs')}{''.join(f'<p>{e(c)} : {e(a)}, {e(b)}</p>' for a, b, c in d['certs'])}{head('skills')}<p>{', '.join(map(e, d['skills']))}</p>{head('tongues')}<p>{', '.join(e(a) + ' (' + e(b) + ')' for a, b in d['tongues'])}</p>{head('fun')}<p>{', '.join(map(e, d['fun']))}</p>"
LAYOUTS = dict(gutter=gutter, right=right, sidebar=sidebar, plain=plain)
squash = lambda s: ' '.join((s or '').replace('\u00a0', ' ').split()).strip(' .,;').lower()
def compare(d, r):
    bad = []; got = lambda k: r.get(k) or ''
    def same(what, want, have):
        if squash(want) != squash(have): bad.append(f'{what}: wanted «{want}», got «{have}»')
    same('name', d['name'], got('name')); same('role', d['role'], got('role')); same('about', d['about'], got('about'))
    for k in ('town', 'phone', 'mail', 'link', 'link2'):
        if d[k].lower() not in got('reach').lower(): bad.append(f'{k}: «{d[k]}» not in «{got("reach")}»')
    for k, keys in (('jobs', ('post', 'place', 'when')), ('works', ('post', 'place', 'when')), ('studies', ('what', 'where', 'when')), ('certs', ('what', 'where', 'when'))):
        have = r.get(k) or []
        if len(have) != len(d[k]): bad.append(f'{k}: {len(d[k])} wanted, {len(have)} read: {[x.get(keys[0]) for x in have]}')
        for want, x in zip(d[k], have):
            for i, key in enumerate(keys): same(f'{k}.{key}', want[i], x.get(key))
            if len(want) > 3: same(f'{k}.did', ' / '.join(want[3]), ' / '.join(x['did'].split('\n')))
    same('skills', ' / '.join(d['skills']), ' / '.join(got('skills').split('\n'))); same('fun', ' / '.join(d['fun']), ' / '.join(got('fun').split('\n')))
    t = squash(got('tongues'))
    for a, b in d['tongues']:
        if a.lower() not in t or b.lower() not in t: bad.append(f'tongue {a} {b}: {got("tongues")!r}')
    return bad
READ = "async b => readCv(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer)"
async def main(out='/tmp/layouts'):
    pathlib.Path(out).mkdir(parents=True, exist_ok=True); n = wrong = 0
    async with async_playwright() as pw:
        f = await phone(pw, serve(), out + '/app'); b = await f.browser.new_context(); q = await b.new_page()
        for name, make in LAYOUTS.items():
            for d in (FR, EN):
                await q.set_content(f'<meta charset=utf-8><style>{BASE}</style>{make(d)}'); path = f'{out}/{name}-{d["lang"]}.pdf'; await q.pdf(path=path, prefer_css_page_size=True, print_background=True)
                r = await f.page.evaluate(READ, base64.b64encode(open(path, 'rb').read()).decode()); bad = compare(d, r or {}); n += 1; wrong += bool(bad); print(('ok   ' if not bad else 'FAIL ') + f'{name} {d["lang"]}'); [print('     ', x[:330]) for x in bad]
        await f.browser.close()
    print(f'{n - wrong} of {n} layouts read without a fault'); return wrong
if __name__ == '__main__': sys.exit(bool(asyncio.run(main())))
