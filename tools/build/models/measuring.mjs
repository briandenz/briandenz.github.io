// Rules, squares, markers, gauges, compasses and levels.
// Flat tools are drawn in the xy plane and then laid on the table with flat().
import { Manifold, P, U, D, I, box, cbox, rbox, prismX, prismY, prismZ, cylY, cylZ, turn, tube, ball, along, rod, pillow, plate, loft, sweep, wire, hull, spline, circle, arc, oval, rect, roundRect, thread, slotHead, handle, ferrule, knurled, wingNut, teeth, rad } from '../shapes.mjs';
const M = {}; export default M;
const { sin, cos, tan, asin, acos, atan2, PI, sqrt, hypot, min, max, abs, floor, round } = Math;
const all = m => Manifold.union(m), seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const cylX = (r, x0, x1, y = 0, z = 0, n = 32) => rod([x0, y, z], [x1, y, z], r, n);
const rot = ([x, y], a) => [x * cos(rad(a)) - y * sin(rad(a)), x * sin(rad(a)) + y * cos(rad(a))];
const names = j => Object.keys(j.pieces).join(' ');

// Lays a model drawn in the xy plane on its back on the table: z becomes up.
const flat = (j, view) => {
  const v = ([x, y, z]) => [x, z, -y], g = { x: 'x', y: 'z', z: 'y' };
  const st = s => Array.isArray(s) ? [s[0], v(s[1])] : { ...(s.share ? { share: s.share } : {}), move: (s.move || []).map(([p, d]) => [p, v(d)]), turn: (s.turn || []).map(([p, c, a, q]) => [p, v(c), v(a), q]),
    path: (s.path || []).map(([p, c, a, f]) => [p, v(c), v(a), t => { const e = f(t); return { deg: e.deg || 0, d: v(e.d || [0, 0, 0]) }; }]) };
  return { ...j, view: view || j.view || [-.35, .95], pieces: Object.fromEntries(Object.entries(j.pieces).map(([k, p]) => [k, { ...p, solid: p.solid.rotate([-90, 0, 0]), grain: g[p.grain] }])), ...(j.steps ? { steps: j.steps.map(st) } : {}) };
};
// Scale lines on a face z = top, from the edge y0 inward (dir 1 or -1). Every fifth and tenth line is longer.
const marks = (x0, x1, step, y0, dir, top, o = {}) => { const n = round((x1 - x0) / step), w = o.w || .5, d = o.d || .2, len = o.len || 5; return all(seq(n + 1, i => { const L = len * (i % (o.big || 10) === 0 ? 1.9 : i % (o.mid || 5) === 0 ? 1.4 : 1), x = x0 + i * step; return box(x - w / 2, x + w / 2, dir > 0 ? y0 : y0 - L, dir > 0 ? y0 + L : y0, top - d, top + (o.over || 0)); })); };
const ink = (m, mat = 'ink') => ({ ...P(m, mat), many: true });
// A tape or line that runs along a curve C(s) -> [x, y, degrees], cut into short lengths. s grows outward. Returns pieces and paths for a pull of K.
const feed = (name, make, s0, l, n, C, K, z = () => 0) => {
  const pieces = {}, path = []; for (let i = 0; i < n; i++) { const s = s0 - (i + .5) * l, [x, y, a] = C(s), q = make(i), ks = []; q.forEach((p, k) => { const id = name + i + (k ? 'abc'[k - 1] : ''); ks.push(id); pieces[id] = { ...p, solid: p.solid.rotate([0, 0, a]).translate([x, y, z(s)]) }; });
    path.push([ks.join(' '), [x, y, 0], [0, 0, 1], t => { const e = C(s + K * t); return { deg: e[2] - a, d: [e[0] - x, e[1] - y, z(s + K * t) - z(s)] }; }]); }
  return { pieces, path };
};

