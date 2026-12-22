// Builds joinery/models/*.json from the model files of each tradition and tests every joint. Any failure stops the build.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { meshOf, fromMesh, Manifold } from './solid.mjs';
import japanese from './japanese.mjs'; import american from './american.mjs';
const models = { ...japanese, ...american };
if (Object.keys(models).length !== Object.keys(japanese).length + Object.keys(american).length) throw new Error('an id is used twice');
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '../models');
const checkOnly = process.argv.includes('--check'), only = process.argv.slice(2).filter(a => !a.startsWith('-'));
const EPS = 2;           // mm³ of overlap allowed (rounding); the smallest timber is about 50 000 mm³
const STEP = 1.5;        // mm between samples on the path
const norm = steps => steps.map(([ids, d, flex, ...also]) => ({ move: [[ids, d], ...also].map(([p, v]) => [p.split(' '), v]), flex: flex || {} }));
const report = []; let bad = 0;
for (const [id, j] of Object.entries(models)) {
  if (only.length && !only.includes(id)) continue;
  const err = [], ids = Object.keys(j.pieces), steps = norm(j.steps), mesh = {}, at = {};
  for (const p of ids) {
    const pc = j.pieces[p], s = pc.solid;
    if (s.status() !== 'NoError' && s.status() !== 0) err.push(`${p}: not a valid solid (${s.status()})`);
    if (s.isEmpty() || s.volume() < 50) { err.push(`${p}: empty`); continue; }
    const parts = s.decompose().filter(q => q.volume() > .5); if (parts.length !== 1) err.push(`${p}: falls into ${parts.length} parts`);
    const m = meshOf(parts.length === 1 ? parts[0] : s); mesh[p] = m;
    if (pc.warp) { m.pos1 = Float64Array.from(m.pos); for (let i = 0; i < m.pos.length; i += 3) { const v = [m.pos[i], m.pos[i + 1], m.pos[i + 2]]; pc.warp(v, 1); m.pos1.set(v, i); } }
    // closed: every edge is used once in each direction (vertices joined by position)
    const key = i => [0, 1, 2].map(k => m.pos[i * 3 + k].toFixed(4)).join(), E = new Map();
    for (let i = 0; i < m.tri.length; i += 3) for (let k = 0; k < 3; k++) { const a = key(m.tri[i + k]), b = key(m.tri[i + (k + 1) % 3]); if (a === b) continue; E.set(a + '|' + b, (E.get(a + '|' + b) || 0) + 1); }
    for (const [e, n] of E) { const [a, b] = e.split('|'); if ((E.get(b + '|' + a) || 0) !== n) { err.push(`${p}: surface is open`); break; } }
  }
  if (Object.keys(mesh).length !== ids.length) { bad++; report.push([id, err]); continue; }
  const cache = {};
  const solidAt = (p, f) => { const m = mesh[p]; if (!m.pos1) return cache[p] ??= fromMesh(m.pos, m.tri); const pos = m.pos.map((v, i) => v + (m.pos1[i] - v) * f); return fromMesh(pos, m.tri); };
  const flexNow = {}; ids.forEach(p => { at[p] = [0, 0, 0]; flexNow[p] = 1; });
  const overlaps = (tag) => {
    const S = ids.map(p => solidAt(p, flexNow[p]).translate(at[p])); let worst = 0;
    for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) {
      const A = S[a].boundingBox(), B = S[b].boundingBox(); if ([0, 1, 2].some(k => A.max[k] < B.min[k] || B.max[k] < A.min[k])) continue;
      const v = S[a].intersect(S[b]).volume(); if (v > worst) worst = v;
      if (v > EPS) { err.push(`${tag}: ${ids[a]} and ${ids[b]} overlap by ${v.toFixed(1)} mm³`); return worst; }
    } return worst;
  };
  let worst = overlaps('closed');
  // gaps: what the closed pieces leave empty inside the timber
  const all = ids.map(p => solidAt(p, 1)).reduce((a, b) => a.add(b)), gap = j.env.subtract(all).volume(), extra = all.subtract(j.env).volume();
  if (Math.abs(gap - j.gap) > Math.max(20, j.gap * .5)) err.push(`gap ${gap.toFixed(0)} mm³, planned ${j.gap}`);
  if (extra > 20) err.push(`sticks out of the timber by ${extra.toFixed(0)} mm³`);
  // the first thing that comes out must be what holds the rest: the second step is blocked until the first is done
  let locked = null;
  if (steps.length > 1 && !Object.keys(steps[0].flex).length) { const [mv, d] = steps[1].move[0], l = Math.hypot(...d); const T = ids.map(p => mv.includes(p) ? solidAt(p, 1).translate(d.map(v => v / l * 6)) : solidAt(p, 1)); let v = 0; for (let a = 0; a < T.length; a++) for (let b = a + 1; b < T.length; b++) v = Math.max(v, T[a].intersect(T[b]).volume()); locked = v > 50; if (!locked && !j.free) err.push('second step is not blocked by the first'); }
  // spread tenons: with the wedges home the tenon must not pull out
  if (Object.keys(steps[0].flex).length) { const [mv, d] = steps.at(-1).move[0], p = Object.keys(steps[0].flex)[0], q = mv.includes(p) ? d : steps[0].move[0][1], l = Math.hypot(...q); let v = 0; for (const o of ids) if (o !== p && !o.startsWith('w')) v = Math.max(v, solidAt(p, 1).translate(q.map(x => x / l * 12)).intersect(solidAt(o, 1)).volume()); locked = v > 50; if (!locked) err.push('spread tenon pulls straight out'); }
  for (const [n, s] of steps.entries()) {
    const start = structuredClone(at), f0 = { ...flexNow }, len = Math.max(...s.move.map(([, d]) => Math.hypot(...d))), N = Math.ceil(len / STEP); let stop = false;
    for (let i = 1; i <= N && !stop; i++) {
      for (const [mv, d] of s.move) for (const p of mv) at[p] = start[p].map((v, k) => v + d[k] * i / N);
      for (const p in s.flex) flexNow[p] = s.flex[p][0] + (s.flex[p][1] - s.flex[p][0]) * i / N;
      const before = err.length; worst = Math.max(worst, overlaps(`step ${n + 1} at ${(100 * i / N).toFixed(0)}%`)); stop = err.length > before;
    }
    for (const [mv, d] of s.move) for (const p of mv) at[p] = start[p].map((v, k) => v + d[k]);
  }
  const S = ids.map(p => solidAt(p, flexNow[p]).translate(at[p]));
  if (ids.some((p, a) => ids.some((q, b) => b > a && S[a].minGap(S[b], 200) < 5)) && !j.touch) err.push('does not come clear at the end');
  if (err.length) bad++; report.push([id, err, { pieces: ids.length, worst: +worst.toFixed(3), gap: Math.round(gap), locked }]);
  if (!checkOnly && !err.length) {
    const r = v => Math.round(v * 100) / 100, flat = a => Array.from(a, r);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, id + '.json'), JSON.stringify({ view: j.view, pieces: ids.map(p => ({ id: p, grain: j.pieces[p].grain, ...(j.pieces[p].ray ? { ray: j.pieces[p].ray } : {}), wood: j.pieces[p].wood || 'soft', pos: flat(mesh[p].pos), ...(mesh[p].pos1 ? { bent: flat(mesh[p].pos1) } : {}), tri: Array.from(mesh[p].tri) })), steps }));
  }
}
for (const [id, err, info] of report) console.log(err.length ? 'FAIL' : 'ok  ', id.padEnd(32), err.length ? err.join('; ') : `${info.pieces} pieces, worst overlap ${info.worst} mm³, gap ${info.gap} mm³${info.locked ? ', key locks' : ''}`);
console.log(`\n${report.length - bad} of ${report.length} joints pass`);
if (!checkOnly && !only.length) fs.writeFileSync(path.join(here, 'report.json'), JSON.stringify(Object.fromEntries(report.map(([id, e, i]) => [id, { pass: !e.length, ...i }])), null, 1));
process.exit(bad ? 1 : 0);
