// MISTER GILT: the villain's first two scenes, his model and his gold limo (the Gilded Carriage).
//   Act 1, after the Bulwark: the Golden Doorbell has a gold work order taped to it. Gilt Holdings wants
//   "the thing that fell from the sky". Kip works out who they mean.
//   Act 2, after Grimlamp: the wreck has a Gilt Holdings plate on it. Then the limo pulls up, Gilt rises
//   out of the sunroof, says hello to Kip and, pointedly, to Moxie, and drives away.
// Both are timed, voiced scenes (js/cine.js); the voice ids are in VOICE.md. Saves: missions.s.giltCard
// and missions.s.giltMet.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { carGeos, carMats, wheelGeos } from './detail.js';
import { ARENA } from './boss.js';
import { bakeGroup } from './builder.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
const ol = (m, w = 0.022) => { m.add(new THREE.Mesh(m.geometry, outline(w))); return m; };
const S = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = ol(M(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z)); m.scale.set(sx, sy, sz); return m; };
const C = (r0, r1, h, mat, x, y, z, seg = 14) => ol(M(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z));
const ease = (t) => t * t * (3 - 2 * t);

// a stoat in a white suit with gold trim, white gloves, a white top hat, a gold monocle and a gold tooth;
// his cane has a little lamp on top (Grimlamp's eye is the same lamp, scaled up). About 2 m to the hat.
export function giltModel() {
  const fur = toon(0x8a5a34), belly = toon(0xf3e6cc), suit = toon(0xf6f2ea), gold = toon(0xffc93a), ink = toon(0x1a1220),
    glove = toon(0xffffff), shoe = toon(0x24202a), lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe080).multiplyScalar(2.4) });
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  // legs and shoes
  for (const sx of [-1, 1]) { body.add(C(0.075, 0.085, 0.8, suit, 0.12 * sx, 0.42, 0)); body.add(S(0.1, shoe, 0.12 * sx, 0.05, 0.06, 1, 0.55, 1.6)); body.add(M(new THREE.BoxGeometry(0.07, 0.04, 0.02), gold, 0.12 * sx, 0.09, 0.2)); }
  // the coat: a long tapering tail-coat, gold hem band and lapels, gold buttons
  body.add(C(0.24, 0.34, 0.95, suit, 0, 1.22, 0));
  body.add(M(new THREE.CylinderGeometry(0.345, 0.345, 0.05, 14), gold, 0, 0.76, 0));
  body.add(S(0.24, suit, 0, 1.68, 0, 1.15, 0.6, 0.95));
  for (const sx of [-1, 1]) { const l = M(new THREE.BoxGeometry(0.07, 0.42, 0.03), gold, 0.08 * sx, 1.5, 0.25); l.rotation.z = -0.25 * sx; l.rotation.x = -0.12; body.add(l); }
  body.add(M(new THREE.BoxGeometry(0.1, 0.36, 0.03), belly, 0, 1.52, 0.255));
  for (let i = 0; i < 3; i++) body.add(M(new THREE.SphereGeometry(0.025, 8, 6), gold, 0, 1.06 + i * 0.13, 0.32 - i * 0.025));
  const tie = M(new THREE.BoxGeometry(0.14, 0.06, 0.04), gold, 0, 1.72, 0.25); body.add(tie);
  // the tail: long and brown, black tip, curling out from under the coat
  const tail = new THREE.Group(); tail.position.set(0, 0.85, -0.25); body.add(tail);
  for (let i = 0; i < 6; i++) { const r = 0.07 - i * 0.004, s = S(r, i > 3 ? ink : fur, 0, -0.05 * i + 0.012 * i * i, -0.1 * i); tail.add(s); }
  // arms: the left one gestures, the right one holds the cane
  const arm = (sx) => {
    const a = new THREE.Group(); a.position.set(0.33 * sx, 1.72, 0); body.add(a);
    a.add(C(0.07, 0.06, 0.62, suit, 0, -0.3, 0)); a.add(M(new THREE.CylinderGeometry(0.072, 0.072, 0.06, 10), gold, 0, -0.56, 0));
    a.add(S(0.075, glove, 0, -0.65, 0.01));
    a.rotation.z = 0.1 * sx; return a;
  };
  const armL = arm(-1), armR = arm(1);
  const cane = new THREE.Group(); cane.position.set(0, -0.66, 0.04); armR.add(cane);
  cane.add(M(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 6), gold, 0, -0.42, 0.06));
  cane.add(M(new THREE.SphereGeometry(0.05, 10, 8), gold, 0, 0.08, 0.06));
  const bulb = M(new THREE.SphereGeometry(0.045, 10, 8), lamp, 0, 0.15, 0.06); bulb.castShadow = false; cane.add(bulb);
  // head: a long stoat face, cream muzzle, round ears, a monocle, a gold tooth in a thin smile
  const head = new THREE.Group(); head.position.set(0, 1.98, 0.02); body.add(head);
  head.add(C(0.1, 0.13, 0.2, fur, 0, -0.12, 0));
  head.add(S(0.17, fur, 0, 0.04, 0.02, 0.9, 0.95, 1.25));
  head.add(S(0.1, belly, 0, -0.04, 0.17, 0.85, 0.65, 1.4));
  head.add(S(0.035, ink, 0, -0.005, 0.31));
  for (const sx of [-1, 1]) {
    head.add(S(0.07, fur, 0.14 * sx, 0.17, -0.02, 1, 1, 0.5));
    head.add(M(new THREE.SphereGeometry(0.035, 10, 8), toon(0xfff3e0), 0.075 * sx, 0.08, 0.16));
    head.add(M(new THREE.SphereGeometry(0.019, 8, 6), ink, 0.077 * sx, 0.08, 0.19));
    const brow = M(new THREE.BoxGeometry(0.07, 0.014, 0.02), ink, 0.075 * sx, 0.13, 0.17); brow.rotation.z = 0.25 * sx; head.add(brow);
  }
  const mono = M(new THREE.TorusGeometry(0.048, 0.008, 6, 16), gold, 0.077, 0.08, 0.2); head.add(mono);
  const chain = M(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 4), gold, 0.11, -0.06, 0.16); chain.rotation.z = 0.3; head.add(chain);
  const grin = M(new THREE.TorusGeometry(0.06, 0.009, 6, 12, Math.PI), ink, 0, -0.08, 0.2); grin.rotation.z = Math.PI; head.add(grin);
  head.add(M(new THREE.BoxGeometry(0.022, 0.026, 0.01), gold, 0.02, -0.095, 0.245));
  // whiskers
  for (const sx of [-1, 1]) for (const k of [0, 1]) { const w = M(new THREE.BoxGeometry(0.16, 0.005, 0.005), ink, 0.12 * sx, -0.03 - k * 0.02, 0.2); w.rotation.z = (0.15 - k * 0.25) * sx; head.add(w); }
  // the top hat: white, gold band
  const hat = new THREE.Group(); hat.position.set(0, 0.2, -0.02); hat.rotation.set(-0.08, 0, 0.1); head.add(hat);
  hat.add(C(0.24, 0.24, 0.025, suit, 0, 0, 0, 18)); hat.add(C(0.14, 0.15, 0.3, suit, 0, 0.16, 0, 16)); hat.add(M(new THREE.CylinderGeometry(0.152, 0.152, 0.06, 16), gold, 0, 0.05, 0));
  g.traverse((o) => { if (o.isMesh && o.material?.type === 'MeshBasicMaterial') o.castShadow = false; });
  return { g, body, head, armL, armR, cane, tail, mouth: grin };
}

