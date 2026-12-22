// THE CONCRETE CROWN: Scrap City's skate contest, and the capstone of the rivals. Marquee, a raccoon MC with
// a megaphone, runs it from a little stage on the plaza. It opens once Cal's Canal Session is done and three
// rivals are beaten. Three 45-second heats, each at a different spot (Plaza Skatepark, Dry Canal, The Big
// Half); everything Kip banks in a heat counts (a combo still rolling at the buzzer gets a few seconds to
// land). Seven locals skate too: Dot, Vex, Penny, Gully, Bramble, Fig and Cal each post a heat score, rolled
// around their strength at that spot. Points add up over the three heats; first place after the last heat
// takes the Crown. The first win pays bolts and puts a scrap crown on Kip (Style can take it off).
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { bakeGroup } from './builder.js';
import { SPOTS, placeAt } from './runs.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
function ol(mesh, w = 0.03) { mesh.add(new THREE.Mesh(mesh.geometry, outline(w))); return mesh; }

export const HEAT_T = 45, OVERTIME = 6, NEED_RIVALS = 3;
const HOME = [-9, 12], FACE = Math.PI * 0.75, WIN_BOLTS = 150, AGAIN_BOLTS = 30;
// heat venues, by Two-Minute Run spot id
export const HEATS = ['park', 'canal', 'bighalf'];
// each local's heat score at each venue, before the roll (±12%)
export const FIELD = [
  { who: 'Dot', park: 11000, canal: 8000, bighalf: 10000 },
  { who: 'Vex', park: 8000, canal: 11000, bighalf: 8000 },
  { who: 'Penny', park: 10000, canal: 10000, bighalf: 9000 },
  { who: 'Gully', park: 7000, canal: 12000, bighalf: 7000 },
  { who: 'Bramble', park: 6000, canal: 9000, bighalf: 16000 },
  { who: 'Fig', park: 9000, canal: 7000, bighalf: 6000 },
  { who: 'Coo-Coo Cal', park: 7500, canal: 10500, bighalf: 7500 },
];
const ROLL = 0.12, SCALE = 0.85; // SCALE: the whole field, a first guess at a fair capstone (leader ≈ 26k over three heats)

