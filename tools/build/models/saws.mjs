// Saws. Side view in the xy plane, handle at +x, toe at -x, teeth down. Blades are in the plane z = 0.
import { P, U, D, I, box, cbox, rbox, hull, prismX, prismY, prismZ, cylY, cylZ, turn, tube, along, rod, sweep, wire, pillow, loft, spline, circle, arc, oval, rect, roundRect, handle, ferrule, knurled, wingNut, ball, rad, vadd, vsub, unit, plate } from '../shapes.mjs';
import { Manifold, Mesh, triangulate } from '../../../joinery/build/solid.mjs';
const M = {}; export default M;
const { sin, cos, PI, hypot, max, min, abs, round, tan } = Math;

/* ---------- handles ---------- */
const area = p => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
// A saw handle cut from a board of thickness t. like pillow(), but the rounding differs from place to place:
// want(x, y) gives the rounding wished for at a point of the edge; it is made smaller where the curve is too tight. The grip can be fully round and the cheeks nearly square.
const carve = (outline, holes, t, want, k = 5) => {
  const loops = [outline, ...holes].map((L, i) => (area(L) > 0) === (i === 0) ? [...L] : [...L].reverse()), all = loops.flat(), V = [], F = [];
  const nor = loops.map(L => L.map((p, i) => { const n = L.length, a = unit(vsub(p, L[(i + n - 1) % n])), b = unit(vsub(L[(i + 1) % n], p)); return unit([-a[1] - b[1], a[0] + b[0]]); }));
  let rr = loops.map((L, l) => L.map((p, i) => { let r = want(...p); const n = nor[l][i]; for (const q of all) { const d = vsub(q, p), h = d[0] * n[0] + d[1] * n[1]; if (h > 1e-6) r = min(r, .86 * (d[0] ** 2 + d[1] ** 2) / 2 / h); } return max(.25, r); }));
  for (let q = 0; q < 5; q++) rr = rr.map(R => R.map((r, i) => min(r, (R[(i + 1) % R.length] + r + R[(i + R.length - 1) % R.length]) / 3)));
  const lay = Array.from({ length: k + 1 }, (_, i) => { const a = PI / 2 * i / k; return [1 - sin(a), 1 - cos(a)]; }), z = [...lay.map(q => [...q, -1]), ...lay.map(q => [...q, 1]).reverse()];
  const start = z.map(([d, h, s]) => loops.map((L, l) => { const at = V.length; L.forEach((p, i) => { const r = rr[l][i], e = min(r, t / 2 - .01); V.push([p[0] + nor[l][i][0] * d * r, p[1] + nor[l][i][1] * d * r, s * (t / 2 - h * e)]); }); return at; }));
  for (let j = 0; j + 1 < z.length; j++) loops.forEach((L, l) => { const a = start[j][l], b = start[j + 1][l], n = L.length; for (let i = 0; i < n; i++) { const q = (i + 1) % n; F.push([a + i, a + q, b + q], [a + i, b + q, b + i]); } });
  for (const [s, flip] of [[start[0], 1], [start.at(-1), 0]]) { const ids = loops.flatMap((L, l) => L.map((_, i) => s[l] + i)), flat = loops.map((L, l) => L.map((_, i) => V[s[l] + i].slice(0, 2))); for (const q of triangulate(flat)) F.push(flip ? [ids[q[0]], ids[q[2]], ids[q[1]]] : q.map(i => ids[i])); }
  const m = new Mesh({ numProp: 3, vertProperties: Float32Array.from(V.flat()), triVerts: Uint32Array.from(F.flat()) }); m.merge(); return new Manifold(m);
};
const blend = (x, a, b) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const place = (pts, k, dx, dy) => pts.map(([x, y]) => [x * k + dx, y * k + dy]);

// Closed handle. The blade goes in from the left; y = 0 is the top of the blade at the heel. The grip leans: its foot is further back than its head.
const CLOSED = { out: [[-61, -9], [-59, 1], [-50, 6], [-36, 7], [-20, 6], [-4, 5], [12, 3], [27, 2], [40, 6], [52, 12], [62, 14], [65, 9], [60, 1], [55, -10], [54, -24], [57, -40], [63, -56], [70, -72], [77, -86], [87, -98], [99, -106], [105, -113], [101, -120], [89, -122], [76, -125], [64, -131], [50, -134], [36, -131], [24, -124], [14, -121], [6, -125], [-2, -128], [-5, -123], [0, -113], [0, -103], [-8, -95], [-19, -90], [-28, -81], [-31, -68], [-38, -57], [-48, -48], [-53, -36], [-54, -22], [-59, -16]],
  hole: [[10, -15], [18, -18], [22, -28], [25, -44], [31, -60], [38, -76], [43, -90], [44, -102], [37, -109], [27, -106], [18, -96], [10, -83], [2, -68], [-5, -52], [-7, -36], [-4, -22], [2, -15]] };
const closed = (o = {}) => { const { k = 1, dx = 0, dy = 0, t = 23 } = o; // the cheeks stay crisp, the grip is round
  return carve(spline(place(CLOSED.out, k, dx, dy), o.n || 4, true), [spline(place(CLOSED.hole, k, dx, dy), o.n || 4, true)], t, (x, y) => { x = (x - dx) / k; y = (y - dy) / k; const g = blend(x + (y + 60) * .45, 6, 34) * (y < -112 ? .75 : 1); return (2.2 + 9.8 * g) * k; }); };
// Open pistol grip. y = 0 is the top of the back at the heel.
const OPEN = { out: [[-37, -5], [-32, 5], [-20, 9], [-5, 9], [9, 6], [21, 6], [32, 11], [43, 17], [51, 17], [51, 10], [45, 3], [41, -7], [42, -19], [47, -32], [55, -45], [64, -56], [73, -63], [77, -70], [72, -77], [60, -77], [48, -80], [38, -86], [31, -83], [29, -74], [29, -62], [26, -51], [21, -41], [15, -34], [9, -32], [4, -37], [1, -45], [-2, -54], [-9, -59], [-17, -56], [-18, -48], [-22, -40], [-29, -33], [-34, -24], [-36, -14]] };
const open = (o = {}) => { const { k = 1, dx = 0, dy = 0, t = 22 } = o;
  return carve(spline(place(OPEN.out, k, dx, dy), o.n || 4, true), [], t, (x, y) => { x = (x - dx) / k; y = (y - dy) / k; return (2 + 9.5 * blend(x + (y + 40) * .3, 8, 27)) * k; }); };

// Split nuts: a bolt from behind, a slotted nut in front, both let in flush. at: [x, y, r]. The slot shows on the +z side.
const nuts = (at, t) => {
  const N = 24, h = t / 2, S = 2.3, one = ([x, y, r = 6.6]) => ({
    bolt: U(cylZ(r, -h - .35, -h + 2.6, x, y, N), cylZ(S, -h + 1, h + .1, x, y, 16)),
    nut: D(cylZ(r, h - 2.6, h + .35, x, y, N), cylZ(S + .15, 0, h + 9, x, y, 16), box(x - r - 1, x - S - .6, y - .7, y + .7, h - .5, h + 9), box(x + S + .6, x + r + 1, y - .7, y + .7, h - .5, h + 9)),
    wood: U(cylZ(r + .12, -h - 9, -h + 2.7, x, y, N), cylZ(r + .12, h - 2.7, h + 9, x, y, N), cylZ(S + .15, -h, h, x, y, 16)), steel: cylZ(S + .2, -9, 9, x, y, 16) }), all = at.map(one);
  return { bolts: U(...all.map(q => q.bolt)), nuts: U(...all.map(q => q.nut)), wood: U(...all.map(q => q.wood)), steel: U(...all.map(q => q.steel)) };
};

/* ---------- blades ---------- */
// Teeth along any line of points. They stand out to the right of the way the line runs. o.dir 1 cuts the way the line runs, -1 against it, 0 has even points. o.lean: how far the tip lies behind the root of its front edge, as a part of the pitch.
const toothed = (path, o) => {
  const at = [0]; for (let i = 1; i < path.length; i++) at.push(at[i - 1] + hypot(...vsub(path[i], path[i - 1]))); const L = at.at(-1), n = max(1, round(L / o.pitch)), s = L / n;
  const pos = d => { let i = 1; while (i < path.length - 1 && at[i] < d) i++; const q = (d - at[i - 1]) / (at[i] - at[i - 1]), T = unit(vsub(path[i], path[i - 1])); return [vadd(path[i - 1], vsub(path[i], path[i - 1]), q), [T[1], -T[0]]]; };
  const shape = o.shape || (o.dir ? [[o.dir > 0 ? 1 - (o.lean ?? .08) : (o.lean ?? .08), 1]] : [[.5, 1]]), out = [];
  for (let i = 0; i < n; i++) { out.push(pos(i * s)[0]); for (const [u, h] of shape) { const [p, m] = pos((i + u) * s); out.push(vadd(p, m, h * o.depth)); } } out.push([...path.at(-1)]); return out;
};
const line = (a, b) => [a, b];
const sheet = (pts, t = 1) => prismZ(pts, -t / 2, t / 2);

/* ---------- handsaws ---------- */
// L blade, H depth at the heel, T depth at the toe. The heel corner of the teeth is near x = 20.
const handsaw = o => () => {
  const { L, H, T, k = 1, wood = 'beech', t = 23 } = o, x0 = 24 * k - L, dp = o.depth || o.pitch * .62, up = H, q = (x, y) => [x * k, up + y * k]; // q: a point of the handle
  const out = 70 * k, heel = [[24 * k, dp], [15 * k, up - 118 * k], q(9, -100), q(-14, -50), q(-15, 0)], back = o.skew
    ? spline([[x0 + 10, T], [x0 + 10, T], [x0 + L * .2, T + (H - T) * .16], [x0 + L * .5, T + (H - T) * .36], [x0 + L * .72, T + (H - T) * .62], [-70 * k, H - 9], [-15 * k, H]], 7).map(([x, y]) => [x, min(y, H)])
    : [[x0 + 8, T], ...(o.nib ? [[x0 + L * .13, T + (H - T) * .145], [x0 + L * .13 + 1.5, T + (H - T) * .145 - 3], [x0 + L * .13 + 4, T + (H - T) * .145 - 3], [x0 + L * .13 + 5, T + (H - T) * .145 + 3], [x0 + L * .13 + 9, T + (H - T) * .145 + 3], [x0 + L * .13 + 11, T + (H - T) * .15]] : [])];
  const bl = [...toothed(line([x0, dp], [24 * k, dp]), { pitch: o.pitch, depth: dp, dir: -1, lean: o.lean }), ...heel.slice(1), ...[...back].reverse().filter(p => p[0] < -15.1 * k), [x0 + 3, T - 3], [x0, T - 9]];
  const n = nuts((o.nuts || [[-47, -8], [-39, -32], [-20, -76], [-3, -108, 5]]).map(([x, y, r]) => [...q(x, y), r]), t), wb = o.back, bk = wb && [x0 + L * .42, -18 * k, up - 13, up + 6], sl = Math.atan2(H - T, L - 32 * k - 15 * k + 0), lean = m => m.translate([15 * k, -H, 0]).rotate([0, 0, sl * 180 / PI]).translate([-15 * k, H, 0]), go = wb ? [cos(sl) * out * 1.5, sin(sl) * out * 1.5, 0] : [out * 1.5, 0, 0];
  const slot = prismZ([[-900, -60], [heel[0][0] + .3, -60], [heel[0][0] + .3, heel[0][1]], ...heel.slice(1).map(([x, y]) => [x + .3, y + .3]), [-900, up + .3]], -.62, .62);
  let h = D(closed({ k, dy: up, t }), n.wood, slot), b = D(sheet(bl), n.steel); const pieces = {};
  if (wb) { h = D(h, lean(box(-900, bk[1] + .3, bk[2] - .2, bk[3] + .2, -wb / 2 - .12, wb / 2 + .12))); }
  Object.assign(pieces, { blade: P(b, 'steel'), handle: P(h, wood, 'y'), bolts: { ...P(n.bolts, 'brass'), many: true }, nuts: { ...P(n.nuts, 'brass'), many: true } });
  if (wb) pieces.back = P(lean(D(prismX([[bk[2], -wb / 2], [bk[2], wb / 2], [bk[3] - 1.2, wb / 2], [bk[3], wb / 2 - 1.2], [bk[3], -wb / 2 + 1.2], [bk[3] - 1.2, -wb / 2]], bk[0], bk[1]), box(-900, 900, 0, up + .1, -.6, .6))), 'brass');
  return { slide: 'take apart', view: [.42, .24], pieces, steps: [{ move: [['nuts', [0, 0, 60]], ['bolts', [0, 0, -60]]], share: .7 }, ['handle nuts bolts', go], ...(wb ? [['back', [-55 * sin(sl), 55 * cos(sl), 0]]] : [])] };
};
M['rip-saw'] = handsaw({ L: 660, H: 178, T: 82, pitch: 6.4, lean: .03, nib: 1 });
M['crosscut-handsaw'] = handsaw({ L: 620, H: 172, T: 68, pitch: 3.4, lean: .2, skew: 1, wood: 'walnut' });
M['panel-saw'] = handsaw({ L: 500, H: 150, T: 58, pitch: 2.4, depth: 1.6, lean: .2, k: .9, nib: 1, t: 21 });
M['half-back-saw'] = handsaw({ L: 560, H: 152, T: 96, pitch: 2.7, depth: 1.7, lean: .2, k: .9, back: 7, nuts: [[-46, -23], [-40, -42], [-20, -76], [-3, -108, 5]], wood: 'walnut', t: 21 });

