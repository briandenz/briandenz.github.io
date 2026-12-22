// Shapes for tools and machines, over the shared solid helpers. Millimetres. y is up, x is the length of the tool.
// Everything returned is a closed Manifold solid, so it can be cut, joined, moved and tested like the joints.
import { Manifold, CrossSection, Mesh, box, prismX, prismY, prismZ, hull, cylY, cylZ, U, D, I, triangulate } from '../../joinery/build/solid.mjs';
export { Manifold, CrossSection, box, prismX, prismY, prismZ, hull, cylY, cylZ, U, D, I };
const { sin, cos, PI, hypot, max, min, abs, round, ceil } = Math;
export const rad = d => d * PI / 180;

/* ---------- vectors ---------- */
export const vadd = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
export const vsub = (a, b) => a.map((v, i) => v - b[i]);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const unit = a => { const l = hypot(...a) || 1; return a.map(v => v / l); };

/* ---------- outlines: lists of [a, b] ---------- */
export const circle = (r, n = 48, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => [cx + r * cos(2 * PI * i / n), cy + r * sin(2 * PI * i / n)]);
export const arc = (cx, cy, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + (a1 - a0) * i / n); return [cx + r * cos(a), cy + r * sin(a)]; }); // degrees
export const oval = (a, b, n = 40, p = 2) => Array.from({ length: n }, (_, i) => { const t = 2 * PI * i / n, c = cos(t), s = sin(t); return [a * Math.sign(c) * abs(c) ** (2 / p), b * Math.sign(s) * abs(s) ** (2 / p)]; }); // half axes; p > 2 is squarer
export const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const roundRect = (x0, x1, y0, y1, r, n = 5) => { r = min(r, (x1 - x0) / 2 - 1e-3, (y1 - y0) / 2 - 1e-3); return [...arc(x1 - r, y0 + r, r, -90, 0, n), ...arc(x1 - r, y1 - r, r, 0, 90, n), ...arc(x0 + r, y1 - r, r, 90, 180, n), ...arc(x0 + r, y0 + r, r, 180, 270, n)]; };
export const dShape = (w, h, n = 20) => [...arc(0, 0, 1, 0, 180, n)].map(([x, y]) => [x * w / 2, y * h]); // flat side on y = 0
// A smooth curve through points of 2 or 3 numbers. closed: joins the end to the start. A point given twice in a row makes a sharp corner.
export const spline = (P, n = 8, closed = false) => {
  const N = P.length, at = i => closed ? P[(i + N) % N] : P[max(0, min(N - 1, i))], out = [], same = (a, b) => hypot(...vsub(a, b)) < 1e-9;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const b = at(i), c = at(i + 1); if (same(b, c)) continue;
    const a = same(at(i - 1), b) ? vsub(b.map(v => 2 * v), c) : at(i - 1), d = same(at(i + 2), c) ? vsub(c.map(v => 2 * v), b) : at(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n; out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  }
  if (!closed) out.push([...P[N - 1]]); return out;
};
const area = p => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
const ccw = p => area(p) < 0 ? [...p].reverse() : p;

