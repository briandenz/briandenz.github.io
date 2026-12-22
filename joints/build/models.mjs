// Every joint, as separate solids, with the real order of taking it apart.
// `env` is the timber the closed joint must fill. One piece is carved; its mate is the exact rest of `env`.
// `steps` run from closed to open: [pieces that move, [dx,dy,dz], flex?].
import { box, prismX, prismY, prismZ, prismDiag, hull, cylY, cylZ, U, D, I } from './solid.mjs';
const J = {};
const add = (id, o) => { J[id] = o; };
const P = (solid, grain, o = {}) => ({ solid, grain, ...o });
const KEY = { wood: 'oak' };
const W = 60; // half width of a 120 mm timber

/* ---------- splices ---------- */
const bar = (L = 240, H = 120, w = W) => box(-L, L, 0, H, -w, w);
const splice = (id, a, step, o = {}) => {
  const env = o.env || bar(); const keys = o.keys || {};
  const ks = Object.values(keys);
  const A = D(I(a, env), ...ks), B = D(env, a, ...ks);
  const pieces = { A: P(A, 'x'), B: P(B, 'x') };
  for (const k in keys) pieces[k] = P(keys[k], o.keyGrain?.[k] || 'z', KEY);
  add(id, { env: ks.length ? U(env, ...ks) : env, pieces, steps: step, view: o.view || [-0.55, 0.42], gap: o.gap || 0 });
};
const left = x => box(-400, x, -1, 400, -400, 400);

splice('tsukitsuke-tsugi', left(0), [['B', [110, 0, 0]]]);
splice('sogi-tsugi', prismZ([[-400, -1], [90 * 121 / 120, -1], [-90 * 121 / 120, 121], [-400, 121]], -400, 400), [['B', [25, 110, 0]]]);
{ // two half-width scarfs leaning opposite ways
  const f = s => [[-400, -1], [s * 61, -1], [-s * 61, 121], [-400, 121]];
  splice('isuka-tsugi', U(prismZ(f(1), 0, 100), prismZ(f(-1), -100, 0)), [['B', [190, 0, 0]]]);
}
splice('aikaki-tsugi', U(left(-75), box(-80, 75, -1, 60, -99, 99)), [['B', [0, 110, 0]]]);
splice('koshikake-tsugi', U(left(-20), box(-30, 20, -1, 60, -99, 99)), [['B', [0, 110, 0]]]);
splice('ryakukama-tsugi', prismZ([[-400, -1], [110, -1], [110, 58], [0, 76], [0, 44], [-110, 62], [-110, 121], [-400, 121]], -99, 99),
  [['B', [0, 110, 0]]]);
{ // okkake: tables stand upright, central step leans 1:10 so the drop draws the shoulders tight
  const a = 150, e = 10;
  const hook = hull([[-6 - .1, -1, -30], [6 + .1, 121, -30], [-6 - .1, -1, e + 2 * e * 6.1 / a], [6 + .1, 121, e - 2 * e * 6.1 / a], [a, -1, -30], [a, 121, -30], [a, -1, -e], [a, 121, -e]]);
  // left table continues at its own slope up to the step
  const table = prismY([[-a, -99], [30, -99], [30, -e - 2 * e * 30 / a], [-a, e]], -1, 121);
  const tongueB = box(-a - 15, -a, -1, 121, e, e + 18), tongueA = box(a - 1, a + 15, -1, 121, -e - 18, -e);
  const body = U(left(-a), table, box(-6, a, -1, 121, -99, -29), hook);
  const pins = { p1: box(-83, -67, 64, 80, -66, 66), p2: box(67, 83, 40, 56, -66, 66) };
  splice('okkake-daisen-tsugi', U(D(body, tongueB), tongueA), [['p1 p2', [0, 0, 150]], ['B', [0, 135, 0]]],
    { env: bar(270), keys: pins, view: [-0.5, 0.5] });
}
const kanawa = (tongue) => {
  const a = 140, g = 18, e = 12, m = 12 / a;
  const yL = x => 60 - m * x - e, yR = x => 60 - m * x + e, h = g / 2;
  const A = prismZ([[-400, -1], [a, -1], [a, yR(a)], [h, yR(h)], [h, yL(h)], [-a, yL(-a)], [-a, 121], [-400, 121]], -99, 99);
  const key = prismZ([[-h, yL(-h)], [h, yL(h)], [h, yR(h)], [-h, yR(-h)]], -66, 66);
  // tongue: B's tip into A on the left, A's tip into B on the right (half turn about the centre)
  const tb = tongue(-a - 14, -a, false), ta = tongue(a, a + 14, true);
  return { A: U(D(A, tb), ta), key, g };
};
{
  const t = (x0, x1, flip) => { const f = y => flip ? 120 - y : y; const b = (y0, y1, w) => box(x0, x1, Math.min(f(y0), f(y1)), Math.max(f(y0), f(y1)), -w, w);
    return U(b(60, 76, 99), b(75, 121, 9)); };
  const k = kanawa(t);
  splice('kanawa-tsugi', k.A, [['k', [0, 0, 150]], ['B', [k.g, 0, 0]], ['B', [0, 115, 0]]], { env: bar(270), keys: { k: k.key }, view: [-0.5, 0.36] });
  const t2 = (x0, x1, flip) => flip ? box(x0, x1, 16, 46, -24, 24) : box(x0, x1, 74, 104, -24, 24);
  const s = kanawa(t2);
  splice('shippasami-tsugi', s.A, [['k', [0, 0, 150]], ['B', [s.g, 0, 0]], ['B', [0, 0, -150]]], { env: bar(270), keys: { k: s.key }, view: [-0.5, 0.42] });
}
{ // daimochi: long sloping table, stub tongues, two loose tenons standing in it
  const a = 140, s = 22;
  const y = x => 60 - (60 - s) * x / a;
  const A = prismZ([[-400, -1], [a, -1], [a, s], [-a, 120 - s], [-a, 121], [-400, 121]], -99, 99);
  const tb = box(-a - 20, -a, 0, 121, -15, 15), ta = box(a, a + 20, -1, 120, -15, 15);
  const d = x => prismZ([[x - 15, y(x) - 26], [x + 15, y(x) - 26], [x + 15, y(x) + 26], [x - 15, y(x) + 26]], -15, 15);
  // B's tongue sits in an upright groove in A; the groove floor follows the table line
  const tbCut = I(tb, prismZ([[-400, y(-a)], [0, y(-a)], [0, 121], [-400, 121]], -99, 99));
  const taCut = I(ta, prismZ([[0, -1], [400, -1], [400, y(a)], [0, y(a)]], -99, 99));
  splice('daimochi-tsugi', U(D(A, tbCut), taCut), [['B', [0, 150, 0]], ['d1 d2', [0, 62, 0]]],
    { env: bar(270), keys: { d1: d(-62), d2: d(62) }, keyGrain: { d1: 'y', d2: 'y' } });
}
// dovetail and gooseneck: the head belongs to B (right) and drops into A
const ari = (x0, len, neck, head, y0, y1) => prismY([[x0 + 1, -neck], [x0, -neck], [x0 - len, -head], [x0 - len, head], [x0, neck], [x0 + 1, neck]], y0, y1);
splice('ari-tsugi', D(left(0), ari(0, 42, 15, 25, -1, 200)), [['B', [0, 95, 0]]], { env: bar(200, 45), view: [-0.45, 0.7] });
splice('koshikake-ari-tsugi', D(U(left(0), box(-1, 22, -1, 60, -99, 99)), ari(0, 45, 17, 28, 60, 200)), [['B', [0, 110, 0]]], { view: [-0.5, 0.6] });
const kama = (x0, y0, y1, lean = 0) => { // neck 80, head 55 with a blunted arrow
  const n = 16, h = 31, t = 24, s = x0 - 80, e = x0 - 135;
  const neck = box(s - 20, x0 + 1, y0, y1, -n, n);
  const sh = y => s + lean * (y - 120), wide = x => h + (x - s) * (h - t) / 55; // cheeks stay in one plane while the shoulder leans
  return U(neck, hull([y0, y1].flatMap(y => [[sh(y), y, -wide(sh(y))], [sh(y), y, wide(sh(y))], [e, y, -t], [e, y, t]])));
};
splice('kama-tsugi', D(left(0), kama(0, -1, 200)), [['B', [0, 100, 0]]], { env: bar(240, 60), view: [-0.45, 0.7] });
splice('koshikake-kama-tsugi', D(U(left(0), box(-1, 20, -1, 60, -99, 99)), kama(0, 60, 200, .05)), [['B', [0, 110, 0]]], { view: [-0.5, 0.62] });
splice('mechigai-koshikake-kama-tsugi', D(U(left(0), box(-1, 20, -1, 60, -99, 99), box(19, 38, -1, 60, -12, 12)), kama(0, 60, 200, .05)),
  [['B', [0, 110, 0]]], { view: [0.5, 0.35] });