function marqueeModel() { // raccoon MC: black mask, striped tail, sequinned purple jacket, a megaphone
  // g: the stage and sign (fixed); npc: Marquee, who turns to face Kip like every NPC
  const g = new THREE.Group(), npc = new THREE.Group(), body = new THREE.Group(); npc.add(body);
  const fur = toon(0x8f8a98), pale = toon(0xeee6dc), mask = toon(0x241c2c), jacket = toon(0x8b3dd8), gold = toon(0xffd23f), red = toon(0xf04a4a), wood = toon(0x7a4a2e);
  // the stage: a plank box with gold trim, and a sign on two poles
  const stage = ol(M(new THREE.BoxGeometry(2.4, 0.4, 1.8), wood, 0, 0.2, 0), 0.02); g.add(stage);
  g.add(M(new THREE.BoxGeometry(2.44, 0.06, 1.84), gold, 0, 0.4, 0));
  body.position.y = 0.42;
  const torso = ol(M(new THREE.SphereGeometry(0.48, 16, 12), jacket, 0, 0.95, 0)); torso.scale.set(1, 1.15, 0.9); body.add(torso);
  const belly = M(new THREE.SphereGeometry(0.3, 14, 10), pale, 0, 0.95, 0.26); belly.scale.set(1, 1.3, 0.5); body.add(belly);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; body.add(M(new THREE.SphereGeometry(0.035, 6, 4), gold, Math.sin(a) * 0.47, 0.75 + (i % 3) * 0.2, Math.cos(a) * 0.42)); }
  const head = new THREE.Group(); head.position.set(0, 1.68, 0.04); body.add(head);
  head.add(ol(M(new THREE.SphereGeometry(0.38, 16, 12), fur, 0, 0, 0)));
  const snout = M(new THREE.ConeGeometry(0.14, 0.36, 10), pale, 0, -0.08, 0.4); snout.rotation.x = Math.PI / 2; head.add(snout);
  head.add(M(new THREE.SphereGeometry(0.06, 8, 6), mask, 0, -0.08, 0.59));
  const band = M(new THREE.SphereGeometry(0.39, 16, 8, 0, Math.PI * 2, Math.PI * 0.36, Math.PI * 0.16), mask, 0, 0, 0.0); head.add(band);
  for (const sx of [-1, 1]) {
    head.add(M(new THREE.SphereGeometry(0.06, 8, 6), pale, 0.14 * sx, 0.06, 0.34));
    head.add(M(new THREE.SphereGeometry(0.03, 6, 4), mask, 0.14 * sx, 0.06, 0.39));
    const ear = ol(M(new THREE.ConeGeometry(0.12, 0.22, 8), fur, 0.26 * sx, 0.34, -0.02), 0.02); ear.rotation.z = -0.4 * sx; head.add(ear);
    body.add(M(new THREE.CapsuleGeometry(0.1, 0.3, 4, 8), fur, 0.2 * sx, 0.28, 0));
    body.add(M(new THREE.BoxGeometry(0.2, 0.1, 0.3), red, 0.2 * sx, 0.05, 0.06));
  }
  // bow tie
  for (const sx of [-1, 1]) { const b = M(new THREE.ConeGeometry(0.08, 0.14, 4), gold, 0.07 * sx, 1.38, 0.4); b.rotation.z = Math.PI / 2 * sx; body.add(b); }
  // arms: the right one holds the megaphone up
  const armL = ol(M(new THREE.CapsuleGeometry(0.09, 0.42, 4, 8), jacket, -0.52, 1.0, 0.05), 0.02); armL.rotation.z = -0.3; body.add(armL);
  const armR = new THREE.Group(); armR.position.set(0.45, 1.3, 0.05); body.add(armR);
  const upper = ol(M(new THREE.CapsuleGeometry(0.09, 0.42, 4, 8), jacket, 0.12, 0.15, 0.1), 0.02); upper.rotation.set(-0.9, 0, -0.5); armR.add(upper);
  const horn = new THREE.Group(); horn.position.set(0.1, 0.38, 0.38); armR.add(horn);
  const cone = ol(M(new THREE.CylinderGeometry(0.2, 0.07, 0.42, 14, 1, true), toon(0xfff3e0), 0, 0, 0), 0.02); cone.rotation.x = Math.PI / 2; horn.add(cone);
  const rim = M(new THREE.TorusGeometry(0.2, 0.03, 6, 16), red, 0, 0, 0.21); horn.add(rim);
  // striped tail
  const tail = new THREE.Group(); tail.position.set(0, 0.55, -0.4); body.add(tail);
  for (let i = 0; i < 6; i++) tail.add(M(new THREE.SphereGeometry(0.15 - i * 0.012, 8, 6), i % 2 ? mask : fur, 0, i * 0.1, -i * 0.13));
  // the CONCRETE CROWN sign behind the stage, with the crown on top
  for (const sx of [-1, 1]) g.add(ol(M(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), toon(0x3a3446), 1.05 * sx, 1.6, -0.8), 0.015));
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#241c2c'; c.fillRect(0, 0, 512, 128); c.strokeStyle = '#ffd23f'; c.lineWidth = 10; c.strokeRect(6, 6, 500, 116);
  c.fillStyle = '#ffd23f'; let fs = 58; do { c.font = `bold ${fs}px sans-serif`; fs -= 2; } while (c.measureText('CONCRETE CROWN').width > 460 && fs > 20); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CONCRETE CROWN', 256, 68);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sign = M(new THREE.PlaneGeometry(2.3, 0.58), new THREE.MeshBasicMaterial({ map: tex }), 0, 2.75, -0.78); g.add(sign);
  const back = M(new THREE.PlaneGeometry(2.3, 0.58), toon(0x241c2c), 0, 2.75, -0.79); back.rotation.y = Math.PI; g.add(back);
  const big = crownMesh(0.32); big.position.set(0, 3.25, -0.78); g.add(big);
  for (const o of [g, npc]) o.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  for (const o of [big, head, tail, horn]) bakeGroup(o);
  bakeGroup(g, [sign, big]); bakeGroup(npc, [head, tail, horn]);
  return { g, npc, body, head, tail, horn, big };
}