/* ================= rules ================= */
M['folding-rule'] = () => { // six sections stacked on their pivots
  const n = 6, L = 200, w = 17, t = 3.6, g = .08, pieces = {}, turnS = [];
  for (let i = 0; i < n; i++) {
    const z0 = i * (t + g), z1 = z0 + t, all0 = prismZ(roundRect(-w / 2, L + w / 2, -w / 2, w / 2, w / 2 - .1, 9), z0, z1), holes = U(cylZ(3.6, z0 - 1, z1 + 1, 0, 0, 28), cylZ(3.6, z0 - 1, z1 + 1, L, 0, 28)), mid = box(15, L - 15, -20, 20, z0 - 1, z1 + 1);
    const m = marks(20, L - 20, 8, w / 2, -1, z1, { len: 4, w: .7 });
    pieces['wood' + i] = P(D(I(all0, mid), m), 'box'); pieces['ink' + i] = ink(m); pieces['end' + i] = { ...P(D(all0, holes, mid), 'brass'), many: true };
  }
  for (let i = 0; i <= n; i++) { const x = i % 2 ? L : 0, lo = max(0, i - 1), hi = min(n - 1, i); pieces['pin' + i] = P(cylZ(3.5, lo * (t + g), hi * (t + g) + t, x, 0, 24), 'steel'); }
  for (let i = n - 1; i >= 1; i--) turnS.push([seq(n - i, k => `wood${i + k} ink${i + k} end${i + k} pin${i + k + 1}`).join(' '), [i % 2 ? L : 0, 0, 0], [0, 0, 1], i % 2 ? -132 : 132]);
  turnS.push([Object.keys(pieces).join(' '), [0, 0, 0], [0, 0, 1], -24]);
  return flat({ slide: 'unfold the rule', pieces, steps: [{ turn: turnS }] }, [-.25, .85]);
};
M['steel-rule'] = () => {
  const L = 310, w = 25, t = 1.2, a = marks(5, 305, 5, w, -1, t, { len: 4.5, w: .45, big: 2, mid: 99 }), b = marks(5, 305, 12.5, 0, 1, t, { len: 4, w: .45, big: 4, mid: 2 }), m = U(a, b);
  return flat({ pieces: { rule: P(D(prismZ([[0, 0], [L, 0], ...arc(L, w / 2, w / 2, -90, 90, 20), [0, w]], 0, t), cylZ(3, -1, 3, L + 3, w / 2, 28), m), 'bright'), scale: ink(m) } }, [-.45, .8]);
};
M['tape-measure'] = () => {
  const R = 25, cx = -34, C = s => { if (s >= cx) return [s, 0, 0]; let u = cx - s, th = 0; const r = q => R - .62 * q; th = u / R; for (let i = 0; i < 6; i++) th = (u + .31 * th * th) / R; return [cx - r(th) * sin(th), R - r(th) * cos(th), -th * 180 / PI]; };
  const l = 10, bw = 19, sec = (h, t) => { const o = seq(9, i => { const k = -1 + i / 4; return [k * bw / 2, h * k * k]; }); return prismX([...o.map(([z, y]) => [y, z]), ...o.reverse().map(([z, y]) => [y + t, z])], -l / 2 + .02, l / 2 - .02); };
  const seg = i => { const cut = box(-l / 2, -l / 2 + .7, .2, 9, -bw / 2 - 1, i % 2 ? 0 : 5), s = sec(1.5, .4), low = sec(1.5, .22), m = D(I(s, cut), low); return [P(D(s, m), 'pale'), P(m, 'ink')]; };
  const f = feed('tape', seg, 30, l, 23, C, 160), hookS = U(cbox(18, 30.8, -.6, -.04, -6, 6, .1), cbox(30.1, 31, -8.4, 2.5, -8, 8, .15)), y0 = -8.5;
  const outline = spline([[-66, y0], [-66, y0], [-2, y0], [-2, y0], [1, y0 + 6], [1, 22], [-5, 42], [-18, 54], [-36, 58], [-54, 54], [-65, 41], [-69, 22], [-69, y0 + 6]], 6, true);
  const shell = pillow(outline, 34, 5, { k: 4 }), cav = U(cylZ(28.2, -12.5, 12.5, cx, R - .5, 56), box(cx, -7, -3.2, 3.4, -10.6, 10.6), box(-8, 4, -.15, 2.4, -9.9, 9.9));
  const disc = cylZ(20, 17, 17.8, cx, R, 56), lock = pillow([[-9, 29], [2.8, 25], [5, 33], [-3, 41], [-9, 41]], 11, 1.5, { k: 2 }), clear = D(shell, cav, U(lock, lock.scale([1.01, 1.01, 1.02])));
  return { slide: 'pull out the tape', view: [-.55, .3], pieces: { case: P(clear, 'paint'), disc: P(disc, 'bright'), lock: P(D(lock, shell.scale([1, 1, .1])), 'red'), ...f.pieces, hook: P(hookS, 'steel') }, steps: [{ path: f.path, move: [['hook', [160, 0, 0]]] }] };
};
M['straightedge'] = () => {
  const L = 900, h = 66, t = 13, o = [[0, 0], [L, 0], [L, 30], ...arc(L - 12, 30, 12, 0, 60, 5), [L - 150, h], [150, h], ...arc(12, 30, 12, 120, 180, 5)];
  const hole = rbox(L / 2 - 48, L / 2 + 48, 24, 48, -20, 20, 12, 'z'), body = D(pillow(o, t, 1, { k: 1 }), hole, cylZ(5, -20, 20, 60, 24, 28), prismX([[-1, t / 2 + 1], [-1, 3.5], [0, 3.5], [10, t / 2 + 1]], -1, L + 1));
  return { view: [-.5, .3], pieces: { body: P(body, 'mahogany') } };
};
M['winding-sticks'] = () => { // two sticks across a board that is twisted
  const W = 190, L = 380, tw = 3.4, th = 26, rings = seq(25, k => { const x = -L / 2 + L * k / 24, a = tw * (x / (L / 2)); return [[-W / 2, -th], [W / 2, -th], [W / 2, 0], [-W / 2, 0]].flatMap((p, i, A) => { const q = A[(i + 1) % 4]; return seq(4, j => [p[0] + (q[0] - p[0]) * j / 4, p[1] + (q[1] - p[1]) * j / 4]); }).map(([z, y]) => { const [zz, yy] = rot([z, y], a); return [x, yy, zz]; }); });
  const stick = (x, inlay) => { const a = tw * (x / (L / 2)), S = m => m.rotate([-a, 0, 0]).translate([x, .15, 0]), H = 40, H2 = 205, b = prismZ([[-6, 0], [6, 0], [2.4, H], [-2.4, H]], -H2, H2), s = D(b, box(-20, 20, H - 10, 50, -H2 + 12 - 40, -H2)), dots = inlay ? all([-H2 + 14, H2 - 14].map(z => box(-9, 9, H - 11, H + 1, z - 15, z + 15))) : null; return inlay ? [S(D(s, dots)), S(I(s, dots))] : [S(s)]; };
  const [f] = stick(150), [b, d] = stick(-150, true);
  return { slide: 'lift off the sticks', view: [1.15, .22], pieces: { board: P(loft(rings), 'soft'), front: P(f, 'walnut', 'z'), back: P(b, 'walnut', 'z'), inlay: { ...P(d, 'box', 'z'), many: true } }, steps: [['front', [0, 90, 0]], ['back inlay', [0, 90, 0]]] };
};
M['depth-gauge'] = () => { // a block cut open to show the mortise
  const block = D(box(-75, 75, -62, 0, -40, 14), box(-16, 16, -44, 1, -14, 15)), head = D(pillow(spline([[-52, .1], [-52, .1], [52, .1], [52, .1], [52, 8], [44, 13], [20, 16], [11, 24], [11, 30], [11, 30], [-11, 30], [-11, 30], [-11, 24], [-20, 16], [-44, 13], [-52, 8]], 5, true), 15, 1.5, { k: 2 }), cylY(3.65, -1, 40, 32), cylZ(2.6, 0, 20, 0, 20, 24));
  const rodS = U(cylY(3.5, .2, 128, 28), turn([[2.3, -1.8], [3.5, .25]], 28)), screw = along(U(cylY(2.45, 0, 9, 20), knurled(7.5, 7, 24).translate([0, 9, 0])), [0, 20, 3.55], [0, 0, 1]);
  const m = all(seq(12, i => D(tube(3.3, 3.6, 0, .6, 28)).translate([0, 40 + i * 6, 0])));
  return { slide: 'lower the rod', view: [-.45, .3], pieces: { block: P(block, 'soft'), head: P(head, 'brass'), rod: P(D(rodS, m), 'bright'), scale: ink(I(rodS, m)), screw: P(screw, 'brass') }, steps: [['rod scale', [0, -42.1, 0]]] };
};
M['pinch-rods'] = () => { // each rod carries a collar at its inner end that holds the other rod
  const b = 12, L = 420, tip = 16, rodS = (y0, dir) => { const p = [[-L / 2, y0], [L / 2 - tip, y0], [L / 2, dir > 0 ? y0 + .6 : y0 + b - .6], [L / 2, dir > 0 ? y0 + 1.6 : y0 + b - 1.6], [L / 2 - tip, y0 + b], [-L / 2, y0 + b]]; return prismZ(dir > 0 ? p : p.map(([x, y]) => [-x, y]), -b / 2, b / 2); };
  const lo = rodS(0, 1), hi = rodS(b + .12, -1), H = 2 * b + .12, col = x => D(rbox(x - 11, x + 11, -3, H + 7, -b / 2 - 3, b / 2 + 3, 3, 'z'), box(x - 20, x + 20, -.12, H + .12, -b / 2 - .12, b / 2 + .12), cylY(3.2, H, H + 9, 24).translate([x, 0, 0]));
  const scr = x => U(cylY(3.05, H + .13, H + 12, 20), wingNut(7, 9).translate([0, H + 9, 0]).rotate([0, 0, 0])).translate([x, 0, 0]);
  const xa = -L / 2 + 14, xb = L / 2 - 14; // the collar near -x belongs to the lower rod, whose point is at +x
  return { slide: 'slide the rods apart', view: [-.45, .42], pieces: { low: P(lo, 'beech'), high: P(hi, 'beech'), collarA: P(col(xa), 'brass'), collarB: P(col(xb), 'brass'), screwA: P(scr(xa), 'steel'), screwB: P(scr(xb), 'steel') }, steps: [{ move: [['low collarA screwA', [140, 0, 0]], ['high collarB screwB', [-140, 0, 0]]] }] };
};
M['story-stick'] = () => { // lying on the edge of a cabinet side, whose housings it gives
  const L = 720, t = 18, hs = [90, 270, 430, 575], side = D(box(0, L, 0, 210, 0, t), ...hs.map(x => box(x, x + t, -1, 211, t - 7, t + 1)));
  const z0 = t + .1, z1 = z0 + 10, line = (x, y0, y1) => box(x - .7, x + .7, y0, y1, z1 - .3, z1), m = all([...hs.flatMap(x => [line(x, -30, 14), line(x + t, -30, 14), sweep(rect(-.6, .6, -.3, 0), [[x, -21, z1], [x + t, 5, z1]], { up: [0, 0, 1] }), sweep(rect(-.6, .6, -.3, 0), [[x, 5, z1], [x + t, -21, z1]], { up: [0, 0, 1] })])]);
  const st = D(cbox(-14, L + 34, -30, 14, z0, z1, 1), cylZ(5, 0, 60, L + 18, -8, 28)), k = I(st, m);
  return flat({ slide: 'lift off the stick', pieces: { side: P(side, 'soft'), stick: P(D(st, m), 'ash'), marks: ink(k) }, steps: [['stick marks', [0, -40, 70]]] }, [-.4, .75]);
};
M['profile-gauge'] = () => {
  const n = 50, p = 2.6, X0 = -n * p / 2, h = x => { const u = x + 65; if (u < 18) return 30; if (u < 24) return 24; if (u < 62) { const k = (u - 24) / 38; return 24 - 9 * (1 - cos(k * PI)) / 2 - 3 * k; } if (u < 68) return 12 - 5; if (u < 100) return 7 + 11 * sin((u - 68) / 32 * PI); return 5; };
  const X = seq(521, i => -65 + i * .25), wood = prismZ([[-65, -14], [65, -14], ...X.map(x => [x, h(x)]).filter(([, y], i, A) => i === 0 || i === A.length - 1 || abs(y - 2 * 0 - A[i - 1][1]) > 1e-9 || abs(A[i + 1]?.[1] - y) > 1e-9).reverse()], -26, 26).simplify(.05);
  const tip = 36, Lp = 98, T = 30.5, fy = tip + 42, pieces = { frame: P(D(rbox(X0 - 9, -X0 + 9, fy - 13, fy + 13, -9, 9, 5, 'z'), box(X0 - .1, -X0 + .1, fy - 20, fy + 20, -1.75, 1.75), box(X0 + 2, -X0 - 2, fy - 7, fy + 7, 7.5, 10)), 'plastic'), wood: P(wood, 'soft') }, path = [['frame', [0, 0, 0], [0, 0, 1], t => ({ d: [0, -T * t, 0] })]];
  for (let i = 0; i < n; i++) { const a = X0 + i * p, hm = max(...seq(12, k => h(a + p * k / 11))); pieces['pin' + i] = P(box(a + .04, a + p - .04, tip, tip + Lp, -1.6, 1.6), 'steel'); path.push(['pin' + i, [0, 0, 0], [0, 0, 1], t => ({ d: [0, -min(T * t, tip - hm - .1), 0] })]); }
  return { slide: 'press it on', loose: 'wood', view: [-.35, .22], pieces, steps: [{ path }] };
};
M['wheelwrights-traveller'] = () => {
  const R = 89, win = [45, 135, 225, 315].map(a => { const o = [...arc(0, 0, R - 15, a - 36, a + 36, 14), ...arc(0, 0, 21, a + 18, a - 18, 6)]; return o; }), mark = prismZ([[-2.5, R - 13], [2.5, R - 13], [2, R + 1], [-2, R + 1]], 1.6, 4), disc = D(prismZ(circle(R, 96), -2.2, 2.2), ...win.map(o => prismZ(o, -5, 5)), cylZ(5.2, -9, 9, 0, 0, 28)), chalk = I(prismZ(circle(R, 96), -2.2, 2.2), mark);
  const A = -38, T = m => m.rotate([0, 0, A]), arm = z => loft([[-9, 9, 3], [0, 10, 3], [30, 7, 3], [R + 12, 7, 3], [R + 24, 7, 3]].map(([y, w, t]) => oval(w, t, 20, 3).map(([x, q]) => [x, y, q + z * (y > R + 15 ? .95 : 1)])));
  const fork = D(U(arm(5.8), arm(-5.8), loft([[R + 10, 7, 8.8], [R + 20, 7.5, 8.8], [R + 34, 7, 7], [R + 48, 5, 5]].map(([y, w, t]) => oval(w, t, 20, 3).map(([x, q]) => [x, y, q]))), cylY(3, R + 40, R + 90, 20)), cylZ(4.7, -20, 20, 0, 0, 28));
  const pin = U(cylZ(4.6, -9, 9, 0, 0, 24), cylZ(8, 8.9, 11, 0, 0, 28), cylZ(8, -11, -8.9, 0, 0, 28)), hd = D(handle('file', 125, 15).translate([0, R + 48.1, 0]), cylY(3.1, R, R + 91, 20)), rot360 = -360;
  return { slide: 'roll it one turn', view: [-.35, .22], pieces: { disc: P(D(disc, mark), 'iron'), chalk: P(chalk, 'paper'), fork: P(T(fork), 'iron'), pin: P(pin, 'steel'), handle: P(T(hd), 'ash', 'y') }, steps: [{ turn: [['disc chalk', [0, 0, 0], [0, 0, 1], rot360]], move: [['disc chalk fork pin handle', [2 * PI * R, 0, 0]]] }] };
};
M['log-scale-stick'] = () => {
  const R = 165, wob = (r, n = 80) => circle(1, n).map(([x, y], i) => { const a = 2 * PI * i / n, k = r + 2.5 * sin(3 * a + 1) + 1.6 * sin(5 * a); return [x * k, y * k]; }), log = prismZ(wob(R), -190, 0), rough = circle(1, 160).map(([x, y], i) => { const a = 2 * PI * i / 160, k = R + 11 + 2.5 * sin(3 * a + 1) + 1.6 * sin(5 * a) + (i % 3 === 0 ? -3 : i % 5 === 0 ? 1.5 : 0); return [x * k, y * k]; }), bark = D(prismZ(rough, -190, -.5), prismZ(wob(R), -200, 5));
  const x0 = -R - 14, z0 = .15, z1 = 7, st = D(U(cbox(x0, 330, -17, 17, z0, z1, .8), pillow(spline([[325, 17], [325, 17], [345, 11], [385, 11], [440, 14], [452, 8], [452, -8], [440, -14], [385, -11], [345, -11], [325, -17], [325, -17]], 5, true), z1 - z0, 2, { k: 2 }).translate([0, 0, (z0 + z1) / 2])));
  const m = U(marks(x0 + 26, 320, 25, 17, -1, z1, { len: 6, big: 99, mid: 99, w: 1 }), ...[5, -4].map(y => box(x0 + 26, 320, y - .3, y + .3, z1 - .25, z1)), ...seq(3, r => all(seq(18, i => box(x0 + 35 + i * 25, x0 + 41 + i * 25 + (i * 7 % 4), 6.5 - r * 9 - .2, 9.3 - r * 9, z1 - .25, z1)))));
  const hook = U(box(x0 - 2, x0, -14, 14, -22, z1 + 2), box(x0 - 2, x0 + 16, -14, 14, z1 + .02, z1 + 2), cylZ(2.6, z1 + 1, z1 + 3, x0 + 9, 7, 20), cylZ(2.6, z1 + 1, z1 + 3, x0 + 9, -7, 20));
  return { view: [-.4, .16], pieces: { log: P(log, 'green', 'z'), bark: P(bark, 'bark', 'z'), stick: P(D(st, m), 'ash'), marks: ink(m), hook: P(hook, 'brass') } };
};
M['moisture-meter'] = () => {
  const pin = s => turn([[.05, -11], [1.3, -5], [1.3, 13], [1.3, 13]], 20).translate([s * 13, 0, 0]), pins = [1, -1].map(pin), w = 34;
  const body = pillow(spline([[-w + 6, 14], [-w + 6, 14], [w - 6, 14], [w - 6, 14], [w, 24], [w, 60], [w - 5, 90], [w - 6, 140], [w - 9, 152], [-w + 9, 152], [-w + 6, 140], [-w + 5, 90], [-w, 60], [-w, 24]], 6, true), 26, 6, { k: 4 });
  const scr = rbox(-22, 22, 34, 66, 11.6, 13.2, 3, 'z'), lcd = rbox(-18.5, 18.5, 38, 62, 12.9, 13.6, 1.5, 'z'), bar = U(...seq(4, i => box(-15.5 + i * 3.8, -13 + i * 3.8, 42, 46 + i * 3.4, 13.4, 13.6)), ...[2, 9].map(x => D(box(x, x + 5, 48, 58, 13.4, 13.6), box(x + 1.4, x + 3.6, 49.4, 52.2, 13, 14), box(x + 1.4, x + 3.6, 53.8, 56.6, 13, 14))));
  const btn = [[-14, 84], [14, 84]].map(([x, y]) => cylZ(6, 12, 14, x, y, 32)), big = rbox(-13, 13, 96, 108, 12, 14, 6, 'z'), collar = [1, -1].map(s => cylY(4, 9, 14.6, 28).translate([s * 13, 0, 0]));
  return { slide: 'pull out the pins', view: [-.45, .28], pieces: { wood: P(D(box(-110, 110, -32, 0, -45, 45), ...pins), 'soft'), body: P(D(body, scr, U(...btn, big), U(...collar), ...pins), 'paint'), collars: { ...P(D(U(...collar), ...pins), 'plastic'), many: true }, pins: { ...P(U(...pins), 'bright'), many: true }, frame: P(D(scr, lcd), 'plastic'), screen: P(D(lcd, bar), 'pale'), digits: ink(bar), buttons: { ...P(U(...btn, big), 'plastic'), many: true } }, steps: [['body collars pins frame screen digits buttons', [0, 34, 0]]] };
};

