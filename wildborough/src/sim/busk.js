// Busking: a music stand at the community park. Play a tune by pressing Interact as each note reaches the line.
// Good timing draws a better crowd and bigger tips. Each note you hit actually sounds, so a clean run plays the tune.
import { COMMONS } from '../world/layout.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere } from '../gen/geo.js';
import { fmtMoney } from '../core/util.js';

// [name, tempo (seconds per beat), notes as [semitone, beats]]
const SONGS = [
  ['Harbour Lights', 0.42, [[0, 1], [4, 1], [7, 1], [12, 2], [9, 1], [7, 1], [4, 2], [5, 1], [7, 1], [9, 1], [7, 2], [4, 1], [2, 1], [0, 2], [4, 1], [7, 1], [12, 1], [11, 1], [9, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 3]]],
  ['The Mossback Waltz', 0.5, [[7, 1], [4, 1], [4, 1], [5, 1], [2, 1], [2, 1], [0, 1], [2, 1], [4, 1], [7, 3], [9, 1], [5, 1], [5, 1], [7, 1], [4, 1], [4, 1], [2, 1], [4, 1], [5, 1], [4, 3]]],
  ['Lanterns on the Pier', 0.36, [[0, 1], [0, 1], [7, 1], [7, 1], [9, 1], [9, 1], [7, 2], [5, 1], [5, 1], [4, 1], [4, 1], [2, 1], [2, 1], [0, 2], [7, 1], [5, 1], [4, 1], [2, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1], [4, 1], [7, 1], [12, 3]]],
];
const LEAD = 2.2; // seconds a note takes to cross the lane

