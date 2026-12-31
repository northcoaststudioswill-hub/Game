// What the others say, on a plate over their heads. Owner: fitzgerald. Listens to `bark` {actor, text}.
import { G, on, dist, offZ } from './state.js';
const SECS = 3.4, FAR = 32, MAX = 3, live = [];
let box = null, v = null;
export function init() {
  box = document.createElement('div'); box.id = 'barks'; box.setAttribute('aria-live', 'polite');
  const st = document.createElement('style');
  st.textContent = `#barks{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:3}
#barks div{position:absolute;left:0;top:0;width:max-content;max-width:min(250px,60vw);padding:5px 11px 7px;background:#f3f1e6;color:#143039;border-left:5px solid var(--c,#f2b632);font:600 17px/1.15 "Barlow Condensed","Arial Narrow",sans-serif;box-shadow:0 2px 0 #14303966;opacity:0;transition:opacity .18s;will-change:transform}
#barks div.on{opacity:1}#barks b{display:block;font:400 13px/1.1 "Saira Stencil One","Arial Black",sans-serif;text-transform:uppercase;color:#8c3b22;margin-bottom:1px}
@media (max-width:600px){#barks div{font-size:15px;max-width:52vw}}`;
  document.head.append(st); document.body.append(box);
  on('bark', ({ actor, text }) => {
    if (!actor || !text || !G.player || Math.hypot(actor.x - G.player.x, actor.z + offZ(actor.z) - G.player.z) > FAR) return;
    const old = live.find((b) => b.actor === actor); if (old) drop(old);
    while (live.length >= MAX) drop(live[0]);
    const el = document.createElement('div'), who = document.createElement('b'); who.textContent = actor.plot ? `${actor.name}, bay ${actor.plot}` : actor.name || 'Staff';
    el.append(who, String(text).slice(0, 90)); box.append(el); live.push({ actor, el, t: SECS });
  });
}
function drop(b) { b.el.remove(); const i = live.indexOf(b); if (i >= 0) live.splice(i, 1); }
export function update(dt) {
  if (!live.length || !G.camera) return;
  v ||= G.camera.position.clone(); const w = innerWidth, h = innerHeight, used = [];
  for (const b of live.slice()) {
    if ((b.t -= Math.min(dt, 0.1)) <= 0 || G.mode === 'title' || b.actor.hidden) { drop(b); continue; }
    v.set(b.actor.x, (b.actor.y || 0) + 2.25, b.actor.z + offZ(b.actor.z)).project(G.camera);
    const seen = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.2; b.el.classList.toggle('on', seen && b.t > 0.2 && G.mode === 'play'); if (!seen) continue;
    b.bw ||= b.el.offsetWidth; b.bh ||= b.el.offsetHeight;
    const x = Math.min(w - b.bw - 8, Math.max(8, (v.x * 0.5 + 0.5) * w - b.bw / 2)); let y = Math.min(h - 170, Math.max(innerWidth < 600 ? 230 : 118, (0.5 - v.y * 0.5) * h - b.bh));
    for (const u of used) if (Math.abs(u.x - x) < 200 && Math.abs(u.y - y) < b.bh + 4) y = u.y - b.bh - 6;
    used.push({ x, y }); b.el.style.transform = `translate(${x | 0}px,${y | 0}px)`;
  }
}
