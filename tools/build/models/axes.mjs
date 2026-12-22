// Axes, adzes, splitting tools and log tools.
// Axes lie with the handle along +x, the edge down (-y) and the poll up. x = 0 is the top of the eye.
import { P, U, D, I, Manifold, box, cbox, rbox, hull, prismX, prismY, prismZ, cylY, cylZ, turn, tube, along, rod, ball, loft, sweep, wire, spline, circle, arc, oval, roundRect, rect, pillow, plate, thread, hexHead, slotHead, knurled, fit, rad, vadd, vsub, unit, cross } from '../shapes.mjs';
const M = {}; export default M;
const { sin, cos, PI, abs, max, min, sign, hypot } = Math;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- shared parts ---------- */
// Head of an axe: a skin from the poll to the edge. Each key is [xTop, yTop, xBottom, yBottom, sag, zBack, zFront, side].
// Top is the side away from the hand. sag bends the line toward the edge in the middle; side is how thick the top and bottom sides are against the middle.
// A key given twice makes a corner.
const skin = (keys, o = {}) => { const n = o.n || 14, p = o.p || 2.6;
  return loft(spline(keys, o.k || 4).map(([xT, yT, xB, yB, sag, zm, zp, e]) => { const L = unit([xB - xT, yB - yT]), nx = L[1], ny = -L[0], f = u => e + (1 - e) * (1 - abs(u) ** p), row = (z, u) => { const t = (u + 1) / 2, s = sag * (1 - u * u); return [lerp(xT, xB, t) + nx * s, lerp(yT, yB, t) + ny * s, z]; };
    const us = Array.from({ length: n + 1 }, (_, i) => 2 * i / n - 1); return [...us.map(u => row(o.flat ? zp : zp * f(u), u)), ...us.reverse().map(u => row(o.flat ? zp - (zp - zm) * f(u) : zm * f(u), u))]; })); };
// The ground steel edge as a piece of its own, cut from the head along the line where the bevel begins (one key of the skin).
const grind = (solid, [xT, yT, xB, yB, sag], s = 1) => { const L = unit([xB - xT, yB - yT]), far = (q, e) => [q[0] + L[1] * 60 * s + L[0] * 60 * e, q[1] - L[0] * 60 * s + L[1] * 60 * e], line = Array.from({ length: 25 }, (_, i) => { const u = i / 12 * 1.04 - 1.04, t = (u + 1) / 2, k = sag * (1 - u * u); return [lerp(xT, xB, t) + L[1] * k, lerp(yT, yB, t) - L[0] * k]; }), R = prismZ([...line, far(line.at(-1), 1), far(line[0], -1)], -99, 99); return [D(solid, R), I(solid, R)]; };
const EDGE = .12; // half thickness left at an edge
const eyeOval = (x, h, w, y = 0, z = 0, p = 2.2) => oval(h, w, 32, p).map(([a, b]) => [x, y + a, z + b]);
// Handle along x. Each key is [x, y, half height, half width, lean, z]; lean slants the end.
const stick = (keys, o = {}) => loft(spline(keys.map(q => [q[0], q[1], q[2], q[3], q[4] || 0, q[5] || 0]), o.k || 5).map(([x, y, h, w, l, z]) => oval(h, w, o.n || 32, o.p || 2.2).map(([a, b]) => [x + l * a / h, y + a, z + b])));

// An axe whose handle goes in from below and is held by a wooden wedge from the top. The head comes off over the top.
// o.eye [x0, x1, half height, half width, y]; o.haft keys after the eye.
const hung = o => () => { const [x0, x1, h, w, y = 0] = o.eye, p = o.ep || 2.2, c = .22;
  const eye = loft([eyeOval(x0 - 30, h + .8 + .8 * 30 / (x1 - x0), w + .6 + .6 * 30 / (x1 - x0), y, 0, p), eyeOval(x1, h, w, y, 0, p), eyeOval(x1 + 60, h, w, y, 0, p)]);
  const whole = D(U(skin(o.head, { flat: o.flat, ...o.skin }), ...(o.add || [])), eye, ...(o.cut || [])), B = o.head;
  let [head, bit] = grind(whole, B.at(-3)), bit2; if (o.two) [head, bit2] = grind(head, B[2], -1);
  const top = o.top ?? x0 - 3, T = [[top, y, h - c - .5, w - c - .5], [top + 1.5, y, h - c, w - c], [x1 + .2, y, h - c, w - c]].map(q => eyeOval(q[0], q[2], q[3], q[1], 0, p));
  const H = spline([[x1 + .2, y, h - c, w - c, 0, 0], ...o.haft.map(q => [q[0], q[1], q[2], q[3], q[4] || 0, q[5] || 0])], 5).slice(1).map(([x, yy, hh, ww, l, z]) => oval(hh, ww, 32, p + ((o.hp || p) - p) * min(1, (x - x1) / 60)).map(([a, b]) => [x + l * a / hh, yy + a, z + b]));
  const L = (x1 - top) * .66, tw = o.wedge || w * .3, V = q => prismY([[top - 1.5, -tw - q], [top + L, -.3 - q], [top + L, .3 + q], [top - 1.5, tw + q]], y - h - 5, y + h + 5);
  let haft = D(loft([...T, ...H]), V(.08)); haft = fit(haft, whole, [.15, 0, 0], [-3, 0, 0], [-8, 0, 0]);
  const wedge = I(V(0), loft([eyeOval(top - 2, h - c, w - c, y, 0, p), eyeOval(x1, h - c, w - c, y, 0, p)]));
  const off = o.off || x1 - x0 + 75;
  return { slide: 'take the head off', view: o.view || [-.75, .32],
    pieces: { head: P(head, o.mat || 'dark'), bit: P(bit, 'steel'), ...(bit2 ? { bit2: P(bit2, 'steel') } : {}), haft: P(haft, o.wood || 'ash'), wedge: P(wedge, 'walnut'), ...o.more },
    steps: [{ move: [['wedge', [-L - 25, 0, 0]]], share: .4 }, ['head bit wedge' + (bit2 ? ' bit2' : ''), [-off, 0, 0]]] }; };
// Long curved handle from the lower side of the head at x to the end at L. k scales the swing of the curve.
const curved = (x, L, h, w, k = 1) => { const at = t => lerp(x, L, t); return [[x + 5, 0, h + 2.5, w + 2.5], [at(.12), -1 * k, h * .84, w + 1.5], [at(.35), -6 * k, h * .66, w + 1], [at(.62), -1 * k, h * .62, w + 1.5], [at(.82), 9 * k, h * .64, w + 2], [at(.93), 5 * k, h * .74, w + 2.5, 4], [at(.985), -5 * k, h * .98, w + 3.5, 12], [L, -9 * k, h * .9, w + 2, 13]]; };
const straight = (x, L, h, w, e = 1) => { const at = t => lerp(x, L, t); return [[x + 5, 0, h + 2, w + 2], [at(.15), 0, h * .84, w + 1.5], [at(.45), 0, h * .7, w + 1.5], [at(.86), 0, h * .7, w + 1.5], [at(.97), 0, h * .8 * e, w + 3], [L, 0, h * .74 * e, w + 1.5]]; };

/* ---------- axes ---------- */
M['felling-axe'] = hung({ eye: [0, 80, 32, 9.5], head: [[4, 47, 82, 47, 0, -13, 13, .9], [4, 47, 82, 47, 0, -13, 13, .9], [2, 44, 83, 44, 0, -15.5, 15.5, .92], [0, 20, 82, 20, 0, -16.5, 16.5, .95], [0, -20, 82, -20, 0, -16, 16, .9], [-3, -55, 84, -55, 0, -12, 12, .62], [-9, -92, 92, -92, 3, -7.5, 7.5, .45], [-16, -124, 103, -124, 11, -3.4, 3.4, .5], [-16, -124, 103, -124, 11, -3.4, 3.4, .5], [-18, -132, 105, -132, 15, -EDGE, EDGE, 1], [-18, -132, 105, -132, 15, -EDGE, EDGE, 1]], haft: curved(80, 830, 32, 9.5) });
M['double-bit-axe'] = hung({ eye: [0, 78, 31, 9], head: (() => { const a = [[-15, 136, 93, 136, -16, -EDGE, EDGE, 1], [-13, 127, 91, 127, -12, -3.2, 3.2, .5]], m = a.map(([x, y, X, Y, s, ...r]) => [x, -y, X, -Y, -s, ...r]).reverse(); return [a[0], a[0], a[1], a[1], [-3, 92, 82, 92, -3, -7.5, 7.5, .5], [2, 52, 77, 52, 0, -13, 13, .75], [3, 15, 77, 15, 0, -15.5, 15.5, .95], [3, -15, 77, -15, 0, -15.5, 15.5, .95], [2, -52, 77, -52, 0, -13, 13, .75], [-3, -92, 82, -92, 3, -7.5, 7.5, .5], m[0], m[0], m[1], m[1]]; })(), haft: straight(78, 860, 31, 9.5), two: 1 });

// Two rows for the ground edge: [the line where the bevel begins, the edge]. A one-sided axe has zp = the flat face.
const bev = (a, b) => [a, a, b, b];
// Broad axe: the flat face is toward +z, the handle bends to -z.
M['broad-axe'] = hung({ flat: 1, eye: [0, 82, 31, 10], off: 260, view: [-.7, .5],
  head: [[6, 50, 80, 50, 0, -13, 15, .8], [6, 50, 80, 50, 0, -13, 15, .8], [3, 46, 82, 46, 0, -16, 15, .85], [0, 15, 82, 15, 0, -17, 15, .9], [-2, -20, 84, -22, 0, -15, 15, .85], [-14, -48, 98, -50, 0, -6, 15, .8], [-62, -82, 146, -85, 0, 2, 15, .8], [-98, -118, 184, -121, 4, 6, 15, .85], ...bev([-110, -158, 196, -161, 13, 8.5, 15, 1], [-112, -180, 199, -183, 17, 14.76, 15, 1])],
  haft: [[90, 0, 32, 12, 0, 0], [150, 0, 27, 12, 0, -5], [240, 1, 21, 12.5, 0, -28], [360, 3, 19, 13, 0, -56], [480, 3, 20, 14, 0, -72], [580, -2, 25, 15, 0, -77], [612, -4, 23, 13, 5, -77]] });
// Goosewing: the blade runs far past the socket to the tip; the handle leaves the socket away from the flat face.
M['goosewing-axe'] = hung({ flat: 1, eye: [0, 120, 21, 14], ep: 2.1, off: 300, view: [-.6, .5], wood: 'beech',
  head: [[8, 27, 116, 25, 0, -12, 13, .7], [8, 27, 116, 25, 0, -12, 13, .7], [2, 22, 121, 20, 0, -18, 17, .8], [0, 0, 122, 0, 0, -19, 18, .95], [0, -20, 120, -20, 0, -18, 18, .85], [-8, -36, 112, -36, 0, -7, 18, .8], [-44, -58, 122, -60, 0, 4, 18, .8], [-130, -78, 146, -92, 0, 8, 18, .8], [-215, -88, 166, -122, 2, 10.5, 18, .85], ...bev([-248, -98, 180, -148, 16, 12, 18, 1], [-262, -112, 186, -166, 22, 17.76, 18, 1])],
  haft: [[132, 0, 23, 16, 0, -2], [180, 1, 20, 15.5, 0, -20], [250, 3, 18, 15, 0, -52], [350, 6, 18, 15, 0, -86], [430, 6, 20, 16.5, 0, -100], [470, 5, 21, 17, 0, -104], [482, 5, 16, 13, 0, -105]] });
