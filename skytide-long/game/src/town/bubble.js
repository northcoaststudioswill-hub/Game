// THE BUBBLE (Bo). Somebody speaks as soon as one stands near, and is silent when one goes on. No button. It floats over the head of whoever speaks and looks for the place on the screen where it covers neither Tolly nor a door nor the thumbs.
// createBubble(G, doors) -> { open(person, [sentence, ...], name), close(), frame(real), on, rect }      doors [{ pos: Vector3, h }] are kept free.
import * as THREE from 'three';
const CSS = `.say{position:absolute;left:0;top:0;z-index:3;max-width:min(24em,82vw);text-wrap:balance;padding:.72em 1em .8em;border-radius:1.25em;background:#fff6e4;color:#2a1a3a;font:600 clamp(17px,2.1vw,21px)/1.32 Gabarito,'Trebuchet MS',sans-serif;box-shadow:0 .28em 0 #0003;opacity:0;transform-origin:50% 100%;pointer-events:none;will-change:transform;transition:opacity .16s}.say.on{opacity:1}.say.hush{display:none}.say b{display:block;font:400 .92em/1.1 Bagel,Gabarito,sans-serif;color:#b8503a;margin-bottom:.22em}.say p{margin:0}.say p+p{margin-top:.28em}.say i{position:absolute;width:1.05em;height:1.05em;background:inherit;transform:rotate(45deg);border-radius:.18em}`;
export function createBubble(G, places = []) {
  const el = document.createElement('div'), css = document.createElement('style'); css.textContent = CSS; el.className = 'say'; el.innerHTML = '<i></i><b></b><div></div>'; const host = document.getElementById('ui') || document.body; host.append(css, el); const tail = el.children[0], nameEl = el.children[1], text = el.children[2], v = new THREE.Vector3(), q = new THREE.Vector3();
  let who = null, on = false, k = 0, x = 0, y = 0, w = 0, h = 0, spot = -1, hold = 0; const R = { x: 0, y: 0, w: 0, h: 0 }, off = G.events.on('state', e => el.classList.toggle('hush', e.state !== 'playing'));   // no bubble over a menu
  const box = (p, hw, y0, y1) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const s of [-1, 1]) for (const yy of [y0, y1]) { v.set(p.x, p.y + yy, p.z).project(G.camera); if (v.z > 1) return null; q.set(s * hw, 0, 0).applyQuaternion(G.camera.quaternion).add(p); q.y += yy; q.project(G.camera); const X = (q.x * .5 + .5) * innerWidth, Y = (-q.y * .5 + .5) * innerHeight; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); d = Math.max(d, Y); } return [a, c, b, d]; };
  const over = (r, bx, by, m = 6) => r ? Math.max(0, Math.min(r[2] + m, bx + w) - Math.max(r[0] - m, bx)) * Math.max(0, Math.min(r[3] + m, by + h) - Math.max(r[1] - m, by)) : 0;
  return {
    get on() { return on; }, get rect() { return R; }, el,
    open(p, lines, name) { who = p; on = true; spot = -1; nameEl.textContent = name || ''; nameEl.style.display = name ? '' : 'none'; text.replaceChildren(...lines.slice(0, 2).map(s => Object.assign(document.createElement('p'), { textContent: s }))); w = el.offsetWidth; h = el.offsetHeight; k = 0; hold = 0; },
    close() { on = false; el.classList.remove('on'); },
    frame(real) {
      if (!on || !who) return; w = el.offsetWidth; h = el.offsetHeight; const W = innerWidth, H = innerHeight, touch = G.input?.device === 'touch', T = box(G.player.pos, .62, -.1, 1.75), me = box(who.pos, .62, 0, who.top), pad = 10; if (!me) { el.classList.remove('on'); return; }
      const cx = (me[0] + me[2]) / 2, top = me[1], doors = places.filter(d => d.pos.distanceTo(G.player.pos) < 30).map(d => box(d.pos, 1, 0, d.h || 2.6)), bar = touch ? H - (H > W ? 250 : 150) : H - 70;     // under this line are the thumbs
      const C = [[cx - w / 2, top - h - 18], [cx - w - 24, top - h * .55], [cx + 24, top - h * .55], [me[0] - w - 18, top + 8], [me[2] + 18, top + 8], [cx - w * .9, top - h - 18], [cx - w * .1, top - h - 18]]; let best = 0, cost = 1e18;
      C.forEach(([bx, by], i) => { const X = Math.min(W - w - pad, Math.max(pad, bx)), Y = Math.min(bar - h, Math.max(58, by)); let c = over(T, X, Y) * 6 + over(me, X, Y, 0) * 2.5 + i * 260 + (Math.abs(X - bx) + Math.abs(Y - by)) * 14; for (const d of doors) c += over(d, X, Y) * 2; if (i === spot) c -= 5200; C[i][2] = X; C[i][3] = Y; if (c < cost) { cost = c; best = i; } });
      if (best !== spot && (spot < 0 || (hold += real) > .25)) { if (spot < 0) { x = C[best][2]; y = C[best][3]; } spot = best; hold = 0; } const g = C[spot], e = 1 - Math.exp(-9 * real); x += (g[2] - x) * e; y += (g[3] - y) * e; k = Math.min(1, k + real / .22); const s = k < 1 ? 1 + Math.sin(k * Math.PI) * .07 - (1 - k) * .35 : 1;
      // the little corner points at the head
      const tx = Math.min(w - 26, Math.max(20, cx - x)), side = spot === 1 || spot === 3 ? 'r' : spot === 2 || spot === 4 ? 'l' : 'b', ty = Math.min(h - 26, Math.max(16, top + 26 - y)); tail.style.left = side === 'b' ? tx - 8 + 'px' : side === 'r' ? w - 10 + 'px' : '-7px'; tail.style.top = side === 'b' ? h - 11 + 'px' : ty - 8 + 'px';
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`; el.classList.add('on'); R.x = x; R.y = y; R.w = w; R.h = h;
    },
    dispose() { off?.(); el.remove(); css.remove(); },
  };
}
