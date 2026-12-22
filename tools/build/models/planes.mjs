// Bench planes and joinery planes. Families: the Bailey pattern, wooden planes with a wedge (woodPlane), narrow wooden planes
// with an escapement at the side (sidePlane), low planes with the bevel up (lowPlane) and narrow metal planes (shoulder).
// x = 0 at the mouth, the toe at -x, the sole at y = 0.
import { P, U, D, I, box, cbox, prismX, prismY, prismZ, cylY, cylZ, turn, along, rod, pillow as pillow0, loft, spline, circle, arc, roundRect, thread, slotHead, handle, knurled, rad, blade, ball, wire, sweep, rbox, tube, vadd, hull, plate, oval, dShape } from '../shapes.mjs';
const M = {}; export default M;
const { sin, cos, PI } = Math;

// pillow() folds over itself when the rounding is larger than a curve of the outline allows. This one takes a smaller rounding until it is sound.
const pillow = (line, t, r = 0, o = {}) => {
  const A = Math.abs(line.reduce((a, p, i) => { const q = line[(i + 1) % line.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  for (let k = r; ; k *= .8) { const m = pillow0(line, t, k < .15 ? 0 : k, o), g = m.getMesh(), n = g.numProp, v = g.vertProperties, T = g.triVerts; let up = 0;
    for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i] * n, T[i + 1] * n, T[i + 2] * n], q = ((v[b] - v[a]) * (v[c + 1] - v[a + 1]) - (v[b + 1] - v[a + 1]) * (v[c] - v[a])) / 2; if (q > 0) up += q; }
    if (up < A * 1.002 || k < .15) return m; }
};
// Tote: rings from the base to the top, [height, front, back, half width]. It leans forward; the horn at the top points back over the hand.
export const tote = (s = 1, t = 23) => {
  const R = spline([[0, -36, 30, 1], [0, -36, 30, 1], [5, -36, 29, 1], [12, -29, 25, .98], [24, -22, 16, .95], [40, -21, 7, .96], [56, -23, 3, .97], [68, -26, 6, .96], [77, -31, 14, .93], [84, -37, 20, .84], [90, -35, 16, .68], [94, -27, 4, .46], [96, -17, -6, .16]], 3);
  return loft(R.map(([y, a, b, w]) => oval((b - a) / 2, w * t / 2, 28, 2.5).map(([x, z]) => [((a + b) / 2 + x) * s, y * s, z * s])));
};
// Closed tote: the same grip with a bow in front of the fingers.
export const closedTote = (s = 1, t = 23) => U(tote(s, t), sweep(oval(t * .36, 6.5, 20, 2.4), spline([[-26, 86, 0], [-44, 82, 0], [-57, 66, 0], [-61, 44, 0], [-58, 22, 0], [-50, 6, 0], [-46, .5, 0]], 4).map(p => p.map(v => v * s)), { up: [0, 0, 1] }).rotate([0, 0, 0]), box(-54 * s, -10 * s, 0, 6 * s, -t * .36 * s, t * .36 * s));

// A sloping bed. s runs up the bed from the mouth, n stands on it, z is across. at() puts a solid made flat onto the bed.
// skew and slope (degrees) shear everything along the plane or upward with z; lean shifts it sideways with height.
export const frame = (A, o = {}) => {
  const c = cos(rad(A)), q = sin(rad(A)), x0 = o.x0 || 0, y0 = o.y0 || 0, kx = Math.tan(rad(o.skew || 0)), ky = Math.tan(rad(o.slope || 0)), kz = o.lean || 0, z0 = o.z0 || 0;
  const G = m => m.transform([1, 0, 0, 0, 0, 1, -kz, 0, kx, ky, 1, 0, x0, y0, z0, 1]), at = m => G(m.rotate([0, 0, A]));
  return { A, G, at, on: (pts, z0, z1) => at(prismZ(pts, z0, z1)), face: (pts, n0, n1) => at(prismY(pts, n0, n1)), p: (s, n = 0) => [x0 + s * c - n * q, y0 + s * q + n * c], d: (s, n = 0, z = 0) => { const X = s * c - n * q, Y = s * q + n * c; return [X + z * kx, Y + z * ky, z - Y * kz]; } };
};
// Plain iron on a bed: its edge just touches the sole. up: bevel on top.
export const ironOn = (F, L, z0, z1, t = 4, o = {}) => { const k = 1 / Math.tan(rad(F.A)); return F.on(o.up ? [[0, 0], [L, 0], [L, t], [t / Math.tan(rad(25)), t]] : [[t / Math.tan(rad(28)) - t * k, 0], [L, 0], [L, t], [-t * k, t]], z0, z1); };

// Bailey pattern. L length, w width of the sole, iron width wi. rabbet: open sides; skew: turned iron; wood: height of a wooden stock under an iron frame.
const bailey = (L, w, wi, o = {}) => () => {
  const toe = -L * (o.toe || .30), heel = L + toe, t = 3.6, A = 45, h = o.h || 58, k = o.k || 1; // k scales the handles
  // body: sole, cheeks with their long hump, mouth
  const cheek = spline([[toe + 6, 10], [toe + 6, 10], [toe + L * .10, 13], [-38 * k, h * .72], [-8, h * .98], [18, h], [42 * k, h * .80], [75 * k, h * .42], [heel - L * .12, 13], [heel - 6, 10], [heel - 6, 10]], 6), cheekR = o.side ? spline([[toe + 3, 14], [toe + 3, 14], [toe + 20, 34], [toe + 60, 50], [-10, h + 2], [60, h], [130, 44], [heel - 40, 34], [heel - 10, 26], [heel - 3, 12], [heel - 3, 12]], 6) : null, side = prismZ([[toe + 2, 0], [heel - 2, 0], [heel, 4], ...[...cheek].reverse(), [toe, 4]], -w / 2, w / 2);
  const G = m => o.skew ? m.transform([1, 0, 0, 0, 0, 1, 0, 0, Math.tan(rad(o.skew)), 0, 1, 0, 0, 0, 0, 1]) : m;
  const plan = prismY(roundRect(toe, heel, -w / 2, w / 2, Math.min(12, w * .2), 6), -1, 200), inside = prismZ([[toe - 1, t], [heel + 1, t], [heel + 1, 200], [toe - 1, 200]], -w / 2 + t, w / 2 - t);
  const wide = o.rabbet ? w / 2 : wi / 2, side_ = prismZ([[-3.5, -1], [-3.5, 5], [-17, 13], [-18, 24], [-6, 33], [14, 33], [25, 28], [23.6, 20], [2, -1]], -99, 99), mouth = o.rabbet ? side_ : G(prismZ([[-3.5, -1], [1.68, -1], [7.88, 5.2], [-3.5, 5.2]], -wi / 2 - 1, wi / 2 + 1)), rib = [toe + 5, heel - 8].map(x => box(x, x + 3, 1, 9.5, -w / 2 + 2, w / 2 - 2));
  const woodStock = () => D(stock(roundRect(toe, heel, -w / 2, w / 2, 5), o.wood - .02, 3), prismZ([[-3.6, -1], S(-4, -.05), S(200, -.05), [-40, 99], [-34, o.wood], [-17, 20], [-10, 9]], -wi / 2 - .5, wi / 2 + .5));
  const kx = toe + (o.kx || 34 * k), tx = heel - (o.tx || 48 * k), boss = [cylY(12 * k, 1, 9, 32).translate([kx, 0, 0]), cylY(9 * k, 1, 9, 28).translate([tx - 4 * k, 0, 0])];
  // frog: a sloping bed on two ribs. (s, n) are measured along the bed and square to it.
  const S = (s, n) => [s * cos(rad(A)) - n * sin(rad(A)) + 2.6, s * sin(rad(A)) + n * cos(rad(A))], bedL = h * 1.32, fw = Math.min(wi, o.wood ? w - 20 : w - 2 * t - 1.5);
  const frog = G(D(prismZ([[2.6 + 8.2, 8], S(4.6 / sin(rad(A)) + 7, 0), S(bedL, 0), S(bedL, -8), [44 * k, 16], [44 * k, 8]], -fw / 2, fw / 2), prismZ([[26, 8.1 + 6], S(bedL - 12, -12), [70, 8]], -fw / 2 + 5, -4), prismZ([[26, 8.1 + 6], S(bedL - 12, -12), [70, 8]], 4, fw / 2 - 5)));
  const wx = o.wood ? 78 : 46, wy = o.wood ? o.wood + 21 : 26;
  const seat = G(box(12, 44 * k, 1, 8, -fw / 2 + 3, fw / 2 - 3));
  // the stack on the bed: iron, cap iron, lever cap, all along the bed
  const tilt = m => G(m.rotate([0, 0, A]).translate([2.6, 0, 0])), on = (pts, z0, z1) => tilt(prismZ(pts, z0, z1)), Li = o.li || h * 2.25, ti = 2.1, e = .15; // iron bevel is below
  const slot = tilt(U(box(26, Li * .72, -2, 6, -5.6, 5.6), cylY(9.5, -2, 6, 32).translate([Li * .72, 0, 0])));
  const cs = tilt(cylY(5.6, -20, 30, 24).translate([bedL * .62, 0, 0]));
  const iron0 = on([[ti / Math.tan(rad(28)) - ti, 0], [Li, 0], [Li, ti], [-ti, ti]], -wi / 2, wi / 2), ironS = D(o.rabbet ? U(iron0, I(iron0.scale([1, 1, w / wi]), tilt(box(-30, 25, -1, 20, -99, 99)))) : iron0, slot);
  const hump = spline([[-.6, ti + .02], [3, ti + 2.6], [9, ti + 4.4], [15, ti + 3.9], [22, ti + 2.4], [28, ti + 2.3]], 4), capPts = [...hump, [Li * .84, ti + 2.3], [Li * .84, ti + .02], [24, ti + .02], [16, ti + 1.6], [9, ti + 2.1], [4, ti + .9], [1.2, ti + .02]];
  const T = m => o.rabbet ? U(m, I(m.scale([1, 1, w / wi]), tilt(box(-30, 25, -1, 20, -99, 99)))) : m, cap0 = T(on(capPts, -wi / 2, wi / 2)), cap = D(cap0, cs, tilt(box(bedL * .62 + 20, bedL * .62 + 30, 0, 8, -5, 5)));
  const top = ti + 2.3;
  const lcap = D(U(tilt(D(prismY([[9.2, -wi / 2 + 1], [bedL * .62 + 16, -wi / 2 + 1], [bedL * .62 + 34, -wi * .27], [bedL * .62 + 44, -wi * .27], [bedL * .62 + 44, wi * .27], [bedL * .62 + 34, wi * .27], [bedL * .62 + 16, wi / 2 - 1], [9.2, wi / 2 - 1]], top + .05, top + 6.5), prismZ([[0, top + 1.6], [18, top + 8], [0, top + 8]], -99, 99), prismZ(hump.map(([a, b]) => [a, b + .05]).concat([[28, 0], [-1, 0]]), -99, 99), box(16, bedL * .62 + 32, top - 1, top + 2.6, -wi / 2 + 5, wi / 2 - 5)))), tilt(U(cylY(3.6, -9, 40, 24).translate([bedL * .62, 0, 0]), cylY(6.2, -9, 40, 28).translate([bedL * .62 - 13, 0, 0]), box(bedL * .62 - 13, bedL * .62, -9, 40, -3.6, 3.6))));
  const lever = tilt(U(prismZ([[bedL * .62 + 34, top + 6.6], [bedL * .62 + 58, top + 6.6], [bedL * .62 + 60, top + 9], [bedL * .62 + 56, top + 10.5], [bedL * .62 + 36, top + 10.5]], -wi * .17, wi * .17)));
  const screw = tilt(along(U(cylY(2.6, -9, top + 6.7, 20), slotHead(5.2, 3.4, { dome: 1 }).translate([0, top + 6.7, 0])), [bedL * .62, 0, 0], [0, 1, 0]));
  // depth wheel behind the frog, lateral lever above it
  const wd = along(U(turn([[3, 0], [3, 22]], 20), knurled(11 * k, 6).translate([0, 15, 0])), [wx, wy, 0], [1, 0, 0]);
  const lat = tilt(U(box(bedL - 14, bedL + 16, -2.6, -.05, -4, 4), box(bedL + 13, bedL + 16, -10, -.05, -9, 9)));
  const hump_ = o.wood ? prismZ([[o.wood + 12, o.wood + 4.05], S(bedL, 0), S(bedL, -8), [82, o.wood + 34], [82, o.wood + 4.05]], -fw / 2, fw / 2) : null, frogAll = D(o.wood ? hump_ : frog, tilt(cylY(2.8, -12, 5, 20).translate([bedL * .62, 0, 0])), tilt(box(bedL - 16, bedL + 1, -2.75, 1, -4.2, 4.2)), along(cylY(3.05, 0, 30, 20), [wx, wy, 0], [1, 0, 0]));
  const ky = o.wood ? o.wood + .05 : 9.05, hy = o.wood ? o.wood + 4.05 : 9.05, kn = handle('knob', 58 * k, 17 * k).translate([kx, ky, 0]), tt = tote(k, 23).translate([tx, hy, 0]);
  const kb = slotHead(6 * k, 3).translate([kx, ky + 58 * k, 0]);
  const body = D(U(I(D(o.side ? U(side, prismZ([[toe + 2, 0], [heel - 2, 0], ...[...cheekR].reverse()], w / 2 - 5, w / 2)) : side, inside), plan), ...rib, ...boss, seat), mouth);
  const sh = tilt(cylY(3, -14, 5, 20).translate([bedL * .62, 0, 0])), woodBody = o.wood && D(woodStock(), sh), stockIron = o.wood && D(U(prismY(roundRect(-52, heel - 8, -w / 2 + 6, w / 2 - 6, 8), o.wood, o.wood + 4), ...[-1, 1].map(q => prismZ([[-46, o.wood + 2], [150, o.wood + 2], [130, o.wood + 8], [104, o.wood + 13], [70, o.wood + 17], [20, o.wood + 17], [-10, o.wood + 14], [-34, o.wood + 8]], q * (w / 2 - 7.7) - 1.7, q * (w / 2 - 7.7) + 1.7))), prismZ([[-34, 0], [-34, 90], S(200, -.05), S(0, -.05)], -wi / 2 - .5, wi / 2 + .5), sh);
  const ir = [cos(rad(A)), sin(rad(A)), 0], nr = [-sin(rad(A)), cos(rad(A)), 0], d = (a, b, c = 0) => [ir[0] * a + nr[0] * b, ir[1] * a + nr[1] * b, c], up = h * 1.1;
  return { slide: 'take apart', view: [-.62, .38],
    pieces: { body: o.wood ? P(woodBody, 'beech') : P(body, 'iron'), ...(o.wood ? { plate: P(stockIron, 'black') } : {}), frog: P(frogAll, 'black'), iron: P(ironS, 'steel'), cap: P(cap, 'steel'), lcap: P(lcap, 'bright'), lever: P(lever, 'bright'), screw: P(screw, 'steel'), wheel: P(wd, 'brass'), lat: P(lat, 'steel'), knob: P(kn, 'rosewood', 'y'), nut: P(kb, 'brass'), tote: P(tt, 'rosewood', 'y') },
    steps: [{ move: [['lcap lever', d(13, 0)]], share: .4 }, { move: [['lcap lever', d(0, 12)]], share: .3 }, ['lcap lever', d(up * .75, up * 1.55)], { move: [['cap', d(0, 12)]], share: .3 }, ['cap', d(up * .75, up)], ['iron', d(up * .75, up * .6)], ['screw', d(0, up * .3)], { move: [[(o.wood ? 'plate ' : '') + 'frog wheel lat screw iron cap lcap lever', [0, up * .45, 0]], ['tote knob nut', [0, up * .7, 0]]] }] };
};
M['jack-plane'] = bailey(356, 64, 51);
M['smoothing-plane'] = bailey(245, 64, 51, { toe: .32, tx: 38, li: 110 });
M['fore-plane'] = bailey(457, 73, 60, { toe: .32, h: 62, k: 1.03 });
M['jointer-plane'] = bailey(560, 73, 60, { toe: .33, h: 62, k: 1.05 });

/* ---------- wooden planes: iron, chip breaker and wedge in a throat ---------- */
// Wooden stock with softened top edges. plan: a convex outline [x,z]; c the bevel of the top edges.
export const stock = (plan, H, c = 3) => { const cx = plan.reduce((a, p) => a + p[0], 0) / plan.length, L = Math.max(...plan.map(p => p[0])) - Math.min(...plan.map(p => p[0])), W = Math.max(...plan.map(p => p[1])) - Math.min(...plan.map(p => p[1])), kx = 1 - 2 * c / L, kz = 1 - 2 * c / W;
  return hull([...plan.flatMap(([x, z]) => [[x, 0, z], [x, H - c, z]]), ...plan.map(([x, z]) => [cx + (x - cx) * kx, H, z * kz])]); };
// The cut for a full bench plane throat. F: frame of the bed, H height of the stock, wi iron width, e thickness of iron and breaker, ab width of the shoulders that hold the wedge.
export const throat = (F, H, wi, e, o = {}) => {
  const t = Math.tan(rad(o.taper || 8)), ab = o.ab ?? 6, m = o.mouth || 1.5, tip = (o.ti || 4) / sin(rad(F.A)), top = (H + 2) / sin(rad(F.A)) + 30, F0 = frame(F.A), w = wi / 2 + .3, fx = -tip - m;
  const front = [[fx, -1], F0.p(-20), F0.p(top), [F0.p(top)[0], H + 40], [fx - H * (o.open || .8), H + 1], [fx - 3, 13], [fx, 4]], low = [...front];
  const slot = I(F0.on([[-30, 0], [top, 0], [top, e + top * t], [32, e + 32 * t], [27, e + 11], [-30, e + 11]], -w, w), prismZ([[fx, -1], [400, -1], [400, 400], [-400, 400], [fx - 3, 13], [fx, 4]], -w, w));
  const G = m => F.at(m.rotate([0, 0, -F.A]));
  return U(G(slot), G(I(prismZ(low, -w + ab, w - ab), box(-400, 400, -1, H + 30, -99, 99))), ...(o.screw ? [F.at(U(cylY(8.5, -3.6, 1, 28).translate([o.screw, 0, 0]), box(o.screw, top, -3.6, 1, -8.5, 8.5)))] : []));
};
// Wedge with two legs. It fills the slot of throat() under the shoulders.
export const wedgeFor = (F, L, wi, e, o = {}) => {
  const t = Math.tan(rad(o.taper || 8)), s0 = o.s0 || 33, n = s => e + s * t - .06, w = wi / 2 - .1, ab = (o.ab ?? 6) + 3, fork = o.fork || s0 + 34;
  const side = F.on([[s0, e + .05], [L, e + .05], [L + 1.5, e + 3], [L - 1, n(L) - 3], [L - 7, n(L - 7)], [s0 + 5, n(s0 + 5)], [s0, e + 1.6]], -w, w);
  const gap = F.face([[s0 - 9, -w + ab], [fork - 8, -w + ab + 1], [fork, -6], [fork, 6], [fork - 8, w - ab - 1], [s0 - 9, w - ab]], -5, 60);
  return D(side, gap, ...[-1, 1].map(q => F.face([[L - 10, q * (w + 1)], [L + 5, q * (w + 1)], [L + 5, q * (w - 9)]], -5, 60)));
};
// The iron, the breaker with its curved front, and the screw behind that holds both.
export const doubleIron = (F, L, wi, o = {}) => {
  const ti = o.ti || 4, tc = 2.4, k = 1 / Math.tan(rad(F.A)), sc = o.screw || 62, w = wi / 2, Lc = o.Lc || L * .82, cut = q => [[L - 9, q * (w + 1)], [L + 1, q * (w + 1)], [L + 1, q * (w - 12)]], t1 = ti + .03;
  const iron = D(F.on([[ti / Math.tan(rad(28)) - ti * k, 0], [L, 0], [L, ti], [-ti * k, ti]], -w, w), ...[-1, 1].map(q => F.face(cut(q), -1, 9)), ...(o.single ? [] : [F.at(U(box(22, sc + 6, -1, 9, -4.6, 4.6), cylY(8.6, -1, 9, 30).translate([22, 0, 0])))]));
  if (o.single) return { iron };
  const a = -ti * k, hump = spline([[a + 1.8, t1], [a + 4, ti + 2.4], [a + 9, ti + 4.3], [a + 15, ti + 4], [a + 23, ti + tc], [a + 29, ti + tc]], 4);
  const cap = D(F.on([...hump, [Lc, ti + tc], [Lc, t1], [a + 24, t1], [a + 16, ti + 1.7], [a + 9, ti + 2], [a + 5, ti + 1], [a + 3, t1]], -w, w), F.at(cylY(4.3, 0, 12, 24).translate([sc, 0, 0])), ...[-1, 1].map(q => F.face([[Lc - 8, q * (w + 1)], [Lc + 1, q * (w + 1)], [Lc + 1, q * (w - 12)]], -1, 12)));
  const screw = F.at(U(cylY(4.1, -.2, ti + tc - .1, 24), D(cylY(7.8, -3.2, -.08, 28), box(-9, 9, -4, -2, -.8, .8))).translate([sc, 0, 0]));
  return { iron, cap, screw, e: ti + tc };
};
// A bench plane of wood. plan: outline; extra: other pieces; tail: more steps at the end.
export const woodPlane = o => () => {
  const { H, A = 45, wi = 50, wood = 'beech' } = o, F = frame(A, o), ti = o.ti || 4, bed = H / sin(rad(A)), L = o.li || bed * 1.75, sc = o.screw || Math.min(62, bed * .72), ir = doubleIron(F, L, wi, { ti, single: o.single, screw: sc }), e = ir.e || ti, lw = o.lw || bed + 24;
  let body = o.body || stock(o.plan, H, o.c); const cut = U(throat(F, H, wi, e, { ...o, ti, screw: o.single ? 0 : sc }), ...(o.cuts || [])); body = D(body, cut);
  let iron = ir.iron, cap = ir.cap; if (o.trim) { iron = I(iron, o.trim); cap = cap && I(cap, o.trim); }
  const pieces = { body: P(o.shape ? o.shape(body) : body, wood), ...(o.sole ? { sole: P(D(o.sole, cut), o.soleWood || 'box') } : {}), iron: P(iron, 'steel'), ...(cap ? { cap: P(cap, 'steel'), screw: P(ir.screw, 'dark') } : {}), wedge: P(o.trim ? I(wedgeFor(F, lw, wi, e, o), o.trim) : wedgeFor(F, lw, wi, e, o), wood, 'x'), ...(o.extra || {}) }, set = cap ? 'iron cap screw' : 'iron', up = bed + 8;
  const steps = [['wedge', F.d(bed - 14)], ['wedge', F.d(24, H * .9)], [set, F.d(up)], ...(cap ? [{ move: [['cap', F.d(0, H * .4)], ['screw', F.d(0, -14)]], share: .7 }] : []), ...(o.tail || [])];
  return { slide: 'take apart', view: o.view || [-.7, .42], pieces, steps };
};
// Coffin outline: widest a little behind the mouth.
export const coffin = (toe, heel, w, front = .74, back = .66) => { const q = spline([[toe, front * w / 2], [toe, front * w / 2], [toe * .55, w * .455], [heel * .08, w / 2], [heel * .5, w * .45], [heel, back * w / 2], [heel, back * w / 2]], 7); return [...q, ...[...q].reverse().map(([x, z]) => [x, -z])]; };

M['coffin-smoother'] = woodPlane({ H: 62, A: 47, wi: 48, plan: coffin(-68, 122, 66), c: 3 });
M['toothing-plane'] = () => {
  const j = woodPlane({ H: 62, A: 80, wi: 46, single: true, plan: coffin(-72, 100, 64), li: 128, lw: 96, open: .62, taper: 9, view: [-1.0, .42] })(), F = frame(80);
  j.pieces.iron.solid = D(j.pieces.iron.solid, ...Array.from({ length: 22 }, (_, i) => { const z = (i - 10.5) * 2.05; return F.at(prismX([[4.3, z - .75], [4.3, z + .75], [3.1, z]], -9, 52)); })); return j;
};
{ // German plane: hard sole, horn in front, hand rest behind the iron
  const horn = (x, y) => { const S = [[0, 0, 19, 15], [0, 3, 18, 15], [2, 12, 14.5, 13], [2, 24, 13, 12.5], [-1, 38, 13.5, 12.5], [-8, 51, 13, 11.5], [-19, 61, 10, 9], [-30, 66, 6, 6], [-38, 67, 2, 2.4]], lean = [0, 0, 0, 6, 16, 32, 52, 66, 74];
    return loft(S.map(([a, b, r, w], i) => { const q = rad(lean[i]); return oval(r, w, 24, 2.2).map(([u, z]) => [x + a + u * cos(q), y + b + u * sin(q) * 1, z]); })); };
  M['horned-plane'] = () => { const H = 58, W = 66, plan = roundRect(-92, 148, -W / 2, W / 2, 5), body = I(stock(plan, H, 4), box(-200, 300, 9, 99, -99, 99));
    const rest = pillow(spline([[88, -6], [88, -6], [86, 6], [83, 18], [88, 23], [98, 18], [112, 8], [128, 3], [140, -6], [140, -6]], 5, true), 50, 6, { k: 3 }).translate([0, H, 0]);
    const wb = D(U(body, rest), throat(frame(45), H, 48, 6.4, { ti: 4, screw: 58 }));
    const j = woodPlane({ H, A: 45, wi: 48, screw: 58, body, sole: prismY(plan, 0, 8.95), soleWood: 'box', li: 142, extra: { horn: P(horn(-66, H + .05), 'beech', 'y') }, tail: [['horn', [-10, 46, 0]]] })(); j.pieces.body.solid = wb; return j; };
}
M['badger-plane'] = () => { const H = 66, W = 72, F = { skew: 12, lean: .13, z0: 36 - 26 }, side = box(-300, 400, -1, 300, -99, W / 2);
  const tt = U(tote(.98, 25).translate([222, H + .05, -3]), box(196, 244, H - 12, H + 5, -10, 4)), hole = box(195.8, 244.2, H - 12.1, H + 9, -10.2, 4.2);
  return woodPlane({ H, A: 48, wi: 52, ...F, trim: side, li: 145, plan: roundRect(-130, 300, -W / 2, W / 2, 3), cuts: [hole, prismZ([[-13, -1], [6, -1], [34, 28], [20, 34], [-14, 22]], W / 2 - 9, W / 2 + 1)], extra: { tote: P(tt, 'beech', 'y') }, tail: [['tote', [0, 60, 0]]], view: [-.6, .4] })(); };
M['krenov-plane'] = () => {
  const H = 52, W = 68, wi = 45, ck = (W - wi - 1) / 2, A = 45, F = frame(A), ti = 4, ir = doubleIron(F, 116, wi, { ti, screw: 54, Lc: 98 }), e = ir.e, r = 5;
  const nc = e + 12, s = (33 - nc * cos(rad(A))) / sin(rad(A)), [px, py] = F.p(s, nc), side = spline([[-88, 0], [-88, 0], [-92, 22], [-84, 44], [-60, 52], [-20, 53], [40, 54], [78, 50], [118, 34], [146, 22], [152, 8], [148, 0], [148, 0]], 6), shape = prismZ(side, -W, W), in_ = W / 2 - ck;
  const fx = -ti / sin(rad(A)) - .9, front = I(shape, prismZ([[-200, -1], [fx, -1], [fx - .5, 7], [fx - 26, 60], [-200, 60]], -in_, in_)), back = D(I(shape, prismZ([F.p(-3), F.p(120), [300, 90], [300, -5]], -in_, in_)), F.at(U(cylY(8.5, -3.6, 1, 28).translate([54, 0, 0]), box(54, 120, -3.6, 1, -8.5, 8.5))));
  const t = 9, nT = q => nc - r / cos(rad(t)) + (q - s) * Math.tan(rad(t)) - .12, wedge = F.on([[26, e + .05], [84, e + .05], [86, e + 4], [82, nT(82)], [26, nT(26)]], -wi / 2 + 1, wi / 2 - 1);
  const pin = cylZ(r, -in_ + .1, in_ - .1, px, py, 40), stub = cylZ(3.4, -W / 2 + .5, W / 2 - .5, px, py, 40), hole = cylZ(3.6, -W, W, px, py, 40), ch = z => D(I(shape, box(-200, 300, -1, 99, z, z + ck)), hole);
  return { slide: 'take apart', view: [-.62, .5], pieces: { back: P(back, 'oak'), front: P(front, 'oak'), left: P(ch(-W / 2), 'oak'), right: P(ch(in_), 'oak'), pin: P(U(pin, stub), 'brass'), iron: P(ir.iron, 'steel'), cap: P(ir.cap, 'steel'), screw: P(ir.screw, 'dark'), wedge: P(wedge, 'oak') },
    steps: [['wedge', F.d(76)], ['wedge', F.d(6, 50)], ['iron cap screw', F.d(90)], { move: [['cap', F.d(0, 20)], ['screw', F.d(0, -14)]], share: .6 }, { move: [['left', [0, 0, -34]], ['right', [0, 0, 34]]] }, { move: [['front', [-22, 0, 0]], ['pin', [-6, 30, 0]]] }] }; };

/* ---------- narrow wooden planes: the shaving leaves at the side ---------- */
// Round-headed brass thumb screw along +y, its shank going down from the origin.
export const thumbScrew = (r, len, h = 9) => U(cylY(r, -len, .1, 18), turn([[r * 1.9, 0], [r * 1.9, 2], [r * 1.2, 3], [r * 1.2, 4]], 24), pillow(spline([[-r * 1.4, 3], [-r * 2.6, h * .8], [-r * 1.6, h * 1.35], [0, h * 1.05], [r * 1.6, h * 1.35], [r * 2.6, h * .8], [r * 1.4, 3]], 4, true), 2.4, .7, { k: 2 }));
// sec: section of the stock as [z,y], seen from the heel. blade [z0,z1]: width of the edge (cut to the section). tang [z0,z1]: the narrow part of the iron with the wedge on it.
// open: which sides the escapement opens to, 'both', '+' or '-'. cuts: more to take out of the stock. trim: a solid the iron must stay inside.
export const sidePlane = o => {
  const { toe = -85, heel = 155, A = 50, sec, wood = 'beech', open = 'both' } = o, F = frame(A, o), ti = o.ti || 4, H = Math.max(...sec.map(p => p[1])), bed = H / sin(rad(A)), t = Math.tan(rad(o.taper || 7)), bh = o.bh || 36, L = o.li || bed + 52, Lw = o.lw || bed + 34;
  const [b0, b1] = o.blade, [t0, t1] = o.tang, k = 1 / Math.tan(rad(A)), tip = ti / sin(rad(A)), e = ti + 2.2, yz = sec.map(([z, y]) => [y, z]), zs = sec.map(p => p[0]), lo = Math.min(...zs), hi = Math.max(...zs), F0 = frame(A, o), r = o.r || 1;
  let body = prismX(yz, toe, heel); if (o.ends) body = I(body, prismZ(o.ends, lo - 9, hi + 9));
  // escapement: a teardrop in front of the iron, wider where the shaving leaves
  const tear = q => spline([[-tip - 1.4, -2], [-tip - 1.4, -2], [-tip - 2.2, 5 * r], [-tip - 9 * q, 15 * r], [-tip - 9 * q + 2, 27 * r * q ** .5], [F0.p(bh * r)[0] - 9, 35 * r * q ** .5], [F.A > 70 ? 6 : F0.p(bh * r * .9)[0], F0.p(bh * r * .9)[1]], [F0.p(bh * r * .9)[0], F0.p(bh * r * .9)[1]], [F0.p(-3)[0], F0.p(-3)[1]], [F0.p(-3)[0], F0.p(-3)[1]]], 4, true);
  const lay = (q, z) => tear(q).map(([x, y]) => [x, y, z]), zn = open === '+' ? (o.wall ?? t0) : lo - .5, zp = open === '-' ? (o.wall ?? t1) : hi + .5, esc = F.G(loft([lay(open === '-' ? 1.25 : .9, zn), lay(open === '+' ? 1.25 : .9, zp)]));
  const mort = F.on([[bh - 12, -.02], [bed + 60, -.02], [bed + 60, e + (bed + 60) * t], [bh - 12, e + (bh - 12) * t]], t0 - .15, t1 + .15), bladeCut = F.on([[-9, -.02], [bh + .5, -.02], [bh + .5, ti + .2], [-9, ti + .2]], b0 - .2, b1 + .2);
  body = D(body, esc, mort, bladeCut, ...(o.cuts || []));
  const keep = o.trim || prismX(yz, -300, 400), full = F.on([[ti / Math.tan(rad(28)) - ti * k, 0], [bh, 0], [bh, ti], [-ti * k, ti]], b0, b1), tang = D(F.on([[bh - .5, 0], [L, 0], [L, ti], [bh - .5, ti]], t0, t1), ...[t0, t1].map((z, i) => F.face([[L - 5, z], [L + 1, z], [L + 1, z + (i ? -4 : 4)]].map(([s, q]) => [s, q + (i ? .01 : -.01)]), -1, ti + 1)));
  const iron = U(I(full, keep), tang), n = s => e + s * t - .06, ws = o.ws || bh - 4, tw = [t0 + .1, t1 - .1];
  const wedge = F.on([[ws, ti + .05], [Lw - 6, ti + .05], [Lw, ti + 4], [Lw + 1, n(Lw) - 5], [Lw - 4, n(Lw) + 1], [Lw - 13, n(Lw) + 1.5], [Lw - 17, n(Lw) - 1], [Lw - 19, n(Lw - 19) - 3.5], [Lw - 24, n(Lw - 24) - 3], [Lw - 25, n(Lw - 25)], [ws + 14, n(ws + 14)], [ws, ti + 1.2]], ...tw);
  return { F, H, bed, view: [-.62, .32], slide: 'take apart', pieces: { body: P(body, wood), iron: P(iron, 'steel'), wedge: P(wedge, o.wedgeWood || wood) }, steps: [{ move: [['wedge', F.d(bed * .55)]] }, ['wedge', F.d(bed * .62, 0)], ['iron', F.d(-(o.drop || 62))]] };
};
// Rectangle with softened top corners, as a section [z,y].
export const gripSec = (z0, z1, H, c = 4) => [[z0, 0], [z1, 0], [z1, H - c], [z1 - c * .4, H - c * .4], [z1 - c, H], [z0 + c, H], [z0 + c * .4, H - c * .4], [z0, H - c]];
// Old small nicker: a knife let into the side of the stock ahead of the iron, held by its own little wedge. z: the side; q 1 or -1 the way it faces.
export const nicker = (x, z, q, H) => { const a = q > 0 ? [z - 3.2, z - .1] : [z + .1, z + 3.2], F = frame(74, { x0: x }), cut = F.on([[-6, 0], [140, 0], [140, 12], [-6, 6]], a[0] - .1, a[1] + (q > 0 ? 3 : .1)).add(F.on([[-6, 0], [140, 0], [140, 12], [-6, 6]], a[0] - (q > 0 ? .1 : 3), a[1] + .1)), knife = I(F.on([[-2, .05], [H + 14, .05], [H + 14, 3], [5, 3]], ...a), box(-400, 400, 0, 400, -99, 99)), wedge = F.on([[24, 3.05], [H + 8, 3.05], [H + 10, 8], [H + 4, 6 + (H + 10) * .0411], [24, 6 + 30 * .0411 - .1]], ...a); return { F, cut, knife, wedge }; };
M['rabbet-plane'] = () => { const j = sidePlane({ sec: gripSec(-16, 16, 84), blade: [-20, 20], tang: [-5, 5], skew: 16, toe: -88, heel: 152 }); return j; };
// Brass depth stop let into the side of a stock: a foot that slides in a groove, a screw from the top moves it. z the side, q which side.
export const depthStop = (x, z, q, H, y) => { const s = (a, b, c, d, u, v) => { const p = [z + q * u, z + q * v].sort((m, n) => m - n); return box(a, b, c, d, ...p); };
  return { stop: U(s(x - 17, x + 17, y, y + 4, -2, 9), s(x - 4, x + 4, y, H * .72, -4.2, -.2)), cut: U(s(x - 4.2, x + 4.2, -1, H * .8, -4.4, 1), s(x - 17.2, x + 17.2, y - .2, y + 30, -2.2, 1), cylY(2.6, H * .5, H + 9, 20).translate([x, 0, z - q * 2.3])), screw: thumbScrew(2.3, H - H * .72 - .3, 8).translate([x, H + .05, z - q * 2.3]) }; };
const woodScrew = (x, y, z, r, len) => U(cylY(r * .5, y, y + len, 16), D(cylY(r, y - .1, y + 2.4, 24), box(-r, r, y - 1, y + .8, -.5, .5))).translate([x, 0, z]);

M['moving-fillister'] = () => { // the edge is flush with the far side (+z); the fence lies under the sole
  const H = 84, z1 = 23, z0 = -23, sec = [[z0, 0], [z1, 0], [z1, 50], [z1 - 2, 52], [z1 - 11, 52], [z1 - 12, 54], [z1 - 12, H - 3], [z1 - 15, H], [z0 + 4, H], [z0, H - 4]], n = nicker(-34, z1, 1, H * .6), st = depthStop(74, z1, 1, 52, 13);
  const j = sidePlane({ sec, blade: [-20, 30], tang: [-8, 4], skew: -20, toe: -92, heel: 150, open: '+', wall: -8, r: .95, cuts: [n.cut, st.cut, ...[-55, 112].map(x => cylY(2.6, -1, 18, 16).translate([x, 0, -8]))] });
  const slot = x => U(box(x - 2.4, x + 2.4, -30, 1, -18, 2), box(x - 5.2, x + 5.2, -30, -8.9, -21, 5)), fence = D(rbox(-92, 150, -18, -.1, -52, 1, 3, 'x'), slot(-55), slot(112)), scr = x => woodScrew(x, -11.4, -8, 4.8, 26);
  Object.assign(j.pieces, { fence: P(fence, 'beech'), scr: P(scr(-55), 'brass'), scr2: P(scr(112), 'brass'), stop: P(st.stop, 'brass'), turn: P(st.screw, 'brass'), nicker: P(n.knife, 'steel'), pin: P(n.wedge, 'box') });
  return { ...j, slide: 'move the fence, take apart', view: [.62, .2], steps: [{ move: [['fence', [0, 0, -8]]], share: .6 }, { move: [['fence', [0, 0, 12]]], share: .8 }, { move: [['scr scr2', [0, -60, 0]], ['fence', [0, -32, 0]]] }, ['pin', n.F.d(46)], ['nicker', n.F.d(62)], ...j.steps.slice(0, 2)] }; };

// Wooden thread for arms and nuts
const screwArm = (L, r) => thread(r, L, 5, 20, 1.7);
M['plough-plane'] = () => {
  const H = 78, sec = [[-12, 0], [12, 0], [15, 6], [15, H - 14], [12, H - 5], [6, H], [-9, H], [-14, H - 4], [-17, H - 14], [-17, 6]].map(([a, b]) => [a, b + 24]), skY = 24, A = 50, F = frame(A), arms = [-48, 96], ay = 24 + 33, r = 9.6;
  const seat = F.p(24 / sin(rad(A))), zs = 3, w = 4;
  // the iron comes out under the stock and rests on the back half of the skate
  const long = prismX(sec.map(([z, y]) => [y, z]), -78, 142), t = Math.tan(rad(7)), bed = (H + 24) / sin(rad(A)), e = 6.2, holes = arms.map(x => cylZ(r + .25, -60, 60, x, ay, 40));
  const mort = F.on([[24, -.02], [bed + 60, -.02], [bed + 60, e + (bed + 60) * t], [40, e + 40 * t], [30, e + 14], [24, e + 14]], -4.6, 4.6), esc = loft([-5, 16].map((z, i) => spline([[-14, 23], [-14, 23], [-16 - i * 3, 36], [-10 - i * 2, 50 + i * 3], [16, 52 + i * 3], [F.p(52)[0], 40], [F.p(30)[0], 23], [F.p(30)[0], 23]], 5, true).map(([x, y]) => [x, y, z])));
  const plateF = prismZ([[-78, 24], [-78, 8], [-70, 1], [-60, 0], [-6.6, 0], [-9, 24]], -1.4, 1.4), plateB = prismZ([F.p(0), F.p(24 / sin(rad(A)) + 3.9), [142, 27], [142, 3], [139, 0]], -1.4, 1.4), rail = U(plateF, plateB, prismZ([[-78, 23.9], [-9, 23.9], [-9, 27], [-78, 27]], -1.4, 1.4)), skate = D(U(plateF, prismZ([[-78, 23.9], [-9, 23.9], [-9, 27], [-78, 27]], -1.4, 1.4)), F.on([[-9, -.05], [60, -.05], [60, 9], [-9, 9]], -9, 9));
  const back = D(plateB, F.on([[-9, -.02], [90, -.02], [90, 9], [-9, 9]], -9, 9));
  const body = D(long, mort, esc, skate, back, ...holes, box(38, 52, 23, 41, 6, 13), cylY(2.7, 30, 140, 20).translate([45, 0, 9.5]));
  const iron = D(U(F.on([[4 / Math.tan(rad(28)) - 4 / Math.tan(rad(A)), 0], [62, 0], [62, 4], [-4 / Math.tan(rad(A)), 4]], -w, w), F.on([[61, 0], [bed + 44, 0], [bed + 44, 4], [61, 4]], -4.4, 4.4)), F.face([[-20, -.2], [36, -.2], [36, .2], [-20, .2]], -9, -8));
  const n = s => e + s * t - .06, Lw = bed + 30, wedge = F.on([[44, 4.05], [Lw - 6, 4.05], [Lw, 8], [Lw + 1, n(Lw) - 5], [Lw - 4, n(Lw) + 1], [Lw - 13, n(Lw) + 1.5], [Lw - 17, n(Lw) - 1], [Lw - 19, n(Lw - 19) - 3.5], [Lw - 24, n(Lw - 24) - 3], [Lw - 25, n(Lw - 25)], [58, n(58)], [44, 5.4]], -4.4, 4.4);
  // fence: a deep moulded board; arms of boxwood with a wooden thread, two nuts on each
  const fz = 44, fenceSec = [[fz, -4], [fz + 13, -4], [fz + 20, 4], [fz + 20, 14], [fz + 24, 20], [fz + 30, 24], [fz + 30, 36], [fz + 26, 40], [fz + 26, ay + 10], [fz + 20, ay + 15], [fz + 6, ay + 15], [fz + 4, ay + 12], [fz + 4, 32], [fz, 28]], fence = D(prismX(fenceSec.map(([z, y]) => [y, z]), -84, 148), ...arms.map(x => cylZ(7.05, 0, fz + 22.1, x, ay, 32)));
  const nut = (x, z0, z1) => { const q = Array.from({ length: 48 }, (_, i) => { const a = 2 * PI * i / 48, k = 17 + 1.3 * cos(a * 8); return [x + k * cos(a), ay + k * sin(a)]; }); return D(prismZ(q, z0, z1), cylZ(r + .25, -99, 99, x, ay, 40)); };
  const P1 = {}, armS = x => U(along(screwArm(152, r), [x, ay, fz + 3.9], [0, 0, -1]), cylZ(6.95, fz + 3.5, fz + 22, x, ay, 32), ...[]);
  arms.forEach((x, i) => { const zmax = i ? -17 : -17; P1['arm' + i] = P(armS(x), 'box', 'z'); P1['in' + i] = P(nut(x, 15.1, 26), 'box', 'z'); P1['out' + i] = P(nut(x, zmax - 11.1, zmax - .1), 'box', 'z'); });
  const stop = U(box(38.2, 51.8, 21, 25, 3 + 3.2, 12.8), box(40, 50, 21, 40, 7, 12)), tScrew = thumbScrew(2.4, 53, 9).translate([45, 24 + H - 8.2, 9.5]);
  const body2 = D(body, box(30, 60, 24 + H - 8.25, 200, 4.9, 30)), spin = q => arms.map((x, i) => [q + i, [x, ay, 0], [0, 0, 1], 360]);
  return { slide: 'set the fence, take apart', view: [-.95, .42], pieces: { body: P(body2, 'beech'), skate: P(skate, 'steel'), skate2: P(back, 'steel'), iron: P(iron, 'steel'), wedge: P(wedge, 'beech'), fence: P(fence, 'beech'), ...P1, stop: P(stop, 'brass'), turn: P(tScrew, 'brass') },
    steps: [{ turn: spin('in'), move: [['in0 in1', [0, 0, 16]]], share: .6 }, { move: [['fence arm0 arm1', [0, 0, -15.5]], ['in0 in1', [0, 0, -15.5]]] }, { move: [['fence arm0 arm1 in0 in1', [0, 0, 44]]] }, ['wedge', F.d(80)], ['iron', F.d(bed + 6, 0)]] }; };
M['sash-fillister'] = () => { // fence on two plain arms, held by small keys; the edge is at the far side (-z)
  const H = 82, z0 = -20, z1 = 20, sec = [[z0, 0], [z1 - 3, 0], [z1 - 3, 7], [z1, 9], [z1, H - 5], [z1 - 5, H], [z0 + 15, H], [z0 + 12, H - 3], [z0 + 12, 53], [z0 + 2, 51], [z0, 49]], arms = [-52, 104], ay = 47, aw = 7.5, fz = 38, n = nicker(-34, z0, -1, 34), st = depthStop(66, z0, -1, 53.1, 12);
  const hole = x => box(x - aw - .1, x + aw + .1, ay - aw - .1, ay + aw + .1, -99, 99), key = (x, g) => hull([[x - 5 - g, ay + aw + .05 - g, 30], [x + 5 + g, ay + aw + .05 - g, 30], [x - 5 - g, ay + aw + .05 - g, 6], [x + 5 + g, ay + aw + .05 - g, 6], [x - 5 - g, ay + aw + 8 + g, 30], [x + 5 + g, ay + aw + 8 + g, 30], [x - 5 - g, ay + aw + 3.5 + g, 6], [x + 5 + g, ay + aw + 3.5 + g, 6]]), slot = x => hull([[x - 5.1, ay, 21], [x + 5.1, ay, 21], [x - 5.1, ay, 4], [x + 5.1, ay, 4], [x - 5.1, ay + aw + 6.45, 21], [x + 5.1, ay + aw + 6.45, 21], [x - 5.1, ay + aw + 3.25, 4], [x + 5.1, ay + aw + 3.25, 4]]);
  const j = sidePlane({ sec, blade: [-26, 14], tang: [-3, 9], skew: 18, toe: -92, heel: 150, open: '-', wall: 9, r: .95, cuts: [n.cut, st.cut, ...arms.flatMap(x => [hole(x), slot(x)])] });
  const fsec = [[fz, -8], [fz + 14, -8], [fz + 21, 0], [fz + 21, 10], [fz + 25, 15], [fz + 30, 18], [fz + 30, ay - aw - .1], [fz + 3, ay - aw - .1], [fz + 3, 22], [fz, 18]], fence = prismX(fsec.map(([z, y]) => [y, z]), -92, 150), arm = x => U(cbox(x - aw, x + aw, ay - aw, ay + aw, -78, fz + 30, 1.2), cylY(6, ay + aw - .1, ay + aw + 2, 24).translate([x, 0, fz + 17]));
  Object.assign(j.pieces, { fence: P(fence, 'beech'), arm0: P(arm(arms[0]), 'box', 'z'), arm1: P(arm(arms[1]), 'box', 'z'), key0: P(key(arms[0], -.02), 'box', 'z'), key1: P(key(arms[1], -.02), 'box', 'z'), stop: P(st.stop, 'brass'), turn: P(st.screw, 'brass'), nicker: P(n.knife, 'steel'), pin: P(n.wedge, 'box') });
  return { ...j, slide: 'move the fence, take apart', view: [-.95, .42], steps: [{ move: [['key0 key1', [0, 0, 7]]], share: .3 }, { move: [['fence arm0 arm1', [0, 0, -7]], ['key0 key1', [0, 0, 0]]], share: .5 }, { move: [['fence arm0 arm1 key0 key1', [0, 0, 48]]] }, ...j.steps.slice(0, 2), ['iron', j.F.d(-50)]] }; };

M['dado-plane'] = () => { // narrow sole, a knife with two points ahead of the iron, both with their own wedge
  const H = 84, w = 8, sec = [[-w, 0], [w, 0], [w, H - 4], [w - 3, H], [-w - 2, H], [-w - 6, H - 4], [-w - 6, 37], [-w, 34]], N = frame(76, { x0: -44 }), nb = H / sin(rad(76)), t = Math.tan(rad(5)), W = [-w, w];
  const cutN = U(N.on([[-3, -.02], [nb + 30, -.02], [nb + 30, 5.5 + (nb + 30) * t], [24, 5.5 + 24 * t], [-3, 5.5]], -4.6, 4.6), N.on([[-3, -.02], [30, -.02], [30, 3.2], [-3, 3.2]], -w - 9, w + 9), prismZ([[-56, -2], [-41, -2], [-38, 12], [-54, 12]], -w - 9, w + 9));
  const knife = D(U(N.on([[-1, 0], [29, 0], [29, 3], [-1, 3]], ...W), N.on([[28, 0], [nb + 34, 0], [nb + 34, 3], [28, 3]], -4.4, 4.4)), N.face([[-8, -w + .0], [2, -w + 1.4], [9, 0], [2, w - 1.4], [-8, w]], -9, 9)), n = s => 5.5 + s * t - .06, Lw = nb + 24, nw = N.on([[32, 3.05], [Lw - 5, 3.05], [Lw, 6], [Lw, n(Lw) - 3], [Lw - 4, n(Lw)], [Lw - 12, n(Lw)], [Lw - 15, n(Lw - 15) - 2], [Lw - 19, n(Lw - 19)], [42, n(42)], [32, 5]], -4.4, 4.4);
  const st = depthStop(94, w, 1, H, 18), j = sidePlane({ sec, blade: [-w - 5, w + 5], tang: [-4.5, 4.5], skew: 18, toe: -90, heel: 150, r: .95, cuts: [cutN, st.cut] });
  Object.assign(j.pieces, { stop: P(st.stop, 'brass'), turn: P(st.screw, 'brass'), nicker: P(knife, 'steel'), pin: P(nw, 'beech') });
  return { ...j, view: [-.7, .28], steps: [{ move: [['wedge', j.F.d(60)], ['pin', N.d(56)]] }, { move: [['wedge', [30, 60, 0]], ['pin', N.d(12, 26)]] }, { move: [['iron', j.F.d(-52)], ['nicker', N.d(-42)]] }] }; };

M['dovetail-plane'] = () => { // the sole slopes; the edge is skewed; the fence runs under the low side
  const H = 78, sl = 10, t = Math.tan(rad(sl)), z0 = -20, z1 = 21, y = z => (z1 - z) * t, sec = [[z0, y(z0)], [z1, 0], [z1, 54], [z1 - 2, 56], [z1 - 10, 56], [z1 - 11, 58], [z1 - 11, H - 4], [z1 - 15, H], [z0 + 4, H], [z0, H - 4]], n = nicker(-36, z1, 1, 40), st = depthStop(72, z1, 1, 56, 14);
  const j = sidePlane({ sec, blade: [-17, 30], tang: [-7, 4], skew: -18, slope: -sl, y0: z1 * t, toe: -88, heel: 140, open: '+', wall: -7, r: .9, cuts: [n.cut, st.cut, ...[-58, 108].map(x => cylY(2.6, -1, 22, 16).translate([x, 0, -10]))] });
  const slot = x => U(box(x - 2.4, x + 2.4, -30, 20, -18, 0), box(x - 5.2, x + 5.2, -30, -8.9, -21, 3)), f = [[-46, -20], [-2, -20], [-2, y(-2) - .1], [z0, y(z0) - .1], [-46, y(z0) - .1]], fence = D(prismX(f.map(([z, q]) => [q, z]), -88, 140), slot(-58), slot(108));
  Object.assign(j.pieces, { fence: P(fence, 'beech'), scr: P(woodScrew(-58, -11.4, -10, 4.8, 30), 'brass'), scr2: P(woodScrew(108, -11.4, -10, 4.8, 30), 'brass'), stop: P(st.stop, 'brass'), turn: P(st.screw, 'brass'), nicker: P(n.knife, 'steel'), pin: P(n.wedge, 'box') });
  return { ...j, view: [1.0, .2], steps: [{ move: [['scr scr2', [0, -70, 0]], ['fence', [0, -40, 0]]] }, ['pin', n.F.d(46)], ['nicker', n.F.d(66)], ...j.steps.slice(0, 2)] }; };

M['panel-raising-plane'] = () => { // fence at the near side, then the wide sloping sole, then a flat step that rides on the field
  const H = 74, sl = 12, t = Math.tan(rad(sl)), a = -30, b = 24, ya = 0, yb = (b - a) * t, sec = [[-42, -14], [a - .5, -14], [a - .5, ya], [b, yb], [b, yb + 5], [40, yb + 5], [40, H - 8], [34, H - 2], [30, H], [-34, H], [-42, H - 8]];
  const trim = prismX(sec.map(([z, y]) => [y, z]), -300, 400), panel = prismX([[-13.5, 118], [-13.5, a], [ya - .08, a], [yb - .08, b + .1], [yb + 4.92, b + .1], [yb + 4.92, 118]], -160, 236), F = { skew: -24, slope: sl, y0: -a * t };
  const j = sidePlane({ sec, A: 48, blade: [a, b], tang: [-17, 12], ...F, toe: -118, heel: 196, open: '+', wall: -18, r: 1.05, bh: 40, trim, taper: 7, ti: 4.5 });
  const st = U(box(64, 78, yb + 5, 58, 40.05, 43), box(58, 84, yb + 5, yb + 9, 40.05, 54)), sc = along(thumbScrew(2.6, 10, 9), [71, 50, 43.05], [0, 0, 1]);
  j.pieces.body.solid = D(j.pieces.body.solid, along(cylY(2.8, -12, 9, 20), [71, 50, 43], [0, 0, 1])); j.pieces.stop = P(D(st, box(68.2, 73.8, 30, 55, 30, 50)), 'brass'); j.pieces.turn = P(sc, 'brass'); j.pieces.panel = P(panel, 'walnut');
  return { ...j, loose: 'panel', view: [-1.0, .3], steps: [['body iron wedge stop turn', [0, 62, 0]], ...j.steps] }; };
M['t-rabbet-plane'] = () => { // short, a T from the end; the sole is bent along its length
  const H = 74, R = 330, T = 19, g = 10, sec = [[-T, -9], [T, -9], [T, 13], [T - 3, 17], [g + 4, 19], [g, 25], [g, H - 3], [g - 4, H], [-g + 4, H], [-g, H - 3], [-g, 25], [-g - 4, 19], [-T + 3, 17], [-T, 13]];
  const ends = [...arc(0, R, R, -90 - 11, -90 + 15, 26), [84, 24], [80, 34], [72, 52], [58, 68], [46, 74], [-30, 74], [-46, 66], [-54, 46], [-60, 28], [-63, 18]];
  const j = sidePlane({ sec, blade: [-T, T], tang: [-4.5, 4.5], A: 52, toe: -90, heel: 100, r: .72, bh: 27, ends, lw: 128, li: 142 }); return { ...j, view: [-.75, .3] }; };
M['side-rabbet-plane'] = () => { // a pair. The iron stands upright and is turned, so that its edge is at the side, low down
  const H = 84, w = 17, sec = [[1.5, 0], [6, 0], [6, 32], [w - 5, 36], [w - 5, H - 3], [w - 8, H], [-4, H], [-8, H - 4], [-8, 40], [-5, 34]].map(([z, y]) => [z, y]);
  const j = sidePlane({ sec, blade: [-12, 12], tang: [-5, 6.2], A: 82, skew: -42, toe: -96, heel: 134, open: '+', wall: 1.5, r: .8, bh: 30, ti: 3.4, taper: 5, lw: 112, li: 132 }), F = j.F;
  const flip = s => s.mirror([0, 0, 1]).translate([0, 0, -46]), p = {}; for (const [k, v] of Object.entries(j.pieces)) p[k + 2] = { ...v, solid: flip(v.solid) };
  const u = [['wedge wedge2', [6, 62, 0]], ['wedge wedge2', [-34, 10, 0]], ['iron iron2', F.d(66)]];
  return { ...j, pieces: { ...j.pieces, ...p }, loose: Object.keys(p).join(' '), view: [-.85, .3], steps: u }; };
M['match-planes'] = () => { // a pair on two boards: the groove plane in front, the tongue plane behind. The fence is part of each stock.
  const H = 82, w = 3.2, top = [[17, 38], [17, 40], [13, 43], [13, H - 4], [9, H], [-9, H], [-13, H - 4]], gs = [[-17, -9], [-13, -13], [-9, -13], [-9, 8], [-w, 8], [-w, 0], [w, 0], [w, 8], [17, 8], ...top], ts = [[-17, -13], [-13, -17], [-9, -17], [-9, 0], [-w, 0], [-w, 8], [w, 8], [w, 0], [17, 0], ...top];
  const o = { tang: [-4.5, 4.5], toe: -86, heel: 150, open: '+', wall: -5, r: .95 }, g = sidePlane({ ...o, sec: gs, blade: [-w + .1, w - .1] }), t = sidePlane({ ...o, sec: ts, blade: [-8.8, 9] }), dz = -62, pcs = {}, b = [[-62, -8.9], [-62, 9]].map(q => q);
  for (const [k, v] of Object.entries(g.pieces)) pcs['g' + k] = v; for (const [k, v] of Object.entries(t.pieces)) pcs['t' + k] = { ...v, solid: v.solid.translate([0, 0, dz]) };
  pcs.gboard = P(prismX([[-62, -8.9], [-62, 9], [7.9, 9], [7.9, w + .1], [-.1, w + .1], [-.1, -w - .1], [7.9, -w - .1], [7.9, -8.9]], -130, 200), 'walnut'); pcs.tboard = P(prismX([[-62, -8.9], [-62, 9], [-.1, 9], [-.1, w - .1], [7.6, w - .1], [7.6, -w + .1], [-.1, -w + .1], [-.1, -8.9]], -130, 200).translate([0, 0, dz]), 'oak');
  const G = 'gbody giron gwedge', T = 'tbody tiron twedge', c = [0, -27, dz];
  return { slide: 'join the boards', view: [-1.05, .3], loose: T + ' tboard', pieces: pcs, steps: [{ move: [[G, [0, 40, 0]], [T, [0, 40, 0]]] }, { move: [[G, [0, 0, 64]], [T, [0, 0, -64]]] }, { move: [[G, [0, -89, 0]], [T, [0, -85, 0]], ['tboard', [0, 78, 0]]] }, { turn: [['tboard', [0, -27 + 78, dz], [1, 0, 0], 180]] }, { move: [['tboard', [0, 0, -dz + .05]]] }, { move: [['tboard', [0, -16, 0]]] }] }; };

/* ---------- small and low metal planes ---------- */
const sym = pts => [...pts, ...[...pts].reverse().map(([x, z]) => [x, -z])]; // half outline [x,z] with z > 0, mirrored
// Low bed, bevel up, a front piece of the sole that slides. Block planes and the low-angle jack.
export const lowPlane = o => {
  const { toe, heel, w, wi, A = 20, cheek, plan, L, ti = 3.2, t = 4 } = o, F = frame(A), c = Math.min(wi / 2 + .3, w / 2 - 3), th = 3.2, tw = o.tw || wi / 2 + 1.5, bedL = o.bedL, m = -1.5, x0 = toe + (o.lip || 8), sx = o.screw || bedL * .52, lx = toe + (o.kx || 24);
  const shell = I(prismZ([[toe, 0], [heel, 0], ...[...cheek].reverse()], -w / 2, w / 2), prismY(plan, -1, 200)), hollow = I(prismZ([[toe - 9, t], [heel + 9, t], [heel + 9, 200], [toe - 9, 200]], -99, 99), prismY(plan.map(([x, z]) => [x > 0 ? x - th : x + th, z - Math.sign(z) * th]), -1, 300));
  const pad = box(toe + th - .5, -6, t - .2, t + 5, -w / 2 + th - .5, w / 2 - th + .5), ramp = prismZ([F.p(0), F.p(bedL), [F.p(bedL)[0] + 3, 1], [F.p(bedL)[0] + 3, 0], [0, 0]], -c + 3, c - 3), way = F.on([[-9, 0], [L + 40, 0], [L + 40, 60], [-9, 60]], -c, c);
  let body = U(D(shell, hollow), I(pad, prismY(plan, -1, 200)), I(ramp, prismY(plan, -1, 200)));
  body = D(body, I(way, box(-6, 400, -1, 200, -99, 99)), box(x0, .5, -1, t + .1, -tw - .1, tw + .1), prismZ([[-22, t - 1], [.5, t - 1], [2, 40], [-26, 40]], -c + 2, c - 2), box(lx - 8, lx + 4.1, t - 1, t + 9, -3.7, 3.7), F.at(cylY(2.4, -9, 9, 20).translate([sx, 0, 0])), ...(o.cuts || []));
  body = body.decompose().sort((a, b) => b.volume() - a.volume())[0]; if (o.add) body = U(body, ...o.add);
  const front = D(box(x0 + 4.5, m, 0, t, -tw, tw), cylY(2.6, -1, 9, 20).translate([lx, 0, 0])), slotI = F.at(U(box(sx - 14, sx + 22, -1, 9, -4.4, 4.4), cylY(8.2, -1, 9, 28).translate([sx + 22, 0, 0])));
  const iron = D(I(F.on([[0, 0], [L, 0], [L, ti], [ti / Math.tan(rad(25)), ti]], -c + .15, c - .15), F.face(roundRect(-20, L, -c, c, 7), -9, 9)), slotI);
  // lever cap: a palm shape, hollow below, held by the screw and pressed by a wheel under its end
  const s0 = 13, s1 = o.cap || L - 6, hw = c - 1, capO = sym(spline([[s0, hw], [s0, hw], [s0 + (s1 - s0) * .45, hw], [s0 + (s1 - s0) * .8, hw * .86], [s1 - 3, hw * .5], [s1, .01], [s1, .01]], 6)), hc = o.capH || 13, prof = spline([[s0 - 1, ti + 1.2], [s0 - 1, ti + 1.2], [s0 + 12, ti + 6], [s0 + (s1 - s0) * .5, ti + hc], [s0 + (s1 - s0) * .82, ti + hc * .82], [s1 + 1, ti + 5.5], [s1 + 1, ti + 5.5]], 6);
  const lcap = D(I(F.face(capO, 0, 60), F.on([...prof, [s1 + 1, ti + 4], [s0 + 8, ti + 2.2], [s0 + 5, ti + .05], [s0 - 1, ti + .05]], -99, 99)), F.on([[s0 + 9, ti - 1], [s1 - 6, ti - 1], [s1 - 9, ti + 6], [s0 + (s1 - s0) * .5, ti + hc - 3], [s0 + 16, ti + 4]], -hw + 3, hw - 3), F.at(U(cylY(3, 0, 60, 24).translate([sx, 0, 0]), cylY(6.6, 0, 60, 28).translate([sx - 13, 0, 0]), box(sx - 13, sx, 0, 60, -3, 3))));
  const ctop = (() => { let best = ti; for (let n = ti; n < ti + 40; n += .1) if (lcap.intersect(F.at(cylY(5.8, n, n + .1, 24).translate([sx, 0, 0]))).volume() > .01) best = n; return best + .15; })();
  const screw = F.at(U(cylY(2.2, -7, ctop + .5, 18), slotHead(5.4, 3.4, { dome: 1 }).translate([0, ctop, 0])).translate([sx, 0, 0])), wx = s1 - 15, wheel = F.at(U(cylY(2.2, ti + 5, ti + 9, 16), knurled(8, 5.2, 24).translate([0, ti + .1, 0])).translate([wx, 0, 0]));
  const lc = D(lcap, F.at(cylY(8.6, ti - .5, ti + 5.5, 32).translate([wx, 0, 0])), F.at(cylY(2.3, ti, ti + 9.1, 20).translate([wx, 0, 0])));
  const knob = o.knob || turn(spline([[7, 0], [7, 0], [7, 2], [6, 5], [10, 9], [11.5, 13], [9, 17], [3, 18.5], [.01, 18.5]], 4), 32), kn = U(knob.translate([lx, t + 5.05, 0]), ...(o.knob ? [] : [cylY(2.4, t - 3, t + 6, 18).translate([lx, 0, 0])]));
  // the wheel that sets the depth, behind the bed
  const ad = F.p(bedL + 1.5, -9.3), adj = along(U(cylY(2.2, -4, 12, 18), knurled(8.5, 6, 28).translate([0, 5, 0])), ad, F.d(1)); body = D(body, along(cylY(2.45, -9, 40, 20), ad, F.d(1)), along(cylY(8.9, 4.7, 40, 32), ad, F.d(1))); const up = o.up || L * .55;
  return { F, slide: 'close the mouth, take apart', view: o.view || [-.75, .42], pieces: { body: P(body, o.mat || 'iron'), front: P(front, 'iron'), iron: P(iron, 'steel'), cap: P(lc, 'bright'), wheel: P(wheel, 'brass'), screw: P(screw, 'steel'), knob: P(kn, o.knob ? 'rosewood' : 'brass', 'y'), adj: P(adj, 'brass'), ...(o.extra || {}) },
    steps: [{ move: [['front knob', [-4.3, 0, 0]]], share: .5 }, { move: [['cap wheel', F.d(13)]], share: .4 }, { move: [['cap wheel', F.d(0, 14)]], share: .4 }, ['cap wheel', F.d(up * .2, up - 6)], { move: [['screw', F.d(0, 21)]], share: .6 }, ['iron screw', F.d(up * .3, up * .4)], { move: [['adj', F.d(up * .25)], [['knob', ...Object.keys(o.extra || {})], [0, up * .6, 0]]] }] };
};
M['block-plane'] = () => lowPlane({ lip: 16, tw: 18.4, toe: -52, heel: 104, w: 46, wi: 38, A: 20, L: 108, bedL: 58, cap: 101, plan: sym(spline([[-52, 0], [-50, 9], [-40, 19], [-15, 23], [40, 23], [84, 19], [100, 11], [104, 0]], 6)).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > .01), cheek: spline([[-52, 0], [-52, 9], [-40, 13], [-20, 25], [8, 33], [34, 33], [62, 26], [86, 21], [104, 20], [104, 0]], 5).filter((_, i, a) => i && i < a.length - 1) });