/* ================= squares ================= */
const swapXY = m => m.mirror([1, -1, 0]); // x and y change places
// Stock with a thin blade let into it. The blade is a band at `ang` to the stock, clipped by lines along the stock.
const square = ({ L, W = 45, T = 18, ang, bw, x0, top, view }) => () => {
  const t = 1.6, bed = 7, brass = 2.6, u = [cos(rad(ang)), sin(rad(ang))], at = (y, side) => x0 + y * u[0] / u[1] + side / u[1]; // x where an edge of the band crosses height y
  const band = (y0, y1, q = 0) => [[at(y0, -q), y0], [at(y0, bw + q), y0], [at(y1, bw + q), y1], [at(y1, -q), y1]], end = ang === 90;
  const outline = end ? [[0, 0], ...spline([[L - 16, 0], [L - 16, 0], [L - 5, 5], [L - 9, 15], [L, 24], [L, 24]], 5), [L, W], [0, W]] : [...arc(14, 14, 14, 180, 270, 6), ...arc(L - 14, 14, 14, 270, 360, 6), [L, W], [0, W]];
  const slot = prismZ(band(bed, W + 9, .08), -t / 2 - .06, t / 2 + .06), full = prismZ(outline, -T / 2, T / 2), cut = D(box(end ? bw + .08 : -1, L + 1, W - brass, W + 1, -T, T), prismZ(band(0, 99, end ? 0 : .08), -T, T)), strip = I(cut, full), low = U(prismZ(outline.map(([x, y]) => [x, min(y, W - brass)]), -T / 2, T / 2), prismZ(band(W - brass - 1, W), -T / 2, T / 2));
  const cy = bed + (W - bed) * .5, rp = end ? [[bw * .25, cy + 9], [bw * .75, cy + 9], [bw * .5, cy - 8]] : [-8, 8].map(k => [at(cy + k, bw / 2), cy + k]), pins = rp.map(([x, y]) => cylZ(3.1, -T / 2, T / 2 + .25, x, y, 24)), holes = rp.map(([x, y]) => cylZ(3.2, -T, T, x, y, 24));
  const blade = D(prismZ(band(bed + .05, W + top), -t / 2, t / 2), ...holes), d = bw * .9 + 45;
  return flat({ slide: 'take apart', pieces: { stock: P(D(low, slot, ...holes), 'rosewood'), blade: P(blade, 'steel'), brass: { ...P(strip, 'brass'), many: true }, rivets: { ...P(U(...pins), 'brass'), many: true } }, steps: [{ move: [['rivets', [0, 0, 50]]], share: .7 }, ['blade', [u[0] * d, u[1] * d, 0]], { move: [['brass', [u[0] * 24, u[1] * 24, 0]]], share: .5 }] }, view);
};
M['try-square'] = square({ L: 159, W: 47, ang: 90, bw: 60, x0: 0, top: 229, view: [-.45, .8] });
M['mitre-square'] = square({ L: 215, W: 42, T: 17, ang: 45, bw: 44, x0: 48, top: 135, view: [-.3, .85] });
M['framing-square'] = () => {
  const t = 2, k0 = { len: 6, big: 4, mid: 2, w: 1 }, m = U(marks(15, 600, 12.7, 0, 1, t, k0), marks(63, 600, 12.7, 51, -1, t, k0), swapXY(marks(15, 400, 12.7, 0, 1, t, k0)), swapXY(marks(63, 400, 12.7, 38, -1, t, k0)), ...[18, 26, 34].map(y => all(seq(22, i => box(70 + i * 25, 82 + i * 25 + (i * 5 % 6), y - .8, y + .8, t - .2, t)))));
  const full = prismZ([[0, 0], [610, 0], [610, 51], [38, 51], [38, 406], [0, 406]], 0, t), k = I(m, full);
  return flat({ pieces: { square: P(D(full, k), 'steel'), scale: ink(k) } }, [-.4, .85]);
};
M['combination-square'] = () => {
  const t = 2.4, x0 = -140, x1 = 165, w = 12.7, m = U(marks(x0 + 3, x1 - 1, 5, w, -1, t / 2, { len: 3.4, big: 4, mid: 2, w: .45 }), marks(x0 + 3, x1 - 1, 5, -w, 1, t / 2, { len: 3.4, big: 4, mid: 2, w: .45 })), rule = D(box(x0, x1, -w, w, -t / 2, t / 2), box(x0 - 1, x1 + 1, -1.8, 1.8, t / 2 - .8, t));
  const o = [[0, 19], [0, -71], [-4, -75], [-20, -75], [-109, 14], [-106, 19]], win = spline([[-13, -24], [-13, -24], [-62, -24], [-62, -24], [-27, -60], [-20, -62], [-13, -58]], 4, true), body = pillow(o, 20, 1.2, { k: 2, holes: [win] });
  const slot = box(-130, 10, -w - .12, w + .12, -t / 2 - .12, t / 2 + .12), bolt = cylY(3, -36, -w - .14, 24).translate([-34, 0, 0]), nut = D(knurled(8.4, 9, 28).translate([-34, -33.5, 0]), cylY(3.05, -50, 0, 24).translate([-34, 0, 0]));
  const vial = cylX(3.4, -52, -16, -19, 6.2, 24), scr = U(cylY(2, -76, -65, 16), knurled(4.6, 7, 20).translate([0, -82.1, 0])).translate([-10, 0, 0]);
  const k = I(m, rule); return flat({ slide: 'slide the head', pieces: { rule: P(D(rule, k), 'bright'), scale: ink(k), head: P(D(body, slot, cylY(3.1, -40, 0, 24).translate([-34, 0, 0]), cylY(2.05, -90, -64, 16).translate([-10, 0, 0]), box(-52, -16, -21.6, -16.4, 6, 12), vial), 'iron'), bolt: P(bolt, 'steel'), nut: P(nut, 'brass'), vial: P(vial, 'clear'), scriber: P(scr, 'brass') }, steps: [['head bolt nut vial scriber', [110, 0, 0]]] }, [-.3, .85]);
};
M['double-square'] = () => {
  const t = 1.6, w = 7, rule = D(box(-30, 72, -w, w, -t / 2, t / 2), box(-31, 73, -1, 1, t / 2 - .5, t)), k = I(U(marks(-28, 70, 2.5, w, -1, t / 2, { len: 2, big: 4, mid: 2, w: .3 }), marks(-28, 70, 5, -w, 1, t / 2, { len: 2, big: 5, mid: 99, w: .3 })), rule);
  const body = D(pillow([[-10, -56], [10, -56], [10, 13], [-10, 13]], 13, .7, { k: 1 }), box(-20, 20, -w - .1, w + .1, -t / 2 - .1, t / 2 + .1), cylY(2.6, 0, 20, 24)), nut = U(cylY(2.45, w + .12, 16, 24), knurled(6.4, 8, 26).translate([0, 13.1, 0]));
  return flat({ slide: 'slide the blade', pieces: { rule: P(D(rule, k), 'bright'), scale: ink(k), head: P(body, 'steel'), nut: P(nut, 'brass') }, steps: [['rule scale', [-34, 0, 0]]] }, [-.35, .8]);
};
M['sliding-bevel'] = () => {
  const L = 172, W = 27, T = 18, px = 14, t = 1.6, bw = 23, o = [...arc(px, 0, W / 2, 90, 270, 14), [L, -W / 2], [L, W / 2]], full = pillow(o, T, 1, { k: 2 }), slot = box(-5, L - 16, -30, 30, -t / 2 - .1, t / 2 + .1), hole = cylZ(3.1, -30, 30, px, 0, 28);
  const ends = prismZ([[-9, -30], [29, -30], [25, 0], [29, 30], [-9, 30]], -30, 30), tail = box(L - 5, L + 9, -30, 30, -30, 30), caps = U(ends, tail);
  const q = -bw / 2, bl = D(prismZ([[-26, q], [208, q], [208 - bw, -q], [-26 + bw, -q]], -t / 2, t / 2), prismZ([...arc(0, 0, 3.2, 90, 270, 10), ...arc(112, 0, 3.2, -90, 90, 10)], -5, 5));
  const a0 = 62, a1 = 128, k = -86, blade = bl.rotate([0, 0, a0]).translate([px, 0, 0]), screw = U(cylZ(3, -T / 2 - .05, T / 2 + 9, px, 0, 24), cylZ(6.5, -T / 2 - 2.2, -T / 2 - .05, px, 0, 32)), nut = D(along(wingNut(8, 10), [px, 0, T / 2 + .1], [0, 0, 1], 60), cylZ(3.05, 0, 40, px, 0, 24));
  return flat({ slide: 'swing and slide the blade', pieces: { stock: P(D(full, slot, hole, caps), 'rosewood'), tips: { ...P(D(I(full, caps), slot, hole), 'brass'), many: true }, blade: P(blade, 'steel'), screw: P(screw, 'brass'), nut: P(nut, 'brass') }, steps: [{ turn: [['blade', [px, 0, 0], [0, 0, 1], a1 - a0]], share: 1.4 }, ['blade', [k * cos(rad(a1)), k * sin(rad(a1)), 0]]] }, [-.35, .85]);
};
M['dovetail-marker'] = () => { // on the end of a board, with the tails it has drawn
  const sp = 44, len = 46, w = 25, base = 26, x0 = -60, mx = x0 + 2 * sp, tail = [[mx - w / 2, 0], [mx + w / 2, 0], [mx + w / 2 - len / 6, len], [mx - w / 2 + len / 6, len]];
  const line = x => [1, -1].map(s => prismZ([[x + s * w / 2, 0], [x + s * (w / 2 + .6), 0], [x + s * (w / 2 + .6 - base / 6), base], [x + s * (w / 2 - base / 6), base]], -.25, 0)), m = U(...[x0, x0 + sp, mx].flatMap(line), box(-88, 108, base, base + .6, -.25, 0));
  const plateS = U(prismZ(tail, .1, 2.6), box(mx - w / 2, mx + w / 2, -8.5, .1, .1, 2.6)), fence = cbox(mx - 24, mx + 24, -13, -.1, -13, 9, 1);
  return flat({ slide: 'move it along', pieces: { board: P(D(box(-88, 108, 0, 135, -19, 0), m), 'soft', 'y'), lines: ink(m, 'slate'), fence: P(D(fence, plateS), 'rosewood'), plate: P(plateS, 'brass') }, steps: [['fence plate', [52, 0, 0]]] }, [-.4, .75]);
};
M['speed-square'] = () => { // on a rafter; it turns about the corner at 0, 0
  const S = 178, t = 5, tri = [[0, 0], [S - 3, 0], [S, -3], [3, -S], [0, -S + 3]], w1 = [[16, -18], [104, -18], [60, -64], [44, -64], [16, -36]], w2 = [[16, -74], [50, -74], [60, -84], [26, -118], [16, -124]];
  const ticks = all(seq(17, i => { const a = 5 + i * 5, r = S * Math.SQRT1_2 / cos(rad(a - 45)), L = i % 2 ? 11 : 7; return box(r - L, r - 3, -.4, .4, t - .3, t + 1).rotate([0, 0, -a]); }));
  const pl = pillow(tri, t - .1, .5, { k: 1, holes: [w1, w2] }).translate([0, 0, (t + .1) / 2]), fence = rbox(0, S - 3, .1, 11, -13, 19, 1.5, 'x'), body = U(pl, fence, box(1, S - 5, -.4, 2, .2, t - .1)), k = I(ticks, body);
  return flat({ slide: 'turn it on its corner', pieces: { timber: P(box(-95, 260, -140, 0, -38, 0), 'soft'), square: P(D(body, ticks), 'alu'), scale: ink(k) }, steps: [{ turn: [['square scale', [0, 0, 0], [0, 0, 1], 34]] }] }, [-.3, .8]);
};
M['centre-finder'] = () => {
  const R = 52, h = Math.SQRT1_2, a = R / h + .1, th = 13, Lf = 98 * h, v = prismZ([[-Lf, a - Lf], [0, a], [Lf, a - Lf], [Lf + th * h, a - Lf + th * h], [0, a + th / h], [-Lf - th * h, a - Lf + th * h]], -26, 0);
  const ln = g => box(-R + 1, R - 1, -.4, .4, -.5, .5).rotate([0, 0, g]), m = U(ln(90), ln(30)), disc = prismZ(circle(R, 96), -48, -.15);
  const blade = prismZ([[.4, a + th * .9], [.4, -R - 12], [24, -R - 12], [24, a - 34], [38, a - 34], [9, a + 6]], .02, 2.4), scr = [[7, a - 3], [22, a - 20]].map(([x, y]) => along(slotHead(4, 2.2, { dome: 1 }), [x, y, 2.42], [0, 0, 1], 20));
  return flat({ slide: 'turn the round', pieces: { round: P(D(disc, m), 'beech', 'z'), lines: ink(I(m, disc)), stock: P(v, 'walnut'), blade: P(blade, 'steel'), screws: { ...P(U(...scr), 'brass'), many: true } }, steps: [{ turn: [['round lines', [0, 0, 0], [0, 0, 1], 60]] }] }, [-.35, .85]);
};
M['angle-divider'] = () => {
  const a = 62, b = 64, th0 = 10, th1 = 45, sy = t => a * cos(rad(t)) + sqrt(b * b - (a * sin(rad(t))) ** 2), body = D(U(prismZ([...arc(0, 0, 13, 0, 180, 14), [-13, -178], [13, -178]], 0, 3), cbox(-46, 46, -190, -177.9, -4, 9, .8)), prismZ([...arc(0, -64, 3.2, 0, 180, 8), ...arc(0, -134, 3.2, 180, 360, 8)], -1, 4), cylZ(3.1, -9, 9, 0, 0, 24));
  const wing = (s, z) => D(prismZ([...arc(0, 0, 12, 0, 180, 12), [-12, -138], [-2, -156], [9, -156], [12, -150]].map(([x, y]) => [s * x, y]), z, z + 2), cylZ(3.1, 0, 20, 0, 0, 24), cylZ(2.1, 0, 20, 0, -a, 20)); // straight outer edge
  const link = z => D(prismZ([...arc(0, 0, 5.5, 0, 180, 10), ...arc(0, -b, 5.5, 180, 360, 10)], z, z + 1.6), cylZ(2.1, 0, 20, 0, 0, 20), cylZ(3.1, 0, 20, 0, -b, 24));
  const A = (s, t) => [s * a * sin(rad(t)), -a * cos(rad(t))], la = (s, t) => { const p = A(s, t); return atan2(-sy(t) - p[1], -p[0]) * 180 / PI + 90; }, T = k => th0 + (th1 - th0) * k, dA = (s, t) => { const p = A(s, t), q = A(s, th0); return [p[0] - q[0], p[1] - q[1], 0]; };
  const W = [[-1, 3.1], [1, 5.2]].map(([s, z]) => wing(s, z).rotate([0, 0, s * th0])), K = [[-1, 7.3], [1, 9.1]].map(([s, z]) => link(z).rotate([0, 0, la(s, th0)]).translate([...A(s, th0), 0])), pinS = [[-1, 3.15, 9], [1, 5.25, 10.8]].map(([s, z0, z1]) => U(cylZ(2, z0, z1, ...A(s, th0), 18), cylZ(3.6, z1, z1 + 1, ...A(s, th0), 18)));
  const hub = U(cylZ(3, .1, 7.4, 0, 0, 22), cylZ(7, 7.3, 9, 0, 0, 28)), nut = U(cylZ(3, -1, 11, 0, -sy(th0), 22), along(knurled(8.5, 6, 26), [0, -sy(th0), 10.8], [0, 0, 1]), cylZ(6, -2.4, -.05, 0, -sy(th0), 24)), O = [0, 0, 0], Z = [0, 0, 1];
  return flat({ slide: 'open the wings', pieces: { body: P(body, 'steel'), wingL: P(W[0], 'bright'), wingR: P(W[1], 'bright'), linkL: P(K[0], 'steel'), linkR: P(K[1], 'steel'), pinL: P(pinS[0], 'brass'), pinR: P(pinS[1], 'brass'), hub: P(hub, 'brass'), nut: P(nut, 'brass') },
    steps: [{ path: [['wingL', O, Z, t => ({ deg: th0 - T(t) })], ['wingR', O, Z, t => ({ deg: T(t) - th0 })], ...[['L', -1], ['R', 1]].flatMap(([n, s]) => [['link' + n, [...A(s, th0), 0], Z, t => ({ deg: la(s, T(t)) - la(s, th0), d: dA(s, T(t)) })], ['pin' + n, O, Z, t => ({ d: dA(s, T(t)) })]]), ['nut', O, Z, t => ({ d: [0, sy(th0) - sy(T(t)), 0] })]] }] }, [-.3, .95]);
};
M['sashigane'] = () => {
  const t = 1.6, w = 15, m = U(marks(20, 495, 10, 0, 1, t, { len: 4, w: .8 }), swapXY(marks(10, 245, 10, 0, 1, t, { len: 4, w: .8 }))), full = prismZ([[0, 0], [500, 0], [500, w], [w, w], [w, 250], [0, 250]], 0, t), gr = U(box(w, 499, 9.5, 12.5, t - .35, 9), box(9.5, 12.5, w, 249, t - .35, 9)), k = I(m, full);
  return flat({ pieces: { square: P(D(full, gr, k), 'bright'), scale: ink(k) } }, [-.35, .9]);
};
M['tomegata-jogi'] = () => { // on the edge of a board, beside the lines it has marked
  const pl = prismZ([[0, -8], [128, -8], [128, 0], [66, 62], [0, 62]], .1, 2.6), plateS = D(pl, prismZ(roundRect(17, 56, 16, 46, 6), -1, 5)), bar = D(cbox(0, 128, -10, -.1, -9, 12, .8), pl), board = box(-45, 215, 0, 95, -22, 0), ln = I(U(box(-2, 200, -.35, .35, -.25, 0).rotate([0, 0, 135]).translate([128.6, 0, 0]), box(-.8, -.1, 0, 95, -.25, 0)), board);
  return flat({ slide: 'slide it along', pieces: { board: P(D(board, ln), 'soft'), lines: ink(ln), plate: P(plateS, 'bright'), bar: P(bar, 'brass') }, steps: [['plate bar', [56, 0, 0]]] }, [-.35, .75]);
};

