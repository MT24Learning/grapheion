// What the person has written, what a new page suggests, and what each kind of document looks like.
const REFS = 'Hogan et al. (2021) ACM Comput Surv 54(4)\nDong et al. (2014) KDD\nBordes et al. (2013) NIPS 26\nToutanova & Chen (2015) CVSC\nAshburner et al. (2000) Nat Genet 25(1)\nJackson et al. (2019) BMC Bioinformatics 20\nW3C (2017) SHACL\nMotik, Horrocks & Sattler (2009) J Web Semant 7(2)\nTrouillon et al. (2016) ICML, PMLR 48\nDettmers et al. (2018) AAAI 32(1)\nAkrami et al. (2020) SIGMOD\nFreeman (1977) Sociometry 40(1)\nBrandes (2001) J Math Sociol 25(2)\nGuimerà et al. (2005) PNAS 102(22)';

// The one real paper that is shown on the first screen: the summary of Phase 17 of the Knowledge Sprint Series.
const PHASE17 = {
  en: { mast: 'MT24 — Learning', series: 'Knowledge Sprint Series · A Review of What I Learned and Checked', issue: 'Vol. 2 · No. 7 | December 2026 | Phase 17 · Summary | Sprints 54–58 of 90 | Every number rerun in code', kick: 'Phase summary · Knowledge graphs & constraints', title: 'Knowledge Graphs & Constraints', lead: 'A nationality lost in the copy, a term with two parents, shuffled birthplaces, answers seen in reverse and an airport with 34 links.', author: 'Mohammed Tahri',
    abstract: 'This issue asks what a graph can be trusted to say. Sprint 54 asked one whether US presidents were American; Sprint 55 let definitions place terms in the Gene Ontology; Sprint 56 shuffled birthplaces and ran the validator again; Sprint 57 found test answers waiting in the training set; Sprint 58 closed airports one at a time. Five popular claims went into code, and all five failed on the data named below.',
    points: '54 “American?” came back False for 8 of 36 US presidents; FB15k has all 8.\n55 38.3% of 37 875 Gene Ontology terms have two or more parents: no tree fits.\n56 2 736 of 2 783 birthplaces changed: 2 732 of those pass; violations stay at 19.\n57 WN18: 93% right first time; 99% with a mirrored fact in training, 13% without.\n58 Anchorage: 34 links, yet 3rd on shortest paths; closing it cuts off 87 airports.',
    method: 'Five scripts on public data: FB15k-237 and FB15k · WN18 and WN18RR · the Gene Ontology release of 21 December 2026 · OpenFlights routes of June 2014. An independent implementation re-derived every printed line, and each script reran unchanged in a fresh environment. Python 3.13.18 · numpy 2.5.3 · pandas 3.0.5 · rdflib 7.6.0 · owlrl 7.6.2 · pySHACL 0.40.2 · networkx 3.7.', eq: '\\frac{14\\,524}{37\\,875} \\approx 38.3\\%', num: '38.3%', found: 'of 37 875 Gene Ontology terms have two parents or more: no tree fits.',
    checks: [{ belief: 'If a fact is not in the graph, it is false.', truth: '8 of 36 US presidents have no nationality in FB15k-237. Its parent set FB15k has all 8.', source: 'Hogan et al. 2021 · Dong et al. 2014 · Toutanova & Chen 2015' }, { belief: 'A class hierarchy is a tree.', truth: '14 524 Gene Ontology terms have two or more parents; the best tree keeps 66.3% of ancestor facts.', source: 'Ashburner et al. 2000 · Jackson et al. 2019' }, { belief: 'Data that passes validation is correct.', truth: 'I changed 2 736 birthplaces in FB15k-237, and 2 732 of those entries pass my SHACL shape.', source: 'W3C 2017 · Motik et al. 2009' }, { belief: 'A high link-prediction score means the model learned the graph.', truth: 'WN18: ComplEx 93%, and 93% from one counting rule that reads facts backwards.', source: 'Trouillon et al. 2016 · Dettmers et al. 2018 · Akrami et al. 2020' }, { belief: 'The best-connected node is the most central.', truth: 'Amsterdam is first by links but 6th by betweenness; Anchorage is 284th and 3rd.', source: 'Freeman 1977 · Guimerà et al. 2005' }],
    inside: '54 From Facts to a Knowledge Graph: Querying Linked Data\n55 Schemas and Inference: What a Graph Can Conclude\n56 Validating a Graph: Shapes and Constraints\n57 Predicting Missing Links: Knowledge Graph Embeddings\n58 Graph Algorithms: Paths, Reachability & Centrality', can: 'Read a graph’s silence, let definitions place terms, write shapes, split a score by twin and test a hub by removing it.', avoid: 'Taking missing for false, a graph for a tree, a clean report for the truth, and a leaked score for real learning.', project: 'A graph of a subject I know: 100 facts, a small schema, five shapes, one rule across facts, and a removal test.', refs: REFS, next: 'Conceptual Tools for Modelling\nFrom stored facts to the models behind them.', orcid: '0009-0000-9113-1687', where: 'Archive zenodo.org/communities/mt24-learning\nIndex github.com/MT24Learning/knowledge-sprint-series', links: 'Facebook mohammed.tahri24\nInstagram mohammedtahri24\nTikTok @mohammed.tahri24\nThreads @mohammedtahri24\nX @MohammedTahri24\nBluesky mohammedtahri.bsky.social\nLinkedIn mohammed-tahri24\nMastodon @mohammedtahri24@mathstodon.xyz\nSubstack @mohammedtahri24',
    figs: [{ type: 'stars', title: '“American?” 36 presidents', tag: 'Sprint 54', data: '28 of 36', notes: 'False for 8 of 36\nFB15k has all 8' }, { type: 'bars', title: 'Parents per term', tag: 'Sprint 55', data: 'none or 1: 61.7%\n2 or more: 38.3%', notes: '2 or more: 38.3%\nbest tree keeps 66.3%' }, { type: 'bars', title: 'Birthplaces shuffled', tag: 'Sprint 56', data: 'changed: 2 736\nviolations: 19', notes: '2 732 of those pass\nviolations before 19' }, { type: 'bars', title: 'First answer right, WN18', tag: 'Sprint 57', data: 'with a twin: 99%\nwithout: 13%', notes: 'model, all facts 93%\nbackwards rule 93%' }, { type: 'bars', title: 'If one airport closes', tag: 'Sprint 58', data: 'Anchorage: 87 cut off\nAmsterdam: 0 cut off', notes: '3rd on shortest paths\n34 links, 284th' }], sections: [] },
  fr: { mast: 'MT24 — Learning', series: 'Knowledge Sprint Series · Ce que j’ai appris et vérifié', issue: 'Vol. 2 · No 7 | Décembre 2026 | Phase 17 · Résumé | Sprints 54–58 sur 90 | Chaque chiffre recalculé en code', kick: 'Résumé de phase · Graphes et contraintes', title: 'Graphes de connaissances & contraintes', lead: 'Une nationalité perdue dans la copie, un terme à deux parents, des lieux de naissance mêlés, des réponses vues à l’envers et un aéroport à 34 liens.', author: 'Mohammed Tahri',
    abstract: 'Ce numéro demande ce qu’un graphe peut dire sans tromper. Le sprint 54 lui a demandé si les présidents des États-Unis étaient américains ; le 55 a laissé les définitions placer les termes de Gene Ontology ; le 56 a mêlé les lieux de naissance et relancé le validateur ; le 57 a trouvé les réponses du test dans l’entraînement ; le 58 a fermé les aéroports un à un. Cinq idées répandues sont passées en code : les cinq ont échoué.',
    points: '54 « Américain ? » : Faux pour 8 présidents sur 36 ; FB15k a les 8.\n55 38,3 % des 37 875 termes de Gene Ontology ont deux parents ou plus.\n56 2 736 lieux de naissance changés sur 2 783 : 2 732 passent encore.\n57 WN18 : 93 % juste du premier coup ; 99 % avec un fait miroir, 13 % sans.\n58 Anchorage : 34 liens, mais 3e par les chemins ; sans lui, 87 aéroports isolés.',
    method: 'Cinq scripts sur des données publiques : FB15k-237 et FB15k · WN18 et WN18RR · Gene Ontology, version du 21 décembre 2026 · routes OpenFlights de juin 2014. Une seconde implémentation a retrouvé chaque ligne imprimée, et chaque script a tourné sans changement dans un environnement neuf. Python 3.13.18 · numpy 2.5.3 · pandas 3.0.5 · rdflib 7.6.0 · networkx 3.7.', eq: '\\frac{14\\,524}{37\\,875} \\approx 38{,}3\\%', num: '38,3 %', found: 'des 37 875 termes de Gene Ontology ont deux parents ou plus : aucun arbre ne convient.',
    checks: [{ belief: 'Un fait absent du graphe est faux.', truth: '8 présidents sur 36 n’ont pas de nationalité dans FB15k-237. FB15k, dont il est tiré, a les 8.', source: 'Hogan et al. 2021 · Dong et al. 2014 · Toutanova & Chen 2015' }, { belief: 'Une hiérarchie de classes est un arbre.', truth: '14 524 termes ont deux parents ou plus ; le meilleur arbre garde 66,3 % des liens d’ascendance.', source: 'Ashburner et al. 2000 · Jackson et al. 2019' }, { belief: 'Des données validées sont exactes.', truth: 'J’ai changé 2 736 lieux de naissance dans FB15k-237 : 2 732 passent ma forme SHACL.', source: 'W3C 2017 · Motik et al. 2009' }, { belief: 'Un bon score prouve que le modèle a appris le graphe.', truth: 'WN18 : ComplEx 93 %, et 93 % pour une règle qui lit les faits à l’envers.', source: 'Trouillon et al. 2016 · Dettmers et al. 2018 · Akrami et al. 2020' }, { belief: 'Le nœud le plus relié est le plus central.', truth: 'Amsterdam est 1er par les liens, 6e par les chemins ; Anchorage est 284e et 3e.', source: 'Freeman 1977 · Guimerà et al. 2005' }],
    inside: '54 Des faits au graphe : interroger des données liées\n55 Schémas et inférence : ce qu’un graphe peut conclure\n56 Valider un graphe : formes et contraintes\n57 Prédire les liens manquants\n58 Algorithmes de graphes : chemins et centralité', can: 'Lire le silence d’un graphe, écrire des formes, séparer un score par jumeau et tester un nœud en le retirant.', avoid: 'Prendre l’absent pour faux, un graphe pour un arbre, un rapport propre pour la vérité.', project: 'Un graphe d’un sujet que je connais : 100 faits, un petit schéma, cinq formes et un test de retrait.', refs: REFS, next: 'Outils conceptuels pour modéliser\nDes faits stockés aux modèles derrière eux.', orcid: '0009-0000-9113-1687', where: 'Archive zenodo.org/communities/mt24-learning\nIndex github.com/MT24Learning/knowledge-sprint-series', links: 'Facebook mohammed.tahri24\nInstagram mohammedtahri24\nTikTok @mohammed.tahri24\nThreads @mohammedtahri24\nX @MohammedTahri24\nBluesky mohammedtahri.bsky.social\nLinkedIn mohammed-tahri24\nMastodon @mohammedtahri24@mathstodon.xyz\nSubstack @mohammedtahri24',
    figs: [{ type: 'stars', title: '« Américain ? » 36 présidents', tag: 'Sprint 54', data: '28 sur 36', notes: 'Faux pour 8 sur 36\nFB15k a les 8' }, { type: 'bars', title: 'Parents par terme', tag: 'Sprint 55', data: 'aucun ou 1: 61,7 %\n2 ou plus: 38,3 %', notes: '2 ou plus : 38,3 %\nl’arbre garde 66,3 %' }, { type: 'bars', title: 'Lieux de naissance mêlés', tag: 'Sprint 56', data: 'changés: 2 736\nviolations: 19', notes: '2 732 passent encore\nviolations avant : 19' }, { type: 'bars', title: 'Première réponse, WN18', tag: 'Sprint 57', data: 'avec jumeau: 99 %\nsans: 13 %', notes: 'modèle, tout : 93 %\nrègle inverse : 93 %' }, { type: 'bars', title: 'Si un aéroport ferme', tag: 'Sprint 58', data: 'Anchorage: 87 isolés\nAmsterdam: 0 isolé', notes: '3e par les chemins\n34 liens, 284e' }], sections: [] }
};

