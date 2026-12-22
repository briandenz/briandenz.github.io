// Table saws, arm saws, bandsaws and scroll saws. Reusable machine parts come first.
// The wood is fed along +x, so the user stands at -x. The blade lies in the xy plane. For table saws y = 0 is the top of the table.
import { P, U, D, I, box, cbox, rbox, prismX, prismY, prismZ, cylY, cylZ, turn, tube, along, rod, wire, pillow, plate, loft, sweep, hull, spline, circle, oval, arc, rect, roundRect, handwheel, knurled, hexHead, slotHead, handle, lever, ball, pulley, belt, motor, roundBlade, thread, rad } from '../shapes.mjs';
const M = {}; export default M;
const { sin, cos, tan, PI, hypot, atan2, sqrt, max, min } = Math;

/* ---------- parts ---------- */
export const cylX = (r, x0, x1, y = 0, z = 0, n = 32) => along(cylY(r, 0, x1 - x0, n), [x0, y, z], [1, 0, 0]);
export const mv = (m, x = 0, y = 0, z = 0) => m.translate([x, y, z]);
export const mitreSlot = (x0, x1, z, y = 0) => U(box(x0, x1, y - 9.6, y + 1, z - 9.6, z + 9.6), box(x0, x1, y - 9.6, y - 6, z - 12, z + 12));
// Cast table: a plate with a deep rim and ribs below. o.slots: list of z; o.hole: [x0,x1,z0,z1]
export const castTable = (x0, x1, z0, z1, o = {}) => {
  const t = o.t || 13, h = o.h || 45, w = o.w || 9, y = o.y || 0, r = o.r || 6;
  let s = D(prismY(roundRect(x0, x1, z0, z1, r, 4), y - h, y), box(x0 + w, x1 - w, y - h - 1, y - t, z0 + w, z1 - w));
  for (const x of o.ribs || []) s = U(s, box(x - 4, x + 4, y - h + 8, y - t + 1, z0 + 2, z1 - 2));
  for (const z of o.slots || []) s = U(s, box(x0 + 2, x1 - 2, y - t - 6, y - t + 1, z - 17, z + 17));
  if (o.hole) { const [a, b, c, d] = o.hole; s = D(s, prismY(roundRect(a, b, c, d, o.hr || 20), y - 400, y + 1)); s = U(s, D(prismY(roundRect(a - 5, b + 5, c - 5, d + 5, 24), y - t - 5, y - 4.2), prismY(roundRect(a + 7, b - 7, c + 7, d - 7, 14), y - 90, y + 1))); }
  for (const z of o.slots || []) s = D(s, mitreSlot(x0 - 1, x1 + 1, z, y));
  return s;
};
export const insert = (x0, x1, z0, z1, k, y = 0, sx0 = x0 + 25, sx1 = x1 - 15) => D(prismY(roundRect(x0 + .4, x1 - .4, z0 + .4, z1 - .4, 19.6), y - 4, y), box(sx0, sx1, y - 9, y + 1, -k, k));
// Curved plate that stands close behind a blade of radius r centred on 0. From angle a0 to a1.
export const knife = (r, t = 2.4, o = {}) => { const a0 = o.a0 ?? -28, a1 = o.a1 ?? 62, w = o.w || 34; return prismZ([...arc(0, 0, r + 5, a0, a1, 14), ...arc(0, 0, r + 5, a0, a1, 14).reverse().map(([x, y], i) => { const q = i / 14, k = 4 + w * Math.sin(Math.min(1, q * 1.5) * PI / 2); return [x + k * .8, y + k * .35]; })], -t / 2, t / 2); };
// Hood over a saw blade: two sides with slots, and a crown. x0..x1, from y0 up to h, half width w.
export const hood = (x0, x1, y0, h, w, o = {}) => {
  const f = o.nose || 70, top = [[x0, y0], [x0, y0], [x0 + 4, y0 + h * .35], [x0 + f * .45, y0 + h * .78], [x0 + f * 1.3, y0 + h], [x0 + f * 1.3, y0 + h], [x1 - 25, y0 + h * .96], [x1 - 6, y0 + h * .78], [x1, y0 + h * .4], [x1, y0], [x1, y0]], L = spline(top, 5), t = o.wall || 3;
  let s = D(prismZ(L, -w, w), prismZ(L.map(([x, y]) => [x + (x < (x0 + x1) / 2 ? t : -t), y - t]), -w + t, w - t));
  if (o.slots !== 0) { const n = o.slots || 3, a = x0 + f * .8, b = x1 - 14, p = (b - a) / n; for (let i = 0; i < n; i++) s = D(s, prismZ(roundRect(a + i * p, a + i * p + p * .86, y0 + h * .12, y0 + h * .8, 8, 3), -w - 1, w + 1)); }
  return s;
};
// Rip fence that locks on the front rail. The guiding face is toward -z.
export const ripFence = (x0, x1, z, o = {}) => { const h = o.h || 60, w = o.w || 50, y = o.y || 0;
  return { fence: U(D(rbox(x0, x1, y + 1, y + h, z, z + w, 4, 'x'), box(x1 - 30, x1 + 1, y + 5, y + h - 4, z + 4, z + w - 4)), rbox(x0 - 72, x0 + 1, y + 1, y + 11, z - 70, z + w + 70, 10), box(x0 - 72, x0 - 62, y - 38, y + 4, z - 70, z + w + 70)),
    lock: U(rod([x0 - 72.1, y - 22, z + w / 2], [x0 - 92, y - 22, z + w / 2], 9, 20), along(lever(95, 6), [x0 - 86, y - 24, z + w / 2], [-.55, .9, 0])) }; };
// Mitre gauge in a slot at z; the upright face is toward +x at x.
export const mitreGauge = (x, z, o = {}) => { const y = o.y || 0, b = o.back || 190, f = o.front || 210;
  return { bar: box(x - b, x + f, y - 9.3, y - .1, z - 9.2, z + 9.2),
    gauge: U(prismY([...arc(x - 12, z, 70, 90, 270, 18), [x - 12, z - 85], [x - 2, z - 85], [x - 2, z + 85], [x - 12, z + 85]], y + .2, y + 11), rbox(x - 10, x, y + .2, y + 46, z - 95, z + 95, 5, 'x')),
    knob: turn(spline([[9, 0], [9, 0], [12, 12], [15, 45], [15, 75], [9, 88], [3, 91]], 4), 24).translate([x - 52, y + 11, z]) }; };
export const wheelAt = (R, p, dir, o = {}) => U(along(handwheel(R, { crank: 1, spokes: 3, ...o }), p, dir, o.roll || 0), rod(p.map((v, i) => v - dir[i] * (o.shaft || 12)), p.map((v, i) => v + dir[i] * 2), R * .12, 20));
// Closed sheet cabinet, open at the top, with a recessed foot
export const cabinet = (x0, x1, y0, y1, z0, z1, o = {}) => D(U(rbox(x0, x1, y0 + 60, y1, z0, z1, o.r || 16), rbox(x0 + 22, x1 - 22, y0, y0 + 61, z0 + 22, z1 - 22, 10)), rbox(x0 + 6, x1 - 6, y0 + 70, y1 + 1, z0 + 6, z1 - 6, 10), ...(o.cut || []));
export const toZ = (m, p, d = 1) => along(m, p, [0, 0, d]);
export const button = (x, y, z, dir, r = 11) => along(turn([[r, 0], [r, 6], [r * .8, 9]], 24), [x, y, z], dir);

// Flat ring that a table stands on
export const flange = (x0, x1, z0, z1, y0, y1, w = 40) => D(box(x0, x1, y0, y1, z0, z1), box(x0 + w, x1 - w, y0 - 1, y1 + 1, z0 + w, z1 - w));
/* ---------- table saws with a tilting arbor ---------- */
// The moving works: blade, arbor and motor rise together and lean about the line where the blade leaves the table.
const R10 = 127;
const works = (c, o = {}) => { const wide = o.zEnd || 190; return {
  blade: P(roundBlade(R10, 40, 3, { bore: 7.8 }).translate([0, c, 0]), 'bright'),
  arbor: P(U(cylZ(7.6, -wide, 16, 0, c, 28), cylZ(30, -11, -1.6, 0, c), cylZ(22, -wide + 32, -11.5, 0, c), toZ(hexHead(15, 10), [0, c, 1.6]), box(10, 165, c - 18, c + 2, -18, -8), box(142, 158, c - 12, c + 2, -9, -1.3)), 'dark'),
  knife: P(U(knife(R10, 2.4, { a0: -9, a1: 60 }).translate([0, c, 0])), 'steel'),
  guard: P(hood(-150, 178, 1, 118, 12), 'clear') }; };

const topSet = (o = {}) => { // table, wings, insert, fence, gauge
  const X = o.X || 387, Z = o.Z || 280, W = o.wing ?? 253, fz = o.fz || 310, p = {
    table: P(castTable(-X, X, -Z, Z, { slots: [-140, 140], hole: [-185, 185, -45, 45] }), 'iron'),
    insert: P(insert(-185, 185, -45, 45, 6.5), 'alu') };
  if (W) { p.wingl = P(castTable(-X, X, -Z - W, -Z - .3, { ribs: [-X / 3, X / 3] }), 'iron'); p.wingr = P(castTable(-X, X, Z + .3, Z + W, { ribs: [-X / 3, X / 3] }), 'iron'); }
  const zr = o.rail || [-Z - W + 20, Z + W + 60]; p.rail = P(D(box(-X - 52, -X - .3, -62, -10, ...zr), box(-X - 48, -X - 4, -58, -14, zr[0] - 1, zr[1] + 1)), 'dark'); p.rear = P(box(X + .3, X + 34, -44, -12, zr[0], Z + W), 'dark');
  const f = ripFence(-X - 1, X - 10, fz), g = mitreGauge(-255, -140, { back: 130, front: 170 });
  p.fence = P(f.fence, o.fenceMat || 'pale'); p.lock = P(f.lock, 'black'); p.bar = P(g.bar, 'steel'); p.gauge = P(g.gauge, 'dark'); p.knob = P(g.knob, 'black'); return p; };
const TILT = [1, 0, 0];

const RISE = 54, LOW = -121; // arbor height at rest and how far it goes up
M['cabinet-table-saw'] = () => {
  const c = LOW, wz = 270, door = [-118, 225, -520, -90];
  const ring = (r0, r1, a0, a1, x0, x1) => prismX([...arc(0, 0, r1, a0, a1, 24), ...arc(0, 0, r0, a0, a1, 24).reverse()].map(([z, y]) => [y, z]), x0, x1);
  const body = cabinet(-250, 250, -876, -45.2, -wz, wz, { cut: [prismZ(roundRect(...door, 14), wz - 30, wz + 5)] });
  const trun = [[205, 245], [-245, -205]].map(([a, b]) => ring(216, 246, 200, 340, a, b));
  const cradle = U(...[[206, 220], [-220, -206]].map(([a, b]) => ring(182, 215.4, 208, 306, a, b)), box(-207, 207, -118, -58, -175, -165), box(-207, 207, -180, -160, 95, 107)), arm = U(box(-85, 85, c - 270, c + 25, -164.6, -154), box(-18, 18, c - 107.5, c, -122, -60));
  const w = works(c, { zEnd: 155 }), mc = c - 190, mt = toZ(motor(78, 114), [0, mc, -14], -1);
  return { slide: 'raise and tilt the blade', view: [-.45, .32], pieces: { cabinet: P(U(body, ...trun), 'pale'), ...topSet(), cradle: P(cradle, 'iron'), blade: w.blade, arbor: P(U(w.arbor.solid, arm, cylZ(9, -155, -133, 0, mc, 24), cylZ(33.8, -153, -139, 0, mc), cylZ(23.8, -153, -139, 0, c)), 'dark'), motor: P(mt, 'paint'), vbelt: P(belt(0, c, 24, 0, mc, 34, -152, -140), 'rubber'), knife: w.knife, guard: w.guard,
      door: P(U(plate(roundRect(-122, 229, -524, -86, 16), wz + .3, wz + 5), D(hull([[-108, -510], [215, -510], [215, -100], [-108, -100]].flatMap(([x, y], i) => [[x, y, wz + 4.9], [x + (i === 0 || i === 3 ? 28 : -28), y + (i < 2 ? 28 : -28), wz + 52]])), hull([[-102, -504], [209, -504], [209, -106], [-102, -106]].flatMap(([x, y], i) => [[x, y, wz], [x + (i === 0 || i === 3 ? 28 : -28), y + (i < 2 ? 28 : -28), wz + 47]])))), 'pale'),
      wheel1: P(wheelAt(82, [-262.5, -330, 0], [-1, 0, 0]), 'dark'), wheel2: P(wheelAt(60, [-187, -330, wz + 12.5], [0, 0, 1]), 'dark'),
      box: P(U(rbox(-438, -395, -160, -62.2, -330, -260, 5, 'x'), box(-395.5, -388, -100, -62.2, -320, -270)), 'black'), stop: P(button(-438, -130, -295, [-1, 0, 0], 14), 'red'), go: P(button(-438, -92, -295, [-1, 0, 0], 9), 'paint') },
    steps: [{ turn: [['door', [229, 0, wz + 6], [0, 1, 0], 118]], share: .6 }, { turn: [['blade', [0, c, 0], [0, 0, 1], 300], ['wheel1', [0, -330, 0], TILT, 360]], move: [['blade arbor motor vbelt knife', [0, RISE, 0]], ['guard', [0, 16, 0]]] }, { turn: [['wheel2', [-187, -330, 0], [0, 0, 1], 360], ['cradle blade arbor motor vbelt knife guard', [0, 0, 0], TILT, -45]], share: 1.3 }] };
};

// Angle iron leg from the top point to the foot, lying in no plane in particular
const leg = (a, b, w = 38, t = 4) => { const sx = Math.sign(a[0]) || 1, sz = Math.sign(a[2]) || 1, L = (p, y) => [[0, 0], [w, 0], [w, t], [t, t], [t, w], [0, w]].map(([u, v]) => [p[0] - sx * u, y, p[2] - sz * v]); return loft([L(a, a[1]), L(b, b[1])]); };
const strip = (a, b, h, t, n = [0, 0, 1]) => sweep(rect(-t / 2, t / 2, -h / 2, h / 2), [a, b], { up: [0, 1, 0] });

M['contractor-saw'] = () => {
  const c = LOW, w = works(c, { zEnd: 200 }), mx = 520, my = c - 40, L0 = hypot(mx, my - c), Mx = h => sqrt(L0 ** 2 - (my - c - h) ** 2), an = h => atan2(my - c - h, Mx(h)) * 180 / PI, a0 = an(0);
  const body = D(prismX([[-45.2, -255], [-45.2, 255], [-300, 225], [-300, -225]], -300, 300), prismX([[-40, -250], [-40, 250], [-310, 219], [-310, -219]], -295, 301), box(290, 310, -262, -60, -225, 60)).add(flange(-300, 300, -276, 276, -50, -45.2, 32));
  const foot = [[-1, -1], [-1, 1], [1, -1], [1, 1]], top = (x, z) => [x * 299, -285, z * 227], bot = (x, z) => [x * 345, -876, z * 330], mid = (x, z) => { const k = .62; return top(x, z).map((v, i) => v + (bot(x, z)[i] - v) * k); };
  const stand = U(...foot.map(([x, z]) => leg(top(x, z).map((v, i) => i === 1 ? v : v * 1.012), bot(x, z), 48, 5)), ...[-1, 1].map(z => { const a = mid(-1, z), b = mid(1, z); return box(a[0] + 1, b[0] - 1, a[1] - 25, a[1] + 25, z * a[2] * z - (z > 0 ? 5 : 0), a[2] + (z > 0 ? 0 : 5)); }), ...[-1, 1].map(x => { const a = mid(x, -1), b = mid(x, 1); return box(a[0] - (x > 0 ? 5 : 0), a[0] + (x > 0 ? 0 : 5), a[1] - 25, a[1] + 25, a[2] + 1, b[2] - 1); }), ...foot.map(([x, z]) => box(...[bot(x, z)[0] - x * 55, bot(x, z)[0] + x * 6].sort((a, b) => a - b), -882, -874, ...[bot(x, z)[2] - z * 55, bot(x, z)[2] + z * 6].sort((a, b) => a - b))));
  const mt = U(toZ(motor(82, 200), [mx, my, -172], 1), toZ(cylY(33.8, 0, 12, 40), [mx, my, -196]), cylZ(10, -196, -165, mx, my), rbox(mx - 40, mx + 40, my + 70, my + 118, -120, -30, 8, 'y')), hinge = U(box(302, mx + 55, my - 97, my - 87, -150, -20), box(302, 310, my - 97, -46, -150, -20));
  const all = 'blade arbor motor bracket vbelt knife guard';
  return { slide: 'raise and tilt the blade', view: [.62, .33], pieces: { body: P(body, 'pale'), stand: P(D(stand, body), 'pale'), ...topSet({ rail: [-513, 610] }), blade: w.blade, arbor: P(U(w.arbor.solid, cylZ(23.8, -196, -184, 0, c), box(60, 230, c - 16, c, -165, -150), box(-30, 70, c - 16, c, -165, -150)), 'dark'), knife: w.knife, guard: w.guard, bracket: P(hinge, 'dark'), motor: P(mt, 'paint'), vbelt: P(belt(0, c, 24, mx, my, 34, -195, -185), 'rubber'),
      wheel1: P(wheelAt(76, [-312.5, -215, 0], [-1, 0, 0]), 'dark'), wheel2: P(wheelAt(76, [0, -215, 247], [0, 0, 1], { shaft: 11.3 }), 'dark') }, loose: 'motor arbor blade knife guard vbelt',
    steps: [{ turn: [['blade', [0, c, 0], [0, 0, 1], 300], ['wheel1', [0, -215, 0], TILT, 360]], path: [['vbelt', [mx, my, 0], [0, 0, 1], t => ({ deg: an(t * RISE) - a0, d: [Mx(t * RISE) - mx, 0, 0] })], ['motor', [mx, my, 0], [0, 0, 1], t => ({ deg: 0, d: [Mx(t * RISE) - mx, 0, 0] })]], move: [['blade arbor knife', [0, RISE, 0]], ['guard', [0, 16, 0]]] }, { turn: [['wheel2', [0, -215, 0], [0, 0, 1], 360], [all, [0, 0, 0], TILT, -45]] }] };
};