// the Gilded Carriage: the sedan from js/detail.js stretched half again, painted gold, with a sunroof
// hatch (Gilt talks from it) and a little lamp on the bonnet
export function limoModel() {
  const hdr = (hex, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });
  const G = carGeos('sedan'), CM = carMats(hdr), paint = toon(0xb57c0c), white = toon(0xe8e2d6), vinyl = toon(0x1d1a22);
  const g = new THREE.Group(), body = new THREE.Group(); body.scale.z = 1.55; g.add(body);
  for (const [part, m] of [['paint', paint], ['glass', CM.glass], ['chrome', CM.chrome], ['dark', CM.dark], ['head', CM.head], ['tail', CM.tail]]) {
    const mesh = new THREE.Mesh(G[part], m); mesh.castShadow = part === 'paint'; body.add(mesh);
  }
  const w = wheelGeos(), wheels = [];
  for (const [x, z] of [[-0.83, 2.17], [0.83, 2.17], [-0.83, -2.17], [0.83, -2.17]]) {
    const t = new THREE.Mesh(w.tyre, CM.tyre), h = new THREE.Mesh(w.hub, toon(0xffc93a)); t.position.set(x, 0.345, z); h.position.copy(t.position);
    g.add(t, h); wheels.push(t, h);
  }
  // a black vinyl roof, so it reads as a limo and not a taxi
  { const r = M(new THREE.BoxGeometry(1.66, 0.05, 1.42), vinyl, 0, 1.685, -0.215); body.add(r); }
  // white-wall stripe down each side, a gold hatch ring on the roof, and the bonnet lamp
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.02, 0.05, 5.6), vinyl, s * 0.965, 0.82, 0));
  const ring = M(new THREE.TorusGeometry(0.42, 0.05, 6, 20), toon(0xffc93a), 0, 1.72, -0.4); ring.rotation.x = Math.PI / 2; g.add(ring);
  const lampPost = M(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), toon(0xffc93a), 0, 1.1, 2.9); g.add(lampPost);
  const lamp = M(new THREE.SphereGeometry(0.06, 10, 8), hdr(0xffe080, 2.4), 0, 1.22, 2.9); lamp.castShadow = false; g.add(lamp);
  return { g, wheels };
}