M['side-hatchet'] = hung({ flat: 1, eye: [0, 56, 21, 8.5], view: [-.55, .4],
  head: [[5, 42, 51, 42, 0, -13, 11.5, .9], [5, 42, 51, 42, 0, -13, 11.5, .9], [3, 39, 53, 39, 0, -15, 12.5, .92], [2, 24, 54, 24, 0, -14, 12.5, .92], [0, 0, 56, 0, 0, -13.5, 12.5, .9], [-1, -24, 57, -24, 0, -10, 12.5, .85], [-10, -48, 66, -48, 0, -2, 12.5, .8], [-26, -76, 84, -76, 1, 3.5, 12.5, .85], ...bev([-32, -98, 90, -98, 4, 6, 12.5, 1], [-34, -113, 92, -113, 6, 12.26, 12.5, 1])],
  haft: [[64, 0, 22, 10, 0], [110, 0, 17.5, 10.5], [200, 0, 15, 11], [310, 0, 16.5, 12], [365, 0, 19, 13], [385, 0, 17, 11.5]] });
M['carving-axe'] = hung({ eye: [0, 52, 21, 9], view: [-.55, .35],
  head: [[7, 33, 45, 33, 0, -10, 10, .8], [7, 33, 45, 33, 0, -10, 10, .8], [3, 29, 49, 29, 0, -13.5, 13.5, .85], [0, 5, 53, 5, 0, -15, 15, .92], [-1, -18, 55, -20, 0, -13, 13, .85], [-4, -38, 50, -40, 0, -8, 8, .7], [-10, -62, 66, -66, 1, -5, 5, .6], [-16, -80, 100, -88, 8, -3.8, 3.8, .6], ...bev([-19, -90, 108, -99, 13, -3.2, 3.2, .7], [-22, -104, 114, -113, 18, -EDGE, EDGE, 1])],
  haft: [[59, 0, 23, 11, 0], [100, -1, 18.5, 11.5], [180, -3, 15.5, 11.5], [265, 3, 15.5, 12], [320, 2, 18, 13, 2], [350, -6, 24, 13.5, 8], [360, -8, 20, 11, 9]] });
M['carpenters-axe'] = hung({ eye: [0, 58, 22, 9], view: [-.6, .33],
  head: [[3, 42, 52, 42, 0, -13, 13, .95], [3, 42, 52, 42, 0, -13, 13, .95], [2, 39, 53, 39, 0, -14.5, 14.5, .95], [1, 22, 55, 22, 0, -14, 14, .92], [0, -5, 59, -5, 0, -14.5, 14.5, .9], [0, -26, 58, -26, 0, -11.5, 11.5, .85], [-1, -44, 44, -46, 0, -8, 8, .7], [-3, -68, 48, -70, 0, -5.5, 5.5, .6], [-6, -96, 78, -98, 0, -4.2, 4.2, .65], ...bev([-8, -118, 86, -118, 1, -3.4, 3.4, .8], [-9, -131, 88, -131, 2, -EDGE, EDGE, 1])],
  haft: [[66, 0, 23, 11, 0], [115, 0, 18.5, 11.5], [230, -2, 15.5, 11.5], [360, 3, 16, 12.5], [440, 0, 19, 13.5, 3], [478, -7, 24, 14, 8], [490, -9, 20, 12, 9]] });
M['bundaxt'] = hung({ eye: [0, 66, 23, 9.5], view: [-.75, .32], hp: 2.4,
  head: [[2, 46, 56, 46, 0, -14, 14, .95], [2, 46, 56, 46, 0, -14, 14, .95], [1, 42, 57, 42, 0, -16, 16, .95], [0, 18, 60, 18, 0, -16, 16, .95], [0, -14, 70, -14, 0, -15.5, 15.5, .92], [0, -34, 66, -36, 0, -13, 13, .9], [0, -60, 48, -62, 0, -10.5, 10.5, .88], [-2, -120, 44, -121, 0, -8, 8, .85], [-6, -170, 51, -170, 1, -6.5, 6.5, .85], ...bev([-9, -196, 58, -196, 3, -5, 5, .9], [-11, -214, 61, -214, 4, -EDGE, EDGE, 1])],
  haft: [[76, 0, 25, 12, 0], [150, 0, 20, 13], [360, 0, 17, 13], [640, 0, 17, 13.5], [760, 0, 20, 14.5], [792, -2, 23, 15, 3], [802, -2, 19, 12, 3]] });
M['mortising-axe'] = hung({ eye: [0, 68, 26, 10], view: [-.75, .34],
  head: [[8, 52, 60, 52, 0, -15, 15, .95], [8, 52, 60, 52, 0, -15, 15, .95], [6, 48, 62, 48, 0, -17, 17, .95], [2, 20, 66, 20, 0, -18, 18, .95], [2, -18, 66, -18, 0, -17, 17, .95], [6, -46, 62, -46, 0, -13.5, 13.5, .95], [9, -80, 59, -80, 0, -10.5, 10.5, .95], [9, -190, 59, -190, 0, -7, 7, .95], ...bev([8, -222, 60, -222, 2, -5, 5, .95], [7, -240, 61, -240, 3, -EDGE, EDGE, 1])],
  haft: curved(68, 790, 26, 10, .8) });
const hammer = (r, h, x, y) => along(turn([[r * .72, 0], [r * .68, h * .45], [r * .72, h * .55], [r, h * .7], [r, h * .95], [r * .9, h]], 8), [x, y, 0], [0, 1, 0], 22.5); // eight-sided hammer face on a neck
M['shingling-hatchet'] = hung({ eye: [0, 40, 17, 7.5], view: [-.55, .33], wood: 'ash', add: [hammer(14.5, 44, 20, 18)],
  cut: [prismZ([[82, -84], [63, -79.4], [61.5, -81], [63, -82.6], [82, -91]], -20, 20)],
  head: [[5, 26, 35, 26, 0, -9, 9, .8], [5, 26, 35, 26, 0, -9, 9, .8], [2, 20, 38, 20, 0, -11.5, 11.5, .85], [0, 0, 40, 0, 0, -12.5, 12.5, .92], [1, -18, 40, -18, 0, -10, 10, .85], [0, -36, 42, -36, 0, -5, 5, .75], [-10, -62, 58, -62, 0, -3.2, 3.2, .8], [-18, -92, 69, -92, 1, -2.6, 2.6, .85], ...bev([-20, -108, 72, -108, 3, -2.2, 2.2, 1], [-21, -119, 73, -119, 4, -EDGE, EDGE, 1])],
  haft: [[47, 0, 18.5, 9.5, 0], [90, 0, 14.5, 10], [180, 0, 13, 10.5], [270, 1, 14.5, 12], [320, -3, 18, 13, 5], [332, -5, 16, 11.5, 6]] });
M['lathing-hatchet'] = hung({ eye: [0, 34, 16, 7], view: [-.55, .3], wood: 'ash', add: [hammer(12.5, 46, 13, 18)],
  cut: [prismZ([[64, -72], [50, -69.4], [48.5, -71], [50, -72.6], [64, -79]], -20, 20), ...[-1, 0, 1].flatMap(i => [box(13 + i * 6 - .8, 13 + i * 6 + .8, 63, 66, -20, 20), box(-10, 40, 63, 66, i * 6 - .8, i * 6 + .8)])],
  head: [[.5, 26, 29, 26, 0, -8, 8, .8], [.5, 26, 29, 26, 0, -8, 8, .8], [0, 20, 32, 20, 0, -10.5, 10.5, .85], [0, 0, 34, 0, 0, -11.5, 11.5, .92], [0, -18, 33, -18, 0, -8, 8, .85], [0, -36, 34, -36, 0, -3.8, 3.8, .8], [0, -62, 48, -62, 0, -2.4, 2.4, .85], [0, -90, 57, -90, 0, -2, 2, .9], ...bev([0, -118, 60, -118, 0, -1.8, 1.8, 1], [0, -127, 60.5, -127, .5, -EDGE, EDGE, 1])],
  haft: [[41, 0, 17, 9, 0], [80, 0, 13.5, 9.5], [170, 0, 12.5, 10], [270, 0, 14, 11.5], [310, -2, 16.5, 12, 3], [320, -3, 14.5, 10.5, 4]] });
M['bearded-axe'] = hung({ eye: [0, 48, 19, 11], view: [-.65, .33], ep: 2, wood: 'ash',
  head: [[8, 29, 40, 29, 0, -8, 8, .8], [8, 29, 40, 29, 0, -8, 8, .8], [4, 25, 44, 25, 0, -13, 13, .8], [0, 5, 52, 5, 0, -16.5, 16.5, .85], [0, -14, 53, -14, 0, -13, 13, .85], [-1, -32, 43, -33, 0, -8, 8, .75], [-6, -58, 40, -58, 0, -5.5, 5.5, .6], [-15, -92, 50, -90, 1, -4.2, 4.2, .6], [-23, -122, 126, -118, 5, -3.2, 3.2, .7], ...bev([-26, -134, 130, -132, 8, -2.8, 2.8, .8], [-29, -147, 132, -146, 12, -EDGE, EDGE, 1])],
  haft: [[56, 0, 20, 12.5, 0], [110, 0, 17, 13], [300, 0, 15, 12.5], [540, 0, 16, 13], [610, 0, 18, 14], [622, 0, 15, 11.5]] });
M['coopers-axe'] = hung({ flat: 1, eye: [0, 96, 20, 12.5], ep: 2.1, off: 230, view: [-.6, .5], wood: 'beech',
  head: [[6, 26, 92, 25, 0, -11, 12, .75], [6, 26, 92, 25, 0, -11, 12, .75], [2, 21, 95, 20, 0, -16, 15.5, .8], [0, 0, 96, 0, 0, -17.5, 16, .95], [-2, -20, 94, -20, 0, -15, 16, .85], [-22, -34, 100, -34, 0, -3, 16, .8], [-66, -52, 142, -50, 0, 8, 16, .8], [-92, -84, 178, -78, 10, 10, 16, .85], ...bev([-100, -114, 188, -106, 28, 12, 16, 1], [-102, -126, 190, -118, 34, 15.76, 16, 1])],
  haft: [[106, 0, 21.5, 14.5, 0, -2], [140, 0, 19, 14.5, 0, -14], [200, 0, 17.5, 15, 0, -42], [270, 0, 19, 16, 0, -60], [320, 0, 22, 17.5, 0, -66], [334, 0, 18, 14, 0, -67]] });
M['masakari'] = hung({ eye: [0, 42, 24, 9.5], ep: 5, hp: 2.3, off: 170, view: [-.75, .34], wood: 'whiteoak',
  head: [[-2, 38, 44, 38, 0, -12, 12, .95], [-2, 38, 44, 38, 0, -12, 12, .95], [-4, 34, 46, 34, 0, -14.5, 14.5, .95], [-5, 0, 47, 0, 0, -15.5, 15.5, .97], [-5, -30, 47, -30, 0, -14, 14, .95], [-4, -58, 47, -58, 0, -10, 10, .92], [-14, -96, 60, -96, 0, -7.5, 7.5, .85], [-44, -132, 92, -136, 0, -6, 6, .8], [-62, -168, 122, -174, 2, -5.4, 5.4, .85], ...bev([-70, -204, 134, -210, 8, -4.6, 4.6, 1], [-75, -228, 138, -234, 13, -EDGE, EDGE, 1])],
  haft: [[56, 0, 23, 11.5, 0], [120, 0, 19, 13], [400, 0, 16.5, 13.5], [760, 0, 16.5, 13.5], [862, 0, 17.5, 14.5], [870, 0, 15, 12]] });
M['ono'] = hung({ eye: [0, 38, 22, 8.5], ep: 5, hp: 2.3, off: 150, view: [-.7, .33], wood: 'whiteoak',
  cut: [...[-1, 0, 1].map(i => [i, 1]), ...[-1.5, -.5, .5, 1.5].map(i => [i, -1])].map(([i, s]) => { const z = y => 13.6 - (y + 40) * -.052; return prismX([[-70, 9 * s], [-112, 7.2 * s], [-112, 20 * s], [-70, 20 * s]], 21 + i * 7 - .9, 21 + i * 7 + .9); }),
  head: [[-3, 34, 42, 34, 0, -12, 12, .95], [-3, 34, 42, 34, 0, -12, 12, .95], [-5, 30, 44, 30, 0, -14.5, 14.5, .96], [-6, 0, 46, 0, 0, -15.5, 15.5, .97], [-6, -30, 46, -30, 0, -14.5, 14.5, .96], [-5, -60, 45, -60, 0, -11.5, 11.5, .95], [-7, -110, 49, -110, 0, -8.3, 8.3, .93], [-13, -150, 62, -152, 1, -6.2, 6.2, .9], ...bev([-18, -172, 72, -175, 5, -5, 5, 1], [-22, -192, 77, -195, 8, -EDGE, EDGE, 1])],
  haft: [[52, 0, 21, 10.5, 0], [110, 0, 17.5, 12], [400, 0, 16, 13], [700, 0, 16, 13], [782, 0, 17, 14], [790, 0, 14.5, 11.5]] });
