// Drawing kit for physics.html: figures, wood, forces, numbers, controls. The rules for its use are in the comments of each part.
// A classic script. It adds one name, K. Load data.js first.
const K = (() => {
  const $ = id => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const rnd = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  // Colours. Each load has one colour and one sign that does not need colour: push has heads that meet, pull has heads that part, slide has half heads, water has drops.
  const C = { ink: '#000', soft: '#555', line: '#999', faint: '#ddd', bg: '#fff', push: '#b8371f', pull: '#2a66ad', slide: '#b07a00', water: '#17a398', load: '#000', steel: '#b9bdc1', iron: '#6d7175', glue: '#7a4a1c' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const css = (a, o = 1) => `rgb(${a.map(Math.round).join(' ')} / ${o})`;
  const pale = (c, t = .35) => rgb(c).map(v => mix(v, 255, t)); // wood is drawn a little pale, so that force colours read on it

  // ---------- figures ----------
  // K.fig('cube-view', (x, w, h, fig) => {...}) draws on <canvas id="cube-view">. x is a 2D context in CSS pixels, already cleared.
  // Call fig.paint() after a change. It draws at most once for each frame, and only while the canvas is near the screen.
  const figs = [], seen = new WeakMap();
  let asked = 0, draft = false, drawing = null; // draft: a solid drawing that changes quickly is drawn coarse, then once more fine
  function flush() { asked = 0; for (const f of figs) if (f.dirty && f.near) { f.dirty = false; render(f) } }
  function render(f) {
    const w = f.c.clientWidth, h = f.c.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
    if (f.c.width !== Math.round(w * q) || f.c.height !== Math.round(h * q)) { f.c.width = Math.round(w * q); f.c.height = Math.round(h * q) }
    const x = f.x; x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, w, h); x.font = '16px serif'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = 1; x.strokeStyle = x.fillStyle = C.ink; x.globalAlpha = 1; x.setLineDash([]); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const now = performance.now(); draft = now - f.last < 120; f.last = now; clearTimeout(f.fine); if (draft && f.solid) f.fine = setTimeout(f.paint, 160);
    f.w = w; f.h = h; f.count++; drawing = f; f.draw(x, w, h, f);
  }
  const near = new IntersectionObserver(es => { for (const e of es) { const f = seen.get(e.target); f.near = e.isIntersecting; if (f.near && f.dirty) ask() } }, { rootMargin: '300px' });
  const size = new ResizeObserver(es => { for (const e of es) seen.get(e.target).paint() });
  const ask = () => { asked ||= requestAnimationFrame(flush) };
  function fig(id, draw) {
    const c = $(id), f = { id, c, x: c.getContext('2d'), draw, dirty: true, near: false, count: 0, last: -1e9, w: 0, h: 0, paint() { f.dirty = true; if (f.near) ask() } };
    figs.push(f); seen.set(c, f); near.observe(c); size.observe(c); return f;
  }
  // K.run(ms, t => {...}, done) moves t from 0 to 1. With reduced motion it goes to 1 at once. Returns a function that stops it. Start it only from a click.
  function run(ms, step, done) {
    if (calm.matches) { step(1); done && done(); return () => { } }
    let id, t0; const go = now => { t0 ??= now; const t = clamp((now - t0) / ms); step(t); if (t < 1) id = requestAnimationFrame(go); else done && done() };
    id = requestAnimationFrame(go); return () => cancelAnimationFrame(id);
  }
  // Drag or arrow keys turn a cam. The canvas needs tabindex="0" and style="touch-action:pan-y".
  function turn(f, cam, lim = [-1.4, 1.4, .05, 1.2]) {
    let p; const set = (a, b) => { a = clamp(a, lim[0], lim[1]); b = clamp(b, lim[2], lim[3]); if (a === cam.yaw && b === cam.pit) return false; cam.yaw = a; cam.pit = b; f.paint(); return true };
    f.c.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY, cam.yaw, cam.pit]; f.c.setPointerCapture(e.pointerId) });
    f.c.addEventListener('pointermove', e => { if (p) set(p[2] + (e.clientX - p[0]) * .01, p[3] + (e.clientY - p[1]) * .01) });
    for (const n of ['pointerup', 'pointercancel']) f.c.addEventListener(n, () => p = null);
    f.c.addEventListener('keydown', e => { const d = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key]; if (d && set(cam.yaw + d[0], cam.pit + d[1])) e.preventDefault() }); // at the end of the turn the key scrolls the page
  }

  // ---------- numbers ----------
  const sig = (v, n = 2) => { if (!isFinite(v)) return '–'; if (!v) return '0'; const d = n - 1 - Math.floor(Math.log10(Math.abs(v))), r = Number(d < 0 ? Math.round(v / 10 ** -d) * 10 ** -d : v.toFixed(Math.min(d, 8))); const s = d > 0 ? r.toFixed(Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(r) || 1)))) : String(Math.round(r)); const [i, e] = s.split('.'); return (i.replace(/\B(?=(\d{3})+$)/g, ',') + (e ? '.' + e : '')).replace('-', '−') };
  function frac(mm) { const v = mm / 25.4; if (!v) return '0 in'; if (v < 1 / 128) return sig(v, 1) + ' in'; const D = v < .12 ? 64 : 16, n = Math.round(v * D), i = Math.floor(n / D), r = n % D; if (!r) return i + ' in'; let g = 1; while (r % (2 * g) === 0) g *= 2; return (i ? i + ' ' : '') + r / g + '/' + D / g + ' in' } // to 1/16 in, below 1/8 in to 1/64
  const round = (v, whole) => whole && Math.abs(v) >= 10 ? Math.round(v) : v; // whole: the result of a model, no decimals from 10 mm up
  const F = {
    sig, frac,
    mm: (v, whole) => (v = round(v, whole), Math.abs(v) >= 100 ? Math.round(v) : Math.abs(v) >= 10 ? +v.toFixed(1) : v ? v.toFixed(Math.abs(v) >= .095 ? 1 : 2) : 0).toString().replace('-', '−') + ' mm',
    len: (v, whole) => F.mm(v, whole) + ' (' + frac(round(v, whole)) + ')',             // 19 mm (3/4 in)
    n: v => Math.abs(v) >= 1000 ? sig(v / 1000, 2) + ' kN' : sig(v, 2) + ' N',
    force: v => F.n(v) + ' (' + sig(v * .22481, 2) + ' lb)',                             // 6.7 kN (1,500 lb)
    hang: v => sig(v / 9.81, 2) + ' kg (' + sig(v * .22481, 2) + ' lb)',                 // the same force as a hanging weight
    kg: v => sig(v, 2) + ' kg (' + sig(v * 2.2046, 2) + ' lb)',
    mpa: v => sig(v, 2) + ' MPa', psi: v => sig(v, 2) + ' MPa (' + sig(v * 145.04, 2) + ' psi)',
    nm: v => sig(v, 3) + ' N·m', turn: v => sig(v, 3) + ' N·m (' + sig(v * .73756, 2) + ' lb·ft)',
    pct: v => (Math.abs(v) < 9.95 && v % 1 ? v.toFixed(1) : Math.round(v)) + '%', deg: v => +v.toFixed(1) + '°',
  };
  const out = (id, text) => { const e = $(id); text = text.replace(/(\d) (?=(mm|kg|lb|N|kN|MPa|N·m|in|\d+\/\d+)(?![\w·]))/g, '$1\u00a0'); if (e.textContent !== text) e.textContent = text };

  // ---------- controls ----------
  // K.range('shelf-span', v => {...}, F.len) reads <input type="range" id="shelf-span"> and writes the value to <output id="shelf-spanv">. Runs once at the start.
  function range(id, fn, say = String) { const e = $(id), go = () => { const v = +e.value, s = say(v); out(id + 'v', s); e.setAttribute('aria-valuetext', s); fn(v) }; let old; e.addEventListener('input', go); go();
    e.addEventListener('pointerdown', () => old = e.value); e.addEventListener('pointercancel', () => { e.value = old; go() }); // a finger that scrolls the page does not move the slider
    return { get v() { return +e.value }, set(v) { e.value = v; go() } } }
  // K.radio('cube-load', v => {...}) reads <input type="radio" name="cube-load" value="...">. Runs once at the start.
  function radio(name, fn) { const a = [...document.getElementsByName(name)], go = () => fn(a.find(e => e.checked).value); for (const e of a) e.addEventListener('change', go); go() }
  // One wood for the whole page. K.wood is the chosen row of PHYS.woods. Each <select class="wood"> on the page shows and sets it. K.onWood(fn) runs at the start and after each change.
  let wood = PHYS.woods[0]; const woodFns = [];
  const onWood = fn => { woodFns.push(fn); fn(wood) };
  function selects() {
    for (const s of document.querySelectorAll('select.wood:not([data-on])')) {
      s.dataset.on = 1; for (const w of PHYS.woods) s.add(new Option(w.n, w.id)); s.value = wood.id;
      s.addEventListener('change', () => { wood = PHYS.woods.find(w => w.id === s.value); for (const o of document.querySelectorAll('select.wood')) o.value = wood.id; for (const f of woodFns) f(wood) });
    }
  }
  selects(); document.addEventListener('DOMContentLoaded', selects);

  // ---------- words and measures on a drawing ----------
  // Text has a white edge, so it can lie on wood, and it never leaves the canvas. max: width in px at which it breaks into lines. Returns the number of lines.
  function text(x, s, X, Y, { align = 'left', color = C.ink, max = 0, size = 16, halo = 4, bold = 0 } = {}) {
    x.save(); x.font = (bold ? 'bold ' : '') + size + 'px serif'; x.textAlign = align; x.fillStyle = color; x.strokeStyle = C.bg; x.lineWidth = halo; const L = [''];
    for (const w of String(s).split(' ')) { const t = L.at(-1) ? L.at(-1) + ' ' + w : w; if (max && L.at(-1) && x.measureText(t).width > max) L.push(w); else L[L.length - 1] = t }
    const wide = Math.max(...L.map(l => x.measureText(l).width)), q = Math.min(2, devicePixelRatio || 1), W = x.canvas.width / q, back = align === 'left' ? 0 : align === 'right' ? 1 : .5; X = Math.max(back * wide + 2, Math.min(W - (1 - back) * wide - 2, X)); Y = Math.max(size, Math.min(x.canvas.height / q - 4 - (L.length - 1) * size * 1.2, Y)); // words stay on the canvas
    L.forEach((l, i) => { if (halo) x.strokeText(l, X, Y + i * size * 1.2); x.fillText(l, X, Y + i * size * 1.2) }); x.restore(); return L.length;
  }
  // Dimension line with end ticks and the measure in the middle. side: moves it sideways, in px.
  function dim(x, x0, y0, x1, y1, s, { side = 0, color = C.soft } = {}) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * side, ny = Math.cos(a) * side, tx = -Math.sin(a) * 5, ty = Math.cos(a) * 5; x.save(); x.strokeStyle = color; x.lineWidth = 1; x.beginPath();
    x.moveTo(x0 + nx, y0 + ny); x.lineTo(x1 + nx, y1 + ny); for (const [p, q] of [[x0, y0], [x1, y1]]) { x.moveTo(p + nx - tx, q + ny - ty); x.lineTo(p + nx + tx, q + ny + ty) } x.stroke(); x.restore();
    if (s) text(x, s, (x0 + x1) / 2 + nx + (Math.abs(Math.sin(a)) > .7 ? 8 : 0), (y0 + y1) / 2 + ny + (Math.abs(Math.sin(a)) > .7 ? 5 : side < 0 ? -7 : 19), { align: Math.abs(Math.sin(a)) > .7 ? 'left' : 'center' });
  }
  // The scale of the drawing: a bar of a whole length, bottom left by default. times: how many times larger than true the movement is drawn; it is always said.
  function scale(x, X, Y, pxPerMm, times = 1) {
    const mm = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].reduce((a, b) => b * pxPerMm <= 110 ? b : a, 1), w = mm * pxPerMm; x.save(); x.lineWidth = 1; x.strokeStyle = C.ink; x.beginPath(); x.moveTo(X, Y - 4); x.lineTo(X, Y); x.lineTo(X + w, Y); x.lineTo(X + w, Y - 4); x.stroke(); x.restore();
    text(x, mm + ' mm' + (times > 1 ? ', movement drawn ' + +times.toPrecision(2) + ' times larger' : ''), X + w + 8, Y + 4, { size: 15, color: C.soft });
  }

  // ---------- forces ----------
  // K.arrow(x, x0, y0, x1, y1, kind, label): one force, from tail to head. kind: load (black: what you do to the part), push, pull, slide, water.
  // Inside one drawing the length is in proportion to the force. K.len(F, most, px) gives it, never less than 10 px.
  const len = (v, most, px = 80) => v <= 0 ? 0 : Math.max(10, v / most * px);
  function arrow(x, x0, y0, x1, y1, kind = 'load', label, { width = 3, at = 'tail', align } = {}) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return; const a = Math.atan2(y1 - y0, x1 - x0), H = Math.min(12, L * .6), half = kind === 'slide'; x.save(); x.translate(x1, y1); x.rotate(a);
    for (const p of [1, 0]) { x.strokeStyle = x.fillStyle = p ? C.bg : C[kind]; x.lineWidth = width + p * 3; x.lineCap = p ? 'round' : 'butt'; x.beginPath(); x.moveTo(-L, 0); x.lineTo(-H * (half ? .2 : .8), 0); x.stroke(); x.beginPath(); x.moveTo(0, half ? width / 2 : 0); x.lineTo(-H, -H * .55); x.lineTo(-H, half ? width / 2 : H * .55); x.closePath(); x.lineWidth = p * 3; if (p) x.stroke(); x.fill() }
    x.restore(); if (label) { const h = at === 'head', X = h ? x1 : x0, Y = h ? y1 : y0, c = Math.cos(a) * (h ? 1 : -1), s = Math.sin(a) * (h ? 1 : -1); text(x, label, X + c * 8, Y + s * 8 + (Math.abs(c) > .5 ? 5 : s > 0 ? 14 : -2), { align: align || (Math.abs(c) < .5 ? 'center' : c > 0 ? 'left' : 'right') }) }
  }
  // Two arrows on one line through X, Y with angle a: kind push = heads meet, pull = heads part. gap: px between the two.
  function pair(x, X, Y, a, L, kind, gap = 0) { const c = Math.cos(a), s = Math.sin(a), g = gap / 2; for (const d of [-1, 1]) { const p = [X + d * c * g, Y + d * s * g], q = [X + d * c * (g + L), Y + d * s * (g + L)]; kind === 'push' ? arrow(x, ...q, ...p, kind) : arrow(x, ...p, ...q, kind) } }
  // Slide: two half arrows on the two sides of a line that has angle a. d: 1 or -1, direction.
  function slide(x, X, Y, a, L, d = 1, off = 6) { for (const s of [1, -1]) { const nx = Math.sin(a) * off * s, ny = -Math.cos(a) * off * s, ux = Math.cos(a) * L / 2 * s * d, uy = Math.sin(a) * L / 2 * s * d; arrow(x, X + nx - ux, Y + ny - uy, X + nx + ux, Y + ny + uy, 'slide', '', { width: 2.5 }) } }
  // A drop of water, r px wide. Draw a few where water goes in, or an arrow of kind 'water'.
  function drop(x, X, Y, r = 5) { x.save(); x.fillStyle = C.water; x.strokeStyle = C.bg; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X, Y - r * 1.5); x.quadraticCurveTo(X + r * 1.1, Y - r * .1, X + r * .8, Y + r * .45); x.arc(X, Y + r * .4, r * .8, 0, Math.PI); x.quadraticCurveTo(X - r * 1.1, Y - r * .1, X, Y - r * 1.5); x.stroke(); x.fill(); x.restore() }
  // Colour of a stress. v: -1 (full push) to 1 (full pull). For slide or water give the kind.
  // Blue on tan wood would turn grey, so a pull first bleaches the wood, and its blue is a little stronger than that of the arrows.
  const stress = (v, kind = v < 0 ? 'push' : 'pull') => { const a = clamp(Math.abs(v)) * .78, b = kind === 'pull' ? Math.min(.75, 4 * a) : 0, o = a + b * (1 - a); return css(rgb(kind === 'pull' ? '#1f74dc' : C[kind]).map(q => o ? (q * a + 255 * b * (1 - a)) / o : q), o) };

  // ---------- wood in the plane ----------
  // K.board(x, P, o) draws a piece of any shape. P(u, v) gives the pixel [X, Y] of a point: u from 0 to 1 along the piece, v from 0 to 1 across it. Bend, shear or squeeze P and the grain follows.
  // o: c colours [early, late] (default: the chosen wood), ratio: length / width of the piece, lines: number of grain lines across, angle: slope of the grain in degrees,
  //    end: true for end grain, pith: [u, v] centre of the rings, seed: another board, stress: (u, v) => -1 to 1, kind: 'slide' or 'water' for that stress, nu, nv: cells, edge: false for no outline
  function outline(x, P, n = 40) { x.beginPath(); for (let i = 0; i <= n; i++) x.lineTo(...P(i / n, 0)); for (let i = 0; i <= n; i++) x.lineTo(...P(1, i / n)); for (let i = n; i >= 0; i--) x.lineTo(...P(i / n, 1)); for (let i = n; i >= 0; i--) x.lineTo(...P(0, i / n)); x.closePath() }
  function board(x, P, { c = wood.c, ratio = 6, lines = 11, angle = 0, end, pith = [.5, 2.6], seed = 1, stress: st, kind, nu = 48, nv = 12, edge = true } = {}) {
    const r = rnd(seed * 977), wob = [r() * 6, r() * 6, r() * 6]; x.save(); outline(x, P); x.fillStyle = css(pale(c[0])); x.fill(); x.save(); x.clip(); x.strokeStyle = css(pale(c[1], .15), .75);
    const at = (U, V) => P(U / ratio, V);
    if (end) { const [pu, pv] = [pith[0] * ratio, pith[1]], far = Math.hypot(Math.max(pu, ratio - pu), Math.max(Math.abs(pv), Math.abs(1 - pv))) + .1, step = 1 / lines; for (let d = step * r(); d < far; d += step * (.75 + r() * .5)) { x.lineWidth = .8 + r() * 1.2; x.beginPath(); let on = false; for (let i = 0; i <= 90; i++) { const t = i / 90 * 2 * Math.PI, U = pu + d * Math.cos(t), V = pv + d * Math.sin(t); if (U < -.2 || V < -.2 || U > ratio + .2 || V > 1.2) { on = false; continue } const q = at(U, V); on ? x.lineTo(...q) : x.moveTo(...q); on = true } x.stroke() } }
    else { const a = angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(ratio, 1) / 2 + .3, step = 1 / lines, off = Math.abs(sa) * ratio / 2 + Math.abs(ca) / 2 + .1, N = angle ? 2 : 48; for (let d = -off + step * r(); d < off; d += step * (.55 + r() * .9)) { x.lineWidth = .7 + r() * 1.1; x.beginPath(); for (let i = 0; i <= N; i++) { const s = -R + 2 * R * i / N, w = angle ? 0 : .35 * step * (Math.sin(s * 1.1 + wob[0]) + Math.sin(s * .47 + wob[1] + d)); if (!angle && (s < -ratio / 2 - .05 || s > ratio / 2 + .05)) continue; x.lineTo(...at(ratio / 2 + s * ca + (d + w) * sa, .5 - s * sa + (d + w) * ca)) } x.stroke() } }
    if (st) for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const v = st((i + .5) / nu, (j + .5) / nv); if (Math.abs(v) < .02) continue; x.fillStyle = stress(v, kind); x.beginPath(); x.moveTo(...P(i / nu, j / nv)); x.lineTo(...P((i + 1) / nu, j / nv)); x.lineTo(...P((i + 1) / nu, (j + 1) / nv)); x.lineTo(...P(i / nu, (j + 1) / nv)); x.fill() }
    x.restore(); if (edge) { outline(x, P); x.strokeStyle = C.ink; x.lineWidth = 1.2; x.stroke() } x.restore();
  }
  // A straight piece: K.rect(X, Y, W, H) is a P for K.board. K.bent(X, Y, W, H, y) lowers it by y(u) px.
  const rect = (X, Y, W, H) => (u, v) => [X + u * W, Y + v * H];
  const bent = (X, Y, W, H, y) => (u, v) => { const e = .001, k = (y(u + e) - y(u - e)) / (2 * e * W), n = Math.hypot(1, k), d = (v - .5) * H; return [X + u * W - d * k / n, Y + H / 2 + y(u) + d / n] };
  // A crack: a jagged black line through the points [[X, Y], ...] with a white edge. wide: px at its mouth.
  function crack(x, pts, wide = 3, seed = 1) { const r = rnd(seed * 31), q = []; pts.forEach((p, i) => { if (i) { const o = pts[i - 1], n = Math.max(1, Math.round(Math.hypot(p[0] - o[0], p[1] - o[1]) / 9)); for (let k = 1; k <= n; k++) q.push([mix(o[0], p[0], k / n) + (k < n ? (r() - .5) * 3 : 0), mix(o[1], p[1], k / n) + (k < n ? (r() - .5) * 3 : 0)]) } else q.push(p) }); x.save(); for (let i = 1; i < q.length; i++) { x.strokeStyle = C.ink; x.lineWidth = Math.max(.8, wide * (1 - i / q.length)); x.beginPath(); x.moveTo(...q[i - 1]); x.lineTo(...q[i]); x.stroke() } x.restore() }

  // ---------- solid wood ----------
  // Real depth, small and exact: cuts and joints always hide each other correctly. mm, y is up.
  // const cam = K.cam({ yaw: .6, pit: .4, s: 3, cx: 270, cy: 150 }); cam.p([x, y, z]) gives [X, Y] in px. s: px per mm. cx, cy: where the point 0, 0, 0 lies.
  // K.solid(x, cam, [...K.box(...), ...K.prism(...)]) draws faces. Move a part with off: [dx, dy, dz]; its grain moves with it.
  function cam(o) { const c = { yaw: .6, pit: .4, s: 3, cx: 0, cy: 0, ...o, p: v => { const [X, Y] = c.r(v); return [c.cx + X * c.s, c.cy - Y * c.s] }, r: ([x, y, z]) => { const a = Math.cos(c.yaw), b = Math.sin(c.yaw), d = Math.cos(c.pit), e = Math.sin(c.pit), k = x * b + z * a; return [x * a - z * b, y * d - k * e, y * e + k * d] } }; return c }
  // o for box and prism: g: 'x', 'y' or 'z' (direction of the grain; none = plain, for steel), c: [early, late], ring: mm between rings, pith: distance of the two other axes to the heart, mm, off, id: name of the part,
  //    tint: { top: ['push', .6], ... } or a function (face name) => [kind, 0 to 1] or null. Faces: left right (x), bottom top (y), back front (z), side0, side1... for a prism.
  const box = (x0, y0, z0, x1, y1, z1, o = {}) => { const v = (a, b, c) => [a ? x1 : x0, b ? y1 : y0, c ? z1 : z0]; return [['left', [v(0, 0, 0), v(0, 0, 1), v(0, 1, 1), v(0, 1, 0)]], ['right', [v(1, 0, 0), v(1, 0, 1), v(1, 1, 1), v(1, 1, 0)]], ['bottom', [v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)]], ['top', [v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)]], ['back', [v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)]], ['front', [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)]]].map(([name, p]) => face(name, [p], o)) };
  // K.prism(axis, a, b, poly, o, holes): a flat outline pushed along an axis from a to b. poly: [[p, q], ...] in the two other axes, in the order x, y, z. It may be hollow or have corners that point inward.
  const prism = (axis, a, b, poly, o = {}, holes = []) => { const i = 'xyz'.indexOf(axis), at = (d, [p, q]) => { const v = [p, q]; v.splice(i, 0, d); return v }, ends = [['left', 'right'], ['bottom', 'top'], ['back', 'front']][i], rings = [poly, ...holes]; return [face(ends[0], rings.map(r => r.map(p => at(a, p))), o), face(ends[1], rings.map(r => r.map(p => at(b, p))), o), ...rings.flat().length ? rings.flatMap((r, h) => r.map((p, k) => { const n = r[(k + 1) % r.length]; return face((h ? 'hole' : 'side') + k, [[at(a, p), at(b, p), at(b, n), at(a, n)]], o) })) : []] };
  const face = (name, rings, o) => ({ name, rings, c: o.c || wood.c, g: o.g, ring: o.ring || 5, pith: o.pith || [-37, -120], off: o.off || [0, 0, 0], id: o.id || 'part', t: typeof o.tint === 'function' ? o.tint(name) : o.tint && o.tint[name] });
  const pad = document.createElement('canvas');
  function solid(x, cm, faces) {
    const full = Math.min(2, devicePixelRatio || 1), q = draft ? Math.min(1, full) : full, z1 = full / q, W = Math.ceil(x.canvas.width / z1), H = Math.ceil(x.canvas.height / z1); if (drawing) drawing.solid = true; let X0 = W, X1 = 0, Y0 = H, Y1 = 0; const S = cm.s * q;
    const F2 = faces.map(f => { const R = f.rings.map(r => r.map(v => { const [a, b, d] = cm.r([v[0] + f.off[0], v[1] + f.off[1], v[2] + f.off[2]]); const p = [cm.cx * q + a * S, cm.cy * q - b * S, d * S]; X0 = Math.min(X0, p[0]); X1 = Math.max(X1, p[0]); Y0 = Math.min(Y0, p[1]); Y1 = Math.max(Y1, p[1]); return p })); return { f, R } });
    X0 = clamp(Math.floor(X0) - 2, 0, W); X1 = clamp(Math.ceil(X1) + 2, 0, W); Y0 = clamp(Math.floor(Y0) - 2, 0, H); Y1 = clamp(Math.ceil(Y1) + 2, 0, H); const w = X1 - X0, h = Y1 - Y0; if (w < 3 || h < 3) return;
    const z = new Float32Array(w * h).fill(-1e9), id = new Int32Array(w * h), img = new ImageData(w, h), px = img.data, cy = Math.cos(cm.yaw), sy = Math.sin(cm.yaw), cp = Math.cos(cm.pit), sp = Math.sin(cm.pit), names = [];
    F2.forEach(({ f, R }, n) => {
      const r = R[0]; let nx = 0, ny = 0, nz = 0; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]) }); const nl = Math.hypot(nx, ny, nz); if (Math.abs(nz) < nl * .004) return;
      const s = nz < 0 ? -1 : 1, lit = clamp(.86 + .16 * (s * (-.42 * nx - .72 * ny + .62 * nz) / nl), .7, 1), zx = -nx / nz, zy = -ny / nz, z0 = r[0][2] - zx * r[0][0] - zy * r[0][1];
      const A = pale(f.c[0], .28), B = pale(f.c[1], .12), T = f.t && f.t[1] ? rgb(C[f.t[0]]) : null, ta = T ? clamp(f.t[1]) * .75 : 0, gi = 'xyz'.indexOf(f.g || '?'), hatch = T && f.t[0];
      let part = names.indexOf(f.id); if (part < 0) part = names.push(f.id) - 1;
      let y0 = 1e9, y1 = -1e9; for (const g of R) for (const p of g) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) }
      for (let Y = Math.max(Y0, Math.ceil(y0 - .5)); Y < Math.min(Y1, y1 - .5 + 1); Y++) {
        const yy = Y + .5, xs = []; for (const g of R) for (let i = 0; i < g.length; i++) { const a = g[i], b = g[(i + 1) % g.length]; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])) } xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let X = Math.max(X0, Math.ceil(xs[i] - .5)); X < Math.min(X1, xs[i + 1] - .5 + .001); X++) {
          const k = (Y - Y0) * w + X - X0, d = z0 + zx * (X + .5) + zy * yy; if (d <= z[k] + .02) continue; z[k] = d; id[k] = part * 1000 + n + 1; let R0 = A[0], G0 = A[1], B0 = A[2];
          if (gi >= 0) { // back to the piece: where in the tree does this point lie?
            const a = (X + .5 - cm.cx * q) / S, b = (cm.cy * q - yy) / S, e = d / S, m = e * cp - b * sp, v = [a * cy + m * sy - f.off[0], b * cp + e * sp - f.off[1], m * cy - a * sy - f.off[2]], l = v[gi], u = v[(gi + 1) % 3], t = v[(gi + 2) % 3];
            const rr = Math.hypot(u - f.pith[0] + Math.sin(l * .021) * 1.6, t - f.pith[1] + Math.sin(l * .013 + 2) * 1.6) / f.ring + .3 * Math.sin((u + t) * .05), o = rr - Math.floor(rr), g = o < .82 ? Math.pow(o / .82, 3) : 1 - (o - .82) / .18; R0 = mix(A[0], B[0], g); G0 = mix(A[1], B[1], g); B0 = mix(A[2], B[2], g);
          }
          if (T) { const dash = hatch === 'slide' ? ((X + Y) / q % 9 < 2) : hatch === 'push' ? ((X + Y) / q % 7 < 1.2) : hatch === 'pull' ? (((X - Y) / q % 11 + 11) % 11 < 1.2) : 0, o = dash ? Math.min(1, ta + .25) : ta; R0 = mix(R0, T[0], o); G0 = mix(G0, T[1], o); B0 = mix(B0, T[2], o) }
          px[k * 4] = R0 * lit; px[k * 4 + 1] = G0 * lit; px[k * 4 + 2] = B0 * lit; px[k * 4 + 3] = 255;
        }
      }
    });
    // dark lines where one face ends and another starts, or where the depth jumps
    const t = q > 1 ? 2 : 1; for (let Y = t; Y < h - t; Y++) for (let X = t; X < w - t; X++) { const k = Y * w + X, a = id[k]; let e = 0; for (const o of t > 1 ? [1, -1, w, -w] : [1, w]) if (id[k + o] !== a) { e = 1; break } if (!e) continue; const g = id[k] ? .28 : 1; if (!a) continue; px[k * 4] *= g; px[k * 4 + 1] *= g; px[k * 4 + 2] *= g }
    if (pad.width < w || pad.height < h) { pad.width = Math.max(pad.width, w); pad.height = Math.max(pad.height, h) } const g = pad.getContext('2d'); g.clearRect(0, 0, pad.width, pad.height); g.putImageData(img, 0, 0); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(pad, 0, 0, w, h, X0 * z1, Y0 * z1, w * z1, h * z1); x.restore();
  }

  // ---------- small plots ----------
  // const p = K.plot(x, [X, Y, W, H], { x: [0, 90], y: [0, 100], xt: [0, 30, 60, 90], yt: [0, 50, 100], xl: 'grain angle, degrees', yl: 'strength left, %' }); p(a, b) gives [X, Y]. p.line(fn or points, colour, dash), p.dot(a, b, colour, open)
  function plot(x, [X, Y, W, H], o) {
    const lg = o.log, fx = lg ? v => (Math.log(v) - Math.log(o.x[0])) / (Math.log(o.x[1]) - Math.log(o.x[0])) : v => (v - o.x[0]) / (o.x[1] - o.x[0]), p = (a, b) => [X + fx(a) * W, Y + H - (b - o.y[0]) / (o.y[1] - o.y[0]) * H]; x.save(); x.lineWidth = 1; x.strokeStyle = C.faint; for (const v of o.yt) { const y = p(o.x[0], v)[1]; x.beginPath(); x.moveTo(X, y); x.lineTo(X + W, y); x.stroke(); text(x, (o.ys || String)(v), X - 7, y + 5, { align: 'right', size: 15, color: C.soft }) }
    x.strokeStyle = C.ink; x.beginPath(); x.moveTo(X, Y + H); x.lineTo(X + W, Y + H); x.stroke(); for (const v of o.xt) { const a = p(v, o.y[0])[0]; x.beginPath(); x.moveTo(a, Y + H); x.lineTo(a, Y + H + 4); x.stroke(); text(x, (o.xs || String)(v), a, Y + H + 19, { align: 'center', size: 15, color: C.soft }) }
    if (o.xl) text(x, o.xl, X + W, Y + H + 38, { align: 'right', size: 15, color: C.soft }); if (o.yl) text(x, o.yl, X, Y - 10, { size: 15, color: C.soft }); x.restore();
    p.line = (f, color = C.ink, dash = [], a = o.x[0], b = o.x[1]) => { x.save(); x.strokeStyle = color; x.lineWidth = 2; x.setLineDash(dash); x.beginPath(); if (typeof f === 'function') for (let i = 0; i <= 120; i++) { const v = lg ? a * Math.pow(b / a, i / 120) : mix(a, b, i / 120); x.lineTo(...p(v, f(v))) } else for (const q of f) x.lineTo(...p(...q)); x.stroke(); x.restore() };
    p.dot = (a, b, color = C.ink, open = 0, r = 4) => { const [u, v] = p(a, b); x.save(); x.beginPath(); x.arc(u, v, r + 2, 0, 7); x.fillStyle = C.bg; x.fill(); x.beginPath(); x.arc(u, v, r, 0, 7); x.lineWidth = 2; x.strokeStyle = x.fillStyle = color; open ? x.stroke() : x.fill(); x.restore() };
    return p;
  }

  return { $, C, F, clamp, mix, rnd, calm, css, rgb, pale, fig, figs, run, turn, out, range, radio, onWood, get wood() { return wood }, text, dim, scale, len, arrow, pair, slide, drop, stress, outline, board, rect, bent, crack, cam, box, prism, solid, plot };
})();
