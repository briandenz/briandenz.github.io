// The split: an oak board held open by a blade, and a joist with a notch at its end.
(() => {
  // 1. the models. Oak: E along the grain in GPa, G energy to split in J/m2, 100 mm wide, two arms of 12.5 mm. y: opening of one arm, mm
  const OAK = { dry: { E: 12.3, G: 369 }, green: { E: 8.6, G: 748 } }, T = 12.5, DEEP = 200, OUT = 50, TESTS = { 100: 100, 75: 50, 50: 25, 25: 11 };
  const m = (PHYS.m ||= {}).split = {
    open: (state, y) => PHYS.f.split(OAK[state].E, OAK[state].G, 100, T, y),
    arm: (s, a, y) => s >= a ? 0 : y * (1 - 1.5 * s / a + .5 * (s / a) ** 3), // how far one arm has moved, s mm from the end
    left: (al, slope = 0) => al * PHYS.f.notch(al, DEEP, OUT, slope), // shear strength left at a notch, share of the whole joist
  };
  const c = PHYS.woods[0].c, soft = PHYS.woods.find(w => w.id === 'spruce').c;
  let y = 2, state = 'dry', wood = 50;

  // 2. the board, true scale, and below it the force at each opening
  const view = K.fig('split-view', (x, w) => {
    const { a, F } = m.open(state, y), k = w / 365, X0 = 45 * k, Y0 = 82, L = 330, X = s => X0 + s * k, t = T * k, def = s => m.arm(s, a, y) * k;
    // the two halves run the whole length, so the grain does not stop at the end of the split
    const half = d => (u, v) => { const s = u * L, g = s < a ? -1.5 * y / a * (1 - (s / a) ** 2) : 0; return [X(s) + d * (.5 - v) * t * -g, Y0 + d * (def(s) + (1 - v) * t)] };
    for (const d of [-1, 1]) {
      const P = half(d); K.board(x, P, { c, ratio: L / T, lines: 4, seed: d + 4, edge: false });
      x.lineWidth = 1.2; x.beginPath(); for (let i = 0; i <= 60; i++) x.lineTo(...P(i / 60 * a / L, 1)); x.moveTo(...P(0, 0)); x.lineTo(...P(0, 1)); x.moveTo(...P(0, 0)); for (let i = 1; i <= 80; i++) x.lineTo(...P(i / 80, 0)); x.stroke();
    }
    // fibres that still hold the two arms together, and the thin end of the crack
    x.strokeStyle = c[1]; x.lineWidth = 1.2; [.5, .58, .65, .71, .77].forEach((q, i) => { const s = q * a, e = s + (i % 2 ? .035 : .05) * a; x.beginPath(); x.moveTo(X(s), Y0 + def(s)); x.lineTo(X(e), Y0 - def(e)); x.stroke() });
    K.crack(x, [[X(a * .8), Y0], [X(a), Y0]], 2.2, 3);
    // the blade, 30 degrees; it touches the two corners at the end
    const tan = Math.tan(Math.PI / 12), tip = y / tan, back = tip - 11 / tan; x.beginPath(); x.moveTo(X(tip), Y0); x.lineTo(X(back), Y0 - 11 * k); x.lineTo(-9, Y0 - 11 * k); x.lineTo(-9, Y0 + 11 * k); x.lineTo(X(back), Y0 + 11 * k); x.closePath(); x.fillStyle = K.C.steel; x.fill(); x.strokeStyle = K.C.ink; x.stroke();
    // forces
    const l = K.len(F, 2259, 36), e = def(0) + t + 2; K.arrow(x, X0, Y0 - e, X0, Y0 - e - l, 'load', K.F.n(F), { at: 'head' }); K.arrow(x, X0, Y0 + e, X0, Y0 + e + l, 'load');
    K.pair(x, X(a) + 2, Y0, Math.PI / 2, t + 9, 'pull', 5); X(a) + 80 < w ? K.text(x, 'stretched', X(a) + 12, Y0 - t - 8) : K.text(x, 'stretched', X(a), Y0 - t - 18, { align: 'center' });
    if (state === 'green') { for (const i of [0, 1, 2]) K.drop(x, w - 40 + i * 13, Y0 + t + 18 + i % 2 * 5, 5); K.text(x, 'green', w - 50, Y0 + t + 25, { align: 'right' }) } else K.text(x, 'dry', w - 10, Y0 + t + 25, { align: 'right' });
    K.dim(x, X0, 146, X(a), 146, K.F.mm(a, 1));
    const p = K.plot(x, [38, 208, w - 52, 56], { x: [0, 20], y: [0, 2.4], xt: [0, 5, 10, 15, 20], yt: [0, 1, 2], xl: 'opening, mm', yl: 'force on each arm, kN' });
    p.line(v => m.open(state, v / 2).F / 1000, K.C.ink, [], 1, 20); p.dot(2 * y, F / 1000, K.C.ink, 0, 6);
  });

  // 3. the joist on its post
  const notch = K.fig('split-notch', (x, w, h) => {
    const k = .52, X0 = 70, Y0 = 82, D = DEEP * k, al = wood / 100, left = m.left(al), Yn = Y0 + al * D, Xs = X0 + 40 * k, Xc = Xs + OUT * k, W = w - X0 + 10, Yb = Y0 + D;
    K.board(x, (u, v) => [Xs + (v - .5) * 80 * k, Yn + u * (h + 8 - Yn)], { c: soft, ratio: (h + 8 - Yn) / (80 * k), lines: 6, seed: 5 });
    // one joist, cut to the shape of the notch
    const shape = () => { x.beginPath(); for (const q of [[X0, Y0], [X0 + W, Y0], [X0 + W, Yb], [Xc, Yb], [Xc, Yn], [X0, Yn]]) x.lineTo(...q); x.closePath() };
    x.save(); shape(); x.clip(); K.board(x, K.rect(X0, Y0, W, D), { c: soft, ratio: W / D, lines: 13, seed: 2, edge: false }); x.restore(); shape(); x.lineWidth = 1.2; x.stroke();
    if (al < 1) { K.crack(x, [[Xc, Yn], [Xc + 125, Yn]], 4, 4); K.pair(x, Xc + 30, Yn, Math.PI / 2, 20, 'pull', 7); K.text(x, 'stretched', Xc + 42, Yn - 9) }
    // the load at which this end gives way in shear; the post pushes back as much. Dashed: the whole joist
    const l = K.len(left, 1, 56), XL = Math.min(w - 110, 330); if (al < 1) { x.save(); x.setLineDash([3, 4]); x.strokeStyle = K.C.soft; x.beginPath(); x.moveTo(XL, Y0 - 2); x.lineTo(XL, Y0 - 58); x.moveTo(XL - 7, Y0 - 58); x.lineTo(XL + 7, Y0 - 58); x.stroke(); x.restore(); K.text(x, 'whole joist', XL + 14, Y0 - 53, { color: K.C.soft, size: 15 }) }
    K.arrow(x, XL, Y0 - 2 - l, XL, Y0 - 2, 'load'); K.text(x, 'shear ' + K.F.pct(left * 100), XL + 14, Y0 - 12);
    K.arrow(x, Xs, Yn + 3 + l, Xs, Yn + 3, 'load');
    K.dim(x, X0 - 9, Y0, X0 - 9, Yn, ''); K.text(x, K.F.mm(al * DEEP), X0 - 17, (Y0 + Yn) / 2 + 5, { align: 'right' }); K.scale(x, w - 176, h - 12, k);
  });

  // 4. numbers and controls
  const show = () => { const { a, F } = m.open(state, y); K.out('split-force', K.F.force(F)); K.out('split-long', K.F.len(a, 1)); view.paint() };
  K.range('split-open', v => { y = v / 2; show() }, K.F.len); K.radio('split-state', v => { state = v; show() });
  K.range('split-notch-left', v => { wood = v; K.out('split-rule', K.F.pct(m.left(v / 100) * 100)); K.out('split-test', TESTS[v] ? K.F.pct(TESTS[v]) : 'not tested'); notch.paint() }, v => v + '%');
})();
