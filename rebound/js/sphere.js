// MOXIE — the living sphere. One mesh, one body, many physical natures.
// The geometry morphs between ball, deck and iron forms so it never "swaps"
// objects; physics properties change with the form.
import THREE from './three.js';
import { outline, rimUniform } from './materials.js';
import { attachLook } from './look.js';
import { clamp, lerp, damp, Spring } from './util.js';
import { makeGroundInfo, makeHitInfo } from './collision.js';

export const FORMS = {
  ball:   { name: 'Ball',   r: 0.42, rest: 0.45, roll: 1.6, grav: 1.0,  mass: 1, color: 0x35d6e8, accent: 0xffffff, rough: 0.35, metal: 0.0 },
  board:  { name: 'Board',  r: 0.42, rest: 0.3,  roll: 1.6, grav: 1.0,  mass: 1, color: 0xff7a2f, accent: 0x2b1d33, rough: 0.5,  metal: 0.0 },
  rubber: { name: 'Rubber', r: 0.52, rest: 0.86, roll: 0.9, grav: 0.95, mass: 1, color: 0xff3d8b, accent: 0xffe14a, rough: 0.15, metal: 0.0 },
  heavy:  { name: 'Heavy',  r: 0.58, rest: 0.12, roll: 0.5, grav: 1.5,  mass: 3, color: 0x8a97b8, accent: 0xb8c4d8, rough: 0.42, metal: 0.25 },
  // goo: barely bounces, grips the ground, sticks to walls, ceilings and hooks
  // glass: light and floaty, precise, refracts the Lightworks beam; shatters on a hard landing
  crystal: { name: 'Crystal', r: 0.5,  rest: 0.25, roll: 2.5, grav: 0.75, mass: 1, color: 0xc4f1ff, accent: 0x7fd8ff, rough: 0.03, metal: 0.25 },
  sticky: { name: 'Sticky', r: 0.4,  rest: 0.04, roll: 4.5, grav: 1.0,  mass: 1, color: 0x9be22d, accent: 0x2f6a12, rough: 0.08, metal: 0.0 },
};

function buildGeometry() {
  const g = new THREE.SphereGeometry(1, 40, 28);
  g.rotateX(Math.PI / 2); // poles on the z axis so the deck runs along z
  const p = g.attributes.position;
  const base = [], board = [], heavy = [], gem = [], col = [];
  // crystal: the sphere pressed onto an icosahedron's faces, so it reads as a cut gem
  const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), ip = ico.attributes.position, faces = [];
  for (let i = 0; i < ip.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(ip, i), b = new THREE.Vector3().fromBufferAttribute(ip, i + 1), c = new THREE.Vector3().fromBufferAttribute(ip, i + 2);
    faces.push(a.add(b).add(c).normalize());
  }
  const accent = new THREE.Color(), main = new THREE.Color(1, 1, 1);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    base.push(x * 0.42, y * 0.42, z * 0.42);
    const rr = Math.hypot(x, y);
    const cx = rr > 1e-5 ? x / rr : 0, cy = rr > 1e-5 ? y / rr : 0;
    const az = Math.abs(z);
    const endR = Math.sqrt(Math.max(0, 1 - Math.max(0, (az - 0.72) / 0.28) ** 2));
    const kick = 0.075 * Math.max(0, (az - 0.55) / 0.45) ** 2;
    const sharp = Math.sign(cy) * Math.pow(Math.abs(cy), 0.35); // flatten top & bottom
    board.push(cx * 0.18 * Math.max(endR, 0.05), sharp * 0.026 + kick * 1.2, Math.sign(z) * Math.min(1, az * 1.08) * 0.58);
    // iron ball: riveted bands
    const lat = Math.asin(clamp(z, -1, 1)), lon = Math.atan2(y, x);
    const band = Math.abs(Math.sin(lat * 3)) < 0.12 ? 0.035 : 0;
    const rivet = Math.abs(Math.sin(lat * 3)) < 0.18 && Math.abs(Math.sin(lon * 6)) > 0.93 ? 0.05 : 0;
    const hr = 0.58 * (1 + band + rivet);
    heavy.push(x * hr, y * hr, z * hr);
    let best = 0; for (const f of faces) best = Math.max(best, x * f.x + y * f.y + z * f.z);
    const gr = 0.43 / Math.max(0.5, best);
    gem.push(x * gr, y * gr, z * gr);
    const stripe = Math.abs(cy) < 0.22 || (rr < 0.2);
    if (stripe) col.push(0.15, 0.12, 0.18); else col.push(1, 1, 1);
  }
  p.array.set(base); p.needsUpdate = true;
  g.morphAttributes.position = [new THREE.Float32BufferAttribute(board, 3), new THREE.Float32BufferAttribute(heavy, 3), new THREE.Float32BufferAttribute(gem, 3)];
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  // morph normals so lighting follows the shape
  const nrm = (arr) => {
    const t = g.clone(); t.morphAttributes = {}; t.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); t.computeVertexNormals();
    return t.attributes.normal;
  };
  g.morphAttributes.normal = [nrm(board), nrm(heavy), nrm(gem)];
  g.morphTargetsRelative = false;
  return g;
}

