// The pry bar: a push on a rail, the two large forces inside its joint, and the length of the tenon.
(() => {
  // 1. the model. Beech T joint as tested: rail and leg 60 mm wide, push 300 mm from the leg. Tenon of the first drawing: 40 wide, 30 long, mm
  const beech = PHYS.beech, R = 60, far = 300, z = PHYS.f.arm(R, 40), most = PHYS.t.beech[40][30], stiff = PHYS.t.stiffBeech[40][30], tested = [20, 30, 40, 45];
  const m = (PHYS.m ||= {}).tenon = {
    moment: P => P * far / 1000, // N m
    force: P => P * far / z, // pull, and squeeze, N
    angle: M => M / stiff, // rad
    drop: P => far * Math.sin(m.angle(m.moment(P))), // mm, from the turn of the joint only
    used: P => 100 * m.moment(P) / most, // %
    strength: (W, L) => PHYS.f.tenon(R, W, L, beech.fv), // N m
    near: L => tested.reduce((a, b) => Math.abs(b - L) < Math.abs(a - L) ? b : a), // closest length that was tested
    breaks: L => L <= 30 ? 'glue' : L < 40 ? 'mixed' : 'wood',
    rail: (mor, t, h) => mor * t * h * h / 6000, // rail without a joint, N m
  };
  // 2. state
  let P = 400, L = 30, W = 40;
  const times = 2; // how many times larger the turn is drawn

  // 3. parts of the drawings
  // a wavy line from a to b: where a long piece is cut short
  const wave = (a, b) => Array.from({ length: 25 }, (_, i) => { const t = i / 24, n = Math.hypot(b[0] - a[0], b[1] - a[1]), s = 4 * Math.sin(t * 2 * Math.PI); return [K.mix(a[0], b[0], t) - (b[1] - a[1]) / n * s, K.mix(a[1], b[1], t) + (b[0] - a[0]) / n * s] });
  const path = (x, pts) => { x.beginPath(); for (const p of pts) x.lineTo(...p); x.closePath() };
  // wood with any outline: pts in px, B as for K.board
  const piece = (x, pts, B, o) => { x.save(); path(x, pts); x.clip(); K.board(x, B, { c: beech.c, edge: false, ...o }); x.restore(); path(x, pts); x.strokeStyle = K.C.ink; x.lineWidth = 1.2; x.stroke() };
  // leg with its mortise. at(a, b): px of a point in mm; a = 0 at the face of the leg, b = 0 at the middle of the rail, down is plus
  function leg(x, at, up, down, W, L, stress) {
    piece(x, [...wave(at(-R, -up), at(0, -up)), ...wave(at(0, down), at(-R, down))], (u, v) => at(-R + v * R, -up - 4 + u * (up + down + 8)), { ratio: (up + down) / R, lines: 13, seed: 4, stress, nu: 60, nv: 24 });
    path(x, [at(-L, -W / 2), at(0, -W / 2), at(0, W / 2), at(-L, W / 2)]); x.fillStyle = K.C.bg; x.fill(); x.stroke();
  }
  // rail with its tenon, up to a cut at end. at: the same, but it turns with the rail
  const rail = (x, at, end, W, L, stress) => piece(x, [at(0, -R / 2), ...wave(at(end, -R / 2), at(end, R / 2)), at(0, R / 2), at(0, W / 2), at(-L, W / 2), at(-L, -W / 2), at(0, -W / 2)], (u, v) => at(-L + u * (end + 3 + L), (v - .5) * R), { ratio: (end + L) / R, lines: 11, seed: 2, stress, nu: 60, nv: 24 });
  // turn by a (rad) around the point c on the face of the leg, and move out by d mm
  const turned = (at, a, c, d = 0) => (p, q) => at(d + p * Math.cos(a) - (q - c) * Math.sin(a), c + p * Math.sin(a) + (q - c) * Math.cos(a));

  // 4. the lever
  const view = K.fig('tenon-view', (x, w) => {
    const s = w > 500 ? 2.8 : 2.3, X = 6 + R * s, Y = (w > 500 ? 60 : 77) + 30 * s, at = (a, b) => [X + a * s, Y + b * s], a = m.angle(m.moment(P)) * times, share = P / 990, F = m.force(P), low = 25, high = low - z;
    const T = turned(at, a, low), end = (w - 6 - X) / s - 8, hit = end - 10, cut = hit - 22, spot = (p, q, c, r) => share * Math.exp(-((p * p + (q - c) ** 2) / (r * r)));
    leg(x, at, 48 / s + 30, 30 + 40 / s, 40, 30, (u, v) => -spot((v - 1) * R, -(48 / s + 30) + u * (60 + 88 / s), low, 11));
    rail(x, T, cut, 40, 30, (u, v) => { const p = -30 + u * (cut + 33), q = (v - .5) * R; return p < 14 && Math.abs(q) < 20 ? .5 * share * (p < 0 ? 1 : 1 - p / 14) : -spot(p, q, low + 2, 10) });
    const c = cut + 5; piece(x, [...wave(T(c, -R / 2), T(c, R / 2)), T(end, R / 2), T(end, -R / 2)], (u, v) => T(c - 3 + u * (end - c + 3), (v - .5) * R), { ratio: (end - c) / R, lines: 11, seed: 2 });
    // the push and its lever
    const [hx, hy] = T(hit, -R / 2), n = K.len(P, 990, 40); if (P) K.arrow(x, hx, hy - n - 1, hx, hy - 1, 'load', K.F.n(P));
    K.dim(x, X, 286, hx, 286, ''); K.text(x, far + ' mm', (X + hx) / 2, 280, { align: 'center' });
    // the pair inside, on one scale
    if (P) {
      const l = K.len(F, m.force(990), w > 500 ? 95 : 66), pull = at(0, high), push = at(0, low), t = X + l + 12;
      K.slide(x, X - 15 * s, at(0, -12)[1], 0, Math.max(34, share * 22 * s), -1, 7);
      K.dim(x, X + 9, pull[1] + 3, X + 9, push[1] - 3, K.F.sig(z) + ' mm', { color: K.C.ink });
      K.pair(x, ...pull, 0, l, 'pull', 4); K.pair(x, ...push, 0, l, 'push', 3);
      K.text(x, K.F.n(F), t, pull[1] + 5, { color: K.C.pull }); K.text(x, K.F.n(F), t, push[1] + 5, { color: K.C.push });
    }
    K.scale(x, 6, 314, s, times);
  });

  // 5. the length of the tenon: a broken joint, and its strength
  const graph = K.fig('tenon-length', (x, w) => {
    const big = w > 500, s = big ? 1.9 : 1.25, X = 4 + R * s, Y = 140, at = (a, b) => [X + a * s, Y + b * s], how = m.breaks(L), glue = how !== 'wood', T = turned(at, how === 'glue' ? .1 : .07, 25, how === 'glue' ? 7 : how === 'mixed' ? 4 : 1);
    leg(x, at, 58, 58, W, L); rail(x, T, big ? 34 : 24, W, L);
    // film of glue on a cheek that slid; cracks in wood that broke
    if (glue) { const r = K.rnd(3); x.save(); x.strokeStyle = K.C.glue; x.lineWidth = 1.6; for (let i = 0; i < 34; i++) { const p = -L + 2 + (i * .618 % 1) * (L - 8), q = ((i + r()) / 34 - .5) * (W - 5); x.beginPath(); x.moveTo(...T(p, q)); x.lineTo(...T(p + 2 + r() * 3, q)); x.stroke() } x.restore() }
    if (how !== 'glue') { const k = how === 'wood' ? 1 : .5; K.crack(x, [at(-L, -W / 2), at(-L - 1, -W / 2 - 24 * k)], 3.5 * k, 2); K.crack(x, [at(-L, W / 2), at(-L + 1, W / 2 + 22 * k)], 3 * k, 5); if (how === 'wood') K.crack(x, [T(0, -W / 2), T(-2, -W / 5), T(1, W / 8)], 4, 3) }
    K.dim(x, ...at(-L, -64), ...at(0, -64), '', { color: K.C.ink }); K.text(x, L + ' mm', at(-L / 2, 0)[0], at(0, -64)[1] - 8, { align: 'center' });
    K.text(x, { glue: 'glue lets go', mixed: 'glue or wood', wood: 'wood breaks' }[how], X, at(0, 58)[1] + 26, { align: 'center' });
    K.scale(x, 6, 314, s);
    const x0 = X + (big ? 34 : 24) * s + 56, p = K.plot(x, [x0, 40, w - x0 - 8, 230], { x: [15, 50], y: [0, 500], xt: [20, 30, 40, 50], yt: [0, 100, 200, 300, 400, 500], xl: 'tenon length, mm', yl: 'strength, N·m' });
    x.save(); x.strokeStyle = K.C.line; x.setLineDash([3, 4]); for (const v of [30.5, 39.5]) { x.beginPath(); x.moveTo(...p(v, 0)); x.lineTo(...p(v, 70)); x.stroke() } x.restore();
    for (const [v, t] of [[24, 'glue'], [35, 'mixed'], [44.7, 'wood']]) K.text(x, t, ...p(v, 20), { align: 'center', size: w < 330 ? 13 : 15 });
    x.strokeStyle = K.C.line; x.lineWidth = 1; x.beginPath(); x.moveTo(...p(L, 0)); x.lineTo(...p(L, 500)); x.stroke();
    p.line(v => m.strength(W, v), K.C.ink, [], 20, 45); for (const v of tested) p.dot(v, PHYS.t.beech[W][v]);
    const [fx, fy] = p(33, m.strength(W, 33)); K.text(x, 'formula', fx + 6, fy + 24, { size: 15 }); const [kx, ky] = p(50, 130); K.text(x, 'measured', kx, ky, { align: 'right', size: 15 }); x.fillStyle = K.C.ink; x.beginPath(); x.arc(kx - 66, ky - 5, 4, 0, 7); x.fill();
  });

  // 6. controls and numbers
  K.range('tenon-push', v => {
    P = v; K.out('tenon-force', K.F.force(m.force(P))); K.out('tenon-moment', K.F.turn(m.moment(P))); K.out('tenon-drop', K.F.len(m.drop(P), 1)); K.out('tenon-used', K.F.pct(Math.round(m.used(P)))); view.paint();
  }, K.F.force);
  const show = () => {
    const n = m.near(L); K.out('tenon-strength', K.F.turn(m.strength(W, L))); K.out('tenon-tested', K.F.turn(PHYS.t.beech[W][n])); K.out('tenon-at', n + ' mm');
    K.out('tenon-breaks', { glue: 'The glue lets go and the tenon slides out', mixed: 'Mixed: glue or wood', wood: 'The leg splits or the tenon snaps' }[m.breaks(L)]); graph.paint();
  };
  K.range('tenon-long', v => { L = v; show() }, K.F.len); K.radio('tenon-wide', v => { W = +v; show() });
})();
