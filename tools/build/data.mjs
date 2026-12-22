// Checks the text in data/*.json, joins it with the models that exist, and writes ../data.json for the page.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')), draft = process.argv.includes('--draft');
const tree = read('data/groups.json'), entries = [], bad = [], none = {}, joinery = new Set(read('../../joinery/data.json').joints.map(j => j.id));
for (const f of fs.readdirSync(path.join(here, 'data')).sort()) if (f.endsWith('.json') && f !== 'groups.json') entries.push(...read('data/' + f));
for (const f of fs.readdirSync(path.join(here, 'models'))) if (f.endsWith('.none.json')) Object.assign(none, read('models/' + f));
const models = new Set(fs.readdirSync(path.join(here, '../models')).map(f => f.slice(0, -5))), groups = new Map(tree.flatMap(t => t.families.flatMap(f => f.groups.map(([id]) => [id, t.id]))));
// Where the joinery page has the joint that a tool is known for: [for tools in general, for Japanese tools]
const JOINT = { 'mortise and tenon': ['pinned-blind-tenon', 'naga-hozo-komisen'], tenon: ['pinned-blind-tenon', 'naga-hozo-komisen'], 'drawbored mortise and tenon': ['pinned-through-tenon'], dovetail: ['exposed-dovetail', 'ari-gumi'], 'dovetail joint': ['exposed-dovetail'],
  'half-blind dovetail': ['half-blind-dovetail'], 'sliding dovetail': ['arigata-oire', 'arigata-oire'], 'dowel joint': ['doweled-rail', 'dabo-hagi'], rabbet: ['tsutsumi-tsugi', 'tsutsumi-tsugi'], 'tongue and groove': ['honzane-hagi'], dado: ['stopped-dado'], 'housing (dado) joint': ['stopped-dado'], 'housing joint': ['stopped-dado'],
  'edge joint': ['imo-hagi', 'imo-hagi'], 'mitre joint': ['hira-dome', 'hira-dome'], mitre: ['hira-dome'], 'box joint (finger joint)': ['sanmai-gumi'], 'butterfly key': ['butterfly-key'] };
const S = [], at = new Map(), src = s => { const k = s.url + '|' + s.title; if (!at.has(k)) { at.set(k, S.length); S.push([s.title, s.url]); } return at.get(k); };
const seen = new Set(), out = [];
for (const e of entries) {
  const say = m => bad.push(`${e.id}: ${m}`), t = groups.get(e.group);
  if (seen.has(e.id)) say('id used twice'); seen.add(e.id); if (!/^[a-z0-9-]+$/.test(e.id)) say('odd id'); if (!t) { say('unknown group ' + e.group); continue; }
  for (const k of ['name', 'gloss', 'use', 'how']) if (!e[k]) say('no ' + k); if (!e.parts?.length) say('no parts'); if (!e.sources?.length) say('no source'); if (t === 'machine' && !e.safety) say('a machine without a word on safety');
  if (new Set(e.sources.map(s => s.url)).size < 2 && !e.uncertain) say('one source, but not marked as uncertain'); for (const s of e.sources) if (!/^https?:\/\/[^\s]+$/.test(s.url) || !s.title) say('bad source ' + s.url); if (/—/.test(JSON.stringify([e.use, e.how, e.variants]))) say('long dash');
  const own = models.has(e.id), why = none[e.id], shown = !own && why?.shownIn; if (!own && !why) say('neither a model nor a reason'); if (shown && !models.has(shown)) say('shown in ' + shown + ', which has no model');
  const m = own || shown ? shown || e.id : null, slide = m ? read(`../models/${m}.json`).slide || '' : undefined, link = JOINT[e.joint]?.[e.native?.lang === 'ja' ? 1 : 0] || JOINT[e.joint]?.[0]; if (link && !joinery.has(link)) say('no such joint ' + link);
  const names = new Set([e.name.toLowerCase()]), also = (e.also || []).filter(a => { const k = a.toLowerCase(); if (names.has(k) || k === e.native?.text || k === e.native?.say) return false; names.add(k); return true; });
  const d = { id: e.id, en: e.name, native: e.native, gloss: e.gloss, group: e.group, also, use: e.use, how: e.how, variants: e.variants, safety: e.safety, parts: e.parts, size: e.size, origin: e.origin, joint: e.joint && { name: e.joint, id: link }, uncertain: e.uncertain, model: m, slide, shownIn: shown || undefined, noModel: m ? undefined : typeof why === 'string' ? why : 'Not modelled yet.', sources: e.sources.map(src) };
  out.push(Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined && v !== '' || false).concat(m ? [['slide', slide]] : [])));
}
for (const m of models) if (!seen.has(m)) bad.push(m + ': a model without text'); for (const k in none) if (!seen.has(k)) bad.push(k + ': a reason without an entry'); else if (models.has(k)) bad.push(k + ': has a model and a reason for none');
for (const [g] of groups) if (!out.some(e => e.group === g)) bad.push(g + ': empty group');
if (bad.length) console.log((draft ? bad.slice(0, 15) : bad).join('\n') + `\n${bad.length} problems`); if (bad.length && !draft) process.exit(1);
const basis = 'The shape was built from written descriptions like these and from general knowledge of the tool, not from measured drawings or photographs. Sizes are approximate.';
const note = 'The sources were read as search results, not as whole pages. Some part names and common steps of handling are general knowledge of the trade.';
const data = { note, about: 'Woodworking hand tools and machines. The text was written from the listed sources, which were read as search results, not as whole pages. The models were built from written descriptions and tested by script (see build/report.json). They were not checked against drawings or photographs. ' + note,
  // Spellings that count as the same in the search: British first, then American.
  spelling: [['mitre', 'miter'], ['vice', 'vise'], ['plough', 'plow'], ['mould', 'mold'], ['calliper', 'caliper'], ['gauge', 'gage'], ['centre', 'center'], ['colour', 'color'], ['axe', 'ax'], ['adze', 'adz'], ['fibre', 'fiber'], ['metre', 'meter'], ['grey', 'gray'], ['rebate', 'rabbet'], ['dowell', 'dowel'], ['panell', 'panel'], ['bevell', 'bevel'], ['levell', 'level'], ['carcase', 'carcass'], ['cramp', 'clamp'], ['aluminium', 'aluminum'], ['spanner', 'wrench'], ['tyre', 'tire'], ['sulph', 'sulf'], ['jewell', 'jewel'], ['travell', 'travel'], ['organis', 'organiz'], ['optimis', 'optimiz']],
  sources: S, traditions: tree.map(t => ({ id: t.id, en: t.name, basis, families: t.families.map(f => ({ id: f.id, en: f.name, groups: f.groups.map(([id, en]) => ({ id, en })) })) })), joints: out };
fs.writeFileSync(path.join(here, '../data.json'), JSON.stringify(data).replace(/\{"id":"/g, '\n{"id":"') + '\n');
const count = t => { const q = out.filter(e => groups.get(e.group) === t); return `${q.length} (${q.filter(e => e.model === e.id).length} own model, ${q.filter(e => e.shownIn).length} shown in another, ${q.filter(e => !e.model).length} text only)`; };
console.log('hand tools', count('hand'), '; machines', count('machine'), ';', out.filter(e => e.uncertain).length, 'uncertain;', S.length, 'sources');
