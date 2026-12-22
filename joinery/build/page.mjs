// Drives a page in a headless browser. node page.mjs joinery.html|tools.html [--part 1/4] [--shots folder] [--quick]
// Checks at three sizes: search, tree, slider by mouse, touch and keyboard, back button, sideways scroll, errors. Then opens every link by hash.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), page = process.argv[2], base = page.replace('.html', ''), shots = arg('--shots'), quick = process.argv.includes('--quick'), [part, of] = (arg('--part') || '1/1').split('/').map(Number);
const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json' }, srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f)); }).listen(0);
const url = `http://localhost:${srv.address().port}/${page}`, data = JSON.parse(fs.readFileSync(path.join(root, base, 'data.json'))), tools = base === 'tools'; let bad = 0; const ok = (c, m) => { if (!c) bad++; if (!c || !m.startsWith('#')) console.log(c ? 'ok  ' : 'FAIL', m); };
const b = await chromium.launch(), sizes = [['desktop', 1440, 900, false], ['tablet', 820, 1180, true], ['phone', 390, 844, true]];
const T = 60000, open = async (w, h, touch, calm) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, reducedMotion: calm ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.setDefaultTimeout(T); p.on('pageerror', e => ok(false, 'error on the page: ' + e.message)); p.on('console', m => m.type() === 'error' && ok(false, 'console: ' + m.text())); p.on('requestfailed', r => ok(false, 'request failed: ' + r.url())); p.on('request', r => { if (!r.url().startsWith(`http://localhost:${srv.address().port}/`) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) ok(false, 'asks another site: ' + r.url()); }); return p; };
const still = p => p.evaluate(() => new Promise(r => { let n = 0; const f = () => ++n > 6 ? r() : requestAnimationFrame(f); f(); }));
const two = data.joints.filter(j => j.model && (j.slide === undefined || j.slide)), start = { joinery: 'kanawa-tsugi', tools: 'jack-plane' }[base];
if (part === 1) for (const [name, w, h, touch] of sizes) {
  const p = await open(w, h, touch); await p.goto(url); await p.waitForSelector('#view.on'); const say = m => `${name}: ${m}`;
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('no sideways scroll'));
  if (shots) { await p.waitForTimeout(4500); await p.screenshot({ path: `${shots}/${base}-${name}.png` }); }
  const val = () => p.evaluate(() => +document.querySelector('#open').value), box = await p.locator('#open').boundingBox();
  if (touch) { await p.touchscreen.tap(box.x + box.width * .7, box.y + box.height / 2); await still(p); ok(await val() > 300, say('slider by touch')); }
  else { await p.mouse.move(box.x + 8, box.y + box.height / 2); await p.mouse.down(); await p.mouse.move(box.x + box.width * .7, box.y + box.height / 2, { steps: 6 }); await p.mouse.up(); ok(await val() > 300, say('slider by mouse')); }
  await p.locator('#open').focus(); const v = await val(); await p.keyboard.press('ArrowLeft'); ok(await val() < v, say('slider by keyboard'));
  if (shots) { await still(p); await p.waitForTimeout(1500); await p.screenshot({ path: `${shots}/${base}-${name}-open.png` }); }
  await p.locator('#view').focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('+'); await p.keyboard.press('Enter');
  if (w <= 760) { await p.click('#list'); if (shots) await p.screenshot({ path: `${shots}/${base}-${name}-list.png` }); ok(await p.locator('#tree').isVisible(), say('the list opens')); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('no sideways scroll in the list')); }
  const seek = async q => { await p.fill('#find', q); return p.evaluate(() => [...document.querySelectorAll('#branches li')].filter(l => !l.hidden && l.checkVisibility()).map(l => l.querySelector('a').hash.slice(1))); };
  const cases = tools ? [['jack plane', 'jack-plane'], ['Jack-Planes', 'jack-plane'], ['両刃鋸', 'ryoba'], ['mitre box', 'mitre-box'], ['miter box', 'mitre-box'], ['plow plane', 'plough-plane'], ['moulding', 'complex-moulding-plane'], ['molding', 'complex-moulding-plane'], ['vice', 'leg-vise'], ['band saw', 'bandsaw'], ['band-saw', 'bandsaw'], ['鉋', 'hira-ganna'], ['spokeshave', 'flat-spokeshave'], ['adzes', 'carpenters-adze'], ['table saws', 'cabinet-table-saw'], ['lever cap', 'jack-plane'], ['Hobelbank', 'hobelbank']] : [['ari', 'ari-kake'], ['蟻', 'ari-kake'], ['through tenons', 'keyed-tenon'], ['half blind', 'half-blind-dovetail']];
  for (const [q, id] of cases) ok((await seek(q)).includes(id), '#' + say(`search "${q}" finds ${id}`));
  ok(!(await seek('zzqx')).length && await p.textContent('#none') === 'Nothing found.', say('search says when nothing matches'));
  if (tools) { await p.fill('#find', 'jack plane'); await p.press('#find', 'Enter'); ok(await p.evaluate(() => location.hash) === '#jack-plane', say('Enter opens the best match')); if (w <= 760) await p.click('#list'); }
  await p.fill('#find', two[3].id.split('-')[0]); await p.fill('#find', ''); if (w <= 760) await p.click('#list');
  await p.evaluate(i => { location.hash = i; }, two[1].id); await still(p); const one = await p.title(); await p.evaluate(i => { location.hash = i; }, two[2].id); await still(p); const other = await p.title(); await p.goBack(); await still(p); ok(one !== other && await p.title() === one, say('the back button works'));
  await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement !== document.body), say('the keyboard reaches the page')); await p.context().close();
}
if (part === 1) { // motion stops; without WebGL the page is text
  const p = await open(1200, 800, false, true); await p.goto(url); await p.waitForSelector('#view.on'); await p.waitForTimeout(1200); const n = await p.evaluate(() => new Promise(r => { let k = 0; const o = window.requestAnimationFrame; window.requestAnimationFrame = f => { k++; return o(f); }; setTimeout(() => r(k), 1200); })); ok(n === 0, 'nothing is drawn while nothing moves'); await p.context().close();
  const q = await open(1200, 800); await q.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; }); await q.goto(url); await q.waitForFunction(() => document.documentElement.classList.contains('flat')); ok((await q.textContent('#text')).length > 200, 'readable without WebGL'); await q.context().close();
}
if (!quick) { // every link
  const p = await open(900, 560, false, true); await p.goto(url); const mine = data.joints.filter((_, i) => i % of === part - 1); let n = 0; const links = new Set();
  for (const j of mine) { await p.evaluate(i => { document.querySelector('#view').classList.remove('on'); location.hash = i; }, j.id); try { await p.waitForFunction(([want, m]) => document.querySelector('#branches a[aria-current]')?.hash === '#' + want && (!m || document.querySelector('#view').classList.contains('on')) && document.documentElement.classList.contains('nomodel') === !m, [j.id, !!j.model], { timeout: T }); n++; } catch { ok(false, 'link #' + j.id); }
    const r = await p.evaluate(() => ({ t: document.querySelector('#text').innerText, wide: document.documentElement.scrollWidth > innerWidth, links: [...document.querySelectorAll('#text a')].map(a => a.getAttribute('href')).filter(h => !h.startsWith('http')) })); if (r.wide || /undefined|\[object|null/.test(r.t) || r.t.length < 60) ok(false, 'the text of ' + j.id); r.links.forEach(l => links.add(l)); }
  const other = JSON.parse(fs.readFileSync(path.join(root, 'joinery/data.json'))).joints.map(j => j.id), here = new Set(data.joints.map(j => j.id)); for (const l of links) ok(l.startsWith('#') ? here.has(l.slice(1)) : l.startsWith('joinery.html#') && other.includes(l.split('#')[1]), '# link ' + l);
  ok(n === mine.length, `${n} of ${mine.length} entries open by their link`);
}
await b.close(); srv.close(); console.log(bad ? `${bad} problems` : 'all good'); process.exit(bad ? 1 : 0);
