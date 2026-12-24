// Which ways can it move? Eight joints pushed six ways, and one dovetail that wedges.
(() => {
  // 1. The joints. mm. The moving board M is level and lies on the -x side; the fixed board F stands upright. z runs along the joint line.
  // Each contact is a flat face where the two boards touch: its corners, and the direction n that points out of the fixed board.
  const T = 18, Z = 50, L = 95, D = 46, m = { g: 'x', id: 'moving' }, f = { g: 'y', id: 'fixed' };
  const M = poly => K.prism('z', -Z, Z, poly, m), F = poly => K.prism('z', -Z, Z, poly, f); // outlines in x, y that run the whole width
  const strip = ([x0, y0], [x1, y1], n, a = -Z, b = Z) => ({ p: [[x0, y0, a], [x1, y1, a], [x1, y1, b], [x0, y0, b]], n: [...n, 0] });
  const flat = (p, y = 0) => ({ p: p.map(([x, z]) => [x, y, z]), n: [0, 1, 0] }), side = ([x0, z0], [x1, z1], n, a = 0, b = T) => ({ p: [[x0, a, z0], [x1, a, z1], [x1, b, z1], [x0, b, z0]], n: [n[0], 0, n[1]] });
  const IN = [-1, 0], UP = [0, 1], s = 3, box = [-50, -30, -10, 10, 30, 50]; // s: how much each dovetail flank opens
  const tails = [-22, 22].map(z => [[0, z - 12], [T, z - 12 - s], [T, z + 12 + s], [0, z + 12]]), pins = [[[0, -50], [T, -50], [T, -37], [0, -34]], [[0, -10], [T, -7], [T, 7], [0, 10]], [[0, 34], [T, 37], [T, 50], [0, 50]]];
  const tall = slot => F([[0, -D], [T, -D], [T, 44], [0, 44], ...slot]); // a side board that goes on above the joint
  // open: the gap that shows the faces; yaw: the side to look from; top, wide: upper edge and half thickness of a rail
  const J = {
    butt: { open: [-18, 0, 0], make: () => [...M([[-L, 0], [0, 0], [0, T], [-L, T]]), ...F([[0, -D], [T, -D], [T, T], [0, T]])], touch: [strip([0, 0], [0, T], IN)] },
    mitre: { open: [-18, 0, 0], make: () => [...M([[-L, 0], [0, 0], [T, T], [-L, T]]), ...F([[0, -D], [T, -D], [T, T], [0, 0]])], touch: [strip([0, 0], [T, T], [-1, 1])] },
    rabbet: { open: [-18, 0, 0], make: () => [...M([[-L, 0], [9, 0], [9, T], [-L, T]]), ...F([[0, -D], [T, -D], [T, T], [9, T], [9, 0], [0, 0]])], touch: [strip([9, 0], [9, T], IN), strip([0, 0], [9, 0], UP)] },
    dado: { open: [-18, 0, 0], yaw: -.65, make: () => [...M([[-L, 0], [8, 0], [8, T], [-L, T]]), ...tall([[0, T], [8, T], [8, 0], [0, 0]])], touch: [strip([8, 0], [8, T], IN), strip([0, 0], [8, 0], UP), strip([0, T], [8, T], [0, -1])] },
    'mortise and tenon': {
      open: [-20, 0, 0], yaw: -.65, top: 28, wide: 9, make: () => [...K.prism('z', -9, 9, [[-L, -10], [0, -10], [0, 28], [-L, 28]], m), ...K.box(0, -3, -3, 24, 21, 3, m), ...K.prism('x', 0, 24, [[-D, -15], [48, -15], [48, 15], [-D, 15]], f, [[[-3, -3], [21, -3], [21, 3], [-3, 3]]])],
      touch: [strip([0, 21], [0, 28], IN, -9, 9), strip([0, -10], [0, -3], IN, -9, 9), strip([0, -3], [0, 21], IN, 3, 9), strip([0, -3], [0, 21], IN, -9, -3), strip([0, -3], [24, -3], UP, -3, 3), strip([0, 21], [24, 21], [0, -1], -3, 3), side([0, -3], [24, -3], [0, 1], -3, 21), side([0, 3], [24, 3], [0, -1], -3, 21)],
    },
    'box joint': {
      open: [-15, 0, 0], make: () => [...K.prism('y', 0, T, [[-L, -Z], [T, -50], [T, -30], [0, -30], [0, -10], [T, -10], [T, 10], [0, 10], [0, 30], [T, 30], [T, Z], [-L, Z]], m), ...K.prism('x', 0, T, [[-D, -Z], [0, -Z], [0, -30], [T, -30], [T, -10], [0, -10], [0, 10], [T, 10], [T, 30], [0, 30], [0, Z], [-D, Z]], f)],
      touch: [...[1, 3].flatMap(i => [strip([0, 0], [0, T], IN, box[i], box[i + 1]), side([0, box[i]], [T, box[i]], [0, -1]), side([0, box[i + 1]], [T, box[i + 1]], [0, 1])]), ...[0, 2, 4].map(i => strip([0, 0], [T, 0], UP, box[i], box[i + 1]))],
    },
    'sliding dovetail': {
      open: [0, 0, -24], yaw: -.65, make: () => [...M([[-L, 0], [0, 0], [0, 4], [10, 1.5], [10, 16.5], [0, 14], [0, T], [-L, T]]), ...tall([[0, 14], [10, 16.5], [10, 1.5], [0, 4]])],
      touch: [strip([10, 1.5], [10, 16.5], IN), strip([0, 0], [0, 4], IN), strip([0, 14], [0, T], IN), strip([0, 4], [10, 1.5], [.24, .97]), strip([0, 14], [10, 16.5], [.24, -.97])],
    },
    'through dovetail': {
      open: [0, 24, 0], make: () => [...K.prism('y', 0, T, [[-L, -Z], [0, -Z], ...tails.flat(), [0, Z], [-L, Z]], m), ...K.box(0, -D, -Z, T, 0, Z, f), ...pins.flatMap(p => K.prism('y', 0, T, p, f))],
      touch: [...pins.map(p => strip([0, 0], [0, T], IN, p[0][1], p[3][1])), ...tails.map(p => flat(p)), ...tails.flatMap(p => [side(p[0], p[1], [.164, .986]), side(p[3], p[2], [.164, -.986])])],
    },
  };
  // The six ways. A way is blocked when it runs into a contact face.
  const way = (j, w) => ({ out: [-1, 0, 0], in: [1, 0, 0], up: [0, 1, 0], down: [0, -1, 0], left: [0, 0, J[j].yaw ? -1 : 1], right: [0, 0, J[j].yaw ? 1 : -1] })[w], WAYS = ['out', 'in', 'up', 'down', 'left', 'right'];
  const stops = (j, w) => { const d = way(j, w); return J[j].touch.filter(t => t.n.reduce((a, n, i) => a + n * d[i], 0) < -1e-6) };
  const mu = .3, model = (PHYS.m ||= {}).shape = {
    blocked: (j, w) => stops(j, w).length > 0,
    count: j => WAYS.filter(w => model.blocked(j, w)).length,
    angle: run => Math.atan(1 / run) * 180 / Math.PI,
    squeeze: run => PHYS.f.squeeze(1 / run, mu),
    crush: (wood, run) => PHYS.f.crush(wood.fcp, 19, 19, 1 / run, mu),
  };

  // 2. State
  let joint = 'through dovetail', push = 'out', gone = 0, stop = () => { }, run = 7;
  const cam = K.cam({ yaw: .7, pit: .5, s: 1.5 });

  // 3. The joint, drawn a little open. Faces that stop the push are red on both boards.
  const view = K.fig('shape-view', (x, w, h) => {
    const j = J[joint], d = way(joint, push), hit = stops(joint, push), off = j.open.map((o, i) => o + d[i] * (d[1] ? 26 : 45) * gone), at = v => cam.p(v.map((a, i) => a + off[i]));
    cam.s = Math.min(1.65, w / 245); cam.cx = 0; cam.cy = 0; const mid = cam.p(j.yaw ? [-50, 2, j.open[2] / 2] : [-43, 6, 0]); cam.cx = w / 2 - mid[0]; cam.cy = h * .53 - mid[1];
    const parts = j.make(); for (const p of parts) if (p.id === 'moving') p.off = off;
    const skin = (t, o, k, id) => ({ ...parts.find(p => p.id === id), name: 'touch', rings: [t.p.map(v => v.map((a, i) => a + t.n[i] * k))], off: o, t: ['push', .75] });
    K.solid(x, cam, [...parts, ...hit.flatMap(t => [skin(t, [0, 0, 0], .2, 'fixed'), skin(t, off, -.2, 'moving')])]);
    // a face that runs the whole width also has a red line at its near end; there the outline of the joint shows
    const whole = t => t.p[2][2] === Z && t.p[0][2] === -Z, line = (t, o) => { x.beginPath(); for (const p of [t.p[3], t.p[2]]) x.lineTo(...cam.p(p.map((v, i) => v + o[i]))); x.stroke() };
    x.save(); x.strokeStyle = K.C.push; x.lineWidth = 3.5; if (!j.open[2]) for (const t of hit) if (whole(t)) { line(t, [0, 0, 0]); line(t, off) } x.restore();
    // two red arrows meet in the gap, square to the widest face that is nearest to the reader
    const near = t => cam.r([0, 1, 2].map(i => (t.p[0][i] + t.p[1][i] + t.p[2][i] + t.p[3][i]) / 4))[2], size = t => Math.round(Math.hypot(...t.p[0].map((v, i) => v - t.p[1][i])));
    for (const t of [...hit].sort((a, b) => size(b) - size(a) || near(b) - near(a)).slice(0, 1)) { const c = [0, 1, 2].map(i => t.p.reduce((a, p) => a + p[i], 0) / 4 + (j.open[2] ? 0 : j.open[i] / 2)); if (whole(t)) c[2] = Z + (j.open[2] ? 8 : 0); const a = cam.p(c), b = cam.p(c.map((v, i) => v + t.n[i])); K.pair(x, ...a, Math.atan2(b[1] - a[1], b[0] - a[0]), 18, 'push', 3) }
    // the push, on the face of the moving board that lies on its axis
    const from = { x: [-L, T / 2, 0], y: [-L * .6, j.top || T, j.top ? 0 : 20], z: [-L * .6, T / 2, j.wide || Z] }[d[0] ? 'x' : d[1] ? 'y' : 'z'], e = d[0] ? [-1, 0, 0] : d[1] ? [0, 1, 0] : [0, 0, 1], A = at(from), B = at(from.map((v, i) => v + e[i] * 38)), away = d[0] + d[1] + d[2] === e[0] + e[1] + e[2];
    const word = 'push ' + push; if (d[1]) { K.arrow(x, ...(away ? [...A, ...B] : [...B, ...A])); K.text(x, word, B[0] + 12, B[1] + 16) }
    else if (away && B[0] < 76) { K.arrow(x, ...A, ...B); K.text(x, word, B[0], B[1] + (B[1] < A[1] ? -12 : 24)) } // no room at the left of the arrow
    else away ? K.arrow(x, ...A, ...B, 'load', word, { at: 'head' }) : K.arrow(x, ...B, ...A, 'load', word);
  });
  K.turn(view, cam);

  // 4. One tail between two pins, seen from above. Its grain is parallel to the pull and is cut by the flanks.
  const tail = K.fig('shape-tail', (x, w, h) => {
    const q = 5, X = Math.min(w * .55, w - 150), Y = 115, H = 226, len = 19 * q, wide = 15.5 * q, neck = wide - len / run, S = model.squeeze(run), P0 = 28, x0 = X - Math.min(150, X - 78);
    K.board(x, K.rect(X, Y - H / 2, len, H), { ratio: len / H, end: true, lines: 9, pith: [-1.5, .3] });
    const shape = () => { x.beginPath(); for (const p of [[x0, Y - H / 2], [X, Y - H / 2], [X, Y - neck], [X + len, Y - wide], [X + len, Y + wide], [X, Y + neck], [X, Y + H / 2], [x0, Y + H / 2]]) x.lineTo(...p); x.closePath() };
    const W = X + len - x0, pinch = u => 7 * S * K.clamp((x0 + u * W - X + 25) / 60) ** 2;
    x.save(); shape(); x.clip(); K.board(x, (u, v) => { const k = 2 * v - 1; return [x0 + u * W, Y + k * H / 2 - Math.sin(k * Math.PI) * pinch(u)] }, { ratio: W / H, lines: 22, edge: false, seed: 3, stress: u => x0 + u * W > X ? -.4 * S : 0, nu: 110 }); x.restore();
    shape(); x.lineWidth = 1.4; x.stroke();
    K.arrow(x, x0, Y, x0 - 46, Y, 'load'); K.text(x, 'pull', x0 - 23, Y - 14, { align: 'center' });
    for (const k of [-1, 1]) K.pair(x, X + len / 2, Y + k * (neck + wide) / 2, Math.PI / 2, P0 * S, 'push', 2);
    // the angle of the flank
    x.save(); x.setLineDash([4, 4]); x.beginPath(); x.moveTo(X, Y - neck); x.lineTo(X + len + 34, Y - neck); x.stroke(); x.restore(); x.lineWidth = 1.2; x.beginPath(); x.arc(X, Y - neck, 74, -Math.atan(1 / run), 0); x.stroke();
    K.text(x, K.F.deg(model.angle(run)), X + len + 8, Y - neck + 20);
    K.dim(x, X, Y + H / 2 + 10, X + len, Y + H / 2 + 10, '19 mm'); K.text(x, 'pinch drawn larger', Math.min(x0, X - 98), Y + H / 2 + 22, { size: 15, color: K.C.soft });
  });

  // 5. Numbers and controls
  const show = () => {
    stop(); const b = model.blocked(joint, push), free = WAYS.filter(w => !model.blocked(joint, w)); gone = 0;
    K.out('shape-is', b ? 'blocked' : 'free'); K.out('shape-count', model.count(joint) + ' of 6'); K.out('shape-free', free.join(', '));
    if (!b) stop = K.run(600, t => { gone = t * t * (3 - 2 * t); view.paint() }); view.paint();
  };
  const pick = K.$('shape-joint'), choose = () => { joint = pick.value; cam.yaw = J[joint].yaw || .7; cam.pit = .5; show() };
  pick.addEventListener('change', choose); choose(); K.radio('shape-way', v => { push = v; show() });
  const wedge = () => { K.out('shape-angle', K.F.deg(model.angle(run))); K.out('shape-squeeze', K.F.sig(model.squeeze(run)) + ' N'); K.out('shape-crush', 'about ' + K.F.force(model.crush(K.wood, run))); tail.paint() };
  K.range('shape-slope', v => { run = v; wedge() }, v => '1:' + v); K.onWood(() => { view.paint(); wedge() });
})();
