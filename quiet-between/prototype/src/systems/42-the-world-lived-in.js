// ================================================================ THE WORLD, LIVED IN
// Crowds that walk and notice her, Meridian's streets and the Berth Hall dressed, ship interiors with wear and
// working screens, Harbor's real ground and sea, and windows that look out on something.
const WRNG = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(MISSION.length * 7331 + 101);
const wr = (a, b) => a + WRNG() * (b - a);
// merge indexed geometries (position + normal, and their colours if every piece has them) into one draw call
function mergeGeos(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni), col = list.length && list.every(g => g.attributes.color && g.attributes.color.itemSize === 3) ? new Float32Array(nv * 3) : null; let vo = 0, io = 0;
  for (const g of list) { const p = g.attributes.position, n = g.attributes.normal; pos.set(p.array, vo * 3); if (n) nor.set(n.array, vo * 3); if (col) col.set(g.attributes.color.array, vo * 3);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io + i] = a[i] + vo; io += a.length; } else { for (let i = 0; i < p.count; i++) idx[io + i] = vo + i; io += p.count; }
    vo += p.count; g.dispose(); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (col) m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.setIndex(new THREE.BufferAttribute(idx, 1)); return m;
}
const bakeGeo = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); g.applyMatrix4(m); return g; };

// is there w by h of bare wall here, facing (nx, nz)? How far its face stands in from x, z; or null if anything's in the way: a frame, a door, a sign,
// a console. Five rays, from a metre out. solids: wallSolids(), taken once for a batch
function wallSolids() { const L = []; level.updateMatrixWorld(true); level.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && m.visible) L.push(m); }); return L; }
const _wR = new THREE.Raycaster(), _wO = new THREE.Vector3(), _wD = new THREE.Vector3();
function bareWall(L, x, y, z, nx, nz, w, h) { _wR.camera = camera; _wR.far = 1.4; let lo = 9, hi = -9; for (const [a, b] of [[0, 0], [-.5, -.5], [.5, .5], [-.5, .5], [.5, -.5]]) { _wR.set(_wO.set(x + nz * w * a + nx, y + h * b, z - nx * w * a + nz), _wD.set(-nx, 0, -nz)); const q = _wR.intersectObjects(L, false)[0]; if (!q || q.distance < .5 || !q.face || q.object.material.transparent || q.object.material.isMeshBasicMaterial) return null; lo = Math.min(lo, 1 - q.distance); hi = Math.max(hi, 1 - q.distance); }
  return hi - lo > .03 ? null : hi; }

// a weathered lump: an icosphere pushed about by noise, smooth-shaded
function lumpGeo(detail, amt, seed) { const g = new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = Math.sin(v.x * 2.1 + seed) * Math.sin(v.y * 2.7 + seed * .7) * Math.sin(v.z * 1.9 + seed * 1.3) + .5 * Math.sin(v.x * 5.3 + v.z * 4.1 + seed);
    v.multiplyScalar(1 + n * amt); if (v.y < -.3) v.y = -.3 + (v.y + .3) * .3; P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; }
// ---- crowds: people on routes. They pause, look at her as she passes, flinch when she sprints by, and run when it goes wrong
const WALKERS = [], LOOKERS = [];
function walker(o, path, opt = {}) {
  const R = opt.rnd || wr, h = humanoid({ kind: 'civ', ...o }); const w = { h, path, i: 1 % path.length, x: path[0][0], z: path[0][1], yaw: 0, sp: opt.sp || R(.9, 1.3), ph: R(0, 6), wait: R(0, 3), speed: 0, flinch: 0, gone: false, flee: opt.flee, hide: opt.hide };
  if (opt.prop) opt.prop(h); h.root.position.set(w.x, 0, w.z); WALKERS.push(w); return w;
}
const _hl = (h, x, z, yaw, k = 1) => { const a = angDiff(yaw, Math.atan2(player.x - x, player.z - z)); h.parts.head.rotation.y += clamp(a, -1.1, 1.1) * k; };
const behindCam = (x, z) => { const e = camera.matrixWorld.elements, dx = x - camera.position.x, dz = z - camera.position.z; return dx * e[8] + dz * e[10] > 3; }; // well behind the lens
// a scene with its own camera: nobody strolls between the lens and what it's looking at. Steps them aside, or skips them if they're right up against the glass
const _sh = [0, 0]; function inShot(x, z) { const r = G.ride; if (!SIDE.on || !r || !r.p || !r.l) return 0; const ax = r.l[0] - r.p[0], az = r.l[2] - r.p[2], q = ax * ax + az * az || 1, u = clamp(((x - r.p[0]) * ax + (z - r.p[2]) * az) / q, -.1, 1), dx = x - r.p[0] - ax * u, dz = z - r.p[2] - az * u, d = Math.hypot(dx, dz); if (d > 1.5) return 0; const n = Math.sqrt(q), s = Math.sign(dx * -az + dz * ax) || 1; _sh[0] = -az / n * s; _sh[1] = ax / n * s; return Math.hypot(x - r.p[0], z - r.p[2]) < .95 ? 2 : 1; }
// nobody walks through anybody, or through a stall: they keep an arm's length, and go round what's solid (05b). One who can't get to
// where he was going within a second or so thinks better of it and heads for the next place
const _wv = [0, 0]; function walkerWay(w, vx, vz, dt, fleeing) { const sp = Math.hypot(vx, vz); if (!fleeing) for (const L of [WALKERS, LOOKERS, ATW.all]) for (const o of L) { if (o === w || o.gone) continue; const ox = w.x - o.x, oz = w.z - o.z; if (ox > .8 || ox < -.8 || oz > .8 || oz < -.8) continue; const d = Math.hypot(ox, oz); if (d > .8) continue;
    const k = 1.8 * (1 - d / .8), nx = d > .02 ? ox / d : Math.cos(w.ph), nz = d > .02 ? oz / d : Math.sin(w.ph); vx += nx * k - (sp > .2 ? nz * k * .5 : 0); vz += nz * k + (sp > .2 ? nx * k * .5 : 0); } // and a little to one side, so two meeting head on go round each other
  _wv[0] = vx; _wv[1] = vz; if (!SOLID.map || SOLID.at(w.x, w.z, 1) || Math.hypot(vx, vz) < .05) return _wv; const see = Math.max(dt, .12), free = a => { const c = Math.cos(a), s = Math.sin(a), x = vx * c - vz * s, z = vx * s + vz * c; if (SOLID.at(w.x + x * see, w.z + z * see, 1) || SOLID.at(w.x + x * dt, w.z + z * dt, 1)) return false; _wv[0] = x; _wv[1] = z; return true; };
  if (free(0)) { w.side = 0; if (w.stk > 0) w.stk -= dt * .5; return _wv; } w.stk = (w.stk || 0) + dt; if (w.stk > 1.4 && !fleeing) { w.stk = 0; w.i = (w.i + 1) % w.path.length; } const q = w.side || (Math.sin(w.ph * 3) > 0 ? 1 : -1); for (const a of [.5, 1, 1.5, 2.1]) { if (free(a * q)) { w.side = q; return _wv; } if (free(-a * q)) { w.side = -q; return _wv; } } _wv[0] = _wv[1] = 0; return _wv; }
