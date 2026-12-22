// Hammers, mallets, tools for nails and screws, rasps and files.
// Hammers lie with the handle along -x and the head at x = 0; the striking face points down (-y).
import { P, U, D, I, Manifold, CrossSection, box, cbox, rbox, hull, prismX, prismY, prismZ, cylY, cylZ, turn, tube, along, rod, ball, loft, sweep, wire, spline, circle, arc, oval, roundRect, rect, pillow, slotHead, knurled, handle, rad, unit, vsub } from '../shapes.mjs';
const M = {}; export default M;
const { sin, cos, PI, abs, max, min, hypot, tan } = Math;

/* ---------- shared parts, also used by sharpening.mjs ---------- */
// A bar that bends in the xy plane. Each key: [x, y, direction in degrees, half height, half width, squareness]. A key given twice makes a corner.
export const skin = (keys, o = {}) => loft((o.k === 1 ? keys : spline(keys.map(q => [...q.slice(0, 5), q[5] || 2]), o.k || 5)).map(([x, y, g, a, b, p]) => { const s = sin(rad(g)), c = cos(rad(g)); return oval(max(a, .05), max(b, .05), o.n || 24, max(1.6, p || 2)).map(([u, z]) => [x - s * u, y + c * u, z]); }));
export const X = (m, x = 0, y = 0, z = 0) => along(m, [x, y, z], [1, 0, 0]); // from +y to +x
const ringX = (x, y, a, b, p, n = 28) => oval(a, b, n, p).map(([u, z]) => [x, y + u, z]);
// Teeth of a rasp: small raised points. at: list of [point, normal, size]; they lean toward +x.
export const points = at => Manifold.compose(at.map(([p, n, s]) => { const m = hull([[-1.7 * s, -.25, 0], [.3 * s, -.25, .85 * s], [.3 * s, -.25, -.85 * s], [.45 * s, .95 * s, 0]]); return m.rotate([Math.atan2(n[2], n[1]) * 180 / PI, 0, 0]).translate(p); }));
const noise = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) - .5; };
// Handle with a ferrule on a square tang. The tool begins at x = 0 and runs to +x, the handle to -x.
export const tanged = (tool, o = {}) => { const { kind = 'file', L = 105, r = 14, tl = 55, t0 = 3.4, t1 = 1.4, wood = 'beech', fl = 14, tz = 1 } = o, rf = r * .68;
  const spike = q => loft([[.6, t0 + q], [-tl * .35, t0 * .92 + q], [-tl - q, t1 + q]].map(([x, h]) => rect(-h, h, -h * tz, h * tz).map(([y, z]) => [x, y, z])));
  const h0 = along(handle(kind, L, r, 40), [0, 0, 0], [-1, 0, 0]).scale([1, 1, o.flat || 1]), ring = (a, b, x0, x1) => D(X(turn([[b, 0], [b, x1 - x0]], 40), x0), X(turn([[a, 0], [a, 99]], 40), x0 - 20));
  const core = U(D(h0, box(-fl, 9, -99, 99, -99, 99)), X(turn([[rf - 1.2, 0], [rf - 1.2, fl + .15]], 40), -fl - .2)), hole = spike(.18);
  const pcs = { tool: P(U(tool, spike(0)), o.mat || 'steel'), handle: P(D(core, hole), wood), ferrule: P(D(ring(rf - 1.1, rf, -fl + .05, 0), hole), 'brass') };
  return { slide: o.slide || 'take the handle off', view: o.view || [-.5, .5], pieces: pcs, steps: [['handle ferrule', [-tl - (o.gap || 28), 0, 0]]] }; };
export const rolled = (m, deg) => ({ ...m, pieces: Object.fromEntries(Object.entries(m.pieces).map(([k, p]) => [k, { ...p, solid: p.solid.rotate([deg, 0, 0]) }])) });
// Body of a file along x: rows of ridges, cut slantwise. sec(x, d) gives the section [y, z], made smaller by d.
export const fileBody = (sec, L, o = {}) => { const { heel = 16, pitch = 3, d = .32, skew = .5 } = o, R = [sec(0, d), sec(heel - 2, d)].map((s, i) => s.map(([y, z]) => [i ? heel - 2 : 0, y, z])), n = Math.round((L - heel - 1) / pitch);
  for (let i = 0; i < n; i++) for (const [q, e] of [[.15, d], [.85, 0]]) { const x = heel + (i + q) * (L - heel - 1) / n, k = skew * min(1, (x - heel) / 22, (L - x) / 22); R.push(sec(x, e).map(([y, z]) => [x + z * k, y, z])); }
  R.push(sec(L, d).map(([y, z]) => [L, y, z])); return loft(R); };

