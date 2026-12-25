/**
 * The stage: what stands behind every menu. A page asks for a picture of a real place in the game (`show`), which is taken
 * once, with the game stopped, and then only held: nothing is drawn again until something changes.
 *
 *   open(who)              the picture on the screen is kept, and whoever asked has the stage. They can stand on each other
 *   show(shot)             take this one next, and fade over to it. A shot:
 *                            { key, pos, at, fov }   where the camera stands and what it looks at; none: the game as it was
 *                            blur                    pixels of the drawing (docs/LOOK.md), out of focus
 *                            clear                   no haze (the map)          all: both sides of the canal
 *                            room, hide, her, focus  whose walls; people to leave out; is Ilse in it; where the light is wanted
 *                            prepare() -> undo       poses, props
 *   close(who)             everything is back exactly as it was, and fades back to the game
 *   move(shot)             the same picture from a little further along, at once (the map under a finger)
 *
 * The pictures are two targets the size of the canvas and three small ones for the blur; they go when the stage does. The
 * canvas keeps the last thing drawn to it, so a page that is only being read costs nothing at all.
 */
import * as THREE from 'three';
import { SHARED } from '../look.js';
import { setLevel, move, updateScene, sortFrom } from '../crowdlod.js';
import { blankIcons } from './icons.js';
import { calm } from './prefs.js';
import { lens } from '../city/lens.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FADE = `uniform sampler2D tA, tB; uniform vec4 uK; uniform vec2 uDim; varying vec2 vUv; // k, how much larger each of them is just now; and how far each is turned down
  vec2 near(vec2 u, float z) { return (u - 0.5) / z + 0.5; }
  void main() { vec3 a = uK.x < 1.0 ? texture2D(tA, near(vUv, uK.y)).rgb : vec3(0.0), b = texture2D(tB, near(vUv, uK.z)).rgb; gl_FragColor = vec4(mix(a * uDim.x, b * uDim.y, uK.x), 1.0); }`;
const BLUR = `uniform sampler2D tA; uniform vec4 uK; varying vec2 vUv; // one step, and the width of it in steps
  void main() { vec3 c = vec3(0.0); float w = 0.0; for (int i = -10; i <= 10; i++) { float x = float(i) / uK.z, g = exp(-0.5 * x * x); c += texture2D(tA, vUv + uK.xy * float(i)).rgb * g; w += g; } gl_FragColor = vec4(c / w, 1.0); }`;
const size = new THREE.Vector2(), eye = new THREE.Vector3(), ORIGIN = new THREE.Vector3();
const IN = 0.26, OUT = 0.2; // seconds

export class Stage {
  constructor(game) {
    this.G = game; this.stack = []; this.state = 'off'; this.k = 1; this.next = null; this.i = 0; this.wait = 0;
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.u = { tA: { value: null }, tB: { value: null }, uK: { value: new THREE.Vector4(1, 1, 1, 0) }, uDim: { value: new THREE.Vector2(1, 1) } }; this.dim = [1, 1]; const mat = (f) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
    this.mats = { fade: mat(FADE), blur: mat(BLUR) }; this.quad = new THREE.Mesh(tri, this.mats.fade); this.quad.frustumCulled = false; this.view = new THREE.Scene(); this.view.add(this.quad); this.cam = new THREE.Camera();
    addEventListener('resize', () => { if (this.on) { this.stale = true; } }); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.again = true; });
  }
  /** Is the game out of the picture? (From the tick after it was opened.) */
  get on() { return this.state === 'on'; }
  get owner() { return this.stack.at(-1)?.who || null; }

  /* ------------------------------------------------------------ taking the stage, and leaving it */

  open(who) {
    if (this.stack.some((s) => s.who === who)) return; this.stack.push({ who, shot: null });
    if (this.state === 'off' || this.state === 'leaving') { const c = this.G.camera; if (this.state === 'off') this._keep(); this.was = { p: c.position.clone(), q: c.quaternion.clone(), fov: c.fov }; this.state = 'grab'; }
  }
  close(who) {
    const n = this.stack.findIndex((s) => s.who === who); if (n < 0) return; const top = n === this.stack.length - 1; this.stack.splice(n, 1);
    if (this.stack.length) { if (top) this.next = this.stack.at(-1).shot; return; }
    if (this.state === 'grab') { this.state = 'off'; this._free(); return; } this._restore(); this.next = null; this.state = 'leaving'; this.k = calm() ? 1 : 0;
  }
  show(shot) { const s = this.stack.at(-1); if (s) s.shot = shot; this.next = shot; }
  move(shot) { const s = this.stack.at(-1); if (s) s.shot = shot; this.live = shot; }

  /** What the game has to put back: half-faded lamps, and where the camera was. */
  _keep() { const W = this.G.world, Q = W.quarter, f = (l) => (l || []).map((p) => p && [p.fade, p.aim]); this.kept = { eye: lens.uEye.value.w, W: [f(W.props), W.fades.slice()], Q: Q?.props ? [f(Q.props), Q.U.uFade.value.slice()] : null }; lens.uEye.value.w = 0; }
  _restore() {
    const G = this.G, W = G.world, Q = W.quarter, c = G.camera, back = (o, fades, [l, v]) => { l.forEach((q, i) => { if (q && o[i]) { o[i].fade = q[0]; o[i].aim = q[1]; } }); fades.set ? fades.set(v) : v.forEach((x, i) => (fades[i] = x)); };
    c.position.copy(this.was.p); c.quaternion.copy(this.was.q); if (c.fov !== this.was.fov) { c.fov = this.was.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
    if (this.kept) { lens.uEye.value.w = this.kept.eye; back(W.props, W.fades, this.kept.W); if (this.kept.Q) back(Q.props, Q.U.uFade.value, this.kept.Q); this.kept = null; }
    G.rooms.peek = undefined; G.rooms.swap(G.rooms.current); G.sky.relight(); this.scaled !== undefined && (G.post.scale = this.scaled); this.scaled = undefined; G.world.quarter.dress(c); if (G.player.body.char.group) G.player.body.char.group.visible = true;
  }

  /* ------------------------------------------------------------ the pictures */

  /** Finished colours, as they would be on the screen. */
  _target(w, h) { const t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: this.G.renderer.outputColorSpace, internalFormat: 'RGBA8' }); t.isXRRenderTarget = true; return t; }
  _targets() {
    const r = this.G.renderer; r.getDrawingBufferSize(size); if (this.F && this.F[0].width === size.x && this.F[0].height === size.y) return;
    this._free(); const make = (w, h) => this._target(w, h);
    this.F = [make(size.x, size.y), make(size.x, size.y)]; const w = Math.max(1, size.x >> 2), h = Math.max(1, size.y >> 2); this.S = [make(w, h), make(w, h), make(w, h)];
  }
  _free() { for (const t of [...(this.F || []), ...(this.S || []), this.eye]) t?.dispose(); this.F = this.S = this.eye = null; this.u.tA.value = this.u.tB.value = null; this.now = null; }
  /** Compiled behind the loading screen. */
  warm() { const r = this.G.renderer, t = this._target(4, 4), was = r.getRenderTarget(); for (const [m, to] of [['fade', null], ['blur', t]]) { this.quad.material = this.mats[m]; r.setRenderTarget(to); r.compile(this.view, this.cam); } r.setRenderTarget(was); t.dispose(); }
  _draw(mat, to) { const r = this.G.renderer, a = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this.quad.material = this.mats[mat]; r.setRenderTarget(to); r.render(this.view, this.cam); r.shadowMap.autoUpdate = a; }
  /** Out of focus, at a quarter of the size. */
  _soften(from, i, px) {
    const [w, h] = [this.S[2].width, this.S[2].height], s = Math.max(0.6, (px * parseFloat(getComputedStyle(document.documentElement).fontSize) / 10) * (h / innerHeight)), n = Math.max(1, s * 2.6 / 10), u = this.u;
    u.tA.value = from.texture; u.uK.value.set(n / w, 0, s / n, 0); this._draw('blur', this.S[2]); u.tA.value = this.S[2].texture; u.uK.value.set(0, n / h, s / n, 0); this._draw('blur', this.S[i]); return this.S[i];
  }
  /** White words are going all over this one: how far does it have to be turned down for them? By snow and by the grey, a good deal. */
  _bright(pic, most) {
    const N = 24, r = this.G.renderer, t = (this.eye ||= this._target(N, N)), u = this.u, px = (this.px ||= new Uint8Array(N * N * 4)); u.tA.value = u.tB.value = pic.texture; u.uK.value.set(1, 1, 1, 0); u.uDim.value.set(1, 1); this._draw('fade', t); r.readRenderTargetPixels(t, 0, 0, N, N, px);
    const l = []; for (let i = 0; i < px.length; i += 4) l.push(0.2126 * (px[i] / 255) ** 2.2 + 0.7152 * (px[i + 1] / 255) ** 2.2 + 0.0722 * (px[i + 2] / 255) ** 2.2); l.sort((a, b) => a - b); const hi = l[(l.length * 0.8) | 0]; return hi > most ? (most / hi) ** (1 / 2.2) : 1;
  }
  _present() { const e = 1 - (1 - this.k) ** 3, u = this.u, z = calm() ? 0 : 0.045; u.tA.value = (this.old || this.now).texture; u.tB.value = this.now.texture; u.uK.value.set(e, 1 + z * e * this.push, 1 + z * (1 - e) * (this.push > 0 ? 1 : 0.6), 0); u.uDim.value.set(this.dim[0], this.dim[1]); this._draw('fade', null); }

  /* ------------------------------------------------------------ in the game's own tick */

  /** Where the game should draw this frame: null is the screen. */
  grab() { if (this.state === 'grab' || this.state === 'leaving') { this._targets(); this.icons = blankIcons(); return this.F[this.state === 'grab' ? 0 : 1 - this.i]; } return null; }
  /** And when it has. */
  grabbed(dt) {
    this.icons?.(); this.icons = null;
    if (this.state === 'grab') { this.i = 0; this.dim = [1, 1]; this.now = this.F[0]; this.old = null; this.k = 1; this.push = 1; this._present(); this.state = 'on'; this.here = true; return; }
    this.k = Math.min(1, this.k + dt / OUT); const t = this.F[1 - this.i]; this.push = -1; this.old = this.now; const last = this.now, dim = this.dim; this.now = t; this.dim = [dim[1], 1]; this._present(); this.now = last; this.dim = dim; if (this.k >= 1) { this.state = 'off'; this._free(); }
  }
  /** Once a frame, instead of the game. */
  frame(dt) {
    if (this.stale) { this.stale = false; this.here = false; this._targets(); this.next ||= this.stack.at(-1)?.shot; this.now = null; }
    if (this.live) { const s = this.live; this.live = null; this.next = null; this._take(s, this.F[this.i], true); this.now = this.F[this.i]; this.k = 1; this.old = null; this._present(); return; }
    if (this.next) {
      let s = this.next; this.next = null; const j = 1 - this.i; let pic;
      if (!s.pos && this.here && this.now === this.F[this.i]) pic = this._soften(this.F[this.i], j, s.blur || 8); // the game as it was, which is at hand already
      else { if (!s.pos) { const c = this.was; s = { ...s, pos: c.p, q: c.q, fov: c.fov, real: true }; } this._take(s, this.F[j]); this.here = !!s.real; pic = s.blur ? this._soften(this.F[j], j, s.blur) : this.F[j]; }
      this.old = this.now; this.now = pic; this.i = j; this.dim = [this.dim[1], s.words ? this._bright(pic, s.words) : 1]; this.k = calm() || !this.old ? 1 : 0; this.push = 1; this._present(); s.taken?.(); return;
    }
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / IN); this._present(); } else if (this.again && this.now) this._present(); this.again = false;
    if (this.k >= 1 && this.chores?.length) this.chores.shift()(); // small pictures, one at a time, when there is nothing else to do
  }

  /** The camera of a shot, without taking it: for working out where things will be. */
  aim(s, c = this.G.camera) {
    c.position.copy(s.pos); if (s.q) c.quaternion.copy(s.q); else { c.up.set(0, 1, 0); c.lookAt(s.at); } const f = s.fov || 50; c.fov = f; c.updateProjectionMatrix();
    if (s.off) { const th = Math.tan((f * Math.PI) / 360); c.rotateY(Math.atan(s.off[0] * th * c.aspect)); c.rotateX(-Math.atan(s.off[1] * th)); } // what is looked at, moved to there on the screen: -1 to 1, right and up
    c.updateMatrixWorld(); return c;
  }
  _take(s, out, quick = false, { cam = this.G.camera, post = this.G.post, size = null } = {}) {
    const G = this.G, W = G.world, c = this.aim(s, cam), R = s.wind ?? G.reserveNow(), P = G.player, hour = s.hour ?? (G.ui.menu.title ? 20.1 : G.hour) /* over the main menu it is always lamp-lighting */, focus = s.focus || s.at || P.pos, undo = s.prepare?.(c), icons = blankIcons(), t0 = performance.now();
    G.rooms.peek = s.room || (s.real ? undefined : null); G.rooms.swap(G.rooms.current); if (!G.rooms.shown) { W.update(0, { reserve: R, night: G.sky.night, hour, day: G.day, rain: G.weather.level }); if (!s.real) W.updateFades(1, c.position, s.all ? c.position : s.at || focus, true); }
    if (!quick && !size && G.post.scale < 0.9) { this.scaled ??= G.post.scale; G.post.scale = 1; }
    const px = 2 * Math.tan((c.fov * Math.PI) / 360) / (size ? size.y : post.h || 800); for (const q of G.citizens) { const B = q.body, on = q === s.who || (B.visible && (q.awake || q.caught) && !s.hide?.has(q) && (s.all || !W.quarter.hides(c.position.x, q.pos.x))); B.char.group.visible = on; if (on && q !== s.who) { setLevel(B, q.pos.distanceTo(c.position), px); move(B); } }
    P.body.char.group.visible = s.her !== false;
    G.sky.update(hour, G.rooms.shown ? G.rooms.focus(c.position) : focus, Math.max(0, 0.6 - R) * 1.2, G.weather.snowing ? 0 : G.weather.level, { world: W.lit(focus), reserve: R, day: G.day, ...G.weather.look });
    if (s.clear) SHARED.uHazeA.value.w = -1; if (s.all || quick) { const n = G.sky.sun.shadow, h = W.heart.light.shadow; if (n.map) n.autoUpdate = n.needsUpdate = false; if (h?.map) h.needsUpdate = false; } /* from up there nothing is near enough to have a shadow of its own; and a small picture can do with the ones there are */ else { G.sky.relight(); const h = W.heart.light; if (h.shadow) h.shadow.needsUpdate = true; }
    G.air.update({ sky: G.sky, camera: c, bodies: s.all ? [] : G.bodies, day: G.day, hour, rain: G.weather.level, snow: G.weather.snow, reserve: R, low: G.quality === 'low', indoors: !!G.rooms.shown, px: G.post.h });
    G.rooms.dress(c, { hour, reserve: R, day: G.day }); s.light?.(); W.quarter.dress(c, !!s.all); updateScene(G.scene); sortFrom(c);
    post.render(G.sky, { talk: s.soft || 0, focus: s.soft ? eye.copy(s.at).distanceTo(c.position) : 3.5, mist: 0, out, size }); icons(); undo?.(); if (size && !this.on) G.rooms.peek = undefined; this.ms = performance.now() - t0; void ORIGIN;
  }
}
