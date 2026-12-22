// American Arts and Crafts joints. Same rules as japanese.mjs: `env` is what the closed joint fills, `steps` run from closed to open.
// Units are millimetres; many sizes are inches turned into millimetres. `gap` counts the planned empty space, and `note` says what it is.
import { box, prismX, prismY, prismZ, hull, cylY, cylZ, Manifold, U, D, I, P } from './solid.mjs';
const J = {};
const add = (id, o) => { J[id] = { gap: 0, view: [-0.55, 0.35], ...o }; };
const oak = (s, grain, ray, o = {}) => P(s, grain, { wood: 'whiteoak', ray, ...o });
const mah = (s, grain, ray, o = {}) => P(s, grain, { wood: 'mahogany', ray, ...o });
const ebony = (s, grain) => P(s, grain, { wood: 'ebony' });
const iron = s => P(s, 'x', { wood: 'iron' });
const cylX = (r, x0, x1, y, z, n = 32) => Manifold.cylinder(x1 - x0, r, r, n).rotate([0, 90, 0]).translate([x0, y, z]);
// a tenon end that stands proud, with its four edges bevelled: from x0 (at the face) out to x1
const proud = (x0, x1, h, w, c) => hull([[x0, 0], [x1 - Math.sign(x1 - x0) * c, 0], [x1, c]].flatMap(([x, k]) => [-1, 1].flatMap(a => [-1, 1].map(b => [x, a * (h - k), b * (w - k)]))));

