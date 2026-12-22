// THE NIGHT SHIFT: what the Ironworks is for once the story's over. The old crew clocks back in, Gilt's signs come down,
// and Sal, the night foreman, has a job going: ninety seconds to keep the furnace SINGING.
//   The furnace has a heat, 0 to 100, and it's always falling. Riding over a bellows puffs it up (each needs a rest after),
//   banking a combo feeds it by the size of the combo, and it stops falling while Kip is grinding or in a manual.
//   Over 60 it sings, and the seconds of singing are the score: bronze, silver, gold.
// Two losses change nothing; after that it cools a little slower each time (the same kindness as js/sessions.js).
// The first bronze is a scene: Sal has kept every time card, and one of them is Kip's.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { bakeGroup } from './builder.js';
import { M, ol, S, cap, shade, eye } from './cast.js';
import { G, box, cyl, cone, tor, rot, two, arm, leg, brow, actor, ink, white, gold } from './crew.js';
import { signTexture } from './textures.js';
import { OX } from './works.js';
import { clamp, damp } from './util.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
export const TIERS = [['Bronze', 10, 40], ['Silver', 28, 60], ['Gold', 55, 100]], SING = 60, LONG = 90;
// the bellows: x, height, z in the works' own coordinates, and how much puff
export const BELLOWS = [[0, 0, 35, 16], [-24, 0, 18, 16], [-28, 0, -8, 16], [0, 0, -7, 16], [52, 0, -10, 16], [50, 0, 36, 16], [0, 0, -42, 16], [25, 0, -54, 16], [-45, 5, -30, 28]];
const SAL_AT = V3(OX - 9.5, 0, 46), RACK = V3(OX - 13, 2.05, 57.9), REST = 9;