// Pale words that say what belongs in each place.
const HINT = {
  cv: {
    en: { name: 'Your Name', role: 'Your job title', about: 'Two or three sentences: what you do, what you do best, and what you are looking for now.', reach: 'City, country\nname@example.com\n+000 000 000 000', study: 'Highest diploma, school, year\nDiploma before it, school, year', extra: 'Certificate, who gave it, year\nCertificate, who gave it, year', skills: 'First skill\nSecond skill\nThird skill\nFourth skill', tongues: 'First language, level\nSecond language, level',
      jobs: [['Latest post', '2024 – today', 'What you did, and what changed because of it\nA number that proves it'], ['Post before it', '2022 – 2024', 'What you did, and what changed because of it'], ['Earlier post', '2020 – 2022', 'What you did, and what changed because of it'], ['First post', '2018 – 2020', '']], place: 'Company, city', post: 'Laboratory technician', phone: '+44 7700 900000', mail: 'name@example.com', town: 'Leeds, United Kingdom', link: 'linkedin.com/in/your-name', what: 'Diploma in accounting', where: 'School, city', cert: 'First aid', giver: 'Red Cross' },
    fr: { name: 'Votre Nom', role: 'Votre métier', about: 'Deux ou trois phrases : ce que vous faites, ce que vous faites le mieux et ce que vous cherchez maintenant.', reach: 'Ville, pays\nnom@example.com\n+000 000 000 000', study: 'Diplôme le plus élevé, école, année\nDiplôme précédent, école, année', extra: 'Certificat, organisme, année\nCertificat, organisme, année', skills: 'Compétence 1\nCompétence 2\nCompétence 3\nCompétence 4', tongues: 'Langue 1, niveau\nLangue 2, niveau',
      jobs: [['Dernier poste', '2024 – présent', 'Ce que vous avez fait, et ce que cela a changé\nUn chiffre qui le prouve'], ['Poste précédent', '2022 – 2024', 'Ce que vous avez fait, et ce que cela a changé'], ['Poste plus ancien', '2020 – 2022', 'Ce que vous avez fait, et ce que cela a changé'], ['Premier poste', '2018 – 2020', '']], place: 'Entreprise, ville', post: 'Technicien de laboratoire', phone: '+212 600 000 000', mail: 'nom@example.com', town: 'Berkane, Maroc', link: 'linkedin.com/in/votre-nom', what: 'Diplôme de technicien en comptabilité', where: 'École, ville', cert: 'Premiers secours', giver: 'Croissant-Rouge' }
  },
  letter: { en: { house: 'Name of the place\nDepartment\nStreet and number\nCity' }, fr: { house: 'Nom de la maison\nService\nNuméro et rue\nVille', town: 'Ville' } },
  paper: {
    en: { mast: 'Your Series', series: 'What the series is about, in one line', issue: 'No. 1 | January 2027', kick: 'Subject of the paper', title: 'A title that says what you found', lead: 'One sentence that makes a stranger want to read on.', author: 'Your Name', orcid: '0000-0000-0000-0000', abstract: 'Four or five sentences: the question, why it matters, how you checked, what you found, and what it changes.', points: 'The first thing to remember, with its number\nThe second thing to remember\nThe third thing to remember', method: 'Which data, which steps, which tools and versions: enough for another person to do it again.', eq: 'E = mc^2', num: '42%', found: 'what this number says, in one line.', inside: 'First part\nSecond part\nThird part', can: 'What you can do now that you could not do before.', avoid: 'The mistakes this work taught you to avoid.', project: 'What you will build with it.', refs: 'Author (year) Title, Journal 1(1)', next: 'Title of the next one\nIts first promise.', where: 'Archive zenodo.org/your-community', links: 'LinkedIn your-name\nBluesky your-name\nORCID your-number',
      sections: [['Introduction', 'What was known before you, and the hole you saw in it.'], ['Discussion', 'What your result changes, and where it stops being true.']], checks: [['What people often believe', 'What your data says instead, with a number.', 'Author year']], figs: [['bars', 'Your first figure', 'first: 80%\nsecond: 20%', 'What to see in it']] },
    fr: { mast: 'Votre série', series: 'Le sujet de la série, en une ligne', issue: 'No 1 | Janvier 2027', kick: 'Sujet de l’article', title: 'Un titre qui dit ce que vous avez trouvé', lead: 'Une phrase qui donne envie de lire la suite.', author: 'Votre Nom', orcid: '0000-0000-0000-0000', abstract: 'Quatre ou cinq phrases : la question, pourquoi elle compte, comment vous avez vérifié, ce que vous avez trouvé et ce que cela change.', points: 'La première chose à retenir, avec son chiffre\nLa deuxième chose à retenir\nLa troisième chose à retenir', method: 'Quelles données, quelles étapes, quels outils et versions : assez pour qu’une autre personne recommence.', eq: 'E = mc^2', num: '42 %', found: 'ce que dit ce chiffre, en une ligne.', inside: 'Première partie\nDeuxième partie\nTroisième partie', can: 'Ce que vous savez faire maintenant.', avoid: 'Les erreurs que ce travail vous a appris à éviter.', project: 'Ce que vous allez en faire.', refs: 'Auteur (année) Titre, Revue 1(1)', next: 'Titre du prochain\nSa première promesse.', where: 'Archive zenodo.org/votre-communaute', links: 'LinkedIn votre-nom\nBluesky votre-nom\nORCID votre-numero',
      sections: [['Introduction', 'Ce que l’on savait avant vous, et le manque que vous avez vu.'], ['Discussion', 'Ce que votre résultat change, et où il cesse d’être vrai.']], checks: [['Ce que l’on croit souvent', 'Ce que disent vos données, avec un chiffre.', 'Auteur année']], figs: [['bars', 'Votre première figure', 'premier : 80 %\nsecond : 20 %', 'Ce qu’il faut y voir']] }
  }
};
const RULES = { ma: { lang: 'fr', photo: true, sheets: 2 }, fr: { lang: 'fr', photo: false, sheets: 2 }, uk: { lang: 'en', photo: false, sheets: 2 }, us: { lang: 'en', photo: false, sheets: 1 } };
const PERSON = ['name', 'phone', 'mail', 'town', 'link', 'born', 'tongues', 'fun'], OWN = ['role', 'about', 'skills'], JOB = ['post', 'place', 'when', 'did'], PROOF = ['what', 'where', 'when']; // PROOF: a diploma or a certificate
const PAPER_WORDS = ['mast', 'series', 'issue', 'kick', 'title', 'lead', 'author', 'orcid', 'abstract', 'points', 'method', 'eq', 'num', 'found', 'inside', 'can', 'avoid', 'project', 'refs', 'next', 'where', 'links'];
const blank = keys => Object.fromEntries(keys.map(k => [k, '']));
const nobody = () => ({ jobs: [], works: [], studies: [], certs: [], en: blank(PERSON), fr: blank(PERSON), photo: '', sign: null });
const fresh = () => ({ v: 2, me: nobody(), docs: [] });
// Version 1.0 kept contact, education and certificates as lines of text. Each thing now has a place of its own.
function proofOf(line) {
  const date = dateIn(line, true), rest = trimmed(line.replace(date, '').replace(/\(\s*\)/, '')), [what, ...where] = rest.split(/\s*,\s+|\s+[–—]\s+/);
  return { what: what || '', where: where.join(', '), when: date.replace(/\s*[–—-]+\s*(?=\D|\d{4}|\d\d?[/.])/, ' – ') };
}
function contactOf(text) {
  const out = { town: '', mail: '', phone: '', link: '' }, add = (k, s, tie) => out[k] = out[k] ? out[k] + tie + s : s;
  split(text).forEach(s => MAIL.test(s) ? add('mail', s, ' / ') : LINK.test(s) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s) ? add('link', s, '\n') : PHONE.test(s) || /^\+?[\d\s().-]{8,}$/.test(s) ? add('phone', s, ' / ') : add('town', s, ', ')); return out;
}
const newProof = (en, fr) => ({ id: newId(), en: { ...blank(PROOF), ...en }, fr: { ...blank(PROOF), ...fr } });
function upgrade(me) {
  if (me) me.works ||= []; if (!me || me.studies) return me; const rows = k => { const a = split(me.en[k] || ''), b = split(me.fr[k] || ''); return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => newProof(a[i] && proofOf(a[i]), b[i] && proofOf(b[i]))); };
  me.studies = rows('study'); me.certs = rows('extra'); for (const l of ['en', 'fr']) { me[l] = { ...blank(PERSON), ...contactOf(me[l].reach || ''), ...me[l] }; for (const k of ['reach', 'study', 'extra']) delete me[l][k]; } return me;
}
const PICS = {}; // pictures by name; the state keeps only their names
let id0 = 0; const newId = () => Date.now().toString(36) + (id0++).toString(36);