/* ---------- through tenons ---------- */
{ // tenon and key. The mortise is 1/8 in. wide of the tenon on each side (Windsor), and the key slot starts just inside the outer face
  const keyed = (id, t, half, centres, tw, view) => {
    const s = .1455, side = box(-t, 0, -160, 160, -half, half), outer = y => -t - 15 - s * (y + 14), tip = -t - 44;
    const out = U(...centres.map(c => box(tip, 1, -14, 14, c - tw, c + tw)));
    const key = c => prismZ([[-t, -44], [-t, 50], [outer(50), 50], [outer(-44), -44]], c - 9, c + 9), keys = centres.map(key);
    const slot = centres.map(c => prismZ([[-t + 1, -15], [-t + 1, 15], [outer(15), 15], [outer(-15), -15]], c - 9, c + 9));
    const mort = U(...centres.map(c => box(-t - 1, 1, -14, 14, c - tw - 3, c + tw + 3)));
    const board = box(0, 250, -14, 14, -half + 5, half - 5), ks = Object.fromEntries(keys.map((k, i) => ['k' + (i + 1), oak(k, 'y', 'x')]));
    add(id, { env: U(side, board, out, ...keys), gap: centres.length * (6 * 28 * t + 28 * 18), note: 'room beside each tenon so that the board can swell and shrink', view,
      pieces: { A: oak(D(side, mort), 'y', 'z'), B: oak(D(U(board, out), ...slot), 'x', 'z'), ...ks },
      steps: [[Object.keys(ks).join(' '), [0, 100, 0]], [Object.keys(ks).join(' '), [-26, 0, 0]], ['B', [130, 0, 0]]] });
  };
  keyed('keyed-tenon', 28, 52, [0], 30, [-0.7, 0.3]);
  keyed('keyed-shelf', 22, 125, [-66, 66], 26, [-0.75, 0.36]);
}
{ // desk side with one lying and two standing tenons, all cut flush
  const side = box(-22, 0, -190, 130, -110, 110);
  const top = U(box(0, 200, 60, 82, -105, 105), box(-22, 1, 64, 78, -60, 60)), low = U(box(0, 200, -130, -20, -11, 11), box(-22, 1, -122, -88, -7, 7), box(-22, 1, -62, -28, -7, 7));
  add('flush-tenon', { env: U(side, top, low), view: [-0.75, 0.3], pieces: { A: oak(D(side, top, low), 'y', 'z'), B: oak(top, 'x', 'z'), C: oak(low, 'x', 'y') }, steps: [['B C', [95, 0, 0]]] });
}
{
  const post = box(-44, 0, -160, 160, -22, 22), rail = U(box(0, 230, -50, 50, -12, 12), box(-44, 1, -40, 40, -7, 7), proud(-44, -51, 40, 7, 4));
  const pin = cylZ(4.8, -22, 22, -22, 0);
  add('pinned-through-tenon', { env: U(post, rail), view: [-0.95, 0.28], pieces: { A: oak(D(post, rail, pin), 'y', 'x'), B: oak(D(rail, pin), 'x', 'y'), k: oak(pin, 'z', 'x') }, steps: [['k', [0, 0, 80]], ['B', [120, 0, 0]]] });
}
{ // magazine stand: two tenons side by side, pinned from the front edge and from the back edge
  const side = box(-19, 0, -150, 150, -130, 130), shelf = U(box(0, 220, -11, 11, -126, 126), ...[-1, 1].flatMap(q => [box(-19, 1, -7, 7, q * 70 - 27, q * 70 + 27), proud(-19, -24, 7, 27, 3).translate([0, 0, q * 70])]));
  const p1 = cylZ(3.2, 62, 130, -9.5, 0), p2 = cylZ(3.2, -130, -62, -9.5, 0);
  add('twin-through-tenon', { env: U(side, shelf), view: [-0.75, 0.34], pieces: { A: oak(D(side, shelf, p1, p2), 'y', 'z'), B: oak(D(shelf, p1, p2), 'x', 'z'), p1: oak(p1, 'z', 'x'), p2: oak(p2, 'z', 'x') },
    steps: [['p1', [0, 0, 85], null, ['p2', [0, 0, -85]]], ['B', [90, 0, 0]]] });
}
{ // leg through a table top, split and wedged, then cut flush. Flex 1 = spread, 0 = straight
  const H = 24, k = .085, s = .6, a = 16, top = box(-125, 125, 0, H, -95, 95), leg = U(box(-21, 21, -210, 0, -21, 21), box(-a, a, -1, H, -13, 13));
  const straight = D(leg, box(-s, s, 0, H + 1, -14, 14));
  const warp = (p, f) => { if (p[1] > 1e-6 && Math.abs(p[0]) > s / 2) p[0] += Math.sign(p[0]) * k * p[1] * f; };
  const wedge = prismZ([[-s, 0], [s, 0], [s + k * H, H], [-s - k * H, H]], -13, 13), w = a + k * H;
  const mort = prismZ([[-a, -1], [a, -1], [a, 0], [w, H], [w, H + 1], [-w, H + 1], [-w, H], [-a, 0]], -13, 13);
  add('wedged-tenon', { env: U(top, box(-21, 21, -210, 0, -21, 21)), view: [-0.5, 0.5], pieces: { A: oak(D(top, mort), 'x', 'z'), B: oak(straight, 'y', 'x', { warp }), w: oak(wedge, 'y', 'z') },
    steps: [['w', [0, H, 0], { B: [1, 0] }], ['w', [0, 45, 0]], ['B', [0, -85, 0]]] });
}
{ // post through the arm of a chair, pinned from the edge of the arm
  const arm = box(-85, 240, 0, 28, -62, 62), post = U(box(-23, 23, -200, 0, -23, 23), box(-15, 15, -1, 28, -15, 15), proud(28, 34, 15, 15, 4).rotate([0, 0, 90]));
  const pin = cylZ(3.2, -10, 62, 0, 14);
  add('arm-over-post', { env: U(arm, post), view: [-0.6, 0.42], pieces: { A: oak(D(post, pin), 'y', 'x'), B: oak(D(arm, post, pin), 'x', 'z'), k: oak(pin, 'z', 'x') }, steps: [['k', [0, 0, 100]], ['B', [0, 85, 0]]] });
}