/* ---------- solids from surfaces ---------- */
const solidOf = (V, F) => { // makes the outside face outward
  let v6 = 0; for (const [a, b, c] of F) v6 += dot(V[a], cross(V[b], V[c])); if (v6 < 0) F = F.map(([a, b, c]) => [a, c, b]);
  const m = new Mesh({ numProp: 3, vertProperties: Float32Array.from(V.flat()), triVerts: Uint32Array.from(F.flat()) }); m.merge(); return new Manifold(m);
};
// Skin over rings. Each ring is a list of [x,y,z], all with the same count. A ring may be a single point [[x,y,z]] at either end. ring: the last joins the first.
export const loft = (rings, ring = false) => {
  const V = [], F = [], at = rings.map(r => { const s = V.length; V.push(...r); return s; }), n = max(...rings.map(r => r.length));
  for (let k = 0; k < rings.length - (ring ? 0 : 1); k++) {
    const q = (k + 1) % rings.length, A = rings[k], B = rings[q], a = at[k], b = at[q];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n;
      if (A.length === 1) F.push([a, b + j, b + i]); else if (B.length === 1) F.push([a + i, a + j, b]);
      else F.push([a + i, a + j, b + j], [a + i, b + j, b + i]); }
  }
  if (!ring) for (const [k, end] of [[0, 0], [rings.length - 1, 1]]) { const R = rings[k]; if (R.length === 1) continue;
    let nn = [0, 0, 0]; const c = R.reduce((s, p) => vadd(s, p), [0, 0, 0]).map(v => v / n); for (let i = 0; i < n; i++) nn = vadd(nn, cross(vsub(R[i], c), vsub(R[(i + 1) % n], c)));
    nn = unit(nn); const u = unit(cross(nn, abs(nn[0]) < .8 ? [1, 0, 0] : [0, 1, 0])), w = cross(nn, u), flat = R.map(p => [dot(vsub(p, c), u), dot(vsub(p, c), w)]);
    for (const t of triangulate([flat])) F.push(end ? t.map(i => at[k] + i) : [...t].reverse().map(i => at[k] + i)); }
  return solidOf(V, F);
};
// A section [a,b] carried along a path of points. `up` is the direction of b; a lies across the path. For a path in the xy plane keep up = [0,0,1].
// o.scale(t) returns k or [ka, kb]; o.twist(t) returns degrees; o.ring closes the path.
export const sweep = (section, path, o = {}) => {
  const up = unit(o.up || [0, 0, 1]), N = path.length, rings = path.map((p, i) => {
    const a = o.ring ? path[(i + N - 1) % N] : path[max(0, i - 1)], b = o.ring ? path[(i + 1) % N] : path[min(N - 1, i + 1)], T = unit(vsub(b, a));
    let n = unit(cross(up, T)); const w = unit(cross(T, n)), t = i / (N - 1), k = o.scale ? [o.scale(t)].flat() : [1], kb = k[1] ?? k[0], q = rad(o.twist ? o.twist(t) : 0);
    return section.map(([x, y]) => { x *= k[0]; y *= kb; const X = x * cos(q) - y * sin(q), Y = x * sin(q) + y * cos(q); return vadd(vadd(p, n, X), w, Y); }); });
  return loft(rings, o.ring);
};
export const wire = (r, path, o) => sweep(circle(r, o?.n || 14), path, o);
// Turned on a lathe. Profile is [radius, height] from the bottom up; the axis is y.
export const turn = (profile, n = 48) => {
  const p = [...profile]; if (p[0][0] > 1e-6) p.unshift([0, p[0][1]]); if (p.at(-1)[0] > 1e-6) p.push([0, p.at(-1)[1]]);
  return Manifold.revolve([ccw(p)], n).rotate([-90, 0, 0]);
};
export const tube = (r0, r1, y0, y1, n = 48) => D(cylY(r1, y0, y1, n), cylY(r0, y0 - 1, y1 + 1, n));
export const ball = (r, x = 0, y = 0, z = 0, n = 32) => Manifold.sphere(r, n).translate([x, y, z]);
// Puts a solid made along +y from the origin onto p, pointing along dir. roll turns it about its own axis first (degrees).
export const along = (m, p, dir, roll = 0) => {
  const y = unit(dir), x = unit(abs(y[1]) > .999 ? [1, 0, 0] : cross(y, [0, 0, 1]).some(v => abs(v) > 1e-6) ? cross(y, [0, 0, 1]) : [1, 0, 0]), z = cross(x, y);
  return m.rotate([0, roll, 0]).transform([...x, 0, ...y, 0, ...z, 0, ...p, 1]);
};
export const rod = (p, q, r, n = 32, r2 = r) => along(turn([[r, 0], [r2, hypot(...vsub(q, p))]], n), p, vsub(q, p)); // round bar or cone between two points
// A plate cut to an outline with rounded edges: handles, totes, castings. outline and holes are [x,y]; thickness runs along z, centred on z = 0.
// r is the rounding (it must be smaller than the tightest inner curve); k steps in the rounding; one: rounds only the +z side.
export const pillow = (outline, t, r = 0, o = {}) => {
  const k = r > 0 ? o.k || 4 : 0, loops = [ccw(outline), ...(o.holes || []).map(h => [...ccw(h)].reverse())], V = [], F = [];
  const inset = (L, d) => L.map((p, i) => { const n = L.length; let a = vsub(p, L[(i + n - 1) % n]), b = vsub(L[(i + 1) % n], p); a = unit(a); b = unit(b); const na = [-a[1], a[0]], nb = [-b[1], b[0]], m = vadd(na, nb), q = max(.35, 1 + dot(na, nb)); return vadd(p, m, d / q); });
  const lay = []; for (let i = 0; i <= k; i++) { const a = PI / 2 * (k ? i / k : 0); lay.push([r * (1 - sin(a)), -t / 2 + r * (1 - cos(a))]); }
  const z = o.one ? [[0, -t / 2], ...lay.map(([d, y]) => [d, -y]).reverse()] : [...lay, ...lay.map(([d, y]) => [d, -y]).reverse()];
  const start = []; for (const [d, y] of z) start.push(loops.map(L => { const s = V.length; V.push(...inset(L, d).map(p => [...p, y])); return s; }));
  for (let j = 0; j + 1 < z.length; j++) loops.forEach((L, l) => { const a = start[j][l], b = start[j + 1][l], n = L.length; for (let i = 0; i < n; i++) { const q = (i + 1) % n; F.push([a + i, a + q, b + q], [a + i, b + q, b + i]); } });
  const cap = (d, s, flip) => { const ids = loops.flatMap((L, l) => L.map((_, i) => s[l] + i)); for (const q of triangulate(loops.map(L => inset(L, d)))) F.push(flip ? [ids[q[0]], ids[q[2]], ids[q[1]]] : q.map(i => ids[i])); };
  cap(z[0][0], start[0], true); cap(z.at(-1)[0], start.at(-1), false); return solidOf(V, F);
};
export const plate = (outline, z0, z1, holes = []) => D(prismZ(outline, z0, z1), ...holes.map(h => prismZ(h, z0 - 1, z1 + 1)));
// Boxes with worked edges. cbox: every edge has a small bevel c. rbox: rounded about one axis ('x','y','z').
export const cbox = (x0, x1, y0, y1, z0, z1, c = 1) => { const P = []; for (const [a, A, s] of [[x0, x1], [y0, y1], [z0, z1]].map((q, i) => [...q, i])) { const o = [[x0, x1], [y0, y1], [z0, z1]]; const [u, v] = [0, 1, 2].filter(i => i !== s); for (const w of [a, A]) for (const p of [o[u][0] + c, o[u][1] - c]) for (const q of [o[v][0] + c, o[v][1] - c]) { const e = []; e[s] = w; e[u] = p; e[v] = q; P.push(e); } } return hull(P); };
export const rbox = (x0, x1, y0, y1, z0, z1, r, axis = 'y') => axis === 'y' ? prismY(roundRect(x0, x1, z0, z1, r), y0, y1) : axis === 'z' ? prismZ(roundRect(x0, x1, y0, y1, r), z0, z1) : prismX(roundRect(y0, y1, z0, z1, r), x0, x1);

