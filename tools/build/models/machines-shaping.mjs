// Machines that shape, cut joints and follow a computer. The front looks along +z; helpers come from machines-boring.mjs.
import { P, U, D, I, CrossSection, Manifold, box, cbox, rbox, prismX, prismY, prismZ, hull, cylY, cylZ, turn, tube, ball, along, rod, pillow, plate, loft, sweep, wire, spline, circle, arc, roundRect, hexHead, handwheel, motor, roundBlade, belt, rad } from '../shapes.mjs';
import { cx, cy, cz, T, cast, side, lid, capsule, drill, chuck, feedHub, wheel, legs } from './machines-boring.mjs';
const M = {}; export default M;
const { sin, cos, PI, max, min, round, hypot } = Math;

/* ---------- helpers ---------- */
// Hand-held router standing on its base: y up from the sole. Returns the parts that make it.
const router = (o = {}) => {
  const base = U(D(U(turn([[78, 0], [78, 7], [74, 10]], 48), tube(44.4, 53, 9, 74, 40)), cylY(o.hole || 20, -1, 12, 28), box(-26, 26, 14, 50, 0, 90), box(-26, 26, 14, 50, -90, 0)), ...(o.knobs === false ? [] : [-1, 1].map(s => hull([[s * 50, 36, -10], [s * 50, 36, 10], [s * 50, 56, -10], [s * 50, 56, 10], [s * 84, 42, -8], [s * 84, 42, 8], [s * 84, 54, -8], [s * 84, 54, 8]]))));
  const body = U(turn([[30, 34], [44, 40], [44, 150], [47, 154], [47, 196], [40, 208], [22, 212]], 40), cylY(14, 24, 35, 24), ...Array.from({ length: 10 }, (_, i) => box(-2, 2, 160, 190, 46, 48.6).rotate([0, i * 36, 0])));
  const knobs = [-1, 1].map(s => turn(spline([[10, 0], [10, 0], [12, 8], [20, 24], [21, 36], [14, 46], [3, 49]], 4), 24).translate([s * 76, 55, 0]));
  const collet = U(prismY(circle(12.5, 6), 11, 23.8), cylY(9, 6, 12, 20)); return { base, body, knobs, collet };
};
// Groove or cut along a line of points [x, z]: a round tool of radius r carried along it, as an outline to extrude.
const track = (pts, r, closed, n = 16) => { const c = pts.map(([x, z]) => CrossSection.circle(r, n).translate([x, z])), out = []; for (let i = 0; i + (closed ? 0 : 1) < c.length; i++) out.push(CrossSection.hull([c[i], c[(i + 1) % c.length]])); return CrossSection.union(out); };
const groove = (pts, r, y0, y1, closed) => Manifold.extrude(track(pts.map(([x, z]) => [x, -z]), r, closed), y1 - y0).rotate([-90, 0, 0]).translate([0, y0, 0]);

/* ---------- shapers and routers ---------- */
M['spindle-moulder'] = () => {
  const H = 864, up = 56;
  const cab = U(cast([0, -330, 330, -300, 300, 20], [60, -330, 330, -300, 300, 20], [84, -300, 300, -270, 270, 24], [770, -300, 300, -270, 270, 24], [800, -345, 345, -290, 290, 20], [H - 40, -345, 345, -290, 290, 20]), rbox(-200, 120, 170, 520, 262, 276, 8, 'z')).subtract(cy(98, 630, 900)).subtract(U(...[0, 1, 2, 3, 4].map(i => rbox(-150, 70, 220 + i * 26, 230 + i * 26, 270, 280, 4, 'z'))));
  const table = D(U(rbox(-406, 406, H - 14, H, -336, 336, 16), D(rbox(-406, 406, H - 39.7, H - 13, -336, 336, 16), rbox(-388, 388, H - 41, H - 12, -318, 318, 10)), D(cy(104, H - 39.7, H - 13), cy(90.6, H - 60, H + 1, 0, 0, 56)), ...[-240, 240].map(x => box(x - 5, x + 5, H - 39.7, H - 13, -330, 330))), cy(90.6, H - 60, H + 1, 0, 0, 56), box(-407, 407, H - 9.5, H + 1, 170, 189));
  const ring = D(cy(90, H - 9, H, 0, 0, 56), cy(74, H - 20, H + 1, 0, 0, 48)), ledge = tube(80, 90.4, H - 39.6, H - 9.3, 56);
  // spindle with rings, cutter block, two moulded knives
  const y0 = H - up - 4, blk = D(cy(52, y0, y0 + 60, 0, 0, 44), ...[0, 180].map(a => box(30, 70, y0 - 1, y0 + 61, 2, 20).rotate([0, a, 0])), cy(15.3, 0, 2000)), prof = [[30, y0 + 2], [69, y0 + 2], [69, y0 + 9], ...arc(69, y0 + 24, 15, 270, 180, 8), [59, y0 + 24], [59, y0 + 32], ...arc(54, y0 + 41, 14, -30, 80, 7), [50, y0 + 58], [30, y0 + 58]];
  const knives = [0, 180].map(a => prismZ(prof, 2.4, 9).rotate([0, a, 0])), wedge = [0, 180].map(a => box(30.4, 48, y0 + 4, y0 + 56, 9.3, 19.6).rotate([0, a, 0]));
  const spin = U(cy(15, y0 - 120, y0 + 104), cy(27, y0 - 22, y0 - .3), cy(27, y0 + 60.3, y0 + 72), cy(27, y0 + 72.6, y0 + 84), cy(26, y0 + 72, y0 + 73), along(hexHead(21, 15), [0, y0 + 84, 0], [0, 1, 0]), cy(34, 631, y0 - 60));
  // fence in two halves joined by the hood
  const fz = 42, cast2 = D(U(box(-380, 380, H + .3, H + 14, -96, 14), box(-380, -84, H + .3, H + 112, 0, 14), box(84, 380, H + .3, H + 112, 0, 14), ...[-300, -190, 190, 300].map(x => prismX([[H + 13, -90], [H + 13, 1], [H + 100, 1]], x - 5, x + 5))), box(-84, 84, H, H + 200, -200, 40));
  const hood = D(U(rbox(-96, 96, H + .3, H + 150, -120, -.4, 26), box(-96, 96, H + 114, H + 150, -30, 40), cz(48, -200, -100, 0, H + 80, 36)), rbox(-83.6, 83.6, H, H + 142, -108, 60, 16), cz(44, -260, -100, 0, H + 80, 36), box(-120, -83.6, H, H + 114, -122, 60), box(83.6, 120, H, H + 114, -122, 60));
  const hoodF = U(hood, ...[-1, 1].map(s => box(s * 78.2 - 5.2, s * 78.2 + 5.2, H + .3, H + 145, -112, -.4)));
  const faces = [-1, 1].map(s => box(min(s * 82, s * 380), max(s * 82, s * 380), H + .5, H + 118, 14.3, fz)).map(f => D(f, box(-96.5, 96.5, H + 113.5, H + 130, 0, 60)));
  const vp = [0, H + 146, 46], visor = D(U(hull([[-120, H + 142, 44], [120, H + 142, 44], [-120, H + 146, 44], [120, H + 146, 44], [-120, H + 92, 118], [120, H + 92, 118], [-120, H + 88, 116], [120, H + 88, 116]]), cx(5, -120, 120, H + 146, 46, 16)), box(-200, 200, 0, 3000, 0, 40.2)).translate([0, 0, 0]).translate(vp.map(v => -v)).rotate([-95, 0, 0]).translate(vp);
  const clampK = [-1, 1].map(s => U(cy(8, H + 14.3, H + 40, s * 245, -60, 18), rod([s * 245, H + 36, -60], [s * 245 + 30, H + 50, -40], 5, 12), ball(9, s * 245 + 30, H + 50, -40, 16)));
  const wh = wheel(84, [215, 640, 300], [0, 0, 1], { spokes: 4 }), ws = U(cz(11, 276, 299.7, 215, 640, 20), cz(26, 270.3, 282, 215, 640, 28));
  const sw = rbox(-280, -225, 640, 740, 270.3, 284, 6, 'z'), btn = [cz(13, 284.2, 292, -252, 712, 24), cz(16, 284.2, 296, -252, 668, 24)];
  const mv = 'spindle block k0 k1 g0 g1';
  return { slide: 'raise the spindle', view: [.4, .62],
    pieces: { cab: P(cab, 'paint'), table: P(table, 'iron'), ledge: P(ledge, 'iron'), ring: P(ring, 'steel'), spindle: P(spin, 'steel'), block: P(blk, 'dark'), k0: P(knives[0], 'bright'), k1: P(knives[1], 'bright'), g0: P(wedge[0], 'steel'), g1: P(wedge[1], 'steel'), fence: P(cast2.decompose()[0], 'paint'), fence2: P(cast2.decompose()[1], 'paint'), hood: P(hoodF, 'paint'), f0: P(faces[0], 'beech'), f1: P(faces[1], 'beech'), visor: P(visor, 'clear'), c0: P(clampK[0], 'black'), c1: P(clampK[1], 'black'), wheel: P(wh, 'dark'), ws: P(ws, 'steel'), sw: P(sw, 'black'), b0: P(btn[0], 'paint'), b1: P(btn[1], 'red') },
    steps: [{ turn: [['wheel', [215, 640, 0], [0, 0, 1], -720], [mv, [0, 0, 0], [0, 1, 0], 360]], move: [[mv, [0, up, 0]]] }, { turn: [['visor', vp, [1, 0, 0], 95]], share: .4 }] };
};

M['router-table'] = () => {
  const H = 400, up = 24;
  const top = D(rbox(-400, 400, H - 28, H, -290, 270, 12), rbox(-153, 153, H - 9.5, H + 1, -118, 118, 8), rbox(-135, 135, H - 40, H, -100, 100, 6), box(-401, 401, H - 10, H + 1, 178, 198));
  const trackS = D(box(-400, 400, H - 9.7, H - .3, 178.3, 197.7), box(-401, 401, H - 7.5, H + 1, 182, 194)), insert = D(rbox(-152.6, 152.6, H - 9.3, H, -117.6, 117.6, 7.6), cy(36.4, 0, 1000, 0, 0, 40)), ringI = D(cy(36, H - 7, H, 0, 0, 40), cy(27.4, 0, 1000, 0, 0, 40));
  const leg = [-1, 1].flatMap(s => [-1, 1].map(q => hull([[s * 330, 0, q * 250], [s * 390, 0, q * 250], [s * 390, 0, q * 243], [s * 330, 0, q * 243], [s * 310, H - 28.4, q * 215], [s * 370, H - 28.4, q * 215], [s * 370, H - 28.4, q * 208], [s * 310, H - 28.4, q * 208]]).add(hull([[s * 384, 0, q * 250], [s * 390, 0, q * 250], [s * 390, 0, q * 190], [s * 384, 0, q * 190], [s * 364, H - 28.4, q * 215], [s * 370, H - 28.4, q * 215], [s * 370, H - 28.4, q * 155], [s * 364, H - 28.4, q * 155]]))));
  const stand = U(...leg, ...[-1, 1].map(q => box(-340, 340, H - 70, H - 28.4, q * 217.5 - 2.5, q * 217.5 + 2.5).translate([0, 0, 0])), ...[-1, 1].map(s => box(s * 370.5 - 2.5, s * 370.5 + 2.5, H - 70, H - 28.4, -205, 205)), ...[-1, 1].map(q => box(-360, 360, 110, 140, q * 240 - 4, q * 240 + 4)));
  // router upside down
  const R = router({ hole: 30, knobs: false }), fl = m => m.rotate([180, 0, 0]).translate([0, H - 9.8, 0]);
  const cage = fl(R.base), body = fl(R.body).translate([0, -up - 4, 0]), col = fl(R.collet.translate([0, 0, 0])).translate([0, -up - 4, 0]);
  const yb = H - up - 9.8 - 4 - 6 + 0, bit = U(cy(6, yb + .2, yb + 14, 0, 0, 20), D(turn([[26, yb + 13.5], [26, yb + 18], ...arc(26, yb + 34, 14, 268, 180, 8), [9, yb + 34], [9, yb + 36]], 32), ...[0, 180].map(a => box(3, 30, 0, 1000, 2.2, 30).rotate([0, a, 0]))), cy(4, yb + 34, yb + 37, 0, 0, 16), cy(9, yb + 36.6, yb + 43, 0, 0, 24));
  // fence with split faces, dust port behind, clear guard over the bit
  const fz = 0, fence = D(U(box(-390, 390, H + .3, H + 10, -110, -18), box(-390, 390, H + .3, H + 92, -28, -18), ...[-280, -120, 120, 280].map(x => prismX([[H + 9, -100], [H + 9, -20], [H + 80, -20]], x - 4, x + 4))), box(-42, 42, H - 1, H + 52, -200, 0));
  const faces = [-1, 1].map(s => box(min(s * 32, s * 390), max(s * 32, s * 390), H + .6, H + 86, -17.7, fz)), port = D(U(box(-50, 50, H + 10.3, H + 66, -84, -28.3), cz(30, -150, -80, 0, H + 38, 36)), box(-42, 42, H, H + 56, -78, -20), cz(26, -200, -70, 0, H + 38, 36));
  const gp = [0, H + 80, 5], guard = U(box(-60, 60, H + 62, H + 66, 5, 72), box(-60, 60, H + 62, H + 80, 1, 5), cx(4, -60, 60, H + 80, 4.6, 14)).translate(gp.map(v => -v)).rotate([-100, 0, 0]).translate(gp);
  const slotK = [-330, 330].map(x => U(cy(7, H + 10.3, H + 24, x, -66, 18), along(turn([[15, 0], [18, 6], [16, 16], [8, 18]], 24), [x, H + 22, -66], [0, 1, 0])));
  // featherboard: a board with springy fingers that lean with the feed (right to left)
  const fb = D(prismY([[-20, 0], [100, 0], [100, 120], [30, 120]].map(([x, z]) => [x + 60, z + 58]), H + .3, H + 18), ...Array.from({ length: 9 }, (_, i) => hull([0, 1.6].flatMap(w => [H - 1, H + 20].flatMap(y => [[50 + i * 13 + w, y, 50], [81 + i * 13 + w, y, 112]]))))), fbS = fb.decompose().sort((a, b) => b.volume() - a.volume())[0];
  const fbk = U(cy(5, H + 18.2, H + 30, 140, 190, 16).translate([0, 0, -26]), along(turn([[15, 0], [18, 6], [16, 16], [8, 18]], 24), [140, H + 18.3, 164], [0, 1, 0]));
  const pin = cy(4, H + .2, H + 26, 112, 30, 16);
  return { slide: 'raise the bit', view: [.4, .42],
    pieces: { top: P(top, 'pale'), track: P(trackS, 'alu'), insert: P(insert, 'black'), ringI: P(ringI, 'red'), stand: P(stand, 'dark'), cage: P(cage, 'alu'), body: P(body, 'plastic'), collet: P(col, 'steel'), bit: P(bit, 'bright'), fence: P(fence, 'alu'), f0: P(faces[0], 'beech'), f1: P(faces[1], 'beech'), port: P(port, 'plastic'), guard: P(guard, 'clear'), s0: P(slotK[0], 'black'), s1: P(slotK[1], 'black'), feather: P(fbS, 'ash', 'z'), fk: P(fbk, 'black'), pin: P(pin, 'steel') },
    steps: [{ turn: [['bit collet', [0, 0, 0], [0, 1, 0], 720]], move: [['bit collet body', [0, up, 0]]] }, { turn: [['guard', gp, [1, 0, 0], 100]], share: .4 }] };
};

