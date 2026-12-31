/* UI: the street. One label, on the thing in reach. While somebody is swinging, how you are. A sound that matters, in words, if the player wants them. Outlines, if he wants those. */
import { el, html, off, key } from './dom.js';
const UP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 13.4 9H9.6v5.5H6.4V9H2.6z" fill="currentColor"/></svg>', SHOW = 3.2;
export function makeHud(game, U) {
  const { bus, input, data, settings } = game, L = data.line, lab = el('div', 'lab hid', U.layer('world')), caps = el('div', 'caps', U.layer('hud')), hp = el('div', 'health', U.layer('hud')), lost = el('i', 'lost', hp), left = el('i', '', hp); let now = null, tall = 1.15, k = -1, seen = 0, hpWas = -1, up = false, tick = 0, edged = [], labOn = false, roof = 0, airX = -1, airY = 0; const said = [];
  /* "Talk to Otis", "Climb the ladder". The verb is what the button does; the rest is what you are looking at */
  function label(b) { now = b; if (!b) return; tall = /^(talk:|m:)/.test(b.id || '') ? 2.05 : 1.15; lab.replaceChildren(); const q = key(input, 'use'); if (q) lab.append(q); const v = b.verb || '', t = b.label || '', s = el('span', '', lab); if (v === 'Talk' && t) s.append(L('talk_to').replace('{who}', t)); else { const low = /^(A|An|The|Your|Glass)\b/.test(t) ? t[0].toLowerCase() + t.slice(1) : t; s.append(v === 'Look' && t ? 'Look at' : v || t); if (v && t) { el('em', '', s, ' ' + low); } } }
  bus.on('act.focus', label);
  const swing = () => { seen = SHOW; }; for (const e of ['fight.windup', 'fight.struck', 'fight.grabbed']) bus.on(e, swing); bus.on('fight.end', () => { seen = Math.min(seen, 1); });
  /* only what could be heard from where he stands: the sound department decides, and says from which side */
  bus.on('flow.fall', () => { for (const s of said) s.e.remove(); said.length = 0; });
  bus.on('sound.caption', q => { const e = el('div'); if (q.placed) html(UP, e).style.transform = `rotate(${Math.round(q.turn * 360)}deg)`; e.append(q.text[0].toUpperCase() + q.text.slice(1)); caps.append(e); said.push({ e, t: 2.6 }); while (said.length > 3) said.shift().e.remove(); });
  return {
    fixed(dt) { for (let i = said.length - 1; i >= 0; i--) if ((said[i].t -= dt) <= 0) { said[i].e.remove(); said.splice(i, 1); } if (seen > 0) seen -= dt; },
    size() { if (now) label(now); },
    frame() {
      /* what is heard in that minute is written at the top of the picture: a label stands under it, never across it */
      if (tick % 8 === 0) { const c = game.mode.is('minute') && document.querySelector('#scn .m-cap:not(.off)'), a = input.device === 'touch' && document.querySelector('#scn .tk-air.ui:not(.hid)'); roof = Math.max(innerHeight * 0.13, U.u * 4.2); if (c) roof = Math.max(roof, c.getBoundingClientRect().bottom + U.u * 3.6); if (a) { const r = a.getBoundingClientRect(); airX = r.right + U.u * 5; airY = r.bottom + U.u * 3.4; } else airX = -1; }
      const b = game.act.best; let on = false; if (b && !U.open && game.cam.id !== 'fixed' && game.mode.is('street') === ((b.mode || 'street') === 'street')) { const q = game.act.pos(b); on = !!q && U.project(q.x, (q.y || 0) + tall, q.z); if (on) { const w = innerWidth, x = Math.max(w * 0.13, Math.min(w * 0.87, U.proj.x)); let y = U.proj.y; const p = game.player.body; /* never across his back: then it stands over his hat */ if (game.player.figure && U.project(p.x, p.y + 2.02, p.z)) { const head = U.proj; if (Math.abs(head.x - x) < Math.max(70, U.u * 6) && y > head.y) y = head.y; } y = Math.max(x < airX ? Math.max(roof, airY) : roof, Math.min(innerHeight * 0.86, y)); lab.style.transform = `translate(${x | 0}px, ${y | 0}px) translate(-50%, calc(-100% - 1.2em))`; } } if (on !== labOn) { labOn = on; off(lab, !on); }
      const D = game.fight.dez, h = D ? Math.max(0, Math.min(1, D.hp / 100)) : 1, v = seen > 0 && !!game.fight.on && !U.open && !game.fight.grip; if (v !== up) { up = v; hp.classList.toggle('on', v); U.root.classList.toggle('brawl', v); } if (v && h !== hpWas) { hpWas = h; left.style.transform = lost.style.transform = `scaleX(${h.toFixed(3)})`; }
      if (++tick % 24 === 0) outlines();
    },
    reset() { for (const s of said) s.e.remove(); said.length = 0; seen = 0; now = null; }
  };
  /* the player's own setting: the same pale edge on whoever is nearest, and on him. The fight's men are the fight's */
  function outlines() {
    const R = game.render, on = settings.get('edges') === 'on'; if (!R.edge || (!on && !edged.length)) return; const p = game.player.body, me = game.player.figure, men = (game.fight.men || []).map(m => m.figure), L = on ? game.people.all().filter(f => f !== me && f.root && f.root.visible && f.root.parent && !men.includes(f) && f.mover).map(f => [f, (f.mover.x - p.x) ** 2 + (f.mover.z - p.z) ** 2]).filter(q => q[1] < 400).sort((a, b) => a[1] - b[1]).slice(0, Math.max(0, 3 - men.length)).map(q => q[0]) : []; if (on && me) L.push(me);
    for (const f of edged) if (!L.includes(f) && !men.includes(f)) R.edge(f, 0); for (const f of L) R.edge(f, 0.3); edged = L;
  }
}
