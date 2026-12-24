// Long grain to long grain: a board cut at a slope, glued and pulled.
(() => {
  // 1. the model: area, pull and slide on the glue line; measured strength left of pulled joints [slope, %] (source selbo; the square end: source wh),
  //    and straight lines between the tests
  const m = (PHYS.m ||= {}).glue = {
    line: n => PHYS.f.scarf(n),
    tests: [[0, 25], [5, 65], [8, 80], [10, 85], [12, 90]],
    tested: n => m.tests.some(p => p[0] === n),
    left(n) { const i = Math.max(1, m.tests.findIndex(p => p[0] >= n)), [a, p] = m.tests[i - 1], [b, q] = m.tests[i]; return K.mix(p, q, (n - a) / (b - a)) },
  };
  // 2. state: the cut is 1 in n, 0 is square
  let n = 8;
  const T = 20, LONG = 440, BIG = 5; // thickness and drawn length of the board, mm; the round view is 5 times larger
  // 3. drawing
  const view = K.fig('glue-view', (x, w, h) => {
    const F = 46, R = 56, s = (w - 2 * F - 14) / LONG, cx = w / 2, cy = 50, by = h - R - 8, a = -Math.atan2(1, n), c = Math.cos(a), d = Math.sin(a);
    // the board and its glue line, z times larger, around X, Y
    const piece = (X, Y, z, wide) => {
      const W = LONG * s * z, H = T * s * z;
      K.board(x, K.rect(X - W / 2, Y - H / 2, W, H), { ratio: LONG / T, lines: 7, seed: 4 });
      x.save(); x.strokeStyle = K.C.glue; x.lineWidth = wide; x.lineCap = 'butt'; x.beginPath(); x.moveTo(X - n * H / 2, Y + H / 2); x.lineTo(X + n * H / 2, Y - H / 2); x.stroke(); x.restore();
    };
    piece(cx, cy, 1, 2.5);
    for (const e of [-1, 1]) { const X = cx + e * (LONG * s / 2 + 3); K.arrow(x, X, cy, X + e * F, cy); K.text(x, 'pull', X + e * F / 2, cy - 12, { align: 'center' }) }
    if (n) K.dim(x, cx - n * T * s / 2, cy - T * s / 2 - 9, cx + n * T * s / 2, cy - T * s / 2 - 9, n * T + ' mm', { side: -1 });
    // the round view: the same place, larger
    x.save(); x.strokeStyle = K.C.line; x.beginPath(); x.arc(cx, cy, R / BIG, 0, 7); for (const e of [-1, 1]) { x.moveTo(cx + e * R / BIG, cy + 2); x.lineTo(cx + e * R * .98, by - R * .2) } x.stroke();
    x.beginPath(); x.arc(cx, by, R, 0, 7); x.fillStyle = K.C.bg; x.fill(); x.save(); x.clip(); piece(cx, by, BIG, 4); x.restore(); x.beginPath(); x.arc(cx, by, R, 0, 7); x.stroke(); x.restore();
    // the pull, split in two: square to the glue line and along it. Same scale as the black arrows
    const g = 23 * c;
    K.slide(x, cx - g * c, by - g * d, a, F * c, -1, 8);
    const little = F * -d < 6; if (!little) for (const e of [-1, 1]) { const f = -F * d, X = cx + g * c + e * d * 4, Y = by + g * d - e * c * 4; K.arrow(x, X, Y, X + e * d * f, Y - e * c * f, 'pull', '', { width: Math.min(3, f * .35) }) } // thin when short, so that it stays an arrow
    K.text(x, little ? 'hardly stretched' : 'stretched', cx + R + 12, by - 8); if (n) K.text(x, 'sliding', cx + R + 12, by + 16);
    K.text(x, BIG + ' times larger', cx - R - 12, by - 2, { align: 'right', size: 15, color: K.C.soft, max: 60 });
    K.scale(x, 6, h - 10, s);
  });
  const plot = K.fig('glue-plot', (x, w, h) => {
    const p = K.plot(x, [42, 32, w - 66, h - 78], { x: [0, 12], y: [0, 100], xt: [0, 4, 8, 12], yt: [0, 50, 100], xs: v => v ? '1 in ' + v : 'square', xl: 'slope of the cut', yl: 'strength left, %' });
    x.strokeStyle = K.C.line; x.beginPath(); x.moveTo(...p(n, 0)); x.lineTo(...p(n, 100)); x.stroke();
    p.line(m.tests); for (const t of m.tests) p.dot(...t);
    const [u, v] = p(n, m.left(n)); K.text(x, (n ? '' : 'at best ') + Math.round(m.left(n)) + '%', u + 10, v + 20, { bold: 1 });
    const [a, b] = p(12, 12); x.beginPath(); x.arc(a - 70, b - 5, 4, 0, 7); x.fill(); K.text(x, 'measured', a, b, { align: 'right', size: 15 });
  });
  // 4. numbers
  const show = () => {
    const q = m.line(n), on = m.tested(n);
    K.out('glue-area', K.F.sig(q.area) + ' times'); K.out('glue-pull', K.F.pct(+(100 * q.pull).toPrecision(2))); K.out('glue-slide', K.F.pct(+(100 * q.slide).toPrecision(2)));
    K.out('glue-left', (on ? '' : 'about ') + Math.round(m.left(n)) + '%'); K.out('glue-how', n ? on ? 'measured' : 'between two tests' : 'at best, measured');
    view.paint(); plot.paint();
  };
  // 5. controls. The board has the colours of the chosen wood
  K.range('glue-slope', v => { n = v; show() }, v => v ? '1 in ' + v : 'square end'); K.onWood(() => view.paint());
})();