M['hybrid-table-saw'] = () => {
  const c = LOW, w = works(c), z0 = 235;
  const body = U(D(rbox(-250, 250, -600, -45.2, -z0, z0, 26), rbox(-244, 244, -590, -40, -z0 + 6, z0 - 6, 20)), flange(-250, 250, -276, 276, -52, -45.2, 45));
  const legs = U(D(rbox(-262, 262, -640, -600.2, -z0 - 12, z0 + 12, 26), box(-215, 215, -700, -590, -z0 + 40, z0 - 40)), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([x, z]) => [loft([[-635, 0], [-860, 34]].map(([y, d]) => roundRect(-34, 34, -34, 34, 14, 4).map(([a, b]) => [x * (222 + d) + a, y, z * (z0 - 28 + d) + b]))), cylY(24, -876, -850, 24).translate([x * 256, 0, z * (z0 + 6)])]));
  return { slide: 'raise and tilt the blade', view: [-.62, .33], pieces: { body: P(body, 'pale'), legs: P(legs, 'black'), ...topSet({ rail: [-513, 600] }), blade: w.blade, arbor: P(U(w.arbor.solid, box(-190, 190, c - 10, c + 10, -200, -184)), 'dark'), knife: w.knife, guard: w.guard,
      door: P(prismZ(roundRect(-170, 190, -540, -130, 24), z0 + .2, z0 + 7), 'pale'), grille: P(U(box(45, 55, -480, -340, z0 + 7, z0 + 9), ...Array.from({ length: 7 }, (_, i) => rbox(-60, 160, -480 + i * 22, -470 + i * 22, z0 + 7, z0 + 11, 3, 'z'))), 'dark'), latch: P(button(-140, -335, z0 + 7, [0, 0, 1], 14), 'black'),
      wheel1: P(wheelAt(82, [-262.5, -300, 0], [-1, 0, 0]), 'dark'), wheel2: P(wheelAt(60, [-10, -235, z0 + 21], [0, 0, 1], { shaft: 14 }), 'dark'), stop: P(U(box(-420, -388, -150, -62.2, 420, 480)), 'black'), red: P(button(-420, -120, 450, [-1, 0, 0], 16), 'red') }, loose: 'arbor blade knife guard',
    steps: [{ turn: [['blade', [0, c, 0], [0, 0, 1], 300], ['wheel1', [0, -300, 0], TILT, 360]], move: [['blade arbor knife', [0, RISE, 0]], ['guard', [0, 16, 0]]] }, { turn: [['wheel2', [-10, -235, 0], [0, 0, 1], 360], ['blade arbor knife guard', [0, 0, 0], TILT, -45]] }] };
};

M['jobsite-table-saw'] = () => {
  const c = LOW, w = works(c, { zEnd: 120 }), X = 280, Z0 = -300, Z1 = 250, bot = -330;
  const table = castTable(-X, X, Z0, Z1, { slots: [-120, 120], hole: [-185, 185, -45, 45], h: 32, r: 16, w: 6, t: 12 });
  // the right end of the table slides out on two tubes
  const ext = U(castTable(-X, X, Z1 + .4, Z1 + 90, { h: 32, r: 16, w: 6, t: 12 }), ...[-225, 225].map(x => cylZ(11, -200, Z1 + 86, x, -24.5, 20))), t2 = D(U(table, ...[-225, 225].map(x => box(x - 17, x + 17, -40, -10, Z0 + 2, Z1 - 1))), ...[-225, 225].map(x => cylZ(11.6, -210, Z1 + 5, x, -24.5, 20)));
  const body = D(prismZ(spline([[-268, -40.4], [-268, -40.4], [-262, -200], [-225, bot], [-225, bot], [225, bot], [225, bot], [262, -200], [268, -40.4], [268, -40.4]], 5), -250, 236), prismZ([[-256, -30], [-250, -200], [-214, bot + 12], [214, bot + 12], [250, -200], [256, -30]], -240, 226), ...[0, 1, 2, 3, 4].map(i => rbox(-60 + i * 34, -44 + i * 34, -270, -150, 220, 250, 7, 'z')));
  // tube frame round the body
  const bar = x => wire(12, spline([[x, bot - 12, -262], [x, bot - 12, -262], [x, -90, -276], [x, -58, -262]].concat([]), 5), { n: 14, up: [1, 0, 0] }), cage = U(...[-200, 200].flatMap(x => [wire(12, [[x, bot - 12.3, -300], [x, bot - 12.3, 290]], { n: 14, up: [0, 1, 0] })]), ...[-285, 275].map(z => wire(12, [[-200, bot - 12.3, z], [200, bot - 12.3, z]], { n: 14, up: [0, 1, 0] })), ...[-200, 200].flatMap(x => [[-285, -262], [275, 248]].map(([a, b]) => wire(12, [[x, bot - 12.3, a], [x, -60, a], [x, -52, b]], { n: 14, up: [1, 0, 0] }))));
  // folding stand: two crossed frames, with wheels at one end
  const H = -876, yT = bot - 55, X1 = (x, s, r = 14) => rod([x, yT, -s * 330], [x, H + 14 + (s > 0 ? 0 : 62), s * 380], r, 16), stand = U(...[-232, 232].map(x => X1(x, 1)), rod([-232, H + 14, 380], [232, H + 14, 380], 14, 16), rod([-232, yT, -330], [232, yT, -330], 14, 16)).subtract(rod([-260, -591.4, -22.8], [260, -591.4, -22.8], 7.6, 16)), stand2 = U(...[-202, 202].map(x => X1(x, -1)), rod([-250, H + 76, -380], [250, H + 76, -380], 11, 16), rod([-202, yT, 330], [202, yT, 330], 14, 16), rod([-248, -591.4, -22.8], [248, -591.4, -22.8], 7, 12));
  const rails = U(...[-202, 202].map(x => box(x - 16, x + 16, bot - 40, bot - 24.5, -335, 335)), ...[-150, 150].map(z => box(-190, 190, bot - 38, bot - 28, z - 12, z + 12)));
  const wheels = [-1, 1].map(s => P(along(D(turn([[70, 0], [76, 6], [76, 34], [70, 40]], 40), turn([[0, -1], [52, -1], [40, 10], [18, 10], [18, 6], [0, 6]], 32), cylY(11.3, -1, 60, 20)), [s * 218, H + 76, -380], [s, 0, 0]), 'rubber'));
  const f = ripFence(-X - 1, X + 8, 190, { h: 52, w: 34 }), fence = U(rbox(-X + 2, X - 2, 1, 54, 190, 222, 4, 'x'), rbox(-X - 26, -X - .5, -20, 40, 176, 236, 5, 'y'), box(-X - 5, -X + 8, 1, 38, 190, 222)), g = mitreGauge(-190, -120, { back: 110, front: 150 });
  return { slide: 'widen table and raise blade', view: [-.62, .36], pieces: { body: P(body, 'plastic'), cage: P(cage, 'blue'), table: P(t2, 'alu'), ext: P(ext, 'alu'), insert: P(insert(-185, 185, -45, 45, 6.5), 'red'), blade: w.blade, arbor: P(U(w.arbor.solid, box(-215, 215, c - 12, c + 8, -130, -118)), 'dark'), knife: w.knife, guard: w.guard, fence: P(fence, 'pale'), lock: P(U(rbox(-X - 40, -X - 26.2, -52, 18, 192, 220, 5, 'x')), 'black'), bar: P(g.bar, 'steel'), gauge: P(g.gauge, 'dark'), knob: P(g.knob, 'black'), rails: P(rails, 'dark', 'z'), stand: P(stand, 'dark'), stand2: P(stand2, 'dark'), tyre1: wheels[0], tyre2: wheels[1],
      wheel: P(wheelAt(72, [-284, -170, 0], [-1, 0, 0], { shaft: 18.5 }), 'black'), stop: P(D(U(box(-285, -262, -140, -60, 120, 190), button(-285, -100, 155, [-1, 0, 0], 20)), body), 'red') }, loose: 'arbor blade knife guard',
    steps: [{ move: [['ext fence lock', [0, 0, 170]]] }, { turn: [['blade', [0, c, 0], [0, 0, 1], 300], ['wheel', [0, -170, 0], TILT, 360]], move: [['blade arbor knife', [0, RISE, 0]], ['guard', [0, 16, 0]]] }] };
};

M['tilting-table-saw'] = () => {
  const c = -77, w = works(c, { zEnd: 128 }), ring = (r0, r1, a0, a1, x0, x1) => prismX([...arc(0, 0, r1, a0, a1, 24), ...arc(0, 0, r0, a0, a1, 24).reverse()].map(([z, y]) => [y, z]), x0, x1);
  const sec = (y, a, b, r) => roundRect(-a, a, -b, b, r, 5).map(([x, z]) => [x, y, z]);
  const col = loft([sec(-225, 205, 92, 24), sec(-300, 200, 90, 24), sec(-380, 165, 88, 30), sec(-520, 160, 100, 34), sec(-680, 190, 140, 34), sec(-790, 250, 200, 30), sec(-800, 262, 212, 24), sec(-850, 262, 212, 24)]);
  const seats = [[172, 196], [-196, -172]].map(([a, b]) => U(ring(190.6, 226, 236, 300, a, b), box(a, b, -240, -205, -85, 85)));
  const post = U(prismX([[c + 30, -114], [c + 30, -36], [-140, -30], [-235, -20], [-235, -90], [-140, -100]], -34, 34).subtract(cylZ(22.3, -120, 0, 0, c)), box(120, 340, -470, -455, -150, 60), box(120, 170, -560, -400, -60, 60));
  const quads = U(...[[172, 196], [-196, -172]].map(([a, b]) => ring(150, 190, 181, 358, a, b)));
  const X = 340, table = U(castTable(-X, X, -260, 300, { slots: [-110], hole: [-185, 185, -45, 45], r: 14 }), I(quads, box(-300, 300, -400, -10, -400, 400)));
  const f = ripFence(-X - 1, X - 10, 130, { w: 34, h: 70 }), g = mitreGauge(-215, -110, { back: 115, front: 150 }), my = -455, mx = 268;
  const all = 'table insert rail fence lock bar gauge knob clamp';
  return { slide: 'tilt the table', view: [-1.02, .3], pieces: { column: P(U(col, ...seats, post), 'paint'), table: P(table, 'iron'), insert: P(insert(-185, 185, -45, 45, 6.5), 'steel'), rail: P(box(-X - 40, -X - .3, -44, -12, -240, 300), 'steel'), fence: P(f.fence, 'iron'), lock: P(f.lock, 'black'), bar: P(g.bar, 'steel'), gauge: P(g.gauge, 'dark'), knob: P(g.knob, 'black'),
      clamp: P(U(rod([-196.4, -170 * cos(rad(50)), -170 * sin(rad(50))], [-222, -170 * cos(rad(50)), -170 * sin(rad(50))], 8, 16), along(lever(80, 6), [-218, -170 * cos(rad(50)), -170 * sin(rad(50))], [-.3, -.2, -1])), 'black'),
      blade: w.blade, arbor: P(U(w.arbor.solid, cylZ(27.6, -128, -115, 0, c)), 'dark'), knife: w.knife, guard: P(hood(-150, 178, 24, 118, 12), 'dark'), motor: P(U(toZ(motor(70, 160), [mx, my + 74, -98]), cylZ(9, -128, -95, mx, my + 74), cylZ(33.6, -128, -114, mx, my + 74)), 'black'), vbelt: P(belt(0, c, 28, mx, my + 74, 34, -126, -116), 'leather') }, loose: 'guard',
    steps: [{ turn: [['blade', [0, c, 0], [0, 0, 1], 720], [all, [0, 0, 0], TILT, 45]] }] };
};

M['sliding-table-saw'] = () => {
  const c = -122, R = 175, S = 1500, F = -910, x0 = -2150, x1 = 550;
  const prof = [[-6, -0.5], [-6, -26], [-40, -30], [-40, -84], [-330, -84], [-330, 0], [-250, 0], [-250, -12], [-226, -12], [-226, 0], [-120, 0], [-120, -4], [-90, -4], [-90, 0]].map(([z, y]) => [y, z]);
  const car = D(prismX(prof, x0, x1), box(x0 - 1, x1 + 1, -72, -14, -215, -56), box(x0 - 1, x1 + 1, -72, -26, -318, -228));
  const rail = U(box(-900, 1000, -180, -84.4, -300, -70), box(-420, 420, -300, -179, -290, -76));
  const body = D(U(rbox(-520, 560, F + 70, -185, -270, 440, 26), rbox(-490, 530, F, F + 71, -240, 410, 20), box(-505, 505, -186, -45.2, 26, 430)), box(-370, 260, -330, 50, -20, 25.9), box(-300, 300, -400, -180, -20, 14));
  const table = D(castTable(-520, 520, 3.4, 450, { ribs: [-200, 200] }), box(-360, 260, -60, 1, 0, 16)), lip = [box(-360, -330, -13, 0, 4, 17), box(225, 260, -13, 0, 4, 17)];
  const blade = roundBlade(R, 60, 3.2, { bore: 14.7 }).translate([0, c, 0]), sc = roundBlade(60, 24, 3.2, { bore: 9.7, dir: -1 }).translate([-275, -59, 0]);
  const arb = U(cylZ(14.5, -14, 25.8, 0, c), cylZ(45, 1.7, 14, 0, c), cylZ(38, -12, -1.7, 0, c), box(0, 215, c - 60, c - 20, 4, 25.8), box(166, 200, c - 60, c - 20, 1.3, 6)), arb2 = U(cylZ(9.5, -8, 25.8, -275, -59), cylZ(20, 1.7, 25.8, -275, -59));
  // boom and hood over the blade
  const boom = U(box(600, 660, -560, 545, 470, 530), box(560.4, 660, -400, -300, 380, 500), sweep(rect(-26, 26, -28, 28), [[630, 517, 500], [630, 517, 120], [600, 517, 50], [560, 517, 15], [500, 517, 0], [140, 517, 0]], { up: [0, 1, 0] }), cylY(28, 180, 500, 28).translate([150, 0, 0])), hd = D(hood(-230, 245, 24, 170, 42, { nose: 90 }), cylY(28.5, 100, 400, 28).translate([150, 0, 0]));
  // outrigger with its fence, carried by a swinging arm in two parts
  const ox0 = -1420, ox1 = -900, oz = -1480, out = U(...[ox0, ox1 - 50].map(x => box(x, x + 50, -46, 0, oz, -330.3)), box(ox0, ox1, -46, 0, oz, oz + 50), box(ox0, ox1, -46, 0, -375, -330.3), ...[-1180, -880, -620].map(z => box(ox0 + 10, ox1 - 10, -30, -1, z, z + 40)), cylY(26, -62, -40, 28).translate([-1160, 0, oz + 80]), box(-1190, -1130, -46, -30, oz + 20, oz + 120));
  const fen = U(box(ox0 + 4, ox0 + 44, .3, 62, -1800, -46)), stops = [-1600, -1000.4 - 26].map(z => U(rbox(ox0 - 4, ox0 + 48, 62.3, 86, z - 24, z + 24, 6, 'x'), box(ox0 + 46, ox0 + 58, 20, 86, z + 6, z + 26)));
  const px = -410, pz = -346, qx = -1160, qz = oz + 80, L = t => hypot(qx + S * t - px, qz - pz), A = t => atan2(qx + S * t - px, -(qz - pz)), L0 = L(0), a0 = A(0), dir = [sin(a0), 0, -cos(a0)], at = (d, y) => [px + dir[0] * d, y, pz + dir[2] * d], y0 = -100;
  const arm1 = D(U(cylY(38, y0 - 60, y0 + 6, 32).translate([px, 0, pz]), sweep(rect(-32, 32, -26, 26), [at(10, y0 - 24), at(760, y0 - 24)], { up: [0, 1, 0] })), sweep(rect(-26, 26, -20, 20), [at(60, y0 - 24), at(800, y0 - 24)], { up: [0, 1, 0] }), cylY(14.5, -300, 0, 28).translate([px, 0, pz]));
  const arm2 = U(sweep(rect(-24.6, 24.6, -18.6, 18.6), [at(L0 - 810, y0 - 24), at(L0, y0 - 24)], { up: [0, 1, 0] }), cylY(24, y0 - 40, -62.6, 28).translate([qx, 0, qz])), pin = U(cylY(14, -170, -86, 28).translate([px, 0, pz]), box(px - 60, px + 60, -190, -165, pz - 40, -299));
  const Sx = ox0 + 44.3, she = (z0, z1) => box(Sx, Sx + 640, .3, 19, z0, z1), mov = 'carriage outrigger fence stop1 stop2 sheet off grip';
  const f = ripFence(-560, 420, 300, { h: 70, w: 40 });
  return { slide: 'push the carriage', view: [-2.36, .42], pieces: { frame: P(U(body, rail, pin), 'pale'), table: P(U(table, ...lip), 'iron'), wing: P(castTable(-430, 520, 450.4, 1000, { t: 6, h: 45 }), 'pale'), carriage: P(car, 'alu'), blade: P(blade, 'bright'), scorer: P(sc, 'bright'), arbor: P(arb, 'dark'), arbor2: P(arb2, 'dark'), knife: P(I(knife(R, 2.4, { a0: -14, a1: 52, w: 30 }), box(-400, 400, -100, 190, -5, 5)).translate([0, c, 0]).add(box(170, 196, c - 58, c - 20, -1.2, 1.2)), 'steel'),
      boom: P(boom, 'pale'), hood: P(hd, 'clear'), bar: P(rod([-560, -30, 60], [-560, -30, 1050], 17, 24).add(box(-560, -520.3, -40, -20, 100, 140)).add(box(-560, -520.3, -40, -20, 400, 440)), 'steel'), rip: P(D(U(box(-520, 380, 1, 72, 300, 340), box(-600, -518, 1, 60, 250, 390), box(-600, -520.6, -10, 2, 250, 390)), cylZ(17.3, 0, 1100, -560, -30)), 'alu'), rlock: P(along(lever(80, 7), [-600, 30, 320], [-1, .5, 0]), 'black'),
      outrigger: P(out, 'alu'), fence: P(fen, 'alu'), stop1: P(stops[0], 'black'), stop2: P(stops[1], 'black'), arm1: P(arm1, 'dark'), arm2: P(arm2, 'steel'), sheet: P(she(-1000, -2.1), 'beech', 'z'), off: P(she(2.1, 235), 'beech', 'z'), grip: P(wire(11, [[x0 - .5, -40, -250], [x0 - 70, -40, -250], [x0 - 70, -40, -130], [x0 - .5, -40, -130]], { n: 14, up: [0, 1, 0] }), 'black'),
      wheel1: P(wheelAt(80, [-534, -480, 120], [-1, 0, 0]), 'dark'), wheel2: P(wheelAt(80, [-534, -480, 310], [-1, 0, 0]), 'dark') }, loose: 'off hood scorer blade knife arm1 arm2',
    steps: [{ turn: [['blade', [0, c, 0], [0, 0, 1], 720], ['scorer', [-275, -59, 0], [0, 0, 1], -720]], path: [['arm1', [px, 0, pz], [0, 1, 0], t => ({ deg: (a0 - A(t)) * 180 / PI })], ['arm2', [px, 0, pz], [0, 1, 0], t => ({ deg: (a0 - A(t)) * 180 / PI, d: [sin(A(t)) * (L(t) - L0), 0, -cos(A(t)) * (L(t) - L0)] })]], move: [[mov, [S, 0, 0]]] }] };
};

