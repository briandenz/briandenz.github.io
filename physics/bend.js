// Inside a bend: a maple stick pressed down in the middle, and two drilled joists.
(() => {
  // 1. the model. 143 and 54 MPa: pull and push strength of sugar maple. The pressed side crushes at 54, the stretched side tears at 143.
  const maple = PHYS.woods.find(w => w.id === 'maple'), FT = 143, FC = maple.fc, L = 280, D = 20, full = PHYS.f.bend(FT, FC).m;
  const face = load => { if (!load) return 0; let a = 0, b = FT; const want = load * full; for (let i = 0; i < 40; i++) { const s = (a + b) / 2; PHYS.f.bend(s, FC).m < want ? a = s : b = s } return (a + b) / 2 };
  const m = (PHYS.m ||= {}).bend = {
    // stresses at the two faces, MPa; drop of the unstretched line and depth of the crushed part, % of the depth
    at(load) { const s = face(load), r = PHYS.f.bend(s, FC); return { bottom: s, top: Math.min(FC, s), line: (.5 - r.c) * 100, crushed: r.p * 100, c: r.c } },
    stress: (q, v) => Math.max(-FC, q.bottom * (v - 1 + q.c) / q.c), // v: 0 at the top face, 1 at the bottom face
    curve: q => q.bottom / (maple.E * 1000 * q.c * D), // 1/mm
    force: load => 4 * load * full * D ** 3 / 6 / L, // press, N
    // sag at n + 1 places from a support to the middle, mm
    sag(load, n = 60) { const d = L / 2 / n, y = [0]; let k = Array.from({ length: n }, (_, i) => m.curve(m.at(load * (i + .5) / n))), t = k.reduce((a, b) => a + b, 0) * d; for (let i = 0; i < n; i++) { y.push(y[i] + (t - k[i] * d / 2) * d); t -= k[i] * d } return y },
  };
  // 2. state
  let load = .75, now, sag;
  const drops = 2.5, wide = 12; // how many times larger the movement is drawn, on the stick and on its middle
  const broken = () => load > .995;
  const thin = (x, a, b, color, dash = []) => { x.save(); x.strokeStyle = color; x.lineWidth = 1; x.setLineDash(dash); x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.restore() };

  // 3. drawing: the whole stick, then its middle with the stress in it
  const view = K.fig('bend-view', (x, w) => {
    const all = 300, s = (w - 24) / all, X = 12, Y = 50, H = D * s, mid = w / 2, n = sag.length - 1;
    const y = u => { const a = (150 - Math.abs(u - .5) * all - 10) / (L / 2) * n, i = K.clamp(Math.floor(a), 0, n - 1); return (sag[i] + (sag[i + 1] - sag[i]) * (a - i)) * s * drops };
    const part = u => K.clamp(1 - Math.abs(u - .5) * all / (L / 2)), P = K.bent(X, Y, all * s, H, y), memo = {};
    K.board(x, P, { c: maple.c, ratio: 15, lines: 5, nu: 60, nv: 16, stress: (u, v) => m.stress(memo[u] ||= m.at(load * part(u)), v) / FT });
    for (let i = 1; i < 30; i++) thin(x, P(i / 30, 0), P(i / 30, 1), 'rgb(0 0 0 / .35)');
    for (const d of [-1, 1]) { const u = .5 + d * 12.5 / all; x.save(); x.strokeStyle = K.C.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(u, 0)); x.lineTo(...P(u, 1)); x.stroke(); x.restore() } // the part that is enlarged below
    if (broken()) tear(x, (a, v) => P(.5 + a / all, v), 1.4);
    // forces: the press and the two supports balance
    const F = m.force(load), px = 44, top = P(.5, 0)[1], half = K.len(F, m.force(1), px) / 2;
    if (load) { K.arrow(x, mid, top - half * 2 - 1, mid, top - 1); K.text(x, K.F.hang(F), mid + 12, top - 20) }
    for (const u of [10 / all, 1 - 10 / all]) { const [a, b] = P(u, 1); if (load) { K.arrow(x, a, b + half + 1, a, b + 1); K.text(x, 'half', a, b + half + 17, { align: 'center' }) } }
    K.scale(x, 4, 160, s, drops);

    // the middle, enlarged: 25 mm of the length
    const S = w > 500 ? 5.2 : 4.6, len = 25, hh = D * S, cy = 257, cx = w > 500 ? 150 : 100, k = m.curve(now) * wide, na = 1 - now.c;
    const Q = (u, v) => { const l = (u - .5) * len, e = (v - na) * D, t = l * k; return [cx + S * (k ? Math.sin(t) / k + e * Math.sin(t) : l), cy + S * ((na - .5) * D + (k ? (Math.cos(t) - 1) / k : 0) + e * Math.cos(t))] };
    K.board(x, Q, { c: maple.c, ratio: len / D, lines: 9, nu: 16, nv: 40, seed: 3, stress: (u, v) => m.stress(now, v) / FT });
    for (let i = 1; i < 5; i++) thin(x, Q(i / 5, 0), Q(i / 5, 1), 'rgb(0 0 0 / .5)');
    for (let j = 1; j < 4; j++) for (let i = 0; i < 20; i++) thin(x, Q(i / 20, j / 4), Q((i + 1) / 20, j / 4), 'rgb(0 0 0 / .5)');
    // wrinkles where the wood is crushed: short folds that lean, more of them as the crushing goes deeper
    const p = now.crushed / 100, r = K.rnd(5);
    for (let i = 0; i < 26; i++) { const u = .06 + .84 * ((i * .382) % 1), d = .02 + .43 * i / 26, g = r() < .5 ? 1 : -1; if (d + .06 < p) { x.save(); x.strokeStyle = K.C.ink; x.lineWidth = 1.3; x.beginPath(); for (const [a, b] of [[0, 0], [.025, .025], [.012, .04], [.04, .07]]) x.lineTo(...Q(u + g * (a - .02), d + b)); x.stroke(); x.restore() } }
    if (broken()) tear(x, (a, v) => Q(.5 + a / len / 1.6, v), 3);
    // the line that keeps its length
    const ax = cx + (w > 500 ? 200 : 146), z = .74, base = v => cy + (v - .5) * hh;
    for (let i = 0; i < 24; i += 2) thin(x, Q(i / 24, na), Q((i + 1) / 24, na), K.C.ink);
    // pairs: squeezed on top, stretched below
    if (load) { const e = Q(.5, 0)[1], f = Q(.5, 1)[1]; K.pair(x, cx, e - 9, 0, K.len(now.top, FT, 46), 'push', 4); K.pair(x, cx, f + 11, 0, K.len(now.bottom, FT, 46), 'pull', 4) }
    // stress from top to bottom
    const N = 26; for (let i = 0; i < N; i++) { const v = (i + .5) / N, q = m.stress(now, v) * z; x.fillStyle = q < 0 ? K.C.push : K.C.pull; x.fillRect(Math.min(ax, ax + q), base(i / N) + .5, Math.abs(q), hh / N - 1) }
    thin(x, [ax, base(0)], [ax, base(1)], K.C.ink); thin(x, [ax - 44, base(na)], [ax + 112, base(na)], K.C.ink, [4, 4]);
    K.text(x, 'no stretch', ax + 112, base(na) - 5, { align: 'right' });
    if (p > .01) { const b = ax + 9; thin(x, [b, base(0)], [b, base(p)], K.C.soft); for (const v of [0, p]) thin(x, [b - 4, base(v)], [b + 4, base(v)], K.C.soft); K.text(x, 'crushed', b + 8, Math.max(base(p / 2) + 5, base(0) + 9)) }
    K.text(x, 'squeezed ' + K.F.mpa(now.top), ax - 42, base(0) - 8);
    K.text(x, 'stretched ' + K.F.mpa(now.bottom), ax - 42, base(1) + 18);
    K.scale(x, 4, 346, S, wide);
  });
  // short splinters at the stretched face. at(a, v): a in mm from the middle
  function tear(x, at, wide) { for (const [i, q] of [[[0, 1], [.6, .86], [5, .8], [6, .7], [9, .67]], [[0, 1], [-.4, .9], [-6, .86]], [[2, 1], [2.6, .93], [8, .9]], [[-3, 1], [-3.4, .95], [-9, .93]]].entries()) K.crack(x, q.map(p => at(...p)), wide, i + 1) }

  // 4. joists with a 25 mm hole: wood left outside it in mm, strength left in % (Falk 2003)
  K.fig('bend-hole', (x, w) => {
    const s = .66, H = 184 * s, Y = 30, W = Math.min(200, w / 2 - 14), r = 12.5 * s;
    [[25, 1, 87], [6, 0, 72]].forEach(([e, high, left], i) => {
      const cx = w * (i ? .75 : .25), y = high ? Y + e * s + r : Y + H - e * s - r, edge = high ? Y : Y + H, near = high ? y - r : y + r;
      K.board(x, K.rect(cx - W / 2, Y, W, H), { c: ['#e9c398', '#bd8250'], ratio: W / H, lines: 13, seed: i + 2 });
      x.fillStyle = K.C.bg; x.lineWidth = 1.2; x.beginPath(); x.arc(cx, y, r, 0, 2 * Math.PI); x.fill(); x.stroke();
      K.dim(x, cx + 18, edge, cx + 18, near, ''); K.text(x, e + ' mm', cx + 28, high ? (edge + near) / 2 + 7 : edge - 7);
      K.text(x, left + '%', cx, Y + H + 44, { align: 'center', bold: 1 });
    });
    K.pair(x, 34, 15, 0, 26, 'push', 4); K.text(x, 'squeezed edge', 74, 20);
    K.pair(x, 34, Y + H + 15, 0, 26, 'pull', 4); K.text(x, 'stretched edge', 74, Y + H + 20);
    K.scale(x, 4, Y + H + 60, s);
  });

  // 5. control and numbers
  K.range('bend-load', v => {
    load = v / 100; now = m.at(load); sag = m.sag(load);
    K.out('bend-bottom', K.F.mpa(now.bottom)); K.out('bend-top', K.F.mpa(now.top)); K.out('bend-crushed', K.F.pct(Math.round(now.crushed))); K.out('bend-line', K.F.pct(now.line < .05 ? 0 : now.line)); view.paint();
  }, v => v + '% of the breaking load');
})();