M['pin-router'] = () => {
  const H = 860, tB = H + .6, tT = tB + 18, wT = tT + .3 + 42; // table, template, wood
  const frame = U(cast([0, -260, 260, -640, 200, 40], [50, -260, 260, -640, 200, 40], [90, -200, 200, -600, 60, 40], [300, -150, 150, -590, -285, 40], [900, -130, 130, -580, -285, 40], [1120, -130, 130, -580, -285, 40]),
    side([[-575, 1050], [-575, 1420], [-540, 1470], [-60, 1470], [60, 1440], [72, 1300], [40, 1270], [-100, 1270], [-220, 1250], [-275, 1180], [-287, 1050]], 230, 26), cy(100, 1262, 1470, 0, 0, 44)).subtract(cy(76.5, 1200, 1600, 0, 0, 48));
  const knee = U(side([[-250, 560], [-250, 800], [250, 800], [250, 770], [-120, 560]], 160, 6), box(-120, 120, 795, 812, -240, 240)), kneeF = D(knee, box(-200, 200, 500, 900, -700, -239)), pad = box(-60, 60, 570, 795, -284.4, -239.7);
  const table = D(U(rbox(-450, 450, H - 14, H, -240, 380, 20), D(rbox(-450, 450, H - 47.7, H - 13, -240, 380, 20), rbox(-432, 432, H - 50, H - 12, -222, 362, 12)), box(-110, 110, H - 47.7, H - 13, -225, 225), cy(40, H - 47.7, H - 10)), cy(5.3, 0, 2000, 0, 0, 20)), pin = U(cy(5, H - 40, H + 8, 0, 0, 20));
  // the shape: a small guitar body, traced once round
  const N = 48, raw0 = spline([[0, -165], [62, -152], [92, -105], [82, -55], [64, -15], [78, 35], [118, 85], [122, 140], [70, 188], [0, 198], [-70, 188], [-122, 140], [-118, 85], [-78, 35], [-64, -15], [-82, -55], [-92, -105], [-62, -152]], 24, true).map(([x, z]) => [z, x]), k0 = 4 * 24, raw = [...raw0.slice(k0), ...raw0.slice(0, k0)]; // lies on its side, neck end to the left; the start is the front of its waist
  const L = [0]; raw.forEach((p, i) => { const q = raw[(i + 1) % raw.length]; L.push(L[i] + hypot(q[0] - p[0], q[1] - p[1])); }); const at = s => { let i = 0; while (i < raw.length - 1 && L[i + 1] < s) i++; const a = raw[i], b = raw[(i + 1) % raw.length], k = (s - L[i]) / (L[i + 1] - L[i]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const C = Array.from({ length: N }, (_, i) => at(L.at(-1) * i / N)), S = C.map(([x, z]) => [x - C[0][0], z - C[0][1]]), ox = -C[0][0], oz = -C[0][1]; // the start stands over the pin
  const temp = D(U(rbox(ox - 270, ox + 305, tB, tT, oz - 142, oz + 142, 20)), groove(S, 6.2, tB - 1, tB + 10.5, true));
  const blank = D(box(ox - 200, ox + 235, tT + .3, wT, oz - 136, oz + 136), groove(S, 7.6, wT - 24, wT + 1, true));
  const hand = [-1, 1].map(s => { const x = ox + (s < 0 ? -247 : 282); return turn(spline([[13, 0], [13, 0], [11, 14], [17, 40], [18, 62], [9, 78], [2, 80]], 4), 24).translate([x, tT + .3, oz]); });
  const lift = 46, y0 = wT - 23.5 + lift, bit = U(I(drill(7, 60, { pitch: 7, fl: 46 }), cy(9, 0, 60)).translate([0, y0, 0])), q = y0 + 59.7;
  const quill = U(turn([[14, 0], [22, 10], [22, 34], [46, 44], [46, 60]], 36).translate([0, q, 0]), cy(75, q + 59, 1524, 0, 0, 48)), mot = motor(84, 210).translate([0, 1524.3, 0]);
  const gB = wT + lift + 2, ringG = U(D(cy(52, gB, gB + 8, 0, 0, 40), cy(42, 0, 3000, 0, 0, 40)), ...[0, 120, 240].map(a => cy(4, gB + 4, q + 58.8, 0, -49, 12).rotate([0, a, 0])));
  const ped = U(box(-40, 40, 26, 34, 200.4, 330), box(-55, 55, 30, 42, 262, 330));
  const sway = t => { const i = round(t * N) % N; return [-S[i][0], 0, -S[i][1]]; };
  const down = 'bit quill motor guard';
  return { slide: 'follow the pin', view: [.5, .42],
    pieces: { frame: P(frame, 'paint'), pad: P(pad, 'iron'), knee: P(kneeF, 'paint'), table: P(table, 'iron'), pin: P(pin, 'bright'), template: P(temp, 'beech'), wood: P(blank, 'mahogany'), h0: P(hand[0], 'black'), h1: P(hand[1], 'black'), bit: P(bit, 'bright'), quill: P(quill, 'steel'), motor: P(mot, 'dark'), guard: P(ringG, 'red'), pedal: P(ped, 'black') },
    steps: [{ turn: [['pedal', [0, 34, 200.4], [1, 0, 0], 5]], move: [[down, [0, -lift, 0]]], share: .35 }, { path: [['template wood h0 h1', [0, 0, 0], [0, 1, 0], t => ({ d: sway(t) })]], turn: [['bit', [0, 0, 0], [0, 1, 0], -1800]], share: 1 }] };
};

M['router-dovetail-jig'] = () => {
  // One bit cuts both boards at once: the drawer side stands in front, the drawer front lies on top behind it.
  const pitch = 22.2, rb = 6.35, dp = 9.5, n = 9, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch), W = n * pitch, Y = 150, tS = 13, tF = 19; // Y: top of both boards
  const zEnd = -12; // how far the bit goes into the lying board; the joint line is z = 0, the standing board is in front of it
  const cone = turn([[rb, 0], [rb - dp * Math.tan(rad(14)), dp + .02]], 24), sweepCut = x => hull([zEnd, 30].flatMap(z => { const m = cone.translate([x, Y - dp, z]).getMesh(); return Array.from({ length: m.numVert }, (_, i) => [...m.vertProperties.slice(i * 3, i * 3 + 3)]); })), cuts = U(...xs.map(sweepCut));
  const stand = D(box(-W / 2 + .4, W / 2 - .4, 1, Y, .15, tS), cuts), lie = D(box(-W / 2 + .4, W / 2 - .4, Y - tF, Y, -170, -.15), cuts);
  const body = U(box(-250, 250, 60, Y - tF - .3, -150, -.2), box(-250, 250, 60, 72, -190, -149), ...[-1, 1].map(s => side([[-190, 0], [-.2, 0], [-.2, Y - tF - .3], [-150, Y - tF - .3], [-190, 72]], 14, 0, s * 243))).subtract(box(-236, 236, 0, Y - tF - 14, -151, -14)).subtract(U(...[-1, 1].map(s => cz(5.3, -20, 1, s * 190, 96, 20))));
  const knob = r => turn([[r * .5, 0], [r * .5, 4], [r, 6], [r * 1.05, 14], [r * .9, 22], [r * .5, 26]], 28);
  // clamp bars: one in front, one on top
  const barF = D(cbox(-225, 225, 84, 108, tS + .3, tS + 20, 2), ...[-1, 1].map(s => cz(5.4, 0, 60, s * 190, 96, 20))), kF = [-1, 1].map(s => U(cz(5, -13, tS + 24, s * 190, 96, 18), knob(17).rotate([90, 0, 0]).translate([s * 190, 96, tS + 20.3])));
  const yb = Y + .3, barT = D(cbox(-225, 225, yb, yb + 20, -112, -88, 2), ...[-1, 1].map(s => cy(5.4, 0, 400, s * 190, -100, 20))), kT = [-1, 1].map(s => U(cy(5, Y - tF + 0, yb + 24, s * 190, -100, 18), knob(17).translate([s * 190, yb + 20.3, -100])));
  // template: fingers point to the front; its round slots guide the bushing (11 mm)
  const tb = 5.6, y1 = Y + .35, fin = D(box(-215, 215, y1, y1 + 6, -62, 24), ...Array.from({ length: n + 8 }, (_, i) => (i - (n + 7) / 2) * pitch).map(x => hull([zEnd, 30].flatMap(z => circle(tb + .25, 18).flatMap(([a, b]) => [[x + a, y1 - 1, z + b], [x + a, y1 + 7, z + b]]))))), brk = [-1, 1].map(s => D(U(box(s * 232 - 14, s * 232 + 14, Y - tF, y1 - .2, -60, -36), box(s * 220 - 26, s * 220 + 26, y1 + 6.2, y1 + 10, -60, -36), box(s * 236 - 10, s * 236 + 10, y1 - 1, y1 + 10, -60, -36)), box(-215.3, 215.3, y1 - .3, y1 + 6.1, -80, 40)));
  // router: the sole runs on the template
  const R = router(), ry = y1 + 6.25, bush = U(cylY(18, 1, 5.7, 28), tube(4.4, 5.4, -4.5, 2, 24)).subtract(cylY(4.4, -10, 20, 20)), bit = U(turn([[rb, 0], [rb - dp * Math.tan(rad(14)), dp], [3.4, dp + .6], [3.4, 40]], 20)).translate([0, Y - dp - ry, 0]);
  const x0 = -(n + 1) / 2 * pitch, put = m => m.translate([x0, ry, 48]);
  // in and out of every slot, three at a time
  const seg = 3, parts = 'rbase rbody rk0 rk1 rcol bush bit', steps = [];
  for (let i = 0; i < n; i += seg) { const P0 = i === 0 ? [x0, 48] : [xs[i - 1], 30], pts = [P0]; for (let j = i; j < i + seg; j++) pts.push([xs[j], 30], [xs[j], zEnd + .3], [xs[j], 30]);
    const L = pts.slice(1).length, f = t => { const u = min(L - 1e-9, t * L), k = Math.floor(u), a = pts[k], b = pts[k + 1], q = u - k; return { d: [a[0] + (b[0] - a[0]) * q - P0[0], 0, a[1] + (b[1] - a[1]) * q - P0[1]] }; }; steps.push({ path: [[parts, [0, 0, 0], [0, 1, 0], f]], share: 1 }); }
  steps.push({ move: [[parts, [40, 150, 110]]], share: .6 }, { move: [['template b0 b1', [0, 90, 0]]], share: .7 });
  return { slide: 'run the router', view: [-.5, .5],
    pieces: { body: P(body, 'iron'), stand: P(stand, 'ash', 'y'), lie: P(lie, 'mahogany', 'z'), barF: P(barF, 'alu'), kf0: P(kF[0], 'black'), kf1: P(kF[1], 'black'), barT: P(barT, 'alu'), kt0: P(kT[0], 'black'), kt1: P(kT[1], 'black'), template: P(fin, 'black'), b0: P(brk[0], 'steel'), b1: P(brk[1], 'steel'),
      rbase: P(put(D(R.base, cylY(18.3, 1, 9, 28))), 'alu'), rbody: P(put(R.body), 'plastic'), rk0: P(put(R.knobs[0]), 'black'), rk1: P(put(R.knobs[1]), 'black'), rcol: P(put(R.collet), 'steel'), bush: P(put(bush), 'brass'), bit: P(put(bit.subtract(cylY(30, 5.8, 100))), 'bright') }, steps };
};

M['panel-router'] = () => {
  // built upright, then leaned back a little; the router slides down two tubes in front of a standing panel
  const X = [-150, 150], Hp = 1540, z0 = 0; // guide tubes, top of the panel; the panel's face is at z = 0
  const lean = rad(-7), all = m => m.rotate([-7, 0, 0]);
  const post = x => box(x - 25, x + 25, 120, 1900, -110, -60), bar = (y, a = -900, b = 900, z = -60, d = 34) => box(a, b, y - 25, y + 25, z, z + d);
  const frame = U(...[-700, 0, 700].map(post), box(-900, 900, 1850, 1900, -110, -25), box(-900, 900, 200, 250, -110, -25), ...[520, 900, 1280].map(y => bar(y)));
  const wood = [520, 900, 1280].map(y => box(-890, 890, y - 22, y + 22, -25.7, -20.2)); // strips the panel leans on
  const shelf = U(box(-900, 900, 236, 250, -24.7, 60), ...[-800, -480, -200, 200, 480, 800].flatMap(x => [box(x - 14, x + 14, 249, 292, -14, -8), box(x - 14, x + 14, 249, 292, 24, 30)])), rollers = [-800, -480, -200, 200, 480, 800].map(x => cz(24, -7.7, 23.7, x, 282, 24));
  const feet = [-700, 700].map(x => U(box(x - 30, x + 30, 0, 50, -480, 260), hull([[x - 25, 50, -420], [x + 25, 50, -420], [x - 25, 50, -370], [x + 25, 50, -370], [x - 25, 1230, -262], [x + 25, 1230, -262], [x - 25, 1200, -261], [x + 25, 1200, -261]]), box(x - 25, x + 25, 40, 150, -150, -40)));
  const panel = D(box(-760, 700, 306.4, Hp, -19.9, z0), ...[0, -320].map(x => box(x - 9.6, x + 9.6, 300, Hp + 1, -9, 5)));
  const rails = X.map(x => cy(16, 215, 1886, x, 110, 28)), ends = [[1850, 1900], [200, 235]].map(([a, b]) => D(U(box(-200, 200, a, b, 84, 136), ...[-1, 1].map(s => box(s * 185 - 15, s * 185 + 15, a, b, a > 1000 ? -24.7 : 60.3, 100))), ...X.map(x => cy(16.3, a - (a > 1000 ? 1 : -15), a > 1000 ? 1886.3 : 400, x, 110, 28))));
  const y0 = 1700, car = D(U(rbox(-190, 190, y0 - 110, y0 + 110, 62, 74, 14, 'z'), ...X.flatMap(x => [-80, 80].map(q => cy(27, y0 + q - 26, y0 + q + 26, x, 110, 28))), ...X.flatMap(x => [-80, 80].map(q => box(x - 27, x + 27, y0 + q - 26, y0 + q + 26, 73, 110)))), ...X.map(x => cy(16.4, y0 - 200, y0 + 200, x, 110, 28)), cz(22, 0, 100, 0, y0, 28));
  const R = router({ knobs: false }), put = m => m.rotate([90, 0, 0]).translate([0, y0, 74.3]), nose = D(U(cz(46, 4, 61.8, 0, y0, 36)), cz(38, 0, 80, 0, y0, 32), box(-60, 60, y0 + 12, y0 + 60, 0, 40)); // ring that rides on the panel
  const bit = U(cz(9.2, -8.2, 14, 0, y0, 20), cz(5, 13, 84.6, 0, y0, 16)), handles = [-1, 1].map(s => U(cz(8, 74.3, 116, s * 95, y0 + 60, 16), along(turn(spline([[12, 0], [12, 0], [16, 30], [17, 70], [13, 105], [4, 112]], 4), 24), [s * 95, y0 + 6, 118], [0, 1, 0])));
  const mv = 'car base body collet bit nose h0 h1', q = v => [0, v * cos(lean), v * sin(lean)], pc = { frame: P(frame, 'dark'), panel: P(panel, 'beech', 'x'), shelf: P(shelf, 'steel'), r0: P(rails[0], 'bright'), r1: P(rails[1], 'bright'), e0: P(ends[0], 'dark'), e1: P(ends[1], 'dark'), car: P(car, 'paint'), base: P(put(R.base), 'alu'), body: P(put(R.body), 'plastic'), collet: P(put(D(R.collet, cylY(5.4, 0, 40, 16))), 'steel'), nose: P(nose, 'black'), bit: P(bit, 'bright'), h0: P(handles[0], 'black'), h1: P(handles[1], 'black') };
  wood.forEach((w, i) => pc['w' + i] = P(w, 'oak')); rollers.forEach((w, i) => pc['o' + i] = P(w, 'rubber')); for (const k in pc) pc[k].solid = all(pc[k].solid);
  feet.forEach((f, i) => pc['f' + i] = P(D(f, all(box(-1000, 1000, 100, 2500, -110.3, 1000))), 'dark'));
  return { slide: 'run the router down', view: [.5, .18], pieces: pc, steps: [{ turn: [['bit collet', [0, y0 * cos(lean) - 0 * sin(lean), y0 * sin(lean)], [0, -sin(lean), cos(lean)], -2160]], move: [[mv, q(-1230)]] }] };
};

M['waving-engine'] = () => {
  // the wavy strip lifts the scraper as the board is drawn through
  const L = 24, A = 2.6, Y = 175, half = 490, wave = x => A * sin(2 * PI * x / L); // length and height of a wave, top of the frame's floor
  const leg = s => U(cbox(s * 420 - 35, s * 420 + 35, 0, 40, -150, 150, 5), box(s * 420 - 26, s * 420 + 26, 39, Y - 50.2, -95, 95));
  const cxx = 330, ay = Y - 24, trough = D(U(box(-560, 560, Y - 50, Y, -110, 110), box(-560, 560, Y - .1, Y + 40, -110, -84), box(-560, 560, Y - .1, Y + 40, 84, 110)), cz(11.4, -200, 200, cxx, ay, 24), cz(26, -75, 75, cxx, ay, 24), box(cxx - 14, cxx + 14, ay, Y + 1, -75, 75));
  const board = box(-half + 90, half, Y + .3, Y + 22, -80, 80), xL = -half + 90, xR = half; // the board moves to the right end of its run and back past the cutter
  const top = (n, y, z0, z1, x0 = xL, x1 = xR) => prismZ([[x0, Y + 22.3], [x1, Y + 22.3], ...Array.from({ length: n + 1 }, (_, i) => { const x = x1 + (x0 - x1) * i / n; return [x, y + wave(x)]; })], z0, z1);
  const nW = round((xR - xL) / L * 8), temp = top(nW, Y + 40, -70, -48); // template strip at the back
  // the moulding: a rounded bead across its width, waves along it
  const strip = (() => { const sec = [[-22, 0], [22, 0], [22, 10], [15, 11], [12, 17], [6, 20], [0, 21], [-6, 20], [-12, 17], [-15, 11], [-22, 10]]; return loft(Array.from({ length: nW + 1 }, (_, i) => { const x = xL + (xR - xL) * i / nW; return sec.map(([z, y]) => [x, Y + 22.3 + (y > 9 ? y + wave(x) : y), z + 20]); })); })();
  // bridge over the bed with the sliding cutter stock
  const bridge = U(...[-1, 1].map(s => box(-45, 45, Y - 30, Y + 230, s * 124 - 13.7, s * 124 + 13.7).subtract(box(-27, 27, Y + 40, Y + 150, -300, 300))), cbox(-52, 52, Y + 230.3 - .4, Y + 270, -150, 150, 3), ...[-1, 1].map(s => box(s * 34 - 11, s * 34 + 11, Y + 62, Y + 232, -112, 112))).subtract(cy(11.4, Y, Y + 400, 0, 0, 24));
  const stock = box(-22.6, 22.6, Y + 72, Y + 150, -100, 100), cut = D(box(-2, 2, Y + 26.4, Y + 71.8, -8, 48), prismX([[Y + 20, -3], [Y + 32.9, -3], [Y + 33.9, 4.4], [Y + 40.2, 7.6], [Y + 43.2, 13.8], [Y + 44.2, 20], [Y + 43.2, 26.2], [Y + 40.2, 32.4], [Y + 33.9, 35.6], [Y + 32.9, 43], [Y + 20, 43]], -5, 5)), fol = hull([[-1, Y + 40.9, -66], [1, Y + 40.9, -66], [-1, Y + 40.9, -52], [1, Y + 40.9, -52], [-7, Y + 71.8, -66], [7, Y + 71.8, -66], [-7, Y + 71.8, -52], [7, Y + 71.8, -52]]);
  const holder = U(box(-9, 9, Y + 56, Y + 71.8, -12, 52)).subtract(box(-2.2, 2.2, 0, 2000, -8.2, 48.2)), spring = (() => { const n = 5, h = 54; return sweep(circle(2.6, 8), Array.from({ length: n * 16 + 1 }, (_, i) => { const a = 2 * PI * i / 16; return [15 * cos(a), Y + 154.8 + h * i / (n * 16), 15 * sin(a)]; }), { up: [0, 1, 0] }); })();
  const screw = U(cy(11, Y + 218, Y + 330, 0, 0, 24), cy(22, Y + 212, Y + 219, 0, 0, 28), rod([-55, Y + 318, 0], [55, Y + 318, 0], 7, 14), ball(10, -55, Y + 318, 0, 16), ball(10, 55, Y + 318, 0, 16));
  // crank and pinion under the board
  const drum = U(cz(23.6, -70, 70, cxx, ay, 24), cz(11, -108, 124.8, cxx, ay, 20)), crank = U(box(cxx - 13, cxx + 13, ay - 16, ay + 112, 125, 136), cz(8, 135, 156, cxx, ay + 98, 16), turn(spline([[11, 0], [11, 0], [15, 26], [15, 56], [11, 74], [4, 78]], 4), 24).rotate([90, 0, 0]).translate([cxx, ay + 98, 152]));
  const f = t => wave(-t * L * 4);
  const cutParts = 'stock cutter follower holder', n = 3, D1 = L * 4;
  return { slide: 'draw the board through', view: [.45, .42],
    pieces: { l0: P(leg(-1), 'oak', 'z'), l1: P(leg(1), 'oak', 'z'), trough: P(trough, 'oak'), board: P(board, 'beech'), template: P(temp, 'box'), strip: P(strip, 'walnut'), bridge: P(bridge, 'oak', 'y'), stock: P(stock, 'beech', 'z'), cutter: P(cut, 'steel'), follower: P(fol, 'steel'), holder: P(holder, 'iron'), spring: P(spring, 'iron'), screw: P(screw, 'iron'), drum: P(drum, 'iron'), crank: P(crank, 'iron') },
    steps: Array.from({ length: n }, () => ({ turn: [['drum crank', [cxx, ay, 0], [0, 0, 1], -90]], path: [[cutParts, [0, 0, 0], [0, 1, 0], t => ({ d: [0, f(t), 0] })]], move: [['board template strip', [D1, 0, 0]]] })) };
};

M['dowel-making-machine'] = () => {
  // square strip in from the left, round rod out to the right; the head spins, the wood does not
  const Y = 900, sq = 12.6, rd = 11, cab = U(cast([440, -330, 330, -190, 190, 18], [476, -330, 330, -190, 190, 18], [496, -300, 300, -165, 165, 18], [730, -300, 300, -165, 165, 18], [752, -440, 440, -180, 180, 12], [780, -440, 440, -180, 180, 12]), rbox(-150, 150, 530, 700, 158, 170, 8, 'z')).subtract(box(31, 65, 600, 800, -200, -10)).subtract(U(...[0, 1, 2, 3, 4].map(i => rbox(-90, 90, 560 + i * 24, 570 + i * 24, 166, 180, 4, 'z'))));
  // cutterhead: hollow, knives on its face, belt pulley at the back end
  const head = D(U(cx(58, -70, 30, Y, 0, 48), cx(44, 29, 70, Y, 0, 48), cx(50, 30, 34, Y, 0, 48), cx(50, 62, 70, Y, 0, 48)), cx(20.5, -80, 66, Y, 0, 32), cx(12.6, 60, 80, Y, 0, 32), ...[0, 180].map(a => box(-71, -34, 16, 60, -2, 20).rotate([a, 0, 0]).translate([0, Y, 0])));
  const kn = [0, 180].map(a => prismX([[19.8, -1.4], [57, -1.4], [57, 5], [23, 5]], -68, -36).rotate([a, 0, 0]).translate([0, Y, 0])), gib = [0, 180].map(a => box(-68, -36, 26, 56, 5.3, 19.6).rotate([a, 0, 0]).translate([0, Y, 0]));
  const brg = x => D(U(side([[-60, 780.3], [60, 780.3], [60, 800], [40, 812], ...arc(0, Y, 62, -30, 210, 24), [-40, 812], [-60, 800]], 26, 2, x)), cx(44.5, x - 20, x + 20, Y, 0, 40)); const journal = cx(44, 69.5, 122, Y, 0, 40).subtract(cx(13, 60, 130, Y, 0, 32)), bear = brg(104), headJ = U(head, journal);
  // rollers: two before the head with a V for the square, two after it with a round groove
  const roll = (x, y, g) => { const w = 34, r = 38; return U(D(cz(r, -w / 2, w / 2, x, y, 40), g === 'v' ? Manifold.revolve([[[r - 9, 0], [r + 3, -12.8], [r + 3, 12.8]]], 40).translate([x, y, 0]) : Manifold.revolve([circle(rd + .4, 20).map(([a, b]) => [r + 6 + a, b])], 40).translate([x, y, 0])), cz(12, -60, 60, x, y, 20)); };
  const dg = sq * Math.SQRT2, iv = 38 - 9, xi = -230, xo = 250, up = dg + iv + .3, uo = 44 + .5;
  const rolls = { a: roll(xi, Y + up, 'v'), b: roll(xi, Y - up, 'v'), c: roll(xo, Y + uo, 'o'), d: roll(xo, Y - uo, 'o') };
  const stand = x => U(...[-1, 1].map(s => D(U(box(x - 40, x + 40, 780.3, Y + 100, s * 48 - 12, s * 48 + 12)), cz(12.4, -100, 100, x, Y + (x < 0 ? up : uo), 24), cz(12.4, -100, 100, x, Y - (x < 0 ? up : uo), 24))), box(x - 40, x + 40, 780.3, 792, -60, 60), box(x - 40, x + 40, Y + 88, Y + 100, -60, 60)), stI = stand(xi), stO = stand(xo), scr = [xi, xo].map(x => U(cy(8, Y + 100.3, Y + 140, x, 0, 16), handwheel(30, { spokes: 3, t: 7 }).translate([x, Y + 124, 0])));
  const guide = D(box(-160, -90, 780.3, Y + 40, -34, 34), box(-170, -80, -sq - .5, sq + .5, -sq - .5, sq + .5).rotate([45, 0, 0]).translate([0, Y, 0]));
  const strip = box(-640, -58, -sq, sq, -sq, sq).rotate([45, 0, 0]).translate([0, Y, 0]), rodP = cx(rd, -57.6, 480, Y, 0, 32);
  const my = 600, mz = -310, mot = motor(80, 220).rotate([0, 0, 90]).translate([28, my, mz]), mp = U(cx(38, 34, 62, my, mz, 40), cx(12, 28.1, 35, my, mz, 20)), plateM = U(box(-220, 60, my - 104, my - 86, mz - 90, -170), box(-200, 30, my - 86.1, my - 78, mz - 40, mz + 40)).subtract(cx(84.5, -300, 300, my, mz, 48));
  const bel = belt(0, Y, 44.6, -mz, my, 38.6, 37, 59, 5).rotate([0, 90, 0]); // made in xy, turned into the zy plane
  // cover over the head, lifted first
  const cover = D(side([[-78, Y - 20], [78, Y - 20], ...arc(0, Y, 82, 0, 180, 20)], 167, 0, 4.5), cx(74, -74, 83, Y, 0, 40), box(-74, 83, 0, Y, -74, 74), cx(30, -100, 0, Y, 0, 32), cx(46, 50, 100, Y, 0, 32), box(70, 100, 0, Y, -46, 46), box(-100, -70, 0, Y, -30, 30), box(31, 65, 0, Y + 34, -100, -40));
  const ledges = [-1, 1].map(s => box(-79, 88, 780.3, Y - 20.3, s * 79 - 4, s * 79 + 4)).map((m, i) => i ? m : m.subtract(box(31, 100, 700, 1000, -100, -50)));
  return { slide: 'push the strip through', view: [.45, .4],
    pieces: { cab: P(cab, 'paint'), head: P(headJ, 'steel'), k0: P(kn[0], 'bright'), k1: P(kn[1], 'bright'), g0: P(gib[0], 'dark'), g1: P(gib[1], 'dark'), bear: P(bear, 'paint'), guide: P(guide, 'iron'), si: P(stI, 'paint'), so: P(stO, 'paint'), ra: P(rolls.a, 'steel'), rb: P(rolls.b, 'steel'), rc: P(rolls.c, 'steel'), rd: P(rolls.d, 'steel'), w0: P(scr[0], 'dark'), w1: P(scr[1], 'dark'), strip: P(strip, 'ash'), rod: P(rodP, 'ash'), motor: P(mot, 'dark'), mp: P(mp, 'steel'), plate: P(plateM, 'paint'), belt: P(bel, 'rubber'), cover: P(cover, 'pale'), l0: P(ledges[0], 'paint'), l1: P(ledges[1], 'paint') },
    steps: [{ move: [['cover', [0, 210, 0]]], share: .5 }, { turn: [['head k0 k1 g0 g1', [0, Y, 0], [1, 0, 0], 1440], ['mp', [0, my, mz], [1, 0, 0], 1440 * 44 / 38], ['ra', [xi, Y + up, 0], [0, 0, 1], 200], ['rb', [xi, Y - up, 0], [0, 0, 1], -200], ['rc', [xo, Y + uo, 0], [0, 0, 1], 200], ['rd', [xo, Y - uo, 0], [0, 0, 1], -200]], move: [['strip rod', [118, 0, 0]]] }] };
};

/* ---------- machines that cut joints ---------- */

// A cutterhead that lies across a tenon: drum and four knives, axis along z, on a long shaft from a motor behind.
const drumHead = (R, z0, z1, back, r = 15) => U(D(cz(R - 5, z0, z1, 0, 0, 36), ...[0, 1, 2, 3].map(i => box(R - 24, R + 9, -1, 13, z0 - 1, z1 + 1).rotate([0, 0, i * 90]))), cz(r, back, z0 + 1, 0, 0, 20), cz(r * 1.5, z1 - 1, z1 + 9, 0, 0, 6), ...[0, 1, 2, 3].map(i => box(R - 28, R - .8, -1.5, 4, z0, z1).rotate([0, 0, i * 90])));
// Plate with a round motor behind a cutter and a half hood round the cutter: up = 1 covers the top, -1 the underside.
const motorHead = (x, y, o) => { const { back, rm = 62, front, R, z0, z1, up } = o, h = 78, arcs = q => arc(0, 0, q, up > 0 ? -6 : 174, up > 0 ? 186 : 366, 24);
  const shell = D(plate([...arcs(R + 14)], z0 - 8, z1 + 15), plate([...arcs(R + 8)], z0 - 4, z1 + 11), cz(20, z0 - 20, z0, 0, 0, 24), box(-R - 7.9, R + 7.9, up > 0 ? -R : -10, up > 0 ? 10 : R, z0 - 4, z1 + 11));
  const mot = U(box(-h, h, -h, h, back, back + 22), motor(rm, front - back - 20).rotate([90, 0, 0]).translate([0, 0, back + 20]));
  const br = up > 0 ? box(-14, 14, R + 6, R + 14, back + 1, z0 - 4) : box(-14, 14, -R - 14, -R - 6, back + 1, z0 - 4);
  const lift = box(-14, 14, up > 0 ? h - 30 : -R - 14, up > 0 ? R + 14 : 30 - h, back + 1, back + 16);
  return { motor: D(U(mot, br, lift), cz(o.r || 15.6, back - 1, front + 1, 0, 0, 24)).translate([x, y, 0]), hood: shell.subtract(br).translate([x, y, 0]) }; };

M['single-end-tenoner'] = () => {
  // the rail lies along z, its end toward the heads; the table carries it along x past the saw and then between the two heads
  const H = 850, w = 90, t = 44, tl = 62, tt = 15, z0 = -145, ye = H + .4, ym = ye + t / 2; // rail width, thickness, tenon length and thickness, end of the rail
  const base = U(cast([0, -620, 660, -560, 60, 24], [50, -620, 660, -560, 60, 24], [76, -580, 620, -520, 30, 24], [640, -580, 620, -500, 0, 24], [664, -600, 640, -520, 30, 20]), rbox(-250, 400, 660, 1290, -515, -380, 24));
  const legsF = U(...[-560, 600].map(x => cast([0, x - 60, x + 60, 180, 420, 14], [30, x - 60, x + 60, 180, 420, 14], [50, x - 36, x + 36, 230, 370, 12], [690, x - 30, x + 30, 240, 360, 12])), box(-560, 600, 120, 180, 280, 320));
  const bars = [-30, 300].map(z => cx(20, -720, 760, 742, z, 28)), rest = [-560, 600].map(x => box(x - 30, x + 30, 664.3, 744, -52, -8).subtract(cx(20.4, -900, 900, 742, -30, 28))), restF = [-560, 600].map(x => box(x - 30, x + 30, 690.3, 744, 278, 322).subtract(cx(20.4, -900, 900, 742, 300, 28)));
  const tx = -430, go = 850, table = D(U(rbox(tx - 230, tx + 230, H - 24, H, -60, 470, 12), ...[-190, 190].flatMap(x => [-30, 300].map(z => box(tx + x - 24, tx + x + 24, 754, H - 23, z - 26, z + 26)))), ...[-30, 300].map(z => cx(20.6, -900, 900, 742, z, 28)));
  const fx = tx - w / 2, fence = U(box(fx - 26, fx - .3, ye, ye + 60, -58, 440), box(fx - 70, fx - 20, ye, ye + 14, 60, 400));
  const rail = D(box(fx, fx + w, ye, ye + t, z0, 640), box(fx - 1, fx + w + 1, ye - 1, ym - tt / 2, z0 - 1, z0 + tl), box(fx - 1, fx + w + 1, ym + tt / 2, ye + t + 1, z0 - 1, z0 + tl));
  const arm = D(U(box(tx + 100, tx + 150, ye, ye + 190, 80, 130), hull([[tx + 100, ye + 150, 80], [tx + 100, ye + 150, 130], [tx + 100, ye + 190, 80], [tx + 100, ye + 190, 130], [tx - 24, ye + 156, 85], [tx - 24, ye + 156, 125], [tx - 24, ye + 184, 85], [tx - 24, ye + 184, 125]])), cy(11.4, 0, 3000, tx, 105, 24)), pad = U(cy(28, ye + t + .3, ye + t + 14, tx, 105, 28), cy(11, ye + t + 13, ye + 230, tx, 105, 24), rod([tx - 60, ye + 222, 105], [tx + 60, ye + 222, 105], 7, 14), ball(11, tx - 60, ye + 222, 105, 16), ball(11, tx + 60, ye + 222, 105, 16));
  const push = U(rod([tx - 180, H - 12, 478], [tx - 180, H + 40, 540], 10, 16), cx(14, tx - 240, tx - 120, H + 40, 540, 20));
  const R = 62, hx = [90, 275], yy = [ym + tt / 2 + R + .6, ym - tt / 2 - R - .6], hd = [1, -1].map((u, i) => motorHead(hx[i], yy[i], { back: -379.7, front: -190, R, z0: z0 - 2, z1: z0 + tl - .6, up: u })), dr = [0, 1].map(i => drumHead(R, z0 - 2, z0 + tl - .6, -215).scale([i ? 1 : -1, 1, 1]).translate([hx[i], yy[i], 0]));
  const sx = -160, sy = ym + 106, zs = z0 - 4, sr = 150, sh = motorHead(sx, sy, { back: -379.7, front: -210, R: sr, z0: zs - 10, z1: zs + 10, up: 1 }), saw = U(roundBlade(sr, 36, 4, { dir: -1, bore: 10 }).translate([0, 0, zs]), cz(15, -230, zs - 6, 0, 0, 24), cz(34, zs - 8, zs - 1.9, 0, 0, 28), cz(34, zs + 1.9, zs + 7, 0, 0, 28), cz(11, zs - 7, zs + 6.9, 0, 0, 20)).translate([sx, sy, 0]);
  const mv = 'table fence rail arm pad push';
  return { slide: 'slide the table past', view: [.5, .38],
    pieces: { base: P(base, 'paint'), legs: P(legsF, 'paint'), b0: P(bars[0], 'bright'), b1: P(bars[1], 'bright'), r0: P(rest[0], 'iron'), r1: P(rest[1], 'iron'), r2: P(restF[0], 'iron'), r3: P(restF[1], 'iron'), table: P(table, 'iron'), fence: P(fence, 'steel'), rail: P(rail, 'ash', 'z'), arm: P(arm, 'dark'), pad: P(pad, 'steel'), push: P(push, 'black'),
      mu: P(hd[0].motor, 'dark'), hu: P(hd[0].hood, 'pale'), ml: P(hd[1].motor, 'dark'), hl: P(hd[1].hood, 'pale'), du: P(dr[0], 'steel'), dl: P(dr[1], 'steel'), ms: P(sh.motor, 'dark'), hs: P(sh.hood, 'pale'), saw: P(saw, 'bright') },
    steps: [{ turn: [['saw', [sx, sy, 0], [0, 0, 1], -1080], ['du', [hx[0], yy[0], 0], [0, 0, 1], -1080], ['dl', [hx[1], yy[1], 0], [0, 0, 1], 1080]], move: [[mv, [go, 0, 0]]] }] };
};

M['double-end-tenoner'] = () => {
  // two equal sides face each other; chains carry the panel between them (along +x) and both ends are cut together
  const H = 850, W = 430, t = 38, tt = 13, tl = 42, w = 330, ye = H + 12.4, ym = ye + t / 2, tx = -640, go = 1240; // W: half length between the shoulders
  const R = 60, pieces = {}, turns = [], stad = (x0, x1, y, r, z0, z1) => hull([x0, x1].flatMap(x => circle(r, 24, x, y).flatMap(([a, b]) => [[a, b, z0], [a, b, z1]])));
  pieces.panel = P(D(box(tx - w / 2, tx + w / 2, ye, ye + t, -W - tl, W + tl), ...[-1, 1].flatMap(s => [[ye - 1, ym - tt / 2], [ym + tt / 2, ye + t + 1]].map(([a, b]) => box(tx - w, tx + w, a, b, Math.min(s * W, s * (W + 50)), max(s * W, s * (W + 50)))))), 'ash', 'z');
  const back = -W - tl - 270, end = back - 100;
  [-400, 400].forEach((x, i) => { pieces['r' + i] = P(U(box(x - 60, x + 60, 0, 50, end - 30, -end + 30), box(x - 16, x + 16, 49, 66, end - 10, -end + 10)), 'iron'); });
  for (const s of [-1, 1]) { // modelled for the side at -z; the other side is its mirror
    const k = s < 0 ? 'a' : 'b', put = (n, m, mat) => pieces[n + k] = P(s < 0 ? m : m.mirror([0, 0, 1]), mat);
    put('base', U(cast([66.3, -620, 620, end, -W + 110, 20], [110, -620, 620, end, -W + 110, 20], [136, -590, 590, end + 24, -W + 84, 20], [660, -590, 590, end + 24, -W + 84, 20], [690, -620, 620, end, -W + 100, 14]), rbox(-440, 460, 689, 1230, end + 6, back - .3, 18)), 'paint');
    const cy0 = H - 22, z0 = -W + 20, z1 = -W + 72;
    put('track', U(stad(-640, 640, cy0, 24.4, z0 + 4, z1 - 4), box(-560, 560, 690.3, cy0 + 12, z1 + 5, z1 + 13), ...[-500, 0, 500].map(x => box(x - 30, x + 30, cy0 - 12, cy0 + 12, z1 - 6, z1 + 6))), 'iron');
    put('chain', U(D(stad(-640, 640, cy0, 33.6, z0, z1), stad(-640, 640, cy0, 24.8, z0 - 1, z1 + 1)), ...Array.from({ length: 24 }, (_, i) => box(-632 + i * 54, -590 + i * 54, cy0 + 33, cy0 + 34.2, z0 - 3, z1 + 3))), 'steel');
    const yb = ye + t + .4 + 32;
    put('over', U(stad(-420, 540, yb, 25.4, z0 + 3, z1), box(-440, 560, yb - 18, 1100, z1 + .4, z1 + 12).subtract(box(-300, 60, yb + 60, 1200, z1, z1 + 30)).subtract(box(180, 360, yb + 60, 1200, z1, z1 + 30)), box(-420, 540, yb - 10, yb + 10, z1 - 1, z1 + 1), box(90, 145, 1040, 1100, back - .3, z1 + 10), box(380, 435, 1040, 1100, back - .3, z1 + 10)), 'paint');
    put('belt', D(stad(-420, 540, yb, 32, z0 + 2, z1 - 1), stad(-420, 540, yb, 25.8, z0 - 5, z1 + 5)), 'rubber');
    const hx = [0, 250], yy = [ym + tt / 2 + R + .6, ym - tt / 2 - R - .6], sx = -270, sy = ym + 106, zs = -W - tl - 4.4;
    [1, -1].forEach((u, i) => { const m = motorHead(hx[i], yy[i], { back, front: back + 190, R, z0: -W - tl - 2, z1: -W - .6, up: u }); put('m' + i, m.motor, 'dark'); put('h' + i, m.hood, 'pale'); put('d' + i, drumHead(R, -W - tl - 2, -W - .6, back + 165).scale([i ? 1 : -1, 1, 1]).translate([hx[i], yy[i], 0]), 'steel'); turns.push(['d' + i + k, [hx[i], yy[i], 0], [0, 0, 1], u * -1080]); });
    const m = motorHead(sx, sy, { back, front: back + 180, R: 150, z0: zs - 10, z1: zs + 10, up: 1 }); put('ms', m.motor, 'dark'); put('hs', m.hood, 'pale'); turns.push(['saw' + k, [sx, sy, 0], [0, 0, 1], -1080]);
    put('saw', U(roundBlade(150, 30, 4, { dir: -1, bore: 10 }).translate([0, 0, zs]), cz(15, back + 160, zs - 6, 0, 0, 20), cz(34, zs - 8, zs - 1.9, 0, 0, 24), cz(34, zs + 1.9, zs + 7, 0, 0, 24), cz(11, zs - 7, zs + 6.9, 0, 0, 16)).translate([sx, sy, 0]), 'bright');
  }
  return { slide: 'feed the panel through', view: [-1.05, .5], pieces, steps: [{ turn: turns, move: [['panel', [go, 0, 0]]] }] };
};

M['corner-locking-machine'] = () => {
  // boards stand on end in a carriage that slides over a row of spaced cutters
  const H = 820, p = 12, n = 11, dp = 18, R = 80, ya = H + .3 + dp + .4 - R, Wd = n * 2 * p; // finger width, number of cutters, depth of the fingers, arbor height, width of the boards
  const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * 2 * p);
  const cab = U(cast([0, -330, 330, -330, 330, 20], [50, -330, 330, -330, 330, 20], [76, -300, 300, -300, 300, 20], [540, -300, 300, -300, 300, 20], [562, -330, 330, -330, 330, 14]).subtract(U(...[0, 1, 2, 3, 4].map(i => rbox(-100, 100, 200 + i * 30, 212 + i * 30, 294, 330, 4, 'z')))), ...[-1, 1].map(s => hull([[s * 190 - 28, 561, -70], [s * 190 + 28, 561, -70], [s * 190 - 28, 561, 70], [s * 190 + 28, 561, 70], [s * 190 - 28, ya + 30, -40], [s * 190 + 28, ya + 30, -40], [s * 190 - 28, ya + 30, 40], [s * 190 + 28, ya + 30, 40]])), ...[-1, 1].flatMap(s => [-1, 1].map(q => box(s * 260 - 25, s * 260 + 25, 561, H - 40.3, q * 290 - 25, q * 290 + 25)))).subtract(cx(21.2, -400, 400, ya, 0, 28));
  const ways = [-1, 1].map(s => U(box(s * 260 - 30, s * 260 + 30, H - 40, H - 28, -520, 520), prismZ([[s * 260 - 14, H - 29], [s * 260 + 14, H - 29], [s * 260, H - 14]], -520, 520)));
  const arbor = U(cx(20.8, -370, 230, ya, 0, 28), cx(32, -162, -xs[n - 1] - p / 2 - .2, ya, 0, 28), cx(32, xs[n - 1] + p / 2 + .2, 160, ya, 0, 6), ...xs.slice(1).map(x => cx(34, x - 2 * p + p / 2 - .2, x - p / 2 + .2, ya, 0, 24)));
  const cutter = prismX(Array.from({ length: 6 }, (_, i) => { const a = 60 * i, q = (r, d) => [r * cos(rad(a - d)), r * sin(rad(a - d))]; return [q(R, 0), q(R - 6, 20), q(R - 24, 34), q(R - 26, 50), q(R - 14, 59)]; }).flat(), -p / 2, p / 2).subtract(cx(21, -20, 20, 0, 0, 24)), cut = xs.map((x, i) => cutter.rotate([i * 20, 0, 0]).translate([x, ya, 0]));
  const row = U(arbor, ...cut);
  // carriage: a plate with an opening, a tall back fence, clamp bar with two screws
  const zc = 300, zb = zc - 40, car = D(U(box(-300, 300, H - 27.7, H, zc - 130, zc + 130), box(-200, 200, H - 1, H + 250, zb - 24, zb - .3), ...[-160, 160].map(x => prismX([[H - 1, zc - 128], [H + 200, zb - 20], [H - 1, zb - 20]], x - 8, x + 8))), box(-Wd / 2 - 8, Wd / 2 + 8, H - 40, H + 1, zc - 140, zc + 140), ...[-1, 1].map(s => prismZ([[s * 260 - 14.6, H - 29], [s * 260 + 14.6, H - 29], [s * 260, H - 13]], -900, 900)), box(-Wd / 2 - 8, Wd / 2 + 8, H - 2, H + dp + 6, zb - 60, zb + 1));
  const boards = [0, 1, 2, 3].map(i => D(box(-Wd / 2, Wd / 2, H + .3, H + 330, zb + i * 19.2, zb + 19 + i * 19.2), ...xs.map(x => box(x - p / 2 - .3, x + p / 2 + .3, H - 1, H + .3 + dp, zb - 1, zb + 90))));
  const z4 = zb + 77.1, studs = [-1, 1].map(s => U(cz(9, zb - .2, z4 + 60, s * 175, H + 130, 20))), barC = D(cbox(-200, 200, H + 105, H + 155, z4, z4 + 22, 3), ...studs.map((m, i) => cz(9.4, 0, 900, [-175, 175][i], H + 130, 20))), nuts = [-1, 1].map(s => handwheel(38, { spokes: 3, bore: 9.4 }).rotate([90, 0, 0]).translate([s * 175, H + 130, z4 + 22.2]));
  const push = U(box(-214, -196, H - 1, H + 90, zc + 60, zc + 128), rod([-205, H + 80, zc + 110], [-205, H + 150, zc + 170], 11, 16), ball(18, -205, H + 155, zc + 174)), push2 = push.mirror([1, 0, 0]);
  const my = 330, mz = -430, bel = belt(0, ya, 44.6, -mz, my, 44.6, -362, -340, 5).rotate([0, 90, 0]), pul = U(cx(44, -364, -338, ya, 0, 40), cx(54, -368, -364, ya, 0, 40), cx(54, -338, -334, ya, 0, 40)), mpu = U(cx(44, -364, -338, my, mz, 40), cx(54, -368, -364, my, mz, 40), cx(54, -338, -334, my, mz, 40), cx(12, -335, -325.8, my, mz, 20));
  const mot = motor(86, 230).rotate([0, 0, -90]).translate([-325.5, my, mz]), foot = U(box(-290, -100, my - 100, my - 88, -520, -300.3), box(-270, -120, my - 89, my - 72, mz - 40, mz + 40)).subtract(cx(90.6, -400, 400, my, mz, 48));
  const mv = 'car q0 q1 q2 q3 s0 s1 bar n0 n1', cars = U(car, push, push2);
  return { slide: 'slide the stack across', view: [.55, .36],
    pieces: { cab: P(cab, 'paint'), w0: P(ways[0], 'iron'), w1: P(ways[1], 'iron'), row: P(U(row, pul), 'steel'), car: P(cars, 'iron'), ...Object.fromEntries(boards.map((b, i) => ['q' + i, P(b, i % 2 ? 'beech' : 'ash', 'y')])), s0: P(studs[0], 'steel'), s1: P(studs[1], 'steel'), bar: P(barC, 'paint'), n0: P(nuts[0], 'black'), n1: P(nuts[1], 'black'), belt: P(bel, 'rubber'), mpu: P(mpu, 'steel'), motor: P(mot, 'dark'), foot: P(foot, 'paint') },
    steps: [{ turn: [['row', [0, ya, 0], [1, 0, 0], 1080], ['mpu', [0, my, mz], [1, 0, 0], 1080]], move: [[mv, [0, 0, -520]]] }] };
};

