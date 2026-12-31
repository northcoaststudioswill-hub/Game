/* SOUND: what somebody who cannot hear it reads. A few words, and an arrow that turns with your head and points at where it was. Only for sounds that mean something, only if they
   could have been heard from where you stand, and it says what it sounded like, never what it was. Setting: captions.
     captions.now    [{ text, x, z, placed, t, turn }], newest last. Works in Node. Emits sound.caption(q). Draws itself only where the interface has no pages of its own (ui.draws). */
const STAY = 2.6, MOST = 3;
export function makeCaptions(game, space) {
  const now = [], since = new Map(); let box = null, clock = 0;
  const C = {
    now,
    say(id, text, at, every = 3.5) { if (!text || !game.settings.get('captions')) return false; const was = since.get(text); if (was !== undefined && clock - was < every) { for (const q of now) if (q.text === text) { q.t = Math.max(q.t, 1.4); if (at) { q.x = at.x; q.z = at.z; } } return false; } since.set(text, clock); const old = now.findIndex(q => q.text === text); if (old >= 0) take(old); if (now.length >= MOST) take(0); const q = { id, text, x: at ? at.x : 0, z: at ? at.z : 0, placed: !!at, t: STAY + text.length * 0.02, turn: 0, el: null }; now.push(q); aim(q); draw(q); game.bus.emit('sound.caption', q); return true; },
    fixed(dt) { clock += dt; for (let i = now.length - 1; i >= 0; i--) { const q = now[i]; q.t -= dt; if (q.t <= 0) take(i); else aim(q); } },
    reset() { while (now.length) take(0); since.clear(); }
  };
  /* 0 ahead, a quarter turn right, half behind. In turns, clockwise */
  function aim(q) { if (!q.placed) return; space.listen(); const dx = q.x - space.ear.x, dz = q.z - space.ear.z, a = Math.atan2(dx, dz) - space.ear.yaw, t = ((-a / (Math.PI * 2)) % 1 + 1) % 1, was = Math.round(q.turn * 16); q.turn = t; if (q.el && Math.round(t * 16) !== was) point(q); }
  const word = t => t < 0.09 || t > 0.91 ? 'ahead' : t < 0.41 ? 'to the right' : t < 0.59 ? 'behind you' : 'to the left';
  /* on his back in the dark there is only her */
  game.bus.on('flow.fall', () => C.reset());
  C.where = q => q.placed ? word(q.turn) : '';
  function take(i) { const q = now[i]; now.splice(i, 1); if (q.el) q.el.remove(); }
  function draw(q) {
    if (game.headless || game.ui.draws) return; if (!box) { const lay = game.ui.layer && game.ui.layer('hud'); if (!lay) return; const s = document.createElement('style'); s.textContent = `#scn .snd{position:absolute;left:max(2.2em,env(safe-area-inset-left));top:34%;display:flex;flex-direction:column;gap:.35em;align-items:flex-start;pointer-events:none;font-size:var(--u,18px);max-width:17em}#scn .snd div{display:flex;gap:.55em;align-items:center;background:rgba(6,7,10,.78);color:#e9e6df;padding:.28em .7em .3em .5em;border-left:.14em solid #cfcabf;font-style:italic;line-height:1.25;animation:snd-in .12s ease-out}#scn .snd b{font-style:normal;font-weight:400;width:1.1em;text-align:center;display:inline-block;flex:none}@keyframes snd-in{from{opacity:0}}`; document.head.append(s); box = document.createElement('div'); box.className = 'snd'; box.setAttribute('role', 'log'); box.setAttribute('aria-label', 'Sounds'); lay.append(box); }
    const d = q.el = document.createElement('div'), b = document.createElement('b'), t = document.createElement('span'); b.textContent = q.placed ? '\u2191' : '\u266a'; t.textContent = q.text; d.append(b, t); box.append(d); if (q.placed) point(q);
  }
  function point(q) { q.el.firstChild.style.transform = `rotate(${Math.round(q.turn * 16) * 22.5}deg)`; q.el.setAttribute('aria-label', q.text + ', ' + word(q.turn)); }
  return C;
}