/* ---------- backsaws ---------- */
// L blade, B depth of blade under the back, hb and wb the back. open: pistol grip.
const backsaw = o => () => {
  const { L, B, hb = 20, wb = 7, k = 1, wood = 'beech', t = o.open ? 21 : 22, th = .8 } = o, dp = o.depth || o.pitch * .6, top = B + hb, q = (x, y) => [x * k, top + y * k];
  const x1 = o.open ? 2 * k : 22 * k, x0 = x1 - L, end = (o.open ? -4 : -16) * k, be = B + hb - 6; // be: top edge of the blade, inside the back
  const heel = o.open ? [[x1, dp], [x1 - 4, dp + 5], [-3 * k, min(B - 4, top - 44 * k)], [end - 1, B - 4], [end - 1, be]] : [[x1, dp], [16 * k, max(dp + 6, top - 116 * k)], [8 * k, max(dp + 10, top - 98 * k)], q(-14, -50), [end - 1, B - 6], [end - 1, be]];
  const bl = [...toothed(line([x0, dp], [x1, dp]), { pitch: o.pitch, depth: dp, dir: -1, lean: o.lean ?? .08 }), ...heel.slice(1), [x0 + 1, be], [x0 + 1, B]];
  const n = nuts((o.nuts || (o.open ? [[-22, -9 - hb, 5.6], [-9, -23 - hb, 5.6]] : [[-44, -32], [-24, -58], [-14, -86]])).map(([x, y, r]) => [...q(x, y), r]), t);
  const slot = prismZ([[-900, -60], [heel[0][0] + .3, -60], [heel[0][0] + .3, heel[0][1]], ...heel.slice(1).map(([x, y]) => [x + .3, y + .3]), [-900, be + .3]], -th / 2 - .12, th / 2 + .12);
  const back = D(prismX([[B, -wb / 2 + .6], [B, wb / 2 - .6], [B + .6, wb / 2], [top - 1.4, wb / 2], [top, wb / 2 - 1.4], [top, -wb / 2 + 1.4], [top - 1.4, -wb / 2], [B + .6, -wb / 2]], x0 - 2, end), box(-900, 900, 0, be + .1, -th / 2 - .1, th / 2 + .1), prismZ([[x0 - 9, B - 1], [x0 + 3, B - 1], [x0 - 2.1, B + 7], [x0 - 9, B + 7]], -9, 9));
  const h = D((o.open ? open : closed)({ k, dy: top, t, n: 4 }), n.wood, slot, box(-900, end + .3, B - .2, top + .25, -wb / 2 - .12, wb / 2 + .12));
  return { slide: 'take apart', view: [.42, .26], pieces: { blade: P(D(sheet(bl, th), n.steel), 'steel'), back: P(back, o.back || 'brass'), handle: P(h, wood, 'y'), bolts: { ...P(n.bolts, 'brass'), many: true }, nuts: { ...P(n.nuts, 'brass'), many: true } },
    steps: [{ move: [['nuts', [0, 0, 45]], ['bolts', [0, 0, -45]]], share: .7 }, ['handle nuts bolts', [100 * k, 0, 0]], ['back', [0, hb * 2.4, 0]]] };
};
M['tenon-saw'] = backsaw({ L: 380, B: 98, pitch: 2.3, hb: 22 });
M['sash-saw'] = backsaw({ L: 370, B: 80, pitch: 2.1, hb: 20, k: .88, wood: 'walnut', back: 'steel' });
M['carcass-saw'] = backsaw({ L: 290, B: 60, pitch: 1.95, lean: .2, open: 1, k: 1.1, hb: 20 });
M['dovetail-saw'] = backsaw({ L: 215, B: 42, pitch: 1.6, open: 1, hb: 18, wb: 6, k: 1, wood: 'walnut', th: .6 });
M['mitre-box-saw'] = backsaw({ L: 660, B: 122, pitch: 2.3, lean: .2, hb: 24, wb: 9, back: 'steel', k: 1.02, nuts: [[-44, -34], [-26, -57], [-15, -84], [3, -109, 5]] });

/* ---------- small saws with a straight handle ---------- */
const lathe = (pts, k = 6, n = 40) => turn(spline(pts, k), n).rotate([0, 0, -90]); // turned along +x
M['gents-saw'] = () => {
  const L = 170, B = 32, top = B + 11, th = .6, y = B + 5.5, bl = [...toothed([[-L, 1], [0, 1]], { pitch: 1.4, depth: 1, dir: -1 }), [0, top - 3], [-L, top - 3]];
  const back = U(D(prismX([[B, -2.2], [B, 2.2], [top - 1, 2.2], [top, 1.2], [top, -1.2], [top - 1, -2.2]], -L - 1, 1), box(-900, .2, 0, top - 2.9, -th / 2 - .05, th / 2 + .05)), rod([.5, y, 0], [48, y, 0], 2.9, 20, 1.6));
  const hole = rod([-1, y, 0], [48.5, y, 0], 3.1, 20, 1.8), f = D(turn([[7.2, 0], [7.2, 9], [6.6, 10]], 40).rotate([0, 0, -90]).translate([1.2, y, 0]), hole, rod([3, y, 0], [30, y, 0], 5.6, 32));
  const h = D(U(rod([3.1, y, 0], [12, y, 0], 5.45, 32), lathe([[0, 11.3], [6.4, 11.3], [6.4, 11.3], [8.2, 16], [7, 26], [9.5, 44], [13, 72], [14.5, 92], [13, 106], [8, 114], [0, 116], [0, 116]].map(([r, x]) => [r, x])).translate([0, y, 0])), hole);
  return { slide: 'take apart', view: [.42, .28], pieces: { blade: P(sheet(bl, th), 'steel'), back: P(back, 'brass'), ferrule: P(f, 'brass'), handle: P(h, 'rosewood') }, steps: [['handle ferrule', [75, 0, 0]], ['handle', [22, 0, 0]], ['back handle ferrule', [0, 32, 0]]] };
};
M['offset-backsaw'] = () => { // the blade is upright; the handle stands to one side and swings over to the other
  const L = 250, B = 48, top = B + 9, th = .6, y = B + 2, bl = [...toothed([[-L, 1], [0, 1]], { pitch: 1.6, depth: 1.1, dir: -1, lean: .2 }), [0, top - 2.5], [-L, top - 2.5]];
  const back = U(D(box(-L - 1, 1, B - 1, top, -2.4, 2.4), box(-900, .2, 0, top - 2.4, -th / 2 - .05, th / 2 + .05)), box(.5, 9, B - 9, B + 7, -2.4, 2.4), rod([8, y - 3, 0], [31, y - 3, 0], 3, 24), rod([30.5, y - 3, 0], [34, y - 3, 0], 5.5, 24));
  const Y = y - 3, off = 32, crank = D(U(rod([12, Y, 0], [28, Y, 0], 6.4, 32), wire(3.6, spline([[20, Y, 5], [20, Y, 5], [22, Y, 16], [31, Y, 28], [46, Y, off], [62, Y, off], [96, Y, off]], 6), { up: [0, 1, 0], n: 18 })), rod([0, Y, 0], [60, Y, 0], 3.2, 24));
  const bore = rod([60, Y, off], [97, Y, off], 3.75, 24), f = D(rod([66, Y, off], [78, Y, off], 8.6, 36, 9.4), bore, rod([68.5, Y, off], [99, Y, off], 7.3, 32)), h = D(U(rod([68.6, Y, off], [80, Y, off], 7.15, 32), lathe([[0, 78.1], [9, 78.1], [9, 78.1], [12, 90], [11.5, 110], [14.5, 145], [15.5, 172], [12, 187], [0, 190], [0, 190]]).translate([0, Y, off])), bore);
  return { slide: 'swing the handle over', view: [.62, .5], pieces: { blade: P(sheet(bl, th), 'steel'), back: P(back, 'steel'), crank: P(crank, 'steel'), ferrule: P(f, 'brass'), handle: P(h, 'beech') }, steps: [{ turn: [['crank ferrule handle', [0, Y, 0], [1, 0, 0], 180]] }] };
};
// Trims a peg: the saw goes to and fro and crosses the peg. blade lies flat on the board, y = .1 up.
const trim = (saw, o) => { const r = 6, X = o.x, zz = o.z, top = 14, d = o.go;
  const board = D(cbox(X - 75, X + 45, -24, 0, zz - 60, zz + 45, .8), cylY(r + .12, -99, 9, 32).translate([X, 0, zz])), peg = cylY(r, -23.9, 0, 32).translate([X, 0, zz]), stub = turn([[r, .8], [r, top - 2], [r - 2, top]], 32).translate([X, 0, zz]);
  return { slide: 'trim the peg', view: o.view || [.5, .55], loose: ['stub'], pieces: { board: P(board, 'walnut', 'z'), peg: P(peg, 'beech', 'y'), stub: P(stub, 'beech', 'y'), ...saw }, steps: [{ path: [[Object.keys(saw).join(' '), [0, 0, 0], [0, 1, 0], t => ({ d: [o.s * sin(t * PI * 6), 0, d * t] })]], share: 3 }, { move: [['stub', [-24, 12, 0]]], share: .7 }] }; };
