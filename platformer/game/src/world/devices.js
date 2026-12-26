// Devices for wind and light (Moss): windflags, bellcoral (lamp), glimmer plates, lamp doors, the angler lift, lightgong.
// Light rule of Lantern Deep: only a ring makes light. Lamps hold it for a while; glimmer plates are solid exactly while their lamps are lit.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bellGeo } from './props.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), toV = p => Array.isArray(p) ? v3(...p) : p.clone(), TAU = Math.PI * 2;
const strip = g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; }, merge = (...l) => mergeGeometries(l.map(strip));

export function registerDevices(G) {
  const S = G.spawners, playing = () => G.game.state === 'playing';
  const light = (p, r, s, c, k) => { if (G.art.light) return G.art.light(p, r, s, c, k); G.art.pulse(p, 6, .8, r); return { off() { } }; };
  const lamps = new Map();                                  // group -> Set of lamp states
  G.events.on('level:unload', () => lamps.clear());
  const groupLit = id => { const s = lamps.get(id); return s ? [...s].some(l => l.lit > 0) : false; }, groupAll = id => { const s = lamps.get(id); return !!s && s.size > 0 && [...s].every(l => l.lit > 0); };
  G.lamps = { lit: groupLit, all: groupAll, get: id => [...(lamps.get(id) || [])] };

  // daylight: a permanent warm pool. def {pos, reach, color}
  S.daylight = d => { const h = light(toV(d.pos), d.reach || 34, Infinity, new THREE.Color(d.color || 0xffe2b0), d.power || .9); return { dispose() { h?.off?.(); } }; };

  // windflags: streaks and cloth that show which way a current pushes. def {pos, size:[w,h,d], push:[x,y,z], flags:[[x,y,z]...]}
  S.wind = d => {
    const pos = toV(d.pos), [w, h, l] = d.size, dir = toV(d.push).normalize(), N = d.n || 46, geo = new THREE.BoxGeometry(.035, .035, 1), mat = new THREE.MeshBasicMaterial({ color: 0xfff4e0, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }), m = new THREE.InstancedMesh(geo, mat, N), it = Array.from({ length: N }, () => ({ u: Math.random() - .5, v: Math.random() - .5, k: Math.random(), s: .7 + Math.random() * .7 })), q = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), dir), M = new THREE.Matrix4(), p = v3(), s = v3(), side = v3(dir.z, 0, -dir.x), L = Math.abs(dir.x) * w + Math.abs(dir.z) * l + Math.abs(dir.y) * h, W = Math.abs(dir.x) * l + Math.abs(dir.z) * w; m.frustumCulled = false;
    const object = new THREE.Group(); object.add(m); const flags = (d.flags || []).map(f => { const g = new THREE.PlaneGeometry(2.6, .9, 10, 2).translate(1.3, 0, 0), o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffd9a0, side: THREE.DoubleSide, roughness: .8 })), pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 2.6, 6), G.art.material('wood_dark')); o.position.set(...f); o.rotation.y = Math.atan2(-dir.z, dir.x); pole.position.set(f[0], f[1] - .85, f[2]); object.add(o, pole); return { g, base: g.attributes.position.array.slice() }; });
    let t = 0; return { object, step(dt) { t += dt; }, frame() {
      for (let i = 0; i < N; i++) { const a = it[i], k = (a.k + t * a.s * .55) % 1, e = Math.sin(k * Math.PI); p.copy(pos).addScaledVector(dir, (k - .5) * L * 1.15).addScaledVector(side, a.u * W); p.y += a.v * h + Math.sin(k * 7 + i) * .25; m.setMatrixAt(i, M.compose(p, q, s.set(e, e, 1.2 + 2.6 * e))); } m.instanceMatrix.needsUpdate = true;
      for (const f of flags) { const A = f.g.attributes.position; for (let i = 0; i < A.count; i++) { const x = f.base[i * 3]; A.setZ(i, Math.sin(x * 3.2 - t * 13) * .14 * x); A.setY(i, f.base[i * 3 + 1] - .05 * x * x + Math.sin(x * 2 - t * 9) * .05 * x); } A.needsUpdate = true; f.g.computeVertexNormals(); }
    } };
  };

  // bell-coral: ring it and it holds light. def {pos (centre of the bell), group, hold=8 | Infinity, reach=16, color, stand: false to skip the stalk, note}
  // lantern: a brass bell with open sides over a glass bell. The glass is what lights up.
  const PROF = [[.05, .0], [.34, -.05], [.52, -.22], [.57, -.52], [.63, -.86], [.76, -1.16], [.95, -1.42]], prof = (r, k, a) => new THREE.CatmullRomCurve3(PROF.map(([x, y]) => v3(Math.cos(a) * x * r * k, y * r, Math.sin(a) * x * r * k)));
  const coreGeo = r => merge(new THREE.LatheGeometry([[0, -.1], [.32, -.12], [.47, -.26], [.51, -.54], [.57, -.86], [.68, -1.14], [.8, -1.36], [.62, -1.5], [.3, -1.62], [0, -1.66]].map(p => new THREE.Vector2(p[0] * r, p[1] * r)), 26));
  const cageGeo = r => merge(...Array.from({ length: 8 }, (_, i) => new THREE.TubeGeometry(prof(r, 1, i / 8 * TAU), 14, .05 * r, 5)), new THREE.SphereGeometry(.42 * r, 16, 7, 0, TAU, 0, Math.PI / 2).scale(1, .55, 1).translate(0, -.12 * r, 0), new THREE.TorusGeometry(.6 * r, .045 * r, 6, 26).rotateX(Math.PI / 2).translate(0, -.72 * r, 0), new THREE.TorusGeometry(.13 * r, .045 * r, 6, 12).translate(0, .16 * r, 0));
  const bandGeo = r => merge(new THREE.TorusGeometry(.97 * r, .085 * r, 8, 34).rotateX(Math.PI / 2).translate(0, -1.44 * r, 0));
  const stalkMat = () => G.art.material('coral_b');
  S.bellcoral = d => {
    const pos = toV(d.pos), object = new THREE.Group(), r = d.r || .8, col = new THREE.Color(d.color || 0x7dffe0), mat = new THREE.MeshStandardMaterial({ color: 0x2c5a5c, emissive: 0xffe7a0, emissiveIntensity: .1, roughness: .18, metalness: .1 }), rim = new THREE.MeshStandardMaterial({ color: 0xf0c25c, emissive: 0xffe7a0, emissiveIntensity: .45, roughness: .3, metalness: .5 }), swing = new THREE.Group(), bell = new THREE.Mesh(coreGeo(r), mat), cage = new THREE.Mesh(cageGeo(r), G.art.material('brass')), band = new THREE.Mesh(bandGeo(r), rim); swing.add(cage, band); swing.position.y = r * .95; swing.add(bell); object.add(swing); object.position.copy(pos);
    if (d.stand !== false) { const H = d.drop ?? 3, sd = d.side ?? 1.5, a = d.yaw || 0, X = Math.cos(a) * sd, Z = -Math.sin(a) * sd, c = new THREE.CatmullRomCurve3([v3(X * 1.1, -H, Z * 1.1), v3(X * 1.15, -H * .3, Z * 1.15), v3(X * .9, r * 1.6, Z * .9), v3(X * .35, r * 1.9, Z * .35), v3(0, r * 1.1, 0)]), leaf = []; for (let i = 0; i < 5; i++) { const k = i / 5 * TAU; leaf.push(new THREE.SphereGeometry(.32, 8, 6).scale(1, .35, .6).rotateZ(.7).translate(.4, 0, 0).rotateY(k).translate(X * 1.1, -H + .15, Z * 1.1)); } const st = new THREE.Mesh(merge(new THREE.TubeGeometry(c, 22, .13, 7), ...leaf), stalkMat()); st.castShadow = true; object.add(st); }
    const state = { lit: 0, hold: d.hold ?? 8, light(sec) { state.lit = Math.max(state.lit, sec); if (!h) h = light(target.pos, d.reach || 16, sec === Infinity ? Infinity : sec + .4, col, .75); }, pos }; let h = null, a = 0, w = 0, g = 0, t = Math.random() * 9;
    if (d.group != null) (lamps.get(d.group) || lamps.set(d.group, new Set()).get(d.group)).add(state);
    const target = G.targets.add({ pos: pos.clone(), radius: r, kind: 'gong', bounce: d.bounce ?? 1, onRing() { h?.off?.(); h = null; state.lit = 0; state.light(state.hold); g = 1; w += 7; G.events.emit('lamp', { pos: target.pos, group: d.group, note: d.note }); } });
    return { object, target, state, dispose() { h?.off?.(); }, step(dt) { t += dt; w += (-a * 60 - w * 1.8) * dt; a += w * dt; g = Math.max(0, g - dt * 1.3); if (state.lit > 0) { state.lit -= dt; if (state.lit <= 0) { state.lit = 0; h?.off?.(); h = null; } } },
      frame() { swing.rotation.x = a * .8 + Math.sin(t * 1.1) * .04; const L = state.lit > 0 ? (state.lit < 2 ? .55 + .45 * Math.sin(state.lit * 14) : 1) : 0; mat.emissive.set(0x9fd8d0).lerp(col, L); mat.emissiveIntensity = .1 + .05 * Math.sin(t * 2.4) + L * 1.15 + g * .8; rim.emissiveIntensity = .4 + .15 * Math.sin(t * 2.4) + L * .3 + g * .5; } };
  };

  // glimmer plate: solid while its group is lit, a faint ghost otherwise. def {pos (top), r, group, all: needs every lamp}
  const ghostMat = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 }, c: { value: new THREE.Color(c) } }, vertexShader: 'varying vec3 p,n,v; void main(){ p=position; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec3 p,n,v; uniform float k,t; uniform vec3 c; void main(){ float r=length(p.xz), f=1.-abs(dot(n,v)); float w=.5+.5*sin(r*7.-t*2.5+sin(atan(p.z,p.x)*5.)); float a=mix(.10+.16*f+.07*w, .35+.55*f+.3*w, k); gl_FragColor=vec4(c*a,a); }' });
  S.glimmer = d => {
    const pos = toV(d.pos), r = d.r || 1.9, g = new THREE.CylinderGeometry(r, r * .55, .5, 26, 1).translate(0, -.25, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .06 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 6 + pos.x); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals();
    const object = new THREE.Group(), mat = ghostMat(d.color || 0x7dffe0), body = new THREE.Mesh(g, mats.glim ??= new THREE.MeshStandardMaterial({ color: 0x9ff5e4, emissive: 0x2fd0b8, emissiveIntensity: .55, roughness: .3 })), ghost = new THREE.Mesh(g, mat); body.userData.surface = 'coral'; ghost.scale.set(1.02, 1.05, 1.02); object.add(ghost, body); object.position.copy(pos); object.updateMatrixWorld(true);
    const mv = G.physics.addMover({ object, colliders: [body], velocity: v3(), enabled: false }); let k = 0, on = false, t = Math.random() * 5; body.visible = false;
    return { object, mover: mv, dispose() { G.physics.removeMover(mv); mat.dispose(); }, get on() { return on; }, step(dt) { t += dt; const want = d.all ? groupAll(d.group) : groupLit(d.group), left = Math.max(0, ...G.lamps.get(d.group).map(l => l.lit)); if (want !== on) { on = want; mv.enabled = on; } k += ((on ? 1 : 0) - k) * Math.min(1, dt * 14); body.visible = k > .04 && !(on && left < 1.6 && Math.sin(left * 22) < -.55); body.scale.setScalar(.6 + .4 * k); mat.uniforms.k.value = k; mat.uniforms.t.value = t; }, };
  };
  const mats = {};

  // lampdoor: coral bars that sink for good once every lamp of `group` is lit at the same moment. Lamps then stay lit.
  S.lampdoor = d => {
    const pos = toV(d.pos), w = d.width || 6, h = d.height || 7, n = Math.round(w / .85), object = new THREE.Group(), m = new THREE.Mesh(merge(...Array.from({ length: n }, (_, i) => new THREE.CylinderGeometry(.17, .34, h + Math.sin(i * 2.4) * .7, 9).translate((i + .5) / n * w - w / 2, h / 2 - .6, Math.sin(i * 1.7) * .18))), G.art.material('coral_a')); m.userData.surface = 'coral'; m.castShadow = true;
    const L = G.lamps.get(d.group), pm = [], count = d.count || 2; for (let i = 0; i < count; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(.34, 14, 10), new THREE.MeshStandardMaterial({ color: 0x33403f, emissive: 0x7dffe0, emissiveIntensity: 0, roughness: .3 })); o.position.set((i - (count - 1) / 2) * 1.1, h * .72, .55); object.add(o); pm.push(o); } void L;
    object.add(m); object.position.copy(pos); object.rotation.y = d.yaw || 0; object.updateMatrixWorld(true); const mv = G.physics.addMover({ object, colliders: [m], velocity: v3() }); let open = false, y = 0;
    return { object, dispose() { G.physics.removeMover(mv); }, get open() { return open; }, step(dt) { const ls = G.lamps.get(d.group); if (!open && ls.length >= count && groupAll(d.group)) { open = true; ls.forEach(l => l.light(Infinity)); G.events.emit('lamp:door', { id: d.group, pos }); G.cam.shake?.(.25, .5); } if (open && y > -h - 1.5) { y -= dt * 3.6; object.position.y = pos.y + y; object.updateMatrixWorld(true); if (y <= -h - 1.5) { mv.enabled = false; object.visible = false; } } },
      frame() { const ls = G.lamps.get(d.group); pm.forEach((o, i) => { o.material.emissiveIntensity += ((open || ls[i]?.lit > 0 ? 2.2 : .06) - o.material.emissiveIntensity) * .15; }); } };
  };

  // The angler. Asleep it is a mound with a gong over it. Ring the gong and it wakes and swims up with you on its back.
  // def {pos (back height, asleep), rise, up:9 (seconds), rest:7}
  function anglerBody() {                                    // faces -z, back flat near y=0
    const g = new THREE.SphereGeometry(1, 40, 26).toNonIndexed(), p = g.attributes.position, v = v3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const z = v.z, tail = Math.max(0, z), taper = 1 - .62 * tail * tail; let x = v.x * 6.4 * taper, y = v.y * 5.4 * (1 - .4 * tail), Z = z * (z > 0 ? 11.5 : 9.6); y -= 2.4; if (y > 0) y *= .06; if (z < -.45 && y < -1.1 && y > -3.6) Z += 2.6 * Math.sin((y + 1.1) / -2.5 * Math.PI) * Math.min(1, (-.45 - z) * 3); p.setXYZ(i, x, y + (y > -.4 ? .18 * Math.sin(Z * .9) * Math.cos(x * .7) : 0), Z); }
    g.computeVertexNormals(); const parts = [g];
    const jaw = new THREE.CylinderGeometry(4.2, 3.2, 1.2, 26, 1, false, Math.PI / 2, Math.PI).scale(1, 1, 1.15).translate(0, -3.8, -8.2); parts.push(jaw, new THREE.BoxGeometry(8, 1.2, 3).translate(0, -3.8, -7));
    const tail = new THREE.SphereGeometry(1, 12, 10).scale(.35, 3.4, 2.6).translate(0, -2.4, 12.4); parts.push(tail); for (const s of [-1, 1]) parts.push(new THREE.SphereGeometry(1, 12, 8).scale(3, .3, 1.8).rotateZ(-s * .35).translate(s * 6.8, -2.6, 1.2)); return merge(...parts);
  }
  S.angler = d => {
    let fast = 0;   // every ring of its gong on the way up makes it swim faster (Ivo)
    const pos = toV(d.pos), rise = d.rise || 26, up = d.up || 9, rest = d.rest || 8, own = G.chars.angler?.(), object = new THREE.Group(), geo = anglerBody(); geo.deleteAttribute('normal'); geo.computeVertexNormals(); const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3a4a78, roughness: .8, flatShading: false })); body.userData.surface = 'coral'; body.castShadow = body.receiveShadow = true; object.add(body); object.position.copy(pos);
    const eyes = [], teeth = []; if (own) { object.add(own.object); body.visible = false; } else {
      for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.95, 18, 14), new THREE.MeshStandardMaterial({ color: 0x101820, emissive: 0xfff0a0, emissiveIntensity: 0, roughness: .2 })); e.position.set(s * 4.3, -.35, -5.4); object.add(e); const lid = new THREE.Mesh(new THREE.SphereGeometry(1.06, 18, 10, 0, TAU, 0, Math.PI / 2), body.material); lid.position.copy(e.position); object.add(lid); eyes.push({ e, lid, s }); }
      for (let i = 0; i < 13; i++) { const a = Math.PI * (i / 12), big = i % 2; teeth.push(new THREE.ConeGeometry(.2 + big * .08, 1 + big * .9, 7).translate(Math.cos(a) * 4, -2.7 + big * .35, -8.2 - Math.sin(a) * 4.5)); } const T = new THREE.Mesh(merge(...teeth), G.art.material('bone')); T.castShadow = true; object.add(T); }
    const mv = G.physics.addMover({ object, colliders: [body], velocity: v3() }); object.updateMatrixWorld(true);
    // lure: a real gong on a stalk that starts between the eyes
    const lure = new THREE.Group(), L = v3(0, 4.1, -9.2), gm = G.chars.gong({ r: .95 }), stalk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0, -.4, -6.4), v3(1.6, 2.4, -6.6), v3(1.9, 5.2, -7.4), v3(1, 6.3, -8.6), v3(.1, 5.8, -9.2)]), 24, .17, 8), stalkMat()); gm.object.position.copy(L); lure.add(gm.object, stalk); object.add(lure);
    // sand crust: while it sleeps, dunes hide the whole animal and its bed. Waking shakes it off in slabs.
    let crust = null, slabs = [], crustOn = true, cv = 0; if (d.outline) {
      const R = 7, A = 48, P = [], top = v3(), f = (i, j) => { const a = j / A * TAU, k = i / R, r = d.outline(a) * k; return [Math.cos(a) * r, .62 * (1 - k * k) + .12 * Math.sin(r * 1.1 + a * 3) * (1 - k) - (i === R ? .32 : 0), Math.sin(a) * r]; }; void top;
      const cell = (i, j) => { const a = f(i, j), b = f(i, j + 1), c = f(i + 1, j), e = f(i + 1, j + 1); return i ? [...a, ...b, ...c, ...b, ...e, ...c] : [...a, ...e, ...c]; }, mk = l => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); g.computeVertexNormals(); return g; };
      for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) P.push(...cell(i, j)); const g = mk(P), N = g.attributes.normal, Q = g.attributes.position, sum = new Map(), key = i => Math.round(Q.getX(i) * 50) + ',' + Math.round(Q.getZ(i) * 50); for (let i = 0; i < Q.count; i++) { const k = key(i), v = sum.get(k) || sum.set(k, v3()).get(k); v.x += N.getX(i); v.y += N.getY(i); v.z += N.getZ(i); } for (let i = 0; i < Q.count; i++) { const v = v3().copy(sum.get(key(i))).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
      const m = new THREE.Mesh(g, G.art.material('sand')), o = new THREE.Group(); m.userData.surface = 'sand'; m.receiveShadow = true; o.add(m); o.position.copy(pos); G.scene.add(o); o.updateMatrixWorld(true); crust = { o, m, mv: G.physics.addMover({ object: o, colliders: [m], velocity: v3() }) };
      for (let s = 0; s < 16; s++) for (const [i0, i1] of [[1, 4], [4, R]]) { const l = []; for (let i = i0; i < i1; i++) for (let j = s * 3; j < s * 3 + 3; j++) l.push(...cell(i, j)); const q = new THREE.Mesh(mk(l), m.material); q.visible = false; o.add(q); slabs.push({ q, a: (s + .5) / 16 * TAU, v: v3() }); }
    }
    const shed = () => { crustOn = false; crust.mv.enabled = false; crust.m.visible = false; for (const s of slabs) { s.q.visible = true; s.q.position.set(0, 0, 0); s.q.rotation.set(0, 0, 0); s.v.set(Math.cos(s.a) * (2 + Math.random() * 3), 2.5 + Math.random() * 3, Math.sin(s.a) * (2 + Math.random() * 3)); } cv = 0; G.audio.sfx('crumble', { pos }); G.cam.shake?.(.45, .7); for (let i = 0; i < 6; i++) G.fx.burst('dust', v3(pos.x + Math.cos(i) * 5, pos.y + .5, pos.z + Math.sin(i) * 8), { scale: 2 }); };
    const tp = pos.clone().add(L), relic = d.relic, rp = v3(0, -2.2, -10.4); let breath = 0, st = 'sleep', t = 0, wake = 0, y = 0, h = light(tp, 9, Infinity, new THREE.Color(0xffd890)), rel = null;
    const target = G.targets.add({ pos: tp, radius: .95, kind: 'gong', onRing() { gm.ring(1); const asleep = st === 'sleep'; if (st === 'up') { fast = Math.min(2, fast + .5); G.fx.burst('bubbles', tp, { n: 14 }); G.cam.shake?.(.12, .25); } if (asleep) { st = 'wake'; fast = 0; t = 0; G.events.emit('angler:wake', { pos: tp }); G.cam.shake?.(.5, 1.2); } if (asleep) return { launch: v3(0, 13.5, 6) };   // up and back, so you come down on its back, not in front of its teeth
    } });
    const rp0 = pos.clone().add(rp); if (relic != null) { light(rp0, 7, Infinity, new THREE.Color(0xffb27a), .8); rel = G.spawn({ type: 'relic', index: relic, pos: pos.clone().add(rp), live: true }); }
    return { object, target, mover: mv, get state() { return st; }, get y() { return y; }, dispose() { if (crust) { G.scene.remove(crust.o); G.physics.removeMover(crust.mv); } G.physics.removeMover(mv); gm.dispose?.(); h?.off?.(); }, step(dt) {
      t += dt; const P = G.player, on = Math.abs(P.pos.x - pos.x) < 8 && Math.abs(P.pos.z - pos.z) < 16 && (P.pos.y > pos.y + y - 5 || P.pos.y < pos.y - 1.5); if (st === 'wake') { wake = Math.min(1, t / .7); if (crust && crustOn) { crust.o.position.y = pos.y + Math.sin(t * 60) * .05; if (t > 1.1) shed(); } if (t > 1.5) { st = 'up'; t = 0; G.events.emit('angler:rise', { pos: tp }); } }
      else if (st === 'up') { t += dt * fast; const k = Math.min(1, t / up); y = rise * (k * k * k * (k * (k * 6 - 15) + 10)); if (k >= 1) { st = 'top'; t = 0; } }
      else if (st === 'top') { if (t > rest && !on) { st = 'down'; t = 0; } }
      else if (st === 'down') { const k = Math.min(1, t / 5); y = rise * (1 - k * k * (3 - 2 * k)); wake = 1 - k * .9; if (k >= 1) { st = 'sleep'; y = 0; wake = 0; if (crust) { crustOn = true; crust.o.position.y = pos.y; crust.mv.enabled = true; crust.m.visible = true; G.fx.burst('dust', pos, { scale: 3 }); } } }
      if (!crustOn && cv < 3) { cv += dt; for (const s of slabs) { s.v.y -= 22 * dt; s.q.position.addScaledVector(s.v, dt); s.q.rotation.x += s.v.z * .03 * dt; if (cv >= 3) s.q.visible = false; } }
      object.position.set(pos.x + (y > 0 ? Math.sin(t * .8) * .12 : 0), pos.y + y + (st === 'sleep' ? 0 : Math.sin(G.time.t * 1.7) * .08), pos.z); object.rotation.z = st === 'up' ? Math.sin(t * 1.1) * .02 : 0; object.updateMatrixWorld(true); target.pos.copy(L).applyMatrix4(object.matrixWorld); if (h?.pos) h.pos.copy(target.pos); rp0.copy(rp).applyMatrix4(object.matrixWorld); rel?.moveTo?.(v3().copy(rp).applyMatrix4(object.matrixWorld));
      // never trap anyone under it: it spits you out at the door
      if ((st === 'sleep' || (st === 'down' && y < 9)) && playing() && P.pos.y < pos.y - 1.6 && Math.abs(P.pos.x - pos.x) < 8 && P.pos.z > pos.z - 16 && P.pos.z < pos.z + 15.5) { G.fx.burst('splash', P.pos, { scale: 2 }); P.teleport(v3(pos.x + (d.spit?.[0] ?? 0), pos.y + .6, pos.z + (d.spit?.[1] ?? 18)), 0); P.launch(v3(0, 13, 2.5), { state: 'bounce' }); G.fx.burst('bubbles', P.pos, { n: 20 }); }
      breath -= dt; if (rel && !G.game.stats.relics[relic] && (st === 'up' || st === 'top') && breath <= 0) { breath = .55; G.fx.burst('bubbles', v3(0, -1.4, -11.4).applyMatrix4(object.matrixWorld), { n: 8 }); }   // it breathes out: follow the bubbles down to the jaw
    }, frame() { own?.set?.({ wake, t: G.time.t }); for (const q of eyes) { q.e.material.emissiveIntensity = wake * 1.6; q.lid.rotation.z = -q.s * wake * 1.5; q.lid.visible = wake < .97; } } };
  };
}