/* ---------- hammers ---------- */
// The haft goes through an eye and is spread by a wooden and an iron wedge. eye: [half thickness of the head, half height, half width, squareness].
// grip: keys [x, y, half height, half width] from the head to the end.
export const hung = o => () => { const [t, ey, ez, ep = 2.2] = o.eye, out = o.out ?? 1.5, c = .15, e = t + out, n = 28;
  const g = spline(o.grip, o.k || 5).map(([x, y, h, w]) => oval(h, w, n, o.gp || 2.3).map(([a, z]) => [x, y + a, z])).reverse();
  let haft = loft([...g, ringX(-t, 0, ey - c, ez - c, ep, n), ringX(e - .7, 0, ey - c, ez - c, ep, n), ringX(e, 0, ey - c - .6, ez - c - .6, ep, n)]);
  const head = D(o.head, prismX(oval(ey, ez, n, ep), -t - 40, t + 40)); if (o.scoop) haft = D(haft, o.head.subtract(prismX(oval(ey - c, ez - c, n, ep), -t - 40, t + 40))); const pcs = { head: P(head, o.mat || 'dark', o.hg || 'y') }, steps = [], w1 = max(1, ez * .2), dep = t * 1.35, go = [];
  if (o.wedge !== 0) { const V = q => prismY([[e + .4, -w1 - q], [e - dep, -.25 - q], [e - dep, .25 + q], [e + .4, w1 + q]], -ey - 9, ey + 9), inn = loft([ringX(-t, 0, ey - c - .7, ez - c - .7, ep, n), ringX(e + 1, 0, ey - c - .7, ez - c - .7, ep, n)]);
    let wd = I(V(0), inn); haft = D(haft, V(.08));
    if (o.wedge !== 1) { const K = q => prismZ([[e + .8, -1 - q], [e - dep * .6, -.2 - q], [e - dep * .6, .2 + q], [e + .8, 1 + q]], -ez * .6 - q, ez * .6 + q); wd = D(wd, K(.08)); haft = D(haft, K(.08)); pcs.pin = P(K(0), 'steel'); steps.push({ move: [['pin', [dep + 34, 0, 0]]], share: .4 }); go.push('pin'); }
    pcs.wedge = P(wd, 'walnut'); steps.push({ move: [['wedge', [dep + 12, 0, 0]]], share: .3 }); go.push('wedge'); }
  pcs.haft = P(haft, o.wood || 'ash'); const more = o.more || {}; Object.assign(pcs, more); const off = o.off || t * 2 + 70, all = ['head', ...Object.keys(more)].join(' ');
  if (o.first) steps.unshift(...o.first); steps.push({ move: [[[all, ...go].join(' '), [off, 0, 0]]], share: 1.2 });
  return { slide: o.slide || 'take the head off', view: o.view || [-.35, .3], pieces: pcs, steps }; };
export const grips = { // usual handles: L length, h and w half sizes at the shoulder
  western: (t, L, h, w) => [[-t, 0, h, w], [-t - L * .05, 0, h * .9, w * .95], [-t - L * .2, 0, h * .7, w * .85], [-t - L * .5, 0, h * .78, w * .95], [-t - L * .8, 0, h * 1.05, w * 1.22], [-t - L * .96, 0, h * 1.08, w * 1.22], [-t - L * .99, 0, h * .95, w * 1.1], [-t - L, 0, h * .7, w * .8]],
  slim: (t, L, h, w) => [[-t, 0, h, w], [-t - L * .08, 0, h * .85, w * .95], [-t - L * .3, 0, h * .72, w * .9], [-t - L * .6, 0, h * .95, w * 1.05], [-t - L * .82, 0, h * 1.25, w * 1.35], [-t - L * .97, 0, h * 1.05, w * 1.2], [-t - L, 0, h * .7, w * .8]],
  genno: (t, L, h, w) => [[-t, 0, h, w], [-t - L * .1, 0, h * .97, w * 1.02], [-t - L * .4, 1.5, h * 1.0, w * 1.12], [-t - L * .75, -.5, h * 1.2, w * 1.3], [-t - L * .985, -4, h * 1.38, w * 1.42], [-t - L, -4, h * 1.2, w * 1.22]],
  straight: (t, L, h, w) => [[-t, 0, h, w], [-t - L * .06, 0, h * .94, w * .96], [-t - L * .5, 0, h * .9, w * .95], [-t - L * .9, 0, h, w * 1.05], [-t - L * .985, 0, h, w * 1.05], [-t - L, 0, h * .8, w * .85]],
};
// Round face at the bottom, the usual bell and neck. r face, n neck, y0 the face.
const face = (r, n, y0, h) => [[0, y0, 90, r * .9, r * .9], [0, y0, 90, r * .9, r * .9], [0, y0 + r * .1, 90, r, r], [0, y0 + r * .1, 90, r, r], [0, y0 + h * .55, 90, r * .98, r * .98], [0, y0 + h * .55, 90, r * .98, r * .98], [0, y0 + h * .95, 90, n, n]];
const claw = (keys, cut) => D(skin(keys), skin(cut, { n: 20 }));
M['claw-hammer'] = hung({ eye: [13, 11.5, 7.5, 3], grip: grips.western(13, 310, 14.5, 10.5), off: 95, mat: 'steel',
  head: claw([...face(13.5, 8.8, -60, 19), [0, -31, 90, 9, 9, 2.2], [0, -20, 90, 12.6, 12.6, 3], [0, -12, 90, 13, 13.4, 4], [0, 12, 90, 13, 13.4, 4], [-1, 22, 94, 10.5, 13.5, 3.4], [-6, 38, 108, 8.4, 16, 3.4], [-17, 55, 128, 6, 18, 4], [-33, 67, 148, 3.4, 19, 5], [-48, 73, 161, .5, 19, 6]], [[-8, 42, 112, 16, .3], [-17, 55, 128, 14, 1.6], [-33, 67, 148, 12, 4.6], [-54, 75, 163, 12, 7.6]]) });
M['framing-hammer'] = hung({ eye: [15, 13.5, 8.5, 3], grip: [[-15, 0, 17, 12], [-40, 0, 14.5, 11.5], [-130, 4, 12.5, 11.5], [-240, 1, 14, 13], [-330, -5, 16.5, 14.5], [-395, -9, 18, 15], [-412, -13, 20, 15], [-418, -13, 16, 12]], off: 105, mat: 'steel',
  head: D(claw([...face(16, 11, -74, 24), [0, -40, 90, 11, 11, 2.2], [0, -24, 90, 14.6, 14.6, 3], [0, -14, 90, 15, 15.5, 4], [0, 14, 90, 15, 15.5, 4], [-.5, 26, 92, 12, 15.5, 3.4], [-3, 48, 97, 9, 17.5, 3.6], [-9, 72, 105, 6.4, 20, 4], [-17, 94, 112, 3.6, 21.5, 5], [-23, 107, 115, .5, 20.5, 6]], [[-4, 52, 98, 16, .3], [-5, 58, 100, 14, 1.2], [-9, 72, 105, 12, 4], [-17, 94, 112, 12, 7], [-26, 113, 116, 12, 9.6]]),
    ...[-10, -6, -2, 2, 6, 10].flatMap(q => [prismZ([[q - .9, -74.5], [q + .9, -74.5], [q, -72.7]], -20, 20), prismX([[-74.5, q - .9], [-74.5, q + .9], [-72.7, q]], -20, 20)])) });