M['flush-cut-saw'] = () => {
  const L = 150, w = 42, th = .5, e = { pitch: 1.9, depth: 1.1, dir: 0 }, bl = [...toothed([[-L + 6, 0], [-4, 0]], e), [0, 6], [16, 13], [34, 13], [34, w - 13], [16, w - 13], [0, w - 6], ...toothed([[-4, w], [-L + 6, w]], e), ...arc(-L + 6, w - 6, 6, 90, 180, 4), ...arc(-L + 6, 6, 6, 180, 270, 4).slice(0, -1)];
  const b = prismY(bl, .1, .1 + th).translate([0, 0, -w / 2]), Y = 17, tang = sweep(rect(-7, 7, -1.5, 1.5), spline([[8, 2.1, 0], [8, 2.1, 0], [26, 2.4, 0], [40, 7, 0], [54, Y - 3, 0], [66, Y, 0], [104, Y, 0]], 5), { up: [0, 0, 1] });
  // the tang is flat: its width runs along z
  const T = loft(spline([[6, 2.2], [6, 2.2], [26, 2.5], [40, 7], [54, Y - 3], [66, Y], [104, Y]], 5).map(([x, y], i, A) => { const q = A[min(A.length - 1, i + 1)], p = A[max(0, i - 1)], u = unit([q[0] - p[0], q[1] - p[1]]), n = [-u[1], u[0]], wz = x > 60 ? 4 : 9; return [[-1.5, -wz], [-1.5, wz], [1.5, wz], [1.5, -wz]].map(([a, z]) => [x + n[0] * a, y + n[1] * a, z]); }));
  const slot = box(60, 104.5, Y - 1.65, Y + 1.65, -4.15, 4.15), h = D(lathe([[0, 62], [8, 62], [8, 62], [10, 68], [9.5, 84], [13, 120], [14.5, 150], [12.5, 170], [6, 177], [0, 178], [0, 178]]).scale([1, 1, 1.15]).translate([0, Y, 0]), slot, T);
  const riv = U(...[14, 26].map(x => cylY(1.8, .15, 4.6, 14).translate([x, 0, 0]))), saw = { blade: P(D(b, riv), 'steel'), tang: P(D(T, box(-9, 40, -1, .1 + th, -9, 9), riv), 'steel'), rivets: { ...P(riv, 'brass'), many: true }, handle: P(h, 'ash') };
  return trim(saw, { x: -74, z: -36, go: -24, s: 26 });
};
M['keyhole-saw'] = () => {
  const L = 300, y = 15, th = 1.1, bl = [...toothed([[-190, 10.5], [60, 5]], { pitch: 2.8, depth: 1.6, dir: -1, lean: .1 }), [110, 5], [110, 20], [-60, 18.5], [-190, 13.5], [-193, 12.2]];
  const hole = box(-20, 300, 3, 21, -.85, .85), S = [16, 34];
  const sock = D(U(turn([[8.5, 0], [10.5, 3], [10.5, 44], [13, 46], [13, 52]], 44).rotate([0, 0, -90]).translate([0, 12, 0])), hole, ...S.map(x => rod([x, 12, 0], [x, 12, 20], 2.5, 20)));
  const screws = U(...S.map(x => U(rod([x, 12, .7], [x, 12, 12], 2.25, 18), along(D(turn([[4.4, 0], [4.4, 4], [3.6, 5]], 24), box(-9, 9, 3.2, 9, -.6, .6)), [x, 12, 11], [0, 0, 1]))));
  const h = D(lathe([[0, 52.1], [12.5, 52.1], [12.5, 52.1], [14, 58], [11.5, 72], [13.5, 105], [17, 138], [16.5, 156], [11, 166], [0, 168], [0, 168]]).translate([0, 12, 0]), hole);
  return { slide: 'slide the blade in', view: [.42, .3], pieces: { socket: P(sock, 'brass'), handle: P(h, 'rosewood'), blade: P(sheet(bl, th), 'steel'), screws: { ...P(screws, 'steel'), many: true } }, steps: [{ move: [['screws', [0, 0, 2]]], share: .25 }, ['blade', [118, 0, 0]], { move: [['screws', [0, 0, -2]]], share: .25 }] };
};
M['compass-saw'] = () => {
  const k = .95, dy = 52, th = 1.1, L = 340, dp = 2.4, bl = [...toothed([[-L, 6], [3, dp]], { pitch: 4, depth: dp, dir: -1, lean: .08 }), [-1, 14], [-1, dy - 7], [-34, dy - 7], [-L * .5, 29], [-L + 4, 11], [-L - 1, 8]], t = 22;
  const n = nuts([[-22, -16, 5.8], [-9, -36, 5.8]].map(([x, y, r]) => [x * k, dy + y * k, r]), t), slot = U(prismZ([[-900, -9], [3.3, -9], [3.3, 14], [-.7, 14], [-.7, dy - 6.7], [-900, dy - 6.7]], -th / 2 - .1, th / 2 + .1));
  return { slide: 'take apart', view: [.42, .24], pieces: { blade: P(D(sheet(bl, th), n.steel), 'steel'), handle: P(D(open({ k, dy, t }), n.wood, slot), 'beech', 'y'), bolts: { ...P(n.bolts, 'brass'), many: true }, nuts: { ...P(n.nuts, 'brass'), many: true } }, steps: [{ move: [['nuts', [0, 0, 45]], ['bolts', [0, 0, -45]]], share: .7 }, ['handle nuts bolts', [105, 0, 0]]] };
};

/* ---------- saws for floors, stairs and grooves ---------- */
M['flooring-saw'] = () => { // built level, then tipped so that the curved part stands on the floor
  const k = .95, t = 22, R = 120, xc = -170, dp = 2.2, th = 1, H = 122, e = { pitch: 3.6, depth: dp, dir: -1, lean: .18 }, C = [xc, R], tip = -58; // arc from straight down round to the front
  const low = [...arc(...C, R - dp, 270 + tip, 270, 24), [18, dp]], a0 = low[0], heel = [[18, dp], [14, 8], [8 * k, H - 98 * k], [-14 * k, H - 50 * k], [-15 * k, H]], topT = toothed([[a0[0] + 58, a0[1] + 34], [a0[0] + 8, a0[1] + 14]], { ...e, dir: 1 });
  const bl = [...toothed(low, e), ...heel.slice(1), [-60, H - 1], ...topT, [a0[0] + 1, a0[1] + 6]];
  const n = nuts([[-47, -9], [-40, -33], [-20, -76], [-3, -108, 5]].map(([x, y, r]) => [x * k, H + y * k, r]), t), slot = prismZ([[-900, -60], [18.3, -60], ...heel.map(([x, y]) => [x + .3, y + .3]), [-900, H + .3]], -th / 2 - .1, th / 2 + .1);
  const base = 31, lay = m => m.translate([-xc, -R, 0]).rotate([0, 0, base]).translate([0, R + .2, 0]), sink = 13;
  const kerf = D(cylZ(R + .9, -1, 1, 0, R + .2 - sink, 120), box(-300, 300, .1 + 20, 900, -9, 9));
  const bw = 132, boards = [-1, 0, 1].map(i => cbox(i * bw - bw / 2 + .5, i * bw + bw / 2 - .5, -20, 0, -95, 95, 1)), saw = 'blade handle bolts nuts';
  return { slide: 'start the cut', view: [.5, .3], pieces: { joist: P(box(-190, 190, -80, -20, -24, 24), 'green'), left: P(boards[0], 'soft', 'z'), middle: P(D(boards[1], kerf), 'soft', 'z'), right: P(boards[2], 'soft', 'z'), blade: P(lay(D(sheet(bl, th), n.steel)), 'steel'), handle: P(lay(D(closed({ k, dy: H, t }), n.wood, slot)), 'beech', 'y'), bolts: { ...P(lay(n.bolts), 'brass'), many: true }, nuts: { ...P(lay(n.nuts), 'brass'), many: true } },
    steps: [{ path: [[saw, [0, R + .2, 0], [0, 0, 1], u => ({ deg: 8 * sin(u * PI * 6), d: [0, -sink * u, 0] })]] }] };
};
const BODY = [[-160, 0], [-160, 0], [-166, 22], [-164, 46], [-158, 68], [-146, 86], [-130, 88], [-120, 76], [-112, 60], [-96, 50], [-60, 46], [-20, 46], [16, 50], [34, 64], [42, 84], [48, 104], [62, 113], [80, 111], [94, 116], [106, 122], [110, 115], [103, 102], [104, 84], [113, 64], [126, 46], [140, 32], [146, 16], [140, 0], [140, 0]];
M['stair-saw'] = () => {
  const t = 27, hole = spline([[58, 88], [68, 94], [76, 88], [80, 72], [88, 54], [97, 42], [92, 33], [76, 36], [62, 50], [54, 70]], 5, true), th = 1.2, body = carve(spline(BODY, 5), [hole], t, (x, y) => y < 44 && x < 120 ? 1.6 + max(0, y - 34) * .5 : 9.5);
  const S = [-95, 5], yb = 27, bl = D(sheet([...toothed([[-150, 3 - 9], [66, 3 - 9]], { pitch: 4.4, depth: 2.6, dir: -1, lean: .12 }), [66, 41], [-150, 41]], th), ...S.map(x => U(cylZ(3.1, -9, 9, x, yb - 0, 20), cylZ(3.1, -9, 9, x, yb + 9, 20), box(x - 3.1, x + 3.1, yb, yb + 9, -9, 9))));
  const b = D(body, box(-151, 67, -9, 42, -th / 2 - .1, th / 2 + .1), ...S.map(x => cylZ(3.1, -99, 99, x, yb, 24))), bolts = U(...S.map(x => U(cylZ(2.9, -t / 2 - .2, t / 2 + 9, x, yb, 20), cylZ(7.5, -t / 2 - 3.5, -t / 2, x, yb, 28))));
  const nut = i => along(U(D(cylY(8, 0, 1.6, 28), cylY(3.1, -1, 9, 20)), wingNut(6, 9, 3.1).translate([0, 1.5, 0])), [S[i], yb, t / 2], [0, 0, 1], 90);
  return { slide: 'set the depth', view: [.42, .3], pieces: { body: P(b, 'beech'), blade: P(bl, 'steel'), bolts: { ...P(bolts, 'steel'), many: true }, nut1: P(nut(0), 'brass'), nut2: P(nut(1), 'brass') }, steps: [{ turn: [0, 1].map(i => ['nut' + (i + 1), [S[i], yb, 0], [0, 0, 1], 180]), share: .5 }, ['blade', [0, -9, 0]], { turn: [0, 1].map(i => ['nut' + (i + 1), [S[i], yb, 0], [0, 0, 1], -180]), share: .5 }] };
};
M['sliding-dovetail-saw'] = () => { // the saw leans against a sloping guide on the board
  const t = 24, th = 1, out = [[-165, 0], [-165, 0], [-172, 20], [-178, 44], [-180, 66], [-172, 78], [-160, 74], [-152, 58], [-138, 44], [-110, 38], [-40, 36], [30, 38], [62, 48], [78, 66], [84, 88], [92, 104], [106, 108], [118, 100], [118, 84], [116, 66], [122, 44], [130, 22], [130, 0], [130, 0]], body = carve(spline(out, 5), [], t, (x, y) => y < 34 ? 1.6 : 9.5);
  const S = [-85, 5], yb = 19, dep = 34, bl = D(sheet([...toothed([[-130, 3 - dep], [50, 3 - dep]], { pitch: 4.4, depth: 2.6, dir: 1, lean: .12 }), [50, 30], [-130, 30]], th), ...S.map(x => cylZ(3.1, -9, 9, x, yb, 20)));
  const b = D(body, box(-131, 51, -9, 31, -th / 2 - .1, th / 2 + .1), ...S.map(x => cylZ(3.1, -99, 99, x, yb, 24))), bolts = U(...S.map(x => U(cylZ(2.9, -t / 2 - .2, t / 2 + 9, x, yb, 20), cylZ(7.5, -t / 2 - 3.5, -t / 2, x, yb, 28)))), nut = U(...S.map(x => along(U(D(cylY(8, 0, 1.6, 28), cylY(3.1, -1, 9, 20)), wingNut(6, 9, 3.1).translate([0, 1.5, 0])), [x, yb, t / 2], [0, 0, 1], 90)));
  const a = 12, G = 11, depth = 11, tilt = m => m.translate([0, dep, 0]).rotate([a, 0, 0]), cu = cos(rad(a)), su = sin(rad(a)); // the teeth stand on the board at y = 0, z = 0
  const cut = tilt(box(-300, 300, -dep - depth - .3, 30, -.8, .8)), w = 58, board = D(cbox(-95, 25, -28, 0, -120, 90, 1), cut, cut.mirror([0, 0, 1]).translate([0, 0, -w])), guide = I(tilt(box(-125, 55, -99, -G - 1.2, -60, -.72)), box(-400, 400, .02, 90, -60, 90));
  const tl = x => P(tilt(x[0]), x[1], x[2]);
  return { slide: 'saw one side', view: [.92, .36], pieces: { board: P(board, 'soft', 'z'), guide: P(guide, 'beech'), blade: tl([bl, 'steel']), body: tl([b, 'beech']), bolts: { ...tl([bolts, 'steel']), many: true }, nuts: { ...tl([nut, 'brass']), many: true } }, steps: [{ path: [['blade body bolts nuts', [0, 0, 0], [0, 1, 0], u => { const s = depth * u; return { d: [22 * sin(u * PI * 8), -s * cu, -s * su] }; }]] }] };
};

