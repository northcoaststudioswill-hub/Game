/**
 * Post for high places. Some mornings one of the letters says “top window” on it. The slot by the door will do: it always has. Over
 * the tops it's quicker, and somebody is sitting up there with the window open.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { KEY_OF } from '../cast.js';

/** House: [index, across its front, behind it]: a dry place by the skylight. */
const TOP = { 'Tallow House': [2, -1.6, -5.0], 'Weller House': [4, 1.4, -4.6], 'Clockmaker Court': [6, 1.0, -5.4], 'Lantern House': [8, 2.4, -5.2], Copperleaf: [10, 1.8, -5.4], 'Sundial House': [11, -1.4, -4.6] };
const THANKS = {
  any: ['A hand comes out of the skylight, takes it, and pats you on the boot.', '“Oh! It’s you that comes that way,” says the window. “I’d wondered whose knees those were.”', 'The window’s open and there’s a biscuit on the sill, with a saucer over it, on account of the pigeons.'],
  ulric: 'Ulric takes it, and looks at his watch, and then at the street, and then writes something down that seems to please him.', lunet: 'Lunet has it before you’ve let go. “Your hem,” she says, and does it there and then, leaning out.', casimir: 'Casimir accepts it on a small tray. He has clearly been sitting there with a small tray.', perrin: '“Friend! To the ROOF! I could charge for this!” He thinks about it. “I shan’t, though.”', quill: 'Quill takes it and gives you a number. It’s how many slates there are. You’d wondered.', brann: '“Left foot,” says Brann, without looking up. “…Good.”', vesna: 'Vesna takes it. She hasn’t seen you. She hasn’t seen you so carefully that she’s moved the flowerpots.', tamsin: 'Tamsin’s head comes out upside down, which isn’t possible, and then it’s gone, and so is the letter.', hollis: 'Hollis signs for it. It doesn’t need signing for. He’s kept a page.', kesh: '“Anselm used to knock with his heel,” says Kesh, and waits, until you do.',
};

export class HighPost {
  constructor(high) { this.H = high; this.G = high.G; this.box = null; }
  /** Today's, once the sack has been made up: one letter that would have gone through a slot anyway. */
  _pick() {
    const G = this.G, J = G.courier, S = this.H.S; if (S.hp === G.day) return; S.hp = G.day; if (G.day < 6 || G.day >= 100) return;
    const l = J.jobs.filter((j) => ['table', 'carrying'].includes(j.state) && j.day === G.day && J.through(j) && !j.high && ((c) => c && !c.stopped && c.home && TOP[c.home.name] && !G.still.taken(`house:${c.home.name}`))(J.byId(j.to))); if (!l.length) return; l[(G.day * 7) % l.length].high = 1;
  }
  spot(j) { const c = this.G.courier.byId(j.to), t = c?.home && TOP[c.home.name]; return t ? (this.at ||= {})[c.home.name] ||= this.H.at(t) : null; }
  get jobs() { return this.G.courier.carrying().filter((j) => j.high && !this.G.courier.byId(j.to)?.stopped && this.spot(j)); }
  tick() {
    const G = this.G; if (G.frame % 10) return; if (G.started && !G.dialog) this._pick(); const p = G.player.pos, l = this.jobs, j = l.sort((a, b) => this.spot(a).distanceTo(p) - this.spot(b).distanceTo(p))[0]; this.cur = j || null;
    if (j) { this.box ||= this._box(); const at = this.spot(j); this.box.position.copy(at); this.box.rotation.y = Math.atan2(-at.x, -at.z); this.box.updateMatrixWorld(); } if (this.box) this.box.visible = !!j && G.rooms.outdoors && G.camera.position.y > 3;
  }
  /** An arrow to it, once she's up there. */
  arrow() { const j = this.cur; if (j && this.G.player.move.high && j.state === 'carrying') this.G.arrows.put('top-window', 'deliver', this._v ||= new THREE.Vector3(), 'Top window'), this._v.copy(this.spot(j)).setY(this.spot(j).y + 1.1); }
  prompt(p) {
    const j = this.jobs.find((q) => this.spot(q).distanceTo(p) < 1.9); if (!j) return null; const J = this.G.courier, c = J.byId(j.to);
    return { label: `Hand it in at the top, for ${J.first(j.to)}`, act: () => { const G = this.G, k = KEY_OF[c.dna.id]; J.complete(j, false, 'high'); J.round.bump(j, 1); G.bond(c, 1.1, 'got'); const P = G.player; P.energy = Math.min(P.cap(G.reserveNow()), P.energy + 0.05); G.sound.fx?.('paper', { gain: 0.5 }); G.rumble(0.15, 0.35, 120); P.body.overlay('point', 0.1); G.later(500, () => P.body.anim.overlay?.name === 'point' && P.body.overlay(null, 0.3)); this.H.S.tops = (this.H.S.tops || 0) + 1; G.toast(THANKS[k] || THANKS.any[(G.day + c.dna.seed) % 3]); G.save(); } };
  }
  journal() { return this.jobs.map((j) => `“Top window”, it says on the letter for ${this.G.courier.first(j.to)}. The slot will do. It’s quicker over the tops.`); }
  /** A basket on the ridge, with a flag up. */
  _box() {
    const b = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), g = mergeGeometries([b(0.36, 0.03, 0.26, 0, 0.42, 0), b(0.03, 0.2, 0.26, 0.17, 0.52, 0), b(0.03, 0.2, 0.26, -0.17, 0.52, 0), b(0.36, 0.2, 0.03, 0, 0.52, 0.12), b(0.36, 0.2, 0.03, 0, 0.52, -0.12), b(0.05, 0.42, 0.05, 0, 0.2, 0), b(0.02, 0.5, 0.02, 0.17, 0.8, 0.12), b(0.2, 0.13, 0.012, 0.27, 0.97, 0.12)]);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#c79a4a', roughness: 0.6 })); m.name = 'top window'; m.castShadow = true; m.visible = false; this.G.scene.add(m); return m;
  }
}