/* ---------- hidden tenons, and one for show ---------- */
{
  const post = box(-42, 0, -160, 160, -21, 21), rail = box(0, 220, -48, 48, -11, 11), ten = box(-30, 1, -38, 38, -5, 5), pin = cylZ(4.8, -11, 21, -16, 0);
  add('pinned-blind-tenon', { env: U(post, rail), view: [0.5, 0.3], pieces: { A: oak(D(post, ten, pin), 'y', 'x'), B: oak(D(U(rail, ten), pin), 'x', 'y'), k: oak(pin, 'z', 'x') }, steps: [['k', [0, 0, 70]], ['B', [85, 0, 0]]] });
  const cap = proud(-42, -49, 38, 7, 4);
  add('applied-tenon-end', { env: U(post, rail, cap), view: [-0.95, 0.28], free: true, pieces: { A: oak(D(post, ten), 'y', 'x'), B: oak(U(rail, ten), 'x', 'y'), c: oak(cap, 'x', 'y') }, steps: [['c', [-55, 0, 0]], ['B', [85, 0, 0]]] });
  const ds = [-32, 0, 32].map(y => cylX(4.8, -26, 26, y, 0)), dk = Object.fromEntries(ds.map((d, i) => ['d' + (i + 1), oak(d, 'x', 'y')]));
  add('doweled-rail', { env: U(post, rail), view: [0.5, 0.3], pieces: { A: oak(D(post, ...ds), 'y', 'x'), B: oak(D(rail, ...ds), 'x', 'y'), ...dk }, steps: [['d1 d2 d3', [50, 0, 0], null, ['B', [100, 0, 0]]]] });
  // Greene and Greene: the whole end of the rail is let in; the tenon behind it fits loosely
  const mr = U(rail, box(-5, 1, -48, 48, -11, 11)), mt = box(-28, 1, -34, 34, -5, 5), loose = box(-30, 1, -35.5, 35.5, -6, 6);
  add('housed-tenon', { env: U(post, rail), gap: 71 * 12 * 25 - 68 * 10 * 23, note: 'the inner mortise is rough and loose, as X-rays showed', view: [0.5, 0.3],
    pieces: { A: mah(D(post, mr, loose), 'y', 'x'), B: mah(U(mr, mt), 'x', 'y') }, steps: [['B', [85, 0, 0]]] });
  // screw through the tenon, hidden by a square ebony plug
  const sc = U(cylZ(4, 12, 15, -16, 0), cylZ(2, -15, 13, -16, 0, 20)), plug = U(box(-20.5, -11.5, -4.5, 4.5, 15, 21), hull([[21, 0], [22.6, 1.4]].flatMap(([z, c]) => [-1, 1].flatMap(a => [-1, 1].map(b => [-16 + a * (4.5 - c), b * (4.5 - c), z])))));
  const well = box(-20.5, -11.5, -4.5, 4.5, 12, 21);
  add('ebony-plug', { env: U(post, rail, plug), gap: 81 * 3 - 150, note: 'the corners round the screw head', view: [0.5, 0.3],
    pieces: { A: mah(D(post, ten, sc, well), 'y', 'x'), B: mah(D(U(rail, ten), sc), 'x', 'y'), s: iron(sc), p: ebony(plug, 'z') }, steps: [['p', [0, 0, 105]], ['s', [0, 0, 55]], ['B', [85, 0, 0]]] });
}
{ // Rohlfs: slender parts held by a screw, with a faceted plug standing out
  const h = 13, leg = box(-26, 0, -150, 150, -h, h), rail = box(0, 210, -22, 22, -10, 10);
  const sc = U(cylX(4.4, -15, -12, 0, 0), cylX(2.2, -13, 34, 0, 0, 20));
  const plug = U(cylX(5.5, -26, -15, 0, 0, 8), hull([...Array(8)].flatMap((_, i) => { const a = i * Math.PI / 4; return [[-26, 7 * Math.cos(a), 7 * Math.sin(a)], [-29, 7 * Math.cos(a), 7 * Math.sin(a)], [-34, 0, 0]]; })));
  const well = cylX(5.5, -26, -12, 0, 0, 8);
  add('plugged-screw', { env: U(leg, rail, plug), gap: 80, note: 'the space round the screw head', view: [-0.95, 0.28],
    pieces: { A: oak(D(leg, sc, well), 'y', 'z'), B: oak(D(rail, sc), 'x', 'y'), s: iron(sc), p: oak(plug, 'x', 'y') }, steps: [['p', [-125, 0, 0]], ['s', [-72, 0, 0]], ['B', [45, 0, 0]]] });
}