/* ---------- frame saws ---------- */
// Twisted cord between two arms, a loop round each. xa: outside of the arm where the cord lies, h: half thickness of the arm, y: height, n: twists on each side of the stick.
const cordLoop = ({ xa, y, h, r, n = 5, wi = 26, gap = 3 }) => {
  const X = xa - wi, N = round(8 * n), path = s => Array.from({ length: 2 * N + 1 }, (_, i) => { const u = i / N - 1, d = 1 - abs(u), q = 2 * PI * n * max(0, d - .16) / .84, c = blend(d, 0, .18), g = blend(d, 1 - 14 / X, 1), e = (h + r + .35) * (1 - c) + r * .93 * c + gap * g; return [u * X, y + s * e * sin(q), s * e * cos(q)]; });
  const H = h + r + .35, end = k => wire(r, [[k * (X - 2), y, H], [k * (xa - r), y, H], ...arc(0, 0, r + .5, 90, 0, 3).map(([a, b]) => [k * (xa + a), y, h - .2 + b]), ...arc(0, 0, r + .5, 0, -90, 3).map(([a, b]) => [k * (xa + a), y, -h + .2 + b]), [k * (xa - r), y, -H], [k * (X - 2), y, -H]], { up: [0, 1, 0], n: 8 });
  return U(wire(r, path(1), { up: [0, 1, .01], n: 7 }), wire(r, path(-1), { up: [0, 1, .01], n: 7 }), end(1), end(-1));
};
// a: middle of the arm from the middle of the saw. arm: outline for the right arm, outside at +x, 0 at the blade. The blade can stand at an angle.
const frame = o => {
  const { a, arm, ta = 22, r = 2.2, ys, yc, xo, sh = 22, sw = 13, th = .9, w, pin = 5, ang = 0, wood = 'beech', dir = -1 } = o, xi = a - (o.inn || 15);
  const tail = min(pin * .8, w / 2 - .2), e = xi + 5, body = w / 2;
  const lowT = toothed([[-xi + 16, -body + o.depth], [xi - 16, -body + o.depth]], { pitch: o.pitch, depth: o.depth, dir, lean: o.lean ?? .1, shape: o.shape });
  const bl = [[-e, -tail], [-xi + 1, -tail], ...lowT, [xi - 1, -tail], [e, -tail], [e, tail], [xi - 1, tail], [xi - 16, body], [-xi + 16, body], [-xi + 1, tail], [-e, tail]];
  const turnIt = m => m.rotate([ang, 0, 0]), riv = k => cylZ(1.6, -pin - .1, pin + .1, k * (xi - 3), 0, 14);
  const pinOf = (k, L) => D(rod([k * (xi - 10), 0, 0], [k * (a + L), 0, 0], pin, 28), box(...(k > 0 ? [0, e + .2] : [-e - .2, 0]), -99, 99, -th / 2 - .1, th / 2 + .1), cylZ(1.75, -99, 99, k * (xi - 3), 0, 14));
  const armR = D(pillow(spline(arm, 4, true), ta, o.round || 6, { k: 3 }), rod([-99, 0, 0], [99, 0, 0], pin + .25, 28), box(-30, o.mort ?? 1, ys - sh * .36 - .15, ys + sh * .36 + .15, -sw * .3 - .15, sw * .3 + .15)), inn = o.face; // face: how far the inside face stands from the middle at the stretcher
  const st = U(loft([[-1, 1], [-.93, 1], [-.5, .86], [0, 1.02], [.5, .86], [.93, 1], [1, 1]].map(([u, k]) => roundRect(-sh / 2 * k, sh / 2 * k, -sw / 2 * k, sw / 2 * k, sw * .3, 3).map(([y, z]) => [u * (a - inn - .5), ys + y, z]))), box(-a + inn - 6, a - inn + 6, ys - sh * .36, ys + sh * .36, -sw * .3, sw * .3));
  const top = yc + (o.up || 26), foot = ys - sh * .2, zf = sw / 2 * 1.02 + 3.6, tl = hypot(yc - foot, zf), stick = U(hull([rbox(-5.5, 5.5, 0, tl * .5, -2.4, 2.4, 2), rbox(-5, 5, 0, tl + top - yc, -2.4, 2.4, 2)])).rotate([-Math.atan2(zf, yc - foot) * 180 / PI, 0, 0]).translate([0, foot, zf]);
  const fat = hull([stick, stick.translate([.2, 0, 0]), stick.translate([-.2, 0, 0]), stick.translate([0, 0, .2]), stick.translate([0, 0, -.2])]);
  const cord = D(cordLoop({ xa: a + xo, y: yc, h: ta / 2, r, n: o.n || 4, wi: o.wi || 30, gap: 2.6 }), fat);
  return { bl: turnIt(D(sheet(bl, th), cylZ(1.75, -9, 9, xi - 3, 0, 14), cylZ(1.75, -9, 9, 3 - xi, 0, 14))), pin: (k, L) => turnIt(pinOf(k, L)), riv: k => turnIt(riv(k)), armR: armR.translate([a, 0, 0]), armL: armR.mirror([1, 0, 0]).translate([-a, 0, 0]), st, stick, cord };
};
const apart = (up, out, down, sl = 0) => [['cord stick', [0, up, 0]], { move: [['rivL rivR', [0, -60 * sin(rad(sl)), 60 * cos(rad(sl))]]], share: .5 }, { move: [['armR pinR handleR', [out, 0, 0]], ['armL pinL handleL', [-out, 0, 0]]] }, { move: [['blade', [0, -down, 0]]], share: .5 }];
const grip = (pts, bore, x, k = 1, n = 30) => { const g = D(turn(spline(pts, 4), n), cylY(bore, -1, pts.at(-1)[1] - 8, 24)).rotate([0, 0, -90]).translate([x, 0, 0]); return k > 0 ? g : g.mirror([1, 0, 0]); };
M['bow-saw'] = () => {
  const a = 170, f = frame({ a, ta: 20, ys: 118, yc: 236, xo: 10, face: 12, w: 8, pitch: 2.6, depth: 1.5, pin: 4.5, sh: 20, sw: 13, wood: 'beech', inn: 14, wi: 24,
    arm: [[-12, -11], [0, -17], [12, -11], [13, 8], [9, 48], [11, 84], [14, 108], [14, 128], [9, 156], [8, 196], [14, 226], [15, 231], [9.6, 234], [9, 240], [8, 252], [2, 260], [-5, 254], [-7, 236], [-9, 200], [-9, 156], [-12, 130], [-12, 106], [-9, 84], [-10, 48], [-13, 8]] });
  const G = [[0, 0], [9, 0], [9, 0], [11, 5], [8.5, 12], [9.5, 24], [13.5, 48], [14.5, 66], [12, 82], [6, 90], [0, 91], [0, 91]], x = a + 13.8;
  return { slide: 'take apart', view: [.4, .3], pieces: { stretcher: P(f.st, 'ash'), armL: P(f.armL, 'beech', 'y'), armR: P(f.armR, 'beech', 'y'), blade: P(f.bl, 'steel'), pinL: P(f.pin(-1, 60), 'brass'), pinR: P(f.pin(1, 60), 'brass'), rivL: P(f.riv(-1), 'steel'), rivR: P(f.riv(1), 'steel'), handleL: P(grip(G, 4.7, x, -1), 'rosewood'), handleR: P(grip(G, 4.7, x), 'rosewood'), cord: P(f.cord, 'cord'), stick: P(f.stick, 'beech', 'y') }, steps: apart(55, 45, 35) };
};
M['german-frame-saw'] = () => {
  const a = 370, f = frame({ a, ta: 26, ys: 190, yc: 372, xo: 14, face: 17, w: 34, pitch: 5.5, depth: 3.4, pin: 6.5, sh: 34, sw: 18, r: 3, inn: 22, wi: 34, n: 5, up: 34, round: 5, mort: 2,
    arm: [[-19, -22], [-6, -30], [12, -28], [21, -14], [20, 14], [15, 60], [15, 120], [20, 176], [20, 206], [15, 250], [13, 310], [19, 356], [20, 365], [14.5, 369], [14, 378], [16, 398], [8, 408], [-4, 402], [-9, 376], [-12, 310], [-14, 250], [-17, 206], [-17, 176], [-14, 120], [-15, 60], [-20, 14]] });
  const G = [[0, 0], [13, 0], [13, 0], [14, 5], [10, 12], [12, 26], [17, 42], [17.5, 54], [13, 66], [6, 71], [0, 72], [0, 72]], x = a + 22, g = 'blade pinL pinR rivL rivR handleL handleR';
  return { slide: 'turn the blade', view: [.4, .32], pieces: { stretcher: P(f.st, 'soft'), armL: P(f.armL, 'beech', 'y'), armR: P(f.armR, 'beech', 'y'), blade: P(f.bl, 'steel'), pinL: P(f.pin(-1, 60), 'steel'), pinR: P(f.pin(1, 60), 'steel'), rivL: P(f.riv(-1), 'dark'), rivR: P(f.riv(1), 'dark'), handleL: P(grip(G, 6.75, x, -1), 'beech'), handleR: P(grip(G, 6.75, x), 'beech'), cord: P(f.cord, 'cord'), stick: P(f.stick, 'beech', 'y') },
    steps: [{ turn: [[g, [0, 0, 0], [1, 0, 0], 40]] }] };
};
M['chinese-frame-saw'] = () => {
  const a = 345, f = frame({ a, ta: 24, ys: 200, yc: 402, xo: 12, face: 15, w: 36, pitch: 7, depth: 4, pin: 7, sh: 36, sw: 20, r: 3.4, inn: 20, wi: 34, n: 5, up: 40, round: 5, mort: 2,
    arm: [[-13, -92], [-2, -100], [11, -92], [14, -60], [17, -22], [19, 0], [18, 30], [15, 90], [17, 180], [17, 222], [12, 290], [11, 350], [17, 388], [18, 395], [11.6, 398], [11, 408], [9, 432], [2, 447], [-7, 438], [-9, 410], [-10, 350], [-13, 290], [-15, 222], [-15, 180], [-13, 90], [-16, 30], [-18, 0], [-15, -22], [-13, -60]] });
  const peg = [[0, 0], [11, 0], [11, 0], [12, 4], [9, 10], [11, 22], [12, 30], [8, 36], [0, 37], [0, 37]], x = a + 19.8;
  return { slide: 'take apart', view: [.42, .3], pieces: { stretcher: P(f.st, 'soft'), armL: P(f.armL, 'oak', 'y'), armR: P(f.armR, 'oak', 'y'), blade: P(f.bl, 'steel'), pinL: P(f.pin(-1, 44), 'dark'), pinR: P(f.pin(1, 44), 'dark'), rivL: P(f.riv(-1), 'steel'), rivR: P(f.riv(1), 'steel'), handleL: P(grip(peg, 7.25, x, -1), 'oak'), handleR: P(grip(peg, 7.25, x), 'oak'), cord: P(f.cord, 'cord'), stick: P(f.stick, 'oak', 'y') }, steps: apart(95, 70, 60) };
};
// Round log along z with its bark, and a cut in the plane z = 0 from the top down to y = yk.
const log = (r, y, z0, z1, yk, kerf = 2.4) => { const n = 56, wob = i => 1 + .025 * sin(i * 5 * 2 * PI / n + 1) + .018 * sin(i * 3 * 2 * PI / n), ring = q => Array.from({ length: n }, (_, i) => { const a = 2 * PI * i / n; return [q * wob(i) * cos(a), y + q * wob(i) * sin(a)]; }), cut = box(-999, 999, yk, 9999, -kerf / 2, kerf / 2), core = prismZ(ring(r * .93), z0, z1);
  return { wood: P(D(core, cut), 'green', 'z'), bark: P(D(prismZ(ring(r), z0 + .5, z1 - .5), core, cut), 'bark', 'z') }; };
