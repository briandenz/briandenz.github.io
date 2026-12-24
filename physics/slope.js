// Ten degrees: a spruce bar pulled apart at any slope of the grain.
(() => {
  const rad = d => d * Math.PI / 180, spruce = PHYS.woods.find(w => w.id === 'spruce');
  // 1. the model: strength in MPa, share left in %, slope as 1 in n, and the measured points [degrees, MPa] (source yosh)
  const m = (PHYS.m ||= {}).slope = {
    mpa: d => PHYS.f.angle(141, 7.4, 1.8, d),
    left: d => 100 * m.mpa(d) / m.mpa(0),
    load: d => 59.3 * 1.13 * m.left(d), // N, on 100 mm2: the Handbook mean for a pull along the grain, green, plus 13% for 12% moisture (Table 5-7), and the curve
    oneIn: d => 1 / Math.tan(rad(d)),
    tests: [[0, 141], [5, 96.3], [10, 71.6], [15, 50.6], [20, 35.2], [25, 33.4], [30, 25.9], [45, 14.7], [60, 9.6], [75, 6.3], [90, 7.4]],
    near: d => m.tests.reduce((a, b) => Math.abs(b[0] - d) < Math.abs(a[0] - d) ? b : a),
  };
  // 2. state
  let deg = 10;
  const LONG = 92, T = 10, RUN = 57; // drawn length and thickness of the bar, longest run of the break, mm
  // The break, from the lower edge to the upper edge, [x, y] in mm from the middle, y up. Above 10 degrees it is one line along the grain.
  // Below that the line would be longer than the bar: it is cut into teeth that follow the grain, and at 0 only splinters are left.
  function broken() {
    const t = Math.tan(rad(deg)), r = K.rnd(12), q = Math.min(1, RUN * t / T), pts = [];
    if (q === 1) { const run = deg > 89 ? 0 : T / t; for (let i = 0; i <= 12; i++) { const j = i % 12 ? (r() - .5) * .5 : 0; pts.push([(i / 12 - .5) * run + j * Math.sin(rad(deg)), (i / 12 - .5) * T - j * Math.cos(rad(deg))]) } return pts }
    const N = 6, back = Array.from({ length: N }, () => (1 - q) * (5 + 11 * r())), sum = back.reduce((a, b) => a + b), go = RUN * q / N, rise = (T - (RUN * q + sum) * t) / N;
    let X = -RUN * q / 2 - sum / N / 2, Y = -T / 2; pts.push([X, Y]);
    for (const b of back) { X += go + b; Y += (go + b) * t; pts.push([X, Y]); X -= b; Y += rise; pts.push([X, Y]) }
    pts.at(-1)[1] = T / 2; return pts;
  }
  // 3. drawing
  const view = K.fig('slope-view', (x, w, h) => {
    const most = w < 420 ? 46 : 62, gap = 5, s = (w - 2 * most - 16) / (LONG + gap), cx = w / 2, cy = 58, W = LONG * s, H = T * s, cut = broken(), F = K.len(m.left(deg), 100, most);
    K.text(x, 'Sitka spruce, 10 × 10 mm', cx, 16, { align: 'center' });
    for (const d of [-1, 1]) { // the two halves: the same bar, cut along the break, moved apart
      const ox = cx + d * gap / 2 * s, end = ox + d * W / 2;
      const half = () => { x.beginPath(); x.moveTo(end, cy + H / 2); for (const [a, b] of cut) x.lineTo(ox + a * s, cy - b * s); x.lineTo(end, cy - H / 2); x.closePath() };
      x.save(); half(); x.clip(); K.board(x, K.rect(ox - W / 2, cy - H / 2, W, H), { c: spruce.c, ratio: LONG / T, lines: 9, angle: deg, seed: 3, edge: false }); x.restore();
      half(); x.lineWidth = 1.2; x.stroke();
      K.arrow(x, end + d * 3, cy, end + d * (3 + F), cy);
    }
    // what the wood feels at the break: a sign, not to scale
    const Y = cy + H / 2 + 26, slides = deg >= 5 && deg <= 45;
    if (slides) K.slide(x, cx + 2, Y, -rad(deg), 34, -1); else K.pair(x, cx + 2, Y, 0, 20, 'pull', 6);
    K.text(x, slides ? 'sliding' : 'stretched', cx + 38, Y + 5);
    K.scale(x, 6, Y + 5, s);
    // strength against angle
    const top = 164, p = K.plot(x, [42, top, w - 58, h - top - 44], { x: [0, 90], y: [0, 100], xt: [0, 15, 30, 45, 60, 75, 90], yt: [0, 50, 100], xl: 'grain angle, degrees', yl: 'strength left, %' });
    const now = () => p.dot(deg, m.left(deg), K.C.ink, 0, 7), apart = Math.abs(m.near(deg)[1] / 1.41 - m.left(deg)) > 3; // the test stays visible beside the slider's dot
    p.line(m.left); if (apart) now(); for (const [a, v] of m.tests) p.dot(a, v / 1.41); if (!apart) now();
    const [a, b] = p(deg, m.left(deg));
    K.text(x, Math.round(m.left(deg)) + '%', a + (deg > 80 ? 0 : deg < 5 ? 26 : 12), b - (deg > 80 ? 14 : deg < 5 ? -15 : 6), { align: deg > 80 ? 'center' : 'left', bold: 1 });
    const [lx, ly] = p(90, 88); x.beginPath(); x.arc(lx - 70, ly - 5, 4, 0, 7); x.fill(); K.text(x, 'measured', lx, ly, { align: 'right', size: 15 });
  });
  // 4. numbers
  const show = () => {
    const [a, v] = m.near(deg); K.out('slope-left', (deg ? 'about ' : '') + Math.round(m.left(deg)) + '%');
    K.out('slope-test', Math.round(v / 1.41) + '%'); K.out('slope-near', a + '°');
    K.out('slope-load', 'about ' + K.F.hang(m.load(deg))); view.paint();
  };
  // 5. control
  K.range('slope-angle', v => { deg = v; show() }, v => v + '°' + (v && v <= 30 ? ' (1 in ' + K.F.sig(m.oneIn(v)) + ')' : ''));
})();