// SAL: a fire salamander. Night foreman, forty years. Has never once been cold
function salModel() {
  const g = G(), body = G(); g.add(body); const skin = toon(0x574a72), spot = toon(0xffc62e), belly = toon(0xa890b0), denim = toon(0x5a8ac0), denimD = toon(0x38507a), hat = toon(0xff8a2f), boot = toon(0x6a4428), steel = toon(0xc8ccd8), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe9a0).multiplyScalar(1.7) });
  body.add(S(0.42, skin, 0, 0.98, 0, 1.0, 1.16, 0.9)); body.add(S(0.3, belly, 0, 1.06, 0.18, 0.86, 1.0, 0.78, 0)); body.add(S(0.41, denim, 0, 0.76, 0, 1.06, 0.82, 0.98)); body.add(box(0.42, 0.36, 0.05, denim, 0, 1.02, 0.4, 0.01)); body.add(box(0.2, 0.13, 0.03, denimD, 0, 1.04, 0.44)); for (const s of [-1, 1]) { body.add(rot(box(0.075, 0.6, 0.04, denimD, 0.2 * s, 1.24, 0.27), -0.5, 0, 0.06 * s)); body.add(rot(cyl(0.035, 0.035, 0.03, gold, 0.17 * s, 1.15, 0.43, 0, 10), PI / 2)); body.add(S(0.1, spot, 0.37 * s, 1.18, -0.08, 0.6, 1.3, 1, 0)); body.add(S(0.07, spot, 0.3 * s, 1.34, 0.12, 1, 1.1, 0.6, 0)); }
  body.add(rot(tor(0.2, 0.012, toon(0xe0404a), 0, 1.34, 0.12, 16), PI / 2 - 0.45)); body.add(rot(cyl(0.035, 0.035, 0.1, gold, 0.03, 1.2, 0.41, 0.006, 10), 0, 0, PI / 2)); body.add(S(0.045, gold, 0.03, 1.19, 0.41, 1, 1, 1, 0.006)); // the whistle
  const tail = G(0, 0.6, -0.32); body.add(tail); tail.add(rot(cap(0.15, 0.36, skin, 0, -0.12, -0.24, 0.014), 1.1)); tail.add(rot(cap(0.105, 0.36, skin, 0, -0.3, -0.62, 0.014), 1.45)); tail.add(rot(cone(0.09, 0.42, skin, 0, -0.3, -1.0, 8, 0.012), -1.75)); for (const [y, z, r] of [[-0.02, -0.24, 0.085], [-0.2, -0.56, 0.07], [-0.24, -0.85, 0.05]]) tail.add(S(r, spot, 0, y + 0.03, z, 1, 0.6, 1.2, 0)); bakeGroup(tail);
  const head = G(0, 1.64, 0.08); body.add(head); head.add(S(0.36, skin, 0, 0, 0, 1.28, 0.78, 1.12)); head.add(S(0.3, belly, 0, -0.1, 0.1, 1.24, 0.56, 1.08, 0)); const mouth = S(0.16, toon(0x8a2a3a), 0, -0.1, 0.33, 1.5, 0.5, 0.5, 0); head.add(mouth); for (const s of [-1, 1]) { head.add(S(0.11, spot, 0.36 * s, 0.08, 0.0, 0.6, 1.05, 1.4, 0)); head.add(S(0.055, spot, 0.27 * s, -0.03, 0.27, 1, 0.8, 0.6, 0)); head.add(S(0.014, ink, 0.05 * s, 0.04, 0.4, 1, 1, 1, 0)); head.add(S(0.155, skin, 0.2 * s, 0.2, 0.16, 1, 1, 1, 0.012)); }
  const eyes = two((s) => eye(head, skin, 0.2 * s, 0.22, 0.23, 0.128, 0.04 * s)), brows = two((s) => brow(head, s, 0.2, 0.385, 0.27, white, 0.15, 0.06)); // white eyebrows: forty years of nights
  const hh = G(0, 0.27, -0.17); hh.rotation.x = -0.34; head.add(hh); hh.add(ol(M(new THREE.SphereGeometry(0.31, 16, 8, 0, PI * 2, 0, PI / 2), hat, 0, 0, 0), 0.014)); hh.add(cyl(0.37, 0.37, 0.03, hat, 0, 0.01, 0.03, 0.01, 18)); hh.add(box(0.06, 0.05, 0.5, toon(0xffb060), 0, 0.3, 0)); hh.add(rot(cyl(0.085, 0.085, 0.07, steel, 0, 0.19, 0.27, 0.01, 14), PI / 2 - 0.2)); hh.add(rot(cyl(0.066, 0.066, 0.02, glow, 0, 0.195, 0.31, 0, 14), PI / 2 - 0.2)); // pushed back, lamp on
  const arms = two((s) => arm(body, s, 0.42, 1.26, 0.02, 0.6, skin, skin, { cuff: spot, r: 0.09, rest: s > 0 ? [-0.15, 0, 0.3] : [-0.75, 0.35, -0.05] })), legs = two((s) => leg(body, s, 0.2, 0.42, denim, boot, { sole: ink, r: 0.12 })); const watch = G(0, -0.6, 0.1); arms[0].add(watch); watch.rotation.x = 0.9; watch.add(rot(cyl(0.1, 0.1, 0.035, gold, 0, 0, 0, 0.01, 16), PI / 2)); watch.add(rot(cyl(0.082, 0.082, 0.04, white, 0, 0, 0.004, 0, 16), PI / 2)); watch.add(box(0.012, 0.06, 0.01, ink, 0, 0.025, 0.03)); watch.add(box(0.045, 0.012, 0.01, ink, 0.018, 0, 0.03)); bakeGroup(watch); // always timing something
  return actor({ g, body, head, eyes, brows, arms, legs, mouth, kind: 'stand', keep: [tail, watch], points: 1, ph: 6.1, lid: -0.34, brow: 0.05, sig: (t, talk) => { tail.rotation.y = Math.sin(t * 1.3) * 0.35; tail.rotation.x = Math.sin(t * 0.9) * 0.06; if (!talk && Math.sin(t * 0.55) > 0.72) head.rotation.x += 0.35; } });
}