M['transitional-plane'] = bailey(380, 66, 51, { wood: 46, h: 82, li: 158, kx: 36, tx: 54 });
M['low-angle-jack-plane'] = () => { const toe = -98, heel = 257, tt = tote(.98, 23).translate([203, 9.05, 0]);
  return lowPlane({ toe, heel, w: 66, wi: 51, A: 12, L: 156, bedL: 92, cap: 140, screw: 62, lip: 12, kx: 32, up: 80, capH: 14, plan: roundRect(toe, heel, -33, 33, 12, 6), cheek: spline([[toe, 9], [toe, 9], [-84, 11], [-52, 26], [-14, 46], [20, 49], [54, 38], [94, 20], [140, 13], [heel, 9], [heel, 9]], 5), knob: handle('knob', 54, 17), add: [cylY(9, 1, 9, 28).translate([199, 0, 0])], extra: { tote: P(tt, 'rosewood', 'y') }, view: [-.62, .4] }); };
M['bench-rabbet-plane'] = () => { const j = bailey(330, 60, 50, { rabbet: 1, toe: .32, li: 122 })(), w = 60, all = Object.keys(j.pieces).join(' ');
  j.pieces.board = P(prismX([[-22, -112], [-22, 44], [-.1, 44], [-.1, -w / 2 - .15], [17, -w / 2 - .15], [17, -112]], -265, 235), 'walnut'); return { ...j, slide: 'plane the rabbet', view: [-.72, .42], steps: [[all, [-155, 0, 0]]] }; };