/* ================= markers ================= */
// Cuts one bevel along the line p to q on the face z = t. The bevel starts at z = 0 on the line and rises inward (to the left of p to q).
const bevel = (p, q, t, deg = 25) => { const L = hypot(q[0] - p[0], q[1] - p[1]), a = atan2(q[1] - p[1], q[0] - p[0]) * 180 / PI, k = t / tan(rad(deg)); return prismX([[-30, .06], [0, .06], [k * 1.04, t * 1.04 + .06], [k * 1.04, t + 30], [-30, t + 30]], -30, L + 30).rotate([0, 0, a]).translate([p[0], p[1], 0]); };
M['marking-knife'] = () => {
  const t = 2.4, bl = D(prismZ([[0, -5.5], [13, 5.5], [53, 5.5], [61, 2.6], [128, 2.2], [128, -2.2], [61, -2.6], [53, -5.5]], 0, t), bevel([13, 5.5], [0, -5.5], t, 22)).translate([0, 0, -t / 2]);
  const S = [[64, 6.4, 6.4], [78, 6.6, 6.4], [80, 6.6, 6.4], [92, 8, 6.9], [112, 9.2, 7.6], [140, 8.4, 7.2], [168, 9.8, 7.8], [184, 8.6, 6.8], [190, 5.5, 4.5]], sec = ([x, w, h]) => oval(w, h, 32, 2.3).map(([a, b]) => [x, a, b]), hd = loft(spline(S.slice(2), 4).map(sec)), f = loft([[63.4, 6.2, 6], [64.4, 6.9, 6.7], [78.9, 7.1, 6.9], [79.9, 6.7, 6.5]].map(sec)), hole = U(box(60, 131, -2.95, 2.95, -t / 2 - .1, t / 2 + .1));
  return flat({ slide: 'pull out the blade', pieces: { blade: P(bl, 'steel'), ferrule: P(D(f, hole), 'brass'), handle: P(D(hd, hole), 'rosewood') }, steps: [['blade', [-78, 0, 0]], { move: [['ferrule', [-26, 0, 0]], ['blade', [-26, 0, 0]]], share: .5 }] }, [-.35, .7]);
};
M['scratch-awl'] = () => {
  const x = m => m.rotate([0, 0, -90]), steelS = x(turn([[.1, 0], [2.4, 42], [3, 75], [3, 90], [3, 90], [2.6, 92], [1.4, 142]], 24)), hole = x(turn([[3.25, 60], [3.25, 92], [2.9, 92.2], [1.7, 143]], 24)), hd = x(turn(spline([[6.3, 100.1], [6.3, 100.1], [8.4, 103], [7.6, 109], [10, 118], [15.4, 140], [15.6, 158], [12.4, 171], [7, 176], [0, 177.4]], 5), 48)), fr = x(turn([[5.4, 85], [6.2, 86.5], [6.7, 100]], 40));
  return { slide: 'pull out the steel', view: [-.4, .35], pieces: { steel: P(steelS, 'steel'), ferrule: P(D(fr, hole), 'brass'), handle: P(D(hd, hole), 'beech') }, steps: [['steel', [-62, 0, 0]], { move: [['steel ferrule', [-22, 0, 0]]], share: .4 }] };
};
M['carpenters-pencil'] = () => { // the wood is two halves glued round a flat lead
  const w = 7.4, h = 3.6, L = 176, sec = (x, a, b, p = 4) => oval(a, b, 28, p).map(([y, z]) => [x, y, z]), x1 = 27, bodyS = loft([sec(x1, w, h), sec(L, w, h)]), cone = loft([sec(8.5, 2.7, 1.25), sec(x1 - .01, w, h)]), lead = U(box(8, L, -2.45, 2.45, -1, 1), hull([...[-2.3, 2.3].flatMap(y => [[0, y, -.12], [0, y, .12]]), ...[-2.45, 2.45].flatMap(y => [[9, y, -1], [9, y, 1]])])), room = box(-5, L + 5, -2.5, 2.5, -1.04, 1.04);
  const top = box(-9, L + 9, -20, 20, .03, 20), bot = box(-9, L + 9, -20, 20, -20, -.03), end = I(bodyS, box(L - 1.2, L + 1, -20, 20, -20, 20)), skin = D(bodyS, room);
  return flat({ slide: 'open the wood', pieces: { low: P(I(skin, bot), 'red'), lowTip: { ...P(D(I(cone, bot), room), 'soft'), many: true }, lead: P(lead, 'slate'), high: P(I(skin, top), 'red'), highTip: { ...P(D(I(cone, top), room), 'soft'), many: true } }, steps: [['high highTip', [0, 0, 26]], { move: [['lead', [0, 0, 11]]], share: .5 }] }, [-.4, .5]);
};
// The way of a tape or line from outside (s > 0, level) back through the mouth at x = 0 and under a reel at cx, cy with radius R.
const reelWay = (cx, cy, R) => { const d = hypot(cx, cy), a = atan2(cy, -cx) + asin(R / d), Ls = sqrt(d * d - R * R), al = asin(R / d) - atan2(cy, -cx); return s => { if (s >= 0) return [s, 0, 0]; if (s > -Ls) return [s * cos(al), s * sin(al), al * 180 / PI]; const th = (-s - Ls) / R - al; return [cx - R * sin(th), cy - R * cos(th), -th * 180 / PI]; }; };
M['chalk-line'] = () => {
  const cx = -66, R = 17, C0 = reelWay(cx + 14, 0, R), C = s => { const [x, y, a] = C0(s + 14); return s > -14 ? [s, 0, 0] : [x - 14, y, a]; }, l = 7, N = 34, K = 200, f = feed('line', () => [P(cylX(.75, -l / 2 + .02, l / 2 - .02, 0, 0, 8), 'cord')], 14, l, N, C, K, s => s < -70 ? min(6, (-s - 70) * .03) - 3 : -3 * min(1, max(0, -s / 60)));
  const o = spline([[2, 0], [0, 7], [0, 7], [-12, 9], [-32, 22], [-60, 34], [-88, 28], [-102, 10], [-102, -10], [-88, -28], [-60, -34], [-32, -22], [-12, -9], [0, -7], [0, -7]], 6, true), T = 27, body = pillow(o, T, 6, { k: 4 }), cav = U(cylZ(21, -9, 9, cx, 0, 48), prismZ([[cx, -20.5], [cx, 20.5], [-32, 13], [-11, 4], [-11, -4], [-32, -13]], -9, 9), cylX(1.6, -13, 9, 0, 0, 16));
  const hub = cylZ(4.1, 8, 40, cx, 0, 28), nose = D(turn([[7.4, 0], [7.4, 9], [5.5, 11]], 32).rotate([0, 0, -90]).translate([-8, 0, 0]), cylX(.95, -13, 9, 0, 0, 16));
  const crank = U(cylZ(3.9, 9, 19, cx, 0, 24), pillow([...arc(0, 0, 7, 90, 270, 10), ...arc(27, 0, 5.5, -90, 90, 10)], 3, .8, { k: 2 }).translate([cx, 0, 16]), along(turn(spline([[3, 0], [5, 2], [5.4, 7], [4.4, 11], [0, 12]], 4), 24), [cx + 27, 0, 17.4], [0, 0, 1])), rim = tube(9, 13, 13.4, 14.2, 40).rotate([90, 0, 0]).translate([cx, 0, 0]);
  const hook = U(wire(1.1, spline([[14.05, 0, 0], [19, 0, 0], [23, 4, 0], [29, 5.4, 0], [34, 1.5, 0], [33, -4.4, 0], [27, -5.6, 0]], 5), { n: 10 }), cylX(1.9, 14.05, 19, 0, 0, 16));
  return flat({ slide: 'pull out the line', pieces: { case: P(D(body, cav, hub, nose, box(-7.99, 4, -20, 20, -20, 20)), 'blue'), nose: P(nose, 'bright'), ...f.pieces, crank: P(crank, 'steel'), hook: P(hook, 'steel') }, steps: [{ path: f.path, turn: [['crank', [cx, 0, 0], [0, 0, 1], K / R * 180 / PI]], move: [['hook', [K, 0, 0]]] }] }, [-.3, .7]);
};
M['sumitsubo'] = () => { // the well is at the right, the wheel at the left; the line leaves through the front
  const ly = 27, cx = -62, R = 17, cy = ly + R, X = 78, C0 = reelWay(cx - X, R, R), C = s => { const [x, y, a] = C0(s); return [x + X, y + ly, a]; }, l = 7.5, N = 38, K = 185;
  const plan = spline([[-122, 0], [-119, 20], [-98, 25], [-60, 24], [-28, 22], [-8, 30], [18, 41], [48, 40], [70, 25], [79, 0], [70, -25], [48, -40], [18, -41], [-8, -30], [-28, -22], [-60, -24], [-98, -25], [-119, -20]], 5, true), side = spline([[-124, 14], [-112, 3], [-90, 0], [-90, 0], [50, 0], [50, 0], [72, 6], [80, 18], [80, 34], [70, 42], [40, 45], [12, 45], [-14, 40], [-40, 36], [-80, 36], [-112, 33], [-124, 25]], 5, true);
  const body = I(prismY(plan, -1, 60), prismZ(side, -50, 50)), bore = rod([-30, ly, 0], [90, ly, 0], 1.6, 16), well = turn(spline([[18, 14], [18, 14], [25, 18], [28, 28], [30, 60]], 4), 48).translate([30, 0, 0]), slot = U(box(-104, -19, 6, 70, -14, 14)), axle = r => cylZ(r, -40, 60, cx, cy, 24);
  const ears = [1, -1].map(s => D(I(prismZ([...arc(cx, cy, 9, 0, 180, 12), [cx - 22, 30], [cx + 22, 30]], s > 0 ? 14 : -22, s > 0 ? 22 : -14)), axle(3.2)));
  const holder = U(D(body, well, slot, bore, axle(3.2)), ...ears), fl = z => D(prismZ(circle(31, 60), z, z + 3.4), ...seq(6, i => cylZ(6.4, -30, 30, 20.5 * cos(i * PI / 3), 20.5 * sin(i * PI / 3), 20))).translate([cx, cy, 0]);
  const wheel = U(fl(8.6), fl(-12), cylZ(R - 1.1, -9, 9, cx, cy, 40), cylZ(2.9, -22, 28, cx, cy, 24)), crank = wire(1.7, spline([[cx, cy, 28.1], [cx + 1, cy, 31], [cx + 8, cy, 33], [cx + 22, cy, 33], [cx + 24, cy, 35], [cx + 24, cy, 48]], 4), { n: 12 });
  const cot = D(turn(spline([[17.6, 14.1], [17.6, 14.1], [24.4, 18], [26.8, 25], [22, 32], [10, 33.5], [0, 33]], 4), 40).translate([30, 0, 0]), bore), f = feed('line', () => [P(cylX(.8, -l / 2 + .02, l / 2 - .02, 0, 0, 8), 'cord')], 8, l, N, C, K, s => s < -140 ? min(12, (-s - 140) * .05) - 6 : -6 * min(1, max(0, (-s - 105) / 35)));
  const kar = U(turn(spline([[2.5, 0], [2.5, 0], [6.5, 4], [7.5, 11], [5, 18], [6, 23], [0, 26]], 5), 28).rotate([0, 0, -90]).translate([X + 8.05, ly, 0])), nd = rod([X + 21, ly - 6, 0], [X + 21, ly - 24, 0], .9, 12, .1);
  return { slide: 'pull out the line', view: [-.45, .5], pieces: { body: P(holder, 'mahogany'), wheel: P(wheel, 'box'), crank: P(crank, 'steel'), cotton: P(cot, 'ink'), ...f.pieces, karuko: P(D(kar, nd), 'box'), needle: P(nd, 'steel') }, steps: [{ path: f.path, turn: [['wheel crank', [cx, cy, 0], [0, 0, 1], K / R * 180 / PI]], move: [['karuko needle', [K, 0, 0]]] }] };
};
M['sumisashi'] = () => { // split flat end at the left, round pen at the right
  const S = [[0, 7.6, .45], [16, 7.2, .9], [40, 6.6, 1.9], [80, 5.4, 2.6], [140, 4.2, 2.9], [180, 3, 2.5], [205, 2.1, 1.9], [214, 1.5, 1.4]], full = loft(spline(S, 4).map(([x, w, h]) => oval(w, h, 28, 2.6).map(([a, b]) => [x, a, b + (w > 4 ? -.03 * a * a * min(1, x / 60) : 0)])));
  const cut = all([...seq(11, i => box(-1, 40, -5.5 + i * 1.1 - .17, -5.5 + i * 1.1 + .17, -9, 9)), ...seq(3, i => box(200, 230, -1.3 + i * 1.3 - .1, -1.3 + i * 1.3 + .1, -9, 9))]), pen = D(full, cut), a = box(-9, 9, -20, 20, -20, 20), b = box(206, 240, -20, 20, -20, 20);
  return flat({ pieces: { pen: P(D(pen, a, b), 'box'), inked: ink(I(pen, a)), round: ink(I(pen, b)) } }, [-.8, .75]);
};
M['shirabiki'] = () => {
  const t = 3, st = D(prismZ([[0, -7.5], [15, 7.5], [172, 6], [174, 4], [174, -4], [172, -6]], 0, t), bevel([15, 7.5], [0, -7.5], t, 24)), x0 = 66, n = 27, p = 2.9, rings = []; for (let i = 0; i <= n * 4; i++) { const k = .55 + .95 * abs(sin(PI * i / 4)), x = x0 + i * p / 4, w = 7.45 - (x - 15) * 1.5 / 157; rings.push(roundRect(-w - k, w + k, -k, t + k, 1.4, 3).map(([y, z]) => [x, y, z])); }
  const wrap = D(loft(rings), prismZ([[0, -8], [0, 7.62], [15, 7.56], [172, 6.06], [172, -6.06]], -.05, t + .05));
  return flat({ pieces: { steel: P(st, 'dark'), wrap: P(wrap, 'cord') } }, [-.35, .8]);
};
M['dowel-centres'] = () => { // two centres in the end of one piece; the other piece is pressed on
  const r = 5, W = 78, T = 26, zs = [-19, 19], a = D(box(0, 95, -T / 2, T / 2, -W / 2, W / 2), ...zs.map(z => cylX(r + .12, -1, 30, 0, z, 32))), gap = -38;
  const cen = z => { const m = turn([[r * .85, -11], [r, -10], [r, 0], [r, .05], [r + 1.7, .05], [r + 1.7, 1.2], [3, 1.3], [.05, 5.2]], 40), g = all(seq(3, i => D(cylY(r + 1, -8.5 + i * 2.6, -7.6 + i * 2.6, 32), cylY(r - .5, -20, 20, 32)))); return D(m, g).rotate([0, 0, 90]).translate([0, 0, z]); };
  const b = D(box(gap - 78, gap, -T / 2, T / 2, -W * .5, W * .5), ...zs.map(z => turn([[3.2, 1.1], [.2, 5.35]], 24).rotate([0, 0, 90]).translate([gap + 1.2, 0, z])));
  return { slide: 'press the parts together', view: [-.75, .45], loose: 'partB spare', pieces: { partA: P(a, 'soft'), one: P(cen(zs[0]), 'steel'), two: P(cen(zs[1]), 'steel'), spare: P(cen(0).rotate([0, 0, -90]).translate([-20, -T / 2 + 11, 62]), 'steel'), partB: P(b, 'soft', 'z') }, steps: [['partB', [-gap - 1.35, 0, 0]]] };
};