const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// four hundred and six cards in their slots. The last slot has a small one in it
function rackTex() { return canvas(1024, 512, (x) => { x.fillStyle = '#5a3a2a'; x.fillRect(0, 0, 1024, 512); let n = 0; const W = 1000 / 29, H = 452 / 14; for (let r = 0; r < 14; r++) for (let c = 0; c < 29; c++) { const X = 12 + c * W, Y = 46 + r * H; x.fillStyle = '#3a2418'; x.fillRect(X, Y, W - 4, H - 4); const last = n === 405, k = (n * 37) % 7; n++; x.fillStyle = last ? '#ffd23f' : ['#f4ead0', '#ece0c0', '#f8f0dc', '#e6d8b4', '#f4ead0', '#efe2c4', '#f6eed8'][k]; if (last) x.fillRect(X + 8, Y + 9, W - 20, H - 16); else { x.fillRect(X + 3, Y + 2 + k % 3, W - 10, H - 10); x.fillStyle = '#8a7a60'; for (let q = 0; q < 3; q++) x.fillRect(X + 6, Y + 7 + q * 5 + k % 3, (W - 18) * (0.5 + ((n * 13 + q * 5) % 5) / 10), 1.6); } } x.fillStyle = '#ffe9b0'; x.font = "26px Bungee, 'Arial Black', sans-serif"; x.textAlign = 'center'; x.fillText('NIGHT SHIFT · CLOCK IN · CLOCK OUT · BE NICE', 512, 32); }); }
function cardTex(kept) { return canvas(320, 448, (x) => { x.fillStyle = '#f6ecd2'; x.fillRect(0, 0, 320, 448); x.fillStyle = '#c23b30'; x.fillRect(0, 0, 320, 62); x.fillStyle = '#fff6dc'; x.textAlign = 'center'; x.font = "25px Bungee, 'Arial Black', sans-serif"; x.fillText('IRONWORKS No. 9', 160, 40); x.fillStyle = '#2a2030'; x.textAlign = 'left'; x.font = '700 21px Rubik, sans-serif'; const L = [['NAME', 'KIP'], ['AGE', '0'], ['JOB', 'SLEEPING'], ['IN', '11:52 PM'], ['OUT', '']]; L.forEach(([a, b], i) => { const y = 112 + i * 56; x.fillStyle = '#8a7a60'; x.fillText(a, 24, y); x.fillRect(100, y + 7, 196, 2); x.fillStyle = '#2a2a7a'; x.font = "29px Bungee, 'Arial Black', sans-serif"; x.fillText(b, 106, y); x.font = '700 21px Rubik, sans-serif'; }); x.fillStyle = '#6a5a4a'; x.font = '700 16px Rubik, sans-serif'; x.fillText('Left at the gate in a box. Sneezed.', 24, 424); if (kept) { x.save(); x.translate(186, 330); x.rotate(-0.2); x.strokeStyle = x.fillStyle = '#c2304a'; x.lineWidth = 6; x.strokeRect(-128, -40, 256, 74); x.textAlign = 'center'; x.font = "33px Bungee, 'Arial Black', sans-serif"; x.fillText('STILL ON', 0, -6); x.fillText('SHIFT', 0, 26); x.restore(); } }); }

const HI = ['Sal', 'Back again? Good. She\'s cooling. Ninety seconds: ride the bellows, bank big, keep her over the line.'];
const LOSE = ['She went quiet on us, kid. It happens. Link the bellows together, and don\'t let a combo go to waste.', 'Nearly. Grinding holds the heat, remember. Get on a rail when you\'re out of puff.', 'You hear that? No? That\'s the problem. Try the high bellows, up on the catwalk. That one\'s got lungs.'];