// her paint (js/wardrobe.js) is a texture over the ball; every other form, and no paint, uses plain white
const PLAIN = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); PLAIN.colorSpace = THREE.SRGBColorSpace; PLAIN.needsUpdate = true;

export class Moxie {
  constructor(scene, world, fx, audio) {
    this.world = world; this.fx = fx; this.audio = audio;
    this.group = new THREE.Group(); // positioned at sphere center (or board centre)
    this.spin = new THREE.Group(); this.group.add(this.spin);
    this.geo = buildGeometry();
    this.mat = new THREE.MeshStandardMaterial({ color: 0x35d6e8, roughness: 0.35, metalness: 0, vertexColors: true, transparent: true, map: PLAIN });
    this.mat.onBeforeCompile = (sh) => {
      attachLook(sh);
      sh.uniforms.rimColor = rimUniform;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimColor;')
        .replace('#include <opaque_fragment>', 'outgoingLight += rimColor * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)),0.0,1.0), 3.0) * 0.5;\n#include <opaque_fragment>');
    };
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.mesh.castShadow = true;
    this.mesh.morphTargetInfluences = [0, 0, 0];
    this.spin.add(this.mesh);
    const ol = new THREE.Mesh(this.geo, outline(0.02)); ol.morphTargetInfluences = this.mesh.morphTargetInfluences; this.mesh.add(ol); this.ol = ol;
    // trucks & wheels for board form
    this.trucks = new THREE.Group(); this.spin.add(this.trucks);
    const tm = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 0.8, roughness: 0.3 });
    const wm = new THREE.MeshStandardMaterial({ color: 0xfff3c4, roughness: 0.6 });
    this.wheels = [];
    for (const z of [0.3, -0.3]) {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), tm); axle.rotation.z = Math.PI / 2; axle.position.set(0, -0.07, z); this.trucks.add(axle);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.06), tm); base.position.set(0, -0.04, z); this.trucks.add(base);
      for (const x of [0.12, -0.12]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.045, 12), wm); w.rotation.z = Math.PI / 2; w.position.set(x, -0.075, z); this.trucks.add(w); this.wheels.push(w);
        // a dark hub stripe so the spin reads
        const hub = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.047, 0.014), tm); w.add(hub);
      }
    }
    this.trucks.scale.setScalar(0.001);
    // Moxie's grin on the underside of the deck: every flip trick shows that the board is alive
    {
      const W = 128, H = 400, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
      const ink = '#1a1220', cream = '#fff3e0';
      x.translate(0, H); x.scale(1, -1); // drawn with the nose at the bottom of the canvas = the board's nose
      const rr = (px, py, w, h, r) => { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); };
      x.fillStyle = ink; rr(4, 4, W - 8, H - 8, 56); x.fill();
      x.fillStyle = '#ff7a2f'; rr(12, 12, W - 24, H - 24, 50); x.fill();
      x.fillStyle = '#ffa860'; rr(22, 22, W - 44, 70, 34); x.fill(); // a highlight toward the nose
      for (const ex of [40, 88]) {
        x.fillStyle = ink; x.beginPath(); x.ellipse(ex, 150, 25, 34, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = cream; x.beginPath(); x.ellipse(ex, 150, 19, 28, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = ink; x.beginPath(); x.ellipse(ex + 2, 157, 10, 14, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = cream; x.beginPath(); x.arc(ex + 6, 150, 4, 0, Math.PI * 2); x.fill();
      }
      x.fillStyle = ink; x.beginPath(); x.moveTo(22, 212); x.quadraticCurveTo(64, 300, 106, 212); x.quadraticCurveTo(64, 250, 22, 212); x.fill();
      x.fillStyle = '#ff4fa3'; x.beginPath(); x.ellipse(64, 258, 16, 9, 0, 0, Math.PI * 2); x.fill();
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.94), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.renderOrder = 3; // after Moxie, whose material is transparent (crystal form)
      m.rotation.x = Math.PI / 2; m.position.y = -0.036; m.scale.setScalar(0.001); this.spin.add(m); this.underFace = m;
    }
    // hover deck (unlocked by beating Fig at S.K.A.T.E.): no trucks; four glowing thruster pads where the
    // wheels were, a soft glow under the deck and a pool of light on the ground beneath it (placed by Player)
    this.deckStyle = 'wheels'; this.hoverT = 0;
    const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
    const add = (color, op) => new THREE.MeshBasicMaterial({ color, map: glowTex, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.hoverPads = new THREE.Group(); this.spin.add(this.hoverPads);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x1b2430, emissive: 0x5ff0ff, emissiveIntensity: 1.4, roughness: 0.4 });
    this.padGlow = add(0x7ff6ff, 0.9);
    for (const z of [0.3, -0.3]) for (const x of [0.1, -0.1]) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.025, 14), padMat); pad.position.set(x, -0.04, z); this.hoverPads.add(pad);
      const g = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), this.padGlow); g.rotation.x = -Math.PI / 2; g.position.set(x, -0.06, z); this.hoverPads.add(g);
    }
    this.underGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.3), add(0x5ff0ff, 0.5)); this.underGlow.rotation.x = -Math.PI / 2; this.underGlow.position.y = -0.065; this.hoverPads.add(this.underGlow);
    this.hoverPads.scale.setScalar(0.001);
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), add(0x4fe6ff, 0)); this.pool.renderOrder = 2; scene.add(this.pool); this.pool.visible = false;
    // face
    this.face = new THREE.Group(); this.group.add(this.face);
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff }), black = new THREE.MeshBasicMaterial({ color: 0x15101c });
    this.eyes = [];
    for (const sx of [1, -1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 12), white); e.scale.set(1, 1.25, 0.45); e.position.set(0.108 * sx, 0.075, 0);
      const rim = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), black); rim.scale.set(1, 1, 0.7); rim.position.z = -0.03; e.add(rim); // an ink ring round the white
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), black); p.position.z = 0.062; p.scale.set(1, 1.15, 0.75); e.add(p); // (they used to sit inside the whites, out of sight)
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), white); shine.position.set(0.016, 0.02, 0.036); p.add(shine);
      this.face.add(e); this.eyes.push({ e, p });
    }
    this.mouth = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.013, 8, 16, Math.PI), black); this.mouth.rotation.z = Math.PI; this.mouth.position.set(0, -0.055, 0.022);
    this.face.add(this.mouth);
    scene.add(this.group);

    this.pos = new THREE.Vector3(2, 1, 4);
    this.vel = new THREE.Vector3();
    this.form = 'ball'; this.formT = { board: 0, heavy: 0, rubber: 0, crystal: 0 };
    this.state = 'follow'; // follow | ridden | carried | thrown | rest | stuck (Sticky: placed by the player)
    this.grounded = false; this.gInfo = makeGroundInfo(); this.hInfo = makeHitInfo();
    this.squash = new Spring(260, 10, 1);
    this.rollQ = new THREE.Quaternion();
    this.blink = 1; this.mood = 'happy'; this.moodT = 0;
    this.lookTarget = new THREE.Vector3();
    this.heading = 0; // board yaw while ridden
    this.trickRot = new THREE.Euler();
    this.thrownBy = 0; this.airT = 0;
    this.lastImpact = 0;
  }

  get props() { return FORMS[this.form]; }
  get radius() { return FORMS[this.form].r; }

  setForm(f, quiet) {
    if (this.form === f) return false;
    this.form = f;
    if (!quiet) {
      this.squash.kick(f === 'heavy' ? -4 : 6);
      this.audio?.transform(f);
      this.fx?.burst(this.pos, FORMS[f].color, 18, 4);
      this.setMood('wow', 0.6);
    }
    return true;
  }
  setMood(m, t = 1) { this.mood = m; this.moodT = t; }

  // independent physics when not ridden/carried
  simulate(dt, player) {
    const P = this.props, r = this.radius;
    const g = 26 * P.grav;
    const feet = this.pos.y - r;
    // follow behaviour
    if (this.state === 'follow' && player) {
      const to = new THREE.Vector3().subVectors(player.pos, this.pos); to.y = 0;
      const d = to.length();
      if (d > 40) { // lost: pop back beside the player
        this.pos.copy(player.pos).add(new THREE.Vector3(1.5, 2, 1.5)); this.vel.set(0, 0, 0);
        this.fx?.burst(this.pos, 0x35d6e8, 12, 3);
      } else if (d > 2.6) {
        to.normalize();
        const want = Math.min(14, (d - 2) * 2.5);
        const ax = to.x * want - this.vel.x, az = to.z * want - this.vel.z;
        const acc = this.grounded ? 22 : 8;
        this.vel.x += clamp(ax, -acc * dt * 2, acc * dt * 2) * 0.9 * (this.form === 'heavy' ? 0.5 : 1);
        this.vel.z += clamp(az, -acc * dt * 2, acc * dt * 2) * 0.9 * (this.form === 'heavy' ? 0.5 : 1);
        // hop up to the player when they're above us
        if (this.grounded && (player.pos.y - feet > 1.2 || this.blocked > 0.25)) { this.vel.y = Math.min(15, 7 + Math.max(0, player.pos.y - feet) * 2.2); this.grounded = false; this.blocked = 0; this.audio?.chirp(1.2); }
      } else if (this.grounded) { this.vel.x *= Math.exp(-4 * dt); this.vel.z *= Math.exp(-4 * dt); }
    }
    this.vel.y -= g * dt;
    this.pos.addScaledVector(this.vel, dt);
    // walls (feet at pos.y - r)
    const feetP = new THREE.Vector3(this.pos.x, this.pos.y - r, this.pos.z);
    const before = this.vel.clone();
    const hits = this.world.collide(feetP, this.vel, r * 0.9, r * 2, 0.25, this.hInfo);
    if (hits) {
      this.pos.x = feetP.x; this.pos.z = feetP.z; this.pos.y = feetP.y + r;
      // bounce off walls with restitution
      const n = this.hInfo.normal; const vn = before.x * n.x + before.z * n.z;
      if (vn < -1) {
        this.vel.x = before.x - n.x * vn * (1 + P.rest); this.vel.z = before.z - n.z * vn * (1 + P.rest);
        this.onImpact(-vn, this.hInfo.col, n);
      }
      this.blocked = (this.blocked || 0) + dt;
    } else this.blocked = 0;
    // ground
    this.world.ground(this.pos.x, this.pos.z, this.pos.y - r + 0.35, this.gInfo);
    const gy = this.gInfo.y;
    if (this.pos.y - r <= gy) {
      this.pos.y = gy + r;
      const n = this.gInfo.normal;
      const vn = this.vel.dot(n);
      if (vn < 0) {
        if (vn < -2.5) {
          this.vel.addScaledVector(n, -vn * (1 + P.rest));
          this.squash.kick(-Math.min(8, -vn * 0.5));
          this.onImpact(-vn, this.gInfo.col, n);
          if (-vn > 4) this.audio?.bounce(this.form, -vn);
        } else this.vel.addScaledVector(n, -vn);
      }
      this.grounded = true;
      // slope rolling
      const gt = new THREE.Vector3(0, -g, 0); gt.addScaledVector(n, -gt.dot(n));
      this.vel.addScaledVector(gt, dt * 0.9);
      const f = Math.exp(-P.roll * dt);
      this.vel.x *= f; this.vel.z *= f;
      if (this.state === 'thrown' && this.vel.length() < 1.2) this.state = 'rest';
      if (this.gInfo.col && this.gInfo.col.vel) this.pos.addScaledVector(this.gInfo.col.vel, dt);
    } else this.grounded = false;
    if (this.pos.y < -30) { this.pos.copy(player.pos).add(new THREE.Vector3(0, 3, 0)); this.vel.set(0, 0, 0); }
  }

  onImpact(speed, col, n) {
    this.lastImpact = speed;
    if (this.onHit) this.onHit(speed, col, n);
    if (speed > 6) this.setMood('dizzy', 0.8);
  }

  update(dt, player, camera) {
    // taken (Act 3): there's no Moxie. The mended board uses her board shape, in plain wood and with no face
    if (this.away && this.state !== 'ridden') { this.group.visible = false; this.pos.set(0, -400, 0); this.vel.set(0, 0, 0); return; }
    if (this.away || this._wasAway) { this.group.visible = true; this.face.visible = !this.away; this._wasAway = this.away; }
    const target = { board: this.form === 'board' ? 1 : 0, heavy: this.form === 'heavy' ? 1 : 0, rubber: this.form === 'rubber' ? 1 : 0, crystal: this.form === 'crystal' ? 1 : 0 };
    for (const k in this.formT) this.formT[k] = damp(this.formT[k], target[k], 14, dt);
    const tb = this.formT.board, th = this.formT.heavy, tr = this.formT.rubber;
    this.mesh.morphTargetInfluences[0] = tb;
    this.mesh.morphTargetInfluences[1] = th;
    const tc = this.formT.crystal;
    this.mesh.morphTargetInfluences[2] = tc;
    // glass: see-through, no ink outline (it would show through), a cold glint that drifts over it
    this.mat.opacity = 1 - tc * 0.45; this.ol.visible = tc < 0.5; this.mat.depthWrite = tc < 0.5;
    const P = this.props;
    const painted = this.paint && this.form === 'ball' && !this.away && this.state !== 'ridden', skin = painted ? this.paint : PLAIN; if (this.mat.map !== skin) this.mat.map = skin;
    const want = new THREE.Color(this.away ? 0xb98a55 : painted ? 0xffffff : P.color);
    if (this.form === 'sticky' && (this.goo ?? 1) < 0.3 && Math.floor(performance.now() / 160) % 2) want.set(0xe8d84a);
    this.mat.color.lerp(want, 1 - Math.exp(-10 * dt));
    this.mat.roughness = damp(this.mat.roughness, P.rough, 10, dt);
    this.mat.metalness = damp(this.mat.metalness, P.metal, 10, dt);
    // HYPE full: Moxie pulses with a warm glow
    const glow = this.state === 'ridden' && this.hype ? 0.35 + 0.25 * Math.sin(performance.now() / 120) : 0;
    this.glow = damp(this.glow || 0, glow, 8, dt);
    this.hoverT = damp(this.hoverT, this.deckStyle === 'hover' ? 1 : 0, 10, dt);
    const hv = this.hoverT, pulse = 0.8 + 0.2 * Math.sin(performance.now() / 110);
    this.trucks.scale.setScalar(Math.max(0.001, tb * (1 - hv)));
    this.underFace.scale.setScalar(Math.max(0.001, tb)); this.underFace.visible = tb > 0.05;
    this.hoverPads.scale.setScalar(Math.max(0.001, tb * hv));
    this.hoverPads.visible = tb * hv > 0.01; this.padGlow.opacity = 0.9 * pulse;
    if (tb > 0.01) { this.wheelAng = ((this.wheelAng || 0) + (this.wheelRate || 0) * dt) % (Math.PI * 2); for (const w of this.wheels) w.rotation.x = this.wheelAng; }
    this.stickyT = damp(this.stickyT || 0, this.form === 'sticky' ? 1 : 0, 14, dt);
    const ts = this.stickyT, goo = this.goo ?? 1;
    const sc = (1 + tr * 0.24) * (1 - ts * (1 - goo) * 0.3);
    const sq = this.squash.update(dt);
    const k = clamp(sq, 0.55, 1.6);
    if (this.state !== 'ridden' && this.state !== 'carried' && this.state !== 'stuck' && this.state !== 'hooped') { // hooped: she's the ball at the park court (js/hoops.js)
      this.simulate(dt, player);
      // rolling rotation
      const v = this.vel; const sp = Math.hypot(v.x, v.z);
      if (sp > 0.05 && this.grounded) {
        const axis = new THREE.Vector3(v.z, 0, -v.x).normalize();
        this.rollQ.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, sp * dt / this.radius));
      }
      this.group.position.copy(this.pos);
      this.spin.quaternion.copy(this.rollQ);
      this.heading = Math.atan2(v.x, v.z) || this.heading;
    } else {
      this.group.position.copy(this.pos);
    }
    const wob = ts * Math.sin(performance.now() / 90) * 0.06;
    this.spin.scale.set(sc / Math.sqrt(k) * (1 + wob), sc * k * (1 - wob - ts * 0.12), sc / Math.sqrt(k) * (1 + wob));
    // face placement: on a ball it floats on the front facing its look target; on a board it lies on the deck
    const look = new THREE.Vector3();
    if (player) look.copy(this.state === 'ridden' || (player.g?.cine?.on && (this.lookCam || player.g.cine.focus?.distanceTo(this.group.position) < 0.75)) /* the shot's about her */ ? camera.position : player.pos).sub(this.pos); look.y = 0;
    const faceYaw = this.state === 'ridden' ? this.heading : Math.atan2(look.x, look.z);
    const r = this.radius * sc;
    this.face.rotation.set(-tb * 1.45 + (this.state === 'carried' ? 0.3 : 0), faceYaw, 0, 'YXZ');
    const fwd = new THREE.Vector3(Math.sin(faceYaw), 0, Math.cos(faceYaw));
    this.face.position.copy(fwd).multiplyScalar(lerp(r * 0.93, 0.24, tb));
    this.face.position.y = lerp(0.06 * (1 - th) + r * 0.08, 0.045, tb) + (this.state === 'ridden' ? 0 : 0);
    if (this.state === 'ridden') {
      this.face.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0);
      this.face.position.applyEuler(new THREE.Euler(this.trickRot.x, 0, this.trickRot.z));
    }
    this.face.scale.setScalar(lerp(1, 0.75, tb) * (1 + th * 0.15));
    // expressions
    this.moodT -= dt; if (this.moodT < 0) this.mood = 'happy';
    this.blink -= dt; const lid = this.blink < 0 ? 0.1 : 1; if (this.blink < -0.12) this.blink = 1.5 + Math.random() * 3;
    for (const e of this.eyes) {
      let sy = 1.25 * lid;
      if (this.mood === 'happy') sy *= 0.9;
      if (this.mood === 'wow') sy *= 1.35;
      if (this.mood === 'dizzy') { e.p.position.x = Math.sin(performance.now() * 0.02) * 0.02; e.p.position.y = Math.cos(performance.now() * 0.02) * 0.02; }
      else { // small glances: she never stares
        const t = performance.now() * 0.001, g = Math.sin(t * 0.7) + Math.sin(t * 1.9 + 1); e.p.position.x = damp(e.p.position.x, Math.abs(g) > 1.1 ? Math.sign(g) * 0.022 : 0, 12, dt); e.p.position.y = damp(e.p.position.y, tb > 0.5 ? 0 : 0.008, 12, dt); }
      if (this.mood === 'effort') sy *= 0.55;
      e.e.scale.y = damp(e.e.scale.y, sy, 20, dt);
    }
    const m = this.mood;
    this.mouth.rotation.z = m === 'dizzy' || m === 'effort' ? 0 : Math.PI;
    this.mouth.scale.set(m === 'wow' ? 0.7 : 1, m === 'wow' ? 1.6 : 1, 1);
    // the glass form's cold glint, over the HYPE pulse (this used to overwrite the pulse every frame, and lit all of Heavy orange)
    const glint = tc * (0.12 + 0.1 * Math.sin(performance.now() / 260));
    this.mat.emissive.setRGB(this.glow + glint * 0.6, this.glow * 0.75 + glint * 0.9, this.glow * 0.15 + glint);
  }
}