M['stossaxt'] = hung({ flat: 1, eye: [0, 62, 18, 10], view: [-.6, .42], ep: 2.1, wood: 'ash', off: 150,
  head: [[6, 27, 54, 27, 0, -9, 8, .85], [6, 27, 54, 27, 0, -9, 8, .85], [2, 23, 58, 23, 0, -14, 14, .88], [0, 0, 60, 0, 0, -15, 15, .95], [-1, -20, 61, -20, 0, -13, 14.5, .9], [0, -44, 60, -44, 0, -1, 13.5, .85], [0, -90, 60, -90, 0, 4, 13, .9], [0, -240, 60, -240, 0, 6, 13, .93], ...bev([0, -330, 60, -330, 0, 7, 13, 1], [0, -350, 60, -350, 0, 12.76, 13, 1])],
  haft: [[70, 0, 19.5, 12, 0], [110, 0, 17, 14], [180, 0, 17.5, 16], [250, 0, 17, 15.5], [282, 0, 18, 16.5], [292, 0, 14, 13]] });

/* ---------- adzes ---------- */
// Head of an adze: a skin that follows a path in the xy plane, wide along z. Each key is [x, y, half width, out, in, gouge, round, side].
// in is the side toward the hand (left of the way the path runs). gouge lifts both sides toward the hand; round lets the middle of the edge stand out.
const shovel = (keys, o = {}) => { const S = spline(keys.map(q => [...q, ...[0, 0, .9].slice(q.length - 5)]), o.k || 4), n = o.n || 14, gp = o.gp || 2, us = Array.from({ length: n + 1 }, (_, i) => 2 * i / n - 1), mid = [];
  const rings = S.map(([x, y, w, a, b, g = 0, r = 0, e = .9], i) => { let j = i, k = i; while (j > 0 && hypot(S[i][0] - S[j][0], S[i][1] - S[j][1]) < 1) j--; while (k < S.length - 1 && hypot(S[i][0] - S[k][0], S[i][1] - S[k][1]) < 1) k++; const T = unit([S[k][0] - S[j][0], S[k][1] - S[j][1]]), N = [-T[1], T[0]];
    const at = (t, u) => { const q = t * (e + (1 - e) * (1 - abs(u) ** 2.6)) + g * abs(u) ** gp, l = r * (1 - u * u); return [x + T[0] * l + N[0] * q, y + T[1] * l + N[1] * q, w * u]; }; mid[i] = us.map(u => at(0, u)); return [...us.map(u => at(b, u)), ...[...us].reverse().map(u => at(-a, u))]; });
  const solid = loft(rings), at = keys.at(-3), i = S.findLastIndex(q => hypot(q[0] - at[0], q[1] - at[1]) < 1e-6), L = mid[i], e = o.far || [0, -90], line = [[L[0][0], L[0][1], L[0][2] * 1.06 - 2], ...L, [L.at(-1)[0], L.at(-1)[1], L.at(-1)[2] * 1.06 + 2]];
  return { solid, line, far: e }; };
const grind2 = (s, whole) => { const zy = s.line.map(([, y, z]) => [y, z]), R = prismX([...zy, [-999, zy.at(-1)[1] + 40], [-999, zy[0][1] - 40]].map(([y, z]) => [y, z]), -500, 900); return [D(whole, R), I(whole, R)]; };
// Handle with its own shape of section at each key: [x, y, half height, half width, lean, power]
const shaft = (keys, k = 5) => spline(keys.map(q => [q[0], q[1], q[2], q[3], q[4] || 0, q[5] || 2.2]), k);
const shaftSolid = S => loft(S.map(([x, y, h, w, l, p]) => oval(h, w, 32, max(2, p)).map(([a, b]) => [x + l * a / h, y + a, b])));
// An adze whose handle is thickest at the head: the head slides down the handle toward the hand. o.eye [x0, x1, top half height and width, lower ones].
const slid = o => () => { const [x0, x1, H, W, h, w] = o.eye, q = 5, sk = shovel(o.head, o), eye = loft([[x0 - 40, 40], [x1 + 40, -40]].map(([x]) => { const t = (x - x0) / (x1 - x0); return oval(lerp(H, h, t), lerp(W, w, t), 32, q).map(([a, b]) => [x, a, b]); }));
  const whole = D(U(sk.solid, ...(o.add || [])), eye, ...(o.cut || [])), [head, bit] = o.whole ? [whole] : grind2(sk, whole);
  const c = .12, sq = x => { const t = (x - x0) / (x1 - x0); return [x, 0, lerp(H, h, t) - c, lerp(W, w, t) - c, 0, q]; }, S = [...[x0 - 5, x0, x1].map(sq), ...shaft([sq(x1), ...o.haft]).slice(1)], haft = shaftSolid(S);
  const yc = x => { const i = max(0, min(S.length - 2, S.findIndex(q => q[0] > x) - 1)), a = S[i], b = S[i + 1]; return x >= S.at(-1)[0] ? S.at(-1)[1] : lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); }, m = (x0 + x1) / 2, r = (x1 - x0) / 2, far = o.far2 || 300;
  const path = t => { const s = t * far, A = yc(m + s - r), B = yc(m + s + r), k = min(1, s / 30); return { deg: Math.atan((B - A) / (2 * r)) * 180 / PI * k, d: [s, (A + B) / 2 * k, 0] }; };
  const all = 'head' + (bit ? ' bit' : '');
  return { slide: o.slide || 'slide the head off', view: o.view || [-.8, .4], pieces: { head: P(head, o.mat || 'dark'), ...(bit ? { bit: P(bit, 'steel') } : {}), haft: P(haft, o.wood || 'ash') },
    steps: [{ path: [[all, [m, 0, 0], [0, 0, 1], path]] }] }; };
const footHaft = (h, w, L = 870) => { const f = x => 60 + (x - 60) * (L - 60) / 810; return [[60, 0, h - 1, w - .8, 0, 4], [110, 3, h - 3, w, 0, 2.6], [f(250), 15, h - 4.5, w - .3], [f(430), 12, h - 5, w - .3], [f(640), -4, h - 5, w - .3], [f(780), 2, h - 5, w - .2], [f(850), 13, h - 3, w - .2, -3], [f(870), 17, h - 5, w - 1.5, -4]]; };
const block = (x, hw, t, top = 52) => [[x, top, hw - 6, t - 6, t - 6, 0, 0, .95], [x, top, hw - 6, t - 6, t - 6, 0, 0, .95], [x, top - 5, hw - 2, t - 3, t - 3, 0, 0, .95], [x, 26, hw, t, t, 0, 0, .95], [x, -26, hw, t, t, 0, 0, .95]];
const EYE = [-2, 46, 24, 16.5, 21, 14];
M['carpenters-adze'] = slid({ eye: EYE, view: [-1, .4], head: [...block(22, 24, 24), [18, -52, 30, 13, 13], [15, -82, 41, 6.5, 6.5, 0, 0, .85], [17, -120, 49, 4.2, 4.2, 0, 0, .85], ...bev([26, -160, 54, 3, 3, 0, 2, 1], [33, -181, 55.5, 2.8, -2.6, 0, 3, 1])], haft: footHaft(21, 14) });
const peg = (y0, y1, r) => along(turn([[r * 1.7, 0], [r * 1.15, 14], [r, 24], [r * .92, y1 - y0]], 16), [22, y0, 0], [0, 1, 0]);
M['shipwrights-adze'] = slid({ eye: EYE, view: [-1, .4], add: [peg(34, 104, 8.5)], head: [...block(22, 23, 24, 40), [17, -52, 27, 12, 12], [12, -85, 36, 6, 6, 0, 0, .85], [12, -135, 45, 4, 4, 0, 0, .85], ...bev([24, -196, 52, 3, 3, 0, 3, 1], [33, -220, 54, 2.8, -2.6, 0, 5, 1])], haft: footHaft(21, 14) });
M['lipped-adze'] = slid({ mat: 'iron', eye: EYE, view: [.85, .12], gp: 9, n: 22, add: [peg(34, 92, 8)], head: [...block(22, 23, 24, 40), [17, -52, 27, 12, 12], [12, -82, 36, 6, 6, 1, 0, .9], [12, -120, 45, 4, 4, 9, 0, 1], ...bev([20, -170, 50, 2.8, 2.8, 17, 3, 1], [28, -193, 51, 2.6, -2.4, 19, 5, 1])], haft: footHaft(21, 14) });
const SMALL = [-2, 32, 15.5, 11, 13.5, 9.5], hand = (L, h, w) => [[42, 0, h - .8, w - .6, 0, 3], [70, 0, h - 1.5, w - .5, 0, 2.3], [L * .6, 0, h - 1.8, w - .4], [L * .9, 0, h - .8, w - .3], [L - 4, 0, h - .9, w - .5], [L, 0, h - 3.5, w - 3]];
M['gutter-adze'] = slid({ mat: 'iron', eye: SMALL, n: 20, far2: 370, view: [.75, .1], head: [...block(15, 16.5, 18, 36), [14, -34, 20, 9, 9, 2], [11, -58, 25, 5, 5, 11], [12, -95, 28, 3.4, 3.4, 23, 0, 1], ...bev([20, -136, 30, 2.8, 2.8, 31, 5, 1], [26, -154, 30.5, 2.6, -2.4, 33, 8, 1])].map(q => q[1] === 26 || q[1] === -26 ? [q[0], q[1] * .7, ...q.slice(2)] : q), haft: hand(330, 13.5, 9.5) });
M['bowl-adze'] = slid({ eye: SMALL, n: 18, far2: 270, view: [-.95, .35], head: [...block(15, 16.5, 18, 44), [15, -34, 20, 8, 8, 1], [18, -60, 27, 4.4, 4.4, 5], [28, -86, 31, 3.4, 3.4, 10, 3, 1], ...bev([42, -106, 32.5, 2.8, 2.8, 12, 7, 1], [54, -117, 32.5, 2.6, -2.4, 12.5, 9, 1])].map(q => q[1] === 26 || q[1] === -26 ? [q[0], q[1] * .7, ...q.slice(2)] : q), haft: hand(235, 13.5, 9.5) });
M['coopers-adze'] = slid({ eye: [-2, 38, 15.5, 11.5, 13.5, 10], n: 14, far2: 240, view: [-.9, .35], head: [[17, 78, 15, 15, 15, 0, 0, .95], [17, 78, 15, 15, 15, 0, 0, .95], [17, 74, 17.5, 17.5, 17.5, 0, 0, .95], [17, 50, 16, 16, 16, 0, 0, .95], [17, 22, 18, 21, 21, 0, 0, .95], [17, -20, 18, 21, 21, 0, 0, .95], [18, -40, 25, 9, 9], [27, -68, 33, 5.5, 5.5, 0, 0, .9], [48, -96, 38, 4, 4, 1.5, 0, .9], ...bev([78, -113, 41, 3, 3, 2.5, 3, 1], [94, -117, 42, 2.8, -2.6, 3, 5, 1])], haft: hand(200, 13.5, 10) });