M['warrington-hammer'] = hung({ eye: [10.5, 9.5, 5.6, 2.4], grip: grips.slim(10.5, 290, 11.5, 8), off: 80,
  head: skin([...face(11, 7.6, -48, 14), [0, -28, 90, 7.6, 7.6, 2.2], [0, -15, 90, 10.3, 9.8, 3], [0, -9, 90, 10.5, 10, 4], [0, 9, 90, 10.5, 10, 4], [0, 9, 90, 10.5, 10, 4], [0, 17, 90, 8, 9.6, 5], [0, 32, 90, 5, 9.4, 8], [0, 47, 90, 2.6, 9.2, 10], [0, 57, 90, 1.5, 9, 10], [0, 57, 90, 1.5, 9, 10], [0, 58, 90, .8, 8.4, 10]]) });
M['schreinerhammer'] = hung({ eye: [12.5, 11, 6.5, 3], grip: grips.slim(12.5, 285, 13.5, 9), off: 90,
  head: skin([[0, -50, 90, 11.2, 11.2, 14], [0, -50, 90, 11.2, 11.2, 14], [0, -48.6, 90, 12.5, 12.5, 14], [0, -48.6, 90, 12.5, 12.5, 14], [0, 19, 90, 12.5, 12.5, 14], [0, 19, 90, 12.5, 12.5, 14], [1.3, 20.2, 90, 9.6, 11.2, 14], [1.3, 20.2, 90, 9.6, 11.2, 14], [3.6, 32, 90, 6.4, 11.2, 14], [6, 46, 90, 3.6, 11.2, 14], [7.6, 60, 90, 1.7, 11.2, 14], [7.6, 60, 90, 1.7, 11.2, 14], [7.6, 61, 90, 1, 10.6, 14]], { k: 4 }) });
M['tack-hammer'] = hung({ eye: [7.5, 7.5, 4.6, 2.4], grip: grips.slim(7.5, 238, 9.4, 6.6), off: 65,
  head: D(skin([[-8, -73, 81, 5.7, 5.7], [-8, -73, 81, 5.7, 5.7], [-7.9, -72, 81, 6.5, 6.5], [-7.9, -72, 81, 6.5, 6.5], [-6.7, -63, 82, 6.2, 6.2], [-3.4, -40, 84, 4.3, 4.6], [-.7, -18, 87, 5.4, 5.6, 2.4], [0, -8, 90, 7.5, 7.2, 3], [0, 8, 90, 7.5, 7.2, 3], [-.7, 18, 93, 5.4, 5.6, 2.4], [-3.4, 40, 96, 3.7, 3.9], [-6.7, 63, 98, 3.6, 3.6], [-8, 72, 99, 4, 4], [-8, 72, 99, 4, 4], [-8.1, 73, 99, 3.4, 3.4]], { n: 20 }), prismZ([[-8.6, 75], [-7.4, 75], [-4.4, 46], [-5.2, 46]], -9, 9)) });
M['genno'] = hung({ eye: [14, 11.5, 4.6, 9], wedge: 0, out: .5, wood: 'ash', grip: grips.genno(14, 320, 12.6, 8), off: 95, mat: 'dark',
  head: loft([[13, -39], [14.4, -37.8], [15.1, -10], [15.1, 10], [14.4, 36.4], [13.4, 38], [9.5, 39.6], [4, 40.5]].map(([r, y]) => circle(r / cos(PI / 8), 8).map(([x, z]) => { const c = cos(PI / 8), s = sin(PI / 8); return [(x * c - z * s) * 14 / 15.1, y, x * s + z * c]; }))) });
M['kanazuchi'] = hung({ eye: [10, 9, 4, 9], wedge: 0, out: .5, wood: 'ash', grip: grips.genno(10, 290, 10, 6.8), off: 85, mat: 'dark',
  head: skin([[0, -36, 90, 9, 9, 14], [0, -36, 90, 9, 9, 14], [0, -35, 90, 10, 10, 14], [0, -35, 90, 10, 10, 14], [0, 12, 90, 10, 10, 14], [0, 12, 90, 10, 10, 14], [0, 30, 90, 7.2, 7.2, 12], [0, 52, 90, 4.4, 4.4, 10], [0, 70, 90, 2.4, 2.4, 8], [0, 70, 90, 2.4, 2.4, 8], [0, 71, 90, 1.7, 1.7, 8]]) });
M['plane-hammer'] = () => { const h = hung({ eye: [8.5, 7.5, 4.8, 2.4], grip: grips.slim(8.5, 225, 9.6, 6.8), off: 75, slide: 'take apart',
  head: U(turn([[7.4, -23], [7.9, -22], [7.9, -16], [6, -13], [8.5, -9], [8.5, 9], [6.4, 13], [10, 16], [10.4, 21], [9.8, 22]], 40), cylY(3.4, -31, -20, 24), cylY(3.8, 20, 31, 24)),
  more: { brass: P(D(turn([[7, -40], [8, -39], [8, -23.1]], 40), cylY(3.55, -31.3, -20, 24)), 'brass'), wood: P(D(turn([[10.5, 22.1], [10.5, 37], [9.6, 39], [5, 40]], 40), cylY(3.95, 20, 31.3, 24)), 'box', 'y') },
  first: [{ move: [['brass', [0, -30, 0]], ['wood', [0, 30, 0]]], share: .7 }] })(); return h; };
