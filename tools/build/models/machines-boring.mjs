// Machines that bore and mortise. The front of each machine looks along +z; the helpers here are shared with machines-shaping.mjs.
import { P, U, D, I, CrossSection, Manifold, box, cbox, rbox, prismX, prismY, prismZ, hull, cylY, cylZ, turn, tube, ball, along, rod, pillow, plate, loft, sweep, wire, spline, circle, arc, roundRect, thread, hexHead, handwheel, lever, motor, rad } from '../shapes.mjs';
const M = {}; export default M;
const { sin, cos, PI, max, round, tan } = Math;

/* ---------- helpers ---------- */
export const cx = (r, x0, x1, y = 0, z = 0, n = 32) => cylY(r, x0, x1, n).rotate([0, 0, -90]).translate([0, y, z]); // round bar along x
export const cy = (r, y0, y1, x = 0, z = 0, n = 32) => cylY(r, y0, y1, n).translate([x, 0, z]);
export const cz = (r, z0, z1, x = 0, y = 0, n = 32) => cylZ(r, z0, z1, x, y, n);
export const T = (m, x, y, z) => m.translate([x, y, z]);
// A cast shape: round-cornered rectangles [y, x0, x1, z0, z1, r] one above the other.
export const cast = (...S) => loft(S.map(([y, x0, x1, z0, z1, r]) => roundRect(x0, x1, z0, z1, r, 4).map(([x, z]) => [x, y, z])));
// A plate cut to an outline [z, y] seen from the right side, thickness along x, rounded edges.
export const side = (o, t, r = 0, x = 0, opt) => pillow(o, t, r, opt).rotate([0, -90, 0]).translate([x, 0, 0]);
// A flat cover over an outline [x, z], rounded at the top.
export const lid = (o, y0, y1, r) => pillow(o.map(([x, z]) => [x, -z]), y1 - y0, r, { one: true, k: 3 }).rotate([-90, 0, 0]).translate([0, (y0 + y1) / 2, 0]);
export const capsule = (x0, z0, r0, x1, z1, r1, n = 40) => CrossSection.hull([CrossSection.circle(r0, n).translate([x0, z0]), CrossSection.circle(r1, n).translate([x1, z1])]).toPolygons()[0].map(p => [p[0], p[1]]);
// Twist drill or auger, point at 0, shank up. The flutes wind like a right-hand screw.
export const drill = (r, L, o = {}) => { const f = o.flute || .52, s = CrossSection.circle(r, 18).subtract(CrossSection.circle(r * f, 10).translate([r * .82, 0])).subtract(CrossSection.circle(r * f, 10).translate([-r * .82, 0])), fl = o.fl || L * .75, tw = 360 * fl / (r * (o.pitch || 6));
  const m = Manifold.extrude(s, fl, max(6, round(tw / 30)), tw).rotate([-90, 0, 0]); return I(U(m, cylY(o.shank || r, fl - .5, L, 18)), turn([[0, 0], [r * 1.02, r * (o.point ?? .55)], [r * 1.02, L]], 18)); };
// Key chuck, jaws at 0, opening down.
export const chuck = (r, h, n = 32) => U(turn([[r * .5, 0], [r * .8, h * .28], [r * .8, h * .28], [r, h * .32], [r, h * .7], [r * .88, h * .73], [r * .88, h]], n), ...[0, 1, 2].map(i => box(-r * .13, r * .13, -h * .08, h * .1, r * .2, r * .46).rotate([0, i * 120, 0])));
// Hub with levers. Made on +x from x = 0; a lists the angles, [y, z] = [cos, sin]; lean moves the ends outward.
export const feedHub = (r, w, L, a, o = {}) => U(cx(r, 0, w, 0, 0, 32), ...a.map(d => { const u = [0, cos(rad(d)), sin(rad(d))], e = [w * .6 + (o.lean ?? L * .22), u[1] * L, u[2] * L]; return U(rod([w * .6, 0, 0], e, o.r || 6, 14), ball(o.ball || 16, ...e, 20)); }));
export const wheel = (R, p, dir, o = {}) => along(handwheel(R, { crank: true, spokes: 3, ...o }), p, dir);
export const foot = (x, z, h = 12, r = 22) => cy(r, 0, h, x, z, 24);
export const legs = (x0, x1, z0, z1, y0, y1, s = 40) => U(...[x0, x1 - s].flatMap(x => [z0, z1 - s].map(z => box(x, x + s, y0, y1, z, z + s))));

/* ---------- drill presses ---------- */
M['drill-press'] = () => {
  const C = -216, base = D(U(cast([0, -222, 222, -330, 242, 26], [26, -222, 222, -330, 242, 26], [46, -206, 206, -314, 226, 20]), turn([[82, 40], [80, 60], [58, 78], [56, 130]], 40).translate([0, 0, C])), cy(40.4, 30, 200, 0, C, 48), ...[-120, 120].map(x => rbox(x - 9, x + 9, -1, 60, -60, 170, 8.9)));
  const rack = prismX([[180, -14], [1180, -14], [1180, 0], [180, 0]], -8, 8).translate([0, 0, C - 36]);
  const teeth = U(...Array.from({ length: 60 }, (_, i) => box(-8, 8, 380 + i * 13, 386.5 + i * 13, C - 56, C - 49)));
  const column = U(cy(40, 30, 1470, 0, C, 48), rack, teeth);
  const arm = D(U(cy(62, 790, 890, 0, C, 40), hull([box(-48, 48, 820, 888, C + 30, C + 60), box(-60, 60, 872, 896, -60, 60)].flatMap(b => [...Array(b.numVert()).keys()].map(i => [...b.getMesh().vertProperties.slice(i * 3, i * 3 + 3)]))), box(-22, 22, 800, 880, C - 80, C - 40), cx(20, 40, 80, 838, C, 28)), cy(40.6, 700, 1000, 0, C, 48), box(-9, 9, 700, 1000, C - 57.5, C), cy(22, 700, 1000));
  const crank = U(cx(10, 80.4, 104, 838, C, 20), rod([98, 838, C], [98, 768, C + 70], 7, 14), cx(11, 98, 160, 768, C + 70, 20));
  const table = D(U(rbox(-178, 178, 910, 925, -170, 186, 14), D(rbox(-178, 178, 896.3, 912, -170, 186, 14), rbox(-166, 166, 890, 912, -158, 174, 10)), box(-60, 60, 896.3, 912, -60, 60)), cy(18, 800, 1000), ...[45, 135, 225, 315].map(a => rbox(80, 200, 800, 1000, -7, 7, 6.9).rotate([0, a, 0])));
  const head = D(U(side([...arc(58, 1300, 26, -90, 0, 5), ...arc(66, 1462, 22, 0, 80, 5), [-262, 1484], ...arc(-256, 1310, 24, 180, 270, 5)], 170, 18), cy(50, 1212, 1310), box(-70, 70, 1470, 1499.4, -420, 60), cy(56, 1240, 1310, 0, C), box(-14, 14, 1326, 1342, 70, 112)), cy(33.4, 1100, 1465, 0, 0, 48), cy(40.4, 1100, 1471, 0, C, 48), box(-9, 9, 1100, 1190, C - 60, C), cy(5.7, 1300, 1350, 0, 98, 20));
  const cover = lid(capsule(0, 0, 96, 0, -366, 92), 1500, 1590, 22);
  const mot = U(motor(82, 200).translate([0, 1262, -374]), cy(20, 1455, 1469.6, 0, -374));
  const quill = U(cy(33, 1185, 1460, 0, 0, 48), cy(47, 1187, 1208), hull([[-12, 1187, 30], [12, 1187, 30], [-9, 1187, 108], [9, 1187, 108], [-12, 1208, 30], [12, 1208, 30], [-9, 1208, 108], [9, 1208, 108]]), cy(5, 1200, 1440, 0, 98, 18), along(hexHead(12, 12), [0, 1422, 98], [0, 1, 0]));
  const ch = U(chuck(28, 66), cy(12, 60, 73.5)).translate([0, 1111, 0]), b = drill(10, 114).translate([0, 995, 0]).subtract(cy(40, 1105.5, 1200));
  const hub = feedHub(30, 46, 215, [50, 170, 290]).translate([85.6, 1318, -20]);
  const wood = D(box(-190, 150, 925.3, 970, -65, 65), ...[0, -70, -140].map(x => cy(10.7, 900, 1000, x, 0, 28)));
  return { slide: 'bring down the bit', view: [.62, .2],
    pieces: { base: P(base, 'paint'), column: P(column, 'steel'), arm: P(arm, 'paint'), crank: P(crank, 'dark'), table: P(table, 'iron'), head: P(head, 'paint'), cover: P(cover, 'paint'), motor: P(mot, 'dark'), quill: P(quill, 'bright'), chuck: P(ch, 'steel'), bit: P(b, 'bright'), hub: P(hub, 'black'), swi: P(cbox(-16, 16, 1420, 1470, 87.6, 99, 2).translate([48, 0, .8]), 'red'), wood: P(wood, 'ash') },
    steps: [{ turn: [['chuck bit', [0, 0, 0], [0, 1, 0], -1080], ['hub', [0, 1318, -20], [1, 0, 0], 125]], move: [['quill chuck bit', [0, -79, 0]]] }] };
};

