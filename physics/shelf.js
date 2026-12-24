// Stiff before strong: a shelf that sags, and the same stick flat and on edge.
(() => {
  // 1. the model. N/mm, mm, GPa. Loose on two pins; shelf weight and shear are left out, they nearly cancel
  const load = .511, deep = 250, thick = 19, eMdf = 3.59, f = PHYS.f;
  const m = (PHYS.m ||= {}).shelf = {
    sag: (wood, L, years = 0) => f.sag(load, L, wood.E, deep, thick) * (1 + (years ? f.creep(years) : 0)),
    used: (wood, L) => 100 * f.shelfStress(load, L, deep, thick) / wood.mor, // % of the breaking load
    limit: L => L / 600,
    mdf: (L, end) => f.sag(load, L, eMdf, deep, thick) * (end ? 3.25 : 1), // end: final sag of the design rule
    stick: (wood, P, L, b, h) => P * L ** 3 / (4 * wood.E * 1000 * b * h ** 3), // weight in the middle
    edge: (b, h) => (h / b) ** 2,
  };
  const BIG = 10; // sag is drawn this many times larger

  // 2. state. grown: the extra sag that is drawn now, as a share of the first sag
  let L = 900, years = 0, grown = 0, stop = null, ready = false;

  // 3. the books: thickness, height in mm and a pale colour; always the same row
  const r = K.rnd(41), inks = ['#efebe3', '#e4dfd5', '#eae5da'];
  const books = Array.from({ length: 48 }, () => ({ t: 26 + r() * 26, h: 185 + r() * 45, c: inks[r() * 3 | 0] }));

  // 4. the shelf, seen from the front
  const view = K.fig('shelf-view', (x, w, h) => {
    const s = (w - 24) / 1240, X = w / 2 - L * s / 2, W = L * s, T = thick * s, Y = 56 + 230 * s, base = Y + T, floor = h - 25;
    const first = m.sag(K.wood, L) * BIG * s, now = first * (1 + grown), shape = u => 3.2 * (u - 2 * u ** 3 + u ** 4), y = u => now * shape(u), P = K.bent(X, Y, W, T, y);
    // uprights and floor
    for (const a of [X - T - 1, X + W + 1]) K.board(x, (u, v) => [a + v * T, 48 + u * (floor - 48)], { ratio: 12, lines: 3, seed: 3 });
    x.strokeStyle = K.C.line; x.beginPath(); x.moveTo(X - T - 8, floor); x.lineTo(X + W + T + 8, floor); x.stroke();
    // books: as many as fit, then a little wider, so that the row is full
    let n = 0, sum = 0; while (sum + books[n].t <= L) sum += books[n++].t; let at = 0;
    for (const b of books.slice(0, n)) {
      const u0 = at / sum, u1 = (at += b.t) / sum, a = X + u0 * W, z = X + u1 * W, ya = Y + y(u0), yz = Y + y(u1), H = b.h * s;
      x.beginPath(); x.moveTo(a, ya); x.lineTo(z, yz); x.lineTo(z, yz - H); x.lineTo(a, ya - H); x.closePath(); x.fillStyle = b.c; x.fill(); x.strokeStyle = K.C.line; x.lineWidth = .8; x.stroke();
    }
    // the shelf: squeezed on top, stretched below; the colour grows with the stress
    const hard = .35 + .5 * (L / 1200) ** 2;
    K.board(x, P, { ratio: W / T, lines: 3, nu: 30, nv: 4, stress: (u, v) => (v - .5) * 2.6 * hard * 4 * u * (1 - u) });
    // pins
    for (const a of [X, X + W - 5]) { x.fillStyle = K.C.iron; x.fillRect(a, base, 5, 4) }
    // thread that shows level, and the first day
    x.strokeStyle = K.C.ink; x.lineWidth = 1; x.beginPath(); x.moveTo(X, base); x.lineTo(X + W, base); x.stroke();
    if (grown > .01) { x.save(); x.setLineDash([6, 5]); x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(X + i / 40 * W, base + first * shape(i / 40)); x.stroke(); x.restore() }
    // forces: the books push down, each pin pushes up with half of it
    const F = load * L, a = K.len(F, load * 1200, 40), mid = Y + now, low = base + now;
    K.arrow(x, w / 2, 54 - a, w / 2, 54, 'load'); K.text(x, K.F.kg(F / 9.81) + ' of books', w / 2 + 12, 54 - a / 2 + 1);
    for (const e of [X + 8, X + W - 8]) K.arrow(x, e, base + 7 + a / 2, e, base + 7, 'load');
    K.pair(x, w / 2, mid - 9, 0, 20, 'push', 4); K.pair(x, w / 2, low + 10, 0, 20, 'pull', 4);
    K.text(x, (years ? 'about ' : '') + K.F.mm(m.sag(K.wood, L, years), 1), w / 2, low + 32, { align: 'center' });
    K.scale(x, 4, h - 8, s, BIG);
  });

  // 5. the same stick flat and on edge, with the same weight
  const kg = 40, span = 600;
  const edge = K.fig('shelf-edge', (x, w, h) => {
    const s = Math.min(.56, (w - 150) / (span + 90)), X = 14, W = span * s, F = kg * PHYS.g;
    [['flat', 90, 19, 44], ['on edge', 19, 90, 122]].forEach(([name, b, t, Y], i) => {
      const d = m.stick(K.wood, F, span, b, t), H = t * s, y = u => { const q = Math.min(u, 1 - u); return d * BIG * s * (3 * q - 4 * q ** 3) }, part = i ? 19 / 90 : 1;
      K.board(x, K.bent(X, Y, W, H, y), { ratio: W / H, lines: i ? 9 : 4, nu: 30, nv: i ? 10 : 4, stress: (u, v) => (v - .5) * 2.2 * part * 2 * Math.min(u, 1 - u) });
      const top = Y + d * BIG * s; K.arrow(x, X + W / 2, top - 32, X + W / 2, top - 1, 'load'); if (!i) K.text(x, K.F.kg(kg), X + W / 2 + 9, top - 16);
      for (const e of [X + 3, X + W - 3]) K.arrow(x, e, Y + H + 18, e, Y + H + 2, 'load');
      const R = X + W + 24, a = 19 * s, l = 90 * s; K.board(x, i ? (u, v) => [R + (1 - v) * a, Y + u * l] : K.rect(R, Y, l, a), { ratio: 90 / 19, end: true, lines: 5 }); // the same end, turned
      K.text(x, name, X + W + 24 + 90 * s + 12, Y + 6); K.text(x, K.F.sig(d) + ' mm', X + W + 24 + 90 * s + 12, Y + 26);
      if (!i) { K.text(x, 'squeezed', X + W * .22, Y - 7, { align: 'center' }); K.text(x, 'stretched', X + W * .22, Y + H + 29, { align: 'center' }) }
    });
    K.scale(x, 4, h - 8, s, BIG);
  });

  // 6. numbers
  const show = () => {
    K.out('shelf-sag', (years ? 'about ' : '') + K.F.len(m.sag(K.wood, L, years), 1)); K.out('shelf-limit', K.F.len(m.limit(L))); K.out('shelf-used', K.F.pct(m.used(K.wood, L)));
    K.out('shelf-mdf', K.F.len(m.mdf(L), 1)); K.out('shelf-mdfend', K.F.len(m.mdf(L, 1), 1)); view.paint();
  };

  // 7. controls. A new time lets the shelf sink to its new place
  K.onWood(() => { show(); [['flat', 90, 19], ['edged', 19, 90]].forEach(([n, b, h]) => K.out('shelf-' + n, K.F.sig(m.stick(K.wood, kg * PHYS.g, span, b, h)) + ' mm')); edge.paint() });
  K.range('shelf-span', v => { L = v; show() }, K.F.len);
  K.radio('shelf-time', v => {
    years = +v; const a = grown, b = years ? f.creep(years) : 0; stop && stop();
    if (ready) stop = K.run(700, t => { grown = K.mix(a, b, t * (2 - t)); view.paint() }); else grown = b;
    ready = true; show();
  });
})();