// the cage: gold bars, for a ball
export function cageMesh(r = 0.8, h = 1.5) {
  const g = new THREE.Group(), gold = toon(0xffc93a), dark = toon(0xa06a14);
  for (const y of [0, h]) g.add(M(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.12, 20), gold, 0, y, 0));
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(M(new THREE.CylinderGeometry(0.035, 0.035, h, 6), dark, Math.cos(a) * r, h / 2, Math.sin(a) * r)); }
  g.add(M(new THREE.TorusGeometry(0.16, 0.05, 8, 16), gold, 0, h + 0.2, 0)); bakeGroup(g); return g;
}


// a small gold card or plate Kip holds up to read
function readable(w, h, lines) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = Math.round(256 * h / w); const x = cv.getContext('2d');
  x.fillStyle = '#f6c63c'; x.fillRect(0, 0, cv.width, cv.height); x.strokeStyle = '#7a5310'; x.lineWidth = 8; x.strokeRect(6, 6, cv.width - 12, cv.height - 12);
  x.fillStyle = '#3a2508'; x.textAlign = 'center'; x.font = 'bold 30px sans-serif';
  lines.forEach((l, i) => x.fillText(l, cv.width / 2, (cv.height / (lines.length + 1)) * (i + 1) + 10));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.01), [toon(0xc8952a), toon(0xc8952a), toon(0xc8952a), toon(0xc8952a), new THREE.MeshBasicMaterial({ map: tex }), toon(0xc8952a)]);
  m.visible = false; return m;
}

// Act 1: the work order taped to the Golden Doorbell
export const CARD_LINES = [
  ['Kip', 'Got it! ...Huh. There\'s a card taped to it.', { v: 'a1_kip_1', pose: 'read' }],
  ['Kip', '"Gilt Holdings. Find the thing that fell from the sky. Big reward."', { v: 'a1_kip_2', pose: 'read' }],
  ['Moxie', '*chirp?*', { t: 1.3, pose: 'read', sfx: 'ask' }],
  ['Kip', '...They mean you. Nobody\'s taking you anywhere.', { v: 'a1_kip_3', pose: 'wary' }],
];
// Act 2: the plate on Grimlamp's wreck, then Gilt himself
export const MEET_LINES = [
  ['Kip', 'Gilt Holdings. Same name as the work order.', { v: 'a2_kip_1', pose: 'read' }],
  ['~', '', { t: 3.2, pose: 'wary' }], // the limo pulls up
  ['Mister Gilt', 'Bravo! I do love a city with a little... spark.', { v: 'a2_gilt_1', pose: 'wary' }],
  ['Kip', 'Who are you?', { v: 'a2_kip_2', pose: 'wary' }],
  ['Mister Gilt', 'Aurelius Gilt. A friend of the lights.', { v: 'a2_gilt_2', pose: 'wary' }],
  ['Mister Gilt', 'Keep the plate, my boy. I\'ll be seeing a great deal of you.', { v: 'a2_gilt_3', pose: 'wary' }],
  ['Mister Gilt', 'Both of you.', { v: 'a2_gilt_4', t: 1.6, pose: 'wary' }],
  ['Moxie', '*grrrrr...*', { t: 1.4, pose: 'wary', sfx: 'grr' }],
  ['~', '', { t: 2.4, pose: 'wary' }], // and away he goes
  ['Kip', '...I don\'t like him.', { v: 'a2_kip_3', pose: 'shrug' }],
];

