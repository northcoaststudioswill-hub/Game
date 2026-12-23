/**
 * A small picture of everybody she knows: the real face, in the light of a window, made once and kept (`lhd-faces-2`). They are
 * taken while a menu is up and nothing else is being drawn, one at a time (stage.js `chores`), so nobody waits for them.
 *   of(c)  a picture to use in `background-image`, or null     want(list, then)  make the ones that are missing     forget()
 */
import * as THREE from 'three';
import { Post } from '../post.js';
const KEY = 'lhd-faces-2', PX = 144;
export class Faces {
  constructor(G) { this.G = G; this.all = {}; try { this.all = JSON.parse(localStorage.getItem(KEY) || '{}'); localStorage.removeItem('lhd-faces'); } catch (e) { /* */ } }
  forget() { this.all = {}; try { localStorage.removeItem(KEY); } catch (e) { /* */ } }
  of(c) { return this.all[c.dna.id] || null; }
  want(list, then) { const S = this.G.ui.stage; S.chores = list.filter((c) => !this.of(c) && c.body.near).map((c) => () => { try { this._make(c); then(c); } catch (e) { console.error(e); } }); }
  /** A square little picture of a shot, as pixels. */
  _look(shot) {
    const G = this.G, r = G.renderer; if (!this.post || this.post.level !== G.quality) { this.post?._free(); this.cam = new THREE.PerspectiveCamera(24, 1, 0.05, 60); this.post = new Post(r, G.scene, this.cam); this.post.setLevel(G.quality); }
    if (!this.t) { this.t = G.ui.stage._target(PX, PX); this.size = new THREE.Vector2(PX, PX); this.px = new Uint8Array(PX * PX * 4); this.cv ||= Object.assign(document.createElement('canvas'), { width: PX, height: PX }); }
    G.ui.stage._take(shot, this.t, true, { cam: this.cam, post: this.post, size: this.size }); r.readRenderTargetPixels(this.t, 0, 0, PX, PX, this.px); return this.px;
  }
  /** Can their face be seen from there, or is there a wall in the way? Looked at twice, with them and without. without: the same shot, and nobody in it. */
  clear(shot, without) {
    const at = (s) => ({ ...s, off: null, fov: 12, soft: 0 }), a = this._look(at(shot)).slice(), b = this._look(at(without)); let n = 0; for (let y = PX * 0.36 | 0; y < PX * 0.64; y += 2) for (let x = PX * 0.36 | 0; x < PX * 0.64; x += 2) { const i = (y * PX + x) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; } return n > 180; // of some 400
  }
  _make(c) {
    const px = this._look(this.G.ui.shots.person(c, { small: true })), g = this.cv.getContext('2d'), d = g.createImageData(PX, PX); for (let y = 0; y < PX; y++) d.data.set(px.subarray((PX - 1 - y) * PX * 4, (PX - y) * PX * 4), y * PX * 4); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; g.putImageData(d, 0, 0);
    this.all[c.dna.id] = this.cv.toDataURL('image/jpeg', 0.84); try { localStorage.setItem(KEY, JSON.stringify(this.all)); } catch (e) { /* full, or not allowed */ }
  }
  /** Nothing of it is needed once the menu is gone. */
  rest() { this.post?._free(); this.t?.dispose(); this.t = null; this.G.ui.stage.chores = null; }
}