M['finger-jointer'] = () => {
  // a stack of boards on edge slides past an upright cutterhead that mills pointed fingers into the ends
  const H = 820, pt = 13, nf = 9, len = 26, Rh = 95, h = pt * nf, zc = -150, X0 = -330; // table, pitch, number and length of the fingers, radius of the cutter, axis
  const zEnd = zc + Rh + .8; // tips of the wooden fingers reach here minus their length
  const cab = U(cast([300, -480, 560, -420, 330, 20], [340, -480, 560, -420, 330, 20], [362, -450, 530, -390, 300, 20], [690, -450, 530, -390, 300, 20], [712, -480, 560, -420, 330, 14], [736, -480, 560, -420, 330, 14])).subtract(cy(60, 600, 800, 0, zc)).subtract(U(...[0, 1, 2, 3, 4].map(i => rbox(-100, 120, 440 + i * 30, 452 + i * 30, 294, 340, 4, 'z'))));
  const ways = [20, 270].map(z => cx(16, -620, 700, 772, z, 24)), wb = [-440, 520].flatMap(x => [20, 270].map(z => box(x - 24, x + 24, 736.3, 772, z - 24, z + 24).subtract(cx(16.4, -900, 900, 772, z, 24))));
  const car = D(U(rbox(X0 - 200, X0 + 200, H - 22, H, -30, 330, 10), ...[-150, 150].flatMap(x => [20, 270].map(z => box(X0 + x - 22, X0 + x + 22, 774.4, H - 21, z - 24, z + 24)))), ...[20, 270].map(z => cx(16.6, -900, 900, 772, z, 24)));
  const n = 6, th = 34, yb = H + .4, x1 = X0 - n * th / 2, prof = [], z0 = zEnd; // boards on edge, side by side along x
  for (let i = 0; i < nf; i++) prof.push([yb + i * pt, z0 + len], [yb + (i + .42) * pt, z0], [yb + (i + .58) * pt, z0]); prof.push([yb + nf * pt, z0 + len]);
  const boards = Array.from({ length: n }, (_, i) => prismX([...prof, [yb + nf * pt, 420 + (i % 3) * 40], [yb, 420 + (i % 3) * 40]], x1 + i * th + .1, x1 + (i + 1) * th - .1));
  // cutterhead: the opposite profile, four wings
  const P1 = [[30, yb - 4]]; for (let i = 0; i < nf; i++) P1.push([Rh - len, yb + (i + .42) * pt], [Rh - len, yb + (i + .58) * pt], [Rh, yb + (i + .985) * pt], [Rh, yb + (i + 1.015) * pt]);
  const top = yb + nf * pt + 4, outline = [[24, yb - 8], [Rh, yb - 8], [Rh, yb + .1], ...P1.slice(1, -2), [Rh, yb + nf * pt], [Rh, top], [24, top]];
  const solid = Manifold.revolve([outline.map(([a, b]) => [a, b])], 64).rotate([-90, 0, 0]), wings = U(...[0, 1, 2, 3].map(i => prismY([[0, -14], [Rh + 5, -14], [Rh + 5, 0], [40, 34], [0, 34]].map(([x, z]) => [x, -z]), 0, 2000).rotate([0, i * 90, 0])));
  const cutter = U(I(solid, U(wings, cy(56, 0, 2000))), cy(24.5, 601, top + 20), along(hexHead(30, 18), [0, top + 19, 0], [0, 1, 0])).translate([0, 0, zc]);
  const hood = D(U(cy(Rh + 40, 736.3, top + 60, 0, zc, 48), box(-60, 60, 780, top + 40, -420, zc)), cy(Rh + 32, 700, top + 52, 0, zc, 48), box(-300, 300, 700, top + 48, zc + 28, 100), box(-52, 52, 788, top + 32, -500, zc)), port = D(cz(50, -470, -420.3, 0, 870, 32), cz(44, -500, -400, 0, 870, 32));
  // clamp: a bar across the top, a fence at the trailing side
  const xf = x1 - .4, fence = box(xf - 26, xf, yb, yb + 100, 0, 320), ct = yb + nf * pt;
  const bridge = D(U(...[-1, 1].map(s => box(X0 + s * 150 - 14, X0 + s * 150 + 14, yb, ct + 90, 130, 190)), box(X0 - 164, X0 + 164, ct + 60, ct + 92, 130, 190), cy(30, ct + 90, ct + 190, X0, 160, 28)), cy(10.4, 0, ct + 180, X0, 160, 20)), press = U(box(x1 + 2, -x1 + 2 * X0 - 2, ct + .4, ct + 26, 130, 190), cy(10, ct + 25, ct + 175, X0, 160, 20));
  const stop = box(X0 + n * th / 2 + .4, X0 + n * th / 2 + 14, yb, yb + 60, 40, 120), push = U(rod([X0 - 180, H - 12, 340], [X0 - 180, H + 60, 410], 11, 16), cx(15, X0 - 250, X0 - 120, H + 60, 410, 20));
  const mv = 'car fence bridge press stop push ' + boards.map((_, i) => 'q' + i).join(' ');
  return { slide: 'slide the boards past', view: [.75, .42],
    pieces: { cab: P(cab, 'paint'), w0: P(ways[0], 'bright'), w1: P(ways[1], 'bright'), ...Object.fromEntries(wb.map((b, i) => ['e' + i, P(b, 'iron')])), car: P(car, 'iron'), ...Object.fromEntries(boards.map((b, i) => ['q' + i, P(b, i % 2 ? 'ash' : 'beech', 'z')])), cutter: P(cutter, 'steel'), hood: P(hood, 'pale'), port: P(port, 'dark'), fence: P(fence, 'steel'), bridge: P(bridge, 'paint'), press: P(press, 'steel'), stop: P(stop, 'steel'), push: P(push, 'black') },
    steps: [{ turn: [['cutter', [0, 0, zc], [0, 1, 0], -1080]], move: [[mv, [720, 0, 0]]] }] };
};

