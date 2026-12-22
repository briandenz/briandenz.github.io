// Shows one joint. Draws only while something moves.
import * as T from './lib/three.min.js';

const MM = 0.01, FOV = 20, calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---- wood. Growth rings around a pith that lies outside the timber, so sides show long grain and ends show rings.
const TONES = [ // early wood, late wood
  [[.918, .815, .655], [.800, .640, .450]], [[.872, .722, .550], [.735, .545, .375]], [[.940, .862, .730], [.835, .700, .525]],
];
const OAK = [[.560, .405, .270], [.420, .285, .180]];
// Each wood: its tones (early, late), the width of its rings, and whether it is cut on the quarter (rings stand upright, rays show) or is not wood at all.
const WOODS = {
  soft: { tones: TONES, ring: 5.2 }, oak: { tones: [OAK], ring: 3.2 },
  whiteoak: { tones: [[[.600, .480, .350], [.500, .385, .268]], [[.535, .420, .300], [.445, .335, .230]], [[.650, .530, .395], [.545, .428, .305]]], ring: 2.6, ray: 1 },
  mahogany: { tones: [[[.520, .335, .245], [.435, .265, .188]], [[.465, .292, .210], [.390, .232, .162]]], ring: 5.5, ray: .18 },
  ebony: { tones: [[[.150, .128, .115], [.105, .090, .082]]], ring: 4 }, iron: { tones: [[[.330, .320, .310], [.330, .320, .310]]], ring: 5, plain: 1 },
};
const VERT = `
attribute vec3 bent; attribute vec3 bentN; attribute vec3 edge; attribute vec4 na; attribute vec4 nb; attribute vec4 nc;
uniform float uBend; varying vec3 vP; varying vec3 vN0; varying vec3 vEdge; flat varying vec4 vA; flat varying vec4 vB; flat varying vec4 vC;`;
const FRAG = `
uniform mat3 uGrain; uniform vec3 uSeed; uniform vec3 uEarly; uniform vec3 uLate; uniform float uRing; uniform float uRay; uniform float uPlain;
varying vec3 vP; varying vec3 vN0; varying vec3 vEdge; flat varying vec4 vA; flat varying vec4 vB; flat varying vec4 vC;
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 wood(vec3 p, vec3 n){
  if (uPlain > 0.) return uEarly;
  vec3 g = uGrain * p; float end = abs((uGrain * n).x);              // g.x runs with the grain
  float px = max(length(dFdx(g.yz)), length(dFdy(g.yz))) + 1e-4;
  vec2 c = g.yz + uSeed.xy;                                         // away from the pith
  c += 9. * (vec2(n3(vec3(g.x*.0045, c*.012) + uSeed), n3(vec3(g.x*.0045, c*.012) + uSeed + 19.)) - .5) * 2.;
  float r = length(c) / uRing; r += 1.5 * n3(vec3(r*.33, g.x*.002, 7.)) + .3 * n3(vec3(r*1.7, g.x*.004, 3.));
  float f = fract(r), w = clamp(fwidth(r), 0., 1.);
  float late = pow(f, 2.6) * (1. - smoothstep(1. - max(.10, w), 1., f));
  late = mix(late, .26, smoothstep(.22, .7, w));
  late *= .45 + .75 * n3(vec3(floor(r) * 3.7, g.x * .004, 2.));
  float fine = n3(vec3(g.x * .035, g.yz * 2.6)) * .6 + n3(vec3(g.x * .012, g.yz * .9)) * .4;       // fibres
  float pore = n3(vec3(g.x * .2, g.yz * 3.4));
  float detail = 1. - smoothstep(.25, 1.1, px);
  vec3 col = mix(uEarly, uLate, late * .82);
  if (uRay > 0.) { // rays: thin sheets that run from bark to pith. A face that lies along them cuts them into wide, wandering flecks
    float lean = g.x + .16 * g.y, q = g.z / 2.8 + 7. * (n3(vec3(lean * .085, g.y * .018, 3.) + uSeed) - .5) + 1.6 * (n3(vec3(lean * .26, g.y * .050, 9.) + uSeed) - .5);
    float wq = fwidth(q), face = smoothstep(.55, .95, abs((uGrain * n).z)), half_ = mix(.05, .12, face);
    float ray = (1. - smoothstep(half_, half_ + .05 + wq, abs(fract(q) - .5))) * smoothstep(.40, .62, n3(vec3(g.x * mix(.05, .11, face), g.y * .075, floor(q) * 5.3)));
    ray *= (1. - smoothstep(.35, 1., wq)) * (1. - .6 * smoothstep(.5, .95, end));
    col = mix(col, face > .5 ? uEarly * 1.20 : uLate * .84, ray * uRay * mix(.42, .62, face));
  }
  float tex = mix(fine, pore, smoothstep(.5, .95, end)) - .5;
  col *= 1. + tex * mix(.05, .17, detail);
  col *= 1. + .07 * (n3(vec3(g.x * .006, g.yz * .02) + uSeed * 2.) - .5);
  col *= mix(vec3(1.), vec3(.80, .765, .73), smoothstep(.35, .95, end));      // end grain drinks light
  return col;
}`;
const material = (kind, tone, seed, grain) => {
  const m = new T.MeshStandardMaterial({ roughness: .92, metalness: 0 });
  const u = m.userData.u = { uBend: { value: 0 }, uGrain: { value: grain }, uSeed: { value: seed }, uRing: { value: kind.ring }, uRay: { value: kind.ray || 0 }, uPlain: { value: kind.plain || 0 }, uEarly: { value: new T.Color().setRGB(...tone[0], T.SRGBColorSpace) }, uLate: { value: new T.Color().setRGB(...tone[1], T.SRGBColorSpace) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VERT)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(normal, bentN, uBend));')
      .replace('#include <begin_vertex>', `vec3 transformed = mix(position, bent, uBend); vP = position / ${MM}; vN0 = normal; vEdge = edge; vA = na; vB = nb; vC = nc;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform mat3 normalMatrix;' + FRAG)
      .replace('#include <color_fragment>', `diffuseColor.rgb = wood(vP, vN0);
        float soft = 0., hollow = 0.; vec3 lean = vec3(0.);
        for (int i = 0; i < 3; i++) { float d = i == 0 ? vEdge.x : i == 1 ? vEdge.y : vEdge.z; vec4 q = i == 0 ? vA : i == 1 ? vB : vC;
          if (q.w > 0.) { float k = 1. - smoothstep(0., max(1.1, 1.3 * fwidth(d)), d); lean += q.xyz * k; soft = max(soft, k); }
          else if (q.w < 0.) hollow = max(hollow, exp(-d / 5.)); }
        diffuseColor.rgb *= 1. - .30 * hollow;`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + normalize(normalMatrix * lean + normal * .001) * .55 * soft);');
  };
  return m;
};

// ---- geometry: flat faces, soft edges. Each corner knows how far it is from the three sides of its triangle.
const build = p => {
  const P = p.pos, B = p.bent || p.pos, I = p.tri, n = I.length / 3, V = (a, i) => new T.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
  const key = i => `${P[i * 3].toFixed(1)},${P[i * 3 + 1].toFixed(1)},${P[i * 3 + 2].toFixed(1)}`, K = [], norm = a => { const out = []; for (let t = 0; t < n; t++) { const [x, y, z] = [0, 1, 2].map(k => V(a, I[t * 3 + k])); out.push(y.sub(x).cross(z.sub(x)).normalize()); } return out; };
  for (let i = 0; i < P.length / 3; i++) K.push(key(i));
  const N = norm(P), NB = norm(B), E = new Map();
  for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) E.set(K[I[t * 3 + k]] + '|' + K[I[t * 3 + (k + 1) % 3]], t);
  const out = { position: [], normal: [], bent: [], bentN: [], edge: [], na: [], nb: [], nc: [] }, smooth = new Map();
  // round pegs and pillars: neighbours that differ by a few degrees share their normals
  const near = (a, b) => N[a].dot(N[b]) > .94, flat = (a, b) => N[a].dot(N[b]) > .9999;
  const fans = new Map(); for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const q = K[I[t * 3 + k]]; (fans.get(q) || fans.set(q, []).get(q)).push(t); }
  for (let t = 0; t < n; t++) {
    const v = [0, 1, 2].map(k => V(P, I[t * 3 + k])), side = [];
    for (let k = 0; k < 3; k++) { // side k is opposite corner k
      const a = (k + 1) % 3, b = (k + 2) % 3, o = E.get(K[I[t * 3 + b]] + '|' + K[I[t * 3 + a]]);
      const dir = v[b].clone().sub(v[a]), h = dir.lengthSq() ? v[k].clone().sub(v[a]).cross(dir).length() / dir.length() : 0;
      if (o === undefined || near(t, o)) { side.push({ h: 1e4, all: true, q: [0, 0, 0, 0] }); continue; }
      const c = [0, 1, 2].map(m => V(P, I[o * 3 + m])).reduce((x, y) => x.add(y)).multiplyScalar(1 / 3), up = c.sub(v[a]).dot(N[t]) > 0;
      side.push({ h, q: [...N[o].toArray(), up ? -1 : 1] });
    }
    for (let k = 0; k < 3; k++) {
      const i = I[t * 3 + k], nn = new T.Vector3(); for (const o of new Set(fans.get(K[i]))) if (near(t, o) && !flat(t, o)) nn.add(N[o]);
      nn.lengthSq() ? nn.add(N[t]).normalize() : nn.copy(N[t]);
      for (let c = 0; c < 3; c++) { out.position.push(P[i * 3 + c] * MM); out.bent.push(B[i * 3 + c] * MM); }
      out.normal.push(...nn.toArray()); out.bentN.push(...(p.bent ? NB[t] : nn).toArray());
      side.forEach((s, m) => out.edge.push(s.all ? 1e4 : m === k ? s.h : 0));
      out.na.push(...side[0].q); out.nb.push(...side[1].q); out.nc.push(...side[2].q);
    }
  }
  const g = new T.BufferGeometry(); for (const k in out) g.setAttribute(k, new T.BufferAttribute(new Float32Array(out[k]), out[k].length / (n * 3)));
  g.computeBoundingBox(); return g;
};
const grainOf = (s, ray) => { // rows: along the grain, then two directions across it
  const r = Math.SQRT1_2, a = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], xy: [r, -r, 0], x60: [.5, 0, -.866], x120: [-.5, 0, -.866] }[s];
  const g = new T.Vector3(...a); if (ray) { const v = new T.Vector3(+(ray === 'x'), +(ray === 'y'), +(ray === 'z')), w = g.clone().cross(v); return new T.Matrix3().set(...g.toArray(), ...v.toArray(), ...w.toArray()); }
  const u = Math.abs(g.y) > .9 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0), w = g.clone().cross(u).normalize(), v = w.clone().cross(g);
  return new T.Matrix3().set(...g.toArray(), ...v.toArray(), ...w.toArray());
};

export const makeView = (canvas, slider, on) => {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .5, 200), body = new T.Group(); scene.add(body);
  const sky = new T.HemisphereLight(0xfffdf9, 0xe6dacb, 1.95), sun = new T.DirectionalLight(0xfff6ea, 1.75), fill = new T.DirectionalLight(0xfaf6f0, .75);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = .012; sun.shadow.bias = -.0006; sun.shadow.intensity = .84;
  scene.add(sky, sun, sun.target, fill, fill.target);

  // ---- contact shadow: the joint seen from the table, blurred
  const S = 384, rt = [0, 1].map(() => new T.WebGLRenderTarget(S, S, { type: T.HalfFloatType })), under = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const dark = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uBend: { value: 0 } }, vertexShader: 'attribute vec3 bent; uniform float uBend; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(position, bent, uBend), 1.); }', fragmentShader: 'void main(){ float h = gl_FragCoord.z; gl_FragColor = vec4(0., 0., 0., pow(max(1. - h, 0.), 2.2)); }' });
  const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), blur = new T.ShaderMaterial({ depthTest: false, uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ float a = 0., s = 0.; for (int i = -8; i <= 8; i++) { float w = exp(-float(i * i) / 26.); a += w * texture2D(t, u + d * float(i)).a; s += w; } gl_FragColor = vec4(0., 0., 0., a / s); }' });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), blur), quadScene = new T.Scene(); quad.frustumCulled = false; quadScene.add(quad);
  const table = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: rt[0].texture }, k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 u; void main(){ vec2 e = smoothstep(vec2(0.), vec2(.1), u) * smoothstep(vec2(0.), vec2(.1), 1. - u); gl_FragColor = vec4(.20, .155, .11, texture2D(t, u).a * k * e.x * e.y); }' }));
  table.rotation.x = -Math.PI / 2; scene.add(table);

  // ---- state
  let parts = [], steps = [], spans = [], id = null, ask = 0, open = 0, want = 0, az = -.5, el = .4, vaz = 0, vel = 0, zoom = 1, wantZoom = 1, frame = 0, last = 0, held = false, intro = 0, touched = false;
  const at = { c: new T.Vector3(), r: 1, h: 1, set: false }, box = new T.Box3(), tmp = new T.Box3(), floor = { y: 0 };
  const cache = new Map(); let W = 1, H = 1;

  const pose = t => { // put every piece where it is at opening t (0 closed, 1 open)
    for (const p of parts) { p.off.set(0, 0, 0); p.bend = p.bentShape ? 1 : 0; }
    let x = t;
    steps.forEach((s, i) => {
      const k = clamp(x / spans[i], 0, 1); x -= spans[i]; if (k <= 0) return;
      for (const [ids, d] of s.move) for (const p of parts) if (ids.includes(p.id)) p.off.add(new T.Vector3(...d).multiplyScalar(k * MM));
      for (const q in s.flex) { const p = parts.find(p => p.id === q); p.bend = s.flex[q][0] + (s.flex[q][1] - s.flex[q][0]) * k; }
    });
    box.makeEmpty();
    for (const p of parts) { p.mesh.position.copy(p.off); p.mesh.material.userData.u.uBend.value = p.bend; box.union(tmp.copy(p.mesh.geometry.boundingBox).translate(p.off)); }
  };
  const free = () => { // the part of the window that is not covered by text
    if (innerWidth > 1099) return [23 * 16, 21 * 16, 40, 120]; if (innerWidth > 760) return [18 * 16, 16, 30, H * .08]; return [14, 14, 50, H * .13];
  };
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, H, false); wake(); };

  const draw = () => {
    if (!parts.length || !W || !H) return;
    const [l, r, t, b] = free(), fw = W - l - r, fh = H - t - b, k = Math.tan(FOV * Math.PI / 360);
    const high = at.h * Math.cos(el) + at.r * 2 * Math.abs(Math.sin(el)), wide = at.r * 2;
    const dist = Math.max(high / (2 * k) * H / fh, wide / (2 * k) * H / fw) * 1.04 * zoom + at.r * .6;
    cam.aspect = W / H; cam.setViewOffset(W, H, (r - l) / 2, (b - t) / 2, W, H); cam.near = Math.max(.05, dist - at.r * 4 - 4); cam.far = dist + at.r * 8 + 8; cam.updateProjectionMatrix();
    cam.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(at.c); cam.lookAt(at.c);
    // the light stays with the room, so the joint turns under it
    const R = Math.hypot(at.r, at.h / 2) * 1.25, dir = (a, e) => new T.Vector3(Math.sin(az + a) * Math.cos(e), Math.sin(e), Math.cos(az + a) * Math.cos(e));
    sun.target.position.copy(at.c); sun.position.copy(at.c).addScaledVector(dir(-.85, .92), R * 3);
    Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: R, far: R * 5 }); sun.shadow.camera.updateProjectionMatrix();
    fill.target.position.copy(at.c); fill.position.copy(at.c).addScaledVector(dir(1.1, .15), R * 3);
    // table
    const m = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2 + 1.6, y = floor.y;
    const seen = clamp((el + .02) / .16, 0, 1); table.visible = seen > 0;
    if (seen > 0) {
      const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
      under.left = -m; under.right = m; under.top = m; under.bottom = -m; under.near = 0; under.far = 1.7; under.position.set(cx, y - .02, cz); under.up.set(0, 0, 1); under.lookAt(cx, y + 1, cz); under.updateProjectionMatrix();
      table.scale.set(m * 2, -m * 2, 1); table.position.set(cx, y - .02, cz); table.material.uniforms.k.value = .62 * seen;
      table.visible = false; const mats = parts.map(p => p.mesh.material); gl.shadowMap.autoUpdate = false;
      gl.setRenderTarget(rt[0]); gl.setClearColor(0, 0); gl.clear(); gl.autoClear = false;
      for (const p of parts) { p.mesh.material = dark; parts.forEach(q => q.mesh.visible = q === p); dark.uniforms.uBend.value = p.bend; dark.uniformsNeedUpdate = true; gl.render(scene, under); }
      gl.autoClear = true; parts.forEach((p, i) => { p.mesh.material = mats[i]; p.mesh.visible = true; });
      for (const w of [.30, .14]) for (const v of [0, 1]) { blur.uniforms.t.value = rt[v].texture; blur.uniforms.d.value.set(v ? 0 : w / m / 16, v ? w / m / 16 : 0); gl.setRenderTarget(rt[1 - v]); gl.clear(); gl.render(quadScene, quadCam); }
      gl.setRenderTarget(null); gl.shadowMap.autoUpdate = true; table.visible = true;
    }
    gl.setClearColor(0, 0); gl.render(scene, cam);
  };

  const tick = now => {
    frame = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let busy = false; const still = calm.matches;
    const ease = (v, to, rate) => still || Math.abs(to - v) < 1e-4 ? to : v + (to - v) * (1 - Math.exp(-dt * rate));
    if (intro) { // on arrival the joint opens a little and closes again, once
      const s = (now - intro) / 1000; if (touched || s > 3.4) { intro = 0; if (!touched) want = 0; } else want = .2 * Math.sin(Math.PI * clamp((s - .7) / 2.4, 0, 1)) ** 2; if (!touched) slider.value = want * 1000; busy = true; }
    const o = open; open = ease(open, want, 11); if (o !== open || busy) busy = true;
    if (!held) { az += vaz * dt; el += vel * dt; const d = Math.exp(-dt * 3.6); vaz *= d; vel *= d; if (still || Math.hypot(vaz, vel) < .004) vaz = vel = 0; else busy = true; const lim = clamp(el, -.95, 1.35); if (lim !== el) { el = lim; vel = 0; } }
    const z = zoom; zoom = ease(zoom, wantZoom, 10); if (z !== zoom) busy = true;
    pose(open);
    const c = box.getCenter(new T.Vector3()), r = Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) / 2, h = box.max.y - box.min.y;
    if (!at.set) { at.c.copy(c); at.r = r; at.h = h; floor.y = box.min.y; at.set = true; }
    const q = at.c.distanceTo(c) + Math.abs(at.r - r) + Math.abs(at.h - h) + Math.abs(floor.y - box.min.y);
    if (q > .002) { const f = still ? 1 : 1 - Math.exp(-dt * 7); at.c.lerp(c, f); at.r += (r - at.r) * f; at.h += (h - at.h) * f; floor.y += (box.min.y - floor.y) * f; busy = true; } 
    draw(); if (busy) wake();
  };
  const wake = () => { if (!frame && !document.hidden) { frame = requestAnimationFrame(tick); } };

  // ---- hands
  const pts = new Map(); let moved = 0, gap = 0, t0 = 0; const ray = new T.Raycaster();
  const turn = (dx, dy, dt) => { const k = 3.4 / Math.min(W, H, 700); az -= dx * k; el = clamp(el + dy * k, -.95, 1.35); const m = .35; vaz += (-dx * k / dt - vaz) * m; vel += (dy * k / dt - vel) * m; };
  const touch = () => { touched = true; };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]); if (pts.size === 1) { moved = 0; t0 = e.timeStamp; } else moved = 99; held = true; vaz = vel = 0; gap = 0; canvas.classList.add('held'); });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1], dt = Math.max(.006, (e.timeStamp - p[2]) / 1000); pts.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]);
    if (pts.size === 1) { moved += Math.hypot(dx, dy); if (moved > 5) { turn(dx, dy, dt); wake(); } }
    else { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) { wantZoom = clamp(wantZoom * gap / g, .32, 1.5); zoom = wantZoom; } gap = g; turn(dx / 2, dy / 2, dt); vaz = vel = 0; wake(); }
  });
  const up = e => {
    const p = pts.get(e.pointerId); if (!p) return; pts.delete(e.pointerId); gap = 0; if (pts.size) return; held = false; canvas.classList.remove('held');
    if (e.timeStamp - p[2] > 90) vaz = vel = 0;
    if (e.type === 'pointerup' && moved <= 5 && e.timeStamp - t0 < 500) { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / W * 2 - 1, 1 - (e.clientY - r.top) / H * 2), cam); if (ray.intersectObjects(parts.map(p => p.mesh)).length) toggle(); }
    wake();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); wantZoom = clamp(wantZoom * Math.exp(clamp(e.deltaY * (e.deltaMode ? 20 : 1), -120, 120) * (e.ctrlKey ? .008 : .0016)), .32, 1.5); wake(); }, { passive: false });
  let glide = 0;
  const toggle = () => { // a tap opens or closes the whole way, at an even pace
    touch(); on.used(); cancelAnimationFrame(glide); const to = want < .5 ? 1 : 0, from = want; if (calm.matches) { want = to; slider.value = to * 1000; return wake(); }
    let s = 0; const T0 = 900 + 500 * steps.length, go = n => { s ||= n; const k = clamp((n - s) / T0, 0, 1); want = from + (to - from) * k * k * (3 - 2 * k); slider.value = want * 1000; wake(); if (k < 1) glide = requestAnimationFrame(go); }; glide = requestAnimationFrame(go);
  };
  slider.addEventListener('input', () => { touch(); on.used(); cancelAnimationFrame(glide); want = slider.value / 1000; wake(); });
  slider.addEventListener('keydown', e => { // the browser moves one part in a thousand; that is too fine
    const d = { ArrowRight: 40, ArrowUp: 40, ArrowLeft: -40, ArrowDown: -40 }[e.key]; if (!d) return; e.preventDefault(); slider.value = +slider.value + d; slider.dispatchEvent(new Event('input')); });
  canvas.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, s = 1.1;
    if (k === 'ArrowLeft') vaz = -s; else if (k === 'ArrowRight') vaz = s; else if (k === 'ArrowUp') vel = s * .7; else if (k === 'ArrowDown') vel = -s * .7;
    else if (k === '+' || k === '=') wantZoom = clamp(wantZoom * .85, .32, 1.5); else if (k === '-') wantZoom = clamp(wantZoom / .85, .32, 1.5); else if (k === 'Enter' || k === ' ') toggle(); else return;
    if (calm.matches) { az += vaz * .15; el = clamp(el + vel * .15, -.95, 1.35); vaz = vel = 0; }
    e.preventDefault(); wake();
  });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); }); canvas.addEventListener('webglcontextrestored', wake);
  document.addEventListener('visibilitychange', wake); new ResizeObserver(size).observe(canvas); size();

  const show = async (name, label, first) => {
    const mine = ++ask; id = name; cancelAnimationFrame(glide); canvas.classList.remove('on');
    if (!name) { parts.forEach(p => { p.mesh.geometry.dispose(); p.mesh.material.dispose(); }); body.clear(); parts = []; canvas.tabIndex = -1; canvas.setAttribute('aria-label', 'No model'); return; }
    let m; try { if (!cache.has(name)) { const r = await fetch(`joinery/models/${name}.json`); if (!r.ok) throw new Error(r.status); cache.set(name, await r.json()); } m = cache.get(name); } catch { if (mine === ask) canvas.setAttribute('aria-label', 'The model could not be loaded'); return; }
    if (mine !== ask) return;
    parts.forEach(p => { p.mesh.geometry.dispose(); p.mesh.material.dispose(); }); body.clear();
    let soft = 0;
    parts = m.pieces.map((p, i) => {
      const n = soft, s = [92 + 37 * (i % 3), 58 + 23 * (i % 4), i * 11.3 + name.length * 3.1], kind = WOODS[p.wood];
      if (kind.ray) { s[0] = 170 + 23 * (i % 5); s[1] = 11 * (i % 3) - 9; } // the pith lies far off, straight behind the ray faces
      const mat = material(kind, kind.tones[n % kind.tones.length], new T.Vector3(...s), grainOf(p.grain, p.ray)); if (p.wood !== 'oak') soft++;
      const mesh = new T.Mesh(build(p), mat); mesh.castShadow = mesh.receiveShadow = true;
      if (p.bent) mesh.customDepthMaterial = undefined;
      body.add(mesh); return { id: p.id, mesh, off: new T.Vector3(), bend: 0, bentShape: !!p.bent };
    });
    steps = m.steps; const len = steps.map(s => Math.max(60, Math.min(170, Math.max(...s.move.map(([, d]) => Math.hypot(...d)))))), sum = len.reduce((a, b) => a + b); spans = len.map(l => l / sum);
    [az, el] = m.view; vaz = vel = 0; zoom = wantZoom = 1; open = want = 0; slider.value = 0; at.set = false; canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', label + ' Arrow keys turn it, plus and minus move closer or away, Enter opens or closes it.');
    intro = first && !calm.matches && !touched ? performance.now() : 0;
    canvas.classList.add('on'); wake();
  };
  return { show, debug: { set: (o, a, e, z) => { touched = true; intro = 0; want = open = o; slider.value = o * 1000; if (a != null) az = a; if (e != null) el = e; if (z) zoom = wantZoom = z; at.set = false; vaz = vel = 0; wake(); }, busy: () => !!frame, id: () => id } };
};