M['radial-drill-press'] = () => {
  // column at x = 0; the arm runs along +x at rest; the drill hangs in front of the arm's end
  const base = D(U(cast([0, -200, 900, -260, 260, 24], [70, -200, 900, -260, 260, 24], [90, -190, 890, -250, 250, 18]), turn([[130, 80], [126, 110], [92, 135], [90, 230]], 44)), ...[-170, 0, 170].map(z => U(box(170, 901, 74, 100, z - 9, z + 9), box(170, 901, 62, 78, z - 16, z + 16))), cy(65.6, 70, 300, 0, 0, 48));
  const column = U(cy(65, 70, 1500, 0, 0, 48), cy(72, 1500, 1512, 0, 0, 48));
  const Y = 1180, arm = D(U(cy(98, Y - 110, Y + 110, 0, 0, 44), side([[-50, Y - 100], [50, Y - 100], [50, Y + 90], [-50, Y + 90]], 10, 0, 20), loft([[60, 100], [330, 78], [860, 66]].map(([x, h]) => roundRect(-46, 46, -h, h, 8, 3).map(([z, y]) => [x, Y + y + (x > 60 ? 8 : 0), z]))), box(80, 860, Y + 34, Y + 52, 40, 60), box(80, 860, Y - 36, Y - 18, 40, 60)), cy(65.6, 900, 1600, 0, 0, 48));
  const lock = U(cz(9, 97.4, 130, 0, Y + 60, 20), rod([0, Y + 60, 122], [-90, Y + 110, 140], 6, 14), ball(14, -90, Y + 110, 140, 20));
  const hx = 660, hz = 140, head = D(U(rbox(hx - 85, hx + 85, Y - 130, Y + 125, 61, 220, 20), cy(48, Y - 170, Y - 100, hx, hz), box(hx - 85, hx + 85, Y + 53, Y + 80, 47, 70), box(hx - 85, hx + 85, Y - 62, Y - 37, 47, 70)), cy(33.5, Y - 200, Y + 100, hx, hz, 40));
  const mot = motor(75, 210).translate([hx, Y + 125.4, hz]);
  const quill = cy(33, Y - 196, Y + 40, hx, hz, 40), ch = U(chuck(30, 70), cy(12, 60, 77.5)).translate([hx, Y - 274, hz]), b = drill(11, 125).translate([hx, Y - 405, hz]);
  const hub = feedHub(28, 40, 190, [40, 160, 280]).rotate([0, -90, 0]).translate([hx, Y - 40, 220.5]);
  // where the drill ends: head runs in 200, arm swings 24 degrees toward the front
  const A = 24, x1 = hx - 170;
  const px = x1 * cos(rad(A)) - hz * sin(rad(A)), pz = x1 * sin(rad(A)) + hz * cos(rad(A)); // turning by -A about y
  const by = 690, bench = U(rbox(230, 880, 90.3, 125, -230, 250, 6), legs(250, 860, -210, 230, 124, 660, 60), rbox(215, 895, 645, 690, -240, 400, 8)); // a box table bolted to the base
  const wood = D(box(170, 940, by + .3, by + 45, 60, 420), cy(11.8, 600, 800, px, pz, 28), ...[[620, 200], [700, 300]].map(([x, z]) => cy(11.8, 600, 800, x, z, 28)));
  const tab = D(bench, cy(18, 600, 700, px, pz), cy(14, 600, 700, 620, 200));
  return { slide: 'move the drill', view: [-.5, .3],
    pieces: { base: P(base, 'paint'), column: P(column, 'steel'), arm: P(arm, 'paint'), lock: P(lock, 'black'), head: P(head, 'paint'), motor: P(mot, 'dark'), quill: P(quill, 'bright'), chuck: P(ch, 'steel'), bit: P(b, 'bright'), hub: P(hub, 'black'), bench: P(tab, 'iron'), wood: P(wood, 'ash') },
    steps: [['head motor quill chuck bit hub', [-170, 0, 0]], { turn: [['arm lock head motor quill chuck bit hub', [0, 0, 0], [0, 1, 0], -A]] },
      { turn: [['chuck bit', [px, 0, pz], [0, 1, 0], -900], ['hub', [px, Y - 40, pz], [-sin(rad(A)), 0, cos(rad(A))], -130]], move: [['quill chuck bit', [0, -76, 0]]] }] };
};
M['horizontal-boring-machine'] = () => {
  // the bits point along +x; the part lies on the table at the right
  const H = 800, ax = H + 25, zs = [-64, 0, 64], G = -110; // G: how far the bits stand back at rest
  const cab = U(cast([0, -330, 330, -200, 200, 20], [50, -330, 330, -200, 200, 20], [76, -290, 290, -170, 170, 16], [690, -290, 290, -170, 170, 16], [716, -560, 340, -190, 190, 12], [740, -560, 340, -190, 190, 12]), box(-540, 10, 739, 752, -120, -80), box(-540, 10, 739, 752, 80, 120));
  const table = D(U(rbox(40, 340, H - 26, H, -220, 200, 8), box(80, 300, 740.4, H - 20, -150, 150)), box(200, 218, H - 10, H + 1, -261, 261), box(196, 222, H - 18, H - 10, -261, 261));
  const fence = box(120, 338, H + .3, H + 46, -138, -112), stop = D(box(40.5, 52, H + .3, H + 62, -180, 180), ...zs.map(z => cx(11, 0, 100, ax, z, 24)));
  const wood = D(box(52.4, 560, H + .3, H + 50, -111.6, 100), ...zs.map(z => cx(8.7, 0, 52.4 + 46, ax, z, 24)));
  const car = U(rbox(-420, -80, 752.3, 776, -150, 150, 8), rbox(-250, -80, 770, 890, -110, 110, 16));
  const mot = motor(76, 200).rotate([0, 0, 90]).translate([-250.4, 858, 0]);
  const sp = zs.map(z => U(cx(22, -79.6, -58, ax, z, 24), cx(16, -60, -35.8, ax, z, 24))), bits = zs.map((z, i) => drill(8, 73.6, { pitch: 6 }).scale([1, 1, i % 2 ? -1 : 1]).rotate([0, 0, 90]).translate([38, ax, z]));
  // the clamp reaches over from behind
  const yk = D(U(box(200, 260, H + .3, H + 20, -215, -145), box(212, 248, H + 10, H + 190, -205, -165), hull([[215, H + 150, -200], [245, H + 150, -200], [215, H + 190, -200], [245, H + 190, -200], [215, H + 165, 0], [245, H + 165, 0], [215, H + 190, 0], [245, H + 190, 0]]), cy(30, H + 155, H + 270, 230, 0)), cy(9.4, H, H + 250, 230, 0)), ram = U(cy(9, H + 68, H + 235, 230, 0, 20), cy(36, H + 56, H + 69, 230, 0));
  const ped = U(rbox(-90, 90, 0, 14, 260, 420, 12), hull([[-60, 14, 270], [60, 14, 270], [-60, 14, 410], [60, 14, 410], [-60, 70, 270], [60, 70, 270], [-60, 26, 410], [60, 26, 410]]));
  const hose = wire(6, spline([[0, 40, 269.7], [0, 34, 250], [0, 70, 226], [0, 130, 204], [0, 140, 170.2]], 5), { up: [1, 0, 0], n: 10 });
  const all = 'carriage motor s0 s1 s2 b0 b1 b2', pc = { cab: P(cab, 'paint'), table: P(table, 'iron'), fence: P(fence, 'steel'), stop: P(stop, 'alu'), wood: P(wood, 'ash'), carriage: P(car, 'paint'), motor: P(mot, 'dark'), yoke: P(yk, 'dark'), ram: P(ram, 'steel'), pedal: P(ped, 'black'), hose: P(hose, 'rubber') };
  zs.forEach((z, i) => { pc['s' + i] = P(sp[i], 'steel'); pc['b' + i] = P(bits[i], 'bright'); }); for (const k of all.split(' ')) pc[k].solid = pc[k].solid.translate([G, 0, 0]);
  return { slide: 'bore the holes', view: [-.5, .62], pieces: pc,
    steps: [{ move: [['ram', [0, -5.6, 0]]], share: .25 }, { turn: zs.map((z, i) => [`s${i} b${i}`, [0, ax, z], [1, 0, 0], 900 * (i % 2 ? -1 : 1)]), move: [[all, [57 - G, 0, 0]]] }] };
};