M['buck-saw'] = () => {
  const a = 340, ta = 24, w = 42, th = 1.2, Y = 190, bl = [...toothed([[-a + 16, -w / 2 + 6], [a - 16, -w / 2 + 6]], { pitch: 13, depth: 6, dir: 0 }), [a - 8, -8], [a + 9, -8], [a + 9, 10], [a - 8, 10], [a - 20, w / 2], [-a + 20, w / 2], [-a + 8, 10], [-a - 9, 10], [-a - 9, -8], [-a + 8, -8]];
  const arm = [[-17, -30], [-4, -42], [12, -36], [18, -16], [18, 20], [13, 80], [12, 130], [18, 180], [18, 206], [13, 250], [14, 310], [22, 372], [21, 392], [8, 400], [-6, 392], [-10, 360], [-14, 310], [-15, 250], [-18, 206], [-18, 180], [-15, 130], [-14, 80], [-17, 20]];
  const riv = k => cylZ(3.2, -ta / 2 - 1.2, ta / 2 + 1.2, k * a, 0, 20), yr = 366, A = D(pillow(spline(arm, 5, true), ta, 6, { k: 3 }), box(-99, 99, -48, 15, -th / 2 - .12, th / 2 + .12), cylZ(3.4, -99, 99, 0, 0, 20), box(-40, 3, Y - 12.2, Y + 12.2, -5.2, 5.2), rod([-99, yr, 0], [99, yr, 0], 3.4, 20));
  const st = U(loft([[-1, 1], [-.9, 1], [0, .84], [.9, 1], [1, 1]].map(([u, k]) => roundRect(-17 * k, 17 * k, -9.5 * k, 9.5 * k, 4, 3).map(([y, z]) => [u * (a - 18.1), Y + y, z]))), box(-a + 5, a - 5, Y - 12, Y + 12, -5, 5));
  const R = k => U(rod([k * 24, yr, 0], [k * (a + 24), yr, 0], 3.1, 18), rod([k * (a + 22.4), yr, 0], [k * (a + 27), yr, 0], 8, 24)), buckle = D(U(rbox(-46, 46, yr - 9, yr + 9, -5, 5, 5, 'z')), box(-30, 30, yr - 5.2, yr + 5.2, -9, 9), rod([-99, yr, 0], [99, yr, 0], 3.3, 18)), dd = 150, g = log(75, -74, -150, 150, -90);
  const rod3 = 'stretcher armL armR blade rivets rodL rodR buckle', lift = m => m.translate([0, w / 2 + 1.5, 0]);
  const pc = { stretcher: P(st, 'ash'), armL: P(A.mirror([1, 0, 0]).translate([-a, 0, 0]), 'ash', 'y'), armR: P(A.translate([a, 0, 0]), 'ash', 'y'), blade: P(D(sheet(bl, th), cylZ(3.4, -9, 9, a, 0, 20), cylZ(3.4, -9, 9, -a, 0, 20)), 'steel'), rivets: { ...P(U(riv(1), riv(-1)), 'dark'), many: true }, rodL: P(R(-1), 'iron'), rodR: P(R(1), 'iron'), buckle: P(buckle, 'iron') };
  for (const q of Object.values(pc)) q.solid = lift(q.solid);
  return { slide: 'saw a log', view: [.5, .3], pieces: { log: g.wood, bark: g.bark, ...pc }, steps: [{ path: [[rod3, [0, 0, 0], [0, 0, 1], u => ({ d: [170 * sin(u * PI * 8), -88 * u, 0] })]] }] };
};

// Frame with the blade in the middle, at right angles to the frame. The frame lies level; the board stands upright in the cut.
const midFrame = o => { // L between the end rails (middle to middle), S half width between the long sides
  const { L, S, w, th, re = 40, tr = 26, rs = 32 } = o, a = L / 2, dp = o.depth, bl = [...toothed([[-a + 48, -w / 2 + dp], [a - 48, -w / 2 + dp]], { pitch: o.pitch, depth: dp, dir: -1, lean: o.lean ?? .08 }), [a - 48, -min(w / 2 - .1, 12)], [a - 30, -min(w / 2 - .1, 12)], [a - 30, min(w / 2 - .1, 12)], [a - 48, min(w / 2, 12)], [a - 48, w / 2], [-a + 48, w / 2], [-a + 48, min(w / 2, 12)], [-a + 30, min(w / 2 - .1, 12)], [-a + 30, -min(w / 2 - .1, 12)], [-a + 48, -min(w / 2 - .1, 12)]];
  const g = o.ears, end = [[-20, -S - g], [-9, -S - g - 9], [8, -S - g - 6], [15, -S - g + 14], [16, -S - 30], [21, -S - 12], [22, 0], [24, S * .4 * 0], [21, S + 12], [16, S + 30], [15, S + g - 14], [8, S + g + 6], [-9, S + g + 9], [-20, S + g], [-15, S + 38], [-20, S + 14], [-20, S - 20], [-19, 0], [-20, -S + 20], [-20, -S - 14], [-15, -S - 38]].filter((p, i) => i !== 7).map(([x, z]) => [x * re / 40, -z]);
  const railR = D(pillow(spline(end, 5, true), tr, 6, { k: 3 }).rotate([-90, 0, 0]).translate([a, 0, 0]), ...[1, -1].map(k => box(a - 30, a + 40, -rs * .28 - .15, rs * .28 + .15, k * S - 5.2, k * S + 5.2)));
  const side = k => U(cbox(-a + 21 * re / 40, a - 21 * re / 40, -rs / 2, rs / 2, k * S - 9, k * S + 9, 2.5), box(-a - 23 * re / 40, a + 23 * re / 40, -rs * .28, rs * .28, k * S - 5, k * S + 5));
  const bw = 20, yo = tr / 2, y1 = yo + 5; // iron yokes round the end rails, with a slot for the blade
  const yoke = (k, screw) => { const out = screw ? 40 * re / 40 : 24 * re / 40; let y = D(box(a - 38, a + out + 6, -y1, y1, -bw / 2, bw / 2), box(a - 26 * re / 40, a + out, -yo - .1, yo + .1, -99, 99), box(0, a - 29.8, -99, 99, -th / 2 - .1, th / 2 + .1)); y = U(y, cylZ(2.8, -bw / 2 - 2, -th / 2 - .1, a - 34, 0, 18), cylZ(2.8, th / 2 + .1, bw / 2 + 2, a - 34, 0, 18));
    if (screw) y = D(y, rod([a, 0, 0], [a + 99, 0, 0], 5.3, 24)); return k > 0 ? y : y.mirror([1, 0, 0]); };
  const sx = a + 24 * re / 40, scr = U(rod([sx + .05, 0, 0], [a + 66, 0, 0], 5, 24), rod([a + 58, 0, 0], [a + 68, 0, 0], 8, 24), rod([a + 63, 0, -24], [a + 63, 0, 24], 3, 16));
  const pad = D(box(sx - 4 * re / 40, sx, -11, 11, -14, 14), railR); // iron plate under the end of the screw
  return { blade: P(sheet(bl, th), 'steel'), railR: P(railR, o.wood || 'beech', 'z'), railL: P(railR.mirror([1, 0, 0]), o.wood || 'beech', 'z'), side1: P(side(1), o.wood || 'beech'), side2: P(side(-1), o.wood || 'beech'), yokeR: P(yoke(1, true), 'iron'), yokeL: P(yoke(-1), 'iron'), screw: P(scr, 'iron'), pad: P(pad, 'iron') };
};
M['roubo-frame-saw'] = () => {
  const w = 80, f = midFrame({ L: 960, S: 165, w, th: 1.2, pitch: 9, depth: 5.5, ears: 60 }), y = 420, d = 150, all = Object.keys(f).join(' ');
  for (const q of Object.values(f)) q.solid = q.solid.translate([0, y + w / 2 + .5, 0]);
  return { slide: 'saw a thin board', view: [.55, .42], pieces: { board: P(D(cbox(-115, 115, 0, y, -14, 38, 1.5), box(-200, 200, y - d - 1, y + 9, -1.1, 1.1)), 'oak', 'y'), ...f }, steps: [{ path: [[all, [0, 0, 0], [0, 1, 0], u => ({ d: [210 * sin(u * PI * 8), -d * u, 0] })]] }] };
};
M['felloe-saw'] = () => { // the cut follows an arc; the saw turns with it
  const w = 13, f = midFrame({ L: 700, S: 118, w, th: 1.1, pitch: 5.5, depth: 3.2, ears: 42, re: 32, tr: 22, rs: 26, wood: 'ash' }), y = 330, R = 520, all = Object.keys(f).join(' '), c = [0, y + 10, -R], deg = 24, by = 9; // centre of the curve
  for (const q of Object.values(f)) q.solid = q.solid.translate([0, y + w / 2 + .5, 0]);
  const ring = (a, b) => prismX([...arc(-R, y + 10, a, 4, -deg - 2.2, 60).map(([z, Y]) => [Y, z]), ...arc(-R, y + 10, b, 4, -deg - 2.2, 60).map(([z, Y]) => [Y, z]).reverse()], -200, 200);
  return { slide: 'saw a curve', view: [.62, .34], pieces: { board: P(D(cbox(-32, 32, 0, y, -88, 48, 1.5), ring(R - 1.2, R + 1.2)), 'ash', 'y'), ...f }, steps: [{ path: [[all, c, [1, 0, 0], u => ({ deg: deg * u, d: [150 * sin(u * PI * 8), 0, 0] })]] }] };
};