/* ---------- posts with figure on every side ---------- */
{ // four boards with rabbeted mitres round a core. The line between two boards runs from the outer to the inner corner, with a step in it
  const a = 36, b = 22, L = [0, 250], turn = (p, n) => p.map(([x, z]) => { for (let i = 0; i < n; i++) [x, z] = [-z, x]; return [x, z]; });
  const line = [[a, a], [31.5, 31.5], [31.5, 26.5], [26.5, 26.5], [b, b]]; // where +x meets +z
  const px = [...turn(line, 3), ...[...line].reverse()]; // from the -z corner to the +z corner
  const q = [0, 1, 2, 3].map(n => prismY(turn(px, n), ...L)), core = box(-b, b, ...L, -b, b);
  add('quadralinear-post', { env: box(-a, a, ...L, -a, a), view: [-0.6, 0.55],
    pieces: { C: oak(core, 'y', 'x'), E: oak(q[0], 'y', 'z'), S: oak(q[1], 'y', 'x'), W: oak(q[2], 'y', 'z'), N: oak(q[3], 'y', 'x') },
    steps: [['E', [50, 0, 0], null, ['S', [0, 0, 50]], ['W', [-50, 0, 0]], ['N', [0, 0, -50]]]] });
  const v = 3;
  add('veneered-post', { env: box(-a, a, ...L, -a, a), view: [-0.6, 0.55], free: true,
    pieces: { A: oak(box(-a, 0, ...L, -a + v, a - v), 'y', 'z'), B: oak(box(0, a, ...L, -a + v, a - v), 'y', 'z'), v1: oak(box(-a, a, ...L, a - v, a), 'y', 'x'), v2: oak(box(-a, a, ...L, -a, -a + v), 'y', 'x') },
    steps: [['v1', [0, 0, 50], null, ['v2', [0, 0, -50]]], ['A', [-24, 0, 0], null, ['B', [24, 0, 0]]]] });
}

