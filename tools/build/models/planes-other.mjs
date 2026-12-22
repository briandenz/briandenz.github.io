// Moulding planes, curved-sole planes, planes of Japan, China and Korea, and coopers' planes.
// In here the toe points to +x and the plane cuts toward +x. x = 0, y = 0 is the middle of the cutting edge. flip() turns a model round so that it cuts to the left.
import { P, U, D, I, box, cbox, prismX, prismY, prismZ, cylY, cylZ, turn, along, rod, pillow, loft, sweep, spline, circle, arc, oval, rect, roundRect, thread, slotHead, handle, knurled, rad, hull, ball, wingNut } from '../shapes.mjs';
const M = {}; export default M;
const { sin, cos, tan, PI, max, min, sqrt, hypot } = Math;

// Open handle seen from the side: the hand comes from +x
const tote = (s = 1, t = 23) => {
  const R = spline([[0, -36, 30, 1], [0, -36, 30, 1], [5, -36, 29, 1], [12, -29, 25, .98], [24, -22, 16, .95], [40, -21, 7, .96], [56, -23, 3, .97], [68, -26, 5, .96], [77, -31, 11, .93], [84, -37, 15, .86], [90, -35, 12, .7], [94, -27, 4, .46], [96, -17, -6, .16]], 3);
  return loft(R.map(([y, a, b, w]) => oval((b - a) / 2, w * t / 2, 28, 2.5).map(([x, z]) => [((a + b) / 2 + x) * s, y * s, z * s])));
};
const flipV = ([x, ...r]) => [-x, ...r];
const flip = m => { // mirror image, left to right
  const o = { ...m, view: [-m.view[0], m.view[1]], pieces: {} };
  for (const [k, p] of Object.entries(m.pieces)) o.pieces[k] = { ...p, solid: p.solid.mirror([1, 0, 0]) };
  if (m.steps) o.steps = m.steps.map(s => Array.isArray(s) ? [s[0], flipV(s[1])] : { ...s, move: s.move?.map(([p, d]) => [p, flipV(d)]), turn: s.turn?.map(([p, c, a, g]) => [p, flipV(c), a, a[0] ? g : -g]), path: s.path?.map(([p, c, a, f]) => [p, flipV(c), a, u => { const q = f(u); return { deg: a[0] ? q.deg : -q.deg, d: flipV(q.d || [0, 0, 0]) }; }]) });
  for (const s of o.steps || []) if (!Array.isArray(s)) for (const k of ['move', 'turn', 'path']) if (!s[k]) delete s[k];
  return o;
};
const pre = (name, m) => ({ pieces: Object.fromEntries(Object.entries(m.pieces).map(([k, v]) => [name + k, v])), steps: m.steps });
const shift = (m, d) => { for (const p of Object.values(m.pieces)) p.solid = p.solid.translate(d); return m; };

