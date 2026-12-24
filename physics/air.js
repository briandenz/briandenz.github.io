// Mostly air: cells with thicker or thinner walls, and three tests that show what weight predicts.
(() => {
  // 1. the model: lines through the species means of the Wood Handbook at 12% moisture. G: specific gravity at 12%
  const FIT = { hard: { E: [16.469, .702], H: [15880, 2.146], drop: [2413.8, 1.648] }, soft: { E: [20.292, .829], H: [8616, 1.498], drop: [1899, 1.347] } };
  const fit = k => (G, soft) => { const [a, b] = FIT[soft ? 'soft' : 'hard'][k]; return a * G ** b };
  const STICK = { L: 600, h: 30, F: 50 * PHYS.g }, TIMES = 50; // the stick that sags: 30 mm square, 600 mm between supports, 50 kg in the middle
  const m = (PHYS.m ||= {}).air = {
    air: PHYS.f.air, rho: PHYS.f.rho, E: fit('E'), H: fit('H'), drop: fit('drop'),
    sag: E => STICK.F * STICK.L ** 3 / (48 * E * 1000 * STICK.h ** 4 / 12), // mm, E in GPa
    range: soft => soft ? [.31, .59] : [.34, .88], // the lines are not used outside these weights
    hole: G => Math.sqrt(PHYS.f.air(G)), // size of the hole in a six-sided cell, as a share of the cell, so that holes cover the share of air
  };
  // 2. state. at: the slider stands at the weight of the chosen wood, so its measured values are shown; elsewhere the values that the weight predicts
  let G = .68;
  const F = K.F, at = () => Math.abs(G - K.wood.G) < .005, guess = w => ({ H: m.H(G, w.soft), E: m.E(G, w.soft), drop: m.drop(G, w.soft) }), real = w => at() ? w : guess(w);

  // 3. drawing
  const hex = (x, X, Y, r) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = (i + .5) * Math.PI / 3; x.lineTo(X + r * Math.cos(a), Y + r * Math.sin(a)) } x.closePath() };
  // n cells wide, rows (an even number) high: a whole repeat of the pattern, so the area is exact
  function cells(x, X, Y, W, n, rows) {
    const p = W / n, a = p / Math.sqrt(3), H = rows * 1.5 * a, s = m.hole(G); x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.fillStyle = K.css(K.pale(K.wood.c[1], .4)); x.fillRect(X, Y, W, H);
    x.fillStyle = K.C.bg; x.lineWidth = .8; x.strokeStyle = K.C.line; for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { hex(x, X + (i + (j % 2) / 2) * p, Y + j * 1.5 * a, a * s); x.fill(); x.stroke() }
    x.restore(); x.save(); x.strokeStyle = K.C.line; x.strokeRect(X, Y, W, H); x.restore();
  }
  // what the weight predicts for the chosen wood: an open dot with a short line
  const mark = (x, X, Y, d = 0) => { if (!at()) return; x.save(); x.strokeStyle = K.C.soft; x.lineWidth = 1.5; if (d) { x.beginPath(); x.moveTo(X - d, Y); x.lineTo(X, Y); x.stroke() } x.beginPath(); x.arc(X, Y, 4.5, 0, 7); x.fillStyle = K.C.bg; x.fill(); x.stroke(); x.restore() };
  const steel = x => { x.fillStyle = K.C.steel; x.fill(); x.lineWidth = 1.2; x.stroke() };
  const post = (x, X, Y, floor) => { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 6, floor); x.lineTo(X - 6, floor); x.closePath(); steel(x) };

  const view = K.fig('air-view', (x, w, h) => {
    const wood = K.wood, now = real(wood), say = guess(wood), small = w < 460, floor = h - 62, W = small ? w / 3 : 117, X0 = small ? 0 : w - 3 * W, top = small ? 142 : 24;
    if (small) { cells(x, 2, 2, w - 4, 12, 4); K.text(x, F.pct(100 * m.air(G)) + ' air', w / 2, 125, { align: 'center' }) }
    else { const cw = 180, ch = 12 * cw / 5 / Math.sqrt(3); cells(x, 1, floor - ch, cw, 5, 8); K.text(x, F.pct(100 * m.air(G)) + ' air', cw / 2, floor + 20, { align: 'center' }) }
    const c = [0, 1, 2].map(i => X0 + (i + .5) * W);
    x.beginPath(); x.moveTo(X0 + 6, floor); x.lineTo(w - 2, floor); x.strokeStyle = K.C.line; x.stroke(); x.strokeStyle = K.C.ink;

    // hardness: a steel ball pressed in to half its width
    const r = 17, face = floor - 36, tip = face - r, most = tip - top, px = v => v / m.H(.88) * most;
    K.board(x, K.rect(c[0] - 42, face, 84, 36), { ratio: 84 / 36, lines: 6 }); x.beginPath(); x.arc(c[0], face, r, 0, 7); steel(x);
    K.arrow(x, c[0], tip - px(now.H), c[0], tip, 'load'); mark(x, c[0] + 22, tip - px(say.H), 14);

    // stiffness: the same weight on the same stick; the stick and the weight are to scale, the sag is drawn TIMES larger
    const s = 92 / STICK.L, y = floor - 78, sag = v => m.sag(v) * s * TIMES, d = sag(now.E), t = STICK.h * s, P = K.bent(c[1] - 50, y - t / 2, 100, t, u => { const q = (u * 100 - 4) / 92, z = Math.min(q, 1 - q); return d * z * (3 - 4 * z * z) });
    x.save(); x.setLineDash([3, 4]); x.strokeStyle = K.C.line; x.beginPath(); x.moveTo(c[1] - 46, y); x.lineTo(c[1] + 46, y); x.stroke(); x.restore();
    for (const e of [-46, 46]) post(x, c[1] + e, y + t / 2, floor); K.board(x, P, { ratio: 22, lines: 2 });
    x.beginPath(); x.rect(c[1] - 14, y + d - t / 2 - 26, 28, 26); steel(x); mark(x, c[1], y + sag(say.E));

    // shock: the height from which a 22.7 kg hammer breaks the stick. Stick (760 mm) and heights have one scale
    const k = (floor - 34 - top - 16) / 1960, yb = floor - 34, tb = 51 * k, Y = yb - now.drop * k;
    for (const e of [-355, 355]) post(x, c[2] + e * k, yb + tb, floor); for (const e of [-1, 1]) K.board(x, (u, v) => [c[2] + e * ((1 - u) * 380 * k + (v < .5 ? 0 : 1.5 * u)), yb + v * tb + (u - .07) * 6], { ratio: 7.5, lines: 2 }); // the two halves of the broken stick
    x.save(); x.setLineDash([3, 4]); x.strokeStyle = K.C.soft; x.beginPath(); x.moveTo(c[2], Y); x.lineTo(c[2], yb); x.stroke(); x.restore();
    K.crack(x, [[c[2], yb + tb + 9], [c[2] + 1, yb + 4]], 3, 3);
    x.beginPath(); x.moveTo(c[2] - 9, Y - 16); x.lineTo(c[2] + 9, Y - 16); x.lineTo(c[2] + 9, Y - 5); x.quadraticCurveTo(c[2], Y + 5, c[2] - 9, Y - 5); x.closePath(); steel(x);
    mark(x, c[2] + 26, yb - say.drop * k, 14);

    [[F.n(now.H), 'hardness'], [F.sig(m.sag(now.E)) + ' mm', 'sag'], [F.sig(now.drop) + ' mm', 'shock']].forEach((q, i) => q.forEach((e, j) => K.text(x, e, c[i], floor + 19 + j * 18, { align: 'center' })));
    if (at()) { const s = 'what its weight predicts'; x.font = '15px serif'; const X = (X0 + w - x.measureText(s).width - 14) / 2; mark(x, X + 4.5, h - 7); K.text(x, s, X + 14, h - 2, { size: 15, color: K.C.soft }) }
  });

  // 4. numbers. Away from the weight of the chosen wood the list says so
  const pick = K.$('air-wood'), any = new Option('', ''); any.hidden = true; pick.add(any);
  const show = () => {
    const w = K.wood, v = real(w), g = guess(w), also = (id, s) => K.out(id, at() ? '; its weight predicts ' + s : '');
    K.out('air-share', F.pct(100 * m.air(G)));
    K.out('air-hard', F.force(v.H)); also('air-hardm', F.n(g.H));
    K.out('air-stiff', F.sig(m.sag(v.E)) + ' mm'); also('air-stiffm', F.sig(m.sag(g.E)) + ' mm');
    K.out('air-drop', F.sig(v.drop) + ' mm'); also('air-dropm', F.sig(g.drop) + ' mm');
    any.text = 'any ' + (w.soft ? 'softwood' : 'hardwood') + ' of this weight'; pick.value = at() ? w.id : ''; view.paint();
  };
  // 5. controls: a wood sets the slider to its own weight and to the range of its kind
  const slide = K.range('air-weight', v => { G = v; show() }, v => v.toFixed(2) + ', ' + F.sig(m.rho(v)) + ' kg/m³ (' + F.sig(m.rho(v) * .0624) + ' lb/ft³)');
  K.onWood(w => { const e = K.$('air-weight'); [e.min, e.max] = m.range(w.soft); slide.set(w.G) });
})();