// Screw-down cap for narrow metal planes: it lies on the iron, hooks under a cross pin and a wheel at its back presses it tight.
const pinCap = (F, ti, s0, sp, s1, hw, o = {}) => { const h = o.h || 8.5, r = o.r || 2.4, wx = s1 - 8, prof = spline([[s0, ti + 1], [s0, ti + 1], [s0 + 5, ti + 4], [sp - 8, ti + h - .8], [sp, ti + h], [sp, ti + h]], 5), back = spline([[sp + 3, ti + h], [sp + 3, ti + h], [sp + 9, ti + h + 2.5], [s1 - 5, ti + Math.max(h + 1.5, 9)], [s1, ti + Math.max(h - 2, 8)], [s1, ti + Math.max(h - 3, 7)]], 5);
  const cap = D(F.on([...prof, ...back, [s1, ti + 5.6], [s0 + 6, ti + 2.4], [s0 + 4, ti + .05], [s0, ti + .05]], -hw, hw), F.at(U(cylY(2.25, 0, 40, 20), cylY((o.wheel || Math.min(7.5, hw * .95)) + .35, 0, ti + 5.6, 32)).translate([wx, 0, 0])));
  const c = F.p(sp, ti + h + r + .05), wheel = F.at(U(cylY(2, ti + 4, ti + h + .5, 16), knurled(o.wheel || Math.min(7.5, hw * .95), 5.3, 24).translate([0, ti + .06, 0])).translate([wx, 0, 0])); return { cap, wheel, pin: z => cylZ(r, -z, z, c[0], c[1], 24) }; };
