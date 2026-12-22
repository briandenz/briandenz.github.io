// Turning tools. The tip is at x = 0 and points to -x; the handle is at +x. Each tool rests on its tip and its handle.
import { Manifold, P, U, D, I, box, cbox, prismX, prismY, prismZ, hull, cylY, turn, tube, loft, sweep, spline, circle, arc, oval, roundRect, along, rod, slotHead, rad, unit, vadd, vsub, dot } from '../shapes.mjs';
const M = {}; export default M;
const { sin, cos, tan, PI, hypot, abs, min, max, sqrt, atan2, asin } = Math;
const lay = m => m.rotate([0, 0, -90]); // something made along +y now runs along +x
const trim = (m, p, n) => m.trimByPlane(n, dot(n, p)); // keeps the side that n points to

// Long turned handle from x0, with a spigot for the ferrule.
const grip = (x0, L, r, fr, fl) => lay(turn([[fr - 1.3, 0], ...spline([[fr - 1.3, fl], [fr + .4, fl], [fr + .4, fl], [r * .90, fl + L * .035], [r * .96, L * .15], [r * .80, L * .30], [r * .80, L * .42], [r * .95, L * .68], [r, L * .84], [r * .93, L * .94], [r * .62, L * .99], [r * .3, L]], 5)], 44)).translate([x0, 0, 0]);
const ring = (x0, r, l) => lay(D(turn([[r - .5, 0], [r, .8], [r, l - .1]], 44), cylY(r - 1.2, -1, l + 1, 44))).translate([x0, 0, 0]);

// Puts the steel into its handle and tilts all of it so that it lies on the table.
// sx: length of steel that shows, tang: length in the wood, low: how far the tip reaches below the axis. extra: more pieces that go with the steel; after: steps once the steel lies beside the handle, written with +y up and x along the tool.
const tool = ({ steel, sx, tang, low, wide = 20, hL = 250, r = 15.5, fr = 11.5, fl = 20, wood = 'ash', mat = 'steel', extra = {}, after = () => [], view = [-.8, .5], slide = 'out of the handle', z = 0, own, band }) => {
  const X = sx + hL * .84, a = asin((r - low) / X), A = a * 180 / PI, R = m => m.rotate([0, 0, A]).translate([0, 0, z]), V = ([x, y, q]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), q];
  const h = D(own || grip(sx, hL, r, fr, fl), steel), f = D(ring(sx, fr, fl), steel), names = ['steel', ...Object.keys(extra)].join(' '), S = sx + tang;
  const pull = max(tang + 8, (sx + hL) * .24), c = V([S / 2 - pull, 0, 0]), back = sx + hL / 2 - S / 2 + pull;
  const pieces = { handle: P(R(h), wood, 'x'), ferrule: P(R(f), band || (wood === 'ash' || wood === 'box' ? 'steel' : 'brass')), steel: P(R(steel), mat) }; for (const k in extra) pieces[k] = { ...extra[k], solid: R(extra[k].solid) };
  const out = [r + wide / 2 + 12];
  return { slide, view, pieces, steps: [[names, V([-pull, 0, 0])], { turn: [[names, [...c.slice(0, 2), z], [0, 0, 1], -A]], move: [[names, [S / 2 - pull - c[0], -c[1], out[0]]]], share: .5 }, { move: [[names, [back, 0, 0]]], share: .9 }, ...after({ dz: z + out[0], dx: back - pull })] };
};
const tangOf = (x0, x1, w, t, x00 = x0) => loft([[x00, 1], [x0, 1], [x1 - 6, .62], [x1, .3]].filter((v, i) => i !== 1 || x00 !== x0).map(([x, k]) => roundRect(-t / 2 * k, t / 2 * k, -w / 2 * k, w / 2 * k, .8 * k, 2).map(([y, z]) => [x, y, z]))); // square tang that gets thinner
// Flat or square bar with a shoulder and a tang. sec: section [y, z]
const bar = (sec, sx, tang, tw = 7, tt = 5) => { const s = hypot(...sec[0]), k = v => sec.map(([y, z]) => [min(1, tt / 2 / (max(...sec.map(q => abs(q[0]))) || 1) * 1.15) * y * v + y * (1 - v), z * (1 - v) + z * v * min(1, tw / 2 / max(...sec.map(q => abs(q[1]))) * 1.15)]); return U(loft([[-5, 0], [sx - 26, 0], [sx - 20, .1], [sx - 12, .75], [sx - 6, 1], [sx - .15, 1]].map(([x, v]) => k(v).map(([y, z]) => [x, y, z]))), tangOf(sx - 1, sx + tang, tw, tt)); };