// a scrap crown: a gold band with five bent points, each tipped with a bolt head, and a pink gem
export function crownMesh(r = 0.13) {
  const g = new THREE.Group(), gold = toon(0xffc93a), gem = toon(0xff4fa3), steel = toon(0xb8bccc);
  g.add(ol(M(new THREE.CylinderGeometry(r, r * 0.92, r * 0.55, 18, 1, true), gold, 0, 0, 0), 0.012));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, p = M(new THREE.ConeGeometry(r * 0.28, r * 0.7, 6), gold, Math.sin(a) * r * 0.9, r * 0.6, Math.cos(a) * r * 0.9);
    p.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); g.add(p);
    g.add(M(new THREE.SphereGeometry(r * 0.1, 6, 4), steel, Math.sin(a) * r * 0.98, r * 0.98, Math.cos(a) * r * 0.98));
  }
  g.add(M(new THREE.SphereGeometry(r * 0.17, 8, 6), gem, 0, 0, r * 0.98));
  return g;
}

const say = (n) => n.toLocaleString();
const LINES = {
  locked: (n, cal) => [['Marquee', 'Ladies, gentlemen and assorted vermin: the CONCRETE CROWN! Scrap City\'s skate contest. Three heats, eight skaters, one crown.'],
    ['Marquee', `But the locals won't share a stage with a nobody. Win ${cal ? '' : 'Cal\'s Canal Session (by the bridge) and '}${NEED_RIVALS} rival sessions first. Rivals beaten: ${n}/${NEED_RIVALS}.`]],
  hi: [['Marquee', 'Ladies, gentlemen and assorted vermin: the CONCRETE CROWN! Scrap City\'s skate contest, and you\'ve earned a spot.'],
    ['Marquee', `Three heats of ${HEAT_T} seconds: the Plaza Skatepark, the Dry Canal, and The Big Half. Everything you bank counts. Points add up.`],
    ['Marquee', 'Dot, Vex, Penny, Gully, Bramble, Fig and Cal are all in. Top of the board after heat three wears the Crown. Ready?']],
  again: [['Marquee', 'Back for another go at the CROWN? The locals have been practising. Three heats, same rules.']],
  champ: [['Marquee', 'The champion returns! Defend the CROWN? Three heats, same rules, and they all want it back.']],
  busy: [['Marquee', 'You\'re mid-run, superstar. Finish that, then come see Marquee.']],
};
// cheers from the field when Kip takes the Crown
const CHEERS = [
  ['Dot', 'You found lines in my park I didn\'t know were there. Respect.'],
  ['Bramble', 'Those airs on the Big Half! Kid\'s got mountain legs.'],
  ['Gully', 'Seven hoops, three heats, one bird beaten. I\'ll allow it. SQUAWK.'],
  ['Fig', 'Not bad for someone who needs ramps. Long live the king.'],
];

export class Crown {
  constructor(game) {
    this.g = game; this.active = null; this.rng = Math.random;
    this.s = { seen: false, wins: 0, best: 0, bestPlace: 0, wear: true };
  }
  serialize() { return this.s; }
  load(s) { if (s) Object.assign(this.s, s); this.g.kip?.setCrown?.(this.s.wins > 0 && this.s.wear !== false); }
  get rivalsBeaten() { return this.g.sessions?.cleared || 0; }
  get open() { const st = this.g.act3?.s.step; if (st && st !== 'gilded') return true; /* he's won back the whole city: nobody calls him a nobody */ return this.g.missions?.s.cal === 'done' && this.rivalsBeaten >= NEED_RIVALS; }