// Shoulder and bullnose planes: a narrow body with a square T-shaped iron; the nose with its arch is a separate casting.
const shoulder = o => () => {
  const { toe, heel, w, A = 18, line, L, seam, hb, sp, s1, win } = o, F = frame(A), ti = 3.2, wall = o.wall || 4, cw = w / 2 - wall, slab = pillow(line, w, 1.2, { k: 2 }), window_ = prismZ(spline(win, 4), -99, 99), tH = o.tH || 17;
  const chan = F.on([[tH - 6, 0], [300, 0], [300, 90], [tH - 6, 90]], -cw, cw), blade_ = F.on([[-9, -.02], [tH + .4, -.02], [tH + .4, 40], [-9, 40]], -99, 99), pc = pinCap(F, ti, 14, sp, s1, cw - .2, { h: o.h || 8 });
  const wr = win.at(-5)[0] - .3, F1 = frame(A, { y0: .03 }), noseR = U(box(-1.4, wr, 8, 200, -99, 99), prismZ([[toe - 9, -9], [-1.3, -9], [-1.3, hb + 60], [toe - 9, hb + 60]], -99, 99), box(-1.4, seam, hb, 200, -99, 99));
  const nose = D(I(slab, noseR), window_), rear = U(D(slab, U(box(-2, wr + .06, 7.9, 200, -99, 99), prismZ([[toe - 9, -9], [-1.2, -9], [-1.2, hb + 60], [toe - 9, hb + 60]], -99, 99), box(-2, seam + .06, hb - .06, 200, -99, 99)), window_, blade_, chan, prismZ([[-1.4, -9], [F.p(-20)[0], F.p(-20)[1]], F.p(tH - 6), F.p(tH - 6, 40), [-9, 60]], -99, 99)), I(pc.pin(w / 2 - .02), box(-99, 400, -99, 400, -99, 99)));
  const sx = seam - 7, scr = (z, c) => U(cylY(1.5 + c, hb - 8, hb + 6, 16), cylY(2.9 + c, hb + 5, 200, 20)).translate([sx, 0, z]), topY = line.filter(p => p[0] < seam + 9 && p[0] > seam - 26).reduce((m, p) => Math.min(m, p[1]), 99);
  const one = z => U(cylY(1.5, hb - 6, hb + 6, 16), D(cylY(2.8, hb + 5.05, hb + 8, 20), box(-4, 4, hb + 7, hb + 9, -.4, .4))).translate([sx, 0, z]), zz = w / 2 - Math.max(3.3, wall / 2 + 1), N = D(nose, scr(zz, .1), scr(-zz, .1)), R = D(rear, scr(zz, .1), scr(-zz, .1));
  const iron = D(U(I(F1.on([[0, 0], [tH, 0], [tH, ti], [ti / Math.tan(rad(25)), ti]], -w / 2 + .02, w / 2 - .02), box(-99, 400, 0, 99, -99, 99)), F1.on([[tH - .5, 0], [L, 0], [L, ti], [tH - .5, ti]], -cw + .3, cw - .3)), ...[-1, 1].map(q => F.face([[L - 4, q * cw], [L + 1, q * cw], [L + 1, q * (cw - 5)]], -9, 9)));
  return { slide: 'take apart', view: o.view || [-.65, .32], pieces: { body: P(R, o.mat || 'iron'), nose: P(N, o.mat || 'iron'), iron: P(iron, 'steel'), cap: P(pc.cap, 'bright'), wheel: P(pc.wheel, 'brass'), screws: { ...P(U(one(zz), one(-zz)), 'steel'), many: true } },
    steps: [['cap wheel', F.d(s1 - 6)], ['cap wheel', F.d(6, 30)], ['screws', [0, 24, 0]], { move: [['nose screws', [-L * .32, 16, 0]]] }, { move: [['iron', F.d(0, 3)]], share: .3 }, ['iron', F.d(-L * .28, 1)]] };
};
M['shoulder-plane'] = shoulder({ toe: -78, heel: 128, w: 25, L: 132, seam: 34, hb: 37, sp: 48, s1: 92, line: [...spline([[-78, 0], [-78, 0], [-78, 14], [-70, 24], [-44, 35], [-16, 49], [12, 55], [36, 52], [64, 42], [96, 33], [122, 29], [129, 20], [128, 0], [128, 0]], 5)], win: [[-1.4, -3], [-1.4, -3], [-2, 4], [-10, 11], [-13, 21], [-5, 30], [9, 32], [20, 27], [23, 17], [21, 7.3], [21, 7.3], [0, -.3], [0, -.3], [-.4, -3], [-.4, -3]] });
M['bullnose-plane'] = shoulder({ toe: -10, heel: 90, w: 25, L: 98, seam: 28, hb: 27, sp: 38, s1: 74, h: 6.5, wall: 4, line: [...spline([[-9, 0], [-9, 0], [-11, 7], [-12, 18], [-7, 32], [6, 41], [24, 41], [44, 32], [66, 26], [84, 24], [90, 17], [90, 0], [90, 0]], 5)], win: [[-1.4, -3], [-1.4, -3], [-1.8, 4], [-3.5, 10], [-2, 19], [5, 25], [13, 24.5], [19, 18], [19.5, 6.7], [19.5, 6.7], [0, -.3], [0, -.3], [-.4, -3], [-.4, -3]], view: [-.7, .32] });
M['chisel-plane'] = () => { // the iron is the front end of the plane
  const F = frame(15), w = 46, ti = 3.6, cw = w / 2 - 4, sideL = spline([[13, 3.5], [13, 3.5], [22, 11], [36, 23], [56, 28], [76, 21], [100, 13], [184, 11], [192, 7], [192, 0], [192, 0]], 5), slab = pillow([[.2, 0], ...sideL], w, 1, { k: 2 }), pc = pinCap(F, ti, 16, 48, 84, cw - .3, { h: 8, wheel: 8.5 });
  const body = U(D(slab, F.on([[-9, 0], [240, 0], [240, 99], [-9, 99]], -cw, cw), F.on([[-9, 0], [15, 0], [15, 99], [-9, 99]], -99, 99), box(100, 188, 5, 99, -cw, cw)), pc.pin(w / 2 - .02), cylY(10, 1, 9, 32).translate([158, 0, 0]));
  const iron = U(F.on([[0, 0], [15, 0], [15, ti], [ti / Math.tan(rad(25)), ti]], -w / 2 + .05, w / 2 - .05), I(F.on([[14.5, 0], [122, 0], [122, ti], [14.5, ti]], -cw + .3, cw - .3), F.face(roundRect(-20, 122, -cw, cw, 6), -9, 9)));
  return { slide: 'take apart', view: [-.75, .4], pieces: { body: P(body, 'iron'), iron: P(iron, 'steel'), cap: P(pc.cap, 'bright'), wheel: P(pc.wheel, 'brass'), knob: P(handle('knob', 46, 16).translate([158, 9.05, 0]), 'rosewood', 'y'), nut: P(slotHead(5, 2.6).translate([158, 55.05, 0]), 'brass') }, steps: [['cap wheel', F.d(0)], { move: [['knob nut', [0, 34, 0]]] }, ['cap wheel', F.d(72)], ['cap wheel', F.d(-14, 34)], ['iron', F.d(-34)]].slice(1) }; };

