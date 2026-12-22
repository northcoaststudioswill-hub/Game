// The bandstand at the community park (north of the tennis court).
//  • Bandstand evenings: every Fireday and Sunday from 6 to 9 pm the Harbour Players strike up. Residents wander
//    over to listen and dance. Dance near them (emote › Dance) to make friends, request a song (◈5) for the
//    crowd, or join the band on stage for a rhythm tune with the whole park listening.
//  • The Valley Pet Show: every Starday, 10 am to 4 pm. Enter a companion and they strut the stage. A judge scores
//    tricks, grooming & style, your bond and agility against three local favourites. Ribbons and prizes.
import * as THREE from 'three';
import { createCharacter, holdProp } from '../gen/character.js';
import { Animator } from '../anim/animator.js';
import { createPet, petLook } from '../gen/pet.js';
import { travellerLook } from './travellers.js';
import { NPCS } from '../data/npcs.js';
import { TRICKS, bondLevel } from '../data/pets.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, cone, torus, lathe, bakeStatic } from '../gen/geo.js';
import { clamp, rng, pick, fmtMoney } from '../core/util.js';

export const WEEKDAYS = ['Moonday', 'Tideday', 'Windsday', 'Thornday', 'Fireday', 'Starday', 'Sunday'];
export const weekday = (day) => ((day - 1) % 7 + 7) % 7;
export const BX = 68, BZ = 46.5, R0 = 3.2, STAGE = 0.62;
const SONGS = [
  ['The Harbour Reel', 0.2, [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 11, 9, 7, 4, 5, 9, 12, 9, 7, 4, 2, 0]],
  ['Lantern Waltz', 0.3, [7, 4, 4, 5, 2, 2, 0, 2, 4, 7, 7, 7, 9, 5, 5, 7, 4, 4, 2, 4, 5, 4, 2, 0]],
  ['Mossback Shuffle', 0.24, [0, 0, 3, 5, 7, 5, 3, 0, 10, 7, 5, 3, 5, 3, 0, -2, 0, 3, 5, 7, 10, 7, 5, 3]],
];
const RIVALS = [['Bun', 'dog', 'corgi', 301, 'Bettina'], ['Sir Whiskers', 'cat', 'tuxedo', 302, 'the Mayor'], ['Sprocket', 'dog', 'beagle', 303, 'Kit']];