  build() {
    const g = this.g, W = g.world, E = g.entities;
    const y = W.ground(HOME[0], HOME[1], 3, { normal: V3() }).y;
    this.m = marqueeModel(); this.m.g.position.set(HOME[0], y, HOME[1]); this.m.g.rotation.y = FACE; g.scene.add(this.m.g);
    this.m.npc.position.set(HOME[0], y, HOME[1]); this.m.npc.rotation.y = FACE; g.scene.add(this.m.npc);
    this.npc = { id: 'marquee', name: 'Marquee', g: this.m.npc, p: V3(HOME[0], y, HOME[1]), r: 3.4, m: this.m };
    E.npcs.push(this.npc);
    W.add({ type: 'box', x: HOME[0], z: HOME[1], y0: y, y1: y + 0.4, hx: 1.2, hz: 0.9, yaw: FACE, tags: {} });
  }
  objective() {
    if (!this.open || this.s.wins || this.active) return null;
    return { text: 'The Concrete Crown is open: see Marquee on the plaza stage', at: this.npc.p.clone().setY(this.npc.p.y + 2.5) };
  }

  talk(id) {
    if (id !== 'marquee') return false;
    const g = this.g;
    if (this.active) return true;
    if (!this.open) { g.dialog(LINES.locked(Math.min(NEED_RIVALS, this.rivalsBeaten), g.missions.s.cal === 'done')); return true; }
    if (g.sessions?.active || g.missions?.challenge || g.runs?.active || g.skate?.active || g.deliveries?.active) { g.dialog(LINES.busy); return true; }
    const lines = this.s.wins ? LINES.champ : this.s.seen ? LINES.again : LINES.hi;
    this.s.seen = true;
    g.dialog(lines, () => this.start(), 'Enter the Crown!');
    return true;
  }

  // roll the field's heat scores for one venue
  roll(spot) { return FIELD.map((f) => Math.round(f[spot] * SCALE * (1 + (this.rng() * 2 - 1) * ROLL) / 10) * 10); }
  start() {
    this.active = { heat: -1, you: [0, 0, 0], field: FIELD.map(() => [0, 0, 0]), t: 0, score: 0, phase: 'between' };
    this.nextHeat();
  }
  nextHeat() {
    const a = this.active, g = this.g;
    a.heat++; a.score = 0; a.t = HEAT_T; a.phase = 'heat';
    const spot = HEATS[a.heat];
    const ease = this.g.act3?.s.step === 'crown' && !this.s.wins ? Math.max(0.4, 1 - 0.15 * (this.s.tries || 0)) : 1, sc = this.roll(spot).map((v) => Math.round(v * ease / 10) * 10); /* the story mustn't stop here: each miss, they ease off */ sc.forEach((v, i) => { a.field[i][a.heat] = v; });
    placeAt(g, SPOTS.find((q) => q.id === spot));
    g.combo.reset();
    g.audio.playTrack('challenge');
    g.hud.toast(`HEAT ${a.heat + 1} of 3 · ${SPOTS.find((q) => q.id === spot).name}: ${HEAT_T} seconds, GO!`, 'good');
    this.hud();
  }
  onBank(s) { const a = this.active; if (a && a.phase === 'heat') a.score += s; }