const newCv = (from, to) => ({ id: newId(), kind: 'cv', shape: 'mt24', colour: 'sea', to, lang: RULES[to].lang, photo: RULES[to].photo, seal: true, hide: [], words: from ? copy(from.words) : { en: blank(OWN), fr: blank(OWN) }, changed: Date.now() });
const newLetter = (type, to) => ({ id: newId(), kind: 'letter', type, shape: 'mt24', colour: 'sea', to, lang: RULES[to].lang, seal: true, limit: '', words: { en: {}, fr: {} }, changed: Date.now() });
const CARRY = ['mast', 'series', 'author', 'orcid', 'where', 'links']; // a new paper of the same series starts with these
const newPaper = (lang, from) => { const w = l => ({ ...blank(PAPER_WORDS), sections: [], checks: [], figs: [], ...(from ? Object.fromEntries(CARRY.map(k => [k, from.words[l][k] || ''])) : {}) }); return { id: newId(), kind: 'paper', shape: 'mt24', form: 'summary', colour: 'aegean', lang, cite: 'apa', seal: true, sealName: from?.sealName, sealWord: from?.sealWord, words: { en: w('en'), fr: w('fr') }, changed: Date.now() }; };

// What a document of each kind looks like, for the first screen. Only a name stands in it, and the summary of one real paper.
function model(kind, lang) {
  const who = nobody(); who.en.name = who.fr.name = 'Mohammed Tahri'; const to = lang === 'fr' ? 'ma' : 'uk';
  return kind === 'paper' ? { ...newPaper(lang), words: { en: copy(PHASE17.en), fr: copy(PHASE17.fr) } } : { ...(kind === 'cv' ? newCv(null, to) : newLetter('post', to)), who, photo: true };
}

