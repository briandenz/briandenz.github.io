// Water pushes: a table top that must move, and a tenon that crushes itself.
(() => {
  // 1. the model. rh in %, widths in mm. The wood settles fully at each humidity (outer limit).
  const mc = rh => PHYS.f.emc(rh / 100, 21), FIT = 50, PEG = 400, WIDE = 900, OAK = PHYS.woods[1];
  const m = (PHYS.m ||= {}).water = {
    mc,
    move: (wood, D, rh, from = FIT) => D * wood.ct * (mc(rh) - mc(from)), // change of a width D, flat sawn
    slot: (wood, d = PEG) => d * wood.ct * (mc(70) - mc(30)),
    // gap after dry, damp, dry. e: share of the width that springs back; the rest of the swelling stays crushed
    gap: (e, D = 40, dry = 35, damp = 70) => D * Math.max(0, OAK.ct * (mc(damp) - mc(dry)) - e),
  };
  // 2. state
  const TIMES = 4, DMAX = mc(70) - mc(FIT);
  let rh = 35, glued = false, now, stop; // now: gap open, push, cells crushed, each 0 to 1
  const wet = () => mc(rh) - mc(FIT);

  // 3a. the table top from above
  const top = K.fig('water-top', (x, w, h) => {
    const s = (w - 24) / 965, cx = w / 2, half = WIDE / 2 * s, Y0 = 60, H = 122, Y1 = Y0 + H, B = Math.max(34, 85 * s), d = wet(), mv = glued ? 0 : m.move(K.wood, WIDE, rh) * TIMES * s;
    const W = 2 * half + mv, a = d / DMAX;
    // the top (grain up and down) and the end board (grain across)
    K.board(x, (u, v) => [cx - W / 2 + v * W, Y0 + u * H], { ratio: H / W, lines: 26, stress: glued ? u => -.8 * a * K.clamp((u - .35) / .65) ** 1.5 : null, nu: 30, nv: 1 });
    K.board(x, K.rect(cx - half, Y1, 2 * half, B), { ratio: 2 * half / B, lines: 6, seed: 4 });
    // the width on the day it was fitted
    x.save(); x.setLineDash([5, 4]); x.strokeStyle = K.C.ink; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(cx + k * half, Y0 - 12); x.lineTo(cx + k * half, Y1); x.stroke() } x.restore();
    K.text(x, 'fitted at 50%', w - 4, Y0 - 18, { align: 'right' });
    // water goes in or out through the end grain
    K.text(x, d > .05 ? 'water goes in' : d < -.05 ? 'water leaves' : 'no change', 4, Y0 - 18);
    const n = Math.ceil(Math.abs(d)); for (let i = 0; i < n; i++) K.drop(x, 114 + i * 15, Y0 - 22, 5);
    if (n) { const X = 118 + n * 15; d > 0 ? K.arrow(x, X, Y0 - 38, X, Y0 - 5, 'water') : K.arrow(x, X, Y0 - 5, X, Y0 - 38, 'water') }
    const ym = Y1 + B / 2;
    if (glued) {
      x.save(); x.strokeStyle = K.C.glue; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - half, Y1); x.lineTo(cx + half, Y1); x.stroke(); x.restore();
      if (Math.abs(d) > .05) {
        const L = K.len(Math.abs(d), DMAX, 52), kind = d < 0 ? 'pull' : 'push', c = cx - half * .5;
        K.pair(x, c, Y1 - 34, 0, L, kind, 8); K.text(x, d < 0 ? 'stretched' : 'squeezed', c, Y1 - 54, { align: 'center' });
        K.pair(x, c, ym, 0, L, d < 0 ? 'push' : 'pull', 8); // the end board pushes back
      }
      K.scale(x, cx - half, Y1 + B + 18, s); strips(x, w, Y1 + B + 42);
    } else {
      const r = Math.max(4.5, 6 * s), k = PEG * s, peg = X => { x.beginPath(); x.arc(X, ym, r, 0, 7); x.fillStyle = K.css(K.pale(K.wood.c[1], 0)); x.fill(); x.lineWidth = 1.2; x.stroke() };
      const out = m.move(K.wood, PEG, 70) * TIMES * s, inn = -m.move(K.wood, PEG, 30) * TIMES * s;
      for (const e of [-1, 1]) { const A = cx + e * (k - inn), C = cx + e * (k + out); hole(x, Math.min(A, C), Math.max(A, C), ym, r + 1); peg(cx + e * k + mv / 2 * PEG / (WIDE / 2)) }
      peg(cx);
      K.scale(x, cx - half, Y1 + B + 22, s, TIMES); close(x, w, Y1 + B + 40, cx + k, ym + r + 3);
    }
  });
  // a slot: white, round at both ends
  function hole(x, a, b, y, r) { x.beginPath(); x.arc(a, y, r, Math.PI / 2, Math.PI * 1.5); x.arc(b, y, r, -Math.PI / 2, Math.PI / 2); x.closePath(); x.fillStyle = K.C.bg; x.fill(); x.lineWidth = 1.2; x.strokeStyle = K.C.ink; x.stroke() }
  // the right slot at its true shape, with an 8 mm peg
  function close(x, w, Y, fromX, fromY) {
    const q = 5, W = 150, X = w - W - 8, H = 66, y = Y + H / 2, r = 4 * q, t = m.move(K.wood, PEG, rh), out = m.move(K.wood, PEG, 70), inn = -m.move(K.wood, PEG, 30), c = X + W / 2 - (out - inn) * q / 2;
    K.board(x, K.rect(X, Y, W, H), { ratio: W / H, lines: 6, seed: 4, edge: false }); hole(x, c - inn * q, c + out * q, y, r + 1);
    x.beginPath(); x.arc(c + t * q, y, r, 0, 7); x.fillStyle = K.css(K.pale(K.wood.c[1], 0)); x.fill(); x.stroke();
    x.save(); x.setLineDash([5, 4]); x.beginPath(); x.moveTo(c, Y - 4); x.lineTo(c, Y + H + 4); x.stroke(); x.restore();
    K.text(x, 'right peg, close up', X - 10, y - 4, { align: 'right' }); K.text(x, Math.abs(t) < .05 ? 'at its centre' : K.F.mm(Math.abs(t)) + (t < 0 ? ' inward' : ' outward'), X - 10, y + 16, { align: 'right' });
  }
  // the test: a strip that is held, and a strip that is torn
  function strips(x, w, Y) {
    const c = PHYS.woods[0].c, X = w * .2, W = w * .3;
    [[3.9, 'held, 3.9 MPa'], [5.5, 'torn, 5.5 MPa']].forEach(([v, s], i) => {
      const y = Y + 11 + i * 34, L = v / 5.5 * w * .16, P = K.rect(X, y, W, 22);
      K.board(x, (u, q) => P(q, u), { c, ratio: 22 / W, lines: 22, seed: 2, stress: () => v / 8, nu: 1, nv: 1 });
      K.arrow(x, X - 2, y + 11, X - 2 - L, y + 11, 'pull'); K.arrow(x, X + W + 2, y + 11, X + W + 2 + L, y + 11, 'pull');
      if (i) K.crack(x, [[X + W * .5, y], [X + W * .5 + 2, y + 22]], 5, 2);
      K.text(x, s, w - 4, y + 16, { align: 'right' });
    });
    K.text(x, 'test strips, white oak', 4, Y + 4, { color: K.C.soft, size: 15 });
  }

  // 3b. the end of a 40 x 12 mm tenon in its mortise. The mortise is long with the grain of the leg, so it keeps its length.
  const ten = K.fig('water-tenon', (x, w, h) => {
    const [g, p, k] = now, s = Math.min(5.4, (w - 100) / 48), cx = w / 2, Y = 12, H = 158, M = 40 * s, T = 13 * s, y = Y + H / 2 - T / 2, open = (m.gap(.005) + m.gap(.01)) / 2 * 10 * s * g, a = cx - M / 2, L = M - open;
    K.board(x, K.rect(4, Y, w - 8, H), { c: OAK.c, ratio: (w - 8) / H, lines: 15, seed: 6, edge: false });
    x.fillStyle = K.C.bg; x.fillRect(a, y, M, T);
    K.board(x, K.rect(a + open / 2, y, L, T), { c: OAK.c, ratio: L / T, end: true, pith: [.5, 4], lines: 5, seed: 3, stress: (u, v) => -p * (.25 + .6 * Math.pow(Math.abs(2 * u - 1), 3)), nu: 30, nv: 1 });
    x.lineWidth = 1.5; x.strokeStyle = K.C.ink; x.strokeRect(a, y, M, T);
    // cells at both ends: round when new, flat after the damp
    x.lineWidth = 1.2; for (const e of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const rx = K.mix(5.4, i ? 3.4 : 2, k), step = K.mix(12, 6.6, k); x.beginPath(); x.ellipse(cx + e * (L / 2 - 7 * K.mix(1, .6, k) - i * step), y + T * (j + .5) / 5, rx, T / 10 - .8, 0, 0, 7); x.fillStyle = K.C.bg; x.fill(); x.stroke() }
    if (!p && !g) K.text(x, 'cells, drawn large', a, y - 10);
    if (p > .02) for (const e of [-1, 1]) K.pair(x, cx + e * M / 2, y + T / 2, 0, 38 * p, 'push', 2);
    if (p > .9) { K.text(x, 'squeezed', cx, y + T / 2 + 5, { align: 'center' }); K.text(x, 'cells crushed', a, y - 10, { align: 'center' }) }
    if (g > .9) { K.text(x, 'gap', a + open / 4, y - 10, { align: 'center' }); K.text(x, 'gap', a + M - open / 4, y - 10, { align: 'center' }); K.text(x, 'cells stay flat', cx, y + T + 22, { align: 'center' }) }
    if (p > .5) for (const e of [-15, 0, 15]) K.drop(x, cx + e, y - 14, 5);
    K.scale(x, 6, h - 16, s); if (g > 0) K.text(x, 'gap drawn 10 times larger', w - 4, h - (w < 330 ? 38 : 12), { align: 'right', size: 15, color: K.C.soft });
  });

  // 4. numbers
  const len = v => Math.abs(v) < .005 ? '0 mm' : K.F.len(Math.abs(v), 1), sign = v => (v > .005 ? '+' : v < -.005 ? '−' : '') + len(v);
  const show = () => {
    const D = m.move(K.wood, WIDE, rh);
    K.out('water-mc', K.F.sig(mc(rh), 2) + '%'); K.out('water-width', sign(D)); K.out('water-widthw', glued ? 'is what the 900 mm top wants, but it is held' : 'change of the 900 mm width');
    K.out('water-travel', len(m.move(K.wood, PEG, rh))); K.out('water-slot', len(Math.ceil(m.slot(K.wood) * 16 / 25.4) * 25.4 / 16)); // up to the next 1/16 in, so that the peg never jams
    for (const e of document.querySelectorAll('.water-free')) e.hidden = glued; for (const e of document.querySelectorAll('.water-held')) e.hidden = !glued; top.paint();
  };
  // 5. controls
  K.onWood(show); K.range('water-air', v => { rh = v; show() }, v => v + '%'); K.radio('water-fix', v => { glued = v === 'glue'; show() });
  let first = true;
  K.radio('water-step', v => {
    const to = [[0, 0, 0], [0, 1, 1], [1, 0, 1]][v], from = now; stop && stop();
    K.out('water-gap', v === '2' ? 'about ' + m.gap(.01).toFixed(1) + ' to ' + m.gap(.005).toFixed(1) + ' mm' : 'no gap'); K.out('water-gapw', v === '2' ? 'gap in a 40 mm red oak tenon, 35 to 70% humidity and back (calculated)' : 'in a 40 mm red oak tenon');
    if (first) { first = false; now = to; ten.paint() } else stop = K.run(700, t => { now = from.map((q, i) => K.mix(q, to[i], t)); ten.paint() });
  });
})();