M['line-boring-machine'] = () => {
  const H = 860, N = 21, xs = Array.from({ length: N }, (_, i) => (i - 10) * 32), hz = -60, W = 470;
  const leg = s => cast([0, s * 300 - 60, s * 300 + 60, -330, 330, 14], [50, s * 300 - 60, s * 300 + 60, -330, 330, 14], [90, s * 300 - 45, s * 300 + 45, -250, 250, 14], [H - 110, s * 300 - 45, s * 300 + 45, -220, 220, 14], [H - 60, s * 300 - 60, s * 300 + 60, -300, 300, 14]);
  const frame = U(leg(-1), leg(1), box(-300, 300, 300, 380, -40, 40), box(-W, W, H - 62, H - 30, -300, 300));
  const table = D(U(rbox(-W, W, H - 29.7, H, -300, 330, 10)), ...[-300, 300].map(x => box(x - 8, x + 8, H - 12, H + 1, -120, 331)));
  const cols = [-1, 1].map(s => U(box(s * 430 - 34, s * 430 + 34, H + .3, H + 24, -270, -170), cy(24, H + 20, H + 430, s * 430, -220, 36)));
  const top = D(rbox(-480, 480, H + 380, H + 425, -262, -178, 16), ...[-1, 1].map(s => cy(24.4, H, H + 500, s * 430, -220, 36))), cyl = U(cy(38, H + 425.3, H + 560, 0, -220), cy(12, H + 555, H + 580, 0, -220, 20));
  const y0 = H + 190, beam = D(U(rbox(-480, 480, y0, y0 + 80, -262, -178, 14), rbox(-372, 372, y0 - 12, y0 + 92, -180, 8, 14)), ...[-1, 1].map(s => cy(24.6, H, H + 500, s * 430, -220, 36)));
  const rodP = cy(11, y0 + 80.3, H + 424.8, 0, -220, 20), topB = D(top, cy(11.6, H + 300, H + 500, 0, -220, 20)), cylB = D(cyl, cy(11.6, H + 400, H + 551, 0, -220, 20));
  const mot = U(motor(74, 190).translate([0, y0 + 92.4, -84]));
  const sp = U(...xs.map(x => U(cy(12, y0 - 46, y0 - 12.2, x, hz, 12), turn([[0, 0], [3.4, 3], [3.4, 40], [6, 42], [6, 66]], 8).translate([x, y0 - 110, hz]))));
  const t = 19, panel = D(box(-400, 400, H + .3, H + t, -169, 325), ...xs.map(x => cy(4.6, H + 5, H + 40, x, hz, 8)), ...xs.map(x => cy(4.6, H + 5, H + 40, x, 260, 8)));
  const back = box(-390, 390, H + .3, H + 42, -186, -169.4), st = box(-414, -400.4, H + .3, H + 34, -160, -70);
  const clampP = [-1, 1].map(s => U(cy(20, H + t + 14, H + t + 26, s * 392, -30, 24), cy(7, H + t + 25, H + 190, s * 392, -30, 16))), brk = [-1, 1].map(s => D(hull([[s * 378, H + 150, -50], [s * 422, H + 150, -50], [s * 378, H + 205, -50], [s * 422, H + 205, -50], [s * 378, H + 150, -10], [s * 422, H + 150, -10], [s * 378, H + 205, -10], [s * 422, H + 205, -10]]).add(box(s * 432 - 14, s * 432 + 14, H + .3, H + 205, -46, -14)), cy(7.4, H, H + 204, s * 392, -30, 16)));
  return { slide: 'bore the row', view: [-.5, .38],
    pieces: { frame: P(frame, 'paint'), table: P(table, 'iron'), c0: P(cols[0], 'steel'), c1: P(cols[1], 'steel'), top: P(topB, 'paint'), cyl: P(cylB, 'dark'), rod: P(rodP, 'bright'), beam: P(beam, 'paint'), motor: P(mot, 'dark'), bits: { ...P(sp, 'bright'), many: true }, panel: P(panel, 'beech', 'x'), back: P(back, 'steel'), st: P(st, 'steel'), k0: P(clampP[0], 'black'), k1: P(clampP[1], 'black'), a0: P(brk[0], 'paint'), a1: P(brk[1], 'paint') },
    steps: [{ move: [['k0 k1', [0, -13.6, 0]]], share: .3 }, { move: [['rod beam motor bits', [0, -73, 0]]] }, { move: [['rod beam motor bits', [0, 73, 0]]], share: .8 }] };
};

