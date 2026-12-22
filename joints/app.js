// The tree, the search, the text and the links. The 3D view is loaded after this has drawn.
const $ = s => document.querySelector(s), root = document.documentElement;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const ja = t => { const n = el('span', {}, t); n.lang = 'ja'; return n; };
const START = 'kanawa-tsugi';

const data = await (await fetch('joints/data.json')).json();
const byId = new Map(data.joints.map(j => [j.id, j]));
const order = data.families.flatMap(f => f.groups.flatMap(g => data.joints.filter(j => j.group === g.id)));

// Search: accents, hyphens, spaces and long vowels are ignored; katakana counts as hiragana.
const fold = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFKC').toLowerCase()
  .replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
  .replace(/[-\u2010-\u2015'’・.,;()（）、]/g, '').replace(/ou|oo/g, 'o').replace(/uu/g, 'u');
const where = new Map(data.families.flatMap(f => f.groups.map(g => [g.id, [f.ja, f.ro, f.en, g.ja, g.ro, g.en].join(' ')])));
for (const j of data.joints) {
  const names = [j.ja, j.kana, j.ro, ...j.also];
  j.hay = fold([...names, ...names.map(n => n.replace(/[\s-]/g, '')), j.en, j.use, j.variants || '', where.get(j.group)].join(' | '));
}

// ---- tree
const items = new Map(), folds = [];
for (const f of data.families) {
  const F = el('details', {}, el('summary', {}, ja(f.ja), el('span', { className: 'en' }, f.en)));
  const fam = { node: F, ids: [] }; folds.push(fam);
  for (const g of f.groups) {
    const ul = el('ul'), G = el('details', {}, el('summary', {}, ja(g.ja), el('span', { className: 'en' }, g.en)), ul), grp = { node: G, ids: [] };
    folds.push(grp);
    for (const j of order.filter(j => j.group === g.id)) {
      const a = el('a', { href: '#' + j.id }, ja(j.ja), el('span', { className: 'en' }, j.en + (j.model ? '' : ' · text only')));
      const li = el('li', {}, a); ul.append(li); items.set(j.id, { li, a }); fam.ids.push(j.id); grp.ids.push(j.id);
    }
    F.append(G);
  }
  $('#branches').append(F);
}
let now = null, before = null, picked = false;
// Opens the branch of the joint, and closes the ones it opened earlier unless the person is working in the tree.
const reveal = (id, tidy) => { for (const f of folds) { const has = f.ids.includes(id); if (has && !f.node.open) f.node.open = f.auto = true; else if (!has && tidy && f.auto) f.node.open = f.auto = false; } };
const find = $('#find');
find.addEventListener('input', () => {
  const words = fold(find.value.trim()).split(/\s+/).filter(Boolean), on = words.length > 0;
  if (on && !before) before = folds.map(f => f.node.open);
  const hit = new Set(order.filter(j => words.every(w => j.hay.includes(w))).map(j => j.id));
  for (const [id, { li }] of items) li.hidden = !hit.has(id);
  folds.forEach((f, i) => { const any = f.ids.some(id => hit.has(id)); f.node.hidden = !any; if (on) f.node.open = any; else if (before) f.node.open = before[i]; });
  if (!on) { before = null; if (now) reveal(now); }
  $('#none').textContent = on && !hit.size ? 'Nothing found.' : '';
});
find.addEventListener('keydown', e => {
  if (e.key === 'Escape' && find.value) { e.stopPropagation(); find.value = ''; find.dispatchEvent(new Event('input')); }
  if (e.key === 'Enter' && find.value.trim()) [...items.values()].find(i => !i.li.hidden)?.a.click();
});
const listing = on => { root.classList.toggle('listing', on); $('#list').setAttribute('aria-expanded', on); $('#list').textContent = on ? 'close' : 'all joints'; if (on) items.get(now)?.a.scrollIntoView({ block: 'center' }); };
$('#list').addEventListener('click', () => listing(!root.classList.contains('listing')));
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('listing')) { listing(false); $('#list').focus(); } });
$('#branches').addEventListener('click', e => { if (e.target.closest('a')) { picked = true; listing(false); } const s = e.target.closest('summary'); if (s) folds.find(f => f.node === s.parentNode).auto = false; });

// ---- one joint
const text = $('#text');
const write = j => {
  const also = [...j.also], i = order.indexOf(j), T = [];
  const h = el('h2', {}, j.ja); h.lang = 'ja';
  T.push(h, el('p', { className: 'ro' }, j.ro), el('p', { className: 'en' }, j.en));
  for (const s of [j.use, j.how, j.force]) if (s) T.push(el('p', { className: 'b' }, s));
  if (j.uncertain) T.push(el('p', { className: 'b' }, el('em', {}, 'Uncertain. '), j.uncertain));
  if (also.length) T.push(el('p', { className: 'small' }, 'Also ' + also.join(', ') + '.'));
  if (j.variants) T.push(el('p', { className: 'small' }, j.variants));
  if (j.shownIn) T.push(el('p', { className: 'small' }, 'Shown in ', el('a', { href: '#' + j.shownIn }, byId.get(j.shownIn).ro), '.'));
  const ul = el('ul', {}, ...j.sources.map(s => el('li', {}, el('a', { href: s.url, rel: 'noopener' }, s.title))));
  T.push(el('details', {}, el('summary', {}, 'sources'), ul, j.model ? 'The shape was built from written descriptions like these, not from measured drawings. Sizes are approximate.' : ''));
  const p = order[(i + order.length - 1) % order.length], n = order[(i + 1) % order.length], link = (k, s) => { const a = el('a', { href: '#' + k.id }, s); a.setAttribute('aria-label', k.ro); return a; };
  T.push(el('nav', {}, link(p, 'previous'), link(n, 'next')));
  text.replaceChildren(...T); text.scrollTop = 0;
  document.title = `${j.ja} ${j.ro}`;
  $('#nomodel').textContent = j.model ? '' : 'No model. ' + j.noModel;
};
let view = null;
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
  if (!picked && innerWidth > 760) { // keep the current joint in sight in the tree
    const nav = $('#tree'), a = items.get(now).a.getBoundingClientRect(); if (a.height && (a.top < 60 || a.bottom > innerHeight - 20)) nav.scrollTop += a.top - innerHeight / 2; }
  picked = false;
  view?.show(j.model, `Model of ${j.ro}, ${j.en}.`);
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
  view = makeView($('#view'), slide, { used: () => root.classList.add('used'), fail: flat });
  const j = byId.get(now); view.show(j.model, `Model of ${j.ro}, ${j.en}.`, true);
} catch (e) { flat(); }