// Rounds of cord side by side, each a closed loop round a box x0..x1, z0..z1. dir y
const coil = (x0, x1, z0, z1, ys, r, c = 6) => U(...ys.map(y => sweep(circle(r, 8), roundRect(x0 - r - .1, x1 + r + .1, z0 - r - .1, z1 + r + .1, c, 4).map(([x, z]) => [x, y, z]), { up: [0, 1, 0], ring: true })));
// The same round any shape: pts are [x, z] points that must lie inside the cord.
const wrap = (pts, ys, r) => { const at = Array.from({ length: 26 }, (_, i) => { const a = 2 * PI * i / 26 + .01, d = [cos(a), sin(a)], p = pts.reduce((m, q) => q[0] * d[0] + q[1] * d[1] > m[0] * d[0] + m[1] * d[1] ? q : m); return [p[0] + d[0] * (r + .12), p[1] + d[1] * (r + .12)]; }); return U(...ys.map(y => sweep(circle(r, 8), at.map(([x, z]) => [x, y, z]), { up: [0, 1, 0], ring: true }))); };
const turned = (m, a) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { ...v, solid: v.solid.rotate([0, 0, a]) }]));
const spin = ([x, y, z], a) => [x * cos(rad(a)) - y * sin(rad(a)), x * sin(rad(a)) + y * cos(rad(a)), z];
// A branch with a bend, along points of [x, y, half height, half width, power]. Section square to the path.
const branch = (keys, k = 6, n = 28) => { const S = spline(keys, k); return loft(S.map(([x, y, h, w, p], i) => { const a = S[max(0, i - 1)], b = S[min(S.length - 1, i + 1)], T = unit([b[0] - a[0], b[1] - a[1]]); return oval(h, w, n, max(2, p)).map(([u, v]) => [x - T[1] * u, y + T[0] * u, v]); })); };

M['stirrup-adze'] = () => { const plateX = -7.2, blade = shovel([[plateX / 2, 60, 22, 3.6, 3.5, 0, 0, 1], [plateX / 2, 60, 22, 3.6, 3.5, 0, 0, 1], [plateX / 2, -20, 23, 3.6, 3.5, 0, 0, 1], [plateX / 2, -88, 23, 3.4, 3.4, 0, 0, 1], ...bev([plateX / 2, -96, 23, 3.4, 3.4, 0, 0, 1], [plateX / 2, -110, 23, 3.3, -3.1, 0, 0, 1])]);
  let wood = pillow(spline([[0, 66], [0, 66], [0, -46], [0, -46], [39, -46], [39, -46], [39, -2], [52, 6], [110, 12], [190, 2], [262, -22], [280, -24], [286, -10], [276, 6], [220, 30], [150, 48], [80, 58], [40, 66], [40, 66]], 5, true), 34, 8, { k: 3 });
  wood = D(wood, box(-5, .1, -60, 80, -40, 40)); const wedge = prismZ([[43, -52], [43, -4], [40.2, -4], [34.5, -52]], -14, 14), band = D(rbox(plateX - 4.5, 47.5, -30, -14, -28.5, 28.5, 4), box(plateX - .15, 43.1, -40, 0, -24, 24)); wood = D(wood, prismZ([[43, -60], [43, -3.6], [40.13, -3.6], [33.4, -60]], -14.3, 14.3));
  const [b, e] = grind2(blade, blade.solid);
  return { slide: 'take the blade out', view: [-.75, .35], pieces: { wood: P(wood, 'beech'), blade: P(b, 'dark'), bit: P(e, 'steel'), band: P(band, 'iron'), wedge: P(wedge, 'iron') }, steps: [{ move: [['wedge', [0, -55, 0]]], share: .5 }, ['wood', [0, 115, 0]], { move: [['band wood', [0, 50, 0]], ['wood', [0, 25, 0]]], share: .7 }] }; };

M['elbow-adze'] = () => { const A = 14; // short arm down, grip to the right and down; the blade is tied to the flat front of the arm
  let arm = branch([[17, -128, 11, 16, 3], [17, -128, 11, 16, 3], [17, -100, 15, 17, 3], [17, -40, 16, 18, 2.8], [24, 0, 19, 18, 2.4], [55, 24, 18, 16.5, 2.1], [110, 18, 15.5, 15.5, 2], [200, -22, 14.5, 15.5, 2], [270, -58, 16, 16.5, 2], [300, -74, 18, 17, 2], [312, -80, 14, 13, 2]].map(([x, y, h, w, p]) => [x, y, h, w, p])); arm = D(arm, box(-60, 3, -200, 30, -60, 60));
  const s = shovel([[0, 5, 17, 3, 2.9, 0, 0, 1], [0, 5, 17, 3, 2.9, 0, 0, 1], [0, -60, 19, 3, 2.9, 0, 0, 1], [0, -150, 23, 3, 2.9, 0, 0, 1], ...bev([0, -176, 25, 3, 2.9, 0, 3, 1], [0, -192, 25.5, 2.9, -2.7, 0, 5, 1])]), [b, e] = grind2(s, s.solid);
  const round = (h, w, b) => [...oval(h, w, 40, 3).map(([x, z]) => [17 + x, z]), [-3.1, b], [-3.1, -b], [0, b], [0, -b]], cord = U(wrap(round(17.5, 18.4, 18.8), [-34, -37.4, -40.8, -44.2, -47.6, -51, -54.4], 1.8), wrap(round(15.8, 17.6, 21.2), [-86, -89.4, -92.8, -96.2, -99.6, -103], 1.8));
  return { view: [-.7, .35], pieces: turned({ arm: P(arm, 'beech'), blade: P(b, 'dark'), bit: P(e, 'steel'), ...{ cord: { ...P(cord, 'cord'), many: true } } }, A) }; };
M['toki'] = () => { const s = shovel([[-13, 22, 17, 9, 12.9, 0, 0, .55], [-13, 22, 17, 9, 12.9, 0, 0, .55], [-13, 10, 21, 13, 12.9, 0, 0, .6], [-13, -60, 27, 15, 12.9, 0, 0, .6], [-13, -110, 32, 14, 12.9, 0, 0, .6], [-13, -140, 35, 11, 9, 0, 1, .6], [-15, -172, 36, 5.5, -5, 0, 7, .9], [-15, -176, 36, 4.5, -4.2, 0, 8, 1]], { n: 18 });
  let arm = branch([[16, -92, 9, 14, 2.6], [16, -92, 9, 14, 2.6], [17, -70, 15, 17, 2.6], [18, -20, 17, 19, 2.6], [20, 14, 20, 20, 2.3], [48, 42, 19, 17, 2.1], [100, 46, 15, 14.5, 2], [220, 22, 13.5, 13.5, 2], [340, -8, 14.5, 14, 2], [392, -20, 17, 16, 2], [408, -20, 22, 17, 2], [420, -18, 16, 13, 2]]); arm = D(arm, box(-90, .1, -300, 100, -60, 60));
  const r = 1.7, ys = Array.from({ length: 15 }, (_, i) => -8 - i * 3.2), cord = wrap([...oval(17.6, 19.6, 40, 2.6).map(([x, z]) => [18, 0].map((c, i) => c + [x, z][i])), ...[1, -1].flatMap(k => [[-28.2, 15 * k], [-26, 21 * k], [-23, 27 * k], [0, 27 * k]])], ys, r);
  return { view: [-.7, .35], pieces: turned({ arm: P(arm, 'mahogany'), stone: P(s.solid, 'slate'), cord: { ...P(cord, 'cord'), many: true } }, 6) }; };
M['d-adze'] = () => { const out = spline([[-88, 0], [-88, 0], [88, 0], [88, 0], [95, 22], [84, 62], [60, 88], [20, 95], [-30, 92], [-62, 74], [-82, 36], [-92, 12]], 6, true), hole = spline([[-50, 25], [52, 25], [64, 40], [50, 62], [10, 67], [-28, 64], [-52, 44]], 6, true);
  const wood = pillow(out, 34, 9, { k: 4, holes: [hole] }), s = shovel([[82, -3.6, 21, 3.4, 3.4, 0, 0, 1], [82, -3.6, 21, 3.4, 3.4, 0, 0, 1], [0, -3.6, 21, 3.4, 3.4, 0, 0, 1], [-100, -3.6, 22, 3.4, 3.4, 0, 0, 1], ...bev([-138, -3.6, 23, 3.4, 3.4, 0, 2, 1], [-156, -3.6, 23.5, -3.1, 3.3, 0, 4, 1])]);
  const R = box(-300, -140, -30, 30, -60, 60), b = D(s.solid, R), e = I(s.solid, R), one = x => coil(-7.1, 25.2, -22.9, 22.9, Array.from({ length: 6 }, (_, i) => i * 3.2), 1.7, 2.6).rotate([0, 0, 90]).translate([x, 0, 0]);
  return { view: [-.6, .42], pieces: { wood: P(wood, 'mahogany'), blade: P(b, 'dark'), bit: P(e, 'steel'), cordA: P(one(-29), 'cord'), cordB: P(one(46), 'cord') } }; };

// The handle is bent like a swan's neck, so the blade points back toward the hand. Built with the eye along x, then turned.
M['chona'] = () => { const A = 34; // degrees
  const mid = spline([[-3, 0], [22, 0], [48, 1], [85, -2], [140, -24], [200, -66], [290, -132], [420, -224], [540, -304], [640, -366], [655, -375]], 6), N = mid.length;
  const haft0 = sweep(oval(15, 12, 24, 2.3), mid.map(([x, y]) => [x, y, 0]), { scale: t => t < .1 ? [1.02 - t * .4, 1] : t > .97 ? [.95, 1.05] : [.98, 1.02] });
  const iron = shovel([[16, 26, 15, 13, 13, 0, 0, .9], [16, 26, 15, 13, 13, 0, 0, .9], [16, 22, 18, 16, 16, 0, 0, .9], [16, -20, 19, 16, 16, 0, 0, .9], [16, -36, 24, 8, 8, 0, 0, .85], [17, -56, 34, 4, 4, 0, 0, .85], [20, -90, 43, 3.4, 3.4, 0, 0, .9], ...bev([25, -116, 47, 3, 3, 0, 4, 1], [29, -132, 48.5, 2.8, -2.6, 0, 7, 1])]);
  const body = D(iron.solid, haft0, ...[[.25, 0, 0], [0, .3, 0], [0, -.3, 0], [0, 0, .3], [0, 0, -.3]].map(v => haft0.translate(v))), hole = loft([eyeOval(-20, 16.6, 13.4), eyeOval(33, 15.5, 12.3)]), w = D(body, hole), [b, e] = grind2(iron, w);
  const wedge0 = prismY([[-5, -3.4], [22, -.3], [22, .3], [-5, 3.4]], -15, 15), haft = D(haft0, prismY([[-5, -3.5], [22, -.4], [22, .4], [-5, 3.5]], -40, 40)), wedge = I(wedge0, loft([eyeOval(-4, 14, 11.4), eyeOval(30, 14, 11.4)]));
  return { slide: 'take the head off', view: [-.6, .28], pieces: turned({ head: P(b, 'dark'), bit: P(e, 'steel'), haft: P(haft, 'ash'), wedge: P(wedge, 'walnut') }, A), steps: [{ move: [['wedge', spin([-45, 0, 0], A)]], share: .5 }, ['haft', spin([85, 0, 0], A)]] }; };
