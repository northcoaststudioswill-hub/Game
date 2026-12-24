// What moves and sounds in Brann's dome (../rest.js): the kiln's warmth once it is woken (the glow in its mouth
// and through its smoke hole and its crack, rising and falling like a breath; the light it throws; sparks out of
// the smoke hole; the air wavering over it), the light coming down through the gap where the shell fell, with the
// dust turning in it, the cords on the frame stirring in the wind, and a soft bed of sound. Beyond a few strides
// the sparks, the dust and the cords stop; beyond the level nothing here is drawn at all (rest.js hides the group).

import { Lamp } from '../../render/lamps.js';
import * as THREE from 'three';
import { glowSprite } from '../../gameplay/lightLines.js';
import { FY, KILN, STONE, GAP, RACK, dotTexture } from './build.js';

const EMBERS = 36, MOTES = 40;
const BREATH = 5.5;                  // seconds: the kiln's glow rises and falls this slowly

/** The air over the kiln: a column that always turns to face the camera, its pattern wavering upward. */
function shimmerMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uA: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 right = normalize(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]));
        vec3 w = c + right * position.x * length(modelMatrix[0].xyz) + vec3(0.0, 1.0, 0.0) * position.y * length(modelMatrix[1].xyz);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: `uniform float uT; uniform float uA; varying vec2 vUv;
      void main() {
        float x = vUv.x * 2.0 - 1.0;
        float y = vUv.y;
        float edge = (1.0 - x * x) * smoothstep(0.0, 0.15, y) * (1.0 - smoothstep(0.4, 1.0, y));
        float w = sin(y * 21.0 - uT * 4.6 + sin(vUv.x * 9.0 + uT * 1.5) * 1.6) * sin(vUv.x * 12.0 + y * 6.0 - uT * 2.1);
        float a = uA * edge * (0.45 + 0.55 * w);
        if (a < 0.002) discard;
        gl_FragColor = vec4(1.0, 0.94, 0.82, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
}

/** The light through the gap: a slanting column, soft at its edges, brightest where it meets the floor, a slow
 *  drift of the air in it. Additive, so it only ever brightens. */
function shaftMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uA: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform float uA; varying vec2 vUv;
      void main() {
        float x = vUv.x * 2.0 - 1.0;
        float edge = pow(max(0.0, 1.0 - x * x), 1.6);
        float along = smoothstep(0.0, 0.12, vUv.y) * (0.55 + 0.45 * smoothstep(1.0, 0.25, vUv.y));
        float drift = 0.75 + 0.25 * sin(vUv.y * 7.0 + uT * 0.35 + sin(vUv.x * 5.0 - uT * 0.2) * 1.5);
        float a = uA * edge * along * drift;
        if (a < 0.002) discard;
        gl_FragColor = vec4(1.0, 0.93, 0.78, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

export class RestFx {
  constructor(rest, group) {
    this.rest = rest; const B = rest.built;
    this.t = 0; this.breath = 1; this.swell = 0; this.gust = 0; this.wakeT = -1;
    // the light the kiln throws out of its mouth (always in the scene, so turning it up never recompiles a material)
    this.light = new Lamp(0xffa050, 0, 10, 1.7); this.light.castShadow = false;
    this.light.position.set(KILN.x + KILN.dx * 1.05, FY + 0.45, KILN.z + KILN.dz * 1.05); group.add(this.light);
    this.mouthGlow = glowSprite('#fff0cf', '#ff8a3a'); this.mouthGlow.position.copy(B.kilnMouth); this.mouthGlow.scale.setScalar(0.8); group.add(this.mouthGlow);
    this.holeGlow = glowSprite('#ffe8c0', '#ff9a4a'); this.holeGlow.position.copy(B.kilnHole); this.holeGlow.scale.setScalar(0.45); group.add(this.holeGlow);
    // before it is first woken, the song-stone holds a little light when he is near, the way the road's unsung stones do
    this.cue = glowSprite('#fff1d0', '#e9a35a'); this.cue.position.set(STONE.x, B.stoneTop - 0.12, STONE.z); this.cue.scale.setScalar(0.5); group.add(this.cue);
    // a warm pool on the floor in front of the mouth
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff9446', alphaMap: dotTexture(32, 1.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    pool.position.set(KILN.x + KILN.dx * 1.2, FY + 0.025, KILN.z + KILN.dz * 1.2); pool.renderOrder = 2; pool.name = 'meru-rest-glow-pool'; group.add(pool); this.pool = pool;
    // the air over the smoke hole
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), shimmerMaterial());
    sh.position.copy(B.kilnHole); sh.scale.set(0.45, 1.5, 1); sh.frustumCulled = false; sh.renderOrder = 3; sh.name = 'meru-rest-shimmer'; group.add(sh); this.shimmer = sh;
    // sparks, out of the smoke hole (and now and then out of the mouth, when a gust draws through it)
    {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EMBERS * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(EMBERS * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.04, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.visible = false; pts.name = 'meru-rest-sparks'; group.add(pts);
      this.sparks = { pts, acc: 0, next: 0, age: new Float32Array(EMBERS).fill(9), life: new Float32Array(EMBERS).fill(1), x: new Float32Array(EMBERS), y: new Float32Array(EMBERS), z: new Float32Array(EMBERS), vx: new Float32Array(EMBERS), vy: new Float32Array(EMBERS), vz: new Float32Array(EMBERS), ph: new Float32Array(EMBERS) };
    }
    // the light through the gap: three crossed planes along a slanting column from the broken shell to the floor
    {
      const top = new THREE.Vector3(GAP.x + GAP.lean[0] * 3, FY + GAP.top, GAP.z + GAP.lean[1] * 3), foot = new THREE.Vector3(GAP.x, FY, GAP.z);
      const ax = top.clone().sub(foot), L = ax.length(); ax.normalize();
      const geos = [];
      for (let k = 0; k < 3; k++) {
        const g = new THREE.PlaneGeometry(1, 1, 1, 1), Pp = g.attributes.position;
        // a quad from the foot (v 0) to the top (v 1), wider at the foot
        for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), y = Pp.getY(i) + 0.5; Pp.setXYZ(i, x * (1.5 - 0.5 * y), y * L, 0); }
        g.rotateY((k / 3) * Math.PI); geos.push(g);
      }
      const merged = new THREE.BufferGeometry(), pos = [], uv = [], idx = []; let o = 0;
      for (const g of geos) { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) idx.push(i + o); o += g.attributes.position.count; }
      merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); merged.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); merged.setIndex(idx);
      const mesh = new THREE.Mesh(merged, shaftMaterial()); mesh.position.copy(foot); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax);
      mesh.renderOrder = 4; mesh.name = 'meru-rest-shaft'; mesh.visible = false; group.add(mesh); this.shaft = mesh;
      this.shaftFoot = foot; this.shaftAx = ax; this.shaftL = L;
      // and a pale pool where it lands
      const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff0d4', alphaMap: dotTexture(32, 1.8), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      lp.position.set(GAP.x, FY + 0.03, GAP.z); lp.rotation.y = 0.6; lp.renderOrder = 2; lp.name = 'meru-rest-gap-pool'; group.add(lp); this.gapPool = lp;
      // dust turning in it
      const dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3).setUsage(THREE.DynamicDrawUsage));
      dg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MOTES * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.018, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      dust.frustumCulled = false; dust.visible = false; dust.name = 'meru-rest-dust'; group.add(dust);
      const rnd = () => Math.random();
      this.dust = { pts: dust, s: Float32Array.from({ length: MOTES }, rnd), a: Float32Array.from({ length: MOTES }, () => rnd() * 6.283), r: Float32Array.from({ length: MOTES }, () => Math.sqrt(rnd()) * 0.45), ph: Float32Array.from({ length: MOTES }, () => rnd() * 9), sp: Float32Array.from({ length: MOTES }, () => 0.01 + rnd() * 0.025) };
    }
    // the cords on the frame: beads and strands, two instanced meshes, each cord a pendulum the wind leans on
    {
      const K = B.cords, nB = K.reduce((s, c) => s + c.n, 0);
      const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0095, 6, 4).scale(1, 0.8, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 }), nB);
      const strands = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 3, 1).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: '#7a6448', roughness: 1 }), K.length);
      // each cord a spire name: its own few glazes, in a repeating order
      const sets = [['#dcbd93', '#c9a35c', '#984f33', '#c0714f'], ['#e3d6bd', '#6d9b96', '#86ad9c'], ['#c9a96a', '#b0643f', '#dccbab', '#6c4c37'], ['#86ad9c', '#e3d6bd'], ['#c79d8f', '#ad6a48', '#e3ddcc']];
      const cc = new THREE.Color(); let b = 0;
      for (const k of K) { k.b0 = b; k.ax = 0; k.az = 0; k.vx = 0; k.vz = 0; k.f = 1 / Math.sqrt(k.len); for (let j = 0; j < k.n; j++) beads.setColorAt(b++, cc.set(sets[k.i % sets.length][j % sets[k.i % sets.length].length])); }
      beads.castShadow = strands.castShadow = false; beads.frustumCulled = strands.frustumCulled = false;
      beads.name = 'meru-rest-beads'; strands.name = 'meru-rest-strands'; group.add(beads, strands);
      this.cords = { K, beads, strands, m: new THREE.Matrix4(), q: new THREE.Quaternion(), d: new THREE.Vector3(), down: new THREE.Vector3(0, -1, 0), p: new THREE.Vector3(), s: new THREE.Vector3(1, 1, 1) };
    }
    this.snd = { ready: false, t: 0, crackle: 1.5, ping: 2, knock: 0, lastSide: 0, tinks: [] };
    this._cord(0.016);
    this._v = new THREE.Vector3();
  }

  /** The stone has sung: the glow swells for a breath. The first time, the kiln wakes, and the cold pots on the
   *  rack tick one by one as the warmth reaches them. */
  burst(first) {
    this.swell = 1;
    for (let i = 0; i < 10; i++) this._spark(1.5, i % 3 === 0);
    this.snd.ping = 0.25;
    if (first) { this.wakeT = 0; this.snd.tinks = [1.6, 2.3, 2.7, 3.6, 4.4, 5.9]; }
  }

  _spark(lift = 1, mouth = false) {
    const S = this.sparks, i = S.next, B = this.rest.built; S.next = (S.next + 1) % EMBERS;
    const o = mouth ? B.kilnMouth : B.kilnHole, a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (mouth ? 0.12 : 0.06);
    S.x[i] = o.x + Math.sin(a) * r; S.z[i] = o.z + Math.cos(a) * r; S.y[i] = o.y + (mouth ? 0.05 : -0.02);
    if (mouth) { S.vx[i] = KILN.dx * (0.6 + Math.random() * 0.5); S.vz[i] = KILN.dz * (0.6 + Math.random() * 0.5); S.vy[i] = (0.25 + Math.random() * 0.35) * lift; }
    else { S.vx[i] = (Math.random() - 0.5) * 0.18; S.vz[i] = (Math.random() - 0.5) * 0.18; S.vy[i] = (0.55 + Math.random() * 0.6) * lift; }
    S.age[i] = 0; S.life[i] = 1.2 + Math.random() * 2.0; S.ph[i] = Math.random() * 9;
  }

  /** warm: 0..1 how much heat the kiln holds; d: his distance from it; night 0..1; gust 0..1+; near: close enough
   *  for the fine motion (the cords, the dust). */
  update(dt, warm, d, night, gust, sound, near) {
    this.t += dt; const t = this.t;
    this.gust += (gust - this.gust) * Math.min(1, dt * 2);
    this.swell = Math.max(0, this.swell - dt * 0.4);
    if (this.wakeT >= 0) this.wakeT += dt;
    // the breath: slow, a slower drift under it, a tremor, and a gust drawing through the mouth
    const br = 0.84 + 0.12 * Math.sin(t * 6.2832 / BREATH) + 0.05 * Math.sin(t * 0.37 + 2) + 0.03 * Math.sin(t * 9.1 + Math.sin(t * 2.7) * 2) + 0.22 * this.gust;
    this.breath = br; const w = warm * (br + this.swell * 0.7);
    this.light.intensity = w * (1.3 + 7.5 * night);
    const lit = warm > 0.01;
    this.mouthGlow.visible = this.holeGlow.visible = this.pool.visible = lit;
    if (lit) {
      this.mouthGlow.material.uniforms.uA.value = w * (0.35 + 0.45 * night); this.mouthGlow.scale.setScalar(0.75 + 0.3 * night + this.swell * 0.4);
      this.holeGlow.material.uniforms.uA.value = w * (0.12 + 0.3 * night) * (0.8 + 0.2 * Math.sin(t * 1.3));
      this.pool.material.opacity = w * (0.04 + 0.2 * night);
    }
    const H = this.rest.built.heat;
    H.emissiveIntensity = w * (0.55 + 1.2 * night);
    // the air over the smoke hole wavers, plainer by day against the bright shell
    this.shimmer.visible = warm > 0.05 && d < 30;
    if (this.shimmer.visible) { const u = this.shimmer.material.uniforms; u.uT.value = t; u.uA.value = warm * (0.075 - 0.035 * night) * (0.8 + 0.4 * this.gust); this.shimmer.scale.y = 1.3 + 0.4 * br; }
    // the stone's cue before the first rest
    const cueA = !this.rest.lit ? Math.max(0, Math.min(1, (10 - d) / 7)) * (0.14 + 0.08 * Math.sin(t * 1.7)) : 0;
    this.cue.visible = cueA > 0.005; if (this.cue.visible) this.cue.material.uniforms.uA.value = cueA;
    // the light through the gap, by day
    const day = 1 - night, sA = day * (d < 60 ? 1 : 0);
    this.shaft.visible = sA > 0.02; this.gapPool.visible = sA > 0.02;
    if (this.shaft.visible) { const u = this.shaft.material.uniforms; u.uT.value = t; u.uA.value = 0.07 * sA; this.gapPool.material.opacity = 0.09 * sA; }

    if (d < 40) this._sparks(dt, warm, night); else this.sparks.pts.visible = false;
    if (near) { this._cord(dt); this._dust(dt, sA); } else this.dust.pts.visible = false;
    this._sound(dt, warm, d, sound);
  }

  _sparks(dt, warm, night) {
    const S = this.sparks;
    // a few, more when a gust draws the kiln, a little stream while it is waking; the gust also spits some from the mouth
    S.acc += dt * warm * (0.9 + 3.5 * this.gust + 2.5 * this.swell);
    while (S.acc > 1) { S.acc -= 1; this._spark(1 + this.gust * 0.3, this.gust > 0.55 && Math.random() < 0.3); }
    const Pp = S.pts.geometry.attributes.position.array, Cc = S.pts.geometry.attributes.color.array, wind = 0.25 + this.gust * 1.3;
    let any = false;
    for (let i = 0; i < EMBERS; i++) {
      const a = S.age[i] += dt, L = S.life[i];
      if (a >= L) { Cc[i * 4 + 3] = 0; continue; }
      any = true;
      // they rise, slowing, wander, and are carried off east on the wind
      S.vy[i] *= 1 - dt * 0.5; S.vx[i] += (wind - S.vx[i]) * dt * 0.7;
      S.x[i] += (S.vx[i] + Math.sin(a * 3.1 + S.ph[i]) * 0.1) * dt; S.y[i] += S.vy[i] * dt; S.z[i] += (S.vz[i] + Math.cos(a * 2.7 + S.ph[i]) * 0.1) * dt;
      Pp[i * 3] = S.x[i]; Pp[i * 3 + 1] = S.y[i]; Pp[i * 3 + 2] = S.z[i];
      const k = a / L, tw = 0.75 + 0.25 * Math.sin(a * 17 + S.ph[i]);
      Cc[i * 4] = 1; Cc[i * 4 + 1] = 0.6 - 0.4 * k; Cc[i * 4 + 2] = 0.22 - 0.18 * k;
      Cc[i * 4 + 3] = Math.min(1, a * 6) * (1 - k) * tw * (0.5 + 0.5 * night);
    }
    S.pts.visible = any;
    if (any) { S.pts.geometry.attributes.position.needsUpdate = true; S.pts.geometry.attributes.color.needsUpdate = true; }
  }

  /** Dust in the light: each mote climbs and sinks slowly round the column, catching the light as it turns. */
  _dust(dt, sA) {
    const D = this.dust; D.pts.visible = sA > 0.02; if (!D.pts.visible) return;
    const Pp = D.pts.geometry.attributes.position.array, Cc = D.pts.geometry.attributes.color.array, F = this.shaftFoot, A = this.shaftAx, t = this.t;
    for (let i = 0; i < MOTES; i++) {
      D.s[i] += D.sp[i] * dt * Math.sin(t * 0.13 + D.ph[i]); if (D.s[i] > 0.75) D.s[i] -= 0.7; else if (D.s[i] < 0.05) D.s[i] += 0.7;
      D.a[i] += dt * (0.15 + 0.2 * this.gust);
      const s = D.s[i] * this.shaftL, r = D.r[i] * (1.3 - 0.5 * D.s[i]);
      Pp[i * 3] = F.x + A.x * s + Math.cos(D.a[i]) * r; Pp[i * 3 + 1] = F.y + A.y * s; Pp[i * 3 + 2] = F.z + A.z * s + Math.sin(D.a[i]) * r;
      const glint = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.7 + D.ph[i] * 3)) ** 3;
      Cc[i * 4] = 1; Cc[i * 4 + 1] = 0.95; Cc[i * 4 + 2] = 0.85; Cc[i * 4 + 3] = sA * 0.55 * glint;
    }
    D.pts.geometry.attributes.position.needsUpdate = true; D.pts.geometry.attributes.color.needsUpdate = true;
  }

  /** The cords: each a pendulum leaning east on the wind, its lower beads lagging a little; a hard gust swings
   *  them far enough for their beads to click on the next strand's. */
  _cord(dt) {
    const Q = this.cords, g = this.gust, t = this.t;
    let swing = 0, b = 0;
    for (const k of Q.K) {
      const push = (0.06 + g * 0.5) * (0.8 + 0.2 * Math.sin(t * 2.1 + k.i * 1.7) * Math.sin(t * 0.8 + k.i));
      const st = 14 * k.f;
      k.vx += (-st * (k.ax - push) - 2.0 * k.vx) * dt; k.ax += k.vx * dt;
      k.vz += (-st * (k.az - 0.15 * push * Math.sin(t * 1.3 + k.i)) - 2.0 * k.vz) * dt; k.az += k.vz * dt;
      swing = Math.max(swing, Math.abs(k.ax));
      // the strand
      Q.d.set(Math.sin(k.ax), -Math.cos(k.ax) * Math.cos(k.az), Math.sin(k.az)).normalize();
      Q.q.setFromUnitVectors(Q.down, Q.d); Q.s.set(1, k.len, 1);
      Q.m.compose(Q.p.set(k.x, k.y, k.z), Q.q, Q.s); Q.strands.setMatrixAt(k.i, Q.m); Q.s.set(1, 1, 1);
      // the beads, from a little below the knot down, the lower ones lagging
      for (let j = 0; j < k.n; j++) {
        const dd = 0.04 + j * 0.019, lag = 1 + 0.25 * dd / k.len, ax = k.ax * lag, az = k.az * lag;
        Q.p.set(k.x + Math.sin(ax) * dd, k.y - dd * Math.cos(ax) * Math.cos(az), k.z + Math.sin(az) * dd);
        Q.m.makeTranslation(Q.p.x, Q.p.y, Q.p.z); Q.beads.setMatrixAt(b++, Q.m);
      }
    }
    Q.beads.instanceMatrix.needsUpdate = true; Q.strands.instanceMatrix.needsUpdate = true;
    const side = swing > 0.3 ? 1 : 0; if (side && !this.snd.lastSide) this.snd.knock = 1; this.snd.lastSide = side;
  }

  /** He is out of earshot (rest.js stops updating us): let the loops fall silent. */
  quiet(sound) {
    const s = this.snd;
    if (s.ready && sound && sound.ctx) { const now = sound.ctx.currentTime; s.breath.g.gain.setTargetAtTime(0, now, 0.5); s.hiss.g.gain.setTargetAtTime(0, now, 0.5); }
  }

  /** A soft bed: the kiln's low breath, a faint hiss at its mouth, now and then a crackle in it, the dome ticking as
   *  it takes the heat; the first time, the cold pots on the rack ticking one by one. */
  _sound(dt, warm, d, sound) {
    const s = this.snd;
    if (!sound || !sound.ready || !sound.ctx || !sound._out || typeof sound.ctx.createBufferSource !== 'function') return;
    const ctx = sound.ctx, B = this.rest.built;
    if (!s.ready) {
      const loop = (buf, type, freq, q) => {
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
        const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
        const g = ctx.createGain(); g.gain.value = 0;
        src.connect(f); f.connect(g); g.connect(sound.master); src.start(0, Math.random() * 1.9);
        return { f, g };
      };
      s.breath = loop(sound.brown, 'lowpass', 150, 0.8); s.hiss = loop(sound.noise, 'bandpass', 1700, 0.8); s.ready = true;
    }
    // (the loops' levels are set a few times a second, not every frame)
    s.t -= dt;
    if (s.t <= 0) {
      s.t = 0.2;
      const near = warm / (1 + Math.max(0, d - 1.5) / 2.5), now = ctx.currentTime;
      s.breath.g.gain.setTargetAtTime(near * 0.06 * this.breath, now, 0.4);
      s.breath.f.frequency.setTargetAtTime(120 + 60 * this.gust + 30 * this.breath, now, 0.6);
      s.hiss.g.gain.setTargetAtTime(near * 0.004 * (0.6 + 0.9 * this.gust), now, 0.3);
    }
    if (d > 18) { s.tinks.length = 0; return; }
    const M = B.kilnMouth;
    if (warm > 0.2 && (s.crackle -= dt * (1 + this.gust * 2)) < 0) { s.crackle = 1 + Math.random() * 3; if (sound.cinderCrackle) sound.cinderCrackle(M); }
    // the dome ticks as it takes the heat: lower than a brick, it is a bigger body; quick while waking, rare after
    if (warm > 0.02 && (s.ping -= dt * (warm < 0.95 ? 3 : 0.05)) < 0) {
      s.ping = 0.5 + Math.random() * 1.4;
      const o = sound._out(this._v.set(KILN.x, FY + 0.7, KILN.z), 0.25);
      if (o) { const f = 1500 + Math.random() * 900; sound._tone(o, { freq: f, dur: 0.16, gain: 0.02, attack: 0.001 }); sound._tone(o, { freq: f * 2.7, dur: 0.05, gain: 0.006, attack: 0.001 }); sound._noise(o, { dur: 0.004, type: 'highpass', freq: 3500, q: 1, gain: 0.025, attack: 0.0005 }); }
    }
    // the first time: the pots on the rack, gone dry and pale, tick as the warmth reaches them
    if (s.tinks.length && this.wakeT >= s.tinks[0]) {
      s.tinks.shift();
      const o = sound._out(this._v.set(RACK.x + (Math.random() - 0.5) * 1.2, FY + 0.6, RACK.z), 0.25);
      if (o) { const f = 2900 + Math.random() * 1100; sound._tone(o, { freq: f, dur: 0.07, gain: 0.012, attack: 0.001 }); sound._noise(o, { dur: 0.003, type: 'highpass', freq: 5000, q: 1, gain: 0.015, attack: 0.0005 }); }
    }
    if (s.knock > 0) {
      s.knock = 0; const k = this.cords.K[2], o = sound._out(this._v.set(k.x, k.y - 0.4, k.z), 0.3);
      if (o) for (let j = 0; j < 4; j++) { sound._tone(o, { t: j * 0.045 + Math.random() * 0.02, freq: 1700 + Math.random() * 600, dur: 0.045, gain: 0.016 - j * 0.003, attack: 0.001 }); sound._noise(o, { t: j * 0.045, dur: 0.005, type: 'bandpass', freq: 2800, q: 2, gain: 0.03, attack: 0.0005 }); }
    }
  }
}
