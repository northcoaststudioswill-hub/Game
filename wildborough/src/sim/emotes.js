// Emotes: wave, cheer, dance, sit on the grass, and a high five with your partner (or a resident who likes you).
// D-pad down / ↓ / the ☺ touch button opens the menu. Dance and sit last until you move.
import * as THREE from 'three';
import { firstName } from '../core/names.js';

export class Emotes {
  constructor(game) { this.game = game; this.timers = []; }
  later(t, fn) { this.timers.push({ t, fn }); }
  partner(p) {
    // not while either of you is busy: carrying, fishing, mid-match, on a bench, in the balloon, in a menu or taking a photo
    const busy = (o) => o.carry || o.fishing || o.court || o.benchAt || o.photo || o.menuOpen || o.emote === 'balloon';
    if (busy(p)) return null;
    return this.game.players.find((q) => q && q !== p && q.loc === p.loc && q.mode === 'foot' && !busy(q) && (!q.dialog || q.dialog.title === 'Emote') && p.pos.distanceTo(q.pos) < 3.5) || null; // both opening the menu at once is the natural thing to do
  }
  friend(p) {
    const g = this.game; let best = null, bd = 3.2;
    for (const n of g.npcs.list) {
      if (!n.visible || n.loc !== p.loc || n.talkingTo || (g.npcs.rec(n.id).friendship[p.slot] || 0) < 2) continue;
      const d = Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z); if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
  open(p) {
    const g = this.game, q = this.partner(p), n = q ? null : this.friend(p);
    const o = [
      { label: '👋 Wave', fn: () => this.run(p, 'wave') },
      { label: '🎉 Cheer', fn: () => this.run(p, 'cheer') },
      { label: '💃 Dance', fn: () => this.run(p, 'dance') },
      { label: '🌿 Sit on the grass', fn: () => this.run(p, 'sit'), disabled: p.mode !== 'foot' || !p.grounded },
    ];
    if (g.pastimes && g.pastimes.data.kite) o.push({ label: '🪁 Fly your kite', hint: g.pastimes.flyWhy(p) || 'Hold the spool and tug when the line is taut', disabled: !!g.pastimes.flyWhy(p), fn: () => { g.dialogue.close(p); g.pastimes.fly(p); } });
    if (q && g.together) o.unshift({ label: `🤗 Hug ${q.name}`, fn: () => { g.dialogue.close(p); g.together.hug(p, q); } });
    if (q) o.unshift({ label: `✋ High five ${q.name}`, fn: () => { g.dialogue.close(p); this.highFive(p, q); } });
    else if (n) o.unshift({ label: `✋ High five ${firstName(n.def)}`, fn: () => { g.dialogue.close(p); this.highFiveNpc(p, n); } });
    if (g.wildlife.companions && g.wildlife.companions[p.slot]) o.push({ label: '🎶 Whistle for your companion', fn: () => { g.dialogue.close(p); g.wildlife.whistle(p); } });
    o.push({ label: '👕 Wardrobe · recolour clothes', fn: () => { g.dialogue.close(p); g.wardrobe.open(p); }, disabled: p.mode !== 'foot' });
    o.push({ label: '🔨 Build mode', fn: () => { g.dialogue.close(p); g.builder.open(p); }, disabled: (p.loc !== 'world' && p.loc !== 'home') || p.mode !== 'foot' });
    o.push({ label: '📷 Photo mode', fn: () => { g.dialogue.close(p); g.photo.open(p); } });
    o.push({ label: 'Close', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Emote', sub: p.name, text: q ? `${q.name} is right here.` : 'Express yourself.', sel: 0, options: o };
  }
  run(p, kind) {
    const g = this.game; g.dialogue.close(p); p.uiGrace = 0.3;
    if (kind === 'wave') { p.anim.play('wave', 1.6); p.ch.face.expression = 'happy'; p.exprT = 1.6; }
    else if (kind === 'cheer') { p.anim.play('celebrate', 1.8); p.ch.face.expression = 'laugh'; p.exprT = 1.8; g.audio.sfx('cheer', p.pos); }
    else if (kind === 'dance') { p.emote = 'dance'; p.anim.play('dance', Infinity); p.ch.face.expression = 'happy'; p.exprT = 1e9; g.toast(p, 'Move to stop dancing.'); }
    else if (kind === 'sit') { p.emote = 'sit'; p.vel.set(0, 0, 0); p.ch.face.expression = 'happy'; p.exprT = 3; }
  }
  stop(p) {
    if (p.emote === 'dance') p.anim.stopAction('dance');
    p.emote = null; if (p.exprT > 100) p.exprT = 0.01;
  }
  face(a, b) { return Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); }
  highFive(p, q) {
    const g = this.game;
    if (g.tutorial) g.tutorial.highFive(p, q);
    if (q.dialog && q.dialog.title === 'Emote') g.dialogue.close(q); // your partner was choosing too – they're in on it
    for (const [a, b] of [[p, q], [q, p]]) { this.stop(a); a.yaw = this.face(a, b); a.anim.play('highfive', 1.1); a.ch.face.expression = 'laugh'; a.exprT = 1.6; }
    this.later(0.5, () => this.slap(p, q.pos));
    const day = g.state.day;
    if (p.rec.hfDay !== day) {
      p.rec.hfDay = q.rec.hfDay = day;
      this.later(0.7, () => { for (const a of [p, q]) { a.rec.health = Math.min(a.rec.maxHealth, a.rec.health + 1); g.toast(a, `✋ High five with ${a === p ? q.name : p.name}! +♥`); } });
    }
  }
  highFiveNpc(p, n) {
    const g = this.game, rec = g.npcs.rec(n.id);
    this.stop(p); p.yaw = this.face(p, n); n.talkingTo = p; n.yaw = this.face(n, p);
    p.anim.play('highfive', 1.1); n.anim.play('highfive', 1.1); p.ch.face.expression = 'laugh'; p.exprT = 1.6; n.ch.face.expression = 'happy'; n.exprT = 1.6;
    this.later(0.5, () => this.slap(p, n.pos));
    this.later(1.3, () => { if (n.talkingTo === p) n.talkingTo = null; });
    rec.hfDay = rec.hfDay || [-1, -1];
    if (rec.hfDay[p.slot] !== g.state.day) { rec.hfDay[p.slot] = g.state.day; g.npcs.befriend(n.id, p.slot, 0.5); this.later(0.7, () => g.toast(p, `✋ ${firstName(n.def)} grins. Friendship +`)); }
  }
  slap(p, other) {
    const g = this.game, mid = new THREE.Vector3().addVectors(p.pos, other).multiplyScalar(0.5); mid.y += 1.9;
    g.audio.sfx('clank', mid); g.audio.sfx('cheer', mid);
    for (const q of g.players) if (q && q.pos.distanceTo(mid) < 4) g.input.rumble(q.source, 0.5, 110);
    g.tools.ring({ pos: mid }, '#E8B84B', 1.6);
  }
  /** Per frame: timers, and sitting/dancing ends when the player moves or acts. */
  update(dt) {
    const due = [];
    for (const t of this.timers) { t.t -= dt; if (t.t <= 0) due.push(t); }
    if (due.length) { this.timers = this.timers.filter((t) => t.t > 0); for (const t of due) { try { t.fn(); } catch (e) { console.warn(e); } } }
    for (const p of this.game.players) {
      if (!p) continue;
      // the press that sat you down (on a bench, a sofa, a stool) is still "pressed" on the frame it happened: it
      // mustn't also count as the press that gets you up again, or you'd stand the instant you sat
      const fresh = p._em !== p.emote; p._em = p.emote;
      if (!p.emote || p.photo || p.emote === 'balloon' || fresh) continue;
      const s = p.input;
      const seat = p.emote === 'stool' || p.emote === 'kneel'; // task seats: Interact is the task's own button
      if (Math.hypot(s.mx, s.my) > 0.25 || s.pressed.jump || (!seat && (s.pressed.act || s.pressed.tool)) || p.mode !== 'foot' || p.carry || p.menuOpen) this.stop(p);
    }
  }
}
