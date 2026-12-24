// The pin that bends: a nail pushed sideways, then a nail and a screw pulled out.
(() => {
  // 1. the model
  const D = 3.33, LONG = 63.5, SCREW = 4.17, DEEP = 25; // mm: 8d common nail, No. 8 wood screw, depth of both in the pull
  const m = (PHYS.m ||= {}).nail = {
    side(wood, t) { const q = PHYS.f.bearing(wood.Gb); return { q: q * D, ...PHYS.f.nail(D, t, LONG - t, q, q) } },
    full(wood) { for (let i = 20; i <= 400; i++) if (m.side(wood, i / 10).mode === 'IV') return i / 10; return NaN }, // first thickness at which more wood adds nothing
    pull: wood => ({ nail: PHYS.f.nailOut(wood.G, D, DEEP), screw: PHYS.f.screwOut(wood.G, SCREW, DEEP) }),
    // How the nail lies when the upper board has moved by d. z: height above the joint. at(z): how far the nail has moved there.
    // press: pieces of the nail that wood pushes on: [from z, to z, side of the nail, share of full bearing]. The pushes of the two boards are equal.
    shape(wood, t, d) {
      const { bends, x, P, q } = m.side(wood, t);
      if (bends === 2) return { at: z => d * K.clamp((z + x) / (2 * x)), press: [[-x, 0, 1, 1], [0, x, -1, 1]], rings: [-x, x] };
      if (bends === 1) { const a = (t + P / q) / 2; return { at: z => d * Math.max(0, z + x) / (a + x), press: [[-x, 0, 1, 1], [0, a, -1, 1], [a, t, 1, 1]], rings: [-x] } }
      return { at: () => 0, press: [[-2 * t, 0, 1, .5], [0, t, -1, 1]], rings: [] }; // straight: the lower board carries the same push over more depth, uncrushed
    },
  };

  // 2. state
  let t = 19;

  // 3. the nail pushed sideways
  const TIMES = 20, MOVE = D * .05 * TIMES; // the load is read at a lasting slip of 5% of the nail width; it is drawn 20 times larger
  const view = K.fig('nail-view', (x, w, h) => {
    const wood = K.wood, r = m.side(wood, t), s = Math.min(3.5, (h - 62) / 68), top = 24, W = Math.min(w - 128, 330), L = (w - W) / 2 - MOVE * s / 2, C = L + W / 2, joint = top + t * s, foot = top + 67.5 * s;
    const n = m.shape(wood, t, MOVE), X = u => C + u * s, Y = z => joint - z * s;
    K.board(x, K.rect(L, joint, W, foot - joint), { ratio: W / (foot - joint), lines: Math.max(4, Math.round((foot - joint) / 14)), seed: 3 });
    K.board(x, K.rect(L + MOVE * s, top, W, t * s), { ratio: W / (t * s), lines: Math.max(2, Math.round(t * s / 13)), seed: 8 });
    // a bend is a small curve, not a corner
    const at = z => { let a = 0; for (let i = -3; i <= 3; i++) a += n.at(z + i * .7); return a / 7 };
    const strip = (z0, z1, left, right) => { x.beginPath(); const N = 30; for (let i = 0; i <= N; i++) { const z = K.mix(z0, z1, i / N); x.lineTo(X(left(z)), Y(z)) } for (let i = N; i >= 0; i--) { const z = K.mix(z0, z1, i / N); x.lineTo(X(right(z)), Y(z)) } x.closePath() };
    // the holes as they were: what the nail has left is empty
    const tip = t - LONG; x.fillStyle = '#fff';
    strip(tip + 5, 0, () => -D / 2, z => Math.max(D / 2, at(z))); x.fill();
    strip(0, t, z => Math.min(MOVE - D / 2, at(z)), z => Math.max(MOVE + D / 2, at(z))); x.fill();
    // squeezed wood
    for (const [a, b, side, k] of n.press) for (const far of [2, 3.6, 5.2]) { strip(a, b, z => at(z), z => at(z) + side * (D / 2 + far)); x.fillStyle = K.stress(-.42 * k); x.fill() }
    // the nail
    const thick = z => D / 2 * K.clamp((z - tip) / 5, .08, 1), lean = (at(t) - at(t - 1)) * s; strip(tip, t, z => at(z) - thick(z), z => at(z) + thick(z)); x.fillStyle = K.C.steel; x.fill(); x.strokeStyle = K.C.ink; x.lineWidth = 1.2; x.stroke();
    x.save(); x.translate(X(at(t)), top); x.rotate(Math.atan(lean / s)); x.beginPath(); x.rect(-3.55 * s, -2 * s, 7.1 * s, 2 * s); x.fill(); x.stroke(); x.restore();
    // pushes of the wood on the nail
    for (const [a, b, side, k] of n.press) { const N = Math.max(1, Math.round((b - a) * s / 17)); if ((b - a) * s < 5) continue; for (let i = 0; i < N; i++) { const z = K.mix(a, b, (i + .5) / N), e = X(at(z) + side * (D / 2 + .3)); K.arrow(x, e + side * (14 + 12 * k), Y(z), e, Y(z), 'push', '', { width: 2.5 }) } }
    const [a, b] = n.press[0]; K.text(x, 'squeezed', X(at(b) + D / 2) + 36, Y((a + b) / 2) + 5);
    // bends
    for (const z of n.rings) { x.beginPath(); x.arc(X(at(z)), Y(z), D * s / 2 + 5, 0, 7); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(); x.strokeStyle = K.C.ink; x.lineWidth = 2; x.stroke(); if (z < 0) K.text(x, 'bends', X(at(z)) + D * s / 2 + 12, Y(z) + 19) }
    const away = w < 370 ? 30 : 50; if (n.rings.length) K.dim(x, X(-D / 2) - away, Y(0), X(-D / 2) - away, Y(-r.x), ''), K.text(x, K.F.mm(r.x, 1), X(-D / 2) - away - 8, Y(-r.x / 2) + 5, { align: 'right' }); else K.text(x, 'stays straight', X(D / 2) + 12, Y(-2 * t) + (foot - Y(-2 * t)) / 2);
    // your push, and the lower board held
    const len = K.len(r.P, 1350, 52), ya = top + t * s / 2, yb = joint + (foot - joint) / 2; K.arrow(x, L + MOVE * s - 3 - len, ya, L + MOVE * s - 3, ya); K.arrow(x, L + W + 3 + len, yb, L + W + 3, yb);
    K.text(x, K.F.n(r.P), L - 6, ya + (w < 330 ? -10 : 24), { align: 'right' }); K.text(x, K.F.n(r.P), L + W + 8, yb + 24);
    K.scale(x, 4, h - 10, s, TIMES);
  });

  // 4. the nail and the screw pulled out
  const pull = K.fig('nail-pull', (x, w, h) => {
    const wood = K.wood, p = m.pull(wood), s = 3.4, W = Math.min(w - 8, 440), L = (w - W) / 2, top = 4, face = top + 31 * s, out = 4 * s, up = face - DEEP * s, A = L + W * .28, B = L + W * .66;
    K.board(x, K.rect(L, top, W, face - top), { ratio: W / (face - top), lines: 9, seed: 5 });
    const steel = () => { x.fillStyle = K.C.steel; x.fill(); x.strokeStyle = K.C.ink; x.lineWidth = 1.2; x.stroke() };
    // a weight whose area follows the load
    const hang = (X, y, F, name) => {
      const a = 82 * Math.sqrt(F / 5850), Y = y + 16; x.strokeStyle = K.C.iron; x.lineWidth = 2; x.beginPath(); x.moveTo(X - 9, y - 5); x.lineTo(X, Y); x.lineTo(X + 9, y - 5); x.stroke();
      x.fillStyle = K.C.iron; x.fillRect(X - a / 2, Y, a, a); x.strokeStyle = K.C.ink; x.lineWidth = 1.2; x.strokeRect(X - a / 2, Y, a, a); K.text(x, name, X + 20, face + 20); K.text(x, K.F.n(F), X + a / 2 + 8, Y + a / 2 + 5);
    };
    // smooth nail: a clean hole stays behind
    const n = D * s / 2, head = face + 26; x.fillStyle = '#fff'; x.fillRect(A - n, up, 2 * n, face - up + 1); x.strokeStyle = K.C.ink; x.lineWidth = 1; x.beginPath(); x.moveTo(A - n, face); x.lineTo(A - n, up); x.lineTo(A + n, up); x.lineTo(A + n, face); x.stroke();
    x.beginPath(); x.moveTo(A - 1, up + out); x.lineTo(A - n, up + out + 14); x.lineTo(A - n, head); x.lineTo(A - 3.55 * s, head); x.lineTo(A - 3.55 * s, head + 6); x.lineTo(A + 3.55 * s, head + 6); x.lineTo(A + 3.55 * s, head); x.lineTo(A + n, head); x.lineTo(A + n, up + out + 14); x.lineTo(A + 1, up + out); x.closePath(); steel();
    // screw: the wood between its threads comes with it
    const R = SCREW * s / 2, root = R * .68, lift = 2.8 * s, y0 = up + out, rag = K.rnd(4), edge = side => { const q = []; for (let y = y0; y <= face + out; y += 5) q.push([B + side * (R + 1 + rag() * 3), y]); return q }, l = edge(-1), rr = edge(1);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(B - R - 3, face); for (let y = face; y >= up; y -= 6) x.lineTo(B - R - 1 - rag() * 4, y); for (let y = up; y <= face; y += 6) x.lineTo(B + R + 1 + rag() * 4, y); x.closePath(); x.fill(); x.strokeStyle = K.C.ink; x.lineWidth = 1; x.stroke();
    x.beginPath(); for (const q of l) x.lineTo(...q); for (const q of rr.reverse()) x.lineTo(...q); x.closePath(); x.fillStyle = K.css(K.pale(wood.c[0])); x.fill(); x.fillStyle = K.stress(.75, 'slide'); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(B, y0); const zig = side => { const q = []; for (let y = y0 + 8, k = 0; y < face + 14; y += lift / 2, k++) q.push([B + side * (k % 2 ? R : root), y + (side > 0 ? lift / 2 : 0)]); return q };
    for (const q of zig(-1)) x.lineTo(...q); x.lineTo(B - root, head - 6); x.lineTo(B - 4 * s, head + 6); x.lineTo(B + 4 * s, head + 6); x.lineTo(B + root, head - 6); for (const q of zig(1).reverse()) x.lineTo(...q); x.closePath(); steel();
    // wood holds up, the pin goes down
    for (const [X, e, F] of [[A, n, p.nail], [B, R + 3, p.screw]]) { const a = K.len(F, 5850, 62), y = (up + face) / 2 + 8; for (const d of [-1, 1]) K.arrow(x, X + d * (e + 9), y + a / 2, X + d * (e + 9), y - a / 2, 'slide', '', { width: 2.5 }) }
    K.text(x, 'slides', A + n + 24, up + 48); K.text(x, 'tears wood', B + R + 27, up + 48);
    K.dim(x, L + 14, up, L + 14, face, '25 mm');
    hang(A, head + 6, p.nail, 'nail'); hang(B, head + 6, p.screw, 'screw');
  });

  // 5. numbers
  const show = () => {
    const r = m.side(K.wood, t), p = m.pull(K.wood); K.out('nail-load', K.F.force(r.P)); K.out('nail-bends', String(r.bends)); K.out('nail-depth', r.bends ? K.F.len(r.x, 1) : '–'); K.$('nail-depth').closest('li').hidden = !r.bends; K.out('nail-full', K.F.len(m.full(K.wood), 1));
    K.out('nail-out', K.F.force(p.nail)); K.out('nail-screw', K.F.force(p.screw)); K.out('nail-ratio', K.F.sig(p.screw / p.nail, 2) + ' times'); view.paint(); pull.paint();
  };

  // 6. controls
  K.onWood(show); K.range('nail-board', v => { t = v; show() }, K.F.len);
})();