M['vertical-panel-saw'] = () => {
  const deg = -9, T = m => m.rotate([deg, 0, 0]), d = (x, y, z) => { const a = rad(deg); return [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)]; }, W = 1350, Y0 = 330, H = 1220, cx = 250, R = 105;
  const slats = U(...[0, 1, 2, 3, 4].map(i => box(-W + 60, W - 60, Y0 + 60 + i * 265, Y0 + 140 + i * 265, -24, -1)));
  const fr = U(...[-W, -W / 2, 0, W / 2, W - 60].map(x => box(x, x + 60, 60, 1720, -70, -24.2)), box(-W, W, 1660, 1720, -70, -24.2), box(-W, W, 190, 250, -70, -24.2), box(-W, W, 250, 272, -70, 60), ...[-1200, -600, 0, 600, 1200].map(x => box(x - 25, x + 25, 205, 256, -30, 50)));
  const roll = U(...Array.from({ length: 13 }, (_, i) => cylZ(27, -.5, 24, -1260 + i * 210, Y0 - 27.6, 24)), box(-1290, 1290, Y0 - 40, Y0 - 20, -22, -4), ...Array.from({ length: 13 }, (_, i) => cylZ(8, -12, 6, -1260 + i * 210, Y0 - 27.6, 16)), ...[-1200, 0, 1200].map(x => box(x - 20, x + 20, 272.2, Y0 - 20, -22, -4)));
  const feet = U(...[-W + 30, W - 30].flatMap(x => [strip([x, 1500, -300], [x, 0, -760], 60, 40), box(x - 25, x + 25, 0, 50, -790, 130), strip([x, 420, -100], [x, 420, -625], 45, 36)]));
  const zb = 105, tubes = [-120, 120].map(s => cylY(19, 150, 1870, 28).translate([cx + s, 0, zb])), ends = [150, 1830].map(y => D(U(box(cx - 165, cx + 165, y, y + 46, zb - 26, zb + 26), box(cx - 165, cx - 100, y, y + 46, -24, zb), box(cx + 100, cx + 165, y, y + 46, -24, zb)), ...[-120, 120].map(s => cylY(19.5, 0, 2100, 28).translate([cx + s, 0, zb]))));
  const hold = box(cx - 165, cx + 165, 1660, 1850, -40, -24.2), low = box(cx - 165, cx + 165, 150, 191, -69, -24.2);
  const Ys = Y0 + H + 125, cz = R + .4, carr = D(U(rbox(cx - 158, cx + 158, Ys - 130, Ys + 130, zb - 34, zb + 34, 16, 'z')), ...[-120, 120].map(s => cylY(19.8, 0, 2400, 28).translate([cx + s, 0, zb])), box(cx - 28, cx + 28, Ys - 115, Ys + 115, 0, 300), box(cx + 27, cx + 70, Ys - 40, Ys + 40, 0, 300));
  const saw = D(U(along(motor(62, 170), [cx + 24, Ys, cz + 101], [1, 0, 0]), rbox(cx - 22, cx + 22, Ys - 40, Ys + 118, zb + 35, cz + 140, 10, 'x'), rod([cx - 27, Ys, cz], [cx + 27, Ys, cz], 113, 48)), U(rod([cx - 23, Ys, cz], [cx + 23, Ys, cz], 109, 48), box(cx - 60, cx + 60, Ys - 200, Ys + 200, -20, zb - 34), box(cx - 60, cx + 60, Ys - 200, Ys - 60, -20, 130))), hnd = wire(13, spline([[cx - 14, Ys + 100, cz + 100], [cx - 14, Ys + 130, cz + 150], [cx - 14, Ys + 60, cz + 185], [cx - 14, Ys - 10, cz + 170], [cx - 14, Ys - 25, cz + 108]], 6), { up: [1, 0, 0] });
  const blade = roundBlade(R, 40, 2.8, { bore: 11.7, dir: -1 }).rotate([0, 90, 0]).translate([cx, Ys, cz]), arb = U(cylX(11.5, cx - 20, cx + 24, Ys, cz), cylX(28, cx + 1.5, cx + 14, Ys, cz), cylX(24, cx - 14, cx - 1.5, Ys, cz));
  const sh = (a, b) => box(a, b, Y0 + .3, Y0 + H, 0, 18), DOWN = d(0, -H - 60, 0);
  // counterweight hangs behind the frame on a cable over a wheel
  const wy = 1930, wh = along(pulley(48, 20, 0, 40), [cx + 10, wy, 14], [-1, 0, 0]), wb = U(box(cx + 14, cx + 30, 1850, wy + 20, -5, 33), rod([cx - 14, wy, 14], [cx + 30, wy, 14], 8, 16), box(cx + 14, cx + 30, 1850, 1876, -20, 90));
  return { slide: 'saw down the sheet', view: [-.5, .16], pieces: Object.fromEntries(Object.entries({ frame: P(U(fr, hold, low, feet.rotate([-deg, 0, 0]).rotate([0, 0, 0])), 'pale'), slats: { ...P(slats, 'beech'), many: true }, rollers: P(roll, 'dark'), tubes1: P(tubes[0], 'bright'), tubes2: P(tubes[1], 'bright'), end1: P(ends[0], 'dark'), end2: P(U(ends[1], wb), 'dark'), pulley: P(D(wh, rod([cx - 20, wy, 14], [cx + 30, wy, 14], 8.4, 16)), 'steel'), carriage: P(carr, 'alu'), saw: P(D(saw, rod([cx - 40, Ys, cz], [cx + 23.5, Ys, cz], 30, 32)), 'plastic'), handle: P(D(hnd, saw, rod([cx - 23, Ys, cz], [cx + 23, Ys, cz], 113, 48), rbox(cx - 21, cx + 21, Ys - 39, Ys + 117, zb + 36, cz + 139, 10, 'x')), 'black'), blade: P(blade, 'bright'), arbor: P(arb, 'steel'), sheet1: P(sh(-1050, cx - 1.8), 'beech'), sheet2: P(sh(cx + 1.8, 1100), 'beech') }).map(([k, p]) => [k, { ...p, solid: T(p.solid) }])), loose: 'sheet1 sheet2 arbor blade',
    steps: [{ turn: [['blade', d(cx, Ys, cz), [1, 0, 0], -720]], move: [['carriage saw handle blade arbor', DOWN]] }] };
};

M['beam-saw'] = () => {
  const W = 1500, F = -860, R = 160, c = -172, rise = 100;
  // the body is open in front so that the saw carriage shows
  const body = D(U(rbox(-W - 160, W + 160, F, -45.2, -260, 260, 14), box(-W, W, -45.3, 0, -200, 200)), box(-W, W, -520, -50, -245, 300), box(-W + 60, W - 60, -100, 1, -7, 7), box(-W, W, -100, -12, -30, 172));
  const rails = U(...[-1, 1].map(s => box(-W + .5, W - .5, -460, -430, s * 130 - 18, s * 130 + 18)));
  const ends = [-1, 1].map(s => rbox(s * (W + 85) - 70, s * (W + 85) + 70, -45, 330, -130, 130, 20)), top = box(-W - 100, W + 100, 330.2, 440, -120, 120);
  const by = 150, beam = U(prismX([[by, -62], [by, -12], [by + 10, -9], [by + 10, 9], [by, 12], [by, 62], [by + 100, 50], [by + 100, -50]], -W + 10, W - 10), ...[-900, 0, 900].map(x => cylY(17, by + 90, 425, 24).translate([x, 0, 0]))), topH = D(top, ...[-900, 0, 900].map(x => cylY(17.8, 300, 500, 24).translate([x, 0, 0]))), cyl = U(...[-900, 0, 900].map(x => cylY(46, 439, 640, 32).translate([x, 0, 0]))), cylH = D(cyl, ...[-900, 0, 900].map(x => cylY(17.8, 300, 590, 24).translate([x, 0, 0])));
  const front = [-1000, 0, 1000].map(x => U(rbox(x - 230, x + 230, -60, 0, 265, 1150, 30), box(x - 40, x + 40, F, -59, 1000, 1080), box(x - 150, x + 150, F, F + 30, 940, 1140)));
  const back = U(...[-1250, -750, -250, 250, 750, 1250].map(x => box(x - 25, x + 25, -60, 0, -2100, -260.3)), box(-1275, 1275, -140, -60, -2060, -1980), ...[-1200, 1200].flatMap(x => [box(x - 35, x + 35, F + 50.3, -139, -2055, -1985)])), side = U(...[-1, 1].map(s => box(s * 1470 - 30, s * 1470 + 30, -90, 30, -2100, -260.3))), sideL = U(...[-1, 1].map(s => U(box(s * 1470 - 30, s * 1470 + 30, F, -89, -2090, -2030), box(s * 1470 - 30, s * 1470 + 30, -90, 30, -2100, -260.3))), box(-1500, 1500, F, F + 50, -2085, -2035));
  const push = U(box(-1505, 1505, 90, 190, -1560, -1460), ...[-1, 1].map(s => box(s * 1470 - 34, s * 1470 + 34, 30.3, 100, -1580, -1440))), clamps = U(box(-1000, 1000, 100, 130, -1460, -1450), ...[-900, -300, 300, 900].map(x => U(box(x - 35, x + 35, .5, 130, -1459.8, -1440), box(x - 35, x + 35, 77.5, 92, -1459.8, -1370))));
  const st = (z0, z1) => U(...[0, 1, 2, 3].map(i => box(-1100, 1100, .3 + i * 19, 18.9 + i * 19 + .4, z0, z1)));
  const x0 = -1270, car = U(box(x0 - 60, x0 + 330, -429.6, -400, -160, 160), box(x0 - 40, x0 + 310, -401, -300, 20, 130)), lift = U(cylZ(14.5, -11, 30, x0, c, 24), cylZ(38, 1.8, 11, x0, c), box(x0 - 45, x0 + 45, c - 120, c + 45, 14, 40)), mot = toZ(motor(70, 120), [x0, c - 20, 40.3], 1), sc = U(cylZ(9.5, -10, 30, x0 + 250, -62, 20), cylZ(24, 1.8, 11, x0 + 250, -62), box(x0 + 215, x0 + 285, -299.7, -30, 14, 40));
  const bl = roundBlade(R, 48, 3.4, { bore: 14.7, dir: -1 }).translate([x0, c, 0]), sb = roundBlade(60, 24, 3.4, { bore: 9.7 }).translate([x0 + 250, -62, 0]), run = 2420;
  return { slide: 'clamp and cut', view: [-.42, .4], pieces: { body: P(body, 'pale'), rails: { ...P(rails, 'steel'), many: true }, end1: P(ends[0], 'pale'), end2: P(ends[1], 'pale'), top: P(U(topH, cylH), 'dark'), beam: P(beam, 'blue'), front1: P(front[0], 'alu'), front2: P(front[1], 'alu'), front3: P(front[2], 'alu'), back: P(back, 'dark', 'z'), side: P(sideL, 'pale'), pusher: P(push, 'blue'), clamps: P(clamps, 'dark'), stack: { ...P(st(-1439.6, -2.2), 'beech'), many: true }, strip: { ...P(st(2.2, 420), 'beech'), many: true },
      carriage: P(car, 'dark'), lift: P(lift, 'dark'), motor: P(mot, 'paint'), scorer: P(sc, 'dark'), blade: P(bl, 'bright'), sblade: P(sb, 'bright') }, loose: 'front1 front2 front3 stack strip blade sblade lift motor rails',
    steps: [{ move: [['beam', [0, 76.8 - by, 0]]], share: .5 }, { move: [['blade lift motor', [0, rise, 0]], ['sblade', [0, 4, 0]]], share: .35 }, { turn: [['blade', [x0, c + rise, 0], [0, 0, 1], -1800], ['sblade', [x0 + 250, -58, 0], [0, 0, 1], 1800]], move: [['blade lift motor carriage scorer sblade', [run, 0, 0]]] }] };
};

M['treadle-circular-saw'] = () => {
  const c = -44, R = 95, F = -780, Cy = -430, zf = -78, k = 62, Pp = [250, -700], a = 330, Lr = 262;
  // where the pedal end and the rod are when the wheel has turned by t (degrees)
  const state = t => { const w = rad(-60 + t), q = [k * cos(w), Cy + k * sin(w)], dx = Pp[0] - q[0], dy = Pp[1] - q[1], e = hypot(dx, dy), u = (Lr * Lr - a * a + e * e) / (2 * e), h = sqrt(Lr * Lr - u * u), j = [q[0] + (dx * u + dy * h) / e, q[1] + (dy * u - dx * h) / e]; const j2 = [q[0] + (dx * u - dy * h) / e, q[1] + (dy * u + dx * h) / e]; const J = j[0] < j2[0] ? j : j2; return { q, J, rod: atan2(J[1] - q[1], J[0] - q[0]), tr: atan2(J[1] - Pp[1], J[0] - Pp[0]) }; };
  const s0 = state(0), dg = v => ((v * 180 / PI + 540) % 360) - 180;
  // cast side frames
  const side = z => { const out = spline([[-300, F], [-300, F], [-240, F], [-240, F], [-205, F + 200], [-150, F + 330], [-60, F + 395], [60, F + 395], [150, F + 330], [205, F + 200], [240, F], [240, F], [300, F], [300, F], [268, F + 240], [230, F + 480], [250, -46], [250, -46], [-250, -46], [-250, -46], [-230, F + 480], [-268, F + 240]], 5), win = spline([[-190, -90], [190, -90], [175, -250], [70, -318], [-70, -318], [-175, -250]], 6, true); return U(pillow(out, 20, 4, { k: 2, holes: [win] }), rbox(-34, 34, Cy - 34, Cy + 34, -20, 20, 14, 'z'), box(-22, 22, Cy + 30, -80, -8, 8), rbox(-26, 26, c - 26, c + 22, -20, 20, 10, 'z')).translate([0, 0, z]).subtract(cylZ(13.4, z - 40, z + 40, 0, Cy)).subtract(cylZ(9.5, z - 40, z + 40, 0, c, 28)); };
  const Z = 190, frame = U(side(-Z), side(Z), ...[[-215, -120], [215, -120]].map(([x, y]) => rod([x, y, -Z], [x, y, Z], 9, 16)));
  const wheel = U(D(cylZ(240, zf - 17, zf + 17, 0, Cy, 72), cylZ(208, zf - 20, zf + 20, 0, Cy, 60), D(cylZ(250, zf - 5, zf + 5, 0, Cy, 72), cylZ(235, zf - 6, zf + 6, 0, Cy, 72))), cylZ(34, zf - 26, zf + 26, 0, Cy), ...[0, 1, 2, 3, 4, 5].map(i => { const w = PI / 3 * i, p = Array.from({ length: 9 }, (_, j) => { const u = j / 8, rr = 28 + u * 186, b = w + .28 * sin(u * PI); return [rr * cos(b), Cy + rr * sin(b), zf]; }); return sweep(oval2(9, 7), p, { up: [0, 0, 1], scale: u => 1.15 - .35 * u }); }));
  const z2 = zf + 62, shaft = U(cylZ(12.5, -Z - 40, zf + 40, 0, Cy, 28), cylZ(12.5, z2 + 28, Z + 60, 0, Cy, 28), ...[zf + 34, z2 + 16].map(z => hull(circle(20, 18, 0, Cy).concat(circle(15, 18, s0.q[0], s0.q[1])).flatMap(([x, y]) => [[x, y, z], [x, y, z + 12]]))), cylZ(8.5, zf + 40, z2 + 20, s0.q[0], s0.q[1], 24));
  const hand = U(cylZ(22, Z + 40, Z + 58, 0, Cy), hull(circle(16, 16, 0, Cy).concat(circle(11, 16, 0, Cy + 150)).flatMap(([x, y]) => [[x, y, Z + 42], [x, y, Z + 54]])), cylZ(6, Z + 50, Z + 70, 0, Cy + 150, 16)).subtract(cylZ(13, 0, 400, 0, Cy, 28)), grip = toZ(handle('barrel', 95, 15, 24), [0, Cy + 150, Z + 70.3]);
  const zr = zf + 47, zm = (zr + z2 + 15) / 2, rd = U(D(cylZ(17, zm - 6, zm + 6, ...s0.q, 28), cylZ(9.3, 0 - 300, 300, ...s0.q, 24)), D(cylZ(14, zm - 6, zm + 6, ...s0.J, 28), cylZ(7.6, -300, 300, ...s0.J, 24)), D(sweep(rect(-4, 4, -8, 8), [[...s0.q, zm], [...s0.J, zm]], { up: [0, 0, 1] }), cylZ(15, -300, 300, ...s0.q, 28), cylZ(12, -300, 300, ...s0.J, 28)));
  const al = [cos(s0.tr), sin(s0.tr)], tp = (d, h, z) => [Pp[0] + al[0] * d + al[1] * h, Pp[1] + al[1] * d - al[0] * h, z], bar = z => sweep(rect(-11, 11, -5, 5), [tp(0, 0, z), tp(540, 0, z)], { up: [0, 0, 1] });
  const tread = U(D(U(bar(zm - 34), bar(zm + 34)), cylZ(9.6, -300, 300, ...Pp, 24)), cylZ(7, zm - 36, zm + 36, ...s0.J, 24), ...[zm - 34, zm + 34].map(z => D(cylZ(17, z - 5, z + 5, ...Pp, 28), cylZ(9.6, -300, 300, ...Pp, 24)))), board = hull([[440, 11.2], [560, 11.2], [440, 29], [560, 29]].flatMap(([d, h]) => [tp(d, -h, zm - 120), tp(d, -h, zm + 120), tp(d, h > 20 ? -h : -h, zm + 120)])), axle = U(cylZ(9, -Z, Z, ...Pp, 24));
  const side2 = m => U(m, ...[-Z, Z].map(z => rbox(Pp[0] - 45, Pp[0] + 40, Pp[1] - 26, Pp[1] + 26, z - 12, z + 12, 10, 'z')));
  const pr = 27, blade = roundBlade(R, 36, 2.2, { bore: 8.7 }).translate([0, c, 0]), arb = U(cylZ(8.5, -Z - 14, Z + 14, 0, c, 28), cylZ(23, 1.2, 9, 0, c), cylZ(21, -9, -1.2, 0, c), cylZ(pr - .5, zf - 14, zf + 14, 0, c));
  const X = 380, tb = D(U(...[-3, -2, -1, 0, 1, 2].map(i => cbox(-X, X, -25, 0, i * 76, i * 76 + 75.6, 1.5).translate([0, 0, 38])), ...[-300, 300].map(x => box(x - 28, x + 28, -45.6, -24, -180, 250))), box(-130, 130, -60, 1, -20, 20), box(-70, 70, -60, -11, zf - 19, zf + 19), box(-45, 45, -60, -19, -215, 215)), plt = D(rbox(-129.6, 129.6, -8, 0, -19.6, 19.6, 6), box(-100, 100, -20, 1, -2.4, 2.4));
  const fence = U(cbox(-X + 10, X - 60, .3, 34, 130, 152, 2)), fb = U(box(-X - 14, -X - .4, -30, 14, 95, 190), box(-X - 14, -X + 12, .3, 14, 130, 152)), one = 810;
  return { slide: 'work the treadle', view: [-.55, .3], pieces: { frame: P(D(side2(frame), cylZ(9.5, -400, 400, ...Pp, 28)), 'paint'), table: P(tb, 'beech'), plate: P(plt, 'iron'), fence: P(D(fence, box(-X - 20, -X + 12.4, 0, 100, 0, 300)), 'beech'), fhead: P(fb, 'iron'), fnut: P(along(wingNut2(), [-X - 14.2, -14, 142], [-1, 0, 0]), 'brass'), wheel: P(D(wheel, cylZ(13, -400, 400, 0, Cy, 28)), 'dark'), shaft: P(shaft, 'steel'), hand: P(hand, 'dark'), grip: P(grip, 'beech', 'z'), rod: P(rd, 'dark'), treadle: P(tread, 'dark'), board: P(board, 'beech', 'z'), axle: P(axle, 'steel'), blade: P(blade, 'bright'), arbor: P(arb, 'steel'), belt: P(belt(0, Cy, 236.6, 0, c, pr, zf - 4.6, zf + 4.6, 3.6), 'leather') }, loose: 'blade belt',
    steps: [{ turn: [['wheel shaft hand grip', [0, Cy, 0], [0, 0, 1], one], ['arbor blade', [0, c, 0], [0, 0, 1], one * 5]], path: [['rod', [...s0.q, 0], [0, 0, 1], t => { const s = state(one * t); return { deg: dg(s.rod - s0.rod), d: [s.q[0] - s0.q[0], s.q[1] - s0.q[1], 0] }; }], ['treadle board', [...Pp, 0], [0, 0, 1], t => ({ deg: dg(state(one * t).tr - s0.tr) })]] }] };
};
const oval2 = (a, b) => Array.from({ length: 12 }, (_, i) => [a * cos(2 * PI * i / 12), b * sin(2 * PI * i / 12)]), wingNut2 = () => U(cylY(11, 0, 10, 20), box(-24, 24, 3, 14, -3, 3));

