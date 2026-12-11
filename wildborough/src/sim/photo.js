// Photo mode: the HUD hides, the camera floats free around you (move it, orbit it, zoom), you can pose,
// hide yourself, nudge the time of day (solo) and take a clean shot of your own view.
import * as THREE from 'three';
import { clamp } from '../core/util.js';
import { saveFile, dataURLToBlob, SAVE_MSG } from '../core/files.js';

const POSES = [null, 'wave', 'cheer', 'dance', 'sit'];
const _f = new THREE.Vector3();

export class Photo {
  constructor(game) { this.game = game; this.album = []; }
  open(p) {
    const g = this.game;
    if (p.mode !== 'foot' && p.mode !== 'vehicle') return;
    if (p.dialog) g.dialogue.close(p); if (p.menuOpen) g.device.close(p);
    p.photo = { off: new THREE.Vector3(), fov: 55, pose: 0, hidden: false, grace: 0.25, hour0: g.state.hour };
    p.vel && p.vel.set(0, 0, 0);
    g.audio.sfx('click'); g.huds[p.slot].el.classList.add('photo');
  }
  close(p) {
    const g = this.game, ph = p.photo; if (!ph) return;
    if (ph.hidden) p.ch.root.visible = true;
    if (p.emote) g.emotes.stop(p);
    p.rig.cam.fov = 55; p.rig.cam.updateProjectionMatrix();
    p.photo = null; p.uiGrace = 0.3; g.huds[p.slot].el.classList.remove('photo');
  }
  solo() { return this.game.players.filter(Boolean).length === 1; }
  /** Per frame, before players update: drive the free camera from this player's input. */
  update(dt) {
    const g = this.game;
    for (const p of g.players) {
      if (!p || !p.photo) continue;
      const ph = p.photo, s = p.input; ph.grace -= dt;
      if (ph.grace > 0) continue;
      if (s.pressed.back || s.pressed.menu) { this.close(p); continue; }
      // float the camera's focus with the left stick, relative to where the camera faces; D-pad ↑↓ raises/lowers
      const f = p.rig.forward ? p.rig.forward() : _f.set(-Math.sin(p.rig.yaw), 0, -Math.cos(p.rig.yaw));
      const sp = 5 * dt;
      ph.off.x += (-f.z * s.mx + f.x * s.my) * sp; ph.off.z += (f.x * s.mx + f.z * s.my) * sp;
      if (s.held.up) ph.off.y += sp * 0.8; if (s.held.down) ph.off.y -= sp * 0.8;
      if (ph.off.length() > 14) ph.off.setLength(14);
      ph.off.y = clamp(ph.off.y, -1.2, 8);
      // zoom with LB/RB (lens), time of day with D-pad ←→ when playing solo
      if (s.held.lb) ph.fov = clamp(ph.fov + 30 * dt, 20, 85);
      if (s.held.rb) ph.fov = clamp(ph.fov - 30 * dt, 20, 85);
      if ((s.held.left || s.held.right) && this.solo()) { g.state.hour = (g.state.hour + (s.held.right ? 1 : -1) * dt * 1.5 + 24) % 24; }
      if (p.rig.cam.fov !== ph.fov) { p.rig.cam.fov = ph.fov; p.rig.cam.updateProjectionMatrix(); }
      if (s.pressed.act && p.mode === 'foot') this.pose(p);
      if (s.pressed.tool) { ph.hidden = !ph.hidden; p.ch.root.visible = !ph.hidden; }
      if (s.pressed.jump) ph.snap = true;
      if (s.pressed.view && this.album[0]) this.save(p, this.album[0]);
    }
  }
  pose(p) {
    const g = this.game, ph = p.photo;
    ph.pose = (ph.pose + 1) % POSES.length;
    if (p.emote) g.emotes.stop(p);
    const k = POSES[ph.pose];
    if (k === 'wave') { p.anim.play('wave', 1e9); p.ch.face.expression = 'happy'; p.exprT = 1e9; }
    else if (k === 'cheer') { p.anim.stopAction && p.anim.stopAction('wave'); p.anim.play('celebrate', 1e9); p.ch.face.expression = 'laugh'; p.exprT = 1e9; }
    else if (k === 'dance') { p.anim.stopAction && p.anim.stopAction('celebrate'); p.emote = 'dance'; p.anim.play('dance', Infinity); p.ch.face.expression = 'happy'; p.exprT = 1e9; }
    else if (k === 'sit') { p.emote = 'sit'; p.ch.face.expression = 'happy'; p.exprT = 1e9; }
    else { for (const a of ['wave', 'celebrate']) p.anim.stopAction && p.anim.stopAction(a); p.ch.face.expression = 'neutral'; p.exprT = 0.01; }
  }
  /** Called right after the frame is drawn, while the drawing buffer is still readable. */
  capture(views) {
    const g = this.game;
    for (const p of g.players) {
      if (p && p.paintSnap) { p.paintSnap = false; const v = views.find((x) => x.player === p) || views[0], pr = g.renderer.getPixelRatio(), H = g.H, c = document.createElement('canvas'); c.width = Math.round(v.w * pr); c.height = Math.round(v.h * pr); try { c.getContext('2d').drawImage(g.canvas, v.x * pr, (H - v.y - v.h) * pr, v.w * pr, v.h * pr, 0, 0, c.width, c.height); } catch (e) { /* tainted */ } if (g.pastimes) g.pastimes.captured(p, c); continue; }
      if (!p || !p.photo || !p.photo.snap) continue;
      p.photo.snap = false;
      const v = views.find((x) => x.player === p) || views[0], pr = g.renderer.getPixelRatio(), H = g.H;
      const c = document.createElement('canvas'); c.width = Math.round(v.w * pr); c.height = Math.round(v.h * pr);
      try {
        c.getContext('2d').drawImage(g.canvas, v.x * pr, (H - v.y - v.h) * pr, v.w * pr, v.h * pr, 0, 0, c.width, c.height);
        const url = c.toDataURL('image/jpeg', 0.92);
        this.album.unshift(url); this.album.length = Math.min(this.album.length, 12);
        this.preview(p, url);
      } catch (e) { g.toast(p, 'Couldn\'t take the photo here.'); }
      g.audio.sfx('shutter'); g.input.rumble(p.source, 0.3, 80);
      this.seen(p, v);
      const fl = document.createElement('div'); fl.className = 'photo-flash'; g.huds[p.slot].el.appendChild(fl); setTimeout(() => fl.remove(), 500);
    }
  }
  /** Which creatures and residents were in frame (within 40 m, in front of the lens) – for photo requests. */
  seen(p, v) {
    const g = this.game, cam = v.cam; if (!cam) return;
    const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), pt = new THREE.Vector3();
    const inView = (pos, y = 0.6) => cam.position.distanceTo(pt.set(pos.x, pos.y + y, pos.z)) < 40 && fr.containsPoint(pt);
    const sids = g.wildlife ? [...new Set(g.wildlife.list.filter((c) => c.visible !== false && c.loc === p.loc && inView(c.pos)).map((c) => c.sid))] : [];
    const npcs = g.npcs ? g.npcs.list.filter((n) => n.visible && n.loc === p.loc && inView(n.pos, 1)).map((n) => n.id) : [];
    g.bus.emit('photo', { p, sids, npcs });
  }
  async save(p, url, name) {
    const g = this.game, r = await saveFile(name || `wildborough-day${g.state.day}-${Date.now() % 100000}.jpg`, dataURLToBlob(url));
    g.toast(p, r === 'saved' ? '📷 Photo saved.' : SAVE_MSG[r] || 'Not saved.');
  }
  preview(p, url) {
    const g = this.game, hud = g.huds[p.slot].el;
    const old = hud.querySelector('.photo-shot'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'photo-shot interactive';
    const name = `wildborough-day${g.state.day}-${Date.now() % 100000}.jpg`;
    el.innerHTML = `<img alt="Your photo"><button class="ps-save">Save image</button>`;
    el.querySelector('img').src = url;
    el.querySelector('.ps-save').addEventListener('click', (e) => { e.stopPropagation(); this.save(p, url, name); });
    hud.appendChild(el); setTimeout(() => el.classList.add('out'), 4200); setTimeout(() => el.remove(), 4800);
  }
}