export class Shift {
  constructor(game, ref) {
    this.g = game; this.ref = ref; this.s = { met: false, best: 0, medal: -1, card: false, fails: 0 }; this.active = null; this.t = 0; const sc = game.scene;
    const m = salModel(); m.g.position.copy(SAL_AT); m.g.rotation.y = PI * 0.62; sc.add(m.g); this.npc = { id: 'sal', name: 'Sal', g: m.g, p: SAL_AT.clone(), r: 0, m, live: true, act: m.act }; game.entities.npcs.push(this.npc);
    // the bellows: a brass plate on a leather concertina, a fire basket beside it
    const brass = toon(0xe0a83a), leather = toon(0x8a4a34), dark = toon(0x3a3240); this.hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff8a30).multiplyScalar(2.2) }); this.cold = toon(0x6a5a5a);
    this.beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float h, e; void main(){ h = uv.y; vec4 v = modelViewMatrix * vec4(position, 1.0); e = abs(dot(normalize(normalMatrix * normal), normalize(v.xyz))); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying float h, e; void main(){ gl_FragColor = vec4(vec3(1.0, 0.5, 0.14) * (1.0 - h) * (1.0 - h) * e * 0.42, 1.0); }' }); const beamG = new THREE.CylinderGeometry(0.7, 1.35, 7, 24, 1, true).translate(0, 3.5, 0);
    this.pads = BELLOWS.map(([x, y, z, puff], i) => { const p = V3(OX + x, y, z), o = new THREE.Group(); o.position.copy(p); const base = new THREE.Group(), top = new THREE.Group(); base.add(cyl(1.55, 1.7, 0.05, dark, 0, 0.03, 0, 0.02, 26)); for (let k = 0; k < 2; k++) base.add(tor(1.32 - k * 0.05, 0.045, leather, 0, 0.07 + k * 0.05, 0, 26).rotateX(PI / 2)); top.add(cyl(1.3, 1.36, 0.05, brass, 0, 0, 0, 0.018, 26)); const ring = tor(0.92, 0.055, this.cold, 0, 0.035, 0, 28); ring.rotation.x = PI / 2; bakeGroup(base); bakeGroup(top); top.add(ring); top.position.y = 0.17; o.add(base, top); const beam = new THREE.Mesh(beamG, this.beamM); beam.visible = false; o.add(beam); o.visible = false; sc.add(o); return { i, p, o, top, ring, beam, puff, rest: 0, sq: 0 }; });
    // the rack by the door, and the one card that matters
    this.rack = new THREE.Group(); this.rack.position.copy(RACK); this.rack.rotation.y = PI; const fr = toon(0x7a4a2e), bx = (w, h, x, y) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), fr); q.position.set(x, y, 0.05); this.rack.add(q); }; bx(5.3, 0.14, 0, 1.3); bx(5.3, 0.14, 0, -1.3); bx(0.14, 2.7, -2.6, 0); bx(0.14, 2.7, 2.6, 0); bakeGroup(this.rack); const face = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.5), new THREE.MeshLambertMaterial({ map: rackTex() })); face.position.z = 0.04; this.rack.add(face); sc.add(this.rack);
    this.card = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshLambertMaterial({ map: cardTex(false), side: THREE.DoubleSide })); this.kept = cardTex(true); this.blank = this.card.material.map; this.card.visible = false; sc.add(this.card);
    // Gilt's name comes off the front, and somebody has had a word with the rules
    const plate = (text, bg, fg, x, y, z, w, h, yaw) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: signTexture(text, bg, fg, 512, Math.round(512 * h / w)) })); q.position.set(OX + x, y, z); q.rotation.y = yaw; q.visible = false; sc.add(q); return q; };
    this.ours = [plate('OURS AGAIN', '#ffd23f', '#1a1220', 0, 11.4, -63.72, 13, 2.2, 0), plate('SKATING', '#3ff2d6', '#1a1220', -20, 2.6, 57.77, 4, 1, PI)]; this.flags = this.bunting(); sc.add(this.flags);
    this.el = document.createElement('div'); this.el.id = 'heatBar'; this.el.innerHTML = '<b></b><div><i></i><u></u></div>'; document.getElementById('challenge').appendChild(this.el); /* in the timer's own box, so nothing covers it */ this.refresh();
  }
  // strings of pennants from post to post over the yard
  bunting() {
    const pos = [], col = [], C = [0xff4fa3, 0x3ff2d6, 0xffd23f, 0xff8a2f, 0x9a8aff].map((h) => new THREE.Color(h)), str = [], run = (a, b, n) => { for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= Math.sin(u * PI) * 1.5; if (i) str.push(this._l.clone(), p.clone()); this._l = p; if (i === n) break; const d = b.clone().sub(a).normalize().multiplyScalar(0.34), c = C[i % 5]; for (const v of [p, p.clone().add(d.clone().multiplyScalar(2)), p.clone().add(d).add(V3(0, -0.72, 0))]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } } };
    run(V3(OX - 5, 6.6, 56.4), V3(OX - 30, 8.4, -19), 44); run(V3(OX + 5, 6.6, 56.4), V3(OX + 26, 8.4, -19), 42); run(V3(OX - 30, 8.4, -35), V3(OX - 5.5, 8.4, -63.6), 20); run(V3(OX + 26, 8.4, -35), V3(OX + 5.5, 8.4, -63.6), 20);
    const g = new THREE.Group(), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, color: 0xe0d8d8 }))); g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(str), new THREE.LineBasicMaterial({ color: 0x2a2030 }))); return g;
  }
  serialize() { return { ...this.s }; }
  load(s) { this.stop(); this.s = { met: false, best: 0, medal: -1, card: false, fails: 0, ...(s || {}) }; this.refresh(); }
  get open() { return this.g.act3?.s.step === 'done'; }
  get golds() { return this.s.medal + 1; }
  get slow() { return this.s.medal >= 0 ? 1 : 1 - 0.1 * clamp((this.s.fails || 0) - 1, 0, 4); }
  refresh() {
    const on = this.open; this._on = on; this.npc.g.visible = on; this.npc.r = on ? 3 : 0; this.flags.visible = on; for (const q of this.ours) q.visible = on; for (const q of this.ref.his || []) q.visible = !on; for (const p of this.pads) p.o.visible = on;
    this.card.visible = !!this.s.card; if (this.s.card) this.pin();
  }
  pin() { const c = this.card; c.material.map = this.kept; c.position.copy(RACK).add(V3(-2.02, -0.86, -0.16)); c.rotation.set(0, PI, 0.08); c.scale.setScalar(0.7); }
  objective() {
    if (!this.open || this.s.met) return null; const here = this.g.districts?.current.id;
    return { text: 'Optional: somebody\'s lit the Ironworks. Go and see who (the gate behind Warehouse Row)', at: here === 'works' ? SAL_AT.clone().setY(2.6) : here === 'city' ? V3(-40, 3, -116) : null };
  }

  // ---------------------------------------------------------------- Sal
  talk(id) {
    if (id !== 'sal') return false; const g = this.g; if (!this.open) return true;
    if (this.active) { g.dialog([['Sal', 'Talk later! She\'s COOLING!']]); return true; }
    if (!this.s.met) { this.meet(); return true; }
    const m = this.s.medal, next = TIERS[m + 1]; g.dialog([HI, ['Sal', m < 0 ? `She sings when she's hot. ${TIERS[0][1]} seconds of singing and you've done a day's work.` : next ? `Your best is ${this.s.best.toFixed(0)} seconds of singing. ${next[1]} gets you ${next[0].toLowerCase()}.` : `${this.s.best.toFixed(0)} seconds. Nobody's touched that. I've asked everybody.`]], () => this.start(), 'Clock in!'); return true;
  }
  meet() {
    const g = this.g, S0 = g.scenes, at = SAL_AT.clone(), to = V3(0.86, 0, -0.5).normalize(), sd = V3(to.z, 0, -to.x), yaw = Math.atan2(to.x, to.z), kip = at.clone().addScaledVector(to, 2.6), face = at.clone().add(V3(0, 1.62, 0)), n = this.npc; S0.stage(kip, yaw + PI, kip.clone().addScaledVector(sd, 1.4)); n.staged = true; let card = false;
    const L = [['Sal', 'Who\'s that on my floor? ...Oh. OH. It\'s the box.'], ['Kip', 'The what?', { pose: 'wary' }], ['Sal', 'Eleven fifty-two at night. I go to lock that gate, and there\'s a box. And the box SNEEZES.'], ['Kip', 'That was ME?', { pose: 'startle' }], ['Sal', 'We passed you round the whole shift. You were sick on four hundred people.'], ['Moxie', '*boing boing!*', { t: 1.3, sfx: 'boing' }], ['Sal', 'She\'s lit again, that furnace. But she burns on NOISE. Always did. That\'s why we sang.'], ['Sal', 'Ride the bellows, make a racket, keep her singing till the whistle. You in?']];
    g.cine.play({ id: 'shift_sal', mood: 'warm', marks: [at, kip], lines: L, camera: (dt, i, t) => {
      const w = L[i][0], P = n.m.pose; n.g.position.copy(at); n.g.rotation.set(0, yaw, 0); P.cheer = i === 4 && t < 1.4 ? 1 : 0; P.point = i === 2 && t < 2 ? 1 : i === 6 ? Math.min(1, t * 3) : 0; S0.park(w === 'Moxie' ? Math.abs(Math.sin(t * 8)) * 0.4 : 0); if (i === 0 && !card) { card = true; g.cine.title('SAL', 'night foreman, forty years', 'who'); g.audio.tone(2300, 2500, 0.4, 'square', 0.04); }
      if (w === 'Kip') g.cine.frame(S0.head(), to.clone().negate().addScaledVector(sd, 0.45).normalize(), 2.0, 0.05, t); else if (w === 'Moxie') g.cine.frame(S0.mox.clone(), to.clone().negate().addScaledVector(sd, 0.2).normalize(), 1.7, 0.1, t);
      else if (i === 6) g.cine.glide([V3(OX - 3, 4.5, -50), V3(OX, 7, -105), V3(OX, 3.4, -66), V3(OX, 6, -110), 54], t, 5); else if (i === 7) g.cine.glide([V3(OX - 6, 9, 50), V3(OX, 0, 10), V3(OX - 2, 12, 44), V3(OX, 0, 0), 58], t, 5); else g.cine.frame(face, to.clone().addScaledVector(sd, i % 4 ? 0.4 : -0.35).normalize(), i ? 2.3 : 2.7, 0.06, t);
    }, onDone: () => { n.staged = false; n.m.pose.cheer = n.m.pose.point = 0; this.s.met = true; S0.end(); g.save(); g.dialog([['Sal', 'Ninety seconds. You in?']], () => this.start(), 'Clock in!'); } });
  }

  // ---------------------------------------------------------------- the job
  start() {
    const g = this.g; if (this.active || g.runs?.active || g.sessions?.active || g.missions.challenge) return; g.combo.reset?.(); this.active = { t: LONG, heat: 45, sing: 0, on: false, cold: 0, n: 0, best: 0 }; for (const p of this.pads) { p.rest = 0; p.ring.material = this.hot; p.beam.visible = true; }
    g.audio.playTrack('challenge'); this.whistle(); g.hud.toast('Keep her SINGING! Bellows, big combos, long grinds', 'good'); if (g.player.mode === 'foot') g.player.tryForm('board'); this.hud();
  }
  whistle() { const A = this.g.audio; for (const [f, d] of [[620, 0], [780, 0.02], [930, 0.04]]) A.tone(f * 0.9, f, 0.9, 'square', 0.03, d); A.noise(0.9, 2600, 0.12, 'highpass'); }
  stop() {
    if (!this.active) return; if (this.active.on) this.g.audio.film?.(null); this.active = null; for (const p of this.pads) { p.ring.material = this.cold; p.beam.visible = false; } this.el.classList.remove('on'); this.g.hud.challenge(false); this.g.audio.playTrack(this.g.districtTrack());
  }
  heat(v) { const a = this.active; if (a) a.heat = clamp(a.heat + v, 0, 100); }
  onBank(score) { if (!this.active || score <= 0) return; const v = Math.min(34, 5 + Math.sqrt(score) * 0.26); this.heat(v); this.pop(`+${Math.round(v)} HEAT`); }
  pop(t) { const e = this.el; e.classList.remove('puff'); void e.offsetWidth; e.classList.add('puff'); e.dataset.t = t; }
  puff(p) {
    const g = this.g, a = this.active; p.rest = REST; p.sq = 1; p.ring.material = this.cold; p.beam.visible = false; a.n++; this.heat(p.puff); this.pop(`+${p.puff} HEAT`); g.audio.noise(0.45, 480, 0.35, 'bandpass', 0, 1); g.audio.tone(160, 90, 0.25, 'triangle', 0.16); g.input.rumble(0.35, 0.3, 120); g.combo.add('Bellows', 60, 0.25);
    const at = p.p.clone().add(V3(0, 0.3, 0)); g.fx.ring?.(at, 0xff8a30, 4); for (let i = 0; i < 18; i++) g.fx.spawn(at.clone().add(V3((Math.random() - 0.5) * 1.8, 0, (Math.random() - 0.5) * 1.8)), V3((Math.random() - 0.5) * 2, 5 + Math.random() * 6, (Math.random() - 0.5) * 2), i % 3 ? 0xff8a30 : 0xffe08a, 0.8, 1.1, 4, 0.6, 1);
  }
  hud() {
    const a = this.active, g = this.g, next = TIERS.find((q) => a.sing < q[1]); this.el.classList.add('on'); g.hud.challengeText(true, Math.max(0, a.t), `${a.sing.toFixed(1)} s singing`, a.on, 'NIGHT SHIFT', next ? `${next[0]} at ${next[1]} s` : 'GOLD! Keep going');
    this.el.classList.toggle('sing', a.on); this.el.querySelector('b').textContent = a.on ? 'SHE\'S SINGING!' : a.heat < 25 ? 'GOING COLD' : 'HEAT'; this.el.querySelector('i').style.width = a.heat.toFixed(1) + '%';
  }
  finish() {
    const g = this.g, a = this.active, s = this.s, was = s.medal; this.stop(); this.whistle(); let m = -1; TIERS.forEach((q, i) => { if (a.sing >= q[1]) m = i; }); const best = a.sing > (s.best || 0) + 0.05; if (best) s.best = Math.round(a.sing * 10) / 10;
    if (m < 0) { if (was < 0) s.fails++; const kinder = was < 0 && s.fails >= 2; g.dialog([['Sal', LOSE[(s.fails || 0) % LOSE.length]], ['Night Shift', `${a.sing.toFixed(1)} seconds of singing. Bronze is ${TIERS[0][1]}.`], ...(kinder && s.fails < 7 ? [['Sal', 'I\'ll shut a couple of vents. She\'ll cool slower. Don\'t tell the others.']] : [])], () => g.save()); return; }
    let bolts = 0; for (let i = was + 1; i <= m; i++) bolts += TIERS[i][2]; if (m > was) s.medal = m; g.boltCount += bolts; g.audio.bigCollect(); g.celebrate(); if (m === 2) g.goals.complete('singer');
    const got = []; if (m >= 1 && was < 1) { g.wardrobe.give('hat', 'shift'); got.push('Night Shift Hat'); } if (m >= 2 && was < 2) { g.wardrobe.give('trail', 'ember'); got.push('Embers trail'); }
    const say = [['Sal', m === 2 ? 'Did you HEAR her? They heard her at the DOCKS. That\'s the best shift since the last one.' : m === 1 ? 'Now THAT\'S a tune. Couple of the old lot were crying. It was the smoke. Mostly.' : 'That\'s singing! Rusty. But that\'s singing!'], ['Night Shift', `${a.sing.toFixed(1)} seconds: ${TIERS[m][0]}!${best && was >= 0 ? ' New best!' : ''}${bolts ? ` +${bolts} bolts.` : ''}${got.length ? ` New: ${got.join(' and ')} (Pause → Style).` : ''}`]];
    g.dialog(say, () => { g.save(); if (!s.card) this.cardScene(); });
  }

  // the first proper shift: Kip's time card
  cardScene() {
    const g = this.g, S0 = g.scenes, n = this.npc, home = n.g.rotation.y, kip = V3(RACK.x + 0.7, 0.05, 55.3), sal = V3(RACK.x - 1.1, 0, 55.1), c = this.card, close = V3(RACK.x + 0.7, 1.55, 56.6); S0.stage(kip, 0, kip.clone().add(V3(1.45, 0, 0.1))); n.staged = true; this.s.card = true; let ka = false;
    const L = [['Sal', 'Four hundred and six. Everybody who ever worked a night here. He told me to burn them.'], ['Sal', 'I don\'t take orders from a hat.'], ['Sal', 'Bottom corner. The little one.', { t: 3 }], ['~', '', { t: 4.2, pose: 'read' }], ['Kip', '...It never got stamped out.', { t: 3, pose: 'read' }], ['Sal', 'Course not. Your shift never ended, kid.', { t: 3.2 }], ['~', '', { t: 2.6, pose: 'point' }], ['Moxie', '*boing.*', { t: 1.5, sfx: 'chirp' }], ['Kip', 'She wants one too.', { t: 2.4, pose: 'say' }]];
    g.cine.play({ id: 'shift_card', mood: 'tender', marks: [sal, kip], lines: L, camera: (dt, i, t) => {
      n.g.position.copy(sal); n.g.rotation.set(0, i === 1 || i === 5 ? 2.35 : i === 2 ? 0.35 : 1.1, 0); n.m.pose.point = i === 2 ? Math.min(1, t * 3) : 0; n.m.pose.cheer = i === 6 && t > 1 ? 0.8 : 0; S0.park(i === 7 ? Math.abs(Math.sin(t * 8)) * 0.35 : 0);
      c.visible = i === 3 || i >= 6; c.scale.setScalar(1); if (i >= 3 && i < 7) { c.position.copy(close); c.rotation.set(0, PI, 0.03 + Math.sin(t * 0.9) * 0.015); } else if (i >= 7) this.pin();
      if (i === 6 && t > 0.8 && !ka) { ka = true; c.material.map = this.kept; g.audio.clank(); g.audio.tone(120, 60, 0.2, 'square', 0.2); g.audio.bigCollect(); g.fx.addShake(0.25); g.input.rumble(0.7, 0.5, 160); } if (i < 6) c.material.map = this.blank;
      if (i === 0) g.cine.glide([V3(RACK.x + 3.4, 1.7, 51.4), V3(RACK.x, 1.7, 57.8), V3(RACK.x + 1.8, 1.8, 52.4), V3(RACK.x - 0.2, 1.7, 57.8), 52], t, 5); else if (i === 1 || i === 5) g.cine.frame(sal.clone().add(V3(0, 1.62, 0)), V3(0.75, 0, -0.65).normalize(), 2.2, 0.05, t); else if (i === 2) g.cine.glide([V3(RACK.x - 0.6, 2, 54.6), RACK.clone().add(V3(-1.2, -0.4, 0)), V3(RACK.x - 1.9, 1.35, 56.5), RACK.clone().add(V3(-2.0, -0.95, 0)), 48], t, 3);
      else if (i === 3 || i === 6) g.cine.frame(close, V3(0.12, 0, -1).normalize(), 1.05 - (i === 3 ? Math.min(0.12, t * 0.03) : 0), 0.02, 0); else if (L[i][0] === 'Moxie') g.cine.frame(S0.mox.clone(), V3(0.25, 0.05, -1).normalize(), 1.7, 0.1, t); else g.cine.frame(S0.head(), V3(0.72, 0.02, 0.7).normalize(), 1.9, 0.05, t);
    }, onDone: () => { n.staged = false; n.m.pose.point = n.m.pose.cheer = 0; n.g.position.copy(SAL_AT); n.g.rotation.y = home; c.visible = true; this.pin(); S0.end(); g.hud.toast('Kip\'s time card is on the rack by the gate', 'good'); g.save(); } });
  }

  update(dt) {
    const g = this.g, P = g.player, a = this.active; if (this._on !== this.open) this.refresh(); if (g.districts?.current.id !== 'works') { if (a) this.stop(); return; } if (!this.open) return; this.t += dt;
    for (const p of this.pads) { p.sq = damp(p.sq, 0, 5, dt); p.top.position.y = 0.17 - p.sq * 0.1; if (!a) continue; if (p.rest > 0) { p.rest -= dt; if (p.rest <= 0) { p.ring.material = this.hot; p.beam.visible = true; g.audio.tone(520, 700, 0.12, 'sine', 0.04); } } else if (P.mode !== 'foot' && P.speedH > 1.5 && Math.hypot(P.pos.x - p.p.x, P.pos.z - p.p.z) < 1.9 && Math.abs(P.pos.y - p.p.y) < 1.1) this.puff(p); }
    if (!a) return; if (g.dlg || g.talking) return; if (g.runs?.active || g.sessions?.active) { this.stop(); return; }
    a.t -= dt; const hold = P.state === 'grind' || P.state === 'manual' || P.state === 'wallride' || P.state === 'lip'; if (!hold) a.heat = Math.max(0, a.heat - dt * (2.2 + a.heat * a.heat * 0.00078) * this.slow /* the hotter she is, the harder she is to keep there */);
    const was = a.on; a.on = a.heat >= (was ? SING - 6 : SING); if (a.on) { a.sing += dt; if (Math.random() < dt * 14) { const x = OX + (Math.random() - 0.5) * 90; g.fx.spawn(V3(x, -1, -26.5 + (Math.random() - 0.5) * 5), V3(0, 7 + Math.random() * 7, 0), Math.random() < 0.5 ? 0xffb040 : 0xff6a30, 1.2, 1.2, 6, 0.5, 1); } }
    if (a.on !== was) { g.audio.film?.(a.on ? 'furnace' : null); if (a.on) { g.townsfolk.onBank?.(6000); g.fx.addShake(0.12); this.whistle(); } } if (a.t <= 0 && !(g.combo.active && a.t > -4)) { if (g.combo.active) g.combo.bank(); this.finish(); return; } this.hud();
  }
}