/* ---------- small metal frame saws ---------- */
M['coping-saw'] = () => {
  const a = 84, D0 = 122, r = 4, th = .5, bow = sweep(roundRect(-r, r, -2.6, 2.6, 1.6, 3), spline([[-a, -9, 0], [-a, -9, 0], [-a, 30, 0], [-a, D0 - 18, 0], [-a + 5, D0 - 5, 0], [-a + 18, D0, 0], [0, D0, 0], [a - 18, D0, 0], [a - 5, D0 - 5, 0], [a, D0 - 18, 0], [a, 30, 0], [a, -9, 0], [a, -9, 0]], 5));
  const holes = [1, -1].map(k => rod([k * (a - 9), 0, 0], [k * (a + 9), 0, 0], 2.7, 24)), eyes = [1, -1].map(k => rod([k * (a - 4.2), 0, 0], [k * (a + 4.2), 0, 0], 6.4, 28));
  const bl = [...toothed([[-a + 14, -1.2], [a - 14, -1.2]], { pitch: 1.7, depth: .9, dir: 1, lean: .1 }), [a - 8, -1.2], [a - 8, 1.3], [-a + 8, 1.3], [-a + 8, -1.2]], x = a - 11, pinZ = k => cylZ(.9, -3.4, 3.4, k * x, 0, 12);
  const swivel = (k, L) => D(U(rod([k * (a - 14), 0, 0], [k * (a + L), 0, 0], 2.5, 24), rod([k * (a - 15), 0, 0], [k * (a - 4.4), 0, 0], 4, 24), rod([k * (a - 7), 0, 0], [k * (a - 7), 15, 0], 1.6, 14)), box(...(k > 0 ? [0, a - 7.8] : [-a + 7.8, 0]), -9, 9, -.4, .4), cylZ(1.05, -9, 9, k * x, 0, 12));
  const cap = U(rod([-a - 4.4, 0, 0], [-a - 8, 0, 0], 5, 24)), pinL = U(swivel(-1, 6), cap), f = rod([a + 4.5, 0, 0], [a + 13, 0, 0], 7, 32), bore = rod([a, 0, 0], [a + 60, 0, 0], 2.7, 24);
  const h = D(lathe([[0, 13.1], [8, 13.1], [8, 13.1], [10.5, 18], [9, 28], [11, 48], [14.5, 78], [15, 94], [12, 108], [6, 114], [0, 115], [0, 115]]).translate([a, 0, 0]), bore);
  return { slide: 'turn the blade', view: [.42, .3], pieces: { bow: P(D(U(bow, ...eyes), ...holes), 'bright'), pinL: P(pinL, 'steel'), pinR: P(swivel(1, 48), 'steel'), blade: P(U(sheet(bl, th), pinZ(1), pinZ(-1)), 'dark'), ferrule: P(D(f, bore), 'brass'), handle: P(h, 'beech') }, steps: [{ turn: [['blade pinL pinR', [0, 0, 0], [1, 0, 0], 90]] }] };
};
M['fret-saw'] = () => { // held upright, handle below; the work turns on a board with a V notch
  const a = 72, X = -290, th = .5, fr = sweep(roundRect(-4.2, 4.2, -2.2, 2.2, 1.4, 3), spline([[-9, -a, 0], [-9, -a, 0], [-60, -a, 0], [X + 40, -a, 0], [X + 10, -a + 10, 0], [X, -a + 40, 0], [X, 0, 0], [X, a - 40, 0], [X + 10, a - 10, 0], [X + 40, a, 0], [-60, a, 0], [-9, a, 0], [-9, a, 0]], 5));
  const jaw = k => { const y0 = k * (a - 5), y1 = k * (a + 5), Y = [min(y0, y1), max(y0, y1)]; return D(box(-10, 6, ...Y, -6, 6), box(-4, 9, ...Y.map((v, i) => v + (i ? 9 : -9)), -.3, .3), cylZ(1.7, -99, 99, 3.4, k * a, 16)); };
  const scr = k => U(cylZ(1.55, -8, 6.1, 3.4, k * a, 16), along(wingNut(3.6, 6.5), [3.4, k * a, 6.05], [0, 0, 1], k > 0 ? 20 : -20), cylZ(3.6, -9, -6.05, 3.4, k * a, 20));
  const bl = [[-1.2, -a - 4], [1, -a - 4], ...toothed([[.6, -a + 8], [.6, a - 8]], { pitch: 2, depth: .7, dir: -1, lean: .1 }), [1, a + 4], [-1.2, a + 4]], tang = rod([0, -a - 5, 0], [0, -a - 46, 0], 2.6, 20);
  const h = D(turn(spline([[0, -a - 126], [0, -a - 126], [7, -a - 125], [13, -a - 116], [13.5, -a - 96], [10, -a - 62], [8.5, -a - 34], [9.5, -a - 18], [8, -a - 12], [8, -a - 12]], 5), 36), cylY(2.8, -a - 47, 0, 24));
  const table = D(cbox(-24, 170, -18, -.05, -62, 62, 1), prismY([[-14, 0], [-10, 4], [62, 30], [62, 30], [62, -30], [-10, -4]], -99, 99), cylY(7, -99, 99, 32).translate([-9, 0, 0])), Rk = 46, c = [0, 0, -Rk]; // the cut is an arc round c
  const work = D(rbox(-60, 60, .05, 6, -Rk - 62, 34, 3), I(tube(Rk - .75, Rk + 1.05, -9, 20, 96).translate(c), prismY([[-1.8, -Rk], [-1.8, 60], [200, 60], [200, -Rk - 200], [-150, -Rk - 200], [0, -Rk]], -9, 20)), box(-1.8 + 0, 1.9, -9, 20, -.75, 90));
  return { slide: 'saw a curve', view: [.62, .42], pieces: { frame: P(D(fr, box(-10.1, 99, -99, 99, -9, 9)), 'steel'), jawT: P(jaw(1), 'steel'), jawB: P(U(jaw(-1), tang), 'steel'), blade: P(D(sheet(bl, th), cylZ(1.7, -9, 9, 3.4, a, 16), cylZ(1.7, -9, 9, 3.4, -a, 16)), 'dark'), screwT: P(scr(1), 'brass'), screwB: P(scr(-1), 'brass'), handle: P(h, 'beech', 'y'), table: P(table, 'beech'), leg: P(U(cbox(128, 150, -a - 160, -18, -50, 50, 1), cbox(40, 200, -a - 178, -a - 160, -60, 60, 1)), 'beech', 'y'), work: P(work, 'walnut') }, loose: ['table', 'work', 'leg'],
    steps: [{ path: [['frame jawT jawB blade screwT screwB handle', [0, 0, 0], [0, 1, 0], u => ({ d: [0, 26 * sin(u * PI * 10), 0] })], ['work', c, [0, 1, 0], u => ({ deg: -200 * u })]] }] };
};