M['hinge-boring-machine'] = () => {
  // the door lies on the table against the fence; three spindles stand over its edge
  const H = 95, bz = 0, xs = [-22.5, 0, 22.5], zs = [9.5, 0, 9.5];
  const base = U(cast([0, -200, 200, -230, 150, 16], [24, -200, 200, -230, 150, 16], [30, -194, 194, -224, 144, 14]), box(-150, 150, 26, H - 22, -120, 120));
  const table = rbox(-420, 420, H - 21.7, H, -120, 260, 10), fence = U(box(-420, 420, H + .3, H + 30, -52, -23)), stops = [-1, 1].map(s => U(box(s * 330 - 14, s * 330 + 14, H + 30.3, H + 40, -52, 10), box(s * 330 - 7, s * 330 + 7, H + 4, H + 31, -22.5, 8)));
  const column = D(U(box(-60, 60, 30.3, 60, -215, -121), rbox(-45, 45, 40, 600, -215, -135, 10)));
  const y0 = H + 160; // underside of the gear head
  const head = D(U(rbox(-62, 62, y0, y0 + 90, -112, 58, 12), rbox(-72, 72, y0 + 20, y0 + 170, -235, -100, 10)), rbox(-45.5, 45.5, 0, 700, -215.5, -134.5, 10));
  const mot = motor(66, 170).translate([0, y0 + 90.4, -20]);
  const sp = xs.map((x, i) => cy(8.5, y0 - 26, y0 - .2, x, zs[i], 20));
  const cup = U(cy(17.3, y0 - 72, y0 - 60, 0, 0, 40), cy(7, y0 - 61, y0 - 26.2, 0, 0, 20), turn([[0, 0], [2, 3], [2, 5]], 12).translate([0, y0 - 76, 0])).subtract(U(box(-1.5, 30, y0 - 80, y0 - 60, .5, 8), box(-30, 1.5, y0 - 80, y0 - 60, -8, -.5)));
  const small = [0, 2].map(i => drill(4, 45, { pitch: 7, fl: 30 }).translate([xs[i], y0 - 71.5, zs[i]]));
  const hub = feedHub(20, 30, 260, [15], { lean: 40, r: 7, ball: 17 }).translate([72.4, y0 + 95, -170]);
  const door = D(box(-300, 316 - 0, H + .3, H + 19, -22.7, 330), cy(17.7, H + 5, H + 40, 0, 0, 40), ...[-22.5, 22.5].map(x => cy(4.6, H + 6, H + 40, x, 9.5, 20)));
  // arm that brings the hinge under the head: shown where it presses, then turned up out of the way
  const pv = [0, y0 + 10, 74], up = m => m.translate(pv.map(v => -v)).rotate([-170, 0, 0]).translate(pv);
  const hy = y0 - 86; // underside of the hinge plate, before the head goes down
  const arm = U(...[-1, 1].map(s => U(cx(12, s * 48 - 6, s * 48 + 6, pv[1], pv[2], 24), box(s * 48 - 6, s * 48 + 6, hy + 6, pv[1], pv[2] - 9, pv[2] + 9))), box(-54, 54, hy + 2, hy + 12, 24, pv[2] + 9), box(-16, 16, hy + 2, hy + 12, -14, 30));
  const pin = cx(5, -61.8, 61.8, pv[1], pv[2], 16), lugs = U(...[-1, 1].map(s => box(s * 62 - 6, s * 62 + 6, pv[1] - 14, pv[1] + 14, 50, 88)));
  const hinge = U(cy(17.2, hy - 11, hy, 0, 0, 40), rbox(-29, 29, hy - 1.2, hy + 1.7, -8, 17, 6), box(-9, 9, hy - 1, hy + 1.7, -21, 0));
  const all = 'head motor s0 s1 s2 cup d0 d1 arm hinge', dn = y0 - 76 - (H + 5) - .6, dn2 = hy - 1.2 - (H + 19) - .4;
  const hd = U(head, lugs, pin);
  return { slide: 'bore, then press the hinge', view: [.45, .3],
    pieces: { base: P(base, 'paint'), table: P(table, 'pale'), fence: P(fence, 'alu'), t0: P(stops[0], 'black'), t1: P(stops[1], 'black'), column: P(column, 'steel'), head: P(hd, 'paint'), motor: P(mot, 'dark'), hub: P(hub, 'black'), s0: P(sp[0], 'steel'), s1: P(sp[1], 'steel'), s2: P(sp[2], 'steel'), cup: P(cup, 'bright'), d0: P(small[0], 'bright'), d1: P(small[1], 'bright'), door: P(door, 'ash'), arm: P(up(D(arm, cx(5.3, -70, 70, pv[1], pv[2], 16))), 'dark'), hinge: P(up(hinge), 'bright') },
    steps: [{ turn: [['s0 d0', [xs[0], 0, 9.5], [0, 1, 0], -700], ['s1 cup', [0, 0, 0], [0, 1, 0], -360], ['s2 d1', [xs[2], 0, 9.5], [0, 1, 0], -700], ['hub', [0, y0 + 95, -170], [1, 0, 0], 60]], move: [[all + ' hub', [0, -dn, 0]]] },
      { turn: [['hub', [0, y0 + 95 - dn, -170], [1, 0, 0], -60]], move: [[all + ' hub', [0, dn, 0]]], share: .7 }, { turn: [['arm hinge', pv, [1, 0, 0], 170]], share: .8 },
      { turn: [['hub', [0, y0 + 95, -170], [1, 0, 0], 50]], move: [[all + ' hub', [0, -dn2, 0]]] }] };
};

M['pocket-hole-machine'] = () => {
  // The board lies on the table, its end against the fence at z = 0. The bit comes up through the table at 15 degrees.
  const H = 240, t = 19, q = rad(15), a = [0, sin(q), -cos(q)], back = a.map(v => -v), ex = H + t / 2, at = (s, x = 0) => [x, ex - s * sin(q), s * cos(q)]; // s: distance back from the middle of the end
  const cheek = s => side([[-150, 0], [412, 0], [412, 165], [395, 175], [300, 175], [170, H - 24], [-150, H - 24]], 12, 2, s * 170, { holes: [[[-105, 45], [365, 45], [365, 130], [270, 135], [150, H - 65], [-105, H - 65]]] });
  const frame = U(cheek(-1), cheek(1), box(-170, 170, 4, 24, -146, -120), box(-170, 170, 4, 24, 370, 396), rod(at(404, -170), at(404, 170), 9, 18), ...[-1, 1].map(s => U(rod(at(162, s * 62), at(404, s * 62), 7, 16), box(s * 62 - 11, s * 62 + 11, at(162)[1] - 9, H - 23.9, at(162)[2] - 10, at(162)[2] + 10))));
  const table = D(rbox(-300, 300, H - 23.7, H, -150, 160, 12), rod(at(24), at(300), 21, 28));
  const fence = box(-300, 300, H + .3, H + 36, -40, -.4);
  const pocket = x => U(rod(at(19), at(120), 5.6, 24), rod(at(-20), at(21), 2.6, 16)).translate([x, 0, 0]);
  const wood = D(box(-45, 45, H + .3, H + t, 0, 235), pocket(0), pocket(-26));
  const s0 = 75, bit = along(U(cy(2.1, 0, 20, 0, 0, 14), drill(5, 74, { pitch: 7, fl: 60 }).translate([0, 18.5, 0])), at(s0), back); // thin pilot in front, wide step behind
  const mot = along(U(turn([[12, 0], [18, 6], [18, 80], [36, 90], [36, 99]], 28), motor(39, 125).translate([0, 98, 0]), rbox(-76, 76, 81, 92, -13, 13, 12)).subtract(U(...[-1, 1].map(s => cy(7.5, 50, 100, s * 62, 0, 20)))), at(s0 + 92.8), back);
  const pv = [0, 60, 330], hand = U(cx(9, -206, 206, 60, 330, 20), ...[-1, 1].map(s => rod([s * 198, 60, 330], [s * 198, 330, 400], 8, 16)), cx(11, -210, 210, 330, 400, 20));
  const lugs = U(...[-1, 1].map(s => side([...arc(330, 60, 22, 0, 180, 10), [300, 20], [360, 20]], 12, 0, s * 170))), body = D(U(frame, lugs), cx(9.4, -300, 300, 60, 330, 20));
  const arm = D(U(box(-26, 26, H + .3, H + 14, -125, -45), box(-14, 14, H + 10, H + 130, -110, -70), hull([[-14, H + 105, -110], [14, H + 105, -110], [-14, H + 140, -110], [14, H + 140, -110], [-14, H + 118, 70], [14, H + 118, 70], [-14, H + 140, 70], [14, H + 140, 70]]), cy(20, H + 92, H + 150, 0, 60)), cy(9.3, H, H + 200, 0, 60, 24));
  const pad = U(cy(24, H + t + 8, H + t + 20, 0, 60), cy(9, H + t + 19, H + 190, 0, 60, 24), ball(17, 0, H + 195, 60));
  const mv = a.map(v => v * (s0 - 2)), bk = mv.map(v => -v);
  return { slide: 'bore, then turn the board', view: [.8, .5],
    pieces: { body: P(body, 'paint'), table: P(table, 'alu'), fence: P(fence, 'dark'), wood: P(wood, 'ash', 'z'), bit: P(bit, 'bright'), motor: P(mot, 'dark'), hand: P(hand, 'black'), arm: P(arm, 'dark'), pad: P(pad, 'steel') },
    steps: [{ move: [['pad', [0, -7.7, 0]]], share: .3 }, { turn: [['bit', at(0), a, 900], ['hand', pv, [1, 0, 0], 25]], move: [['bit motor', mv]] }, { turn: [['hand', pv, [1, 0, 0], -25]], move: [['bit motor', bk]], share: .7 },
      { move: [['pad', [0, 7.7, 0]]], share: .3 }, { move: [['wood', [0, 5, 105]]], share: .5 }, { move: [['wood', [0, 50, 30]]], share: .3 }, { turn: [['wood', [0, H + 82, 0], [0, 0, 1], 180]] }] };
};