  // standings after `upto` heats (inclusive), with Kip's live heat score when one is running
  table(upto, live = 0) {
    const a = this.active, rows = FIELD.map((f, i) => ({ who: f.who, pts: a.field[i].slice(0, upto + 1).reduce((x, y) => x + y, 0) }));
    rows.push({ who: 'YOU', you: true, pts: a.you.slice(0, upto + 1).reduce((x, y) => x + y, 0) + live });
    return rows.sort((p, q) => q.pts - p.pts || (p.you ? -1 : q.you ? 1 : 0));
  }
  place(rows) { return rows.findIndex((r) => r.you) + 1; }
  hud() {
    const a = this.active, g = this.g; if (!a || a.phase !== 'heat') return;
    const live = a.score + (g.combo.active ? g.combo.score : 0);
    const rows = this.table(a.heat, live - a.you[a.heat]), p = this.place(rows);
    const top = rows.find((r) => !r.you), you = rows.find((r) => r.you);
    const need = p === 1 ? '' : ` · 1st needs ${say(Math.max(0, top.pts - you.pts + 10))} more`;
    g.hud.challengeText(true, Math.max(0, a.t), `${say(Math.round(live))} this heat · ${ord(p)} overall${need}`, p === 1, `CONCRETE CROWN · HEAT ${a.heat + 1}/3 · ${SPOTS.find((q) => q.id === HEATS[a.heat]).name.toUpperCase()}`);
  }
  update(dt) {
    const g = this.g, m = this.m; if (!m) return;
    const t = g.entities.time;
    m.body.rotation.y = Math.sin(t * 0.8) * 0.25; m.head.rotation.z = Math.sin(t * 1.7) * 0.08;
    m.horn.rotation.x = Math.sin(t * 3.1) * 0.12; m.tail.rotation.y = Math.sin(t * 2.2) * 0.4;
    m.big.rotation.y = t * 0.8;
    const a = this.active; if (!a || a.phase !== 'heat') return;
    if (!g.talking) a.t -= dt;
    if (a.t <= 0) {
      if (g.combo.active && a.t > -OVERTIME) { this.hud(); return; }
      if (g.combo.active) g.combo.bank();
      this.endHeat();
      return;
    }
    this.hud();
  }
  endHeat() {
    const a = this.active, g = this.g;
    a.you[a.heat] = Math.round(a.score); a.phase = 'between';
    g.hud.challenge(false);
    const rows = this.table(a.heat), p = this.place(rows);
    const heatRows = FIELD.map((f, i) => ({ who: f.who, pts: a.field[i][a.heat] })).concat([{ who: 'YOU', you: true, pts: a.you[a.heat] }]).sort((x, y) => y.pts - x.pts);
    const hp = heatRows.findIndex((r) => r.you) + 1, hb = heatRows[0];
    const board = rows.slice(0, 8).map((r, i) => `${i + 1}. ${r.you ? 'YOU' : r.who} ${say(r.pts)}`).join(' · ');
    const name = SPOTS.find((q) => q.id === HEATS[a.heat]).name;
    const banter = hp === 1 ? `${say(a.you[a.heat])} at ${name}! Nobody topped that this heat!` : `${say(a.you[a.heat])} at ${name}, ${ord(hp)} in the heat. ${hb.who} took it with ${say(hb.pts)}.`;
    const last = a.heat === HEATS.length - 1;
    if (!last) {
      g.dialog([['Marquee', `HEAT ${a.heat + 1} DONE. ${banter}`], ['Standings', board], ['Marquee', `You're ${ord(p)} overall. Next up: ${SPOTS.find((q) => q.id === HEATS[a.heat + 1]).name}!`]], () => this.nextHeat(), `Heat ${a.heat + 2}!`);
      return;
    }
    this.finish(rows, p, banter, board);
  }
  finish(rows, p, banter, board) {
    const g = this.g, a = this.active; this.active = null;
    g.audio.playTrack(g.districtTrack());
    const total = rows.find((r) => r.you).pts, best = total > this.s.best;
    if (best) this.s.best = total;
    if (!this.s.bestPlace || p < this.s.bestPlace) this.s.bestPlace = p;
    const lines = [['Marquee', `THAT'S THE FINAL HEAT! ${banter}`], ['Final standings', board]];
    if (p === 1) {
      const first = !this.s.wins; this.s.wins++;
      const bolts = first ? WIN_BOLTS : AGAIN_BOLTS; g.boltCount += bolts;
      g.celebrate(); g.audio.bigCollect?.(); g.input?.rumble?.(0.6, 0.8, 400);
      lines.push(['Marquee', `By ${say(total - rows[1].pts)} points... the CONCRETE CROWN goes to KIP AND MOXIE! ${first ? 'Put it on, champ.' : 'Still the champ!'} (+${bolts} bolts)`]);
      if (first) { lines.push(...CHEERS); lines.push(['Moxie', 'We did it! It\'s a bit big for you. You\'ll grow into it.']); }
      g.dialog(lines, () => { if (first) { this.s.wear = true; g.kip.setCrown(true); g.hud.toast('You won the Concrete Crown! Style can take it off', 'good'); } g.save(); });
    } else {
      this.s.tries = (this.s.tries || 0) + 1; const gap = rows[0].pts - total;
      lines.push(['Marquee', `${rows[0].who} takes the Crown by ${say(gap)}! You finished ${ord(p)}${best ? ', your best total yet' : ''}. Come back and take it off them.`]);
      g.dialog(lines, () => g.save());
    }
  }
}
export function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
