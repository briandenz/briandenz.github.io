// The tree, the search, the text and the links. The 3D view is loaded after this has drawn.
const $ = s => document.querySelector(s), root = document.documentElement;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const ja = (t, lang = 'ja') => { const n = el('span', {}, t); n.lang = lang; return n; };
// One script for joinery.html and tools.html. The page names its folder, its first entry and its button on <html>.
const { base = 'joinery', start: START = 'kanawa-tsugi', all: ALL = 'all joints' } = root.dataset;

const data = await (await fetch(base + '/data.json')).json();
if (data.sources) for (const j of data.joints) j.sources = j.sources.map(i => ({ title: data.sources[i][0], url: data.sources[i][1] })); // a long list names each source once
const byId = new Map(data.joints.map(j => [j.id, j]));
const families = data.traditions.flatMap(t => t.families), traditionOf = new Map(data.traditions.flatMap(t => t.families.flatMap(f => f.groups.map(g => [g.id, t]))));
const order = families.flatMap(f => f.groups.flatMap(g => data.joints.filter(j => j.group === g.id)));

// Search: accents, hyphens, spaces and long vowels are ignored; katakana counts as hiragana.
const same = s => (data.spelling || []).reduce((t, [a, b]) => t.replaceAll(a, b), s); // British and American spelling
const fold = s => same(s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFKC').toLowerCase())
  .replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
  .replace(/[-\u2010-\u2015'’・.,;()（）、]/g, '').replace(/ou|oo/g, 'o').replace(/uu/g, 'u');
const where = new Map(families.flatMap(f => f.groups.map(g => [g.id, [traditionOf.get(g.id).en, f.ja, f.ro, f.en, g.ja, g.ro, g.en].join(' ')])));
const spoken = j => j.ro || j.en; // the name in Latin letters
for (const j of data.joints) {
  const names = [j.ja, j.kana, j.ro, ...j.also, ...(j.ja ? [] : [j.en]), ...(j.makers || []), j.native?.text, j.native?.say].filter(Boolean);
  const all = [...names, ...names.map(n => n.replace(/[\s-]/g, '')), j.en, j.gloss, j.use, j.variants, ...(j.pieces || []), ...(j.parts || []), j.joint?.name, where.get(j.group)].filter(Boolean).join(' | ');
  if (data.spelling) j.names = names.map(fold);
  j.hay = ' ' + fold(all) + ' | ' + fold(all.replace(/-/g, ' ')) + (j.ja ? '' : ' | ' + fold(all.replace(/ /g, '')));
}
// A word is found as written or without its plural ending. If that finds nothing, the parts between its hyphens are tried.
const forms = w => [w, w.replace(/s$/, ''), w.length > 4 ? w.replace(/es$/, '') : w, w.replace(/ies$/, 'y')];
const has = (j, w) => forms(fold(w)).some(f => f && j.hay.includes(data.spelling && f.length < 5 && /^[a-z]/.test(f) ? ' ' + f : f)); // on a long list a short word must begin a word
const seek = words => { const hits = order.filter(j => words.every(w => has(j, w))), parts = words.flatMap(w => w.split('-')).filter(Boolean); return hits.length || parts.length === words.length ? hits : order.filter(j => parts.every(w => has(j, w))); };

// ---- tree
const items = new Map(), folds = [];
const branch = (n, home) => { // one level of the tree
  const node = el('details', {}, el('summary', {}, ...(n.ja ? [ja(n.ja), el('span', { className: 'en' }, n.en)] : [n.en])));
  home.append(node); const b = { node, ids: [] }; folds.push(b); return b;
};
for (const t of data.traditions) {
  const top = branch(t, $('#branches'));
  for (const f of t.families) {
    const fam = branch(f, top.node);
    for (const g of f.groups) {
      const grp = branch(g, fam.node), ul = el('ul'); grp.node.append(ul);
      for (const j of order.filter(j => j.group === g.id)) {
        const textOnly = j.model ? '' : ' · text only', a = el('a', { href: '#' + j.id }, ...(j.ja ? [ja(j.ja), el('span', { className: 'en' }, j.en + textOnly)] : [j.en + textOnly]));
        const li = el('li', {}, a, ...(j.native ? [el('span', { className: 'en' }, j.gloss)] : [])); // a foreign name says little by itself
        ul.append(li); items.set(j.id, { li, a }); for (const b of [top, fam, grp]) b.ids.push(j.id);
      }
    }
  }
}
let now = null, before = null, picked = false;
// Opens the branch of the joint, and closes the ones it opened earlier unless the person is working in the tree.
const reveal = (id, tidy) => { for (const f of folds) { const has = f.ids.includes(id); if (has && !f.node.open) f.node.open = f.auto = true; else if (!has && tidy && f.auto) f.node.open = f.auto = false; } };
const find = $('#find');
find.addEventListener('input', () => {
  const words = find.value.trim().split(/\s+/).filter(w => fold(w).replace(/&/g, '')), on = words.length > 0;
  if (on && !before) before = folds.map(f => f.node.open);
  const hit = new Set(seek(words).map(j => j.id));
  for (const [id, { li }] of items) li.hidden = !hit.has(id);
  folds.forEach((f, i) => { const any = f.ids.some(id => hit.has(id)); f.node.hidden = !any; if (on) f.node.open = any; else if (before) f.node.open = before[i]; });
  if (!on) { before = null; if (now) reveal(now); }
  $('#none').textContent = on && !hit.size ? 'Nothing found.' : '';
});
find.addEventListener('keydown', e => {
  if (e.key === 'Escape' && find.value) { e.stopPropagation(); find.value = ''; find.dispatchEvent(new Event('input')); }
  if (e.key === 'Enter' && find.value.trim()) {
    const w = fold(find.value.trim()), seen = order.filter(j => !items.get(j.id).li.hidden), best = data.spelling && (seen.find(j => j.names.includes(w)) || seen.find(j => j.names.some(n => n.startsWith(w))));
    items.get((best || seen[0])?.id)?.a.click();
  }
});
const listing = on => { root.classList.toggle('listing', on); $('#list').setAttribute('aria-expanded', on); $('#list').textContent = on ? 'close' : ALL; if (on) items.get(now)?.a.scrollIntoView({ block: 'center' }); };
$('#list').addEventListener('click', () => listing(!root.classList.contains('listing')));
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('listing')) { listing(false); $('#list').focus(); } });
$('#branches').addEventListener('click', e => { if (e.target.closest('a')) { picked = true; listing(false); } const s = e.target.closest('summary'); if (s) folds.find(f => f.node === s.parentNode).auto = false; });

