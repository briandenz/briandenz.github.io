// Builds tools/models/*.json from models/*.mjs and tests every model. Any failure stops the build.
//   node build.mjs                 everything (four files at a time)
//   node build.mjs jack-plane      some models, by id or by file name (planes)
//   --check                        test only, write nothing
//   --draft                        write the model even when a test fails, to look at it
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '../models'), src = path.join(here, 'models');
const args = process.argv.slice(2), checkOnly = args.includes('--check'), draft = args.includes('--draft'), only = args.filter(a => !a.startsWith('-')), files = fs.readdirSync(src).filter(f => f.endsWith('.mjs')).map(f => f.slice(0, -4)).sort();
const rpt = path.join(here, 'report.json');
if (!only.length) { // one process for each file
  const report = {}; let bad = 0, left = [...files];
  const run = async () => { while (left.length) { const f = left.shift(); await new Promise(done => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), f, '--json', ...(checkOnly ? ['--check'] : [])], { stdio: ['ignore', 'pipe', 'inherit'] }); let s = ''; p.stdout.on('data', d => s += d); p.on('close', c => { const [text, j] = s.split('\n@@'); process.stdout.write(text + '\n'); if (j) Object.assign(report, JSON.parse(j)); else bad++; if (c) bad++; done(); }); }); } };
  await Promise.all([1, 2, 3, 4].map(run));
  const n = Object.keys(report).length, ok = Object.values(report).filter(r => r.pass).length; console.log(`\n${ok} of ${n} models pass`);
  if (!checkOnly) { fs.writeFileSync(rpt, JSON.stringify(Object.fromEntries(Object.entries(report).sort(([a], [b]) => a < b ? -1 : 1)), null, 1)); for (const f of fs.readdirSync(out)) if (!report[f.slice(0, -5)]) { console.log('no source for', f); bad++; } }
  process.exit(bad ? 1 : 0);
}
const { meshOf, fromMesh, isOpen } = await import('../../joinery/build/solid.mjs');
const report = {}; let bad = 0;
const M = { // 4 by 4 matrices, row major; only turns and shifts
  id: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], mul: (a, b) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0)); return r; },
  turn: (c, ax, deg, d = [0, 0, 0]) => { const l = Math.hypot(...ax), [x, y, z] = ax.map(v => v / l), t = deg * Math.PI / 180, C = Math.cos(t), S = Math.sin(t), k = 1 - C;
    const R = [x * x * k + C, x * y * k - z * S, x * z * k + y * S, y * x * k + z * S, y * y * k + C, y * z * k - x * S, z * x * k - y * S, z * y * k + x * S, z * z * k + C], q = [0, 1, 2].map(i => c[i] - R[i * 3] * c[0] - R[i * 3 + 1] * c[1] - R[i * 3 + 2] * c[2] + d[i]);
    return [R[0], R[1], R[2], q[0], R[3], R[4], R[5], q[1], R[6], R[7], R[8], q[2]]; },
  col: m => [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, m[3], m[7], m[11], 1],
};
// Small files: corners in the order of their first use, each as a whole-number step from the one before, in 1/r mm; a triangle corner says how far back it lies from the newest one.
const pack = (m, r) => { const at = new Map(), pos = [], tri = []; let was = [0, 0, 0]; for (const i of m.tri) { let k = at.get(i); if (k === undefined) { k = at.size; at.set(i, k); const p = [0, 1, 2].map(j => Math.round(m.pos[i * 3 + j] * r)); pos.push(...p.map((v, j) => v - was[j])); was = p; tri.push(0); } else tri.push(at.size - k); } return { pos, tri }; };
const list = v => typeof v === 'string' ? v.split(' ') : v, PATHN = 48;
const norm = s => { if (Array.isArray(s)) s = { move: [[s[0], s[1]]], flex: s[2] };
  return { move: (s.move || []).map(([p, d]) => [list(p), d]), turn: (s.turn || []).map(([p, c, a, g]) => [list(p), c, a, g]), flex: s.flex || {},
    path: (s.path || []).map(([p, c, a, f]) => { const q = Array.from({ length: PATHN + 1 }, (_, i) => f(i / PATHN)), r = v => Math.round(v * 1e3) / 1e3; return [list(p), c, a, q.map(e => r(e.deg || 0)), q.map(e => (e.d || [0, 0, 0]).map(r))]; }) }; };