M['tenoning-jig'] = () => {
  // shown on a piece of saw table; the jig runs along z in the slot, past the blade at x = 0
  const H = 60, R = 105, zj = 185, t = 36, w = 80, tl = 47, xr = 25.9, xl = xr - t; // place of the jig, rail, tenon length, the rail's faces
  const table = U(D(box(-150, 330, H - 26, H, -300, 330), box(150 - 9.65, 150 + 9.65, H - 9.7, H + 1, -301, 331), box(-22, 22, 0, H + 1, -130, 130)), ...[-150, 322].map(x => box(x, x + 8, 0, H - 25.9, -300, 330)), ...[-300, 322].map(z => box(-150, 330, 0, H - 25.9, z, z + 8)));
  const insert = D(rbox(-21.8, 21.8, H - 10, H - .1, -129.8, 129.8, 8), box(-2.4, 2.4, 0, 100, -112, 112)), blade = I(roundBlade(R, 40, 3).rotate([0, 90, 0]).translate([0, H + 48 - R, 0]), box(-10, 10, 1, 1000, -300, 300)), arbor = cx(12, -141.7, 321.8, H + 48 - R + 12, 0, 20), bl = D(blade, cx(12.3, -10, 10, H + 48 - R + 12, 0, 20));
  // the right cheek is already cut; the blade frees the left one
  const wood = D(box(xl, xr, H + .4, H + 400, zj - w / 2, zj + w / 2), box(xl - 1, 1.9, H, H + tl + 2, zj - w, zj + w), box(13.9, xr + 1, H, H + tl + 2, zj - w, zj + w)), waste = box(xl, -1.9, H + .4, H + tl + 1.8, zj - w / 2, zj + w / 2);
  const bar = box(150 - 9.4, 150 + 9.4, H - 9.4, H + .3, zj - 125, zj + 125), base = D(U(rbox(60, 215, H + .4, H + 14, zj - 100, zj + 100, 10), box(200, 213, H + 13, H + 40, zj - 16, zj + 16)), cx(5.3, 190, 220, H + 27, zj, 18));
  const slide = D(U(cbox(44, 172, H + 14.3, H + 24, zj - 85, zj + 85, 1), cbox(xr + .4, 45, H + 2, H + 190, zj - 95, zj + 95, 2), ...[-84, 84].map(z => prismZ([[44, H + 23], [140, H + 23], [128, H + 34], [44, H + 160]], zj + z - 6, zj + z + 6)), box(158, 172, H + 23, H + 38, zj - 16, zj + 16)), cx(5.3, 150, 180, H + 27, zj, 18), rbox(74, 134, H, H + 30, zj - 4.6, zj + 4.6, 4.5));
  const back = D(box(xr - 60, xr + .3, H + 6, H + 180, zj + w / 2 + .4, zj + w / 2 + 14), box(-80, 6, 0, H + 62, 0, 400));
  const cyy = H + 130, arm = D(U(box(-80, xr + .2, H + 118, H + 142, zj - 66, zj - 46), box(-80, -60, H + 116, H + 144, zj - 66, zj + 16)), cx(8.3, -100, -50, cyy, zj, 24)), screw = U(cx(8, -136, -20, cyy, zj, 24), cx(17, -21, xl - .3, cyy, zj, 28), rod([-130, cyy - 42, zj], [-130, cyy + 42, zj], 5, 14), ball(8, -130, cyy - 42, zj, 16), ball(8, -130, cyy + 42, zj, 16));
  const adj = U(cx(5, 158, 232, H + 27, zj, 18), along(turn([[14, 0], [17, 3], [17, 15], [14, 18]], 28), [230, H + 27, zj], [1, 0, 0])), lock = U(cy(4.4, H + 14.2, H + 24.5, 104, zj, 16), cy(12, H + 24.2, H + 34, 104, zj, 24), rod([104, H + 30, zj], [130, H + 52, zj + 34], 4, 12), ball(8, 130, H + 52, zj + 34, 16));
  const hand = turn(spline([[15, 0], [15, 0], [12, 14], [16, 44], [19, 72], [14, 92], [3, 97]], 5), 28).rotate([14, 0, 0]).translate([112, H + 19, zj + 38]).subtract(box(0, 300, 0, H + 24.2, 0, 400));
  const mv = 'wood bar base slide back arm screw adj lock hand';
  return { slide: 'push past the blade', view: [-.62, .4],
    pieces: { table: P(table, 'iron'), insert: P(insert, 'red'), arbor: P(arbor, 'dark'), blade: P(bl, 'bright'), wood: P(wood, 'ash', 'y'), waste: P(waste, 'ash', 'y'), bar: P(bar, 'steel'), base: P(base, 'paint'), slide: P(slide, 'paint'), back: P(back, 'steel'), arm: P(arm, 'dark'), screw: P(screw, 'steel'), adj: P(adj, 'steel'), lock: P(lock, 'black'), hand: P(hand, 'black') },
    steps: [{ move: [[mv + ' waste', [0, 0, -355]]] }, { move: [['waste', [-34, 0, 0]]], share: .25 }] };
};

