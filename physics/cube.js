// Five strengths: one 30 mm cube, loaded in five ways until it gives way.
(() => {
  // 1. the model: strength in each direction, and force = strength x 900 mm2
  const DIR = { pull: 'mor', push: 'fc', slide: 'fv', pushx: 'fcp', pullx: 'ftp' }, S = 30;
  const m = (PHYS.m ||= {}).cube = {
    stress: (wood, dir) => wood[DIR[dir]],
    force: (wood, dir) => wood[DIR[dir]] * S * S,
    less: (wood, dir) => wood.mor / wood[DIR[dir]],
  };
  // The bending strength stands in for the pull along the grain; some pulls across are estimated from weight.
  const word = (wood, dir) => dir === 'pull' || dir === 'pullx' && wood.est ? 'about ' : '';

  // 2. state. t: 0 at rest, 1 broken
  let dir = 'pullx', t = 1, stop;

  // 3. drawing. x across the grain, y up along the grain, z towards the reader; mm
  const smooth = v => { v = K.clamp(v); return v * v * (3 - 2 * v) };
  const band = x => 6 + .5 * x; // height of the slanted crush band on the front face
  const r = K.rnd(7), teeth = Array.from({ length: 49 }, (_, i) => i % 2 ? 1.5 + r() * 5 : -1.5 - r() * 4); teeth[48] = teeth[0];
  const jag = s => { const i = Math.min(47, Math.floor(s * 12)); return S / 2 + K.mix(teeth[i], teeth[i + 1], s * 12 - i) }; // broken edge; s counts the four sides: front, right, back, left
  // The faces: (u, v) from 0 to 1 gives a point of the cube. u runs along the grain, on the end grain across it.
  const FACE = {
    front: (u, v) => [v * S, u * S, S], right: (u, v) => [S, u * S, S - v * S], inner: (u, v) => [S / 2, u * S, S - v * S],
    back: (u, v) => [S - v * S, u * S, 0], left: (u, v) => [0, u * S, v * S], top: (u, v) => [u * S, S, S - v * S],
  };
  const ALL = [[0, 0], [1, 0], [1, 1], [0, 1]], part = (a, b) => [[0, a], [1, a], [1, b], [0, b]];

  const view = K.fig('cube-view', (x, w, h) => {
    const wood = K.wood, F = m.force(wood, dir), kind = dir === 'slide' ? 'slide' : dir.startsWith('pull') ? 'pull' : 'push', along = dir === 'pull' || dir === 'push';
    const cam = K.cam({ yaw: .6, pit: .4, s: 3.6, cx: w / 2 - 14, cy: 150 }), e = smooth(t * 2), b = smooth(t * 2 - 1); // e: the wood gives a little; b: it breaks
    const move = { // where a point goes; k is the number of the part
      pull: ([a, y, z], k) => [a, y * (1 + .04 * e) + k * 5 * b, z],
      push: ([a, y, z]) => { const s = smooth((y - band(a)) / 5 + .5); return [a - 2.6 * s * b, y * (1 - .04 * e) - 3 * s * b, z] },
      slide: ([a, y, z], k) => { const lean = b ? 0 : (a / S - .5) * 1.6 * e; return [a, y - lean + (k ? -.8 - 3.2 * b : .8 + 3.2 * b) * (b ? 1 : 0), z] },
      pushx: ([a, y, z]) => { const u = a / S; return [S / 2 + (a - S / 2) * (1 - .07 * e - .08 * b), y, z + (z / S - .5) * 4 * u * (1 - u) * (1.5 * e + 2.5 * b)] },
      pullx: ([a, y, z], k) => [S / 2 + (a - S / 2) * (1 + .03 * e) + (k ? 1 : -1) * 3.2 * b, y, z],
    }[dir];
    const at = (p, k = 0) => cam.p(move(p, k));
    // one face of one part: the whole face is drawn, cut to the part, so that the grain stays the same when the cube breaks
    const face = (name, k = 0, poly = ALL, dark = 0) => {
      const P = (u, v) => at(FACE[name](u, v), k), path = () => { x.beginPath(); poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], n = poly.length > 8 ? 2 : 24; for (let j = 0; j < n; j++) x.lineTo(...P(K.mix(p[0], q[0], j / n), K.mix(p[1], q[1], j / n))) }); x.closePath() };
      // a push or a slide colours the whole face, a pull only the wood beside the break
      const near = (u, v) => .5 * e * K.clamp(1 - Math.abs(FACE[name](u, v)[dir === 'pull' ? 1 : 0] - S / 2) / 7), wide = dir === 'pullx' && name !== 'top';
      x.save(); path(); x.clip(); K.board(x, P, { ratio: 1, lines: 8, end: name === 'top', seed: { front: 3, right: 5, top: 4 }[name] || 6, edge: false, stress: kind === 'pull' ? near : null, nu: wide ? 1 : 60, nv: wide ? 60 : 1 });
      x.fillStyle = K.css([0, 0, 0], dark); path(); x.fill(); if (kind !== 'pull') { x.fillStyle = K.stress(.3 * e, kind); path(); x.fill() } x.restore();
      path(); x.strokeStyle = K.C.ink; x.lineWidth = 1.2; x.stroke();
    };
    const shade = { right: .1, inner: .2, back: .28, left: .28 };

    if (dir === 'pull' && b) {
      const low = side => [[0, 0], ...Array.from({ length: 13 }, (_, i) => [jag(side + i / 12) / S, i / 12]), [0, 1]], high = side => [[1, 0], ...Array.from({ length: 13 }, (_, i) => [jag(side + i / 12) / S, i / 12]), [1, 1]];
      face('back', 0, low(2), shade.back); face('left', 0, low(3), shade.left);
      x.beginPath(); for (const p of [[0, 0], [S, 0], [S, S], [0, S]]) x.lineTo(...at([p[0], S / 2 - 3, p[1]])); x.closePath(); x.fillStyle = K.css(K.rgb(wood.c[1])); x.fill(); // the broken surface
      face('front', 0, low(0)); face('right', 0, low(1), shade.right); face('front', 1, high(0)); face('right', 1, high(1), shade.right); face('top', 1);
    } else if ((dir === 'slide' || dir === 'pullx') && b) {
      face('inner', 0, ALL, shade.inner); face('front', 0, part(0, .5)); face('top', 0, [[0, 0], [.5, 0], [.5, 1], [0, 1]]);
      face('front', 1, part(.5, 1)); face('right', 1, ALL, shade.right); face('top', 1, [[.5, 0], [1, 0], [1, 1], [.5, 1]]);
    } else {
      face('front'); face('right', 0, ALL, shade.right); face('top');
      if (dir === 'push' && b) for (const [f, y] of [['front', v => band(v * S)], ['right', () => band(S)]]) { // folded fibres in the crush band
        x.beginPath(); for (let i = 0; i <= 20; i++) x.lineTo(...at(FACE[f]((y(i / 20) - 2) / S, i / 20))); for (let i = 20; i >= 0; i--) x.lineTo(...at(FACE[f]((y(i / 20) + 2) / S, i / 20))); x.closePath(); x.fillStyle = K.stress(-b); x.fill();
        K.crack(x, [0, .5, 1].map(v => at(FACE[f](y(v) / S, v))), 1.6 * b, 2);
      }
    }

    // what the fibres feel
    const mid = cam.p([S / 2, S / 2, S]), tilt = Math.atan2(cam.p([1, 0, 0])[1] - cam.p([0, 0, 0])[1], cam.p([1, 0, 0])[0] - cam.p([0, 0, 0])[0]);
    if (e) { if (kind === 'slide') K.slide(x, mid[0], mid[1], Math.PI / 2, 40, 1, 10); else K.pair(x, ...(dir === 'pull' ? cam.p([S / 2, S / 2 + 2.5 * b, S]) : mid), along ? Math.PI / 2 : tilt, 22, kind, kind === 'push' ? 6 : dir === 'pull' ? 44 * b + 6 : 22 * b + 6) }
    const tl = at([0, S, S]); K.text(x, { pull: 'stretched', push: 'squeezed', slide: 'sliding' }[kind], tl[0] - 10, tl[1] + 2, { align: 'right' });

    // the load, the same on both sides
    const most = m.force(wood, 'pull'), L = Math.max(16, K.len(F, most, 45)) * K.mix(.5, 1, e), name = word(wood, dir) + K.F.n(F), out = dir.startsWith('pull'), tan = S / 2 * Math.tan(cam.yaw);
    const load = (p, dx, dy, label) => { const q = [p[0] + dx * L, p[1] + dy * L]; out ? K.arrow(x, ...p, ...q, 'load', label, { at: 'head' }) : K.arrow(x, ...q, ...p, 'load', label) };
    if (along) { load(at([S / 2, S, S / 2], 1), 0, -1); load(at([S / 2 + tan, 0, S]), 0, 1); const a = at([S / 2, S, S / 2], 1); K.text(x, name, a[0] + 12, a[1] - 32) }
    else if (dir === 'slide') { load(at([20, S, S / 2], 1), 0, -1); const a = at([S, S, 0], 1); K.text(x, name, a[0] - 22, a[1] - 14); load(at([2 + tan, 0, S]), 0, 1) }
    else { const c = Math.cos(tilt), s = Math.sin(tilt), l = cam.p([S / 2, S / 2, S / 2]), a = at([0, S, S])[0], q = [a - (out ? 0 : 3), l[1] + (a - l[0]) * Math.tan(tilt)]; load(q, -c, -s); const z = at([S, S / 2, S / 2], 1); load(z, c, s); K.text(x, name, at([S, S, 0], 1)[0] + 10, z[1] + 6) }

    // sizes
    const d0 = at([S, 0, S], 1), d1 = at([S, 0, 0], 1); if (dir === 'pull') { d0[1] = at([S, 0, S])[1]; d1[1] = at([S, 0, 0])[1] } K.dim(x, ...d0, ...d1, '', { side: 8 }); K.text(x, '30 mm', (d0[0] + d1[0]) / 2 + 12, (d0[1] + d1[1]) / 2 + 26);
    K.text(x, F / most * 45 < 16 ? 'movement and arrows not to scale' : 'movement not to scale', 0, h - 14, { size: 15, color: K.C.soft, max: w / 2 - 40 });
  });

  // 4. numbers
  const show = () => {
    const wood = K.wood, F = m.force(wood, dir), q = word(wood, dir);
    K.out('cube-force', q + K.F.force(F)); K.out('cube-what', dir === 'pushx' ? 'starts to dent it' : 'is what it holds');
    K.out('cube-hang', q + K.F.hang(F)); K.out('cube-mpa', q + K.F.psi(m.stress(wood, dir)));
    K.out('cube-less', dir === 'pull' ? 'strongest' : 'about ' + K.F.sig(m.less(wood, dir)) + ' times less'); K.out('cube-than', dir === 'pull' ? 'of the five' : 'than pulling along the grain');
    for (const d in DIR) { K.$('cube-bar-' + d).style.width = 100 / m.less(wood, d) + '%'; K.out('cube-n-' + d, word(wood, d) + K.F.n(m.force(wood, d))); K.$('cube-bar-' + d).closest('tr').style.fontWeight = d === dir ? 'bold' : '' }
    view.paint();
  };

  // 5. controls. A new load starts from rest and goes on until the cube gives way.
  let first = true;
  K.onWood(show);
  K.radio('cube-load', v => { dir = v; stop && stop(); if (first) first = false; else { t = 0; stop = K.run(700, s => { t = s; view.paint() }) } show() });
})();