M['sledgehammer'] = hung({ eye: [30, 17, 12, 2.4], grip: [[-30, 0, 20.5, 15.5], [-70, 0, 18.5, 15], [-250, 0, 17, 14.5], [-600, 0, 17, 14.5], [-790, 0, 19, 16], [-838, 0, 21, 17], [-850, 0, 17, 14]], off: 190, out: 3, view: [-.4, .35],
  head: loft([[25, -84], [30, -78], [31, -42], [31, 42], [30, 78], [25, 84]].map(([r, y]) => circle(r / cos(PI / 8), 8).map(([x, z]) => { const c = cos(PI / 8), s = sin(PI / 8); return [(x * c - z * s) * 30 / 31, y, x * s + z * c]; }))) });

/* ---------- mallets ---------- */
const boxRing = (x, y, h, w, c = 1.6) => [[-h + c, -w], [h - c, -w], [h, -w + c], [h, w - c], [h - c, w], [-h + c, w], [-h, w - c], [-h, -w + c]].map(([a, b]) => [x, y + a, b]);
M['joiners-mallet'] = () => { const T = (x, q = 0) => boxRing(x, 0, 15 + (x + 60) * .032 + q, 11.8 + (x + 60) * .004 + q), hd = [[-47, -66], [-47, -66], [50, -76], [50, -76], [57, -40], [59.5, 0], [57, 40], [50, 76], [50, 76], [-47, 66], [-47, 66]];
  const outline = spline(hd, 6).filter((p, i, a) => !i || hypot(...vsub(p, a[i - 1])) > .5);
  const hl = loft([[-282, 9, 6, 4], [-278, 13, 9.4, 4.4], [-268, 14, 10.6, 4.6], [-190, 13.4, 10.8, 4.6], [-120, 13, 11, 4.4], [-70, 14.2, 11.6, 2.4]].map(([x, h, w, c]) => boxRing(x, 0, h, w, c)).concat([T(-56), T(66)]));
  return { slide: 'draw the handle out', view: [-.45, .32], pieces: { head: P(D(pillow(outline.slice(0, -1), 68, 2.5, { k: 3 }), loft([T(-60, .15), T(80, .15)])), 'beech', 'y'), handle: P(hl, 'ash') }, steps: [['handle', [370, 0, 0]]] }; };
const lying = (m, a) => m.rotate([0, 0, a]);
M['carvers-mallet'] = () => { const a = 7.2, c = [cos(rad(a)), sin(rad(a))], hd = turn(spline([[29, 0], [29, 0], [33, 3], [38, 25], [44, 70], [46.5, 100], [44, 114], [37, 119], [37, 119]], 5), 60), hn = turn([...spline([[11, -128], [11, -128], [16, -122], [16.5, -112], [12.5, -98], [12.5, -60], [15.5, -28], [13.5, -6], [17, -.1], [17, -.1]], 5), [12, -.05], [10.5, 121]], 40);
  const put = m => lying(X(m), a); return { slide: 'take the head off', view: [-.4, .32], pieces: { head: P(put(D(hd, turn([[12.4, -1], [10.75, 122]], 40))), 'beech'), handle: P(put(hn), 'ash') }, steps: [['head', [165 * c[0], 165 * c[1], 0]]] }; };
M['dead-blow-mallet'] = () => { const sh = D(U(turn([[27, -46], [28, -45], [28, 45], [27, 46]], 48), X(turn([[17, 0], [15, 26]], 32), -48)), cylY(23, -40, 40, 40), X(turn([[11.15, 0], [11.15, 24]], 28), -49)), cut = box(-24.6, 99, -99, 99, .0, 99), cover = I(sh, cut), bits = [];
  for (let k = 0; k < 6; k++) for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) { const x = (i + (j & 1) / 2 + (k & 1) * .25) * 9.1, z = j * 7.9 + (k & 1) * 2; if (hypot(x, z) < 18) bits.push(ball(4.5, x, -35.4 + k * 7.6, z, 8)); }
  const cap = s => turn(s > 0 ? [[27, 46.05], [30, 47], [30, 61], [27, 66], [18, 68]] : [[18, -68], [27, -66], [30, -61], [30, -47], [27, -46.05]], 48);
  return { slide: 'look inside', view: [-.4, .3], pieces: { shell: P(D(sh, cut), 'steel'), cover: P(cover.translate([0, 0, .05]), 'steel'), low: P(cap(-1), 'red'), high: P(cap(1), 'red'), shot: P(U(...bits), 'dark', 'x'), haft: P(X(turn([[14, -290], [16, -286], [16.5, -200], [15, -190], [11, -186], [11, -26]], 32)), 'ash') }, steps: [['cover', [30, 0, 110]]] }; };