export class Busk {
  constructor(game) {
    this.game = game; this.play = null;
    const [x, z] = COMMONS.busk, y = this.y = game.world.height(x, z);
    const st = group(game.scene, { p: [x, y, z], r: [0, -0.5, 0] });
    for (let i = 0; i < 3; i++) { const a = i * 2.1; part(st, cyl(0.015, 0.015, 0.7, 5), M('brass'), { p: [Math.sin(a) * 0.18, 0.3, Math.cos(a) * 0.18], r: [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5] }); }
    part(st, cyl(0.018, 0.018, 0.8, 6), M('brass'), { p: [0, 0.95, 0] });
    part(st, roundedBox(0.5, 0.36, 0.03, 0.03), M('enamel', 'midnight'), { p: [0, 1.4, 0], r: [-0.3, 0, 0] });
    part(st, roundedBox(0.4, 0.28, 0.01, 0.02), M('porcelain', 'cream'), { p: [0, 1.41, 0.025], r: [-0.3, 0, 0] });
    const hat = group(game.scene, { p: [x + 0.9, y, z + 0.9] }); part(hat, cyl(0.2, 0.24, 0.16, 14), M('ceramic', 'plum'), { p: [0, 0.08, 0] }); part(hat, cyl(0.36, 0.36, 0.02, 16), M('ceramic', 'plum'), { p: [0, 0.01, 0] });
    game.world.col.add({ type: 'circle', x, z, r: 0.25, y0: y - 1, y1: y + 1.5 });
    this.x = x; this.z = z;
    game.interactions.add({ id: 'busk', pos: { x: x - 0.6, y, z: z + 0.9 }, r: 2.0, prio: 0.35, label: () => (this.play ? null : '🎵 Busk: play a tune for tips'), act: (p) => this.menu(p) });
    game.interactions.add({ id: 'busk_hit', pos: () => (this.play ? this.play.p.pos : null), r: 3, prio: 4, label: (p) => (this.play && this.play.p === p ? 'Play ♪' : null), act: (p) => this.hit(p) });
  }
  get data() { const st = this.game.state; const d = st.park || (st.park = {}); d.busk = d.busk || { best: 0, plays: 0, paid: -1 }; return d.busk; }
  menu(p) {
    const g = this.game, d = this.data;
    p.dialog = { kind: 'shop', title: 'Busking', sub: d.best ? `best ${d.best}%` : 'the music stand', sel: 0, text: 'Notes slide towards the line. Press Interact as each one arrives. Hit them cleanly and people stop to listen – and drop coins in the hat.',
      options: [...SONGS.map(([name], i) => ({ label: `🎵 ${name}`, fn: () => { g.dialogue.close(p); this.start(p, i); } })), { label: 'Not now', fn: () => g.dialogue.close(p) }] };
  }
  start(p, i, at) {
    // one tune at a time across the stand and the bandstand stage: never cut off your partner mid-song
    if (this.play && this.play.p !== p && this.game.players.includes(this.play.p)) { this.game.toast(p, `${this.play.p.name || 'Your partner'} is in the middle of a tune. Listen for a bit, then it's your turn.`); return false; }
    const [name, tempo, notes] = SONGS[i]; let t = LEAD + 0.6;
    this.play = { p, name, at: at || null, cx: at ? at.x : this.x, cz: at ? at.z : this.z, t: 0, hits: 0, perfect: 0, miss: 0, flash: '', flashT: 0, notes: notes.map(([s, b]) => { const n = { s, at: t, done: false }; t += b * tempo; return n; }), end: t + 0.8 };
    if (!at) { p.pos.set(this.x - 0.5, p.pos.y, this.z + 0.75); p.yaw = 2.4; }
    this.game.toast(p, `🎵 ${name} – here we go.`);
    return true;
  }
  hit(p) {
    const P = this.play, A = this.game.audio; if (!P || P.p !== p) return;
    let best = null, bd = 0.3; for (const n of P.notes) if (!n.done) { const d = Math.abs(n.at - P.t); if (d < bd) { bd = d; best = n; } }
    p.anim.play('tinker', 0.4);
    if (!best) { A.tone(110, 0.12, { type: 'square', vol: 0.04 }); P.flash = 'Too early'; P.flashT = 0.5; P.miss++; return; }
    best.done = true; P.hits++; const perf = bd < 0.11; if (perf) P.perfect++;
    A.tone(392 * 2 ** (best.s / 12), 0.5, { type: 'triangle', vol: 0.13 }); A.tone(196 * 2 ** (best.s / 12), 0.6, { type: 'sine', vol: 0.06 });
    P.flash = perf ? 'Perfect!' : 'Good'; P.flashT = 0.45;
  }
  finish() {
    const g = this.game, P = this.play, d = this.data, p = P.p; this.play = null;
    const n = P.notes.length, pct = Math.max(0, Math.round(100 * (P.hits * 0.7 + P.perfect * 0.3 - P.miss * 0.25) / n));
    const first = d.paid !== g.state.day || (P.at && P.at.gig); let tips = Math.round((pct >= 30 ? 8 + pct * 0.62 : pct * 0.2) * (first ? 1 : 0.35) * (P.at ? P.at.mult || 1 : 1));
    if (g.skills && g.skills.has(p, 'goodhost')) tips = Math.round(tips * 1.15);
    if (pct >= 30) d.paid = g.state.day;
    g.state.funds += tips; d.plays++; if (pct > d.best) d.best = pct;
    p.anim.play(pct >= 60 ? 'celebrate' : 'wave', 1.5); g.audio.sfx(pct >= 60 ? 'discover' : 'pickup');
    g.banner(p, `🎵 ${P.name}`, `${P.hits}/${n} notes · ${P.perfect} perfect · ${pct >= 85 ? 'The whole park stopped to listen' : pct >= 60 ? 'A little crowd gathered' : pct >= 30 ? 'A few people clapped' : 'A gull seemed to enjoy it'} · tips +${fmtMoney(tips)}`);
    if (pct >= 60 && g.toys && g.toys.cheerNpcs) g.toys.cheerNpcs(P.cx, P.cz, 18);
    if (P.at && P.at.gig && g.park.band) { const B = g.park.band; B.gig = null; B.data.concerts.gigs++; if (pct >= 60 && B.concert) for (const a of B.concert.crowd) { a.n.anim.play('celebrate', 1.5); g.npcs.befriend(a.n.id, p.slot, 0.4); } }
    if (g.cozy && pct >= 30) g.cozy.tick('busk');
  }
  update(dt) {
    const P = this.play; if (!P) return;
    const p = P.p; P.t += dt; P.flashT -= dt;
    if (p.loc !== 'world' || Math.hypot(p.pos.x - P.cx, p.pos.z - P.cz) > 5 || !this.game.players.includes(p)) {
      this.play = null; if (this.game.players.includes(p)) this.game.toast(p, 'You pack up mid-tune.');
      const B = this.game.park && this.game.park.band; if (P.at && P.at.gig && B && B.gig && B.gig.p === p) B.gig = null; // leaving the stage frees it (and your Interact button)
      return;
    }
    for (const n of P.notes) if (!n.done && P.t - n.at > 0.3) { n.done = true; n.missed = true; P.miss += 0.4; }
    if (P.t > P.end) this.finish();
  }
  hud(p) {
    const P = this.play; if (!P || P.p !== p) return '';
    const dots = P.notes.filter((n) => !n.done && n.at - P.t < LEAD && n.at - P.t > -0.3).map((n) => `<b style="left:${(12 + ((n.at - P.t) / LEAD) * 88).toFixed(1)}%"></b>`).join('');
    return `<div class="dn-top"><b>🎵 ${P.name}</b><span>${P.hits} notes</span><span>${P.perfect} perfect</span>${P.flashT > 0 ? `<span class="dn-streak">${P.flash}</span>` : ''}</div><div class="bk-lane"><i></i>${dots}</div>`;
  }
}