for (const file of files) {
  const whole = only.includes(file); if (!whole && !only.some(o => fs.readFileSync(path.join(src, file + '.mjs'), 'utf8').includes(o))) continue;
  const models = (await import('./models/' + file + '.mjs')).default;
  for (const [id, make] of Object.entries(models)) {
    if (!whole && !only.includes(id)) continue;
    const t0 = Date.now(), err = [], note = []; let j; try { j = typeof make === 'function' ? make() : make; } catch (e) { console.log('FAIL', id, 'cannot be built:', e.stack || e.name || e); report[id] = { pass: false }; bad++; continue; }
    const ids = Object.keys(j.pieces), mesh = {}, steps = (j.steps || []).map(norm); let tris = 0;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of ids) { const b = j.pieces[p].solid.boundingBox(); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b.min[k]); hi[k] = Math.max(hi[k], b.max[k]); } }
    const dim = hi.map((v, k) => v - lo[k]), size = Math.max(...dim), EPS = Math.max(1, dim[0] * dim[1] * dim[2] * 1e-7); // mm³ of overlap allowed for rounding
    const known = new Set(ids); for (const s of steps) for (const k of ['move', 'turn', 'path']) for (const [p] of s[k]) for (const q of p) if (!known.has(q)) err.push('step names an unknown piece ' + q);
    for (const p of ids) {
      const pc = j.pieces[p]; let s = pc.solid; if (s.status() !== 'NoError' && s.status() !== 0) err.push(`${p}: not a valid solid (${s.status()})`);
      if (s.isEmpty() || s.volume() < size ** 3 * 1e-10) { err.push(`${p}: empty`); continue; }
      const parts = s.decompose(), real = parts.filter(q => q.volume() > size ** 3 * 1e-9); if (real.length !== 1 && !pc.many) err.push(`${p}: falls into ${real.length} parts`);
      if (real.length === 1) s = real[0]; s = s.simplify(size * 2e-5); pc.s = s; const m = mesh[p] = meshOf(s); tris += m.tri.length / 3; if (isOpen(m)) err.push(`${p}: surface is open`);
    }
    if (tris > 16000) err.push(`${tris} triangles; keep it under 16000`);
    const spans = (len => len.map(l => l / len.reduce((a, b) => a + b, 0)))(steps.map((s, i) => (j.steps[i].share || 1))), at = t => { // where every piece is
      const m = Object.fromEntries(ids.map(p => [p, M.id])); let x = t; const go = (ps, q) => { for (const p of ps) m[p] = M.mul(q, m[p]); };
      steps.forEach((s, i) => { const k = Math.min(1, Math.max(0, x / spans[i])); x -= spans[i]; if (k <= 1e-9) return;
        for (const [p, c, a, g] of s.turn) go(p, M.turn(c, a, g * k));
        for (const [p, c, a, g, d] of s.path) { const n = g.length - 1, f = Math.min(n - 1, Math.floor(k * n)), e = k * n - f; go(p, M.turn(c, a, g[f] + (g[f + 1] - g[f]) * e, d[f].map((v, i) => v + (d[f + 1][i] - v) * e))); }
        for (const [p, d] of s.move) go(p, M.turn([0, 0, 0], [0, 1, 0], 0, d.map(v => v * k))); }); return m; };
    let worst = 0, posed = null; const ok = !Object.keys(mesh).some(p => !mesh[p]) && Object.keys(mesh).length === ids.length;
    const S = ids.map(p => j.pieces[p].s), rel = {};
    const overlaps = (tag, m) => { const W = ids.map((p, i) => m[p] === M.id ? S[i] : S[i].transform(M.col(m[p]))), B = W.map(w => w.boundingBox()); let n = 0;
      for (let a = 0; a < W.length; a++) for (let b = a + 1; b < W.length; b++) {
        const A = m[ids[a]], C = m[ids[b]], key = a + ',' + b, r = [0, 1, 2].flatMap(c => [0, 1, 2, 3].map(q => { let v = 0; for (let i = 0; i < 3; i++) v += A[i * 4 + c] * (C[i * 4 + q] - (q === 3 ? A[i * 4 + 3] : 0)); return Math.round(v * 1e4); })).join(); if (rel[key] === r) continue; rel[key] = r; // these two have not moved against each other
        if ([0, 1, 2].some(k => B[a].max[k] < B[b].min[k] || B[b].max[k] < B[a].min[k])) continue;
        const q = W[a].intersect(W[b]), v = q.volume(); q.delete(); if (v > worst) worst = v; if (v > EPS) { n++; if (err.length < 8) err.push(`${tag}: ${ids[a]} and ${ids[b]} overlap by ${v.toFixed(1)} mm³`); } } W.forEach((w, i) => w !== S[i] && w.delete()); return n; }; // the solids live outside the reach of the garbage collector
    if (ok) {
      const bad0 = overlaps('at rest', at(0));
      // nothing floats at rest: every piece touches another, back to the first one
      const tol = Math.max(.3, size * .002), seen = new Set([ids[0]]), todo = [ids[0]], loose = list(j.loose || []).filter(Boolean); while (todo.length) { const a = ids.indexOf(todo.pop()); ids.forEach((p, b) => { if (!seen.has(p) && S[a].minGap(S[b], tol * 1.5) < tol) { seen.add(p); todo.push(p); } }); }
      for (const p of ids) if (!seen.has(p) && !loose.includes(p)) err.push(`${p}: touches nothing that leads to ${ids[0]}`);
      if (!bad0) { let t0 = 0; outer: for (let i = 0; i < steps.length; i++) { const s = steps[i]; let n = 12; for (const [, d] of s.move) n = Math.max(n, Math.hypot(...d) / Math.min(4, Math.max(1, size / 150))); for (const [, , , g] of s.turn) n = Math.max(n, Math.abs(g) / 4); if (s.path.length) n = Math.max(n, PATHN * 2); n = Math.min(100, Math.ceil(n));
        for (let q = 1; q <= n; q++) if (overlaps(`step ${i + 1} at ${(100 * q / n).toFixed(0)}%`, at(t0 + spans[i] * Math.min(q / n, 1 - 1e-9)))) break outer; t0 += spans[i]; } }
    }
    if (steps.length && !j.slide) err.push('no label for the slider'); if (!steps.length && j.slide) err.push('a slider label but no steps');
    const r = size > 700 ? 10 : 100;
    let json = ''; if (ok && (!err.length || draft)) {
      const boxAt = t => { const m = at(t), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const p of ids) { const q = m[p], v = mesh[p].pos; for (let i = 0; i < v.length; i += 3) for (let k = 0; k < 3; k++) { const w = q[k * 4] * v[i] + q[k * 4 + 1] * v[i + 1] + q[k * 4 + 2] * v[i + 2] + q[k * 4 + 3]; if (w < b[k]) b[k] = w; if (w > b[k + 3]) b[k + 3] = w; } } return b.map(v => Math.round(v * 10) / 10); };
      let boxes = steps.length ? Array.from({ length: 25 }, (_, i) => boxAt(i / 24)) : [boxAt(0)]; const all = [0, 1, 2, 3, 4, 5].map(k => (k < 3 ? Math.min : Math.max)(...boxes.map(b => b[k]))), big = b => Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]);
      if (big(all) < big(boxes[0]) * 1.18) boxes = [all]; // little change: keep the view still
      json = JSON.stringify({ parts: r, unit: +(4.8 / size).toPrecision(5), view: j.view || [-.55, .35], ...(j.slide ? { slide: j.slide } : {}), boxes, spans: spans.map(v => +v.toFixed(4)), pieces: ids.map(p => ({ id: p, grain: j.pieces[p].grain || 'x', mat: j.pieces[p].mat, ...pack(mesh[p], r) })), steps: steps.map(s => Object.fromEntries(Object.entries(s).filter(([k, v]) => k === 'move' || k === 'flex' || v.length))) });
      if (!checkOnly) { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, id + '.json'), json); }
    }
    if (err.length) bad++; report[id] = { pass: !err.length, pieces: ids.length, tris, worst: +worst.toFixed(2), size: dim.map(v => Math.round(v)) };
    console.log(err.length ? 'FAIL' : 'ok  ', id.padEnd(30), err.length ? err.join('; ') : `${ids.length} pieces, ${tris} triangles, ${Math.round(json.length / 1024)} KB, ${report[id].size.join(' x ')} mm, worst overlap ${report[id].worst} mm³, ${Date.now() - t0} ms`);
  }
}
if (args.includes('--json')) console.log('@@' + JSON.stringify(report)); else if (!Object.keys(report).length) { console.log('nothing matches', only.join(' ')); bad++; }
process.exit(bad ? 1 : 0);