// stub-tongue splices: outline of the tongue in end view [y,z]
const tongues = (id, parts, o = {}) => splice(id, D(left(0), ...parts), [['B', [o.pull || 165, 0, 0]]], { view: o.view || [-0.72, 0.34], env: o.env });
tongues('mechigai-tsugi', [box(-30, 1, 24, 96, -14, 14)]);
tongues('kaneore-mechigai-tsugi', [U(box(-24, 1, 25, 41, -40, 40), box(-24, 1, 25, 121, 24, 40))]);
tongues('juji-mechigai-tsugi', [U(box(-24, 1, -1, 121, -9, 9), box(-24, 1, 51, 69, -99, 99))]);
{ // sao with two shachi keys, straight splice
  const rod = box(-170, 1, 45, 121, -14, 14);
  const k = (x, s) => { const c = [[-4.5, -13], [4.5, -13], [4.5, 13], [-4.5, 13]].map(([u, v]) => { const t = s * .55, C = Math.cos(t), S = Math.sin(t); return [x + u * C - v * S, s * 14 + u * S + v * C]; }); return prismY(c, 45, 128); };
  splice('sao-shachi-tsugi', D(left(0), rod, box(-16, 1, -1, 30, -12, 12)), [['k1 k2', [0, 110, 0]], ['B', [215, 0, 0]]],
    { keys: { k1: k(-80, 1), k2: k(-112, -1) }, keyGrain: { k1: 'y', k2: 'y' }, view: [-0.5, 0.65] });
}
{ // butterfly key let into the top across a butt joint
  const key = prismY([[-52, -27], [0, -13], [52, -27], [52, 27], [0, 13], [-52, 27]], 70, 120);
  splice('chigiri-tsugi', left(0), [['k', [0, 100, 0]], ['B', [70, 0, 0]]], { keys: { k: key }, keyGrain: { k: 'x' }, view: [-0.45, 0.68] });
}
{ // kai no kuchi: quartered round pillar, standing
  const r = 75, env = cylY(r, -230, 230, 96), L = 85, q = (sx, sz, y0, y1, o = 0) => box(sx > 0 ? o : -200, sx > 0 ? 200 : -o, y0, y1, sz > 0 ? o : -200, sz > 0 ? 200 : -o);
  // A (below) keeps two opposite quarters up to +L; B the other two down to -L; each tip has an inner lip
  const lip = (y0, y1) => cylY(48, y0, y1, 64);
  let A = U(box(-200, 200, -400, -L, -200, 200), q(1, 1, -L - 1, L), q(-1, -1, -L - 1, L));
  A = U(A, I(lip(L - 1, L + 14), U(q(1, 1, 0, 200), q(-1, -1, 0, 200))));
  A = D(A, I(lip(-L - 14, -L + 1), U(q(1, -1, -200, 0), q(-1, 1, -200, 0))));
  add('kainokuchi-tsugi', { env, pieces: { A: P(I(A, env), 'y'), B: P(D(env, A), 'y') }, steps: [['B', [0, 230, 0]]], view: [-0.6, 0.3], gap: 0 });
}
{ // four-faced dovetail and gooseneck: two rails run corner-wise through a square post
  const w = 50, env = box(-w, w, -170, 170, -w, w), u0 = w * Math.SQRT1_2;
  const mk = (id, prof) => {
    const rails = U(...[-1, 1].map(s => prismDiag(prof.map(([u, y]) => [s * u0 + u, y]), 200)));
    const A = D(box(-99, 99, -400, 0, -99, 99), rails);
    add(id, { env, pieces: { A: P(I(A, env), 'y'), B: P(D(env, A), 'y') }, steps: [['B', [110, 0, 110]]], view: [-0.45, 0.32], gap: 0 });
  };
  mk('shiho-ari-tsugi', [[-8, 1], [-8, 0], [-15, -48], [15, -48], [8, 0], [8, 1]]);
  mk('shiho-kama-tsugi', [[-7, 1], [-7, -42], [-15, -42], [-12, -76], [12, -76], [15, -42], [7, -42], [7, 1]]);
}