M['dado-set'] = () => {
  const R = 101.5, t = 3.2, b = 7.95, bl = z => roundBlade(R, 24, t, { bore: b, depth: 9 }).subtract(U(...[0, 1, 2, 3].map(i => cylZ(9, -9, 9, 62 * cos(PI / 4 + i * PI / 2), 62 * sin(PI / 4 + i * PI / 2), 24)))).translate([0, 0, z]);
  // chipper: a hub with two arms, each ending in one wide cutter
  const chip = (z, a) => { const arm = [[-26, 0], [-24, 26], [-15, 60], [-14, 84], [-17, 99.5], [-6, 100.6], [-3.5, 92], [7, 88], [14, 70], [20, 40], [26, 0]]; const s = [0, 180].map(q => prismZ(spline(arm, 4), z - t / 2, z + t / 2).rotate([0, 0, q])); return D(U(...s, cylZ(31, z - t / 2, z + t / 2, 0, 0, 40)), cylZ(b, z - 9, z + 9, 0, 0)).rotate([0, 0, a]); };
  const g = t + .06, shim = D(cylZ(24, -.25, .25, 0, 0, 40), cylZ(b, -9, 9, 0, 0)), zs = g + t / 2 + .31;
  const n = ['blade1', 'chip1', 'chip2', 'chip3', 'shim', 'blade2'], y = [-3, -1.5, 0, 1.5, 2.6, 4];
  return { slide: 'spread the set', view: [-.95, .2], pieces: { blade1: P(bl(-2 * g), 'bright'), chip1: P(chip(-g, 20), 'dark'), chip2: P(chip(0, 80), 'dark'), chip3: P(chip(g, 140), 'dark'), shim: P(shim.translate([0, 0, zs]), 'brass'), blade2: P(bl(zs + .31 + t / 2), 'bright') }, steps: [{ move: n.map((k, i) => [k, [0, 0, y[i] * 28]]) }] };
};

// Rip saws with a powered feed. The arbor is above the table; the head hangs from a column on the right (o.bridge: from both sides).
const ripMill = o => () => {
  const zb = o.blades, n = zb.length, R = 150, th = 38, ay = th * 0 + R - 5, zl = o.zl, zr = o.zr, F = -850, L = 1000, cw = o.chain, zc = (zb[0] + zb.at(-1)) / 2;
  const base = U(rbox(-640, 640, F, -62.2, zl + 60, zr + 137, 24), rbox(-700, 700, F, F + 80, zl + 30, zr + 180, 16));
  const table = D(U(D(prismY(roundRect(-L, L, zl, zr + 150, 30, 5), -70, 0), box(-L + 12, L - 12, -80, -30, zl + 12, zr + 138)), box(-700, 700, -62, -1, zc - cw - 20, zc + cw + 20)), box(-760, 760, -26, 1, zc - cw - .5, zc + cw + .5));
  // the feed chain: blocks with small points, and a groove under each blade
  const chain = D(U(box(-759, 759, -25.7, -12, zc - cw, zc + cw), ...Array.from({ length: 30 }, (_, i) => box(-757 + i * 50.6, -757 + i * 50.6 + 47, -13, -.3, zc - cw, zc + cw))), ...zb.map(z => box(-800, 800, -9, 1, z - 4, z + 4)));
  const rl = o.rollers, rr = 38, H = 400, col = rbox(-420, 420, .2, H, zr + 5, zr + 145, 26);
  const z0 = o.bridge ? zl + 60.3 : zl + 70, z1 = zr + 4.7, open = -1;
  const roof = U(D(rbox(-420, 420, 118, H, z0, z1, 26), box(-405, 405, 100, H - 14, z0 + (o.bridge ? 14 : -5), z1 - 14)), box(-421, 421, 300, H, z1 - 1, z1 + .1));
  const head = D(roof, box(-460, -300, 100, H - 60, z0 - 9, z1 - 60), cylZ(25, z1 - 40, z1 + 5, 0, ay));
  const cover = rbox(-446, -420.4, 105, H - 60.4, z0, z1 - 60.4, 8, 'z'), sideC = o.bridge ? null : box(-420, 420, 105, H - 1, z0 - 14, z0 - .4);
  const hub = U(rod([0, ay, zb[0] - 24], [0, ay, zr + 5], 24, 32), ...[]), arb = U(D(hub, cylZ(60, zb[0] - 2, zb.at(-1) + 2, 0, ay)), cylZ(23, zb[0] - 24, zr + 5, 0, ay), ...zb.slice(1).map((z, i) => cylZ(42, zb[i] + 2, z - 2, 0, ay, 40)), cylZ(42, zb[0] - 14, zb[0] - 2, 0, ay, 40), cylZ(42, zb.at(-1) + 2, zb.at(-1) + 14, 0, ay, 40));
  const rows = rl.map(x => U(cylZ(rr, z0 + (o.bridge ? 40 : 24), z1 - 90, x, th + .4 + rr, 36), cylZ(13, z0 + (o.bridge ? 14.5 : 8), z1 - 14.5, x, th + .4 + rr, 20))), arms = rl.map(x => U(box(x - 18, x + 18, H - 40, H - 14.2, z0 + (o.bridge ? 16 : 8), z1 - 17), ...[z0 + (o.bridge ? 16 : 8), z1 - 30].map(z => D(box(x - 18, x + 18, th + 20, H - 14.2, z, z + 13), cylZ(13.5, z - 1, z + 14, x, th + .4 + rr, 24)))));
  const fx = -391, fin = U(cylZ(9, z0 + 15, z1 - 15, fx, 180, 20), ...[z0 + 15, z1 - 30].map(z => box(fx - 12, fx + 12, 180, H - 14.2, z, z + 12)), ...Array.from({ length: o.fingers }, (_, i) => { const z = z0 + 45 + i * (z1 - z0 - 130) / (o.fingers - 1); return prismZ([[fx - 13, 190], [fx + 13, 190], [fx + 52, 70], [fx + 40, th + .5], [fx + 30, 70]], z - 4, z + 4); }));
  const x0 = -950, bl = 820, edges = [o.wood[0], ...zb, o.wood[1]], strips = edges.slice(1).map((z, i) => box(x0, x0 + bl, .2, th, edges[i] + (i ? 2.1 : 0), z - (i < edges.length - 2 ? 2.1 : 0))), go = o.go || 1080, names = strips.map((_, i) => 'wood' + i);
  const fz = o.wood[1] + 1, fence = U(box(-L + 10, -430, .2, 62, fz, fz + 34), box(-L + 10, -L + 80, .2, 24, fz + 30, fz + 90)), low = o.wood[0];
  const pcs = { base: P(base, o.paint), table: P(table, 'iron'), chain: P(chain, 'steel'), column: P(col, o.paint), head: P(head, o.paint), cover: P(cover, o.paint), arbor: P(arb, 'dark'), fingers: P(fin, 'dark'), fence: P(fence, 'dark') };
  if (o.bridge) pcs.column2 = P(rbox(-420, 420, .2, H, zl + 5, zl + 60, 20), o.paint); if (sideC) pcs.side = P(sideC, o.paint);
  zb.forEach((z, i) => pcs['blade' + i] = P(roundBlade(R, 36, 3.6, { bore: 23.3, dir: -1 }).translate([0, ay, z]), 'bright')); rl.forEach((_, i) => { pcs['roll' + i] = P(rows[i], 'steel'); pcs['arm' + i] = P(arms[i], 'dark'); }); strips.forEach((s, i) => pcs[names[i]] = P(s, 'beech'));
  pcs.panel = P(rbox(-520, -440, 40, 300, zr + 60, zr + 130, 10, 'z').add(box(-445, -420.2, 100, 200, zr + 70, zr + 120)), 'pale'); pcs.stop = P(button(-520, 110, zr + 95, [-1, 0, 0], 18), 'red');
  return { slide: 'open and feed the board', view: o.view, pieces: pcs, loose: names.join(' ') + ' chain ' + zb.map((_, i) => 'blade' + i).join(' '), steps: [{ turn: [['cover', [-446, H - 60, 0], [0, 0, 1], -155], ...(sideC ? [['side', [0, H + 2, z0 - 14], [1, 0, 0], 165]] : [])], share: .5 }, { turn: [[['arbor', ...zb.map((_, i) => 'blade' + i)], [0, ay, 0], [0, 0, 1], -720], ...rl.map((x, i) => ['roll' + i, [x, th + .4 + rr, 0], [0, 0, 1], go / rr * 180 / PI])], move: [[names, [go, 0, 0]]] }, { move: names.map((k, i) => [k, [90, 0, (i - (names.length - 1) / 2) * o.fan]]), share: .25 }] };
};
M['straight-line-rip-saw'] = ripMill({ blades: [0], zl: -420, zr: 230, chain: 70, rollers: [-290, -205, 205, 290], fingers: 9, wood: [-190, 95], paint: 'paint', go: 1300, fan: 60, view: [-2.3, .36] });
M['gang-rip-saw'] = ripMill({ blades: [-180, -108, -36, 36, 108, 180], zl: -360, zr: 330, chain: 225, rollers: [-290, -205, 205, 290], fingers: 14, wood: [-240, 240], paint: 'pale', bridge: true, go: 1300, fan: 15, view: [-.8, .5] });

/* ---------- arm saws: the wood lies along x against a fence, the user stands at +z, the blade lies in the yz plane ---------- */
export const discX = (m, p) => m.rotate([0, 90, 0]).translate(p); // a round thing made in the xy plane, now facing x
const side = (pts, x0, x1) => prismX(pts.map(([z, y]) => [y, z]), x0, x1); // outline [z, y]
const about = (m, p, ax, a) => m.translate(p.map(v => -v)).rotate(ax.map(v => v * a)).translate(p);
const rotY = ([x, y, z], a) => { const c = cos(rad(a)), s = sin(rad(a)); return [x * c + z * s, y, z * c - x * s]; };

// Saw head of a mitre saw in its low position. C: blade centre; pv: hinge [y, z]
const mitreHead = (C, pv, R, k = 1) => {
  const [, cy, cz] = C, ang = (r, a0, a1, n = 26) => arc(cz, cy, r, a0, a1, n), sect = (r0, r1, a0, a1) => [...ang(r1, a0, a1), ...ang(r0, a0, a1).reverse()];
  const Rg = R + 17, hull1 = (r, x) => side([...ang(r, -4, 184), [cz - 40, cy - 34], [cz + 40, cy - 34]], -x, x), cav = side([...ang(Rg - 5, -8, 188), [cz - 38, cy - 90], [cz + 38, cy - 90]], -12.5, 12.5);
  const my = cy + 66, mz = cz - 44;
  const armP = [[pv[1], pv[0]], [cz - R * .55, cy + R * .95]], shell = U(hull1(Rg, 17), rod([10, cy, cz], [44, cy, cz], 32, 32), hull([[cy, cz, 27], [my, mz, 44]].flatMap(([y, z, r]) => circle(r, 20).flatMap(([a, b]) => [[17, y + a, z + b], [46, y + a, z + b]]))));
  const arm = U(hull([...circle(24, 20).flatMap(([a, b]) => [[-22, pv[0] + a, pv[1] + b], [22, pv[0] + a, pv[1] + b]]), ...[[cy + R * .4, cz - R * .85], [cy + R * .95, cz - R * .5]].flatMap(([y, z]) => [[-14, y, z], [14, y, z]])]), cylX(26, -30, 30, ...pv, 36));
  const head = D(U(shell, arm), cav, rod([-40, cy, cz], [46, cy, cz], 26, 32), cylX(12.6, -60, 60, ...pv, 28));
  const mot = U(along(motor(50, 120), [46.3, my, mz], [1, 0, 0]));
  // D handle in front
  const hz = cz + R * .62, hy = cy + R * .72, grip = sweep(oval2(17, 14), spline([[0, hy - 8, hz - 12], [0, hy + 40, hz + 8], [0, hy + 62, hz + 44], [0, hy + 40, hz + 84], [0, hy - 12, hz + 92], [0, hy - 48, hz + 62], [0, hy - 52, hz + 20]], 6), { up: [1, 0, 0] });
  const guard = D(U(side(sect(0, R + 10, 182, 356), -11.4, 11.4), cylX(38, -11.4, 11.4, cy, cz)), side(circle(R + 5, 40, cz, cy), -8, 8), cylX(27, -20, 20, cy, cz), ...[0, 1, 2, 3].map(i => side(sect(R * .52, R * .9, 200 + i * 35, 226 + i * 35), -20, 20)));
  const blade = discX(roundBlade(R, 48, 2.6, { bore: 12.6, dir: 1 }), C), arb = U(cylX(12.5, -9, 45, cy, cz), cylX(24, 1.4, 45, cy, cz), cylX(24, -7, -1.4, cy, cz), along(hexHead(11, 8), [-7, cy, cz], [-1, 0, 0]));
  return { head: P(head, 'alu'), motor: P(mot, 'black'), grip: P(D(grip, side(circle(Rg - .4, 48, cz, cy), -17, 17), head), 'plastic'), guard: P(guard, 'clear'), blade: P(blade, 'bright'), arbor: P(arb, 'dark') };
};
const mitreSaw = o => () => {
  const T = 84, R = o.R, pv = [T + o.py, o.pz], C = [0, T + R - 34, o.pz + o.reach], th = -o.lift, r0 = o.r0, m0 = o.mitre || 0;
  const h = mitreHead(C, pv, R), ear = [-1, 1].map(s => s > 0 ? [31, 46] : [-46, -31]), wing = o.wing;
  const base = U(D(U(prismY(roundRect(-wing, wing, -58, 74, 22), 12, T), prismY(circle(r0 + 24, 60), 12, o.slide ? 47 : 64)), prismY(circle(r0 + 1, 60), 26, 200), prismY(roundRect(-wing + 10, -r0 - 34, -48, 64, 14), 0, T - 14), prismY(roundRect(r0 + 34, wing - 10, -48, 64, 14), 0, T - 14), box(-60, 60, 45, 100, -400, -r0 + 40)), ...[-1, 1].flatMap(s => [-42, 56].map(z => cylY(13, 0, 40, 20).translate([s * (wing - 24), 0, z]))));
  const slot = box(-6, 6, 20, 200, -r0 + 8, r0 + 70), re = r0 + (o.ext || 0);
  const table = U(D(U(prismY(circle(r0, 60), 27, T), box(-44, 44, 65, T, 0, re + 90)), prismY(circle(r0 - 12, 60), 20, T - 12), box(-34, 34, 60, T - 10, 0, re + 82), slot), prismX([[T, r0 + 25], [T, re + 92], [T - 18, re + 106], [36, re + 100], [36, r0 + 28]], -44, 44), box(-50, 50, 65, T - 12.5, -r0 - 60, -r0 + 11));
  const table2 = D(table, box(-6, 6, 20, 200, 0, re + 60));
  const kn = U(along(turn(spline([[10, 0], [10, 0], [12, 18], [24, 30], [27, 46], [22, 60], [5, 64]], 4), 28), [0, 58, re + 106.3], [0, 0, 1]));
  const bz = -r0 - 60, post = U(prismX([[48, bz], [48, bz - 62], [T + o.post, bz - 62], [T + o.post, bz - 8], [T + 40, bz]], -36, 36));
  const fen = [[-wing + 4, -26], [26, wing - 4]].map(([a, b]) => U(box(a, b, T + .3, T + 58, -15, 0), box(...(a < 0 ? [a, -r0 - 8] : [r0 + 8, b]), T + .3, T + 9, -52, 0), ...[a + 30, b - 40].map(x => prismX([[T + 8, -50], [T + 8, -14], [T + 50, -14]], x, x + 8))));
  const wx = o.wood, wd = o.deep, wp = (a, b, s) => { const t = tan(rad(m0)), g = 1.9 / cos(rad(m0)); return prismY(s < 0 ? [[a, .3], [-g, .3], [-g + t * wd, wd], [a, wd]] : [[g, .3], [b, .3], [b, wd], [g + t * wd, wd]], T + .3, T + o.high); };
  const all = { ...h }, extra = {};
  let link;
  if (o.slide) { const ty = [pv[0] + 2, pv[0] - 50], tx = [-24, 24]; // two tubes that slide through the post
    link = U(...tx.map(x => cylZ(13, pv[1] - 352, pv[1] - 34, x, pv[0] - 20, 28)), D(box(-46, 46, pv[0] - 40, pv[0] + 26, pv[1] - 56, pv[1] + 26), box(-30.6, 30.6, 0, 900, pv[1] - 29, 900)), box(-40, 40, pv[0] - 38, pv[0] - 2, pv[1] - 352, pv[1] - 334), cylX(12, -46, 46, ...pv, 28));
    extra.slider = P(link, 'steel'); } else { extra.pin = P(U(...ear.map(([a, b]) => side([[pv[1] - 26, pv[0]], ...arc(pv[1], pv[0], 26, 180, 0, 14), [pv[1] + 26, pv[0]], [bz - 10, T + o.post - 30], [bz - 62, T + o.post - 30]], a, b)), cylX(12, -31.5, 31.5, ...pv, 28)), 'dark'); }
  let ps = post; if (o.slide) { ps = D(U(post, rbox(-46, 46, pv[0] - 48, pv[0] + 10, bz - 62, bz - 4, 12, 'z')), ...[-24, 24].map(x => cylZ(13.6, -900, 900, x, pv[0] - 20, 28))); } else ps = D(ps, box(-30.8, 30.8, T + o.post - 60, 900, bz - 63, bz + 1), cylX(27.5, -50, 50, ...pv));
  if (!o.slide) ps = D(ps, extra.pin.solid);
  const bag = o.slide ? null : null;
  const pcs = { base: P(base, 'alu'), table: P(table2, 'dark'), knob: P(kn, 'black'), post: P(ps, 'alu'), ...extra, fence1: P(fen[0], 'alu'), fence2: P(fen[1], 'alu') };
  const Cu = [0, ...(([y, z]) => { const a = rad(th), dy = y - pv[0], dz = z - pv[1]; return [pv[0] + dy * cos(a) - dz * sin(a), pv[1] + dy * sin(a) + dz * cos(a)]; })([C[1], C[2]])];
  for (const [k, p] of Object.entries(h)) pcs[k] = { ...p, solid: about(p.solid, [0, ...pv], [1, 0, 0], th) };
  pcs.wood = P(wp(...wx, -1), 'beech'); pcs.off = P(wp(...wx, 1), 'beech');
  const up = 'head motor grip guard blade arbor', rot = up + ' table knob post ' + (o.slide ? 'slider' : 'pin'), q = p => rotY(p, m0), X = q([1, 0, 0]), F = q([0, 0, o.slide || 0]), fw = p => q(p).map((v, i) => v + F[i]), drop = { turn: [['blade arbor', fw(Cu), X, 720], ['head motor grip blade arbor', fw([0, ...pv]), X, o.lift]], path: [['guard', fw(Cu), X, t => ({ deg: o.ret * min(1, t * 1.7) })], ['guard', fw([0, ...pv]), X, t => ({ deg: o.lift * t })]] };
  if (!o.slide) return { slide: 'turn and cut a mitre', view: o.view, pieces: pcs, loose: 'blade arbor off', steps: [{ turn: [[rot, [0, 0, 0], [0, 1, 0], m0]], share: .7 }, drop] };
  const Cd = C.map((v, i) => v + F[i]);
  return { slide: 'pull, drop and push', view: o.view, pieces: pcs, loose: 'blade arbor off', steps: [{ move: [[up + ' slider', F]], share: .8 }, { ...drop, share: .8 }, { turn: [['blade arbor', Cd, [1, 0, 0], 720]], move: [[up + ' slider', F.map(v => -v)]] }] };
};
M['compound-mitre-saw'] = mitreSaw({ R: 127, r0: 150, py: 118, pz: -240, reach: 250, lift: 36, ret: -160, wing: 262, post: 90, mitre: 30, wood: [-360, 260], deep: 72, high: 34, view: [-.5, .38] });
M['sliding-compound-mitre-saw'] = mitreSaw({ R: 127, r0: 150, py: 150, pz: -150, reach: 178, lift: 40, ret: -160, wing: 262, post: 110, ext: 95, slide: 190, wood: [-420, 300], deep: 225, high: 34, view: [-.75, .36] });