M['ben-adze'] = () => { // a wooden head with an iron shoe for the edge; the long handle goes through its upper end
  const H = [-14, 32, 21, 12, 19, 10.5], hole = loft([[-60, 24.5, 13.5], [H[1] + 60, 16.4, 9]].map(([x, h, w]) => eyeOval(x, h, w, 0, 0, 5)));
  const wood0 = shovel([[9, 62, 25, 20, 20, 0, 0, .97], [9, 62, 25, 20, 20, 0, 0, .97], [9, 56, 27.5, 23, 23, 0, 0, .97], [9, 0, 28, 23, 23, 0, 0, .97], [9, -90, 27, 19, 19, 0, 0, .97], [11, -150, 26, 14, 14, 0, 0, .97], [11, -150, 26, 14, 14, 0, 0, .97], [11, -150.2, 23, 10, 10, 0, 0, .97], [11, -150.2, 23, 10, 10, 0, 0, .97], [12.5, -205, 21.5, 5, 5, 0, 0, .97]], { k: 3 }).solid;
  const sh = shovel([[11, -150.4, 26, 14, 14, 0, 0, .97], [11, -150.4, 26, 14, 14, 0, 0, .97], [13, -210, 29, 8.5, 8.5, 0, 0, .95], [16, -255, 33, 4, 4, 0, 0, .95], ...bev([18, -272, 34.5, 3, 3, 0, 2, 1], [20, -290, 35.5, 2.8, -2.6, 0, 4, 1])]);
  const pocket = shovel([[11, -140, 23.6, 10.6, 10.6, 0, 0, .97], [11, -150.2, 23.2, 10.2, 10.2, 0, 0, .97], [12.5, -205.4, 21.7, 5.2, 5.2, 0, 0, .97]], { k: 1 }).solid, [b, e] = grind2(sh, D(sh.solid, pocket));
  const at = x => { const t = (x + 60) / (H[1] + 120); return [lerp(24.5, 16.4, t) - .12, lerp(13.5, 9, t) - .12]; }, q = x => [x, 0, ...at(x), 0, 5];
  const haft = shaftSolid([q(-20), ...shaft([q(-14), q(34), [60, 0, 17.5, 9.6, 0, 3], [120, 0, 16, 10.5], [420, 0, 14.5, 12], [800, 0, 15, 13], [812, 0, 12.5, 10.5]])]);
  return { slide: 'take the blade off', view: [-.85, .35], pieces: { head: P(D(wood0, hole), 'oak', 'y'), shoe: P(b, 'dark'), bit: P(e, 'steel'), haft: P(haft, 'ash') }, steps: [['head haft', [0, 100, 0]]] }; };

// Twybil: an upright axe blade at one end, a narrow blade across at the other, the socket between them.
M['twybil'] = () => { const L = skin([[-16, -24, 14, -24, 0, -7, 7, .95], [-16, -24, 14, -24, 0, -7, 7, .95], [-15, -70, 15, -70, 0, -6.5, 6.5, .92], [-16, -110, 22, -110, 0, -5, 5, .85], [-20, -150, 40, -150, 0, -3.6, 3.6, .85], ...bev([-22, -176, 47, -176, 2, -2.8, 2.8, 1], [-23, -190, 49, -190, 3, -EDGE, EDGE, 1])]).rotate([0, 0, -90]);
  const Rr = shovel([[-28, 1, 7, 15, 15, 0, 0, .95], [-28, 1, 7, 15, 15, 0, 0, .95], [60, 1, 7, 13, 13, 0, 0, .95], [120, -1, 9, 9, 9, 0, 0, .95], [165, -13, 12, 6, 6, 0, 0, .95], [196, -36, 14, 4, 4, 0, 0, .95], ...bev([210, -58, 15, 3, 3, 0, 0, 1], [217, -74, 15.5, -2.8, 3, 0, 1, 1])]).solid;
  const sock = turn([[14, -15], [17, 0], [18.5, 40], [21.5, 105], [21.5, 105]], 36), bore = turn([[13.4, 14], [18.8, 106]], 36), whole = D(U(L, Rr, sock), bore), cutL = box(-300, -177.5, -99, 99, -50, 50), cutR = box(150, 300, -200, -57, -50, 50), B = U(cutL, cutR);
  const wood = turn(spline([[13.2, 14.2], [13.2, 14.2], [18.6, 105.6], [18.6, 105.6], [19.5, 125], [18, 175], [19, 225], [17.5, 246], [10, 252]], 5), 36);
  return { slide: 'take the handle out', view: [-.6, .38], pieces: { iron: P(D(whole, B), 'dark'), edgeA: P(I(whole, cutL), 'steel'), edgeB: P(I(whole, cutR), 'steel'), wood: P(wood, 'ash', 'y') }, steps: [['wood', [0, 130, 0]]] }; };
M['bisaigue'] = () => { const bar = shovel([[-575, -5, 27, .12, .12, 0, -3, 1], [-575, -5, 27, .12, .12, 0, -3, 1], [-545, -5, 26, .3, 9.6, 0, -2, .97], [-545, -5, 26, .3, 9.6, 0, -2, .97], [-470, -5, 23, .3, 10.3, 0, 0, .96], [-380, -5, 20, .3, 10.6, 0, 0, .95], [0, -5, 20, .3, 11, 0, 0, .95], [360, -5, 20, .3, 10.6, 0, 0, .95], [400, -5, 20, .3, 14, 0, 0, .95], [400, -5, 20, .3, 14, 0, 0, .95], [520, -5, 19, .3, 13, 0, 0, .97], [520, -5, 19, .3, 13, 0, 0, .97], [522, -5, 19, .3, 13, 0, 0, .97]], { k: 3 }).solid;
  const nose = prismY([[521, -18.9], [575, 18.4], [575, 18.9], [521, 18.9]], -5.25, 7.9), sock = D(turn([[9, 14], [13, 34], [15, 60], [18, 190], [18, 190]], 36), turn([[12, 62], [15.6, 191]], 36)).rotate([90, 0, 0]).translate([0, 6, 0]), root = hull([box(-26, 26, -5.2, 5.7, 14, 19.6), cylZ(12.4, 30, 36, 0, 6, 28)]), whole = U(bar, nose, sock, root);
  const cA = box(-600, -545, -99, 99, -99, 99), cB = prismY([[500, -26], [620, 57], [620, -60], [500, -60]], -50, 50), B = U(cA, cB);
  return { view: [-.62, .62], pieces: { bar: P(D(whole, B), 'dark'), edgeA: P(I(whole, cA), 'steel'), edgeB: P(I(whole, cB), 'steel') } }; };

/* ---------- splitting ---------- */
M['splitting-maul'] = hung({ eye: [0, 66, 27, 10.5], view: [-.75, .36], head: [[6, 60, 60, 60, 0, -25, 25, .95], [6, 60, 60, 60, 0, -25, 25, .95], [3, 55, 63, 55, 0, -29, 29, .96], [2, 25, 64, 25, 0, -28, 28, .96], [1, -10, 65, -10, 0, -31, 31, .96], [0, -38, 66, -38, 0, -31, 31, .95], [-2, -75, 68, -75, 0, -20, 20, .92], [-5, -112, 71, -112, 1, -9, 9, .9], ...bev([-6, -124, 72, -124, 3, -5.5, 5.5, 1], [-7, -137, 73, -137, 5, -.4, .4, 1])], haft: straight(66, 860, 27, 10.5, 1.05) });
// Knife skin: stations of [back x, back y, edge x, edge y, thickness], from the handle to the tip. grind is where the bevel begins (0 back, 1 edge).
const knife = (keys, o = {}) => { const g = o.g || .8, us = o.part === 'edge' ? [g, 1] : [0, .02, .3, g], S = spline(keys, o.k || 6); return loft(S.map(([bx, by, ex, ey, t]) => { const h = u => u === 0 ? t * .4 : u < g + 1e-6 ? t / 2 * (1 - .25 * u) : .15, p = (u, z) => [lerp(bx, ex, u), lerp(by, ey, u), z]; return [...us.map(u => p(u, h(u))), ...[...us].reverse().map(u => p(u, o.one ? -t / 2 : -h(u)))]; })); };
M['billhook'] = () => { const K = [[-4, 17, -4, -17, 6.5], [-4, 17, -4, -17, 6.5], [-30, 22, -28, -22, 6.5], [-90, 28, -86, -40, 6], [-150, 28, -145, -44, 5.5], [-195, 20, -184, -40, 5], [-228, -2, -205, -44, 4.6], [-246, -34, -222, -58, 4], [-251, -58, -237, -72, 3], [-250.5, -76, -248.5, -78, 1.6], [-250.5, -76, -248.5, -78, 1.6]], blade0 = knife(K);
  const tang = loft([[-6, 11, 3], [2, 6, 3.2], [100, 2, 1.6]].map(([x, h, w]) => roundRect(-h, h, -w, w, 1, 2).map(([a, b]) => [x, a, b]))), b = U(blade0, tang), e = D(knife(K, { part: 'edge' }), b);
  const S = shaft([[9.2, 0, 13, 13], [9.2, 0, 13, 13], [30, 0, 15.5, 14.5], [70, 1, 17.5, 15.5], [110, 0, 16, 14.5], [135, -3, 18, 16], [152, -5, 20, 17.5], [160, -5, 13, 12]]), hole = tang.translate([.2, 0, 0]);
  const grip = D(shaftSolid(S), tang.scale([1, 1.06, 1.12]), hole), cap = D(along(turn([[13.8, 0], [15.2, 8.9]], 32).rotate([0, 0, 0]), [0, 0, 0], [1, 0, 0]), tang.scale([1, 1.06, 1.12]));
  return { slide: 'pull the handle off', view: [-.45, .32], pieces: { blade: P(b, 'dark'), edge: P(e, 'steel'), ring: P(cap, 'steel'), grip: P(grip, 'ash') }, steps: [['grip ring', [120, 0, 0]]] }; };
M['nata'] = () => { const K = [[-6, 23, -6, -20, 7], [-6, 23, -6, -20, 7], [-24, 24, -22, -27, 7], [-24, 24, -22, -27, 7], [-100, 24, -100, -28, 7], [-184, 24, -184, -29, 6.6], [-184, 24, -184, -29, 6.6], [-187, 21, -187, -28, 6], [-187, 21, -187, -28, 6]], blade0 = knife(K, { g: .72 });
  const tang = loft([[-8, 13, 3.2], [2, 9, 3.2], [105, 5, 2]].map(([x, h, w]) => roundRect(-h, h, -w, w, 1, 2).map(([a, b]) => [x, a, b]))), pins = [45, 85].map(x => cylZ(3, -15, 15, x, 0, 20)), room = tang.scale([1, 1.04, 1.12]), holes = [45, 85].map(x => cylZ(3.15, -30, 30, x, 0, 20)), b = D(U(blade0, tang), ...holes), e = D(knife(K, { g: .72, part: 'edge' }), b);
  const S = shaft([[14.2, 0, 16, 12], [14.2, 0, 16, 12], [60, 0, 16, 12.5], [130, 0, 16.5, 13], [158, -1, 18.5, 14], [166, -1, 14, 10.5]]), grip = D(shaftSolid(S), room, tang, ...holes), ring = D(loft([0, 14].map(x => oval(17, 13, 32, 2.2).map(([a, b]) => [x, a, b]))), room, tang);
  const pin = I(U(...pins), shaftSolid(S)), one = i => D(pin, box(i ? -50 : 65, i ? 65 : 300, -50, 50, -50, 50));
  return { slide: 'take apart', view: [-.45, .32], pieces: { blade: P(b, 'dark'), edge: P(e, 'steel'), ring: P(ring, 'black'), grip: P(grip, 'whiteoak'), pinA: P(one(0), 'steel'), pinB: P(one(1), 'steel') }, steps: [{ move: [['pinA pinB', [0, 0, 55]]], share: .5 }, ['grip', [125, 0, 0]], { move: [['ring', [118, 0, 0]], ['grip', [25, 0, 0]]], share: .8 }] }; };
M['froe'] = () => { const y0 = -21, y1 = 21, r = y => lerp(17.4, 15.2, (y - y0) / (y1 - y0)), blade = skin([[12, 19, 318, 19, 0, -4.7, 4.7, 1], [12, 19, 318, 19, 0, -4.7, 4.7, 1], [12, -8, 320, -8, 0, -4.2, 4.2, 1], ...bev([12, -9, 320, -9, 0, -4.2, 4.2, 1], [12, -20, 317, -20, 0, -.5, .5, 1])], { n: 4, k: 2 });
  const ring = U(turn([[22, y0], [22.5, 0], [21, y1]], 40), hull([box(14, 19, -19, 19, -11, 11), box(38, 44, -8, 19, -4.6, 4.6)])), bore = turn([[r(y0 - 20), y0 - 20], [r(y1 + 20), y1 + 20]], 40), whole = D(U(blade, ring), bore), cut = box(24, 400, -40, -9, -20, 20);
  const c = .15, wood = turn(spline([[15.5, y0 - 16], [15.5, y0 - 16], [18.2, y0 - 12], [r(y0 - 5) - c, y0 - 5], [r(y0 - 5) - c, y0 - 5], [r(y0) - c, y0], [r(y1) - c, y1], [r(y1) - c, y1], [14.6, 45], [13.6, 130], [14.4, 280], [14.6, 370], [13.4, 398], [8, 406]], 4), 40);
  return { slide: 'slide the blade off', view: [-.45, .3], pieces: { iron: P(D(whole, cut), 'dark'), edge: P(I(whole, cut), 'steel'), wood: P(wood, 'ash', 'y') }, steps: [['iron edge', [0, 250, 0]]] }; };