// Gouges: a fan of cuts through the bar around a point C in the flute, so that the bevel runs from the edge out to the back everywhere.
// inn, outr: distance from C to the flute and to the back at an angle from straight down; edge(q): how far back the edge is, q from 0 at the nose to 1 at the wings.
const fluted = ({ C, a, inn, outr, bevel, edge, Lf, n = 32 }) => loft(Array.from({ length: n + 1 }, (_, i) => { const f = rad(-a + 2 * a * i / n), q = abs(f) / rad(a), d = [-cos(f), sin(f)], ri = inn(f), ro = outr(f), xe = edge(q), at = (x, r) => [x, C + d[0] * r, d[1] * r]; return [at(xe, ri), at(xe + .1, ri + .12), at(xe + .1 + (ro - ri - .12) / tan(rad(bevel)), ro), at(Lf + 2, ro), at(Lf + 2, .05), at(Lf, .05), at(Lf - 8, ri * .55), at(Lf - 18, ri * .92), at(Lf - 26, ri)]; }));
const toBar = (C, R) => f => C * cos(f) + sqrt(R * R - (C * sin(f)) ** 2); // distance from (0,C) to the round back, at an angle from down
const roundGouge = (R, C, a, inn, o) => U(fluted({ C, a, inn, outr: toBar(C, R), Lf: 95, ...o }), lay(cylY(R, 94, o.end, 44)));

M['spindle-gouge'] = () => tool({ steel: roundGouge(5, 2.9, 82, () => 4.1, { bevel: 32, edge: q => 9 * q ** 1.9, end: 215, Lf: 105 }), sx: 160, tang: 55, low: 5, wide: 10, hL: 235, r: 14, fr: 9.5, wood: 'beech' });
M['bowl-gouge'] = () => tool({ steel: roundGouge(8, 5, 106, f => { const s = abs(sin(f)), c = cos(f); return c > 0 ? 4.5 * 8 / sqrt((8 * s) ** 2 + (4.5 * c) ** 2) : 4.5 / s; }, { bevel: 48, edge: q => 21 * q ** 1.5, end: 270, Lf: 150, n: 44 }), sx: 210, tang: 60, low: 8, wide: 16, hL: 330, r: 17.5, fr: 13.5, fl: 24, wood: 'ash' });
M['spindle-roughing-gouge'] = () => {
  const w = 11.2, W = 15.2, up = 9, sx = 165, u = (r, f) => cos(f) > 0 ? r : min(r / abs(sin(f)), 40), a = 128, Lf = 118;
  const shell = trim(fluted({ C: 0, a, inn: f => u(w, f), outr: f => u(W, f), bevel: 42, edge: () => 0, Lf, n: 44 }), [0, up, 0], [0, -1, 0]);
  const U0 = [...arc(0, 0, 1, -180, 0, 20)].map(([z, y]) => [y, z]), sec = (x, k, h, q) => [x, k, h, q], ring = (x, ww, dn, top) => [...U0.map(([y, z]) => [x, y * dn, z * ww]), ...[1, .5, 0, -.5, -1].map(z => [x, top, z * ww])];
  const heel = loft([ring(Lf, W, W, up), ring(Lf + 10, W * .96, W * .95, up * .95), ring(Lf + 22, W * .7, W * .62, up * .7), ring(Lf + 32, 6.4, 5.2, 4.6), ring(sx - .15, 5.6, 4.4, 4)]);
  return tool({ steel: U(shell, heel, tangOf(sx - 1, sx + 62, 8, 6)), sx, tang: 62, low: W, wide: 32, hL: 280, r: 17, fr: 12.5, fl: 24, wood: 'ash' });
};