/* ================= gauges ================= */
// Marking gauges. The beam lies along x with its top at y = 0 and its marking end at the left; the points hang down. The head sits at x = hx.
const cone = (r, L, tip = .05) => turn([[tip, 0], [r, r * 3.2], [r, L]], 16); // steel point, tip at y = 0
const gaugeHead = (hx, H, W, T, bw, bh, o = {}) => { // H tall, W wide, T thick; hole for a beam bw wide and bh high
  const y0 = -bh / 2 - H / 2, out = o.outline || spline([[-W / 2, y0 + 8], [-W / 2 + 2, y0 + 2], [-W / 2 + 9, y0], [W / 2 - 9, y0], [W / 2 - 2, y0 + 2], [W / 2, y0 + 8], [W / 2, y0 + H - 14], [W / 2 - 8, y0 + H - 3], [W / 2 - 18, y0 + H], [-W / 2 + 18, y0 + H], [-W / 2 + 8, y0 + H - 3], [-W / 2, y0 + H - 14]], 4, true);
  return D(pillow(out, T, 1.5, { k: 2 }).rotate([0, 90, 0]).translate([hx, 0, 0]), box(hx - 99, hx + 99, -bh - .12, .12, -bw / 2 - .12, bw / 2 + .12));
};
const thumb = (hx, r = 9) => ({ hole: cylY(5.1, .05, 60, 28).translate([hx, 0, 0]), solid: y => U(turn([[4.8, .18], [4.8, y + .3], [r * .75, y + .3], [r, y + 4], [r, y + 9], [r * .7, y + 12.5], [0, y + 13]], 32), box(-r * .28, r * .28, y + 3, y + 21, -r * .95, r * .95).intersect(cylZ(r * .95, -3, 3, 0, 0, 32).rotate([0, 90, 0]).translate([0, y + 12, 0]))).translate([hx, 0, 0]) });
M['marking-gauge'] = () => {
  const bw = 17, bh = 18, hx = -52, H = 65, beam = cbox(-92, 93, -bh, 0, -bw / 2, bw / 2, 1.5), hd = gaugeHead(hx, H, 56, 27, bw, bh), top = hd.boundingBox().max[1] - .15, th = thumb(hx), pin = cone(1.2, bh + 5.5).translate([-82, -bh - 5, 0]);
  return { slide: 'take apart', view: [-.7, .06], pieces: { beam: P(D(beam, cylY(1.25, -30, 5, 16).translate([-82, 0, 0])), 'beech'), head: P(D(hd, th.hole), 'beech', 'z'), screw: P(D(th.solid(top), box(-999, 999, -9, .15, -99, 99)), 'box', 'y'), pin: P(pin, 'steel') }, steps: [['screw', [0, 48, 0]], { move: [['head screw', [175, 0, 0]]], share: 1.3 }, { move: [['pin', [0, 28, 0]]], share: .6 }] };
};
M['cutting-gauge'] = () => { // brass face, a knife held by a brass wedge
  const bw = 18, bh = 20, hx = -48, H = 64, beam = cbox(-92, 100, -bh, 0, -bw / 2, bw / 2, 1.5), T = 26, hd = gaugeHead(hx, H, 58, T, bw, bh), top = hd.boundingBox().max[1] - .15, th = thumb(hx), kx = -78, hole = prismZ([[kx - 1.05, 9], [kx + 6.2, 9], [kx + 4.35, -40], [kx - 1.05, -40]], -3.6, 3.6);
  const strips = I(D(hd, th.hole), U(...[1, -1].map(s => box(hx - T / 2 - 1, hx - T / 2 + 2, -H / 2 - bh / 2 + 6, H / 2 - bh / 2 - 6, s * 20 - 3.5, s * 20 + 3.5)))), knife = prismY([[kx - 1, -3.4], [kx - 1, 3.4], [kx + .6, 3.4], [kx + .6, -3.4]], -bh - 6, 6).intersect(prismX([[7, -4], [7, 4], [-bh - 2.5, 4], [-bh - 6, 0], [-bh - 2.5, -4]], -200, 200)).subtract(prismZ([[kx - 5, -bh - 9], [kx + .1, -bh - 9], [kx - 1.01, -bh - 2.2], [kx - 5, -bh - 2.2]], -9, 9)), wd = prismZ([[kx + .68, 11], [kx + 6.05, 11], [kx + 4.7, -bh + 1], [kx + .68, -bh + 1]], -3.4, 3.4);
  return { slide: 'take apart', view: [-.7, .06], pieces: { beam: P(D(beam, hole), 'rosewood'), head: P(D(hd, th.hole, U(...[1, -1].map(s => box(hx - T / 2 - 1, hx - T / 2 + 2, -H / 2 - bh / 2 + 6, H / 2 - bh / 2 - 6, s * 20 - 3.5, s * 20 + 3.5)))), 'rosewood', 'z'), brass: { ...P(strips, 'brass'), many: true }, screw: P(D(th.solid(top), box(-999, 999, -9, .15, -99, 99)), 'brass'), wedge: P(wd, 'brass'), knife: P(knife, 'steel') }, steps: [['screw', [0, 48, 0]], { move: [['head brass screw', [175, 0, 0]]], share: 1.3 }, { move: [['wedge', [0, 50, 0]]], share: .7 }, { move: [['knife', [0, 36, 0]]], share: .6 }] };
};
M['mortise-gauge'] = () => { // one pin is fixed, one rides on a brass bar in the beam
  const bw = 19, bh = 20, hx = -30, H = 62, x0 = -92, x1 = 100, beam = cbox(x0, x1, -bh, 0, -bw / 2, bw / 2, 1.2), T = 27, hd = gaugeHead(hx, H, 60, T, bw, bh), top = hd.boundingBox().max[1] - .15, th = thumb(hx, 8), y = -bh;
  const barS = (q, z0, z1) => prismX([[y + z0, -4 - q], [y + z0, 4 + q], [y + z1, 5.6 + q], [y + z1, -5.6 - q]], x0 - 9, x1 + 9), pinA = cone(1.1, 12).translate([-86, y - 4.8, 0]), px = -78, bar = U(I(barS(0, 0, 3.4), box(px - 4, x1 - 6, -99, 99, -99, 99)), cone(1.1, 7).translate([px, y - 4.8, 0])), knob = U(cylX(2.2, x1 - 6, x1 + 6, y + 6.4 - 4.2, 0, 16), along(knurled(5.5, 8, 24), [x1 + 3, y + 2.2, 0], [1, 0, 0]));
  const single = cone(1.1, 8).translate([0, -4.8, 0]).rotate([180, 0, 0]).translate([-86, 0, 0]);
  const brassFace = I(hd, box(hx - T / 2 - 1, hx - T / 2 + 2.2, -99, 99, -99, 99)), rest = D(hd, box(hx - T / 2 - 1, hx - T / 2 + 2.2, -99, 99, -99, 99));
  return { slide: 'set the pins, then the head', view: [-.75, .08], pieces: { beam: P(D(beam, barS(.12, -.1, 3.55), box(x1 - 8, x1 + 9, y - 1, y + 8, -6, 6), pinA, single), 'rosewood'), head: P(D(rest, th.hole), 'rosewood', 'z'), face: P(brassFace, 'brass'), screw: P(D(th.solid(top), box(-999, 999, -9, .15, -99, 99)), 'brass'), bar: P(bar, 'brass'), knob: P(knob, 'brass'), pin: P(pinA, 'steel'), other: P(single, 'steel') }, steps: [{ move: [['bar knob', [13, 0, 0]]] }, { move: [['head face screw', [62, 0, 0]]] }] };
};
M['panel-gauge'] = () => { // long beam, wide head with a step under it, a wedge
  const bw = 20, bh = 22, L = 500, hx = -120, T = 24, W = 150, y1 = 15, y0 = -bh - 26, beam = cbox(-L / 2, L / 2, -bh, 0, -bw / 2, bw / 2, 1.5), o = spline([[-W / 2, y0], [-W / 2, y0], [W / 2, y0], [W / 2, y0], [W / 2, -bh - 2], [W / 2 - 10, -bh + 6], [40, -6], [27, y1 - 3], [15, y1], [-15, y1], [-27, y1 - 3], [-40, -6], [-W / 2 + 10, -bh + 6], [-W / 2, -bh - 2]], 5, true);
  const wedgeP = q => [[hx - 40, bw / 2 + .1 - q], [hx + 48, bw / 2 + .1 - q], [hx + 48, bw / 2 + 9 + q], [hx + 40, bw / 2 + 9.4 + q], [hx - 40, bw / 2 + 5.6 + q]], wd = prismY(wedgeP(0), -bh + 3, -3), wh = prismY([[hx - 99, bw / 2 + .0], [hx + 99, bw / 2 + .0], [hx + 99, bw / 2 + 12.25], [hx - 99, bw / 2 + 3.1]], -bh + 2.9, -2.9);
  const head = D(gaugeHead(hx, 0, W, T, bw, bh, { outline: o }), wh, box(hx - T / 2 - 1, hx - T / 2 + 8, y0 - 1, y0 + 9, -99, 99)), pin = cone(1.2, bh + 6).translate([-L / 2 + 10, -bh - 5.5, 0]);
  return { slide: 'free the wedge, move the head', view: [-.6, .28], pieces: { beam: P(D(beam, cylY(1.25, -40, 9, 16).translate([-L / 2 + 10, 0, 0])), 'beech'), head: P(head, 'mahogany', 'z'), wedge: P(wd, 'beech'), pin: P(pin, 'steel') }, steps: [{ move: [['wedge', [30, 0, 0]]], share: .4 }, ['head wedge', [230, 0, 0]], { move: [['wedge', [-29.5, 0, 0]]], share: .4 }] };
};
M['wheel-gauge'] = () => {
  const x = m => m.rotate([0, 0, -90]), rodS = cylX(4.75, -74, 110, 0, 0, 36), hx = -58, hd = D(x(turn([[19.5, 0], [21, 1.2], [21, 11], [19, 12.5], [11.5, 13], [10.5, 15], [10.5, 27], [9.5, 28]], 56)).translate([hx, 0, 0]), cylX(4.92, -200, 200, 0, 0, 36), cylY(2.6, 0, 30, 20).translate([hx + 21, 0, 0])), scr = U(cylY(2.45, 4.85, 13, 20), knurled(6.2, 9, 26).translate([0, 11.5, 0])).translate([hx + 21, 0, 0]);
  const whl = D(x(turn([[6.9, 0], [6.95, .15], [4.6, 2.6], [3.4, 2.6]], 44)).translate([-76.62, 0, 0]), cylX(2, -90, -60, 0, 0, 20)), sc = U(D(along(turn([[3.5, 0], [3.5, 1], [2.6, 1.8]], 28), [-76.65, 0, 0], [-1, 0, 0]), box(-90, -77.4, -.35, .35, -9, 9)), cylX(1.9, -76.7, -66, 0, 0, 20)), end = cylX(4.75, 110, 112, 0, 0, 36);
  return { slide: 'slide the head', view: [-.8, .3], pieces: { rod: P(D(rodS, cylX(2, -90, -65.5, 0, 0, 20)), 'steel'), head: P(hd, 'brass'), screw: P(scr, 'brass'), wheel: P(whl, 'bright'), wheelScrew: P(sc, 'steel') }, steps: [['head screw', [78, 0, 0]]] };
};
M['spar-gauge'] = () => { // laid across a spar that tapers; it turns until both end pins touch
  const G = 128, L = 640, wa = 118, wb = 74, w = x => wa + (wb - wa) * (x + L / 2) / L, r = 3.2, spar = prismY([[-L / 2, -wa / 2], [L / 2, -wb / 2], [L / 2, wb / 2], [-L / 2, wa / 2]], -90, 0), dw = (wa - wb) / L, th = x => { let a = 0, b = 80; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (G / 2 * cos(rad(m)) - w(x) / 2 > (r + .15) * sqrt(1 + dw * dw / 4)) a = m; else b = m; } return a; }, dz = x => -dw * G / 2 * sin(rad(th(x))) / 2;
  const k = 5 / 12, zs = [-G / 2, -G / 2 * k, G / 2 * k, G / 2], body = pillow(spline([[-G / 2 - 12, 9], [-G / 2 - 11, 0], [-G / 2 - 11, 0], [G / 2 + 11, 0], [G / 2 + 11, 0], [G / 2 + 12, 9], [G / 2 + 4, 19], [G / 2 - 16, 22], [22, 27], [0, 29], [-22, 27], [-G / 2 + 16, 22], [-G / 2 - 4, 19]], 5, true), 24, 2, { k: 2 }).rotate([0, 90, 0]).translate([0, 3, 0]);
  const pins = [zs[0], zs[3]].map(z => cylY(r, -22, 12, 24).translate([0, 0, z])), mk = [zs[1], zs[2]].map(z => cone(1.4, 15).translate([0, .1, z])), holes = U(...pins, ...mk), X0 = -L / 2 + 70, X1 = L / 2 - 70, place = m => m.rotate([0, th(X0), 0]).translate([X0, 0, dz(X0)]);
  const line = s => prismY([[-L / 2, s * wa / 2 * k - .5], [L / 2, s * wb / 2 * k - .5], [L / 2, s * wb / 2 * k + .5], [-L / 2, s * wa / 2 * k + .5]], -.3, .5), ln = U(line(1), line(-1));
  return { slide: 'pull it along the spar', view: [-.65, .5], pieces: { spar: P(D(spar, ln), 'soft'), lines: ink(I(ln, spar), 'slate'), body: P(place(D(body, holes)), 'beech', 'z'), pins: { ...P(place(U(...pins)), 'steel'), many: true }, markers: { ...P(place(U(...mk)), 'steel'), many: true } }, steps: [{ path: [['body pins markers', [X0, 0, dz(X0)], [0, 1, 0], t => { const x = X0 + (X1 - X0) * t; return { deg: th(x) - th(X0), d: [x - X0, 0, dz(x) - dz(X0)] }; }]] }] };
};
// Japanese gauge: a thin wide fence board across a thin beam, a single bevel blade near the end, a wedge at the side of the beam.
const kebiki = ({ W, L, bw, bh, blade: [kw, kt, down], split, view }) => () => {
  const hx = -L / 2 + 62, T = 15, y1 = 11, y0 = -bh - 15, kx = -L / 2 + 14, o = spline([[-W / 2, y0], [-W / 2, y0], [W / 2, y0], [W / 2, y0], [W / 2, -bh + 2], [W / 2 - 8, -2], [28, y1 - 1], [18, y1], [-18, y1], [-28, y1 - 1], [-W / 2 + 8, -2], [-W / 2, -bh + 2]], 5, true), beam = cbox(-L / 2, L / 2, -bh, 0, -bw / 2, bw / 2, 1);
  const wh = prismY([[hx - 99, bw / 2], [hx + 99, bw / 2], [hx + 99, bw / 2 + 11.05], [hx - 99, bw / 2 + 3.1]], -bh + 2.4, -2.4), wd = prismY([[hx - 30, bw / 2 + .12], [hx + 36, bw / 2 + .12], [hx + 36, bw / 2 + 8.4], [hx - 30, bw / 2 + 5.7]], -bh + 2.6, -2.6);
  const head = D(gaugeHead(hx, 0, W, T, bw, bh, { outline: o }), wh), yb = -bh - down, kn = D(prismX([[8, -kw / 2], [8, kw / 2], [yb + kw * .55, kw / 2], [yb, -kw / 2]], kx, kx + kt), prismZ([[kx - 9, yb - 9], [kx + 9, yb - 9]].concat([[kx + kt + .01 + 2, yb + kt * 2.6 + 7], [kx + .02, yb - .3]]), -99, 99).intersect(prismZ([[kx + .02, yb - .3], [kx + 9, yb - .3], [kx + 9, yb + 12], [kx + kt, yb + kt * 2.4]], -99, 99)));
  const slot = box(kx - .06, kx + kt + .06, -99, 99, -kw / 2 - .08, kw / 2 + .08), pieces = { beam: P(D(beam, slot), 'whiteoak'), head: P(head, 'whiteoak', 'z'), wedge: P(wd, 'whiteoak'), blade: P(kn, 'dark') };
  if (split) { // a thin board, cut as far as the blade
    const yT = -bh - .2, board = D(box(kx - 75, hx - T / 2 - .1, yT - 9, yT, -130, 150), box(kx - .1, kx + kt + .1, -99, 99, -kw / 2 - .4, 200)); pieces.board = P(board, 'soft', 'z');
    return { slide: 'lift off the gauge', view, loose: 'board', pieces, steps: [['beam head wedge blade', [0, 60, 0]]] };
  }
  return { slide: 'slide the fence', view, pieces, steps: [{ move: [['head wedge', [70, 0, 0]]] }] };
};
M['kebiki'] = kebiki({ W: 118, L: 215, bw: 17, bh: 12, blade: [9, 1.8, 6], view: [-.7, .3] });
M['wari-kebiki'] = kebiki({ W: 112, L: 235, bw: 25, bh: 20, blade: [19, 2.4, 11], split: true, view: [-.85, .5] });
M['butt-gauge'] = () => { // metal body, two bars side by side, three spurs
  const L = 76, body = pillow(roundRect(-L / 2, L / 2, -11, 11, 3, 4), 26, 1.5, { k: 2 }), bz = 6.2, w = 3.2, barS = (z, q = 0) => box(-99, 99, -w - q, w + q, z - w - q, z + w + q), scr = z => U(cylY(2.2, w + .02, 14, 20), knurled(5.4, 7, 24).translate([0, 11.6, 0])).translate([z > 0 ? 15 : -15, 0, z]);
  const spur = (x, z, d) => prismZ([[x, -w + .5], [x + d * 1.6, -w + .5], [x + d * 1.6, -w - 3.6], [x, -w - 5.6]], z - 2.6, z + 2.6), A = U(I(barS(-bz), box(-66, 44, -9, 9, -20, 20)), spur(-66, -bz, 1)), B = U(I(barS(bz), box(-46, 60, -9, 9, -20, 20)), spur(-46, bz, 1), spur(60, bz, -1));
  return { slide: 'slide the bars', view: [-.65, .4], pieces: { body: P(D(body, barS(-bz, .1), barS(bz, .1), ...[-bz, bz].map(z => cylY(2.35, 0, 30, 20).translate([z > 0 ? 15 : -15, 0, z]))), 'bright'), barA: P(A, 'steel'), barB: P(B, 'steel'), screwA: P(scr(-bz), 'brass'), screwB: P(scr(bz), 'brass') }, steps: [{ move: [['barA', [-22, 0, 0]]] }, { move: [['barB', [-14, 0, 0]]] }] };
};