M['mitre-plane'] = () => { // iron box with a low bed; a bridge across it and a wedge under the bridge
  const A = 22, F = frame(A), H = 44, W = 56, wi = 48, ti = 5, iw = W / 2 - 3.6, plan = [...arc(116, 0, W / 2, 90, 48, 7), ...arc(116, 0, W / 2, -48, -90, 7), [-74, -W / 2], [-74, W / 2]], inP = [[118, iw - .3], [130, 21], [130, -21], [118, -iw + .3], [-70.4, -iw], [-70.4, iw]];
  const bx = 34, N = F.p(0, ti)[1], bridge = pillow(spline([[-iw - 1, 12], [-iw - 1, 12], [-13, 6], [0, 1], [13, 6], [iw + 1, 12], [iw + 1, 12], [iw + 1, 1], [iw + 1, 1], [13, -5], [0, -9], [-13, -5], [-iw - 1, 1], [-iw - 1, 1]], 5, true), 7, 1.2, { k: 2 }).rotate([0, 90, 0]).translate([bx, 36, 0]);
  const shell = D(prismY(plan, 0, H), prismY(inP, 5, 99), prismZ([[-7, -1], [0, -1], F.p(20, -.03), [-7, 9]], -wi / 2 - .3, wi / 2 + .3), F.on([[-3, -.03], [60, -.03], [60, 30], [-3, 30]], -wi / 2 - .3, wi / 2 + .3), F.on([[90, -.03], [220, -.03], [220, 60], [90, 60]], -wi / 2 - .3, wi / 2 + .3)), box_ = U(D(shell, prismZ([[-14, 5], [-7, 5], [-7, 9]], -1, 1)), bridge);
  const bed = I(prismZ([[13.5, 5.05], [180, 5.05], F.p(170, -.05), F.p(13.6, -.05)], -iw, iw), prismY(inP.map(([x, z]) => [x - .05, z * .998]), 0, H + 2)), front = pillow(spline([[-70, 5.1], [-70, 5.1], [-19, 5.1], [-19, 5.1], [-19, 26], [-23, 44], [-33, 53], [-52, 53], [-64, 47], [-70, 41], [-70, 41]], 5), 2 * iw - .3, 3, { k: 3 });
  const L = 168, iron = D(F.on([[0, 0], [L, 0], [L, ti], [ti / Math.tan(rad(26)), ti]], -wi / 2, wi / 2), ...[-1, 1].map(q => F.face([[L - 9, q * (wi / 2 + 1)], [L + 1, q * (wi / 2 + 1)], [L + 1, q * (wi / 2 - 13)]], -9, 19)));
  // the wedge touches the lowest part of the bridge
  const sB = 42, low = (() => { let n = ti; while (n < 60 && bridge.intersect(F.on([[14, n], [110, n], [110, n + .1], [14, n + .1]], -20, 20)).volume() < .001) n += .1; return n; })(), t = .12, sL = (() => { for (let s = 14; s < 110; s++) if (bridge.intersect(F.on([[s, low], [s + 1, low], [s + 1, low + .3], [s, low + .3]], -20, 20)).volume() > 1e-4) return s; return 45; })(), n = s => low - .15 + (s - sL) * t;
  const wedge = D(U(I(F.on([[16, ti + .05], [sL + 34, ti + .05], [sL + 34, n(sL + 34)], [16, n(16)]], -wi / 2 + 1, wi / 2 - 1), box(-99, 300, -99, 300, -99, 99)), F.at(turn(spline([[7, 0], [7, 0], [6, 5], [10, 11], [11.5, 17], [8, 23], [.01, 25]], 5), 28).rotate([0, 0, -90]).scale([1, .62, 1]).translate([sL + 33.5, ti + 7.3, 0]))), bridge.translate([0, 0, 0]));
  return { slide: 'take apart', view: [-.65, .45], pieces: { body: P(box_, 'iron'), bed: P(bed, 'rosewood'), front: P(front, 'rosewood'), iron: P(iron, 'steel'), wedge: P(wedge.decompose().sort((a, b) => b.volume() - a.volume())[0], 'rosewood') }, steps: [['wedge', F.d(74)], ['wedge', F.d(26, 34)], ['iron', F.d(118)], { move: [['front', [0, 50, 0]], ['bed', F.d(0)]] }] }; };

