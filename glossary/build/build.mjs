// Reads terms.txt, checks every link, writes ../../glossary.html.   node glossary/build/build.mjs
import { readFileSync, writeFileSync } from 'fs';
const at = p => new URL(p, import.meta.url), read = p => readFileSync(at(p), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const names = b => new Map(JSON.parse(read(`../../${b}/data.json`)).joints.map(j => [j.id, j.ja ? `${j.ro} (${j.en})` : j.en]));
const base = { t: ['Tools', 'tools', names('tools')], j: ['Joinery', 'joinery', names('joinery')] };
const wood = new Map([...read('../../inside-wood.html').matchAll(/<h2 id="(\w+)">([^<]+)/g)].map(m => [m[1], m[2]]));
const bad = [], byName = new Map();
const terms = read('terms.txt').split('\n').filter(l => l && l[0] !== '#').map(l => {
  const [head, text, links = ''] = l.split(' :: ').map(s => s.trim());
  if (!text) bad.push('no meaning: ' + l);
  const [name, ...also] = head.split(';').map(s => s.trim());
  const t = { name, also, text, links: links.split(/\s+/).filter(Boolean), id: slug(name) };
  if (byName.get(name.toLowerCase())?.name.toLowerCase() === name.toLowerCase()) bad.push('twice: ' + name);
  byName.set(name.toLowerCase(), t);
  return t;
});
for (const t of terms) for (const a of t.also) if (!byName.has(a.toLowerCase())) byName.set(a.toLowerCase(), t);
const ids = new Set(); for (const t of terms) { if (ids.has(t.id)) bad.push('id twice: ' + t.id); ids.add(t.id); }
const inner = t => esc(t.text).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, shown) => {
  const to = byName.get(k.replace(/&amp;/g, '&').toLowerCase());
  if (!to) { bad.push(`${t.name}: no entry "${k}"`); return k; }
  if (to === t) bad.push(`${t.name}: links to itself`);
  return `<a href="#${to.id}">${shown || k}</a>`;
});
const outer = t => {
  const by = {};
  for (const l of t.links) {
    const [k, id] = l.split(':');
    const [label, page, map] = k === 'w' ? ['Inside wood', 'inside-wood', wood] : base[k] || [];
    if (!map?.has(id)) { bad.push(`${t.name}: no target ${l}`); continue; }
    (by[label] ||= []).push(`<a href="${page}.html#${id}">${esc(map.get(id))}</a>`);
  }
  return Object.entries(by).map(([k, v]) => `<br>${k}: ${v.join(', ')}`).join('');
};
terms.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
let letter = ''; const letters = [], out = [];
for (const t of terms) {
  const l = t.name.normalize('NFD')[0].toUpperCase();
  if (l !== letter) { if (letter) out.push('</dl>'); letter = l; letters.push(l); out.push(`<h2 id="letter-${l}">${l}</h2>`, '<dl>'); }
  out.push(`<div id="${t.id}"><dt><b>${esc(t.name)}</b>${t.also.length ? ', ' + t.also.map(esc).join(', ') : ''}</dt><dd>${inner(t)}${outer(t)}</dd></div>`);
}
out.push('</dl>');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
writeFileSync(at('../../glossary.html'), read('page.html').replace('LETTERS', letters.map(l => `<a href="#letter-${l}">${l}</a>`).join(' ')).replace('COUNT', terms.length).replace('TERMS', () => out.join('\n')));
console.log(terms.length, 'terms,', terms.reduce((n, t) => n + t.links.length, 0), 'links to the other pages');