/* ---------- angled: tenons ---------- */
const sill = (x0 = -210, x1 = 210) => box(x0, x1, -120, 0, -W, W);
const post = (y0, y1) => box(-W, W, y0, y1, -W, W);
const join = (id, male, envM, envF, step, o = {}) => { // male carved, female is the rest
  const ks = Object.values(o.keys || {}), env = U(envM, envF);
  const pieces = { A: P(D(env, male, ...ks), o.gf || 'x'), B: P(D(male, ...ks), o.gm || 'y') };
  Object.entries(o.keys || {}).forEach(([k, s]) => pieces[k] = P(s, o.keyGrain?.[k] || 'z', KEY));
  add(id, { env: ks.length ? U(env, ...ks) : env, pieces, steps: step, view: o.view || [-0.55, 0.4], gap: o.gap || 0 });
};
join('tan-hozo', U(post(0, 230), box(-45, 45, -52, 1, -15, 15)), post(0, 230), sill(), [['B', [0, 120, 0]]]);
join('naga-hozo-komisen', U(post(0, 230), box(-45, 45, -110, 1, -15, 15)), post(0, 230), sill(),
  [['k', [0, 0, 145]], ['B', [0, 180, 0]]], { keys: { k: box(-9, 9, -64, -46, -66, 72) } });
{
  const beam = U(box(60, 330, -80, 80, -52, 52), box(-150, 61, -55, 55, -15, 15));
  const pin = prismY([[-60, -78], [-60, 86], [-90, 86], [-78, -78]], -20, 20);
  const env = U(post(-210, 210), beam);
  add('naga-hozo-hanasen', { env: U(env, pin), gap: 0, view: [0.6, 0.35],
    pieces: { A: P(D(env, beam, pin), 'y'), B: P(D(beam, pin), 'x'), k: P(pin, 'z', KEY) },
    steps: [['k', [0, 0, 190]], ['B', [250, 0, 0]]] });
}
{ // through tenon spread by two wedges. The tenon legs bend: flex 1 = spread, 0 = straight
  const k = 5 / 60, c = 21, s = .6;
  const rail = U(box(0, 230, -45, 45, -28, 28), box(-60, 1, -35, 35, -9, 9));
  const slit = q => box(-61, 0, q * c - s, q * c + s, -9.5, 9.5);
  const straight = D(rail, slit(1), slit(-1));
  const warp = (p, f) => { if (p[0] < -1e-6 && Math.abs(p[1]) > c + s / 2) p[1] += Math.sign(p[1]) * k * -p[0] * f; };
  const wedge = q => prismZ([[0, q * (c - s)], [-60, q * (c - s)], [-60, q * (c + s + 5)], [0, q * (c + s)]], -9, 9);
  const mort = prismZ([[1, -35], [0, -35], [-60, -40], [-61, -40], [-61, 40], [-60, 40], [0, 35], [1, 35]], -9, 9);
  const stile = D(box(-60, 0, -170, 170, -28, 28), mort);
  add('wari-kusabi', { env: U(box(-60, 0, -170, 170, -28, 28), box(0, 230, -45, 45, -28, 28)), gap: 0, view: [-0.6, 0.35],
    pieces: { A: P(stile, 'y'), B: P(straight, 'x', { warp }), w1: P(wedge(1), 'x', KEY), w2: P(wedge(-1), 'x', KEY) },
    steps: [['w1 w2', [-60, 0, 0], { B: [1, 0] }], ['w1 w2', [-50, 0, 0]], ['B', [150, 0, 0]]] });
}
{ // blind wedged tenon: the wedges stand in the tenon and are driven home by the floor of the mortise
  const H = 52, T = 22, c = 11, s = .75, k = 4.4 / H, Dv = 22, r = .5;
  const strut = U(box(-32, 32, 0, 170, -24, 24), box(-T, T, -H, 1, -9, 9));
  const slit = q => box(q * c - s, q * c + s, -H - 1, 0, -9.5, 9.5);
  const warp = (p, f) => { if (p[1] < -1e-6 && Math.abs(p[0]) > c + s / 2) p[0] += Math.sign(p[0]) * k * -p[1] * f; };
  const straight = D(strut, slit(1), slit(-1));
  const wedge = q => prismZ([[q * (c - s), -H], [q * (c + s + 4.4), -H], [q * (c + s), -H + Dv], [q * (c + s), -H + Dv + 8], [q * (c - s), -H + Dv + 8]], -9, 9);
  const mort = prismZ([[-T - r, 1], [-T - r, 0], [-T - 4.4, -H], [T + 4.4, -H], [T + r, 0], [T + r, 1]], -9, 9);
  const rail = D(box(-170, 170, -72, 0, -32, 32), mort);
  add('jigoku-hozo', { env: U(box(-170, 170, -72, 0, -32, 32), box(-32, 32, 0, 170, -24, 24)), gap: 4000, view: [-0.5, 0.32],
    note: 'open slits above the wedges, and 0.5 mm of ease at the mouth',
    pieces: { A: P(rail, 'x'), B: P(straight, 'y', { warp }), w1: P(wedge(1), 'y', KEY), w2: P(wedge(-1), 'y', KEY) },
    steps: [['B', [0, Dv, 0], { B: [1, 0] }], ['B w1 w2', [0, 112, 0]], ['w1 w2', [0, -46, 0]]] });
}
join('ogi-hozo', U(post(0, 230), prismY([[-32, -20], [-32, 20], [42, 32], [42, -32]].map(([x, z]) => [x, z * .8]), -70, 1)), post(0, 230), sill(-60, 300), [['B', [0, 135, 0]]], { view: [-0.8, 0.5] });
join('kone-hozo', U(box(60, 300, -120, 0, -45, 45), box(-60, 61, -100, -48, -15, 15), box(20, 61, -49, -16, -15, 15)),
  box(60, 300, -120, 0, -45, 45), box(-60, 60, -300, 0, -60, 60), [['B', [170, 0, 0]]], { gf: 'y', gm: 'x', view: [0.55, 0.42] });