M['infill-plane'] = () => { // steel shell, rosewood stuffing with a closed handle, thick iron, lever cap on a pin with a screw
  const A = 47.5, F = frame(A), W = 64, wi = 54, ti = 4.6, H = 50, toe = -72, heel = 172, side = spline([[toe, 0], [toe, 0], [toe, 24], [toe, 24], [-60, 25], [-48, 31], [-36, 45], [-14, 52], [22, 52], [44, 48], [58, 34], [74, 28], [heel, 27], [heel, 27], [heel, 0], [heel, 0]], 5), outer = roundRect(toe, heel, -W / 2, W / 2, 3), iw = W / 2 - 3.4;
  const e = ti + 2.4, sp = 46, cp = F.p(sp, e + 9), shell = D(I(prismZ(side, -W / 2, W / 2), prismY(outer, -1, 99)), box(toe + 3.4, heel - 3.4, 5, 99, -iw, iw), box(toe - 1, toe + 4, 21, 99, -iw, iw), box(heel - 4, heel + 9, 24, 99, -iw, iw), prismZ([[-ti / sin(rad(A)) - 1, -1], [0, -1], F.p(9, -.03), F.p(9, 14), [-ti / sin(rad(A)) - 1, 6]], -wi / 2 - .3, wi / 2 + .3));
  const pin = cylZ(3, -W / 2 + .03, W / 2 - .03, ...cp, 28), body = U(shell, pin), ir = doubleIron(F, 152, wi, { ti, screw: 66, Lc: 128 });
  const block = I(prismZ([[7.5, 5.05], [heel - 3.5, 5.05], [heel - 3.5, 27], [80, 27], F.p(82, -.05), F.p(7, -.05)], -iw + .05, iw - .05), box(-99, 400, 5.05, 99, -99, 99)), handle_ = closedTote(1, 24).translate([134, 27, 0]), up = D(U(block, handle_), F.at(U(cylY(8.6, -3.7, 1, 28).translate([66, 0, 0]), box(66, 200, -3.7, 1, -8.6, 8.6))), F.on([[-9, -.05], [200, -.05], [200, 90], [-9, 90]], -40, 40));
  const bun = pillow(spline([[toe + 3.5, 5.05], [toe + 3.5, 5.05], [-23, 5.05], [-23, 5.05], [-23, 22], [-25, 46], [-32, 57], [-46, 60], [-59, 55], [-65, 42], [toe + 3.5, 30], [toe + 3.5, 30]], 5), 2 * iw - .1, 5, { k: 3 });
  const lc = F.on(spline([[27, e + .05], [27, e + .05], [27, e + 3], [32, e + 8], [40, e + 13.5], [48, e + 15], [60, e + 14], [80, e + 12], [90, e + 10], [90, e + 10], [90, e + 5], [90, e + 5], [60, e + 6], [36, e + 5], [33, e + .05], [33, e + .05]], 4, true), -iw + 1.2, iw - 1.2), shapeC = F.face(sym([[20, iw - 1.2], [54, iw - 1.2], [64, 19], [76, 13], [86, 12], [91, 8]]), 0, 60), scr = F.at(U(cylY(3.2, e + .1, e + 21, 20), knurled(9.5, 7, 32).translate([0, e + 20, 0]), turn([[7, 0], [5, 3]], 28).translate([0, e + 26.9, 0])).translate([80, 0, 0]));
  const cap = D(I(lc, shapeC), F.at(cylY(3.35, 0, 60, 24).translate([80, 0, 0])), cylZ(3.12, -90, 90, ...cp, 28), F.on([[sp - 3.12, e + 9], [sp + 3.12, e + 9], [sp + 3.12, e - 1], [sp - 3.12, e - 1]], -90, 90)); // hooked over the pin
  return { slide: 'take apart', view: [-.42, .32], pieces: { body: P(body, 'iron'), rear: P(up, 'rosewood'), bun: P(bun, 'rosewood'), iron: P(ir.iron, 'steel'), cap: P(ir.cap, 'steel'), screw: P(ir.screw, 'dark'), lever: P(cap.decompose().sort((a, b) => b.volume() - a.volume())[0], 'brass'), knob: P(scr, 'brass') },
    steps: [['lever knob', F.d(0, 34)], ['lever knob', F.d(38, 40)], ['iron cap screw', F.d(74)], ['iron cap screw', F.d(44, 14)], { move: [['cap', F.d(0, 17)], ['screw', F.d(0, -12)]], share: .6 }, { move: [['bun', [0, 44, 0]]] }] }; };

