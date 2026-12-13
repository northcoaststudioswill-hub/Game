// Equipment use (Y). Each tool is a verb the world responds to:
// lens → observe wildlife, wrench → repair / tap pests, scanner → ping hidden things, tuner → wake mechanisms.
import * as THREE from 'three';
import { DISCOVERIES } from '../world/layout.js';
import { EQUIPMENT } from '../data/items.js';
import { glowM } from '../render/materials.js';
import { torus } from '../gen/geo.js';
import { dist, inHoursSafe } from '../core/util.js';
import { createProp } from '../gen/props.js';
import { FISH, FISH_ZONES } from '../data/fish.js';
import { dateOf } from './calendar.js';
import { ITEMS } from '../data/items.js';
import { WORLD } from '../world/layout.js';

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
  spade(p) { this.game.treasure.dig(p); }
  scanner(p) {
    const g = this.game; p.anim.play('lens', 1.0); g.audio.sfx('ping', p.pos); this.ring(p, '#E8B84B', 30);
    if (p.loc !== 'world') { g.toast(p, g.dungeon.scan(p) || 'The scanner shows only stone.'); return; }
    let best = null, bd = Infinity;
    for (const d of DISCOVERIES) {
      if (d.kind === 'landmark' || d.kind === 'creature' || g.state.discovered[d.id]) continue;
      const dd = dist(p.pos.x, p.pos.z, d.x, d.z); if (dd < bd) { bd = dd; best = d; }
    }
    const tr = g.treasure.nearestSignal(p);
    if (tr && (!best || tr.d < bd * 0.8)) { best = { x: tr.x, z: tr.z, treasure: tr.what }; bd = tr.d; }
    if (!best) { g.toast(p, 'No undiscovered signals in the region.'); return; }
    const ang = Math.atan2(best.x - p.pos.x, best.z - p.pos.z);
    const dirs = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'];
    const dir = dirs[(Math.round(ang / (Math.PI / 4)) + 8) % 8];
    const what = best.treasure ? best.treasure : best.hidden ? 'hollow ground' : best.kind === 'mineral' ? 'a crystal signal' : best.kind === 'decor' ? 'a small metallic object' : 'an ancient signal';
    g.toast(p, `📡 ${what} ~${Math.round(bd)}m ${dir}${best.treasure ? ' – dig with the spade' : best.hidden ? ' – Burrowlings might dig there' : ''}`, 'big');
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
  // ---------------------------------------------------------------- fishing
  /** Find open water in front of the player (3–9 m ahead). */
  waterAhead(p) {
    const H = this.game.world.height;
    for (const d of [6, 8, 4.5, 9.5]) { const x = p.pos.x + Math.sin(p.yaw) * d, z = p.pos.z + Math.cos(p.yaw) * d; if (H(x, z) < WORLD.seaLevel - 0.35) return { x, z }; }
    return null;
  }
  rod(p) {
    const g = this.game, f = p.fishing;
    if (!f) {
      if (p.loc !== 'world' || p.mode !== 'foot') { g.toast(p, 'Find a spot by the water to fish.'); return; }
      const w = this.waterAhead(p);
      if (!w) { g.toast(p, 'Face open water – the pier, the beach or the coast – to cast.'); return; }
      const bob = createProp('bobber', {}); bob.position.set(w.x, WORLD.seaLevel, w.z); g.scene.add(bob);
      const lineM = this._lineM || (this._lineM = new THREE.LineBasicMaterial({ color: '#F4EBD6', transparent: true, opacity: 0.85 })); // one shared material, not a new one per cast
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 10 }, () => new THREE.Vector3())), lineM);
      line.frustumCulled = false; g.scene.add(line);
      const bait = p.hasItem('bait'), wx = g.weather, h = g.state.hour;
      const dawnDusk = (h > 5 && h < 8) || (h > 17.5 && h < 20.5);
      const wait = (3 + Math.random() * 6) * (bait ? 0.5 : 1) * (wx && wx.raining() ? 0.75 : 1) * (dawnDusk ? 0.75 : 1) * (g.skills && g.skills.has(p, 'patience') ? 0.75 : 1) * (g.chapter3 && g.chapter3.tideLuck() ? 0.7 : 1) * (g.anglers ? g.anglers.waitMul(p, w) : 1);
      p.fishing = { phase: 'cast', t: 0, wait, bob, line, x: w.x, z: w.z, bait };
      p.anim.play('fish', Infinity); g.audio.sfx('swing', p.pos);
      p.toolCooldown = 0.35;
      return;
    }
    if (f.phase === 'bite') return this.catchFish(p);
    if (f.phase === 'wait' || f.phase === 'cast') { this.endFishing(p, 'You reel in. Nothing yet.'); }
  }
  pickFish(p) {
    const g = this.game, f = p.fishing, h = g.state.hour, wx = g.weather;
    const inZone = (z) => z === 'any' || (FISH_ZONES[z] && dist(f.x, f.z, FISH_ZONES[z][0], FISH_ZONES[z][1]) < FISH_ZONES[z][2]);
    const season = dateOf(g.state.day).month;
    const ok = Object.entries(FISH).filter(([, d]) => inZone(d.zone) && (d.season === undefined || d.season === season) && (!d.hours || inHoursSafe(h, d.hours)) && (!d.weather || (wx && (wx.raining() || wx.foggy()))));
    const big = g.skills && g.skills.has(p, 'bigCatch'), wt = (id, d) => d.weight * (big && id !== 'fish' ? 2 : 1);
    let tot = ok.reduce((a, [id, d]) => a + wt(id, d), 0), r = Math.random() * tot;
    for (const [id, d] of ok) { r -= wt(id, d); if (r <= 0) return id; }
    return 'fish';
  }
  catchFish(p) {
    const g = this.game, f = p.fishing, id = f.fish;
    if (f.bait && !(g.skills && g.skills.has(p, 'thrifty') && Math.random() < 0.5)) p.give('bait', -1);
    p.give(id, 1);
    const log = g.state.fishLog || (g.state.fishLog = {}); const first = !log[id]; log[id] = (log[id] || 0) + 1;
    g.state.stats.fish = (g.state.stats.fish || 0) + 1;
    this.endFishing(p, null);
    p.anim.play('celebrate', 1.0); g.audio.sfx(first ? 'discover' : 'coin', p.pos); g.input.rumble(p.source, 0.5, 140);
    if (first) { g.banner(p, ITEMS[id].name, FISH[id].text); p.rec.journal.unshift({ day: g.state.day, text: `Caught my first ${ITEMS[id].name}.` }); p.rec.xp.explorer += 3; }
    else g.toast(p, `🎣 ${ITEMS[id].name}! (+1)`);
    g.bus.emit('fishCaught', { p, id });
    if (id === 'moonscale') g.share(p, `${p.name} caught the legendary Moonscale!`);
  }
  endFishing(p, msg) {
    const g = this.game, f = p.fishing; if (!f) return;
    g.scene.remove(f.bob); g.scene.remove(f.line); f.line.geometry.dispose();
    p.fishing = null; p.fishHint = null; p.anim.stopAction('fish');
    if (msg) g.toast(p, msg);
  }
  updateFishing(p, dt) {
    const g = this.game, f = p.fishing;
    if (p.loc !== 'world' || p.mode !== 'foot' || p.menuOpen || p.dialog || Math.abs(p.input.mx) + Math.abs(p.input.my) > 0.4) return this.endFishing(p, null);
    f.t += dt;
    const sea = WORLD.seaLevel, tt = g.time;
    let bobY = sea + Math.sin(tt * 2.2 + f.x) * 0.03;
    if (f.phase === 'cast' && f.t > 0.6) { f.phase = 'wait'; f.t = 0; g.audio.sfx('splash', f.bob.position); }
    else if (f.phase === 'wait') {
      if (f.t > f.wait - 1.2 && Math.random() < dt * 3) f.nib = 0.25; // nibbles before the bite
      if (f.nib > 0) { f.nib -= dt; bobY -= 0.06; }
      if (f.t > f.wait) { f.phase = 'bite'; f.t = 0; f.fish = this.pickFish(p); f.window = FISH[f.fish].window; p.fishHint = '[tool] Bite! Reel in!'; g.audio.sfx('splash', f.bob.position); g.input.rumble(p.source, 0.6, 180); }
    } else if (f.phase === 'bite') {
      bobY = sea - 0.16 + Math.sin(tt * 30) * 0.04;
      if (f.t > f.window) { this.endFishing(p, 'It got away… Press [tool] the moment the float dips.'); return; }
    }
    f.bob.position.y = bobY;
    // line: sagging curve from the rod tip to the float
    const tip = new THREE.Vector3(0, 1.75, 0);
    const held = p.ch.held; if (held) held.localToWorld(tip); else tip.set(p.pos.x, p.pos.y + 2, p.pos.z);
    const pos = f.line.geometry.attributes.position, b = f.bob.position;
    for (let i = 0; i < 10; i++) { const k = i / 9; pos.setXYZ(i, tip.x + (b.x - tip.x) * k, tip.y + (b.y + 0.06 - tip.y) * k - Math.sin(k * Math.PI) * (f.phase === 'bite' ? 0.05 : 0.45), tip.z + (b.z - tip.z) * k); }
    pos.needsUpdate = true;
  }
  update(dt) {
    for (const p of this.game.players) if (p && p.fishing) this.updateFishing(p, dt);
    for (const f of this.fx) { f.t += dt; const k = f.t / f.dur; f.m.scale.setScalar(1 + k * f.maxR); f.m.material.opacity = 1 - k; f.m.visible = k < 1; }
    for (const f of this.fx.filter((x) => x.t > x.dur)) this.game.scene.remove(f.m);
    this.fx = this.fx.filter((x) => x.t <= x.dur);
    for (const p of this.game.players) if (p && p.scanPing) { p.scanPing.t -= dt; if (p.scanPing.t < 0) p.scanPing = null; }
  }
}
export { EQUIPMENT };