export class Bandstand {
  constructor(game) {
    this.game = game; this.t = 0; this.concert = null; this.show = null; this.noteT = 0;
    const W = game.world, y = this.y = W.height(BX, BZ), col = W.col;
    const root = group(game.scene, { p: [BX, y, BZ], name: 'bandstand' });
    part(root, cyl(R0 + 0.3, R0 + 0.45, 0.3, 8), M('stone', 'stone'), { p: [0, 0.15, 0] });
    part(root, cyl(R0, R0, STAGE - 0.3, 8), M('wood', 'honey'), { p: [0, 0.3 + (STAGE - 0.3) / 2, 0] });
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8, x = Math.sin(a) * (R0 - 0.2), z = Math.cos(a) * (R0 - 0.2);
      part(root, cyl(0.08, 0.1, 3.2, 10), M('enamel', 'cream'), { p: [x, STAGE + 1.6, z] });
      for (const yy of [0.12, 3.02]) part(root, torus(0.1, 0.03, 6, 14), M('brass'), { p: [x, STAGE + yy, z], r: [Math.PI / 2, 0, 0], cast: false });
      const m = a + Math.PI / 8, len = 2 * (R0 - 0.2) * Math.sin(Math.PI / 8), bx = Math.sin(m) * (R0 - 0.2) * 0.924, bz = Math.cos(m) * (R0 - 0.2) * 0.924, tx = Math.cos(m), tz = -Math.sin(m);
      if (i !== 7 && i !== 0) { // a turned balustrade between the posts
        part(root, roundedBox(0.1, 0.07, len - 0.1, 0.025), M('enamel', 'teal'), { p: [bx, STAGE + 0.74, bz], r: [0, m + Math.PI / 2, 0] }); part(root, roundedBox(0.07, 0.05, len - 0.1, 0.02), M('enamel', 'teal'), { p: [bx, STAGE + 0.12, bz], r: [0, m + Math.PI / 2, 0] });
        for (let k = -3; k <= 3; k++) part(root, lathe([[0.022, 0], [0.022, 0.1], [0.045, 0.22], [0.02, 0.36], [0.03, 0.5], [0.022, 0.58]], 10, 'baluster'), M('enamel', 'cream'), { p: [bx + tx * k * 0.28, STAGE + 0.14, bz + tz * k * 0.28] });
      }
      // scalloped valance under the eaves
      { const L = 2 * (R0 + 0.48) * Math.sin(Math.PI / 8), ex = Math.sin(m) * (R0 + 0.48) * 0.924, ez = Math.cos(m) * (R0 + 0.48) * 0.924; for (let k = 0; k < 8; k++) { const u = (k - 3.5) / 8 * L; part(root, cyl(L / 16, L / 16, 0.03, 16), M('ceramic', k % 2 ? 'cream' : 'teal'), { p: [ex + tx * u, STAGE + 3.06, ez + tz * u], r: [Math.PI / 2, 0, -m], cast: false }).rotation.order = 'YXZ'; const mm = root.children[root.children.length - 1]; mm.rotation.set(Math.PI / 2, m, 0, 'YXZ'); } }
    }
    part(root, lathe([[R0 + 0.6, 0], [R0 * 0.75, 0.6], [R0 * 0.35, 1.5], [0.12, 2.0], [0.001, 2.05]], 8, 'bandroof'), M('roof', 'coral'), { p: [0, STAGE + 3.15, 0] });
    part(root, torus(R0 + 0.5, 0.07, 6, 8), M('brass'), { p: [0, STAGE + 3.15, 0], r: [Math.PI / 2, 0, Math.PI / 8] });
    part(root, sphere(0.2, 12, 10), M('brass'), { p: [0, STAGE + 5.3, 0] });
    const cols = ['coral', 'butter', 'teal', 'mint', 'rose', 'lilac'];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; part(root, sphere(0.16, 10, 8), glowM(cols[i % cols.length], 'bandlamp' + (i % cols.length)), { p: [Math.sin(a) * (R0 + 0.3), STAGE + 2.95, Math.cos(a) * (R0 + 0.3)], s: [1, 1.2, 1], cast: false }); }
    // steps on the south-west side, and the stage itself is a surface you can climb onto
    const sa = Math.PI * 1.25, sx = Math.sin(sa), sz = Math.cos(sa);
    for (let k = 0; k < 2; k++) part(root, roundedBox(1.6, 0.2, 0.5, 0.05), M('stone', 'stone'), { p: [sx * (R0 + 0.35 + k * 0.45), 0.1 + (1 - k) * 0.2, sz * (R0 + 0.35 + k * 0.45)], r: [0, sa, 0] });
    for (const mx of [-0.75, 0.75]) { const st = group(root, { p: [mx, STAGE, 0.05], r: [0, mx > 0 ? -0.35 : 0.35, 0] }); part(st, cyl(0.018, 0.02, 0.8, 8), M('brass'), { p: [0, 0.4, 0] }); part(st, cyl(0.12, 0.15, 0.025, 14), M('brass'), { p: [0, 0.012, 0] }); part(st, roundedBox(0.36, 0.26, 0.02, 0.01), M('wood', 'rust'), { p: [0, 0.88, 0], r: [0.5, 0, 0] }); part(st, roundedBox(0.28, 0.2, 0.01, 0.004), M('ceramic', 'cream'), { p: [0, 0.89, -0.014], r: [0.5, 0, 0], cast: false }); }
    bakeStatic(root);
    col.add({ type: 'circle', x: BX, z: BZ, r: R0, y0: y - 1, y1: y + STAGE, walkable: true });
    col.add({ type: 'circle', x: BX + sx * (R0 + 0.45), z: BZ + sz * (R0 + 0.45), r: 0.7, y0: y - 1, y1: y + 0.32, walkable: true });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; col.add({ type: 'circle', x: BX + Math.sin(a) * (R0 - 0.2), z: BZ + Math.cos(a) * (R0 - 0.2), r: 0.12, y0: y + STAGE - 0.1, y1: y + 4 }); }
    // the Harbour Players (and the show judge) – only on stage when something's on
    this.band = [[9001, 'fiddle', -1.2, -0.8], [9002, 'drum', 0, -1.6], [9003, 'horn', 1.2, -0.8]].map(([seed, inst, x, z]) => {
      const look = travellerLook(seed).look, ch = createCharacter({ ...look, outfit: 'formal', primaryColor: 'midnight', secondaryColor: 'cream', hat: 'beret', hatColor: 'coral', name: 'Player' });
      root.add(ch.root); ch.root.position.set(x, STAGE, z); ch.root.rotation.y = inst === 'drum' ? 0 : x > 0 ? -0.32 : 0.32; // facing the audience (they used to play to the hedge behind)
      ch.root.visible = false;
      const I = new THREE.Group();
      if (inst === 'fiddle') { // tucked under the chin, with a bow that crosses the strings
        for (const [yy, r] of [[-0.055, 0.082], [0.05, 0.066]]) part(I, sphere(r, 16, 10), M('wood', 'rust'), { p: [0, yy, 0], s: [1, 1, 0.34] }); part(I, sphere(0.055, 12, 8), M('wood', 'rust'), { s: [1, 1.2, 0.44] });
        part(I, roundedBox(0.026, 0.26, 0.016, 0.006), M('ink'), { p: [0, 0.18, 0.024] }); part(I, sphere(0.02, 10, 8), M('wood', 'rust'), { p: [0, 0.32, 0.02] }); part(I, roundedBox(0.05, 0.01, 0.022, 0.004, 1), M('wood', 'honey'), { p: [0, -0.02, 0.036] }); for (const k of [-1, 0, 1]) part(I, cyl(0.0016, 0.0016, 0.3, 4), M('brass'), { p: [k * 0.008, 0.13, 0.042], cast: false });
        const Y = new THREE.Vector3(0.6, -0.08, 0.8).normalize(), Z = new THREE.Vector3(0, 1, 0).addScaledVector(Y, -Y.y).normalize(), X = new THREE.Vector3().crossVectors(Y, Z), top = ch.dims.torsoL * 0.58;
        I.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); I.position.set(0.12, top * 0.96, 0.2); ch.J.chest.add(I);
        const B = this.bow = new THREE.Group(); part(B, cyl(0.007, 0.007, 0.56, 6), M('wood', 'honey'), { p: [0.2, 0.018, 0], r: [0, 0, Math.PI / 2] }); part(B, roundedBox(0.54, 0.004, 0.01, 0.001, 1), M('ceramic', 'cream'), { p: [0.2, 0, 0], cast: false }); part(B, roundedBox(0.04, 0.03, 0.014, 0.005, 1), M('ink'), { p: [-0.05, 0.008, 0] }); B.rotation.y = 0.64; B.userData.o = [0.0, top * 1.0 + 0.045, 0.42]; ch.J.chest.add(B); }
      else if (inst === 'horn') { part(I, lathe([[0.02, 0], [0.03, 0.2], [0.05, 0.3], [0.12, 0.42], [0.125, 0.43], [0.11, 0.42], [0.04, 0.3]], 22, 'hornbell2'), M('brass')); part(I, torus(0.06, 0.014, 6, 20), M('brass'), { p: [0, 0.16, -0.05], s: [0.7, 1.5, 1], r: [0, Math.PI / 2, 0] }); for (const k of [0, 1, 2]) part(I, cyl(0.012, 0.012, 0.07, 8), M('brass'), { p: [0, 0.13 + k * 0.035, 0.04], r: [Math.PI / 2, 0, 0] });
        const R = ch.dims.headR; I.position.set(0, R * 0.58, R * 0.93); I.rotation.x = Math.PI / 2 - 0.05; ch.J.head.add(I); }
      else { const dr = group(root, { p: [x, STAGE, z + 0.56] }); part(dr, cyl(0.27, 0.27, 0.36, 28), M('enamel', 'coral'), { p: [0, 0.53, 0] }); part(dr, cyl(0.262, 0.262, 0.012, 28), M('ceramic', 'cream'), { p: [0, 0.713, 0] });
        for (const yy of [0.36, 0.7]) part(dr, torus(0.275, 0.02, 8, 30), M('brass'), { p: [0, yy, 0], r: [Math.PI / 2, 0, 0] });
        for (let k = 0; k < 16; k++) { const q = k / 16 * Math.PI * 2; part(dr, cyl(0.006, 0.006, 0.36, 5), M('ceramic', 'cream'), { p: [Math.sin(q) * 0.277, 0.53, Math.cos(q) * 0.277], r: [0, q, (k % 2 ? 1 : -1) * 0.28], cast: false }).rotation.order = 'YXZ'; }
        for (let k = 0; k < 3; k++) { const q = k / 3 * Math.PI * 2; part(dr, cyl(0.014, 0.014, 0.4, 7), M('brass'), { p: [Math.sin(q) * 0.24, 0.18, Math.cos(q) * 0.24], r: [-0.2 * Math.cos(q), 0, 0.2 * Math.sin(q)] }); }
        bakeStatic(dr); for (const s of ['L', 'R']) { const st = new THREE.Group(); part(st, cyl(0.009, 0.012, 0.32, 7), M('wood', 'honey'), { p: [0, 0.11, 0] }); part(st, sphere(0.018, 10, 8), M('wood', 'honey'), { p: [0, 0.27, 0] }); st.rotation.set(Math.PI / 2 + 0.35, 0, 0); ch.J['grip' + s].add(st); }
        dr.visible = false; this.drum = dr; }
      return { ch, anim: new Animator(ch), inst };
    });
    const jl = travellerLook(9010).look; this.judge = { ch: createCharacter({ ...jl, outfit: 'formal', primaryColor: 'plum', secondaryColor: 'ivory', hat: 'tophat', hatColor: 'plum', accessory: ['glasses'], name: 'Judge Primrose' }) };
    this.judge.anim = new Animator(this.judge.ch); root.add(this.judge.ch.root); this.judge.ch.root.position.set(0, STAGE, -1.6); this.judge.ch.root.visible = false;
    this.root = root;
    const atSteps = { x: BX + sx * (R0 + 1.4), y, z: BZ + sz * (R0 + 1.4) };
    game.interactions.add({ id: 'bandstand', pos: atSteps, r: 3.2, prio: 0.45, label: (p) => this.label(p), act: (p) => this.menu(p) });
    game.interactions.add({ id: 'bandstand_hit', pos: () => (this.playing() ? this.gig.p.pos : null), r: 3, prio: 4, label: (p) => (this.playing() && this.gig.p === p ? 'Play ♪' : null), act: (p) => this.hit(p) });
  }
  get data() { const st = this.game.state, d = st.park || (st.park = {}); d.show = d.show || { entries: {}, wins: 0, ribbons: 0, best: 0 }; d.concerts = d.concerts || { danced: 0, requests: 0, gigs: 0 }; return d; }
  isConcertTime() { const g = this.game, w = weekday(g.state.day), h = g.state.hour; return (w === 4 || w === 6) && h >= 18 && h < 21 && !(g.weather && g.weather.now.rain > 0.6); }
  isShowTime() { const g = this.game, w = weekday(g.state.day), h = g.state.hour; return w === 5 && h >= 10 && h < 16; }
  label(p) {
    if (this.concert) return '🎶 Bandstand evening – request a song or join the band';
    if (this.show) { const q = this.petFor(p); return q ? `🎀 Pet Show – enter ${q.rec.name}` : '🎀 Valley Pet Show (bring a companion)'; }
    const w = weekday(this.game.state.day);
    return `Bandstand · ${w === 5 ? 'Pet Show today 10–4' : w === 4 || w === 6 ? 'concert tonight 6–9' : 'concerts Fireday & Sunday, Pet Show Starday'}`;
  }
  menu(p) {
    const g = this.game;
    if (this.show) { this.enter(p); return; }
    if (!this.concert) { g.toast(p, 'The Harbour Players play here every Fireday and Sunday evening, 6 to 9. Every Starday the Valley Pet Show takes the stage, 10 till 4.'); return; }
    const opts = SONGS.map(([n], i) => ({ label: `🎵 Request “${n}” · ${fmtMoney(5)}`, disabled: g.state.funds < 5 || this.concert.req, fn: () => { g.state.funds -= 5; this.concert.song = i; this.concert.i = 0; this.concert.req = true; this.data.concerts.requests++; g.dialogue.close(p); g.toast(null, `🎶 The band strikes up “${n}” – by request!`); for (const a of this.concert.crowd) { a.n.anim.play('celebrate', 1.2); for (const q of g.players) if (q) g.npcs.befriend(a.n.id, q.slot, 0.2); } } }));
    opts.push({ label: '🎻 Join the band on stage', disabled: this.playing(), hint: this.playing() ? 'Someone is on stage right now.' : 'Play a tune for the whole park. The better you play, the bigger the cheer.', fn: () => { g.dialogue.close(p); this.startGig(p); } });
    opts.push({ label: 'Just listen', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'The Harbour Players', sub: 'Bandstand evening', sel: 0, options: opts, text: 'Dance near the residents who came to listen (emote › Dance) – they love a dance partner.' };
  }
  // ------------------------------------------------------------ concerts
  startConcert() {
    const g = this.game, r = rng(g.state.day * 17 + 3);
    const crowd = g.npcs.list.map((n) => ({ n, danced: {} })); // whoever's come to listen (sim/gatherings.js)
    this.concert = { crowd, song: Math.floor(r() * SONGS.length), i: 0, req: false };
    for (const b of this.band) b.ch.root.visible = true; if (this.drum) this.drum.visible = true;
    g.toast(null, '🎶 The Harbour Players are tuning up at the park bandstand.', 'big');
  }
  endConcert() {
    const g = this.game, C = this.concert; if (!C) return; this.concert = null;
    if (g.gatherings) g.gatherings.clap(BX, BZ, 12, 3.5);
    for (const b of this.band) b.ch.root.visible = false; if (this.drum) this.drum.visible = false;
    if (this.gig) this.gig = null;
  }
  // a tune on stage: the Busk rhythm game, with a crowd
  startGig(p) {
    const g = this.game, B = g.park.busk, i = this.concert ? this.concert.song : 0;
    if (B.play && B.play.p !== p && g.players.includes(B.play.p)) { B.start(p, i % 3, { x: BX, z: BZ, mult: 2, gig: true }); return; } // says who's mid-tune
    p.teleport(BX, this.y + STAGE + 0.05, BZ + 0.6, 'world', Math.PI);
    if (B.start(p, i % 3, { x: BX, z: BZ, mult: 2, gig: true })) this.gig = { p };
  }
  hit(p) { this.game.park.busk.hit(p); }
  /** A gig is only live while its tune is actually playing. */
  playing() { const B = this.game.park && this.game.park.busk; return !!(this.gig && B && B.play && B.play.p === this.gig.p); }
  // ------------------------------------------------------------ pet show
  petFor(p) { return this.game.park.agility.petFor(p); }
  startShow() {
    const g = this.game, week = Math.floor((g.state.day - 1) / 7);
    this.show = { week, rivals: RIVALS.map(([name, kind, breed, seed, owner], i) => { const v = createPet(petLook(kind, seed, breed)); this.root.add(v.root); v.root.position.set(-1.8 + i * 1.8, STAGE, -1.9); v.root.rotation.y = 0; return { name, kind, owner, v, score: clamp(15 + i * 4.5 + week * 0.6 + rng(g.state.day * 7 + i)() * 3, 0, 36) }; }) };
    this.judge.ch.root.visible = true;
    g.toast(null, '🎀 The Valley Pet Show is on at the park bandstand until 4 pm. Bring a companion!', 'big');
  }
  endShow() {
    const S = this.show; if (!S) return; this.show = null;
    for (const r of S.rivals) r.v.root.parent && r.v.root.parent.remove(r.v.root);
    this.judge.ch.root.visible = false;
  }
  score(q) {
    const g = this.game, r = q.rec, day = g.state.day, P = g.pets;
    const tricks = Object.entries(r.tricks || {}); const tr = clamp(tricks.reduce((a, [, n]) => a + Math.min(n, 5) * 0.6, 0) + tricks.length * 0.8, 0, 10);
    const brushed = r.daily && r.daily.day === day && Object.keys(r.daily).some((k) => k.startsWith('brush'));
    const st = clamp((r.acc ? 3 : 0) + 1 + (brushed ? 3 : 0) + (r.cleanDay === day ? 3 : 0), 0, 10);
    const bond = clamp(P.level(r) * 2, 0, 10);
    const A = (g.state.park && g.state.park.agility) || { best: {} }, best = A.best[r.id], par = r.look.kind === 'cat' ? 12.5 : 10;
    const ag = best ? clamp(10 * (1.6 * par - best) / (0.9 * par), 0, 10) : 0;
    return { tr, st, bond, ag, brushed, clean: r.cleanDay === day, total: tr + st + bond + ag };
  }
  enter(p) {
    const g = this.game, S = this.show, q = this.petFor(p), D = this.data;
    if (!q) { g.toast(p, 'Bring a companion along to enter (talk to them and choose "Come along").'); return; }
    const key = q.rec.id + ':' + g.state.day; if (D.show.entries[key]) { g.toast(p, `${q.rec.name} has already been judged today. Come back next Starday!`); return; }
    if (S.run) { g.toast(p, 'Someone is on stage right now – just a moment.'); return; }
    D.show.entries[key] = true;
    const sc = this.score(q), whim = (Math.random() - 0.5) * 3, total = clamp(sc.total + whim, 0, 40);
    const field = [...S.rivals.map((r) => ({ name: r.name, owner: r.owner, score: r.score })), { name: q.rec.name, owner: p.name, score: total, me: true }].sort((a, b) => b.score - a.score);
    const place = field.findIndex((f) => f.me) + 1;
    S.run = { q, p, t: 0, sc, total, field, place };
    if (q.task && q.task.type === 'fetch') g.pets.endFetch(q);
    q.task = null; q.goal = null; q.settle = false; q.show = S.run;
    g.audio.sfx('chime'); g.toast(p, `🎀 ${q.rec.name} takes the stage!`);
  }
  /** While a pet is on stage (called from Pets.updatePet). */
  drivePet(q, dt) {
    const g = this.game, S = this.show, R = S && S.run; if (!R || R.q !== q) { q.show = null; return; }
    R.t += dt; const r = q.rec;
    let x = BX - 2.4 + Math.min(1, R.t / 1.5) * 2.4, z = BZ + 0.4, state = R.t < 1.5 ? 'walk' : 'sit', speed = R.t < 1.5 ? 1.6 : 0;
    if (R.t >= 1.5 && R.t < 4.5) { const known = Object.keys(r.tricks || {}).filter((k) => TRICKS[k] && (TRICKS[k].both || TRICKS[k].kind === r.look.kind)); const best = ['dance', 'roll', 'spin', 'paw', 'boop', 'beg', 'speak', 'sit'].find((k) => known.includes(k)); state = best ? TRICKS[best].state : (r.look.kind === 'cat' ? 'slowblink' : 'bow'); }
    if (R.t > 4.5 && !R.cheered) { R.cheered = true; if (g.gatherings) g.gatherings.clap(BX, BZ, 12, 2.6); g.audio.sfx('cheer', q.pos); if (g.toys && g.toys.cheerNpcs) g.toys.cheerNpcs(BX, BZ, 16); }
    q.pos.set(x, this.y + STAGE, z); q.yaw = R.t < 1.5 ? Math.PI / 2 : Math.PI; q.loc = 'world';
    q.view.root.visible = true; q.view.update(dt, { speed, state, look: 0 }); q.view.root.position.copy(q.pos); q.view.root.rotation.y = q.yaw;
    if (R.t > 6.5) this.results(R);
  }
  results(R) {
    const g = this.game, S = this.show, q = R.q, p = R.p, D = this.data;
    S.run = null; q.show = null; q.pos.set(BX + Math.sin(Math.PI * 1.25) * (R0 + 1.6), this.y, BZ + Math.cos(Math.PI * 1.25) * (R0 + 1.6)); q.state = 'happy'; q.stateT = 2;
    const prize = [0, 150, 60, 25, 10][R.place], first = R.place === 1;
    g.state.funds += prize; D.show.ribbons += R.place <= 3 ? 1 : 0; if (first) D.show.wins++; D.show.best = Math.max(D.show.best, Math.round(R.total));
    if (g.pets.daily(q.rec, 'show', p.slot)) g.pets.addBond(q, p.slot, 2 + (4 - R.place));
    const sc = R.sc, f1 = (v) => v.toFixed(1);
    g.audio.sfx(first ? 'discover' : 'chime');
    p.dialog = { kind: 'shop', title: `🎀 ${['', '🥇 First place!', '🥈 Second place', '🥉 Third place', 'Fourth place'][R.place]}`, sub: `${q.rec.name} · ${f1(R.total)} / 40`, sel: 0, options: [{ label: first ? 'Best in Show!' : 'Next Starday, then', fn: () => g.dialogue.close(p) }],
      text: `Tricks ${f1(sc.tr)} · Grooming & style ${f1(sc.st)}${sc.brushed ? '' : ' (brush them on the day!)'}${sc.clean ? '' : ' (a bath helps)'} · Bond ${f1(sc.bond)} · Agility ${f1(sc.ag)}${sc.ag ? '' : ' (run the agility course first)'}  —  ${R.field.map((f, i) => `${i + 1}. ${f.name}${f.me ? '' : ` (${f.owner})`} ${f1(f.score)}`).join(' · ')}${prize ? `  —  Prize ${fmtMoney(prize)}` : ''}` };
    g.log && g.log(`${q.rec.name} placed ${R.place} at the Valley Pet Show.`);
    if (g.cozy) g.cozy.tick('petshow');
  }
  // ------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game; this.t += dt;
    const wantC = this.isConcertTime(), wantS = this.isShowTime();
    if (wantC && !this.concert) this.startConcert(); else if (!wantC && this.concert) this.endConcert();
    if (wantS && !this.show) this.startShow(); else if (!wantS && this.show && !this.show.run) this.endShow();
    let near = 99; for (const p of g.players) if (p && p.loc === 'world') near = Math.min(near, Math.hypot(p.pos.x - BX, p.pos.z - BZ));
    const C = this.concert;
    if (C) {
      // the band plays (louder the closer you are)
      if (near < 60 && !(this.gig && g.park.busk.play)) { this.noteT -= dt; if (this.noteT <= 0) { const [, tempo, notes] = SONGS[C.song]; const s = notes[C.i % notes.length], vol = 0.075 * clamp(1 - near / 60, 0, 1); g.audio.tone(330 * 2 ** (s / 12), tempo * 1.6, { type: 'triangle', vol }); if (C.i % 2 === 0) g.audio.tone(165 * 2 ** (notes[(C.i + 4) % notes.length] / 12), tempo * 3, { type: 'sine', vol: vol * 0.6 }); C.i++; this.noteT = tempo; if (C.i >= notes.length * 3) { C.i = 0; C.song = (C.song + 1) % SONGS.length; C.req = false; } } }
      for (const b of this.band) { if (b.anim.action !== b.inst) b.anim.play(b.inst, Infinity); if (b.inst === 'fiddle') { const w = b.anim.bow || 0, o = this.bow.userData.o; this.bow.position.set(o[0] - 0.8 * w, o[1], o[2] + 0.6 * w); } b.anim.update(dt, { state: 'loco', speed: 0, grounded: true }); }
      for (const a of C.crowd) {
        const n = a.n; if (!n.visible) continue;
        const atSpot = n.loc === 'world' && n.lod === 0 && n.speed < 0.3 && Math.hypot(n.pos.x - BX, n.pos.z - BZ) < 9; if (!atSpot) continue;
        if (atSpot && !n.anim.action && Math.random() < dt * 0.05) n.anim.play(Math.random() < 0.7 ? 'dance' : 'celebrate', 1.5 + Math.random() * 2);
        for (const p of g.players) if (p && p.emote === 'dance' && p.loc === 'world' && Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 3.5 && !a.danced[p.slot]) {
          a.danced[p.slot] = true; g.npcs.befriend(n.id, p.slot, 0.6); n.anim.play('dance', 3); n.ch.face.expression = 'laugh'; n.exprT = 2;
          this.data.concerts.danced++; g.toast(p, `💃 ${n.def.name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor) /, '').split(' ')[0]} dances with you!`); if (g.cozy) g.cozy.tick('concert');
        }
      }
    }
    if (this.show) {
      for (const r of this.show.rivals) r.v.update(dt, { speed: 0, state: Math.sin(this.t * 0.4 + r.score) > 0.6 ? 'happy' : 'sit', look: Math.sin(this.t * 0.5 + r.score) * 0.6 });
      // the judge goes from one to the next with a serious face, and the crowd likes what it sees
      { const J = this.judge, r = J.ch.root, T = this.t % 27, i = Math.floor(T / 9), x = this.show.run ? 2.2 : -1.8 + i * 1.8 + 0.1, dx = x - r.position.x, mv = Math.abs(dx) > 0.06; r.position.z += (-0.75 - r.position.z) * Math.min(1, dt * 2); if (mv) r.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.9); const want = this.show.run ? -1.9 : mv ? Math.sign(dx) * Math.PI / 2 : Math.PI; r.rotation.y += Math.atan2(Math.sin(want - r.rotation.y), Math.cos(want - r.rotation.y)) * Math.min(1, dt * 5); J.sp = mv ? 0.9 : 0;
        if (this.was !== i) { this.was = i; if (near < 25 && g.gatherings && Math.random() < 0.5) g.gatherings.clap(BX, BZ, 12, 1.6); } }
      this.judge.anim.update(dt, { state: 'loco', speed: this.judge.sp || 0, grounded: true }); if (!this.judge.anim.action && Math.random() < dt * 0.15) this.judge.anim.play(pick(Math.random, ['think', 'nod', 'gesture']), 1.6);
      if (this.show.run && this.show.run.t > 9) this.results(this.show.run); // safety
    }
  }
}