// Cuts b out of a with a little room, so that they touch but do not overlap: b is also cut out shifted by each vector of `room`.
export const fit = (a, b, ...room) => room.reduce((s, v) => s.subtract(b.translate(v)), a.subtract(b));

/* ---------- small hardware. Made along +y from the origin; place with along() ---------- */
// A thread drawn as rings, so that it can turn in its hole without touching. Bore the hole at radius r + clearance.
export const thread = (r, len, pitch = 1.5, n = 24, depth = pitch * .55) => { const p = []; const k = max(1, round(len / pitch)), s = len / k; for (let i = 0; i < k; i++) p.push([r - depth, i * s], [r, (i + .5) * s]); p.push([r - depth, len]); return turn(p, n); };
export const slotHead = (r, h, o = {}) => D(turn(o.dome ? [[r, 0], [r, h * .35], [r * .8, h * .8], [r * .35, h]] : [[r, 0], [r, h - r * .08], [r * .92, h]], 28), box(-r * 2, r * 2, h * .5, h * 2, -r * .11, r * .11)); // slotted screw head
export const hexHead = (r, h) => prismY(circle(r, 6), 0, h); // r is centre to corner
export const knurled = (r, h, n = 36) => prismY(Array.from({ length: n * 2 }, (_, i) => { const a = PI * i / n, q = i % 2 ? r : r * .94; return [q * cos(a), q * sin(a)]; }), 0, h);
export const wingNut = (r, h, bore = 0) => { const w = U(turn([[r, 0], [r * .75, h * .6]], 28), ...[1, -1].map(s => pillow(spline([[s * r * .3, h * .1], [s * r * 1.5, h * .35], [s * r * 2.3, h * 1.1], [s * r * 1.9, h * 1.35], [s * r * 1.1, h * .9], [s * r * .3, h * .6]], 5, true), r * .4, r * .15, { k: 2 }))); return bore ? D(w, cylY(bore, -1, h * 2, 24)) : w; };
// Handwheel in the xz plane with its hub on y: rim, spokes, and a crank handle if o.crank.
export const handwheel = (R, o = {}) => { const t = o.t || R * .16, h = o.hub || R * .22, H = o.h || t * 1.6, n = o.spokes || 4, rim = Manifold.revolve([circle(t / 2, 12).map(([a, b]) => [R - t / 2 + a, b + H / 2])], 48).rotate([-90, 0, 0]);
  let w = U(rim, cylY(h, 0, H, 28), ...Array.from({ length: n }, (_, i) => { const a = 2 * PI * i / n; return rod([0, H / 2, 0], [(R - t * .6) * cos(a), H / 2, (R - t * .6) * sin(a)], t * .3, 10); }));
  if (o.crank) w = U(w, along(turn(spline([[t * .28, 0], [t * .28, H], [t * .28, H], [t * .55, H * 1.6], [t * .6, H * 2.8], [t * .4, H * 3.4]], 4), 20), [R - t / 2, H * .4, 0], [0, 1, 0])); return o.bore ? D(w, cylY(o.bore, -1, H + 1, 24)) : w; };
