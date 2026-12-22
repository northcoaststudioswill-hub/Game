// REP: how much of the city knows his name. One number, worked out fresh from everything he's done (so it's never wrong,
// and old saves have it already), and five ranks: Nobody, Local, Regular, Somebody, Legend. Act One opens on "odd jobs
// for a city that never noticed you"; this is the city noticing.
//   Local:    posters go up asking WHO IS THIS KID?, and passers-by start using his name
//   Regular:  a mural on the Lockup, OUR KID, and a tenth off at every counter in the Galleria
//   Somebody: a fan club in home-made ears who trot after him and want things signed; the blimp says hello; and
//             Marquee will put a Somebody in the Concrete Crown whether or not they've beaten three rivals
//   Legend:   a parade balloon over the plaza, and fireworks after dark
// Each rank also gives him something to wear that can't be bought. Looks only: rank never changes how he skates.
import THREE from './three.js';
import { GOALS } from './goals.js';
import { GAPS } from './gaps.js';
import { signTexture } from './textures.js';
import { toon, outline } from './materials.js';
import { kit } from './folkparts.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
export const RANKS = [
  { name: 'NOBODY', at: 0 },
  { name: 'LOCAL', at: 80, perk: 'Posters go up, and people use your name', gift: ['shoe', 'locals', 'Locals Only shoes'], lines: [['Kip', 'Somebody just said my name. And I don\'t even owe them money.', { pose: 'shrug' }], ['Moxie', '*boing!*', { t: 1.2, sfx: 'boing' }]] },
  { name: 'REGULAR', at: 350, perk: 'A mural, and a tenth off in the Galleria', gift: ['trail', 'chalk', 'Chalk Dust trail'], lines: [['Kip', '"Our kid."', { t: 2.2, pose: 'read' }], ['Kip', '...Whose kid?', { t: 2, pose: 'shrug' }], ['Moxie', '*boing.*', { t: 1.2, sfx: 'boing' }]] },
  { name: 'SOMEBODY', at: 700, perk: 'A fan club, and the Concrete Crown opens to you', gift: ['hat', 'fanears', 'Fan-Made Ears'], lines: [['Pip', 'IT\'S HIM. IT\'S ACTUALLY HIM. Be cool. Everybody be COOL.', { near: true }], ['Kip', 'Are those... my ears?', { pose: 'wary' }], ['Pip', 'We made them from a sofa!', { near: true }]] },
  { name: 'LEGEND', at: 1500, perk: 'The whole city turns out', gift: ['moxie', 'legend', 'Legend paint'], lines: [['Kip', 'That\'s you. That\'s you, but BIG.', { pose: 'point' }], ['Moxie', '*vmmmmmMMMM!*', { t: 1.8, sfx: 'boing' }], ['Kip', 'A city that never noticed us. Look at it.', { t: 3, pose: 'say' }]] },
];
// what to look at when the rank arrives: camera from, to, and what it's pointed at
const SHOTS = [null, [V3(-52.4, 1.9, -5.4), V3(-54.6, 1.8, -6.7), V3(-58, 1.85, -7.6)], [V3(-6.6, 1.8, 15.4), V3(-9.6, 2.6, 18.2), V3(-18, 3.2, 19)], [V3(-10.6, 1.5, 19.6), V3(-12.2, 1.3, 18.8), V3(-15, 0.95, 16.2)], [V3(9, 1.5, 25), V3(5, 2.2, 21), V3(-1, 13.5, 2)]];
const FANS = [['Pip', -15.8, 16.6, 'left shoe'], ['Dash', -14.4, 17.3, 'lunchbox'], ['Mimi', -13.6, 15.9, 'plaster cast'], ['Bo', -15.2, 15.1, 'other lunchbox']];
export const REP_LINES = [[], ['That\'s him. Kip. With the ball.', 'You\'re the kid off the poster!', 'Kip, isn\'t it? Thought so.', 'My cousin says he saw you fall off a roof. On purpose.'], ['There he is! Our Kip!', 'Seen the mural? They got your nose right.', 'The usual, Kip? ...I don\'t sell anything. I just like saying it.', 'I told my mum I know you. Do I know you?'], ['KIP! KIP! ...He looked at me.', 'My kid sleeps in cardboard ears because of you.', 'You\'re on the BLIMP. I can\'t get my cat on the blimp.', 'I was here before he was famous. Tuesday.'], ['Legend. Walking about. Like a person.', 'We named the baby Kip. She\'s furious.', 'They should put up a statue. Oh. They put up a balloon.', 'Nobody\'s kid, they used to say. Listen to them now.']];