join('nimai-hozo', U(box(60, 300, -75, 75, -60, 60), box(-20, 61, -60, 60, -34, -14), box(-20, 61, -60, 60, 14, 34)),
  box(60, 300, -75, 75, -60, 60), post(-190, 190), [['B', [190, 0, 0]]], { gf: 'y', gm: 'x', view: [-0.8, 0.45] });
{ // stacked tenon: post, then beam, then purlin
  const po = U(post(-190, 0), box(-45, 45, -1, 104, -15, 15), box(-15, 15, 103, 200, -15, 15));
  const cogs = U(box(-60, 60, 120, 151, 45, 61), box(-60, 60, 120, 151, -61, -45));
  const be = D(box(-150, 290, 0, 150, -60, 60), po, cogs);
  const ke = D(box(-60, 60, 120, 240, -210, 210), box(-61, 61, 119, 150, -45, 45), po);
  add('ju-hozo', { env: U(post(-190, 0), box(-150, 290, 0, 150, -60, 60), box(-60, 60, 120, 240, -210, 210)), gap: 0, view: [-0.55, 0.32],
    pieces: { A: P(po, 'y'), B: P(be, 'x'), C: P(ke, 'z') }, steps: [['C', [0, 105, 0]], ['B C', [0, 225, 0]]], free: true });
}
/* tie beams through posts */
{
  const nuki = box(-260, 260, -55, 55, -14, 14), po = post(-190, 190);
  const w = s => prismZ([[s * 2, 55], [s * 84, 55], [s * 84, 73], [s * 60, 71], [s * 2, 65]], -14, 14);
  const hole = U(nuki, prismZ([[-61, 54], [61, 54], [61, 71 + .1], [60, 71], [2, 65], [-2, 65], [-60, 71], [-61, 71.1]], -14, 14));
  add('toshi-nuki', { env: U(po, nuki, w(1), w(-1)), gap: 1200, note: 'a 4 mm space between the two wedge tips', view: [-0.6, 0.33],
    pieces: { A: P(D(po, hole), 'y'), B: P(nuki, 'x'), w1: P(w(1), 'x', KEY), w2: P(w(-1), 'x', KEY) },
    steps: [['w1', [95, 0, 0], null, ['w2', [-95, 0, 0]]], ['w1 w2', [0, 40, 0]], ['B', [350, 0, 0]]], free: true });
}
{
  const nuki = U(box(60, 320, -50, 50, -15, 15), prismZ([[61, 50], [61, -35], [60, -35], [-40, -50], [-40, 50]], -15, 15));
  const po = post(-190, 190);
  const slot = prismZ([[61, 72], [60, 72], [-40, 66], [-40, -50], [60, -35], [61, -35]], -15, 15);
  const w = prismZ([[-40, 50], [84, 50], [84, 73.44], [-40, 66]], -15, 15);
  add('sage-kama', { env: U(po, nuki, w), gap: 0, view: [0.55, 0.28],
    pieces: { A: P(D(po, slot), 'y'), B: P(nuki, 'x'), w: P(w, 'x', KEY) },
    steps: [['w', [130, 0, 0]], ['w', [0, 55, 0]], ['B', [0, 15.5, 0]], ['B', [175, 0, 0]]] });
}