// ---- one joint
const text = $('#text');
const write = j => {
  const also = [...j.also], i = order.indexOf(j), T = [];
  const h = el('h2', {}, j.ja || j.en); if (j.ja) h.lang = 'ja';
  T.push(h, ...(j.ja ? [el('p', { className: 'ro' }, j.ro), el('p', { className: 'en' }, j.en)] : [...(j.native ? [el('p', { className: 'ro' }, ja(j.native.text, j.native.lang), j.native.say && j.native.say !== j.en ? ' ' + j.native.say : '')] : []), el('p', { className: 'en' }, j.gloss)]));
  for (const s of [j.use, j.how, j.force, j.moves, j.show && 'Structure or show? ' + j.show, j.safety]) if (s) T.push(el('p', { className: 'b' }, s));
  if (j.uncertain) T.push(el('p', { className: 'b' }, el('em', {}, 'Uncertain. '), j.uncertain));
  const facts = [['Makers', j.makers?.join(', ')], ['Pieces', j.pieces?.join(', ')], ['Example', j.example], ['Evidence', j.evidence], ['Parts', j.parts?.join(', ')], ['Size', j.size], ['Origin', j.origin]].filter(([, v]) => v);
  if (facts.length) T.push(el('p', { className: 'small' }, ...facts.flatMap(([k, v], n) => [...(n ? [el('br')] : []), `${k}: ${v}`])));
  if (j.joint) T.push(el('p', { className: 'small' }, 'Joint: ', j.joint.id ? el('a', { href: 'joinery.html#' + j.joint.id }, j.joint.name) : j.joint.name));
  if (also.length) T.push(el('p', { className: 'small' }, 'Also ' + also.join(', ') + '.'));
  if (j.variants) T.push(el('p', { className: 'small' }, j.variants));
  if (j.shownIn) T.push(el('p', { className: 'small' }, 'Shown in ', el('a', { href: '#' + j.shownIn }, spoken(byId.get(j.shownIn))), '.'));
  const ul = el('ul', {}, ...j.sources.map(s => el('li', {}, el('a', { href: s.url, rel: 'noopener' }, s.title))));
  T.push(el('details', {}, el('summary', {}, 'sources'), ul, data.note ? el('p', {}, data.note) : '', j.model ? traditionOf.get(j.group).basis : ''));
  const p = order[(i + order.length - 1) % order.length], n = order[(i + 1) % order.length], link = (k, s) => { const a = el('a', { href: '#' + k.id }, s); a.setAttribute('aria-label', spoken(k)); return a; };
  T.push(el('nav', {}, link(p, 'previous'), link(n, 'next')));
  text.replaceChildren(...T); text.scrollTop = 0;
  document.title = j.ja ? `${j.ja} ${j.ro}` : j.en;
  $('#nomodel').textContent = j.model ? '' : 'No model. ' + j.noModel;
};
let view = null;
const labelOf = j => `Model of ${j.ja ? j.ro + ', ' : ''}${j.en}.`;
const slide = $('#open');
const show = () => {
  const id = decodeURIComponent(location.hash.slice(1)), j = byId.get(id) || byId.get(START);
  if (now === j.id) return;
  if (now) items.get(now).a.removeAttribute('aria-current');
  const first = now === null; now = j.id;
  items.get(now).a.setAttribute('aria-current', 'page');
  if (!find.value) reveal(now, !picked);
  if (!first && innerWidth <= 760) scrollTo(0, 0);
  root.classList.toggle('nomodel', !j.model);
  slide.value = 0; write(j);
  if (j.slide !== undefined) { root.classList.toggle('still', !j.slide); $('#hint').textContent = j.slide; slide.setAttribute('aria-label', j.slide || 'Nothing moves'); }
  if (!picked && innerWidth > 760) { // keep the current joint in sight in the tree
    const nav = $('#tree'), a = items.get(now).a.getBoundingClientRect(); if (a.height && (a.top < 60 || a.bottom > innerHeight - 20)) nav.scrollTop += a.top - innerHeight / 2; }
  picked = false;
  view?.show(j.model, labelOf(j));
};
addEventListener('hashchange', show);
show();

// ---- 3D
const flat = () => { root.classList.add('flat'); };
try {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2');
  if (!gl) throw new Error('no WebGL');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  const { makeView } = await import('./viewer.js');
  view = makeView($('#view'), slide, { used: () => root.classList.add('used'), fail: flat }, base + '/models/');
  const j = byId.get(now); view.show(j.model, labelOf(j), true);
} catch (e) { flat(); }