M['radial-arm-saw'] = () => {
  const T = 860, R = 152, cy = T + R - 3, z0 = -190, S = 420, ayy = T + 470, zc = -470, up = [0, 1, 0];
  const legs = U(...[-1, 1].flatMap(x => [leg([x * 360, T - 61, -420], [x * 400, 0, -440], 46, 4), leg([x * 360, T - 61, 330], [x * 400, 0, 360], 46, 4)]), ...[-1, 1].map(x => box(x * 378 - 3, x * 378 + 3, 330, 375, -425, 345)), box(-376, 376, 330, 375, -432, -427), box(-374, 374, 336, 341, -428, 344), box(-360, 360, T - 90, T - 61, -423.8, -418), box(-360, 360, T - 90, T - 42, 327, 333), ...[-1, 1].map(x => box(x * 358 - 3, x * 358 + 3, T - 90, T - 42, -420, 330)));
  const frame = U(box(-120, 120, T - 60, T - 30, -580, 330), ...[-330, 330].map(x => box(x - 25, x + 25, T - 60, T - 30, -422, 330)), box(-340, 340, T - 60, T - 30, -422, -370), box(-340, 340, T - 60, T - 30, 290, 330));
  const kerf = box(-2.6, 2.6, T - 6, T + 200, -430, 420), kz = R + 12;
  const front = D(cbox(-480, 480, T - 29.8, T, -110, 400, 2), kerf), fence = D(cbox(-480, 480, T - 29.8, T + 31, -130, -110.4, 1.5), box(-3, 3, T - 6, T + 90, -200, 0)), rear = D(cbox(-480, 480, T - 29.8, T, -385, -130.4, 2), kerf);
  const col = U(cylY(46, T - 210, ayy + 20, 48).translate([0, 0, zc])), foot = D(U(cylY(66, T - 200, T + 70, 48).translate([0, 0, zc]), rbox(-90, 90, T - 29.5, T + 6, -570, -386, 20), rbox(-85, 85, T - 180, T - 60.3, -560, -424, 16)), cylY(46.4, 0, 3000, 48).translate([0, 0, zc]));
  // the arm: a hollow beam, open below, with tracks on its inner sides
  const aL = 520, armO = loft([[-560, 78, 40, 150], [-400, 80, 40, 150], [-250, 66, 40, 130], [aL - 60, 60, 40, 100], [aL, 54, 40, 82]].map(([z, w, a, h]) => roundRect(-w, w, ayy - a, ayy - a + h, 16, 4).map(([x, y]) => [x, y, z]))), arm = D(armO, box(-46, 46, ayy - 60, ayy + 22, -385, aL - 26), cylY(46.5, 0, ayy + 95, 48).translate([0, 0, zc]));
  const tracks = U(...[-1, 1].map(s => box(...(s < 0 ? [-47, -38] : [38, 47]), ayy - 34, ayy - 22, -386, aL - 25)));
  const armT = U(arm, tracks), knob = U(along(turn([[8, 0], [8, 20], [24, 24], [26, 40], [20, 50]], 28), [0, ayy, aL + .3], [0, 0, 1]));
  const crank = U(cylY(14, ayy + 110.4, ayy + 140, 24).translate([0, 0, zc]), rod([0, ayy + 130, zc], [95, ayy + 130, zc], 7, 16), along(handle('barrel', 80, 13, 20), [95, ayy + 126, zc], up));
  // carriage and yoke
  const y1 = ayy - 50, yoke = U(cylY(50, y1 - 22, y1, 40).translate([0, 0, z0]), box(-34, 34, y1 - 1, ayy - 20, z0 - 55, z0 + 55), ...[-1, 1].flatMap(s => [-40, 40].map(z => cylY(8, ayy - 21.7, ayy - 4, 16).translate([s * 33, 0, z0 + z]))), cylY(34, y1 - 60, y1 - 20, 32).translate([0, 0, z0]),
    sweep(rect(-11, 11, -30, 30), [[24, cy + 6, z0 - 98], [24, cy + 70, z0 - 98], [24, y1 - 95, z0 - 92], [24, y1 - 68, z0 - 62], [24, y1 - 62, z0 - 20], [24, y1 - 62, z0 + 20], [24, y1 - 68, z0 + 62], [24, y1 - 95, z0 + 92], [24, cy + 70, z0 + 98], [24, cy + 6, z0 + 98]].map(p => [p[0] + 70, p[1], p[2]]), { up: [1, 0, 0] }), box(-20, 110, y1 - 80.7, y1 - 50, z0 - 24, z0 + 24), ...[-1, 1].map(s => cylZ(34, z0 + s * 98 - 11, z0 + s * 98 + 11, 94, cy, 32)));
  const mot = U(along(motor(80, 210), [34, cy, z0], [1, 0, 0]), ...[-1, 1].map(s => cylZ(16, ...(s < 0 ? [z0 - 122, z0 - 78] : [z0 + 78, z0 + 122]), 94, cy, 24)));
  const grip = wire(12, spline([[94, cy, z0 + 109.5], [94, cy, z0 + 135], [94, cy + 25, z0 + 158], [94, cy + 80, z0 + 166], [94, cy + 125, z0 + 160]], 5), { up: [1, 0, 0] });
  const sect = (r0, r1, a0, a1, n = 24) => [...arc(z0, cy, r1, a0, a1, n), ...arc(z0, cy, r0, a0, a1, n).reverse()];
  const hoodO = U(side([...arc(z0, cy, R + 18, -8, 188, 34)], -26, 22), side([[z0 - 60, cy + 120], [z0 + 40, cy + 120], [z0 + 10, cy + 190], [z0 - 50, cy + 190]], -20, 16)), hood = D(hoodO, side(arc(z0, cy, R + 14, -12, 192, 34), -22, 18), rod([-40, cy, z0], [40, cy, z0], 32, 32));
  const low = U(...[-20.5, 14.5].map(x => U(side(sect(R - 14, R + 9, 184, 356), x, x + 3), side(sect(82, 100, 184, 356), x, x + 3), ...[188, 200, 235, 270, 305, 340, 352].map(a => side(sect(90, R - 8, a - 3, a + 3, 2), x, x + 3))))).translate([0, 46, 0]);
  const arb = U(rod([-26, cy, z0], [34, cy, z0], 12.5, 24), rod([1.8, cy, z0], [34, cy, z0], 30, 32), rod([-9, cy, z0], [-1.8, cy, z0], 30, 32), along(hexHead(14, 12), [-9, cy, z0], [-1, 0, 0]));
  const fing = U(cylZ(6, z0 - 190, z0 - 160, -2, cy + 60, 16), box(-6, 2, T + 85, cy + 70, z0 - 186, z0 - 176), prismX([[T + 95, z0 - 188], [T + 95, z0 - 172], [T + 62, z0 - 190], [T + 60, z0 - 202]], -10, 6));
  const mv2 = 'yoke motor grip hood low1 low2 arbor blade fingers';
  return { slide: 'pull the saw across', view: [-.58, .3], pieces: { stand: P(D(legs, frame, foot, box(-30, 30, T - 95, T - 60, -430, -410)), 'pale'), frame: P(D(frame, foot, cylY(47, 0, 3000, 48).translate([0, 0, zc])), 'pale'), front: P(front, 'beech'), fence: P(fence, 'beech'), rear: P(rear, 'beech'), foot: P(foot, 'iron'), column: P(col, 'steel'), arm: P(armT, 'paint'), knob: P(knob, 'black'), crank: P(crank, 'dark'), yoke: P(D(yoke, cylZ(16.5, z0 - 200, z0 + 200, 94, cy, 24)), 'iron'), motor: P(mot, 'paint'), grip: P(D(grip, yoke, mot), 'black'), hood: P(hood, 'alu'), low1: P(I(low, box(-30, 0, 0, 3000, -900, 900)), 'steel'), low2: P(I(low, box(0, 30, 0, 3000, -900, 900)), 'steel'), arbor: P(arb, 'dark'), blade: P(discX(roundBlade(R, 48, 3, { bore: 12.6, dir: 1 }), [0, cy, z0]), 'bright'), fingers: P(fing, 'dark'),
      wood: P(box(-620, -1.9, T + .3, T + 32, -110, 60), 'oak'), off: P(box(1.9, 520, T + .3, T + 32, -110, 60), 'oak') }, loose: 'low1 low2 blade fingers arbor wood off',
    steps: [{ turn: [['blade arbor', [0, cy, z0], [1, 0, 0], 1080]], move: [[mv2, [0, 0, S]]] }] };
};

M['swing-saw'] = () => {
  const T = 800, R = 178, L = 1330, Py = T + 162 + L, zp = 0, ax = [0, Py, zp], cy0 = Py - L; // the blade hangs just above the table at the bottom of its swing
  const a0 = 16, a1 = -13; // degrees: back at rest, forward at the end
  const post = [-330, 330].map(x => U(box(x - 45, x + 45, 0, Py + 170, -860, -770), box(x - 45, x + 45, Py + 80, Py + 170, -770, 60), sweep(rect(-30, 30, -30, 30), [[x, Py - 420, -790], [x, Py + 100, -260]], { up: [1, 0, 0] }))), top = box(-420, 420, Py + 80, Py + 170, 60.3, 150), topb = box(-420, 420, Py + 170.3, Py + 240, -860, -770);
  const hang = U(box(-330, 330, Py + 170.3, Py + 184, -60, 40)), brk = [-1, 1].map(s => D(U(prismX([[Py + 80, -70], [Py + 80, 50], [Py + 20, 34], [Py - 34, 28], [Py - 34, -28], [Py + 20, -40]], s * 270 - 12, s * 270 + 12)), cylX(17.6, -400, 400, Py, 0)));
  // arm: two bars that meet at the blade, hung from a shaft
  const shaft = cylX(17, -300, 300, Py, 0, 28), arm = D(U(...[-1, 1].map(s => sweep(oval2(15, 24), [[s * 190, Py, 0], [s * 176, Py - 300, 0], [s * 34 + 76, cy0 + 190, 0], [s * 20 + 62, cy0 + 20, 0]], { up: [0, 0, 1] })), ...[Py - 300, Py - 800].map((y, i) => box(i ? -90 : -170, i ? 130 : 170, y - 14, y + 14, -12, 12)), ...[-190, 190].map(x => cylX(36, x - 26, x + 26, Py, 0)), cylX(34, 24.2, 112.6, cy0, 0)), cylX(17.5, -400, 400, Py, 0));
  const mot = along(motor(85, 200), [113, cy0, 0], [1, 0, 0]), C = [-14, cy0, 0];
  const blade = discX(roundBlade(R, 40, 3.2, { bore: 14.5 }), C), arb = D(U(cylX(14.4, -40, 7.8, cy0, 0), cylX(36, -12.2, 7.8, cy0, 0), cylX(36, -26, -15.8, cy0, 0), along(hexHead(18, 14), [-26, cy0, 0], [-1, 0, 0])));
  const hood = D(side([...arc(0, cy0, R + 22, -10, 190, 34)], -40, 18), side(arc(0, cy0, R + 16, -14, 194, 34), -34, 12), cylX(37, -90, 90, cy0, 0)).add(U(D(box(12.2, 23.9, cy0 + 40, cy0 + 170, -40, 40), cylX(35, 0, 90, cy0, 0))));
  const hdl = U(rod([-10, cy0 + 60, R + 12], [-10, cy0 + 95, R + 110], 9, 16), along(handle('barrel', 130, 17, 24), [-10, cy0 + 95 - 4, R + 100], [0, .3, .95]));
  // table, fence, wood
  const table = U(...[0, 1, 2, 3].map(i => box(-900, 900, T - 42, T, -190 + i * 146, -190 + i * 146 + 144)), ...[-700, 700].map(x => box(x - 45, x + 45, T - 110, T - 41, -190, 394))), t2 = D(table, box(-20, -8, T - 25, T + 1, -160, 330)), legs = U(...[-700, 700].flatMap(x => [-150, 354].map(z => box(x - 44, x + 44, 0, T - 110.3, z - 38, z + 40))), ...[-700, 700].map(x => box(x - 25, x + 25, 200, 290, -120, 330)), box(-690, 690, 215, 280, 80, 130));
  const fz = -10, fence = D(box(-900, 900, T + .3, T + 62, fz - 45, fz), box(-22, -6, T - 1, T + 120, -100, 40));
  const wd = (a, b) => box(a, b, T + .3, T + 45, fz + .4, 175);
  // weight on a lever that brings the arm back, and the chain that limits the swing
  const wt = U(sweep(rect(-14, 14, -8, 8), [[225, Py, 0], [225, Py - 40, 150], [225, Py - 95, 380]], { up: [1, 0, 0] }), cylX(34, 217, 242, Py, 0), cylX(70, 195, 255, Py - 95, 400, 40)).subtract(cylX(17.4, -400, 400, Py, 0));
  const g = p => ({ ...p, solid: about(p.solid, ax, [1, 0, 0], a0) }), mov = 'arm shaft motor blade arbor hood handle weight', tot = a1 - a0;
  const ends = U(...[-700, 700].map(x => box(x - 25, x + 25, 0, 10, 0, 10)));
  return { slide: 'swing the saw forward', view: [-.62, .16], loose: 'wood off table legs fence1 fence2 blade arbor', pieces: { post1: P(post[0], 'whiteoak', 'y'), post2: P(post[1], 'whiteoak', 'y'), cross: P(top, 'whiteoak'), cross2: P(topb, 'whiteoak'), plate: P(hang, 'iron'), brk1: P(brk[0], 'iron'), brk2: P(brk[1], 'iron'), arm: g(P(arm, 'iron')), shaft: g(P(shaft, 'steel')), motor: g(P(mot, 'paint')), blade: g(P(blade, 'bright')), arbor: g(P(arb, 'dark')), hood: g(P(hood, 'dark')), handle: g(P(hdl, 'dark')), weight: g(P(wt, 'black')), table: P(t2, 'beech'), legs: P(legs, 'whiteoak', 'y'), fence1: P(I(fence, box(-2000, -14, 0, 3000, -900, 900)), 'beech'), fence2: P(I(fence, box(-14, 2000, 0, 3000, -900, 900)), 'beech'), wood: P(wd(-760, -16.6), 'oak'), off: P(wd(-11.4, 560), 'oak') },
    steps: [{ turn: [['blade arbor', [...((v => [v[0], v[1], v[2]])((() => { const a = rad(a0), dy = -L; return [-14, Py + dy * cos(a), dy * sin(a)]; })()))], [1, 0, 0], 1080], [mov, ax, [1, 0, 0], tot]] }] };
};

