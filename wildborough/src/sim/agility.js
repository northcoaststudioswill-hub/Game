// Pet agility course at the community park. Bring a companion along, stand at the start gate and send them round:
// a hoop, a tunnel, six weave poles and a jump, against the clock. Your job is to cheer them on – press Interact
// to shout encouragement for a burst of speed. Bond, energy and personality decide how fast they go, and some pets
// (the lazy, the independent) will refuse a jump now and then. Faster runs earn rosettes and prizes.
import * as THREE from 'three';
import { COMMONS } from '../world/layout.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus } from '../gen/geo.js';
import { clamp, fmtMoney } from '../core/util.js';

const X0 = 58, STEPS = [
  { k: 'hoop', name: 'Hoop', x: 63.5 }, { k: 'tunnel', name: 'Tunnel', x: 67.5, x1: 71.5 }, { k: 'weave', name: 'Weave poles', x: 74, x1: 81.2 }, { k: 'bar', name: 'Jump', x: 84.5 },
];
const FIN = 89, PAR = { dog: 10, cat: 12.5 };

export class Agility {
  constructor(game) {
    this.game = game; this.run = null;
    const W = game.world, [ax, az] = COMMONS.agility, y = this.y = W.height(73, az);
    this.z = az; const root = group(game.scene, { p: [0, y, 0], name: 'agility' });
    const arch = (x, color) => { for (const s of [-1, 1]) part(root, cyl(0.07, 0.08, 2.1, 8), M('enamel', color), { p: [x, 1.05, az + s * 1.1] }); part(root, roundedBox(0.12, 0.22, 2.5, 0.05), M('enamel', color), { p: [x, 2.15, az] }); part(root, sphere(0.1, 8, 6), M('brass'), { p: [x, 2.3, az] }); };
    arch(X0, 'teal'); arch(FIN, 'coral');
    // start/finish banners
    for (const [x, c] of [[X0, 'butter'], [FIN, 'rose']]) part(root, roundedBox(0.04, 0.36, 2.0, 0.03), M('ceramic', c), { p: [x, 1.9, az], cast: false });
    // hoop
    const hx = STEPS[0].x; for (const s of [-1, 1]) part(root, cyl(0.05, 0.06, 1.3, 8), M('enamel', 'midnight'), { p: [hx, 0.65, az + s * 0.8] });
    part(root, torus(0.55, 0.05, 8, 24), M('enamel', 'mustard'), { p: [hx, 0.95, az], r: [0, Math.PI / 2, 0] });
    // tunnel: a striped half-buried tube
    const t0 = STEPS[1].x, t1 = STEPS[1].x1;
    for (let i = 0; i < 8; i++) part(root, cyl(0.55, 0.55, (t1 - t0) / 8 + 0.01, 16, true), M('ceramic', i % 2 ? 'teal' : 'butter'), { p: [t0 + (i + 0.5) * (t1 - t0) / 8, 0.42, az], r: [0, 0, Math.PI / 2], s: [1, 1, 1.15] });
    for (const x of [t0, t1]) part(root, torus(0.55, 0.045, 6, 20), M('brass'), { p: [x, 0.42, az], r: [0, Math.PI / 2, 0], s: [1, 1.15, 1] });
    // weave poles
    this.poles = []; const w0 = STEPS[2].x; for (let i = 0; i < 6; i++) { const x = w0 + i * 1.2; part(root, cyl(0.025, 0.03, 1.0, 6), M('enamel', i % 2 ? 'coral' : 'cream'), { p: [x, 0.5, az] }); part(root, sphere(0.05, 8, 6), M('brass'), { p: [x, 1.02, az] }); }
    // bar jump
    const bx = STEPS[3].x; for (const s of [-1, 1]) part(root, cyl(0.04, 0.05, 1.0, 8), M('enamel', 'midnight'), { p: [bx, 0.5, az + s * 0.9] });
    for (let i = 0; i < 5; i++) part(root, roundedBox(0.05, 0.06, 1.8 / 5, 0.01), M('enamel', i % 2 ? 'cream' : 'coral'), { p: [bx, 0.62, az - 0.9 + (i + 0.5) * 0.36] });
    // start gate sign + cheer flags
    const sign = group(root, { p: [X0 - 1.2, 0, az - 1.7] });
    part(sign, cyl(0.04, 0.05, 1.4, 8), M('enamel', 'midnight'), { p: [0, 0.7, 0] }); part(sign, roundedBox(0.7, 0.5, 0.05, 0.06), M('enamel', 'teal'), { p: [0, 1.5, 0], r: [0, -0.5, 0] }); part(sign, sphere(0.13, 10, 8), M('ceramic', 'butter'), { p: [0, 1.5, 0.04] });
    W.col.add({ type: 'circle', x: X0 - 1.2, z: az - 1.7, r: 0.2, y0: y - 1, y1: y + 2 });
    game.interactions.add({ id: 'agility_start', pos: { x: X0 - 1.4, y, z: az - 0.7 }, r: 2.6, prio: 0.45, label: (p) => this.startLabel(p), act: (p) => this.start(p) });
    game.interactions.add({ id: 'agility_cheer', pos: () => (this.run && this.run.phase === 'go' ? this.run.owner.pos : null), r: 4, prio: 4, label: (p) => (this.run && this.run.owner === p && this.run.phase === 'go' ? '📣 Cheer them on!' : null), act: (p) => this.cheer(p) });
  }
  get data() { const st = this.game.state, d = st.park || (st.park = {}); d.agility = d.agility || { best: {}, runs: 0, ribbons: 0, paid: {} }; return d.agility; }
  petFor(p) { const P = this.game.pets; if (!P) return null; let best = null, bd = 14; for (const q of P.list) if (q.loc === 'world' && P.leaderOf(q) === p && q.rec.mode !== 'stay') { const d = Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z); if (d < bd) { bd = d; best = q; } } return best; }
  startLabel(p) { if (this.run) return null; const q = this.petFor(p); return q ? `🐾 Run the agility course with ${q.rec.name}` : '🐾 Pet agility course (bring a companion along)'; }
  start(p) {
    const g = this.game, q = this.petFor(p); if (this.run) return;
    if (!q) { g.toast(p, 'Agility is for pairs! Bring a pet along (talk to them and choose "Come along").'); return; }
    if (q.rec.needs.energy < 0.25) { g.toast(p, `${q.rec.name} is too tired for a run. Let ${hisHer(q)} rest first.`); return; }
    if (q.task && q.task.type === 'fetch') g.pets.endFetch(q);
    q.task = null; q.goal = null; q.settle = false; q.loot = null;
    this.run = { pet: q, owner: p, phase: 'ready', t: 0, time: 0, u: X0 - 1.4, v: 0, faults: 0, done: {}, boost: 0, cd: 0, refuse: 0, step: 0, hidden: false };
    q.agil = this.run; q.pos.set(X0 - 1.4, g.world.height(X0, this.z), this.z); q.yaw = Math.PI / 2; q.state = 'sit'; q.view.root.visible = true;
    g.audio.sfx('chime'); g.banner(p, '🐾 Agility', `${q.rec.name} lines up at the start. Cheer them on with Interact for bursts of speed.`);
  }
  cheer(p) {
    const R = this.run; if (!R || R.cd > 0) return; R.boost = 2.2; R.cd = 1.4; p.anim.play('celebrate', 0.8); this.game.audio.sfx('cheer', p.pos);
    R.pet.view.root.visible && (R.pet.state = 'zoom');
  }
  end(why) {
    const g = this.game, R = this.run; if (!R) return; this.run = null; const q = R.pet, o = R.owner, r = q.rec; q.agil = null; q.view.root.visible = true; q.stateT = 0; q.goal = null;
    if (why !== 'done') { q.state = 'idle'; g.toast(o, 'The run was called off.'); return; }
    const kind = r.look.kind, T = R.time + R.faults * 3, par = PAR[kind] * (g.pets.has(r, 'playful') ? 1 : 1.05), D = this.data;
    const stars = T <= par * 0.85 ? 3 : T <= par * 1.15 ? 2 : T <= par * 1.6 ? 1 : 0;
    const first = D.paid[r.id] !== g.state.day, pay = Math.round([8, 25, 50, 90][stars] * (first ? 1 : 0.3));
    D.paid[r.id] = g.state.day; D.runs++; if (stars === 3) D.ribbons++; if (!D.best[r.id] || T < D.best[r.id]) D.best[r.id] = T;
    g.state.funds += pay; r.needs.fun = Math.min(1, r.needs.fun + 0.4); r.needs.energy = Math.max(0, r.needs.energy - 0.2);
    if (g.pets.daily(r, 'agility', o.slot)) g.pets.addBond(q, o.slot, 1 + stars * 0.4);
    q.state = 'happy'; q.stateT = 3; g.pets.voice(kind, q.pos, 1); o.anim.play('celebrate', 1.4);
    g.audio.sfx(stars >= 2 ? 'discover' : 'chime');
    g.banner(o, `🐾 ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} ${T.toFixed(1)} s`, `${r.name}: ${R.time.toFixed(1)} s + ${R.faults} fault${R.faults === 1 ? '' : 's'} · ${['A wobbly first lap.', 'Nicely done.', 'A great run!', 'A blistering run – rosette!'][stars]} +${fmtMoney(pay)}${D.best[r.id] === T ? ' · personal best' : ''}`);
    if (g.cozy) g.cozy.tick('agility');
    g.bus.emit('agilityRun', { stars });
  }
  /** Called from Pets.updatePet while the pet is on the course. */
  drive(q, o, dt) {
    const g = this.game, R = this.run; if (!R || R.pet !== q) { q.agil = null; return; }
    const r = q.rec, cat = r.look.kind === 'cat', y = this.y, z = this.z;
    if (!g.isHere(R.owner) || o.loc !== 'world' || Math.hypot(o.pos.x - 70, o.pos.z - z) > 45) { this.end('abandoned'); return; }
    R.t += dt; R.cd = Math.max(0, R.cd - dt); R.boost = Math.max(0, R.boost - dt);
    let state = 'sit', speed = 0, lift = 0, zOff = 0;
    if (R.phase === 'ready') {
      if (R.t > 3.2) { R.phase = 'go'; R.t = 0; g.audio.sfx('chime'); g.toast(o, '🐾 Go!'); } else if (R.t > 0.8 && Math.floor(R.t * 2) !== Math.floor((R.t - dt) * 2) && Math.floor(R.t) !== Math.floor(R.t - dt)) g.toast(o, `${3 - Math.floor(R.t)}…`);
      state = R.t > 2.4 ? 'bow' : 'sit';
    } else if (R.phase === 'go') {
      R.time += dt;
      const lv = g.pets.level(r), base = (cat ? 4.0 : 5.2) * (0.78 + lv * 0.06) * (0.7 + 0.3 * r.needs.energy) * (g.pets.has(r, 'lazy') ? 0.88 : 1) * (g.pets.has(r, 'playful') ? 1.08 : 1);
      const st = STEPS[R.step];
      const slow = st && st.k === 'weave' && R.u > st.x - 0.5 && R.u < st.x1 + 0.5 ? 0.55 : st && st.k === 'tunnel' && R.u > st.x - 0.3 && R.u < st.x1 ? 0.85 : st && (st.k === 'hoop' || st.k === 'bar') && Math.abs(R.u - st.x) < 1.6 ? 0.8 : 1;
      const v0 = base * (R.boost > 0 ? 1.4 : 1) * slow;
      const nextX = st ? st.x - (st.k === 'hoop' || st.k === 'bar' ? 1.1 : 0.1) : FIN;
      if (R.refuse > 0) { R.refuse -= dt; state = 'sit'; speed = 0; if (R.refuse <= 0) { R.faults++; R.pass = true; } }
      else {
        R.v += (v0 - R.v) * Math.min(1, dt * 5); speed = R.v; R.u += R.v * dt; state = 'walk';
        // jumps: a hesitant pet may refuse the first time
        if (st && (st.k === 'hoop' || st.k === 'bar') && R.u >= nextX && !R.pass) { const hesitant = g.pets.has(r, 'lazy') || g.pets.has(r, 'independent') || g.pets.has(r, 'timid') || r.needs.energy < 0.4; if (Math.random() < (hesitant ? 0.3 : 0.07) / (1 + lv * 0.4)) { R.refuse = 1.4; R.u = nextX; R.v = 0; g.toast(o, `${r.name} stops and looks at the ${st.name.toLowerCase()}…`); } else R.pass = true; }
        if (st && st.k === 'hoop' || st && st.k === 'bar') { if (R.pass !== undefined && Math.abs(R.u - st.x) < 1.15) lift = Math.max(0, Math.cos((R.u - st.x) / 1.15 * Math.PI / 2)) * (st.k === 'hoop' ? 0.6 : 0.75); }
        if (st && st.k === 'tunnel') { if (R.u > st.x + 0.2 && R.u < st.x1 - 0.2) R.hidden = true; else R.hidden = false; }
        if (st && st.k === 'weave') { const lw = (R.u - st.x) / 1.2; if (R.u > st.x - 0.4 && R.u < st.x1 + 0.4) zOff = Math.sin(clamp(lw, 0, 6) * Math.PI) * 0.4 * (R.u > st.x && R.u < st.x1 ? 1 : 0); }
        // finished this obstacle?
        const xEnd = st ? (st.x1 !== undefined ? st.x1 + 0.9 : st.x + 1.3) : 0;
        if (st && R.u > xEnd) { R.done[st.k] = true; R.step++; R.pass = false; R.hidden = false; if (!(R.step >= STEPS.length)) g.audio.sfx('tick', q.pos); }
        if (R.step >= STEPS.length && R.u >= FIN) { R.phase = 'finish'; R.t = 0; speed = 0; }
      }
    }
    if (R.phase === 'finish') { state = 'happy'; speed = Math.max(0, R.v * 0.6); R.v *= 0.9; R.u += R.v * dt * 0.5; if (R.t > 1.4) { this.end('done'); return; } }
    q.pos.set(R.u, g.world.height(R.u, z) , z + zOff); q.yaw = Math.PI / 2 + (zOff ? Math.cos((R.u - 74) / 1.2 * Math.PI) * 0.6 * Math.sign(1) : 0);
    q.view.root.visible = !R.hidden;
    q.view.update(dt, { speed, state: state === 'walk' ? 'walk' : state, look: 0 });
    q.view.root.position.set(q.pos.x, q.pos.y + lift, q.pos.z); q.view.root.rotation.y = q.yaw;
  }
  hud(p) {
    const R = this.run; if (!R || R.owner !== p) return '';
    const left = R.phase === 'ready' ? 'Get ready…' : `⏱ ${R.time.toFixed(1)} s`, chips = STEPS.map((s) => `<span class="dn-tk ${R.done[s.k] ? '' : 'dim'}">${R.done[s.k] ? '✓' : '·'} ${s.name}</span>`).join('');
    return `<div class="dn-top"><b>🐾 ${R.pet.rec.name}</b><span>${left}</span><span>faults ${R.faults}</span>${R.boost > 0 ? '<span class="dn-streak">go go go!</span>' : ''}</div><div class="dn-row">${chips}<span class="dn-tk dim">Interact to cheer</span></div>`;
  }
}
const hisHer = (q) => (q.rec.look.kind === 'cat' ? 'her' : 'his');
