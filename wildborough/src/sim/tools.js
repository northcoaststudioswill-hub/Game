// Equipment use (Y). Each tool is a verb the world responds to:
// lens → observe wildlife, wrench → repair / tap pests, scanner → ping hidden things, tuner → wake mechanisms.
import * as THREE from 'three';
import { DISCOVERIES } from '../world/layout.js';
import { EQUIPMENT } from '../data/items.js';
import { glowM } from '../render/materials.js';
import { torus } from '../gen/geo.js';
import { dist } from '../core/util.js';

const GATE = { x: -132, z: -196 };
export class Tools {
  constructor(game) {
    this.game = game; this.fx = [];
    game.bus.on('newDay', () => { for (const c of game.wildlife.list) if (c.sp.hostile) { c.calmed = false; c.hp = 3; } });
  }
  use(p) {
    const g = this.game, eq = p.equipped();
    if (!eq) { g.toast(p, 'No equipment. Make a Brass Wrench at the workshop bench.'); return; }
    p.toolCooldown = 0.7;
    this[eq] && this[eq](p);
  }
  lens(p) {
    const g = this.game; p.anim.play('lens', 1.2); g.audio.sfx('shutter', p.pos);
    this.flash(p);
    const c = g.wildlife.inView(p, 22);
    if (!c) { g.toast(p, 'Nothing interesting in frame. Point the lens at wildlife.'); return; }
    if (c.sp.hostile && c.calmed) return;
    g.wildlife.observe(p, c);
  }
  wrench(p) {
    const g = this.game; p.anim.play('attack', 0.55); g.audio.sfx('swing', p.pos);
    const fx = p.pos.x + Math.sin(p.yaw) * 1.1, fz = p.pos.z + Math.cos(p.yaw) * 1.1;
    if (g.events.repair && g.events.repair(p)) return;
    if (g.dungeon.hit(p, fx, fz)) return;
    for (const c of g.wildlife.list) {
      if (!c.sp.hostile || !c.visible || c.calmed || c.loc !== p.loc) continue;
      if (dist(c.pos.x, c.pos.z, fx, fz) < 1.6) {
        c.stun = 1.4; c.hp -= 1; g.audio.sfx('bonk', c.pos); g.input.rumble(p.source, 0.4, 90);
        c.pos.x += Math.sin(p.yaw) * 1.5; c.pos.z += Math.cos(p.yaw) * 1.5;
        if (c.hp <= 0) { c.calmed = true; g.toast(p, 'The Rustmite calms and skitters away.'); g.state.stats.calmed = (g.state.stats.calmed || 0) + 1; }
        return;
      }
    }
  }
  scanner(p) {
    const g = this.game; p.anim.play('lens', 1.0); g.audio.sfx('ping', p.pos); this.ring(p, '#E8B84B', 30);
    if (p.loc !== 'world') { g.toast(p, g.dungeon.scan(p) || 'The scanner shows only stone.'); return; }
    let best = null, bd = Infinity;
    for (const d of DISCOVERIES) {
      if (d.kind === 'landmark' || d.kind === 'creature' || g.state.discovered[d.id]) continue;
      const dd = dist(p.pos.x, p.pos.z, d.x, d.z); if (dd < bd) { bd = dd; best = d; }
    }
    if (!best) { g.toast(p, 'No undiscovered signals in the region.'); return; }
    const ang = Math.atan2(best.x - p.pos.x, best.z - p.pos.z);
    const dirs = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'];
    const dir = dirs[(Math.round(ang / (Math.PI / 4)) + 8) % 8];
    const what = best.hidden ? 'hollow ground' : best.kind === 'mineral' ? 'a crystal signal' : best.kind === 'decor' ? 'a small metallic object' : 'an ancient signal';
    g.toast(p, `📡 ${what} ~${Math.round(bd)}m ${dir}${best.hidden ? ' – Burrowlings might dig there' : ''}`, 'big');
    p.scanPing = { x: best.x, z: best.z, t: 8 };
  }
  tuner(p) {
    const g = this.game, st = g.state; p.anim.play('pulse', 0.9); g.audio.sfx('pulse', p.pos); this.ring(p, '#9FF3E4', 9);
    g.input.rumble(p.source, 0.3, 120);
    if (p.loc === 'world' && dist(p.pos.x, p.pos.z, GATE.x, GATE.z) < 16 && !st.flags.gateOpen) {
      if (st.flags.calibrated) { g.story.openGate(false); g.share(p, `${p.name} opened the Sealed Gate.`); }
      else g.toast(p, 'The gate shudders… then stills. The tuner\'s pitch is close, but wrong. (Find all three clues, then research Tuner Calibration.)', 'big');
      return;
    }
    if (g.dungeon.pulse(p)) return;
    let n = 0;
    for (const c of g.wildlife.list) {
      if (c.loc !== p.loc || !c.visible) continue;
      const d = dist(c.pos.x, c.pos.z, p.pos.x, p.pos.z);
      if (d > 9) continue;
      if (c.sp.hostile && !c.calmed) { c.stun = 3; c.hp -= 1; if (c.hp <= 0) c.calmed = true; n++; }
      if (c.sid === 'glasshorn') { c.resonating = true; c.happyT = 2; setTimeout(() => (c.resonating = false), 3000); }
    }
    if (n) g.toast(p, n > 1 ? 'The pulse stuns the Rustmites.' : 'The pulse stuns the Rustmite.');
    else if (p.loc === 'world' && dist(p.pos.x, p.pos.z, 6, 10) < 10) g.toast(p, st.flags.awake ? 'The fountain answers with a bright chord.' : 'Deep below the fountain, something hums back.');
  }
  // ---- feedback
  ring(p, color, maxR) {
    const m = new THREE.Mesh(torus(1, 0.05, 6, 48), glowM(color, 'toolfx' + color)); m.material.transparent = true; m.rotation.x = Math.PI / 2;
    m.position.set(p.pos.x, p.pos.y + 1, p.pos.z); this.game.scene.add(m); this.fx.push({ m, t: 0, maxR, dur: 0.9 });
  }
  flash(p) { const h = this.game.huds[p.slot]; if (!h) return; h.el.classList.remove('flash'); void h.el.offsetWidth; h.el.classList.add('flash'); }
  update(dt) {
    for (const f of this.fx) { f.t += dt; const k = f.t / f.dur; f.m.scale.setScalar(1 + k * f.maxR); f.m.material.opacity = 1 - k; f.m.visible = k < 1; }
    for (const f of this.fx.filter((x) => x.t > x.dur)) this.game.scene.remove(f.m);
    this.fx = this.fx.filter((x) => x.t <= x.dur);
    for (const p of this.game.players) if (p && p.scanPing) { p.scanPing.t -= dt; if (p.scanPing.t < 0) p.scanPing = null; }
  }
}
export { EQUIPMENT };