export class Gilt {
  constructor(game) {
    this.g = game;
    this.md = giltModel(); this.md.g.visible = false; game.scene.add(this.md.g);
    this.limo = limoModel(); this.limo.g.visible = false; game.scene.add(this.limo.g);
    this.card = readable(0.3, 0.2, ['GILT HOLDINGS', 'WORK ORDER']);
    this.plate = readable(0.46, 0.18, ['GILT HOLDINGS']);
    const chest = game.kip?.bones?.chest; if (chest) { this.card.position.set(0, 0.08, 0.36); this.plate.position.set(0, 0.06, 0.38); chest.add(this.card, this.plate); }
    game.voice.preload([...CARD_LINES, ...MEET_LINES].map((l) => l[2]?.v));
    this.drive = null; this.rise = 0; this.talkT = 0;
  }
  get s() { return this.g.missions.s; }

  // Act 1 -----------------------------------------------------------------------------------------------
  workOrder(after) {
    const g = this.g, P = g.player, M = g.moxie;
    if (this.s.giltCard) { after?.(); return; }
    this.s.giltCard = true;
    // turn Kip to face the camera (that side is open space: the camera's already there) and frame them
    const toCam = g.camera.position.clone().sub(P.pos).setY(0); if (toCam.lengthSq() < 0.01) toCam.set(0, 0, 1); toCam.normalize();
    if (P.mode !== 'foot') P.setMode('foot', true); // he reads it standing up
    P.yaw = Math.atan2(toCam.x, toCam.z); P.vel.set(0, 0, 0);
    const right = V3(toCam.z, 0, -toCam.x);
    // Moxie sits on whichever side of Kip has room
    const mid = P.pos.clone().add(V3(0, 0.4, 0)); if ((g.world.raycast?.(mid, right.clone().negate(), 1.4) ?? 9) < 1.3) right.negate();
    const at = P.pos.clone().add(V3(0, 1.05, 0)), side = toCam.clone().addScaledVector(right, 0.45).normalize();
    const cardEl = document.getElementById('giltCard');
    g.cine.play({
      lines: CARD_LINES,
      camera: (dt, i, t) => {
        M.pos.copy(P.pos).addScaledVector(right, -0.9).add(V3(0, 0.4, 0)); M.vel.set(0, 0, 0); M.group.position.copy(M.pos);
        if (i === 1) g.cine.frame(at.clone().add(V3(0, 0.05, 0)), toCam, 1.35, 0.15, t, 0.03);
        else if (i === 2) g.cine.frame(at.clone().addScaledVector(right, -0.45).add(V3(0, -0.3, 0)), side, 2.2, 0.1, t);
        else g.cine.frame(at, side, 2.6, 0.25, t);
        this.card.visible = i < 3;
        cardEl?.classList.toggle('on', i === 1);
      },
      onDone: () => { this.card.visible = false; cardEl?.classList.remove('on'); g.camRig.snap(P); g.save(); after?.(); },
    });
  }

