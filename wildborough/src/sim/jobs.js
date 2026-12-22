// Help Wanted: a board on the east side of the plaza with three small, relaxed odd jobs from residents each day.
//  • Paper round – drop the Wildborough Gazette at five front doors around town.
//  • Sweep the plaza – brush up the leaves and petals that blew in overnight.
//  • Water the planters – a watering-can round of the street planters by the shops.
//  • Wash the windows – give a shopfront a good scrub, three wipes a pane.
// Take one at a time; markers glint where the work is (and the compass points to the nearest). Pay on completion,
// plus a little friendship with whoever asked. Each job can be done once a day.
import * as THREE from 'three';
import { BUILDINGS } from '../world/layout.js';
import { NPCS } from '../data/npcs.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl } from '../gen/geo.js';
import { rng, fmtMoney } from '../core/util.js';
import { createProp } from '../gen/props.js';

const BX = 17.6, BZ = 13.1;
const NPC_NAME = Object.fromEntries(NPCS.map((n) => [n.id, n.name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0]]));
const SHOPS = ['cafe', 'store', 'bakery', 'inn'];
export const JOBS = {
  paper: { name: 'Paper round', icon: '📰', pay: 60, verb: 'Deliver the Gazette', hits: 1, givers: ['hollis', 'agnes', 'marlo'], text: 'Five copies of the Gazette, five front doors. The scooter helps.' },
  sweep: { name: 'Sweep the plaza', icon: '🧹', pay: 40, verb: 'Sweep up', hits: 2, givers: ['hollis', 'teddy', 'bettina'], text: 'Leaves and petals blew in overnight. Two good brushes a pile.' },
  water: { name: 'Water the planters', icon: '🪴', pay: 35, verb: 'Water the planter', hits: 1, givers: ['bettina', 'fennel', 'teddy'], text: 'The street planters outside the shops are thirsty.' },
  windows: { name: 'Wash the windows', icon: '🪟', pay: 45, verb: 'Scrub the window', hits: 3, givers: ['teddy', 'fennel', 'bettina', 'marlo'], text: 'Three wipes a pane until it squeaks.' },
};
const JOB_IDS = Object.keys(JOBS);
// thank-you letters from regulars: [jobs done for them, gift]
const THANKS = [[3, ['money', 60]], [7, 'keepsake'], [12, ['money', 200]]];
const KEEPSAKE = { hollis: 'stoneLantern', agnes: 'logBench', marlo: 'driftwoodArt', teddy: 'crateShelf', fennel: 'reedBasket', bettina: 'clayPlanter' };
const THANK_LINES = [
  (n) => `You've helped me out three times now and never once asked for more than the board said. Wildborough's lucky. A little extra, for the house fund. — ${n}`,
  (n) => `Seven odd jobs! I made you something to say thank you properly. It's in the box with this note – find it a nice spot. — ${n}`,
  (n) => `Twelve. I counted. Half the town thinks of you as the one to ask, and the other half just hasn't needed anything yet. Please take this. — ${n}`,
];
// [held prop, task pose, seconds the pose holds after each press]
const TOOL = { paper: ['newspaper', 'toss', 0.9], sweep: ['broom', 'sweep', 1.6], water: ['wateringCan', 'pour', 1.6], windows: ['cloth', 'scrub', 1.4] };