M['froe-club'] = () => { const m = turn(spline([[40, 0], [40, 0], [50, 7], [54, 60], [50, 120], [51, 165], [55, 225], [52, 262], [30, 292], [18, 318], [16.5, 380], [17, 450], [19, 505], [17, 524], [8, 530]], 5), 40);
  const flats = Array.from({ length: 7 }, (_, i) => box(50.5 + (i % 3) * .7, 90, -10, 262, -60, 60).rotate([0, i * 51.4 + (i % 2) * 9, 0])); return { view: [-.55, .4], pieces: { club: P(D(m, ...flats).rotate([0, 0, -90]), 'beech') } }; };
// A round of wood with its bark as two pieces. Axis z.
const log = (R, z0, z1, t = 7, n = 56) => ({ wood: cylZ(R - t, z0, z1, 0, 0, n), bark: D(cylZ(R, z0, z1, 0, 0, n), cylZ(R - t, z0 - 1, z1 + 1, 0, 0, n)) });
M['splitting-wedge'] = () => { const L = 430, R = 105, lg = log(R, 0, L, 8), put = m => m.rotate([0, 90, 0]), half = (m, s) => I(put(m), box(-1, L + 1, -200, 200, s > 0 ? .1 : -200, s > 0 ? 200 : -.1));
  const wl = 215, hw = 19, s0 = 26, W = hull([prismZ([[s0 - wl, -31], [s0 - wl, 31], [s0 - wl + 14, 33], [s0 - wl + 14, -33]], -hw + 1.5, hw - 1.5), prismZ([[s0 - wl + 3, -33], [s0 - wl + 3, 33], [s0 - wl + 14, 33], [s0 - wl + 14, -33]], -hw, hw), prismZ([[s0 - 1, -34], [s0 - 1, 34], [s0, 34], [s0, -34]], -.5, .5)]);
  const open = s => Math.asin(((.5 + (hw - .5) * (s + 1) / (wl - 14)) + .35) / L), a0 = open(s0), t = (m, s, a = a0) => m.translate([-L, 0, 0]).rotate([0, s * a * 180 / PI, 0]).translate([L, 0, 0]), go = 150;
  const swing = s => k => ({ deg: s * (open(s0 + go * k) - a0) * 180 / PI });
  return { slide: 'drive the wedge in', view: [-.95, .5], pieces: { woodA: P(t(half(lg.wood, 1), 1), 'green'), barkA: P(t(half(lg.bark, 1), 1), 'bark'), woodB: P(t(half(lg.wood, -1), -1), 'green'), barkB: P(t(half(lg.bark, -1), -1), 'bark'), wedge: P(W, 'steel') },
    steps: [{ path: [['woodA barkA', [L, 0, 0], [0, 1, 0], swing(1)], ['woodB barkB', [L, 0, 0], [0, 1, 0], swing(-1)], ['wedge', [0, 0, 0], [0, 1, 0], k => ({ d: [go * k, 0, 0] })]] }] }; };
M['beetle'] = () => { const R = 78, H = 132, eye = [-R - 10, R, 19, 15], body = turn([[R - 13, -H], [R - 8, -H + 4], [R - 7.2, -H + 12], [R - 7.2, -H + 40], [R - 7.2, -H + 40], [R - 1, -H + 46], [R, 0], [R - 1, H - 46], [R - 7.2, H - 40], [R - 7.2, H - 12], [R - 8, H - 4], [R - 13, H]], 56), ringAt = s => D(cylY(R - .5, s > 0 ? H - 39.8 : -H + 14, s > 0 ? H - 14 : -H + 39.8, 56), cylY(R - 7, -H - 1, H + 1, 56));
  const hole = loft([eyeOval(-R - 20, 20.6, 16.4), eyeOval(R + 1, 19.2, 15.2), eyeOval(R + 60, 19.2, 15.2)]), head = D(body, hole), V = q => prismY([[-R - 9, -4.5 - q], [R - 40, -.3 - q], [R - 40, .3 + q], [-R - 9, 4.5 + q]], -40, 40);
  const haft0 = loft([eyeOval(-R - 5, 18, 14), eyeOval(-R - 3, 19, 15), eyeOval(R + .5, 19, 15), ...spline([[R + 1, 0, 19, 15], [R + 14, 0, 23, 19], [R + 60, 0, 20, 17], [R + 350, 0, 16.5, 15.5], [R + 640, 0, 17, 16], [R + 700, 0, 19, 18], [R + 712, 0, 15, 14]], 5).map(([x, y, h, w]) => eyeOval(x, h, w, y))]);
  const haft = fit(D(haft0, V(.1)), head, [.2, 0, 0], [-6, 0, 0]), wedge = I(V(0), loft([eyeOval(-R - 6, 19, 15), eyeOval(R, 19, 15)]));
  return { slide: 'take the head off', view: [-.7, .4], pieces: { head: P(head, 'oak', 'y'), top: P(ringAt(1), 'iron'), low: P(ringAt(-1), 'iron'), haft: P(haft, 'ash'), wedge: P(wedge, 'walnut') }, steps: [{ move: [['wedge', [-140, 0, 0]]], share: .5 }, ['wedge head top low', [-230, 0, 0]]] }; };

// Riving brake: a tripod with two rails. The billet goes over the front rail and under the back rail.
M['splitting-brake'] = () => { const q = 34, rr = 38, pin = 11, H = 1230, legL = y => [lerp(-640, 70, y / H), y, lerp(0, 36, y / H)], legR = y => [lerp(640, -70, y / H), y, lerp(0, -36, y / H)], tall = 1330;
  const LL = rod(legL(0), legL(tall), q + 3, 32, q - 5), RR = rod(legR(0), legR(tall), q + 3, 32, q - 5), yF = 560, yB = 690, gap = q + rr + .6;
  const at = (f, y, s) => { const p = f(y); return [p[0], y, p[2] + s * gap]; }, ext = (a, b, k) => { const d = unit(vsub(b, a)); return [vadd(a, d, -k), vadd(b, d, k)]; };
  const fa = at(legL, yF, 1), fb = at(legR, yF, 1), ba = at(legL, yB, -1), bb = at(legR, yB, -1), front0 = rod(...ext(fa, fb, 130), rr, 32, rr - 4), back0 = rod(...ext(ba, bb, 190), rr, 32, rr - 4);
  const pn = (p, r, z0, z1) => cylZ(r, z0, z1, p[0], p[1], 20), P4 = [[fa, 1], [fb, 1], [ba, -1], [bb, -1]].map(([p, s]) => [p, ...(s > 0 ? [p[2] - gap - 58, p[2] + 58] : [p[2] - 58, p[2] + gap + 58])]), bores = U(...P4.map(([p, a, b]) => pn(p, pin + .2, a - 60, b + 60)));
  const third0 = rod([20, 0, -560], [2, 1168, -72], q + 3, 32, q - 6), third = fit(third0, U(LL, RR), [0, .3, 0], [0, 0, .3]);
  const cx = 118, zf = lerp(fa[2], fb[2], (cx - fa[0]) / (fb[0] - fa[0])), zb = lerp(ba[2], bb[2], (cx - ba[0]) / (bb[0] - ba[0])), T = 104; // slope of a billet that touches the front rail from above and the back rail from below
  let a = 20; const need = a => { const c = cos(rad(a)), s = sin(rad(a)), n = [0, c, -s], f = dot3(n, [0, yF, zf]) + rr, b = dot3(n, [0, yB, zb]) - rr; return b - f; }; for (let k = 0; k < 60; k++) a -= (need(a) - T - 1.2) * .1;
  const c = cos(rad(a)), sn = sin(rad(a)), low = c * yF - sn * zf + rr + .6; // the billet lies along (0, sin a, cos a)
  const bil = hull([cbox(-58, 58, low, low + T - .6, -380, 470, 5)]).rotate([-a, 0, 0]).translate([cx, 0, 0]);
  const go = 330, v = [0, sn * go, c * go];
  return { slide: 'pull the wood out', view: [.8, .25], pieces: { legA: P(D(LL, bores), 'ash', 'y'), legB: P(D(RR, bores), 'ash', 'y'), legC: P(third, 'ash', 'y'), front: P(D(front0, bores), 'ash'), back: P(D(back0, bores), 'ash'), ...Object.fromEntries(P4.map(([p, z0, z1], i) => ['pin' + i, P(pn(p, pin, z0, z1), 'oak', 'z')])), wood: P(bil, 'green', 'z') }, steps: [['wood', v]] }; };
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* ---------- log tools ---------- */
M['bark-spud'] = () => { const keys = [[70, 0, 13, 12, 12, 0, 0, .3], [70, 0, 13, 12, 12, 0, 0, .3], [30, 0, 15, 10, 10, 0, 0, .3], [0, -1, 24, 6, 6, 0, 0, .7], [-35, -4, 38, 3.6, 3.6, -3, 2, .9], [-80, -8, 44, 3, 3, -8, 5, 1], ...bev([-118, -7, 43, 2.8, 2.8, -11, 12, 1], [-134, -5.5, 41, -2.5, 2.7, -11.5, 17, 1])], sh = shovel(keys, { n: 20 });
  const sock = along(turn([[13, 0], [17, 40], [21, 150], [21, 150]], 36), [50, 0, 0], [1, 0, 0]), bore = along(turn([[11.4, 50], [18.4, 151]], 36), [50, 0, 0], [1, 0, 0]), whole = D(U(sh.solid, sock), bore);
  const zx = sh.line.map(([x, , z]) => [x, z]), R = prismY([...zx, [-400, zx.at(-1)[1] + 60], [-400, zx[0][1] - 60]], -60, 60);
  const wood = along(turn(spline([[11.2, 50.3], [11.2, 50.3], [18.1, 150], [18.1, 150], [19.5, 175], [17, 330], [17, 640], [19, 760], [18.5, 790], [10, 800]], 5), 36), [50, 0, 0], [1, 0, 0]);
  return { slide: 'take the handle out', view: [-.85, .5], pieces: { iron: P(D(whole, R), 'dark'), edge: P(I(whole, R), 'steel'), wood: P(wood, 'ash') }, steps: [['wood', [170, 0, 0]]] }; };