M['jump-saw'] = () => {
  const T = 880, R = 225, c = T - R - 38, Xw = 420, rise = 175, zc = 160;
  const cab = D(U(rbox(-Xw, Xw, 60, T - 40.3, -250, 420, 24), rbox(-Xw + 25, Xw - 25, 0, 61, -225, 395, 14)), box(-Xw + 8, Xw - 8, 80, T - 48, -242, 412), rbox(-Xw + 50, Xw - 50, 150, T - 110, 380, 440, 20, 'z'), box(-16, 16, T - 60, T, -200, 400), box(15, 240, T - 60, T, -60, 260));
  const table = D(U(prismY(roundRect(-Xw - 20, Xw + 20, -270, 440, 14), T - 40, T), box(-430, 430, T - 40, T, 0, 10)), box(-6, 6, T - 90, T + 1, -170, 380), box(-Xw + 20, Xw - 20, T - 60, T - 14, -238, 408)), wings = [-1, 1].map(s => U(box(...[s * (Xw + 20.3), s * 1100].sort((a, b) => a - b), T - 40, T - 24, -30, 260), ...Array.from({ length: 6 }, (_, i) => cylZ(22, -25, 255, s * (510 + i * 105), T - 22.3, 20)), ...[-30, 250].map(z => box(...[s * (Xw + 20.3), s * 1100].sort((a, b) => a - b), T - 60, T - 6, z, z + 10)), box(...[s * 1040, s * 1080].sort((a, b) => a - b), 0, T - 40, 90, 150), box(s * 1060 - 40, s * 1060 + 40, 0, 16, -40, 280)));
  const fence = U(...[-1, 1].map(s => D(box(...[s * 12, s * 1090].sort((a, b) => a - b), T + .3, T + 90, -40, -10), box(...[s * 160, s * 1200].sort((a, b) => a - b), T - 1, T + 8, -60, 0))));
  // blade on a rising arm, hinged at the back low in the cabinet
  const pv = [540, -190], dy = c - pv[0], dz = zc - pv[1], Lr = hypot(dy, dz), swing = t => t, ang0 = atan2(dy, dz), ang1 = Math.asin((dy + rise) / Lr), deg = (ang0 - ang1) * 180 / PI;
  const C = [0, c, zc], arm = D(U(hull([...circle(42, 20).flatMap(([a, b]) => [[10, pv[0] + a, pv[1] + b], [40, pv[0] + a, pv[1] + b]]), ...circle(38, 20).flatMap(([a, b]) => [[10, c + a, zc + b], [40, c + a, zc + b]])]), cylX(42, -60, 110, ...pv, 32)), cylX(18.5, -200, 200, ...pv, 28)), arb = U(cylX(17, -30, 9.8, c, zc), cylX(50, 2.2, 9.8, c, zc), cylX(50, -14, -2.2, c, zc)), blade = discX(roundBlade(R, 60, 4, { bore: 17.2, dir: -1 }), C);
  const piv = U(cylX(18, -110, 160, ...pv, 28), ...[-110, 140].map(x => box(x, x + 20, 80, pv[0] + 30, pv[1] - 35, pv[1] + 35)));
  const mot = U(along(motor(66, 170), [40.3, c - 0, zc], [1, 0, 0]));
  // hold-down: a hooded shoe on a cylinder carried by a gooseneck
  const neck = U(sweep(rect(-32, 32, -40, 40), [[0, T - 39, -205], [0, T + 330, -205], [0, T + 385, -190], [0, T + 410, -140], [0, T + 410, zc + 30]], { up: [1, 0, 0] }), rbox(-70, 70, T + .3, T + 22, -262, -155, 10)), nk = D(neck, box(-99, 99, T - 60, T + .2, -300, 0), cylY(22.6, T + 200, T + 600, 28).translate([0, 0, zc])), cy = U(tube(22.8, 34, T + 450.2, T + 560, 32), cylY(34, T + 559, T + 570, 32)).translate([0, 0, zc]);
  const hold = U(cylY(22, T + 225, T + 520, 28).translate([0, 0, zc]), rbox(-52, 52, T + 222, T + 236, 10, 300, 10), ...[-1, 1].map(s => box(...[s * 46, s * 52].sort((a, b) => a - b), T + 95, T + 236, 10, 300)), box(-52, 52, T + 150, T + 236, 294, 300));
  const wd = (a, b) => box(a, b, T + .3, T + 50, -9.6, 190), door = U(rbox(-Xw + 40, Xw - 40, 140, T - 124, 420.3, 428, 20, 'z'), cylZ(12, 428, 446, 300, 470));
  const ped = U(rbox(150, 330, 0, 22, 560, 690, 20), prismX([[22, 565], [22, 685], [30, 685], [62, 565]], 170, 310)), but = U(box(190, 330, T - 120, T - 60, 420.3, 470)), bts = [225, 295].map(x => button(x, T - 90, 470, [0, 0, 1], 18));
  return { slide: 'clamp and cut', view: [-.5, .24], pieces: { cabinet: P(cab, 'pale'), table: P(table, 'iron'), wing1: P(wings[0], 'steel'), wing2: P(wings[1], 'steel'), fence1: P(I(fence, box(-2000, 0, 0, 3000, -300, 300)), 'dark'), fence2: P(I(fence, box(0, 2000, 0, 3000, -300, 300)), 'dark'), neck: P(nk, 'pale'), cylinder: P(cy, 'alu'), hold: P(hold, 'blue'), door: P(door, 'pale'), pivot: P(piv, 'dark'), arm: P(arm, 'iron'), arbor: P(arb, 'dark'), blade: P(blade, 'bright'), motor: P(mot, 'paint'), box: P(but, 'black'), b1: P(bts[0], 'red'), b2: P(bts[1], 'paint'), wood: P(wd(-900, -3), 'beech'), off: P(wd(3, 760), 'beech') }, loose: 'wood off blade arbor hold pivot arm motor',
    steps: [{ move: [['door', [0, -138, 330]]], turn: [['door', [0, 140, 424], [1, 0, 0], 78]], share: .6 }, { move: [['hold', [0, -44.4, 0]]], share: .5 }, { turn: [['blade arbor', C, [1, 0, 0], -1080], ['arm blade arbor motor', [0, ...pv], [1, 0, 0], deg]] }] };
};

M['optimising-crosscut-saw'] = () => {
  const T = 900, zF = -90, roll = (x0, x1, p = 150) => U(...Array.from({ length: Math.floor((x1 - x0 - 60) / p) + 1 }, (_, i) => cylZ(28, zF - 9.7, 180.3, x0 + 40 + i * p, T - 28.3, 20)));
  const table = (x0, x1, legs) => ({ f: U(box(x0, x1, T - 110, T - 12, zF - 40, zF - 10), box(x0, x1, T - 110, T - 12, 180.6, 206), ...legs.map(x => U(box(x - 35, x + 35, T - 160, T - 109, zF - 40, 206), box(x - 35, x + 35, 20, T - 159, zF - 20, zF + 40), box(x - 35, x + 35, 20, T - 159, 130, 190), box(x - 45, x + 45, 0, 21, zF - 40, 206)))), r: { ...P(roll(x0, x1), 'steel', 'z'), many: true } });
  const a = table(-2300, -300, [-2150, -1300, -500]), b = table(300, 1800, [480, 1620]);
  const fen = (p, q) => U(box(p, q, T + .4, T + 70, zF - 24, zF - .4), box(p, q, T - 12, T + 1, zF - 24, zF - 10)), fence = fen(-2300, -300), fence2 = fen(300, 1800);
  // saw box; its front door is a clear panel
  const sx = 299, box0 = D(rbox(-sx, sx, 0, T + 520, -330, 330, 30), rbox(-sx + 12, sx - 12, 60, T + 505, -318, 318, 20), box(-400, 400, T - 2, T + 110, zF - 60, 200), box(-sx + 45, sx - 45, 170, T + 440, 200, 400), box(-400, -200, T - 115, T, zF - 41, 207), box(200, 400, T - 115, T, zF - 41, 207)), bed = D(box(-286.7, 286.7, T - 30, T - .4, -220, 230), box(-6, 6, 0, 2000, -208, 200)), door = D(box(-sx + 38, sx - 38, 164, T + 446, 330.3, 338), box(-sx + 80, sx - 80, T - 30, T + 390, 300, 400)), knob = rbox(200, 214, T - 160, T - 60, 338, 360, 4, 'z');
  const inFence = D(box(-286, 286, T - .1, T + 70, zF - 24, zF - .4), box(-10, 10, 0, 2000, -200, 0));
  const R = 210, c = T - R - 30, zc = -5, up = 135, C = [0, c, zc], blade = discX(roundBlade(R, 60, 4, { bore: 16.7, dir: -1 }), C), arb = U(cylX(16.5, -28, 90, c, zc), cylX(48, 2.2, 12, c, zc), cylX(48, -14, -2.2, c, zc), box(60, 90, c - 250, c + 40, zc - 50, zc + 50)), mot = along(motor(64, 150), [90.3, c, zc], [1, 0, 0]), rail = U(box(90.3, 112, 61, c - 90, zc - 30, zc + 30), box(60, 240, 60.2, 74, zc - 90, zc + 90));
  const clamp = U(box(-70, -14, T + 72, T + 86, zF + 4, 150), box(14, 70, T + 72, T + 86, zF + 4, 150), ...[-1, 1].map(k => box(k * 55 - 15, k * 55 + 15, T + 85, T + 165, 0, 50)), box(-70, 70, T + 150, T + 165, 0, 50), cylY(18, T + 155, T + 505, 28).translate([0, 0, 25]));
  // scanner bridge and pusher on its rail
  const sc = U(D(rbox(-820, -640, T - 11.7, T + 330, zF - 100, 240, 14, 'x'), box(-900, -500, T - 30, T + 130, zF - 30, 207)), rbox(-790, -670, T + 330, T + 380, -40, 160, 20)), pr = U(box(-2300, -830, T + 150, T + 200, zF - 100, zF - 60), ...[-2280, -860].map(x => box(x - 20, x + 20, T - 110, T + 151, zF - 100, zF - 60)), ...[-2280, -860].map(x => box(x - 20, x + 20, T - 110, T - 70, zF - 62, zF - 40)));
  const px = -2165, push = U(D(rbox(px - 90, px + 60, T + 151.6, T + 230, zF - 130, zF - 20, 10, 'x'), box(px - 200, px + 200, T + 149.6, T + 200.4, zF - 100.4, zF - 40)), box(px + 20, px + 60, T + 150, T + 200, zF - 39, 40), box(px + 40, px + 60, T + 6, T + 200, -20, 40)), px1 = px + 60.3;
  const cab = U(rbox(420, 700, 0, T + 380, -620, -400, 16), rbox(440, 680, T + 120, T + 330, -400.5, -394, 8, 'z')), scr = rbox(465, 655, T + 180, T + 310, -394, -391, 6, 'z');
  const xs = [px1, px1 + 880, px1 + 980, px1 + 1290], wd = i => { const m = box(xs[i] + (i ? 2.4 : 0), xs[i + 1] - (i < 2 ? 2.4 : 0), T + .3, T + 34, zF + .3, 60); return m; };
  // the knot in the middle piece, with a crayon line on each side
  const kx = (xs[1] + xs[2]) / 2, knot = prismY(oval2(24, 15).map(([p, q]) => [kx + p, q - 20]), T + 34.1, T + 34.8), mk = [xs[1] + 12, xs[2] - 12].map(x => box(x - 4, x + 4, T + 34.1, T + 34.8, zF + 6, 54));
  // sorting arm on the outfeed side
  const kick = U(box(1100, 1230, T + 6, T + 30, zF - 20, zF - 1), rod([1165, T + 18, zF - 210], [1165, T + 18, zF - 10], 10, 16)), kbox = D(rbox(1110, 1220, T - 10, T + 46, zF - 190, zF - 40.5, 8, 'z'), cylZ(10.8, -900, 0, 1165, T + 18)), kf = D(fence2, box(1099.5, 1230.5, T + 5.5, T + 71, zF - 50, 0)), bin = D(box(1000, 1450, 380, 760, 260, 640), box(1012, 1438, 392, 800, 272, 628));
  const g1 = -xs[2], g2 = xs[2] - xs[1], w = 'w0 w1 w2 knot m1 m2 pusher', ro = 28;
  const shot = [{ turn: [['blade', C, [1, 0, 0], -720]], move: [['blade arbor motor', [0, up, 0]]], share: .3 }, { move: [['blade arbor motor', [0, -up, 0]]], share: .25 }], cl = d => ({ move: [['clamp', [0, d, 0]]], share: .15 });
  return { slide: 'feed and cut out a knot', view: [-.42, .33], loose: 'rin rout w0 w1 w2 knot m1 m2 blade arbor motor clamp cabinet screen bin bed infence rail', pieces: { frame1: P(a.f, 'pale'), rin: a.r, fence1: P(fence, 'dark'), saw: P(box0, 'pale'), door: P(door, 'dark'), dknob: P(knob, 'black'), bed: P(bed, 'steel'), infence: { ...P(inFence, 'dark'), many: true }, rail: P(rail, 'dark'), arbor: P(arb, 'dark'), blade: P(blade, 'bright'), motor: P(mot, 'paint'), clamp: P(clamp, 'blue'), scanner: P(sc, 'blue'), prail: P(pr, 'dark'), pusher: P(push, 'red'), frame2: P(b.f, 'pale'), rout: b.r, fence2: P(kf, 'dark'), cabinet: P(cab, 'pale'), screen: P(scr, 'ink'), kbox: P(kbox, 'dark'), kicker: P(kick, 'red'),
      w0: P(wd(0), 'beech'), w1: P(wd(1), 'beech'), w2: P(wd(2), 'beech'), knot: P(knot, 'bark'), m1: P(mk[0], 'red'), m2: P(mk[1], 'red') },
    steps: [{ move: [[w, [g1, 0, 0]]], share: 1.6 }, cl(-37), ...shot, cl(37), { move: [['w2', [g2 + 900, 0, 0]], ['w0 w1 knot m1 m2 pusher', [g2, 0, 0]]], share: .5 }, cl(-37), ...shot, { move: [['w2 kicker', [0, 0, 150]]], share: .4 }] };
};

M['double-mitre-saw'] = () => {
  const T = 850, R = 150, s = 36, d = 104, cy = T + 74, up = 120, q = Math.SQRT1_2, X = 460;
  const one = k => { const pt = [k * (s + d * q), cy + up, d * q], place = m => m.rotate([0, -k * 45, 0]).translate(pt), half = box(...(k < 0 ? [-900, -3] : [3, 900]), 0, 3000, -900, 900);
    return { pt, blade: place(roundBlade(R, 60, 3, { bore: 14.6, dir: -k })), arbor: place(U(cylZ(14.4, -60, 20, 0, 0), cylZ(34, -16, -1.6, 0, 0), cylZ(34, 1.6, 10, 0, 0), toZ(hexHead(20, 12), [0, 0, 10]))), motor: place(toZ(motor(37, 150), [0, 0, -60.3], -1)),
      hood: I(place(D(U(prismZ([...arc(0, 0, R + 20, -2, 182, 36)], -24, 26), box(-26, 26, R + 10, R + 90, -20, 20)), prismZ(arc(0, 0, R + 14, -8, 188, 36), -18, 20), cylZ(40, -90, 90, 0, 0))), half), hang: place(D(U(box(-34, 34, -10, R + 90, -60, -40), cylZ(42, -60, -28, 0, 0)), cylZ(15.5, -90, 90, 0, 0))) }; };
  const L = one(-1), Rr = one(1), hy = cy + up + R + 90.3;
  const base = D(U(rbox(-X + 40, X - 40, 60, T - 30.3, -260, 260, 20), rbox(-X + 70, X - 70, 0, 61, -230, 230, 12)), box(-X + 50, X - 50, T - 200, T, -250, 250), prismZ([[-150, 200], [150, 200], [150, 420], [-150, 420]], 30, 300)), slot = k => box(-5, 5, T - 100, T + 1, 104 - 140, 104 + 200).rotate([0, 0, 0]);
  const cut = k => box(-150, 150, T - 60, T + 90, -5, 5).rotate([0, -k * 45, 0]).translate([k * (s + d * q), 0, d * q]);
  const table = D(prismY(roundRect(-X, X, -280, 270, 16), T - 30, T), cut(-1), cut(1)), tray = D(box(-140, 140, 206, 400, 40, 330), box(-130, 130, 216, 500, 50, 320));
  const fen = k => U(box(...(k < 0 ? [-X, -70] : [70, X]), T + .3, T + 30, -22, 0), box(...(k < 0 ? [-X, -70] : [70, X]), T + .3, T + 9, -44, 0)), rule = box(X + .4, X + 620, T - 6, T + 9, -44, -22), stop = U(box(X + 180, X + 210, T - 12, T + 20, -52, -14).subtract(box(X, X + 700, T - 6.3, T + 9.3, -44.3, -21.7)), box(X + 180, X + 190, T + .4, T + 34, -15, 46));
  const cols = [-1, 1].map(k => U(cylY(22, T + .3, hy + 230, 32), cylY(40, T + .3, T + 30, 32)).translate([k * 330, 0, -200])), top = D(rbox(-390, 390, hy + 200, hy + 240, -260, 130, 16), ...[-330, 330].map(x => cylY(22.4, 0, 3000, 32).translate([x, 0, -200])), cylY(16.6, 0, 3000, 28)), cyl = U(tube(16.8, 44, hy + 240.3, hy + 430, 36), cylY(44, hy + 429, hy + 440, 36));
  const cross = U(D(U(rbox(-240, 240, hy, hy + 26, -170, 190, 16), rbox(-390, 390, hy, hy + 26, -260, -120, 16), ...[-330, 330].map(x => cylY(38, hy - 30, hy + 60, 32).translate([x, 0, -200]))), ...[-330, 330].map(x => cylY(22.6, 0, 3000, 32).translate([x, 0, -200]))), cylY(16, hy + 20, hy + 300, 28));
  const cl = k => ({ post: D(U(box(k * 410 - 16, k * 410 + 16, T + .3, T + 150, -92, -60), box(k * 410 - 16, k * 410 + 16, T + 120, T + 150, -92, 50), tube(7.4, 18, T + 150, T + 215, 24).translate([k * 410, 0, 25])), cylY(7.4, 0, 3000, 20).translate([k * 410, 0, 25])), pad: U(cylY(7, T + 55, T + 200, 20), cylY(20, T + 46, T + 58, 28)).translate([k * 410, 0, 25]) });
  const c1 = cl(-1), c2 = cl(1), g = 3, h = [T + .3, T + 28], w = 48, a = s + g, wl = prismY([[-X - 150, .3], [-a, .3], [-a - w, w], [-X - 150, w]], ...h), wr = prismY([[a, .3], [X + 179, .3], [X + 179, w], [a + w, w]], ...h), waste = prismY([[-s + g, .3], [s - g, .3], [s - g + w, w], [-s + g - w, w]], ...h);
  const mov = 'cross b1 b2 a1 a2 mo1 mo2 h1 h2 br1 br2', n = k => [k * q, 0, -q];
  return { slide: 'cut both mitres', view: [-.42, .42], loose: 'left right waste b1 b2 a1 a2 tray', pieces: { base: P(base, 'pale'), table: P(table, 'iron'), tray: P(tray, 'dark'), fence1: P(fen(-1), 'alu'), fence2: P(fen(1), 'alu'), rule: P(rule, 'alu'), stop: P(stop, 'black'), col1: P(cols[0], 'bright'), col2: P(cols[1], 'bright'), top: P(top, 'pale'), cylinder: P(cyl, 'alu'), cross: P(cross, 'pale'), b1: P(L.blade, 'bright'), b2: P(Rr.blade, 'bright'), a1: P(L.arbor, 'dark'), a2: P(Rr.arbor, 'dark'), mo1: P(L.motor, 'paint'), mo2: P(Rr.motor, 'paint'), h1: P(L.hood, 'clear'), h2: P(Rr.hood, 'clear'), br1: P(L.hang, 'dark'), br2: P(Rr.hang, 'dark'), post1: P(c1.post, 'dark'), post2: P(c2.post, 'dark'), pad1: P(c1.pad, 'steel'), pad2: P(c2.pad, 'steel'), left: P(wl, 'beech'), right: P(wr, 'beech'), waste: P(waste, 'beech') },
    steps: [{ move: [['pad1 pad2', [0, -17.8, 0]]], share: .3 }, { turn: [['b1 a1', L.pt, n(-1), -720], ['b2 a2', Rr.pt, n(1), 720]], move: [[mov, [0, -up, 0]]] }, { move: [[mov, [0, up, 0]], ['pad1 pad2', [0, 17.8, 0]]], share: .7 }, { move: [['left', [-60, 0, 0]], ['waste', [0, 0, 110]]], share: .5 }] };
};