export class Jobs {
  constructor(game) {
    this.game = game; this.t = 0; this.marks = new THREE.Group(); this.marks.name = 'job_marks'; game.scene.add(this.marks); this.active = {};
    const y = game.world.height(BX, BZ), yaw = Math.atan2(6 - BX, 10 - BZ), b = group(game.scene, { p: [BX, y, BZ], r: [0, yaw, 0], name: 'help_wanted' });
    for (const s of [-1, 1]) part(b, cyl(0.06, 0.07, 2.1, 8), M('wood', 'rust'), { p: [s * 0.75, 1.05, 0] });
    part(b, roundedBox(1.7, 1.1, 0.1, 0.06), M('enamel', 'teal'), { p: [0, 1.45, 0] });
    part(b, roundedBox(1.56, 0.96, 0.04, 0.05), M('wood', 'sand'), { p: [0, 1.45, 0.05] });
    for (let i = 0; i < 3; i++) part(b, roundedBox(0.38, 0.5, 0.02, 0.02), M('porcelain', ['cream', 'butter', 'blush'][i]), { p: [-0.48 + i * 0.48, 1.42 + (i % 2) * 0.06, 0.08], r: [0, 0, (i - 1) * 0.07] });
    part(b, roundedBox(1.0, 0.22, 0.06, 0.05), M('enamel', 'mustard'), { p: [0, 2.12, 0.02] });
    game.world.col.add({ type: 'box', x: BX, z: BZ, hx: 0.85, hz: 0.15, rot: yaw, y0: y - 1, y1: y + 2.2 });
    const fx = BX + Math.sin(yaw) * 1.1, fz = BZ + Math.cos(yaw) * 1.1;
    game.interactions.add({ id: 'jobs_board', pos: { x: fx, y, z: fz }, r: 1.9, prio: 0.35, label: () => { const n = this.today().filter((j) => !this.data.done[j.id]).length; return `📌 Help Wanted · ${n ? `${n} odd job${n > 1 ? 's' : ''}` : 'all done today'}`; }, act: (p) => this.board(p) });
    for (const slot of [0, 1]) game.interactions.add({ id: 'job_spot' + slot, noAnim: true, pos: () => { const s = this.nearSpot(slot); return s ? { x: s.x, y: s.y, z: s.z } : null; }, r: 1.8, prio: 0.6, label: (p) => { if (p.slot !== slot) return null; const J = this.active[slot], s = this.nearSpot(slot); return J && s ? `${JOBS[J.id].icon} ${JOBS[J.id].verb}${s.label ? ` · ${s.label}` : ''}${JOBS[J.id].hits > 1 ? ` (${s.hits + 1}/${JOBS[J.id].hits})` : ''}` : null; }, act: (p) => this.work(p) });
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,246,216,1)'); gr.addColorStop(0.35, 'rgba(246,227,168,.8)'); gr.addColorStop(1, 'rgba(246,227,168,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    this.gem = new THREE.OctahedronGeometry(0.16, 0); this.gemM = new THREE.MeshBasicMaterial({ color: '#F6C445' });
    this.glint = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
    game.bus.on('newDay', () => { for (const s of [0, 1]) if (this.active[s]) this.drop(s, true); this.deliver(); });
  }
  get data() { const st = this.game.state, d = st.jobs || (st.jobs = {}); if (d.day !== st.day) { d.day = st.day; d.done = {}; } d.done = d.done || {}; d.total = d.total || 0; d.earned = d.earned || 0; return d; }
  today() {
    const day = this.game.state.day, r = rng(day * 131 + 7), ids = [...JOB_IDS].sort(() => r() - 0.5).slice(0, 3);
    return ids.map((id) => ({ id, giver: JOBS[id].givers[Math.floor(r() * JOBS[id].givers.length)], shop: SHOPS[Math.floor(r() * SHOPS.length)] }));
  }
  board(p) {
    const g = this.game, d = this.data, list = this.today(), mine = this.active[p.slot];
    const opts = list.map((j) => { const J = JOBS[j.id], taken = Object.values(this.active).some((a) => a.id === j.id); return {
      label: `${J.icon} ${J.name} · for ${NPC_NAME[j.giver] || j.giver}${d.done[j.id] ? ' ✓' : ''}`, disabled: !!d.done[j.id] || taken || !!mine,
      hint: d.done[j.id] ? 'Done today – thank you!' : taken ? 'Your partner is on this one' : mine ? 'Finish your current job first' : `${J.text} Pays ${fmtMoney(J.pay)}.`, fn: () => { g.dialogue.close(p); this.take(p, j); } }; });
    if (mine) opts.push({ label: `✖ Give up “${JOBS[mine.id].name}”`, fn: () => { this.drop(p.slot); g.dialogue.close(p); g.toast(p, 'No harm done – maybe tomorrow.'); } });
    opts.push({ label: 'Done', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Help Wanted', sub: `${d.total} jobs done · ${fmtMoney(d.earned)} earned`, sel: 0, options: opts, text: 'Little jobs for neighbours – no rush, no timer. New notes go up every morning.' };
  }
  take(p, j) {
    const g = this.game, W = g.world, H = W.height, spots = [], B = g.world.buildings, free = (x, z) => !W.col.resolve({ x, z }, 0.5, H(x, z), 1.5, 'world');
    if (j.id === 'paper') {
      const order = ['res1', 'res2', 'res3', 'inn', 'bakery', 'hall', 'lighthouse'].filter((id) => B[id]).sort(() => Math.random() - 0.5).slice(0, 5);
      for (const id of order) { const e = B[id]; spots.push({ x: e.door.x, z: e.door.z, y: e.y, label: (BUILDINGS.find((b) => b.id === id) || {}).name }); }
    } else if (j.id === 'sweep') {
      for (let i = 0; spots.length < 7 && i < 80; i++) { const a = Math.random() * Math.PI * 2, r = 7.5 + Math.random() * 6, x = 6 + Math.cos(a) * r, z = 10 + Math.sin(a) * r; if (free(x, z) && !spots.some((s) => Math.hypot(s.x - x, s.z - z) < 4)) spots.push({ x, z, y: H(x, z) }); }
    } else if (j.id === 'windows') {
      // panes along the shopfront you can actually stand at (café tables and planters crowd some of them)
      for (const id of [j.shop, ...SHOPS.filter((x) => x !== j.shop)]) {
        const b = BUILDINGS.find((q) => q.id === id); if (!b) continue;
        const fx = Math.sin(b.rot), fz = Math.cos(b.rot), rx = Math.cos(b.rot), rz = -Math.sin(b.rot), hw = (b.cfg.w || 8) / 2 - 0.8, d0 = (b.cfg.d || 7) / 2;
        const got = [];
        for (let o = -hw; o <= hw + 0.01 && got.length < 3; o += 0.5) {
          if (Math.abs(o) < 0.9) continue; // the door
          for (let dd = 0.9; dd <= 1.5; dd += 0.3) { const x = b.x + fx * (d0 + dd) + rx * o, z = b.z + fz * (d0 + dd) + rz * o; if (free(x, z)) { if (!got.some((q) => Math.hypot(q.x - x, q.z - z) < 1.4)) got.push({ x, z, y: H(x, z) + 1.2, label: b.name, face: b.rot + Math.PI }); break; } }
        }
        if (got.length >= 2) { spots.push(...got); break; }
      }
    } else {
      for (const id of SHOPS) {
        const b = BUILDINGS.find((q) => q.id === id), e = B[id]; if (!b || !e) continue;
        const fx = Math.sin(b.rot), fz = Math.cos(b.rot), rx = Math.cos(b.rot), rz = -Math.sin(b.rot), dx = e.door.x, dz = e.door.z;
        for (const o of [-2.6, 2.6]) { let x = dx + rx * o + fx * 0.6, z = dz + rz * o + fz * 0.6; for (let k = 0; k < 6 && !free(x, z); k++) { x += fx * 0.4; z += fz * 0.4; } spots.push({ x, z, y: H(x, z), label: b.name }); }
      }
    }
    for (const sp of spots) { const top = W.col.topAt(sp.x, sp.z, sp.y + 3, 'world'); if (top > sp.y - 0.5 && j.id !== 'windows') sp.y = Math.max(sp.y, top); }
    if (!spots.length) { g.toast(p, 'That job will have to wait.'); return; }
    const J = this.active[p.slot] = { ...j, spots: spots.map((s) => ({ ...s, hits: 0, done: false })) };
    for (const s of J.spots) { s.spr = new THREE.Mesh(this.gem, this.gemM); s.spr.scale.set(1, 1.5, 1); s.spr.position.set(s.x, s.y + 1.1, s.z); this.marks.add(s.spr); if (j.id === 'sweep') { s.pile = group(this.marks, { p: [s.x, s.y, s.z] }); for (let k = 0; k < 16; k++) part(s.pile, roundedBox(0.24, 0.02, 0.15, 0.006), M('ceramic', ['honey', 'rust', 'blush', 'butter'][k % 4]), { p: [(Math.random() - 0.5) * 0.9, 0.02 + k * 0.008, (Math.random() - 0.5) * 0.9], r: [0, Math.random() * 3, 0], cast: false }); } }
    this.pin(p);
    g.toast(p, `${JOBS[j.id].icon} ${JOBS[j.id].name} for ${NPC_NAME[j.giver] || j.giver}: ${J.spots.length} stop${J.spots.length > 1 ? 's' : ''}. Follow the glints.`);
  }
  pin(p) {
    const J = this.active[p.slot]; if (!J) return; const left = J.spots.filter((s) => !s.done);
    if (!left.length) { this.unpin(p); return; }
    const s = left.sort((a, b) => Math.hypot(a.x - p.pos.x, a.z - p.pos.z) - Math.hypot(b.x - p.pos.x, b.z - p.pos.z))[0];
    if (p.rec.pin && !p.rec.pin.job) return; // a place you pinned yourself stays pinned
    p.rec.pin = { job: true, x: s.x, z: s.z, name: `${JOBS[J.id].name}${s.label ? ' · ' + s.label : ''}` };
  }
  nearSpot(slot) {
    const J = this.active[slot], p = this.game.players[slot]; if (!J || !p || p.loc !== 'world') return null;
    let best = null, bd = 2.6; for (const s of J.spots) if (!s.done) { const d = Math.hypot(s.x - p.pos.x, s.z - p.pos.z); if (d < bd) { bd = d; best = s; } }
    return best;
  }
  work(p) {
    const g = this.game, J = this.active[p.slot], s = this.nearSpot(p.slot); if (!J || !s) return;
    const def = JOBS[J.id]; s.hits++;
    // face the work, pick up the right tool and get stuck in
    if (J.id === 'windows' && s.face !== undefined) p.yaw = s.face;
    else if (Math.hypot(s.x - p.pos.x, s.z - p.pos.z) > 0.3) p.yaw = Math.atan2(s.x - p.pos.x, s.z - p.pos.z);
    p.vel.set(0, p.vel.y, 0);
    const pose = TOOL[J.id]; p.holdFor(pose[0], pose[2]); if (J.id === 'paper') p.anim.play('toss', 0.7); else p.anim.keep(pose[1], pose[2] - 0.2);
    if (J.id === 'water') g.audio.tone(900, 0.25, { type: 'sine', vol: 0.03 }); else g.audio.sfx('tick');
    if (s.pile) s.pile.scale.setScalar(Math.max(0.01, 1 - s.hits / def.hits));
    if (g.toys && g.toys.sparks) for (let k = 0; k < 8; k++) g.toys.sparks.emit(s.x, s.y + 0.3, s.z, (Math.random() - 0.5) * 2, 1 + Math.random(), (Math.random() - 0.5) * 2, 0.5, J.id === 'water' ? 'sky' : 'butter', 5, 0.6);
    if (s.hits < def.hits) return;
    s.done = true; this.marks.remove(s.spr); if (s.pile) this.marks.remove(s.pile);
    if (J.id === 'paper') { const n = createProp('newspaper'); n.position.set(s.x, s.y + 0.05, s.z); n.rotation.set(0, Math.random() * 3, Math.PI / 2); this.game.scene.add(n); setTimeout(() => this.game.scene.remove(n), 90000); }
    const left = J.spots.filter((x) => !x.done).length;
    if (left) { g.toast(p, `${def.icon} ${left} to go.`); this.pin(p); return; }
    this.finish(p);
  }
  finish(p) {
    const g = this.game, J = this.active[p.slot], def = JOBS[J.id], d = this.data; delete this.active[p.slot]; this.unpin(p);
    d.done[J.id] = true; d.total++; d.earned += def.pay;
    g.addFunds(def.pay, `${def.name} for ${NPC_NAME[J.giver] || J.giver}`); g.npcs.befriend(J.giver, p.slot, 0.8);
    g.banner(p, `${def.icon} ${def.name} – done!`, `${NPC_NAME[J.giver] || J.giver} says thank you · +${fmtMoney(def.pay)}`);
    p.anim.play('celebrate', 1.2); if (g.cozy) g.cozy.tick('job');
    // whoever asked waves from wherever they are, if they can see you
    const n = g.npcs.list.find((q) => q.id === J.giver);
    if (n && n.visible && n.loc === 'world' && !n.talkingTo && Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z) < 30) { try { n.anim.play('wave', 1.6); n.ch.face.expression = 'happy'; n.exprT = 2; } catch (e) { /* no anim */ } }
    // regulars: help the same neighbour often enough and a thank-you letter turns up the next morning
    d.by = d.by || {}; const c = d.by[J.giver] = (d.by[J.giver] || 0) + 1, tier = THANKS.findIndex(([at]) => at === c);
    if (tier >= 0) { d.post = d.post || []; d.post.push({ giver: J.giver, tier }); g.toast(p, `✉️ ${NPC_NAME[J.giver]} has something to say – check the mailbox tomorrow.`); }
  }
  deliver() {
    const g = this.game, st = g.state.jobs; if (!st || !st.post || !st.post.length || !g.mail) return;
    for (const { giver, tier } of st.post) {
      const n = NPC_NAME[giver] || giver, gift = THANKS[tier][1] === 'keepsake' ? ['furn', KEEPSAKE[giver] || 'clayVase'] : THANKS[tier][1];
      g.mail.send({ from: (NPCS.find((q) => q.id === giver) || { name: n }).name, npc: giver, subject: 'Thank you, neighbour', text: THANK_LINES[tier](n), gift });
    }
    st.post = [];
  }
  drop(slot, quiet) { const J = this.active[slot]; if (!J) return; for (const s of J.spots) { this.marks.remove(s.spr); if (s.pile) this.marks.remove(s.pile); } delete this.active[slot]; const p = this.game.players[slot]; if (p && !quiet) this.unpin(p); }
  unpin(p) { if (p.rec.pin && p.rec.pin.job) p.rec.pin = null; }
  update(dt) { this.t += dt; this.pinT = (this.pinT || 0) - dt; if (this.pinT <= 0) { this.pinT = 2; for (const slot of Object.keys(this.active)) { const p = this.game.players[slot]; if (p && p.loc === 'world') this.pin(p); } } for (const J of Object.values(this.active)) for (const s of J.spots) if (!s.done) { s.spr.rotation.y = this.t * 2; s.spr.position.y = s.y + 1.2 + Math.sin(this.t * 2.5 + s.x) * 0.12; } }
  todayRow() { const d = this.data, left = this.today().filter((j) => !d.done[j.id]); return { label: `📌 Help Wanted · ${left.length ? left.map((j) => JOBS[j.id].icon + ' ' + JOBS[j.id].name).join(', ') : 'all done today'}`, sub: left.length ? `The board on the east side of the plaza · ${fmtMoney(left.reduce((a, j) => a + JOBS[j.id].pay, 0))} on offer` : 'New notes go up tomorrow morning.' }; }
}
