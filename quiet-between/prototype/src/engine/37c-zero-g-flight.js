// ---------------------------------------------------------------- zero-g flight (the Spine): her body flown like a ship
// Real six-degree flight for her and for whoever she fights up there. Used only while ZG.on (the Spine, once the lift car has let go
// of gravity). Everyone else keeps their feet: the Ox's engine trick has its own mag-boot rules and never touches this.
//
// How it's put together
//   ZG.look   the view: a full attitude, turned by the look controls, so it can go over the top and round without a pole to catch on
//   ZG.q      her body: springs after the view (and turns to whoever she's fighting), banks, overshoots a little. It has weight
//   vis       what's drawn: her body, plus the lean into speed, tumbles, and the twist of a blow
//   ZG.v      momentum. Jets change it toward where she's pointing at a limited rate; with nothing pressed she drifts
// Places: rooms come from ROOMS (y0 or 0 up to h, joined through their holes); ZG.gate() adds a way through, ZG.solid() a thing in the
// air to bump into, take cover behind and kick off, ZG.open() takes a room's walls away (outside the hull: the line stops her instead).
// Position stays in player.x / player.z / player.fy (fy is where her feet would be if she stood; her middle is a metre above it).
const ZGT = {
  cruise: 6.5, boost: 13.5,           // m/s: flat out on the jets, and on the burst
  acc: 14, accBoost: 30, over: 5,     // m/s²: jets, burst, and how gently extra speed bleeds off when she's still pushing
  burst: 5.5,                         // m/s added the moment the burst lights
  brake: 20, keep: .07,               // m/s²: counter-jets (cruise to nothing in a third of a second); share of speed lost per second just drifting
  turn: 9.5, turnZ: .8, turnMax: 7,   // her body after the view: spring (1/s), damping (under 1 she overshoots a touch), top rate rad/s (a half turn in about .6 s)
  bank: .95, roll: 1.8, up: .8,       // rad of bank at a full turn; rad/s on the roll keys; share of cruise going straight up or down
  fuel: 2.8, refill: 3.4, wait: .5,   // s of burst, s to fill again, s before it starts to
  kick: 11.5, tumble: 8, tumbleT: .5, // m/s off a wall; m/s a tumble adds; how long the tumble takes
  catchV: 4.2, R: .42, reach: 1.75,   // arriving faster than this she catches it with hands and feet; body radius; how near a surface has to be to kick off it
  assist: .8,                         // how far a burn at somebody bends onto them (0 to 1)
  dive: 12.5, bolt: 17, line: 27,     // m/s: an Outworker's dive, a bolt, a thrown tether
};
const ZG = { on: false, v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), look: new THREE.Quaternion(), vis: new THREE.Quaternion(), acc: new THREE.Vector3(), a: new THREE.Vector3(),
  hooks: { roll: [], kick: [], hitWall: [], thrown: [], lowFuel: [] }, solids: [], gates: [], rooms: [], pad: { roll: 0, up: 0, brake: false, dodge: false, shove: false }, touchRoll: 0, fuel: 1, seen: {} };
{
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), X1 = V(1, 0, 0), Y1 = V(0, 1, 0), Z1 = V(0, 0, 1), PI = Math.PI;
  const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _n = V(), _p = V(), _q = Q(), _q2 = Q(), _q3 = Q(), _m = new THREE.Matrix4();
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const say_ = id => { if (typeof talk === 'function') talk(id); };
  const fire = (k, ...a) => { for (const f of ZG.hooks[k]) { try { f(...a); } catch (err) { console.warn('ZG.' + k, err); } } };
  const once = (k, id) => { if (ZG.seen[k]) return; ZG.seen[k] = 1; say_(id); };
  const sfx = (n, v = 1, r = 1) => (REC.on && REC.sfx(n, v, r));
  const live = e => e.alive && !e.fled;
  const vy = e => 1 * (e.T.scale || 1); // someone's middle above their feet
  const cen = (e, o) => o.set(e.x, (e.y || 0) + vy(e), e.z);
  // an attitude that faces along f with its head toward u
  const face = (f, u, o) => { _e.copy(f).normalize(); _d.crossVectors(u, _e); if (_d.lengthSq() < 1e-4) _d.crossVectors(Math.abs(_e.y) < .9 ? Y1 : X1, _e); _d.normalize(); _n.crossVectors(_e, _d); return o.setFromRotationMatrix(_m.makeBasis(_d, _n, _e)); };
  // turn q toward tq like something with mass: w is the turning speed (rad/s, world)
  function spring(q, w, tq, wn, z, max, dt) { _q.copy(tq).multiply(_q2.copy(q).invert()); if (_q.w < 0) _q.set(-_q.x, -_q.y, -_q.z, -_q.w); const s = Math.sqrt(Math.max(0, 1 - _q.w * _q.w)), an = 2 * Math.acos(clamp(_q.w, -1, 1));
    const n = Math.max(1, Math.ceil(dt / .02)), h = dt / n; if (s > 1e-4) _d.set(_q.x / s, _q.y / s, _q.z / s).multiplyScalar(an * wn * wn); else _d.set(0, 0, 0);
    for (let i = 0; i < n; i++) { w.addScaledVector(_d, h).multiplyScalar(Math.exp(-2 * z * wn * h)); } if (w.length() > max) w.setLength(max); turn(q, w, dt); }
  function turn(q, w, dt) { const l = w.length(); if (l * dt < 1e-6) return; q.premultiply(_q3.setFromAxisAngle(_e.copy(w).multiplyScalar(1 / l), l * dt)).normalize(); }

  // ================================================================ the space
  // Everything she can be in is a box; the union of them (each drawn in by her own width) is where her middle can go.
  // What pushes back is the vector from her to the nearest point of that union, so corners, frames and doorways are all smooth.
  let roomN = -1;
  ZG.dirty = () => { roomN = -1; };
  function build() { roomN = Object.keys(ROOMS).length; ZG.rooms = []; const holes = [];
    for (const k in ROOMS) { const r = ROOMS[k], b = { k, x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, y0: r.y0 || 0, y1: r.h, open: r.zgOpen || null, adj: [] }; ZG.rooms.push(b);
      for (const s in r.holes || {}) for (const o of r.holes[s]) { const f = r[s] ?? (s === 'y0' ? b.y0 : r.h), D = 1.1, y0 = o.y0 ?? b.y0, y1 = o.y1 || 2.8; // a hole in a floor or ceiling: a0..a1 along x, b0..b1 along z
        holes.push(s[0] === 'z' ? { x0: o.a0, x1: o.a1, y0, y1, z0: f - D, z1: f + D, ax: 'z' } : s[0] === 'x' ? { x0: f - D, x1: f + D, y0, y1, z0: o.a0, z1: o.a1, ax: 'x' } : { x0: o.a0, x1: o.a1, y0: f - D, y1: f + D, z0: o.b0, z1: o.b1, ax: 'y' }); } }
    ZG.holes = holes; link(); }
  function link() { for (const r of ZG.rooms) r.adj = []; for (const g of [...ZG.holes, ...ZG.gates]) { if (g.on === false) continue; const t = ZG.rooms.filter(r => g.x0 < r.x1 && g.x1 > r.x0 && g.y0 < r.y1 && g.y1 > r.y0 && g.z0 < r.z1 && g.z1 > r.z0); for (const a of t) for (const b of t) if (a !== b) a.adj.push([b, g]); }
    for (const a of ZG.rooms) for (const b of ZG.rooms) if (a !== b && !a.adj.some(q => q[0] === b)) { const x0 = Math.max(a.x0, b.x0), x1 = Math.min(a.x1, b.x1), y0 = Math.max(a.y0, b.y0), y1 = Math.min(a.y1, b.y1), z0 = Math.max(a.z0, b.z0), z1 = Math.min(a.z1, b.z1); if (x1 - x0 > 1.2 && y1 - y0 > 1.2 && z1 - z0 > 1.2) a.adj.push([b, { x0, x1, y0, y1, z0, z1, ax: '', on: true }]); } }
  ZG.gate = g => { const n = { ax: g.x1 - g.x0 < g.z1 - g.z0 ? (g.x1 - g.x0 < g.y1 - g.y0 ? 'x' : 'y') : (g.z1 - g.z0 < g.y1 - g.y0 ? 'z' : 'y'), on: true, ...g }; ZG.gates.push(n); roomN = -1; return n; };
  // something in the air. A box or a ball; .on = false takes it away; .move(x,y,z) shifts it (its speed is passed on to whoever's touching it)
  ZG.solid = s => { const h = s.sphere ? { s: true, x: s.sphere[0], y: s.sphere[1], z: s.sphere[2], r: s.sphere[3] } : { s: false, x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1, z0: s.z0, z1: s.z1 }; h.on = true; h.soft = !!s.soft;
    h.move = (x, y, z) => { if (h.s) { h.x = x; h.y = y; h.z = z; } else { const a = (h.x1 - h.x0) / 2, b = (h.y1 - h.y0) / 2, c = (h.z1 - h.z0) / 2; h.x0 = x - a; h.x1 = x + a; h.y0 = y - b; h.y1 = y + b; h.z0 = z - c; h.z1 = z + c; } }; ZG.solids.push(h); return h; };
  // something that floats about: the same, going wherever the mesh goes. r: how big a ball it's near enough to
  let folk = false; const riders = []; ZG.float = (mesh, r) => { const h = ZG.solid({ sphere: [0, 0, 0, r] }); h.mesh = mesh; riders.push(h); ride(h); return h; };
  const ride = h => { let on = true; for (let o = h.mesh; o && on; o = o.parent) on = o.visible || !!o.userData.own; h.on = on; const e = h.mesh.matrixWorld.elements; h.x = e[12]; h.y = e[13]; h.z = e[14]; };
  // a room without walls on these sides ('x0','x1','y0','y1','z0','z1'; all of them if none are given): the edge is the end of her line
  ZG.open = (room, sides) => { const r = typeof room === 'string' ? ROOMS[room] : room; r.zgOpen = new Set(sides || ['x0', 'x1', 'y0', 'y1', 'z0', 'z1']); roomN = -1; return r; };
  const cl = (v, a, b) => (a > b ? (a + b) / 2 : v < a ? a : v > b ? b : v);
  const SF = { soft: false };
  // push p out of whatever it's in; n gets the way out. True if it touched anything (SF.soft: only the end of the line)
  function fix(p, r, n) { let hit = false, bx = 0, by = 0, bz = 0, bd = 1e9, br = null; n.set(0, 0, 0); SF.soft = false;
    for (const L of [ZG.rooms, ZG.holes, ZG.gates]) { for (const b of L) { if (b.on === false) continue; const g = b.ax, x = cl(p.x, b.x0 + (g === 'x' ? 0 : r), b.x1 - (g === 'x' ? 0 : r)), y = cl(p.y, b.y0 + (g === 'y' ? 0 : r), b.y1 - (g === 'y' ? 0 : r)), z = cl(p.z, b.z0 + (g === 'z' ? 0 : r), b.z1 - (g === 'z' ? 0 : r));
        const d = (x - p.x) ** 2 + (y - p.y) ** 2 + (z - p.z) ** 2; if (d < bd) { bd = d; bx = x; by = y; bz = z; br = b; if (d < 1e-10) break; } } if (bd < 1e-10) break; }
    if (br && bd >= 1e-10) { _c.set(bx - p.x, by - p.y, bz - p.z); const O = br.open; p.set(bx, by, bz); const ax = Math.abs(_c.x) > Math.abs(_c.y) ? (Math.abs(_c.x) > Math.abs(_c.z) ? 'x' : 'z') : Math.abs(_c.y) > Math.abs(_c.z) ? 'y' : 'z'; if (O && O.has(ax + (_c[ax] > 0 ? 0 : 1))) SF.soft = true; n.add(_c.normalize()); hit = true; }
    const ball = (x, y, z, R) => { const dx = p.x - x, dy = p.y - y, dz = p.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R) return; const d = Math.sqrt(d2) || 1e-3; _c.set(dx / d, dy / d, dz / d); p.addScaledVector(_c, R - d); n.add(_c); hit = true; SF.soft = false; };
    const boxy = (x0, x1, y0, y1, z0, z1) => { if (p.x < x0 - r || p.x > x1 + r || p.y < y0 - r || p.y > y1 + r || p.z < z0 - r || p.z > z1 + r) return; const x = cl(p.x, x0, x1), y = cl(p.y, y0, y1), z = cl(p.z, z0, z1);
      if (x !== p.x || y !== p.y || z !== p.z) { ball(x, y, z, r); return; } // outside it: rounded edges
      const e = [[p.x - x0, -1, 0, 0], [x1 - p.x, 1, 0, 0], [p.y - y0, 0, -1, 0], [y1 - p.y, 0, 1, 0], [p.z - z0, 0, 0, -1], [z1 - p.z, 0, 0, 1]].reduce((a, b) => (b[0] < a[0] ? b : a)); _c.set(e[1], e[2], e[3]); p.addScaledVector(_c, e[0] + r); n.add(_c); hit = true; SF.soft = false; };
    for (const s of ZG.solids) { if (!s.on) continue; if (s.s) ball(s.x, s.y, s.z, s.r + r); else boxy(s.x0, s.x1, s.y0, s.y1, s.z0, s.z1); }
    for (const b of blockers) if (b.on !== false && b.y1) boxy(b.x0, b.x1, b.y0 || 0, b.y1, b.z0, b.z1);
    if (hit && n.lengthSq() > 1e-8) n.normalize(); return hit; }
  // is there room for a ball of radius r here?
  ZG.free = (x, y, z, r = .3) => { let ok = false; for (const L of [ZG.rooms, ZG.holes, ZG.gates]) { for (const b of L) { if (b.on === false) continue; const g = b.ax, rx = g === 'x' ? 0 : r, ry = g === 'y' ? 0 : r, rz = g === 'z' ? 0 : r; if (x >= b.x0 + rx && x <= b.x1 - rx && y >= b.y0 + ry && y <= b.y1 - ry && z >= b.z0 + rz && z <= b.z1 - rz) { ok = true; break; } } if (ok) break; }
    if (!ok) return false; for (const s of ZG.solids) { if (!s.on) continue; if (s.s) { if ((x - s.x) ** 2 + (y - s.y) ** 2 + (z - s.z) ** 2 < (s.r + r) ** 2) return false; } else if (x > s.x0 - r && x < s.x1 + r && y > s.y0 - r && y < s.y1 + r && z > s.z0 - r && z < s.z1 + r) return false; }
    for (const b of blockers) if (b.on !== false && b.y1 && x > b.x0 - r && x < b.x1 + r && y > (b.y0 || 0) - r && y < b.y1 + r && z > b.z0 - r && z < b.z1 + r) return false; return true; };
  // how far along from a toward b is clear (1: all of it)
  ZG.clear = (a, b, r = .12, st = .45) => { const d = a.distanceTo(b), n = Math.max(1, Math.ceil(d / st)); for (let i = 1; i <= n; i++) { const t = i / n; if (!ZG.free(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t), r)) return (i - 1) / n; } return 1; };
  // the nearest thing to put her feet on within R of p: { d, n } or null (open sides don't count: there's nothing there)
  const DIRS = [['x0', 1, 0, 0], ['x1', -1, 0, 0], ['y0', 0, 1, 0], ['y1', 0, -1, 0], ['z0', 0, 0, 1], ['z1', 0, 0, -1]];
  ZG.near = (p, R) => { let best = null, bd = R;
    for (const b of ZG.rooms) { if (p.x < b.x0 || p.x > b.x1 || p.y < b.y0 || p.y > b.y1 || p.z < b.z0 || p.z > b.z1) continue; for (const [s, x, y, z] of DIRS) { const d = Math.abs(p[s[0]] - b[s]); if (d < bd && !(b.open && b.open.has(s)) && !ZG.free(p.x - x * (d + .3), p.y - y * (d + .3), p.z - z * (d + .3), .02)) { bd = d; best = V(x, y, z); } } }
    for (const s of ZG.solids) { if (!s.on || s.soft) continue; if (s.s) { const d = Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z); if (d - s.r < bd) { bd = Math.max(0, d - s.r); best = V(p.x - s.x, p.y - s.y, p.z - s.z).multiplyScalar(1 / (d || 1)); } } else { const x = cl(p.x, s.x0, s.x1), y = cl(p.y, s.y0, s.y1), z = cl(p.z, s.z0, s.z1), d = Math.hypot(p.x - x, p.y - y, p.z - z); if (d < bd && d > 1e-3) { bd = d; best = V(p.x - x, p.y - y, p.z - z).multiplyScalar(1 / d); } } }
    return best ? { d: bd, n: best } : null; };
  const inRoom = p => ZG.rooms.find(b => p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1 && p.z >= b.z0 && p.z <= b.z1) || null;
  // where to head next to get from a to b: b itself if they share a room, else the middle of the next way through
  ZG.route = (a, b, o) => { const A = inRoom(a), B = inRoom(b); o.copy(b); if (!A || !B || A === B) return o; const from = new Map([[A, null]]), L = [A]; while (L.length && !from.has(B)) { const r = L.shift(); for (const [t, g] of r.adj) if (!from.has(t)) { from.set(t, [r, g]); L.push(t); } }
    if (!from.has(B)) return o; let r = B, g = null, t = B; while (from.get(r)) { g = from.get(r)[1]; t = r; r = from.get(r)[0]; } const c = (k, m) => clamp(b[k], g[k + 0] + m, g[k + 1] - m), big = (k, m) => (g[k + 1] - g[k + 0] > m * 2 ? c(k, m) : (g[k + 0] + g[k + 1]) / 2);
    o.set(big('x', 1.1), big('y', 1.1), big('z', 1.1)); if (g.ax) { const k = g.ax, m = (g[k + 0] + g[k + 1]) / 2, far = Math.sign((t[k + 0] + t[k + 1]) / 2 - m) || 1; o[k] = Math.hypot(...['x', 'y', 'z'].filter(q => q !== k).map(q => a[q] - o[q])) < Math.min(...['x', 'y', 'z'].filter(q => q !== k).map(q => (g[q + 1] - g[q + 0]) / 2)) ? m + far * 2.2 : m - far * .9; } return o; };
  // ragdolls up here bump into the same things (10)
  const _rp = V(), _rn = V(); ZG.rd = q => { _rp.copy(q.p); if (fix(_rp, q.r, _rn) && !SF.soft) { const vx = q.p.x - q.o.x, vy_ = q.p.y - q.o.y, vz = q.p.z - q.o.z, k = vx * _rn.x + vy_ * _rn.y + vz * _rn.z; q.p.copy(_rp); if (k < 0) { q.o.set(q.p.x - (vx - _rn.x * k * 1.35) * .92, q.p.y - (vy_ - _rn.y * k * 1.35) * .92, q.p.z - (vz - _rn.z * k * 1.35) * .92); } else q.o.set(q.p.x - vx, q.p.y - vy_, q.p.z - vz); } };

  // ================================================================ jets: every puff in the air is one draw
  const JN = 220, J = { i: 0, L: Array.from({ length: JN }, () => ({ t: 1, l: 1, p: V(), v: V(), s: 0, g: 0 })) }, jp = new Float32Array(JN * 3), jc = new Float32Array(JN * 4), js = new Float32Array(JN * 2), jg = new THREE.BufferGeometry();
  jg.setAttribute('position', new THREE.BufferAttribute(jp, 3)); jg.setAttribute('jc', new THREE.BufferAttribute(jc, 4)); jg.setAttribute('js', new THREE.BufferAttribute(js, 2)); jg.boundingSphere = new THREE.Sphere(V(), 1e6);
  const jm = new THREE.ShaderMaterial({ uniforms: { h: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 jc; attribute vec2 js; uniform float h; varying vec4 c; varying float g; void main(){ c = jc; g = js.y; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = c.a > 0. ? min(h * js.x / max(.3, -m.z), 180.) : 0.; }',
    fragmentShader: 'varying vec4 c; varying float g; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = c.a * pow(max(0., 1. - d), 1.6); if (a < .004) discard; gl_FragColor = vec4(c.rgb * a, a * (1. - g)); }' });
  const jetM = ZG.jets = new THREE.Points(jg, jm); jetM.visible = false; jetM.renderOrder = 6; scene.add(jetM);
  // k: 0 cold gas, 1 a hot flare
  function puffAt(x, y, z, vx, vy_, vz, size, life, k = 0, warm = 0) { const o = J.L[J.i], i = J.i; J.i = (J.i + 1) % JN; o.t = 0; o.l = life * rnd(.75, 1.2); o.p.set(x, y, z); o.v.set(vx + rnd(-.5, .5), vy_ + rnd(-.5, .5), vz + rnd(-.5, .5)); o.s = size * rnd(.7, 1.2); o.g = k; if (warm) { jc[i * 4] = 2.6; jc[i * 4 + 1] = 1.05; jc[i * 4 + 2] = .32; } else if (k) { jc[i * 4] = .75; jc[i * 4 + 1] = 1.25; jc[i * 4 + 2] = 2.1; } else { jc[i * 4] = .84; jc[i * 4 + 1] = .9; jc[i * 4 + 2] = .97; } }
  function jetTick(dt) { let any = false; for (let i = 0; i < JN; i++) { const o = J.L[i]; if (o.t >= 1) { if (jc[i * 4 + 3] !== 0) { jc[i * 4 + 3] = 0; any = true; } continue; } any = true; o.t += dt / o.l; o.p.addScaledVector(o.v, dt); o.v.multiplyScalar(Math.exp(-3.2 * dt)); const u = Math.min(1, o.t); jp[i * 3] = o.p.x; jp[i * 3 + 1] = o.p.y; jp[i * 3 + 2] = o.p.z; js[i * 2] = o.s * (o.g ? 1 + u * .6 : .5 + u * 2.4); js[i * 2 + 1] = o.g; jc[i * 4 + 3] = o.g ? (1 - u) * .85 : Math.min(1, u * 9) * Math.pow(1 - u, 1.5) * .42; }
    if (any) { jg.attributes.position.needsUpdate = jg.attributes.jc.needsUpdate = jg.attributes.js.needsUpdate = true; } jm.uniforms.h.value = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360)); jetM.visible = any; }
  // gas out of a body: from the pack, and from the wrists and boots on the side it's leaving (a: the push it's getting; the gas goes the other way)
  function jetsFrom(h, c, vis, vel, a, dt, o) { const s = h.scale, L = a.length(); if (L < .5) return; o.jt = (o.jt || 0) - dt * clamp(L / 9, .5, 2.4); if (o.jt > 0) return; o.jt = .045; const hot = o.hot ? 1 : 0, sp = 3.2 + L * .12; _a.copy(a).multiplyScalar(-1 / L);
    _b.set(rnd(-.1, .1), .22, -.24).multiplyScalar(s).applyQuaternion(vis).add(c); puffAt(_b.x, _b.y, _b.z, vel.x + _a.x * sp, vel.y + _a.y * sp, vel.z + _a.z * sp, hot ? .3 : .17, hot ? .22 : .42, hot, o.warm);
    if (hot) puffAt(_b.x, _b.y, _b.z, vel.x + _a.x * sp * .7, vel.y + _a.y * sp * .7, vel.z + _a.z * sp * .7, .3, .6, 0);
    const P = h.parts, k = (o.jn = (o.jn || 0) + 1) % 4, J_ = [P.lAnkle, P.rWrist, P.rAnkle, P.lWrist][k]; if (J_) { J_.getWorldPosition(_b); puffAt(_b.x, _b.y, _b.z, vel.x + _a.x * 2.6, vel.y + _a.y * 2.6, vel.z + _a.z * 2.6, .1, .3, 0); } }
  ZG.puffAt = puffAt;

  // ================================================================ starting, and where she is
  const S = { aim: V(0, 0, 1), fly: V(), wish: V(), lean: 0, side: 0, twist: 0, burstA: 0, burstAx: V(1, 0, 0), move: '', mv: V(), catchT: 9, catchN: V(), perch: false, idleT: 0, lookT: 0, rollT: 9, rollV: 0, dT: 0, sT: 0, boost: false, spent: false, fuelT: 0, lvx: 0, lvz: 0, lvy: 0, lx: 0, lz: 0, ly: 0, inv: false, piv: V(), camQ: Q(), camP: V(), camK: 1, camIn: 0, fov0: 62, bankC: 0, side_: 1, off: 0, spinT: 0, tq: Q(), kn: V(), strain: 0, yawV: 0, pitchV: 0, hudT: 0, near: null, nearT: 0, room: null };
  ZG.S = S;
  ZG.pos = (o = V()) => o.set(player.x, (player.fy || 0) + 1, player.z);
  ZG.fwd = (o = V()) => o.set(0, 0, 1).applyQuaternion(ZG.q); ZG.up = (o = V()) => o.set(0, 1, 0).applyQuaternion(ZG.q);
  const put = c => { player.x = c.x; player.fy = c.y - 1; player.z = c.z; };
  const C = V(), LF = V(), LR = V(), LU = V(); // her middle; the view's forward, right and up
  const axes = () => { LF.set(0, 0, -1).applyQuaternion(ZG.look); LR.set(1, 0, 0).applyQuaternion(ZG.look); LU.set(0, 1, 0).applyQuaternion(ZG.look); };
  const setLook = (yaw, pitch) => { ZG.look.setFromAxisAngle(Y1, yaw).multiply(_q.setFromAxisAngle(X1, -pitch)); axes(); };
  const yawOut = () => { if (Math.abs(LF.y) < .985) { const y = Math.atan2(-LF.x, -LF.z); camYaw += angDiff(camYaw, y); } camPitch = Math.asin(clamp(-LF.y, -1, 1)); S.cy = camYaw; S.cp = camPitch; }; // the rest of the game reads the view as a yaw and a pitch
  const rings = []; // the light at her feet and the shadow disc belong to a floor
  function floorBits(h, on) { h.shadow.visible = on; for (const c of h.root.children) if (c.isMesh && c.geometry.type === 'RingGeometry' && c !== h.warn) c.visible = on; }
  ZG.start = () => { if (ZG.on) return; build(); ZG.on = true; const p = player; ZG.v.set(p.vx || 0, (p.fy || 0) < 1 ? .9 : 0, p.vz || 0); ZG.w.set(0, 0, 0); ZG.q.setFromAxisAngle(Y1, p.yaw); ZG.vis.copy(ZG.q); setLook(camYaw, 0); yawOut(); ZG.fuel = 1; p.vault = null; p.hold = null; p.state = 'idle'; p.st = 0;
    S.lx = p.x; S.ly = p.fy || 0; S.lz = p.z; S.lvx = p.vx = ZG.v.x; S.lvz = p.vz = ZG.v.z; S.lvy = p.fvy = ZG.v.y; S.camIn = 0; S.camP.copy(camera.position); S.camQ.copy(camera.quaternion); ZG.pos(S.piv); S.t0 = G.t; p.h.tilt.rotation.set(0, 0, 0); p.h.tilt.position.set(0, 0, 0); p.h.hips.rotation.order = 'XYZ'; floorBits(p.h, false);
    if (!ZG.solids.length && XS.cutters) for (const c of XS.cutters) { c.updateMatrixWorld(true); for (const [x, y, z, r] of [[0, 0, 2.6, 1.7], [0, 0, 0, 1.9], [0, 0, -2.8, 1.9], [2.4, .1, -2.4, 1.1], [-2.4, .1, -2.4, 1.1]]) { const w = c.localToWorld(V(x, y, z)); ZG.solid({ sphere: [w.x, w.y, w.z, r] }); } } // the cutters, until the level says otherwise
    if (!folk && XS.cargo) for (const c of XS.cargo) { c.m.geometry.computeBoundingSphere(); const r = clamp(c.m.geometry.boundingSphere.radius * c.m.scale.x * .72, .35, 1.4), o = c.m.position, h0 = o.clone(); for (let i = 0; i < 60 && !ZG.free(o.x, o.y, o.z, r + .2); i++) o.set(h0.x + Math.cos(i * 2.4) * i * .12, h0.y + Math.sin(i * 1.7) * i * .08, h0.z + Math.sin(i * 2.4) * i * .12); // not through a cutter or a rib
      c.y0 = o.y; c.m.updateWorldMatrix(true, false); const h = ZG.float(c.m, r); h.cargo = c; h.v = V(); } // the cargo that got loose, whatever else is up here
    if (!folk) { folk = true; for (const h of [...(XS.floaters || []).map(f => f.h), XS.broker, XS.trooper]) if (h && h.hips) ZG.float(h.hips, .4); } // and whoever's at work: she goes round them
    teach.on = true; padLabels(PAD_ON); };
  ZG.help = ['Keys, up here: WASD fly where you look · drag mouse to turn · R and V straight up and down · Z and C roll · X stop · Shift burst · J strike, hold for heavy · K shove, hold to grab and swing · Space tumble, or kick off a wall · E use · Esc pause',
    'Controller, up here: left stick flies where you look · right stick turns · d-pad rolls, and goes up and down · LT stop · LB burst · X strike, hold for heavy · Y shove, hold to grab and swing · B tumble, or kick off a wall · A use · RB skips a line · Start pause'];
  ZG.stop = () => { if (!ZG.on) return; ZG.on = false; const h = player.h; h.root.rotation.set(0, player.yaw, 0); floorBits(h, true); jetM.visible = false; if (S.fov) { camera.fov = S.fov0; camera.updateProjectionMatrix(); S.fov = 0; } player.fy = 0; };

  // ================================================================ the controls
  // the look controls turn the view (called by input and controller; radians). Near upright the turn goes round the room's own up, so a
  // horizon stays a horizon; rolled over or past the vertical it goes round hers, so nothing flips and there's no pole
  ZG.turnBy = (yaw, pitch, held) => { axes(); const k = sm(.35, .8, Math.abs(LU.y)) * (1 - sm(.12, .45, Math.abs(LR.y))); _a.copy(LU).lerp(_b.set(0, Math.sign(LU.y) || 1, 0), k).normalize();
    ZG.look.premultiply(_q.setFromAxisAngle(_a, yaw)).multiply(_q.setFromAxisAngle(X1, pitch)).normalize(); if (Math.abs(yaw) + Math.abs(pitch) > .002) { lastLook = G.t; S.lookT = 0; } S.yawV += yaw; S.pitchV += pitch; axes(); yawOut(); };
  ZG.lookBy = (dx, dy) => ZG.turnBy(-dx * .0056 * SET.sens, -(SET.invertY ? -dy : dy) * .0048 * SET.sens);
  const down = (i, ...k) => k.some(c => keys[c]) || !!(TOUCH.btns[i] && TOUCH.btns[i].id !== null);
  function controls(dt) { const g = G.input && G.phase === 'play' && !G.choosing, K = keys, P = ZG.pad, I = S.I || (S.I = {}); let ix = 0, iy = 0;
    if (g) { ix = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + stick.x; iy = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + stick.y; }
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } I.x = ix; I.y = iy; I.m = Math.min(1, l);
    I.up = g ? clamp((K.KeyR ? 1 : 0) - (K.KeyV ? 1 : 0) + P.up, -1, 1) : 0; if (TOUCH.btns[2] && TOUCH.btns[2].id === null) ZG.touchRoll = 0;
    I.roll = g ? clamp((K.KeyC ? 1 : 0) - (K.KeyZ ? 1 : 0) + P.roll + ZG.touchRoll, -1, 1) : 0;
    const dHeld = down(2, 'Space') || P.dodge; S.dP = S.dT; S.dT = g && dHeld ? S.dT + dt : 0; // a tap of DODGE tumbles or kicks off; held, it stops her. With nobody close it waits to see which you meant
    if (pressed.has('dodge') && dHeld && !foe(9)) { pressed.delete('dodge'); S.pend = true; } if (S.pend && (!dHeld || !g)) { S.pend = false; if (g && S.dP < .24 && !ZG.touchRoll) pressed.add('dodge'); } I.brake = g && (K.KeyX || P.brake || S.dT > .3 && !ZG.touchRoll); I.shove = g && (down(1, 'KeyK', 'KeyQ') || P.shove); I.sprint = g && G.sprintHeld; return I; }

  // ---- first time up here: one thing at a time, each at the moment it's any use
  const teach = { on: false, i: 0, t: 0, L: [
    ['fly', () => S.I && S.I.m > .4, () => (GP_ON() ? 'Left stick flies · right stick turns her · she goes where you look' : COARSE ? 'Stick flies · drag to turn · she goes where you look, up and down too' : 'WASD flies · drag the mouse to turn · she goes where you look'), 7],
    ['boost', () => S.boost, () => (GP_ON() ? 'LB lights the jets · LT stops you' : COARSE ? 'SPRINT lights the jets · hold DODGE to stop' : 'Shift lights the jets · X stops you · R and V go straight up and down'), 6],
    ['kick', () => ZG.seen.kick, () => (GP_ON() ? 'By a wall, B kicks off it · in the open it tumbles' : COARSE ? 'By a wall, DODGE kicks off it · in the open it tumbles' : 'By a wall, Space kicks off it · in the open it tumbles'), 6],
    ['roll', () => ZG.seen.rolled, () => (GP_ON() ? 'D-pad left and right roll · or hold RT with the right stick' : COARSE ? 'Hold DODGE and slide your thumb sideways to roll' : 'Z and C roll you over · nobody up here minds which way up you are'), 6],
    ['grab', () => ZG.seen.grab, () => `Hold ${KEY.sh} to grab somebody and swing · let go to throw`, 6, () => foe(4)],
  ] };
  function teachTick(dt) { if (!teach.on || G.cut || G.choosing || !G.input) return; teach.t += dt; if (teach.t < (teach.n ? 1.5 : 2.5)) return; for (const s of teach.L) { if (s.done) continue; if (s[1]()) { s.done = true; teach.t = 0; teach.n = 1; if (s.up) { hintTimer = Math.min(hintTimer, .4); } return; } if (s[4] && !s[4]()) continue; if (hintTimer > 0 || s.up && G.t - s.at < 24) return; if (s.n >= 2) { s.done = true; continue; } s.up = true; s.at = G.t; s.n = (s.n || 0) + 1; hint(s[2](), s[3]); return; } }

  // ================================================================ who she's dealing with
  ZG.dist = e => Math.hypot(e.x - player.x, (e.y || 0) + vy(e) - (player.fy || 0) - 1, e.z - player.z);
  const foe = (R, f) => { let b = null, bd = R; for (const e of enemies) { if (!live(e) || f && !f(e)) continue; const d = ZG.dist(e); if (d < bd) { bd = d; b = e; } } return b; };
  const fighting = () => S.foeN > 0;
  // her next blow goes to whoever's near and in front; where the stick points counts for more than where she faces
  ZG.target = (R = 4.6) => { let t = null, bs = 1e9; const w = S.wish.lengthSq() > .1 ? S.wish : LF; for (const e of enemies) { if (!live(e)) continue; cen(e, _a).sub(C); const d = _a.length(); if (d > R + (vy(e) - 1) || d < .01) continue; const al = _a.dot(w) / d / (w === LF ? 1 : S.wish.length()); let s = d - al * 1.9; if (al < -.3) s += 2.5; if (e === S.tgt) s -= .6; if (s < bs) { bs = s; t = e; } } return t; };

  // ================================================================ one frame of her
  // how a blow is thrown with nothing to stand on: ACTIONS keeps the damage and the names (16), this says when it lands, how far it carries and what it does to them both
  const ZA = { jab: { dur: .32, hit: .11, push: 2.6, rec: 1, reach: 1.7, spin: 1.2 }, cross: { dur: .4, hit: .15, push: 4.4, rec: 1.6, reach: 1.75, spin: 2.6 }, knee: { dur: .62, hit: .27, push: 9.5, rec: 3.4, reach: 1.9, spin: 5.5 }, heavy: { dur: .66, hit: .24, push: 15, rec: 6, reach: 2.15, spin: 6 }, flykick: { dur: .62, hit: 0, push: 15, rec: 2, reach: 1.8, spin: 7 }, takedown: { dur: .6, hit: .26, push: 11, rec: 4, reach: 2, spin: 8 }, counter: { dur: .5, hit: .13, push: 9, rec: 3, reach: 2.6, spin: 9 }, shove: { dur: .46, hit: .14, push: 12, rec: 7, reach: 2.1, spin: 4 }, throw: { dur: .4, hit: .1, push: 0, rec: 0, reach: 3, spin: 7 } };
  { const D = { jab: 9, cross: 11, knee: 20, heavy: 30, flykick: 18, takedown: 45, counter: 16, shove: 6, throw: 8 }; for (const k in ZA) if (!ACTIONS[k]) ACTIONS[k] = { dur: ZA[k].dur, hit: ZA[k].hit, dmg: D[k], reach: ZA[k].reach, push: ZA[k].push, up: 0 }; } // whatever the list on the ground is called these days (16), she has these up here
  ZG.acts = ZA;
  function begin_(name, t) { const p = player; p.state = name; p.st = 0; p.dur = ZA[name].dur; p.hitDone = false; p.landed = false; p.hold = null; p.lunge = 0; S.tgt = t || null; S.miss = false; SFX.swing(); const T = S.aim || (S.aim = V()); if (t) cen(t, T).sub(C).normalize(); else T.copy(S.wish.lengthSq() > .1 ? S.wish : LF).normalize(); }
  // give somebody a blow along dir. The thruster frames are plated in front: from there most of it goes into the plate
  ZG.hit = (e, dmg, dir, push, from, spin = 2) => { const z = e.zg || {}, sc = e.T.scale || 1; let k = 1; if (z.plate) { _a.set(0, 0, 1).applyQuaternion(z.q); _b.set(0, 1, 0).applyQuaternion(z.q); const f = dir.dot(_a), u = dir.dot(_b); k = f < -.35 && e.state !== 'stagger' && !(z.openT > G.t) && !(e.open > G.t) ? .45 : f > .25 || u < -.55 ? 1.6 : 1; if (k < 1) { SFX.clang(); spark(e.x, e.y + 1.1 * sc, e.z, 0xffe0a0, 8, 4); if (!ZG.seen.plate) { ZG.seen.plate = 1; hint('Plated in front · get behind it or above it, or wait for it to swing', 5); } } }
    const was = e.alive; damageEnemy(e, Math.round(dmg * k), dir.x * push, dir.z * push, dir.y * push, from); if (z.w) { _a.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).cross(dir).normalize(); z.w.addScaledVector(_a, spin * (e.T.poise ? .3 : 1)); }
    if (z.line) lineOff(); if (was && !e.alive) { tumble(e.h, _a.multiplyScalar(spin * .6 + 1.5)); if (e.T.poise && z.role === 'boss') say_('zg-boss-down'); } return k; };
  // a body that's beaten keeps turning
  function tumble(h, w) { const R = h.rd && h.rd.on && h.rd.R; if (!R) return; const c = R.pel.p; for (const q of h.rd.list) { _d.subVectors(q.p, c); _e.crossVectors(w, _d); q.o.addScaledVector(_e, -1 / 120); } }
  ZG.tumble = tumble;
  function mods() { const p = player; return (p.armedT > 0 ? 1.45 : 1) * (p.hp < 30 && skillHas('nothing') ? 1.25 : 1) * (G.t < (p.openT || 0) ? 1.5 : 1); }
  function land(name) { const p = player, A = ZA[name], t = S.tgt, D = (ACTIONS[name] || {}).dmg || 10; let any = false;
    const go = (e, dir, k = 1) => { any = true; const sp = Math.max(0, ZG.v.dot(dir)); ZG.hit(e, (D + sp * (name === 'flykick' ? 1 : .7)) * mods() * k, dir, A.push + sp * .55, ({ flykick: 'heavy' })[name] || name, A.spin); };
    if (name === 'throw') return; if (name === 'shove') { for (const e of enemies) { if (!live(e)) continue; cen(e, _p).sub(C); const d = _p.length(); if (d > A.reach + (vy(e) - 1) || _p.dot(S.aim) < .3 * d) continue; go(e, _p.clone().normalize()); e.thrown = true; } }
    else if (t && live(t)) { cen(t, _p).sub(C); const d = _p.length(); if (d < A.reach + (vy(t) - 1) * 1.4 + .35) { const dir = d > .05 ? _p.clone().multiplyScalar(1 / d) : S.aim.clone(); go(t, dir); if (name === 'counter' && t.alive) { t.state = 'stagger'; t.st = -.6; p.openT = G.t + 1.4; } if (name !== 'jab' && !t.T.poise && t.alive) t.thrown = true; } }
    if (name === 'knee' || name === 'heavy' || name === 'flykick') for (const e of enemies) { if (!live(e) || e === t) continue; cen(e, _p).sub(C); const d = _p.length(); if (d < A.reach && _p.dot(S.aim) > .5 * d) go(e, _p.clone().normalize(), .6); } // the big ones go through whoever's beside him too
    if (any) { ZG.v.addScaledVector(S.aim, -ZG.v.dot(S.aim) * (name === 'flykick' ? .9 : .6)).addScaledVector(S.aim, -A.rec); shake(name === 'jab' ? .08 : name === 'cross' ? .13 : .26); if (name === 'flykick' || name === 'heavy') hitstop(.12); } else { SFX.whiff(name === 'heavy' || name === 'knee'); }
    p.landed = any; }

  ZG.player = dt => { const p = player, T = ZGT; p.st += dt; p.inv = Math.max(0, p.inv - dt); if (roomN !== Object.keys(ROOMS).length) build();
    // anything else in the game that shoved or moved her since last frame
    if (Math.abs(p.x - S.lx) + Math.abs(p.z - S.lz) > 2.5) { const E = G.enc && !G.enc.done ? G.enc.cp : G.checkpoint; if (E && E.y !== undefined && Math.abs(E.x - p.x) + Math.abs(E.z - p.z) < .1) p.fy = E.y; ZG.v.set(0, 0, 0); ZG.w.set(0, 0, 0); S.move = ''; S.perch = false; lineOff(); drop(); ZG.pos(S.piv); setLook(camYaw, 0); yawOut(); }
    else { ZG.v.x += (p.vx || 0) - S.lvx; ZG.v.z += (p.vz || 0) - S.lvz; ZG.v.y += (p.fvy || 0) - S.lvy; }
    if (S.cy !== camYaw || S.cp !== camPitch) { setLook(camYaw, camPitch); yawOut(); }
    ZG.pos(C); axes(); S.foeN = 0; for (const e of enemies) if (live(e) && ZG.dist(e) < 26) S.foeN++;
    if (p.state === 'down') { pressed.clear(); const R = p.h.rd && p.h.rd.on && p.h.rd.R; if (R) S.piv.lerp(R.pel.p, 1 - Math.exp(-4 * dt)); keepV(p); return; }
    if (p.state === 'ragdoll') { const R = p.h.rd.R.pel; pressed.clear(); C.copy(R.p); ZG.v.subVectors(R.p, R.o).multiplyScalar(120).clampLength(0, 8); put(C); if (p.h.rd.t > 1.15) { rdEnd(p.h); fix(C, T.R, _n); put(C); p.state = 'getup'; p.st = 0; p.dur = .55; p.inv = 1; S.burstA = PI * 2; S.move = 'recover'; if (!G.getupQuip) { G.getupQuip = true; say('Up. Up. Ow. Up.'); } } keepV(p); playerLight.position.copy(C); return; }
    const I = controls(dt), fight = fighting(), busy = !!ACTIONS[p.state] || ['getup', 'dodge', 'hit', 'use', 'zgrab'].includes(p.state);
    S.lookT += dt; S.rollT = Math.abs(I.roll) > .1 ? 0 : S.rollT + dt;
    // ---- roll: she leads it, the view comes after
    S.rollV = damp(S.rollV, I.roll * T.roll, I.roll ? (S.rollHold > .2 ? 4 : .6) : 3.2, dt); S.rollHold = I.roll ? (S.rollHold || 0) + dt : 0; if (I.roll) S.rollLast = Math.sign(I.roll); else if (S.rollWas > 0 && S.rollWas < .22 && !busy) { S.bar = 1; S.barD = S.rollLast; S.barT = 0; ZG.seen.rolled = 1; sfx('sp-jet', .5, 1.2); fire('roll'); once('roll', 'zg-first-roll'); } S.rollWas = S.rollHold; if (Math.abs(S.rollV) > .004) { ZG.look.multiply(_q.setFromAxisAngle(Z1, -S.rollV * dt)).normalize(); S.rollSum = (S.rollSum || 0) + Math.abs(S.rollV * dt); if (S.rollSum > 2.4) { ZG.seen.rolled = 1; } if (S.rollSum > PI * 2) { S.rollSum = 0; fire('roll'); once('spin', 'zg-spin'); } } else S.rollSum = 0;
    // one thumb is enough: held over sideways, the stick brings the view round with it
    if (!fight && Math.abs(I.x) > .3 && S.lookT > .35) { ZG.turnBy(-I.x * 1.15 * dt * sm(.3, .9, Math.abs(I.x)), 0); S.lookT = Math.max(S.lookT, 1); }
    // flat against the floor or the ceiling and still pushing at it: the view comes up along it
    S.stuckT = G.t - (S.wallT || -9) < .12 && I.m > .3 && S.lookT > .6 && Math.abs(LF.y) > .7 && ZG.v.length() < 2.5 ? (S.stuckT || 0) + dt : 0; if (S.stuckT > .5) ZG.look.multiply(_q.setFromAxisAngle(X1, -Math.sign(LF.y) * 1.3 * dt)).normalize();
    // ---- nothing pressed and nobody about: her head comes round to the room's idea of up, slowly, and stops the moment you touch anything
    const idle = I.m < .1 && !I.up && !I.roll; S.idleT = idle ? S.idleT + dt : 0; if (S.idleT > 22 && !fight) once('idle', 'zg-idle'); axes();
    if (!fight && S.lookT > 1.5 && S.rollT > 1.8 && (S.idleT > 1.4 || S.lookT > 3.5) && Math.abs(LF.y) < .95) { const er = Math.atan2(-LR.y, LU.y), sp = (idle ? .85 : .4) * sm(1.5, 3.2, S.lookT); if (Math.abs(er) > .01) ZG.look.multiply(_q.setFromAxisAngle(Z1, clamp(er * 1.6, -sp, sp) * dt)).normalize(); }
    if (!fight && S.idleT > 4 && S.lookT > 4 && Math.abs(LF.y) > .9) ZG.look.multiply(_q.setFromAxisAngle(X1, -Math.sign(LF.y) * .35 * dt)).normalize();
    // ---- in a fight the view finds whoever matters, unless you're looking for yourself
    S.threat = null; if (fight && !G.cut) { let bs = 1e9; for (const e of enemies) { if (!live(e)) continue; const d = ZG.dist(e), s = d - (e.state === 'windup' ? 5 : e.state === 'strike' ? 6 : e.state === 'aim' ? 2 : 0) - (e === S.tgt ? 1.5 : 0) - (e === S.threat0 ? 1 : 0); if (d < 22 && s < bs) { bs = s; S.threat = e; } } S.threat0 = S.threat;
      if (S.threat && S.lookT > 1 && !I.roll) { cen(S.threat, _p).sub(C); const d = _p.length(); _p.multiplyScalar(1 / (d || 1)); _q.copy(ZG.look).invert(); _p.applyQuaternion(_q); const ay = Math.atan2(-_p.x, -_p.z), ap = Math.asin(clamp(_p.y, -1, 1)), lim = d < 5 ? .2 : .42, r = 1 - Math.exp(-(d < 5 ? 3.4 : 2.3) * dt), over = (a, l) => Math.sign(a) * Math.max(0, Math.abs(a) - l); const L0 = S.lookT, k0 = lastLook, r0 = Math.atan2(-LR.y, LU.y); ZG.turnBy(clamp(over(ay, lim) * r, -2.4 * dt, 2.4 * dt), clamp(over(ap, lim * .7) * r, -2 * dt, 2 * dt)); axes(); if (Math.abs(LF.y) < .92) ZG.look.multiply(_q.setFromAxisAngle(Z1, angDiff(r0, Math.atan2(-LR.y, LU.y)))).normalize(); S.lookT = L0; lastLook = k0; S.yawV *= .5; } }
    axes(); yawOut();
    // ---- where she wants to go
    const W = S.wish.set(0, 0, 0).addScaledVector(LF, I.y).addScaledVector(LR, I.x).addScaledVector(LU, I.up * T.up); if (W.lengthSq() > 1) W.normalize();
    (S.raw || (S.raw = V())).copy(W); if (S.near && S.near.gate && W.lengthSq() > .1) { const k = W.dot(S.near.gate); if (k < 0) W.addScaledVector(S.near.gate, -k / S.near.gate.lengthSq()); W.addScaledVector(S.near.gate, .9).clampLength(0, 1); } // a small doorway draws her in
    const wantBoost = I.sprint && !S.spent; if (!I.sprint) S.spent = false;
    if (wantBoost && W.lengthSq() < .02 && !I.brake && !busy) W.copy(LF); // the burst on its own goes where she's looking
    if (G.t - (S.wallT || -9) < .12) { const k = W.dot(S.wallN); if (k < 0) W.addScaledVector(S.wallN, -k); } // no pushing on a wall
    // burning at somebody: it bends onto them
    const aimT = fight && W.lengthSq() > .1 && I.y > .2 ? ZG.target(15) : null; if (aimT && !S.line) { cen(aimT, _p).sub(C); const d = _p.length(); _p.multiplyScalar(1 / d); const al = _p.dot(W) / W.length(); if (al > .45 && d > 1.5) { const l = W.length(); W.multiplyScalar(1 / l).lerp(_p, T.assist * sm(.45, .75, al)).normalize().multiplyScalar(l); } }
    p.wishX = W.x; p.wishZ = W.z; p.wishM = Math.min(1, W.length());
    // ---- the burst
    const was = S.boost; S.boost = !!(wantBoost && ZG.fuel > .02 && W.lengthSq() > .02 && !I.brake && p.state !== 'zgrab'); if (S.boost) { ZG.fuel = Math.max(0, ZG.fuel - dt / T.fuel); S.fuelT = 0; if (!was) { ZG.v.addScaledVector(W, T.burst); shake(.12); buzz(18); for (let i = 0; i < 12; i++) { _a.copy(W).multiplyScalar(-rnd(3, 8)); puffAt(C.x, C.y, C.z, ZG.v.x + _a.x + rnd(-2, 2), ZG.v.y + _a.y + rnd(-2, 2), ZG.v.z + _a.z + rnd(-2, 2), .3, .6, i % 3 ? 0 : 1); } if (S.perch) kick(W, 13); }
      if (ZG.fuel < .25 && !S.low) { S.low = true; fire('lowFuel'); } if (ZG.fuel <= .02) { S.spent = true; S.boost = false; tone(180, .2, 'triangle', .04, -80); if (COARSE) { G.sprintHeld = false; $('bR').classList.remove('live'); } } }
    else { S.fuelT += dt; if (S.fuelT > T.wait) ZG.fuel = Math.min(1, ZG.fuel + dt / T.refill); if (ZG.fuel > .6) S.low = false; }
    p.sprinting = S.boost;
    actions(I, busy, dt); if (p.state === 'down') { keepV(p); return; }
    // ---- momentum
    const v0 = _d.copy(ZG.v).clone(), free = !ACTIONS[p.state] && !['dodge', 'hit', 'use', 'getup'].includes(p.state), wl = W.length(); const slow = (p.state === 'charging' ? .5 : 1) * (S.line && S.line.on ? .55 : 1) * (p.netT > G.t ? .5 : 1);
    if (I.brake && p.state !== 'dodge') { const l = ZG.v.length(); if (l > .02) ZG.v.multiplyScalar(Math.max(0, l - T.brake * dt) / l); }
    else if ((free || p.state === 'charging' || p.state === 'zgrab') && wl > .08) { const max = (S.boost ? T.boost : T.cruise) * slow * (p.state === 'zgrab' ? .5 : 1), acc = S.boost ? T.accBoost : T.acc; _a.copy(W).multiplyScalar(1 / wl); const along = ZG.v.dot(_a); _b.copy(ZG.v).addScaledVector(_a, -along); const l = _b.length(), side = Math.min(l, acc * .85 * dt); if (l > 1e-4) ZG.v.addScaledVector(_b, -side / l); const to = max * Math.min(1, wl); ZG.v.addScaledVector(_a, along < to ? Math.min(to - along, acc * dt) : -Math.min(along - to, T.over * dt)); }
    else if (free) { const at = useTarget(), t = fight && foe(3.2); ZG.v.multiplyScalar(Math.exp(-(at ? 2.6 : t ? 1.5 : S.line ? .3 : T.keep) * dt)); } // by something she can use, or someone in reach, small jets hold her there
    { const l = ZG.v.length(), m = Math.max(v0.length(), S.boost ? T.boost : T.cruise); if (free && wl > .08 && l > m) ZG.v.multiplyScalar(m / l); } // turning hard doesn't make her faster
    if (S.near && S.near.edge) ZG.v.addScaledVector(S.near.edge, 9 * dt);
    S.fly.subVectors(ZG.v, v0).multiplyScalar(1 / Math.max(dt, 1e-3)); // what the jets did, for the gas and the pose
    // ---- moving, and what's in the way
    const len = ZG.v.length() * dt, n = Math.max(1, Math.ceil(len / .22)); let hitN = null, hitV = 0; for (let i = 0; i < n; i++) { C.addScaledVector(ZG.v, dt / n); if (fix(C, T.R, _n)) { const k = ZG.v.dot(_n); if (SF.soft) { S.soft = true; if (k < 0) ZG.v.addScaledVector(_n, -k); continue; } if (k < 0) { if (-k > hitV) { hitV = -k; hitN = hitN || V(); hitN.copy(_n); } ZG.v.addScaledVector(_n, -k * (p.state === 'hit' ? 1.35 : 1)); } } }
    // her head and her boots don't go through the wall either
    if (S.move !== 'kick') for (const k of [.66, -.72]) { _p.set(0, k, 0).applyQuaternion(ZG.vis).add(C); _a.copy(_p); if (fix(_p, .2, _n)) { C.add(_p.sub(_a).multiplyScalar(1 - Math.exp(-16 * dt))); fix(C, T.R, _n); } }
    if (hitN) { (S.wallN || (S.wallN = V())).copy(hitN); S.wallT = G.t; }
    if (hitN && hitV > 1.2) wall(hitN, hitV, I);
    S.catchT += dt; if (S.perch) { if (W.dot(S.catchN) > .25 || wl > .3 && S.catchT > .35 || p.state !== 'idle' || S.boost) S.perch = false; else ZG.v.multiplyScalar(Math.exp(-12 * dt)); }
    for (const e of enemies) { if (!live(e) || e === S.held) continue; cen(e, _p); _a.subVectors(C, _p); const d = _a.length(), R = .45 + .42 * (e.T.scale || 1); if (d < R && d > .01) { _a.multiplyScalar(1 / d); C.addScaledVector(_a, (R - d) * .6); const k = ZG.v.dot(_a) - (e.vx * _a.x + (e.vy || 0) * _a.y + e.vz * _a.z); if (k < 0) ZG.v.addScaledVector(_a, -k * .7); } }
    put(C); nearTick(dt); p.speed = ZG.v.length();
    attitude(I, dt, fight); draw(dt); lineTick(dt); marks(dt); teachTick(dt); hud(dt);
    if (G.t - p.lastHurt > 5 && p.hp < 100) p.hp = Math.min(100, p.hp + 7 * dt); if (p.hp < 30 && !S.lowHp) { S.lowHp = true; say_('zg-low'); } else if (p.hp > 60) S.lowHp = false;
    voiceTick && voiceTick(); keepV(p); };
  function keepV(p) { S.lvx = p.vx = ZG.v.x; S.lvz = p.vz = ZG.v.z; S.lvy = p.fvy = ZG.v.y; S.lx = p.x; S.lz = p.z; S.ly = p.fy; }
  // what's close, looked up a few times a second: a surface to kick off, a doorway to be eased through, the end of the line
  function nearTick(dt) { S.nearT -= dt; if (S.nearT > 0) return; S.nearT = .1; const N = S.near = ZG.near(C, 2.4) || { d: 9, n: null }; N.gate = N.edge = null;
    for (const g of [...ZG.holes, ...ZG.gates]) { if (g.on === false || !g.ax) continue; const k = g.ax, m = (g[k + 0] + g[k + 1]) / 2, a = m - C[k]; if (Math.abs(a) > 4 || Math.sign(a) * (S.raw || S.wish)[k] < .3) continue; const o = ['x', 'y', 'z'].filter(q => q !== k); _a.set(0, 0, 0); let miss = 0, small = false; for (const q of o) { const w = (g[q + 1] - g[q + 0]) / 2, c = (g[q + 1] + g[q + 0]) / 2, off = c - C[q], out = Math.abs(off) - w * .45; if (w < 2) small = true; if (out > 0) { _a[q] = Math.sign(off) * Math.min(1, out); miss = Math.max(miss, Math.abs(off) - w); } } if ((small && miss < 1.8 || miss < 24 && G.t - (S.wallT || -9) < .3) && /* and pushing at a wall slides her along to the way through it */ _a.lengthSq() > .001) N.gate = _a.clone(); }
    const r = inRoom(C); if (r && r.open) for (const [s, x, y, z] of DIRS) if (r.open.has(s)) { const d = Math.abs(C[s[0]] - r[s]); if (d < 4.5 && !ZG.rooms.some(q => q !== r && ZG.free(C.x - x * (d + 1), C.y - y * (d + 1), C.z - z * (d + 1), .1))) { N.edge = (N.edge || V()).add(_a.set(x, y, z).multiplyScalar(1 - d / 4.5)); if (d < 2.5 && !(S.lineHint > G.t)) { S.lineHint = G.t + 20; hint('That\'s the end of your line', 2.5); } } } }
  // she's met something, at v metres a second
  function wall(n, v, I) { const p = player; fire('hitWall', v, n.clone()); if (v > ZGT.catchV && !['hit', 'getup'].includes(p.state)) { S.catchT = 0; S.catchN.copy(n); S.perch = p.state === 'idle'; S.catchV = v; S.move = S.move === 'burst' ? S.move : ''; SFX.clang(); shake(clamp(v * .018, .06, .25)); buzz(Math.min(30, v * 2)); _a.copy(C).addScaledVector(n, -.5); for (let i = 0; i < 4; i++) puffAt(_a.x, _a.y, _a.z, n.x * 1.5 + rnd(-2, 2), n.y * 1.5 + rnd(-2, 2), n.z * 1.5 + rnd(-2, 2), .16, .4); if (S.dive) { S.dive = 0; } }
    else if (v > 5 && p.state === 'hit') { SFX.clang(); shake(.3); debris(C.x, C.y, C.z, 4); if (S.thrown > G.t) { S.thrown = 0; hurtPlayer(Math.round(v), 0, 0); } } }
  // legs into it: whatever she's nearest is the floor
  function kick(dir, sp = ZGT.kick, nr = S.near) { const p = player, N = nr && nr.n ? nr.n : S.perch ? S.catchN : null; if (!N) return false; const D = S.mv.copy(dir).normalize(), k = D.dot(N); if (k < .3) D.addScaledVector(N, .45 - k).normalize(); S.kn.copy(N); S.kd = nr && nr.n ? nr.d : .72; S.kv = sp; S.move = 'kick'; S.kicked = false; S.perch = false; p.state = 'dodge'; p.st = 0; p.dur = .42; p.inv = .38; p.rolling = false; return true; }
  ZG.kick = kick;
  function burst(I) { const p = player, D = S.mv, st = Math.hypot(I.x, I.y) + Math.abs(I.up) > .15; if (st) D.copy(LF).multiplyScalar(I.y).addScaledVector(LR, I.x).addScaledVector(LU, I.up).normalize(); else D.copy(LF).multiplyScalar(-1); S.move = 'burst'; p.state = 'dodge'; p.st = 0; p.dur = ZGT.tumbleT; p.inv = skillHas('ghost') ? .5 : .36; p.rolling = true; SFX.swing(); sfx('sp-jet', .7);
    const k = Math.max(0, ZGT.tumble + 1 - Math.max(0, ZG.v.dot(D))); ZG.v.addScaledVector(D, Math.max(3.5, k)); if (ZG.v.length() > 14) ZG.v.setLength(14); // which way she goes over depends on which way she's going
    const x = D.dot(LR), f = D.dot(LF), u = D.dot(LU); if (Math.abs(x) > Math.abs(f) * .9 && Math.abs(x) > Math.abs(u)) S.burstAx.set(0, 0, x > 0 ? 1 : -1); else S.burstAx.set((Math.abs(f) >= Math.abs(u) ? f : -u) >= 0 ? 1 : -1, 0, 0);
    for (let i = 0; i < 7; i++) puffAt(C.x, C.y, C.z, ZG.v.x - D.x * rnd(5, 9), ZG.v.y - D.y * rnd(5, 9), ZG.v.z - D.z * rnd(5, 9), .22, .45); fire('roll'); once('roll', 'zg-first-roll'); }
  const ready_ = k => (ZG.seen[k] = 1);

  function actions(I, busy, dt) { const p = player;
    if (G.atkHeld && G.input) G.atkHoldT = (G.atkHoldT || 0) + dt; if (!G.atkHeld) G.atkHoldT = 0;
    if (G.atkHeld && G.atkHoldT > HOLD_HEAVY && G.input && (p.state === 'idle' || p.state === 'jab' && p.st > p.dur * .6) && !S.boost) { p.state = 'charging'; p.st = 0; p.buffer = false; if (!G.heavyHint) { G.heavyHint = true; hint('Charging · let go to swing', 2.5); } tone(220, .25, 'sawtooth', .03, 200); }
    if (p.state === 'charging') { p.h.visorMat.emissiveIntensity = .5 + Math.min(1, p.st / .5) * 3; if (!G.atkHeld) { p.h.visorMat.emissiveIntensity = .5; begin_(p.st >= HEAVY_READY ? 'heavy' : 'cross', ZG.target(p.st >= HEAVY_READY ? 6 : 4.6)); } }
    const dodgeNow = p.state !== 'dodge' && p.state !== 'zgrab' && (p.state !== 'hit' || p.st > .15);
    for (const a of ['atk', 'shove', 'dodge']) if (pressed.has(a) && busy && !(a === 'atk' && ['jab', 'cross'].includes(p.state)) && !(a === 'dodge' && dodgeNow)) { p.buf = a; p.bufT = G.t; }
    if (p.buf && !busy && G.t - p.bufT < BUF_T && !pressed.has('dodge')) { pressed.add(p.buf); p.buf = null; } else if (p.buf && G.t - p.bufT >= BUF_T) p.buf = null;
    if (G.input && G.phase === 'play') { const ut = useTarget(); $('bU').classList.toggle('live', !!ut);
      if (pressed.has('dodge') && dodgeNow) { const c = !busy && foe(3.4, e => e.state === 'windup' && !e.zg.dive && e.st > (e.zg.wd || e.T.windup) * .4);
        if (S.line && S.line.on) S.strain += .45; const dir = S.wish.lengthSq() > .05 ? S.wish : LF;
        if (c) { begin_('counter', c); p.inv = .5; } else if (!(S.near && S.near.n && S.near.d < ZGT.reach && kick(dir))) burst(I); }
      else if (pressed.has('use') && ut && !busy) doUse(ut);
      else if (pressed.has('shove') && !busy) { const t = ZG.target(3.1); if (t && (!t.T.poise || t.state === 'stagger')) grab(t); else begin_('shove', t); }
      else if (pressed.has('atk')) { if (!busy && (S.boost || ZG.v.length() > 8.5)) { const t = ZG.target(9); begin_('flykick', t); S.fk = false; }
        else if (!busy) { const t = ZG.target(); if (t && (t.open > G.t || t.state === 'stagger' && t.hp <= 16)) begin_('takedown', t); else { p.combo = G.t - p.comboT < .5 ? (p.combo + 1) % 3 : 0; begin_(['jab', 'cross', 'knee'][p.combo], t); } } else if (['jab', 'cross'].includes(p.state)) p.buffer = true; }
      // boosting straight into somebody is a kick whether you asked or not
      if (!busy && p.state === 'idle' && ZG.v.length() > 9) { const t = foe(2.6, e => { cen(e, _p).sub(C); return _p.dot(ZG.v) > .8 * _p.length() * ZG.v.length(); }); if (t) { begin_('flykick', t); } } }
    pressed.clear();
    // ---- the blow itself: she's carried onto him, it lands, and it pushes them both
    const A = ZA[p.state]; if (A && ACTIONS[p.state]) { const t = S.tgt, reach = A.reach - .4; if (t && live(t) && !p.hitDone) { cen(t, _p).sub(C); const d = _p.length(), gap = d - reach - (vy(t) - 1); S.aim.copy(_p).multiplyScalar(1 / (d || 1));
        if (p.state === 'flykick') { const sp = Math.max(10, ZG.v.length()); _a.copy(S.aim).multiplyScalar(sp); ZG.v.lerp(_a, 1 - Math.exp(-9 * dt)); }
        else { const left = Math.max(.03, A.hit - p.st); _a.copy(S.aim).multiplyScalar(clamp(gap / left, -2, 13)).add(_b.set(t.vx, t.vy || 0, t.vz).multiplyScalar(.8)).clampLength(0, 13); ZG.v.lerp(_a, 1 - Math.exp(-26 * dt)); } }
      if (!p.hitDone) { if (p.state === 'flykick') { const near = t && live(t) ? ZG.dist(t) < A.reach + (vy(t) - 1) : foe(1.8); if (near) { if (!t) S.tgt = near; p.hitDone = true; p.st = .3; land('flykick'); } } else if (p.st >= A.hit) { p.hitDone = true; land(p.state); } }
      if (p.buffer && ['jab', 'cross'].includes(p.state) && p.hitDone && p.landed && p.st >= Math.max(A.hit + .09, p.dur * .62)) chain(p); else if (p.st >= p.dur) { p.comboT = G.t; if (p.buffer && ['jab', 'cross'].includes(p.state)) chain(p); else { p.state = 'idle'; p.buffer = false; } } }
    else if (p.state === 'zgrab') swing(I, dt);
    else if (['dodge', 'hit', 'use', 'getup'].includes(p.state)) { if (p.state === 'dodge' && S.move === 'kick' && !S.kicked) { if (p.st < .11) ZG.v.copy(S.kn).multiplyScalar(-Math.max(0, S.kd - .74) / .11); /* boots down onto it first */ else ZG.v.multiplyScalar(Math.exp(-40 * dt)); if (p.st > .13) { S.kicked = true; ZG.v.copy(S.mv).multiplyScalar(S.kv); fire('kick', S.kn.clone()); ready_('kick'); once('kick1', 'zg-first-kick'); SFX.clang(); shake(.1); buzz(16); _a.copy(C).addScaledVector(S.kn, -.7); for (let i = 0; i < 6; i++) puffAt(_a.x, _a.y, _a.z, rnd(-2.5, 2.5), rnd(-2.5, 2.5), rnd(-2.5, 2.5), .2, .5); spark(_a.x, _a.y, _a.z, 0xffd090, 4, 2); } }
      if (p.st >= p.dur) { p.state = 'idle'; p.rolling = false; S.move = ''; } }
    if (p.state === 'idle') S.tgt = S.tgt && live(S.tgt) && ZG.dist(S.tgt) < 7 ? S.tgt : null; }
  function chain(p) { const was = p.state; p.buffer = false; p.comboT = G.t; p.combo = was === 'jab' ? 1 : 2; const t = S.tgt && live(S.tgt) && ZG.dist(S.tgt) < 6 ? S.tgt : ZG.target(); begin_(was === 'jab' ? 'cross' : 'knee', t); }

  // ---- grab, swing, let go. A tap throws him the way she's looking; held, the two of them go round and he leaves faster
  function grab(t) { const p = player; p.state = 'zgrab'; p.st = 0; p.dur = 9; S.held = t; S.swing = 0; S.hd = cen(t, V()).sub(C).normalize(); t.state = 'stagger'; t.st = -2; ready_('grab'); SFX.swing(); t.zg.held = true; }
  function drop() { if (S.held) { if (S.held.zg) S.held.zg.held = false; S.held = null; } if (player.state === 'zgrab') player.state = 'idle'; }
  function swing(I, dt) { const p = player, t = S.held; if (!t || !live(t)) { drop(); return; } t.state = 'stagger'; t.st = -1; const hold = I.shove && p.st < 2.6; const rate = hold && p.st > .24 ? Math.min(8.5, 3 + (p.st - .24) * 5) : 0; S.swing = damp(S.swing, rate, 8, dt);
    if (S.swing > .05) S.hd.applyAxisAngle(LU, S.swing * dt * (S.side_ > 0 ? 1 : -1)); else S.hd.lerp(LF, 1 - Math.exp(-14 * dt)).normalize(); p.inv = Math.max(p.inv, .1);
    // whoever's in the way of his boots
    if (S.swing > 4) for (const e of enemies) if (live(e) && e !== t && !(e.swT > G.t)) { cen(e, _p).sub(C); const d = _p.length(); if (d < 2.7 && _p.dot(S.hd) > .7 * d) { e.swT = G.t + .6; const dir = _p.clone().normalize(); ZG.hit(e, 16, dir, 9, 'body', 6); ZG.hit(t, 6, dir.clone().negate(), 0, 'body', 0); if (!live(t)) { drop(); return; } } }
    const D = 1.05 * (1 + vy(t)) / 2; _p.copy(C).addScaledVector(S.hd, D); fix(_p, .36, _n); const k = 1 - Math.exp(-24 * dt); _a.set(t.x, t.y + vy(t), t.z).lerp(_p, k); t.x = _a.x; t.y = _a.y - vy(t); t.z = _a.z; t.vx = ZG.v.x; t.vy = ZG.v.y; t.vz = ZG.v.z;
    const s = Math.min(1, S.swing / 8), aim = S.wish.lengthSq() > .1 && I.y < -.2 ? S.wish : LF; if (!hold && p.st > .2 && (S.swing < 1 || S.hd.dot(aim) > .55 || p.st > 4)) { const go = aim.clone().normalize(), f = foe(14, e => { if (e === t) return false; cen(e, _p).sub(C); return _p.dot(go) > .88 * _p.length(); }); if (f) cen(f, go).sub(C).normalize(); // a throw at somebody finds them
      S.aim.copy(go); S.held = null; t.zg.held = false; const sp = 14 + 7 * s; t.vx = t.vy = t.vz = 0; ZG.hit(t, 8 + 8 * s, go, sp / (t.T.poise ? .35 : 1), 'throw', 6 + 5 * s); t.thrown = true; if (t.alive) { t.state = 'stagger'; t.st = -.9; } ZG.v.addScaledVector(go, -4 - 2 * s); p.state = 'throw'; p.st = .1; p.dur = ZA.throw.dur; p.hitDone = true; fire('thrown', t); hitstop(.08); shake(.25); G.shoved = true;
      if (!G.throwQuip) { G.throwQuip = true; say('Momentum is just a promise somebody else has to keep.'); } else after(() => bark('throw', .35), 600); } }

  // ================================================================ her body: which way it points, and what the rest of it does about it
  const lw = V(), la = V(), lv = V(), inv = Q();
  function attitude(I, dt, fight) { const p = player, T = ZGT, st = p.state, t = S.tgt || (fight ? foe(6.5) : null), k = p.dur ? clamp(p.st / p.dur, 0, 1) : 0, act = !!ACTIONS[st] || st === 'charging' || st === 'zgrab'; let wn = T.turn, z = T.turnZ;
    // which way she faces: the view; or the one she's fighting; or, going sideways, half way round to it
    if (st === 'zgrab' && S.held) { face(S.hd, LU, S.tq); wn = 20; } else if (st === 'throw') { face(S.aim, LU, S.tq); wn = 18; }
    else if (ACTIONS[st]) { face(S.aim, LU, S.tq); wn = 22; z = 1; }
    else if (S.move === 'kick') { face(S.mv, Math.abs(S.mv.dot(LU)) > .8 ? _a.copy(LF).multiplyScalar(-Math.sign(S.mv.dot(LU))) : LU, S.tq); wn = 24; z = 1; }
    else if (S.catchT < .45 && ZG.v.length() < 6) { _b.copy(S.catchN).multiplyScalar(-1); face(_b, Math.abs(_b.dot(LU)) > .85 ? _a.copy(LF).multiplyScalar(_b.dot(LU) > 0 ? -1 : 1) : LU, S.tq); wn = 14; }
    else if (t && !S.boost && ZG.dist(t) < 6.5) { cen(t, _p).sub(C); face(_p, LU, S.tq); }
    else { S.tq.copy(ZG.look).multiply(_q.setFromAxisAngle(Y1, PI)); { const w = S.drK = (I.m < .1 && !I.up && !I.brake && !fight && S.lookT > 1 ? damp(S.drK || 0, 1, 1.2, dt) : damp(S.drK || 0, 0, 14, dt)); if (w > .01) { wn = lerp(wn, 3.2, w); z = lerp(z, .55, w); S.tq.multiply(_q.setFromAxisAngle(_a.set(Math.sin(G.t * .23), .8 * Math.cos(G.t * .17), Math.sin(G.t * .31 + 1)).normalize(), .34 * w)); } } // left alone she hangs loose: her body takes its time, and wanders
      if (I.m > .3 && I.y > -.25 && !fight) S.tq.multiply(_q.setFromAxisAngle(Y1, -I.x * .75)); }
    spring(ZG.q, ZG.w, S.tq, wn, z, st === 'hit' ? 3 : T.turnMax * (wn > 12 ? 2.4 : 1), dt); inv.copy(ZG.q).invert(); lw.copy(ZG.w).applyQuaternion(inv); la.lerp(_a.copy(S.fly).applyQuaternion(inv), 1 - Math.exp(-10 * dt)); lv.copy(ZG.v).applyQuaternion(inv);
    // she banks into a turn: with the view's turn, the stick, and the push she's getting
    S.yv = damp(S.yv || 0, S.yawV / Math.max(dt, 1e-3), 9, dt); S.pv = damp(S.pv || 0, S.pitchV / Math.max(dt, 1e-3), 9, dt); S.yawV = S.pitchV = 0; const sp = ZG.v.length(), bank = clamp(-(S.yv * .3 + -I.x * .55) - S.rollV * -.36, -1.1, 1.1) * T.bank * (act ? .2 : 1); S.side = damp(S.side, bank, 6.5, dt);
    // and lies out along her own speed: upright when she's still, flat out head first on the burst
    let L = 1.0 * sm(1.6, 7.2, lv.z) + .34 * sm(8, 12, lv.z) - .5 * sm(1.5, 6, -lv.z); if (t && ZG.dist(t) < 7 && !S.boost) L *= .4; if (I.brake) L = -.55 * sm(.3, 3, sp); if (act) L = ({ heavy: -1.5 * sm(.05, .3, k) * (1 - sm(.62, 1, k)), flykick: -1.12 * (1 - sm(.7, 1, k)), charging: .2 })[st] ?? .15; if (S.move === 'kick') L = 1.45; else if (S.catchT < .5) L = -.35; else if (S.perch) L = .25; if (st === 'use') L = .15; S.lean = damp(S.lean, L, S.move === 'kick' || act ? 20 : 5.5, dt);
    S.twist = st === 'cross' ? .75 * Math.sin(PI * sm(0, .9, k)) : st === 'jab' ? -.3 * Math.sin(PI * sm(0, .9, k)) : st === 'counter' ? PI * 2 * sm(.05, .75, k) : 0; const flip = st === 'knee' ? PI * 2 * sm(.04, .8, k) : st === 'takedown' ? PI * 2 * sm(.05, .85, k) : 0;
    if (S.bar) { S.barT += dt / .62; if (S.barT >= 1) S.bar = 0; } const ba = S.move === 'burst' ? PI * 2 * sm(0, .92, k) : S.move === 'recover' ? -PI * 2 * (1 - sm(0, 1, k)) : 0; if (st === 'hit') S.spinT = Math.min(1, S.spinT + dt * 9); else S.spinT = damp(S.spinT, 0, 4, dt);
    ZG.vis.copy(ZG.q); if (S.bar) ZG.vis.multiply(_q.setFromAxisAngle(Z1, S.barD * PI * 2 * sm(0, 1, S.barT))); if (ba) ZG.vis.multiply(_q.setFromAxisAngle(S.burstAx, ba)); if (flip) ZG.vis.multiply(_q.setFromAxisAngle(X1, flip)); if (S.twist) ZG.vis.multiply(_q.setFromAxisAngle(Y1, S.twist)); ZG.vis.multiply(_q.setFromAxisAngle(Z1, S.side)).multiply(_q.setFromAxisAngle(X1, S.lean)); if (S.spinT > .01) ZG.vis.multiply(_q.setFromAxisAngle(S.hurtAx || X1, S.spinT * .7)); }

  const M_ = o => vicMake(o), ZP = {
    drift: M_({ lArm: [-.82, 0, .66], rArm: [-.5, 0, -.9], lFore: -.85, rFore: -1.05, spine: [.24, .06, 0], head: [-.12, 0, 0], lLeg: [-1.0, 0, .16], rLeg: [-.42, 0, -.14], lKnee: 1.25, rKnee: .95, lAnkle: .5, rAnkle: .55 }), // how a body hangs when nothing's holding it: hips and knees come up, the arms float out in front
    rise: M_({ lArm: [.3, 0, .3], rArm: [.22, 0, -.34], lFore: -.25, rFore: -.3, spine: [-.12, 0, 0], head: [-.42, 0, 0], lLeg: [.12, 0, .06], rLeg: [-.35, 0, -.06], lKnee: .2, rKnee: .75, lAnkle: .9, rAnkle: .8 }),
    sink: M_({ lArm: [-1.5, 0, 1.15], rArm: [-1.3, 0, -1.25], lFore: -.5, rFore: -.6, spine: [.2, 0, 0], head: [.4, 0, 0], lLeg: [-1.0, 0, .2], rLeg: [-.7, 0, -.2], lKnee: 1.3, rKnee: 1.45, lAnkle: 0, rAnkle: 0 }),
    fly: M_({ lArm: [.42, 0, .42], rArm: [.5, 0, -.4], lFore: -.3, rFore: -.24, spine: [-.1, 0, 0], head: [-.52, 0, 0], lLeg: [.1, 0, .06], rLeg: [.36, 0, -.05], lKnee: .28, rKnee: .5, lAnkle: .7, rAnkle: .75, lWrist: [.3, 0, 0], rWrist: [.3, 0, 0] }),
    sup: M_({ rArm: [-2.98, 0, .06], rFore: -.06, lArm: [.2, 0, .16], lFore: -.12, spine: [-.2, .16, 0], head: [-.78, 0, 0], lLeg: [.16, 0, .02], rLeg: [.2, 0, -.02], lKnee: .06, rKnee: .1, lAnkle: .95, rAnkle: .95, lToe: .3, rToe: .3 }),
    brake: M_({ lArm: [-1.4, 0, .62], rArm: [-1.5, 0, -.55], lFore: -.35, rFore: -.3, lWrist: [-.9, 0, 0], rWrist: [-.9, 0, 0], spine: [.3, 0, 0], head: [.12, 0, 0], lLeg: [-1.25, 0, .2], rLeg: [-.85, 0, -.18], lKnee: .35, rKnee: .6, lAnkle: -.4, rAnkle: -.4 }),
    back: M_({ lArm: [-.95, 0, .7], rArm: [-.8, 0, -.8], lFore: -.7, rFore: -.6, spine: [.34, 0, 0], head: [.0, 0, 0], lLeg: [-.85, 0, .14], rLeg: [-.45, 0, -.12], lKnee: .55, rKnee: .7, lAnkle: .1, rAnkle: .2 }),
    tuck: M_({ lArm: [-1.0, 0, .2], rArm: [-1.0, 0, -.2], lFore: -1.05, rFore: -1.05, spine: [1.05, 0, 0], head: [.7, 0, 0], lLeg: [-2.05, 0, .08], rLeg: [-1.95, 0, -.08], lKnee: 2.25, rKnee: 2.2, lAnkle: .3, rAnkle: .3 }),
    coil: M_({ lArm: [-1.5, 0, .5], rArm: [.25, 0, -.65], lFore: -.7, rFore: -1.9, spine: [.55, -.5, 0], head: [-.3, .4, 0], lLeg: [-1.7, 0, .1], rLeg: [-1.45, 0, -.14], lKnee: 2.0, rKnee: 2.1, lAnkle: .1, rAnkle: .1 }),
    crouch: M_({ lArm: [.35, 0, .5], rArm: [.45, 0, -.45], lFore: -.5, rFore: -.45, spine: [.5, 0, 0], head: [-.75, 0, 0], lLeg: [-1.95, 0, .22], rLeg: [-1.7, 0, -.22], lKnee: 2.25, rKnee: 2.15, lAnkle: -.35, rAnkle: -.35 }),
    launch: M_({ lArm: [-2.9, 0, .14], rArm: [-2.95, 0, -.14], lFore: -.12, rFore: -.1, spine: [-.22, 0, 0], head: [-.6, 0, 0], lLeg: [.24, 0, .05], rLeg: [.1, 0, -.05], lKnee: .05, rKnee: .16, lAnkle: 1, rAnkle: 1 }),
    catch: M_({ lArm: [-1.62, 0, .4], rArm: [-1.5, 0, -.46], lFore: -.75, rFore: -.8, lWrist: [-.9, 0, 0], rWrist: [-.9, 0, 0], spine: [.15, 0, 0], head: [-.12, 0, 0], lLeg: [-1.75, 0, .3], rLeg: [-1.55, 0, -.3], lKnee: 1.35, rKnee: 1.25, lAnkle: -.4, rAnkle: -.4 }),
    cling: M_({ lArm: [-1.75, 0, .2], rArm: [-.2, 0, -.7], lFore: -.5, rFore: -.9, spine: [.05, -.35, .1], head: [-.05, .3, 0], lLeg: [-1.05, 0, .2], rLeg: [-.25, 0, -.25], lKnee: 1.1, rKnee: .7, lAnkle: -.1, rAnkle: .4 }),
    guard: M_({ lArm: [-1.05, 0, .1], rArm: [-.75, 0, -.2], lFore: -1.75, rFore: -2.0, spine: [.12, .22, 0], head: [.05, -.2, 0], lLeg: [-.85, 0, .14], rLeg: [.15, 0, -.16], lKnee: 1.0, rKnee: .95, lAnkle: .3, rAnkle: .5, lGrip: [.97, .12, .95], rGrip: [.97, .12, .95] }),
    jab: M_({ lArm: [-1.58, 0, -.02], rArm: [-.55, 0, -.4], lFore: -.05, rFore: -2.1, spine: [.16, -.5, 0], head: [.02, .3, 0], lLeg: [.35, 0, .12], rLeg: [-.9, 0, -.12], lKnee: .55, rKnee: 1.2, lAnkle: .6, rAnkle: .3, lGrip: [.97, .12, .95], rGrip: [.97, .12, .95] }),
    cross: M_({ rArm: [-1.62, 0, .04], lArm: [.35, 0, .55], rFore: -.04, lFore: -1.6, spine: [.2, .72, 0], head: [.02, -.5, 0], lLeg: [-1.05, 0, .1], rLeg: [.55, 0, -.16], lKnee: 1.35, rKnee: .35, lAnkle: .3, rAnkle: .8, lGrip: [.97, .12, .95], rGrip: [.97, .12, .95] }),
    axe: M_({ lArm: [.3, 0, .95], rArm: [.3, 0, -.95], lFore: -.35, rFore: -.35, spine: [.45, 0, 0], head: [.35, 0, 0], rLeg: [-1.75, 0, -.02], rKnee: .05, lLeg: [.25, 0, .1], lKnee: 1.6, rAnkle: -.25, lAnkle: .7 }),
    mule: M_({ lArm: [.5, 0, .75], rArm: [.55, 0, -.75], lFore: -.4, rFore: -.4, spine: [-.05, 0, 0], head: [.65, 0, 0], lLeg: [-.12, 0, .05], rLeg: [-.05, 0, -.05], lKnee: .04, rKnee: .08, lAnkle: -.45, rAnkle: -.45 }),
    kickf: M_({ lArm: [.45, 0, .8], rArm: [-.75, 0, -.55], lFore: -.5, rFore: -1.3, spine: [.12, -.2, 0], head: [.6, .1, 0], rLeg: [-.35, 0, -.02], rKnee: .04, lLeg: [-1.45, 0, .16], lKnee: 1.95, rAnkle: -.45, lAnkle: .4 }),
    push: M_({ lArm: [-1.55, 0, .12], rArm: [-1.55, 0, -.12], lFore: -.08, rFore: -.08, lWrist: [-.8, 0, 0], rWrist: [-.8, 0, 0], spine: [.3, 0, 0], head: [-.1, 0, 0], lLeg: [.5, 0, .14], rLeg: [.3, 0, -.14], lKnee: .5, rKnee: .8, lAnkle: .7, rAnkle: .7 }),
    grip: M_({ lArm: [-1.45, 0, .22], rArm: [-1.35, 0, -.24], lFore: -.75, rFore: -.85, spine: [-.12, 0, 0], head: [.1, 0, 0], lLeg: [-.75, 0, .2], rLeg: [-.55, 0, -.2], lKnee: 1.2, rKnee: 1.1, lAnkle: .3, rAnkle: .3, lGrip: [.9, .1, .8], rGrip: [.9, .1, .8] }),
    fling: M_({ lArm: [-2.1, 0, .35], rArm: [-1.6, 0, -.15], lFore: -.15, rFore: -.1, spine: [.35, .35, 0], head: [-.05, -.2, 0], lLeg: [.45, 0, .12], rLeg: [-.55, 0, -.12], lKnee: .4, rKnee: 1.0, lAnkle: .7, rAnkle: .4 }),
    upper: M_({ rArm: [-2.35, 0, -.1], rFore: -.7, lArm: [-.35, 0, .7], lFore: -1.4, spine: [-.15, .5, 0], head: [-.1, -.4, 0], lLeg: [-.2, 0, .1], rLeg: [-1.1, 0, -.1], lKnee: .5, rKnee: 1.4, lAnkle: .7, rAnkle: .4 }),
    hurt: M_({ lArm: [.2, 0, 1.05], rArm: [-.35, 0, -1.15], lFore: -.7, rFore: -.5, spine: [-.4, .15, .12], head: [-.5, .2, 0], lLeg: [-.75, 0, .2], rLeg: [.4, 0, -.2], lKnee: .9, rKnee: .7, lAnkle: .5, rAnkle: .5 }),
    reach: M_({ rArm: [-1.45, 0, -.05], rFore: -.2, lArm: [-.4, 0, .7], lFore: -.7, spine: [.15, .2, 0], head: [0, -.1, 0], lLeg: [-.4, 0, .1], rLeg: [.1, 0, -.1], lKnee: .7, rKnee: .5, lAnkle: .5, rAnkle: .5 }),
    aim: M_({ rArm: [-1.55, 0, .02], rFore: -.06, lArm: [-1.35, 0, -.32], lFore: -.5, spine: [.05, .15, 0], head: [.02, -.1, 0], lLeg: [-.75, 0, .22], rLeg: [.25, 0, -.24], lKnee: .85, rKnee: .7, lAnkle: .4, rAnkle: .5, rGrip: [.95, .1, .9] }),
    cock: M_({ rArm: [-2.75, 0, -.25], rFore: -.75, lArm: [-1.1, 0, .35], lFore: -.7, spine: [-.22, -.45, 0], head: [.12, .35, 0], lLeg: [-.35, 0, .16], rLeg: [.3, 0, -.18], lKnee: .8, rKnee: 1.1, lAnkle: .5, rAnkle: .5, rGrip: [.95, .1, .9] }),
    chop: M_({ rArm: [-.85, 0, .1], rFore: -.12, lArm: [.4, 0, .5], lFore: -.6, spine: [.5, .5, 0], head: [-.2, -.35, 0], lLeg: [.35, 0, .12], rLeg: [-.8, 0, -.14], lKnee: .5, rKnee: 1.1, lAnkle: .6, rAnkle: .4, rGrip: [.95, .1, .9] }),
  };
  ZG.poses = ZP;
  const mix = vicMix, add = (p, k, i, v) => { p[k][i] += v; };
  // limbs have weight too: they trail a turn and a push, and catch up. lw: how fast the body's turning, la: how hard it's pushed (both in its own frame)
  function trail(p, w, a, t, k = 1) { const wx = clamp(w.x, -6, 6) * k, wy = clamp(w.y, -6, 6) * k, wz = clamp(w.z, -6, 6) * k, ax = clamp(a.x, -14, 14) * k, ay = clamp(a.y, -14, 14) * k, az = clamp(a.z, -14, 14) * k, b = Math.sin(t * 1.3) * .05, c = Math.cos(t * .9) * .05;
    add(p, 'lLeg', 0, -wx * .1 + az * .022 + b); add(p, 'rLeg', 0, -wx * .08 + az * .028 - b); add(p, 'lLeg', 2, -wz * .07 - ax * .02 + wy * .03); add(p, 'rLeg', 2, -wz * .07 - ax * .02 + wy * .03); add(p, 'lKnee', 0, Math.max(-.2, Math.abs(wx) * .05 + ay * .02 + c)); add(p, 'rKnee', 0, Math.max(-.2, Math.abs(wx) * .06 + ay * .025 - c));
    add(p, 'lArm', 0, wx * .07 + az * .02 - wy * .07 + c); add(p, 'rArm', 0, wx * .07 + az * .02 + wy * .07 - c); add(p, 'lArm', 2, clamp(-wz * .06 + Math.abs(wy) * .04 - ay * .015, -.3, .5) + b); add(p, 'rArm', 2, clamp(-wz * .06 - Math.abs(wy) * .04 + ay * .015, -.5, .3) - b);
    add(p, 'spine', 1, wy * .045); add(p, 'chest', 1, wy * .03); add(p, 'head', 1, clamp(wy * .13, -.6, .6)); add(p, 'head', 0, clamp(wx * .06, -.3, .3)); add(p, 'spine', 2, -wz * .03 - ax * .012); add(p, 'head', 2, -wz * .05); return p; }
  function strikePose(st, k) { const P = ZP, c = ZA[st].hit / ZA[st].dur, u = sm(0, c * .55, k), h = sm(c * .5, c, k), o = sm(Math.min(.95, c + .22), 1, k), S3 = (a, b) => mix(mix(mix(P.guard, a, u), b, h), P.guard, o);
    if (st === 'jab') return S3(P.guard, P.jab); if (st === 'cross') return S3(P.jab, P.cross); if (st === 'heavy') return S3(P.coil, P.mule); if (st === 'shove') return S3(P.grip, P.push); if (st === 'throw') return mix(mix(P.grip, P.fling, sm(.15, .45, k)), P.drift, sm(.7, 1, k)); if (st === 'counter') return S3(P.tuck, P.upper);
    if (st === 'flykick') return mix(P.kickf, P.guard, sm(.72, 1, k)); return S3(P.tuck, P.axe); }
  function draw(dt) { const p = player, h = p.h, st = p.state, k = p.dur ? clamp(p.st / p.dur, 0, 1) : 0, sp = ZG.v.length(), P = ZP, I = S.I; let q, rate = 9, lag = 1;
    if (ZA[st] && ACTIONS[st]) { q = strikePose(st, k); rate = 32; lag = .25; }
    else if (st === 'charging') { const w = Math.sin(G.t * 34) * .02; q = mix(P.guard, P.coil, sm(0, .25, p.st)); q.rArm[0] += w; rate = 16; lag = .4; } else if (st === 'zgrab') { q = mix(P.grip, P.grip, 0); q.lLeg[0] += S.swing * .1; q.rLeg[0] += S.swing * .12; q.spine[0] -= S.swing * .03; rate = 18; }
    else if (st === 'dodge' && S.move === 'kick') { q = S.kicked ? P.launch : P.crouch; q = mix(q, q, 0); rate = S.kicked ? 26 : 30; lag = .3; } else if (st === 'dodge' || st === 'getup') { q = mix(P.drift, P.tuck, sm(0, .2, k) * (1 - sm(.62, .95, k))); rate = 22; lag = .3; }
    else if (st === 'hit') { q = mix(P.hurt, P.drift, sm(.5, 1, k)); rate = 24; } else if (st === 'use') { q = mix(P.reach, P.reach, 0); }
    else { // drifting, cruising, flat out, stopping, backing: how much of each is how she's moving
      const f = sm(1.2, 5.5, lv.z), b = S.boost ? 1 : sm(8.2, 11.5, lv.z), r = sm(1, 4.5, -lv.z); q = mix(P.drift, P.fly, f); if (r > .01) q = mix(q, P.back, r); { const u = sm(1.5, 4.5, lv.y) * (1 - f), d = sm(1.5, 4.5, -lv.y) * (1 - f); if (u > .01) q = mix(q, P.rise, u); if (d > .01) q = mix(q, P.sink, d); } if (b > .01) q = mix(q, P.sup, b); if (S.foeN && !S.boost) { const g = 1 - sm(5, 9, S.threat ? ZG.dist(S.threat) : 99); if (g > .01) q = mix(q, P.guard, g * .9); }
      if (I.brake && sp > .6) { q = mix(q, P.brake, sm(.4, 2.5, sp)); rate = 13; } if (S.catchT < .5) { q = mix(P.catch, q, sm(.3, .5, S.catchT)); rate = 28; lag = .3; } else if (S.perch) { q = mix(q, P.cling, .95); }
      const look = S.threat && !S.boost && ZG.dist(S.threat) < 14 ? S.threat : null; if (look) { cen(look, _p).sub(C).applyQuaternion(_q.copy(ZG.vis).invert()); q.head[1] += clamp(Math.atan2(_p.x, Math.max(.2, _p.z)), -1, 1) * .5; q.head[0] += clamp(-Math.atan2(_p.y, Math.hypot(_p.x, _p.z)), -.6, .6) * .5; } if (ZG.fuel < .02) q.crouch = 0; }
    trail(q, lw, la, G.t, lag); const wide = st === 'idle' ? Math.sin(G.t * .7) * .04 : 0; q.lArm[2] += wide; q.neck = [q.head[0] * .4, q.head[1] * .35, q.head[2] * .3]; q.lClav = [0, 0, Math.max(0, -q.lArm[0] - 1.5) * .3]; q.rClav = [0, 0, -Math.max(0, -q.rArm[0] - 1.5) * .3]; q.chest[0] += q.spine[0] * .22; q.crouch = 0;
    if (ACTIONS[st] || st === 'charging' || S.foeN && !S.boost) { if (!['shove', 'throw'].includes(st)) { q.lGrip = [.97, .12, .95]; q.rGrip = [.97, .12, .95]; } } h.pose(q, rate, dt); p.phase += dt; p.yaw = Math.atan2(_a.set(0, 0, 1).applyQuaternion(ZG.q).x, _a.z); p.lastYaw = p.yaw;
    h.tilt.rotation.set(0, 0, 0); h.tilt.position.set(0, 0, 0); h.root.quaternion.copy(ZG.vis); _p.set(0, -1, 0).applyQuaternion(ZG.vis).add(C); h.root.position.copy(_p); strikeTrail(p); /* the path her fist or boot really took (15d) */ playerLight.position.copy(C).addScaledVector(LF, -1.2).addScaledVector(LU, 1.5);
    // gas: away from the push she's getting; small corrections when she turns
    const O = S.jo || (S.jo = {}); O.hot = S.boost; if (S.fly.lengthSq() > 9 && st !== 'dodge' && !ACTIONS[st]) jetsFrom(h, C, ZG.vis, ZG.v, S.fly, dt, O); else if (ZG.w.length() > 2.2 && !ACTIONS[st] && st !== 'dodge' && (O.tt = (O.tt || 0) - dt) <= 0) { O.tt = .11; const J_ = h.parts[Math.random() < .5 ? 'lAnkle' : 'rWrist']; J_.getWorldPosition(_b); _a.subVectors(_b, C).cross(ZG.w).normalize().multiplyScalar(2.6).add(ZG.v); puffAt(_b.x, _b.y, _b.z, _a.x, _a.y, _a.z, .09, .3); }
    // the mark on whoever's next
    const tg = G.phase === 'play' && !G.cut && fighting() ? (S.tgt && live(S.tgt) ? S.tgt : ZG.target(5.2)) : null; tgtRing.visible = !!tg; if (tg) { cen(tg, tgtRing.position); tgtRing.scale.setScalar(1.25 * (tg.T.scale || 1)); tgtRing.quaternion.copy(camera.quaternion); tgtRing.material.opacity = .24 + .12 * Math.sin(G.t * 6); } }
  ZG.hurt = (fx_, fz) => { S.hurtAx = (S.hurtAx || V()).set(fz || rnd(-1, 1), rnd(-.3, .3), -fx_ || rnd(-1, 1)).normalize().applyQuaternion(_q.copy(ZG.q).invert()); ZG.w.addScaledVector(_a.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)), 2.5); };

  // ================================================================ the camera
  // It rides on the view, not on her back: her bank and her tumbles only reach it in part, so she rolls and you don't. It stands off to one
  // side when she's trading blows, so the blow is seen, backs off with speed, and stays out of the walls.
  const CALM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1; // asked for less motion: no lean and no widening
  const cq = Q(), cw = V(), cp_ = V(); const FO = { v: 0 };
  ZG.camera = dt => { const p = player, por = innerWidth < innerHeight, sp = ZG.v.length(); if (p.state !== 'down') { S.piv.lerp(C, 1 - Math.exp(-15 * dt)); if (S.piv.distanceTo(C) > .6) S.piv.sub(C).setLength(.6).add(C); } axes();
    const t = S.tgt && live(S.tgt) ? S.tgt : S.threat, td = t ? ZG.dist(t) : 99, close = fighting() && p.state !== 'down' ? 1 - sm(3.4, 7, td) : 0; S.closeK = damp(S.closeK || 0, close, close > S.closeK ? 5 : 2.2, dt); const K = S.closeK;
    S.bankC = CALM * damp(S.bankC, S.side * .2 + (S.move === 'burst' && S.burstAx.z ? S.burstAx.z * .16 * Math.sin(PI * clamp(p.st / p.dur, 0, 1)) : 0), 5, dt);
    // which side: the one with more room, and it doesn't change its mind lightly
    S.sideT = (S.sideT || 0) - dt; if (K > .1 && S.sideT <= 0) { S.sideT = 1.2; const r = s => { cw.copy(S.piv).addScaledVector(LF, -3.6).addScaledVector(LR, s * 2.6).addScaledVector(LU, .9); return ZG.clear(S.piv, cw, .3, .5); }; const a = r(S.side_), b = r(-S.side_); if (b > a + .25) S.side_ = -S.side_; }
    S.sideS = damp(S.sideS ?? 1, S.side_, 2.6, dt); const dist = (por ? 4.8 : 3.8) + .7 * sm(6, 13, sp) + .3 * K, sd = S.sideS * lerp(por ? .15 : .42, por ? 2.1 : 3, K), up = lerp(1.6, .95, K);
    cw.copy(S.piv).addScaledVector(LF, -dist * lerp(1, por ? .78 : .66, K)).addScaledVector(LR, sd).addScaledVector(LU, up); // something in the way: first it slides along it, and only then comes in close
    cp_.copy(cw); fix(cp_, .34, _n); (S.slide || (S.slide = V())).lerp(_a.subVectors(cp_, cw), 1 - Math.exp(-9 * dt)); cp_.copy(cw).add(S.slide); fix(cp_, .3, _n); const want = _d.subVectors(S.piv, cw).normalize().clone(); cw.copy(cp_); const ok = ZG.clear(S.piv, cw, .24, .35); S.camK = ok < S.camK ? damp(S.camK, ok, 24, dt) : damp(S.camK, ok, 3, dt); cw.sub(S.piv).multiplyScalar(Math.max(.16, S.camK)).add(S.piv); cp_.copy(cw); fix(cp_, .24, _n); cw.copy(cp_);
    // it looks where the view looks; close in, it turns in on the two of them
    cq.copy(ZG.look).multiply(_q.setFromAxisAngle(X1, -.1)); _a.subVectors(S.piv, cw).normalize(); if (_a.dot(want) < .9995) { _q.setFromUnitVectors(want, _a); _q2.identity().slerp(_q, .75); cq.premultiply(_q2); } if (K > .02 && t) { cen(t, _p); _p.lerp(S.piv, .5); _a.subVectors(_p, cw); if (_a.lengthSq() > .5) { _a.normalize().multiplyScalar(-1); face(_a, LU, _q3); const q3 = _q3.clone(); cq.slerp(q3, K * .8); } } cq.multiply(_q.setFromAxisAngle(Z1, -S.bankC));
    S.camIn = Math.min(1, S.camIn + dt / 1.1); const k = sm(0, 1, S.camIn); if (k < 1) { S.camP.lerp(cw, k); S.camQ.slerp(cq, k); camera.position.copy(S.camP); camera.quaternion.copy(S.camQ); } else { S.camP.copy(cw); S.camQ.slerp(cq, 1 - Math.exp(-26 * dt)); camera.position.copy(cw); camera.quaternion.copy(dt ? S.camQ : cq); }
    camPos.copy(camera.position); camLook.copy(S.piv); camera.position.add(PUNCH.v); PUNCH.v.multiplyScalar(Math.exp(-dt * 16)); PUNCH.zoom *= Math.exp(-dt * 7);
    if (!S.fov) S.fov = S.fov0 = camera.fov; const base = por ? 74 : 62; S.fov = damp(S.fov, base + CALM * 9 * sm(6.5, 13, sp), 4, dt); const f = S.fov - (PUNCH.zoom > .01 ? PUNCH.zoom : 0); if (Math.abs(f - camera.fov) > .02) { camera.fov = f; camera.updateProjectionMatrix(); } S.fov0 = base; applyShake(dt); };

  // ================================================================ markers for whoever's out of sight, and the plate
  const mk = []; let mkN = 0;
  function marks(dt) { mkN = 0; if (fighting() && !G.cut && G.phase === 'play') { const L = enemies.filter(e => live(e) && ZG.dist(e) < 34).sort((a, b) => ZG.dist(a) - ZG.dist(b)); for (const e of L) { if (mkN >= 4) break; cen(e, _p).project(camera); const on = _p.z < 1 && Math.abs(_p.x) < .94 && Math.abs(_p.y) < .92; if (e.zg) e.zg.seen = on; if (on) continue; cen(e, _p).sub(camera.position).applyQuaternion(_q.copy(camera.quaternion).invert()); const a = Math.atan2(_p.x, _p.y), hot = e.state === 'windup' || e.state === 'strike' || e.state === 'aim'; let m = mk[mkN]; if (!m) { m = mk[mkN] = document.createElement('div'); m.setAttribute('aria-hidden', 'true'); m.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:17px solid #ff5a36;filter:drop-shadow(0 0 3px #000);pointer-events:none;z-index:6;transform-origin:50% 60%'; document.body.appendChild(m); }
        const r = Math.min(.84 / Math.max(Math.abs(Math.sin(a)), 1e-3), .78 / Math.max(Math.abs(Math.cos(a)), 1e-3), 1.15); let x = (Math.sin(a) * r * .5 + .5) * innerWidth / UIZ, y = (-Math.cos(a) * r * .5 + .5) * innerHeight / UIZ; if (COARSE) { const k = edgeClear(x, y); x = innerWidth / 2 + (x - innerWidth / 2) * k; y = innerHeight / 2 + (y - innerHeight / 2) * k; }
        m.hidden = false; m.style.display = ''; m.style.opacity = hot ? .6 + .4 * Math.sin(G.t * 22) : clamp(1.1 - ZG.dist(e) / 40, .35, .8); m.style.borderBottomColor = hot ? '#ff2a10' : '#ff9a50'; m.style.transform = `translate(${x - 9}px,${y - 9}px) rotate(${a}rad) scale(${hot ? 1.35 : 1})`; mkN++; } }
    for (let i = mkN; i < mk.length; i++) mk[i].style.display = 'none'; }
  function hud(dt) { S.hudT -= dt; if (S.hudT > 0) return; S.hudT = .2; const f = Math.round(ZG.fuel * 100), s = `${ZG.v.length().toFixed(0)} m/s${f < 99 ? ` · jets ${f}%` : ''}`, o = $('obj'); if (o.dataset.wx !== s) o.dataset.wx = s; if (COARSE) { const b = f < 99 ? `linear-gradient(90deg,#7fb4ff70 ${f}%,#0b0f0f80 ${f}%)` : ''; if (S.bR !== b) { S.bR = b; $('bR').style.background = b; } } }

  // ================================================================ the ones who fly with her
  // roles: 'rush' lands on a wall and dives off it; 'gun' keeps his distance and his cover; 'line' throws a tether; 'heavy' is a cargo
  // thruster frame, plated in front and slow to turn; 'boss' is the frame with a line, and it gets worse when it's hurt.
  // Every attack says so first: a flare from the jets before a dive, a line that flashes before a tether or a bolt goes down it, the visor for all of them.
  const ROLE = { rush: { max: 7.5, acc: 9, turn: 7, keep: [5, 9] }, gun: { max: 5.2, acc: 7, turn: 6, keep: [9, 15] }, line: { max: 5.6, acc: 7.5, turn: 6, keep: [6, 11] }, heavy: { max: 3.6, acc: 4.2, turn: 2.1, keep: [3, 7], plate: 1 }, boss: { max: 4.6, acc: 5.5, turn: 2.7, keep: [4, 9], plate: 1 } };
  const roleOf = e => (e.T.ranged ? 'gun' : e.T.poise ? 'heavy' : 'rush');
  const eC = V(), eT = V(), eW = V(), eF = V(), eV = V();
  ZG.mind = (e, role) => { role = ROLE[role] ? role : roleOf(e); const z = e.zg = Object.assign(e.zg || {}, { role, R: ROLE[role], plate: !!ROLE[role].plate, q: e.zg ? e.zg.q : Q().setFromAxisAngle(Y1, e.yaw || 0), vis: Q(), w: e.zg ? e.zg.w : V(), a: V(), dir: V(0, 0, 1), id: enemies.indexOf(e), los: true, losT: rnd(0, .3), wp: V(), wpT: 0, lean: 0, move: '', goal: V(), goalT: 0, side: Math.random() < .5 ? -1 : 1, jo: { warm: 1 }, unseen: 0 }); if (e.T.charger) e.T = { ...e.T, charger: false }; e.vy = e.vy || 0; if (ZG.on) { floorBits(e.h, false); cen(e, eC); fix(eC, .45 * vy(e), _n); e.x = eC.x; e.y = eC.y - vy(e); e.z = eC.z; } return e; };
  const tokens = () => { let m = 0, g = 0; for (const e of enemies) if (live(e) && e.zg) { if (e.state === 'windup' || e.state === 'strike') m++; if (e.state === 'aim') g++; } return [m, g]; };
  // the rope and the beams: one thin rod each, stretched between two points
  const rodG = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true).rotateX(PI / 2).translate(0, 0, .5); const rodM = (c, o = 1) => { const m = new THREE.Mesh(rodG, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false })); m.frustumCulled = false; m.visible = false; scene.add(m); return m; };
  const rod = (m, a, b, w) => { m.position.copy(a); m.scale.set(w, w, Math.max(.01, a.distanceTo(b))); m.lookAt(b); };
  function strikeAt(e, move, wd) { const z = e.zg; e.state = 'windup'; e.st = 0; e.struck = false; z.move = move; z.wd = wd; z.dive = move === 'dive' || move === 'ram'; z.dir = (z.dir || V()).copy(eF); }
  function idleAgain(e, a, b) { if (e.zg.plate && e.state === 'strike') e.zg.openT = G.t + 1.5; /* a frame that's just swung is off balance: the plate's no help to it */ e.state = 'idle'; e.st = 0; e.struck = false; e.cd = rnd(a, b) * (e.zg.half ? .65 : 1); e.zg.move = ''; e.zg.dive = false; e.zg.goalT = 0; }
  // somewhere to be: in front of the view, apart from each other, at the range his job wants
  function station(e, z, d) { const i = enemies.filter(q => live(q)).indexOf(e), k = [0, -1, 1, -2, 2, -3, 3][Math.max(0, i) % 7], R = lerp(z.R.keep[0], z.R.keep[1], .35 + .3 * Math.sin(G.t * .4 + z.id)), y = k * .42 + Math.sin(G.t * .33 + z.id * 2) * .18, p = [.12, .34, -.24, -.1, .42, .1, -.3][Math.max(0, i) % 7]; eT.copy(LF).multiplyScalar(Math.cos(y) * Math.cos(p)).addScaledVector(LR, Math.sin(y)).addScaledVector(LU, Math.sin(p)).normalize().multiplyScalar(R).add(C);
    if (z.role === 'gun') { let b = null, bs = 1e9; for (const s of ZG.solids) { if (!s.on || s.soft) continue; const r = s.s ? s.r : Math.max(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0) / 2; if (r < .5 || r > 6) continue; _a.set(s.s ? s.x : (s.x0 + s.x1) / 2, s.s ? s.y : (s.y0 + s.y1) / 2, s.s ? s.z : (s.z0 + s.z1) / 2); const pd = _a.distanceTo(C); if (pd < 6 || pd > 17) continue; _b.subVectors(_a, C).normalize(); _c.copy(_a).addScaledVector(_b, r + .9); if (e.cd < .7) { _d.crossVectors(_b, LU).normalize(); _c.addScaledVector(_d, z.side * (r + .9)); } const s_ = _c.distanceTo(eC); if (s_ < bs && s_ < 13 && ZG.free(_c.x, _c.y, _c.z, .5)) { bs = s_; b = (b || V()).copy(_c); } } if (b) eT.copy(b); }
    else if (z.role === 'rush' && e.cd > .5) { z.perchT = (z.perchT || 0) - .3; const N = ZG.near(eT, 7); if (N && N.n) { eT.addScaledVector(N.n, -(N.d - .75)); z.wall = N.n; } else z.wall = null; } // he waits on a wall, feet to it
    fix(eT, .55 * vy(e), _n); z.goal.copy(eT); }

  ZG.enemy = (e, dt) => { if (!e.zg) ZG.mind(e); const z = e.zg, T = e.T, p = player, sc = T.scale || 1, R = z.R; e.st += dt; e.cd -= dt * (p.state === 'down' ? 0 : 1); e.wake -= dt; e.stuckT = 0; if (typeof balanceTick === 'function') balanceTick(e, dt); if (e.yield) { quitFly(e, z, dt); return; } cen(e, eC); eV.set(e.vx, e.vy || 0, e.vz); const v0 = _c.copy(eV).clone();
    if (!e.alive) { e.state = 'down'; if (z.line) lineOff(); if (e.aimLine) e.aimLine.visible = false; if (z.beam) z.beam.visible = false; if (e.bar) e.bar.g.visible = false; return; }
    const pv = ZG.v; ZG.pos(C); eF.subVectors(C, eC); const d = eF.length() || 1; eF.multiplyScalar(1 / d); z.losT -= dt; if (z.losT <= 0) { z.losT = .28; z.los = ZG.clear(eC, C, .15, .6) >= 1; } z.unseen = z.seen === false ? z.unseen + dt : 0;
    let want = eW.set(0, 0, 0), acc = 0, max = R.max * (z.half ? 1.25 : 1), tq = null, wn = R.turn, st = e.state, tele = 0; const [mt, gt] = tokens(), up = _p.copy(LU).clone(); // they take their up from hers, near enough: everybody's idea of it is a habit
    if (z.role === 'boss' && !z.half && e.hp < T.hp * .5) { z.half = true; say_('zg-boss-half'); shake(.3); for (let i = 0; i < 16; i++) puffAt(eC.x, eC.y, eC.z, rnd(-8, 8), rnd(-8, 8), rnd(-8, 8), .5, .7, 1, 1); if (d < 5) { ZG.v.addScaledVector(eF, 11); } }
    if (!ZG.seen['m' + z.role] && d < 18 && z.los) { ZG.seen['m' + z.role] = 1; after(() => say_({ rush: 'zg-thieves', gun: 'zg-gun', line: 'zg-line', heavy: 'zg-heavy', boss: 'zg-boss' }[z.role]), 1200); }
    if (z.held) { /* she has him: she moves him */ eV.copy(pv); z.w.multiplyScalar(Math.exp(-4 * dt)); face(eF, up, S.tq2 || (S.tq2 = Q())); spring(z.q, z.w, S.tq2, 14, 1, 14, dt); }
    else if (st === 'stagger' || st === 'float') { eV.multiplyScalar(Math.exp(-(e.thrown ? .1 : .7) * dt)); z.w.multiplyScalar(Math.exp(-(e.st > .3 ? 2 : .5) * dt)); turn(z.q, z.w, dt); if (e.st > (T.poise ? .7 : .62)) { idleAgain(e, .5, 1.1); e.thrown = false; } }
    else if (e.wake > 0 || G.cut || p.state === 'down') { acc = R.acc; tq = face(eF, up, _q3).clone(); }
    else if (st === 'windup') { tele = clamp(e.st / z.wd, 0, 1); tq = face(z.dive && tele > .72 ? z.dir : eF, up, _q3).clone(); if (!z.dive || tele < .72) z.dir.copy(eF); acc = R.acc * 1.3; wn = R.turn * 1.1;
      if (z.dive) { want.copy(eF).multiplyScalar(-1.6 * sm(.1, .6, tele)); z.fl = (z.fl || 0) - dt; if (z.fl <= 0) { z.fl = .05 - .025 * tele; for (const s of [-1, 1]) { _a.set(s * .16 * sc, .1 * sc, -.26 * sc).applyQuaternion(z.vis).add(eC); _b.copy(eF).multiplyScalar(-(1.5 + 5 * tele)); puffAt(_a.x, _a.y, _a.z, eV.x + _b.x, eV.y + _b.y, eV.z + _b.z, (.22 + .5 * tele) * sc, .16, 1, 1); } } if (tele > .1 && !z.said) { z.said = 1; tone(140, z.wd * .8, 'sawtooth', .03, 260); sfx('sp-jet', .5, .7); } }
      else if (d > T.reach * .9) want.copy(eF).multiplyScalar(R.max * .9).add(_a.copy(pv).multiplyScalar(.6));
      if (e.st > z.wd) { e.state = 'strike'; e.st = 0; e.struck = false; z.said = 0; SFX.swing(); if (z.dive) { _a.copy(C).addScaledVector(pv, Math.min(.5, d / ZGT.dive * .55)).sub(eC).normalize(); if (_a.dot(z.dir) > .55) z.dir.lerp(_a, .75).normalize(); eV.copy(z.dir).multiplyScalar(z.move === 'ram' ? 11 : ZGT.dive); for (let i = 0; i < 8; i++) puffAt(eC.x, eC.y, eC.z, -z.dir.x * rnd(3, 9) + rnd(-1, 1), -z.dir.y * rnd(3, 9) + rnd(-1, 1), -z.dir.z * rnd(3, 9) + rnd(-1, 1), .4, .5, i % 2, 1); } else eV.addScaledVector(eF, T.poise ? 3 : 4.5); } }
    else if (st === 'strike') { if (z.dive) { const sp = z.move === 'ram' ? 11 : ZGT.dive; _a.copy(eF); const past = eF.dot(z.dir) < .1; if (!past && !e.struck) z.dir.lerp(_a, 1 - Math.exp(-(z.move === 'ram' ? .7 : 1.3) * dt)).normalize(); eV.lerp(_b.copy(z.dir).multiplyScalar(sp), 1 - Math.exp(-7 * dt)); tq = face(z.dir, up, _q3).clone(); wn = 14; z.jet = 1;
        if (!e.struck && d < .75 + .6 * sc) { e.struck = true; if (hurtPlayer(Math.round(T.dmg * (z.move === 'ram' ? 1.25 : 1.1)), z.dir.x, z.dir.z)) { ZG.v.addScaledVector(z.dir, z.move === 'ram' ? 9 : 5.5); ZG.hurt(z.dir.x, z.dir.z); if (z.move === 'ram') S.thrown = G.t + 1.2; } eV.multiplyScalar(z.move === 'ram' ? .5 : -.25); e.st = Math.max(e.st, .8); z.w.set(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)); }
        if (e.st > (z.move === 'ram' ? 1.5 : 1.15) || past && e.st > .25 && d > 3.5) { idleAgain(e, 1.5, 2.8); if (!T.poise) z.w.set(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)); } }
      else { tq = face(eF, up, _q3).clone(); if (!e.struck && e.st > .08) { const big = T.poise ? .5 : 0; _a.set(0, 0, 1).applyQuaternion(z.q); if (d < T.reach + .45 + big && _a.dot(eF) > (T.poise ? .2 : .35)) { e.struck = true; if (hurtPlayer(T.dmg, eF.x, eF.z)) { ZG.v.addScaledVector(eF, T.poise ? 10 : 4); ZG.hurt(eF.x, eF.z); if (T.poise) S.thrown = G.t + 1.2; eV.addScaledVector(eF, T.poise ? -.8 : -2); } } if (e.st > .2) e.struck = true; } if (e.st > .38) idleAgain(e, 1.1, 2); } }
    else if (st === 'aim') { const ln = z.move === 'line', D = ln ? .85 : 1; tele = clamp(e.st / D, 0, 1); tq = face(tele > .82 ? z.dir : eF, up, _q3).clone(); wn = 11; if (tele < .82) z.dir.copy(_a.copy(C).addScaledVector(pv, d / (ln ? ZGT.line : ZGT.bolt) * .5).sub(eC).normalize()); acc = R.acc; const B = z.beam || (z.beam = rodM(0xff2a1a, .8)); B.visible = true; muz(e, eC, _a); _b.copy(_a).addScaledVector(z.dir, d + 2); B.material.color.setHex(ln ? 0xffc050 : 0xff2a1a); B.material.opacity = ln ? (Math.sin(e.st * 30) > 0 ? .75 : .1) : .25 + .5 * Math.abs(Math.sin(e.st * 18)); rod(B, _a, _b, ln ? .018 : .012 + .012 * tele);
      if (!z.los && tele < .5) { idleAgain(e, .3, .8); } else if (e.st > D) { if (ln) throwLine(e, _a, z.dir); else { shot(e, _a, z.dir); eV.addScaledVector(z.dir, -3.4); z.w.add(_b.set(-2.2, rnd(-1.5, 1.5), 0).applyQuaternion(z.q)); e.shotT = G.t; } idleAgain(e, ln ? 3.4 : 1.7, ln ? 5 : 2.7); } }
    else { // idle: getting into place, and looking for the moment
      z.goalT -= dt; if (z.goalT <= 0) { z.goalT = .3; station(e, z, d); if (z.los) z.wp.copy(z.goal); else ZG.route(eC, C, z.wp); if (Math.random() < .04) z.side = -z.side; }
      _a.subVectors(z.wp, eC); const g = _a.length(); if (g > .35) want.copy(_a).multiplyScalar(Math.min(max, g * 1.6) / g); acc = R.acc; const wait = z.role === 'rush' && z.wall && g < 1.4; tq = face(eF, up, _q3).clone(); z.wait = wait;
      // blocked: slide round whatever it is
      if (!z.los && z.touch) { _b.crossVectors(z.touch, _a).normalize(); want.addScaledVector(_b, z.side * 2.5).addScaledVector(z.touch, 1.5); }
      if (z.role === 'gun' && d < 5 && !(z.hopT > G.t) && z.los) { z.hopT = G.t + rnd(3.5, 5); _b.copy(eF).multiplyScalar(-1).addScaledVector(LR, z.side * .8).addScaledVector(LU, rnd(-.6, .6)).normalize(); eV.addScaledVector(_b, 8); for (let i = 0; i < 7; i++) puffAt(eC.x, eC.y, eC.z, -_b.x * rnd(3, 8), -_b.y * rnd(3, 8), -_b.z * rnd(3, 8), .28, .4, i % 2, 1); e.cd = Math.max(e.cd, .7); }
      const vis = z.seen !== false || z.unseen > 3.5, line = S.line; if (e.cd <= 0 && z.los && vis) { const many = S.foeN > 4 ? 2 : 1;
        if (z.role === 'gun') { if (d < 2.4 && mt < many) strikeAt(e, 'swing', T.windup); else if (gt < 1 && d < 24) { e.state = 'aim'; e.st = 0; z.move = 'shot'; } }
        else if (z.role === 'line') { if (d < T.reach + .5 && mt < many) strikeAt(e, 'swing', T.windup); else if (!line && gt < 1 && d > 3.5 && d < 16) { e.state = 'aim'; e.st = 0; z.move = 'line'; } else if (d < 5 && mt < many) strikeAt(e, 'swing', T.windup * 1.2); }
        else if (mt < many) { if (z.role === 'boss' && !line && d > 5 && Math.random() < .45) { e.state = 'aim'; e.st = 0; z.move = 'line'; } else if (d < T.reach + .7) strikeAt(e, 'swing', T.poise ? Math.max(.8, T.windup) : T.windup); else if (d < 16 && d > 2.6) strikeAt(e, T.poise ? 'ram' : 'dive', T.poise ? 1.1 : .8); else want.copy(eF).multiplyScalar(max); } } }
    if (z.line && line_(e)) { acc = 0; tq = face(eF, up, _q3).clone(); if (d < T.reach + .4 && st === 'idle') { e.cd = Math.min(e.cd, .1); if (mt < 2) strikeAt(e, 'swing', T.windup * .8); lineOff(); } }
    // hurt: his jets cough, he's knocked half round by it, and he can't get up to speed
    if (!T.poise && e.hp < T.hp * .4 && !z.held) { want.multiplyScalar(.7); z.cough = (z.cough ?? .4) - dt; if (z.cough < 0) { z.cough = rnd(.5, 1.5); _a.set(rnd(-.25, .25), .1, -.3).applyQuaternion(z.vis).add(eC); const n = COARSE ? 2 : 5; for (let i = 0; i < n; i++) puffAt(_a.x, _a.y, _a.z, eV.x + rnd(-2.5, 2.5), eV.y + rnd(-2.5, 2.5), eV.z + rnd(-2.5, 2.5), rnd(.12, .3), .6, 0, 0); if (st === 'idle') { z.w.add(_b.set(rnd(-1.6, 1.6), rnd(-1.6, 1.6), rnd(-1.6, 1.6))); eV.addScaledVector(_b, .4); } } }
    if (acc) { _a.subVectors(want, eV); const l = _a.length(); if (l > .01) eV.addScaledVector(_a, Math.min(1, acc * dt / l)); }
    // nobody flies into anybody else
    for (const o of enemies) { if (o === e || !live(o)) continue; cen(o, _a); _b.subVectors(eC, _a); const l = _b.length(), m = 1.1 * (sc + (o.T.scale || 1)) / 2; if (l < m && l > .01) { eC.addScaledVector(_b, (m - l) / l * .3); if (e.thrown && v0.length() > 5) { const s = v0.length(), dir = _b.multiplyScalar(-1 / l).clone(); e.thrown = false; ZG.hit(o, 20, dir, s * .6, 'body', 5); damageEnemy(e, 8, 0, 0, 0); eV.multiplyScalar(.3); shake(.3); if (!G.bowlQuip) { G.bowlQuip = true; say('Two of them. One throw. I\'ll take it.'); } if (!e.alive) return; } } }
    if (tq) spring(z.q, z.w, tq, wn, .85, T.poise ? 2 : 6.5, dt);
    // moving
    z.touch = null; if (!z.held) { const n = Math.max(1, Math.ceil(eV.length() * dt / .25)); let hv = 0; for (let i = 0; i < n; i++) { eC.addScaledVector(eV, dt / n); if (fix(eC, .44 * sc, _n)) { z.touch = (z.t_ || (z.t_ = V())).copy(_n); const k = eV.dot(_n); if (k < 0) { hv = Math.max(hv, -k); eV.addScaledVector(_n, -k * (e.thrown || st === 'stagger' ? 1.4 : 1)); } } }
      if (hv > 5) { spark(eC.x, eC.y, eC.z, 0xffffff, 8, 4); debris(eC.x, eC.y, eC.z, 4); shake(.14); SFX.clang(); if (e.thrown || st === 'stagger') { e.thrown = false; e.x = eC.x; e.y = eC.y - vy(e); e.z = eC.z; e.vx = eV.x; e.vy = eV.y; e.vz = eV.z; damageEnemy(e, Math.round(hv * 2.2), 0, 0, 0, 'wall'); z.w.multiplyScalar(-.6); if (!G.wallQuip) { G.wallQuip = true; say('The wall does most of the work. I just introduce them.'); } if (!e.alive) { tumble(e.h, z.w); return; } eV.set(e.vx, e.vy, e.vz); } else if (z.dive && st === 'strike') { idleAgain(e, 2, 3); if (T.poise) { e.state = 'stagger'; e.st = -1.6; z.w.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); if (!ZG.seen.ram) { ZG.seen.ram = 1; hint('It hit the wall · now', 3); } } } } }
    e.x = eC.x; e.y = eC.y - vy(e); e.z = eC.z; e.vx = eV.x; e.vy = eV.y; e.vz = eV.z; e.speed = eV.length(); e.yaw = Math.atan2(_a.set(0, 0, 1).applyQuaternion(z.q).x, _a.z);
    enemyDraw(e, z, dt, tele, d, v0); };
  // ---- one of theirs goes limp and drifts: the others near him shy off it, jets first
  ZG.feel = dead => { for (const o of enemies) { if (o === dead || !live(o) || !o.zg || o.T.poise || o.state !== 'idle' || o.wake > 0) continue; _p.set(o.x - dead.x, o.y - dead.y, o.z - dead.z); const l = _p.length(); if (l > 9 || l < .01) continue; _p.multiplyScalar(1 / l); const k = dead.T.poise ? 7 : 4.5; o.vx += _p.x * k; o.vy += _p.y * k; o.vz += _p.z * k; o.cd = Math.max(o.cd, dead.T.poise ? 1.6 : .8); for (let i = 0; i < 5; i++) puffAt(o.x, o.y + vy(o), o.z, -_p.x * rnd(3, 7), -_p.y * rnd(3, 7), -_p.z * rnd(3, 7), .24, .35, i % 2, 1); } };
  // ---- and the last of them, hurt, may have had enough: jets off, hands out where she can see them, and away he drifts. Nobody chases a man who's letting go
  const QUIT = ['All right! Jets are off! Look, they\'re off!', 'I\'m done. Leave me somebody\'s line and I\'m done.', 'You can have it! I\'ll float home!'];
  ZG.nerve = e => { const E = G.enc, z = e.zg; if (!FOES.on || CO || !E || E.done || G.cut || !z || z.held || e.T.poise || e.hp <= 0 || e.hp > e.T.hp * .5 || E.yielded !== undefined || G.count - (E.c0 || 0) < 2 || enemies.some(o => o !== e && o.alive)) return; E.yielded = Math.random() < FOES.yield; if (E.yielded) ZG.quit(e); };
  ZG.quit = e => { const z = e.zg; if (z.line) lineOff(); if (z.beam) z.beam.visible = false; if (e.aimLine) e.aimLine.visible = false; e.alive = false; e.thrown = false; e.state = 'yield'; e.st = 0; e.react = null; e.yield = { t: 0, fly: 1 }; e.h.warn.visible = false; e.h.weaponMat.emissiveIntensity = 0; e.h.visorMat.emissive.setHex(e.T.visor); e.h.visorMat.emissiveIntensity = .3; if (S.tgt === e) S.tgt = null; G.count++; bigCount(G.count); say({ ...L((FIGHT_TALK.zero || {}).who || 'OUTWORKER!', talkPick('yield-zero', QUIT)), soft: 1 }); };
  function quitFly(e, z, dt) { const y = e.yield, h = e.h; y.t += dt; if (!h.root.visible) return; cen(e, eC); ZG.pos(C); eF.subVectors(C, eC); const d = eF.length() || 1; eF.multiplyScalar(1 / d); eV.set(e.vx, e.vy, e.vz); const gone = y.t > 5; _a.copy(eF).multiplyScalar(gone ? -2.4 : d < 5 ? -1.6 : -.35).sub(eV); eV.addScaledVector(_a, 1 - Math.exp(-(gone ? .5 : 1.6) * dt));
    if (y.t < 1.2 && Math.random() < dt * 16) puffAt(eC.x, eC.y, eC.z, rnd(-2, 2), rnd(-2, 2), rnd(-2, 2), .16, .5, 0, 0); // the last of what was in them
    eC.addScaledVector(eV, dt); if (fix(eC, .44 * (e.T.scale || 1), _n)) { const k = eV.dot(_n); if (k < 0) eV.addScaledVector(_n, -k * 1.2); } e.x = eC.x; e.y = eC.y - vy(e); e.z = eC.z; e.vx = eV.x; e.vy = eV.y; e.vz = eV.z;
    z.w.multiplyScalar(Math.exp(-.8 * dt)); if (gone) turn(z.q, z.w.addScaledVector(_b.set(.12, .05, .2), dt), dt); else spring(z.q, z.w, face(eF, _p.copy(LU), _q3), 2.4, .9, 2, dt);
    const q = mix(ZP.drift, ZP.drift, 0), s = Math.sin(G.t * 1.7) * .08; q.lArm = [-2.35 + s, 0, .75]; q.rArm = [-2.35 - s, 0, -.75]; q.lFore = [-.5, 0, 0]; q.rFore = [-.5, 0, 0]; q.head[0] = .1; h.pose(q, 6, dt); z.vis.copy(z.q); h.tilt.rotation.set(0, 0, 0); h.tilt.position.set(0, 0, 0); h.root.quaternion.copy(z.q); h.root.position.copy(_p.set(0, -vy(e), 0).applyQuaternion(z.q).add(eC)); if (e.bar) e.bar.g.visible = false; if (d > 60) h.root.visible = false; }
  const muz = (e, c, o) => o.set(-.2, .28, .75).multiplyScalar(e.T.scale || 1).applyQuaternion(e.zg.vis).add(c);
  function enemyDraw(e, z, dt, tele, d, v0) { const h = e.h, T = e.T, st = e.state, P = ZP, sc = T.scale || 1, vis = z.vis; if (st !== 'aim' && z.beam) z.beam.visible = false; if (h.warn.parent && !z.fb) { z.fb = 1; floorBits(h, false); }
    _q.copy(z.q).invert(); const w = _a.copy(z.w).applyQuaternion(_q).clone(), a = z.a.lerp(_b.copy(eV).sub(v0).multiplyScalar(1 / Math.max(dt, 1e-3)).clampLength(0, 20).applyQuaternion(_q), 1 - Math.exp(-8 * dt)), lv_ = _c.copy(eV).applyQuaternion(_q).clone(); let q, rate = 11, L = .7 * sm(1.5, 6, lv_.z) - .35 * sm(1.5, 5, -lv_.z);
    if (z.held) { q = mix(P.hurt, P.back, .4); rate = 14; } else if (st === 'stagger' || st === 'float') { q = mix(P.hurt, P.drift, sm(.2, .6, e.st)); rate = 20; } else if (st === 'windup') { q = z.dive ? mix(P.crouch, P.coil, .35) : mix(P.cock, P.cock, 0); if (z.dive) L = .75; rate = 14; if (tele > .7) q.rArm[0] += Math.sin(G.t * 40) * .03; } else if (st === 'strike') { if (z.dive) { q = T.poise ? mix(P.guard, P.push, .5) : mix(P.sup, P.cock, .25); L = T.poise ? .7 : 1.3; rate = 18; } else { q = mix(P.cock, P.chop, sm(0, .1, e.st)); rate = 30; } } else if (st === 'aim') { q = z.move === 'line' ? mix(P.cock, P.cock, 0) : mix(P.aim, P.aim, 0); L = 0; }
    else if (e.shotT && G.t - e.shotT < .5) { q = mix(P.hurt, P.aim, sm(0, .5, G.t - e.shotT)); q.rArm[0] = -2.1; rate = 24; } else if (z.wait) { q = mix(P.crouch, P.guard, .35); L = .1; } else { q = mix(P.drift, P.fly, sm(2, 6, lv_.z)); if (d < 8) q = mix(q, T.ranged ? P.aim : P.guard, T.ranged ? .6 : .55 * (1 - sm(4, 8, d))); }
    z.lean = damp(z.lean, L, st === 'strike' ? 14 : 6, dt); vis.copy(z.q).multiply(_q.setFromAxisAngle(Z1, clamp(-w.y * .22 - lv_.x * -.05, -.6, .6))).multiply(_q.setFromAxisAngle(X1, z.lean)); trail(q, w, a, G.t + z.id * 3, .8); if (T.weapon) q.rGrip = [.95, .12, .92]; q.neck = [q.head[0] * .35, q.head[1] * .35, 0]; h.pose(q, rate, dt);
    // where he was hit: the same short kick the ones on the ground get
    const r = e.react; if (r) { r.t += dt; const k = 1 - r.t / r.dur; if (k <= 0) e.react = null; else { const b = Math.sin(Math.min(1, r.t / .06) * PI / 2) * k * k, B = h.parts; if (r.part === 'mid') { B.chest.rotation.x += .7 * r.w * b; B.head.rotation.x += .35 * b; } else { B.head.rotation.x -= .5 * r.w * b; B.head.rotation.y += .5 * r.side * r.w * b; B.chest.rotation.y += .6 * r.side * r.w * b; } } }
    h.tilt.rotation.set(0, 0, 0); h.tilt.position.set(0, 0, 0); h.root.quaternion.copy(vis); _p.set(0, -vy(e), 0).applyQuaternion(vis).add(eC); h.root.position.copy(_p); e.phase += dt;
    if (st === 'strike' && z.dive || _b.copy(eV).sub(v0).length() / Math.max(dt, 1e-3) > 3) { const O = z.jo; O.hot = st === 'strike' && z.dive; O.warm = 1; jetsFrom(h, eC, vis, eV, _b.length() > .001 && !O.hot ? _b.multiplyScalar(1 / Math.max(dt, 1e-3)).clone() : _b.copy(z.dir || eF).multiplyScalar(16).clone(), dt, O); }
    h.visorMat.emissive.setHex(tele > 0 ? 0xff2a10 : T.visor); h.visorMat.emissiveIntensity = .3 + tele * 3.5 + (tele > .7 ? Math.abs(Math.sin(G.t * 30)) * 2 : 0); h.weaponMat.emissiveIntensity = tele * 3; if (tele > 0 && !e.warned) { e.warned = true; SFX.warn(T.poise); } else if (!tele) e.warned = false;
    const W = h.warn; W.visible = st === 'windup'; if (W.visible) { W.scale.setScalar((z.dive ? 1.3 - .5 * tele : T.reach * (.3 + .5 * tele)) / h.scale); W.material.opacity = .4 + .5 * tele; W.position.set(0, vy(e) / h.scale, 0); W.quaternion.copy(vis).invert().multiply(camera.quaternion); }
    hpBar(e); if (e.bar && e.bar.g.visible) e.bar.g.position.copy(eC).addScaledVector(_a.set(0, 1, 0).applyQuaternion(camera.quaternion), 1.25 * sc); }
  function shot(e, at, dir) { const m = new THREE.Mesh(shot.g || (shot.g = new THREE.CylinderGeometry(.05, .05, .7, 6).rotateX(PI / 2)), shot.m || (shot.m = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .7, .3), fog: false }))); m.position.copy(at); m.lookAt(_c.copy(at).add(dir)); scene.add(m); bolts.push({ m, vx: dir.x * ZGT.bolt, vy: dir.y * ZGT.bolt, vz: dir.z * ZGT.bolt, life: 2.6, zg: true, dmg: e.T.dmg }); if (!sfx('gun', .8)) SFX.zap(); for (let i = 0; i < 4; i++) puffAt(at.x, at.y, at.z, dir.x * rnd(1, 5), dir.y * rnd(1, 5), dir.z * rnd(1, 5), .3, .2, 1, 1); }
  // is a point (a bolt, the end of a tether) on her? Along her body, whichever way it lies
  ZG.onHer = (p, r) => { ZG.pos(_a); _b.set(0, 1, 0).applyQuaternion(ZG.vis); const k = clamp(_c.subVectors(p, _a).dot(_b), -.75, .75); return _a.addScaledVector(_b, k).distanceTo(p) < r + .3; };

  // ---- the tether. Thrown, it flies straight; on her, it winds in, both of them come. Burn away from it, or hit the one on the other end
  const ropeM = rodM(0xd8a040, .95), hookM = new THREE.Mesh(new THREE.OctahedronGeometry(.13), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.3, .4), fog: false })); hookM.visible = false; scene.add(hookM);
  const line_ = e => S.line && S.line.on && S.line.e === e;
  function throwLine(e, at, dir) { lineOff(); S.line = { e, p: at.clone(), v: dir.clone().multiplyScalar(ZGT.line).add(_c.copy(eV).multiplyScalar(.3)), t: 0, on: false }; e.zg.line = true; hookM.visible = true; tone(520, .25, 'triangle', .05, -260); sfx('sp-push', .5, 1.5); S.strain = 0; }
  function lineOff() { const L = S.line; if (!L) return; if (L.e.zg) L.e.zg.line = false; S.line = null; ropeM.visible = hookM.visible = false; }
  ZG.lineOff = lineOff;
  function lineTick(dt) { const L = S.line; if (!L) return; L.t += dt; const e = L.e, p = player; if (!live(e) || p.state === 'down') { lineOff(); return; } cen(e, _d); const from = muz(e, _d, V());
    if (!L.on) { L.p.addScaledVector(L.v, dt); hookM.position.copy(L.p); hookM.rotation.x += dt * 14; rod(ropeM, from, L.p, .016); ropeM.visible = true; if (ZG.onHer(L.p, .55)) { if (p.state === 'dodge' || p.inv > 0) { L.t = 9; } else { L.on = true; L.t = 0; L.len = Math.max(2, C.distanceTo(from)); S.strain = 0; hurtPlayer(3, 0, 0); shake(.2); SFX.clang(); hint(GP_ON() ? 'On his line · LB and burn away, or hit him' : COARSE ? 'On his line · SPRINT away, or hit him' : 'On his line · Shift and burn away, or hit him', 3.5); } } else if (L.t > .9 || !ZG.free(L.p.x, L.p.y, L.p.z, .05)) { lineOff(); } return; }
    hookM.visible = false; rod(ropeM, from, C, .02 + .012 * Math.sin(L.t * 40) * Math.min(1, S.strain)); ropeM.visible = true; _a.subVectors(from, C); const d = _a.length(); _a.multiplyScalar(1 / (d || 1)); L.len = Math.max(1.6, L.len - 4.2 * dt); if (d > L.len) { const k = Math.min(26, (d - L.len) * 30); ZG.v.addScaledVector(_a, k * dt); e.vx -= _a.x * k * .4 * dt; e.vy -= _a.y * k * .4 * dt; e.vz -= _a.z * k * .4 * dt; L.len = Math.max(L.len, d - 1.6); }
    if (S.boost && S.wish.dot(_a) < -.1) S.strain += dt * 1.7; else if (S.wish.dot(_a) < -.3) S.strain += dt * .45; ropeM.material.color.setHex(S.strain > .55 ? 0xff5030 : 0xd8a040); if (S.strain > 1 || L.t > 4) { if (S.strain > 1) { SFX.clang(); shake(.2); spark(C.x, C.y, C.z, 0xffd090, 8, 4); ZG.v.addScaledVector(_a, -3); if (e.alive) { e.state = 'stagger'; e.st = -.3; e.zg.w.set(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)); } } lineOff(); } }
  // loose cargo gives way: bump a crate and it drifts off, turning, till it fetches up on something
  function nudge(h, dt) { const v = h.v, c = h.cargo, o = c.m.position, y = o.y - c.y0; ZG.pos(_p); _a.set(o.x, o.y, o.z).sub(_p); const d = _a.length(), R = h.r + ZGT.R + .08; if (d < R && d > .01) { _a.multiplyScalar(1 / d); const k = Math.max(1.4, ZG.v.dot(_a) * .55) - v.dot(_a); if (k > 0) { v.addScaledVector(_a, k); c.w.set(clamp(c.w.x + _a.z * k * .25, -1, 1), clamp(c.w.y + _a.x * k * .25, -1, 1), 0); } }
    if (v.lengthSq() < 1e-4) return; h.on = false; for (const q of ['x', 'y', 'z']) { const was = o[q]; o[q] += v[q] * dt; if (!ZG.free(o.x, o.y, o.z, h.r + .05)) { o[q] = was; v[q] *= -.4; } } h.on = true; c.y0 = o.y - y; v.multiplyScalar(Math.exp(-.35 * dt)); }
  ZG.tick = dt => { for (const h of riders) { ride(h); if (h.cargo && h.on) nudge(h, dt); } jetTick(dt); };
}
setTimeout(() => { Object.assign(window.QB, { ZG, ZGT, XS }); }, 0); // for scripted checks