/* ---------- bandsaws ---------- */
// Seen from the front (+z): the blade is at x = 0, the column on the left, wheels on the left of the blade. The wood is pushed toward -z.
const bandSaw = o => () => {
  const hr = o.blade / 2 + 20, tz = o.blade / 2 + 26;
  const R = o.R, w = o.blade, T = o.table, yT = o.top, B = o.tw, e = R * .0024, xw = -R - .45 - e, yb = yT - o.low, yt = yb + o.dist, z0 = -2, tyre = w + 8, zf = tyre / 2 + 8, col = o.col;
  const wheel = y => { const rim = tube(R - 26, R - 3, -tyre / 2, tyre / 2, 72), hub = cylY(34, -tyre / 2 - 6, tyre / 2 + 6, 32), sp = o.solid ? cylY(R - 20, -4, 4, 60) : U(...Array.from({ length: 6 }, (_, i) => { const a = PI / 3 * i; return sweep(oval2(8, 15), [[30 * cos(a), 0, 30 * sin(a)], [(R - 20) * cos(a), 0, (R - 20) * sin(a)]], { up: [0, 1, 0] }); })); let m = U(rim, hub, sp); if (o.solid) m = D(m, ...[0, 1, 2, 3, 4].map(i => cylY(R * .17, -20, 20, 28).translate([R * .55 * cos(i * 1.2566), 0, R * .55 * sin(i * 1.2566)]))); return toZ(D(m, cylY(14.4, -99, 99, 28)), [xw, y, 0]); };
  const ty = y => toZ(tube(R - 2.9, R, -tyre / 2 + .5, tyre / 2 - .5, 72), [xw, y, 0]);
  // blade: a loop round both wheels, with teeth on the front edge of the straight run at the cut
  const loop = (a, z0, z1) => belt(0, 0, R + e, 0, yt - yb, R + e, z0, z1, .9).translate([xw, yb, 0]);
  const run = (yt - yb), nT = Math.round(run / o.pitch), blade = U(loop(0, -w / 2, w / 2 - 3), D(prismX([[yb, w / 2 - 3.2], ...Array.from({ length: nT }, (_, i) => { const y = yb + i * run / nT, s = run / nT; return [[y + s * .06, w / 2], [y + s * .5, w / 2 - 2.6]]; }).flat(), [yt, w / 2 - 3.2]], xw + R + e, xw + R + e + .9)));
  // frame: C shaped body with two round wheel boxes, hollow at the front
  const cx = xw, Rb = R + 34, zb = -w / 2 - 60, disc = (y, r, a, b, x0) => prismZ([...arc(cx, y, r, -90, 90, 28), [cx - col, y + r], [cx - col, y - r]], a, b), xL = cx - Rb - 8;
  const shape = (y, g) => prismZ(roundRect(cx - Rb + g, cx + Rb - g, y - Rb + g, y + Rb - g, Rb * o.round - g, 14), zb + (g ? 8 : 0), zf + (g ? 40 : 0));
  const cw = o.cw, colm = box(cx - Rb - 0 + 1, cx - Rb + cw, yb, yt, zb, zf);
  const inside = U(shape(yb, 7), shape(yt, 7), box(cx - Rb + 8, cx - Rb + cw - 7, yb, yt, zb + 8, zf - 4));
  const win = box(-12, 14, yT - 400, yt - 60, -w / 2 - 14, zf + 30); // where the blade passes in and out of the wheel boxes
  const base = o.base === 'stand' ? U(rbox(cx - Rb + 10, cx + Rb - 10, 60, yb - Rb - .3, zb - 50, zf + 90, 20), rbox(cx - Rb - 20, cx + Rb + 20, 0, 60.1, zb - 80, zf + 120, 24)) : rbox(cx - Rb - 25, cx + Rb + 25, 0, yb - Rb - .3, zb - 70, zf + 70, 24);
  const bosses = U(...[yb, yt].map(y => toZ(tube(14.6, 30, 0, -zb - tyre / 2 - 10 - 0, 32), [xw, y, zb + 2])));
  let frame = D(U(D(U(shape(yb, 0), shape(yt, 0), colm), inside), I(bosses, box(-3000, 3000, 0, 4000, zb, zf))), win);
  const trun = U(D(box(-60, 70, yb + Rb * .5, yT - 96, zb + 4, -w / 2 - 22), inside), box(-60, 70, yT - 130, yT - 96, zb + 4, tz + 8));
  frame = D(U(frame, trun), box(-12, 14, yT - 500, yT + 1, -w / 2 - 14, 90));
  const shaft = y => cylZ(14, zb - 30, tyre / 2 + 14, xw, y, 28), nuts = y => toZ(hexHead(22, 14), [xw, y, tyre / 2 + 7]);
  // hinged covers on the left edge of the frame
  const cover = y => { const s = g => roundRect(cx - Rb + g, cx + Rb - g, y - Rb + g, y + Rb - g, Rb * o.round - g, 14); return D(U(D(prismZ(s(0), zf + .4, zf + 34), prismZ(s(6), zf, zf + 28))), box(-14, 14, y + (y > yT ? -Rb - 1 : 30), y + (y > yT ? -30 : Rb + 1), zf - 1, zf + 26)); };
  const kn = y => toZ(turn([[7, 0], [7, 10], [16, 14], [18, 26], [12, 34]], 24), [cx + Rb * .62, y - Rb * .0 - (y > yT ? Rb - 40 : -Rb + 40), zf + 34.2]);
  // table with its slot and rim, two trunnion halves below
  const tx0 = -B * .5, tab = U(D(castTable(tx0, tx0 + B, -B * .5, B * .5, { y: yT, h: 38, w: 9, t: 12, r: 8, slots: [] }), cylY(hr, yT - 90, yT + 1, 36), box(-1.2, 1.2, yT - 90, yT + 1, 0, B), box(B * .27 - 9.6, B * .27 + 9.6, yT - 9.6, yT + 1, -B, B)));
  const plug = D(cylY(hr - .4, yT - 3, yT - .1, 36), box(-1.2, 1.2, yT - 90, yT + 1, -w / 2 - 2, B));
  const tr = (r0, r1, a0, a1, p, q) => prismZ([...arc(0, yT, r1, a0, a1, 20), ...arc(0, yT, r0, a0, a1, 20).reverse()], p, q), trA = [[-tz - 24, -tz], [tz, tz + 24]].map(([p, q]) => D(tr(24, 94, 180, 360, p, q), box(-400, 400, yT - 11, yT + 1, -400, 400)));
  const seat = I(U(...[[-tz - 24, -tz], [tz, tz + 24]].map(([p, q]) => D(box(-70, 74, yT - 128, yT - 45, p, q), cylZ(94.8, p - 1, q + 1, 0, yT, 72)))), box(-400, 400, 0, yT, -400, 400));
  // upper guide on a post that slides down, with the blade guard in front
  const gy = yT + o.open, pz = -w / 2 - 34, postT = box(18, 38, gy + 24, yt + 30, pz - 10, pz + 10), guide = U(box(6, 40, gy + 8, gy + 34, pz - 10.2, w / 2 + 6), box(-26, 40, gy + 8, gy + 34, pz - 10.2, -w / 2 - 14), box(-26, -6, gy + 8, gy + 34, -w / 2 - 15, w / 2 + 6), cylY(13, gy + 2, gy + 9, 24).translate([-1, 0, -w / 2 - 13.6])), guard = U(box(-15, 15, gy + 34.2, gy + 34.2 + o.guard, w / 2 + 9, w / 2 + 12), box(12, 15, gy + 34.2, gy + 34.2 + o.guard, -w / 2 - 12, w / 2 + 12), box(12, 18, gy + 35, gy + 60, pz - 5, -w / 2 - 10));
  const sock = D(box(12, 48, yt - Rb - 6, yt - Rb + 40, pz - 20, pz + 20), box(17.4, 38.6, 0, 4000, pz - 10.6, pz + 10.6)), lock = along(U(cylY(6, 0, 16, 16), turn([[14, 16], [20, 20], [20, 32], [12, 36]], 24)), [48, yt - Rb + 17, pz], [1, 0, 0]);
  frame = D(U(frame, seat), box(17.2, 38.8, yt - Rb - 40, yt + 60, pz - 10.8, pz + 10.8)); // way for the post
  const tens = U(cylY(9, yt + Rb - 4, yt + Rb + 40, 20), handwheel(48, { crank: 0, spokes: 3 }).translate([0, yt + Rb + 34, 0])).translate([xw + 20, 0, zb + 30]);
  const gz = o.open - o.down, all = { frame: P(D(frame, tens, ...[yb, yt].map(y => cylZ(14.4, -900, 900, xw, y, 32))), o.paint), base: P(base, o.paint), wheel1: P(wheel(yb), o.solid ? 'alu' : 'iron'), wheel2: P(wheel(yt), o.solid ? 'alu' : 'iron'), tyre1: P(ty(yb), 'rubber'), tyre2: P(ty(yt), 'rubber'), axle1: P(U(shaft(yb), nuts(yb)), 'steel'), axle2: P(U(shaft(yt), nuts(yt)), 'steel'), blade: P(blade, 'bright'), door1: P(cover(yb), o.paint), door2: P(cover(yt), o.paint), knob1: P(kn(yb), 'black'), knob2: P(kn(yt), 'black'),
    table: P(U(tab, ...trA), 'iron'), plug: P(plug, 'alu'), post: P(U(postT, guide), 'steel'), guard: P(guard, 'dark'), fence: P(U(box(o.fx, o.fx + 26, yT + .3, yT + o.fh, -B * .5 + 4, B * .5 - 2), box(o.fx - 40, o.fx + 70, yT + .3, yT + 14, B * .5 - 30, B * .5 + 40), box(o.fx - 40, o.fx + 70, yT - 34, yT + 14, B * .5 + 24, B * .5 + 40)), 'alu'), rail: P(box(tx0, tx0 + B, yT - 30, yT - 12, B * .5 + .3, B * .5 + 23.6), 'steel'), flock: P(along(lever(60, 5), [o.fx + 12, yT - 12, B * .5 + 40], [-.5, .1, 1]), 'black'), sock: P(D(sock, inside), 'dark'), lock: P(lock, 'black'), tension: P(tens, 'dark') };
  return { all, o, xw, yb, yt, zf, zb, cx, Rb, gz, yT, R, w };
};
const bandRun = b => { const { cx, Rb, zf, gz, xw, yb, yt, all } = b, doors = [['door1 knob1', [cx - Rb, 0, zf + 2], [0, 1, 0], -150], ['door2 knob2', [cx - Rb, 0, zf + 2], [0, 1, 0], -150]]; return [{ turn: doors, share: .8 }, { move: [['post guard', [0, -gz, 0]]], share: .5 }, { turn: [['wheel1 tyre1', [xw, yb, 0], [0, 0, 1], -300], ['wheel2 tyre2', [xw, yt, 0], [0, 0, 1], -300]] }]; };
M['bandsaw'] = () => { const b = bandSaw({ R: 178, blade: 12, top: 1040, low: 338, dist: 830, tw: 356, under: 152, open: 150, down: 38, guard: 90, pitch: 7, round: .62, cw: 70, col: 60, solid: 0, base: 'stand', paint: 'pale', fx: 55, fh: 64 })(); const Tm = b.yT, wd = pillow(spline([[-150, -60], [-60, -78], [40, -66], [110, -20], [60, 40], [-40, 30], [-120, 60]], 6, true), 26, 1).rotate([-90, 0, 0]);
  return { slide: 'open covers, lower guide', view: [.55, .2], loose: 'blade wheel1 wheel2 tyre1 tyre2 lock', pieces: b.all, steps: bandRun(b) }; };
M['band-resaw'] = () => { const b = bandSaw({ R: 350, blade: 60, top: 950, low: 520, dist: 1310, tw: 560, under: 350, open: 296, down: 240, guard: 90, pitch: 16, round: .5, cw: 170, col: 60, solid: 1, base: 'foot', paint: 'paint', fx: 0, fh: 1 })(); const { yT, all } = b;
  // tall fence on the right, feed rollers that press the board against it
  delete all.fence; delete all.flock; delete all.rail;
  const fx = 12, H = 228, fence = U(box(fx, fx + 30, yT + .3, yT + H, -200, 170).subtract(box(fx - 1, fx + 25, yT, yT + H + 1, -40, 60)), ...[-150, 110].map(z => prismZ([[fx + 25, yT + .3], [fx + 130, yT + .3], [fx + 130, yT + 14], [fx + 25, yT + H - 30]], z, z + 14)), box(fx + 25, fx + 130, yT + .3, yT + 14, -200, 170));
  const wx = fx - .4, th = 74, rz = [70, 140], rx = wx - th - 30.4, roll = rz.map(z => cylY(30, yT + 34, yT + 240, 32).translate([rx, 0, z])), ro = U(box(rx - 40, rx + 26, yT + .3, yT + 20, 30, 180), ...rz.map(z => cylY(9, yT + 10, yT + 268, 20).translate([rx, 0, z])), box(rx - 22, rx + 22, yT + 252, yT + 268, 45, 165), box(rx - 60, rx - 40, yT + .3, yT + 268, 85, 125), box(rx - 60, rx, yT + 252, yT + 268, 85, 125)), rolls = roll.map((m, i) => D(m, cylY(9.5, 0, 3000, 24).translate([rx, 0, rz[i]])));
  all.fence = P(fence, 'dark'); all.hold = P(ro, 'dark'); all.r1 = P(rolls[0], 'steel', 'y'); all.r2 = P(rolls[1], 'steel', 'y');
  // the board stands on edge; the blade parts it
  const L = 620, z0 = 45, w1 = box(1.7, wx, yT + .4, yT + 230, z0, z0 + L), w2 = box(wx - th, -.6, yT + .4, yT + 230, z0, z0 + L);
  all.wood1 = P(w1, 'oak', 'z'); all.wood2 = P(w2, 'oak', 'z');
  const s = bandRun(b), go = -640; s[2].turn.push(...['r1', 'r2'].map((k, i) => [k, [rx, 0, rz[i]], [0, 1, 0], go / 30 * 180 / PI])); s[2].move = [['wood1 wood2', [0, 0, go]]]; s[2].share = 1.4;
  return { slide: 'open covers and feed', view: [.6, .24], loose: 'blade wheel1 wheel2 tyre1 tyre2 lock wood1 wood2 r1 r2 hold fence', pieces: all, steps: s }; };

