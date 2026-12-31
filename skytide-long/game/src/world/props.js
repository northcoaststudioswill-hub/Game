// Pickups and devices (Moss). Registered in G.spawners: pearl, relic, checkpoint, gong, hook, vent, spring, crumble, finish, breach, gate, hint.
// Ringable things share one look (pale gold glow, reserved colour) so players learn "gold glow = ring it" once.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), toV = p => Array.isArray(p) ? v3(...p) : p.clone(), TAU = Math.PI * 2;
const strip = g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; };
const merge = (...l) => mergeGeometries(l.map(strip)), at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); return g.translate(x, y, z); };
const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
// bell hanging from y=0 downwards, mouth radius r
export const bellGeo = (r, n = 32) => merge(
  lathe([[0, 0], [.2, -.01], [.42, -.06], [.52, -.2], [.56, -.5], [.62, -.85], [.74, -1.15], [.92, -1.38], [1, -1.5], [1.0, -1.58], [.93, -1.56], [.8, -1.35], [.6, -1.05], [.48, -.5], [.4, -.2], [0, -.12]].map(p => [p[0] * r, p[1] * r]), n),
  at(new THREE.TorusGeometry(.6 * r, .035 * r, 6, n), 0, -.72 * r, 0, Math.PI / 2), at(new THREE.TorusGeometry(.86 * r, .04 * r, 6, n), 0, -1.27 * r, 0, Math.PI / 2), at(new THREE.TorusGeometry(.16 * r, .06 * r, 6, 14), 0, .12 * r, 0));
const mats = {};
const GOLD = 0xffe7a0;
function ringable(G, e = .55) { return new THREE.MeshStandardMaterial({ color: 0xf0c25c, emissive: GOLD, emissiveIntensity: e, roughness: .32, metalness: .55 }); }

const beamMat = (c, a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(c) }, a: { value: a } }, vertexShader: 'varying vec2 u; varying float r; void main(){ u=uv; vec4 m=modelViewMatrix*vec4(position,1.); r=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz))); gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 u; varying float r; uniform vec3 c; uniform float a; void main(){ gl_FragColor=vec4(c,a*r*r*smoothstep(0.,.5,u.y)*smoothstep(1.,.35,u.y)); }' });
export function createPearls(G) {
  const items = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = v3(), c = v3(), p = v3(), hide = new THREE.Matrix4().makeScale(0, 0, 0); let mesh = null, t = 0;
  let geo, mat;   // Pip's mother-of-pearl, fetched on first build because chars loads after world
  function build() { if (mesh) G.scene.remove(mesh); if (!items.length) { mesh = null; return; } if (!geo) ({ geometry: geo, material: mat } = G.chars.pearl()); mesh = new THREE.InstancedMesh(geo, mat, items.length); mesh.frustumCulled = false; mesh.name = 'pearls'; G.scene.add(mesh); frame(0); }
  const near = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };   // a pearl right in front of the lens would be a white hole: it steps aside, unless Tolly is about to take it (Rae)
  function frame() { if (!mesh) return; const e = G.camera.position, P = G.player?.pos || e; items.forEach((it, i) => { if (it.got) { mesh.setMatrixAt(i, hide); return; } const b = it.fly ? 0 : Math.sin(t * 2.6 + i * .55) * .09, dc = e.distanceTo(it.pos), k = (it.fly ? .8 : 1 + .06 * Math.sin(t * 5 + i)) * (dc > 6 ? 1 : Math.max(near(2, 6, dc), near(5, 2.5, it.pos.distanceTo(P)))); mesh.setMatrixAt(i, m4.compose(p.set(it.pos.x, it.pos.y + b, it.pos.z), q, s.setScalar(k))); }); mesh.instanceMatrix.needsUpdate = true; }
  return {
    items, total: 0,
    load(list) { items.length = 0; for (const x of list) items.push({ pos: x.clone(), got: false, fly: 0 }); this.total = items.length; build(); },
    add(pos, fly = false) { items.push({ pos: pos.clone(), got: false, fly: fly ? .001 : 0 }); this.total = items.length; G.game.stats.pearlsTotal = items.length; build(); },
    clear() { items.length = 0; build(); },
    step(dt) {
      t += dt; const P = G.player; if (!P || G.game.state !== 'playing') return; c.copy(P.pos).y += .75; const mag = ['zip', 'ring', 'slam'].includes(P.state) ? 3.1 : 2.3;
      items.forEach((it, i) => {
        if (it.got) return; const d = it.pos.distanceTo(c); if (!it.fly && d < mag) it.fly = .001;
        if (it.fly) { it.fly += dt; const sp = 9 + it.fly * 60; if (d < .55 + sp * dt) { it.got = true; G.game.collect('pearl', i); G.fx.burst('pearl', it.pos); } else it.pos.lerp(c, Math.min(1, sp * dt / d)); }
      });
    }, frame,
  };
}