// Handle with a swinging hook that holds a log against it. The handle lies along x, the log is under it with its axis along z.
const hooker = kind => () => { const R = 120, C = [92, -153.5, 0], piv = [262, -24, 0], py = -51.5, spike = kind === 'peavey';
  const wood0 = along(turn(spline([[26, 4], [26, 4], [30, 60], [30, 60], [31, 200], [32, 330], [29, 520], [21, 900], [19, 1160], [21, 1225], [19, 1245], [10, 1252]], 5), 40), [0, 0, 0], [1, 0, 0]);
  const woodG = wood0.scale([1, 1.004, 1.004]), cone = (r, L) => along(turn([[r[0], 0], [r[1], L]], 40), [0, 0, 0], [1, 0, 0]);
  const nose = spike ? U(D(cone([29, 33], 118).translate([-14, 0, 0]), woodG), along(turn([[14, 0], [11, 60], [6, 130], [1.2, 168]], 24), [-12, 0, 0], [-1, 0, 0])) : D(U(cone([32.4, 33], 66).translate([-6, 0, 0]), hull([box(-6, 26, -31, -20, -11, 11), box(2, 6, -65, -60, -2.5, 2.5)])), woodG);
  const band = D(U(along(turn([[34.5, 236], [34.5, 288]], 40), [0, 0, 0], [1, 0, 0]), ...[-1, 1].map(s => hull([box(240, 284, -34, -20, s > 0 ? 9.4 : -17, s > 0 ? 17 : -9.4), cylZ(13, s > 0 ? 9.4 : -17, s > 0 ? 17 : -9.4, piv[0], py, 24)]))), woodG), bolt = U(cylZ(5.5, -19, 19, piv[0], py, 24), ...[-1, 1].map(s => cylZ(9, s > 0 ? 17.1 : -22, s > 0 ? 22 : -17.1, piv[0], py, 24)));
  const bandS = D(band, cylZ(5.7, -40, 40, piv[0], py, 24));
  const hp = -24, tip = [C[0] + (R - 7) * cos(rad(hp)), C[1] + (R - 7) * sin(rad(hp))], path = spline([[piv[0], py], [piv[0] + 14, py - 50], [piv[0] + 14, py - 110], [piv[0] - 6, py - 158], [tip[0] + 26, tip[1] - 13], tip], 6);
  const hook = D(U(sweep(roundRect(-11, 11, -8, 8, 2, 2), path.map(([x, y]) => [x, y, 0]), { scale: t => t > .72 ? [lerp(1, .12, (t - .72) / .28), lerp(1, .3, (t - .72) / .28)] : [1, 1] }), cylZ(15, -8, 8, piv[0], py, 28)), cylZ(5.7, -40, 40, piv[0], py, 24));
  const lg = log(R, -210, 210, 7, 64), cut = U(...(kind === 'jack' ? [along(turn([[35.3, 40], [35.3, 100]], 40), [0, 0, 0], [1, 0, 0])] : []), hook, hook.translate([.3, 0, 0]), hook.translate([0, .3, 0]), nose, nose.translate([.2, 0, 0])), w = D(lg.wood.translate(C), cut), b = D(lg.bark.translate(C), cut);
  const all = 'wood nose band bolt hook log bark', base = { nose: P(nose, 'dark'), wood: P(D(wood0, along(cylY(30, -20, 4, 8), [0, 0, 0], [1, 0, 0])), 'ash'), band: P(bandS, 'dark'), bolt: P(bolt, 'steel'), hook: P(hook, 'dark'), log: P(w, 'green', 'z'), bark: P(b, 'bark', 'z') };
  if (kind !== 'jack') return { slide: 'roll the log', view: [-.42, .3], pieces: base, steps: [{ path: [[all, C, [0, 0, 1], t => ({ deg: 48 * t, d: [-R * rad(48 * t), 0, 0] })]] }] };
  // the stand is on the side of the handle away from the log
  const fx = 70, stand0 = U(rod([fx, 26, 0], [fx, 262, 0], 13, 24), hull([box(fx - 14, fx + 14, 255, 268, -95, 95), box(fx - 9, fx + 9, 255, 272, -90, 90)]), D(along(turn([[35, 44], [35, 96]], 40), [0, 0, 0], [1, 0, 0]))), stand = D(stand0, woodG, nose, nose.translate([.2, 0, 0]));
  const pts = [[fx - 14, 272], [fx + 14, 272], [1252, 14], [1160, 20]], rot = (p, a) => [C[0] + (p[0] - C[0]) * cos(a) - (p[1] - C[1]) * sin(a), C[1] + (p[0] - C[0]) * sin(a) + (p[1] - C[1]) * cos(a)];
  const turn0 = 82, solidAt = m => m.translate([-C[0], -C[1], 0]).rotate([0, 0, turn0]).translate([C[0], C[1], 0]);
  return { jack: { base: { ...base, stand: P(stand, 'dark') }, C, R, pts, rot, all: all + ' stand', solidAt, turn0 } }; };
M['cant-hook'] = hooker('cant');
M['peavey'] = hooker('peavey');
M['timberjack'] = () => { const { base, C, R, pts, rot, all, solidAt, turn0 } = hooker('jack')().jack, floor = C[1] - R; let x = 0, pa = null; const seat = a => { const q = pts.map(p => rot(p, rad(a))), low = min(floor, ...q.map(p => p[1])); return { up: floor - low, i: low < floor - 1e-6 ? q.findIndex(p => p[1] === low) : -1, q }; };
  // turn from upright (turn0) through 180 degrees less the lean, so that the handle ends on the ground with the log above it
  let end = turn0; for (let a = turn0; a < turn0 + 130; a += .05) { const s = seat(a), foot = min(s.q[0][1], s.q[1][1]), hand = min(s.q[2][1], s.q[3][1]); end = a; if (a > turn0 + 40 && hand <= foot) break; }
  const N = 480, T = [[turn0, 0, 0]]; let last = seat(turn0); for (let k = 1; k <= N; k++) { const a = lerp(turn0, end, k / N), s = seat(a); x += s.i < 0 ? -R * rad((end - turn0) / N) : -(s.q[s.i][0] - last.q[s.i][0]); T.push([a, x, s.up]); last = s; }
  return { slide: 'lift the log', view: [.45, .25], pieces: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, { ...v, solid: solidAt(v.solid), grain: v.grain === 'x' ? 'y' : v.grain }])), steps: [{ path: [[all, C, [0, 0, 1], t => { const q = T[Math.round(t * N)]; return { deg: q[0] - turn0, d: [q[1], q[2], 0] }; }]] }] }; };

M['timber-dog'] = () => { const R = 120, A = [95, 250], B = [370, 35], d = unit([B[0] - A[0], B[1] - A[1]]), p = [d[1], -d[0]].map(v => v * (d[1] < 0 ? 1 : -1)), tip = Q => [Q[0] + p[0] * 78, Q[1] + p[1] * 78], bar = pts => sweep(roundRect(-9, 9, -9, 9, 2.5, 2), pts.map(([x, y]) => [x, y, 0]), { scale: t => { const e = min(t, 1 - t) / .16; return e < 1 ? lerp(.08, 1, e) : 1; } });
  const near = (Q, k, s) => [Q[0] + p[0] * k + d[0] * s, Q[1] + p[1] * k + d[1] * s], path = spline([tip(A), tip(A), near(A, 52, 0), near(A, 22, 0), near(A, 6, 5), near(A, 0, 22), near(A, 0, 45), near(B, 0, -45), near(B, 0, -22), near(B, 6, -5), near(B, 22, 0), near(B, 52, 0), tip(B), tip(B)], 4), dog = bar(path).translate([0, 0, 120]);
  const lg = log(R, -190, 260, 7, 64), room = U(dog, dog.translate([.2, 0, 0]), dog.translate([0, .2, 0]), dog.translate([-p[0] * 5, -p[1] * 5, 0]), dog.translate([-p[0] * 10, -p[1] * 10, 0])), sl = cbox(-230, 480, -130, -.1, 45, 195, 4);
  return { slide: 'pull the dog out', view: [.5, .35], pieces: { dog: P(dog, 'iron'), log: P(D(lg.wood.translate([0, R, 0]), room), 'green', 'z'), bark: P(D(lg.bark.translate([0, R, 0]), room, sl), 'bark', 'z'), rest: P(D(sl, room), 'oak') }, steps: [['dog', [-p[0] * 130, -p[1] * 130, 0]]] }; };

const hoop = (R, r, n = 48) => Manifold.revolve([circle(r, 14).map(([a, b]) => [R + a, b])], n); // ring in the xy plane
// Scissor tongs over a log, axis z. Two arms cross at the pivot (0,0); two links join them to one pin above. Closing lifts the pin.
const tongs = o => { const { R, uy, ux, link, w = 13 } = o, Cy = -(o.drop || R + 62), t = w / 2, a1 = 8, tip = [cos(rad(o.at || -14)) * (R - 11), Cy + sin(rad(o.at || -14)) * (R - 11)];
  const curve = s => spline([[-ux * s, uy], [-ux * .45 * s, uy * .5], [0, 0], [R * .62 * s, Cy + R * 1.12], [(R + 34) * s, Cy + R * .55], [(R + 42) * s, Cy], [(R + 28) * s, tip[1] - 26], [(R + 12) * s, tip[1] - 14], [tip[0] * s, tip[1]]], 6);
  const arm = (s, z) => D(U(sweep(roundRect(-11, 11, z - t + .15, z + t - .15, 2, 2), curve(s).map(([x, y]) => [x, y, 0]), { scale: q => q > .84 ? [lerp(1, .1, (q - .84) / .16), 1] : [1, 1] }), cylZ(19, z - t + .15, z + t - .15, 0, 0, 32), cylZ(15, z - t + .15, z + t - .15, -ux * s, uy, 28)), cylZ(7.2, -60, 60, 0, 0, 24), cylZ(6.2, -60, 60, -ux * s, uy, 24));
  // positions when closed; open is found by turning the arms by g degrees
  const up = g => { const a = rad(g), x = ux * cos(a) + uy * sin(a), y = uy * cos(a) - ux * sin(a); return [x, y, y + Math.sqrt(max(0, link * link - x * x))]; }, shut = up(0), z1 = 1.5 * w;
  const lk = (s, z) => { const p = [-ux * s, uy], q = [0, shut[2]]; return D(U(hull([cylZ(9, z - t + .15, z + t - .15, ...p, 20), cylZ(9, z - t + .15, z + t - .15, ...q, 20)]), cylZ(14, z - t + .15, z + t - .15, ...p, 28), cylZ(14, z - t + .15, z + t - .15, ...q, 28)), cylZ(6.2, -60, 60, ...p, 24), cylZ(6.2, -60, 60, ...q, 24)); };
  const pin = (x, y, z0, z1, r) => U(cylZ(r, z0, z1, x, y, 24), cylZ(r + 5, z0 - 5, z0, x, y, 24), cylZ(r + 5, z1, z1 + 5, x, y, 24));
  const parts = { armA: arm(1, -t), armB: arm(-1, t), pivot: pin(0, 0, -w, w, 7), linkA: lk(1, -z1), linkB: lk(-1, z1), pinA: pin(-ux, uy, -2 * w, 0, 6), pinB: pin(ux, uy, 0, 2 * w, 6), top: pin(0, shut[2], -2 * w, 2 * w, 6) };
  const lg = log(R, -o.half, o.half, 7, 64), room = U(parts.armA, parts.armB, ...[.25, .8, 1.4, 2, 2.7, 3.4, 4.2, 5, 6, 7, 8].flatMap(g => [parts.armA.rotate([0, 0, g]), parts.armB.rotate([0, 0, -g])])), wood = D(lg.wood.translate([0, Cy, 0]), room), bark = D(lg.bark.translate([0, Cy, 0]), room);
  const g1 = o.open, spread = k => { const g = g1 * k; return { g, u: up(g) }; }; // k = 1 open, 0 shut
  // arm A opens by turning its claw outward: anticlockwise for the claw on the right
  const angL = u => Math.atan2(u[0], u[2] - u[1]) * 180 / PI, base = angL(shut);
  const steps = (extra, lift, lifted) => [{ path: [[['armA'], [0, 0, 0], [0, 0, 1], k => ({ deg: spread(1 - k).g })], [['armB'], [0, 0, 0], [0, 0, 1], k => ({ deg: -spread(1 - k).g })],
    [['pinA'], [0, 0, 0], [0, 0, 1], k => { const u = spread(1 - k).u; return { d: [-u[0] + ux, u[1] - uy, 0] }; }], [['pinB'], [0, 0, 0], [0, 0, 1], k => { const u = spread(1 - k).u; return { d: [u[0] - ux, u[1] - uy, 0] }; }],
    [['linkA'], [-ux, uy, 0], [0, 0, 1], k => { const u = spread(1 - k).u; return { deg: -(angL(u) - base), d: [-u[0] + ux, u[1] - uy, 0] }; }], [['linkB'], [ux, uy, 0], [0, 0, 1], k => { const u = spread(1 - k).u; return { deg: angL(u) - base, d: [u[0] - ux, u[1] - uy, 0] }; }],
    [['top', ...extra], [0, 0, 0], [0, 0, 1], k => ({ d: [0, spread(1 - k).u[2] - shut[2], 0] })]] }, { move: [[[...Object.keys(parts), ...extra, 'wood', 'bark'], [0, lift, 0]]], share: .6 }];
  return { parts, wood, bark, top: shut[2], steps, spread, shut, ux, uy, angL, base, w }; };