/* ---------- mortisers ---------- */
// Square hollow chisel, corners down at 0, with its chip window.
const squareChisel = (w, L) => D(U(box(-w / 2, w / 2, 0, L, -w / 2, w / 2), cy(w * .62, L, L + 34, 0, 0, 32), cy(w * .85, L - .1, L + 7.8)), cy(w * .43, -1, L + 40, 0, 0, 24), turn([[w * .43, w * .55], [w * .75, -.02]].reverse(), 24), box(-w * .17, w * .17, w * 1.2, L * .82, 0, w));
M['hollow-chisel-mortiser'] = () => {
  const H = 780, C = 25, D0 = 118, cz0 = -190; // table top, chisel, stroke shown
  const base = U(cast([500, -170, 170, -320, 120, 26], [538, -170, 170, -320, 120, 26], [560, -155, 155, -305, 105, 20]));
  const column = D(U(rbox(-70, 70, 560.3, 1130, -285, -165, 16)), ...[-1, 1].map(s => prismY([[s * 71, -190], [s * 71, -172], [s * 48, -190]], 860, 1131)));
  const kneeB = U(hull([[-70, 562, -80], [70, 562, -80], [-70, 640, -164], [70, 640, -164], [-70, 562, -164], [70, 562, -164], [-70, 700, -164], [70, 700, -164], [-90, 700, 40], [90, 700, 40], [-90, 660, 40], [90, 660, 40]]).add(box(-120, 120, 700, 722, -164, 90)));
  const saddle = U(box(-110, 110, 722.3, 742, -120, 85), box(-60, 60, 741.9, H - 24, -90, 80)), table = U(rbox(-229, 229, H - 23.7, H, -100, 110, 8), box(-229, 229, H - 1, H + 70, -100, -55));
  const wT = H + 92, wood = D(box(-330, 210, H + .3, wT, -54.7, 5), box(-113, 13.3, wT - 62, wT + 1, -13.3 - 12, 13.3 - 12)); // the chisel stands at z = -12
  const jaw = U(box(-60, 60, H + 6, H + 66, 5.3, 20), cz(9, 19, 100, 0, H + 36, 20)), nut = D(box(-26, 26, H + .3, H + 62, 62, 84), cz(9.4, 50, 100, 0, H + 36, 20));
  const w1 = along(handwheel(31, { spokes: 3 }), [0, H + 36, 100.2], [0, 0, 1]), w2 = wheel(74, [240.4, 731, -20], [1, 0, 0]), sh2 = cx(9, 110.3, 240.2, 731, -20, 20);
  const post = cy(10, H + 70.3, H + 270, 150, -78, 24), fork = D(U(cy(20, H + 128, H + 160, 150, -78, 28), hull([[140, H + 136, -78], [160, H + 136, -78], [140, H + 152, -78], [160, H + 152, -78], [60, H + 98, -12], [60, H + 112, -12], [70, H + 98, -24], [70, H + 112, -24]]), box(-34, 72, wT + .3, wT + 14, -44, 20)), box(-60, 19, wT - 1, wT + 20, -28, 4), cy(10.4, H, H + 300, 150, -78, 24));
  const y0 = wT + 20, z = -12, top = y0 + 118; // chisel corners, underside of the head
  const head = D(U(rbox(-62, 62, top, top + 150, -162, 60, 18), rbox(-92, 92, top - 40, top + 120, -240, -140, 10)), rbox(-70.4, 70.4, 0, 1200, -285.4, -164.6, 16), cy(22, top - 1, top + 160, 0, z), rbox(-44, 44, top + 45, top + 118, -44, 80, 8), box(-93, 93, 0, 2000, -300, -238), cy(21.4, top - 1, top + 45, 0, z));
  const gib = U(...[-1, 1].map(s => prismY([[s * 70.5, -188.6], [s * 70.5, -173.4], [s * 52, -188.6]], top - 40, top + 120)));
  const hd = U(head, gib), chis = squareChisel(C, 110).translate([0, y0, z]), aug = U(drill(10, 171.2, { flute: .6, pitch: 5, fl: 120, shank: 9 }).translate([0, y0 - 2, z]));
  const chk = U(chuck(20, 58)).translate([0, y0 + 174.6, z]).subtract(cy(30, top + 116, top + 300, 0, z)), mot = motor(78, 200).translate([0, top + 150.4, z]);
  const quillPlug = D(cy(21, top + .2 + 0, top + 44, 0, z), cy(C * .62 + .3, top - 1, top + 60, 0, z)); // bush that holds the chisel
  const hub = feedHub(28, 40, 430, [20], { lean: 60, r: 10, ball: 22 }).translate([92.4, top + 40, -190]);
  const mv = 'head motor chisel auger chuck bush hub';
  return { slide: 'pull the lever', view: [.6, .24],
    pieces: { base: P(base, 'paint'), column: P(column, 'iron'), knee: P(kneeB, 'paint'), saddle: P(saddle, 'iron'), table: P(table, 'iron'), wood: P(wood, 'ash'), jaw: P(jaw, 'steel'), nut: P(nut, 'iron'), w1: P(w1, 'dark'), sh2: P(sh2, 'steel'), w2: P(w2, 'dark'), post: P(post.mirror([1, 0, 0]), 'steel'), fork: P(fork.mirror([1, 0, 0]), 'dark'), head: P(hd, 'paint'), motor: P(mot, 'dark'), bush: P(quillPlug, 'steel'), chisel: P(chis, 'bright'), auger: P(aug, 'steel'), chuck: P(chk, 'steel'), hub: P(hub, 'black') },
    steps: [{ turn: [['auger chuck', [0, 0, z], [0, 1, 0], -1080], ['hub', [0, top + 40, -190], [1, 0, 0], 78]], move: [[mv, [0, -80, 0]]] }] };
};