M['scrub-plane'] = () => { // narrow and plain: no chip breaker, an iron with a round edge, a wide mouth
  const A = 45, F = frame(A, { x0: 3 }), w = 38, wi = 32, ti = 3.4, toe = -84, heel = 156, t = 4, plan = roundRect(toe, heel, -w / 2, w / 2, 16, 7), cheek = spline([[toe, 10], [toe, 10], [-62, 11], [-34, 22], [-8, 36], [18, 40], [44, 31], [66, 16], [84, 11], [heel, 10], [heel, 10]], 6);
  const shell = I(prismZ([[toe, 0], [heel, 0], ...[...cheek].reverse()], -w / 2, w / 2), prismY(plan, -1, 99)), body0 = D(shell, I(box(toe + 2.6, heel - 2.6, t, 99, -w / 2 + 2.6, w / 2 - 2.6), prismY(plan.map(([x, z]) => [x > 36 ? x - 2.6 : x + 2.6, z - Math.sign(z) * 2.6]), 0, 99)));
  const bed = prismZ([[9, t - .5], F.p(8), F.p(50), F.p(50, -6), [46, t - .5]], -w / 2 + 2, w / 2 - 2), bosses = U(cylY(11, 1, 8, 28).translate([-52, 0, 0]), cylY(9, 1, 8, 28).translate([108, 0, 0])), sc = 31;
  const body = D(U(body0, bed, bosses), prismZ([[-13, -1], F.p(-3, -.03), F.p(60, -.03), F.p(60, 40), [-13, 12]], -wi / 2 - .3, wi / 2 + .3), F.at(cylY(2.8, -30, 9, 20).translate([sc, 0, 0])));
  const L = 98, edge = [...arc(47, 0, 46, 180 - 20.3, 180 + 20.3, 14)], iron = D(I(F.on([[ti / Math.tan(rad(30)) - ti + 1, 0], [L, 0], [L, ti], [-ti + 1, ti]], -wi / 2, wi / 2), F.face([...edge, [L, -20], [L, 20]], -9, 20)), F.at(cylY(4.5, -9, 9, 24).translate([sc, 0, 0])), F.at(box(sc, sc + 26, -9, 9, -4.5, 4.5)));
  const rim = F.on([[-9, -9], [0, -9], [ti + 1.5, ti + 9], [-9, 9]], 0, 1), capS = D(F.on(spline([[14, ti + .05], [14, ti + .05], [14, ti + 2], [20, ti + 6], [31, ti + 9], [46, ti + 8], [58, ti + 6], [64, ti + 5], [64, ti + 5], [64, ti + .05], [64, ti + .05], [58, ti + .05], [54, ti + 3], [30, ti + 5], [20, ti + 3], [18, ti + .05], [18, ti + .05]], 4, true), -14, 14), F.on([[0, -5], [90, -5], [90, ti + .05], [0, ti + .05]], -20, 20), F.at(cylY(2.9, 0, 40, 24).translate([sc, 0, 0]))), cap = I(capS, F.face(sym([[10, 13.6], [36, 13.6], [56, 9], [65, 6.5]]), 0, 40));
  const screw = F.at(U(cylY(2.5, -18, ti + 10, 20), turn([[7, 0], [7, 1.6], [4, 3]], 28).translate([0, ti + 9.2, 0]), knurled(9, 5, 30).translate([0, ti + 11.4, 0])).translate([sc, 0, 0]));
  const tt = tote(.92, 21).translate([112, 8.05, 0]), kn = handle('knob', 52, 15.5).translate([-52, 8.05, 0]);
  return { slide: 'take apart', view: [-.62, .4], pieces: { body: P(body, 'iron'), iron: P(iron, 'steel'), cap: P(cap, 'iron'), screw: P(screw, 'brass'), knob: P(kn, 'rosewood', 'y'), nut: P(slotHead(5.4, 2.8, { dome: 1 }).translate([-52, 60.05, 0]), 'brass'), tote: P(tt, 'rosewood', 'y') }, steps: [['screw', F.d(0, 62)], ['cap', F.d(0, 40)], { move: [['iron', F.d(0, 18)]], share: .6 }, { move: [['iron cap screw', F.d(34, 10)], ['knob nut tote', [0, 36, 0]]] }] }; };