export const lever = (L, r, o = {}) => U(turn([[r, 0], [r * .8, L]], 16), ball(o.ball || r * 2.2, 0, L, 0, 20)); // bar with a ball on its end
export const pulley = (r, w, bore = 0, n = 48) => { const g = min(w * .3, r * .2), p = turn([[r, 0], [r, w * .15], [r - g, w * .5], [r, w * .85], [r, w]], n); return bore ? D(p, cylY(bore, -1, w + 1, 24)) : p; };
export const belt = (x0, y0, r0, x1, y1, r1, z0, z1, t = 3) => { const loop = q => CrossSection.hull([CrossSection.circle(r0 + q, 48).translate([x0, y0]), CrossSection.circle(r1 + q, 48).translate([x1, y1])]); return Manifold.extrude(loop(t).subtract(loop(0)), z1 - z0).translate([0, 0, z0]); }; // round two pulleys whose axes run along z
export const motor = (r, L) => U(turn([[r * .82, 0], [r, L * .06], [r, L * .72], [r * .9, L * .74], [r * .9, L * .97], [r * .8, L]], 40), ...Array.from({ length: 16 }, (_, i) => box(-r * .02, r * .02, L * .1, L * .68, r * .97, r * 1.05).rotate([0, i * 22.5, 0]))); // round motor with ribs