/* ---------- Japanese saws: the teeth point to the handle ---------- */
// Long oval handle along +x from x = x0, wound with rattan at the front. The tang is a flat taper, cut out with a little room.
const jHandle = (x0, L, r, tang, o = {}) => {
  const W = o.wrap ?? 62, k = o.k || .78, sec = (x, q) => oval(r * q, r * k * q, 32, 2.2).map(([y, z]) => [x0 + x, y, z]), at = u => .88 + .06 * cos(u * PI * 2) * (1 - u) + .12 * u;
  let h = loft([[0, .7], [1.5, .8], [W, .8], [W + .1, at(W / L)], ...[.4, .55, .7, .85, .96].map(u => [u * L, at(u)]), [L - 3, .98], [L, .86]].map(([x, q]) => sec(x, q)));
  const n = round(W / 4.4), rings = []; for (let i = 0; i < n; i++) rings.push([i * W / n + .5, .815], [(i + .3) * W / n + .5, .93], [(i + .75) * W / n + .5, .93]); rings.push([W - .1, .815]);
  const w = D(loft(rings.map(([x, q]) => oval(r * q, r * k * q, 24, 2.2).map(([y, z]) => [x0 + x, y, z]))), loft([[-9, .803], [W + 9, .803]].map(([x, q]) => sec(x, q))));
  h = D(h, tang); return { handle: P(h, o.wood || 'soft'), wrap: P(w, 'cord') };
};
const jsaw = (up, dn, o) => { // up and dn: the outline above and below from the neck to the toe; both start at x = 0
  const th = o.th || .7, hx = o.hx ?? 5, hn = up[0][1], hm = -dn[0][1], TL = o.tang || 120, bl = [[TL, 1.2], ...up, ...[...dn].reverse(), [TL, -1.2]], ang = o.ang || 0;
  const room = loft([[hx - 9, 0], [TL + .6, 1]].map(([x, u]) => { const a = (hn + (1.2 - hn) * max(0, x) / TL) + .35, b = -(hm + (1.2 - hm) * max(0, x) / TL) - .35, z = th / 2 + .12; return [[x, b, -z], [x, a, -z], [x, a, z], [x, b, z]]; }));
  return { bl, b: sheet(bl, th), room, ...jHandle(hx, o.HL || 260, o.r || 15, room, o) };
};
const J = (id, make, view = [.42, .3]) => { M[id] = () => { const { pieces, d } = make(); return { slide: 'pull out the blade', view, pieces, steps: [[pieces.wrap ? 'handle wrap' : 'handle', d]] }; }; };
const curve = (p, k = 6) => spline(p, k);
J('ryoba', () => {
  const up = [[0, 9], [-14, 10], ...curve([[-14, 10], [-14, 10], [-30, 17], [-44, 33], [-50, 38.5]]).slice(1, -1), ...toothed([[-50, 38], [-294, 47]], { pitch: 2, depth: 1.5, dir: -1, lean: .3 })], dn = [[0, -9], [-14, -10], ...curve([[-14, -10], [-14, -10], [-30, -17], [-44, -33], [-50, -38]]).slice(1, -1), ...toothed([[-294, -46], [-50, -37]], { pitch: 4, depth: 2.6, dir: 1, lean: .06 }).reverse()];
  const s = jsaw(up, dn, { HL: 290, r: 15.5, wrap: 80, tang: 110 }); return { pieces: { blade: P(s.b, 'steel'), handle: s.handle, wrap: s.wrap }, d: [130, 0, 0] };
}, [.42, .42]);
J('dozuki', () => { // the back is folded over the top edge
  const up = [[0, 6], [-10, 8], [-262, 8], [-262, 6]], dn = [[0, -6], [-14, -9], ...curve([[-14, -9], [-14, -9], [-24, -20], [-30, -46], [-30, -50]]).slice(1, -1), ...toothed([[-262, -52], [-30, -50]], { pitch: 1.35, depth: .9, dir: 1, lean: .3 }).reverse()];
  const s = jsaw(up, dn, { HL: 270, r: 14, th: .5, wrap: 90, tang: 100, hx: 6 }), back = D(prismX([[-3, -1.6], [-3, 1.6], [9.4, 1.8], [10.6, .8], [10.6, -.8], [9.4, -1.8]], -264, 1), box(-900, 90, -9, 8.05, -.3, .3));
  return { pieces: { blade: P(s.b, 'steel'), back: P(back, 'dark'), handle: s.handle, wrap: s.wrap }, d: [115, 0, 0] };
});
J('kataba', () => {
  const up = [[0, 8], [-16, 10], [-40, 15], [-300, 27], [-303, 24]], dn = [[0, -8], [-16, -10], ...curve([[-16, -10], [-16, -10], [-28, -17], [-38, -31], [-44, -35.5]]).slice(1, -1), ...toothed([[-303, -44], [-44, -35]], { pitch: 2.3, depth: 1.7, dir: 1, lean: .28 }).reverse()];
  const s = jsaw(up, dn, { HL: 300, r: 15, wrap: 84, tang: 110 }); return { pieces: { blade: P(s.b, 'steel'), handle: s.handle, wrap: s.wrap }, d: [130, 0, 0] };
});
J('mawashibiki', () => { // thick back, narrow point
  const up = [[0, 7], [-20, 9], [-34, 10], [-240, 1.5], [-246, -2]], dn = [[0, -7], [-20, -8], [-30, -12], [-40, -15.5], ...toothed([[-246, -7], [-40, -15]], { pitch: 2.9, depth: 1.8, dir: 1, lean: .1 }).reverse()];
  const s = jsaw(up, dn, { HL: 190, r: 14.5, th: 1.6, wrap: 46, tang: 84, wood: 'soft' }), thin = [1, -1].map(k => hull([[-20, -30, k * .5], [-300, -30, k * .5], [-300, 2, k * .81], [-20, 8, k * .81], [-20, -30, k * 9], [-300, -30, k * 9], [-300, 2, k * 9], [-20, 8, k * 9]]));
  return { pieces: { blade: P(D(s.b, ...thin), 'steel'), handle: s.handle, wrap: s.wrap }, d: [105, 0, 0] };
});
J('anahiki', () => { // broad, with a bulging row of teeth and a round nose; the handle dips towards the hand
  const edge = curve([[-392, 4], [-392, 4], [-388, -32], [-362, -62], [-300, -78], [-210, -80], [-120, -68], [-58, -50], [-58, -50]], 8), up = [[0, 11], [-26, 13], [-60, 21], [-150, 36], [-260, 44], [-340, 42], [-378, 26], [-392, 6]], dn = [[0, -11], [-26, -13], ...curve([[-26, -13], [-26, -13], [-42, -23], [-54, -42], [-58, -50]]).slice(1, -1), ...toothed(edge.slice(9), { pitch: 7.5, depth: 5, dir: 1, lean: .22 }).reverse()];
  const s = jsaw([...up.slice(0, 1), ...curve(up.slice(1), 5)], [...dn, [-390, -14]], { HL: 340, r: 18, th: 1.4, wrap: 70, tang: 130 }); return { pieces: { blade: P(s.b, 'steel'), handle: s.handle, wrap: s.wrap }, d: [150, 0, 0] };
}, [.42, .3]);
J('maebiki-oga', () => { // built along the handle; the blade hangs from it at an angle
  const q = 34, c = cos(rad(q)), si = sin(rad(q)), T = ([x, y]) => [x * c + y * si, -x * si + y * c]; // turns the level drawing into the line of the handle
  const lev = p => p.map(T), low = lev(toothed([[-700, -400], [-62, -392]], { pitch: 26, depth: 15, dir: 1, lean: .02, shape: [[.55, .55], [.97, 1]] }));
  const back = lev(curve([[-22, -4], [-22, -4], [-60, -22], [-110, -44], [-200, -58], [-380, -66], [-560, -84], [-680, -122], [-722, -170], [-728, -240], [-716, -330], [-700, -392], [-700, -392]], 5)), front = lev(curve([[-10, -26], [-10, -26], [-30, -52], [-48, -96], [-56, -190], [-60, -300], [-62, -392], [-62, -392]], 5));
  const s = jsaw([[0, 13], ...back], [[0, -13], ...front, ...low.reverse()], { HL: 330, r: 21, th: 2, wrap: 0.0001, tang: 150, hx: 6 }), lay = m => m.rotate([0, 0, q]);
  return { pieces: { blade: P(lay(s.b), 'dark'), handle: P(lay(s.handle.solid), 'oak') }, d: [170 * c, 170 * si, 0] };
}, [.4, .24]);
M['kugihiki'] = () => {
  const e = { pitch: 1.5, depth: 1 }, up = [[0, 6], [-12, 7], ...curve([[-12, 7], [-12, 7], [-30, 10], [-44, 16], [-44, 16]]).slice(1, -1), ...toothed([[-44, 15], [-150, 18]], { ...e, dir: -1, lean: .3 }), [-158, 12]], dn = [[0, -6], [-12, -7], ...curve([[-12, -7], [-12, -7], [-30, -10], [-44, -16], [-44, -16]]).slice(1, -1), ...toothed([[-150, -18], [-44, -15]], { ...e, dir: 1, lean: .3 }).reverse(), [-158, -12]];
  const s = jsaw(up, dn, { HL: 230, r: 12.5, th: .5, wrap: 66, tang: 80 }), lay = m => m.rotate([-90, 0, 0]).translate([0, .35, 0]), pc = { blade: { ...s, solid: lay(s.b) }, handle: s.handle, wrap: s.wrap };
  return trim({ blade: P(lay(s.b), 'steel'), handle: P(lay(s.handle.solid), 'soft'), wrap: P(lay(s.wrap.solid), 'cord') }, { x: -98, z: -30, go: -24, s: 22 });
};
M['azebiki'] = () => { // starts a groove in the middle of a board, along a strip of wood
  const Rr = 92, half = 30, L = 46, al = Math.asin(L / Rr) * 180 / PI, x0 = -118, e = { pitch: 3, depth: 1.9 }, lo = arc(x0, Rr - half, Rr - 1.9, 270 - al, 270 + al, 20), hi = arc(x0, -Rr + half, Rr - 1.9, 90 - al, 90 + al, 20);
  const up = [[0, 6], [-20, 6.5], [-56, 6], ...toothed(hi, { ...e, pitch: 2, dir: -1, lean: .3 })], dn = [[0, -6], [-20, -6.5], [-56, -6], ...toothed(lo, { ...e, dir: 1, lean: .06 }).reverse()];
  const s = jsaw(up, dn, { HL: 280, r: 14.5, th: .9, wrap: 74, tang: 100 }), dip = 9, tip = 10, lay = m => m.translate([-x0, 0, 0]).rotate([0, 0, tip]).translate([(Rr - half) * sin(rad(tip)), Rr + .1 - (Rr - half) * cos(rad(tip)), 0]), S = 36;
  const slot = U(...[0, -22].map(z => hull([-S, S].map(x => cylZ(Rr + .6, z - .75, z + .75, x + 0, Rr + .1 - dip, 160))).intersect(box(-S - 60, S + 60, -14, 9, -99, 99))));
  const board = D(cbox(-130, 110, -22, 0, -75, 60, 1), slot), strip = cbox(-130, 110, .05, 13, .75, 26, 1);
  return { slide: 'start a groove', view: [.5, .42], pieces: { board: P(board, 'soft'), strip: P(strip, 'beech'), blade: P(lay(s.b), 'steel'), handle: P(lay(s.handle.solid), 'soft'), wrap: P(lay(s.wrap.solid), 'cord') }, loose: ['strip'], steps: [{ path: [['blade handle wrap', [0, 0, 0], [0, 0, 1], u => ({ d: [S * .95 * sin(u * PI * 8), -dip * u, 0] })]] }] };
};
M['oga'] = () => { // blade fixed in the foot of both posts, cord at the other side
  const a = 860, ta = 40, w = 58, th = 1.8, Y = 270, yc = 525, arm = [[-26, -120], [0, -134], [24, -120], [28, -40], [30, 40], [26, 140], [32, 250], [32, 292], [24, 380], [22, 470], [30, 506], [31, 515], [23.5, 519], [22, 532], [19, 566], [3, 582], [-12, 570], [-18, 520], [-20, 400], [-32, 292], [-32, 250], [-26, 140], [-30, 40], [-28, -40]];
  const bl = [...toothed([[-a + 46, -w / 2 + 11], [a - 46, -w / 2 + 11]], { pitch: 26, depth: 11, dir: 0, shape: [[.5, 1]] }), [a - 38, -12], [a + 14, -12], [a + 14, 12], [a - 38, 12], [a - 46, w / 2], [-a + 46, w / 2], [-a + 38, 12], [-a - 14, 12], [-a - 14, -12], [-a + 38, -12]];
  const A = D(pillow(spline(arm, 4, true), ta, 9, { k: 3 }), box(-99, 15, -12.5, 12.5, -th / 2 - .15, th / 2 + .15), cylZ(5.3, -99, 99, 0, 0, 20), box(-60, 6, Y - 18.3, Y + 18.3, -8.3, 8.3));
  const st = U(loft([[-1, 1], [-.92, 1], [0, .8], [.92, 1], [1, 1]].map(([u, k]) => roundRect(-27 * k, 27 * k, -16 * k, 16 * k, 6, 3).map(([y, z]) => [u * (a - 33), Y + y, z]))), box(-a - 5, a + 5, Y - 18, Y + 18, -8, 8));
  const zf = 16 * .8 + 6, f = Y - 5, stick = hull([rbox(-10, 10, 0, 90, -4.5, 4.5, 4), rbox(-9, 9, 0, 330, -4.5, 4.5, 4)]).rotate([-Math.atan2(zf, yc - f) * 180 / PI, 0, 0]).translate([0, f, zf]);
  const cord = D(cordLoop({ xa: a + 25, y: yc, h: ta / 2, r: 5.5, n: 7, wi: 60, gap: 5 }), hull([stick.translate([.3, 0, 0]), stick.translate([-.3, 0, 0]), stick.translate([0, 0, .3]), stick.translate([0, 0, -.3])]));
  const riv = k => cylZ(5, -ta / 2 - 3, ta / 2 + 3, k * a, 0, 20), hol = k => cylZ(5.3, -9, 9, k * a, 0, 20);
  return { slide: 'take apart', view: [.42, .3], pieces: { beam: P(st, 'soft'), armL: P(A.mirror([1, 0, 0]).translate([-a, 0, 0]), 'oak', 'y'), armR: P(A.translate([a, 0, 0]), 'oak', 'y'), blade: P(D(sheet(bl, th), hol(1), hol(-1)), 'dark'), rivets: { ...P(U(riv(1), riv(-1)), 'iron'), many: true }, cord: P(cord, 'cord'), stick: P(stick, 'oak', 'y') }, steps: [['cord stick', [0, 150, 0]], { move: [['rivets', [0, 0, 130]]], share: .5 }, { move: [['armR', [130, 0, 0]], ['armL', [-130, 0, 0]]] }, { move: [['blade', [0, -110, 0]]], share: .5 }] };
};