M['router-plane'] = () => { // on a board with a half cut housing
  const pl = spline([[-44, 0], [-44, 0], [-44, 30], [-44, 30], [-40, 38], [-20, 50], [-6, 76], [2, 98], [20, 104], [36, 96], [42, 76], [44, 40], [47, 0], [47, 0]], 5), out = sym(pl.map(([x, z]) => [x, z])).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > .05);
  // front (-x) is open so that the edge can be seen
  const sole = D(pillow(out.map(([x, z]) => [x, z]), 6, 1.2, { k: 2 }).rotate([90, 0, 0]).translate([0, 3, 0]), prismY([...arc(-14, 0, 22, 90, -90, 14), [-90, -22], [-90, 22]], -9, 30)), px = 24;
  const post = U(rbox(px - 11, px + 13, 5, 34, -13, 13, 6), cylY(4, 33, 82, 24).translate([px + 6, 0, 0]), ...[-1, 1].map(q => cylY(11.5, 5, 9, 32).translate([18, 0, q * 80])), ...[-1, 1].map(q => prismZ([[px - 8, 5], [px + 10, 5], [px + 10, 26], [px - 8, 26]], 0, 1).scale([1, 1, 1]).translate([0, 0, q * 13]).add(hull([[px - 4, 5, q * 12], [px + 6, 5, q * 12], [px - 4, 28, q * 12], [px + 6, 28, q * 12], [px - 4, 5, q * 52], [px + 6, 5, q * 52], [px - 4, 7, q * 52], [px + 6, 7, q * 52]]))));
  const ix = px - 11 - 5.1, g = .15, iron0 = U(box(ix - 5, ix + 5, -9, 92, -5, 5), hull([[ix - 5, -9.5, -5], [ix + 5, -9.5, -5], [ix - 5, -9.5, 5], [ix + 5, -9.5, 5], [ix - 5, -5, -5], [ix + 5, -5, -5], [ix - 5, -5, 5], [ix + 5, -5, 5]]), hull([[ix + 4, -9.5, -5], [ix + 4, -9.5, 5], [ix - 10, -9.5, -9], [ix - 10, -9.5, 9], [ix - 26, -9.9, -9], [ix - 26, -9.9, 9], [ix - 17, -6.4, -9], [ix - 17, -6.4, 9], [ix + 4, -5.5, -5], [ix + 4, -5.5, 5]]));
  const iron = iron0.translate([0, 0, 0]), body = D(U(sole, post), box(ix - 9, ix + 5 + g, -9, 99, -5 - g, 5 + g)), collar = D(U(rbox(ix - 11, px - 11 + 6, 14, 29, -13, 13, 4)), box(ix - 5 - g, ix + 5 + g, 0, 99, -5 - g, 5 + g), box(px - 11 - .05, 99, 0, 99, -99, 99)), ts = along(thumbScrew(3, 6, 11), [ix - 11.05, 21.5, 0], [-1, 0, 0]), col = D(collar, along(cylY(3.15, -9, 1, 20), [ix - 11.05, 21.5, 0], [-1, 0, 0]));
  const wheel = D(U(knurled(11, 6, 36), cylY(6, 5.9, 9, 28)).translate([px + 6, 62, 0]), cylY(4.2, 0, 99, 28).translate([px + 6, 0, 0]), box(0, ix + 5 + g, 0, 99, -9, 9)), arm = D(U(box(ix + 5.05, px + 6, 56, 60, -5, 5), cylY(9, 56, 60, 28).translate([px + 6, 0, 0])), cylY(4.2, 0, 99, 28).translate([px + 6, 0, 0]));
  const kn = q => handle('knob', 48, 19).translate([18, 9.05, q * 80]), board = prismX([[-26, -135], [-26, 135], [-.1, 135], [-.1, 11], [-10, 11], [-10, -11], [-.1, -11], [-.1, -135]], -130, 90), rest = box(-129, ix - 27.5, -9.96, -5.5, -10.9, 10.9), all = 'body collar turn wheel arm knob1 knob2', up = 7;
  const shift = s => s.translate([0, 4.7, 0]); // the iron starts high and comes down
  return { slide: 'set and plane', view: [-.95, .55], loose: 'board', pieces: { body: P(body, 'iron'), iron: P(shift(iron), 'steel'), collar: P(col, 'iron'), turn: P(ts, 'brass'), arm: P(shift(arm), 'steel'), wheel: P(shift(wheel), 'brass'), knob1: P(kn(1), 'rosewood', 'y'), knob2: P(kn(-1), 'rosewood', 'y'), board: P(board, 'walnut') }, steps: [{ move: [['iron arm wheel', [0, -4.6, 0]]], turn: [['wheel', [px + 6, 0, 0], [0, 1, 0], 720]], share: .6 }, [all + ' iron', [-88, 0, 0]]] }; };

// Runs a plane, turned onto its side, along a shooting board.
M['shooting-plane'] = () => {
  const w = 70, j = bailey(380, w, 56, { skew: 20, toe: .32, h: 58, side: 1 })(), p = j.pieces, lay = m => m.rotate([90, 0, 0]).translate([0, w / 2 + .1, 0]);
  delete p.knob; delete p.nut; p.tote = P(tote(1, 23).rotate([-50, 0, 0]).translate([196, 27, -9]), 'rosewood', 'y');
  const pad = prismX([[3, 6], [22.5, 13.5], [34.2, -1.6], [30, -8], [3, -26]], 160, 230); p.body = { ...p.body, solid: U(p.body.solid, D(pad, box(150, 240, 27.0, 90, -60, 60).translate([0, -27, 0]).rotate([-50, 0, 0]).translate([0, 27, -9]))) };
  for (const k in p) p[k] = { ...p[k], solid: lay(p[k].solid) };
  const all = Object.keys(p).join(' '); p.base = P(box(-345, 265, -20, 0, -175, 78), 'beech'); p.top = P(box(-345, 265, .02, 22, -175, -1.5), 'beech'); p.stop = P(box(-196, -160, 22.05, 42, -170, -1.5), 'oak'); p.work = P(box(-159.9, -88, 22.1, 41, -168, -.15), 'walnut', 'z');
  return { ...j, slide: 'trim the end', view: [-.55, .62], loose: all, steps: [[all, [-215, 0, 0]]] }; };

M['edge-trimming-plane'] = () => { // on the edge of a board; the long flange hangs down the face of it and keeps the sole square
  const F = frame(20, { skew: 24 }), w0 = -7, w1 = 25, toe = -62, heel = 90, ti = 3.2, plan = [...arc(heel - 12, w1 - 12, 12, 0, 90, 6), ...arc(toe + 12, w1 - 12, 12, 90, 180, 6), [toe, w0], [heel, w0]];
  const sole = prismY(plan, 0, 5), flange = pillow(spline([[toe, 5], [toe, 5], [toe, -12], [toe + 10, -24], [toe + 30, -28], [heel - 30, -28], [heel - 10, -24], [heel, -12], [heel, 5], [heel, 5], [heel - 14, 10], [44, 22], [16, 30], [-10, 28], [-34, 16], [toe + 14, 9]], 5, true), 7, 1.4, { k: 2 }).translate([0, 0, w0 + 3.5]);
  const out = pillow(spline([[-46, .05], [-46, .05], [-36, 10], [-14, 25], [14, 29], [38, 21], [58, 10], [68, .05], [68, .05]], 5), 4, 1, { k: 2 }).translate([0, 0, w1 - 2]), bed = I(F.on([[0, 0], [46, 0], [46, -4], [30, -40], [0, -9]], .5, w1 - 3), prismY(plan, 0, 99)), iw = [.15, 20.3];
  const pin = U(cylZ(2.4, w0 + 1, w1 - 1.2, 21, 21.2, 24)), way = F.on([[-9, -.02], [120, -.02], [120, 60], [-9, 60]], .05, 20.6), mouth = I(way, box(-99, 200, -1, 10, -99, 99)), thr = F.on([[-3, -9], [-3, 40], [-16, 40], [-9, 10]], 1.5, 19);
  let body = U(D(U(sole, bed, flange, out), way, F.G(prismZ([[-1.2, -1], [.3, -1], [9, 3.2], [9, 40], [-20, 40], [-9, 5]], .05, 20.6))), pin);
  const iron = F.on([[0, 0], [98, 0], [98, ti], [ti / Math.tan(rad(26)), ti]], ...iw), low = (() => { for (let n = ti; ; n += .1) if (pin.intersect(F.on([[5, n], [70, n], [70, n + .1], [5, n + .1]], 2, 19)).volume() > .001) return n; })();
  const prof = spline([[14, ti + .05], [14, ti + .05], [14, ti + 2], [18, ti + 5], [26, low - .12], [42, low - .1], [50, low + 1.5], [66, low + 1], [76, low - 2], [78, ti + 5.6], [78, ti + 5.6], [30, ti + 3], [22, ti + 2], [19, ti + .05], [19, ti + .05]], 4, true), wx = 67, cz = 10.3, pr = x => F.at(cylY(x, 0, 60, 28).translate([wx, 0, cz]));
  const cap = D(F.on(prof, 1.4, 19.4), pin, F.on([[0, 0], [99, 0], [99, ti + .04], [0, ti + .04]], -9, 40), pr(2.3), I(pr(8.2), F.on([[40, 0], [99, 0], [99, ti + 5.7], [40, ti + 5.7]], -9, 40))), wheel = F.at(U(cylY(2, ti + 5, ti + 12, 16), knurled(7.6, 5.4, 26).translate([0, ti + .06, 0])).translate([wx, 0, cz]));
  const board = prismX([[-86, .05], [-86, 21], [-.1, 21], [-.1, .05]], -250, 110), all = 'body iron cap wheel';
  return { slide: 'plane the edge', view: [2.45, .62], pieces: { body: P(body, 'iron'), iron: P(iron, 'steel'), cap: P(cap, 'bright'), wheel: P(wheel, 'brass'), board: P(board, 'walnut') }, steps: [[all, [-170, 0, 0]]] }; };

M['combination-plane'] = () => { // main stock with its skate, a second skate that slides on two rods, a fence, a straight cutter held between
  const F = frame(45), t = 3, wc = 14, rods = [-52, 66], ry = 44, rr = 4.6, sk = (a, b) => U(prismZ([[-92, 27], [-92, 5], [-86, 0], [-6.2, 0], [-15, 14], [-12, 27]], a, b), prismZ([F.p(0), F.p(38), [118, 27], [118, 4], [114, 0]], a, b));
  const wallL = (heel, up) => spline([[-92, 22], [-92, 22], [-88, 34], [-74, 38], [-64, 54], [-52, 60], [-38, 54], [-24, 50], [4, up], [30, up], [44, 56], [66, 60], [80, 52], [92, 36], [heel, 32], [heel, 32], [heel, 22], [heel, 22], [40, 22], [30, 22], [22, 30], [4, 36], [-14, 33], [-20, 22], [-20, 22]], 4, false);
  const chan = F.on([[-9, -.03], [140, -.03], [140, 4.3], [-9, 40]], -.2, wc + .2), hole = q => rods.map(x => cylZ(rr + q, -200, 200, x, ry, 32)), eye = (x, z0, z1) => cylZ(9, z0, z1, x, ry, 36);
  const windows = [[-72, 34, 4], [84, 35, 4]].map(([x, y, q]) => cylZ(q, -99, 99, x, y, 20));
  const mainW = pillow(wallL(150, 62), 7, 1.2, { k: 2 }).translate([0, 0, -3.5]), ledge = rbox(94, 156, 27, 34, -14.5, 8, 6);
  const main = D(U(sk(0, t), mainW, ledge, box(-90, -21, 22.5, 27, -4, t), box(42, 116, 22.5, 27, -4, t), ...rods.map(x => eye(x, -14, 3))), chan, ...hole(.05), along(cylY(3.2, -30, 30, 20), [...F.p(56, 7.4), 0], [0, 0, 1]), box(90, 170, 34, 99, -40, 40));
  const slideS = D(U(sk(wc - t, wc), pillow(wallL(112, 62), 6, 1.2, { k: 2 }).translate([0, 0, wc + 3]), box(-90, -21, 22.5, 27, wc - t, wc + 3), box(42, 110, 22.5, 27, wc - t, wc + 3), ...rods.map(x => eye(x, wc - t, wc + 14))), chan, ...hole(.3), ...rods.map(x => U(cylY(2.6, ry, 90, 18), cylY(7, ry + 9, 99, 24)).translate([x, 0, wc + 9])));
  const cutter = F.on([[4 / Math.tan(rad(28)) - 4, 0], [106, 0], [106, 4], [-4, 4]], 0, wc), clamp = along(U(cylY(3, -14, 7, 20), knurled(8.5, 6, 28).translate([0, 7, 0]), turn([[6, 0], [4, 3]], 24).translate([0, 12.9, 0])), [...F.p(56, 7.4), -7.1], [0, 0, -1]);
  const ts = (x, z) => thumbScrew(2.4, ry + 9 - ry - rr - .4, 9).translate([x, ry + 9.05, z]);
  const fz = 52, fence = D(U(...rods.map(x => eye(x, fz + 5, fz + 25)), ...rods.map(x => hull([[x - 7, ry - 2, fz + 9], [x + 7, ry - 2, fz + 9], [x - 7, ry - 2, fz + 15], [x + 7, ry - 2, fz + 15], [x - 11, 14, fz + 9.05], [x + 11, 14, fz + 9.05], [x - 11, 14, fz + 15], [x + 11, 14, fz + 15]])), pillow(spline([[-84, -14], [-84, -14], [-84, 10], [-76, 17], [-52, 21], [6, 13], [66, 21], [92, 17], [100, 10], [100, -14], [100, -14]], 4), 6, 1, { k: 2 }).translate([0, 0, fz + 12]), box(-34, -10, 16, 24, fz + 9, fz + 15)), ...hole(.3), ...rods.map(x => cylY(2.6, ry, 90, 18).translate([x, 0, fz + 15])));
  const strip = rbox(-86, 102, -16, 14, fz, fz + 8.95, 2, 'x'), kn = handle('knob', 40, 14).translate([-22, 24.05, fz + 12]), rod_ = x => cylZ(rr, -14, 150, x, ry, 32), hand = tote(.86, 22).translate([124, 34.05, -3.5]);
  const nf = P(U(...rods.map(x => ts(x, fz + 15))), 'brass'), ns = P(U(...rods.map(x => ts(x, wc + 9))), 'brass');
  return { slide: 'take apart', view: [-.78, .42], pieces: { main: P(main, 'steel'), rod0: P(rod_(rods[0]), 'bright'), rod1: P(rod_(rods[1]), 'bright'), slider: P(slideS, 'steel'), cutter: P(cutter, 'steel'), clamp: P(clamp, 'brass'), tote: P(hand, 'rosewood', 'y'), fence: P(fence, 'steel'), strip: P(strip, 'rosewood'), knob: P(kn, 'rosewood', 'y'), screwf: { ...nf, many: true }, screws: { ...ns, many: true } },
    steps: [['fence strip knob screwf', [0, 0, 105]], ['clamp', [0, 0, -10]], ['slider screws', [0, 0, 46]], ['cutter', [0, 0, 15]], ['cutter', F.d(64)]] }; };
