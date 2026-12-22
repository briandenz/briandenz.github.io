// Small set of helpers over Manifold. Units are millimetres. y is up.
import Module from 'manifold-3d';
const wasm = await Module(); wasm.setup();
export const { Manifold, CrossSection, Mesh, triangulate } = wasm;

export const box = (x0, x1, y0, y1, z0, z1) =>
  Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0]);

const ccw = p => {
  let a = 0;
  p.forEach((q, i) => { const r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; });
  return a < 0 ? [...p].reverse() : p;
};
// Prisms: a flat outline pushed along one axis. Outline points are [x,y], [x,z] or [y,z].
export const prismZ = (p, z0, z1) => Manifold.extrude([ccw(p)], z1 - z0).translate([0, 0, z0]);
const remap = (m, f) => m.warp(v => { const [a, b, c] = f(v[0], v[1], v[2]); v[0] = a; v[1] = b; v[2] = c; });
export const prismY = (p, y0, y1) => // [x,z]
  remap(Manifold.extrude([ccw(p.map(([x, z]) => [z, x]))], y1 - y0), (z, x, y) => [x, y + y0, z]);
export const prismX = (p, x0, x1) => // [y,z]
  remap(Manifold.extrude([ccw(p)], x1 - x0), (y, z, x) => [x + x0, y, z]);
// Prism along the horizontal diagonal (1,0,1); outline is [u,y], u = (x-z)/sqrt2
export const prismDiag = (p, len) => {
  const s = Math.SQRT1_2;
  return Manifold.extrude([ccw(p)], 2 * len).translate([0, 0, -len]).transform(
    [s, 0, -s, 0, 0, 1, 0, 0, s, 0, s, 0, 0, 0, 0, 1]);
};
export const hull = pts => Manifold.hull(pts);
export const cylY = (r, y0, y1, n = 64) => Manifold.cylinder(y1 - y0, r, r, n).rotate([-90, 0, 0]).translate([0, y0, 0]);
export const cylZ = (r, z0, z1, x, y, n = 32) => Manifold.cylinder(z1 - z0, r, r, n).translate([x, y, z0]);
export const U = (...m) => m.reduce((a, b) => a.add(b));
export const D = (a, ...m) => m.reduce((x, y) => x.subtract(y), a);
export const I = (a, ...m) => m.reduce((x, y) => x.intersect(y), a);

// One piece of a joint. grain: the axis the fibres run along. ray: the axis from bark to pith; faces that hold both show quartersawn figure.
export const P = (solid, grain, o = {}) => ({ solid, grain, ...o });

// Halfspaces as big boxes / prisms
export const BIG = 2000;

export const meshOf = m => {
  const g = m.getMesh(); const n = g.numProp; const pos = new Float64Array(g.numVert * 3);
  for (let i = 0; i < g.numVert; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = g.vertProperties[i * n + k];
  return { pos, tri: Uint32Array.from(g.triVerts) };
};
export const fromMesh = (pos, tri) => {
  const m = new Mesh({ numProp: 3, vertProperties: Float32Array.from(pos), triVerts: Uint32Array.from(tri) });
  m.merge(); return new Manifold(m);
};
// True when the surface has a hole: some edge is not used once in each direction (corners are joined by position).
export const isOpen = m => {
  const key = i => [0, 1, 2].map(k => m.pos[i * 3 + k].toFixed(4)).join(), E = new Map();
  for (let i = 0; i < m.tri.length; i += 3) for (let k = 0; k < 3; k++) { const a = key(m.tri[i + k]), b = key(m.tri[i + (k + 1) % 3]); if (a === b) continue; E.set(a + '|' + b, (E.get(a + '|' + b) || 0) + 1); }
  for (const [e, n] of E) { const [a, b] = e.split('|'); if ((E.get(b + '|' + a) || 0) !== n) return true; }
  return false;
};