function walkersTick(dt) {
  for (const w of WALKERS) {
    if (w.gone) continue;
    const fleeing = w.flee && w.flee();
    let tx, tz, sp = w.sp;
    if (fleeing) { tx = w.hide[0]; tz = w.hide[1]; sp = 3.6; if (Math.hypot(tx - w.x, tz - w.z) < .6) { w.gone = true; w.h.root.visible = false; continue; } }
    else { if (w.wait > 0) { w.wait -= dt; sp = 0; } const p = w.path[w.i]; tx = p[0]; tz = p[1];
      if (Math.hypot(tx - w.x, tz - w.z) < .4) { w.i = (w.i + 1) % w.path.length; if (p[2]) w.wait = p[2] * wr(.6, 1.4); } }
    const dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz) || 1, pd = Math.hypot(player.x - w.x, player.z - w.z);
    let vx = dx / d * sp, vz = dz / d * sp;
    { const q = streetTick(w, dt, pd, fleeing); if (q) { const m = q === 'in' && w.meet.o, e = m ? Math.hypot(m.x - w.x, m.z - w.z) || 1 : 1; vx = m ? (m.x - w.x) / e * .6 : 0; vz = m ? (m.z - w.z) / e * .6 : 0; } else if (!fleeing && w.lsp !== undefined) { const ax = (w.lx ?? tx) - w.x, az = (w.lz ?? tz) - w.z, e = Math.hypot(ax, az) || 1, sp2 = Math.min(w.lsp, e * 4); vx = ax / e * sp2; vz = az / e * sp2; if (w.tag && !w.it) w.lx = w.lz = undefined; } } // stopped to talk, keeping up with somebody, or it (42d)
    if (pd < 1.2 && !fleeing) { const ax = (w.x - player.x) / (pd || 1), az = (w.z - player.z) / (pd || 1); vx = vx * .3 + ax * 1.2; vz = vz * .3 + az * 1.2; } // make room for her
    if (player.sprinting && pd < 2.6 && w.flinch <= 0 && !fleeing) w.flinch = .55;
    if (w.h.cls !== 'berthed' && w.h.cls !== 'escort' && !fleeing) for (const o of WALKERS) if (o.h.cls === 'berthed' && !o.gone) { const ox = w.x - o.x, oz = w.z - o.z, od = Math.hypot(ox, oz); if (od < 2.4 && od > .01) { vx += ox / od * 1.6 * (1 - od / 2.4); vz += oz / od * 1.6 * (1 - od / 2.4); } } // everyone makes room for the Berthed
    { const k = fleeing ? 0 : inShot(w.x, w.z); if (k) { vx = _sh[0] * 1.9; vz = _sh[1] * 1.9; } if (k === 2) { w.h.root.visible = false; w.shot = 1; } else if (w.shot) { w.shot = 0; w.h.root.visible = true; } }
    walkerWay(w, vx, vz, dt, fleeing); vx = _wv[0]; vz = _wv[1];
    w.speed = damp(w.speed, Math.hypot(vx, vz), 6, dt); w.x += vx * dt; w.z += vz * dt;
    if (Math.hypot(vx, vz) > .2 && !w.meet) w.yaw = w.yaw + angDiff(w.yaw, Math.atan2(vx, vz)) * Math.min(1, dt * 6);
    w.ph += dt * strideRate(w.speed * 1.3); w.h.root.position.set(w.x, 0, w.z); w.h.root.rotation.y = w.yaw;
    if (!renderer.shadowMap.enabled && behindCam(w.x, w.z)) { w.held = (w.held || 0) + dt; if (w.flinch > 0) w.flinch -= dt; continue; } // nobody's looking: they keep walking, but the body isn't worked out until they're in view
    w.h.pose(poseFor({ state: 'idle', t: G.t, phase: w.ph, speed: w.speed, h: w.h }), 8, dt + (w.held || 0)); w.held = 0;
    if (w.flinch > 0) { w.flinch -= dt; w.h.tilt.rotation.x = -Math.sin(Math.min(1, w.flinch / .55) * Math.PI) * .25; } else w.h.tilt.rotation.x = 0;
    if (pd < 5 && !fleeing && !w.meet) _hl(w.h, w.x, w.z, w.yaw, pd < 2.5 ? 1 : .6);
  }
  for (const l of LOOKERS) { standAbout(l.h, dt); const pd = Math.hypot(player.x - l.x, player.z - l.z); if (pd < 5) _hl(l.h, l.x, l.z, l.yaw, .8); if (pd < 2.8 && !l.greeted && l.h.mine && !capCur && G.input && !player.sprinting) { l.greeted = true; gest(l.h, 'nod'); } }
}
const signTex = (text, bg, fg, w = 256, h = 64, font = 30) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.globalAlpha = .5; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.globalAlpha = 1; g.fillStyle = fg; g.font = `bold ${font}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2); }, false);
// a facade: a block of flats with a grid of windows, some lit; the lit ones glow through the bloom
function facadeTex(seed, lit = .35) { // 7.5 m wide x 15 m tall: plaster and plate, framed windows with sills, curtains, a few lit
  const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(seed), W = 512, H = 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const e = document.createElement('canvas'); e.width = W; e.height = H; const ge = e.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  const base = ['#4a4640', '#3e4246', '#4c4238', '#40403c'][seed % 4]; g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,240,220'},${r() * .05})`; g.beginPath(); g.ellipse(r() * W, r() * H, 6 + r() * 60, 4 + r() * 30, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { const x = r() * W, gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,14,8,.25)'); g.fillStyle = gr; g.fillRect(x, r() * H * .5, 2 + r() * 6, H); } // streaks of grime
  const fl = 218; for (let y = H - fl; y > -fl; y -= fl) {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + fl - 14, W, 14); g.fillStyle = 'rgba(255,240,220,.06)'; g.fillRect(0, y + fl - 16, W, 2); // floor band
    for (let k = 0; k < 3; k++) { const x = 40 + k * 170 + (r() - .5) * 10, wy = y + 50, ww = 70 + (r() < .2 ? 40 : 0), wh = 104, on = r() < lit, warm = r() < .85;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 6, wy - 6, ww + 12, wh + 16); // reveal
      if (on) { const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, warm ? '#f3c27a' : '#b8d8ee'); gr.addColorStop(1, warm ? '#a8642a' : '#5a7a98'); g.fillStyle = gr; }
      else g.fillStyle = '#16181b';
      g.fillRect(x, wy, ww, wh);
      if (on) { g.fillStyle = warm ? 'rgba(120,50,30,.55)' : 'rgba(40,60,90,.5)'; g.fillRect(x, wy, ww * (.15 + r() * .3), wh); // a curtain half drawn
        const eg = ge.createLinearGradient(0, wy, 0, wy + wh); eg.addColorStop(0, warm ? 'rgba(255,190,110,.95)' : 'rgba(150,200,240,.8)'); eg.addColorStop(1, warm ? 'rgba(160,80,30,.6)' : 'rgba(60,90,130,.5)'); ge.fillStyle = eg; ge.fillRect(x, wy, ww, wh); }
      g.strokeStyle = '#26282b'; g.lineWidth = 4; g.strokeRect(x, wy, ww, wh); g.beginPath(); g.moveTo(x + ww / 2, wy); g.lineTo(x + ww / 2, wy + wh); g.moveTo(x, wy + wh * .38); g.lineTo(x + ww, wy + wh * .38); g.stroke();
      g.fillStyle = '#5a5650'; g.fillRect(x - 8, wy + wh + 2, ww + 16, 7); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 8, wy + wh + 9, ww + 16, 6); } } // sill and its shadow
  const t = new THREE.CanvasTexture(c), te = new THREE.CanvasTexture(e); t.colorSpace = te.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = te.wrapS = te.wrapT = THREE.RepeatWrapping; t.anisotropy = te.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: .7, roughness: .92, metalness: .05 });
}

const LEDGE = mat(null, 0x55514a, .85, .2);
function block(x, z, w, d, h, m, parent = level) { const b = new THREE.Mesh(boxGeo(w, h, d, 1, .12), m); b.position.set(x, h / 2, z);
  const sx = x > 0 ? -1 : x < 0 ? 1 : 0; // the face toward the street
  if (sx) { for (let y = 3.2; y < h - 1; y += 3.2) if (WRNG() < .45) { const L = wr(1.6, Math.min(3.4, d * .8)), zz = z + wr(-d / 2 + L / 2, d / 2 - L / 2); box(.55, .1, L, LEDGE, x + sx * (w / 2 + .27), y - .25, zz, parent); box(.04, .5, L, M.beam, x + sx * (w / 2 + .52), y + .02, zz, parent); } }
  box(w + .2, .35, d + .2, LEDGE, x, h + .17, z, parent); if (WRNG() < .5) box(wr(1, 2), wr(1, 2.4), wr(1, 2), M.beam, x + wr(-w / 4, w / 4), h + .9, z + wr(-d / 4, d / 4), parent);
  const uv = b.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(w, d) / 7.5, uv.getY(i) * h / 15); parent.add(b); return b; }
