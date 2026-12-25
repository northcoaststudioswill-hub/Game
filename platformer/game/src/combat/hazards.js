// Projectiles, shock rings and static hazards. (Knox)
import * as THREE from 'three';
import { vec, TELL } from './index.js';
const a = new THREE.Vector3(), b = new THREE.Vector3();

export function installHazards(G, C) {
  // ---- urchin shot: slow, bright, and a ring target. Ring it and it goes home. ----
  const spike = (() => { const g = new THREE.IcosahedronGeometry(.3, 0), p = [], n = new THREE.Vector3(), q = new THREE.Vector3(), r = new THREE.Vector3(), P = g.attributes.position;
    for (let i = 0; i < P.count; i += 3) { const v = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(P, i + k)); n.copy(v[0]).add(v[1]).add(v[2]).normalize().multiplyScalar(.62); for (let k = 0; k < 3; k++) { q.copy(v[k]); r.copy(v[(k + 1) % 3]); p.push(...q.toArray(), ...r.toArray(), ...n.toArray()); } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.computeVertexNormals(); return o; })();
  const hot = new THREE.MeshStandardMaterial({ color: 0x3a1030, emissive: TELL, emissiveIntensity: 1.6, roughness: .5, flatShading: true });
  const gold = new THREE.MeshStandardMaterial({ color: 0x8a6a20, emissive: 0xffe7a0, emissiveIntensity: 1.5, roughness: .4, flatShading: true });
  const blob = new THREE.CircleGeometry(.5, 20).rotateX(-Math.PI / 2), blobM = new THREE.MeshBasicMaterial({ color: 0x14060f, transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

  C.shoot = (from, dir, { owner = null, speed = 10, gravity = 0, life = 4, vel: v0 = null } = {}) => {
    const object = new THREE.Group(), mesh = new THREE.Mesh(spike, hot), shadow = new THREE.Mesh(blob, blobM); object.add(mesh); mesh.castShadow = true;
    object.position.copy(from); const pos = object.position, vel = v0 ? v0.clone() : dir.clone().normalize().multiplyScalar(speed); let t = 0, back = false, gone = false;
    G.scene.add(shadow);
    const end = () => { if (gone) return; gone = true; queue.push(ent); };
    const target = { pos, radius: .55, kind: 'enemy', active: true, bounce: 1, owner: 'shot', onRing(info) { ret(info); return { bounce: 1, perfect: false }; }, onSlam: ret };
    function ret(info) {
      if (back) return; back = true; t = 0; gravity = 0; mesh.material = gold; target.active = false; C.feel('crack', pos); G.events.emit('enemy:return', { pos });
      if (owner && !owner.dead) vel.copy(owner.target.pos).sub(pos).normalize().multiplyScalar(26); else vel.copy(info?.dir || G.player.facing).normalize().multiplyScalar(22);
    }
    const ent = {
      object, target, shot: true,
      step(dt) {
        if (gone) return; t += dt; if (t > life) return end();
        if (back && owner && !owner.dead) { vel.copy(owner.target.pos).sub(pos).normalize().multiplyScalar(26); if (pos.distanceTo(owner.target.pos) < owner.K.radius + .5) { owner.hitByShot ? owner.hitByShot() : owner.smash(); return end(); } }
        vel.y -= gravity * dt; a.copy(vel).normalize(); const L = vel.length() * dt, w = G.physics.raycast(pos, a, L + .25);
        pos.addScaledVector(vel, dt); mesh.rotation.x += dt * 7; mesh.rotation.y += dt * 4;
        if (!back && C.touches(pos, .38) && C.hurt(pos)) { G.fx.burst('spark', pos, { count: 10 }); return end(); }
        if (w && !(back && owner)) { G.fx.burst('spark', pos, { count: 8 }); end(); }
      },
      frame() { const g = G.physics.groundAt(pos.x, pos.y, pos.z, 14); shadow.visible = !!g; if (g) { shadow.position.copy(g.point).y += .04; shadow.scale.setScalar(1 - Math.min(.6, (pos.y - g.point.y) * .06)); } },
      dispose() { gone = true; G.scene.remove(shadow); },
    };
    G.targets.add(target); return G.addEntity(ent);
  };

  // ---- shock ring: jump it. Height above the ring matters, so an air route is always an answer. ----
  const ringGeo = new THREE.RingGeometry(.9, 1, 64, 1).rotateX(-Math.PI / 2), wallGeo = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true);
  C.shock = (at, { max = 14, speed = 10, height = .9, air = false, color = TELL, from = null, damage = 1 } = {}) => {
    const object = new THREE.Group(), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, o: { value: 1 } },
      vertexShader: 'varying float h; void main(){ h = position.y + .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; uniform float o; varying float h; void main(){ float a = pow(1. - clamp(h, 0., 1.), 1.6); gl_FragColor = vec4(mix(c, vec3(1.), a * a * .5) * 1.6, a * o); }' });
    const wall = new THREE.Mesh(wallGeo, m), flat = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8, depthWrite: false })); wall.frustumCulled = flat.frustumCulled = false; object.add(wall, flat);
    object.position.copy(at); let r = .6, hit = false, gone = false; const H = air ? 1.6 : height;
    const ent = {
      object, shock: true, get r() { return r; },
      step(dt) {
        if (gone) return; r += speed * dt; const P = C.playerCenter, dd = Math.hypot(P.x - object.position.x, P.z - object.position.z), dy = air ? Math.abs(P.y - object.position.y) : G.player.pos.y - object.position.y;
        if (!hit && Math.abs(dd - r) < .45 && dy < H && dy > -1.2 && C.hurt(a.copy(object.position), { damage, knock: 8 })) hit = true;
        if (air && !hit && dd < r && dy < H && C.hurt(object.position)) hit = true;
        if (r > max) { gone = true; queue.push(ent); }
      },
      frame() { const k = r / max; wall.scale.set(r, H, r); wall.position.y = air ? 0 : H / 2; flat.scale.setScalar(r); flat.position.y = air ? 0 : .05; m.uniforms.o.value = Math.min(1, (1 - k) * 2.2); flat.material.opacity = m.uniforms.o.value * .7; },
      dispose() { m.dispose(); flat.material.dispose(); },
    };
    return G.addEntity(ent);
  };
  // entities may not remove themselves while the loop walks the set, so they queue
  const queue = C.queue = []; const base = C.step; C.step = dt => { base(dt); while (queue.length) G.removeEntity(queue.pop()); };

  // ---- spikes: a bed of urchin needles. Dark with bone tips so it never looks like a wind-up. ----
  G.spawners.spikes = def => {
    const pos = vec(def.pos), [w, dep] = def.size || [3, 3], n = Math.min(260, Math.round(w * dep * 5)), geo = new THREE.ConeGeometry(.09, .75, 5).translate(0, .37, 0), col = [], P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const k = P.getY(i) / .75; col.push(.13 + k * .75, .07 + k * .68, .17 + k * .5); } geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); mesh.castShadow = true;
    for (let i = 0; i < n; i++) { const x = ((i * .618034) % 1 - .5) * w, z = ((i * .7548777) % 1 - .5) * dep, s = .7 + ((i * .37) % 1) * .7; q.setFromEuler(e.set(Math.sin(i * 3.1) * .35, i, Math.cos(i * 5.3) * .35)); m.compose(a.set(x, 0, z), q, b.set(s, s, s)); mesh.setMatrixAt(i, m); }
    mesh.position.copy(pos); mesh.computeBoundingSphere(); const yaw = def.yaw || 0; mesh.rotation.y = yaw;
    return { object: mesh, step() { const P = G.player.pos, x = P.x - pos.x, z = P.z - pos.z, c = Math.cos(-yaw), s = Math.sin(-yaw), lx = x * c + z * s, lz = -x * s + z * c; if (Math.abs(lx) < w / 2 + .2 && Math.abs(lz) < dep / 2 + .2 && P.y - pos.y < .55 && P.y - pos.y > -1) C.hurt(pos, { knock: 7 }); }, dispose() { geo.dispose(); mesh.dispose(); } };
  };
  // ---- current: a visible column of streaming bubbles that pushes. push is acceleration in m/s^2 ----
  G.spawners.current = def => {
    const pos = vec(def.pos), s = def.size || [4, 6, 4], push = vec(def.push || [0, 30, 0]), n = 60, pts = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { pts[i * 3] = ((i * .618) % 1 - .5) * s[0]; pts[i * 3 + 1] = ((i * .7549) % 1) * s[1]; pts[i * 3 + 2] = ((i * .5698) % 1 - .5) * s[2]; }
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3)); const object = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe9fff6, size: .16, transparent: true, opacity: .7, depthWrite: false })); object.position.copy(pos); object.frustumCulled = false; const dir = push.clone().normalize();
    return { object, step(dt) { const P = G.player.pos, x = P.x - pos.x, y = P.y - pos.y, z = P.z - pos.z; if (Math.abs(x) < s[0] / 2 && Math.abs(z) < s[2] / 2 && y > -.5 && y < s[1] && C.hittable()) G.player.vel.addScaledVector(push, dt); },
      frame(dt) { for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const lo = k === 1 ? 0 : -s[k] / 2; let v = pts[i * 3 + k] + dir.getComponent(k) * dt * 5; if (v > lo + s[k]) v -= s[k]; else if (v < lo) v += s[k]; pts[i * 3 + k] = v; } geo.attributes.position.needsUpdate = true; }, dispose() { geo.dispose(); object.material.dispose(); } };
  };
  // ---- sweeper: an anchor swinging round a post on its chain. Jump it, duck behind the post, or time it. ----
  G.spawners.sweeper = def => {
    const pos = vec(def.pos), R = def.radius ?? 6, w = def.speed ?? 1.5, h = def.height ?? .6, object = new THREE.Group(), arm = new THREE.Group(); object.position.copy(pos); object.add(arm);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, h + 1.1, 10).translate(0, (h + 1.1) / 2, 0), G.art.material('metal_rust')); object.add(post);
    const n = Math.floor(R / .42), link = new THREE.InstancedMesh(new THREE.TorusGeometry(.22, .085, 6, 10), G.art.material('metal_rust'), n), m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { q.setFromEuler(e.set(i % 2 ? Math.PI / 2 : 0, 0, 0)); m.compose(a.set((i + 1) * .42 * .95, h, 0), q, b.set(1.35, 1, 1)); link.setMatrixAt(i, m); } link.frustumCulled = false; arm.add(link);
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.85, 1), G.art.material('metal_rust')); ball.position.set(R, h, 0); arm.add(ball); object.traverse(o => { o.castShadow = true; }); let ang = def.phase || 0;
    return { object, step(dt) { ang += w * dt; const P = G.player.pos, x = P.x - pos.x, z = P.z - pos.z, r = Math.hypot(x, z), y = P.y - pos.y; if (y > h + .3 || y < -1.4 || r > R + 1) return; const c = Math.cos(ang), s = -Math.sin(ang), along = x * c + z * s, side = Math.abs(-x * s + z * c); if ((along > .5 && along < R && side < .5) || Math.hypot(along - R, side) < 1.05) C.hurt(a.set(pos.x + c * along, pos.y, pos.z + s * along), { knock: 10 }); }, frame() { arm.rotation.y = ang; } };
  };
}