for (const k of ['dead-blow-mallet']) { const f = M[k]; M[k] = () => { const m = f(); m.pieces.shot.many = true; return m; }; }
const drum = (r, L, q = .97) => turn([[r * q - 3, -L / 2], [r * q, -L / 2 + 3], [r, -L * .2], [r, L * .2], [r * q, L / 2 - 3], [r * q - 3, L / 2]], 60);
M['kizuchi'] = hung({ eye: [32, 12, 9, 2.4], wedge: 1, wood: 'ash', mat: 'beech', scoop: 1, head: drum(33, 112), grip: grips.straight(29.5, 225, 13.5, 11), off: 150, out: 3 });
M['kakeya'] = hung({ eye: [66, 19, 16, 2.4], wedge: 1, wood: 'whiteoak', mat: 'whiteoak', scoop: 1, head: drum(70, 235, .94), grip: grips.straight(64, 800, 21, 18), off: 260, out: 8, view: [-.45, .35] });
M['caulking-mallet'] = () => { const ring = s => tube(24.1, 28, s > 0 ? 128 : -158, s > 0 ? 158 : -128, 48), core = turn([[23, -164], [24, -162], [24, -127.9], [28, -127], [31, -60], [31.5, 0], [31, 60], [28, 127], [24, 127.9], [24, 162], [23, 164]], 48);
  const slot = s => U(box(-2.8, 2.8, s * 74 - 40, s * 74 + 40, -60, 60), cylZ(4.2, -60, 60, 0, s * 74 - 40, 20), cylZ(4.2, -60, 60, 0, s * 74 + 40, 20)), pin = s => U(cylZ(3, -31.6, 31.6, 0, s * 23, 16));
  return hung({ eye: [31, 12, 12, 2], wedge: 1, wood: 'ash', mat: 'oak', scoop: 1, head: D(core, slot(1), slot(-1), pin(1), pin(-1)), grip: grips.straight(29, 350, 13.6, 13.6), out: 3, off: 145, more: { ring1: P(ring(1), 'iron'), ring2: P(ring(-1), 'iron'), rivet1: P(pin(1), 'iron'), rivet2: P(pin(-1), 'iron') } })(); };

/* ---------- nails and screws ---------- */
const halfBlock = (h, holes, o = {}) => D(box(-(o.w || 30), o.w || 30, -h, 0, -(o.d || 34), 0), ...holes);
M['nail-set'] = () => { const nail = turn([[.05, -32], [1, -28], [1, 0], [2.1, .3], [2.1, 1.4]], 20), hole = turn([[.05, -39.3], [1.2, -34.5], [1.2, -7], [2.35, -6.9], [2.35, .1]], 20);
  const set = U(D(turn([[1.6, 1.5], [1.7, 2.5], [2.2, 16], [4, 34], [4.4, 36]], 28), ball(1.2, 0, 1.2, 0, 14)), knurled(4.6, 42, 22).translate([0, 36, 0]), turn([[4.4, 78], [4.4, 80], [5.2, 82], [5.2, 98], [4.2, 100]], 28));
  return { slide: 'sink the nail', view: [-.35, .22], pieces: { wood: P(halfBlock(44, [hole], { w: 26, d: 30 }), 'soft'), nail: P(nail, 'bright'), set: P(set, 'steel') }, steps: [['set nail', [0, -6.6, 0]]] }; };
M['cabinet-screwdriver'] = () => tanged(skin([[0, 0, 0, 5.4, 5.4], [0, 0, 0, 5.4, 5.4], [5, 0, 0, 5.4, 5.4], [5, 0, 0, 5.4, 5.4], [8, 0, 0, 3.6, 3.6], [130, 0, 0, 3.6, 3.6], [140, 0, 0, 3.2, 4.4, 3], [150, 0, 0, 1.9, 5, 6], [163, 0, 0, .7, 4.2, 10], [163, 0, 0, .7, 4.2, 10]], { n: 20 }), { kind: 'london', L: 112, r: 17, flat: .8, wood: 'box', tl: 60, t0: 3, slide: 'take the handle off', view: [-.5, .45] });
M['spiral-ratchet-screwdriver'] = () => { const r = 4.6, cs = CrossSection.ofPolygons([Array.from({ length: 20 }, (_, i) => { const a = 2 * PI * i / 20, q = [0, 1, 10, 11].includes(i) ? 3.5 : r; return [q * cos(a), q * sin(a)]; })]), sp = t => Manifold.extrude(cs, 150, 24, t).rotate([0, 90, 0]);
  const spindle = U(I(sp(720), sp(-720)), X(cylY(4.6, 149.9, 156, 24)), X(cylY(4.6, -6, .1, 24))), at = 156;
  const chuck = D(X(turn([[6, 0], [8, 1.5], [8, 22], [7, 23], [7, 26], [8, 27], [8, 36], [4.5, 44]], 36), at), X(cylY(3.1, 14, 60, 24), at)), bit = skin([[at + 14.2, 0, 0, 3, 3], [at + 14.2, 0, 0, 3, 3], [at + 66, 0, 0, 3, 3], [at + 74, 0, 0, 2, 3.6, 3], [at + 84, 0, 0, .7, 3.4, 9]], { n: 16 });
  const barrel = D(U(X(turn([[11, -12], [11, 8], [9, 10], [9, 22], [10.5, 23.5], [10.5, 40], [9, 42], [9, 52], [7, 55]], 40)), X(knurled(11.3, 12, 30), 25), X(turn([[9, -30], [9, -11]], 32))), X(cylY(4.8, -99, 99, 28)));
  const hand = D(X(turn(spline([[9, -150], [9, -150], [13, -146], [16, -130], [14.5, -100], [12.5, -60], [13.5, -30], [11.5, -12.1], [11.5, -12.1]], 6), 40)), X(cylY(5.2, -122, -20, 28)), X(cylY(9.15, -30.2, 0, 32)));
  const sw = U(rbox(-7, 5, 10.6, 13, -3.5, 3.5, 2), rbox(-3, 1, 12.9, 15, -3, 3, 1)); return { slide: 'push the handle', view: [-.45, .35], pieces: { hand: P(hand, 'rosewood'), barrel: P(D(barrel, rbox(-7.1, 5.1, 10.5, 20, -3.6, 3.6, 2)), 'bright'), sw: P(sw, 'steel'), spindle: P(spindle, 'steel'), chuck: P(chuck, 'bright'), bit: P(bit, 'steel') }, steps: [{ turn: [['spindle chuck bit', [0, 0, 0], [1, 0, 0], 540]], move: [['hand barrel sw', [90, 0, 0]]] }] }; };