// bunting: a sagging line of pennants, optionally with paper lanterns
function bunting(x0, z0, x1, z1, y, cols, lanterns) {
  const n = Math.max(4, Math.round(Math.hypot(x1 - x0, z1 - z0) / .55)), geos = cols.map(() => []);
  const lg = []; for (let i = 0; i <= n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * .9, x = lerp(x0, x1, t), z = lerp(z0, z1, t), yy = y - sag, ang = Math.atan2(x1 - x0, z1 - z0);
    if (i < n) geos[i % cols.length].push(bakeGeo(new THREE.ConeGeometry(.16, .38, 3), x, yy - .2, z, Math.PI, ang, 0, 1, 1, .15));
    if (lanterns && i % 3 === 1) lg.push(bakeGeo(new THREE.SphereGeometry(.13, 8, 6), x, yy - .32, z)); }
  geos.forEach((gs, k) => { if (gs.length) level.add(new THREE.Mesh(mergeGeos(gs), new THREE.MeshStandardMaterial({ color: cols[k], roughness: .9, side: THREE.DoubleSide }))); });
  if (lg.length) { const m = new THREE.Mesh(mergeGeos(lg), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb060).multiplyScalar(1.6) })); level.add(m); return m; }
}
const STEAM = [];
// a paper lantern hung from the hand on a loop of wire
let _hlG; function handLantern(h, m) { _hlG = _hlG || mergeGeos([bakeGeo(new THREE.LatheGeometry([[.03, -.13], [.075, -.09], [.095, -.03], [.1, .02], [.085, .08], [.035, .12]].map(p => new THREE.Vector2(...p)), 9), 0, -.22, .02), bakeGeo(new THREE.CylinderGeometry(.004, .004, .12, 4), 0, -.05, .02)]); const l = new THREE.Mesh(_hlG, m); l.position.set(0, -.04, .04); h.hand.add(l); return l; }
if (MW || LM) {
  for (const [x, z] of [[-7.9, -3.3], [7.9, -4.3]]) STEAM.push({ x, y: 1.35, z, t: 0 }); // the noodle pot and the urn; the streets themselves are 43b
  // the square's people: walking the stalls with lanterns, then running for the bulkhead's far side when the air goes
  const cc = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e], [0x5a3a5a, 0x241a24]];
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb060).multiplyScalar(1.5) });
  const lamp = h => { handLantern(h, lampMat); };
  const routes = [[[-6, -1.5, 2], [-6.4, -6, 1], [-6, -12, 2], [-2, -12.6], [2, -12.8, 1], [6.2, -12, 2], [6.4, -6, 1], [6, -1.5, 2], [2, -1, 0], [-2, -1]],
    [[-2.5, -4.5], [2.5, -5, 3], [3, -9.5], [-2.8, -9.8, 3]], [[7, -2.5, 3], [7, -13, 2], [-7, -13, 3], [-7, -2.5, 2]], [[-1.5, -13.2, 4], [1.5, -13.2, 4]],
    [[5, -7.5, 5], [-5, -8, 5]], [[-7, -5, 2], [-3, -2.5, 3], [3, -2.5, 2], [7, -5, 3]]];
  const n = HR ? 0 : COARSE ? 8 : 13; // nobody's out, the nights she goes back (hour.js)
  for (let i = 0; i < n; i++) { const r0 = routes[i % routes.length], off = wr(-.6, .6), path = (i % 2 ? [...r0].reverse() : r0).map(p => [p[0] + off, p[1] + wr(-.4, .4), p[2]]); const k = (WRNG() * path.length) | 0;
    const c = cc[i % cc.length]; walker({ suit: c[0], trim: c[1], visor: 0x2a1c10, scale: wr(.86, 1) }, [...path.slice(k), ...path.slice(0, k)], { prop: WRNG() < .7 && MW ? lamp : null, flee: () => MWS.phase !== 'festival', hide: [wr(-6, 6), 2.5] }); }
}
if (BH) {
  // chandeliers down the hall, from the Patience's old bridge lamps
  const gold = mat(null, 0xc9a24f, .3, .9), bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0d0).multiplyScalar(1.8) });
  for (const z of [-5, -12, -19]) { const g = new THREE.Group(); g.position.set(0, 8, z); level.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, .06, 6, 32), gold); ring.rotation.x = Math.PI / 2; g.add(ring); box(.04, 2, .04, gold, 0, 1, 0, g);
    const bg = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bg.push(bakeGeo(new THREE.SphereGeometry(.07, 8, 6), Math.cos(a) * 1.4, .1, Math.sin(a) * 1.4)); } g.add(new THREE.Mesh(mergeGeos(bg), bulb)); }
  // waiters with trays, working the room
  const tray = h => { const t = box(.36, .03, .36, mat(null, 0xc0c4c8, .3, .9), 0, 0, .12, h.hand); for (const x of [-.08, .08]) box(.05, .14, .05, new THREE.MeshBasicMaterial({ color: 0xe8d8a8, transparent: true, opacity: .7 }), x, .08, 0, t); };
  if (!RK) for (const path of [[[-6, -9, 1], [-1, -9.5], [0, -14, 1], [5.6, -16.5, 2], [5.6, -9, 1]], [[6, -19, 2], [0, -17], [-6, -19.5, 2], [-5.5, -12, 1]], [[-1.2, -2.5, 3], [1.2, -10, 2], [-1.2, -15, 2]]])
    walker({ suit: 0xe8e4dc, trim: 0x1a1a1e, visor: 0x2a2a30, scale: .95 }, path, { prop: tray, sp: .9 });
}
if (TG) for (const c of Object.values(typeof CREW !== 'undefined' ? CREW : {})) LOOKERS.push(c);
// ---- ship interiors: worn walkways, stencils, cable runs, working consoles, vents, netted cargo, ore underfoot
const SCREENS = [], VENTS = [];
function liveScreen(kind) { // a console screen that redraws itself: telemetry, a scope trace, a status board
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = { c, g: c.getContext('2d'), t, kind, tick: wr(0, .2), ph: wr(0, 6), lines: [] }; SCREENS.push(s); return t;
}
function screensTick(dt) {
  for (const s of SCREENS) { s.tick -= dt; if (s.tick > 0) continue; s.tick = .22; s.ph += .22; const g = s.g, w = 256, h = 160;
    g.fillStyle = '#06120e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d4a38'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    const col = s.kind === 2 ? '#ffb347' : '#5ff0a8';
    if (s.kind === 0) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < w; x += 4) { const y = h / 2 + Math.sin(x * .05 + s.ph * 3) * 30 * Math.sin(s.ph * .7) + Math.sin(x * .21 + s.ph * 7) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    else { if (s.lines.length > 9 || Math.random() < .5) s.lines.shift(); s.lines.push(['FLUX', 'P-REG', 'TRIM', 'HULL', 'CELL', 'ORE', 'SPIN', 'AIR'][Math.random() * 8 | 0] + ' ' + (Math.random() * 999 | 0).toString().padStart(3, '0') + (Math.random() < .1 ? '  !' : ''));
      g.fillStyle = col; g.font = '15px monospace'; s.lines.forEach((l, i) => g.fillText(l, 12, 22 + i * 15));
      for (let i = 0; i < 5; i++) { const v = .5 + .5 * Math.sin(s.ph * (1 + i * .3) + i); g.fillRect(170 + i * 16, h - 12 - v * 90, 10, v * 90); } }
    s.t.needsUpdate = true; }
}
{
  const stencilTex = (txt, col = '#e8e0c8') => canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = col; g.font = 'bold 64px monospace'; { const tw = g.measureText(txt).width; if (tw > w - 16) g.font = `bold ${Math.floor(64 * (w - 16) / tw)}px monospace`; } /* the long ones lost their first and last letters */ g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .8})`; g.fillRect(Math.random() * w, Math.random() * h, Math.random() * 10, Math.random() * 4); } }, false);
  const wearTex = canvasTex(64, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = w / 2 + (Math.random() + Math.random() - 1) * w * .4; g.fillStyle = `rgba(${Math.random() < .35 ? '255,250,240' : '0,0,0'},${Math.random() * .05})`; g.fillRect(x, Math.random() * h, 1 + Math.random() * 2, 20 + Math.random() * 80); } }, true);
  const netTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(120,112,90,.95)'; g.lineWidth = 1.6; for (let i = -w; i < w * 2; i += 21) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); } }, true);
  const ventTex = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#22262a'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b0d0f'; for (let y = 6; y < h - 4; y += 8) g.fillRect(6, y, w - 12, 4); g.strokeStyle = '#4a5056'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); }, false);
  const ventM = new THREE.MeshStandardMaterial({ map: ventTex, roughness: .6, metalness: .6 }), cab = [], ore = [], wearM = new THREE.MeshBasicMaterial({ map: wearTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const consoleM = mat(null, 0x2a2f34, .55, .6), netM = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, alphaTest: .2 });
  const STEN = { hold1: ['HOLD 1', 'MAX LOAD 4000 T'], hold2: ['HOLD 2', 'NO NAKED LIGHTS'], engine: ['ENGINE HALL', 'BURN ZONE · CLEAR'], bridge: ['BRIDGE'], airlock: ['DORSAL LOCK', 'SUIT CHECK'], bay: ['DROP BAY', 'MIND THE SKIFF'], mess: ['MESS', 'WASH YOUR CUP'], vaults: ['THE VAULTS', 'DEPOSITS · ROLL'], car: ['SPOKE CAR 3', 'HOLD THE RAIL'], hull: ['VOYAGE STORE 7', 'PRESERVE · DO NOT OPEN'], bunker: ['SURVEY 12', 'FILTERS IN · FILTERS OUT'], hall: TF ? ['PROCESSOR 6', 'ATMOSPHERE WORKS'] : [], archive: ['RECORDS', 'QUIET PLEASE'] };
  const solids = OWNROOMS ? [] : wallSolids(); for (const [key, r] of Object.entries(ROOMS)) {
    if (r.corr || r.open || !r.strip || OWNROOMS) continue; // Chapters Two and Four dress their own rooms
    const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    // a path worn into the deck by three centuries of boots, down the middle
    const wear = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.4, w * .4), d - .6), wearM); wear.rotation.x = -Math.PI / 2; wear.position.set(cx, .006, cz); level.add(wear);
    // stencils on the walls, chipped
    const conS = r.window && r.window.side === 'x1' ? -1 : 1, conZ = cz + d * .18, con = !['bridge', 'mess', 'car', 'archive', 'airlock'].includes(key) && !(OX && key === 'hold1'); /* not in the Ox's hold one: the galley door is on that wall */ // where the console's going to stand
    const st = STEN[key] || [];
    st.forEach((txt, i) => { const side = i % 2 ? 1 : -1, x = side < 0 ? r.x0 + .03 : r.x1 - .03, winSide = r.window && r.window.side === (side < 0 ? 'x0' : 'x1');
      if (winSide) return; const W_ = i ? 2.2 : 2.6, H_ = i ? .55 : .65, y = i ? 1.3 : 2.2; let z = r.z1 - 3.5 - i * .1, on = null; for (let k = 0; k < 24 && on === null; k++) { const q = r.z1 - 3.5 - i * .1 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .5; if (q > r.z1 - 1.5 || q < r.z0 + 1.5 || con && side === conS && Math.abs(q - conZ) < W_ / 2 + .7) continue; on = bareWall(solids, side < 0 ? r.x0 : r.x1, y, q, -side, 0, W_, H_); z = q; } if (on === null) return; // on a clear stretch of wall, or not at all: not half behind a door frame
      const m = new THREE.Mesh(new THREE.PlaneGeometry(i ? 2.2 : 2.6, i ? .55 : .65), new THREE.MeshBasicMaterial({ map: stencilTex(txt, i ? '#d9a21b' : '#e8e0c8'), transparent: true, depthWrite: false, opacity: .75 }));
      m.position.set(side < 0 ? r.x0 + on + .012 : r.x1 - on - .012, y, z); m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(m); });
    // cable runs sagging between the ribs on both walls (cables, not pipework: bundles of power and data lines)
    for (const side of [-1, 1]) { if (r.h < 3.5) continue; const x = side < 0 ? r.x0 + .42 : r.x1 - .42;
      for (let z = r.z1 - 2; z - 3 > r.z0 + .5; z -= 3) for (const [dy, sag, rad] of [[-.75, .35, .03], [-.85, .5, .022]]) {
        const y = r.h + dy, curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y, z), new THREE.Vector3(x, y - sag * 2, z - 1.5), new THREE.Vector3(x, y, z - 3));
        cab.push(new THREE.TubeGeometry(curve, 8, rad, 4, false)); } }
    // a console with a working screen, on the wall without a window
    if (con) { const side = conS, x = side < 0 ? r.x0 + .35 : r.x1 - .35, z = conZ;
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(g);
      box(1.2, 1, .5, consoleM, 0, .5, 0, g); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1, .62), new THREE.MeshBasicMaterial({ map: liveScreen((WRNG() * 3) | 0), color: new THREE.Color(1.3, 1.3, 1.3) }));
      scr.position.set(0, 1.3, -.05); scr.rotation.x = -.35; g.add(scr); box(1.2, .7, .1, consoleM, 0, 1.3, -.2, g).rotation.x = -.35;
      blockers.push({ x0: x - .4, x1: x + .4, z0: z - .65, z1: z + .65 }); }
    // vents high on the walls that breathe out a little dust
    if (r.h >= 4) for (const side of [-1, 1]) { const x = side < 0 ? r.x0 + .04 : r.x1 - .04, z = r.z0 + d * (side < 0 ? .3 : .7);
      if (r.window && r.window.side === (side < 0 ? 'x0' : 'x1') && z > r.window.a0 && z < r.window.a1) continue;
      const v = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), ventM); v.position.set(x, r.h - 1.5, z); v.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(v);
      VENTS.push({ x: x - side * .15, y: r.h - 1.6, z, dir: -side, t: wr(0, 2) }); }
    // holds and bays: cargo netted against the wall, and ore spilt across the deck
    if (/hold|bay|bunker|hull|engine/.test(key)) {
      const side = r.window && r.window.side === 'x0' ? 1 : -1, x = side < 0 ? r.x0 + .75 : r.x1 - .75, z = r.z1 - d * .62;
      const sg = new THREE.Group(); sg.position.set(x, 0, z); level.add(sg);
      for (let i = 0; i < 5; i++) { const s = wr(.7, 1); box(s, s, s, M.crate, wr(-.15, .15), (i < 3 ? s / 2 : s * 1.5), (i % 3 - 1) * 1.05, sg, 1).rotation.y = wr(-.2, .2); }
      netTex.repeat.set(3, 2); const net = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), netM); net.position.set(-side * .62, 1.1, 0); net.rotation.y = Math.PI / 2; sg.add(net);
      blockers.push({ x0: x - .65, x1: x + .65, z0: z - 1.7, z1: z + 1.7, y1: 2 });
      if (OX || RN || HL) for (let i = 0; i < (/hold/.test(key) ? 46 : 14); i++) { const a = WRNG() * 6.28, rr = Math.pow(WRNG(), .6) * 2.2;
        ore.push([r.x0 + 1 + WRNG() * (w - 2), .04, r.z0 + 1 + WRNG() * (d - 2), wr(.06, .16)]); }
    }
  }
  if (cab.length) level.add(new THREE.Mesh(mergeGeos(cab), new THREE.MeshStandardMaterial({ color: 0x141618, roughness: .55, metalness: .2 })));
  if (ore.length) { const im = new THREE.InstancedMesh(lumpGeo(1, .35, 5), new THREE.MeshStandardMaterial({ color: 0x5a3a2a, roughness: .45, metalness: .6 }), ore.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); ore.forEach(([x, y, z, s], i) => { m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(wr(0, 3), wr(0, 3), 0)), new THREE.Vector3(s, s * .7, s)); im.setMatrixAt(i, m4); }); im.castShadow = true; im.receiveShadow = true; level.add(im); }
}
// soft contact shading where floors and ceilings meet walls: corners stop looking like two boxes touching
{
  const pos = [], col = [], idx = []; let n = 0;
  const quad = (a, b, c, d, al) => { for (const [p, k] of [[a, al], [b, al], [c, 0], [d, 0]]) { pos.push(...p); col.push(0, 0, 0, k); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; };
  for (const r of Object.values(ROOMS)) {
    const { x0, x1, z0, z1 } = r, h = r.h, W = .65, e = .012, F = .004;
    if (r.open) { if (!r.wallH) continue; for (const x of [x0, x1]) { const s = x === x0 ? 1 : -1; quad([x + s * e, F, z0], [x + s * e, F, z1], [x + s * W, F, z1], [x + s * W, F, z0], .4); quad([x + s * e, 0, z0], [x + s * e, 0, z1], [x + s * e, .6, z1], [x + s * e, .6, z0], .35); } continue; }
    const sides = r.corr ? ['x0', 'x1'] : ['x0', 'x1', 'z0', 'z1'];
    for (const sd of sides) {
      const isX = sd[0] === 'x', v = r[sd], sgn = sd[1] === '0' ? 1 : -1, a0 = isX ? z0 : x0, a1 = isX ? z1 : x1;
      const P = (along, y, off) => isX ? [v + sgn * off, y, along] : [along, y, v + sgn * off];
      quad(P(a0, F, e), P(a1, F, e), P(a1, F, W), P(a0, F, W), .45); // floor
      quad(P(a0, h - F, e), P(a1, h - F, e), P(a1, h - F, W * 1.2), P(a0, h - F, W * 1.2), .5); // ceiling
      if (isX && !(r.window && r.window.side === sd && r.window.y0 < .8)) { quad(P(a0, 0, e), P(a1, 0, e), P(a1, .7, e), P(a0, .7, e), .38); quad(P(a0, h, e), P(a1, h, e), P(a1, h - .7, e), P(a0, h - .7, e), .4); }
    }
  }
  if (n) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, side: THREE.DoubleSide })); m.renderOrder = 1; level.add(m); }
}
// dust hanging in the air indoors, catching the light cones
const IDUST = (() => { if (HB && !Object.values(ROOMS).some(r => r.strip)) return null; const N = COARSE ? 140 : 260, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) p.set([wr(-9, 9), wr(.2, 4), wr(-9, 9)], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const tex = canvasTex(32, 32, (gg) => { const gr = gg.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 32, 32); }, false);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: tex, color: 0xd8d0c0, size: .045, transparent: true, opacity: .5, depthWrite: false })); m.frustumCulled = false; scene.add(m); return { m, p }; })();
function interiorTick(dt) {
  screensTick(dt);
  for (const v of VENTS) { v.t -= dt; if (v.t <= 0 && Math.abs(v.z - player.z) < 14) { v.t = wr(.6, 1.6); puff(v.x, v.y, v.z, 0xa8a49a, 1, 1.1, 2.6, -.1); const p = PUFFS[PUFFS.length - 1]; if (p) { p.vx = v.dir * .5; p.vz = 0; p.o0 = .07; } } }
  for (const s of STEAM) { s.t -= dt; if (s.t <= 0) { s.t = wr(.25, .5); puff(s.x, s.y + 1.2, s.z, 0xe8e8e4, 1, .5, 2.4, .7); const p = PUFFS[PUFFS.length - 1]; if (p) p.o0 = .28; } }
  if (IDUST) { const inside = !HB || player.z < (HBS.insideZ ?? -1e9); IDUST.m.visible = inside && !(MW || MF || LM);
    if (IDUST.m.visible) { const p = IDUST.p, cx = camera.position.x, cz = camera.position.z; for (let i = 0; i < p.length; i += 3) { let x = p[i] + Math.sin(G.t * .3 + i) * dt * .08, y = p[i + 1] + dt * .03 * Math.sin(G.t * .2 + i * .7), z = p[i + 2] + dt * .05;
      if (x - cx > 9) x -= 18; if (x - cx < -9) x += 18; if (z - cz > 9) z -= 18; if (z - cz < -9) z += 18; if (y > 4.2) y = .2; p[i] = x; p[i + 1] = y; p[i + 2] = z; } IDUST.m.geometry.attributes.position.needsUpdate = true; } }
}
// ---- Harbor's ground: dunes and rises past the work site, rock outcrops, salt crust, puddles that ring in the
// rain, a sea that moves and breaks on the rime, and grit that blows across everything
const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); return lerp(lerp(h(xi, zi), h(xi + 1, zi), u), lerp(h(xi, zi + 1), h(xi + 1, zi + 1), u), v); };
const fbm = (x, z) => vnoise(x, z) * .55 + vnoise(x * 2.1, z * 2.1) * .28 + vnoise(x * 4.3, z * 4.3) * .17;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TERRA = {};
if (HB && !LD) {
  const PB = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; for (const r of Object.values(ROOMS)) { PB.x0 = Math.min(PB.x0, r.x0 - 4); PB.x1 = Math.max(PB.x1, r.x1 + 4); PB.z0 = Math.min(PB.z0, r.z0 - 4); PB.z1 = Math.max(PB.z1, r.z1 + 4); }
  if (HL) PB.x1 = 21; PB.x0 = Math.min(PB.x0, -16); PB.z1 = Math.max(PB.z1, 8);
  TERRA.PB = PB;
  const hgt = (x, z) => { const d = Math.max(0, PB.x0 - x, x - PB.x1, PB.z0 - z, z - PB.z1); let h = 0;
    if (d > 0) { const k = smooth(0, 50, d), n = fbm(x * .014, z * .014); h = k * (2.5 + 11 * n) + smooth(0, 20, d) * Math.sin(x * .11 + z * .05 + n * 6) * (.6 + 1.4 * n); }
    if (HL) h = lerp(h, -2.6, smooth(20.5, 34, x));
    if (ES) h = lerp(h, -3.4, smooth(-41.5, -56, z + 1.6 * Math.sin(x * .13))); // the beach runs down into it
    if (CO) h = lerp(h, -46, smooth(-101, -160, z)); // the edge: the land falls away and the storm wall stands clear from its foot up
    if (CO) h -= 26 * smooth(-54.5, -60, z) * (1 - smooth(-70, -75, z)); // the cut: bare rock and a long way down, crossed by one bridge (22c dresses the sides)
    return h - .04; };
  TERRA.h = hgt;
  const S = COARSE ? 150 : 210, geo = new THREE.PlaneGeometry(900, 900, S, S); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -60);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), salt = new THREE.Color(1.32, 1.27, 1.12), wet = new THREE.Color(.62, .6, .52), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = hgt(x, z); P.setY(i, y);
    const sn = fbm(x * .05 + 40, z * .05), shore = HL ? smooth(15, 21, x) * (1 - smooth(23, 27, x)) : 0;
    c.setRGB(1, 1, 1).lerp(salt, clamp(smooth(.58, .72, sn) * .8 + shore * .7, 0, 1)).lerp(wet, smooth(-.5, -2, y) * .6).multiplyScalar(.85 + fbm(x * .2, z * .2) * .3); if (CO && z > -80 && z < -50) c.multiplyScalar(lerp(1, .1, smooth(-1, -9, y))); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const gt = TEX.ground.clone(); gt.needsUpdate = true; gt.repeat.set(150, 150);
  TERRA.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: gt, vertexColors: true, roughness: 1, metalness: 0 })); TERRA.mesh.receiveShadow = true; scene.add(TERRA.mesh);
  // outcrops: weathered stone shouldered out of the dunes, a few in clusters near the site's edge
  const N = COARSE ? 60 : 110, im = new THREE.InstancedMesh(lumpGeo(3, .32, 11), new THREE.MeshStandardMaterial({ color: 0x6a5c44, roughness: .95, metalness: .05 }), N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
  for (let t = 0; t < N * 6 && k < N; t++) { const x = wr(-300, 300), z = wr(-380, 260), d = Math.max(PB.x0 - x, x - PB.x1, PB.z0 - z, z - PB.z1); if (d < 3 || (HL && x > 18) || x > -18 && x < 12 && z > 0 && z < 21 /* where the landing is filmed from */) continue;
    const big = d > 25 && WRNG() < .3, s = big ? wr(4, 12) : wr(.6, 3); m4.compose(new THREE.Vector3(x, hgt(x, z) + s * .15, z), q.setFromEuler(e.set(wr(-.3, .3), wr(0, 6), wr(-.3, .3))), new THREE.Vector3(s * wr(.8, 1.6), s * wr(.45, .9), s * wr(.8, 1.4))); im.setMatrixAt(k++, m4); }
  im.count = k; im.castShadow = true; im.receiveShadow = true; scene.add(im);
}
if (HB) {
  // puddles on the work site: mirrors of the sky, rings when the rain hits them
  TERRA.pud = []; const pm = new THREE.MeshStandardMaterial({ color: 0x3a362a, roughness: .04, metalness: .9, envMap: ENV.rt.texture, envMapIntensity: 1.1, transparent: true, opacity: .82, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  for (let t = 0; t < 80 && TERRA.pud.length < 11; t++) { const r = Object.values(ROOMS).filter(o => o.open && o.floor === 'ground')[t % 3] || Object.values(ROOMS)[0]; if (!r || !r.open) continue;
    const x = wr(r.x0 + 1.5, r.x1 - 1.5), z = wr(r.z0 + 1.5, r.z1 - 1.5); if (USES.some(u => Math.hypot(u.x - x, u.z - z) < 2.2) || POOLS.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 1.5) || Math.hypot(x, z + 1) < 4.5 || TERRA.pud.some(p => Math.hypot(p.x - x, p.z - z) < 3)) continue;
    const rad = wr(.5, 1.3), g = new THREE.CircleGeometry(rad, 18), P = g.attributes.position; for (let i = 1; i < P.count; i++) { const f = .75 + .5 * vnoise(i * .9, rad * 7); P.setXY(i, P.getX(i) * f * 1.3, P.getY(i) * f); }
    const m = new THREE.Mesh(g, pm); m.rotation.x = -Math.PI / 2; m.rotation.z = wr(0, 3); m.position.set(x, .008, z); scene.add(m); TERRA.pud.push({ x, z, r: rad }); }
  TERRA.rip = []; const rg = new THREE.RingGeometry(.8, 1, 20).rotateX(-Math.PI / 2);
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xe8e0c0, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); TERRA.rip.push({ m, t: 1 }); }
  // the sea: a moving surface near the shore, waves summed in the vertex shader, and foam working at the rime
  if (HBS.sea && HBS.sea.visible) {
    TERRA.uT = { value: 0 };
    const sm = new THREE.MeshStandardMaterial({ color: 0x34433d, roughness: .16, metalness: .6, envMap: ENV.rt.texture, envMapIntensity: .8 });
    sm.onBeforeCompile = sh => { sh.uniforms.uT = TERRA.uT;
      sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader
        .replace('#include <beginnormal_vertex>', `vec2 wp = position.xy; float a1 = dot(wp, vec2(.30, .10)) + uT * 1.2, a2 = dot(wp, vec2(-.25, .55)) + uT * 1.9, a3 = dot(wp, vec2(.9, -1.1)) + uT * 3.1;
          float wh = .22 * sin(a1) + .11 * sin(a2) + .04 * sin(a3);
          vec2 dh = .22 * cos(a1) * vec2(.30, .10) + .11 * cos(a2) * vec2(-.25, .55) + .04 * cos(a3) * vec2(.9, -1.1);
          vec3 objectNormal = normalize(vec3(-dh.x, -dh.y, 1.0));
          #ifdef USE_TANGENT
          vec3 objectTangent = vec3(1., 0., 0.);
          #endif`)
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.xy, position.z + wh);'); };
    const near = new THREE.Mesh(new THREE.PlaneGeometry(260, 420, COARSE ? 90 : 140, COARSE ? 140 : 220), sm); near.rotation.x = -Math.PI / 2;
    if (LD || ES) near.position.set(0, -.62, -170); else near.position.set(150, -.62, -60);
    scene.add(near); TERRA.sea = near;
    if (HL) { const ft = canvasTex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,245,${Math.random() * .55})`; g.fillRect(Math.random() * w, Math.random() * h * (Math.random() < .6 ? .5 : 1), Math.random() * 30 + 4, Math.random() * 3 + 1); } }, true);
      ft.repeat.set(40, 1); TERRA.foam = new THREE.Mesh(new THREE.PlaneGeometry(4, 500), new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: .55, depthWrite: false, color: 0xe8e2c8 }));
      TERRA.foam.rotation.x = -Math.PI / 2; TERRA.foam.rotation.z = Math.PI / 2; TERRA.foam.position.set(24, -.42, -60); TERRA.foamTex = ft; scene.add(TERRA.foam);
      ft.rotation = 0; }
  }
  // grit on the wind: short low streaks racing across the ground
  { const N = COARSE ? 90 : 170, p = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const x = wr(-20, 20), y = wr(.03, .7), z = wr(-20, 20); p.set([x, y, z, x + .5, y, z + .1], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    TERRA.grit = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xd8c898, transparent: true, opacity: .32, depthWrite: false })); TERRA.grit.frustumCulled = false; TERRA.gp = p; scene.add(TERRA.grit); }
}
function terrainTick(dt) {
  if (!HB) return;
  if (TERRA.uT) TERRA.uT.value += dt;
  if (TERRA.foam) { const w = Math.sin(G.t * 1.2); TERRA.foam.position.x = 23.6 + w * .7; TERRA.foam.material.opacity = .35 + .25 * (1 - Math.abs(w)); TERRA.foamTex.offset.x += dt * .02; }
  const raining = HBS.rainMesh && HBS.rainMesh.visible, outside = player.z > (HBS.insideZ ?? -1e9);
  if (raining && TERRA.pud && TERRA.pud.length) { TERRA.ripAcc = (TERRA.ripAcc || 0) + dt * (EVS && EVS.stormT > 0 ? 40 : 22);
    while (TERRA.ripAcc > 1) { TERRA.ripAcc--; const pd = TERRA.pud[(Math.random() * TERRA.pud.length) | 0]; if (Math.hypot(pd.x - player.x, pd.z - player.z) > 22) continue; const r = TERRA.rip.find(o => o.t >= 1); if (!r) break;
      const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * pd.r * .9; r.t = 0; r.m.position.set(pd.x + Math.cos(a) * rr, .012, pd.z + Math.sin(a) * rr); r.m.visible = true; } }
  if (TERRA.rip) for (const r of TERRA.rip) { if (r.t >= 1) continue; r.t += dt * 1.7; const s = .03 + r.t * .22; r.m.scale.setScalar(s); r.m.material.opacity = .5 * (1 - r.t); if (r.t >= 1) r.m.visible = false; }
  if (TERRA.grit) { const storm = EVS && EVS.stormT > 0, gust = .6 + .4 * Math.sin(G.t * .5) * Math.sin(G.t * 1.3), v = (6 + gust * 6) * (storm ? 1.8 : 1) * (HBS.noRain ? .8 : 1), p = TERRA.gp, cx = camera.position.x, cz = camera.position.z;
    TERRA.grit.visible = outside; TERRA.grit.material.opacity = (.07 + gust * .12) * (storm ? 1.6 : 1);
    if (outside) { for (let i = 0; i < p.length; i += 6) { let x = p[i] + v * dt, z = p[i + 2] + v * .2 * dt; if (x - cx > 20) x -= 40; if (z - cz > 20) z -= 40; if (z - cz < -20) z += 40; if (x - cx < -20) x += 40;
      const L = .25 + gust * .5; p[i] = x; p[i + 2] = z; p[i + 3] = x + L; p[i + 4] = p[i + 1]; p[i + 5] = z + L * .2; } TERRA.grit.geometry.attributes.position.needsUpdate = true; } }
}
// ---- space through the glass: stars in layers, dust streaming past (so the ship is moving), a sun that flares,
// Harbor lit from one side with weather on it, Meridian turning with its running lights, ships passing
const SPACE = { on: sky.visible };
const SUN_DIR = new THREE.Vector3(.62, .28, -.73).normalize();
if (SPACE.on) {
  const dot = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, false);
  SPACE.stars = [[2600, 1.6, .9], [900, 2.6, 1.6], [160, 4.2, 3.2]].map(([n, size, bright]) => { const p = new Float32Array(n * 3), c = new Float32Array(n * 3), v = new THREE.Vector3(), col = new THREE.Color();
    for (let i = 0; i < n; i++) { v.randomDirection().multiplyScalar(1500); p.set([v.x, v.y, v.z], i * 3); col.setHSL(wr(.55, .65) * (WRNG() < .3 ? .15 : 1), wr(.1, .45), .7).multiplyScalar(bright * wr(.5, 1)); c.set([col.r, col.g, col.b], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.renderOrder = -9; m.frustumCulled = false; scene.add(m); return m; });
  sky.material.color.setScalar(.55); // the painted field sits behind the real stars now
  // the sun: a hard core and a wide glow, bright enough to bloom
  const glow = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 24; i++) { const r = i / 24, a = i < 1 ? 1 : (.95 * Math.exp(-r * 13) + .16 * Math.exp(-r * 5)) * (1 - r) ** 1.6, w = Math.exp(-r * 6); gr.addColorStop(r, `rgba(255,${190 + 62 * w | 0},${128 + 120 * w | 0},${a.toFixed(4)})`); } g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, false);
  SPACE.sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(4, 3.6, 3.1), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); SPACE.sun.scale.setScalar(420); SPACE.sun.renderOrder = -8; scene.add(SPACE.sun); ENV.hide.push(SPACE.sun);
  // a lens flare: ghosts strung from the sun toward the middle of the view, only when nothing is in the way
  SPACE.flare = [[.0, 2.2, 0xfff2d8], [.35, .5, 0xffc080], [.62, .28, 0x9fd2ff], [.85, .7, 0xffd8a0], [1.25, .4, 0x90a8ff]].map(([t, s, c]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(c).multiplyScalar(.5), transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.renderOrder = 30; m.scale.setScalar(s * .12); scene.add(m); return { m, t, s }; });
  SPACE.ray = new THREE.Raycaster(); SPACE.ray.far = 80; SPACE.ray.layers.enableAll(); /* walls merged for drawing (draw-batch.js) still block the sun */ SPACE.vis = 0; SPACE.seen = 0;
  // Harbor: day side and night side from the real sun (levels/07b)
  const pmat = harborSkin(SUN_DIR, TG ? .62 : 1.1);
  harborBall.material = pmat; night.visible = false; atmo.material = harborAir(SUN_DIR, TG ? .6 : 1); SPACE.pmat = pmat;
  // Meridian: lit bands round the drum, running lights, the Listening's beacons
  if (meridian.visible || TG) {
    const band = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.25, .7), fog: false });
    for (const y of [-38, -20, -4, 12, 30]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(30.3, 30.3, .8, 40, 1, true), band); b.position.y = y; drum.add(b); }
    SPACE.blink = []; for (const [x, y, z, c] of [[50, 0, 31, 0xff3020], [50, 0, -31, 0x30ff60], [-50, 31, 0, 0xffffff], [-50, -31, 0, 0xffffff], [0, 31, 0, 0xffd040]]) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(c).multiplyScalar(3), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(5); s.position.set(x, y, z); meridian.add(s); SPACE.blink.push(s); }
    for (const dsh of dishes) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(3, .6, .4), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(3); s.position.x = -27; dsh.add(s); SPACE.blink.push(s); }
    if (TG) { meridian.visible = true; meridian.position.set(700, 60, -260); meridian.scale.setScalar(.6); }
  }
  // dust and ice drifting past outside, close enough to show the ship's own motion
  { const N = COARSE ? 160 : 300, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) p.set([wr(-70, 70), wr(-30, 40), wr(-90, 50)], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    SPACE.dust = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, color: 0xc8d4e8, size: .35, transparent: true, opacity: .7, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); SPACE.dust.frustumCulled = false; SPACE.dp = p; scene.add(SPACE.dust);
    SPACE.vel = OX ? new THREE.Vector3(0, 0, 9) : TG ? new THREE.Vector3(-1.6, 0, .6) : new THREE.Vector3(.4, 0, 0); }
  // traffic: haulers, cutters and tugs crossing the view now and then, engines lit
  SPACE.ships = []; SPACE.next = wr(6, 14);
}
const _sv = new THREE.Vector3(), _sv2 = new THREE.Vector3();
const ROOM_LIST = Object.values(ROOMS); // asked for every speck of dust outside, every frame
function insideAnyRoom(x, y, z) { if (y <= -2) return false; for (let i = 0; i < ROOM_LIST.length; i++) { const r = ROOM_LIST[i]; if (x > r.x0 - 1.5 && x < r.x1 + 1.5 && z > r.z0 - 1.5 && z < r.z1 + 1.5 && y < (r.h || 4) + 2) return true; } return false; }
function spawnShip() {
  const g = new THREE.Group(), hull = mat(null, wr(0, 1) < .5 ? 0x6a6e72 : 0x8a7a5a, .6, .6), L = wr(14, 60);
  box(L * .18, L * .14, L, hull, 0, 0, 0, g); box(L * .3, L * .05, L * .25, hull, 0, 0, -L * .2, g); box(L * .12, L * .2, L * .15, hull, 0, L * .12, L * .3, g);
  const eng = new THREE.Sprite(new THREE.SpriteMaterial({ map: SPACE.flare[0].m.material.map, color: new THREE.Color(3, 1.6, .7), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); eng.scale.setScalar(L * .45); eng.position.z = -L * .55; g.add(eng);
  const lit = new THREE.Sprite(new THREE.SpriteMaterial({ map: SPACE.flare[0].m.material.map, color: new THREE.Color(3, .5, .4), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); lit.scale.setScalar(L * .12); lit.position.set(0, L * .1, L * .5); g.add(lit);
  const dir = WRNG() < .5 ? 1 : -1, far = wr(180, 520), y = wr(-60, 80), a0 = new THREE.Vector3(-dir * 900, y, -far + wr(-100, 100)), a1 = new THREE.Vector3(dir * 900, y + wr(-60, 60), -far + wr(-100, 100));
  if (TG && WRNG() < .5) { a0.set(far, y, -dir * 900); a1.set(far + wr(-80, 80), y, dir * 900); }
  g.position.copy(a0); g.lookAt(a1); scene.add(g); SPACE.ships.push({ g, a0, a1, t: 0, dur: wr(45, 80), lit });
}
function spaceTick(dt) {
  if (!SPACE.on) return;
  const cam = camera.position;
  SPACE.sun.position.copy(cam).addScaledVector(SUN_DIR, 1400); for (const s of SPACE.stars) s.position.copy(cam);
  SPACE.pmat.uniforms.t.value += dt;
  if (SPACE.blink) SPACE.blink.forEach((s, i) => { s.visible = ((G.t + i * .37) % 1.6) < .18; });
  dishes.forEach((d, i) => { d.rotation.x = Math.sin(G.t * .05 + i) * .15; });
  // dust: streams past, kept out of the rooms
  const p = SPACE.dp, v = SPACE.vel; for (let i = 0; i < p.length; i += 3) { let x = p[i] + v.x * dt, y = p[i + 1] + v.y * dt, z = p[i + 2] + v.z * dt;
    if (x - cam.x > 70) x -= 140; if (x - cam.x < -70) x += 140; if (z - cam.z > 50) z -= 140; if (z - cam.z < -90) z += 140;
    if (insideAnyRoom(x, y, z)) y += 8; p[i] = x; p[i + 1] = y; p[i + 2] = z; }
  SPACE.dust.geometry.attributes.position.needsUpdate = true;
  // ships
  if ((SPACE.next -= dt) <= 0) { SPACE.next = wr(18, 40); if (SPACE.ships.length < 3) spawnShip(); }
  for (let i = SPACE.ships.length - 1; i >= 0; i--) { const s = SPACE.ships[i]; s.t += dt / s.dur; s.g.position.lerpVectors(s.a0, s.a1, s.t); s.lit.visible = (G.t % 1.2) < .15; if (s.t >= 1) { scene.remove(s.g); SPACE.ships.splice(i, 1); } }
  // flare: is the sun on screen and in clear view through a window?
  _sv.copy(SPACE.sun.position).project(camera); const on = _sv.z < 1 && Math.abs(_sv.x) < 1.1 && Math.abs(_sv.y) < 1.1;
  if ((SPACE.seen -= dt) <= 0) { SPACE.seen = .2; SPACE.clear = false; if (on) { SPACE.ray.set(cam, SUN_DIR); SPACE.ray.camera = camera; const hit = SPACE.ray.intersectObject(level, true).find(h => !h.object.material.transparent); SPACE.clear = !hit; } }
  SPACE.vis = damp(SPACE.vis, on && SPACE.clear ? 1 : 0, 6, dt);
  for (const f of SPACE.flare) { f.m.visible = SPACE.vis > .01; if (!f.m.visible) continue; const x = lerp(_sv.x, -_sv.x * .6, f.t), y = lerp(_sv.y, -_sv.y * .6, f.t);
    _sv2.set(x, y, .5).unproject(camera).sub(cam).normalize().add(cam); f.m.position.copy(_sv2); f.m.material.opacity = SPACE.vis * (f.t === 0 ? .35 : .22) * (1 - Math.hypot(_sv.x, _sv.y) * .35); }
}
// ---- effects polish: smoke that lingers, fires on the wreckage, flames that flicker, rain that splashes and runs on the visor
function smoke(x, y, z, n = 3, dark = .5, size = 1.1, life = 3.5) { const c = new THREE.Color().setScalar(.35 + (1 - dark) * .4);
  for (let i = 0; i < n; i++) { puff(x, y, z, c.getHex(), 1, size, life, .35); const p = PUFFS[PUFFS.length - 1]; if (p && !p.glow) { p.o0 = .22 + dark * .12; p.vx += WIND.x * .6; p.vz += WIND.z * .6; p.smoke = true; } } }
const WIND = { x: HB ? .9 : .05, z: HB ? .25 : .02 };
// flame shader: a cone that's white at the root, orange, then gone, licking with noise
const FLAME_VS = 'varying vec2 vUv; varying float vY; uniform float t; void main(){ vUv = uv; vec3 p = position; float k = uv.y; p.x += sin(t * 13. + p.y * 6.) * .06 * k; p.z += cos(t * 11. + p.y * 5.) * .06 * k; vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }';
const FLAME_FS = `uniform float t, inten; uniform vec3 hot, cool; varying vec2 vUv; varying float vY;
  void main(){ float n = sin(vUv.x * 40. + t * 17.) * .5 + .5; float a = 1. - smoothstep(.3, 1., vY + n * .14); vec3 c = mix(hot, cool, smoothstep(0., .7, vY)) * inten;
    gl_FragColor = vec4(c * a, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
const FLAMES = [];
function flameMat(hot = 0xfff0c0, cool = 0xff6a10, inten = 3) { const m = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, inten: { value: inten }, hot: { value: new THREE.Color(hot) }, cool: { value: new THREE.Color(cool) } }, vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); FLAMES.push(m); return m; }
if (HB) {
  for (const f of [HBS.skFlame, HBS.flame]) if (f) { f.material = flameMat(0xfff4d0, 0xff7a20, 3.2); }
  // wreckage still burning: a few fires that never quite go out, each with its smoke
  TERRA.fires = [];
  const spots = RN ? Object.values(ROOMS).filter(r => r.open && !r.link).flatMap(r => [[r.x0 + 3, r.z0 + 4], [r.x1 - 3, r.z0 + 8]]) : [];
  for (const [x, z] of spots) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.22 + i * .05, .9 - i * .15, 10, 1, true), flameMat(0xffc070, 0xff4a08, 1.35)); c.geometry.translate(0, .45 - i * .07, 0); c.position.set(Math.cos(i * 2.1) * .2, .02, Math.sin(i * 2.1) * .2); c.rotation.y = i; g.add(c); }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(1.6, .6, .15), depthWrite: false, blending: THREE.AdditiveBlending, transparent: true, opacity: .4 })); glow.scale.setScalar(2.2); glow.position.y = .5; g.add(glow);
    for (let i = 0; i < 5; i++) debris(x + rnd(-.4, .4), .05, z + rnd(-.4, .4), 1, 0x222222, .2);
    TERRA.fires.push({ g, glow, x, z, t: rnd(0, 1) }); }
  // splashes: tiny rings where the rain lands on open ground near her
  TERRA.spl = []; const sg = new THREE.RingGeometry(.6, 1, 12).rotateX(-Math.PI / 2);
  for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xe8e0c0, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); TERRA.spl.push({ m, t: 1 }); }
}
// the Ox's engine hall breathes heat and smoke when the burn is on; the Processor hall too
const SMOKERS = [];
if (OX && ROOMS.engine) for (const x of [-5.5, 5.5]) SMOKERS.push({ x, y: 1.2, z: -57.5, rate: () => G.burn ? .12 : enc && enc.engine && enc.engine.started ? .5 : 2.5, t: 0, dark: .7 });
if (TF && ROOMS.hall) SMOKERS.push({ x: 0, y: 3, z: -44, rate: () => TFS.powered ? .5 : 3, t: 0, dark: .3 });
function effectsTick(dt) {
  for (const m of FLAMES) m.uniforms.t.value = G.t;
  if (TERRA.fires) for (const f of TERRA.fires) { const fl = .8 + .2 * Math.sin(G.t * 23 + f.x) * Math.sin(G.t * 9 + f.z); f.glow.material.opacity = .32 * fl; f.glow.scale.setScalar(2.2 + fl * .5);
    if ((f.t -= dt) <= 0 && Math.hypot(f.x - player.x, f.z - player.z) < 40) { f.t = rnd(.25, .5); smoke(f.x + rnd(-.2, .2), .9, f.z + rnd(-.2, .2), 1, .85, 1, 5); } }
  for (const sm of SMOKERS) if ((sm.t -= dt) <= 0 && Math.abs(sm.z - player.z) < 25) { sm.t = sm.rate(); smoke(sm.x, sm.y, sm.z, 1, sm.dark, 1.4, 4.5); }
  if (HB && TERRA.spl) { const raining = HBS.rainMesh && HBS.rainMesh.visible;
    if (raining) { TERRA.splAcc = (TERRA.splAcc || 0) + dt * (EVS && EVS.stormT > 0 ? 70 : 40);
      while (TERRA.splAcc > 1) { TERRA.splAcc--; const r = TERRA.spl.find(o => o.t >= 1); if (!r) break; const a = Math.random() * 6.28, d = 1 + Math.sqrt(Math.random()) * 9;
        r.t = 0; r.m.position.set(player.x + Math.cos(a) * d, .015, player.z + Math.sin(a) * d); r.m.visible = true; } }
    for (const r of TERRA.spl) { if (r.t >= 1) continue; r.t += dt * 4; r.m.scale.setScalar(.02 + r.t * .07); r.m.material.opacity = .45 * (1 - r.t); if (r.t >= 1) r.m.visible = false; } }
  // drops on the visor: they gather in the rain, run, and clear indoors
  const wetView = HB && HBS.rainMesh && HBS.rainMesh.visible && G.phase === 'play' ? (EVS && EVS.stormT > 0 ? 1 : .65) : 0;
  POST.rain = damp(POST.rain || 0, wetView, wetView > (POST.rain || 0) ? .4 : .25, dt);
}
// a sheet of drops for the visor: offset vectors in RG, coverage in A, so the composite can bend the view through them
const DROPS = (() => { const N = 256, d = new Uint8Array(N * N * 4); for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = 128; d[i + 2] = 0; d[i + 3] = 0; }
  const drop = (cx, cy, r, sy = 1) => { for (let y = -r * sy | 0; y <= r * sy; y++) for (let x = -r | 0; x <= r; x++) { const nx = x / r, ny = y / (r * sy), q = nx * nx + ny * ny; if (q > 1) continue;
    const px = ((cx + x) % N + N) % N, py = ((cy + y) % N + N) % N, o = (py * N + px) * 4, h = Math.sqrt(1 - q); d[o] = 128 + nx * 110 * (1 - h * .3) | 0; d[o + 1] = 128 + ny * 110 * (1 - h * .3) | 0; d[o + 2] = 255 * h | 0; d[o + 3] = 255; } };
  for (let i = 0; i < 70; i++) drop(Math.random() * N | 0, Math.random() * N | 0, 2 + Math.random() * 5);
  for (let i = 0; i < 9; i++) { const x = Math.random() * N | 0, y = Math.random() * N | 0, r = 2 + Math.random() * 2; for (let k = 0; k < 8; k++) drop(x, y + k * r * 1.6, r * (1 - k * .06), 1.3); } // runs
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