/* chisels */
const wedge = (m, u, p, b, only) => { if (only !== 'down') m = trim(m, p, unit([u[0] * sin(rad(b)), -cos(rad(b)), u[1] * sin(rad(b))])); if (only !== 'up') m = trim(m, p, unit([u[0] * sin(rad(b)), cos(rad(b)), u[1] * sin(rad(b))])); return m; }; // two bevels that meet in an edge across u
M['turning-skew'] = () => { const w = 25, t = 6.4, s = rad(20), u = [cos(s), sin(s)]; // the long point is at +z, nearer to the eye... the edge leans back toward -z
  const steel = wedge(bar(roundRect(-t / 2, t / 2, -w / 2, w / 2, 1.8, 3), 165, 58, 8, 5.4), [cos(s), -sin(s)], [-3, 0, w / 2], 14);
  return tool({ steel, sx: 165, tang: 58, low: t / 2, wide: w, hL: 250, r: 15.5, wood: 'ash' }); };
M['turning-parting-tool'] = () => { const d = 18, sec = [[-1.5, -d / 2], [-2.6, -d * .1], [-2.6, d * .1], [-1.5, d / 2], [1.5, d / 2], [2.6, d * .1], [2.6, -d * .1], [1.5, -d / 2]]; // it lies on its side: the depth runs along z
  let steel = bar(sec, 150, 55, 9, 4.6); for (const s of [1, -1]) steel = trim(steel, [-3, 0, 0], unit([sin(rad(25)), 0, s * cos(rad(25))]));
  return tool({ steel, sx: 150, tang: 55, low: 2.6, wide: d, hL: 230, r: 14.5, fr: 11, wood: 'beech' }); };
M['beading-parting-tool'] = () => tool({ steel: wedge(bar(roundRect(-5, 5, -5, 5, .5, 2), 150, 55, 7, 6), [1, 0], [-3, 0, 0], 24), sx: 150, tang: 55, low: 5, wide: 10, hL: 235, r: 14.5, fr: 10.5, wood: 'walnut' });
M['bedan'] = () => tool({ steel: wedge(bar([[-5, -5.5], [-5, 5.5], [5, 3.4], [5, -3.4]], 155, 55, 7, 6), [1, 0], [-3, -5, 0], 34, 'up'), sx: 155, tang: 55, low: 5, wide: 11, hL: 240, r: 15, fr: 10.5, wood: 'box' }); // the bevel is up, the wide face down
M['point-tool'] = () => { let s = lay(cylY(5, -3, 200, 40)); for (const g of [90, 210, 330]) s = trim(s, [-3, 0, 0], unit([sin(rad(22)), -cos(rad(22)) * sin(rad(g)), -cos(rad(22)) * cos(rad(g))])); return tool({ steel: s, sx: 148, tang: 52, low: 5, wide: 10, hL: 225, r: 14, fr: 9.5, wood: 'rosewood' }); };

/* scrapers */
M['turning-scraper'] = () => { const w = 25, t = 9.5, sx = 180, nose = q => prismY([...arc(q + w / 2, 0, w / 2 + 1, 90, 270, 28), [120, -20], [120, 20]].map(([x, z]) => [x, z]), 0, 1);
  const N = y => [...arc(w / 2 - 3 + (t / 2 - y) / tan(rad(68)), 0, w / 2 + .05, 90, 270, 32), [400, -w / 2 - .05], [400, w / 2 + .05]].map(([x, z]) => [x, y, z]);
  return tool({ steel: I(bar(roundRect(-t / 2, t / 2, -w / 2, w / 2, .7, 2), sx, 60, 10, 7), loft([N(-t / 2 - 1), N(t / 2 + .02)])), sx, tang: 60, low: t / 2, wide: w, hL: 290, r: 17, fr: 13, fl: 24, wood: 'ash' }); };