/* ---------- machines that follow a computer or a model ---------- */
M['cnc-router'] = () => {
  // the gantry runs along x, the head across z, the spindle up and down
  const H = 760, Lx = 900, Wz = 520, G0 = -620, wT = H + 40.6, up = 70; // table top, half length, half width, gantry at rest, top of the sheet, height of the bit above the bottom of its cut
  const bed = U(box(-Lx, Lx, H - 90, H - 10, -Wz, Wz), ...[-Lx + 60, 0, Lx - 60].flatMap(x => [-Wz + 60, Wz - 60].map(z => box(x - 45, x + 45, 30, H - 89, z - 45, z + 45))), ...[-Wz + 60, Wz - 60].map(z => box(-Lx + 60, Lx - 60, 130, 200, z - 25, z + 25)), ...[-Lx + 60, 0, Lx - 60].map(x => box(x - 25, x + 25, 130, 200, -Wz + 60, Wz - 60)));
  const feetS = [-Lx + 60, 0, Lx - 60].flatMap(x => [-Wz + 60, Wz - 60].map(z => cy(34, 0, 29.8, x, z, 24)));
  const zones = D(box(-Lx + 40, Lx - 40, H - 9.8, H + 20, -Wz + 20, Wz - 20), ...Array.from({ length: 11 }, (_, i) => box(-Lx + 90 + i * 162, -Lx + 98 + i * 162, H + 14, H + 21, -Wz, Wz)), ...[-300, -100, 100, 300].map(z => box(-Lx, Lx, H + 14, H + 21, z - 4, z + 4)));
  const rails = [-1, 1].map(s => U(box(-Lx, Lx, H - 60, H - 36, s * (Wz + 14) - 13.7, s * (Wz + 14) + 13.7)));
  // parts nested in the sheet; the cut follows one of them, a rounded chair-back shape
  const N = 48, C = Array.from({ length: N }, (_, i) => { const a = 2 * PI * i / N, c = cos(a), q = sin(a), k = 1 - .16 * cos(2 * a); return [150 + 330 * Math.sign(c) * Math.abs(c) ** .8 * k, -60 + 190 * Math.sign(q) * Math.abs(q) ** .8]; });
  const other = [[-560, -230, 190, 130], [-560, 180, 190, 170]].map(([x, z, a, b]) => roundRect(x - a, x + a, z - b, z + b, 40, 4)), strip2 = roundRect(-280, 600, 240, 420, 60, 5), rb = 9;
  const ringOut = pts => groove(pts, rb + 1, wT - 17, wT + 1, true), sheet = D(box(-820, 780, H + 20.3, wT, -470, 470), ringOut(C), ...other.map(ringOut), ringOut(strip2), ...[[-560, -230], [-560, 180]].map(([x, z]) => cy(40, wT - 12, wT + 1, x, z, 32)));
  const [sx, sz] = C[0], z0 = 340; // the head rests at the back of the beam's run
  const g = G0, sides = [-1, 1].map(s => side([[-150, 0], [120, 0], [120, 60], [60, 200], [60, 560], [-110, 560], [-110, 200], [-150, 60]].map(([x, y]) => [x, y + H - 100]), 30, 4).rotate([0, 90, 0]).translate([g, 0, s * (Wz + 44)]));
  const cheeks = sides.map((m, i) => U(m, box(g - 130, g + 110, H - 70, H - 36.3 + 10, i ? Wz + 28.2 : -Wz - 31, i ? Wz + 31 : -Wz - 28.2)));
  const beamY = H + 250, beam = U(box(g - 90, g + 40, beamY, beamY + 190, -Wz - 28.7, Wz + 28.7), ...[beamY + 30, beamY + 145].map(y => box(g + 39, g + 54, y - 10, y + 10, -Wz + 10, Wz - 10)));
  const car = U(D(box(g + 41, g + 76, beamY - 10, beamY + 210, z0 - 100, z0 + 100), ...[beamY + 30, beamY + 145].map(y => box(g + 40, g + 54.4, y - 10.4, y + 10.4, -Wz, Wz)), box(g + 40, g + 42, 0, 3000, -Wz, Wz)), ...[-70, 70].map(z => box(g + 75, g + 88, beamY - 10, beamY + 210, z0 + z - 9, z0 + z + 9)));
  const hx = g + 150, yb = wT - 16 + up, zpl = D(box(g + 76.4, g + 102, beamY - 60, beamY + 260, z0 - 95, z0 + 95), ...[-70, 70].map(z => box(g + 76, g + 88.4, 0, 3000, z0 + z - 9.4, z0 + z + 9.4)));
  const sp = U(rbox(hx - 48, hx + 48, yb + 120, yb + 330, z0 - 48, z0 + 48, 8), box(hx - 30, hx + 30, yb + 329, yb + 370, z0 - 30, z0 + 30)), nose = U(cy(24, yb + 88, yb + 119.7, hx, z0, 28), cy(16, yb + 72, yb + 89, hx, z0, 6)), bit = drill(rb, 72, { pitch: 7, fl: 50 }).translate([hx, yb, z0]);
  const gan = 'c0 c1 beam', hd = 'car', zz = 'zpl spindle nose bit', dx0 = sx - hx, dz0 = sz - z0, cut = t => { const u = t * N, i = Math.min(N - 1, Math.floor(u)), a = C[i], b = C[(i + 1) % N], q = u - i; return [a[0] + (b[0] - a[0]) * q - sx, a[1] + (b[1] - a[1]) * q - sz]; };
  return { slide: 'cut a part', view: [.5, .5],
    pieces: { bed: P(bed, 'paint'), ...Object.fromEntries(feetS.map((f, i) => ['f' + i, P(f, 'black')])), zones: P(zones, 'black'), r0: P(rails[0], 'steel'), r1: P(rails[1], 'steel'), sheet: P(sheet, 'ash'), c0: P(cheeks[0], 'pale'), c1: P(cheeks[1], 'pale'), beam: P(beam, 'pale'), car: P(car, 'dark'), zpl: P(zpl, 'alu'), spindle: P(sp, 'dark'), nose: P(nose, 'steel'), bit: P(bit, 'bright') },
    steps: [{ move: [[`${gan} ${hd} ${zz}`, [dx0, 0, 0]]] }, { move: [[`${hd} ${zz}`, [0, 0, dz0]]], share: .7 }, { move: [[zz, [0, -up, 0]]], share: .4 },
      { turn: [['bit nose', [sx, 0, sz], [0, 1, 0], -1800]], path: [[`${gan}`, [0, 0, 0], [0, 1, 0], t => ({ d: [cut(t)[0], 0, 0] })], [`${hd} ${zz}`, [0, 0, 0], [0, 1, 0], t => ({ d: [cut(t)[0], 0, cut(t)[1]] })]], share: 2.6 }] };
};