const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// his face, flat, the way somebody with six tins of paint would do it. s: head radius
function drawKip(x, cx, cy, s, tilt = 0) {
  const E = (a, b, rx, ry, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a * s, b * s, rx * s, ry * s, r, 0, 7); x.fill(); }, I = '#1a1220', P = '#6b4b9f', C = '#f3dfb8'; x.save(); x.translate(cx, cy); x.rotate(tilt);
  for (const q of [-1, 1]) { x.fillStyle = I; x.beginPath(); x.moveTo(q * 0.28 * s, -0.7 * s); x.quadraticCurveTo(q * 0.75 * s, -1.7 * s, q * 1.5 * s, -2.12 * s); x.quadraticCurveTo(q * 1.42 * s, -1.0 * s, q * 0.93 * s, -0.32 * s); x.fill(); x.fillStyle = '#ff7a96'; x.beginPath(); x.moveTo(q * 0.42 * s, -0.76 * s); x.quadraticCurveTo(q * 0.82 * s, -1.56 * s, q * 1.38 * s, -1.92 * s); x.quadraticCurveTo(q * 1.28 * s, -1.0 * s, q * 0.86 * s, -0.46 * s); x.fill(); }
  E(0, 0, 1.12, 1.04, I); E(0, 0, 1.04, 0.96, P); E(0, 0.4, 0.68, 0.47, C); E(0, 0.23, 0.2, 0.15, I); E(0, 0.22, 0.17, 0.125, '#ff6f91'); for (const q of [-1, 1]) { E(q * 0.4, -0.14, 0.29, 0.35, I); E(q * 0.4, -0.14, 0.245, 0.3, '#fffaf0'); E(q * 0.34, -0.1, 0.12, 0.16, I); E(q * 0.31, -0.15, 0.045, 0.05, '#fff'); }
  x.lineWidth = 0.075 * s; x.strokeStyle = I; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0.36 * s, 0.34 * s, 0.25, PI - 0.25); x.stroke(); x.fillStyle = '#fffaf0'; x.fillRect(-0.07 * s, 0.67 * s, 0.14 * s, 0.13 * s); x.lineWidth = 0.1 * s; x.beginPath(); x.arc(0, 0, 0.99 * s, PI + 0.45, -0.45); x.stroke(); for (const q of [-1, 1]) { E(q * 0.32, -0.7, 0.25, 0.19, I); E(q * 0.32, -0.7, 0.185, 0.13, '#3ad1d1'); } x.restore();
}
function drawMoxie(x, cx, cy, s) { const D = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx + a * s, cy + b * s, r * s, 0, 7); x.fill(); }; D(0, 0, 1.06, '#1a1220'); D(0, 0, 0.97, '#35d6e8'); x.save(); x.beginPath(); x.arc(cx, cy, 0.97 * s, 0, 7); x.clip(); x.fillStyle = '#1a8fa8'; x.fillRect(cx - s, cy + 0.42 * s, 2 * s, s); x.restore(); for (const q of [-1, 1]) { D(q * 0.34, -0.1, 0.3, '#1a1220'); D(q * 0.34, -0.1, 0.25, '#fffaf0'); D(q * 0.28, -0.06, 0.12, '#1a1220'); } x.lineWidth = 0.09 * s; x.strokeStyle = '#1a1220'; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy + 0.22 * s, 0.36 * s, 0.4, PI - 0.4); x.stroke(); }
const big = (x, s, cx, cy, size, fill, w = 0) => { x.font = `900 ${size}px 'Bungee', 'Arial Black', Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (w) { x.lineWidth = w; x.strokeStyle = '#1a1220'; x.lineJoin = 'round'; x.strokeText(s, cx, cy); } x.fillStyle = fill; x.fillText(s, cx, cy); };

export class Rep {
  constructor(game) {
    this.g = game; this.s = { rank: 0, signed: {} }; this.t = 0; this.calmT = 0; this.shown = null; this.hold = false; this.boom = 6; this.dress(); this.fans = game.townsfolk.people.filter((p) => p.fan !== undefined);
    const pop = this.pop = document.createElement('div'); pop.id = 'repPop'; (document.getElementById('hud') || document.body).appendChild(pop); this.refresh();
  }
  // every activity in the game, and what it's worth. [what, points now, points in all]
  table() {
    const g = this.g, M = g.missions.s, a = ['', 'gilded', 'crown', 'chase', 'reveal', 'rally', 'gate', 'works', 'clanky', 'done'].indexOf(g.act3?.s.step || ''), st = (M.moe === 'done') + (M.tower === 'done') + (M.galleria === 'done') + !!g.lux.s.got + !!g.boss.s.beaten + Math.max(0, a) * 5 / 9, c = g.entities.counts(), medals = (o) => Object.values(o || {}).reduce((n, q) => n + (q.medal ?? -1) + 1, 0);
    return [['Story', st * 70, 700], ['Night Shift', g.shift.golds * 15, 45], ['Rivals', g.sessions.cleared * 20 + (g.skate.s.wins ? 20 : 0) + (M.cal === 'done' ? 15 : 0), g.sessions.list.length * 20 + 35], ['Concrete Crown', g.crown.s.wins ? 60 : 0, 60], ['City goals', g.goals.count * 6, GOALS.length * 6], ['Gaps', g.gaps.count * 2, GAPS.length * 2], ['Secret tapes', c.tapes * 10, c.tapesTotal * 10], ['Two-Minute Runs', medals(g.runs.s) * 8 + g.runs.spotGoals * 5, Object.keys(g.runs.s).length * 24 + g.runs.spotGoalTotal * 5], ['Deliveries', medals(g.deliveries.s.jobs) * 4, g.deliveries.total * 12],
      ['Exploring', g.places.found * 2 + g.spots.found * 5 + g.lore.found * 2, g.places.total * 2 + g.spots.total * 5 + g.lore.total * 2], ['Letters, photos and tags', g.letters.found * 12 + g.photos.found * 12 + g.tags.found * 4, g.letters.total * 12 + g.photos.total * 12 + g.tags.total * 4], ['Friends', g.locals.met * 4 + g.pets.found * 2 + Object.keys(this.s.signed).length * 5, g.locals.total * 4 + g.pets.total * 2 + FANS.length * 5], ['Building', g.diy.poured * 12, g.diy.total * 12], ['The Galleria', g.mall.count * 12 + (g.arcade.s.won ? 15 : 0), g.mall.total * 12 + 15], ['Coins', c.bolts * 0.15, c.boltsTotal * 0.15]];
  }
  get points() { return Math.round(this.table().reduce((n, q) => n + q[1], 0)); }
  get max() { return Math.round(this.table().reduce((n, q) => n + q[2], 0)); }
  rankOf(p) { let r = 0; for (let i = 1; i < RANKS.length; i++) if (p >= RANKS[i].at) r = i; return r; }
  get rank() { return this.s.rank; }
  get name() { return RANKS[this.s.rank].name; }
  get off() { return this.s.rank >= 2 ? 0.9 : 1; }
  price(n) { return Math.ceil(n * this.off); }
  serialize() { return { rank: this.s.rank, signed: { ...this.s.signed } }; }
  // a save from before Rep existed starts one rank under what it's earned, so he gets to see the last one arrive
  load(s) { this.s = { rank: s?.rank ?? 0, signed: { ...(s?.signed || {}) } }; if (!s) { const r = this.rankOf(this.points); this.s.rank = Math.max(0, r - 1); for (let i = 1; i <= this.s.rank; i++) this.gift(i); } this.shown = null; this.calmT = 0; this.refresh(); }
  gift(i) { const [k, id] = RANKS[i].gift; this.g.wardrobe.give(k, id); }

  // ---------------------------------------------------------------- what the city does about it
  dress() {
    const S = this.g.scene, lam = (map) => new THREE.MeshLambertMaterial({ map, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), quad = (w, h, mat, x, y, z, yaw, r = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x + Math.sin(yaw) * 0.035, y, z + Math.cos(yaw) * 0.035); m.rotation.set(0, yaw, r, 'YXZ'); return m; };
    // 1: posters
    const pt = cv(320, 440, (x) => { x.fillStyle = '#fff3dc'; x.fillRect(0, 0, 320, 440); x.fillStyle = '#ff4fa3'; x.fillRect(0, 0, 320, 78); x.fillRect(0, 384, 320, 56); big(x, 'WHO IS', 160, 42, 50, '#fffaf0'); drawKip(x, 160, 258, 66); x.fillStyle = '#fffaf0'; big(x, 'THIS KID?', 160, 413, 38, '#fffaf0'); }), pm = lam(pt), G1 = new THREE.Group(); for (const [x, y, z, yaw, r, s] of [[-58, 1.85, -7.6, PI / 2, 0.03, 1.25], [-26, 1.75, 12, PI, -0.04, 1.1], [-23.5, 1.75, 12, PI, 0.05, 1.1], [-34, 1.7, 14.4, -PI / 2, 0.02, 1.1], [-86.6, 1.7, 28, 0, -0.03, 1.2], [-92.2, 1.7, -28, PI, 0.03, 1.2], [-100, 1.7, 4.6, -PI / 2, -0.04, 1.25]]) G1.add(quad(0.92 * s, 1.26 * s, pm, x, y, z, yaw, r));
    // 2: the mural on the Lockup's plaza side
    const mu = cv(1408, 640, (x, w, h) => { x.fillStyle = '#ffb43a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const a = -PI / 2 + (i - 13) * 0.13; x.fillStyle = i % 2 ? '#ff8a3a' : '#ffc95a'; x.beginPath(); x.moveTo(430, h + 90); x.lineTo(430 + Math.cos(a) * 1700, h + 90 + Math.sin(a) * 1700); x.lineTo(430 + Math.cos(a + 0.13) * 1700, h + 90 + Math.sin(a + 0.13) * 1700); x.fill(); }
      x.fillStyle = '#1a1220'; x.beginPath(); x.moveTo(210, h); x.quadraticCurveTo(240, 480, 430, 470); x.quadraticCurveTo(620, 480, 650, h); x.fill(); x.fillStyle = '#f29d2a'; x.beginPath(); x.moveTo(226, h); x.quadraticCurveTo(256, 496, 430, 486); x.quadraticCurveTo(604, 496, 634, h); x.fill(); drawKip(x, 430, 372, 132, -0.05); drawMoxie(x, 700, 500, 92); big(x, 'OUR', 1050, 190, 220, '#fffaf0', 34); big(x, 'KID', 1050, 430, 250, '#ff4fa3', 38);
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < h; y += 20) { x.fillRect(0, y, w, 2); for (let q = (y / 20 % 2) * 24; q < w; q += 48) x.fillRect(q, y, 2, 20); } x.globalCompositeOperation = 'source-over'; }); const G2 = new THREE.Group(); G2.add(quad(11.4, 5.18, new THREE.MeshLambertMaterial({ map: mu, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), -18, 3.0, 19, PI / 2));
    // 4: a parade balloon: Moxie, nine metres across, on four ropes over the fountain
    const G4 = this.balloon = new THREE.Group(), bt = cv(1024, 512, (x, w, h) => { x.fillStyle = '#35d6e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a9fb8'; x.fillRect(0, h * 0.6, w, h * 0.4); for (const c of [256, 768]) { x.lineWidth = 17; x.lineCap = 'round'; x.strokeStyle = '#1a1220'; x.beginPath(); x.moveTo(c - 92, h * 0.6); x.quadraticCurveTo(c, h * 0.82, c + 92, h * 0.6); x.stroke(); x.fillStyle = '#ff8ab0'; for (const q of [-1, 1]) { x.beginPath(); x.ellipse(c + q * 132, h * 0.57, 24, 17, 0, 0, 7); x.fill(); } } for (const c of [256, 768]) for (const q of [-1, 1]) { for (const [r, f] of [[62, '#1a1220'], [54, '#fffaf0'], [26, '#1a1220']]) { x.fillStyle = f; x.beginPath(); x.ellipse(c + q * 74 - (r === 26 ? q * 10 : 0), h * 0.4, r * 0.86, r * 1.12, 0, 0, 7); x.fill(); } } });
    const bm = new THREE.Mesh(new THREE.SphereGeometry(4.6, 28, 18), new THREE.MeshLambertMaterial({ map: bt })); bm.add(new THREE.Mesh(bm.geometry, outline(0.09))); G4.add(bm); const seam = new THREE.Mesh(kit([[0, [new THREE.ConeGeometry(0.5, 0.8, 10).translate(0, -4.8, 0), 0x1a9fb8]]]), toon(0xffffff, { cache: false, vc: true })); G4.add(seam); G4.position.set(0, 16.5, 4); this.ropes = [[-6.4, -2.4], [6.4, -2.4], [6.4, 10.4], [-6.4, 10.4]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5).translate(0, 0.5, 0), toon(0xfff3dc)); m.userData.at = V3(x, 0.55, z); return m; }); this.ropeG = new THREE.Group(); this.ropeG.add(...this.ropes);
    this.stages = [null, [G1], [G2], [], [G4, this.ropeG]]; for (const l of this.stages) if (l) for (const o of l) { o.visible = false; S.add(o); }
  }
  refresh() { const r = this.s.rank; this.stages.forEach((l, i) => l?.forEach((o) => { o.visible = r >= i; })); this.g.skylife?.greet?.(r >= 3); }

  // ---------------------------------------------------------------- the moment it happens
  get calm() { const g = this.g; return !!g.mall?.calm && !this.hold && (g.districts?.current.id || 'city') === 'city' && !g.prompts.length && !g.firstday?.on && !g.playground?.building && !g.act3?.busy && g.player.speedH < 7 && g.player.pos.x > -140 && g.player.pos.y < 30 && !(g.boss?.active); }
  rankUp(i) {
    const g = this.g, S = g.scenes, P = g.player, R = RANKS[i], sh = SHOTS[i], home = P.pos.clone(), yaw = P.yaw, f = V3(Math.sin(yaw), 0, Math.cos(yaw)), sd = V3(f.z, 0, -f.x); S.stage(home, yaw, home.clone().addScaledVector(sd, 1.25)); let on = 0; const pip = this.fans[0], lines = [['~', '', { t: 3.6 }], ...R.lines];
    g.cine.play({ id: 'rep_' + i, cast: this.fans, lines, camera: (dt, k, t) => {
      if (g.cine.scene) g.cine.scene.cast = k ? [pip] : this.fans; S.park(k > 0 && lines[k][0] === 'Moxie' ? Math.abs(Math.sin(t * 8)) * 0.4 : 0); if (k === 0) { if (!on) { on = 1; this.s.rank = i; this.refresh(); g.audio.bigCollect(); g.cine.title(R.name, R.perk, 'who'); } if (i === 3) this.fans.forEach((p) => { p.cheer = 0.3; }); g.cine.glide([sh[0], sh[2], sh[1], sh[2]], t, 3.5); if (i === 4 && (this._fw = (this._fw || 0) - dt) <= 0) { this._fw = 0.4; this.firework(); } }
      else if (lines[k][0] === 'Pip' && pip) { pip.say = t < 2.2 ? 0.2 : 0; g.cine.frame(V3(pip.x, 0.98, pip.z), sh[0].clone().sub(sh[2]).setY(0).normalize(), 1.9, 0.02, t); } else if (lines[k][0] === 'Moxie') g.cine.frame(S.mox.clone(), f, 1.7, 0.1, t); else g.cine.frame(S.head(), f.clone().addScaledVector(sd, 0.3).normalize(), 2.0, 0.05, t);
    }, onDone: () => { this.s.rank = i; this.refresh(); this.gift(i); S.end(); g.hud.toast(`You're a ${R.name}: ${R.perk}`, 'good'); g.hud.toast(`New: ${R.gift[2]} (Pause → Style)`, 'good'); g.save(); } });
  }
  firework() { const g = this.g, at = V3((Math.random() - 0.5) * 50, 26 + Math.random() * 14, -10 - Math.random() * 36), c = [0xff4fa3, 0x3ff2d6, 0xffd23f, 0x9a8aff, 0xff8a3a][Math.floor(Math.random() * 5)], n = g.low ? 26 : 54; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = Math.acos(2 * ((i * 0.618) % 1) - 1), v = 9 + (i % 3); g.fx.spawn(at.clone(), V3(Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v), i % 5 ? c : 0xffffff, 1.6, 6, -3.2, 1.1, 1); } const d = g.camera.position.distanceTo(at), k = Math.max(0.1, 1 - d / 130); g.audio.noise(0.7, 170, 0.16 * k, 'lowpass', d / 340); g.audio.noise(0.9, 3200, 0.03 * k, 'highpass', 0.25 + d / 340); }

  // ---------------------------------------------------------------- every step
  update(dt) {
    const g = this.g, P = g.player; this.t += dt; if ((this.look = (this.look || 0) - dt) <= 0) { this.look = 0.5; const p = this.points; if (this.shown !== null && p > this.shown && g.state === 'play' && !g.cine?.on) this.gain(p - this.shown); this.shown = p; this.next = this.rankOf(p); }
    if (this.next > this.s.rank) { this.calmT = this.calm ? this.calmT + dt : 0; if (this.calmT > 2) { this.calmT = 0; this.rankUp(this.s.rank + 1); } }
    if (this.popT > 0 && (this.popT -= dt) <= 0) { this.pop.classList.remove('on'); this.popN = 0; }
    if (this.s.rank >= 4 && Math.abs(g.camera.position.x) < 170) { const B = this.balloon; B.position.set(Math.sin(this.t * 0.4) * 0.8, 16.5 + Math.sin(this.t * 0.7) * 0.35, 4 + Math.cos(this.t * 0.33) * 0.7); B.rotation.set(0, Math.sin(this.t * 0.23) * 0.5, Math.sin(this.t * 0.5) * 0.05); for (const r of this.ropes) { const a = r.userData.at, b = B.position.clone().add(V3(a.x * 0.42, -3.7, (a.z - 4) * 0.42)), d = b.sub(a), L = d.length(); r.position.copy(a); r.scale.y = L; r.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); } if (g.tod?.mode === 'night' && !g.cine?.on && !g.player.indoor && (g.districts?.current.id || 'city') === 'city' && (this.boom -= dt) <= 0) { if (!(this.volley > 0)) this.volley = 6; this.volley--; this.boom = this.volley > 0 ? 0.35 + Math.random() * 0.7 : 38 + Math.random() * 25; this.firework(); } }
    if (this.s.rank >= 3) this.fanClub(dt, P);
  }
  gain(n) { this.popN = (this.popN || 0) + n; this.pop.textContent = `+${this.popN} REP`; this.pop.classList.add('on'); this.popT = 2.2; }
  fanClub(dt, P) {
    const g = this.g, kp = P.pos, busy = g.cine?.on || g.dlg || g.talking; let ask = null, ad = 1.7;
    this.fans.forEach((p, i) => {
      if (p.hid) return; const [name, hx, hz] = FANS[i], near = Math.hypot(kp.x - hx, kp.z - hz) < 32 && Math.abs(kp.y - p.y) < 1.5, a = this.t * 0.25 + i * PI / 2, tx = near ? kp.x + Math.sin(a) * 2.6 : hx, tz = near ? kp.z + Math.cos(a) * 2.6 : hz, dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), v = busy ? 0 : Math.min(4.2, Math.max(0, d - 0.5) * 2.4); p.sp = (p.sp || 0) + (v - (p.sp || 0)) * Math.min(1, dt * 6);
      if (p.sp > 0.25 && d > 0.05) { const ux = dx / d, uz = dz / d, wall = g.world.raycast?.(V3(p.x, p.y + 0.5, p.z), V3(ux, 0, uz), 0.8) ?? 9; if (wall > 0.6) { const nx = p.x + ux * p.sp * dt, nz = p.z + uz * p.sp * dt, y = g.townsfolk.groundAt(nx, nz, p.y + 0.7); if (Math.abs(y - p.y) < 0.55) { p.x = nx; p.z = nz; p.y += (y - p.y) * Math.min(1, dt * 12); } } p.act = 'walk'; p.go = 'jog'; p.ph += p.sp * dt * 4.6 / p.h; p.yaw += Math.atan2(Math.sin(Math.atan2(ux, uz) - p.yaw), Math.cos(Math.atan2(ux, uz) - p.yaw)) * Math.min(1, dt * 8); } else { p.act = near ? (i % 2 ? 'clap' : 'dance') : 'fidget'; if (near) { const w = Math.atan2(kp.x - p.x, kp.z - p.z); p.yaw += Math.atan2(Math.sin(w - p.yaw), Math.cos(w - p.yaw)) * Math.min(1, dt * 6); } }
      const k = Math.hypot(kp.x - p.x, kp.z - p.z); if (!busy && !this.s.signed[name] && k < ad && P.mode === 'foot' && P.state === 'ground' && P.speedH < 3.5 && !P.locked && Math.abs(kp.y - p.y) < 1) { ask = i; ad = k; }
    });
    if (this.sign) { this.sign.t -= dt; if (this.sign.t <= 0 || busy) { const n = this.sign.i, [name, , , thing] = FANS[n]; this.sign = null; P.locked = false; P.petClip = null; this.s.signed[name] = 1; const left = FANS.length - Object.keys(this.s.signed).length; g.hud.toast(`Signed ${name}'s ${thing}${left ? '' : '. That\'s all of them!'}`, 'good'); if (!left) g.addBolts?.(40, kp.clone()); this.fans[n].cheer = 2.4; g.chatter?.say(this.fans[n], ['I\'m NEVER washing this shoe!', 'It says KIP! It says KIP on my LUNCHBOX!', 'Worth breaking it for!', 'BEST. LUNCHBOX. EVER.'][n], 0, 1.7); g.save(); } }
    else if (ask !== null && !g.prompts.length) g.prompt(true, `Sign ${FANS[ask][0]}'s ${FANS[ask][3]}`, () => { P.vel.set(0, 0, 0); P.locked = true; P.petClip = 'read'; const q = this.fans[ask]; P.yaw = Math.atan2(q.x - kp.x, q.z - kp.z); this.sign = { i: ask, t: 1.3 }; for (let i = 0; i < 4; i++) g.audio.noise(0.07, 2600 + i * 300, 0.05, 'highpass', 0.2 + i * 0.22); });
  }
  // Pause → Style & Records
  render() {
    const el = document.getElementById('repBox'); if (!el) return; const p = this.points, r = this.rankOf(p), n = RANKS[r + 1], a = RANKS[r].at, k = n ? (p - a) / (n.at - a) : 1; el.innerHTML = `<header><b>${RANKS[r].name}</b><span>${p.toLocaleString()} REP</span></header><div class="bar"><i style="width:${(k * 100).toFixed(1)}%"></i></div><p>${n ? `<b>${n.at - p}</b> more to <b>${n.name}</b>: ${n.perk[0].toLowerCase() + n.perk.slice(1)}` : 'Everybody knows your name'}</p><ul>${this.table().map(([w, v, m]) => `<li class="${v >= m - 0.01 ? 'full' : ''}"><span>${w}</span><i><u style="width:${(v / m * 100).toFixed(0)}%"></u></i></li>`).join('')}</ul>`;
  }
}
const UP = V3(0, 1, 0);
export const FAN_SPOTS = FANS.map(([, x, z], i) => [x, z, 2.4 + i * 0.5, 'fidget', { need: 'rep3', fan: i, kid: 1, area: 'plaza', hat: 32, top: 0, bottom: 0, strap: 0, eyes: 0, sp: [2, 1, 6, 3][i] }]);
