'use strict';
// Starhaven (3D): the flourish of a fight, drawn the way anime draws it. A bright crescent where each cut goes,
// sparks where it lands, a white flash on whatever it hits, the world slowing for a heartbeat on the finishing
// cut and on a dodge made at the last instant, a red ring on the snow that closes as a wolf gathers itself to
// spring, and the glitter of a bow at full draw. All of it pooled, so a fight costs no new objects.
(function (S) {
  const FX = S.fx = { scale: 1 };
  const v3 = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  let sparks = [], slashes = [], rings = [], marks = [], flashes = [], slowK = 1, slowT = 0, white, dotTex, starTex;
  // the pool is made at the village and waits there between uses, and once she has gone far from the village nothing that
  // stands in it is drawn any more (batch.js): so whatever comes out of the pool is woken first, wherever she is
  const wake = o => { if (!o.layers.mask) o.layers.mask = 1; o.matrixWorldAutoUpdate = true; for (const c of o.children) wake(c); return o; };

  FX.init = function () {
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    dotTex = new THREE.CanvasTexture(c);
    {   // the star where a blow meets: long thin points, not a ball
      const q = document.createElement('canvas'); q.width = q.height = 128; const h = q.getContext('2d'); h.translate(64, 64); h.fillStyle = '#fff'; h.shadowColor = '#fff'; h.shadowBlur = 6; h.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 9 : i % 4 ? 30 : i % 8 ? 44 : 60; h.lineTo(Math.cos(a) * r, Math.sin(a) * r); } h.closePath(); h.fill(); starTex = new THREE.CanvasTexture(q); }
    for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, fog: false }));   /* not additive: they have to show on snow */ s.visible = false; s.renderOrder = 30; S.gfx.scene.add(s); sparks.push({ s, vel: v3(), life: 0, max: 1, size: 0.2, drag: 3, grav: 0 }); }
    for (let i = 0; i < 4; i++) slashes.push(makeSlash());
    for (let i = 0; i < 5; i++) rings.push(makeRing());
    for (let i = 0; i < 4; i++) marks.push(makeMark());
    makeChips();
    white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  };

  // ---- sparks: a burst of points flying out of where a blow lands
  FX.burst = function (pos, col, n, speed, size, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const p = sparks.find(q => q.life <= 0) || sparks[(Math.random() * sparks.length) | 0];
      const a = Math.random() * Math.PI * 2, e = (Math.random() - 0.3) * 1.4, sp = speed * (0.4 + Math.random() * 0.8);
      wake(p.s).position.copy(pos); p.vel.set(Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + (o.up || 0), Math.sin(a) * Math.cos(e) * sp);
      if (o.dir) p.vel.addScaledVector(o.dir, speed * 0.8);
      p.life = p.max = (o.life || 0.35) * (0.6 + Math.random() * 0.6); p.size = size * (0.6 + Math.random() * 0.7); p.drag = o.drag || 4; p.grav = o.grav || 0;
      const star = n === 1 && speed === 0; p.s.material.map = star ? starTex : dotTex; p.s.material.rotation = star ? Math.random() * 3 : 0; if (star) p.size *= 1.35;
      p.s.material.color.set(Array.isArray(col) ? col[i % col.length] : col); p.s.visible = true;
    }
  };
  FX.mote = function (pos, col, size, life) { FX.burst(pos, col, 1, 0.05, size, { life: life || 0.25, drag: 1 }); };

  // ---- the crescent of a cut: a ribbon round her, revealed along its length then fading from the tail
  function makeSlash() {
    const N = 24, pos = new Float32Array((N + 1) * 2 * 3), uv = new Float32Array((N + 1) * 2 * 2), idx = [];
    for (let i = 0; i <= N; i++) { uv[i * 4] = i / N; uv[i * 4 + 1] = 0; uv[i * 4 + 2] = i / N; uv[i * 4 + 3] = 1; if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      uniforms: { prog: { value: 0 }, fade: { value: 1 }, col: { value: new THREE.Color('#ffb830') }, core: { value: new THREE.Color('#fffbea') }, ink: { value: new THREE.Color('#3a2840') } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      // a white-hot leading edge, the colour of the cut behind it, a thin line of ink round the outside, so it
      // reads on white snow as well as on dark trees
      fragmentShader: 'uniform float prog, fade; uniform vec3 col, core, ink; varying vec2 vUv; void main(){ float head = prog, tail = prog - 0.75; if (vUv.x > head || vUv.x < tail) discard; float k = (vUv.x - tail) / (head - tail); float thin = 1.0 - 0.75 * (1.0 - k); if (vUv.y < 1.0 - thin) discard; float y = (vUv.y - (1.0 - thin)) / thin; float a = smoothstep(0.0, 0.35, y) * pow(k, 0.8) * fade; vec3 c = mix(col, core, smoothstep(0.45, 0.8, y)); c = mix(c, ink, smoothstep(0.9, 0.95, y) * 0.85); a = max(a, smoothstep(0.9, 0.95, y) * fade * k * (1.0 - smoothstep(0.985, 1.0, y))); gl_FragColor = vec4(c, a); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 31; m.visible = false; const grp = new THREE.Group(); grp.add(m); S.gfx.scene.add(grp);
    return { grp, m, mat, N, t: 0, dur: 0.2, life: 0 };
  }
  // a0..a1: the sweep in radians about her (0 is straight ahead), r0..r1 the ribbon's inner and outer edge,
  // tilt the slant of the cut (0 flat, + right-high), y the height, col the colour
  FX.slash = function (fig, yaw, o) {
    const s = slashes.find(q => q.life <= 0) || slashes[0];
    const pa = s.m.geometry.attributes.position.array, a0 = o.a0, a1 = o.a1, r0 = o.r0 || 0.55, r1 = o.r1 || 1.45;
    for (let i = 0; i <= s.N; i++) {
      const k = i / s.N, a = a0 + (a1 - a0) * k, bow = Math.sin(k * Math.PI) * 0.18, rr1 = r1 + bow, rr0 = r0 + (r1 - r0) * 0.35 * (1 - Math.sin(k * Math.PI));
      pa[i * 6] = Math.sin(a) * rr0; pa[i * 6 + 1] = 0; pa[i * 6 + 2] = Math.cos(a) * rr0;
      pa[i * 6 + 3] = Math.sin(a) * rr1; pa[i * 6 + 4] = 0; pa[i * 6 + 5] = Math.cos(a) * rr1;
    }
    s.m.geometry.attributes.position.needsUpdate = true;
    wake(s.grp).position.set(fig.x, fig.y + (o.y || 1.05), fig.z); s.grp.rotation.set(0, yaw, 0); s.m.rotation.set(0, 0, o.tilt || 0);
    s.mat.uniforms.col.value.set(o.col || '#ffb830'); s.dur = o.dur || 0.16; s.t = 0; s.life = s.dur + 0.14; s.m.visible = true;
  };

  // ---- the warning on the snow: a ring that closes on the wolf as it gathers itself; when it meets, it springs
  function makeRing() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 4; g.globalAlpha = 0.5; g.beginPath(); g.arc(64, 64, 44, 0, Math.PI * 2); g.stroke();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#ff4a5a', transparent: true, depthWrite: false, fog: false }));   /* not additive: on snow and pale sand it has to be red, not white */
    m.rotation.x = -Math.PI / 2; m.renderOrder = 29; m.visible = false; S.gfx.scene.add(m);
    return { m, who: null, t: 0, dur: 0 };
  }
  // red: it can be turned aside. Gold (o.col): it can only be got away from
  FX.warn = function (who, dur, o) { const r = rings.find(q => q.who === who) || rings.find(q => !q.who) || rings[0]; r.who = who; r.t = 0; r.dur = dur; r.m.material.color.set(o && o.col || '#ff4a5a'); wake(r.m).visible = true; place(r.m, who.pos, 0.06); return r; };
  FX.warnings = () => rings.filter(r => r.who && r.m.visible).map(r => ({ who: r.who, k: r.dur ? r.t / r.dur : 1 }));   // the warning rings on screen now (the blind test bots read these, as a player's eye does)
  FX.unwarn = function (who) { for (const r of rings) if (r.who === who) { r.who = null; r.m.visible = false; } for (const q of marks) if (q.who === who) { q.who = null; q.g.visible = false; } };
  // laid on the ground as it lies there (the Lamp Road climbs), never on what is past an edge
  const _n = v3(), _up = v3(0, 0, 1);
  function place(m, pos, lift) {
    let hx = 0, hz = 0; if (S.world.height) { const H = S.world.height, x = pos.x, z = pos.z; hx = (H(x + 1, z) - H(x - 1, z)) / 2; hz = (H(x, z + 1) - H(x, z - 1)) / 2; if (!(Math.abs(hx) < 0.35)) hx = 0; if (!(Math.abs(hz) < 0.35)) hz = 0; }
    m.position.set(pos.x, (pos.y || 0) + lift, pos.z); m.quaternion.setFromUnitVectors(_up, _n.set(-hx, 1, -hz).normalize()); return m;
  }
  // ---- where a blow will fall, drawn on the ground while it is wound up: a disc that fills out to the reach of
  // something that will turn all the way round, or a lane that something will come down, its arrows running along it
  function makeMark() {
    const tx = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); return t; }, mat = map => new THREE.MeshBasicMaterial({ map: map || null, color: '#ffb040', transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }), g = new THREE.Group();
    const edge = new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 56), mat()), fill = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat(tx(64, 64, c => { const gr = c.createRadialGradient(32, 32, 6, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0.95)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); })));
    const arrows = tx(64, 64, c => { c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(10, 44); c.lineTo(32, 20); c.lineTo(54, 44); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 64); c.fillRect(60, 0, 4, 64); }); arrows.wrapT = THREE.RepeatWrapping;
    const lg = new THREE.PlaneGeometry(1, 1); lg.translate(0, 0.5, 0); const lane = new THREE.Mesh(lg, mat(arrows));
    for (const m of [edge, fill, lane]) { m.renderOrder = 28; g.add(m); } g.visible = false; S.gfx.scene.add(g); return { g, edge, fill, lane, who: null, t: 0, dur: 1, r: 1, len: 0 };
  }
  function mark(who, dur, o) { const q = marks.find(m => m.who === who) || marks.find(m => !m.who) || marks[0]; Object.assign(q, { who, dur, t: 0, r: o.r || 0, len: o.len || 0, wid: o.wid || 1, set: 0 }); const ln = !!o.len; q.lane.visible = ln; q.edge.visible = q.fill.visible = !ln; for (const m of [q.edge, q.fill, q.lane]) m.material.color.set(o.col || '#ffb040'); wake(q.g).visible = true; markTick(q, 0); return q; }
  FX.zone = (who, dur, r, col) => mark(who, dur, { r, col });
  FX.lane = (who, dur, len, wid, col) => mark(who, dur, { len, wid, col });   // it points where who is facing; .set = 1 once it can no longer turn
  function markTick(q, dt) {
    q.t += dt; const k = S.clamp(q.t / q.dur, 0, 1), w = q.who; place(q.g, w.pos, 0.075);
    if (q.len) { q.g.quaternion.multiply(_qz.setFromAxisAngle(_up, w.yaw + Math.PI)); q.lane.scale.set(q.wid, q.len * S.smooth(Math.min(1, k * 2.2)), 1); q.lane.material.map.repeat.set(1, Math.max(1, q.lane.scale.y / q.wid)); q.lane.material.map.offset.y = -q.t * (1.2 + k * 3); q.lane.material.opacity = q.set ? 0.95 : 0.3 + k * 0.35; }
    else { q.edge.scale.setScalar(q.r); q.fill.scale.setScalar(Math.max(0.01, q.r * S.smooth(k))); q.edge.material.opacity = 0.9; q.fill.material.opacity = 0.35 + k * 0.4; }
  }
  const _qz = new THREE.Quaternion();
  // ---- what a blow knocks off the thing it hits: hard little pieces that tumble, bounce once and are gone. One draw for all
  // of them: tufts and snow off a wolf, slivers off the glass, clinker off the ash, scale and spray off the drowned
  const CHIP = { fur: ['#ffffff', '#d8deee', '#8a92a8'], glass: ['#e8dcff', '#b89aff', '#4a3478'], ash: ['#5a5464', '#2e2834', '#ff8a3a'], iron: ['#9fe8ff', '#8aa4b2', '#ffffff'], wood: ['#6a4632', '#3a2820', '#a87a50'], body: ['#fff0c0', '#ffe066', '#ffffff'] };
  let chipM = null, chips = [], chipN = 0; const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _e4 = new THREE.Euler(), _s4 = v3(), _c4 = new THREE.Color();
  function makeChips() {
    const N = 64; chipM = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), N); chipM.frustumCulled = false; chipM.userData.noBatchTree = true; chipM.visible = false; _m4.makeScale(0, 0, 0);
    for (let i = 0; i < N; i++) { chipM.setMatrixAt(i, _m4); chipM.setColorAt(i, _c4.set('#ffffff')); chips.push({ pos: v3(), vel: v3(), life: 0, max: 1, s: 0.05, spin: 0, a: 0, fy: 0, long: 1 }); } S.gfx.scene.add(chipM);
  }
  FX.chips = function (pos, kind, n, speed, dir, floor) {
    const C = CHIP[kind] || CHIP.body; wake(chipM).visible = true;
    for (let i = 0; i < n; i++) { const j = chipN = (chipN + 1) % chips.length, c = chips[j], a = Math.random() * 6.283, sp = speed * (0.35 + Math.random() * 0.8); c.pos.copy(pos); c.vel.set(Math.cos(a) * sp * 0.55, (0.35 + Math.random() * 0.7) * speed * 0.6, Math.sin(a) * sp * 0.55); if (dir) c.vel.addScaledVector(dir, sp);
      c.life = c.max = 0.45 + Math.random() * 0.4; c.s = (kind === 'glass' ? 0.055 : 0.045) * (0.6 + Math.random() * 0.9); c.long = kind === 'glass' || kind === 'wood' ? 2.6 : 1.2; c.a = a; c.spin = 9 + Math.random() * 16; c.fy = floor == null ? pos.y - 1 : floor; chipM.setColorAt(j, _c4.set(C[i % C.length])); }
    chipM.instanceColor.needsUpdate = true; };
  function chipTick(dt) {
    if (!chipM.visible) return; let on = false;
    chips.forEach((c, i) => { if (c.life <= 0) return; c.life -= dt; on = true; c.vel.y -= 15 * dt; c.pos.addScaledVector(c.vel, dt); if (c.pos.y < c.fy + 0.03 && c.vel.y < 0) { c.pos.y = c.fy + 0.03; c.vel.set(c.vel.x * 0.5, -c.vel.y * 0.35, c.vel.z * 0.5); c.spin *= 0.5; } c.a += c.spin * dt;
      const s = c.life <= 0 ? 0 : c.s * Math.min(1, c.life / c.max * 2.5); chipM.setMatrixAt(i, _m4.compose(c.pos, _q4.setFromEuler(_e4.set(c.a, c.a * 0.7, 0)), _s4.set(s, s * c.long, s))); });
    chipM.instanceMatrix.needsUpdate = true; if (!on) chipM.visible = false; }

  // ---- a white flash on whatever is struck: every lit part of it swaps to plain white for a few frames
  FX.flash = function (obj, dur) {
    let f = flashes.find(q => q.obj === obj);
    if (!f) { const parts = []; obj.traverse(o => { if (o.isMesh && !o.userData.isInk && o.material && o.material.isMeshToonMaterial) parts.push([o, o.material]); }); f = { obj, parts, t: 0 }; flashes.push(f); }
    f.t = dur || 0.09; for (const [o] of f.parts) o.material = white;
  };

  // ---- time: the world slows for a heartbeat, then eases back
  FX.slow = function (k, dur) { if (k < slowK || slowT <= 0) slowK = k; slowT = Math.max(slowT, dur); };

  // a shockwave: a ring of light flattened on the ground (or standing up, facing the camera), racing outward and fading
  const waves = []; let waveTex = null;
  FX.shockwave = function (pos, col, maxR, dur, upright) {
    if (!waveTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 40, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.75, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); waveTex = new THREE.CanvasTexture(c); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: waveTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.position.copy(pos); if (!upright) m.rotation.x = -Math.PI / 2; m.renderOrder = 28; S.gfx.scene.add(m); waves.push({ m, t: 0, dur: dur || 0.8, r: maxR || 6, upright });
  };
  // ---- an afterimage: a still, see-through violet copy of a figure where it was, fading fast
  const ghosts = []; let ghostMat = null;
  FX.ghost = function (fig) {
    if (!ghostMat) ghostMat = new THREE.MeshBasicMaterial({ color: '#8f6cf0', transparent: true, opacity: 0.26, depthWrite: false, fog: false });
    fig.group.updateMatrixWorld(true);
    const live = new Set(); fig.sims.forEach(q => { const g = q.geo || (q.lock && q.lock.geo); if (g) live.add(g); });
    const g = new THREE.Group(), own = [], mat = ghostMat.clone();
    fig.group.traverse(o => { if (!o.isMesh || o.userData.isInk || !o.visible) return; let geo = o.geometry; if (live.has(geo)) { geo = geo.clone(); own.push(geo); }
      if (o.isSkinnedMesh) {   // a skinned body: bake where every point is right now
        const src = o.geometry.attributes.position, out = new Float32Array(src.count * 3), v = new THREE.Vector3(); o.skeleton.update();
        for (let i = 0; i < src.count; i++) { v.fromBufferAttribute(src, i); o.applyBoneTransform(i, v); out.set([v.x, v.y, v.z], i * 3); }
        geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(out, 3)); geo.setIndex(o.geometry.index); geo.computeVertexNormals(); own.push(geo); }
      const m = new THREE.Mesh(geo, mat); o.matrixWorld.decompose(m.position, m.quaternion, m.scale); m.raycast = () => {}; g.add(m); });
    S.gfx.scene.add(g); ghosts.push({ g, mat, own, t: 0 });
  };
  FX.tick = function (dt) {
    for (let i = ghosts.length - 1; i >= 0; i--) { const q = ghosts[i]; q.t += dt; q.mat.opacity = 0.26 * Math.max(0, 1 - q.t / 0.32); if (q.t >= 0.32) { S.gfx.scene.remove(q.g); q.mat.dispose(); q.own.forEach(x => x.dispose()); ghosts.splice(i, 1); } }
    for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.t += dt; const k = w.t / w.dur; if (k >= 1) { S.gfx.scene.remove(w.m); waves.splice(i, 1); continue; }
      const s = 0.3 + S.smooth(k) * w.r; w.m.scale.set(s, s, 1); w.m.material.opacity = (1 - k) * 0.9; if (w.upright) w.m.lookAt(S.gfx.camera.position); }   // dt is real time, so the slow motion eases back at the same pace however slow it is
    if (slowT > 0) { slowT -= dt; FX.scale = slowK; if (slowT <= 0) slowK = 1; } else FX.scale = S.damp(FX.scale, 1, 9, dt);
    for (const p of sparks) {
      if (p.life <= 0) continue; p.life -= dt; if (p.life <= 0) { p.s.visible = false; continue; }
      p.vel.multiplyScalar(Math.exp(-p.drag * dt)); p.vel.y -= p.grav * dt; p.s.position.addScaledVector(p.vel, dt);
      const k = p.life / p.max; p.s.material.opacity = Math.min(1, k * 1.6); const sz = p.size * (0.4 + k * 0.6); p.s.scale.set(sz, sz, 1);
    }
    const sdt = S.actors && S.actors.hitstop > 0 ? dt * 0.15 : dt * FX.scale;   // the crescent runs on game time: it catches with the blow in a hitstop, and stays with what the blade hits
    for (const s of slashes) {
      if (s.life <= 0) continue; s.t += sdt; s.life -= sdt; if (s.life <= 0) { s.m.visible = false; continue; }
      const k = Math.min(1, s.t / s.dur); s.mat.uniforms.prog.value = 0.05 + S.smooth(k) * 1.0 + Math.max(0, s.t - s.dur) * 4; s.mat.uniforms.fade.value = s.t < s.dur ? 1 : Math.max(0, 1 - (s.t - s.dur) / 0.14);
    }
    for (const r of rings) {
      if (!r.who) continue; const w = r.who; r.t += sdt; const k = S.clamp(r.t / r.dur, 0, 1);
      const sz = S.lerp(3.6, 1.1, S.smooth(k)); r.m.scale.set(sz, sz, 1); place(r.m, w.pos, 0.06);
      r.m.material.opacity = 0.5 + k * 0.45 + (k > 0.8 ? Math.sin(r.t * 60) * 0.2 : 0);
    }
    for (const q of marks) if (q.who) markTick(q, sdt);   /* the warnings run on game time too, so they close when the blow comes, through a catch or a slowing */
    chipTick(sdt);
    for (const f of flashes) { if (f.t <= 0) continue; f.t -= dt; if (f.t <= 0) for (const [o, m] of f.parts) o.material = m; }
  };
})(window.SH);