/* ---------- boards side by side ---------- */
{
  const X = 170, Y = 22, env = box(-X, X, 0, Y, -100, 100), back = box(-X, X, 0, Y, -100, 0), front = box(-X, X, 0, Y, 0, 100), view = [0.9, 0.42];
  const sp = box(-X, X, 8, 14, -13, 13);
  add('splined-top', { env, view, pieces: { A: oak(D(back, sp), 'x', 'z'), B: oak(D(front, sp), 'x', 'z'), k: oak(sp, 'x', 'z') }, steps: [['k', [0, 0, 45], null, ['B', [0, 0, 90]]]] });
  const B = U(front, box(-X, X, 8, 14, -5, 1));
  add('shallow-tongue', { env, view, pieces: { A: oak(D(back, B), 'x', 'z'), B: oak(B, 'x', 'z') }, steps: [['B', [0, 0, 60]]] });
  const bow = x => prismY([[x - 17, -34], [x - 7, 0], [x - 17, 34], [x + 17, 34], [x + 7, 0], [x + 17, -34]], 11, Y), c = [bow(-85), bow(85)];
  add('butterfly-key', { env, view: [0.6, 0.7], pieces: { A: oak(D(back, ...c), 'x', 'z'), B: oak(D(front, ...c), 'x', 'z'), c1: oak(c[0], 'z', 'x'), c2: oak(c[1], 'z', 'x') }, steps: [['c1 c2', [0, 60, 0]], ['B', [0, 0, 60]]] });
  // backs of cases: boards set edge to edge with their corners planed off, so that each joint is a V
  const w = 88, v = 5, bd = x => prismY([[x, 0], [x, 16 - v], [x + v, 16], [x + w - v, 16], [x + w, 16 - v], [x + w, 0]], -130, 130), bs = [bd(-1.5 * w), bd(-.5 * w), bd(.5 * w)];
  add('chamfered-boards', { env: U(...bs), view: [-0.4, 0.25], pieces: { A: oak(bs[1], 'y', 'x'), B: oak(bs[0], 'y', 'x'), C: oak(bs[2], 'y', 'x') }, steps: [['B', [-32, 0, 0], null, ['C', [32, 0, 0]]]] });
}
{ // Greene and Greene breadboard end: unglued tongue, screws in slots, ebony over the screws and at the two ends
  const top = box(-210, 0, 0, 22, -110, 110), end = box(0, 58, -1.5, 23.5, -114, 114), y = 11, zs = [-62, 62];
  const tongue = box(-1, 10, 8, 14, -94, 94), groove = box(-1, 10.5, 8, 14, -99, 99);
  const sc = zs.map(z => U(cylX(4.4, 34, 38, y, z), cylX(2.3, -32, 35, y, z, 20)));
  const slot = zs.map(z => U(box(0, 34, y - 2.6, y + 2.6, z - 6, z + 6), box(34, 38, y - 5, y + 5, z - 9, z + 9), box(38, 59, y - 5, y + 5, z - 5, z + 5)));
  const pl = zs.map(z => U(box(38, 58, y - 5, y + 5, z - 5, z + 5), hull([[58, 0], [60, 1.6]].flatMap(([x, c]) => [-1, 1].flatMap(a => [-1, 1].map(b => [x, y + a * (5 - c), z + b * (5 - c)]))))));
  const sp = [-1, 1].map(q => box(-34, 22, 7, 15, Math.min(q * 103, q * 116), Math.max(q * 103, q * 116))), bed = [-1, 1].map(q => box(-34, 22, 7, 15, Math.min(q * 100, q * 117), Math.max(q * 100, q * 117)));
  add('breadboard-end', { env: U(top, end, ...pl, ...sp), gap: 8300, note: 'the groove is longer than the tongue, the screw holes are slots, and the ebony strips have room behind them, so that the top can move', view: [0.62, 0.5],
    pieces: { A: mah(D(U(top, tongue), ...sc, ...bed), 'x', 'z'), B: mah(D(end, groove, ...slot, ...bed), 'z', 'x'), s1: iron(sc[0]), s2: iron(sc[1]), p1: ebony(pl[0], 'x'), p2: ebony(pl[1], 'x'), e1: ebony(sp[0], 'x'), e2: ebony(sp[1], 'x') },
    steps: [['p1 p2', [135, 0, 0]], ['s1 s2', [105, 0, 0]], ['e1', [0, 0, -45], null, ['e2', [0, 0, 45]]], ['A', [-60, 0, 0]]], free: true });
}