// Two arms on a rivet. handle and jaw are keys for skin(); R is the radius of the flat joint, t its half thickness. The upper handle belongs to the lower jaw.
export const pair = (hk, jk, R, t, o = {}) => { const bar = U(skin(hk, { n: 20 }), skin(jk, { n: 20, k: o.k || 5 })), z = .06, zone = q => cylZ(R + q, -99, 99, 0, 0, 40), arm = U(D(bar, zone(.35)), I(U(bar, cylZ(R - .3, -t, t, 0, 0, 40)), zone(.36), box(-99, 99, -99, 99, z, t))), hole = cylZ((o.r || 4) + .12, -99, 99, 0, 0, 28);
  const A = D(arm, hole), B = A.rotate([180, 0, 0]); return [A, B]; };
M['pincers'] = () => { const [A, B] = pair([[4, -2, 160, 6, 8, 3], [-10, 5, 152, 6, 8, 3], [-24, 13, 155, 6, 7, 2.6], [-50, 21, 172, 5.5, 5.6], [-90, 22, 185, 5, 5], [-135, 16, 188, 5, 5], [-168, 11, 187, 5, 5.4], [-176, 10, 187, 5, 5]], [[-6, 4, -35, 6, 8, 4], [6, -5, -42, 7, 8.5, 4], [14, -14, -50, 6.5, 11, 6], [23, -22, -22, 6, 12, 8], [34, -23, 18, 5.5, 12, 8], [44, -16, 58, 4.8, 12, 8], [47.5, -7, 82, 3, 12, 8], [48.5, -.05, 85, .5, 12, 8], [48.5, -.05, 85, .5, 12, 8]], 13, 8.2, { r: 4.4 });
  const knob = ball(7.5, -178, 10, 0, 20), fork = D(skin([[-168, -11, 173, 5, 5.4], [-180, -9.6, 171, 3.6, 7.5, 4], [-192, -7.6, 170, .9, 8.4, 7]], { n: 20 }), prismY([[-196, -3.2], [-196, 3.2], [-180, 0]], -40, 10)), rv = U(cylZ(4.4, -8.3, 8.3, 0, 0, 28), turn([[7, 0], [6.4, 1.2], [3.5, 2.6]], 28).rotate([90, 0, 0]).translate([0, 0, 8.25]), turn([[7, 0], [6.4, 1.2], [3.5, 2.6]], 28).rotate([-90, 0, 0]).translate([0, 0, -8.25]));
  return { slide: 'open the jaws', view: [-.3, .75], pieces: { one: P(U(A, knob), 'dark'), two: P(U(B, fork), 'dark'), rivet: P(rv, 'steel') }, steps: [{ turn: [['one', [0, 0, 0], [0, 0, 1], -16], ['two', [0, 0, 0], [0, 0, 1], 16]] }] }; };
const hookArc = (cx, cy, r, a0, a1, f, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * cos(rad(a)), cy + r * sin(rad(a)), a + 90, ...f(i / n)]; });
M['pry-bar'] = () => { const bar = skin([[-290, 21, -14, .5, 15, 30], [-290, 21, -14, .5, 15, 30], [-272, 16.5, -14, 2.6, 15, 24], [-245, 11, -8, 5.6, 12, 8], [-215, 9, -2, 8.6, 9.4, 2.2], [-190, 9, 0, 9, 9], [190, 9, 0, 9, 9], [215, 9, 0, 9, 9], ...hookArc(232, 55, 46, -90, 60, t => [9 - 3 * max(0, t - .5) * 2, 9 + 4 * max(0, t - .5) * 2, 2 + 6 * max(0, t - .5) * 2]), [231, 108, 180, 4, 14, 14], [212, 109, 188, 2.2, 15.5, 24], [194, 105, 196, .5, 16, 30]], { n: 16, k: 4 });
  return { view: [-.45, .3], pieces: { bar: P(D(bar, prismY([[190, -6], [190, 6], [226, 1.4], [226, -1.4]], 70, 150), prismY([[-296, -5], [-296, 5], [-268, 1.2], [-268, -1.2]], -20, 60)), 'dark') } }; };
M['cats-paw'] = () => { const bar = skin([[-150, 30, -52, .7, 8.5, 5], [-150, 30, -52, .7, 8.5, 5], [-143, 21, -48, 2.8, 10.5, 4], [-132, 12, -32, 5.4, 10.5, 3], [-116, 7.4, -8, 7.4, 8.6, 2], [-95, 7.4, 0, 7.4, 7.6, 2], [100, 7.4, 0, 7.4, 7.6, 2], [118, 7.6, 8, 7.4, 8.8, 2], [133, 13, 36, 5.6, 11, 3], [143, 23, 58, 3, 11.4, 4], [148, 34, 70, .7, 9, 5], [148, 34, 70, .7, 9, 5]], { n: 16, k: 5 });
  return { view: [-.5, .35], pieces: { bar: P(D(bar, prismX([[42, -4.6], [42, 4.6], [17, .7], [17, -.7]], 110, 190), prismX([[38, -4.4], [38, 4.4], [15, .7], [15, -.7]], -190, -118)), 'dark') } }; };
M['brad-pusher'] = () => { const s = 17, brad = turn([[.05, 0], [.8, 2], [.8, s], [1.2, s + .2], [1.2, s + 1]], 16), hole = turn([[.05, -s - .7], [1, -s + 1], [1, .1]], 16);
  const tubeS = D(cylY(3.4, .02, 74, 28), cylY(2.1, -1, 80, 24)), hand = D(turn(spline([[5.6, 50], [5.6, 50], [7.5, 56], [9.5, 70], [12, 95], [17, 118], [18, 130], [13, 141], [4, 144]], 6), 44), cylY(3.55, 40, 96, 28), cylY(1.75, 90, 112, 20)), cap = D(turn([[5.4, 42], [5.8, 42.5], [5.8, 49.95]], 28), cylY(3.55, 40, 96, 28));
  return { slide: 'push the pin in', view: [-.35, .22], pieces: { wood: P(halfBlock(34, [hole], { w: 32, d: 34 }), 'beech'), tube: P(tubeS, 'brass'), brad: P(brad, 'bright'), ram: P(cylY(1.7, s + 1.05, 112, 20), 'steel'), hand: P(hand, 'beech', 'y'), cap: P(cap, 'brass') }, steps: [['hand ram brad cap', [0, -s, 0]]] }; };