  // Act 2 -----------------------------------------------------------------------------------------------
  meet(after) {
    const g = this.g, P = g.player, Mx = g.moxie;
    if (this.s.giltMet) { after?.(); return; }
    this.s.giltMet = true;
    // stage it at the wreck: Kip stands where Grimlamp knelt, looking north up the lot; the limo comes in
    // from the east road and stops side-on in front of him
    const kipAt = ARENA.clone().add(V3(-2, 0, -3)), stop = ARENA.clone().add(V3(-2, 0, 4.2)), from = stop.clone().add(V3(40, 0, 0)), away = stop.clone().add(V3(-45, 0, 0));
    if (P.mode !== 'foot') P.setMode('foot', true);
    P.pos.copy(kipAt); P.pos.y = g.world.baseGround?.(kipAt.x, kipAt.z) ?? 0; P.vel.set(0, 0, 0); P.yaw = 0; P.state = 'air';
    Mx.pos.copy(P.pos).add(V3(-1, 0.4, 0.3));
    const L = this.limo.g, md = this.md;
    const LIMO_YAW = -Math.PI / 2; // nose west
    this.drive = null; this.rise = 0;
    const plate = this.plate;
    const head = () => P.pos.clone().add(V3(0, 1.1, 0));
    const giltHead = () => md.head.getWorldPosition(V3(0, 0, 0));
    g.cine.play({
      lines: MEET_LINES,
      camera: (dt, i, t) => {
        plate.visible = i <= 1;
        Mx.vel.set(0, 0, 0); Mx.group.position.copy(Mx.pos);
        // the limo: in on line 1, parked, out on line 8
        if (i === 1 && !this.drive) { this.drive = { a: from, b: stop, t: 0, dur: 2.6, out: false }; L.visible = true; md.g.visible = true; g.audio.tone?.(110, 70, 0.6, 'sawtooth', 0.05); }
        if (i === 8 && !this.drive?.out) { this.drive = { a: stop, b: away, t: 0, dur: 2.4, out: true }; g.audio.tone?.(90, 140, 0.8, 'sawtooth', 0.05); }
        if (this.drive) {
          const d = this.drive; d.t += dt; const k = Math.min(1, d.t / d.dur), e = d.out ? k * k : 1 - (1 - k) * (1 - k);
          L.position.copy(d.a).lerp(d.b, e); L.rotation.y = LIMO_YAW;
          const spin = (d.out ? 2 * k : 2 * (1 - k)) * dt * 14; for (const w of this.limo.wheels) w.rotation.x -= spin;
        }
        // Gilt rises from the sunroof once parked, and sinks back before it leaves
        this.rise = Math.max(0, Math.min(1, this.rise + dt * (i >= 2 && i < 8 ? 1.6 : -2.5)));
        // (the hatch sits 0.4 m behind the middle; the limo faces west, so that's +x)
        md.g.position.set(L.position.x + 0.4, L.position.y - 0.45 + ease(this.rise) * 0.95, L.position.z);
        md.g.rotation.y = Math.atan2(P.pos.x - md.g.position.x, P.pos.z - md.g.position.z);
        md.g.visible = L.visible && this.rise > 0.01;
        this.talkT = g.dlg?.lines[g.dlg.i]?.[0] === 'Mister Gilt' ? this.talkT + dt : 0;
        P.yaw = i >= 2 ? Math.atan2(L.position.x - P.pos.x, L.position.z - P.pos.z) : 0;
        // shots
        if (i === 0) g.cine.frame(head(), V3(0.3, 0, 1).normalize(), 1.6, 0.2, t);
        else if (i === 1) g.cine.glide([P.pos.clone().add(V3(4, 1.6, -5)), P.pos.clone().add(V3(4, 1.0, 4)), P.pos.clone().add(V3(1.5, 1.4, -4.5)), stop.clone().add(V3(0, 1.2, 0))], t, 2.6);
        else if (i === 2 || i === 4 || i === 5) g.cine.frame(giltHead().add(V3(0, -0.2, 0)), V3(-0.3, 0.05, -1).normalize(), 2.5, 0.05, t);
        else if (i === 6) g.cine.frame(giltHead(), V3(-0.12, 0.0, -1).normalize(), 1.2, -0.1, t, 0.08);
        else if (i === 3 || i === 9) g.cine.frame(head(), V3(0.4, 0, 1).normalize(), 1.9, 0.1, t);
        else if (i === 7) g.cine.frame(Mx.pos.clone().add(V3(0, 0.1, 0)), V3(-0.45, 0.1, 1).normalize(), 1.5, 0.1, t);
        else g.cine.glide([P.pos.clone().add(V3(-2, 1.5, -4)), P.pos.clone().add(V3(0, 1.2, 4)), P.pos.clone().add(V3(-2, 1.5, -4)), away.clone().add(V3(0, 1, 0))], t, 2.4);
      },
      onDone: () => {
        plate.visible = false; L.visible = false; md.g.visible = false; this.drive = null; this.rise = 0;
        g.camRig.snap(P); g.save(); after?.();
      },
    });
  }

  update(dt) {
    // Gilt's idle: a slow sway, the cane hand turning, the free hand talking when he has the line
    const md = this.md; if (!md.g.visible) return;
    const t = performance.now() / 1000, talking = this.talkT > 0;
    md.body.rotation.z = Math.sin(t * 1.3) * 0.03;
    md.head.rotation.set(Math.sin(t * 1.7) * 0.04 + (talking ? Math.sin(t * 9) * 0.03 : 0), Math.sin(t * 0.7) * 0.15, talking ? Math.sin(t * 2.1) * 0.08 : 0.05);
    md.armL.rotation.set(talking ? -0.9 + Math.sin(t * 3) * 0.25 : -0.1, 0, talking ? -0.5 : -0.1);
    md.armR.rotation.set(-0.35, 0, 0.15); md.cane.rotation.y = t * 1.5;
    md.mouth.scale.y = talking ? 1 + Math.abs(Math.sin(t * 13)) * 1.2 : 1;
  }
}