/* ---------- laps and crossings ---------- */
{
  const x = box(-210, 210, 0, 120, -60, 60), z = box(-60, 60, 0, 120, -210, 210), mid = box(-60, 60, 60, 121, -60, 60);
  add('aikaki', { env: U(x, z), gap: 0, view: [-0.6, 0.5], pieces: { A: P(D(x, mid), 'x'), B: P(D(z, D(x, mid)), 'z') }, steps: [['B', [0, 140, 0]]] });
}
{
  const lo = box(-60, 60, 0, 120, -210, 210), up = box(-210, 210, 95, 215, -60, 60);
  const cut = U(box(45, 61, 95, 121, -60, 60), box(-61, -45, 95, 121, -60, 60));
  add('watari-ago', { env: U(lo, up), gap: 0, view: [-0.6, 0.35], pieces: { A: P(D(lo, cut), 'z'), B: P(D(up, D(lo, cut)), 'x') }, steps: [['B', [0, 130, 0]]] });
  const up2 = box(-210, 210, 85, 205, -60, 60);
  add('watari-gaki', { env: U(lo, up2), gap: 0, view: [-0.6, 0.35], pieces: { A: P(lo, 'z'), B: P(D(up2, lo), 'x') }, steps: [['B', [0, 130, 0]]] });
}
{ // dovetailed half lap, T-shaped
  const x = box(-210, 210, 0, 90, -50, 50), tail = prismY([[-50, 38], [50, 38], [36, -50], [-36, -50]].map(([a, z]) => [a, -z]), 45, 90);
  const st = U(box(-50, 50, 0, 90, 50, 260), prismY([[-36, 51], [36, 51], [36, 50], [50, -50], [-50, -50], [-36, 50]], 45, 90));
  add('arigata-aikaki', { env: U(x, box(-50, 50, 0, 90, 50, 260)), gap: 0, view: [-0.55, 0.62], pieces: { A: P(D(x, st), 'x'), B: P(st, 'z') }, steps: [['B', [0, 110, 0]]] });
}

/* ---------- housed and dovetailed beam ends ---------- */
join('o-ire', box(44, 310, -75, 75, -52, 52), box(60, 310, -75, 75, -52, 52), post(-190, 190), [['B', [140, 0, 0]]], { gf: 'y', gm: 'x', view: [0.62, 0.3] });
join('katagi-o-ire-hozo', U(prismZ([[310, 85], [60, 85], [42, -85], [310, -85]], -52, 52), box(-25, 61, -55, 55, -15, 15)),
  box(60, 310, -85, 85, -52, 52), post(-200, 200), [['B', [185, 0, 0]]], { gf: 'y', gm: 'x', view: [0.4, 0.26] });
{
  const g = box(-60, 60, 0, 150, -210, 210), j = box(60, 300, 30, 150, -45, 45);
  const tail = (y0, x0) => prismY([[x0 + 1, -15], [x0, -15], [x0 - 42, -26], [x0 - 42, 26], [x0, 15], [x0 + 1, 15]], y0, 150);
  const half = U(j, box(44, 61, 90, 150, -45, 45), tail(90, 44)), full = U(j, box(44, 61, 30, 150, -45, 45), tail(90, 44));
  const v = { gf: 'z', gm: 'x', view: [0.6, 0.55] };
  join('ari-kake', half, j, g, [['B', [0, 130, 0]]], v);
  join('o-ire-ari-kake', full, j, g, [['B', [0, 150, 0]]], v);
  // kabuto: the beam sits higher and its upper part covers the purlin
  const body = prismZ([[45, 60], [320, 60], [320, 235], [70, 235], [-60, 172], [-60, 120], [45, 120]], -55, 55);
  const kb = U(body, prismY([[46, -17], [45, -17], [0, -29], [0, 29], [45, 17], [46, 17]], 62, 121));
  const pur = box(-60, 60, 0, 120, -210, 210);
  add('kabuto-ari-kake', { env: U(pur, body), gap: 0, view: [-0.7, 0.35], pieces: { A: P(D(pur, kb), 'z'), B: P(kb, 'x') }, steps: [['B', [0, 140, 0]]] });
}
{ // hung strut into a head rail, tail flared towards its foot
  const rail = box(-190, 190, -70, 0, -45, 45), st = box(-35, 35, 0, 190, -30, 30);
  const tail = prismX([[1, -9], [0, -9], [-36, -16], [-36, 16], [0, 9], [1, 9]], -24, 24);
  const B = U(st, tail), way = prismX([[1, -9], [0, -9], [-36, -16], [-36, 16], [0, 9], [1, 9]], -24, 80), drop = box(28, 78, -36, 1, -17, 17);
  add('yose-ari', { env: U(rail, st), gap: 60000, note: 'the relief hole beside the strut, where the tail goes in', view: [0.55, 0.5],
    pieces: { A: P(D(rail, U(I(way, box(-24, 40, -99, 9, -99, 99)), drop)), 'x'), B: P(B, 'y') }, steps: [['B', [53, 0, 0]], ['B', [0, 105, 0]]] });
  const t2 = prismZ([[-17, 1], [-17, 0], [-25, -36], [25, -36], [17, 0], [17, 1]], -20, 20), B2 = U(st, t2);
  const hole = box(-28, 28, -36, 0, -20, 20), slots = U(...[-1, 1].map(q => prismZ([[q * 17, 0], [q * 28, 0], [q * 28, -36], [q * 25, -36]], -20, 46)));
  const sh = q => prismZ([[q * 17, 0], [q * 28, 0], [q * 28, -36], [q * 25, -36]], -20, 62);
  add('shinosashi-ari', { env: U(rail, st, sh(1), sh(-1)), gap: 0, view: [-0.5, 0.42],
    pieces: { A: P(D(rail, hole, slots), 'x'), B: P(B2, 'y'), k1: P(sh(1), 'z', KEY), k2: P(sh(-1), 'z', KEY) },
    steps: [['k1 k2', [0, 0, 110]], ['B', [0, 100, 0]]] });
}
{ // beams meeting at a post, held by a rod and shachi keys
  const key = (x, z, s, y0, y1) => prismY([[-4.5, -11], [4.5, -11], [4.5, 11], [-4.5, 11]].map(([u, v]) => { const t = s * .55, C = Math.cos(t), S = Math.sin(t); return [x + u * C - v * S, z + u * S + v * C]; }), y0, y1);
  const po = post(-190, 190), R = box(60, 330, -80, 80, -52, 52), L = box(-330, -60, -80, 80, -52, 52), env = U(po, R, L);
  const Rh = box(50, 330, -80, 80, -52, 52), Lh = box(-330, -50, -80, 80, -52, 52);
  const ks = { k1: key(-150, 13, 1, 15, 90), k2: key(-182, -13, -1, 15, 90) }, K = Object.values(ks);
  const rod = box(-240, 51, 15, 80, -13, 13);
  const mk = o => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, P(s, 'y', KEY)]));
  add('sao-shachi-sashi', { env: U(env, ...K), gap: 0, view: [-0.6, 0.45],
    pieces: { A: P(D(po, Rh, Lh, rod), 'y'), B: P(D(U(Rh, rod), ...K), 'x'), C: P(D(Lh, rod, ...K), 'x'), ...mk(ks) },
    steps: [['k1 k2', [0, 120, 0]], ['C', [-130, 0, 0]], ['B', [330, 0, 0]]] });
  const k4 = { ...ks, k3: key(150, 13, -1, 15, 90), k4: key(182, -13, 1, 15, 90) }, K4 = Object.values(k4), loose = box(-240, 240, 15, 80, -13, 13);
  add('yatoi-hozo-shachi', { env: U(env, ...K4), gap: 0, view: [-0.6, 0.45],
    pieces: { A: P(D(po, Rh, Lh, loose), 'y'), B: P(D(Rh, loose, ...K4), 'x'), C: P(D(Lh, loose, ...K4), 'x'), t: P(D(loose, ...K4), 'x', KEY), ...mk(k4) },
    steps: [['k1 k2 k3 k4', [0, 120, 0]], ['B', [260, 0, 0], null, ['C', [-260, 0, 0]]]], touch: true });
}