M['drawbore-pin'] = () => tanged(X(turn([[8, .02], [8, 5], [5, 7], [4.2, 9], [4.2, 20], [2.6, 95], [.9, 122], [.2, 125]], 32)), { kind: 'carver', L: 110, r: 15.5, wood: 'beech', tl: 60, view: [-.5, .45] });

/* ---------- rasps ---------- */
const lerpT = (T, x) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]], t = (x - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * t); };
// Half-round section: flat face up. h is the depth of the round, w the half width.
const halfRound = (h, w, d = 0, n = 13) => { const R = (w * w + h * h) / (2 * h), a = Math.asin(min(1, w / R)); return Array.from({ length: n }, (_, i) => { const q = -a + 2 * a * i / (n - 1); return [R - h - R * cos(q) + (d ? d * cos(q) : 0) - (i === 0 || i === n - 1 ? d : 0) + 0, R * sin(q) * (1 - d / w)]; }).map(([y, z]) => [min(y, -d), z]).concat([[-d, w * .5], [-d, -w * .5]]); };
const dims = [[0, 6, 12.5], [150, 6.6, 12.8], [210, 5.4, 10.6], [250, 3, 6]];
M['cabinet-rasp'] = () => { const T = dims, xs = [0, 40, 80, 120, 150, 180, 210, 232, 250], body = loft(xs.map(x => halfRound(...lerpT(T, x)).map(([y, z]) => [x, y + 3, z]))), at = [];
  let k = 0; for (let i = 0; i < 41; i++) for (let j = 0; j < 5; j++) { const x = 20 + i * 5.55 + noise(k++) * 3.4, [h, w] = lerpT(T, x), z = ((j + .5 + (i & 1 ? .25 : -.25)) / 5 * 2 - 1 + noise(k++) * .14) * (w - 1.8); if (abs(z) > w - 1.4) continue; at.push([[x, 3, z], [0, 1, 0], .95]); }
  for (let i = 0; i < 36; i++) for (let j = 0; j < 5; j++) { const x = 20 + i * 6.3 + noise(k++) * 3.4, [h, w] = lerpT(T, x), R = (w * w + h * h) / (2 * h), z = ((j + .5 + (i & 1 ? .25 : -.25)) / 5 * 2 - 1) * (w - 2.6), q = Math.asin(z / R); at.push([[x, 3 + R - h - R * cos(q) + .12, z], [0, -cos(q), sin(q)], .95]); }
  return rolled(tanged(U(body, points(at)), { L: 118, r: 15, tl: 60, wood: 'beech', view: [-.45, .4] }), 38); };
M['wood-rasp'] = () => { const body = hull([0, 235].flatMap(x => [-3.6, 3.6].flatMap(y => [-14, 14].map(z => [x, y, z * (x ? .93 : 1)])))), at = [];
  for (const s of [1, -1]) for (let i = 0; i < 27; i++) for (let j = 0; j < 5; j++) { const z = (j - 2 + (i & 1 ? .25 : -.25)) * 5.1; if (abs(z) < 11.7) at.push([[20 + i * 7.9, s * 3.6, z], [0, s, 0], 1.7]); }
  return tanged(U(body, points(at)), { L: 118, r: 16, tl: 58, t0: 3.4, wood: 'ash', view: [-.5, .62] }); };
M['riffler'] = () => { const K = [[-92, 17, -48, 1, 1.6, 3], [-92, 17, -48, 1, 1.6, 3], [-84, 9.5, -38, 2.2, 4, 3], [-70, 2, -20, 2.8, 5.2, 3], [-54, -1.2, -4, 2.8, 4.6, 3], [-42, -1, 0, 2.6, 3, 3], [-30, 0, 0, 3, 3.4, 3], [0, 0, 0, 3.4, 4, 3], [30, 0, 0, 3, 3.4, 3], [42, 1, 0, 2.6, 2.8, 2], [56, 1, -3, 3, 3, 2], [72, -2, -18, 2.8, 2.8, 2], [85, -8.5, -34, 1.9, 1.9, 2], [93, -15, -42, .6, .6, 2], [93, -15, -42, .6, .6, 2]];
  const R = spline(K, 9), out = []; for (let i = 0; i < R.length; i++) { const q = R[i]; if (abs(q[0]) < 45) { if (i % 3 === 0) out.push(q); continue; } const m = R[i + 1] ? q.map((v, k) => (v + R[i + 1][k]) / 2) : null; out.push(q); if (m) out.push([...m.slice(0, 3), m[3] - .28, m[4] - .28, m[5]]); }
  return { view: [-.35, .42], pieces: { tool: P(skin(out, { k: 1, n: 16 }), 'steel') } }; };