M['cnc-machining-centre'] = () => {
  // panels lie on vacuum pods on cross rails, so the edges stay free; a column with an arm travels along the back
  const Yr = 760, yP = Yr + 95, t = 25, X0 = -1150, R = 10; // top of the rails, top of the pods, panel
  const bed = U(box(-1400, 1400, 60, 640, -760, -430), box(-1400, 1400, 640, 690, -720, -470), box(-1400, 1400, 0, 60, -720, -470), box(-1400, 1400, 500, 640, 430, 530), ...[-1300, 0, 1300].map(x => box(x - 60, x + 60, 0, 501, 440, 520)), ...[-1200, 0, 1200].map(x => box(x - 60, x + 60, 510, 630, -431, 431)));
  const ways = [-690, -500].map(z => box(-1390, 1390, 690.2, 712, z - 14, z + 14));
  const rx = [-900, -450, 0, 450, 900], rails = rx.map(x => U(box(x - 45, x + 45, 640.3, 700, -429, 529), ...[-26, 26].map(q => box(x + q - 11, x + q + 11, 699, Yr, -429, 529))));
  const pods = rx.slice(1, 4).flatMap(x => [-180, 190].map(z => [U(box(x - 62, x + 62, Yr + .3, Yr + 30, z - 62, z + 62), box(x - 50, x + 50, Yr + 29, yP - 12, z - 50, z + 50)), box(x - 66, x + 66, yP - 12.0, yP, z - 66, z + 66)])), stopS = rx.slice(1, 4).map(x => cy(11, Yr + .3, yP + 60, x, -291, 20));
  const bh = [0, 1, 2, 3, 4], x1 = -560, x2 = 560, z1 = -280, z2 = 290, bx = -430; // panel and the row bored in it
  const panel = D(box(x1, x2, yP + .3, yP + t, z1, z2), ...bh.map(i => cy(4.6, yP + 8, yP + 90, bx + i * 32, -110, 12)), ...[[-380, 170], [330, 170], [330, -160]].map(([x, z]) => cy(17.5, yP + 10, yP + 90, x, z, 28)));
  const yT = yP + t, up = 70, x = X0, col = U(cast([712.4, x - 210, x + 210, -750, -440, 20], [760, x - 210, x + 210, -750, -440, 20], [800, x - 150, x + 150, -740, -450, 20], [1500, x - 150, x + 150, -740, -450, 20]), hull([[x - 110, 1200, -451], [x + 60, 1200, -451], [x - 110, 1500, -451], [x + 60, 1500, -451], [x - 110, 1290, 460], [x + 60, 1290, 460], [x - 110, 1480, 460], [x + 60, 1480, 460]]), ...[1330, 1450].map(y => box(x + 59, x + 76, y - 11, y + 11, -430, 440)));
  const hz = 60, car = D(U(box(x + 62, x + 100, 1290, 1490, hz - 150, hz + 150), ...[-90, 90].map(z => box(x + 99, x + 114, 1290, 1490, hz + z - 10, hz + z + 10))), box(x + 61, x + 64, 0, 3000, -500, 500), ...[1330, 1450].map(y => box(x + 60, x + 76.4, y - 11.4, y + 11.4, -500, 500)));
  const yb = yT - 16 + up, hx = x + 190, pl = D(box(x + 100.4, x + 128, 1060, 1500, hz - 140, hz + 140), ...[-90, 90].map(z => box(x + 100, x + 114.4, 0, 3000, hz + z - 10.4, hz + z + 10.4)));
  const spz = hz + 70, brz = hz - 80, sp = U(box(x + 128.3, x + 260, yb + 160, yb + 460, spz - 58, spz + 58), cy(44, yb + 110, yb + 161, hx, spz, 28)), tool = U(turn([[14, 78], [28, 84], [30, 108]], 24), drill(R, 100, { pitch: 7, fl: 66 }).translate([0, -14, 0])).translate([hx, yb, spz]);
  const bo = U(box(x + 128.3, x + 290, yb + 130, yb + 330, brz - 60, brz + 40), ...[-1, 1].map(q => U(cx(9, x + 289, x + 312, yb + 165, brz - 10 + q * 25, 16), cx(5, x + 311, x + 345, yb + 165, brz - 10 + q * 25, 12)))), bits = U(...bh.map(i => U(cy(11, yb + 80, yb + 129.7, hx - 32 + i * 32, brz, 12), turn([[0, 0], [4, 4], [4, 82]], 10).translate([hx - 32 + i * 32, yb, brz]))));
  const mats = [-700, 700].map(q => rbox(q - 690, q + 690, 0, 16, 560, 1050, 20));
  const colP = 'col', hd = 'car', zz = 'plate spindle tool bore bits', all = `${colP} ${hd} ${zz}`, dxa = bx - (hx - 32), dza = -110 - brz, X2 = hx + dxa, Z2 = spz + dza, tx = x1 - 30, tz = z2 + R + .6;
  return { slide: 'bore, then shape the edge', view: [.45, .42],
    pieces: { bed: P(bed, 'paint'), w0: P(ways[0], 'steel'), w1: P(ways[1], 'steel'), ...Object.fromEntries(rails.map((m, i) => ['r' + i, P(m, 'alu')])), ...Object.fromEntries(pods.flatMap(([a, b], i) => [['p' + i, P(a, 'dark')], ['u' + i, P(b, 'rubber')]])), ...Object.fromEntries(stopS.map((m, i) => ['s' + i, P(m, 'steel')])), panel: P(panel, 'beech'), col: P(col, 'pale'), car: P(car, 'dark'), plate: P(pl, 'alu'), spindle: P(sp, 'dark'), tool: P(tool, 'bright'), bore: P(bo, 'dark'), bits: { ...P(bits, 'bright'), many: true }, m0: P(mats[0], 'plastic'), m1: P(mats[1], 'plastic') }, loose: 'm0 m1',
    steps: [{ move: [[all, [dxa, 0, 0]], [`${hd} ${zz}`, [0, 0, dza]]] }, { move: [['bore bits', [0, -up, 0]]], share: .35 }, { move: [['bore bits', [0, up, 0]]], share: .35 }, { move: [[all, [tx - X2, 0, 0]], [`${hd} ${zz}`, [0, 0, tz - Z2]]], share: .7 }, { move: [['spindle tool', [0, -up, 0]]], share: .35 }, { turn: [['tool', [tx, 0, tz], [0, 1, 0], -1800]], move: [[all, [x2 - x1 + 60, 0, 0]]], share: 1.4 }] };
};