// The model starts open: every part is built in its open place, and the paths run from there.
const tongModel = (T, more, view, slide, lift) => { const o = T.spread(1), S = T.steps(Object.keys(more), lift), place = {}, dz = {};
  for (const [ps, c, ax, f] of S[0].path) { const q = f(0), m = v => v.translate(c.map(x => -x)).rotate([0, 0, q.deg || 0]).translate(vadd(c, q.d || [0, 0, 0])); for (const p of ps) { place[p] = m; dz[p] = q; } }
  const path = S[0].path.map(([ps, c, ax, f]) => { const q0 = f(0), d0 = q0.d || [0, 0, 0]; return [ps, vadd(c, d0), ax, k => { const q = f(k); return { deg: (q.deg || 0) - (q0.deg || 0), d: vsub(q.d || [0, 0, 0], d0) }; }]; });
  const mat = { pivot: 'steel', pinA: 'steel', pinB: 'steel', top: 'steel' };
  return { slide, view, pieces: { ...Object.fromEntries(Object.entries(T.parts).map(([k, v]) => [k, P((place[k] || (m => m))(v), mat[k] || 'dark')])), ...Object.fromEntries(Object.entries(more).map(([k, v]) => [k, { ...v, solid: place[k](v.solid) }])), wood: P(T.wood, 'green', 'z'), bark: P(T.bark, 'bark', 'z') }, loose: 'wood bark', steps: [{ path }, S[1]] }; };
M['log-tongs'] = () => { const T = tongs({ R: 100, ux: 62, uy: 92, link: 105, open: 24, half: 230 }); return tongModel(T, { ring: P(hoop(46, 7).translate([0, T.top + 46 - 7 - 6.1, 0]), 'steel') }, [-.5, .3], 'grip and lift', 110); };
M['log-carrier'] = () => { const T = tongs({ R: 110, ux: 58, uy: 84, link: 98, open: 22, half: 330 }), y = T.top, by = y + 118;
  const eye = U(hoop(21, 6).translate([0, y + 21 - 6 - 6.1, 0]), turn([[8, y + 34], [8, by + 34]], 24));
  const bar0 = along(turn(spline([[15, -640], [15, -640], [20, -632], [19, -540], [21, -470], [25, -380], [25, 380], [21, 470], [19, 540], [20, 632], [15, 640]], 4), 40), [0, by, 0], [1, 0, 0]), hole = cylY(8.2, y, by + 60, 28), seat = box(-20, 20, by + 24.5, by + 60, -20, 20);
  const nut2 = D(hexHead(17, 13).translate([0, by + 24.6, 0]), cylY(8.1, y, by + 60, 28));
  return tongModel(T, { eye: P(eye, 'steel'), washer: P(D(turn([[22, by - 31], [22, by - 25.2]], 32), hole), 'dark'), bar: P(D(bar0, hole, seat, box(-30, 30, by - 40, by - 25.1 + .9, -30, 30)), 'ash'), nut: P(nut2, 'steel') }, [-.6, .3], 'grip and lift', 130); };
M['pickaroon'] = slid({ whole: 1, eye: [-2, 40, 22, 14.5, 19, 12.2], far2: 300, view: [-.6, .32], head: [[19, 40, 14, 15, 15, 0, 0, .95], [19, 40, 14, 15, 15, 0, 0, .95], [19, 36, 17.5, 18, 18, 0, 0, .95], [19, 22, 19.5, 20.5, 20.5, 0, 0, .95], [19, -22, 19.5, 20.5, 20.5, 0, 0, .95], [18, -42, 13, 14, 14, 0, 0, .9], [19, -80, 9.5, 10.5, 10.5, 0, 0, .8], [27, -122, 6.5, 7.5, 7.5, 0, 0, .7], [42, -155, 3.2, 3.6, 3.6, 0, 0, .7], [53, -171, .7, .8, .8, 0, 0, .7]], haft: [[52, 0, 18, 11.6, 0, 4], [100, 0, 16, 11.6, 0, 2.6], [400, 0, 14.5, 11.5], [760, 0, 14.5, 11.5], [842, 0, 17, 13], [870, -1, 17.5, 13.2, 1], [880, -1, 13, 10, 1]] });
// Race knife with a centre point. The cutter is a strip bent to a U; its edge is at the bend.
M['timber-scribe'] = () => { const grip = along(turn(spline([[9, 0], [9, 0], [12.5, 14], [11, 32], [14.5, 62], [14, 92], [9, 104], [2, 107]], 6), 36), [0, 0, 0], [1, 0, 0]), fer = along(D(turn([[9.6, -.1], [9.6, -13]].reverse(), 32), box(-3.2, 3.2, -30, 30, -5.2, 5.2)), [0, 0, 0], [1, 0, 0]);
  const cutter = (x, y, z, s = 1) => sweep(rect(-.7, .7, -3.4, 3.4), spline([[0, 0], [0, 0], [-1, -13], [-1.5, -20], [2, -25.5], [7.5, -25.5], [11, -20.5], [11.2, -14]], 5).map(([a, b]) => [x + a, y + b * s, z]));
  const shank = U(cbox(-78, 0, -5, 5, -3, 3, .8), cbox(-.1, 60, -4, 4, -2.4, 2.4, .8), hull([box(-86, -76, -5, 5, -3, 3), box(-88, -84, -8, 5, -2.2, 2.2)]), along(turn([[3.6, 0], [3.2, 10], [.4, 34]], 16), [-86, -6, 0], [-.12, -1, 0]), cutter(-61, -4.4, 0));
  const px = -30, body = D(shank, cylZ(2.3, -20, 20, px, 0, 20)), room = U(cbox(-13.6, .3, -5.3, 5.3, -3.3, 3.3, .5), cbox(-.2, 60.3, -4.15, 4.15, -2.55, 2.55, .8));
  const arm = D(U(rbox(px - 72, px, -4.5, 4.5, 3.15, 7.15, 1.5, 'z'), cylZ(8, 3.15, 7.15, px, 0, 28), cutter(px - 71, -3.8, 5.4)), cylZ(2.3, -20, 20, px, 0, 20)), rivet = U(cylZ(2.1, -4, 8, px, 0, 20), cylZ(4.6, -5.2, -3.05, px, 0, 24), cylZ(4.6, 7.2, 9.4, px, 0, 24));
  return { slide: 'swing the second cutter', view: [-.5, .35], pieces: { shank: P(body, 'steel'), arm: P(arm, 'steel'), rivet: P(rivet, 'brass'), ferrule: P(D(fer, room), 'brass'), grip: P(D(grip, room), 'rosewood') }, steps: [{ turn: [['arm', [px, 0, 0], [0, 0, 1], -118]] }] }; };
// Log scriber as a large pair of dividers: the point follows the lower log, the pencil marks the upper one.
M['log-scriber'] = () => { const a0 = 13, L = 205, pt = (x, y, a) => [x * cos(rad(a)) - y * sin(rad(a)), x * sin(rad(a)) + y * cos(rad(a))], leg = (s, z0, z1) => { const g = U(pillow(spline([[0, -13], [0, -13], [-60, -9], [-L + 12, -6.5], [-L, -6], [-L, -6], [-L, 6], [-L, 6], [-60, 9], [0, 13], [0, 13], [12, 0]], 5, true), z1 - z0, 1.6, { k: 2 }).translate([0, 0, (z0 + z1) / 2]), cylZ(17, z0, z1, 0, 0, 40)); return g; };
  const RA = 118, arcOut = 6, wing = prismZ([...arc(0, 0, RA + arcOut, 180 - 44, 180 + a0 + 5, 26), ...arc(0, 0, RA - arcOut, 180 - 44, 180 + a0 + 5, 26).reverse()], 4.2, 7.2), slot = prismZ([...arc(0, 0, RA + 2.7, 180 - 40, 180 - a0 + 2.4, 20), ...arc(0, 0, RA - 2.7, 180 - 40, 180 - a0 + 2.4, 20).reverse()], 0, 20), bore = cylZ(5.2, -40, 40, 0, 0, 28);
  const low1 = D(U(leg(1, -4, 4), prismZ([...arc(0, 0, RA + 6, 172, 188, 8), ...arc(0, 0, RA - 6, 172, 188, 8).reverse()], 3.8, 4.3)).rotate([0, 0, a0]), bore), arcPiece = D(wing, slot);
  const stem = U(box(14, 26, -8, 8, -3.9, 3.9), cbox(21, 66, -9, 9, -9, 7, 1.5), box(60, 84, -4, 4, -4, 4)), vialAt = [27, 9.2, -1], vial = along(turn([[3.8, 0], [4.6, 1.5], [4.6, 31.5], [3.8, 33]], 24), vialAt, [1, 0, 0]);
  const gripW = D(along(turn(spline([[9.5, 0], [9.5, 0], [13, 16], [12.5, 40], [15, 78], [13, 98], [4, 104]], 6), 36), [66.2, 0, -1], [1, 0, 0]), box(50, 84.2, -4.1, 4.1, -4.1, 4.1));
  const lower = U(D(stem, bore, along(cylY(4.75, -1, 34, 24), vialAt, [1, 0, 0])), D(U(low1, along(turn([[6, 0], [6, 20]], 24), [...pt(-L + 4, 0, a0), 0], [-1, 0, 0])), bore), arcPiece), tipA = pt(-L + 4, 0, a0), needle = along(turn([[3.2, 0], [3.2, 14], [.3, 36]], 20), [tipA[0] - 20.1, tipA[1], 0], [-1, 0, 0]);
  // the upper leg runs behind the lower one
  const up0 = leg(1, -12.2, -4.2).rotate([0, 0, -a0]), B = pt(-L + 4, 0, -a0), hold = along(turn([[7.2, 0], [7.2, 26]], 28), [B[0] + 4, B[1], -8.2], [-1, 0, 0]), pencil0 = along(turn([[3.6, 0], [3.6, 74], [1.1, 88], [.3, 91]], 6), [B[0] + 30, B[1], -8.2], [-1, 0, 0]);
  const lockAt = pt(-RA, 0, -a0), lockS = U(cylZ(2.5, -12.3, 14, ...lockAt, 20), cylZ(5.5, -15, -12.25, ...lockAt, 24)), knob = D(knob0(8.5, 8), cylZ(2.6, -5, 30, 0, 0, 20)).translate([...lockAt, 7.3]);
  const post = box(lockAt[0] - 4.4, lockAt[0] + 4.4, lockAt[1] - 4.4, lockAt[1] + 4.4, -4.4, 4.05), upper = D(U(up0, hold, post), bore, along(cylY(3.9, -5, 100, 24), [B[0] + 30, B[1], -8.2], [-1, 0, 0]), cylZ(2.65, -40, 40, ...lockAt, 20));
  const axle = U(cylZ(5, -13, 5, 0, 0, 28), cylZ(11, -15.5, -12.3, 0, 0, 32), cylZ(11, 4.1, 7.5, 0, 0, 32)), sh = 21;
  return { slide: 'set the distance', view: [-.35, .22], pieces: { lower: P(lower, 'steel'), grip: P(gripW, 'beech'), vial: P(vial, 'clear'), needle: P(needle, 'dark'), upper: P(upper, 'steel'), pencil: P(pencil0, 'box'), axle: P(axle, 'brass'), lock: P(lockS, 'dark'), knob: P(knob, 'brass') }, steps: [{ turn: [['upper pencil lock knob', [0, 0, 0], [0, 0, 1], -sh]] }] }; };
const knob0 = (r, h) => knurled(r, h).rotate([90, 0, 0]);
// These two lie on their side with the edge toward the eye, so that the shape of the edge can be seen.
for (const [id, view] of [['lipped-adze', [-.6, .45]], ['gutter-adze', [-.3, .3]]]) { const make = M[id], r = ([x, y, z]) => [x, z, -y]; M[id] = () => { const m = make(); return { ...m, view, pieces: Object.fromEntries(Object.entries(m.pieces).map(([k, v]) => [k, { ...v, solid: v.solid.rotate([-90, 0, 0]) }])), steps: m.steps.map(s => ({ path: s.path.map(([p, c, a, f]) => [p, r(c), r(a), t => { const q = f(t); return { deg: q.deg, d: r(q.d) }; }]) })) }; }; }
