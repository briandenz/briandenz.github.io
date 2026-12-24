// The whole chair: a push on the seat, four joints that share it, and the front joint enlarged.
(() => {
  // 1. The model. Each side frame gets half of the push. mm, N, N m. Shares: front leg to rail, back leg to rail, back leg to stretcher, front leg to stretcher (kilic).
  const B = PHYS.beech, T = 21, RAIL = 60, STR = 30, ARM = .42, CARRY = .915, SHARE = [.386, .347, .144, .123];
  const stick = h => B.mor * T * h * h / 6 / 1000; // bending moment that breaks a clear stick
  const m = (PHYS.m ||= {}).chair = {
    breaks: a => PHYS.t.chairBeech[a][a][0], many: a => PHYS.t.chairBeech[a][a][1],
    total: P => P / 2 * ARM,
    joint: (P, i = 0) => m.total(P) * CARRY * SHARE[i],
    pull: (P, a) => m.joint(P) * 1000 / PHYS.f.arm(RAIL, a), // N
    rail: P => m.joint(P) / stick(RAIL),
    strJoint: P => m.joint(P, 2) / PHYS.f.tenon(STR, 30, 30, B.fv),
    str: P => m.joint(P, 2) / stick(STR),
    // lean of the legs in radians, from the tested stiffness of a T joint. The longest tenon in that test was 45 mm.
    lean: (P, a) => m.joint(P) / PHYS.t.stiffBeech[a][Math.min(a, 45)],
  };

  // 2. State
  let a = 30, P = 1375.2; const TIMES = 3, BIG = 3545;
  const S = { c: B.c };

  // 3. The chair from the side, mm from the front of the front foot, y up
  const view = K.fig('chair-view', (x, w, h) => {
    const s = .325, gy = h - 58, X0 = (w - 358) / 2 + 84, broken = P >= m.breaks(a), th = m.lean(P, a) * TIMES, out = broken ? 22 : 0;
    const px = (X, Y) => [X0 + X * s, gy - Y * s], thB = th + out / 420;
    // a point on a leg: legs turn about the back corner of the foot. l: 0 front, 1 back; X from 0 to 60 across the leg
    const on = (l, X, Y) => { const t = l ? thB : th, c = Math.cos(t), n = Math.sin(t); return px(l * 390 + 60 + (X - 60) * c + Y * n, Y * c - (X - 60) * n) };
    const leg = (l, H) => K.board(x, (u, v) => on(l, v * 60, u * H), { ...S, ratio: H / 60, lines: 5, seed: 3 + l });
    // floor and block
    x.strokeStyle = K.C.line; x.beginPath(); x.moveTo(X0 - 30, gy + .5); x.lineTo(X0 + 450 * s + 40, gy + .5); x.stroke();
    x.fillStyle = K.C.steel; x.fillRect(X0 + 450 * s + 1, gy - 14, 12, 14); x.strokeStyle = K.C.ink; x.strokeRect(X0 + 450 * s + 1, gy - 14, 12, 14);
    leg(0, 450); leg(1, 900);
    // rail and stretcher: almost straight, a little S
    const bar = (top, H, seed) => {
      const A = on(0, 60, top), E = on(1, 0, top - H), L = E[0] - A[0] - out * s * top / 420, l = E[0] - L, k = .12 * th;
      K.board(x, K.bent(l, A[1], L, H * s, u => k * L * u * (1 - u) * (1 - 2 * u)), { ...S, ratio: 330 / H, lines: H / 10, seed });
      return l;
    };
    const lx = bar(450, 60, 8); bar(209.5, 30, 9);
    // the two rail tenons inside the legs: red where squeezed, blue where stretched
    const Ms = [0, 1, 2, 3].map(i => m.joint(P, i)), top = m.joint(m.breaks(a));
    const spots = [[0, 420, a], [1, 420, a], [1, 194.5, 30], [0, 194.5, 30]];
    spots.slice(0, 2).forEach(([l, y, t], i) => {
      const x0 = l ? 0 : 60 - t, slip = l ? 0 : out * y / 420, f = K.clamp(Ms[i] / top), q = (X, Y) => on(l, X + slip, Y);
      const half = (y0, y1, kind) => { x.beginPath(); for (const p of [[x0, y0], [x0 + t, y0], [x0 + t, y1], [x0, y1]]) x.lineTo(...q(...p)); x.closePath(); x.fillStyle = K.C.bg; x.globalAlpha = .55; x.fill(); x.globalAlpha = 1; x.fillStyle = K.stress((.15 + .85 * f) * (f > 0), kind); x.fill() };
      half(y, y + t / 2, l ? 'pull' : 'push'); half(y - t / 2, y, l ? 'push' : 'pull');
      x.beginPath(); for (const p of [[x0, y - t / 2], [x0 + t, y - t / 2], [x0 + t, y + t / 2], [x0, y + t / 2]]) x.lineTo(...q(...p)); x.closePath(); x.lineWidth = 1; x.strokeStyle = K.C.ink; x.stroke();
    });
    // turning arrows: the radius follows the moment
    const at = spots.map(([l, y]) => on(l, 30, y)), R = Ms.map(M => K.len(M, top, 25));
    at.forEach(([X, Y], i) => { if (R[i]) turn(x, X, Y, R[i]) });
    // rope over the front edge, and the forces that hold the chair: they are as large as the push
    const F = K.len(P, BIG, 36), [rx, ry] = on(0, 0, 450);
    x.strokeStyle = K.C.iron; x.lineWidth = 2; x.beginPath(); x.moveTo(lx + 40, ry - 2); x.lineTo(rx - 1, ry - 2); x.lineTo(rx - 5, ry + 3); x.lineTo(rx - 5, gy); x.stroke();
    K.text(x, 'rope', on(0, 0, 60)[0] - 14, gy - 12, { align: 'right' });
    if (F) {
      const [ax, ay] = on(0, 0, 420); K.arrow(x, ax - F - 7, ay, ax - 7, ay, 'load', 'push');
      K.arrow(x, rx - 5, gy + 2, rx - 5, gy + 2 + F); const hx = X0 + 450 * s; K.arrow(x, hx - 4, gy + 3 + F, hx - 4, gy + 3); K.arrow(x, hx + 14 + F, gy - 7, hx + 14, gy - 7, 'load', 'block');
    }
    // strength used: the front joint, the rail beside it, the stretcher joint
    const used = v => K.F.pct(Math.round(v * 100));
    K.text(x, broken ? 'breaks here' : used(P / m.breaks(a)) + ' used', at[0][0] - 24, at[0][1] + 32, { align: 'right', bold: 1 }); K.text(x, used(m.rail(P)), (at[0][0] + at[1][0]) / 2, at[0][1] + 30, { align: 'center' }); K.text(x, used(m.strJoint(P)), at[2][0] + 22, at[2][1] + 5);
    K.scale(x, 2, h - 5, s, TIMES);
    zoom(x, X0 - 62, 22, 1.36, th, broken, [at[0][0], at[0][1] - R[0] - 4]);
  });
  // a turning arrow, open on the left
  function turn(x, X, Y, r) {
    const e = Math.PI * .78, tip = [X + r * Math.cos(e), Y + r * Math.sin(e)], b = e + Math.PI / 2, H = Math.min(9, r * .7);
    x.save(); for (const p of [1, 0]) { x.strokeStyle = x.fillStyle = p ? K.C.bg : K.C.ink; x.lineWidth = 2 + p * 3; x.beginPath(); x.arc(X, Y, r, -Math.PI * .75, e - H / r * .7); x.stroke(); x.beginPath(); x.moveTo(tip[0], tip[1]); for (const d of [-1, 1]) x.lineTo(tip[0] - H * Math.cos(b + d * .5), tip[1] - H * Math.sin(b + d * .5)); x.closePath(); if (p) x.stroke(); x.fill() } x.restore();
  }

  // 4. The front joint, cut open. The point 0, 0 is the top of the shoulder; the leg turns about it, the rail stays level.
  function zoom(x, X, Y, s, th, broken, to) {
    const c = Math.cos(th), n = Math.sin(th), out = broken ? 11 : 0, W = a, L = a, d = (RAIL - W) / 2, E = 68;
    const q = (u, v) => [X + (60 + u) * s, Y + v * s], leg = (u, v) => q(u * c - v * n, u * n + v * c), wave = (v, k) => k * Math.sin(v * 6.28) * 2;
    const foot = leg(-14, 72); x.strokeStyle = K.C.line; x.beginPath(); x.moveTo(...foot); x.lineTo(...to); x.stroke();
    K.board(x, (u, v) => leg(v * 60 - 60, u * 74 + (u > .99 ? wave(v, 1) : 0)), { ...S, ratio: 74 / 60, lines: 8, seed: 3 });
    // hole of the mortise
    x.beginPath(); for (const p of [[0, d], [-L, d], [-L, d + W], [0, d + W]]) x.lineTo(...leg(...p)); x.closePath(); x.fillStyle = K.C.bg; x.fill(); x.stroke();
    // rail and tenon are one piece; the glued end of the tenon follows the leg until it breaks
    K.board(x, (u, v) => q(out + u * E + (u > .99 ? wave(v, 1) : 0), v * RAIL), { ...S, ratio: E / RAIL, lines: 8, seed: 8 });
    const f = K.clamp(P / m.breaks(a)), ten = (u, v) => { const g = -L * (1 - u), y = d + v * W, t = K.clamp(1 - u), k = t * t * (3 - 2 * t), A = q(g, y), D = leg(g, y); return [K.mix(A[0], D[0], k) + out * s, K.mix(A[1], D[1], k)] };
    K.board(x, ten, { ...S, ratio: 1, lines: 4, seed: 12, stress: (u, v) => (v - .5) * 2 * f, nu: 12, nv: 12 });
    if (broken) { K.crack(x, [leg(-L, d + W), leg(-Math.min(L + 7, 55), Math.min(d + W + 9, 63)), leg(-Math.min(L + 6, 54), 72)], 3, 2); K.crack(x, [leg(-L, d), leg(-L + 6, d - 6), leg(-L + 5, 0)], 2.5, 5) }
    if (P) {
      const F = K.len(m.pull(P, a), m.pull(BIG, 50), 46), y0 = q(0, Math.max(4, d / 2))[1], y1 = q(0, d + W * .8)[1], mid = q(out / 2, 0)[0];
      K.pair(x, mid, y0, 0, F, 'push', 2); K.pair(x, mid, y1, 0, F, 'pull', 4);
      K.text(x, 'squeezed', mid + 6, Y - 7); K.text(x, 'stretched, ' + K.F.n(m.pull(P, a)), mid + 6, q(0, RAIL)[1] + 17);
    }
  }

  // 5. Numbers and controls
  const show = () => {
    [P / m.breaks(a), m.strJoint(P), m.rail(P), m.str(P)].forEach((v, i) => { K.$('chair-b' + i).style.width = Math.min(100, v * 100) + '%'; K.out('chair-u' + i, K.F.pct(v * 100)) });
    K.out('chair-pull', K.F.force(m.pull(P, a))); K.out('chair-one', K.F.force(m.breaks(a))); K.out('chair-many', K.F.force(m.many(a))); view.paint();
  };
  const push = K.range('chair-push', v => { P = v; show() }, K.F.force);
  K.radio('chair-tenon', v => { a = +v; const e = K.$('chair-push'); e.max = m.breaks(a); e.step = m.breaks(a) / 100; push.set(Math.min(P, m.breaks(a))) });
})();