M['carbide-turning-tool'] = () => { const s = 12.7, h = s / 2, sx = 170, C = 7.2, top = h - 5; // a square cutter with slightly curved sides on a step at the end of the bar
  const sec = roundRect(-h, h, -h, h, .8, 2), cut = D(loft([[top, .86], [top + 3.6, 1]].map(([y, k]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([x, z], i, A) => { const [u, v] = A[(i + 1) % 4]; return Array.from({ length: 8 }, (_, j) => { const t = j / 8, bow = .7 * 4 * t * (1 - t), n = [z === v ? 0 : x, x === u ? 0 : z]; return [C + k * 7 * (x + (u - x) * t) + n[0] * bow, y, k * 7 * (z + (v - z) * t) + n[1] * bow]; }); }))), cylY(2.7, top - 1, top + 9, 28).translate([C, 0, 0]), turn([[2.6, top + .7], [4.5, top + 3.7]], 28).translate([C, 0, 0]));
  const steel = D(prismX(sec, 1.6, sx + 60), box(-5, C + 8.2, top, 20, -20, 20), cylY(2.25, -20, 20, 24).translate([C, 0, 0]), ...[1, -1].map(q => prismY([[0, 0], [5, 0], [0, 5]].map(([x, z]) => [x + 1.5, q * (h - z)]), -20, 20)));
  const scr = U(cylY(2.1, -h + .5, top + 1, 20), D(turn([[2.1, top + .8], [2.3, top + .8], [4.2, top + 3.4]], 28), prismY(circle(2, 6), top + 1.6, top + 9))).translate([C, 0, 0]);
  return tool({ steel, sx, tang: 60, low: h, wide: s, hL: 280, r: 16.5, fr: 13, fl: 24, wood: 'walnut', slide: 'take apart', extra: { cutter: P(cut, 'dark'), screw: P(scr, 'steel') }, after: () => [{ move: [['screw', [0, 34, 0]], ['cutter', [0, 14, 0]]], share: .7 }] }); };
M['hook-tool'] = () => { const r = 13, sx = 300; // the end is drawn out flat and bent round; the bevel is on the outside and the edge at the top
  const path = [...spline([[60, 0, 0], [46, 0, 0], [36, 0, 0], [27, 0, 1]], 5), ...arc(r, r + 1, r, -80, -335, 34).map(([x, z]) => [x, 0, z])].map(([x, y, z]) => [x, y, z]);
  const n = path.length, ringAt = (i) => { const a = path[max(0, i - 1)], b = path[min(n - 1, i + 1)], T = unit(vsub(b, a)), o = [-T[2], 0, T[0]], c = [r, 0, r + 1], s = i / (n - 1), k = min(1, max(0, (s - .12) / .28)), side = dot(o, vsub(path[i], c)) > 0 || i < 12 ? 1 : 1, end = min(1, (1 - s) / .08 * .5 + .5);
    const R = circle(5, 20).map(([u, v]) => { const H = 5 * end, inner = -1.1, outer = v > 1 ? inner + .25 + (1 - (v - 1) / 4) * 2 : inner + 2.3; const U1 = u < 0 ? inner : outer, f = 1 - k; return [u * f + U1 * k * min(1, abs(u) / 1.2), v * f + v * k * H / 5]; }); return R.map(([u, v]) => [path[i][0] - o[0] * u, v, path[i][2] - o[2] * u]); };
  const steel = U(loft(path.map((_, i) => ringAt(i))), lay(cylY(5, 59, sx - 40, 32)), tangOf(sx - 1, sx + 60, 8, 7), loft([[sx - 41, circle(5, 24)], [sx - .15, circle(4.8, 24)]].map(([x, c]) => c.map(([y, z]) => [x, y, z]))));
  return tool({ steel, sx, tang: 60, low: 5, wide: 34, hL: 360, r: 17, fr: 12, fl: 26, wood: 'ash' }); };
