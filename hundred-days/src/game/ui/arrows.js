/**
 * Pointers at the edge of the screen for things out of view: the marker's own ring with a small point
 * turning around it, and a name. Anyone may ask for one each frame:
 *   G.arrows.put(id, kind, position, label, { main })
 * and it is gone again as soon as they stop asking, or the thing is on screen.
 */
import * as THREE from 'three';
import { iconURL } from './icons.js';
const v = new THREE.Vector3(), f = new THREE.Vector3();

export class Arrows {
  constructor(el) { this.el = el; this.want = new Map(); this.pool = new Map(); }
  put(id, kind, pos, label = '', { main = true } = {}) { const w = this.want.get(id) || {}; w.kind = kind; { const at = window.__game.lead?.(pos) || pos; (w.pos ||= new THREE.Vector3()).copy(at); if (at !== pos) w.pos.y = 1.9; } w.label = label; w.main = main; w.seen = true; this.want.set(id, w); }

  flush(camera, show) {
    const W = innerWidth, H = innerHeight, r = parseFloat(document.documentElement.style.fontSize) || 10, touch = document.body.classList.contains('touch');
    const L = r * 3.4, R = W - L, T = r * (W < H ? 15 : 4), B = H - r * (W < H ? 32 : 6.5), used = [];
    const wide = W >= H; // the corners belong to the goal, the clock, the spring and the buttons
    for (const [id, w] of this.want) {
      let on = show && w.seen; w.seen = false;
      if (!on && !this.pool.has(id)) { this.want.delete(id); continue; }
      let x = 0, y = 0, a = 0;
      if (on) {
        v.copy(w.pos).project(camera);
        const behind = v.z > 1; x = (v.x * 0.5 + 0.5) * W; y = (-v.y * 0.5 + 0.5) * H;
        if (!behind && x > r * 2 && x < W - r * 2 && y > r * 2 && y < H - r * 2) on = false;
        else {
          // a compass around the middle of the view: up is ahead, down is behind the camera
          camera.getWorldDirection(f); const dx = w.pos.x - camera.position.x, dz = w.pos.z - camera.position.z;
          a = Math.atan2(-(dx * f.x + dz * f.z), dz * f.x - dx * f.z);
          if (!behind) a = Math.atan2(y - H / 2, x - W / 2);
          const cx = (L + R) / 2, cy = (T + B) / 2, k = Math.min((R - L) / 2 / Math.max(1e-3, Math.abs(Math.cos(a))), (B - T) / 2 / Math.max(1e-3, Math.abs(Math.sin(a))));
          x = cx + Math.cos(a) * k; y = cy + Math.sin(a) * k;
          if (wide) { const left = x < W * 0.4, right = x > W * (H < 560 && !touch ? 0.46 : 0.64); if (left && y < r * 13) y = r * 13; if (right && y < r * (touch ? 17 : 13)) y = r * (touch ? 17 : 13); const low = r * (right && window.__game.ui?.hud.t.more > 0 ? 24 : right && touch ? 25 : 14); if ((left || right) && y > H - low) y = H - low; }
          for (let n = 0; n < 6 && used.some((u) => Math.hypot(u[0] - x, u[1] - y) < r * 3.2); n++) { if (Math.abs(Math.cos(a)) * (B - T) > Math.abs(Math.sin(a)) * (R - L)) y += r * 3.4 * (y > cy ? -1 : 1); else x += r * 4 * (x > cx ? -1 : 1); }
          used.push([x, y]);
        }
      }
      let d = this.pool.get(id);
      if (!on) { if (d) { d.remove(); this.pool.delete(id); } continue; }
      if (!d) { d = document.createElement('div'); d.className = 'arrow'; d.innerHTML = '<i></i><b></b><span></span>'; this.el.append(d); this.pool.set(id, d); }
      if (d._k !== w.kind) { d._k = w.kind; d.dataset.kind = w.kind; d.children[1].style.backgroundImage = `url(${iconURL(w.kind)})`; }
      d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; d.firstChild.style.transform = `rotate(${a.toFixed(3)}rad)`;
      d.classList.toggle('faint', !w.main); const side = x > W - r * 9 ? 'r' : x < r * 9 ? 'l' : ''; if (d._s !== side) { d._s = side; d.dataset.side = side; }
      const t = w.main ? w.label : ''; if (d._t !== t) { d._t = t; d.lastChild.textContent = t; }
    }
  }
}