/* ---------- scroll saws ---------- */
// The user stands at +x end; the arms run along x with the blade at x = 0 and the column at the back (-x).
M['scroll-saw'] = () => {
  const th = 457, yT = 180, px = -th - 40, yU = yT + 95, yL = 70, stroke = 18, La = th + 40;
  const base = U(pillow(spline([[-600, -70], [-600, 70], [-420, 110], [-60, 62], [40, 110], [120, 110], [120, -110], [40, -110], [-60, -62], [-420, -110]], 6, true), 26, 8, { one: true, k: 3 }).rotate([-90, 0, 0]).translate([0, 13, 0]), ...[[-520, 60], [-520, -60], [85, 80], [85, -80]].map(([x, z]) => cylY(14, -12, 2, 20).translate([x, 0, z])));
  const colm = D(U(...[-1, 1].map(s => pillow([[px - 62, 26.2], [px + 72, 26.2], [px + 40, 120], [px + 36, yU + 26], [px + 20, yU + 40], [px - 28, yU + 40], [px - 44, yU + 26], [px - 46, 120]], 12, 3, { k: 2 }).translate([0, 0, s * 36]))), box(px - 45, px + 40, 24, 48, -31, 31)), pins = U(...[yU, yL].map(y => cylZ(8, -46, 46, px, y, 24)));
  const prof = (y0, d) => { const u = [[px - 40, 16], [px - 20, 22], [px + 90, 21], [px + 260, 15], [-30, 9], [8, 8]]; return pillow([...u.map(([x, h]) => [x, y0 + h + d]), ...u.map(([x, h]) => [x, y0 - h + d * .2]).reverse()], 30, 5, { k: 2 }); };
  const up = D(prof(yU, 0), cylZ(8.4, -50, 50, px, yU, 28), cylZ(3.3, -30, 30, 0, yU, 20), box(-14, 30, yU - 40, yU + 40, -6, 6)), lo = D(prof(yL, 0), cylZ(8.4, -50, 50, px, yL, 28), cylZ(3.3, -30, 30, 0, yL, 20), box(-14, 30, yL - 40, yL + 40, -6, 6));
  // blade clamps hang on small pins, so the blade stays upright
  const cy1 = yU - 24, cy2 = yL + 24, clampU = U(box(-7, 7, cy1 - 8, yU + 4, -5.4, 5.4), along(knurled(9, 12), [7, cy1 + 2, 0], [1, 0, 0])), clampL = U(box(-7, 7, yL - 4, cy2 + 8, -5.4, 5.4)), pin1 = cylZ(3, -19, 19, 0, yU, 16), pin2 = cylZ(3, -19, 19, 0, yL, 16);
  const teethB = prismZ([[-1.2, cy2 + 8], [-1.2, cy1 - 8], [1, cy1 - 8], ...Array.from({ length: 40 }, (_, i) => { const p = (cy1 - cy2 - 16) / 40, y = cy1 - 8 - i * p; return [[1, y - p * .1], [2, y - p * .85]]; }).flat(), [1, cy2 + 8]], -.35, .35);
  const ten = U(cylY(5, yU + 6, yU + 34, 16), hull([[0, 26, 8], [70, 38, 6]].flatMap(([x, y, r]) => circle(r, 14).flatMap(([a, b]) => [[x + a, yU + y - 5, b], [x + a, yU + y + 6, b]]))), ball(9, 78, yU + 38, 0, 18)).translate([-16, 3, 0]);
  // table on a tilting bracket
  const tab = D(U(prismY(oval(210, 175, 64, 2.6).map(([x, z]) => [x - 20, z]), yT - 11, yT), prismY(roundRect(-120, 80, -120, 120, 20), yT - 19, yT - 10)), cylY(7, 0, 999, 24), box(-1, 220, 0, 999, -1.3, 1.3)), tq2 = D(prismX([...arc(0, yT, 88, 180, 360, 24), ...arc(0, yT, 60, 180, 360, 24).reverse()].map(([z, y]) => [y, z]), 96, 106), box(0, 200, yT - 10.4, yT + 1, -200, 200));
  const brk = U(D(prismX([[26.2, -70], [26.2, 70], [yT - 92, 40], [yT - 92, -40]], 82, 96), prismX(circle(16, 20, 60, 0), 0, 200)), D(box(82, 95.8, yT - 100, yT - 62, -26, 26))), lk = along(U(cylY(7, -.1, 14, 16), turn([[14, 12], [17, 16], [17, 26], [12, 30]], 24)), [106.2, yT - 74, 0], [1, 0, 0]);
  // hold-down foot and blower on a rod from the column
  const rodx = U(wire(6, spline([[px, yU + 24, 48.1], [px + 70, yU + 46, 46], [-60, yU + 46, 36], [-30, yU + 42, 34], [-22, yU + 20, 34]], 6), { up: [0, 0, 1], n: 12 }), rod([-22, yU + 24, 34], [-22, yT + 48, 34], 5, 14)), foot = U(box(-30, -14, yT + 40, yT + 60, 26, 42), sweep(rect(-1.5, 1.5, -6, 6), [[-22, yT + 42, 34], [-10, yT + 34, 20], [-4, yT + 32, 11], [18, yT + 31.5, 11]], { up: [0, 1, 0] }), sweep(rect(-1.5, 1.5, -6, 6), [[-22, yT + 42, 34], [-26, yT + 34, 0], [-20, yT + 32, -11], [18, yT + 31.5, -11]], { up: [0, 1, 0] })), blow = wire(4, spline([[px + 30, yU + 20, -46], [px + 120, yU + 34, -30], [-90, yU + 30, -28], [-40, yT + 70, -22], [-14, yT + 44, -7]], 7), { up: [0, 1, 0], n: 10 });
  // motor beside the lower arm, with the crank in a small housing
  const mot = toZ(motor(48, 110), [px + 130, 78, -62.2], -1), drive = rbox(px + 74, px + 190, 26.3, 126, -62, -24, 10, 'z'), sw = Math.asin(stroke / 2 / La) * 180 / PI;
  const bd = D(pillow(spline([[-60, -70], [30, -95], [120, -60], [150, 10], [90, 60], [0, 82], [-70, 40]], 6, true), 8, 1, { k: 2 }).rotate([-90, 0, 0]).translate([0, yT + 4.3, 0]), sweep(rect(-.9, .9, -20, 20), spline([[0, yT, 0], [40, yT, 5], [80, yT, 25], [110, yT, 20], [150, yT, 6]], 6), { up: [0, 1, 0] }), cylY(2.6, 0, 999, 20));
  const arms = (n) => { const f = t => sw * sin(t * 2 * PI * 3.25), dy = t => La * sin(rad(f(t))), dx = t => La * (cos(rad(f(t))) - 1); return { path: [['upper pinu tension', [px, yU, 0], [0, 0, 1], t => ({ deg: f(t) })], ['lower pinl', [px, yL, 0], [0, 0, 1], t => ({ deg: f(t) })], ['blade clampu clampl', [0, 0, 0], [0, 0, 1], t => ({ deg: 0, d: [dx(t), dy(t), 0] })]] }; };
  return { slide: 'move the blade', view: [.62, .34], loose: 'blade wood foot blower clampu clampl pinu pinl', pieces: { base: P(base, 'paint'), column: P(U(colm, pins), 'paint'), upper: P(up, 'iron'), lower: P(lo, 'iron'), pinu: P(pin1, 'steel'), pinl: P(pin2, 'steel'), clampu: P(D(clampU, cylZ(3.3, -30, 30, 0, yU, 20)), 'steel'), clampl: P(D(clampL, cylZ(3.3, -30, 30, 0, yL, 20)), 'steel'), blade: P(teethB, 'bright'), tension: P(ten, 'black'), table: P(U(tab, tq2), 'iron'), bracket: P(brk, 'paint'), lock: P(lk, 'black'), rod: P(rodx, 'steel'), foot: P(D(foot, rodx), 'steel'), blower: P(blow, 'black'), motor: P(mot, 'black'), drive: P(drive, 'paint'), wood: P(bd, 'beech') },
    steps: [arms()] };
};

M['treadle-scroll-saw'] = () => {
  const T = 860, Ax = [150, 330], Rw = 225, Rp = 60, As = [150, 625], thr = 9, yU = T + 170, yL = T - 175, px = 420, L = px, one = 360, ratio = 225 / 60; // blade at x = 0, arms run back to +x
  const k = 58, Pp = [330, 95], a = 330, Lr = 268, turnDeg = 720;
  const state = t => { const w = rad(-60 - t), q = [Ax[0] + k * cos(w), Ax[1] + k * sin(w)], dx = Pp[0] - q[0], dy = Pp[1] - q[1], e = hypot(dx, dy), u = (Lr * Lr - a * a + e * e) / (2 * e), h = sqrt(Lr * Lr - u * u), c = [[q[0] + (dx * u + dy * h) / e, q[1] + (dy * u - dx * h) / e], [q[0] + (dx * u - dy * h) / e, q[1] + (dy * u + dx * h) / e]].sort((m, n) => m[0] - n[0])[0]; return { q, J: c, rod: atan2(c[1] - q[1], c[0] - q[0]), tr: atan2(c[1] - Pp[1], c[0] - Pp[0]) }; }, s0 = state(0), dg = v => ((v * 180 / PI + 540) % 360) - 180;
  // two cast sides, a table on top, and a tall back post that carries the arms
  const Z = 150, sd = z => { const o = spline([[-190, 0], [-190, 0], [-130, 0], [-130, 0], [-95, 190], [-10, 330], [70, 390], [230, 390], [300, 330], [385, 190], [420, 0], [420, 0], [480, 0], [480, 0], [445, 210], [385, 420], [370, 600], [400, T - 30], [400, T - 30], [-140, T - 30], [-140, T - 30], [-60, 620], [-70, 420], [-155, 210]], 5), w = spline([[-60, T - 70], [330, T - 70], [320, 640], [270, 480], [150, 440], [30, 480], [-10, 640]], 5, true); return pillow(o, 18, 4, { k: 2, holes: [w] }).translate([0, 0, z]); };
  const hubs = U(...[-Z, Z].flatMap(z => [rbox(Ax[0] - 32, Ax[0] + 32, Ax[1] - 32, Ax[1] + 92, z - 16, z + 16, 12, 'z'), rbox(Pp[0] - 45, Pp[0] + 100, Pp[1] - 24, Pp[1] + 24, z - 12, z + 12, 10, 'z'), box(As[0] - 16, As[0] + 16, 420, T - 60, z - 8, z + 8), rbox(As[0] - 24, As[0] + 24, As[1] - 24, As[1] + 24, z - 16, z + 16, 8, 'z')])), ties = U(...[[-105, T - 60], [345, T - 50], [400, 230]].map(([x, y]) => rod([x, y, -Z], [x, y, Z], 9, 16)));
  const frame = D(U(sd(-Z), sd(Z), hubs, ties), ...[Ax, As].map(p => cylZ(12.6, -400, 400, ...p, 28)), cylZ(9.5, -400, 400, ...Pp, 28));
  const post = D(U(pillow([[px - 34, yL - 60], [px + 34, yL - 60], [px + 34, T - 20], [px + 26, yU + 40], [px + 10, yU + 50], [px - 10, yU + 50], [px - 26, yU + 40], [px - 34, T - 20]], 74, 5, { k: 2 }), box(px - 34, px + 34, yL - 60, yL - 30, -Z + 10, Z - 10)), box(px - 60, px + 60, yL - 28, T - 60, -17, 17), box(px - 60, px + 60, yU - 34, yU + 60, -17, 17), ...[yU, yL].map(y => cylZ(8.4, -90, 90, px, y, 28))), pins = [yU, yL].map(y => cylZ(8, -44, 44, px, y, 28));
  const arm = y => D(haftX(y), cylZ(8.6, -50, 50, px, y, 28), box(-20, 16, y - 40, y + 40, -5, 5), cylZ(3.3, -40, 40, 0, y, 16)), haftX = y => U(pillow(spline([[-16, y - 10], [-16, y - 10], [120, y - 16], [px - 60, y - 24], [px + 26, y - 20], [px + 26, y - 20], [px + 26, y + 20], [px + 26, y + 20], [px - 60, y + 24], [120, y + 16], [-16, y + 10], [-16, y + 10]], 4), 30, 7, { k: 3 }));
  const cu = [yU - 30, yL + 30], cl = [1, -1].map((s, i) => { const y = [yU, yL][i]; return D(U(box(-7, 7, Math.min(y + s * 5, cu[i] - s * 6), Math.max(y + s * 5, cu[i] - s * 6), -4.4, 4.4), along(wingNut2().scale([.55, .8, .55]), [-7, cu[i] + s * 4, 0], [-1, 0, 0])), cylZ(3.3, -20, 20, 0, y, 16)); }), cp = [yU, yL].map(y => cylZ(3, -19, 19, 0, y, 16));
  const n = 70, sb = cu[0] - cu[1], blade = prismZ([[2, cu[1] + 6], [2, cu[0] - 6], [-1.2, cu[0] - 6], ...Array.from({ length: n }, (_, i) => { const p = (sb - 12) / n, y = cu[0] - 6 - i * p; return [[-1.2, y - p * .1], [-2.8, y - p * .85]]; }).flat(), [-1.2, cu[1] + 6]], -.45, .45);
  const zfw = -70, wheel = D(U(D(cylZ(Rw, zfw - 16, zfw + 16, ...Ax, 72), cylZ(Rw - 28, zfw - 20, zfw + 20, ...Ax, 60), D(cylZ(Rw + 5, zfw - 5, zfw + 5, ...Ax, 72), cylZ(Rw - 5, zfw - 6, zfw + 6, ...Ax, 72))), cylZ(32, zfw - 24, zfw + 24, ...Ax), ...Array.from({ length: 6 }, (_, i) => { const w = PI / 3 * i; return sweep(oval2(8, 6), Array.from({ length: 8 }, (_, j) => { const u = j / 7, r = 26 + u * (Rw - 48), b = w + .3 * sin(u * PI); return [Ax[0] + r * cos(b), Ax[1] + r * sin(b), zfw]; }), { up: [0, 0, 1] }); })), cylZ(12.5, -400, 400, ...Ax, 28));
  const z2 = 10, web = (z) => hull(circle(20, 18, ...Ax).concat(circle(15, 18, ...s0.q)).flatMap(([x, y]) => [[x, y, z], [x, y, z + 12]])), shaft = U(cylZ(12, -Z - 24, z2 - 14, ...Ax, 28), cylZ(12, z2 + 28, Z + 24, ...Ax, 28), web(z2 - 24), web(z2 + 18), cylZ(8.5, z2 - 14, z2 + 20, ...s0.q, 24));
  const zm = z2 + 3, rd = U(D(cylZ(17, zm - 6, zm + 6, ...s0.q, 28), cylZ(9.3, -300, 300, ...s0.q, 24)), D(cylZ(14, zm - 6, zm + 6, ...s0.J, 28), cylZ(7.6, -300, 300, ...s0.J, 24)), D(sweep(rect(-4, 4, -8, 8), [[...s0.q, zm], [...s0.J, zm]], { up: [0, 0, 1] }), cylZ(15, -300, 300, ...s0.q, 28), cylZ(12, -300, 300, ...s0.J, 28)));
  const al = [cos(s0.tr), sin(s0.tr)], tp = (d, h, z) => [Pp[0] + al[0] * d + al[1] * h, Pp[1] + al[1] * d - al[0] * h, z], tread = U(D(U(...[-28, 28].map(z => sweep(rect(-11, 11, -5, 5), [tp(0, 0, zm + z), tp(500, 0, zm + z)], { up: [0, 0, 1] }))), cylZ(9.6, -300, 300, ...Pp, 24)), cylZ(7, zm - 30, zm + 30, ...s0.J, 24), ...[zm - 28, zm + 28].map(z => D(cylZ(17, z - 5, z + 5, ...Pp, 28), cylZ(9.6, -300, 300, ...Pp, 24)))), board = hull([[380, 11.2], [540, 11.2], [380, 28], [540, 28]].flatMap(([d, h]) => [tp(d, -h, zm - 85), tp(d, -h, zm + 85)]));
  // upper shaft: small pulley, and a crank that lifts the lower arm by a short rod
  const cz = 30, lp = [As[0], yL], Ls = yL - As[1] - 0, up2 = t => { const w = rad(-t * ratio), q = [As[0] + thr * cos(w), As[1] + thr * sin(w)], y = q[1] + sqrt(Ls * Ls - (lp[0] - q[0]) ** 2); return { q, y, deg: atan2(-(lp[0] - q[0]), y - q[1]) }; }, u0 = up2(0);
  const sh2 = U(cylZ(12, -Z - 20, cz + 6, ...As, 28), cylZ(Rp - .4, zfw - 14, zfw + 14, ...As), cylZ(24, cz - 6, cz + 6, ...As, 32), cylZ(6, cz + 5, cz + 24, ...u0.q, 20), cylZ(20, -Z - 28, -Z - 17, ...As, 28));
  const b0 = asinD((u0.y - yL) / (px - lp[0])), armA = t => asinD((up2(t).y - yL) / (px - lp[0])), top = [lp[0], u0.y], lk = D(U(cylZ(14, cz + 9, cz + 19, ...u0.q, 28), cylZ(13, cz + 9, cz + 19, ...top, 28), sweep(rect(-4, 4, -8, 8), [[...u0.q, cz + 14], [...top, cz + 14]], { up: [0, 0, 1] })), cylZ(7.2, 0, 99, ...u0.q, 24), cylZ(7.2, 0, 99, ...top, 24));
  const lowArm = U(arm(yL), cylZ(6, 14, cz + 22, ...lp, 20)), rot = (m, y, d) => m.translate([-px, -y, 0]).rotate([0, 0, -d]).translate([px, y, 0]), rise = d => px * sin(rad(d)), back = d => px * (1 - cos(rad(d)));
  const tab = D(U(...[-2, -1, 0, 1].map(i => cbox(-230, 440, T - 25, T, i * 105, i * 105 + 104.6, 1.5)), ...[-120, 330].map(x => box(x - 25, x + 25, T - 29.8, T - 24, -190, 190))), cylY(9, 0, 2000, 24), box(px - 35, px + 35, 0, 2000, -37.8, 37.8));
  const bd = D(pillow(spline([[-120, -60], [-20, -90], [100, -70], [150, 0], [80, 70], [-60, 80], [-140, 30]], 6, true), 8, 1, { k: 2 }).rotate([-90, 0, 0]).translate([0, T + 4.3, 0]), cylY(3.2, 0, 2000, 16), sweep(rect(-1, 1, -20, 20), spline([[0, T, 0], [-40, T, 4], [-80, T, 22], [-110, T, 20], [-150, T, 0]], 6), { up: [0, 1, 0] }));
  const f = t => armA(one * t) - b0, shift = t => [back(armA(one * t)) - back(b0), rise(armA(one * t)) - rise(b0), 0], put = m => m.translate([back(b0), rise(b0), 0]);
  const feet = null;
  return { slide: 'work the treadle', view: [-.6, .24], loose: 'blade cl1 cl2 cp1 cp2 link belt board wood', pieces: { frame: P(frame, 'paint'), table: P(tab, 'beech'), post: P(U(post, box(px - 34, px + 34, yL - 59, yL - 30, -Z + 9.3, Z - 9.3)), 'paint'), piv1: P(pins[0], 'steel'), piv2: P(pins[1], 'steel'), upper: P(rot(arm(yU), yU, b0), 'beech'), lower: P(rot(lowArm, yL, b0), 'dark'), cl1: P(put(cl[0]), 'brass'), cl2: P(put(cl[1]), 'brass'), cp1: P(put(cp[0]), 'steel'), cp2: P(put(cp[1]), 'steel'), blade: P(put(blade), 'bright'), wheel: P(wheel, 'dark'), shaft: P(shaft, 'steel'), small: P(sh2, 'steel'), link: P(lk, 'dark'), belt: P(belt(...Ax, Rw - 4 + .6, ...As, Rp, zfw - 4.6, zfw + 4.6, 3.4), 'leather'), rod: P(rd, 'dark'), treadle: P(tread, 'dark'), board: P(board, 'beech', 'z'), axle: P(cylZ(9, -Z - 8, Z + 8, ...Pp, 24), 'steel'), wood: P(bd, 'walnut') },
    steps: [{ turn: [['wheel shaft', [...Ax, 0], [0, 0, 1], -one], ['small', [...As, 0], [0, 0, 1], -one * ratio]], path: [['rod', [...s0.q, 0], [0, 0, 1], t => { const s = state(one * t); return { deg: dg(s.rod - s0.rod), d: [s.q[0] - s0.q[0], s.q[1] - s0.q[1], 0] }; }], ['treadle board', [...Pp, 0], [0, 0, 1], t => ({ deg: dg(state(one * t).tr - s0.tr) })],
      ['upper', [px, yU, 0], [0, 0, 1], t => ({ deg: -f(t) })], ['lower', [px, yL, 0], [0, 0, 1], t => ({ deg: -f(t) })], ['blade cl1 cl2 cp1 cp2', [0, 0, 0], [0, 0, 1], t => ({ deg: 0, d: shift(t) })],
      ['link', [...u0.q, 0], [0, 0, 1], t => { const s = up2(one * t); return { deg: (s.deg - u0.deg) * 180 / PI, d: [s.q[0] - u0.q[0], s.q[1] - u0.q[1], 0] }; }]] }] };
};
const asinD = v => Math.asin(v) * 180 / PI;