M['ring-tool'] = () => { const sx = 200, R = 10; // the ring has its bevel outside and its edge at the top
  const cutter = turn([[7.6, -5], [R, -5], [R, -1], [7.7, 5], [7.4, 5]], 48), hole = U(cylY(6.4, -9, 0, 40), turn([[6.4, -1], [7.3, 5.2]], 40)), neck = loft([[R + 8, 2.6, 4.2], [30, 2.8, 4.6], [44, 5.5, 5.5], [52, 6, 6]].map(([x, h, w]) => oval(h, w, 32, 2.4).map(([y, z]) => [x, y - (6 - h) * .25, z])));
  const steel = D(U(cutter.translate([R, 0, 0]), neck, lay(cylY(6, 51, sx + 58, 40))), hole.translate([R, 0, 0]));
  return tool({ steel, sx, tang: 58, low: 6, wide: 20, hL: 300, r: 16, fr: 11.5, fl: 24, wood: 'beech' }); };
M['captive-ring-tool'] = () => { const sx = 165, t = 6, half = [[-3, 0], [-2.4, 4.5], [.6, 9.4], [6.5, 12.6], [10, 13], [10, 13], [9.2, 9.6], [10.4, 6.4], [14, 4.9], [19, 5.2], [34, 6.5], [34, 6.5]], h = spline(half, 5), out = [...h, ...h.slice(1).reverse().map(([x, z]) => [x, -z])];
  const N = (y, d) => out.map(([x, z]) => { const q = Math.hypot(x - 13, z), k = x < 11 ? d : 0; return [x + k * 1, y, z - Math.sign(z) * k * .15]; }), head = loft([N(-t / 2, 2.2), N(t / 2, 0)]);
  const steel = U(head, bar(roundRect(-t / 2, t / 2, -6.5, 6.5, .5, 2), sx, 56, 8, 5.4).trimByPlane([1, 0, 0], 33.9));
  return tool({ steel, sx, tang: 56, low: t / 2, wide: 26, hL: 240, r: 15, wood: 'beech' }); };
M['rokuro-ganna'] = () => { const sx = 330, a = 78, R = 9, w = 6; // the flat end is bent up across the shank and ground round
  const path = [[60, 0], [40, 0], [26, 0], ...arc(16, R, R, -90, -90 - a, 10), ...[8, 16, 24].map(d => { const e = rad(-90 - a), p = [16 + R * cos(e), R + R * sin(e)], T = [sin(e), -cos(e)]; return [p[0] + T[0] * d, p[1] + T[1] * d]; })];
  const wide = [5.5, 6.5, 9, ...Array.from({ length: 11 }, (_, i) => 10 + i * .25), 12.6, 11.6, 5], th = [5.5, 4.6, 3, ...Array.from({ length: 11 }, () => 2.3), 2.1, 1.4, .25];
  const steel = U(loft(path.map((p, i) => { const q = path[max(0, i - 1)], n = path[min(path.length - 1, i + 1)], T = unit([n[0] - q[0], n[1] - q[1]]), N = [-T[1], T[0]]; return roundRect(-th[i], th[i], -wide[i], wide[i], .3 + (i < 2 ? .7 : 0), 2).map(([y, z]) => [p[0] + N[0] * y, p[1] + N[1] * y, z]); })), prismX(roundRect(-5.5, 5.5, -5.5, 5.5, 1, 2), 59.9, sx - 20), loft([[sx - 21, 5.5], [sx - .15, 5]].map(([x, k]) => roundRect(-k, k, -k, k, 1, 2).map(([y, z]) => [x, y, z]))), tangOf(sx - 1, sx + 70, 9, 9));
  const own = lay(turn([[11.3, 0], [11.3, 12], [12.5, 12], [13.5, 120], [15, 330], [14.2, 338], [11, 341]], 44)).translate([sx, 0, 0]); // a plain round stick with a thin iron band
  return tool({ steel, sx, tang: 70, low: 5.5, wide: 26, hL: 341, r: 15, fr: 12.5, fl: 12, own, band: 'dark', wood: 'soft', mat: 'dark' }); };