M['chain-mortiser'] = () => {
  // clamped on a beam; the chain runs in the plane of the drawing and goes down into the wood
  const B = 160, cw = 28, bw = 40, X = 34; // chain set 28 wide, 40 long; X: where it stands in the mortise
  const beam = D(box(-430, 430, 0, B, -80, 80), U(box(-54, 54.5, 38, B + 1, -15, 15), cz(20.5, -15, 15, 34, 38, 36), cz(20.5, -15, 15, -33.5, 38, 36), box(-33, 34, 17.5, 40, -15, 15)));
  const plateB = D(U(rbox(-190, 190, B + .3, B + 14, -104, 104, 14), ...[-1, 1].map(s => cy(26, B + 13, B + 44, s * 150, 0, 32)), ...[-1, 1].map(s => rbox(-120, 120, B - 70, B + 14, s * 98 - 6, s * 98 + 6, 5))), rbox(-70, 78, B - 1, B + 20, -34, 34, 8), ...[-1, 1].map(s => cy(13.2, B - 5, B + 60, s * 150, 0, 28)), ...[-70, 70].map(x => cz(8.3, 80, 120, x, B - 40, 20)));
  const cols = [-1, 1].map(s => U(cy(13, B + .4, B + 480, s * 150, 0, 28))), bridge = rbox(-178, 178, B + 480.3, B + 504, -26, 26, 18);
  const screws = [-70, 70].map(x => U(cz(8, 88, 150, x, B - 40, 20), cz(18, 80.2, 89, x, B - 40, 24), along(U(cylY(11, 0, 14, 20), rod([-42, 7, 0], [42, 7, 0], 5, 12)), [x, B - 40, 149], [0, 0, 1])));
  const bot = B + 24; // the end of the chain above the wood at rest
  const cyU = bot + 228, r = bw / 2 - 8, cyL = bot + bw / 2; // end wheels of the chain
  const loop = q => CrossSection.hull([CrossSection.circle(r + q, 32).translate([X, cyU]), CrossSection.circle(r + q, 32).translate([X, cyL])]);
  const bar = Manifold.extrude(loop(-1.2), 9).translate([0, 0, -4.5]).add(cz(6, -7, 7, X, cyL, 20)), band = Manifold.extrude(loop(3.4).subtract(loop(0)), 16).translate([0, 0, -8]);
  const Ls = cyU - cyL, per = 2 * Ls + 2 * PI * (r + 2), n = 22, tooth = (i) => { const d = per * i / n, up = d < Ls, a = up ? 0 : d < Ls + PI * (r + 2) ? (d - Ls) / (r + 2) : PI, q = up ? cyL + d : a < PI ? cyU : 0; let m = prismZ([[r + 1, -8], [r + 3, -8], [bw / 2, 5], [bw / 2 - 2, 8], [r + 1, 8]], i % 2 ? -cw / 2 : -2, i % 2 ? 2 : cw / 2);
    if (up) return m.translate([X, q, 0]); if (a < PI) return m.rotate([0, 0, a * 180 / PI]).translate([X, cyU, 0]); const e = d - Ls - PI * (r + 2); if (e < Ls) return m.rotate([0, 0, 180]).translate([X, cyU - e, 0]); return m.rotate([0, 0, 180 + (e - Ls) / (r + 2) * 180 / PI]).translate([X, cyL, 0]); };
  const chain = U(band, ...Array.from({ length: n }, (_, i) => tooth(i)));
  // the slide: a housing round the top of the chain, sleeves on the columns, motor behind, lever hub at the front
  const hy = cyU - 34, house = D(U(rbox(X - 46, X + 46, hy, cyU + 46, -36, 36, 14, 'z'), box(-150, 150, hy + 14, hy + 60, -20, 20), ...[-1, 1].map(s => cy(27, hy - 6, hy + 84, s * 150, 0, 32))), rbox(X - 27, X + 27, hy - 1, cyU + 28, -17, 17, 8), ...[-1, 1].map(s => cy(13.4, 0, 1000, s * 150, 0, 28)), cz(9.6, -60, 0, X, cyU, 24));
  const shaft = cz(9.2, -36.2, -7, X, cyU, 24), wheelU = cz(r - 1.6, -7.5, 7.5, X, cyU, 28);
  const mot = motor(66, 170).rotate([-90, 0, 0]).translate([X, cyU + 6, -36.4]);
  const grip = U(rod([-150, hy + 40, 27.2], [-150, hy + 40, 60], 10, 18), cx(15, -205, -118, hy + 40, 66, 20));
  const pv = [150, hy + 40, 27.4], hub = U(cz(24, 27.4, 58, 150, hy + 40, 28), rod([150, hy + 40, 48], [60, hy + 300, 74], 8, 16), rod([84, hy + 230, 67], [55, hy + 314, 75.5], 13, 20));
  const mv = 'house bar chain motor grip hub sprocket', g2 = plate(roundRect(X - 48, X + 48, B + 14.3, B + 96, 8), 41, 44); // clear guard in front of the chain
  const bar2 = D(bar, cz(r + 0, -20, 20, X, cyU, 28));
  const spro = U(wheelU, shaft);
  return { slide: 'push the chain down', view: [-.45, .3],
    pieces: { beam: P(beam, 'ash'), plate: P(plateB, 'paint'), c0: P(cols[0], 'bright'), c1: P(cols[1], 'bright'), bridge: P(bridge, 'paint'), s0: P(screws[0], 'steel'), s1: P(screws[1], 'steel'), house: P(house, 'paint'), bar: P(bar2, 'steel'), chain: P(chain, 'dark'), sprocket: P(spro, 'steel'), motor: P(mot, 'dark'), grip: P(grip, 'black'), hub: P(hub, 'black'), guard: P(g2, 'clear') },
    steps: [{ turn: [['hub', pv, [0, 0, 1], 62]], move: [[mv, [0, -(bot - 18.6), 0]]] }] };
};