/* ---------- corners and drawers. The front stands across x and faces +z; the side runs back along -z ---------- */
{
  const h = 55, front = box(0, 200, -h, h, 0, 22), side = box(0, 13, -h, h, -180, 1), lap = 8, tz = 22 - lap;
  const tail = c => prismX([[c - 17, -1], [c - 17, 0], [c - 22, tz], [c + 22, tz], [c + 17, 0], [c + 17, -1]], 0, 13), S = U(box(0, 13, -h, h, -180, 0), tail(-26.5), tail(26.5));
  add('half-blind-dovetail', { env: U(front, box(0, 13, -h, h, -180, 0)), view: [-1.15, 0.36], pieces: { A: oak(D(front, S), 'x', 'y'), B: oak(S, 'z', 'y') }, steps: [['B', [-65, 0, 0]]] });
  // the Halls' drawer joint: a tongue on the front goes into a groove across the side, and the front covers it
  const S2 = D(box(0, 14, -h, h, -180, 12), box(8, 15, -h - 1, h + 1, 0, 6));
  add('swedish-joint', { env: U(front, box(0, 14, -h, h, -180, 0)), view: [-1.15, 0.5], pieces: { A: mah(D(front, S2), 'x', 'y'), B: mah(S2, 'z', 'y') }, steps: [['B', [-65, 0, 0]]] });
}
{ // Greene and Greene finger joint: fingers of unequal width, standing proud, with screws under ebony
  const H = 95, T = 22, e = 3, cut = [[-62, -30], [30, 62]], rest = [[-H, -62], [-30, 30], [62, H]];
  const ease = (a, b, c) => a.map((v, i) => [v, b[i], c[i]]);
  const A0 = U(box(T - .001, 200, -H, H, 0, T), ...cut.map(([a, b]) => hull([[-e, 1.5], [-e + 1.5, 0], [T, 0]].flatMap(([x, k]) => [[x, a + k, 0 + k], [x, a + k, T - k], [x, b - k, 0 + k], [x, b - k, T - k]]))));
  const B0 = U(box(0, T, -H, H, -180, .001), ...rest.map(([a, b]) => hull([[T + e, 1.5], [T + e - 1.5, 0], [0, 0]].flatMap(([z, k]) => [[k, a + k, z], [T - k, a + k, z], [k, b - k, z], [T - k, b - k, z]]))));
  const A1 = D(A0, B0), y = 46, zs = [-y, y].map(v => U(cylZ(4, 11, 14, 11, v), cylZ(2, -28, 12, 11, v, 20))), sx = U(cylX(4, 8, 11, 0, 11), cylX(2, 10, 50, 0, 11, 20));
  const pz = [-y, y].map(v => box(6.5, 15.5, v - 4.5, v + 4.5, 14, 23.4)), px = box(-1.4, 8, -4.5, 4.5, 6.5, 15.5);
  const wz = [-y, y].map(v => box(6.5, 15.5, v - 4.5, v + 4.5, 11, 30)), wx = box(-9, 11, -4.5, 4.5, 6.5, 15.5);
  add('greene-finger-joint', { env: U(A1, B0, ...pz, px), gap: 3 * (243 - 150), note: 'the corners round the screw heads', view: [-0.72, 0.36],
    pieces: { A: mah(D(A1, ...wz, ...zs, sx), 'x', 'y'), B: mah(D(B0, wx, ...zs, sx), 'z', 'y'), s1: iron(zs[0]), s2: iron(zs[1]), s3: iron(sx), p1: ebony(pz[0], 'z'), p2: ebony(pz[1], 'z'), p3: ebony(px, 'x') },
    steps: [['p1 p2', [0, 0, 105], null, ['p3', [-105, 0, 0]]], ['s1 s2', [0, 0, 60], null, ['s3', [-60, 0, 0]]], ['B', [0, 0, -75]]] });
}
{ // drawer on one guide in the middle: a strip under the drawer runs in a channel on the dust panel
  const base = D(U(box(-130, 130, 0, 10, -150, 150), box(-34, 34, 9, 26, -150, 150)), box(-15.5, 15.5, 13, 27, -151, 151)), strip = box(-15, 15, 14, 26, -150, 150), bottom = box(-118, 118, 26.5, 36, -150, 150);
  const dr = U(strip, box(-118, 118, 26, 36, -150, 150));
  add('center-guide', { env: U(box(-130, 130, 0, 10, -150, 150), box(-34, 34, 10, 26, -150, 150), box(-118, 118, 26, 36, -150, 150)), gap: 9300 + 3600, note: 'play for the drawer to slide', view: [-0.45, 0.3],
    pieces: { A: oak(base, 'z', 'x'), B: oak(dr, 'z', 'x') }, steps: [['B', [0, 0, 190]]], touch: true });
}
{ // rail over a leg, with a lapped dovetail let into the top of the leg
  const leg = box(-42, 0, -190, 0, -21, 21), rail = U(box(0, 220, -24, 0, -21, 21), prismY([[1, -9], [0, -9], [-30, -15], [-30, 15], [0, 9], [1, 9]], -15, 0));
  add('dovetailed-top-rail', { env: U(leg, box(0, 220, -24, 0, -21, 21)), view: [-0.55, 0.62], pieces: { A: oak(D(leg, rail), 'y', 'x'), B: oak(rail, 'x', 'z') }, steps: [['B', [0, 75, 0]]] });
}
{ // arm and front post meet in a mitre with a loose spline
  const s = 38, post = box(0, s, -200, s, -17, 17), arm = box(0, 230, 0, s, -17, 17), up = prismZ([[0, s], [s, 0], [400, 0], [400, s]], -99, 99);
  const r = Math.SQRT1_2, at = (u, v) => [s / 2 + u * r + v * r, s / 2 + u * r - v * r]; // u away from the post, v along the mitre
  const sp = prismZ([at(-13, -14), at(13, -14), at(13, 14), at(-13, 14)], -3, 3), env = U(post, arm), B = I(env, up);
  add('splined-mitre', { env, view: [-0.5, 0.35], pieces: { A: mah(D(env, B, sp), 'y', 'x'), B: mah(D(B, sp), 'x', 'y'), k: mah(I(sp, env), 'x', 'y') }, steps: [['k', [32, 32, 0], null, ['B', [64, 64, 0]]]] });
}