/* ---------- saws for logs ---------- */
// Four cutters and a raker with two points. Between them deep round gullets.
const LANCE = [[.03, -.35], [.07, 1], [.13, .1], [.17, .1], [.23, 1], [.27, -.35], [.33, -.35], [.37, 1], [.43, .1], [.47, .1], [.53, 1], [.57, -.35], [.63, -.55], [.68, -.45], [.71, .88], [.735, .6], [.795, .6], [.82, .88], [.85, -.45], [.9, -.55]].map(([u, h]) => [u, (h + .55) / 1.55]);
const upright = (L, r) => turn(spline([[r * .8, 0], [r * .8, 0], [r * 1.05, L * .08], [r * .82, L * .3], [r, L * .62], [r * 1.12, L * .86], [r * .7, L * .98], [r * .3, L]], 4), 28);
M['two-man-crosscut-saw'] = () => {
  const a = 760, sag = 60, Rr = (a * a + sag * sag) / 2 / sag, al = Math.asin((a - 30) / Rr) * 180 / PI, D0 = 24, low = arc(0, Rr, Rr - D0, 270 - al, 270 + al, 40), th = 2, ye = 118, bl = [...toothed(low, { pitch: 82, depth: D0, shape: LANCE }), [a, 74], [a, ye], [a - 40, ye + 12], ...spline([[a - 40, ye + 12], [a * .5, 142], [0, 150], [-a * .5, 142], [-a + 40, ye + 12]], 6), [-a, ye], [-a, 74]];
  const xh = a - 24, H = k => { const g = upright(250, 19).translate([k * xh, ye + 32, 0]), rodd = U(cylY(4.5, -1, 300, 16).translate([k * xh, ye - 10, 0]), box(k * xh - 9, k * xh + 9, 64, ye + 20, -7, 7), cylY(13, ye + 24, ye + 31.9, 24).translate([k * xh, 0, 0]), cylY(9, ye + 12, ye + 25, 20).translate([k * xh, 0, 0]));
    return { g: P(D(g, cylY(4.8, 0, 600, 16).translate([k * xh, 0, 0])), 'ash', 'y'), i: P(D(U(rodd, cylY(9, ye + 32 + 250.2, ye + 290, 20).translate([k * xh, 0, 0])), box(k * xh - 99, k * xh + 99, 0, ye + 11.4 + 3, -th / 2 - .1, th / 2 + .1)), 'iron') }; };
  const A = H(-1), B = H(1), r = 175, g = log(r, -r + 8, -260, 260, -r * 1.5, 4.5), saw = 'blade gripL ironL gripR ironR';
  return { slide: 'saw a log', view: [.5, .3], pieces: { log: g.wood, bark: g.bark, blade: P(sheet(bl, th), 'steel'), gripL: A.g, ironL: A.i, gripR: B.g, ironR: B.i }, steps: [{ path: [[saw, [0, 0, 0], [0, 0, 1], u => ({ d: [330 * sin(u * PI * 6), -r * 1.3 * u, 0] })]] }] };
};
M['one-man-crosscut-saw'] = () => {
  const L = 1060, k = 1.12, H = 172, th = 2.2, t = 26, x1 = 28, x0 = x1 - L, dp = 17, up = H, bl = [...toothed([[x0, dp], [x1 - 8, dp]], { pitch: 62, depth: dp, shape: LANCE }), [x1, dp + 4], [8 * k, up - 98 * k], [-14 * k, up - 50 * k], [-15 * k, up], [-90, up], ...spline([[-90, up], [-300, up - 14], [-620, up - 52], [x0 + 60, 92], [x0 + 14, 86]], 5).slice(1), [x0, 70]];
  const yTop = x => { let y = 0; for (let i = 0; i + 1 < bl.length; i++) { const [p, q] = [bl[i], bl[i + 1]]; if (q[0] < p[0] && x <= p[0] && x >= q[0]) y = max(y, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])); } return y; };
  const n = nuts([[-47, -9, 7.5], [-38, -36, 7.5], [-19, -80, 7.5]].map(([x, y, r]) => [x * k, up + y * k, r]), t), slot = prismZ([[-1900, -60], [x1 + .4, -60], [x1 + .4, dp + 4], [8 * k + .4, up - 98 * k], [-14 * k + .4, up - 50 * k], [-15 * k + .4, up + .4], [-1900, up + .4]], -th / 2 - .15, th / 2 + .15);
  // the extra handle: a fork over the back of the blade, held by a pin
  const X = -150, X2 = x0 + 62, y0 = yTop(X), y2 = yTop(X2), hh = 26, hole = (x, y) => cylZ(4.2, -9, 9, x, y - hh, 20), fork = D(box(X - 13, X + 13, y0 - 42, y0 + 12, -8, 8), box(X - 99, X + 99, 0, y0 + 2.2, -th / 2 - .15, th / 2 + .15), cylZ(4.2, -99, 99, X, y0 - hh, 20)), top = y0 + 12;
  const iron = U(fork, cylY(15, top - .1, top + 5, 28).translate([X, 0, 0]), cylY(4.5, top, top + 140, 16).translate([X, 0, 0])), g = D(upright(128, 17).translate([X, top + 5.1, 0]), cylY(4.8, top - 1, top + 141, 16).translate([X, 0, 0])), pin = U(cylZ(4, -12, 12, X, y0 - hh, 20), cylZ(8, 8.1, 13, X, y0 - hh, 24)), dx = X2 - X, dy = y2 - y0, m = 'iron grip';
  return { slide: 'move the extra handle', view: [.42, .24], pieces: { blade: P(D(sheet(bl, th), n.steel, hole(X, y0), hole(X2, y2)), 'steel'), handle: P(D(closed({ k, dy: up, t }), n.wood, slot), 'beech', 'y'), bolts: { ...P(n.bolts, 'steel'), many: true }, nuts: { ...P(n.nuts, 'steel'), many: true }, iron: P(iron, 'iron'), grip: P(g, 'beech', 'y'), pin: P(pin, 'steel') },
    steps: [{ move: [['pin', [0, 0, 50]]], share: .4 }, { move: [[m + ' pin', [0, 75, 0]]], share: .5 }, { move: [[m + ' pin', [dx, 0, 0]]], share: 1.4 }, { move: [[m + ' pin', [0, dy - 75, 0]]], share: .7 }, { move: [['pin', [0, 0, -50]]], share: .4 }] };
};
M['green-wood-bow-saw'] = () => {
  const a = 370, w = 24, th = .9, R0 = 11, pat = [[.09, 1], [.18, 0], [.27, 1], [.36, 0], [.45, 1], [.54, 0], [.63, 1], [.72, 0], [.77, .85], [.81, .6], [.85, .6], [.89, .85], [.94, 0]];
  const bl = [...toothed([[-a + 20, -5], [a - 20, -5]], { pitch: 44, depth: 7, shape: pat }), [a + 6, -5], [a + 6, 12], [-a - 6, 12], [-a - 6, -5]];
  const bow = sweep(circle(R0, 18), spline([[a, -14, 0], [a, -14, 0], [a + 3, 40, 0], [a - 4, 100, 0], [a - 44, 158, 0], [a - 120, 184, 0], [60, 196, 0], [-150, 178, 0], [-300, 128, 0], [-a + 12, 74, 0], [-a - 2, 30, 0], [-a, -14, 0], [-a, -14, 0]], 6));
  const y = 4, pins = [1, -1].map(k => cylZ(3, -R0 - 2.5, R0 + 2.5, k * a, y, 18)), slit = box(-a - 40, a + 40, -40, 13, -th / 2 - .15, th / 2 + .15), hl = [1, -1].map(k => cylZ(3.25, -40, 40, k * a, y, 18)), r = 62, g = log(r, -r - 13, -170, 170, -r * 2 - 1, 2.6);
  return { slide: 'saw a branch', view: [.5, .28], pieces: { log: g.wood, bark: g.bark, bow: P(D(bow, slit, ...hl), 'paint'), blade: P(D(sheet(bl, th), ...hl), 'steel'), pins: { ...P(U(...pins), 'steel'), many: true } }, loose: ['bow'], steps: [{ path: [['bow blade pins', [0, 0, 0], [0, 0, 1], u => ({ d: [200 * sin(u * PI * 8), -96 * u, 0] })]] }] };
};
M['pit-saw'] = () => { // built upright: teeth to -x, the tiller on top
  const L = 1750, y1 = 1960, y0 = y1 - L, th = 2.6, wt = 235, wb = 105, dp = 17, bl = [...toothed([[-dp, y0 + 40], [0, y1 - 60]].reverse().map(([x, y]) => [x === 0 ? -wt + dp + 118 : -wb + dp + 118, y]), { pitch: 25, depth: dp, dir: 1, lean: .02, shape: [[.5, .5], [.97, 1]] }), [118 - wb + dp, y0], [118, y0], [118, y1 - 8], [100, y1], [-10, y1], [-wt + 118 + dp + 20, y1 - 40]];
  const sx = 48, irn = D(U(box(sx - 26, sx + 26, y1 - 95, y1 + 26, -8, 8), rod([sx, y1 + 20, 0], [sx, y1 + 250, 0], 11, 24)), box(-400, 400, 0, y1 + .3, -th / 2 - .15, th / 2 + .15), ...[-70, -30].map(q => cylZ(5.3, -40, 40, sx, y1 + q, 18))), riv = U(...[-70, -30].map(q => cylZ(5, -11, 11, sx, y1 + q, 18)));
  const bar = D(turn(spline([[14, -210], [14, -210], [20, -190], [17, -110], [21, -30], [21, 30], [17, 110], [20, 190], [14, 210], [14, 210]], 5), 32).rotate([90, 0, 0]).translate([sx, y1 + 222, 0]), rod([sx, y1, 0], [sx, y1 + 300, 0], 11.3, 24));
  const yb = y0 + 130, cx = 66, box1 = D(U(cbox(cx - 76, cx + 86, yb - 38, yb + 38, -36, 36, 5), turn(spline([[15, -205], [15, -205], [20, -185], [17, -110], [20, -30], [20, 30], [17, 110], [20, 185], [15, 205], [15, 205]], 5), 28).rotate([90, 0, 0]).translate([cx + 4, yb, 0])), box(-10, 119, -900, 9000, -th / 2 - .25, th / 2 + .25), prismZ([[118.4, yb - 99], [118.4, yb + 99], [138.3, yb + 99], [130.3, yb - 99]], -7, 7), box(-40, 19, yb - 99, yb + 99, -th / 2 - .25, th / 2 + .25));
  const wedge = prismZ([[118.5, yb - 60], [118.5, yb + 62], [136.4, yb + 62], [131.6, yb - 60]], -6.8, 6.8);
  const by = 860, bh = 240, beam = D(cbox(-420, 620, by, by + bh, -125, 125, 4), box(-110, 900, by - 9, by + bh + 9, -2, 2)); // the cut comes from the right end
  const tre = x => U(cbox(x - 35, x + 35, by - 72, by - .05, -330, 330, 4), ...[1, -1].flatMap(q => [1, -1].map(v => rod([x + q * 20, by - 40, v * 250], [x + q * 130, 0, v * 330], 24, 14)))), all = 'blade iron rivets tiller lower wedge';
  return { slide: 'saw, then take off the box', view: [.6, .3], pieces: { beam: P(beam, 'green'), trestles: { ...P(U(tre(-300), tre(480)), 'green', 'z'), many: true }, blade: P(D(sheet(bl, th), ...[-70, -30].map(q => cylZ(5.3, -40, 40, sx, y1 + q, 18))), 'dark'), iron: P(irn, 'iron'), rivets: { ...P(riv, 'iron'), many: true }, tiller: P(bar, 'ash', 'z'), lower: P(box1, 'ash', 'z'), wedge: P(wedge, 'ash', 'y') },
    steps: [{ path: [[all, [0, 0, 0], [0, 0, 1], u => ({ d: [0, 190 * sin(u * PI * 8), 0] })]], share: 2 }, { move: [['wedge', [0, 120, 0]]], share: .5 }, { move: [['lower', [0, -190, 0]]], share: .6 }] };
};