/* ---------- edges and teeth ---------- */
// Points of a toothed edge from x0 to x1 at height y, teeth pointing down by `depth`. rake: lean of the front of the tooth in degrees from upright; 0 to 5 rips, about 15 crosscuts. dir 1 cuts toward +x.
export const teeth = (x0, x1, y, pitch, depth, rake = 5, dir = 1) => { const n = max(1, round((x1 - x0) / pitch)), s = (x1 - x0) / n, f = depth * Math.tan(rad(rake)), out = []; for (let i = 0; i < n; i++) { const a = x0 + i * s; out.push([a, y], dir > 0 ? [a + s - f, y - depth] : [a + f, y - depth]); } out.push([x1, y]); return out; };
// Round saw blade in the xy plane, centred on 0. Teeth lean the way of `dir` (1: anticlockwise seen from +z).
export const roundBlade = (r, n, t, o = {}) => { const d = o.depth || min(r * .1, 2 * PI * r / n * .5), dir = o.dir || 1, s = 2 * PI / n, P = []; for (let i = 0; i < n; i++) { const a = i * s, q = (e, v) => P.push([e * cos(a * dir + v * s * dir), e * sin(a * dir + v * s * dir)]); q(r - d, 0); q(r - d * .85, .32); q(r * .995, .72); q(r, .97); } let b = prismZ(P, -t / 2, t / 2); return o.bore ? D(b, cylZ(o.bore, -t, t, 0, 0, 32)) : b; };
// Flat blade for a plane, chisel or knife: lies along x, edge at x = 0 with its bevel on top, back at y = 0.
export const blade = (L, w, t, bevel = 25) => prismZ([[0, 0], [L, 0], [L, t], [t / Math.tan(rad(bevel)), t]], -w / 2, w / 2);

/* ---------- handles ---------- */
// Turned handle along +y; the tang end is at y = 0. kinds: 'octagon', 'barrel', 'london', 'file', 'long' (turning tools), 'carver', 'knob'
export const handle = (kind, L, r, n = 40) => {
  const s = (p, k = 6) => turn(spline(p.map(([a, b]) => [a * r, b * L]), k), n), e = [[.62, 0], [.62, 0]];
  if (kind === 'octagon') return loft([[.62, 0], [.80, .12], [1, .55], [1, .92], [.72, 1]].map(([a, b]) => circle(a * r / cos(PI / 8), 8).map(([x, z]) => { const q = PI / 8; return [x * cos(q) - z * sin(q), b * L, x * sin(q) + z * cos(q)]; })));
  if (kind === 'barrel') return s([...e, [.78, .06], [.98, .35], [1, .62], [.9, .9], [.72, .985], [.72, .985], [.5, 1]]);
  if (kind === 'london') return s([...e, [.7, .04], [.62, .12], [.62, .12], [.8, .2], [1, .6], [.96, .88], [.7, .98], [.3, 1]]);
  if (kind === 'file') return s([...e, [.66, .08], [.66, .08], [.9, .2], [1, .5], [.94, .82], [.6, .97], [.2, 1]]);
  if (kind === 'long') return s([...e, [.74, .03], [.95, .12], [.82, .3], [.86, .6], [1, .88], [.86, .97], [.5, 1]]);
  if (kind === 'carver') return s([...e, [.85, .15], [1, .55], [.98, .85], [.7, .97], [.3, 1]]);
  return s([[.5, 0], [.5, 0], [.42, .3], [.95, .6], [1, .78], [.75, .95], [.2, 1]]); // knob
};
export const ferrule = (r0, r1, L, wall = 1) => D(turn([[r0, 0], [r1, L]], 40), turn([[r0 - wall, -.01], [r1 - wall, L + .01]], 40));
// Haft for hammers, axes and adzes along +x: list of [x, y, half height, half width].
export const haft = (S, n = 28, p = 2.3) => loft(S.map(([x, y, h, w]) => oval(h, w, n, p).map(([a, b]) => [x, y + a, b])));

/* ---------- models ---------- */
export const P = (solid, mat = 'beech', grain = 'x') => ({ solid, mat, grain });