M['chatter-tool'] = () => { const sx = 150, R = 8, t = 1.2, L = 78; // the spring blade lies in a slot between two screws
  const blade = D(prismY([...arc(-34, 0, 3.2, 125, 235, 8), [-26, -6], [L - 34, -6], [L - 34, 6], [-26, 6]], -t / 2, t / 2), prismZ([[-60, -t / 2 - .1], [-60, t / 2 - .15], [-36.9, t / 2 - .15], [-36, -t / 2 - .1]], -9, 9));
  const xs = [18, 36], steel = D(lay(cylY(R, 0, sx + 58, 44)), box(-1, 60, -t / 2, t / 2, -6.1, 6.1), box(-1, 52, 6, 10, -9, 9), ...xs.map(x => cylY(2.75, 0, 9, 24).translate([x, 0, 0])));
  const s = x => U(cylY(2.5, t / 2, 6.2, 24), slotHead(4.6, 3.2).translate([0, 6.05, 0])).translate([x, 0, 0]);
  return tool({ steel, sx, tang: 58, low: R, wide: 16, hL: 240, r: 15.5, fr: 12.5, wood: 'walnut', slide: 'take apart', extra: { blade: P(blade, 'bright'), screws: { ...P(U(s(xs[0]), s(xs[1])), 'black'), many: true } }, after: () => [{ move: [['screws', [0, 6, 0]]], share: .5 }, { move: [['blade', [-52, 0, 0]]], share: .8 }] }); };
M['texturing-tool'] = () => { const sx = 170, R = 13, n = 26, s = rad(35), ax = [0, sin(s), cos(s)]; // the wheel leans on a pin at the end of the bar
  const star = along(D(prismY(Array.from({ length: n * 2 }, (_, i) => { const a = PI * i / n, q = i % 2 ? R : R - 2.6; return [q * cos(a), q * sin(a)]; }), -2, 2), cylY(2.6, -3, 3, 28)), [0, 0, 0], ax), P0 = [0, 0, 0], at = d => ax.map(v => v * d);
  const pin = U(rod(at(-5), at(2.3), 2.3, 24), rod(at(2.25), at(4.6), 4.6, 28)), yoke = along(U(cylY(6.5, -7.5, -2.2, 36)), P0, ax), arm = loft([[0, 5.8, 5.2], [16, 6, 6.4], [26, 6.2, 6.2], [34, 6.35, 6.35]].map(([x, h, w], i) => { const c = [0, -sin(s) * 7.6, -cos(s) * 7.6], k = [1, 1, .45, 0][i]; return roundRect(-h, h, -w, w, 2, 3).map(([y, z]) => { const m = i < 2 ? .42 : i < 3 ? .8 : 1; return [x, y * (i < 2 ? .9 : 1) + c[1] * k, z * m + c[2] * k]; }); }));
  const wheelRoom = along(cylY(R + 1.2, -2.2, 5.5, 48), P0, ax), steel = U(D(U(arm, yoke, prismX(roundRect(-6.35, 6.35, -6.35, 6.35, 1, 2), 33.9, sx + 58)), wheelRoom), pin);
  const t = tool({ steel, sx, tang: 58, low: 13, wide: 26, hL: 240, r: 15.5, fr: 12, wood: 'ash', extra: { wheel: P(star, 'bright') } });
  const a = asin((15.5 - 13) / (sx + 240 * .84)), A = [-sin(a) * ax[1], cos(a) * ax[1], ax[2]]; t.steps = [{ turn: [['wheel', [0, 0, 0], A, 360]] }]; t.slide = 'spin the wheel'; return t; };