M['slot-mortiser'] = () => {
  // the bit points along +x; the table carries the wood onto it and moves it from side to side (z)
  const H = 800, ax = H + 26; // table top, height of the bit
  const base = U(cast([400, -330, 330, -210, 210, 20], [436, -330, 330, -210, 210, 20], [458, -300, 300, -185, 185, 16], [630, -270, 270, -150, 150, 16], [650, -350, 330, -170, 170, 12], [676, -350, 330, -170, 170, 12]), rbox(-340, -96, 670, ax - 70, -60, 60, 12));
  const mot = U(motor(66, 220).rotate([0, 0, 90]).translate([-118, ax, 0]), cx(16, -119, -92, ax, 0, 24)), ch = U(chuck(24, 54).rotate([0, 0, 90]).translate([-37.6, ax, 0])), bit = U(...[drill(8, 90, { pitch: 9, flute: .55, point: .08 }).rotate([0, 0, 90]).translate([53, ax, 0])]).subtract(cx(40, -60, -33.1, ax, 0));
  const knee = U(box(24, 340, 676.3, 700, -110, 110), box(30, 334, 699, 716, -90, 90)), way = U(...[-60, 60].map(z => cx(10, 32, 330, 727, z, 20)), ...[30, 320].map(x => box(x, x + 14, 716.1, 740, -86, 86))); // rails for the depth feed
  const saddle = D(U(box(100, 260, 716.3, 744, -84, 84), ...[130, 230].map(x => cz(9, -230, 230, x, 757, 20)), ...[-230, 214].map(z => box(110, 250, 743.9, 768, z, z + 16)), box(110, 250, 730, 743.9, -230, 230)), ...[-60, 60].map(z => cx(10.4, 0, 400, 727, z, 20)));
  const table = D(U(rbox(78, 282, H - 22, H, -254, 254, 10), box(100, 260, 745, H - 21, -80, 80)), ...[130, 230].map(x => cz(9.4, -300, 300, x, 757, 20)), box(172, 184, H - 9, H + 1, -255, 255));
  const wood = D(box(88, 172, H + .3, H + 52, -240, 240), U(box(0, 134, ax - 8.7, ax + 8.7, -46, 46), ...[-46, 46].map(z => cx(8.7, 0, 134, ax, z, 24)))), fence = box(172.3, 188, H + .3, H + 34, -250, 250);
  const post = U(box(190, 250, H + .3, H + 16, -40, 40), box(204, 240, H + 10, H + 175, -18, 18), hull([[204, H + 130, -18], [204, H + 130, 18], [204, H + 172, -18], [204, H + 172, 18], [130, H + 140, -18], [130, H + 140, 18], [130, H + 166, -18], [130, H + 166, 18]]), cy(22, H + 126, H + 172, 132, 0)), pst = D(post, cy(9.4, H + 60, H + 200, 132, 0, 24));
  const screw = U(cy(9, H + 62, H + 200, 132, 0, 24), cy(26, H + 52.3, H + 64, 132, 0), rod([92, H + 194, 0], [172, H + 194, 0], 6, 14));
  const l1 = U(cz(10, 230.2, 262, 245, 737, 20), rod([245, 737, 252], [440, 860, 190], 8, 16), ball(19, 440, 860, 190)), l2 = U(box(150, 210, H - 20, H - 4, 254.2, 268), rod([180, H - 12, 262], [150, H + 60, 400], 8, 16), ball(19, 150, H + 60, 400));
  const w = along(handwheel(75, { spokes: 4, crank: true }), [200, 565, 196], [0, 0, 1]), ws = cz(10, 140, 195.8, 200, 565, 20);
  const bs = D(U(base, hull([[165, 520, 140], [235, 520, 140], [165, 600, 140], [235, 600, 140], [175, 530, 160], [225, 530, 160], [175, 590, 160], [225, 590, 160]])), cz(10.4, 130, 300, 200, 565, 20));
  const tb = 'table wood fence post screw l2', all = tb + ' saddle l1';
  return { slide: 'feed the wood', view: [-.75, .5],
    pieces: { base: P(bs, 'paint'), motor: P(mot, 'dark'), chuck: P(ch, 'steel'), bit: P(bit, 'bright'), knee: P(knee, 'iron'), way: P(way, 'bright'), saddle: P(saddle, 'iron'), table: P(table, 'iron'), wood: P(wood, 'ash', 'z'), fence: P(fence, 'steel'), post: P(pst, 'dark'), screw: P(screw, 'steel'), l1: P(l1, 'black'), l2: P(l2, 'black'), wheel: P(w, 'dark'), ws: P(ws, 'steel') },
    steps: [{ move: [[tb, [0, 0, 45.4]]], share: .4 }, { turn: [['bit chuck', [0, ax, 0], [1, 0, 0], 900]], move: [[all, [-24, 0, 0]]], share: .8 }, { turn: [['bit chuck', [0, ax, 0], [1, 0, 0], 900]], move: [[tb, [0, 0, -90.8]]] }, { turn: [['bit chuck', [0, ax, 0], [1, 0, 0], 900]], move: [[all, [-24, 0, 0]]], share: .5 }, { turn: [['bit chuck', [0, ax, 0], [1, 0, 0], 900]], move: [[tb, [0, 0, 90.8]]] }] };
};

M['swing-chisel-mortiser'] = () => {
  // drawn with the front cover off: the crank swings the arm that holds the footed chisel, and the head goes down
  const H = 640, wT = H + 76, up = 28, z = 0, pv = [0, wT + up + 330, z]; // table top, wood top, chisel above the wood, pivot of the arm
  const base = U(cast([400, -210, 210, -300, 200, 26], [436, -210, 210, -300, 200, 26], [458, -185, 185, -275, 175, 20], [540, -130, 130, -260, 60, 20], [H - 60, -130, 130, -260, 60, 20], [H - 34, -190, 190, -260, 130, 16]), rbox(-110, 110, 420, 1310, -290, -150, 24));
  const ways = U(...[-1, 1].map(s => box(s * 70 - 16, s * 70 + 16, H + 130, 1290, -149.7, -126)));
  const table = U(rbox(-300, 300, H - 33.7, H, -120, 130, 10), box(-300, 300, H - 1, wT - 12, -78, -38));
  const cw = 14, wood = D(box(-360, 330, H + .3, wT, -37.7, 34), box(-51, 51, wT - 52, wT + 1, -cw / 2 - .8, cw / 2 + .8));
  const jaw = box(-80, 80, H + 8, wT - 10, 34.3, 50), scr = U(cz(9, 50.2, 160, 0, H + 38, 20)), nut = D(box(-26, 26, H + .3, H + 62, 80, 104), cz(9.4, 60, 120, 0, H + 38, 20)), w = along(handwheel(36, { spokes: 3 }), [0, H + 38, 160.2], [0, 0, 1]);
  const y0 = wT + up + 130, head = D(U(rbox(-125, 125, y0, y0 + 300, -100, -62, 12), box(-125, 125, y0, y0 + 300, -100, -20), box(-90, 90, y0 + 20, y0 + 280, -125.7, -99)), box(-111, 111, y0 - 1, y0 + 286, -60, 0)), pins = U(cz(13, -61, 8, 0, pv[1], 28), box(-1, 1, pv[1] - 1, pv[1] + 1, -60, 0));
  const e = 8, kx = -68, ky = pv[1] - 110, crank = U(cz(40, -59.6, -46, kx, ky, 40), cz(8, -47, -8, kx, ky + e, 20)); // crank pin sits off the centre
  const link = D(U(box(kx, -2, ky + e - 9, ky + e + 9, -44, -34), cz(17, -44, -34, kx, ky + e, 28), cz(15, -44, -34, 0, ky + e, 28)), cz(9.2, -60, 0, kx, ky + e, 20), cz(7.8, -60, 0, 0, ky + e, 20));
  const arm = D(U(plate([...arc(0, pv[1], 28, 0, 180, 16), [-20, wT + up + 150], [-24, wT + up + 140], [-24, wT + up + 84], [24, wT + up + 84], [24, wT + up + 140], [20, wT + up + 150]], -30, 4), cz(7, -45, -29, 0, ky + e, 20)), cz(13.4, -100, 100, 0, pv[1], 28), box(-14.3, 14.3, wT, wT + up + 134, -7.3, 20));
  const f = wT + up, chis = prismZ([[-20, f], [20, f], [22, f + 6], [13, f + 14], [13.9, f + 40], [13.9, f + 133.7], [-13.9, f + 133.7], [-13.9, f + 40], [-13, f + 14], [-22, f + 6]], -cw / 2, cw / 2), bolts = U(...[96, 120].map(y => cz(6, 9.1, 15, 0, f + y, 6))), strap = box(-24, 24, f + 86, f + 130, 4.2, 9).subtract(box(-14.3, 14.3, 0, 2000, 0, 7.3));
  const mot = motor(68, 180).translate([0, y0 + 312.2, -48]), seat = rbox(-78, 78, y0 + 299.8, y0 + 312, -100, 26, 12), hd = U(head, pins, seat);
  const ph = t => 2 * PI * 4 * t, tilt = t => Math.asin(e * (1 - cos(ph(t))) / LL), X = t => e * sin(ph(t)) - LL * (1 - cos(tilt(t))), swing = t => Math.asin(X(t) / (110 - e)) * 180 / PI, N = 'arm chisel bolts strap', down = 37, LL = -kx; // the pin of the crank, the link and the arm move together
  return { slide: 'swing the chisel', view: [.4, .24],
    pieces: { base: P(base, 'paint'), ways: { ...P(ways, 'steel'), many: true }, table: P(table, 'iron'), wood: P(wood, 'ash'), jaw: P(jaw, 'steel'), scr: P(scr, 'steel'), nut: P(nut, 'iron'), wheel: P(w, 'dark'), head: P(hd, 'paint'), crank: P(crank, 'steel'), link: P(link, 'dark'), arm: P(arm, 'iron'), chisel: P(chis, 'bright'), strap: P(strap, 'steel'), bolts: { ...P(bolts, 'dark'), many: true }, motor: P(mot, 'dark') },
    steps: [0, -down].map(o => ({ path: [[N, [0, pv[1] + o, 0], [0, 0, 1], t => ({ deg: swing(t) })], ['link', [0, ky + e + o, 0], [0, 0, 1], t => ({ deg: tilt(t) * 180 / PI, d: [X(t), 0, 0] })], ['crank', [kx, ky + o, 0], [0, 0, 1], t => ({ deg: -360 * 4 * t })]], move: [['head motor crank link ' + N, [0, -down, 0]]] })) };
};

