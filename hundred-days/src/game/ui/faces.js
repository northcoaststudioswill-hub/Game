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
  _make(c) {
    const G = this.G, r = G.renderer; if (!this.post || this.post.level !== G.quality) { this.post?._free(); this.cam = new THREE.PerspectiveCamera(24, 1, 0.05, 60); this.post = new Post(r, G.scene, this.cam); this.post.setLevel(G.quality); }
    if (!this.t) { this.t = new THREE.WebGLRenderTarget(PX, PX, { depthBuffer: false, generateMipmaps: false, colorSpace: r.outputColorSpace, internalFormat: 'RGBA8' }); this.t.isXRRenderTarget = true; this.size = new THREE.Vector2(PX, PX); this.px = new Uint8Array(PX * PX * 4); this.cv = Object.assign(document.createElement('canvas'), { width: PX, height: PX }); }
    this.G.ui.stage._take(G.ui.shots.person(c, { small: true }), this.t, true, { cam: this.cam, post: this.post, size: this.size }); r.readRenderTargetPixels(this.t, 0, 0, PX, PX, this.px);
    const g = this.cv.getContext('2d'), d = g.createImageData(PX, PX); for (let y = 0; y < PX; y++) d.data.set(this.px.subarray((PX - 1 - y) * PX * 4, (PX - y) * PX * 4), y * PX * 4); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; g.putImageData(d, 0, 0);
    this.all[c.dna.id] = this.cv.toDataURL('image/jpeg', 0.84); try { localStorage.setItem(KEY, JSON.stringify(this.all)); } catch (e) { /* full, or not allowed */ }
  }
  /** Nothing of it is needed once the menu is gone. */
  rest() { this.post?._free(); this.t?.dispose(); this.t = null; this.G.ui.stage.chores = null; }
}
