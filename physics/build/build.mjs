// Joins the sections, numbers the sources, checks every link, writes ../../physics.html.   node physics/build/build.mjs
// A source is written [[key]], with a key of PHYS.src in ../data.js. The order of the sections is ORDER.
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { runInNewContext } from 'vm';
const ORDER = ['cube', 'slope', 'air', 'shelf', 'bend', 'split', 'water', 'shape', 'glue', 'nail', 'tenon', 'chair'];
const at = p => new URL(p, import.meta.url), read = p => readFileSync(at(p), 'utf8');
const PHYS = runInNewContext(read('../data.js') + ';PHYS'), src = PHYS.src, bad = [];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// a number stays on one line with its unit, and a source with the word before it
const tie = s => s.replace(/(\d) (?=(mm|kg|lb|N|kN|MPa|N·m|in)(?![\w·]))(?!in [a-z])/g, '$1&nbsp;').replace(/ (?=\[\[)/g, '&nbsp;');

// one number for each source, in the order of the page
const used = [], cite = html => tie(html).replace(/\[\[([^\]]*)\]\]/g, (m, k) => {
  if (!Object.hasOwn(src, k)) { bad.push('unknown source: ' + m); return m }
  if (!used.includes(k)) used.push(k);
  const n = used.indexOf(k) + 1; return `<a href="#s${n}">[${n}]</a>`;
});
const head = cite(read('head.html')), parts = ORDER.map(i => cite(read(`sections/${i}.html`).trim())), foot = cite(read('foot.html'));

const list = [];
ORDER.forEach((id, n) => { const t = parts[n].match(/^<h2 id="([^"]+)">(.*?)<\/h2>/); if (t?.[1] !== id) return bad.push(`${id}: does not start with its heading`); list.push([id, t[2]]) });
for (const m of foot.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)) list.push([m[1], m[2]]);
const fill = { contents: '<ul>\n' + list.map(([i, t]) => `<li><a href="#${i}">${t}</a></li>`).join('\n') + '\n</ul>',
  sources: '<ol>\n' + used.map((k, i) => `<li id="s${i + 1}"><a href="${esc(src[k][2])}">${esc(src[k][0])}</a>: ${esc(src[k][1])}</li>`).join('\n') + '\n</ol>',
  woods: '<table>\n<tr><th></th><th>weight, water = 1</th><th>hard&shy;ness, kN</th><th>sag, mm</th><th>shock, mm</th><th>pull across, MPa</th></tr>\n' + [...PHYS.woods].sort((a, b) => b.G - a.G).map(w =>
    `<tr><td>${w.n}</td><td>${w.G.toFixed(2)}</td><td>${(w.H / 1000).toFixed(1)}</td><td>${(50 * PHYS.g * 600 ** 3 / (48 * w.E * 1000 * 30 ** 4 / 12)).toFixed(1)}</td><td>${w.drop.toLocaleString('en')}</td><td>${w.ftp.toFixed(1)}</td></tr>`).join('\n') + '\n</table>',
  scripts: ['data', 'kit', 'key', ...ORDER].map(i => `<script src="physics/${i}.js"></script>`).join('\n') + '\n<script src="glossary/box.js"></script>' };
const html = [head.trim(), ...parts, foot.trim()].join('\n\n').replace(/\{\{(\w+)\}\}/g, (m, k) => fill[k] ?? (bad.push('unknown mark: ' + m), m)) + '\n';

// ids, links to this page, links to the neighbours, scripts
const ids = s => [...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]), own = ids(html), has = {};
own.forEach((i, n) => own.indexOf(i) < n && bad.push('id used twice: ' + i));
const targets = f => has[f] ??= new Set(['joinery.html', 'tools.html'].includes(f) ? JSON.parse(read(`../../${f.replace('.html', '')}/data.json`)).joints.map(j => j.id) : ids(read('../../' + f)));
for (const [, url] of html.matchAll(/ (?:href|src)="([^"]*)"/g)) {
  if (/^https:\/\//.test(url)) continue;
  const [file, hash] = url.split('#');
  if (file && !existsSync(at('../../' + file))) bad.push('dead link: ' + url);
  else if (hash !== undefined && !(file ? targets(file).has(hash) : own.includes(hash))) bad.push('dead link: ' + url);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
writeFileSync(at('../../physics.html'), html);
console.log(`physics.html: ${ORDER.length} sections, ${used.length} sources, ${(html.length / 1024).toFixed(1)} kB`);