M['thread-chaser'] = () => { const sx = 120, t = 6.3, p = 1.6 * 1.25, k = 8; // two tools: teeth on the end for outside threads, teeth on the side for inside threads
  const zig = Array.from({ length: k }, (_, i) => [[1.7, -k * p / 2 + i * p], [0, -k * p / 2 + (i + .5) * p]]).flat().concat([[1.7, k * p / 2]]);
  const shear = (o, m) => loft([o.map(m), o.map(([x, z]) => [x, t / 2, z])]);
  const w = k * p / 2, e = [...zig, [40, w], [40, -w]], out = U(shear(e, ([x, z]) => [x < 2 ? x + 1.6 : x, -t / 2, z]), bar(roundRect(-t / 2, t / 2, -w, w, .4, 2), sx, 52, 7, 5).trimByPlane([1, 0, 0], 39.9));
  const side = Array.from({ length: k }, (_, i) => [[1 + i * p, 8.3], [1 + (i + .5) * p, 10]]).flat().concat([[1 + k * p, 8.3]]), i0 = [[0, -3], [2.5, -5], [16, -5], [30, -w], [40, -w], [40, w], [26, w], [1 + k * p + 1, 8.3], ...side.reverse(), [0, 8]];
  const inn = U(shear(i0, ([x, z]) => [x, -t / 2, z > 8.2 ? z - 1.6 : z]), bar(roundRect(-t / 2, t / 2, -w, w, .4, 2), sx, 52, 7, 5).trimByPlane([1, 0, 0], 39.9));
  const o = { sx, tang: 52, low: t / 2, wide: 16, hL: 190, r: 13.5, fr: 10.5, fl: 18, wood: 'box', mat: 'steel', view: [-.8, .7] }, A = tool({ ...o, steel: out, z: 0 }), B = tool({ ...o, steel: inn, z: -46 });
  const pieces = {}; for (const [q, T] of [['a', A], ['b', B]]) for (const n in T.pieces) pieces[q + n] = T.pieces[n]; const pull = A.steps[0][1];
  return { slide: 'out of the handles', view: [-.8, .7], loose: ['bhandle', 'bferrule', 'bsteel'], pieces, steps: [['asteel bsteel', pull.map(v => v * .8)]] }; };

M['hollowing-tool'] = () => { // half of a vase is cut away so that the bent bar can be seen inside it. The axis of the lathe is x, the turner stands at +x.
  const r = 8, L = 330, H = 300, s0 = 14, path = [...spline([[4, 0, 0], [16, 0, -9], [30, 0, -23], [46, 0, -29], [66, 0, -26], [92, 0, -9], [110, 0, 0], [130, 0, 0]], 7), [L - 10, 0, 0]];
  const nose = rod([12, 0, -5], [-4, 0, 6], 6, 24), seat = box(-14, 6, 1, 20, -4, 20), steel = D(U(sweep(circle(r, 28), path, { up: [0, 1, 0] }), lay(cylY(r, L - 12, L + 80, 28)), nose), seat);
  const cut = prismY(circle(7.5, 28, -2.5, 5.5), 1.05, 4.2), h = D(grip(L, H, 18, 15, 28), steel), f = D(ring(L, 15, 28), steel), go = m => m.translate([s0, 0, 3]);
  const outer = spline([[41, 0], [41, 0], [47, 5], [62, 22], [79, 60], [80, 88], [66, 128], [46, 160], [42, 172], [44, 180], [44, 180]], 6), inner = spline([[37, -1], [37, -1], [37, 6], [54, 26], [70, 62], [71, 88], [58, 122], [34, 146], [0, 150], [0, 150]], 6);
  const vase = D(turn(outer, 72), turn(inner, 72)).rotate([0, 0, 90]).trimByPlane([0, -1, 0], 0); // the mouth is at x = 0, the foot at -x
  const px = 52, base = -80, rest = U(prismZ(roundRect(px - 5, px + 5, -r - 18, -r - .05, 2, 3), -58, 58), rod([px, base + 10, 0], [px, -r - 10, 0], 9, 28), rbase(px, base));
  return { slide: 'reach under the shoulder', view: [.62, .62], loose: ['vase'], pieces: { bar: P(go(steel), 'steel'), cutter: P(go(cut), 'dark'), ferrule: P(go(f), 'brass'), handle: P(go(h), 'ash', 'x'), rest: P(rest, 'iron'), vase: P(vase, 'walnut', 'x') },
    steps: [['bar cutter ferrule handle', [-s0 - 66, 0, 0]], { turn: [['bar cutter ferrule handle', [px, 0, 0], [0, 1, 0], 23]] }] }; };