M['foot-mortiser'] = () => {
  // wooden frame; the treadle pulls the ram down through two rods, a springy pole lifts it again
  const T0 = 620, wT = T0 + 78, up = 40, d = 70, pz = -330, ty = 170, rz = 126; // bed, wood top, chisel above the wood, stroke, treadle pivot, rods
  const frame = [-1, 1].map(s => D(U(side([[-380, 0], [330, 0], [330, 45], [250, 85], [-300, 85], [-380, 60]], 80, 5, s * 250), box(s * 250 - 25, s * 250 + 25, 40, 215, pz - 28, pz + 28)), cx(10.4, -300, 300, ty, pz, 20))), post = [-1, 1].map(s => box(s * 250 - 38, s * 250 + 38, 85.3, 1560, -75, 5)), top = U(cbox(-330, 330, 1560.3, 1640, -80, 10, 4), box(-318, -262, 1562, 1638, 8, 100));
  const bed = cbox(-420, 420, T0 - 90, T0, 5.3, 112, 4), rail = box(-211.7, 211.7, 230, 310, -65, -25);
  const g = [1010, 1230].map(y => D(U(box(-211.7, 211.7, y, y + 60, -70, 0), box(-90, 90, y, y + 60, -1, 118)), box(-38.6, 38.6, y - 1, y + 61, 28, 106.2)));
  const ram = D(box(-38, 38, 980, 1540, 28.4, 105.8), cy(13.3, 970, 1052, 0, 67, 24));
  const sock = U(cy(13, 975, 1051.7, 0, 67, 24), turn([[14, 0], [24, 8], [26, 30], [26, 74]], 32).translate([0, 905.8, 67]), rod([0, 962, 67], [0, 962, 158], 6, 14), ball(13, 0, 962, 160, 16));
  const y = wT + up, w = 14, chis = U(hull([[-w, y + 34, 57], [w, y + 34, 57], [-w, y, 57], [w, y, 57], [-w, y + 34, 80], [w, y + 34, 80]]), box(-w, w, y + 33.9, 905.6, 57, 80)); // flat face toward the back
  const wood = D(cbox(-350, 330, T0 + .3, wT, 26, 104, 1), box(-90, 16, wT - 42, wT + 1, 56, 81));
  const hook = [-1, 1].map(s => D(U(box(s * 230 - 16, s * 230 + 16, T0 - 60, wT + 58, 112.3, 126), box(s * 230 - 16, s * 230 + 16, wT + 40, wT + 58, 55, 126)), cy(8.3, wT, wT + 100, s * 230, 72, 20))), hs = [-1, 1].map(s => U(cy(8, wT + 10, wT + 92, s * 230, 72, 20), cy(22, wT + .3, wT + 12, s * 230, 72, 24), rod([s * 230 - 38, wT + 88, 72], [s * 230 + 38, wT + 88, 72], 5, 12)));
  const cross = cbox(-160, 160, 1420, 1470, 106.1, 146, 3), pull = [-1, 1].map(s => U(cy(8, ty - 26, 1500, s * 128, rz, 20), cx(5, s * 128 - 22, s * 128 + 22, ty - 23.2, rz, 14), along(hexHead(15, 10), [s * 128, 1470.2, rz], [0, 1, 0]))), crossB = D(cross, ...[-1, 1].map(s => cy(8.3, 1400, 1500, s * 128, rz, 20)));
  const tr = D(U(...[-1, 1].map(s => box(s * 128 - 20, s * 128 + 20, ty - 18, ty + 18, pz - 30, 350))), ...[-1, 1].map(s => box(s * 128 - 10, s * 128 + 10, ty - 30, ty + 30, rz - 22, rz + 26)), cx(10.4, -300, 300, ty, pz, 20)), shaft = cx(10, -280, 280, ty, pz, 20);
  const board = cbox(-190, 190, ty + 18.2, ty + 44, 262, 370, 4), arms = tr.decompose();
  const pole = hull([[-318, 1638.3, 45], [-318, 1638.3, 89], [-318, 1664, 45], [-318, 1664, 89], [40, 1638.3, 52], [40, 1638.3, 82], [40, 1652, 52], [40, 1652, 82]]), strap = box(-1.5, 1.5, 1540.2, 1638, 50, 84);
  const mv = 'ram sock chisel cross r0 r1 strap', q = -Math.asin((d - 1.5) / 262) * 180 / PI, k = -Math.asin(d / (rz - pz)) * 180 / PI;
  return { slide: 'press the treadle', view: [.5, .2],
    pieces: { f0: P(frame[0], 'oak', 'z'), f1: P(frame[1], 'oak', 'z'), p0: P(post[0], 'oak', 'y'), p1: P(post[1], 'oak', 'y'), top: P(top, 'oak'), rail: P(rail, 'oak'), bed: P(bed, 'oak'), g0: P(g[0], 'oak'), g1: P(g[1], 'oak'), ram: P(ram, 'beech', 'y'), sock: P(sock, 'iron'), chisel: P(chis, 'bright'), wood: P(wood, 'ash'), h0: P(hook[0], 'iron'), h1: P(hook[1], 'iron'), hs0: P(hs[0], 'steel'), hs1: P(hs[1], 'steel'), cross: P(crossB, 'oak'), r0: P(pull[0], 'iron'), r1: P(pull[1], 'iron'), a0: P(arms[0], 'oak', 'z'), a1: P(arms[1], 'oak', 'z'), shaft: P(shaft, 'iron'), board: P(board, 'oak'), pole: P(pole, 'ash'), strap: P(strap, 'leather') },
    steps: [{ turn: [['a0 a1 board', [0, ty, pz], [1, 0, 0], -k], ['pole', [-262, 1638.3, 0], [0, 0, 1], q]], move: [[mv, [0, -d - .4, 0]]] }] };
};