M['laser-cutter'] = () => {
  const W = 480, D0 = 330, H = 250, yB = 150, t = 4; // half width, half depth, height of the case, honeycomb bed, sheet
  const inX = 330; // the right-hand end holds the controls
  const caseB = D(U(cast([18, -W, W, -D0, D0, 18], [H, -W, W, -D0, D0, 18])), rbox(-W + 24, inX, 60, H + 1, -190, D0 - 40, 8), rbox(-W + 30, inX, 150, H + 1, -300, -205, 8), box(-W + 60, inX, 196, H + 1, -206, -189)), feet = U(...[-1, 1].flatMap(s => [-1, 1].map(q => cy(24, 0, 18.2, s * (W - 60), q * (D0 - 60), 24)))), body = U(caseB, feet);
  const comb = D(box(-W + 24.4, inX - .4, yB - 14, yB, -180, D0 - 50), ...Array.from({ length: 18 }, (_, i) => box(-W + 50 + i * 42, -W + 80 + i * 42, yB - 15, yB + 1, -170, D0 - 60)));
  const bearers = U(...[-1, 1].map(s => box(s < 0 ? -W + 24.3 : inX - 14, s < 0 ? -W + 38 : inX - .3, 60.3, yB - 14.2, -170, D0 - 60)));
  const N = 48, C = Array.from({ length: N }, (_, i) => { const a = 2 * PI * i / N, q = 62 + 20 * cos(5 * a); return [-30 + q * cos(a), 70 + q * sin(a)]; });
  const sheet = box(-W + 60, inX - 40, yB + .2, yB + t, -140, D0 - 70), kerf = groove(C, .8, yB - 1, yB + 9, true), cutS = D(sheet, kerf).decompose().sort((a, b) => b.volume() - a.volume()), old = [[-330, -40], [-330, 150], [180, 170]].map(([x, z]) => cy(38, yB - 1, yB + 9, x, z, 36));
  const railsY = [-1, 1].map(s => box(s < 0 ? -W + 24.3 : inX - 18, s < 0 ? -W + 42 : inX - .3, 208, 222, -185, D0 - 44));
  const gz = -120, beam = D(U(box(-W + 24.6, inX - .6, 222.3, 236, gz - 18, gz + 18), box(-W + 26, -W + 50, 206, 224, gz - 16, gz + 16)), box(-W + 20, -W + 42.4, 200, 222.3, -400, 400)), hx0 = 200;
  const head = D(U(box(hx0 - 28, hx0 + 28, 204, 246, gz + 18.3, gz + 44), box(hx0 - 28, hx0 + 28, 236.3, 246, gz - 22, gz + 19), cy(13, 176, 205, hx0, gz + 31, 24), turn([[2.4, 0], [11, 16], [13, 17]], 24).translate([hx0, 160, gz + 31])), cy(1.5, 150, 200, hx0, gz + 31, 10));
  const tubeG = U(cx(22, -W + 70, inX - 40, 200, -252, 28), cx(9, -W + 34, -W + 71, 200, -252, 16), cx(9, inX - 41, inX - 8, 200, -252, 16)), holds = U(...[-W + 120, inX - 90].map(x => D(box(x - 10, x + 10, 150.3, 200, -282, -222), cx(22.4, -900, 900, 200, -252, 28))));
  const pv = [0, H + 6, -196], lidF = D(U(rbox(-W + 4, inX + 12, H + .5, H + 26, -190, D0 - 8, 14), box(-W + 60, inX - 60, H + .5, H + 12, -202, -189)), box(-W + 50, inX - 34, H, H + 30, -140, D0 - 60), rbox(-W + 16, inX, H, H + 14, -178, D0 - 20, 10)); // the window is left open, as if the glass were perfectly clear
  const grip = U(...[-150, 0].map(x => box(x - 6, x + 6, H + 8, H + 18, D0 - 8.2, D0 + 14)), box(-156, 6, H + 8, H + 18, D0 + 8, D0 + 18)), rearL = rbox(-W + 4, inX + 12, H + .4, H + 14, -D0 + 6, -211, 10);
  const pan = U(rbox(inX + 30, W - 16, H + .3, H + 8, -40, 180, 6)), scr = box(inX + 42, W - 28, H + 8.2, H + 10, -28, 60), btn = [100, 125, 150].map((z, i) => cy(8, H + 8.2, H + 13, inX + 75, z, 20)), stop = U(cy(12, H + .3, H + 12, inX + 72, 240, 24), cy(20, H + 12, H + 24, inX + 72, 240, 28));
  const hs = D(cz(55, -D0 - 60, -D0 - .3, 0, 150, 36), cz(50, -D0 - 61, -D0 + 1, 0, 150, 36));
  const s0 = [C[0][0] - hx0, C[0][1] - (gz + 31)], cut = t => { const u = t * N, i = Math.min(N - 1, Math.floor(u)), a = C[i], b = C[(i + 1) % N], q = u - i; return [a[0] + (b[0] - a[0]) * q - C[0][0], a[1] + (b[1] - a[1]) * q - C[0][1]]; };
  return { slide: 'cut out a shape', view: [.4, .62],
    pieces: { body: P(body, 'pale'), bearers: { ...P(bearers, 'dark'), many: true }, comb: P(comb, 'alu'), sheet: P(D(cutS[0], ...old), 'beech'), part: P(cutS[1], 'beech'), y0: P(railsY[0], 'steel'), y1: P(railsY[1], 'steel'), beam: P(beam, 'black'), head: P(head, 'red'), tube: P(tubeG, 'clear'), holds: { ...P(holds, 'black'), many: true }, lid: P(U(lidF, grip), 'dark'), rear: P(rearL, 'pale'), panel: P(pan, 'black'), scr: P(scr, 'slate'), b0: P(btn[0], 'steel'), b1: P(btn[1], 'steel'), b2: P(btn[2], 'steel'), stop: P(stop, 'red'), pipe: P(hs, 'steel') },
    steps: [{ move: [['beam head', [0, 0, s0[1]]], ['head', [s0[0], 0, 0]]], share: .5 }, { path: [['beam', [0, 0, 0], [0, 1, 0], t => ({ d: [0, 0, cut(t)[1]] })], ['head', [0, 0, 0], [0, 1, 0], t => ({ d: [cut(t)[0], 0, cut(t)[1]] })]], share: 1.4 }, { move: [['beam head', [0, 0, -s0[1]]], ['head', [-s0[0], 0, 0]]], share: .5 }, { turn: [['lid', pv, [1, 0, 0], -78]], share: .8 }, { move: [['part', [0, 170, 0]]], share: .6 }] };
};