/* ---------- boards edge to edge ---------- */
const boards = (id, tongue, steps, o = {}) => { // A behind (z<0), B in front (z>0); tongue belongs to B
  const env = box(-170, 170, 0, 32, -100, 100), ks = Object.values(o.keys || {});
  const B = U(box(-170, 170, 0, 32, 0, 100), ...(tongue ? [I(tongue, env)] : []));
  const pieces = { A: P(D(env, B, ...ks), 'x'), B: P(D(B, ...ks), 'x') };
  Object.entries(o.keys || {}).forEach(([k, s]) => pieces[k] = P(s, o.kg || 'x', KEY));
  add(id, { env, pieces, steps, view: o.view || [0.9, 0.42], gap: 0 });
};
const strip = p => prismX(p, -300, 300);
boards('imo-hagi', null, [['B', [0, 0, 70]]]);
boards('aijakuri-hagi', strip([[16, 1], [16, -14], [33, -14], [33, 1]]), [['B', [0, 0, 80]]]);
boards('honzane-hagi', strip([[11, 1], [11, -11], [21, -11], [21, 1]]), [['B', [0, 0, 80]]]);
boards('yatoizane-hagi', null, [['k', [0, 0, 45], null, ['B', [0, 0, 90]]]], { keys: { k: box(-170, 170, 11, 21, -13, 13) } });
boards('arizane-hagi', strip([[12, 1], [12, 0], [8, -13], [24, -13], [20, 0], [20, 1]]), [['B', [370, 0, 0]]]);
boards('dabo-hagi', null, [['d1 d2 d3', [0, 0, 45], null, ['B', [0, 0, 90]]]], { kg: 'z', keys: { d1: cylZ(6, -22, 22, -110, 16), d2: cylZ(6, -22, 22, 0, 16), d3: cylZ(6, -22, 22, 110, 16) } });
{
  const b = x => prismY([[x - 17, -36], [x - 7, 0], [x - 17, 36], [x + 17, 36], [x + 7, 0], [x + 17, -36]], 16, 32);
  boards('chigiri-hagi', null, [['c1 c2', [0, 65, 0]], ['B', [0, 0, 60]]], { kg: 'z', keys: { c1: b(-85), c2: b(85) }, view: [0.6, 0.7] });
}
{ // clamped ends
  const env = box(-230, 55, 0, 32, -120, 120), brd = box(-230, 0, 0, 32, -120, 120);
  const mk = (id, B, steps) => add(id, { env, gap: 0, view: [0.62, 0.62], pieces: { A: P(I(env, B), 'x'), B: P(D(env, B), 'z') }, steps });
  mk('honzane-hashibame', U(brd, box(-1, 16, 11, 21, -121, 121)), [['B', [75, 0, 0]]]);
  mk('arigata-hashibame', U(brd, prismZ([[-1, 12], [0, 12], [18, 8], [18, 24], [0, 20], [-1, 20]], -121, 121)), [['B', [0, 0, 255]]]);
  mk('tome-hashibame', U(brd, prismY([[-1, 121], [56, 121], [0, 65], [-1, 65]], -1, 33), prismY([[-1, -121], [56, -121], [0, -65], [-1, -65]], -1, 33), box(-1, 16, 11, 21, -90, 90)), [['B', [75, 0, 0]]]);
}
{
  const b = box(-190, 190, 0, 34, -100, 100);
  const bat = U(box(-24, 24, -40, 0, -100, 100), prismZ([[-13, -1], [-13, 0], [-18, 14], [18, 14], [13, 0], [13, -1]], -100, 100));
  add('suitsuki-zan', { env: U(b, box(-24, 24, -40, 0, -100, 100)), gap: 0, view: [-0.5, -0.38], pieces: { A: P(D(b, bat), 'x'), B: P(bat, 'z') }, steps: [['B', [0, 0, 230]]] });
}