/* ---------- laps and grooves ---------- */
{ // glazing bars: a T in section, wide face to the front, crossing in a half lap
  const v = U(box(-13, 13, -150, 150, 11, 19), box(-5, 5, -150, 150, 0, 12)), h = U(box(-120, 120, -13, 13, 11, 19), box(-120, 120, -5, 5, 0, 12));
  const vF = box(-13, 13, -150, 150, 11, 19), stem = box(-120, 120, -5, 5, 0, 11), B = U(D(h, box(-13, 13, -14, 14, 11, 20)), stem), A = D(U(v, vF), B);
  add('lapped-mullions', { env: U(v, h), view: [-0.85, 0.3], pieces: { A: oak(A, 'y', 'x'), B: oak(B, 'x', 'y') }, steps: [['A', [0, 0, 60]]] });
}
{ // arched cross stretchers of a tabouret
  const arch = [[-205, 22], [-180, 22], [-180, 6], [-150, 6], ...[...Array(13)].map((_, i) => { const t = -1 + i / 6; return [t * 150, 6 + 30 * (1 - t * t)]; }).filter((_, i) => i % 12 && i !== 6), [150, 6], [180, 6], [180, 22], [205, 22], [205, 58], [180, 58], [180, 74], [-180, 74], [-180, 58], [-205, 58]];
  const x = prismZ(arch, -10, 10), z = prismX(arch.map(([a, y]) => [y, a]), -10, 10), A = D(x, box(-10, 10, 55, 99, -10, 10)), B = D(z, A);
  add('cross-lap', { env: U(x, z), view: [-0.6, 0.45], pieces: { A: oak(A, 'x', 'y'), B: oak(B, 'z', 'y') }, steps: [['B', [0, 85, 0]]] });
}
{ // shelf in a groove that stops short of the front edge
  const side = box(-22, 0, -150, 150, -115, 115), shelf = U(box(0, 210, -10, 10, -115, 115), box(-6.4, 1, -10, 10, -115, 102));
  add('stopped-dado', { env: U(side, shelf), view: [0.62, 0.35], pieces: { A: oak(D(side, shelf), 'y', 'z'), B: oak(shelf, 'x', 'z') }, steps: [['B', [75, 0, 0]]] });
}
{ // bracket under a chair arm, with a stub tongue in a groove down the post
  const post = U(box(-46, 0, -210, 0, -23, 23), box(-38, -8, -1, 27, -15, 15)), arm = box(-105, 190, 0, 27, -62, 62);
  const curve = [...Array(9)].map((_, i) => { const t = i / 8; return [62 - 50 * Math.sin(t * Math.PI / 2), -16 - 124 * (1 - Math.cos(t * Math.PI / 2))]; });
  const cor = U(prismZ([[0, 0], [62, 0], ...curve, [0, -140]], -10, 10), box(-6, 1, -128, 0, -6, 6));
  add('corbel', { env: U(post, arm, cor), view: [0.55, 0.12], free: true, pieces: { A: oak(D(post, cor), 'y', 'x'), B: oak(D(arm, post), 'x', 'z'), c: oak(cor, 'y', 'x') }, steps: [['B', [0, 75, 0]], ['c', [70, 0, 0]]] });
}
{ // frame with a loose panel
  const w = 46, X = 130, Y = 165, st = q => box(Math.min(q * X, q * (X - w)), Math.max(q * X, q * (X - w)), -Y, Y, -11, 11), x = X - w, y = Y - w;
  const rail = q => { const a = Math.min(q * Y, q * y), b = Math.max(q * Y, q * y); return U(box(-x, x, a, b, -11, 11), box(-x - 28, x + 28, a + 8, b - 8, -3.5, 3.5)); };
  const T = rail(1), B = rail(-1), pan = box(-x - 7, x + 7, -y - 9, y + 9, -3.5, 3.5), g = box(-x - 10, x + 10, -y - 9, y + 9, -3.5, 3.5);
  const env = U(st(1), st(-1), box(-x, x, y, Y, -11, 11), box(-x, x, -Y, -y, -11, 11), pan);
  add('floating-panel', { env, gap: 2 * 3 * 7 * 2 * y, note: 'the panel is 3 mm short in the groove on each side, across its grain', view: [-0.4, 0.22],
    pieces: { P: oak(pan, 'y', 'x'), L: oak(D(st(-1), T, B, g), 'y', 'x'), R: oak(D(st(1), T, B, g), 'y', 'x'), T: oak(D(T, g), 'x', 'y'), B: oak(D(B, g), 'x', 'y') },
    steps: [['L', [-60, 0, 0], null, ['R', [60, 0, 0]]], ['T', [0, 48, 0], null, ['B', [0, -48, 0]]]] });
}
const rack = (id, xs, hw, hd, deep, view) => { // uprights whose whole ends sit in mortises in two rails
  const lo = box(-165, 165, 0, 46, -13, 13), hi = box(-165, 165, 226, 262, -13, 13), up = xs.map(x => box(x - hw, x + hw, 46 - deep, 226 + deep, -hd, hd)), n = Object.fromEntries(up.map((s, i) => ['u' + i, oak(s, 'y', 'x')]));
  add(id, { env: U(lo, hi, ...up), view, pieces: { A: oak(D(lo, ...up), 'x', 'y'), B: oak(D(hi, ...up), 'x', 'y'), ...n }, steps: [['B', [0, 85, 0]], [Object.keys(n).join(' '), [0, 42, 0]]] });
};
rack('slats-in-rails', [-100, 0, 100], 34, 5, 16, [-0.45, 0.25]);
rack('spindles', [-132, -99, -66, -33, 0, 33, 66, 99, 132], 6.5, 6.5, 13, [-0.45, 0.25]);