M['carving-duplicator'] = () => {
  // stylus and router hang on one bar; the bar slides both ways and swings up and down
  const XA = 170, S0 = 26, pY = 300, R = 88, dz = 235, tipR = 5, hb = 30; // distance of the two tools from the middle, thickness of the ground, height of the pivot, size of the carving, reach of the bar, tool tip, base
  const hgt = (x, z) => { const q = hypot(x, z) / R; if (q >= 1) return 0; const a = Math.atan2(z, x), petal = .74 + .26 * cos(6 * a); return 24 * max(0, 1 - (q / (.62 + .38 * petal)) ** 3) ** .7 * (.55 + .45 * Math.sin(min(1, q * 2.2) * PI / 2)) + (q < .24 ? 7 * Math.sqrt(1 - (q / .24) ** 2) : 0); }; // a carved rose
  const A = 108, n = 44, face = f => { const top = Array.from({ length: n + 1 }, (_, i) => -A + 2 * A * i / n); return loft(top.map(x => [[x, 0, A], [x, 0, -A], ...top.map(z => [x, S0 + f(x, z), z])])); };
  const cutTo = 60, model = face(hgt).translate([-XA, hb + 12.3, 60]), blank = face((x, z) => z > cutTo - 95 ? hgt(x, z) : 34).translate([XA, hb + 12.3, 60]);
  const base = U(cbox(-420, 420, 0, hb, -420, 250, 3), ...[-1, 1].flatMap(s => [-400, 215].map(z => box(s * 390 - 22, s * 390 + 22, hb - 1, pY + 22, z - 20, z + 20)))).subtract(U(...[-1, 1].map(s => cz(12.3, -900, 900, s * 390, pY, 24)))), rails = [-1, 1].map(s => cz(12, -430, 245, s * 390, pY, 24));
  const plates = [-1, 1].map(s => U(cy(120, hb + .3, hb + 12, s * XA, 60, 56), ...[-1, 1].map(q => box(s * XA + q * (A + 7) - 6.6, s * XA + q * (A + 7) + 6.6, hb + 11, hb + 30, 40, 80))));
  // find the pose that puts the tips at height y over z: swing of the bar and place of the shaft
  const dy = -150, pose = y => { let th = 0; for (let i = 0; i < 30; i++) th = Math.asin(max(-1, min(1, (dy * cos(th) - (y - pY)) / dz))); return { th: th * 180 / PI, zs: -(dy * sin(th) + dz * cos(th)) }; };
  const reach = (x, z) => { let m = 0; for (let i = 0; i < 14; i++) for (const q of [.35, .7, 1]) { const a = 2 * PI * i / 14, d = q * (tipR + .9); m = max(m, hgt(x + d * cos(a), z + d * sin(a)) + Math.sqrt(max(0, tipR * tipR - (d * tipR / (tipR + .9)) ** 2))); } return max(m, hgt(x, z) + tipR) + .9; };
  // tip centre is the place that follows the surface
  const yTip = (x, z) => hb + 12.3 + S0 + reach(x, z), lines = [[-70, 10], [70, 22], [-70, 36], [70, 50]], pt0 = [-70, 10], y0 = yTip(...pt0) + 26, p0 = pose(y0), zs0 = 60 + pt0[1] + p0.zs;
  const turnTo = m => m.rotate([p0.th, 0, 0]).translate([pt0[0], pY, zs0]); // bar drawn level with its shaft at the origin
  const cars = [-1, 1].map(s => D(box(s * 390 - 26, s * 390 + 26, pY - 26, pY + 26, zs0 - 34, zs0 + 34), cz(12.4, -900, 900, s * 390, pY, 24))), shaft = cx(10, -363.7, 363.7, pY, zs0, 24);
  const bar = D(U(...[-1, 1].map(s => U(cx(20, s * 110 - 25, s * 110 + 25, 0, 0, 28), box(s * 110 - 9, s * 110 + 9, -9, 9, -130, dz - 6))), box(-XA - 45, XA + 45, -14, 14, dz - 40, dz - 20).translate([0, 0, 0]), box(-119, 119, -10, 10, -150, -128), cy(26, -22, 22, -XA, dz, 28), D(cy(50, -24, 24, XA, dz, 36), cy(41.4, -30, 30, XA, dz, 36))), cx(10.4, -300, 300, 0, 0, 24), cy(9.3, -100, 100, -XA, dz, 24)).subtract(cy(41.4, -30, 30, XA, dz, 36));
  const weight = [-1, 1].map(s => cx(42, s * 60 - 22, s * 60 + 22, 0, -139, 36).subtract(box(-119.5, 119.5, -10.3, 10.3, -150.3, -127.7)));
  const stylus = U(cy(9, dy + 40, 50, -XA, dz, 20), turn([[tipR * .8, 3], [tipR, 6], [9, 42]], 20).translate([-XA, dy, dz]), ball(tipR, -XA, dy, dz, 20), ball(14, -XA, 58, dz, 20)), router2 = U(turn([[14, -62], [22, -54], [41, -40], [41, 70], [44, 74], [44, 100], [30, 110]], 36), cy(9, -72, -61)).translate([XA, 0, dz]), bitR = U(ball(tipR, XA, dy, dz, 20), cy(4, dy, -72.2, XA, dz, 16));
  const grips = [-1, 1].map(s => along(turn(spline([[11, 0], [11, 0], [16, 30], [16, 70], [11, 96], [3, 100]], 4), 24), [s * (XA + 45.2), 0, dz - 30], [s, 0, 0]));
  const barP = 'bar w0 w1 stylus router bit g0 g1', shift = (x, z, y) => { const q = pose(y); return { deg: q.th, z: 60 + z + q.zs }; };
  const run = (a, b, lift) => { const f = t => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = lift ? lift(t) : yTip(x, z); return { x, ...shift(x, z, y) }; }, s = f(0); return { path: [[barP, [a[0], pY, s.z], [1, 0, 0], t => { const q = f(t); return { deg: q.deg - s.deg, d: [q.x - a[0], 0, q.z - s.z] }; }], ['cars0 cars1 shaft', [0, 0, 0], [0, 1, 0], t => ({ d: [0, 0, f(t).z - s.z] })]] }; };
  const steps = [{ ...run(lines[0], lines[0], t => y0 + (yTip(...pt0) - y0) * t), share: .3 }]; for (let i = 0; i + 1 < lines.length; i++) steps.push({ ...run(lines[i], lines[i + 1]), share: 1 });
  return { slide: 'follow the model', view: [.35, .55],
    pieces: { base: P(base, 'paint'), rail0: P(rails[0], 'bright'), rail1: P(rails[1], 'bright'), pl0: P(plates[0], 'dark'), pl1: P(plates[1], 'dark'), model: P(model, 'walnut', 'z'), blank: P(blank, 'beech', 'z'), cars0: P(cars[0], 'dark'), cars1: P(cars[1], 'dark'), shaft: P(shaft, 'bright'), bar: P(turnTo(bar), 'alu'), w0: P(turnTo(weight[0]), 'black'), w1: P(turnTo(weight[1]), 'black'), stylus: P(turnTo(stylus), 'brass'), router: P(turnTo(router2), 'plastic'), bit: P(turnTo(bitR), 'bright'), g0: P(turnTo(grips[0]), 'black'), g1: P(turnTo(grips[1]), 'black') }, steps };
};

M['template-joinery-machine'] = () => {
  // router and stylus move up and down together, the table with wood and template moves sideways: the same path for both
  const H = 330, ax = H + 90, zt = 170, rb = 8; // table top, height of bit and stylus at rest, distance between them (z)
  const a = 16, b = 14, tl = 34; // half length of the straight part and half thickness of the tenon; its length
  const base = U(cbox(-330, 420, 0, 34, -190, 330, 4), box(-300, -240, 33, 640, -110, 110), hull([[-301, 34, -14], [-301, 34, 14], [-326, 34, -14], [-326, 34, 14], [-301, 420, -14], [-301, 420, 14]])), ways = [-70, 70].map(z => U(box(-239.7, -222, 60, 630, z - 12, z + 12)));
  const slide = D(U(box(-221.6, -196, ax - 100, ax + 90, -100, 100), ...[-70, 70].map(z => box(-236, -200, ax - 90, ax + 80, z - 26, z + 26))), ...[-70, 70].map(z => box(-240, -221.6, 0, 1000, z - 12.4, z + 12.4)));
  const rt = U(turn([[14, -10], [20, 0], [44, 12], [44, 120], [47, 126], [47, 165], [30, 176]], 40)).rotate([0, 0, 90]).translate([-20, ax, 0]), shelfA = D(U(box(-196, -40, ax - 62, ax - 50, -60, 60), ...[-128, -60].map(x => box(x - 11, x + 11, ax - 60, ax + 58, -58, 58))), cx(44.4, -300, 0, ax, 0, 40)), rtB = rt.subtract(cx(200, -220, -195.4, ax, 0, 24));
  const bit = U(cx(rb, 10, 62, ax, 0, 20), cx(6, -9.8, 11, ax, 0, 16)), armS = U(box(-195.8, -180, ax - 30, ax + 30, 60, zt + 26), box(-181, -60, ax - 10, ax + 10, zt - 10, zt + 10)).subtract(cx(5.3, -100, -50, ax, zt, 16)), stylus = U(cx(5, -99, 24, ax, zt, 16), cx(rb, 24, 40, ax, zt, 24));
  // table: x is the depth, z the sideways slide
  const cr = U(...[70, 300].map(x => box(x - 14, x + 14, 34.3, H - 58, -180, 320))), zr = [70, 300].map(x => cz(11, -185, 325, x, H - 45, 20)), blocks = [70, 300].flatMap(x => [-172, 312].map(z => box(x - 16, x + 16, H - 57.7, H - 45, z - 10, z + 10).subtract(cz(11.3, -900, 900, x, H - 45, 20))));
  const table = D(U(rbox(60, 330, H - 18, H, -110, 250, 8), ...[70, 300].flatMap(x => [-70, 190].map(z => box(x - 22, x + 22, H - 38, H - 17, z - 24, z + 24)))), ...[70, 300].map(x => cz(11.4, -900, 900, x, H - 45, 20)));
  const stad = (h, w, y, z, k = 16) => [...Array.from({ length: k + 1 }, (_, i) => { const t = -PI / 2 + PI * i / k; return [y + w * sin(t), z + h + w * cos(t)]; }), ...Array.from({ length: k + 1 }, (_, i) => { const t = PI / 2 + PI * i / k; return [y + w * sin(t), z - h + w * cos(t)]; })];
  const dY = -(b + rb + .5); // the tenon's middle is below the bit at rest by this much; the bit starts on the top of the tenon
  const cyT = ax + dY, xW = 82, wood = U(box(xW, 400, cyT - 28, cyT + 28, -44, 44), prismX(stad(a, b, cyT, 0), xW - tl, xW + 1)), riser = box(64, 330, H + .3, cyT - 28.3, -50, 50);
  const tpl = U(prismX(stad(a, b, cyT, zt), 28, 47), box(46, 58, cyT - 50, cyT + 50, zt - 50, zt + 50), box(46, 76, H + .3, cyT - 20, zt - 40, zt + 40)), foot2 = box(76.3, 130, H + .3, H + 14, zt - 40, zt + 40);
  const clampA = D(U(box(180, 230, H + .3, H + 14, 60, 100), box(190, 220, H + 13, cyT + 110, 66, 92), box(190, 220, cyT + 84, cyT + 110, -22, 92)), cy(8.3, cyT, cyT + 200, 205, 0, 20)), scr = U(cy(8, cyT + 36, cyT + 160, 205, 0, 20), cy(20, cyT + 28.3, cyT + 38, 205, 0, 24), rod([165, cyT + 154, 0], [245, cyT + 154, 0], 5, 12), ball(8, 165, cyT + 154, 0, 14), ball(8, 245, cyT + 154, 0, 14));
  const hv = along(turn(spline([[11, 0], [11, 0], [15, 30], [15, 66], [10, 88], [3, 92]], 4), 20), [-208, ax + 50, -100.3], [0, 0, -1]), ht = along(turn(spline([[11, 0], [11, 0], [15, 30], [15, 66], [10, 88], [3, 92]], 4), 20), [260, H - 9, 250.3], [0, 0, 1]);
  // path of the bit round the tenon, as seen from the bit: heights and sideways places
  const w = b + rb + .5, per = 4 * a + 2 * PI * w, pos = s => { s = ((s % per) + per) % per; if (s < a) return [w, s]; s -= a; if (s < PI * w) return [w * cos(s / w), a + w * sin(s / w)]; s -= PI * w; if (s < 2 * a) return [-w, a - s]; s -= 2 * a; if (s < PI * w) return [-w * cos(s / w), -a - w * sin(s / w)]; s -= PI * w; return [w, -a + s]; };
  const up = 'slide mount motor bit arm stylus hv', tb = 'table wood riser tpl foot clamp screw ht';
  return { slide: 'follow the template', view: [-.42, .5],
    pieces: { base: P(base, 'paint'), w0: P(ways[0], 'steel'), w1: P(ways[1], 'steel'), slide: P(slide, 'iron'), mount: P(shelfA, 'alu'), motor: P(rtB, 'plastic'), bit: P(bit, 'bright'), arm: P(armS, 'steel'), stylus: P(stylus, 'brass'), frame: { ...P(cr, 'paint'), many: true }, z0: P(zr[0], 'bright'), z1: P(zr[1], 'bright'), ...Object.fromEntries(blocks.map((m, i) => ['k' + i, P(m, 'iron')])), table: P(table, 'iron'), riser: P(riser, 'beech'), wood: P(wood, 'ash'), tpl: P(tpl, 'red'), foot: P(foot2, 'steel'), clamp: P(clampA, 'dark'), screw: P(scr, 'steel'), hv: P(hv, 'black'), ht: P(ht, 'black') },
    steps: [{ turn: [['bit', [0, ax, 0], [1, 0, 0], 3600]], path: [[up, [0, 0, 0], [0, 1, 0], t => ({ d: [0, pos(t * per)[0] - w, 0] })], [tb, [0, 0, 0], [0, 1, 0], t => ({ d: [0, 0, -pos(t * per)[1]] })]] }] };
};