/* ---------- box corners: P stands (x 0..t), Q lies (y 0..t), width along z ---------- */
const t = 24, Z = 75, up = box(0, t, t, 190, -Z, Z), flat = box(t, 190, 0, t, -Z, Z), corner = box(0, t, 0, t, -Z, Z);
const lift = 'lift';
const box2 = (id, q, steps, o = {}) => { // q = the part of the corner that belongs to the lying board
  const Q = q ? U(box(t - .001, 190, 0, t, -Z, Z), I(q, corner)) : flat;
  const env = U(up, flat, corner);
  // dovetails are worked out on the lying board, then the corner is turned over so the tails stand and can be seen
  const turn = m => m.transform([0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  if (steps === lift) return add(id, { env, gap: 0, view: [-0.62, 0.42], pieces: { A: P(turn(Q), 'y'), B: P(turn(D(env, Q)), 'x') }, steps: [['B', [95, 0, 0]]] });
  add(id, { env, gap: 0, view: o.view || [-0.65, 0.42], pieces: { A: P(D(env, Q), 'y'), B: P(Q, 'x') }, steps });
};
box2('uchitsuke-tsugi', null, [['B', [75, 0, 0]]]);
box2('tsutsumi-tsugi', box(8, 99, -1, 99, -99, 99), [['B', [75, 0, 0]]]);
const fingers = n => { const w = 2 * Z / n, a = []; for (let i = 1; i < n; i += 2) a.push(box(-1, 99, -1, 99, -Z + i * w, -Z + (i + 1) * w)); return U(...a); };
box2('sanmai-gumi', fingers(3), [['B', [80, 0, 0]]]);
box2('gomai-gumi', fingers(5), [['B', [80, 0, 0]]]);
box2('kizami-gumi', fingers(11), [['B', [80, 0, 0]]]);
const tails = (n, pin, sl, x0, y0) => { // tails on the lying board, wider at the end grain
  const w = 2 * Z / n, a = [];
  for (let i = 0; i < n; i++) { const c = -Z + (i + .5) * w, h = w / 2 - pin / 2; a.push(prismY([[x0, c - h], [x0, c + h], [t + 1, c + h - sl * (t - x0 + 1) / (t - x0)], [t + 1, c - h + sl * (t - x0 + 1) / (t - x0)]], y0, 99)); }
  return U(...a);
};
box2('ari-gumi', tails(3, 15, 5, 0, -1), lift);
box2('tenbin-zashi', tails(4, 2.4, 5, 0, -1), lift);
box2('tsutsumi-ari-gumi', tails(3, 14, 4, 8, -1), lift);
box2('kakushi-ari-gumi', U(tails(3, 14, 4, 8, 7.9), box(8, 99, -1, 8, -99, 99)), lift);
{
  const m = prismZ([[0, 0], [99, 99], [99, 0]], -99, 99); // below the mitre
  const inner = box(8, 99, 8, 99, -Z + 9, Z - 9);
  const w = 2 * (Z - 9) / 3, tl = []; for (let i = 0; i < 3; i++) { const c = -Z + 9 + (i + .5) * w, h = w / 2 - 6; tl.push(prismY([[8, c - h], [8, c + h], [t + 1, c + h - 4], [t + 1, c - h + 4]], 8, 99)); }
  box2('tomegata-kakushi-ari-gumi', U(D(m, inner), I(inner, U(...tl))), lift);
}
{ // mizu-gumi: every shoulder leans both ways, so the boards only close along the corner diagonal
  const n = 5, w = 2 * Z / n, k = .3, a = [], f = (z, s) => (x, y) => z + s * k * (x + y - t), q = [[-1, -1], [t + 1, -1], [t + 1, t + 1], [-1, t + 1]];
  for (let i = 1; i < n; i += 2) { const lo = f(-Z + i * w, 1), hi = f(-Z + (i + 1) * w, -1); a.push(hull(q.flatMap(([x, y]) => [[x, y, lo(x, y)], [x, y, hi(x, y)]]))); }
  box2('mizu-gumi', U(...a), [['A', [-62, 62, 0]]]);
}
{ // shelf into the face of an upright
  const pan = box(0, 28, -140, 140, -Z, Z), sh = box(28, 210, -12, 12, -Z, Z);
  const mk = (id, B, steps) => add(id, { env: U(pan, sh), gap: 0, view: [0.65, 0.42], pieces: { A: P(D(pan, B), 'y'), B: P(B, 'x') }, steps });
  mk('oire-tsugi', U(sh, box(18, 29, -12, 12, -Z, Z)), [['B', [105, 0, 0]]]);
  mk('katadotsuki-oire', U(sh, box(18, 29, -12, 0, -Z, Z)), [['B', [85, 0, 0]]]);
  mk('arigata-oire', U(sh, prismZ([[29, -8], [28, -8], [17, -12], [17, 12], [28, 8], [29, 8]], -Z, Z)), [['B', [0, 0, 175]]]);
}

/* ---------- frames and mitres: P stands (x 0..w), Q lies (y 0..w), thickness along z ---------- */
{
  const w = 54, T = 15, L = 210, env = U(box(0, w, 0, L, -T, T), box(0, L, 0, w, -T, T)), sq = box(0, w, 0, w, -T, T);
  const lie = box(w - .001, L, 0, w, -T, T), under = prismZ([[0, 0], [w + 1, w + 1], [w + 1, 0]], -99, 99);
  const mk = (id, q, steps, keys = {}, kg = 'x', view = [0.45, 0.3], envX = env) => {
    const ks = Object.values(keys), Q = U(lie, I(q, sq));
    const pieces = { A: P(D(env, Q, ...ks), 'y'), B: P(D(Q, ...ks), 'x') };
    for (const k in keys) pieces[k] = P(keys[k], kg, KEY);
    add(id, { env: ks.length ? U(env, ...ks) : env, gap: 0, view, pieces, steps, free: /hikikomi|yatoi/.test(id) });
  };
  mk('hira-dome', under, [['B', [55, -55, 0]]]);
  mk('hikikomi-dome', under, [['k', [-60, -60, 0]], ['B', [45, -45, 0]]], { k: prismZ([[0, 0], [w * .95, 0], [0, w * .95]], -2, 2) }, 'xy', [-0.45, 0.3]);
  mk('yatoizane-dome', under, [['k', [75, 75, 0]], ['B', [45, -45, 0]]], { k: prismZ([[14 - 8, 14 + 8], [14 + 8, 14 - 8], [w + 16, w], [w, w], [w, w + 16]], -3, 3) }, 'xy');
  const c = w / 2, bt = [[-26, -10], [0, -4.5], [26, -10], [26, 10], [0, 4.5], [-26, 10]].map(([a, b]) => [c + (a + b) * Math.SQRT1_2, c + (-a + b) * Math.SQRT1_2]);
  mk('chigiri-dome', under, [['k', [0, 0, 65]], ['B', [45, -45, 0]]], { k: prismZ(bt, 3, T) }, 'xy');
  mk('tomegata-aikaki', U(I(under, box(-1, 99, -1, 99, 0, 99)), box(-1, 99, -1, 99, -99, 0)), [['A', [0, 0, 85]]]);
  mk('tomegata-sanmai', U(under, box(-1, 99, -1, 99, -5, 5)), [['A', [0, 100, 0]]]);
  mk('sanmai-tsugi', box(-1, 99, -1, 99, -5, 5), [['B', [100, 0, 0]]]);
}
{ // three-way mitre: two rails and a leg, no end grain outside. Corner cube is s; the leg runs down.
  const s = 60, L = 200, top = 0, bx = box(0, L, -s, 0, 0, s), bz = box(0, s, -s, 0, 0, L), leg = box(0, s, -L, 0, 0, s);
  const env = U(bx, bz, leg), B = 400;
  const xs = U(I(prismY([[0, 0], [B, 0], [B, B]], -B, 1), prismZ([[0, 0], [B, 0], [B, -B]], -1, B))); // x > z and x > depth
  const zs = U(I(prismY([[0, 0], [0, B], [B, B]], -B, 1), prismX([[0, 0], [0, B], [-B, B]], -1, B)));
  const ten = box(20, 40, -B, -18, 20, 40), tong = box(14, s + 1, -14, -6, 22, 46);
  const X = I(env, U(D(xs, ten), tong)), ZZ = I(env, D(zs, ten, tong)), G = D(env, U(xs, tong), zs).add(I(ten, env));
  add('sanpo-dome', { env, gap: 0, view: [-0.75, 0.42], pieces: { A: P(D(G, tong), 'y'), B: P(D(X, G), 'x'), C: P(D(ZZ, G), 'z') }, steps: [['A', [0, -95, 0]], ['B', [100, 0, 0]]], free: true });
}

/* ---------- kumiko ---------- */
{
  const d = 24, h = 5, xs = [-55, 55], zs = [-55, 0, 55], pieces = {}, lo = [], env = [];
  xs.forEach((z, i) => { const b = box(-130, 130, 0, d, z - h, z + h); env.push(b); const s = D(b, ...zs.map(x => box(x - h, x + h, d / 2, d + 1, -200, 200))); lo.push(s); pieces['A' + i] = P(s, 'x'); });
  zs.forEach((x, i) => { const b = box(x - h, x + h, 0, d, -130, 130); env.push(b); pieces['B' + i] = P(D(b, ...lo), 'z'); });
  add('kumiko-aikaki', { env: U(...env), gap: 0, view: [-0.6, 0.65], pieces, steps: [['B0 B1 B2', [0, 62, 0]]] });
}
{
  const d = 24, h = 5, b = a => box(-120, 120, 0, d, -h, h).rotate([0, a, 0]), [p, q, r] = [b(0), b(60), b(120)];
  const lay = (y0, y1) => box(-300, 300, y0, y1, -300, 300);
  const A = D(p, I(U(q, r), lay(8, 99))), B = D(q, A, I(r, lay(16, 99))), C = D(r, A, B);
  add('mitsu-kude', { env: U(p, q, r), gap: 0, view: [-0.3, 0.6], pieces: { A: P(A, 'x'), B: P(B, 'x60'), C: P(C, 'x120') }, steps: [['C', [0, 60, 0]], ['B C', [0, 45, 0]]], free: true });
}
export default J;