/* ================= compasses ================= */
// Two legs on a hinge at 0, 0. The left leg carries a curved wing that passes through the right leg, where a screw locks it.
const wingLegs = (pencil, view) => () => {
  const R = 186, th0 = 11, th1 = 27, S = [[-6, 9.5, 5], [-14, 10.5, 5], [-40, 10, 4.8], [-90, 8.4, 4.2], [-140, 6, 3.4], [-172, 3.6, 2.4], [-R, .35, .3]], sec = ([y, w, h]) => roundRect(.08, w, -h, h, min(w, h) * .4, 3).map(([x, z]) => [x, y, z]), W = 78, wh = 4;
  const leg = loft((pencil ? [...S.slice(0, 4), [-128, 6.6, 3.8], [-138, 6, 3.4]] : S).map(sec)), left = loft(S.map(sec)).mirror([1, 0, 0]), disc = (z0, z1) => cylZ(11, z0, z1, 0, 0, 44), gap = (z0, z1) => cylZ(11.25, z0, z1, 0, 0, 44);
  const wing = (q = 0) => { const a0 = -90, a1 = -90 + 2 * th1 + 12, n = 26; return prismZ([...arc(0, 0, W + wh + q, a0, a1, n), ...arc(0, 0, W - wh - q, a1, a0, n)], -1.2 - q, 1.2 + q); }; // drawn from the left leg at rest angle 0
  const L0 = D(U(disc(-1.7, 1.7), D(left, gap(-9, -1.7), gap(1.7, 9)), wing().rotate([0, 0, -1.5])), cylZ(3.1, -9, 9, 0, 0, 24)), ringCut = D(cylZ(W + wh + .2, -1.4, 1.4, 0, 0, 160), cylZ(W - wh - .2, -3, 3, 0, 0, 160)), sy = -W, sx = 4.6;
  let right = D(U(disc(1.85, 5), disc(-5, -1.85), D(leg, gap(-1.85, 1.85))), cylZ(3.1, -9, 9, 0, 0, 24), ringCut, cylZ(2.2, 0, 9, sx, sy, 20)); const px = 11.4;
  const pencilP = q => I(U(turn([[.25, -R], [1.1, -R + 6], [3.7, -R + 22], [3.7, -100]], 6)).translate([px, 0, 0]), box(-99, 99, -999, 999, -99, 99)); if (pencil) right = D(U(right, tube(3.85, 6.2, -137, -116, 36).translate([px, 0, 0])), cylY(3.85, -200, -90, 36).translate([px, 0, 0]));
  const T = (m, s) => m.rotate([0, 0, s * th0]), scr = T(U(cylZ(2.05, 1.25, 9, sx, sy, 20), along(slotHead(1, 1), [0, 0, 0], [0, 0, 1]).scale([.01, .01, .01]).translate([sx, sy, 5]), along(wingNut(5, 6), [sx, sy, 4.4], [0, 0, 1], 40)), 1), pin = U(cylZ(3, -5.05, 5.05, 0, 0, 24), cylZ(5.4, 5.02, 6.6, 0, 0, 32), cylZ(5.4, -6.6, -5.02, 0, 0, 32));
  const h = t => { const a = th0 + (th1 - th0) * t; return [a - th0, R * (cos(rad(a)) - cos(rad(th0)))]; }, go = (n, s) => [n, [0, 0, 0], [0, 0, 1], t => { const [g, d] = h(t); return { deg: s * g, d: [0, d, 0] }; }];
  const pieces = { left: P(T(L0, -1), 'steel'), right: P(T(right, 1), 'steel'), screw: P(scr, 'brass'), hinge: P(pin, 'brass') }; let names = 'right screw';
  if (pencil) { const m = pencilP(), a = box(-99, 99, -R + 6, -R + 20, -99, 99), b = box(-99, 99, -999, -R + 6, -99, 99); pieces.pencil = P(T(D(m, a, b), 1), 'red'); pieces.wood = P(T(I(m, a), 1), 'box', 'y'); pieces.lead = P(T(I(m, b), 1), 'slate'); names += ' pencil wood lead'; }
  return { slide: 'open the legs', view, pieces, steps: [{ path: [go('left', -1), go(names, 1), go('hinge', 0)] }] };
};
M['dividers'] = wingLegs(false, [-.35, .2]);
M['wing-compass'] = wingLegs(true, [-.35, .2]);
M['trammel-points'] = () => {
  const L = 560, bh = 24, bw = 10, beam = cbox(-L / 2, L / 2, -bh / 2, bh / 2, -bw / 2, bw / 2, .8), xs = [-190, 40];
  const hd = (x, holder) => { const frame = D(pillow(spline([[-15, -17], [-15, -17], [15, -17], [15, -17], [15, 16], [9, 21], [-9, 21], [-15, 16]], 4, true), 18, 1.4, { k: 2 }), box(-30, 30, -bh / 2 - .12, bh / 2 + .12, -bw / 2 - .12, bw / 2 + .12), cylY(3.1, bh / 2, 40, 24)), neck = turn(spline([[5.2, -50], [5.2, -50], [6.4, -44], [4.8, -36], [5.6, -26], [8.8, -18], [8.8, -16.5]], 4), 36); return D(U(frame, neck), cylY(holder ? 3.6 : 2.1, -99, -30, 24)).translate([x, 0, 0]); };
  const scr = x => U(cylY(2.95, bh / 2 + .13, 26, 20), knurled(8, 8, 28).translate([0, 24, 0])).translate([x, 0, 0]), pt = turn([[.08, -84], [2, -66], [2, -30.1]], 24).translate([xs[0], 0, 0]), pc = turn([[.25, -84], [1.1, -79], [3.5, -66], [3.5, -30.1]], 24).translate([xs[1], 0, 0]), a = box(-999, 999, -79, -64, -99, 99), b = box(-999, 999, -999, -79, -99, 99);
  return { slide: 'set the radius', view: [-.45, .25], pieces: { beam: P(beam, 'mahogany'), headA: P(hd(xs[0]), 'brass'), headB: P(hd(xs[1], true), 'brass'), screwA: P(scr(xs[0]), 'brass'), screwB: P(scr(xs[1]), 'brass'), point: P(pt, 'steel'), pencil: P(D(pc, a, b), 'red'), wood: P(I(pc, a), 'box', 'y'), lead: P(I(pc, b), 'slate') }, steps: [['headB screwB pencil wood lead', [185, 0, 0]]] };
};
// A flat strip along a curve, w(t) wide, with a rounded end.
const ribbon = (C, w, n = 7) => { const c = spline(C, n), N = c.length - 1, A = [], B = []; c.forEach((p, i) => { const a = c[max(0, i - 1)], b = c[min(N, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), q = w(i / N) / 2, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; A.push([p[0] - u[1] * q, p[1] + u[0] * q]); B.push([p[0] + u[1] * q, p[1] - u[0] * q]); }); return [...A, ...B.reverse()]; };
// Two flat legs that share one thickness and are halved into each other at the hinge.
const lapLegs = (C, w, t, r) => { const base = prismZ(ribbon(C, w), -t / 2, t / 2), one = s => { const m = s > 0 ? base : base.mirror([1, 0, 0]); return D(U(D(m, cylZ(r + .2, s > 0 ? -9 : -.04, s > 0 ? .04 : 9, 0, 0, 48)), cylZ(r, s > 0 ? .04 : -t / 2, s > 0 ? t / 2 : -.04, 0, 0, 48)), cylZ(3.6, -9, 9, 0, 0, 28)); }; return [one(-1), one(1)]; };
const callipers = (C, w, a0, a1, view) => () => {
  const t = 4.4, [L, R] = lapLegs(C, w, t, 13), pin = U(cylZ(3.5, -t / 2 - .05, t / 2 + .05, 0, 0, 24), cylZ(8, t / 2 + .03, t / 2 + 2, 0, 0, 40), cylZ(8, -t / 2 - 2, -t / 2 - .03, 0, 0, 40));
  return flat({ slide: 'open the legs', pieces: { left: P(L.rotate([0, 0, -a0]), 'steel'), right: P(R.rotate([0, 0, a0]), 'steel'), hinge: P(pin, 'brass') }, steps: [{ turn: [['left', [0, 0, 0], [0, 0, 1], a0 - a1], ['right', [0, 0, 0], [0, 0, 1], a1 - a0]] }] }, view);
};
M['outside-callipers'] = callipers([[3, 3], [16, -5], [38, -28], [53, -64], [54, -100], [40, -134], [16, -156], [3, -163]], t => 17 - 11.5 * t, 1.5, 17, [-.3, 1]);
M['inside-callipers'] = callipers([[5, 4], [9, -14], [11, -50], [10.5, -100], [9, -135], [11, -150], [19, -159], [27, -161]], t => 16 - 11.5 * t, 1, 19, [-.3, 1]);
M['double-callipers'] = () => { // each leg runs from an outside jaw to the inside foot across the pivot; the tips lie equally far from it
  const t = 2.6, C = [[-3, 124], [-20, 119], [-42, 98], [-50, 68], [-38, 34], [-10, 8], [0, 0], [-4, -20], [-13, -52], [-15, -88], [-12, -108], [-4, -120], [6, -124]], w = u => 5 + 12 * sin(PI * min(1, max(0, u))) ** .8, leg = z => D(U(prismZ(ribbon(C, w), z, z + t), cylZ(15, z, z + t, 0, 0, 44)), cylZ(3.6, -9, 9, 0, 0, 28)), a0 = 9, a1 = 21;
  const A = leg(0).rotate([0, 0, a0]), B = leg(t + .08).mirror([1, 0, 0]).rotate([0, 0, -a0]), pin = U(cylZ(3.5, -.1, 2 * t + .2, 0, 0, 24), cylZ(8, 2 * t + .12, 2 * t + 2.2, 0, 0, 40), cylZ(8, -2, -.04, 0, 0, 40)), O = [0, 0, 0], Z = [0, 0, 1];
  return flat({ slide: 'open the legs', pieces: { one: P(A, 'steel'), two: P(B, 'steel'), pivot: P(pin, 'brass') }, steps: [{ turn: [['one', O, Z, a1 - a0], ['two', O, Z, a0 - a1]] }] }, [-.3, 1]);
};
M['vernier-calliper'] = () => {
  const t = 3.6, h = 8, L = 215, d0 = 10, z0 = -t / 2, z1 = t / 2, beam = U(box(-24, L, -h, h, z0, z1), prismZ([[-24, -7], [0, -7], [0, -46], [-4, -49], [-13, -34], [-24, -18]], z0, z1), prismZ([[-24, 7], [9, 7], [6.5, 14], [0, 30], [0, 14], [-10, 12], [-24, 10]], z0, -.06)), groove = box(8, L + 9, -2.2, 2.2, z0 - 1, z0 + 1.7);
  const m = marks(0, 190, 2, -h, 1, z1, { len: 3, w: .35, big: 5, mid: 99 }), fr = U(rbox(0, 58, -h - 3, h + 3, z0 - 1.8, z1 + 1.8, 1.2, 'z'), prismZ([[0, -7], [26, -7], [26, -18], [13, -34], [4, -49], [0, -46]], z0, z1), prismZ([[0, 9], [0, 30], [-9, 14], [-13, 10.5], [-8, 9]], .06, z1), pillow(arc(48, -h - 2.5, 7, 180, 360, 12), t, .5, { k: 1 }));
  const inner = box(-20, 90, -h - .1, h + .1, z0 - .1, z1 + .1), win = prismZ([[13, -6.5], [47, -6.5], [47, 5], [13, 5]], 0, 9), sm = marks(16, 44, 1.86, -h - .4, -1, z1 + 1.8, { len: 1.5, w: .3, big: 5, mid: 99 }), depth = U(box(20, L - d0, -1.8, 1.8, z0 + .1, z0 + 1.5), box(20, 30, -1.8, 1.8, z0 - 1, z0 + 1));
  // the frame has a window over the main scale; the lower lip carries the short scale
  const slide = D(U(D(fr, inner, box(12, 48, -h - .1, 6, 0, 9)), D(prismZ([[0, -7], [26, -7], [26, -18], [13, -34], [4, -49], [0, -46]], z0, z1), box(-1, 60, -h - .1, 9, -9, 9)), D(prismZ([[0, 9], [0, 30], [-9, 14], [-13, 10.5], [-8, 9]], .06, z1), box(-60, 60, -9, h + .1, -9, 9)), depth), sm, cylY(2.1, 5, 30, 20).translate([30, 0, 0]));
  const scr = U(cylY(1.95, h + .12, 14, 18), knurled(4, 5, 20).translate([0, h + 3.4, 0])).translate([30, 0, 0]), T = q => q.translate([d0, 0, 0]);
  return flat({ slide: 'slide the jaws open', pieces: { beam: P(D(beam, groove, m), 'bright'), scale: ink(I(m, beam)), slide: P(T(slide), 'steel'), fine: ink(T(I(sm, fr))), screw: P(T(scr), 'steel') }, steps: [['slide fine screw', [48, 0, 0]]] }, [-.25, .95]);
};
M['proportional-dividers'] = () => {
  const t = 2.6, up = 118, dn = 66, w = 6.2, o = [[0, up], [1.3, up - 14], [3, up - 24], [w, up - 34], [w, -dn + 34], [3, -dn + 24], [1.3, -dn + 14], [0, -dn]], shape = [...o, ...o.slice(1, -1).reverse().map(([x, y]) => [-x, y])], leg = z => D(prismZ(shape, z, z + t), prismZ([...arc(0, 62, 2.6, 0, 180, 10), ...arc(0, -20, 2.6, 180, 360, 10)], -9, 20)), a0 = 9, a1 = 24, O = [0, 0, 0], Z = [0, 0, 1];
  const blk = U(cylZ(2.5, -1, 2 * t + 8, 0, 0, 24), cylZ(6, -1.8, -.05, 0, 0, 32), cylZ(6.4, 2 * t + .13, 2 * t + 1.4, 0, 0, 32)), nut = D(along(knurled(7.6, 6, 28), [0, 0, 2 * t + 1.45], [0, 0, 1]), cylZ(2.55, 0, 30, 0, 0, 24)), m = marks(-14, 56, 7, w, -1, t * 2 + .08, { len: 1.8, w: .4 }), k = swapXY(m);
  const A = leg(0), B0 = leg(t + .08), B = D(B0, k);
  return flat({ slide: 'open the points', pieces: { one: P(A.rotate([0, 0, a0]), 'brass'), two: P(B.rotate([0, 0, -a0]), 'brass'), scale: ink(I(k, B0).rotate([0, 0, -a0])), pivot: P(blk, 'steel'), nut: P(nut, 'steel') }, steps: [{ turn: [['one', O, Z, a1 - a0], ['two scale', O, Z, a0 - a1]] }] }, [-.3, 1]);
};

/* ================= levels ================= */
// A vial along x: glass with a groove for the bubble, and two dark lines. r radius, L length, b length of the bubble, k how far it can go each way.
const vial = (r, L, b, k) => { const g = r * .52, y = r * .62, cap = e => hull([-1, 1].flatMap(s => { const n = 12, P = []; for (let i = 0; i < n; i++) for (const q of [0, .7, 1]) P.push([s * (b / 2 - g + e) + s * g * sqrt(1 - q * q), y + g * .98 * q * sin(2 * PI * i / n), g * .98 * q * cos(2 * PI * i / n)]); return P; })), tubeS = cylX(r, -L / 2, L / 2, 0, 0, 32), room = I(U(cap(0), cap(k)), box(-99, 99, 0, 99, -99, 99)), lines = U(...[-1, 1].map(s => D(cylX(r + .2, s * (b / 2 + 1.6) - .45, s * (b / 2 + 1.6) + .45, 0, 0, 32), cylX(r * .9, -99, 99, 0, 0, 32)))); const full = D(tubeS, hull([[-k, 0, 0], [k, 0, 0]].flatMap(([dx]) => [-1, 1].flatMap(s => seq(12, i => [dx + s * (b / 2 + .1), y + (g + .1) * sin(PI * i / 6), (g + .1) * cos(PI * i / 6)]))))); return { glass: D(full, lines), lines: I(lines, full), bubble: I(cap(0), cylX(r, -99, 99, 0, 0, 48)) }; };
M['spirit-level'] = () => {
  const L = 300, H = 56, W = 30, v = vial(8, 70, 20, 11), cy = H - 9.75, V = m => m.translate([0, cy, 0]), body = D(box(-L / 2 + 2, L / 2 - 2, 0, H - 1.6, -W / 2, W / 2), box(-36, 36, cy - 8.15, H + 1, -8.15, 8.15), cylZ(17, -30, 30, L / 2 - 52, H / 2 - 3, 48)), plateT = D(box(-L / 2 + 2, L / 2 - 2, H - 1.55, H, -W / 2, W / 2), rbox(-31, 31, H - 3, H + 1, -7, 7, 6.8, 'y')), ends = [-1, 1].map(s => box(s * L / 2 - (s > 0 ? 1.95 : 0), s * L / 2 + (s > 0 ? 0 : 1.95), 0, H, -W / 2, W / 2));
  const pv = vial(5, 32.2, 11, 1), px = L / 2 - 52, py = H / 2 - 3, PV = m => m.rotate([0, 0, 90]).translate([px, py, 0]), ring = D(cylZ(16.9, -W / 2, W / 2, px, py, 48), cylZ(14.6, -30, 30, px, py, 48), cylY(5.1, -99, 99, 32).translate([px, 0, 0])), B = 4.5, pc = [-L / 2, 0, 0], Z = [0, 0, 1];
  const all0 = 'body plate endA endB glass lines ring plumb plines';
  return { slide: 'raise one end', view: [-.4, .75], pieces: { body: P(body, 'mahogany'), plate: P(plateT, 'brass'), endA: P(ends[0], 'brass'), endB: P(ends[1], 'brass'), glass: P(V(v.glass), 'clear'), lines: ink(V(v.lines)), bubble: P(V(v.bubble), 'paper'), ring: { ...P(ring, 'brass'), many: true }, plumb: P(PV(pv.glass), 'clear'), plines: ink(PV(pv.lines)) }, steps: [{ turn: [[all0, pc, Z, B]], path: [['bubble', pc, Z, t => { const u = 11 * min(1, t * 1.6); return { deg: B * t, d: [u * cos(rad(B * t)), u * sin(rad(B * t)), 0] }; }]] }] };
};
M['plumb-bob'] = () => { // hangs from an arm on a post
  const top = 380, bob = turn(spline([[2.6, 26], [2.6, 26], [9, 40], [15.5, 62], [16.5, 80], [13, 92], [7, 96], [6, 99], [6, 99], [8, 100], [8, 108], [6, 110], [6, 110]], 5), 48), tip = turn([[.1, 8], [2.55, 26]], 24), zc = 62, post = box(-24, 24, 0, 430, -22, 22), arm = U(box(-13, 13, top + .1, top + 24, 22.1, zc + 14)), cord = cylY(1.1, 110.05, top + .06, 12), O = [0, top, zc];
  return { slide: 'let it swing', view: [-.95, .16], pieces: { post: P(post, 'soft', 'y'), arm: P(arm, 'beech', 'z'), cord: P(cord.translate([0, 0, zc]), 'cord'), bob: P(bob.translate([0, 0, zc]), 'brass'), tip: P(tip.translate([0, 0, zc]), 'steel') }, steps: [{ path: [['cord bob tip', [0, top + .02, zc], [0, 0, 1], t => ({ deg: 11 * sin(t * PI * 5) * (1 - t) ** .6 })]] }] };
};
M['a-frame-level'] = () => {
  const H = 330, X = 170, T = 16, w = 30, ap = [0, H], leg = s => { const d = [s * X, -H + 0], l = hypot(...d), u = [d[0] / l, d[1] / l], n = [-u[1] * w / 2, u[0] * w / 2]; return I(prismZ([[ap[0] - u[0] * 24 + n[0], ap[1] - u[1] * 24 + n[1]], [ap[0] - u[0] * 24 - n[0], ap[1] - u[1] * 24 - n[1]], [ap[0] + u[0] * 1.2 * l - n[0], ap[1] + u[1] * 1.2 * l - n[1]], [ap[0] + u[0] * 1.2 * l + n[0], ap[1] + u[1] * 1.2 * l + n[1]]], -T / 2, T / 2), box(-400, 400, 0, 500, -99, 99)); };
  const LL = leg(-1), RR = leg(1), lap = LL.intersect(RR), A = D(LL, I(RR, box(-400, 400, 0, 500, 0, 99))), B = D(RR, I(LL, box(-400, 400, 0, 500, -99, 0))), yb = 92, barF = box(-X, X, yb, yb + 26, -T / 2, T / 2), bar = D(I(barF, hull([[0, H + 30, -T], [0, H + 30, T], [-X - 40, -40, -T], [-X - 40, -40, T], [X + 40, -40, -T], [X + 40, -40, T]]), prismZ([[0, H], [-X * 1.0, 0], [X * 1.0, 0]], -T, T)), LL, RR), mk = box(-.6, .6, yb, yb + 26, T / 2 - .4, T / 2);
  const zc = T / 2 + 8, peg = U(cylZ(3, T / 2 + .05, zc + 6, 0, H, 24)), cord = cylY(1, 72, H - 3.03, 12).translate([0, 0, zc]), bob = turn(spline([[.4, 34], [7, 46], [9.5, 60], [7, 69], [3, 72]], 5), 36).translate([0, 0, zc]), ground = box(-X - 45, X + 45, -20, -.05, -35, 35), pc = [-X - 45, -20, 0], Z = [0, 0, 1], B1 = 6;
  return { slide: 'tilt the ground', view: [-.3, .15], pieces: { left: P(A, 'ash', 'y'), right: P(B, 'ash', 'y'), bar: P(D(bar, mk), 'ash'), mark: ink(I(mk, bar)), peg: P(peg, 'walnut', 'z'), cord: P(cord, 'cord'), bob: P(bob, 'stone'), ground: P(ground, 'soft') }, steps: [{ turn: [['left right bar mark peg ground', pc, Z, B1]], path: [['cord bob', [0, 0, 0], Z, t => { const q = rot([0 - pc[0], H - pc[1]], B1 * t); return { d: [q[0] + pc[0], q[1] + pc[1] - H, 0] }; }]] }] };
};
M['line-level'] = () => {
  const L = 78, r = 7, v = vial(5.2, 42, 13, 9), win = I(box(-19, 19, 0, 20, -20, 20), D(cylX(20, -19, 19, 0, 0, 24), cylX(1, -30, 30, 0, 0, 8))), body = D(cylX(r, -L / 2, L / 2, 0, 0, 40), cylX(5.35, -21.1, 21.1, 0, 0, 40), box(-18, 18, 1.5, 20, -20, 20)), yc = 17.6, hk = s => wire(1, spline([[s * 34, r - .6, 0], [s * 34, r + 3, 0], [s * 34, r + 7, -1.6], [s * 34, r + 11, -2.2], [s * 34, r + 12.8, 0], [s * 34, r + 11, 2.2], [s * 34, r + 9.4, 2.6]], 5), { up: [1, 0, 0], n: 10 });
  const cordY = yc + .1, cord = cylX(.95, -165, 165, cordY, 0, 14), st = s => box(s * 150 - 11, s * 150 + 11, -70, 70, -23, -1.05), pc = [-150, cordY, 0], Z = [0, 0, 1], B = 6;
  return { slide: 'raise one end', view: [-.3, .35], loose: 'stakeA stakeB', pieces: { cord: P(cord, 'cord'), level: P(U(body, hk(-1), hk(1)), 'alu'), glass: P(v.glass, 'clear'), lines: ink(v.lines), bubble: P(v.bubble, 'paper'), stakeA: P(st(-1), 'soft', 'y'), stakeB: P(st(1), 'soft', 'y') }, steps: [{ turn: [['cord level glass lines', pc, Z, B]], path: [['bubble', pc, Z, t => { const u = 9 * min(1, t * 1.6); return { deg: B * t, d: [u * cos(rad(B * t)), u * sin(rad(B * t)), 0] }; }]] }] };
};

// Drawn from memory, without a source for its outline: kept here, but not shown.
delete M['butt-gauge'];
