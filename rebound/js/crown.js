// THE CONCRETE CROWN: Scrap City's skate contest, and the capstone of the rivals. Marquee, a raccoon MC with
// a megaphone, runs it from a little stage on the plaza. It opens once Cal's Canal Session is done and three
// rivals are beaten. Three 45-second heats, each at a different spot (Plaza Skatepark, Dry Canal, The Big
// Half); everything Kip banks in a heat counts (a combo still rolling at the buzzer gets a few seconds to
// land). Seven locals skate too: Dot, Vex, Penny, Gully, Bramble, Fig and Cal each post a heat score, rolled
// around their strength at that spot. Points add up over the three heats; first place after the last heat
// takes the Crown. The first win pays bolts and puts a scrap crown on Kip (Style can take it off).
import THREE from './three.js';
import { marqueeModel } from './crew.js';
import { SPOTS, placeAt } from './runs.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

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

const say = (n) => n.toLocaleString();
const LINES = {
  locked: (n, cal) => [['Marquee', 'Ladies, gentlemen and assorted vermin: the CONCRETE CROWN! Scrap City\'s skate contest. Three heats, eight skaters, one crown.'],
    ['Marquee', `But the locals won't share a stage with a nobody. Win ${cal ? '' : 'Cal\'s Canal Session (by the bridge) and '}${NEED_RIVALS} rival sessions first, or come back when you're a SOMEBODY. Rivals beaten: ${n}/${NEED_RIVALS}.`]],
  rules: `Three heats of ${HEAT_T} seconds: the Plaza Skatepark, the Dry Canal, The Big Half. Everything you bank counts, and it all adds up.`,
  ask: [['Marquee', 'Top of the board after heat three wears the Crown. Ready?']],
  again: [['Marquee', 'Back for another go at the CROWN? The locals have been practising. Three heats, same rules.']],
  champ: [['Marquee', 'The champion returns! Defend the CROWN? Three heats, same rules, and they all want it back.']],
  busy: [['Marquee', 'You\'re mid-run, superstar. Finish that, then come see Marquee.']],
};
// cheers from the field when Kip takes the Crown
const CHEERS = [
  ['Dot', 'You found lines in my park I didn\'t know were there. Respect.'],
  ['Bramble', 'Those airs on the Big Half! Kid\'s got mountain legs.'],
  ['Gully', 'Seven hoops, three heats, one bird beaten. I\'ll allow it. SQUAWK.'],
  ['Fig', 'Not bad, for someone who needs ramps.'],
];

export class Crown {
  constructor(game) {
    this.g = game; this.active = null; this.rng = Math.random;
    this.s = { seen: false, wins: 0, best: 0, bestPlace: 0, wear: true };
  }
  serialize() { return this.s; }
  load(s) { if (s) Object.assign(this.s, s); this.g.kip?.setCrown?.(this.s.wins > 0 && this.s.wear !== false); }
  get rivalsBeaten() { return this.g.sessions?.cleared || 0; }
  get open() { const st = this.g.act3?.s.step; if (st && st !== 'gilded') return true; /* he's won back the whole city: nobody calls him a nobody */ if (this.g.rep?.rank >= 3) return true; /* a Somebody (js/rep.js) */ return this.g.missions?.s.cal === 'done' && this.rivalsBeaten >= NEED_RIVALS; }

  build() {
    const g = this.g, W = g.world, E = g.entities;
    const y = W.ground(HOME[0], HOME[1], 3, { normal: V3() }).y;
    this.m = marqueeModel(); this.m.g.position.set(HOME[0], y, HOME[1]); this.m.g.rotation.y = FACE; g.scene.add(this.m.g);
    this.m.npc.position.set(HOME[0], y, HOME[1]); this.m.npc.rotation.y = FACE; g.scene.add(this.m.npc);
    this.npc = { id: 'marquee', name: 'Marquee', g: this.m.npc, p: V3(HOME[0], y, HOME[1]), r: 3.4, m: this.m, live: true, act: this.m.act };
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
    if (!this.s.seen && !this.s.wins) { g.entrances.lineUp(LINES.rules, () => { this.s.seen = true; g.dialog(LINES.ask, () => this.start(), 'Enter the Crown!'); }); return true; } // the whole field, called out one by one
    g.dialog(this.s.wins ? LINES.champ : LINES.again, () => this.start(), 'Enter the Crown!');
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
    a.heat++; a.score = 0; a.t = HEAT_T; a.phase = 'fly';
    const spot = HEATS[a.heat];
    const ease = this.g.act3?.s.step === 'crown' && !this.s.wins ? Math.max(0.4, 1 - 0.15 * (this.s.tries || 0)) : 1, sc = this.roll(spot).map((v) => Math.round(v * ease / 10) * 10); /* the story mustn't stop here: each miss, they ease off */ sc.forEach((v, i) => { a.field[i][a.heat] = v; });
    placeAt(g, SPOTS.find((q) => q.id === spot));
    g.combo.reset();
    g.audio.playTrack('challenge');
    // a look down the venue first (js/entrances.js), and the clock starts when it's over
    g.entrances.heat(a.heat + 1, SPOTS.find((q) => q.id === spot).name, HEAT_T, () => { if (this.active !== a) return; a.phase = 'heat'; g.hud.toast('GO!', 'good', { now: true }); if (g.player.mode === 'foot') g.player.tryForm('board'); this.hud(); });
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
      const by = say(total - rows[1].pts), gilt = g.act3?.s.step === 'crown';
      if (gilt) { // Act 3: Mister Gilt has bought the prize-giving (js/act3.js sceneCeremony puts the crown on)
        lines.push(['Marquee', `By ${by} points... the winner is KIP! And MOXIE! ...Ordinarily I'd crown you right here.`], ['Marquee', 'But there\'s a CEREMONY. On the plaza. A certain sponsor insisted. He brought his own ribbon.']);
        g.dialog(lines, () => g.save()); return;
      }
      if (first) { g.dialog(lines, () => g.entrances.coronation(`By ${by} points! Over seven of the best skaters in Scrap City! The CONCRETE CROWN goes to KIP AND MOXIE!`, CHEERS, () => { this.s.wear = true; g.hud.toast(`You won the Concrete Crown! +${bolts} bolts. Style can take it off`, 'good'); g.save(); })); return; }
      lines.push(['Marquee', `By ${by} points... STILL the champ: KIP AND MOXIE! (+${bolts} bolts)`]); g.dialog(lines, () => g.save());
    } else {
      this.s.tries = (this.s.tries || 0) + 1; const gap = rows[0].pts - total;
      lines.push(['Marquee', `${rows[0].who} takes the Crown by ${say(gap)}! You finished ${ord(p)}${best ? ', your best total yet' : ''}. Come back and take it off them.`]);
      g.dialog(lines, () => g.save());
    }
  }
}
export function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
