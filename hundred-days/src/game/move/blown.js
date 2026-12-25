/**
 * Letters the wind has had since the Post shut (`G.action.blown`): caught on sills and ledges, a storey or two up, where anybody can
 * see them from the street and nobody has gone to get them. Three on every day that's played, always somewhere she can climb to
 * (scale.js). She doesn't open them; she reads the outside, and puts them through the right door. Each is a breath of wind and a little
 * from whoever it was for; every fifth is another turn in her spring (fight.extra). The first is the first day's (script.js, `blown`).
 * An action module: see action.js.
 */
import * as THREE from 'three';
import { makeRng } from '../../core/rng.js';
import { iconSprite } from '../ui/icons.js';

const PLAYED = [1, 2, 6, 10, 14, 22, 30, 40, 50, 60, 70, 80, 90, 96], EACH = 3, V = () => new THREE.Vector3();
/** [who it's for, what it says on the outside] */
const OUTSIDE = [
  ['dmitri', 'It’s for Dmitri Lattimer. On the back, in pencil: “The one about the bishop, WITH the ending.” It has been rained on. You can’t read the ending.'],
  ['odile', 'It’s for Odile Ember. It says URGENT, and under that, smaller, “ish”.'],
  ['perrin', 'It’s for Perrin Fallow. Somebody has written “NOT A BILL” on it, so it’s a bill.'],
  ['lunet', 'It’s for Lunet Sallow. It’s been sewn shut.'],
  ['hollis', 'It’s for Hollis Quarry, from Hollis Quarry. “Don’t forget,” it says, and then nothing.'],
  ['ulric', 'It’s for Ulric Voss. The address has a footnote.'],
  ['vesna', 'It’s for Sergeant Hask. “Sergeant” has been crossed out, and then put back.'],
  ['tamsin', 'It’s for Tamsin Whitlock. It only says “the fast one”. It got as far as here.'],
  ['bastien', 'It’s for Bastien Rook. There’s a map on it of how to get from the street door to the letterbox.'],
  ['ione', 'It’s for Ione Gearing. There are four stamps on it, and they’re perfectly level.'],
  ['brann', 'It’s for Brann Okafor-Hale. There’s a thumb-print on it, in oil. It’s his. It’s been sent back.'],
  ['fen', 'It’s for Fen Dunmore. “No need to reply,” it says. “You never do. I know you’re busy. Love.”'],
  ['quill', 'It’s for Quill Dunmore, by name. It’s the first they’ve ever had. It’s from a seed merchant.'],
  ['kesh', 'It’s for the Keeper of the Heartwell. There hasn’t been one of those for some time. You know where Kesh lives.'],
  ['casimir', 'It’s for Lord Vantreuil. It smells of soup. It’s an invitation.'],
  ['penwick', 'It’s for Auberon Penwick. The handwriting’s so good that it’s taken you until now to see it’s an insult.'],
  ['rosamund', 'It’s for Rosamund Sallow. “Put it under the lamp,” it says, “they’ll find it.”'],
  ['corra', 'It’s for Corra, on the crates. Somebody has put “Esq.”'],
  ['jory', 'It’s for Jory Tench. It’s got a bun in it. It had a bun in it.'],
  ['mina', 'It’s for Mina Sexton. There’s nothing on it but the time.'],
];

export class Blown {
  constructor(game) { this.game = this.G = game; this.S = this._fresh(); this.list = []; this.t = 0; this.key = ''; }
  _fresh() { return { n: 0, got: {}, first: false, seen: false }; }
  /** Turns in her spring that these have come to. */
  get turns() { return Math.floor(this.S.n / 5); }