const rbase = (x, y) => prismY(roundRect(x - 26, x + 60, -24, 24, 12, 4), y, y + 12);
M['bowl-coring-tool'] = () => { // half of the blank is cut away. The knife is a part of a circle around the post, so it can only cut along that circle.
  const C = [18, 0, 0], r0 = 84, r1 = 93, half = m => m.trimByPlane([0, -1, 0], 0), blank = lay(turn(spline([[52, -98], [52, -98], [84, -84], [116, -50], [130, -14], [131, 0], [131, 0]], 7), 72)), sph = r => Manifold.sphere(r, 72).translate(C);
  const outer = half(D(blank, sph(r1))), core = half(I(blank, sph(r0))), swing = 82, at = (r, a) => [C[0] + r * cos(rad(a)), r * sin(rad(a))];
  const arcK = prismY([...arc(C[0], 0, 91.4, 98, -8, 30), ...arc(C[0], 0, 85.6, -8, 95, 30)], -6, 6), tip = prismY([at(92.3, 95), at(92.3, 100.5), at(84.8, 100.5), at(85.4, 95)], -4, 6.4); // the tip is a little wider than the knife
  const arm = U(prismY([[C[0], -9], [C[0] + 200, -9], [C[0] + 200, 9], [C[0], 9]], -6, 6), cylY(17, -8, 8, 40).translate(C)), knife = U(arcK, arm, lay(cylY(8, 195, 300, 28)).translate([C[0], 0, 0])).subtract(cylY(8.2, -20, 20, 32).translate(C)).subtract(tip);
  const X = C[0] + 212, h = D(grip(X, 280, 18, 14.5, 26), knife), f = D(ring(X, 14.5, 26), knife), y0 = -131;
  const post = U(cylY(14, y0 + 5, -8.1, 36), cylY(8, -9, 14, 32), prismY(roundRect(-14, 130, -55, 55, 10, 4), y0, y0 + 14)).translate([C[0], 0, 0]), nut = D(prismY(circle(15, 6), 8.1, 19), cylY(8.2, 0, 14.2, 32)).translate(C);
  const plate = U(lay(cylY(48, -108, -98.05, 56)), lay(cylY(19, -150, -107, 36)));
  const all = 'knife tip ferrule handle'; return { slide: 'cut out the core', view: [.7, .72], loose: ['outer', 'core', 'plate'], pieces: { post: P(post, 'iron'), knife: P(knife, 'steel'), tip: P(tip, 'dark'), nut: P(nut, 'steel'), ferrule: P(f, 'brass'), handle: P(h, 'ash', 'x'), outer: P(outer, 'walnut', 'z'), core: P(core, 'walnut', 'z'), plate: P(plate, 'iron') },
    steps: [{ turn: [[all, C, [0, 1, 0], -swing]] }, { turn: [[all, C, [0, 1, 0], swing]] }, { move: [['core', [0, 120, 0]]] }] }; };