// ---------- From what was written to what is drawn. show: with pale hints, for the screen. ----------
const orHint = (show, own, hint) => own && own.trim() ? own : show && hint ? PALE + hint : '';
const ownerOf = d => d.who || state.me;
const lastRole = lang => state.docs.filter(x => x.kind === 'cv' && x.words[lang].role?.trim()).sort((a, b) => b.changed - a.changed)[0]?.words[lang].role || '';
// In French a space stands before : ; ! ? and never at the start of a line.
const bound = s => s.replace(/ ([;:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
function personOf(d, show) { const t = personIn(d, show); if (d.lang === 'fr') { for (const k of ['role', 'about', 'skills', 'fun', 'tongues']) if (t[k]) t[k] = bound(t[k]); for (const j of [...t.jobs || [], ...t.works || []]) for (const k of JOB) j[k] &&= bound(j[k]); } return t; }
function personIn(d, show) {
  const me = ownerOf(d), p = me[d.lang], h = HINT.cv[d.lang], o = d.words?.[d.lang] || {}, t = { photo: '', sign: me.sign, fun: p.fun }, lett = d.kind === 'letter';
  t.name = orHint(show, p.name, h.name); t.ways = waysOf(p, !lett && d.lang === 'fr' ? p.born : ''); if (!t.ways.length && show) t.ways = split(h.reach).map((text, i) => ({ icon: ['pin', 'mail', 'phone'][i], text: PALE + text }));
  t.reach = (t.ways.length && t.ways[0].text.startsWith(PALE) ? PALE : '') + t.ways.map(wayText).join('\n');
  t.role = orHint(show, lett ? o.role || !d.who && lastRole(d.lang) : o.role, h.role); // a letter borrows the job title of the latest CV
  if (lett) return t;
  if (me.jobs.length || me.works.length || me.studies.length || o.about?.trim() || o.skills?.trim()) show = false; // once writing has begun, empty parts simply stay out
  const proofs = list => list.map(x => PROOF.map(k => x[d.lang][k].trim()).filter(Boolean).join(', ')).filter(Boolean).join('\n');
  t.study = orHint(show, proofs(me.studies), h.study); t.extra = orHint(show, proofs(me.certs), h.extra); t.proofs = { study: me.studies, extra: me.certs }; for (const k in t.proofs) t.proofs[k] = t.proofs[k].map(x => x[d.lang]).filter(x => PROOF.some(k => x[k].trim())); t.tongues = orHint(show, p.tongues, h.tongues); t.about = orHint(show, o.about, h.about); t.skills = orHint(show, o.skills, h.skills);
  t.jobs = me.jobs.length ? me.jobs.map((j, at) => ({ at, id: j.id, ...j[d.lang] })).filter(j => !d.hide.includes(j.id) && JOB.some(k => j[k])) : show ? h.jobs.map(([a, b, c], i) => ({ at: i, post: PALE + a, place: PALE + h.place, when: PALE + b, did: c && PALE + c })) : [];
  t.works = me.works.map((j, at) => ({ at: 'w' + at, id: j.id, ...j[d.lang] })).filter(j => !d.hide.includes(j.id) && JOB.some(k => j[k])); for (const j of [...t.jobs, ...t.works]) for (const k of ['post', 'place', 'when']) j[k] = j[k].trim();
  t.photo = d.photo ? PICS[me.photo] || show : '';
  return t;
}
function letterWords(d, show) {
  const o = d.words[d.lang], w = {}, h = HINT.letter[d.lang];
  for (const [k, , hint, many] of LETTERS[d.type][d.lang].ask) { const own = (o[k] || '').trim(); w[k] = own ? many ? own : own.replace(/[.\s]+$/, '') : show ? PALE + hint : many || ['use', 'by'].includes(k) ? '' : '………'; }
  w.house = orHint(show, o.house, h.house); w.town = o.town?.trim() || orHint(show, (ownerOf(d)[d.lang].town || '').split(/[,\n]/)[0], h.town); w.reader = (o.reader || '').trim(); w.with = (o.with || '').trim();
  if (d.lang === 'en' && /^(Mr|Ms|Dr|Professor)$/.test(w.reader)) w.reader = ''; // a title alone greets no one in English
  if (d.lang === 'fr') for (const k in w) if (k !== 'refs') w[k] = bound(w[k]);
  return w;
}
function paperWords(d, show) {
  const o = d.words[d.lang], h = HINT.paper[d.lang], w = {}, bare = !['abstract', 'points', 'method'].some(k => o[k]?.trim());
  for (const k of PAPER_WORDS) w[k] = orHint(show && (bare || ['title', 'author', 'abstract'].includes(k)), o[k], h[k]); // once writing has begun, empty parts simply stay out
  const list = (own, hints, keys) => own.length ? own.map(x => Object.fromEntries([...keys.map(k => [k, x[k] || '']), ['type', x.type], ['pic', x.pic]])) : show && bare ? hints.map(x => Object.fromEntries(keys.map((k, i) => [k, i || keys[0] !== 'type' ? PALE + x[i] : x[i]]))) : [];
  w.sections = list(o.sections, h.sections, ['title', 'text']); w.checks = list(o.checks, h.checks, ['belief', 'truth', 'source']); w.figs = list(o.figs, h.figs, ['type', 'title', 'data', 'notes']);
  o.figs.forEach((g, i) => w.figs[i].tag = g.tag);
  return w;
}

// ---------- Every sheet of a document: { sheets: [html], tall, full } ----------
function compose(d, show) {
  const h = HEAD[d.lang];
  if (d.kind === 'cv') {
    const t = personOf(d, show), make = jobs => cvSheet(d, { ...t, jobs }); let whole = make(t.jobs);
    if (!ownerOf(d).jobs.length) while (t.jobs.length > 1 && runsOver(benched(whole))) { t.jobs.pop(); whole = make(t.jobs); } // hints never need a second sheet
    if (!runsOver(benched(whole))) return { sheets: [whole], tall: 1188 }; const tight = whole.replace('class="in ', 'class="in tight '); // slightly smaller letters before a second sheet
    return { sheets: runsOver(benched(tight)) ? longCv(d, t, h) : [tight], tall: 1188 };
  }
  if (d.kind === 'letter') {
    const w = letterWords(d, show), t = personOf(d, show); t.role = t.role.split(/\s+[·|]\s+/)[0]; if (LETTERS[d.type].pages) { const sheets = proposal(d, w, t, show); return { sheets, tall: 1188, full: sheets.full }; }
    const one = letterSheet(d, t, w, d.day ? new Date(d.day + 'T12:00') : new Date()), tight = one.replace('class="in ', 'class="in tight '); return { sheets: !runsOver(benched(one)) ? [one] : !runsOver(benched(tight)) ? [tight] : longLetter(d, t, one), tall: 1188 };
  }
  const w = paperWords(d, show), fr = d.lang === 'fr', lib = library(w.refs, d.cite, fr); lib.figs = w.figs.length;
  if (d.form === 'full') { const sheets = longPaper(d, w, lib); return { sheets, tall: 1188, full: sheets.full }; }
  const tall = d.shape === 'mt24' ? 1050 : 1188; let kept = d.shape === 'mt24' ? 5 : 2, one = d.shape === 'mt24' ? SERIES.summary(d, w, lib) : pinax(d, w, lib); const sheet = benched(one, tall); if (shrinkEquations(sheet)) one = sheet.outerHTML; let full = runsOver(sheet);
  if (d.shape !== 'mt24') for (let k = Math.min(2, w.figs.length) - 1; full && k >= 0; k--) { const x = benched(pinax(d, w, library(w.refs, d.cite, fr), k), tall); shrinkEquations(x); if (!runsOver(x)) { one = x.outerHTML; full = false; kept = k; } } // the writing comes before the figures
  if (full) { const again = library(w.refs, d.cite, fr); again.figs = w.figs.length; return { sheets: longPaper(d, w, again), tall: 1188, full }; } // more than one page can hold: the full paper takes its place
  return { sheets: [one], tall, less: w.figs.length > kept || d.shape !== 'mt24' && (w.checks.length > 1 || lib.all.length > 5) || w.checks.length > 5 }; // less: something written waits for the full paper
}
const dressOf = d => ({ ...(d.shape === 'mt24' ? { ...DRESS.mt24, colours: hueOf(d).c } : DRESS.other(coloursOf(d))), fr: d.lang === 'fr' });
function longPaper(d, w, lib) {
  const L = PAPERS[d.lang], fr = d.lang === 'fr', mine = d.shape === 'mt24', cls = mine ? 'fr' : 'hd', out = []; let n = 0; const put = new Set();
  const fig = k => { const g = w.figs[k - 1]; if (!g || put.has(k)) return ''; put.add(k); return figure(g, k - 1, PICS, dressOf(d), lib, fr); };
  const head = (title, key = '', dim = '') => out.push(`<h2 data-f="${key}" class="${cls}${dim}">${mine ? `<span class="n">${++n}</span> ` : `${++n}. `}${title}</h2>`), say = (text, key) => out.push(...paragraphs(text, key, lib, fr, fig));
  const section = (s, i) => { if (s.title || s.text) { head(esc(s.title), 's' + i, ghost(s.title)); say(s.text, 's' + i); } };
  const long = w.abstract.length > 1500, abstract = !mine && w.abstract ? paragraphs(w.abstract, 'abstract', lib, fr) : []; if (!mine && long) out.push(`<h2 class="hd">${L.abs}</h2>`, ...abstract); // a long summary runs through the columns like the rest
  if (mine && w.abstract) { out.push(`<h2 class="fr">${L.abs}</h2>`); const p = paragraphs(w.abstract, 'abstract', lib, fr); if (p[0]) p[0] = p[0].replace('class="', 'class="drop '); out.push(...p); }
  w.sections.slice(0, 1).forEach(section); if (w.method) { head(L.method); say(w.method, 'method'); if (w.eq) out.push(`<div data-f="eq" class="eq${ghost(w.eq)}">${equation(w.eq.replace(PALE, ''), true)}</div>`); }
  w.sections.slice(1).forEach((s, i) => section(s, i + 1));
  if (w.points) { head(L.high); if (mine) numbered(w.points.replace(PALE, '')).forEach(([k, t], i) => out.push(`<div class="pt${ghost(w.points)}" data-f="points">${pill(k, i)}<p>${rich(t, lib, fr)}</p></div>`)); else split(w.points).forEach(t => out.push(`<p class="li${ghost(w.points)}" data-f="points">${rich(t, lib, fr)}</p>`)); }
  w.figs.forEach((_, i) => { const g = fig(i + 1); if (g) out.push(g); });
  for (let i = 0; i < w.checks.length; i += 2) out.push(checksBox(w, i ? { ...L, mis: '' } : L, lib, fr, i, i + 2).replace('<h2 class="fr"></h2>', ''));
  const refs = w.refs ? lib.list() : []; if (refs.length) { out.push(`<h2 class="${cls}">${L.ref}</h2>`); refs.forEach(r => out.push(`<p class="rf${ghost(w.refs)}" data-f="refs">${r}</p>`)); }
  if (mine) return pour(SERIES.first(d, w), SERIES.next(d, w), out);
  const foot = `<p class="fo"><span>${esc(w.author)}</span><span>#PAGE#</span></p>`;
  return pour(`<div class="in full">${f('title', w.title, 'p', 'nm')}${byline(w)}${w.abstract && !long ? `<div class="abs"><h2 class="hd">${L.abs}</h2>${abstract.join('')}</div>` : ''}#COLUMNS#${foot}</div>`, `<div class="in full">#COLUMNS#${foot}</div>`, out);
}
function proposal(d, w, t, show) {
  const fr = d.lang === 'fr', lib = library(w.refs, 'apa', fr), mine = d.shape === 'mt24', cls = mine ? 'fr' : 'hd', out = [], who = { author: t.name, title: w.title === '………' ? '' : w.title, orcid: '', mast: t.name, series: t.role, issue: '', lead: '' };
  LETTERS.proposal[d.lang].parts.forEach(([k, title], i) => { if (w[k]) out.push(`<h2 class="${cls}">${mine ? `<span class="n">${i + 1}</span> ` : i + 1 + '. '}${title}</h2>`, ...paragraphs(w[k], k, lib, fr)); });
  const refs = w.refs ? lib.list() : []; if (refs.length) out.push(`<h2 class="${cls}">${PAPERS[d.lang].ref}</h2>`, ...refs.map(r => `<p class="rf${ghost(w.refs)}" data-f="refs">${r}</p>`));
  if (mine) return pour(SERIES.first(d, who), SERIES.next(d, who), out, true);
  const foot = `<p class="fo"><span>${esc(t.name)}</span><span>#PAGE#</span></p>`;
  return pour(`<div class="in full">${f('title', who.title, 'p', 'nm')}<p class="by">${esc(t.name)}${t.reach ? '<br>' + reach(t).join(' · ') : ''}</p>#COLUMNS#${foot}</div>`, `<div class="in full">#COLUMNS#${foot}</div>`, out, true);
}
const wordsIn = d => { const w = letterWords(d, false); return LETTERS[d.type][d.lang].ask.filter(a => a[0] !== 'refs' && a[0] !== 'title').map(a => w[a[0]]).join(' ').split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length; };

const framed = (d, made) => made.sheets.map(s => `<div class="a4 ink" style="--h:${made.tall};${paint(d)}" lang="${d.lang}"><div class="pg">${s.replace(/(<a\b[^>]*?) href="[^"]*"/g, '$1')}</div></div>`); // on the screen a tap opens a step, not a link
const fit = root => root.querySelectorAll('.a4').forEach(a => a.style.setProperty('--z', a.clientWidth / 840));