  /** Where today's are: the same however often it's asked. */
  _lay() {
    const G = this.G, W = G.world, M = G.player.move, day = G.day, key = `${day}:${G.loop?.life || 1}`; if (key === this.key) return; this.key = key; this.list = []; if (!PLAYED.includes(day)) return this._show();
    const r = makeRng(day * 7919 + (G.loop?.life || 1) * 131), near = W.fronts.faces.filter((f) => Math.hypot(f.s.x, f.s.z) < (day < 10 ? 20 : 47)); const pool = near.map((f) => [r.next(), f]).sort((a, b) => a[0] - b[0]).map((e) => e[1]);
    if (day === 1) { pool.length = 0; const f = W.buildings.find((b) => b.name === 'The Slack Spring'), q = W.fronts.faces.find((e) => Math.hypot(e.s.x - f.pos.x, e.s.z - f.pos.z) < 1); if (q) pool.push(q); }
    for (const f of pool) {
      if (this.list.length >= (day === 1 ? 1 : EACH)) break; M._wayUp(f); // up from the street, hold by hold, as she would go: one of those
      const starts = f.holds.filter((h) => h.y > f.y0 + 1.3 && h.y < f.y0 + 3.4 && h.far < Infinity); if (!starts.length) continue; let h = starts[Math.floor(r.next() * starts.length)]; const way = []; for (let n = 0; h && n < 12; n++) { if (h.y > f.y0 + 3.3 && h.y < f.y0 + (day === 1 ? 5 : 10) && h.b - h.a > 0.4) way.push(h); h = h.via; } if (!way.length) continue;
      const w = way[Math.floor(r.next() * way.length)], m = Math.min(0.25, (w.b - w.a) / 2), u = w.a + m + r.next() * (w.b - w.a - 2 * m), s = f.s, d = Math.max(0.12, w.out + 0.0), id = `${key}:${this.list.length}`; const pos = new THREE.Vector3(s.x + f.tx * u + f.nx * d, w.y + 0.1, s.z + f.tz * u + f.nz * d);
      if (G.still && G.still.near(pos) < 3) continue; this.list.push({ id, pos, yaw: Math.atan2(f.nx, f.nz), foot: new THREE.Vector3(s.x + f.tx * u + f.nx * 3.4, f.y0, s.z + f.tz * u + f.nz * 3.4), got: !!this.S.got[id] });
    }
    this._show();
  }
  /** The nearest not yet fetched, or null. */
  get next() { const p = this.G.player.pos; this._lay(); return this.list.filter((q) => !q.got).sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p))[0] || null; }

  _show() {
    if (!this.mesh) {
      const c = document.createElement('canvas'); c.width = 96; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#f6eedb'; g.fillRect(0, 0, 96, 64); g.strokeStyle = '#2f5f9e'; g.lineWidth = 5; g.setLineDash([9, 7]); g.strokeRect(3, 3, 90, 58); g.setLineDash([]); g.strokeStyle = '#6a5f50'; g.lineWidth = 3; for (const [y, w] of [[26, 44], [36, 52], [46, 30]]) { g.beginPath(); g.moveTo(20, y); g.lineTo(20 + w, y); g.stroke(); } g.fillStyle = '#4f9a6a'; g.fillRect(70, 11, 14, 16);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const geo = new THREE.PlaneGeometry(0.52, 0.35).translate(0, 0.175, 0);
      this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide, emissive: '#fff3d8', emissiveMap: t, emissiveIntensity: 0.3 }), EACH); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.name = 'blown letters'; this.G.scene.add(this.mesh);
    }
    this.mesh.count = this.list.length; this._flap(true);
  }
  _flap(all) {
    const M = this.mesh, t = this.t, m = (this._m ||= new THREE.Matrix4()), q = (this._q ||= new THREE.Quaternion()), e = (this._e ||= new THREE.Euler(0, 0, 0, 'YXZ')), one = (this._1 ||= V()); let any = 0; void all;
    this.list.forEach((l, i) => { const w = Math.max(0, Math.sin(t * 0.9 + i * 2)) ** 3; e.set(-0.12 + 0.5 * w * Math.sin(t * 13 + i), l.yaw + 0.25 * w * Math.sin(t * 7), 0.14 + 0.16 * w * Math.sin(t * 11)); m.compose(l.pos, q.setFromEuler(e), one.setScalar(l.got ? 0.0001 : 1)); M.setMatrixAt(i, m); if (!l.got) any++; }); M.instanceMatrix.needsUpdate = true; M.visible = any > 0 && !this.G.room;
    if (!this.marks) { this.marks = Array.from({ length: EACH }, () => { const s = iconSprite('deliver', 0.85); s.visible = false; this.G.scene.add(s); return s; }); } // from the street, a mark over it
    const p = this.G.player.pos; this.marks.forEach((s, i) => { const l = this.list[i], d = l ? l.pos.distanceTo(p) : 99; s.visible = M.visible && !!l && !l.got && d < 26 && !this.G.action.strays?.cur && !this.G.fight?.busy; if (s.visible) s.position.copy(l.pos).setY(l.pos.y + 0.85 + 0.05 * Math.sin(t * 2.4 + i)); });
  }

  update(dt, ctx) {
    this.t += dt; const G = this.G, P = G.player; if (this.key !== `${ctx.day}:${G.loop?.life || 1}`) this._lay(); if (!this.mesh || !this.list.length || G.room) { if (this.mesh) this.mesh.visible = false; for (const s of this.marks || []) s.visible = false; return; } if (ctx.frame % 2 === 0) this._flap(); if (G.dialog || G.fadeTo) return;
    if (ctx.day === 1 && !this.told && G.campaign.S.done.round && !this.S.first && P.state === 'free') { this.told = true; G.toast('There’s a letter up on the front of The Slack Spring. The wind’s had it since the spring. <b>Run at the wall, press {leap}, and keep pushing.</b>', { urgent: true }); }
    const p = P.pos; for (const l of this.list) {
      if (l.got) continue; const d = Math.hypot(l.pos.x - p.x, l.pos.z - p.z), y = l.pos.y - p.y; if (d < 0.95 && y > -0.5 && y < 2.4 && (P.state === 'move' || P.move.high)) { this._take(l); break; }
      if (!this.S.seen && ctx.day > 1 && d < 13 && P.state === 'free' && !G.ui.notices.now && ctx.frame % 20 === 0) { this.S.seen = true; G.toast('There’s a letter up there, on a ledge. The wind’s had it since the Post shut. <b>Run at the wall, and press {leap}.</b>'); }
    }
  }
  _take(l) {
    const G = this.G, S = this.S; l.got = true; S.got[l.id] = 1; S.n++; S.first = true; G.player.energy = Math.min(G.player.cap(G.reserveNow()), G.player.energy + 0.07); G.sound.fx?.('paper', { gain: 0.6 }); G.rumble(0.12, 0.4, 130); this._flap();
    const left = OUTSIDE.filter(([k]) => { const c = G.campaign.c(k); return c && !c.stopped && !(S.read ||= {})[k]; }), [k, line] = left.length ? left[(G.day * 5 + S.n * 7) % left.length] : [null, 'You know the hand, by now. You know the door as well.']; if (k) { S.read[k] = 1; const c = G.campaign.c(k); G.bond(c, 1.2, 'letter', true); }
    const turn = S.n % 5 === 0; G.toast(`${line}${turn ? ' <b>That’s five. You climb like somebody with another turn in their spring, and you have.</b>' : ''}`, { icon: 'deliver', page: null }); G.save();
  }

  journal() { return []; }
  save() { return this.S; }
  load(s) { this.S = { ...this._fresh(), ...(s || {}) }; this.key = ''; }
  reset() { this.S = this._fresh(); this.key = ''; this.told = false; }
}