// Bed: s runs up along the bed, n stands square to it toward the toe. The front face of an iron of thickness ti meets the sole at 0, 0.
const bed = (A, ti) => { const a = rad(A), b0 = -ti / sin(a); return { S: (s, n) => [b0 - s * cos(a) + n * sin(a), s * sin(a) + n * cos(a)], dir: k => [-cos(a) * k, sin(a) * k, 0], out: k => [sin(a) * k, cos(a) * k, 0] }; };
// Everything above an edge line [[z, y]...], with the bevel falling away behind it. An iron cut with this has the shape of the sole.
const above = (line, A, relief = 18, top = 600) => { const a = rad(A), z0 = line[0][0] - 20, z1 = line.at(-1)[0] + 20;
  return prismX([[line[0][1], z0], ...line.map(([z, y]) => [y, z]), [line.at(-1)[1], z1], [top, z1], [top, z0]], -300, 20).transform([1, -tan(rad(relief)), 0, 0, -1 / tan(a), 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const arcZ = (cz, cy, r, a0, a1, n) => arc(cz, cy, r, a0, a1, n);

/* ---------- English moulding plane ----------
   sole: [[z, y]...] from the blind side (-z) to the open side (+z); cut: the part of it that the iron shapes; work: top line of the finished moulding below. */
const side = o => {
  const A = o.A || 50, ti = 2.6, { S, dir } = bed(A, ti), W0 = o.sole[0][0], W1 = o.sole.at(-1)[0], w = W1 - W0, H = o.H || 90, toe = o.toe || 84, heel = o.heel || -156, hs = o.hs || 60, [c0, c1] = o.cut || [W0, W1], gw0 = min(w - 3, max(13, w * .52));
  const m0 = max(W0 + max(2.6, (gw0 - 7) / 2 - .6), c0 + .1), m1 = m0 + (o.tang || 7), gw = max(gw0, m1 - W0 + 3), g1 = W0 + gw, sT = o.sT || 44, f = s => ti + 1 + s * .1, lip = 1.4;
  const sec = [...o.sole.map(([z, y]) => [y, z]), [hs - 2.5, W1], [hs, W1 - 2.5], [hs, g1 + 1.5], [hs + 1.5, g1], [H - 3, g1], [H, g1 - 3], [H, W0 + 3], [H - 3, W0]];
  const ends = U(box(heel, toe, -60, 22, -200, 200), prismY([[heel + 3, W0], [toe - 3, W0], [toe, W0 + 3], [toe, W1 - 3], [toe - 3, W1], [heel + 3, W1], [heel, W1 - 3], [heel, W0 + 3]], 22, 200)), round = prismZ([[heel, -60], [toe, -60], [toe, H - 9], ...arc(toe - 9, H - 9, 9, 0, 90, 5), ...arc(heel + 9, H - 9, 9, 90, 180, 5)], -200, 200);
  const mort = prismZ([S(16, 0), S(16, f(16)), S(170, f(170)), S(170, 0)], m0, m1), slot = prismZ([S(-30, 0), S(-30, ti + lip), S(sT + 1, ti + lip), S(sT + 1, 0)], c0 - .15, W1 + 5);
  const eye = [S(-30, 0), S(-30, ti + lip), S(4, ti + lip), ...spline([S(4, ti + lip), S(20, ti + 7), S(36, ti + 16), S(50, ti + 19), S(60, ti + 12), S(62, ti + 4)], 5), S(62, 0)], big = eye.map(([x, y]) => { const [a, b] = S(4, 0); return y < b + 2 ? [x, y] : [a + (x - a) * 1.16 , b + (y - b) * 1.03]; });
  // the cut widens toward the open side
  const esc = loft([eye.map(([x, y]) => [x, y, m0]), big.map(([x, y]) => [x, y, W1 + 1])]);
  let body = D(I(prismX(sec, heel, toe), ends, round), mort, slot, D(esc, prismZ([S(-60, -40), S(-60, 0), S(200, 0), S(200, -40)], -99, 99)));
  const iron = I(U(prismZ([S(-40, 0), S(sT - 6, 0), S(sT - 6, ti), S(-40, ti)], c0, c1), prismZ([S(sT - 7, 0), S(sT, 0), S(sT, ti), S(sT - 7, ti)], min(c0, m0 + .2), min(c1, m1 + 6)), prismZ([S(0, 0), S(170, 0), S(172, ti / 2), S(170, ti), S(0, ti)], m0 + .2, m1 - .2)), above(o.sole, A));
  const t = ti + .02, F = s => f(s) - .05, wedge = prismZ([S(22, t), S(27, t + 1.6), ...spline([S(33, t + 2.6), S(44, F(44) - .2), S(52, F(52))], 4), S(122, F(122)), S(128, F(128) - .3), ...spline([S(130, F(130) - 1), S(133, t + 7), S(138, t + 6), S(142, t + 8.5), S(146, t + 12.5), S(151, t + 13.4), S(156, t + 10), S(159, t + 5), S(159, t)], 5)], m0 + .2, m1 - .2);
  const pc = { body: P(body, 'beech'), iron: P(iron, 'steel'), wedge: P(wedge, 'beech', 'y') };
  if (o.strip) { const [a, b, y0, y1] = o.strip, s = I(body, box(heel - 1, toe + 1, y0, y1, a, b)); pc.body.solid = D(body, box(heel - 1, toe + 1, y0, y1, a, b)); pc.strip = { ...P(s, 'ash'), many: true }; }
  const k = o.k || 84, C = [0, 46, (W0 + W1) / 2], roll = o.roll ?? -72, q = rad(roll), rolled = ([x, y, z]) => [x, y * cos(q) - z * sin(q), y * sin(q) + z * cos(q)], all = 'body iron' + (o.strip ? ' strip' : '');
  const steps = [['wedge', dir(100)], { move: [[all + ' wedge', [0, k, 0]]], turn: [], share: .7 }, { turn: [[all, C.map((v, i) => i === 1 ? v + k : v), [1, 0, 0], roll]], move: [['wedge', [0, 22, 0]]], share: .9 }, ['iron', rolled(dir(-64))]];
  if (o.work) { const wd = o.depth || 26, l = o.work; pc.work = P(prismX([[-wd, l[0][0]], ...l.map(([z, y]) => [y - .03, z]), [-wd, l.at(-1)[0]]], heel - 12, toe + (o.show || 34)), o.wood || 'ash'); }
  return { slide: 'take apart', view: o.view || [.95, .24], pieces: pc, steps };
};
const only = m => { for (const s of m.steps) if (s.turn && !s.turn.length) delete s.turn; return m; };
const flat = (a, b, y = 0) => [[a, y], [b, y]];

// No. 14 or so: the curve is a sixth of a circle, as wide as its radius
const hollowS = r => arcZ(0, -r * cos(PI / 6), r, 120, 60, 14), roundS = r => arcZ(0, r, r, 240, 300, 14);
const both = (a, b, d) => { shift(b, d); const pa = pre('', a), pb = pre('b_', b); return { ...a, pieces: { ...pa.pieces, ...pb.pieces }, steps: a.steps.map((s, i) => join(s, b.steps[i])), loose: Object.keys(pb.pieces) }; };
const nm = s => s.split(' ').map(x => 'b_' + x).join(' ');
let join = (s, t) => { const g = x => Array.isArray(x) ? { move: [x] } : x, a = g(s), b = g(t); return { move: [...(a.move || []), ...(b.move || []).map(([p, v]) => [nm(p), v])], turn: [...(a.turn || []), ...(b.turn || []).map(([p, c, ...r]) => [nm(p), vz(c), ...r])], share: a.share || 1 }; }, off = [0, 0, 0], vz = c => c.map((v, i) => v + off[i]);
const pair = (a, b, d, view) => { off = d; const m = both(a, b, d); if (view) m.view = view; return m; };

const curveWork = (line, e) => [[line[0][0] - e, line[0][1]], ...line, [line.at(-1)[0] + e, line.at(-1)[1]]];
M['hollows-and-rounds'] = () => { const r = 26; return pair(side({ sole: roundS(r), work: curveWork(roundS(r), 4) }), side({ sole: hollowS(r), work: hollowS(r) }), [-34, 0, -122], [.98, .28]); };
const beadS = (r, n, q, lead, tail) => { const out = [...lead]; for (let i = 0; i < n; i++) { const c = i * (2 * r + q); out.push(...arcZ(c, -r, r, 180, 0, 12)); if (i < n - 1) out.push([c + r + q, -r]); } const e = (n - 1) * (2 * r + q) + r; out.push([e + q, -r], [e + q + .6, 0], ...tail(e + q + .6)); return out.map(([z, y]) => [z, y]); };
M['side-bead-plane'] = () => { const r = 6, sole = beadS(r, 1, 1.6, [[-14, -15], [-r, -15]], e => [[e + 7, 0]]); return side({ sole, cut: [-r, 8.2], strip: [4, 8.6, -7, 13], work: [[-r + .05, -15], ...sole.slice(2), [22, 0]], depth: 30 }); };
M['centre-bead-plane'] = () => { const r = 4, sole = beadS(r, 3, 1.4, [[-r - 7, 0], [-r - 2, 0], [-r - 1.4, -r]], e => [[e + 5, 0]]); return side({ sole, cut: [-r - 2, 26.8 - 1.4], work: [[-26, 0], ...sole, [44, 0]], depth: 20 }); };
const ogee = (z, y, w, h, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [z + w * t, y + h * (t - sin(2 * PI * t) / (2 * PI) * .95)]; });
M['complex-moulding-plane'] = () => { const o = ogee(-11, -17, 23, 14), sole = [[-19, -26], [-11, -26], ...o, [15, -3], [15, 0], [23, 0]]; return side({ sole, cut: [-11, 17], H: 94, hs: 62, work: [[-10.95, -26], ...o, [15, -3], [15, 0], [30, 0]], depth: 38, k: 96 }); };

// Snipe bill: the sole runs up from a thin point at the blind side in a quarter hollow
M['snipe-bill-plane'] = () => { const r = 9, sole = [[-10, -9], [-9.2, -9], ...arcZ(0.8, -9, r + 1, 180, 90, 12), [5, 1]]; const work = [[-26, 0], [-10.05, 0], ...sole, [7, 1], [7, -9], [22, -9]]; return side({ sole, cut: [-10, 5], tang: 6, work, depth: 24 }); };
M['side-round-plane'] = () => { const r = 13, sole = [...arcZ(3, r, r, 180, 270, 14), [6, .4], [9, 1.6]].map(([z, y]) => [z, y]); return side({ sole, cut: [-10, 9], work: [[-26, r + 9], [-10.05, r + 9], ...sole, [16, 4.6], [22, 9], [25, 14], [36, 14]], depth: 14 }); };
// Sash bar: a square fillet between two quarter rounds; the grooves for the glass are on the lower side
M['sash-moulding-plane'] = () => { const r = 7, half = s => [[-9.4, -13], [-9.4, -9.6], [-2.6 - r + .2, -9.6], ...arcZ(-2.4, -9.6, r, 180, 90, 10), [-2, -2.6], [-2, 0]].map(([z, y]) => [z * s, y]);
  const sole = [[-18, -15], [-9.4, -15], ...half(1).slice(1), [9, 0]]; const m = side({ sole, cut: [-9.4, 0], work: sole, depth: 1 });
  const L = half(1).slice(1), bar = [[-9.35, -26], ...L, ...half(-1).slice(1).reverse(), [9.35, -26], [3, -26], [3, -40], [-3, -40], [-3, -26]]; m.pieces.work = P(prismX(bar.map(([z, y]) => [y - .03, z]), -168, 122), 'ash'); return m; };
// The rule joint. In front the plane that rounds the table top, behind it the one that hollows the leaf
M['table-planes'] = () => { const r = 13, R = arcZ(r, -r, r, 180, 90, 14), a = [[-9, -r - 6], [0, -r - 6], ...R, [r, 3], [r + 9, 3]], c = [[-9, -r - 6.], [-.0, -r - 6]];
  const top = side({ sole: a, cut: [0, r + 4], work: [[.05, -r - 6], ...R, [r, 3], [r + 24, 3]], depth: 30 });
  const cove = arcZ(0, 0, r, 270, 360, 14).map(([z, y]) => [z - r, y]), b = [[-9 - r, -r], ...cove, [0, 3.0], [9, 3.0]], leaf = side({ sole: b.map(([z, y]) => [z, y]), cut: [-r - 4, 4], work: [...cove.map(p => [p[0], p[1]]), [0, 3], [24, 3]], depth: 28 });
  return pair(top, leaf, [-30, 0, -118], [.98, .28]); };

/* ---------- planes with a throat that opens on top: iron and wedge between two cheeks ----------
   iw iron width; H height of the body at the throat; line: edge of the iron; x0: place of the edge along the body */
const stack = o => {
  const A = o.A || 45, ti = o.ti || 3.6, iw = o.iw, cap = o.cap ? 3 : 0, T = ti + cap, { S, dir, out } = bed(A, ti), h = o.H, line = o.line || flat(-iw, iw), ylo = min(...line.map(p => p[1])) - 1, x0 = o.x0 || 0, k = .11, g = s => T + .3 + max(0, s) * k, lip = o.lip || 2, ab = o.ab || 5, Lh = h / sin(rad(A)), Li = o.Li || Lh + 58, Lw = o.Lw || Lh + 38, s0 = (ylo - 2) / sin(rad(A)) - 6;
  const yT = o.yT ?? 6, sT = yT / sin(rad(A)) + 2, front = o.front || h * .36, [fx, fy] = S(sT, T + lip), hw = iw / 2 + .15;
  const cut = U(prismZ([S(s0, 0), S(s0, T + lip), S(sT + 8, T + lip), S(sT + 8, 0)], -hw, hw), prismZ([S(8, 0), S(8, g(8)), S(500, g(500)), S(500, 0)], -hw, hw), prismZ([S(sT, 0), S(sT, T + lip), [fx + 1.5, fy + 5], [fx + front, h + .1], [fx + front + 5, h + 40], S(300, 0)].filter(Boolean), -hw + ab, hw - ab)).translate([x0, 0, 0]);
  const c = min(8, iw * .16), plan = [[-60, -iw / 2], [Li - c, -iw / 2], [Li, -iw / 2 + c], [Li, iw / 2 - c], [Li - c, iw / 2], [-60, iw / 2]]; // (s, z)
  const slab = (p, n0, n1) => { const [ox, oy] = S(0, 0), a = rad(A); return prismY(p, n0, n1).transform([-cos(a), sin(a), 0, 0, sin(a), cos(a), 0, 0, 0, 0, -1, 0, ox, oy, 0, 1]); };
  let iron = I(slab(plan, 0, ti), above(line, A, o.relief)); if (cap && iw > 30) iron = D(iron, slab([[Lh * .4, -5], [Lh * .4 + 60, -5], [Lh * .4 + 60, 5], [Lh * .4, 5]], -1, ti + 1), );
  const pc = { iron: P(iron.translate([x0, 0, 0]), 'steel') };
  if (cap) { const hump = [S(1.6, ti + .02), ...spline([S(1.6, ti + .1), S(4, ti + 2), S(10, ti + 2.95), S(18, ti + 2.7), S(26, ti + 2.6)], 4), S(Li - 16, ti + 2.6), S(Li - 16, ti + .02), S(24, ti + .02), S(14, ti + 1.2), S(6, ti + .7)]; pc.cap = P(U(prismZ(hump, -iw / 2, iw / 2), along(slotHead(6, 1.6), [...S(Lh * .62, ti + 2.5), 0], out(1))).translate([x0, 0, 0]), 'steel'); }
  const w0 = 26, nb = T + (cap ? .02 : .02), F = s => g(s) - .06, wl = o.fork ?? .5, W = prismZ([S(w0, nb), S(w0 + 2, min(F(w0), nb + 1)), S(w0 + 14, F(w0 + 14)), S(Lw - 16, F(Lw - 16)), ...spline([S(Lw - 14, F(Lw - 14) - .3), S(Lw - 5, F(Lw) - 2), S(Lw, F(Lw) - 7), S(Lw, F(Lw) - 7), S(Lw + .5, nb)], 4)], -iw / 2 + .1, iw / 2 - .1);
  const zw = iw / 2 - ab - .3, ue = w0 + (Lw - w0) * wl, fork = slab([[0, -zw], [ue - zw * .5, -zw], ...arc(0, 0, 1, -90, 90, 8).map(([a, b]) => [ue - zw * .5 + a * zw * .5, b * zw]), [ue - zw * .5, zw], [0, zw]], nb - 1, 60);
  const rel = cap ? slab([[0, -7], [Lh * .62 + 8, -7], [Lh * .62 + 8, 7], [0, 7]], nb - 1, nb + 2.2) : null;
  let wd = D(W, fork); if (rel) wd = D(wd, slab([[0, -7.5], [Lw + 9, -7.5], [Lw + 9, 7.5], [0, 7.5]], nb - 1, nb + 2));
  pc.wedge = P(wd.translate([x0, 0, 0]), o.wood || 'beech', 'y');
  return { cut, pc, S, dir, out, Lh, Li, T };
};
const take = (s, p = '', far = 1) => { const e = s.pc.cap, L = s.Li, out = [[p + 'wedge', s.dir(L * .95 * far)]]; if (e) out.push([p + 'cap', s.dir(L * .78 * far)]); out.push([p + 'iron', s.dir(L * (e ? .5 : .62) * far)]); return out; };
const V = [.62, .36];
// a wooden body: side outline cut by plan outline
const eased = (x0, x1, y0, y1, w, c = 3) => prismX([[y0, -w / 2], [y1 - c, -w / 2], [y1, -w / 2 + c], [y1, w / 2 - c], [y1 - c, w / 2], [y0, w / 2]], x0, x1);
const shaped = (sole, x0, x1, H, c = 3) => { const a = sole[0][0], b = sole.at(-1)[0]; return I(prismX([...sole.map(([z, y]) => [y, z]), [H - c, b], [H, b - c], [H, a + c], [H - c, a]], x0, x1), prismZ([[x0, -99], [x1, -99], [x1, H - 8], ...arc(x1 - 8, H - 8, 8, 0, 90, 4), ...arc(x0 + 8, H - 8, 8, 90, 180, 4)], -200, 200)); };
const toteX = (k, t = 24) => tote(k, t * k).mirror([1, 0, 0]);
const under = (line, x0, x1, depth, wood = 'ash') => P(prismX([[min(...line.map(p => p[1])) - depth, line[0][0]], ...line.map(([z, y]) => [y - .04, z]), [min(...line.map(p => p[1])) - depth, line.at(-1)[0]]], x0, x1), wood);

M['cornice-plane'] = () => { const o = ogee(-56, -30, 74, 26, 20), p = [[-78, -40], [-66, -40], [-66, -34], [-56, -34], ...o, [18, 0], [50, 0], [50, 5], [66, 5]], H = 72, s = stack({ iw: 122, H, line: p.map(([z, y]) => [z + 6, y]), yT: 14, ab: 8, front: 30, ti: 4.2, lip: 3 });
  const sole = p.map(([z, y]) => [z + 6, y]);
  const body = D(shaped(sole, -272, 125, H, 4), s.cut, cylZ(13.3, -100, 100, 92, 40, 40)), peg = along(turn(spline([[9, -125], [12, -122], [13, -105], [12.6, -80], [12.6, -80], [12.6, 72], [12.6, 72], [13, 98], [12, 115], [9, 118]], 3), 28), [92, 40, 0], [0, 0, 1]);
  return flip({ slide: 'take apart', view: [.66, .3], pieces: { body: P(body, 'beech'), ...s.pc, peg: P(peg, 'beech', 'z'), tote: P(toteX(1.12, 27).translate([-222, H + .02, -4]), 'beech', 'y'), work: under(sole.slice(1, -2), -290, 185, 22) }, steps: [...take(s, '', .9), ['peg', [0, 0, 215]], ['body tote iron wedge', [0, 60, 0]]] }); };
M['nosing-plane'] = () => { const r = 16, sole = [[-27, -r], [-r, -r], ...arcZ(0, -r, r, 180, 0, 22).slice(1, -1), [r, -r], [27, -r]], H = 58, a = stack({ iw: 38, H, line: sole, x0: 28, ab: 4, front: 16, Li: 126, Lw: 112, yT: 8 }), b = stack({ iw: 38, H, line: sole, x0: -64, ab: 4, front: 16, Li: 126, Lw: 112, yT: 8 });
  return flip({ slide: 'take apart', view: [.85, .28], pieces: { body: P(D(shaped(sole, -150, 95, H), a.cut, b.cut), 'beech'), ...a.pc, b_iron: b.pc.iron, b_wedge: b.pc.wedge, work: under(sole.slice(1, -1), -175, 140, 26) },
    steps: [['wedge b_wedge', a.dir(105)], ['iron b_iron', a.dir(66)], ['body iron wedge b_iron b_wedge', [0, 42, 0]]] }); };
const coffin = (x0, x1, w, e, n = 14) => { const m = (x0 + x1) / 2 + (x1 - x0) * .06, f = x => w / 2 - (w - e) / 2 * (Math.abs(x - m) / max(x1 - m, m - x0)) ** 2, X = Array.from({ length: n + 1 }, (_, i) => x0 + (x1 - x0) * i / n); return [...X.map(x => [x, -f(x)]), ...X.reverse().map(x => [x, f(x)])]; };
const crown = (x0, x1, H, R) => { const a = Math.asin(x0 / R), b = Math.asin(x1 / R), low = Array.from({ length: 19 }, (_, i) => { const q = a + (b - a) * i / 18; return [R * sin(q), R - R * cos(q)]; }); return { low, side: [...low, [x1, H - 8], ...arc(x1 - 8, H - 8, 8, 0, 90, 4), ...arc(x0 + 8, H - 8, 8, 90, 180, 4)] }; };
M['compass-plane'] = () => { const R = 250, H = 66, c = crown(-105, 85, H, R), s = stack({ iw: 48, H, cap: true, front: 24 }), w = crown(-128, 112, 0, R + .1).low;
  return flip({ slide: 'take apart', view: [.42, .24], pieces: { body: P(D(I(prismZ(c.side, -40, 40), prismY(coffin(-110, 90, 64, 50), -5, 120)), s.cut), 'beech'), ...s.pc, work: P(prismZ([[-128, -34], [112, -34], ...w.slice().reverse().map(([x, y]) => [x, y - .22])], -27, 27), 'ash') }, steps: take(s) }); };
M['spar-plane'] = () => { const r = 42, sole = [...arcZ(0, -r, r, 134, 46, 18)], H = 56, s = stack({ iw: 46, H, line: sole, front: 22 });
  return flip({ slide: 'take apart', view: [.85, .28], pieces: { body: P(D(I(shaped(sole, -145, 105, H), prismY(coffin(-146, 106, 60, 54), -40, 100)), s.cut), 'beech'), ...s.pc, spar: P(rod([-190, -r - .06, 0], [165, -r - .06, 0], r, 72), 'soft') }, steps: [...take(s), ['body iron wedge', [0, 42, 0]]] }); };
M['gutter-plane'] = () => { const r = 46, sole = arcZ(0, r, r, 222, 318, 18), H = 72, s = stack({ iw: 54, H, line: sole, front: 28, yT: 16 }), t = [...arcZ(0, r, r, 188, 352, 28)];
  return flip({ slide: 'take apart', view: [.8, .42], pieces: { body: P(D(shaped(sole, -250, 150, H), s.cut), 'beech'), ...s.pc, tote: P(toteX(1).translate([-204, H + .02, 0]), 'beech', 'y'), gutter: P(prismX([[-16, -62], [39, -62], ...t.map(([z, y]) => [y - .2, z]), [39, 62], [-16, 62]], -300, 230), 'ash') }, steps: [...take(s), ['body tote iron wedge', [0, 62, 0]]] }); };
M['radius-plane'] = () => { const X0 = -62, X1 = 52, H = 40, y = (x, z) => x * x / 230 + z * z / 110, f = x => 23 - 5 * ((x + 5) / 57) ** 2, X = Array.from({ length: 19 }, (_, i) => X0 + (X1 - X0) * i / 18);
  const body = loft(X.map(x => { const w = f(x), top = H - 7 * (Math.abs(x + 5) / 57) ** 4, o = Array.from({ length: 13 }, (_, i) => { const z = -w + 2 * w * i / 12; return [x, y(x, z), z]; }); return [...o, [x, top - 5, w], [x, top - 1.5, w - 1.5], [x, top, w - 5], [x, top, 5 - w], [x, top - 1.5, 1.5 - w], [x, top - 5, -w]]; })), line = Array.from({ length: 15 }, (_, i) => { const z = -21 + 3 * i; return [z, z * z / 110]; });
  const s = stack({ iw: 32, H, line, ti: 3, ab: 4, front: 15, Li: 84, Lw: 74, lip: 1.6, yT: 5 }), bowl = D(cylY(105, -22, 24, 72), ball(190, 0, 190, 0, 96));
  return flip({ slide: 'take apart', view: [.6, .5], pieces: { body: P(D(body, s.cut), 'beech'), ...s.pc, bowl: P(bowl.translate([0, -.05, 0]), 'ash') }, steps: [...take(s), ['body iron wedge', [0, 40, 0]]] }); };
M['patternmakers-plane'] = () => { const H = 62, sole = r => arcZ(0, r, r, 270 - Math.asin(29 / r) * 180 / PI, 270 + Math.asin(29 / r) * 180 / PI, 14), yj = 20, line = sole(50), s = stack({ iw: 46, H, line, front: 26, yT: 17 }), s2 = stack({ iw: 46, H, line: sole(34), front: 26, yT: 24 }), tongue = [[yj - 1, -11], [yj + 8, -15], [yj + 8, 15], [yj - 1, 11]], grow = [[yj - 1, -11.2], [yj + 8.2, -15.25], [yj + 8.2, 15.25], [yj - 1, 11.2]];
  const plate = l => U(prismX([...l.map(([z, y]) => [y, z]), [yj, 29], [yj, -29]], -214, 78), prismX(tongue, -214, 78)), so = m => m;
  const body = D(shaped([[-29, yj + .02], [29, yj + .02]], -214, 78, H), prismX(grow, -300, 200), s.cut), other = D(plate(sole(34).map(([z, y]) => [z, y])), s2.cut).translate([0, 0, 92]);
  return flip({ slide: 'change the sole', view: [.8, .32], loose: ['sole2'], pieces: { body: P(body, 'beech'), sole: P(D(plate(line), s.cut), 'mahogany'), ...s.pc, tote: P(toteX(.84).translate([-177, H + .02, 0]), 'beech', 'y'), sole2: P(other, 'mahogany') }, steps: [['wedge', s.dir(120)], ['iron', s.dir(95)], ['sole', [285, 0, 0]]] }); };

/* ---------- Japanese planes ----------
   The iron is a wedge itself and sits in two grooves; the chipbreaker lies on it under a pin. W, H the block; x0 the end behind the iron, x1 the end toward the person who pulls. */
const kstack = o => {
  const A = o.A || 40, bw = o.bw, H = o.H || 34, ti = o.ti || 3.4, tp = o.tp ?? .045, { S, dir, out } = bed(A, ti), a = rad(A), line = o.line || flat(-bw, bw), ylo = min(...line.map(p => p[1])), hw = bw / 2, ab = o.ab || 5, L = o.L || 108, f = s => ti + tp * s, yT = o.yT || 5, sT = yT / sin(a), fr = o.front || H * .85, [ox, oy] = S(0, 0);
  const slab = (p, n0, n1) => prismY(p, n0, n1).transform([-cos(a), sin(a), 0, 0, sin(a), cos(a), 0, 0, 0, 0, -1, 0, ox, oy, 0, 1]), s0 = (ylo - 3) / sin(a) - 8, [mx, my] = S(sT, f(sT) + 1);
  let cut = U(prismZ([S(s0, 0), S(s0, ti + 1.2), S(sT, f(sT) + 1), S(sT, 0)], -hw - .12, hw + .12), prismZ([S(sT - 1, 0), S(sT - 1, f(sT - 1) + .06), S(300, f(300) + .06), S(300, 0)], -hw - .12, hw + .12), prismZ([S(sT - .5, 0), [mx, my], [mx + 1, my + 4], [mx + fr, H + .1], [mx + fr + 4, H + 60], S(300, 0)], -hw + ab, hw - ab));
  const outline = (L, w, e) => [[-60, -w], [L - e, -w], ...arc(L - e, -w + e * .9, e * .9, -90, -28, 4).map(([p, q]) => [p, q]), [L, -w * .42], [L, w * .42], ...arc(L - e, w - e * .9, e * .9, 28, 90, 4), [L - e, w], [-60, w]];
  const edge = above(line, A, o.relief || 11), whole = I(slab(outline(L, hw, bw * .22), -.0, 30), prismZ([S(-60, 0), S(-60, f(-60)), S(200, f(200)), S(200, 0)], -99, 99), edge), lay = prismZ([S(-60, f(-60) - 1.1), S(-60, 40), S(L * .62, 40), S(L * .62, f(L * .62) - .5), S(L * .58, f(L * .58) - 1.1)], -99, 99);
  const pc = { back: P(D(whole, lay), 'dark'), steel: P(I(whole, lay), 'bright') };
  const steps = [];
  let bore = null;
  if (o.chip) { const Lc = L * .84, cw = hw - ab - .3, c0 = s => f(s) + .02, c1 = s => f(s) + 2.6 + .022 * s, sp = o.sp || (H - 7) / sin(a) * .62, r = 2.1, [px, py] = S(sp, c1(sp) + r + .04);
    pc.chip = P(I(slab(outline(Lc, cw, bw * .2), 0, 40), prismZ([S(1.4, c0(1.4)), S(200, c0(200)), S(200, c1(200)), S(9, c1(9)), S(1.4, c0(1.4) + .5)], -99, 99)), 'steel');
    cut = U(cut, prismZ([S(1.4, 1), S(1.4, c0(1.4) + .7), S(9, c1(9) + .5), S(200, c1(200) + .5), S(200, 1)], -cw - .25, cw + .25));
    pc.pin = P(cylZ(r, -o.W / 2 + 2, o.W / 2 - 2, px, py, 20), 'steel'); bore = cylZ(r + .05, -o.W / 2 + 1.9, o.W / 2 - 1.9, px, py, 20); steps.push(['chip', dir(L * 1.12).map((v, i) => v + out(L * .057)[i])]); }
  steps.push(['back steel', dir(L * .62)]);
  return { cut, bore, pc, steps, S, dir, out };
};
const daiBody = (o, k, solid) => { let b = D(solid || shaped(o.line ? [[-o.W / 2, o.line[0][1]], ...o.line, [o.W / 2, o.line.at(-1)[1]]] : flat(-o.W / 2, o.W / 2), o.x0, o.x1, o.H || 34, 2), k.cut); return k.bore ? D(b, k.bore) : b; };
const dai = (o, solid) => { const k = kstack(o); return { slide: 'take apart', view: o.view || [.6, .42], pieces: { body: P(daiBody(o, k, solid), o.wood || 'whiteoak'), ...k.pc }, steps: k.steps }; };
M['hira-ganna'] = () => flip(dai({ W: 82, H: 35, bw: 68, x0: -122, x1: 153, chip: true }));
M['nagadai-ganna'] = () => flip(dai({ W: 78, H: 38, bw: 64, x0: -165, x1: 240, chip: true }));
M['dainaoshi-ganna'] = () => flip(dai({ W: 60, H: 34, bw: 46, x0: -72, x1: 78, A: 88, L: 88, ti: 3.6, front: 26, relief: 24 }));
M['sori-dai-ganna'] = () => { const o = { W: 60, H: 36, bw: 46, x0: -80, x1: 95, chip: true, view: [.42, .28], L: 100 }, R = 170, c = crown(-80, 95, 36, R), w = crown(-105, 120, 0, R).low, m = dai(o, I(prismZ(c.side, -30, 30), eased(-90, 100, -5, 36, 60, 2)));
  m.pieces.work = P(prismZ([[-105, -30], [120, -30], ...w.reverse().map(([x, y]) => [x, y - .25])], -24, 24), 'soft'); return flip(m); };
// Convex (sotomaru) in front, hollow (uchimaru) behind, each on the wood that it shapes
M['maru-ganna'] = () => { const r = 34, ang = q => arcZ(0, r, r, 270 - q, 270 + q, 14), so = ang(38), uc = arcZ(0, -r, r, 90 + 38, 90 - 38, 14), o = { W: 54, H: 38, bw: 42, x0: -100, x1: 120 }, a = dai({ ...o, line: so }), b = dai({ ...o, line: uc });
  a.pieces.body.solid = D(shaped([[-27, 14.5], ...so, [27, 14.5]], -100, 120, 38, 2), kstack({ ...o, line: so }).cut); b.pieces.body.solid = D(shaped([[-27, -9.5], ...uc, [27, -9.5]], -100, 120, 38, 2), kstack({ ...o, line: uc }).cut);
  const wa = arcZ(0, r, r, 270 - 62, 270 + 62, 20); a.pieces.work = P(prismX([[-14, -40], [r - r * cos(rad(62)), -40], ...wa.map(([z, y]) => [y - .1, z]), [r - r * cos(rad(62)), 40], [-14, 40]], -130, 165), 'soft'); b.pieces.work = P(prismX([[-40, -r], ...arcZ(0, -r, r, 180, 0, 30).map(([z, y]) => [y - .1, z]), [-40, r]], -130, 165), 'soft');
  shift(b, [0, 26, -105]); const pb = pre('b_', b); return flip({ ...a, view: [.85, .34], pieces: { ...a.pieces, ...pb.pieces }, loose: Object.keys(pb.pieces), steps: [{ move: [a.steps[0], ['b_back b_steel', a.steps[0][1]]] }, { move: [['body back steel b_body b_back b_steel', [0, 48, 0]]], share: .7 }] }); };
M['mentori-ganna'] = () => { const r = 9, line = [[-17, -13], [-13, -13], ...arcZ(-13 + r + 1, -13 + 1, r, 180, 90, 10), [-3, 0], [4, 0], [17, 0]], o = { W: 40, H: 38, bw: 30, x0: -55, x1: 72, A: 45, L: 98, line: line.map(([z, y]) => [z, y]) }, k = kstack(o), m = dai(o);
  m.pieces.body.solid = D(shaped([[-20, -13], ...line.slice(1, -1), [20, 0]], -55, 72, 38, 2), k.cut); m.pieces.work = under([[-12.95, -13], ...line.slice(2, -1), [34, 0]], -85, 115, 16, 'soft'); m.view = [.9, .3]; m.steps.push(['body back steel', [0, 45, 0]]); return flip(m); };
// Kiwa: the whole stack turned in plan, so that one corner of the edge comes out at the side
M['kiwa-ganna'] = () => { const o = { W: 62, H: 34, bw: 46, x0: -110, x1: 135, chip: true, sp: 24 }, q = 22, k = kstack(o), T = m => m.rotate([0, -q, 0]).translate([-4, 0, 10.2]), wall = box(-400, 400, -50, 400, -400, 30.95);
  const d = v => { const c = cos(rad(q)), s = sin(rad(q)); return [v[0] * c, v[1], v[0] * s]; }, pc = { body: P(D(shaped(flat(-31, 31), o.x0, o.x1, 34, 2), T(k.cut), T(k.bore)), 'whiteoak') };
  for (const [n, p] of Object.entries(k.pc)) pc[n] = { ...p, solid: I(T(p.solid), wall) };
  return flip({ slide: 'take apart', view: [.6, .42], pieces: pc, steps: k.steps.map(([p, v]) => [p, d(v)]) }); };

/* ---------- narrow planes whose iron has a slim stem and opens at the side (Japan and China) ----------
   sec: the body seen from the end [[y, z]...]; c: the width that the iron cuts; m: the stem; wedge: true, or the iron is a wedge itself */
const slim = o => {
  const A = o.A || 45, ti = 3, { S, dir } = bed(A, ti), a = rad(A), [c0, c1] = o.c, [m0, m1] = o.m, H = o.H, sT = o.sT || 34, f = s => ti + (o.wedge ? 1 : .1) + s * (o.wedge ? .1 : .035), L = o.L || H / sin(a) + 42, lip = 1.4, zo = o.zo ?? c1 + 5, line = o.line;
  const mort = prismZ([S(12, 0), S(12, f(12)), S(300, f(300)), S(300, 0)], m0, m1), slot = prismZ([S(-40, 0), S(-40, ti + lip), S(sT + 1, max(ti + lip, f(sT) + .2)), S(sT + 1, 0)], c0 - .15, c1 + .15), e = o.eye || 1, eye = [S(-40, 0), S(-40, ti + lip), S(4, ti + lip), ...spline([S(4, ti + lip), S(14 * e, ti + 7 * e), S(27 * e, ti + 14 * e), S(38 * e, ti + 14 * e), S(44 * e, ti + 7 * e), S(44 * e, ti)], 5), S(44 * e, 0)];
  const cut = U(mort, slot, prismZ(eye, m0, zo)), taper = prismZ([S(-60, 0), S(-60, ti), S(0, ti), S(L, o.wedge ? ti : f(L) - .05), S(L, 0)], -99, 99);
  const iron = I(U(prismZ([S(-50, -1), S(sT, -1), S(sT, 30), S(-50, 30)], c0, c1), prismZ([S(0, -1), S(L, -1), S(L, 30), S(0, 30)], m0 + .15, m1 - .15)), taper, above(line, A));
  const pc = { iron: P(iron, 'steel') }, t = ti + .02, F = s => f(s) - .05, Lw = L - 16; if (o.wedge) pc.wedge = P(prismZ([S(22, t), S(27, t + 1.4), S(40, F(40)), S(Lw - 8, F(Lw - 8)), ...spline([S(Lw - 8, F(Lw - 8)), S(Lw - 2, F(Lw) - 1.5), S(Lw, F(Lw) - 5), S(Lw, F(Lw) - 5), S(Lw, t)], 4)], m0 + .15, m1 - .15), o.wood || 'whiteoak', 'y');
  return { cut, pc, S, dir };
};
const block = (sec, x0, x1, H, r = 7) => I(prismX(sec, x0, x1), prismZ([[x0, -99], [x1, -99], [x1, H - r], ...arc(x1 - r, H - r, r, 0, 90, 4), ...arc(x0 + r, H - r, r, 90, 180, 4)], -200, 200));
const topped = (sole, H, c = 2) => { const a = sole[0][0], b = sole.at(-1)[0]; return [...sole.map(([z, y]) => [y, z]), [H - c, b], [H, b - c], [H, a + c], [H - c, a]]; };
const glide = (names, d) => [{ move: [[names, [d, 0, 0]]] }];
M['bian-bao'] = () => { const H = 62, line = flat(-12, 12), s = slim({ H, line, c: [-12, 12], m: [-4.5, 4.5], wedge: true, wood: 'mahogany', eye: 1.05 }), all = 'body iron';
  return flip({ slide: 'take apart', view: [.72, .3], pieces: { body: P(D(block(topped(line, H), -155, 105, H), s.cut), 'mahogany'), ...s.pc, work: P(prismX([[-26, -11.95], [-.05, -11.95], [-.05, 12.2], [14, 12.2], [14, 46], [-26, 46]].map(([y, z]) => [y, -z]), -175, 145), 'soft') }, steps: [['wedge', s.dir(85)], { move: [['body iron wedge', [0, 75, 0]]], share: .7 }, ['iron', s.dir(-86)]] }); };
M['xian-bao'] = () => { const H = 50, sole = [[-13, -10], [-9, -10], [-9, -9], ...arcZ(-1, -9, 8, 180, 90, 9).slice(1), [-1, 0], [13, 0]];
  const s = slim({ H, line: sole, c: [-9, 4], m: [-5, 3], wedge: true, zo: 20, wood: 'mahogany', eye: .85, sT: 32 }); return flip({ slide: 'take apart', view: [.9, .28], pieces: { body: P(D(block(topped(sole, H), -105, 75, H), D(s.cut, box(-400, 400, -50, 400, -40, -9.2))), 'mahogany'), ...s.pc, work: under([[-8.95, -10], [-8.95, -9], ...sole.slice(3), [24, 0]], -125, 110, 16, 'soft') },
    steps: [['wedge', s.dir(75)], { move: [['body iron wedge', [0, 78, 0]]], share: .7 }, ['iron', s.dir(-78)]] }); };
// Shakuri: the whole plane goes down into the groove
const grooved = (z0, z1, w0, w1, deep, x0, x1, depth) => prismX([[-depth, w0], [deep, w0], [deep, z0], [0, z0], [0, z1], [deep, z1], [deep, w1], [-depth, w1]], x0, x1);
M['shakuri-ganna'] = () => { const H = 52, line = flat(-9, 9), s = slim({ H, line, c: [-9, 9], m: [-4, 4], eye: .9 });
  return flip({ slide: 'plane the groove', view: [.72, .42], pieces: { body: P(D(block(topped(line, H), -115, 125, H), s.cut), 'whiteoak'), ...s.pc, work: P(grooved(-9.3, 9.3, -36, 36, 12, -170, 190, 22).translate([0, -.05, 0]), 'soft') }, steps: glide('body iron', 62) }); };
M['wakitori-ganna'] = () => { const H = 44, q = 15, turnIn = m => m.rotate([0, -q, 0]).translate([0, 0, 6]), band = (d, z0, z1) => turnIn(prismZ([[0, -.1 - d], [0, 12 + d], [-46, 62 + d], [-60, 62], [-12, -.1 - d]], z0, z1)); // the iron lies along the side; its edge stands upright at the front
  const slab = I(prismZ([[0, 0], [0, 12], [-44, 60], [-57, 60], [-9, 0]], -2.4, 0).rotate([0, -q, 0]).translate([0, 0, 6.02]), box(-200, 200, 0, 99, -20, 6.02));
  const body = D(block(topped(flat(-6, 6), H), -75, 95, H, 5), band(.1, -2.45, 3), prismZ([[-.5, -1], [5, -1], [13, 8], [11, 15], [2, 19], [-6, 19]], 2.6, 9));
  return flip({ slide: 'plane the wall', view: [.72, .5], pieces: { body: P(body, 'whiteoak'), iron: P(slab, 'steel'), work: P(grooved(-13, 6.1, -38, 32, 15, -125, 165, 20).translate([0, -.05, 0]), 'soft') }, steps: [...glide('body iron', 65), ['body iron', [0, 34, 0]]] }); };
// Grooving plane with a fence on two bolts
M['kikai-shakuri-ganna'] = () => { const H = 46, g = 6, d = 9, sole = [[-g / 2, 0], [g / 2, 0]], s = slim({ H, line: sole, c: [-g / 2, g / 2], m: [-g / 2, g / 2], zo: 30, eye: .95, L: 88 }), sec = [[0, -g / 2], [0, g / 2], [d, g / 2], [d, 14], [H - 2, 14], [H, 12], [H, -12], [H - 2, -14], [d, -14], [d, -g / 2]];
  const bolts = [-82, 78], z1 = 28, fence = D(cbox(-112, 112, -9, 34, z1, z1 + 13, 1.5), ...bolts.map(x => cylZ(3.6, 0, 99, x, 26, 24))), body = D(block(sec, -112, 112, H, 5), s.cut, ...bolts.map(x => cylZ(3.3, -50, 50, x, 26, 24)));
  const pc = { body: P(body, 'whiteoak'), ...s.pc, fence: P(fence, 'whiteoak') }; bolts.forEach((x, i) => { pc['bolt' + i] = P(along(U(thread(3.2, 72, 1.6, 18), knurled(6.5, 4).translate([0, -4, 0])), [x, 26, -14.02], [0, 0, 1]), 'steel'); [z1 - 5.05, z1 + 13.05].forEach((z, j) => pc['nut' + i + j] = P(D(along(knurled(8, 5, 22), [x, 26, z], [0, 0, 1]), cylZ(3.3, 0, 99, x, 26, 24)), 'brass')); });
  pc.work = P(prismX([[-22, -48], [d - .05, -48], [d - .05, -g / 2 - .1], [-.05, -g / 2 - .1], [-.05, g / 2 + .1], [d - .05, g / 2 + .1], [d - .05, z1 - .1], [-22, z1 - .1]], -165, 190), 'soft');
  return flip({ slide: 'plane the groove', view: [.72, .42], pieces: pc, steps: glide(Object.keys(pc).filter(k => k !== 'work').join(' '), 72) }); };
// Two fences make a V that sits on the corner; the little plane rests between them
M['kakumentori-ganna'] = () => { const o = { W: 43, H: 28, bw: 30, x0: -48, x1: 52, L: 74, ti: 3, front: 18, ab: 4 }, k = kstack(o), w = 5, F = s => prismX([[-.15, w + .3], [-.15, 21.8], [20, 21.8], [22, 23.8], [22, 36], [20, 38], [-30, 38], [-31.9, 37]].map(([y, z]) => [y, z * s]), -72, 76), xs = [-60, 64];
  const body = D(shaped(flat(-21.5, 21.5), o.x0, o.x1, 28, 2), k.cut), pc = { body: P(body, 'whiteoak'), ...k.pc }, holes = xs.map(x => cylZ(3.3, -60, 60, x, 11, 24)); pc.left = P(D(F(1), ...holes), 'whiteoak'); pc.right = P(D(F(-1), ...holes), 'whiteoak');
  xs.forEach((x, i) => { pc['bolt' + i] = P(along(thread(3, 100, 1.6, 18), [x, 11, -50], [0, 0, 1]), 'steel'); [1, -1].forEach((s, j) => pc['nut' + i + j] = P(D(along(knurled(7.5, 6, 22), [x, 11, s * 38.05], [0, 0, s]), cylZ(3.25, -99, 99, x, 11, 24)), 'brass')); });
  pc.work = P(prismX([[-.1, -w], [-.1, w], [-34, w + 33.9], [-34 - 34, 5], [-34 - 34, -5], [-34, -w - 33.9]], -130, 130), 'soft');
  return flip({ slide: 'take apart', view: [.85, .38], pieces: pc, steps: [...k.steps, ['body back steel', [0, 42, 0]]] }); };

// The old spear plane: a leaf blade bent upward, its tang in a long round handle
M['yari-ganna'] = () => { const C = spline([[0, 0], [22, 1.5], [55, 8], [85, 18], [112, 32]], 5), n = C.length - 1, w = t => t < .12 ? 4.2 + (t / .12) * 2 : t < .5 ? 6.2 + 5.3 * sin((t - .12) / .38 * PI / 2) : 11.5 * Math.pow(max(0, 1 - (t - .5) / .5), .62);
  const ring = (x, y, ang, w, h) => [[-w, 0], [-w * .3, h * .8], [0, h], [w * .3, h * .8], [w, 0], [w * .4, -h * .45], [0, -h * .55], [-w * .4, -h * .45]].map(([z, b]) => [x - b * sin(ang), y + b * cos(ang), z]);
  const rs = C.map((p, i) => { const a = C[max(0, i - 1)], b = C[min(n, i + 1)], t = i / n; return ring(p[0], p[1], Math.atan2(b[1] - a[1], b[0] - a[0]), max(.35, w(t)), i === n ? .4 : 2.6 - 1.2 * t); });
  const blade = loft([ring(-108, 0, 0, 1.4, 1.2), ring(-30, 0, 0, 3, 2.4), ring(-6, 0, 0, 4, 3), ...rs]);
  const prof = spline([[0, 8.6], [0, 8.6], [-30, 9.6], [-90, 11.5], [-200, 12.6], [-330, 12.8], [-420, 12.4], [-436, 10.5], [-440, 6]], 4), hand = loft(prof.map(([x, r]) => oval(r, r * .86, 24).map(([a, b]) => [x - 14, b, a])));
  const hole = loft([ring(-109, 0, 0, 1.75, 1.6), ring(-30, 0, 0, 3.4, 2.85), ring(-6, 0, 0, 4.4, 3.4)]), band = D(rod([-26, 0, 0], [-14.02, 0, 0], 10.4, 28, 9.7), hull([-28, -12].flatMap(x => oval(9.15, 9.15 * .9, 24).map(([a, b]) => [x, b, a]))));
  const h = D(hand, hole, D(box(-26.05, 0, -20, 20, -20, 20), hull([-28, -12].flatMap(x => oval(9.05, 9.05 * .9, 24).map(([a, b]) => [x, b, a])))));
  return flip({ slide: 'pull the blade out', view: [.55, .62], pieces: { handle: P(h, 'ash'), ring: P(band, 'iron'), blade: P(blade, 'steel') }, steps: [['blade', [122, 0, 0]], ['ring', [48, 0, 0]]] }); };
// Chinese and Korean push planes: a handle crosses the body behind the iron
const wings = (x, y, L, r, H) => along(turn(spline([[.5, -L / 2], [r * .62, -L / 2 + 1], [r * .8, -L / 2 + 6], [r, -L * .36], [r * 1.04, -L * .22], [r * .95, -L * .1], [r * .95, 0], [r * .95, L * .1], [r * 1.04, L * .22], [r, L * .36], [r * .8, L / 2 - 6], [r * .62, L / 2 - 1], [.5, L / 2]], 3), 28), [x, y, 0], [0, 0, 1]);
M['tui-bao'] = () => { const H = 48, W = 62, s = stack({ iw: 46, H, cap: true, front: 24, wood: 'mahogany', Li: 118, Lw: 98 }), hx = -104, r = 12.5, bar = wings(hx, H + 1, 270, r), notch = U(along(cylY(r + .15, -40, 40, 40), [hx, H + 1, 0], [0, 0, 1]), box(hx - r - .15, hx + r + .15, H + 1, H + 30, -40, 40));
  return flip({ slide: 'take apart', view: [.62, .42], pieces: { body: P(D(eased(-190, 150, 0, H, W, 3), s.cut, notch), 'mahogany'), ...s.pc, bar: P(D(bar, box(-300, 0, H + 1 + r - .8, 99, -30, 30)), 'mahogany', 'z') }, steps: take(s, '', .92) }); };
M['daepae'] = () => { const o = { W: 66, H: 52, bw: 50, x0: -150, x1: 125, A: 43, L: 122, ti: 4 }, k = kstack(o), hx = -100, y = 34, r = 11.5, bar = along(turn(spline([[r * .7, -125], [r * .9, -120], [r, -90], [r, -90], [r, 0], [r, 90], [r, 90], [r * .9, 120], [r * .7, 125]], 3), 28), [hx, y, 0], [0, 0, 1]);
  return flip({ slide: 'take apart', view: [.62, .42], pieces: { body: P(D(shaped(flat(-33, 33), -150, 125, 52, 2.5), k.cut, along(cylY(r + .16, -60, 60, 40), [hx, y, 0], [0, 0, 1])), 'oak'), ...k.pc, bar: P(bar, 'ash', 'z') }, steps: [...k.steps, ['bar', [0, 0, 175]]] }); };
M['bae-daepae'] = () => { const X0 = -88, X1 = 82, H = 42, y = (x, z) => x * x / 300 + z * z / 120, f = x => 25 - 8 * Math.abs((x + 3) / 85) ** 2.2, X = Array.from({ length: 23 }, (_, i) => X0 + (X1 - X0) * i / 22);
  const solid = loft(X.map(x => { const w = f(x); return [...Array.from({ length: 15 }, (_, i) => { const z = -w + 2 * w * i / 14; return [x, y(x, z), z]; }), [x, H - 3, w], [x, H, w - 3], [x, H, 3 - w], [x, H - 3, -w]]; })), line = Array.from({ length: 15 }, (_, i) => { const z = -21 + 3 * i; return [z, z * z / 120]; }), o = { W: 50, H, bw: 36, line, x0: X0, x1: X1, A: 43, L: 100, yT: 7 }, m = dai({ ...o, wood: 'oak', view: [.5, .3] }, solid);
  m.pieces.work = P(D(prismZ([[-105, -26], [105, -26], [105, 30], [-105, 30]], -38, 38), ball(1, 0, 0, 0, 96).scale([165, 118, 92]).translate([0, 117.85, 0])), 'soft'); m.steps.push(['body back steel', [0, 45, 0]]); return flip(m); };

// Sliding dovetail, the plane for the tongue: the side of the body leans over the slope, the fence runs on the board
M['ari-shakuri-ganna'] = () => { const H = 50, zs = y => 7.1 + y * .2, s = slim({ H, line: flat(7, 15), c: [7, 14.9], m: [12, 19], zo: 60, eye: .95 }), lean = prismX([[-9, zs(-9)], [13, zs(13)], [200, zs(13)], [200, 60], [-9, 60]], -200, 200), xs = [-70, 66];
  const sec = [[0, zs(0)], [13, zs(13)], [H - 2, zs(13)], [H, zs(13) + 2], [H, 32], [H - 2, 34], [0, 34]], fence = U(box(-105, 105, -26, -.06, 15.15, 34.1), cbox(-105, 105, -26, 38, 34.1, 43, 1.2)), pc = {};
  pc.body = P(D(block(sec, -110, 110, H, 5), s.cut, ...xs.map(x => cylZ(3.3, 22, 60, x, 20, 24))), 'whiteoak'); pc.iron = P(I(s.pc.iron.solid, lean), 'steel'); pc.fence = P(D(fence, box(-22, 26, 4, 60, 34, 60), ...xs.map(x => cylZ(3.4, 30, 60, x, 20, 24))), 'whiteoak');
  xs.forEach((x, i) => { pc['bolt' + i] = P(along(U(thread(3.1, 21, 1.6, 18), knurled(8, 6, 22).translate([0, 20, 0])).rotate([180, 0, 0]).translate([0, 20, 0]).rotate([180, 0, 0]).translate([0, 20, 0]), [x, 20, 23.1], [0, 0, 1]), 'brass'); });
  pc.work = P(prismX([[-60, -15], [-.05, -15], [-.05, -7], [12, -9.4], [12, 9.4], [-.05, 7], [-.05, 15], [-60, 15]], -165, 175), 'soft');
  return flip({ slide: 'plane the tongue', view: [.85, .3], pieces: pc, steps: glide(Object.keys(pc).filter(k => k !== 'work').join(' '), 60) }); };

/* ---------- metal planes ---------- */
// No. 144: a flat casting; the cutter lies in a slanting groove in its side
M['corner-rounding-plane'] = () => { const r = 10, sole = [[-14, -17], [-r, -17], ...arcZ(0, -r, r, 180, 90, 12), [9, 0]], A = 50, ti = 3, { S, dir } = bed(A, ti), H = 46, el = (x, y, a, b) => cylZ(1, -50, 50, 0, 0, 40).scale([a, b, 1]).translate([x, y, 0]);
  const side = pillow(spline([[-100, -17], [-100, -17], [84, -17], [84, -17], [90, -6], [88, 22], [70, 34], [40, 35], [10, 43], [-24, H + 4], [-52, H + 4], [-74, 37], [-98, 32], [-105, 14], [-104, -6]], 5, true), 23, 2.2, { k: 2 }).translate([0, 0, -2.5]), core = I(side, prismX([...sole.map(([z, y]) => [y, z]), [90, 9], [90, -14]], -200, 200));
  const boss = I(prismZ([S(18, -9), S(18, ti + 9), S(57, ti + 9), S(57, -9)], 8.9, 12), box(-200, 200, 0, 200, -20, 20)), groove = prismZ([S(-40, 0), S(-40, ti + .1), S(140, ti + .1), S(140, 0)], -r - .1, 50), chip = prismZ([S(-40, ti), S(5, ti + 1), S(26, ti + 11), S(20, ti + 20), [30, 9], [12, -1], [6, -30]], -r - .1, 50);
  const body = D(U(core, boss), groove, D(chip, prismZ([S(-60, -40), S(-60, 0), S(200, 0), S(200, -40)], -99, 99)), el(52, 13, 21, 10), el(-66, 12, 25, 11), along(cylY(2.7, 0, 20, 20), [...S(38, ti + 4.4), 0], [0, 0, 1]));
  const cutter = I(prismZ([S(-30, 0), S(80, 0), S(80, ti), S(-30, ti)], -r, 11.9), above(sole, A)), screw = along(U(cylY(2.5, -10, .1, 20), slotHead(7, 3)), [...S(38, ti + 4.4), 12.05], [0, 0, 1]);
  return flip({ slide: 'take apart', view: [.8, .26], pieces: { body: P(body, 'black'), cutter: P(cutter, 'steel'), screw: P(screw, 'steel'), work: under([...sole.slice(1, -1), [24, 0]].map(([z, y]) => [z === -r ? z + .05 : z, y]), -135, 130, 12) }, steps: [['screw', [0, 0, 32]], ['cutter', dir(75)], ['body cutter', [0, 45, 0]]] }); };
// Violin maker's plane, small enough for two fingers
M['finger-plane'] = () => { const X0 = -21, X1 = 23, y = (x, z) => x * x / 110 + z * z / 60, f = x => 8.6 - 2.6 * Math.abs((x - 1) / 22) ** 2.4, top = x => 7.2 + 9.8 * Math.exp(-(((x + 5) / 8.2) ** 4)), X = Array.from({ length: 33 }, (_, i) => X0 + (X1 - X0) * i / 32), A = 45, ti = 1.6, { S, dir, out } = bed(A, ti);
  const solid = loft(X.map(x => { const w = f(x), h = top(x); return [...Array.from({ length: 11 }, (_, i) => { const z = -w + 2 * w * i / 10; return [x, y(x, z), z]; }), [x, h - .8, w], [x, h, w - .8], [x, h, .8 - w], [x, h - .8, -w]]; }));
  const pocket = prismZ([S(-9, 0), S(-9, ti + .7), S(3, ti + .7), [4, 4.2], [13, 4.2], [14.5, 5], [14.5, 60], S(60, 0)], -6, 6), pn = [...S(15.5, ti + 3.6), 0], line = Array.from({ length: 13 }, (_, i) => [i - 6, (i - 6) ** 2 / 60]);
  const iron = I(D(prismZ([S(-9, 0), S(33, 0), S(33, ti), S(-9, ti)], -5.8, 5.8), prismZ([S(34, -1), S(34, 3), S(30, 3), S(30, -1)], 4.2, 9), prismZ([S(34, -1), S(34, 3), S(30, 3), S(30, -1)], -9, -4.2)), above(line, A));
  const g = s => ti + 2.1 + (s - 15.5) * .1, wedge = prismZ([S(3.5, ti + .02), ...spline([S(3.8, ti + .5), S(8, g(8) - .1), S(15.5, g(15.5)), S(22, g(22))], 3), S(28, g(28)), S(30.5, g(30) - 1.2), S(30.5, ti + .02)], -5.7, 5.7);
  return flip({ slide: 'take apart', view: [.65, .45], pieces: { body: P(D(solid, pocket, cylZ(1.55, -7.6, 7.6, pn[0], pn[1], 24)), 'brass'), iron: P(iron, 'steel'), wedge: P(wedge, 'rosewood', 'y'), pin: P(cylZ(1.5, -7.5, 7.5, pn[0], pn[1], 20), 'steel') }, steps: [['wedge', dir(36)], ['iron', dir(24)]] }); };
// No. 57: a right angle whose corner always lies on the half circle
M['core-box-plane'] = () => { const Rr = 50, A = 50, ti = 3, { S } = bed(A, ti), w1 = 54, t = 8, wing = (a, b, x0, x1) => s => prismX([[a, a * s], [b, b * s], [b + t, b * s], [a + t, a * s]], x0, x1);
  const V1 = prismX([[0, 0], [w1, w1], [w1 + t, w1], [22, 14], [22, -14], [w1 + t, -w1], [w1, -w1]], -125, 115), XR = [-57, 80], ext = s => D(U(wing(w1 + .05, 92, -105, 95)(s), ...XR.map(x => prismZ([[x - 7, 85.5], [x + 7, 85.5], [x + 7, 93], [x + 4, 97], [x - 4, 97], [x - 7, 93]], s * 80 - 5, s * 80 + 5))), ...XR.map(x => cylZ(3.65, -200, 200, x, 90, 20)));
  const slot = U(prismZ([S(-40, 0), S(-40, ti + 2), S(8, ti + 3), S(24, ti + 16), S(60, ti + 26), S(200, ti + 26), S(200, 0)], -9.2, 9.2)), line = [[-9, 9], [0, 0], [9, 9]], iron = I(prismZ([S(-40, 0), S(92, 0), S(92, ti), S(-40, ti)], -9, 9), above(line, A));
  const cap = U(prismZ([S(20, ti + .03), ...spline([S(20, ti + 1.5), S(30, ti + 4.5), S(50, ti + 5), S(66, ti + 6)], 3), S(66, ti + .03)], -8.4, 8.4)), screw = along(U(turn([[2.6, 0], [2.6, 8]], 18), knurled(7, 5, 20).translate([0, 8, 0])), [...S(56, ti + 5.35), 0], [sin(rad(A)), cos(rad(A)), 0]);
  const pc = { body: P(D(V1, slot), 'iron'), iron: P(iron, 'steel'), cap: P(cap, 'black'), screw: P(screw, 'brass'), left: P(ext(1), 'iron'), right: P(ext(-1), 'iron'), tote: P(toteX(.92, 22).translate([-92, 22.02, 0]), 'rosewood', 'y') };
  XR.forEach((x, i) => { pc['rod' + i] = P(U(rod([x, 90, -85], [x, 90, 85], 3.5, 16), along(prismY(circle(6.5, 6), -20, 20), [x, 90, 0], [0, 0, 1])), 'steel'); });
  const all = Object.keys(pc).join(' '), n = 28; pc.work = P(prismX([[-22, -78], [Rr, -78], ...arcZ(0, Rr, Rr + .42, 180, 360, 44).map(([z, y]) => [y, z]), [Rr, 78], [-22, 78]].map(([y, z]) => [y - .1, z]), -160, 155), 'soft');
  const at = ps => ({ deg: -ps / 2, d: [0, Rr - Rr * cos(rad(ps)) + .3 * min(1, Math.abs(ps) / 15), Rr * sin(rad(ps))] });
  return flip({ slide: 'follow the half circle', view: [1.0, .22], pieces: pc, steps: [{ path: [[all, [0, 0, 0], [1, 0, 0], u => at(58 * sin(1.5 * PI * u))]] }] }); };

// No. 113: a thin steel sole that two geared arms bend to the curve
M['circular-plane'] = () => { const Q = 230, A = 45, ti = 2.2, { S, dir, out } = bed(A, ti), pt = (a, h = 0) => [(Q - h) * sin(a), Q - (Q - h) * cos(a)], as = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), E0 = -.565, E1 = .565;
  const sole = D(prismZ([...as(E0, E1, 40).map(a => pt(a)), ...as(E1, E0, 40).map(a => pt(a, 1.6))], -28.5, 28.5), prismZ([[-5.4, -3], [2.5, -3], [2.5, 8], [-5.4, 8]], -23, 23));
  const cheek = spline([[-46, 12], [-46, 12], [-84, 32], [-104, 48], [-108, 62], [-96, 72], [-80, 66], [-66, 52], [-46, 56], [-22, 62], [4, 60], [26, 46], [44, 42], [58, 47], [82, 48], [82, 48], [82, 37], [82, 37], [60, 34], [42, 22], [34, 10], [34, 10]], 4);
  const foot = prismZ([...as(-.15, .115, 12).map(a => pt(a, 1.85)), [30, 11], [-42, 11]], -21, 21), plate2 = s => pillow(cheek, 5, 1.6, { k: 2 }).translate([0, 0, s * 25.4]), frog = prismZ([S(9, 0), S(66, 0), S(66, -8), S(26, -13)], -23.2, 23.2), nose = box(60, 82, 37.5, 47.5, -24, 24), bar = rod([-92, 60, -26], [-92, 60, 26], 9, 24);
  const thr = prismZ([S(-20, 0), S(-20, ti + 2), S(6, ti + 3), [14, 16], [22, 60], S(100, 0)], -22.85, 22.85), px = 26, py = 27, pr = [px, -px];
  let body = U(D(foot, box(-50, 40, 9.9, 20, -30, 30)), D(prismZ([[-42, 5], [30, 5], [30, 13], [-42, 13]], -23.2, 23.2), box(-60, 60, -5, 9.8, -40, 40)), plate2(1), plate2(-1), frog, nose, bar);
  body = D(body, thr, ...pr.map(x => cylZ(4.15, 20, 40, x, py, 28)), cylY(4.3, 20, 60, 28).translate([72, 0, 0]));
  // arms outside the near cheek, with toothed ends that mesh between the two pivots
  const gear = (x, sgn) => { const n = 24, r = px, P = []; for (let i = 0; i < n; i++) { const o = sgn > 0 ? .5 : 0, a = i => 2 * PI * (i + o) / n; for (const [u, q] of [[-.27, -2], [-.13, 1.7], [.13, 1.7], [.27, -2]]) P.push([x + (r + q) * cos(a(i + u)), py + (r + q) * sin(a(i + u))]); } return P; };
  const z0 = 28.1, z1 = 33, endA = .5, arm = s => { const [ex, ey] = pt(s * endA, 1.9), c = s * px, sector = I(prismZ(gear(c, s), z0, z1), prismZ([[c, py], [c - s * 60, py + 34], [c - s * 60, py - 34]], z0 - 1, z1 + 1)), L = spline([[c - s * 4, py + 10], [c + s * 14, py + 9], [c + s * 46, py + 9], [ex - s * 2, ey + 15], [ex + s * 7, ey + 9], [ex + s * 5, ey + 5], [ex - s * 8, ey + 5], [c + s * 40, py - 4], [c + s * 12, py - 10], [c - s * 4, py - 10]], 4, true);
    return D(U(sector, prismZ(circle(10.5, 32, c, py), z0, z1), prismZ(L, z0, z1)), cylZ(4.15, 0, 60, c, py, 28)); };
  const lug = s => { const [ex, ey] = pt(s * endA, 1.9), t = s * endA * 180 / PI; return U(box(-9, 9, 0, 6, -24, 28.05), D(box(-5, 5, 0, 13, 22, 28.05))).rotate([0, 0, t]).translate([ex, ey, 0]); };
  const pc = { body: P(body, 'black'), sole: P(sole, 'steel'), front: P(arm(1), 'iron'), rear: P(arm(-1), 'iron'), lug1: P(D(lug(1), arm(1)), 'iron'), lug2: P(D(lug(-1), arm(-1)), 'iron') };
  pr.forEach((x, i) => pc['pin' + i] = P(U(cylZ(4, 22.9, z1 + .1, x, py, 28), along(slotHead(7, 2.4), [x, py, z1 + .05], [0, 0, 1])), 'steel'));
  pc.wheel = P(U(turn([[4.1, 30], [4.1, 48]], 28), turn(spline([[7, 47.6], [7, 47.6], [7, 54], [17, 58], [19, 62], [17, 66], [8, 69], [2, 70]], 3), 36)).translate([72, 0, 0]), 'brass');
  const line = flat(-22, 22), iron = I(prismZ([S(-20, 0), S(112, 0), S(112, ti), S(-20, ti)], -22, 22), above(line, A)), cap = prismZ([S(1.6, ti + .02), ...spline([S(1.6, ti + .2), S(5, ti + 2), S(12, ti + 3), S(22, ti + 2.4)], 4), S(92, ti + 2.4), S(92, ti + .02)], -22, 22), lc = D(pillow([[14, -19], [52, -19], [78, -11], [90, -10], [94, 0], [90, 10], [78, 11], [52, 19], [14, 19]], 5, 1.8, { k: 2 }));
  const a = rad(A), [ox, oy] = S(0, 0), lay = lc.transform([-cos(a), sin(a), 0, 0, 0, 0, 1, 0, sin(a), cos(a), 0, 0, ox + sin(a) * (ti + 5.6), oy + cos(a) * (ti + 5.6), 0, 1]), scr = along(U(cylY(2.6, 0, 6, 16), slotHead(5.5, 3, { dome: 1 }).translate([0, 5.6, 0])), [...S(46, ti + 2.5), 0], out(1));
  pc.iron = P(iron, 'steel'); pc.cap = P(cap, 'steel'); pc.lcap = P(D(lay, along(cylY(2.7, -20, 30, 20), [...S(46, 0), 0], out(1))), 'bright'); pc.screw = P(D(scr, lay.translate([0, 0, 0]).intersect(along(cylY(20, -5, 5.4, 20), [...S(46, ti + 2.5), 0], out(1))).subtract(along(cylY(2.7, -20, 30, 20), [...S(46, 0), 0], out(1)))), 'steel');
  return flip({ slide: 'take apart', view: [.5, .24], pieces: pc, steps: [['screw lcap', dir(150)], ['cap', dir(112)], ['iron', dir(72)]] }); };
// Spill plane: the slanting iron rolls the shaving, and it leaves through the hole in the side
M['spill-plane'] = () => { const H = 64, k = 1.05, sh = m => m.transform([1, 0, 0, 0, 0, 1, 0, 0, -k, 0, 1, 0, 0, 0, 0, 1]), w = 19, s = slim({ H, line: flat(-w / 2, w / 2), c: [-w / 2, w / 2], m: [-w / 2, w / 2], wedge: true, wood: 'beech', eye: .5, zo: w / 2, sT: 30 });
  const sec = [[-14, -26], [-14, -w / 2 - .1], [0, -w / 2 - .1], [0, 16], [H - 2, 16], [H, 14], [H, -24], [H - 2, -26]], p0 = [2, 6.4, -6], ax = [.36, .34, .87], q = (t, d = 0) => p0.map((v, i) => v + ax[i] * t);
  const cone = rod(q(-3), q(48), 5.2, 36, 15), curl = []; for (let i = 0; i <= 46; i++) { const a = i / 46 * 4.4 * PI, r = 4.3 - i * .062; curl.push([r * cos(a), r * sin(a)]); } const inner = curl.map(([x, y]) => { const r = hypot(x, y); return [x * (r - .42) / r, y * (r - .42) / r]; }).reverse();
  const spill = along(prismY([...curl, ...inner], 4, 118), p0, ax), body = D(block(sec, -120, 95, H), sh(s.cut), cone);
  const pc = { body: P(body, 'beech'), iron: P(D(sh(s.pc.iron.solid), rod(q(-3), q(48), 5.3, 36, 15.1)), 'steel'), wedge: P(D(sh(s.pc.wedge.solid), rod(q(-3), q(48), 5.3, 36, 15.1)), 'beech', 'y'), spill: P(spill, 'soft', 'z') };
  pc.work = P(prismX([[-38, -w / 2], [-.05, -w / 2], [-.05, w / 2], [-38, w / 2]], -190, 160), 'ash');
  return flip({ slide: 'take apart', view: [.75, .36], loose: ['spill'], pieces: pc, steps: [['spill', ax.map(v => v * 60)], ['wedge', s.dir(92)], ['iron', s.dir(60)], ['body wedge iron spill', [0, 40, 0]]] }); };

/* ---------- coopers' planes ----------
   A cut-off barrel, its axis on y, the ends of the staves at y = 0. ph is an angle in degrees round the barrel; 0 is the far side. */
const Rin = 250, ringAt = (r, ph, y) => [r * sin(rad(ph)), y, -r * cos(rad(ph))];
const ringPart = (prof, a, b, n) => loft(Array.from({ length: n + 1 }, (_, i) => prof.map(([r, y]) => ringAt(r, a + (b - a) * i / n, y)))); // profile [[r, y]...] carried round from a to b
const barrel = (a, b, n, prof, low) => { const st = [[], []], d = (b - a) / n; for (let i = 0; i < n; i++) st[i % 2].push(ringPart(prof, a + i * d + .04, a + (i + 1) * d - .04, 5)); const pc = { stavesA: { ...P(U(...st[0]), 'whiteoak', 'y'), many: true }, stavesB: { ...P(U(...st[1]), 'whiteoak', 'y'), many: true } };
  const full = b - a >= 360, hp = [[Rin + 23.55, low + 22], [Rin + 25.8, low + 22], [Rin + 25.05, low + 50], [Rin + 22.8, low + 50]]; pc.hoop = P(full ? D(ringPart(hp, 0, 359.99, n * 5)) : ringPart(hp, a, b, n * 5), 'iron'); return pc; };
const staveProf = (low, inner = []) => [[Rin + 6, -.05], ...inner, [Rin + 3, low], [Rin + 24, low], [Rin + 20, -.05]];
const halfMoon = (a, r1, r0) => { const o = []; for (let i = 0; i <= 24; i++) { const p = -a + 2 * a * i / 24; o.push([r1 * sin(rad(p)), -r1 * cos(rad(p))]); } const xe = o.at(-1)[0]; const ze = o.at(-1)[1]; return [...o, ...spline([[xe, ze], [xe, ze], [xe * .93, ze + 22], [xe * .55, -r0 - 6], [0, -r0 + 4], [-xe * .55, -r0 - 6], [-xe * .93, ze + 22], [-xe, ze], [-xe, ze]], 5).slice(1, -1)]; };
const round = (m, deg) => m.rotate([0, -deg, 0]), roundAll = (pc, names, deg) => { for (const n of names) pc[n].solid = round(pc[n].solid, deg); };
const howel = [[Rin + 6, -10], [Rin + .3, -17], ...Array.from({ length: 9 }, (_, i) => { const y = -17 - 42 * i / 8, u = (y + 38) / 21; return [Rin + .3 + 4 * (1 - u * u), y]; }), [Rin + .3, -60]];
M['sun-plane'] = () => { const H = 58, s = stack({ iw: 44, H, front: 22, ab: 5 }), Rm = 264, body = D(I(ringPart([[Rm - 32, 0], [Rm + 32, 0], [Rm + 32, H - 3], [Rm + 29, H], [Rm - 29, H], [Rm - 32, H - 3]], -36, 36, 30)), s.cut.translate([0, 0, -Rm])), pc = { body: P(body, 'beech') }; for (const [k, p] of Object.entries(s.pc)) pc[k] = { ...p, solid: p.solid.translate([0, 0, -Rm]) };
  const low = -150; Object.assign(pc, barrel(0, 360, 20, staveProf(low), low)); roundAll(pc, ['body', 'iron', 'wedge'], -150); // it starts at the near side
  return { slide: 'work round the rim', view: [-.35, .62], pieces: pc, steps: [{ turn: [['body iron wedge', [0, 0, 0], [0, 1, 0], -220]] }] }; };
const inRim = (o, names) => ({ slide: 'work round the rim', view: o.view || [0, .3], pieces: o.pc, steps: [{ turn: [[names, [0, 0, 0], [0, 1, 0], -64]] }] });
M['chiv'] = () => { const yc = -38, R1 = Rin + 3.9, line = Array.from({ length: 13 }, (_, i) => { const z = -21 + 3.5 * i; return [z, 4 * (z / 21) ** 2]; }), s = stack({ iw: 34, H: 62, line, front: 22, ab: 4, A: 48, Li: 128, Lw: 112 });
  const T = m => m.transform([1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, yc, -R1, 1]); // sole toward the staves
  const block2 = I(ringPart([...line.map(([z, y]) => [R1 - y - .25, yc - z]), [Rin - 70, yc - 21], [Rin - 70, yc + 21]].map(p => p), -24, 24, 24), box(-101, 101, -200, 200, -400, -R1 + 62)), pc = {};
  pc.body = P(D(block2, T(s.cut)), 'beech'); pc.iron = P(T(s.pc.iron.solid).translate([0, 0, .3]), 'steel'); pc.wedge = P(T(s.pc.wedge.solid).translate([0, 0, .3]), 'beech', 'y');
  pc.body.solid = D(pc.body.solid, pc.iron.solid, pc.wedge.solid);
  pc.fence = P(pillow(halfMoon(33, Rin + 42, 172).map(([x, z]) => [x, -z]), 20, 3, { k: 2 }).rotate([-90, 0, 0]).translate([0, 10.02, 0]), 'beech');
  pc.neck = P(prismY(roundRect(-60, 60, -R1 + 24, -R1 + 58, 4), yc + 21.02, -.02), 'beech');
  Object.assign(pc, barrel(-98, 98, 11, staveProf(-150, howel), -150)); const n = ['body', 'iron', 'wedge', 'fence', 'neck']; roundAll(pc, n, -32); return inRim({ pc }, n.join(' ')); };
M['croze'] = () => { const y0 = -44, groove = [[Rin + 2, y0 + 2.6], [Rin + 7, y0 + 2.6], [Rin + 7, y0 - 2.6], [Rin + 2, y0 - 2.6]], za = -Rin + 12, zb = za + 40, pc = {}, n = 13, P0 = []; for (let i = 0; i < n; i++) for (const [u, r] of [[0, Rin + 1], [.5, Rin + 6.4]]) { const a = -11 + 22 * (i + u) / n; P0.push([r * sin(rad(a)), -r * cos(rad(a))]); }
  P0.push([(Rin + 1) * sin(rad(11)), -(Rin + 1) * cos(rad(11))]); const cutter = prismY([...P0, [46, za + 20], [-46, za + 20]], y0 - 1.6, y0 + 1.6);
  const post = D(U(cbox(-26, 26, -66, 62, za, zb, 2.5)), box(-99, 99, y0 - 1.7, y0 + 1.7, za - 5, za + 20.1), prismX([[-.1, zb - 9], [36, zb - 12], [36, zb + 5], [-.1, zb + 5]].map(([y, z]) => [y, z]), -8, 8));
  const hole = box(-26.1, 26.1, -5, 40, za - .1, zb + 7.2), f = pillow(halfMoon(33, Rin + 42, 165).map(([x, z]) => [x, -z]), 24, 3.5, { k: 2 }).rotate([-90, 0, 0]).translate([0, 12.02, 0]);
  pc.fence = P(D(f, hole), 'beech'); pc.post = P(post, 'beech', 'y'); pc.cutter = P(cutter, 'steel'); pc.wedge = P(prismX([[-4, zb - 8.8], [35.9, zb - 11.8], [46, zb - 11.8], [46, zb + 7.1], [-4, zb + 7.1]].map(([y, z]) => [y, y < 0 ? z + .1 : z]), -7.9, 7.9).subtract(box(-9, 9, -9, .1, -999, 999)).subtract(box(-9, 9, 36, 60, -999, zb)), 'beech', 'y');
  Object.assign(pc, barrel(-98, 98, 11, staveProf(-150, [[Rin + 6, -10], [Rin + 2, -17], ...groove]), -150)); const k = ['fence', 'post', 'cutter', 'wedge']; roundAll(pc, k, -32); return inRim({ pc }, k.join(' ')); };
M['coopers-jointer'] = () => { const L0 = -1130, L1 = 770, H = 96, W = 140, tilt = 19, s = stack({ iw: 92, H, front: 40, ti: 5, ab: 9, Li: 200, Lw: 178, lip: 3 }), up = m => m.rotate([180, 0, 0]).rotate([0, 0, tilt]), pc = {};
  pc.body = P(up(D(eased(L0, L1, 0, H, W, 6), s.cut, ...[-1, 1].map(q => rod([L1 - 130, H + 20, q * 36], [L1 - 130, H - 62, q * 28], 17.2, 28)))), 'beech'); for (const [k, p] of Object.entries(s.pc)) pc[k] = { ...p, solid: up(p.solid) };
  const v = p => { const a = rad(tilt), [x, y, z] = [p[0], -p[1], -p[2]]; return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z]; }, floor = min(v([L0, H, 0])[1], v([L0, 0, 0])[1]);
  [-1, 1].forEach((q, i) => { const p = v([L1 - 130, H - 60, q * 28]), d = v([L1 - 130, H + 20, q * 36]).map((e, j) => e - p[j]), t = (floor - p[1]) / d[1], e = p.map((c, j) => c + d[j] * t * 1.08); e[2] *= 1.25; pc['leg' + i] = P(D(rod(p, v([L1 - 130, H + 20, q * 36]), 17, 28).add(rod(v([L1 - 130, H + 2, q * 34.2]), [p[0] + d[0] * t * 1.0, p[1] + d[1] * t * 1.06, p[2] + d[2] * t * 1.5], 19, 28, 15)), box(-3000, 3000, floor - 400, floor, -500, 500)), 'beech', 'y'); });
  for (const i of [0, 1]) pc['leg' + i].solid = D(pc['leg' + i].solid, pc.body.solid);
  // the stave: widest in the middle, its lower edge flat on the sole, held at a slant
  const X = Array.from({ length: 25 }, (_, i) => -380 + 760 * i / 24), stave = loft(X.map(x => { const h = 104 - 26 * (x / 380) ** 2, q = .2, c = 10 * (1 - (x / 380) ** 2); return [[x, .15, -13], [x, .15, 13], [x, h * .5, 13 + h * .5 * q + 5], [x, h, 13 + h * q], [x, h + 3, -11 + h * q], [x, h * .5, -11 + h * .5 * q + 5]].map(([a, b, z]) => [a, b, z + 0 * c]); })).translate([388, 0, 0]).rotate([0, 0, tilt]);
  pc.stave = P(stave, 'oak'); const a = rad(tilt), g = -770; return flip({ slide: 'push the stave down', view: [.5, .46], pieces: pc, steps: [['stave', [cos(a) * g, sin(a) * g, 0]]] }); };