export function registerProps(G, pearls) {
  const S = G.spawners, near = (pos, r, dy = 2.5) => { const P = G.player.pos; return Math.abs(P.y - pos.y) < dy && Math.hypot(P.x - pos.x, P.z - pos.z) < r; }, playing = () => G.game.state === 'playing';
  const shadow = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  const refund = () => G.player.refund?.();

  S.pearl = d => { pearls.add(toV(d.pos), d.fly); return null; };

  S.pearls = d => { const p = toV(d.pos), c = d.n || 8; for (let i = 0; i < c; i++) pearls.add(p.clone().add(v3(Math.cos(i / c * TAU) * 2, .3 * (i % 2), Math.sin(i / c * TAU) * 2))); return null; };
  S.relic = d => {
    const pos = toV(d.pos); mats.beam ??= beamMat(0xffe9d0, .3);
    const object = new THREE.Group(), model = G.chars.relic({ index: d.index || 0 }), shell = model.object, ray = new THREE.Mesh(new THREE.CylinderGeometry(.35, .8, 5, 16, 1, true), mats.beam); ray.position.y = 1.4; object.add(shell, ray); object.position.copy(pos); let got = false, t = 0;
    const e = { object, moveTo(p) { pos.copy(p); object.position.copy(p); }, dispose() { model.dispose(); }, step(dt) { t += dt; if (got) { shell.position.y += dt * 4; shell.scale.multiplyScalar(1 - dt * 2.2); if (t > 1) G.removeEntity(e); return; } const P = G.player.pos; if (playing() && Math.hypot(P.x - pos.x, P.y + .75 - pos.y, P.z - pos.z) < 1.7) { got = true; t = 0; ray.visible = false; G.game.collect('relic', d.index || 0); G.fx.burst('relic', pos); G.art.pulse(pos, 14, .7); } },
      frame(dt) { shell.rotation.y += dt * (got ? 14 : 1.6); if (!got) shell.position.y = Math.sin(t * 1.8) * .14; } }; return e;
  };

  // THE POST IS WHERE HE HAS STOOD, not what he has touched (Hana, after guest 8: he stood on the disc of the second one, much higher, and the bubble took him to the first).
  //   on the same floor: firm ground all the way from him to it, no higher and no lower than a step. He has to stay on it for a moment; whoever only runs by has to touch it, as ever
  const floorTo = (p, q, far) => { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d > far || Math.abs(p.y - q.y) > 1.3) return false; const n = Math.max(2, Math.ceil(d / 1.4)); let y = p.y, holes = 0; for (let i = 1; i < n; i++) { const k = i / n, g = G.physics.groundAt(p.x + (q.x - p.x) * k, y + 1, p.z + (q.z - p.z) * k, 2.4); if (!g) { if (++holes > 1) return false; continue; }   /* the mast stands in the middle of a disc: one step may be missing */ if (g.mover?.moved || Math.abs(g.point.y - y) > 1.2 && ++holes > 1) return false; if (Math.abs(g.point.y - y) <= 1.2) y = g.point.y; } return true; };
  //   standing never sets him back, anywhere. And behind the doors the furthest one counts even when he touches: whoever falls and touches an earlier one on his way back is healed there and keeps the later. On the way down through the Scales the house says itself where he is
  const later = (me, all) => { if (G.game.levelId === 'scales' && G.scales?.opened || !all && !G.journey?.far()) return false; const l = (G.game.level.entities || []).filter(e => e.type === 'checkpoint').map(e => toV(e.pos)), c = G.game.checkpoint.pos, at = p => { let b = -1, bd = 9.5; l.forEach((q, i) => { const d = q.distanceTo(p); if (d < bd) { bd = d; b = i; } }); return b; }; return at(c) > at(me); };
  S.checkpoint = d => {
    const pos = toV(d.pos), object = new THREE.Group(), side = 1.0; let on = false, sw = 0, t = 0, stood = 0, ask = 0;
    const model = G.chars.checkpoint(); object.add(model.object); object.position.copy(pos); object.rotation.y = (d.yaw || 0);
    const target = G.targets.add({ pos: pos.clone().add(v3(0, 2.2, 0)), radius: .7, kind: 'bell', noAim: true, onRing() { sw = 1; model.ring(); light(); }, onLatch() { } });
    function light() { if (on) return; on = true; sw = 1; model.set(true); model.ring(1); target.active = false; const c = pos.clone(); c.x -= Math.cos(d.yaw || 0) * .3; c.y += .1; if (later(pos)) G.audio.sfx?.('checkpoint'); else { for (const o of G.entities) if (o.checkpointOff && o !== e) o.checkpointOff(); G.game.setCheckpoint(c, d.face ?? 0); } G.player.heal(4); G.art.pulse(pos, 10, .5); }
    const e = { object, target, checkpointOff() { on = false; model.set(false); }, dispose() { model.dispose(); }, step(dt) { t += dt; sw = Math.max(0, sw - dt * .45); if (!on && playing()) { if (near(pos, 3.2, 3)) return light(); const P = G.player; if (!P.grounded || P.groundMover?.moved || G.combat?.fight || later(pos, true)) stood = Math.max(0, stood - dt); else if ((ask -= dt) <= 0) { ask = .12; stood = floorTo(P.pos, pos, G.journey?.far() ? 10 : 7) ? stood + .12 : Math.max(0, stood - .12); if (stood > (G.journey?.far() ? .45 : 1)) light(); } } } }; return e;
  };

  // gong: ring it, launch off it. def {pos, yaw, r=.95, bounce, hang: length of short strap, id}
  S.gong = d => {
    const pos = toV(d.pos), r = d.r || .95, object = new THREE.Group(), sw = new THREE.Group(), g = G.chars.gong({ r }); sw.position.y = r + .6; g.object.position.y = -(r + .6); sw.add(g.object); object.add(sw); object.position.copy(pos); object.rotation.y = d.yaw || 0; shadow(object); let a = 0, w = 0, fd = 0, rung = 9, wasFar = null;
    const target = G.targets.add({ pos: pos.clone(), radius: r, kind: 'gong', bounce: d.bounce ?? 1, id: d.id, onRing(i) { g.ring(1); rung = 0; w += 7; G.events.emit('gong', { id: d.id, pos }); return d.launch ? { launch: toV(d.launch) } : undefined; } });
    return { object, target, dispose() { g.dispose?.(); }, step(dt) { rung += dt; w += (-a * 60 - w * 1.8) * dt; a += w * dt; }, frame(dt) { sw.rotation.x = a * .8 + Math.sin(G.time.t * 1.1 + pos.x) * .03;
      const c = G.camera.position, l = pos.distanceTo(c), far = l > 48; if (far !== wasFar) { wasFar = far; const [disc, strap] = g.object.children; strap.visible = !far; disc.castShadow = !far; }   // far away it is one draw call, not four
      object.visible = l < 150 && !G.twins?.gong(g, l); if (l > 14) { if (fd) g.fade(fd = 0); return; }   // see-through while it hangs between the lens and Tolly
      const P = G.player.pos, dx = P.x - c.x, dy = P.y + .9 - c.y, dz = P.z - c.z, L = Math.hypot(dx, dy, dz) || 1, al = ((pos.x - c.x) * dx + (pos.y - c.y) * dy + (pos.z - c.z) * dz) / L, off = Math.sqrt(Math.max(0, l * l - al * al)), want = al > -.5 && al < L - (rung > .06 && rung < 1.5 ? .15 : 1.4) && off < 1 + Math.max(rung < 1.5 ? 1 : .5, (4.5 - al) * .8) ? .8 : 0;   // the one just rung goes from the moment he lets go
      const k = fd + (want - fd) * Math.min(1, (dt || .016) * 20); if (k > .01 || fd) g.fade(fd = k < .01 ? 0 : k); } };
  };
  // hook: a ring with an arrow fin. Throws you along def.launch.
  S.hook = d => {
    const pos = toV(d.pos), object = new THREE.Group(), mat = ringable(G, .7), L = toV(d.launch || [0, 17, 0]), dir = L.clone().normalize(), g = new THREE.Mesh(merge(new THREE.TorusGeometry(.7, .13, 8, 26), at(new THREE.ConeGeometry(.34, .8, 4), 0, 1.25, 0), at(new THREE.ConeGeometry(.24, .55, 4), 0, 1.75, 0)), mat);
    object.add(g); object.position.copy(pos); g.quaternion.setFromUnitVectors(v3(0, 1, 0), dir); shadow(object); let glow = 0;
    const target = G.targets.add({ pos: pos.clone(), radius: .9, kind: 'hook', bounce: 1, onRing() { glow = 1; return { launch: L.clone() }; } });
    return { object, target, step(dt) { glow = Math.max(0, glow - dt * 1.4); }, frame() { mat.emissiveIntensity = .7 + .25 * Math.sin(G.time.t * 5) + glow * 2; g.scale.setScalar(1 + glow * .3); } };
  };

  // vent: water column that lifts you `height` metres. capped: a shell lid you must break with a slam.
  const ventMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u; varying float r; uniform float t; void main(){ u=uv; vec3 p=position; p.xz*=1.+.07*sin(uv.y*16.-t*9.)+.05*sin(uv.y*37.-t*14.); vec4 m=modelViewMatrix*vec4(p,1.); vec3 n=normalize(normalMatrix*normal); r=1.-abs(dot(n,normalize(-m.xyz))); gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 u; varying float r; uniform float t,k; float s(vec2 p){ return sin(p.x*25.+sin(p.y*3.-t*6.)*1.5)*sin(p.y*7.-t*13.+sin(p.x*12.)); } void main(){ float f=smoothstep(.15,.9,s(u)*.5+.5); float e=smoothstep(1.,.78,u.y)*smoothstep(0.,.04,u.y); float a=(.18+.45*f+r*r*.55)*e*k; gl_FragColor=vec4(mix(vec3(.24,.78,.74),vec3(.93,1.,.96),f*.7+r*.3),a); }' });
  S.vent = d => {
    const pos = toV(d.pos), H = d.height || 8, R = d.radius || 1.5, object = new THREE.Group(), mat = ventMat(); let open = d.capped ? 0 : 1, inside = false, t = Math.random() * 9, off = null, lid = null, shards = [];
    const col = new THREE.Mesh(new THREE.CylinderGeometry(R * .95, R * .7, H, 26, 14, true).translate(0, H / 2, 0), mat), rimM = G.chars.ventRim({ radius: R }), rim = rimM.object; object.add(col, rim); rim.castShadow = rim.receiveShadow = true; object.position.copy(pos);
    if (d.capped) {
      const lm = ringable(G, .25); lid = new THREE.Group(); // six shell wedges around a bell-shaped boss: "something bell-shaped lands here"
      for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(R * .98, R * 1.08, .34, 6, 1, false, i / 6 * TAU + .03, TAU / 6 - .06), G.art.material('shell')); w.position.y = .16; w.castShadow = w.receiveShadow = true; lid.add(w); shards.push({ m: w, a: (i + .5) / 6 * TAU }); }
      const mark = new THREE.Mesh(merge(at(new THREE.TorusGeometry(R * .62, .07, 6, 30), 0, .36, 0, Math.PI / 2), at(new THREE.TorusGeometry(R * .3, .05, 6, 24), 0, .36, 0, Math.PI / 2)), lm); lid.add(mark); lid.userData.mark = mark; lid.userData.mat = lm; object.add(lid); col.visible = false;
      let knocks = 0; const crack = i => { if (open) return; if (Math.hypot(i.pos.x - pos.x, i.pos.z - pos.z) < R + 2.2 && Math.abs(i.pos.y - pos.y) < 2.5) { open = .001; col.visible = true; lid.userData.mark.visible = false; for (const s of shards) { s.v = v3(Math.sin(s.a) * 6, 9 + Math.random() * 4, Math.cos(s.a) * 6); s.w = v3(Math.random() * 9 - 4, 3, Math.random() * 9 - 4); } G.audio.sfx('shellbreak', { pos }); G.fx.burst('shell', pos); G.fx.burst('column', pos, { height: H, radius: R }); G.events.emit('vent:open', { id: d.id, pos }); } };
      // bell-first is the way; but whoever hops about on the lid and does not know it, knocks: it turns and bubbles more every time and breaks at the fourth
      const o1 = G.events.on('ring', i => { if (i.kind === 'slam') crack(i); }), o2 = G.events.on('player:land', e => { const P = G.player.pos; if (open || e.slam || !playing() || !(e.speed > 4) || Math.hypot(P.x - pos.x, P.z - pos.z) > R + .4 || Math.abs(P.y - pos.y) > 1.2) return; if (++knocks >= 4) crack({ pos: P }); else { lid.rotation.y += .14; G.fx.burst('bubbles', pos, { n: 10 + knocks * 6 }); G.audio.sfx('crumble', { pos, gain: .5 }); } }); off = () => { o1?.(); o2?.(); };
    }
    return { object, get open() { return open > 0; }, dispose() { off?.(); mat.dispose(); rimM.dispose(); }, step(dt) {
      t += dt; mat.uniforms.t.value = t; if (lid && open > 0 && shards.length) { for (const s of shards) { s.v.y -= 26 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += s.w.x * dt; s.m.rotation.z += s.w.z * dt; } if (shards[0].m.position.y < -14) { object.remove(lid); shards = []; } }
      if (d.rest) { const r = d.rest(); col.visible = !r; if (r) { inside = false; return; } }   // the canal is full: its springs rest
      if (!open) return; open = Math.min(1, open + dt * 1.8); col.scale.y = open; const P = G.player, x = P.pos.x - pos.x, z = P.pos.z - pos.z, top = pos.y + H * open, inn = playing() && x * x + z * z < R * R * 1.15 && P.pos.y > pos.y - 1 && P.pos.y < top;
      if (inn && P.state !== 'slam' && P.state !== 'zip') { const want = Math.min(17, 3 + Math.sqrt(Math.max(0, 2 * 40 * (top - P.pos.y - 1.2)))); if (!inside) { P.launch(v3(P.vel.x, Math.max(P.vel.y, 9), P.vel.z), { keepH: true, state: 'bounce' }); refund(); G.audio.sfx('vent', { pos: P.pos }); G.fx.burst('splash', P.pos, { scale: .6 }); } if (P.vel.y < want) P.vel.y = Math.min(want, P.vel.y + 95 * dt); } inside = inn;
    }, frame() { if (lid?.userData.mat) lid.userData.mat.emissiveIntensity = .35 + .3 * Math.sin(t * 4); } };
  };

  // spring sponge: land on it, get thrown. def {pos, power=20 (up speed), dir:[x,z] optional push}
  S.spring = d => {
    const pos = toV(d.pos), object = new THREE.Group(), r = d.r || 1.25, model = G.chars.spring({ r });
    object.add(model.object); object.position.copy(pos); let sq = 0, sv = 0, cool = 0;
    return { object, dispose() { model.dispose(); }, step(dt) { cool -= dt; sv += (-sq * 260 - sv * 9) * dt; sq += sv * dt; const P = G.player; if (cool <= 0 && playing() && P.vel.y <= 1 && P.pos.y > pos.y - .1 && P.pos.y < pos.y + 1.15 && Math.hypot(P.pos.x - pos.x, P.pos.z - pos.z) < r + .3) { cool = .25; sv = -9; const D = d.dir || [0, 0]; P.pos.y = Math.max(P.pos.y, pos.y + .9); P.launch(v3(d.dir ? D[0] : P.vel.x, d.power || 20, d.dir ? D[1] : P.vel.z), { keepH: !d.dir, state: 'bounce' }); refund(); G.audio.sfx('spring', { pos }); } }, frame() { model.set(sq); } };
  };

  // crumbling coral plate. def {pos (top), r=1.8, hold=.65, back=3.2}
  S.crumble = d => {
    const pos = toV(d.pos), r = d.r || 1.8, object = new THREE.Group(), g = new THREE.CylinderGeometry(r, r * .72, .55, 11, 2).translate(0, -.275, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .09 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 3 + pos.x); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals();
    const m = new THREE.Mesh(strip(g), G.art.material('coral_c')); m.userData.surface = 'coral'; object.add(m); object.position.copy(pos); shadow(object); object.updateMatrixWorld(true); const mv = G.physics.addMover({ object, colliders: [m], velocity: v3() }); let st = 0, t = 0, vy = 0;
    return { object, mover: mv, dispose() { G.physics.removeMover(mv); }, step(dt) {
      t += dt; const P = G.player; if (st === 0) { if (playing() && P.grounded && Math.abs(P.pos.y - pos.y) < .4 && Math.hypot(P.pos.x - pos.x, P.pos.z - pos.z) < r + .25) { st = 1; t = 0; G.audio.sfx('crumble', { pos }); G.fx.burst('dust', pos); } }
      else if (st === 1) { m.position.x = Math.sin(t * 70) * .05; m.position.y = -t * .12; if (t > (d.hold || .65)) { st = 2; t = 0; vy = 0; G.physics.removeMover(mv); } }
      else if (st === 2) { vy -= 30 * dt; m.position.y += vy * dt; m.rotation.x += dt * .8; if (t > (d.back || 3.2)) { st = 3; t = 0; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); } }
      else { const k = Math.min(1, t * 3); m.scale.setScalar(k); if (k >= 1) { st = 0; G.physics.addMover(mv); } }
    } };
  };

  // the great bell that ends a level. pos = top of the bell (hanging point)
  S.finish = d => {
    const pos = toV(d.pos), R = d.r || 2.6, object = new THREE.Group(), model = G.chars.finishBell({ r: R, great: d.great }); object.add(model.object); object.position.copy(pos); let done = 0, t = 0;
    const target = G.targets.add({ pos: pos.clone().add(v3(0, -R * .9, 0)), radius: R * .85, kind: 'bell', bounce: 1, onRing() { if (done) return; done = .001; t = 0; model.ring(1.2); G.game.setState('cutscene'); G.player.setCine?.(true); G.events.emit('bell:great', { pos: target.pos }); G.hitstop(.12); G.cam.shake?.(.5, .8); G.cam.focus?.({ pos: target.pos, dist: 17, height: 5, time: 3.2 }); G.art.pulse(target.pos, 160, 1.6); G.fx.ringWave(target.pos, 60, GOLD); } });
    return { object, target, dispose() { model.dispose(); }, step(dt) { t += dt; if (done) { const was = t - dt; if (was < .9 && t >= .9) model.ring(.5); if (was < .9 && t >= .9) G.art.pulse(target.pos, 160, 1); if (was < 1.8 && t >= 1.8) G.art.pulse(target.pos, 160, .8); if (was < 2.6 && t >= 2.6) { G.cam.release?.(); G.player.setCine?.(false); if (!G.ride?.start(target.pos)) G.game.completeLevel(); } } } };
  };

  // breach: a bright eye in the sea's surface. Fly up through it, swim in low gravity, drop back out anywhere.
  S.breach = d => {
    const pos = toV(d.pos), R = d.radius || 4, W = d.swim || 16, H = d.depth || 14; pos.y = G.game.level.seaY ?? G.art.seaY ?? pos.y; let inn = false, t = 0;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float t; void main(){ float r=length(u), a=atan(u.y,u.x); float s=.5+.5*sin(a*5.+r*14.-t*2.4); float e=smoothstep(1.,.55,r); float c=e*(.25+.55*s*smoothstep(.1,.7,r))+smoothstep(.12,0.,abs(r-.72))*.7; gl_FragColor=vec4(vec3(1.,.93,.74)*c,c); }' });
    const object = new THREE.Group(), eye = new THREE.Mesh(new THREE.PlaneGeometry(R * 2.7, R * 2.7).rotateX(Math.PI / 2), mat), ray = new THREE.Mesh(new THREE.CylinderGeometry(R * .8, R * 1.1, 26, 24, 1, true).translate(0, -13, 0), mats.eyebeam ??= beamMat(0xfff0c8, .22)); eye.position.y = -.5; object.add(eye, ray); object.position.copy(pos);
    const go = on => { inn = on; G.player.setSwim(on); G.events.emit('breach', { enter: on, pos }); G.fx.burst('splash', G.player.pos, { scale: 2 }); };
    return { object, dispose() { if (inn) go(false); mat.dispose(); }, step(dt) {
      t += dt; mat.uniforms.t.value = t; const P = G.player, x = P.pos.x - pos.x, z = P.pos.z - pos.z, r = Math.hypot(x, z); if (!playing()) { if (inn && G.game.state === 'dead') go(false); return; }
      if (!inn) { if (P.pos.y > pos.y - 1.2 && P.pos.y < pos.y + H && r < W) go(true); return; }
      if (P.pos.y < pos.y - 2.2) return go(false); if (r > W) { const k = (r - W) * 9 * dt; P.vel.x -= x / r * k * 6; P.vel.z -= z / r * k * 6; } if (P.pos.y > pos.y + H) P.vel.y -= 40 * dt;
    } };
  };

  // coral bars that sink when an encounter or a gong with this id is done
  S.gate = d => {
    const pos = toV(d.pos), w = d.width || 5, h = d.height || 4, object = new THREE.Group(), g = Array.from({ length: Math.round(w / .8) }, (_, i, n = Math.round(w / .8)) => at(new THREE.CylinderGeometry(.16, .3, h + 1 + Math.sin(i * 2.4) * .5, 8), (i + .5) / n * w - w / 2, h / 2 - .5, Math.sin(i * 1.7) * .15)); const m = new THREE.Mesh(merge(...g), G.art.material('coral_a')); m.userData.surface = 'coral'; object.add(m); object.position.copy(pos); object.rotation.y = d.yaw || 0; shadow(object); object.updateMatrixWorld(true);
    const mv = G.physics.addMover({ object, colliders: [m], velocity: v3() }); let open = false, y = 0; const off = ['encounter:clear', 'gong', 'vent:open'].map(n => G.events.on(n, e => { if (e.id === d.id && d.id != null && !open) { open = true; G.audio.sfx('crumble', { pos }); G.cam.shake?.(.15, .4); } }));
    return { object, dispose() { off.forEach(f => f()); G.physics.removeMover(mv); }, step(dt) { if (open && y > -h - 1.5) { y -= dt * 4; object.position.y = pos.y + y; object.updateMatrixWorld(true); if (y <= -h - 1.5) G.physics.removeMover(mv); } } };
  };

  // last-resort help: only appears if the player lingers near `pos` for `delay` seconds without causing `until`
  // again: an event after which it may speak once more, 3 s beside it, at most every 20 s: who missed the angler's ride needs the words more than who never tried (Tess)
  S.hint = d => { const pos = toV(d.pos); let t = 0, done = false, wait = d.delay || 8, said = 0; const offs = [G.events.on(d.until, e => { if (!d.filter || d.filter(e)) done = true; })]; if (d.again) offs.push(G.events.on(d.again, () => { done = false; t = 0; wait = 3; })); return { dispose() { offs.forEach(f => f()); }, step(dt) { said -= dt; if (done || !playing()) return; if (near(pos, d.radius || 9, 6)) t += dt; if (t > wait && said <= 0) { done = true; said = 20; G.ui.prompt(d.action, d.text); } } }; };
}