/* ---------- metal under the top ---------- */
{ // figure-eight plate: one screw goes down into the rail, the other up into the top
  const rail = box(-120, 120, -75, 0, -11, 11), top = box(-130, 130, 0, 22, -40, 95), c = [0, 21], eight = r => U(cylY(r, -3, 0, 40).translate([0, 0, c[0]]), cylY(r, -3, 0, 40).translate([0, 0, c[1]]), box(-5, 5, -3, 0, c[0], c[1]));
  const s1 = U(cylY(4, -2, 0, 24), cylY(2, -28, -1, 20)).translate([0, 0, c[0]]), s2 = U(cylY(4, -6, -3, 24), cylY(2, -4, 15, 20)).translate([0, 0, c[1]]);
  const plate = D(eight(9.5), s1, s2), bed = I(U(eight(10), prismY([[-14, 12], [14, 12], [5, 0], [-5, 0]], -3, 0)), rail);
  add('figure-eight', { env: U(rail, top, plate, s1, s2), gap: 260, free: true, note: 'the bed in the rail is a little wide, so that the plate can swing', view: [0.55, -0.42],
    pieces: { A: oak(D(rail, bed, s1), 'x', 'y'), B: oak(D(top, s2), 'x', 'z'), f: iron(plate), s1: iron(s1), s2: iron(s2) },
    steps: [['s2', [0, -45, 0]], ['B', [0, 100, 0]], ['s1', [0, 58, 0]], ['f', [0, 14, 0]]] });
}
export default J;