M['surform'] = () => { const w = 20.5, holes = [], lips = []; for (let i = 0; i < 27; i++) for (let j = 0; j < 5; j++) { const x = -108 + i * 8 + j * 1.6, z = (j - 2) * 7.2 + (i & 1 ? 1 : -1); holes.push(prismY(circle(2.3, 6).map(([a, b]) => [x + a, z + b]), -9, 9)); lips.push(hull([[x + 2, .3, z - 1.9], [x + 2, .3, z + 1.9], [x + 4.4, .3, z - 1.2], [x + 4.4, .3, z + 1.2], [x + 1.2, -.9, z - 1.5], [x + 1.2, -.9, z + 1.5]])); }
  const sheet = U(D(U(box(-125, 125, 0, .9, -w, w), box(-125, 125, 0, 5, -w, -w + .9), box(-125, 125, 0, 5, w - .9, w)), U(...holes)), Manifold.compose(lips));
  const side = spline([[-124, 1], [-124, 1], [-126, 8], [-122, 16], [-100, 22], [-60, 21], [0, 17], [50, 19], [90, 24], [118, 21], [125, 14], [124, 1], [124, 1]], 5), body = D(pillow(side.slice(0, -1), 2 * w - 2.4, 1.5, { k: 3 }), box(-112, 112, -5, 11, -w + 5, w - 5), box(-140, 140, -5, .95, -99, 99));
  const tote = pillow(spline([[52, 0], [52, 0], [112, 0], [112, 0], [106, 12], [100, 32], [103, 52], [116, 74], [112, 84], [98, 88], [80, 85], [72, 78], [80, 68], [80, 52], [74, 32], [62, 14]], 5, true), 26, 9, { k: 4 }).translate([-8, 18, 0]);
  const knob = handle('knob', 42, 17).translate([-82, 19, 0]);
  return { slide: 'take the blade out', view: [-.55, .28], pieces: { frame: P(D(U(body, I(tote, box(-200, 200, 18, 200, -40, 40))), cylY(3, 5, 30, 20).translate([-82, 0, 0])), 'paint'), knob: P(U(D(knob, body), cylY(2.8, 8, 30, 20).translate([-82, 0, 0])), 'plastic'), blade: P(sheet, 'bright') }, steps: [{ move: [['blade', [0, -45, 0]]], share: .7 }, { turn: [['blade', [0, -45, 0], [1, 0, 0], -115]] }] }; };
M['saw-rasp'] = () => { const L = 250, n = 10, s = 2.75, tk = .8, pit = 50, tri = u => { const q = ((u % 1) + 1) % 1; return q < .5 ? 4 * q - 1 : 3 - 4 * q; }, B = [];
  const edge = (y, d, p, x0, x1, up) => { const o = [], m = Math.round((x1 - x0) / p); for (let i = 0; i < m; i++) { const a = x0 + (x1 - x0) * i / m, w = (x1 - x0) / m; o.push([a, y], [a + w * .82, y + up * d]); } return o; };
  for (let i = 0; i < n; i++) { const o = [...edge(-5, 1.2, 5, 0, L, -1), [L, -5], [L, 5], ...edge(5, 1.9, 8.33, 0, L, 1).map(([x, y]) => [x, y]).reverse()], z = (i - (n - 1) / 2) * s, g = i & 1 ? 1 : -1; B.push(prismZ(o, -tk / 2, tk / 2).warp(v => { v[2] += z + g * (s - tk + .1) / 2 * tri(v[0] / pit + .25); })); }
  const w = n * s / 2 + 1, rv = [12.5, 62.5, 112.5, 162.5, 212.5, 237.5].map(x => cylZ(1.7, -w + .6, w - .6, x, 0, 12)); const body = U(...B, ...rv), fork = [1, -1].map(q => box(-34, 20, -4.6, 4.6, q > 0 ? w - 1 : -w - .6, q > 0 ? w + .6 : -w + 1));
  const hand = pillow(spline([[0, -8], [0, -8], [0, 9], [0, 9], [-20, 14], [-55, 13], [-100, 15], [-124, 10], [-126, -4], [-112, -14], [-90, -10], [-68, -14], [-45, -10], [-20, -13]], 6, true), 2 * w - 1.4, 7, { k: 4 }).translate([-1, 0, 0]);
  return { view: [-.55, .6], pieces: { blades: P(U(body, ...fork), 'steel'), hand: P(D(hand, ...[1, -1].map(q => box(-34.3, 20, -4.8, 4.8, q > 0 ? w - 1.15 : -99, q > 0 ? 99 : -w + 1.15))), 'red') } }; };

/* ---------- files ---------- */
const flatSec = T => (x, d) => { const [h, w] = lerpT(T, x); return rect(-h + d, h - d, -w + d * .4, w - d * .4); };
M['flat-file'] = () => tanged(fileBody(flatSec([[0, 2.9, 12], [140, 2.9, 12.4], [200, 2.3, 10.4], [220, 2, 9.4]]), 220, { pitch: 2.7, d: .36 }), { L: 112, r: 14.5, view: [-.5, .65] });
M['half-round-file'] = () => rolled(tanged(fileBody((x, d) => { const [h, w] = lerpT([[0, 6, 11.5], [130, 6.2, 11.8], [180, 4.8, 9.4], [220, 2.6, 5]], x); return halfRound(h, w, d).map(([y, z]) => [y + 3, z]); }, 220, { pitch: 2.9, d: .34 }), { L: 112, r: 14.5, view: [-.45, .4] }), 38);
M['round-file'] = () => tanged(fileBody((x, d) => { const [r] = lerpT([[0, 5], [110, 5], [205, 2.1]], x); return circle(r - d, 16); }, 205, { pitch: 2.6, d: .32, skew: .8 }), { L: 105, r: 13.5, view: [-.5, .45] });
M['planemakers-float'] = () => { const L = 200, n = 27, p = [[0, -3], [L, -1], [L, 1.4]]; for (let i = n; i > 0; i--) { const x = 14 + (L - 14) * i / n, y = 3 - 1.6 * x / L; p.push([x - .05, y], [x - (L - 14) / n * .5, y - 1.5], [x - (L - 14) / n + .6, y - .25]); } p.push([13, 3], [0, 3]);
  return tanged(I(prismZ(p, -20, 20), prismY([[0, -13], [L, -9], [L, 9], [0, 13]], -20, 20)), { L: 118, r: 15.5, wood: 'beech', kind: 'london', view: [-.5, .5] }); };
