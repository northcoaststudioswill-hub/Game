/* MINUTE: the words on the glass, and somebody else's eyelids. Three quiet corners and nothing in the middle:
   left, whose light this is, what he said, and what you can do about it; middle, one thing heard or said at a time; right, what is always possible.
   Only reads. Never says that anything is so. Writes to the page only when a word has changed. */
const CSS = `
#scn .l-minute > :not(.m-root) { display: none !important; }
#scn .m-root { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .5s; } #scn .m-root.in { opacity: 1; } #scn .m-root.cut { display: none; }
#scn .m-lid { position: absolute; left: -6%; right: -6%; height: 0; background: #000; } #scn .m-lid.t { top: 0; border-radius: 0 0 50% 50% / 0 0 22% 22%; } #scn .m-lid.b { bottom: 0; border-radius: 50% 50% 0 0 / 22% 22% 0 0; }
#scn .m-foot, #scn .m-way { position: absolute; bottom: max(5.5%, 18px); text-shadow: 0 0 .5em #000, 0 1px 2px #000, 0 0 1.2em #000; transition: opacity .3s; } #scn .m-foot { left: max(4.4%, 18px); max-width: min(23em, 46%); } #scn .m-way { right: max(4.4%, 18px); text-align: right; color: #c9ccd2; }
#scn .m-foot.off, #scn .m-way.off, #scn .m-cap.off { opacity: 0; }
#scn .m-who { font-weight: 700; letter-spacing: .02em; color: #c9ccd2; } #scn .m-say { font: 500 calc(var(--u) * 1.22)/1.32 Newsreader, Georgia, serif; margin: .05em 0 .45em; }
#scn .m-root .key { text-shadow: none; } #scn .m-key { position: relative; display: table; padding: .22em .5em .22em 0; pointer-events: auto; overflow: hidden; } #scn .m-way .m-key { margin-left: auto; padding-right: 0; } #scn .m-key i { position: absolute; left: 0; bottom: 0; height: .16em; width: 0; background: #f6f4ee; } #scn .m-key.big { min-height: 44px; padding: .55em .9em; margin-top: .3em; border: 1.5px solid #ffffff60; background: #0b0e1499; }
#scn .m-cap { position: absolute; left: 50%; bottom: calc(max(5.5%, 18px) + 8.6em); transform: translateX(-50%); width: min(30em, 80%); text-align: center; font: 500 calc(var(--u) * 1.22)/1.35 Newsreader, Georgia, serif; text-shadow: 0 0 .15em #000, 0 0 .3em #000, 0 0 .6em #000, 0 0 1.2em #000, 0 1px 2px #000; transition: opacity .35s; } #scn .m-cap.heard { font-style: italic; color: #dcdee2; } #scn .m-cap.read { bottom: max(6%, 20px); width: auto; max-width: 90%; background: rgba(6, 7, 10, .86); padding: .5em 1.2em .6em; } #scn .m-cap b { display: block; font: 700 var(--u)/1.3 "Archivo Narrow", "Arial Narrow", Arial, sans-serif; color: #c9ccd2; }
#scn .m-clock { position: absolute; left: 0; right: 0; top: 11%; text-align: center; font: 700 calc(var(--u) * 2.6)/1 "Big Shoulders Display", "Archivo Narrow", "Arial Narrow", Arial, sans-serif; letter-spacing: .06em; opacity: 0; transition: opacity 1.4s; text-shadow: 0 0 1em #000; } #scn .m-clock.in { opacity: .9; } #scn .m-clock:not(.in) { transition-duration: .5s; }
#scn .m-root.touch .m-way { left: max(4.4%, 18px); right: auto; top: max(4%, 14px); bottom: auto; display: flex; gap: .6em; } #scn .m-root.touch .m-foot { max-width: 34%; } #scn .m-root.touch .m-cap { bottom: auto; top: 22%; width: min(26em, 56%); }
@media (max-width: 640px) { #scn .m-foot { max-width: 60%; } }`;
export function makeView(game, W) {
  const { input, layers, data } = game; let root = null, E = null, was = '', saidWas = null, lidWas = -1, barWas = -1, inWas = null, clockWas = null, cutWas = false;
  const el = (c, p, tag = 'div') => { const e = document.createElement(tag); e.className = c; p.append(e); return e; };
  function build() {
    const lay = game.ui.layer('minute'); if (!lay) return false; const s = document.createElement('style'); s.textContent = CSS; lay.append(s); root = el('m-root', lay); E = { lt: el('m-lid t', lay.parentNode.insertBefore(document.createElement('div'), lay)), foot: null }; E.lt.parentNode.className = 'lay'; E.lb = el('m-lid b', E.lt.parentNode); E.clock = el('m-clock', root); E.cap = el('m-cap off', root); E.foot = el('m-foot off', root); E.way = el('m-way off', root); return true;
  }
  /* a line with a button on it. On glass the line is the button */
  function key(p, act, text) { const e = el('m-key', p), k = input.label(act); if (k) { const s = el('key', e, 'span'); s.textContent = k; } else e.classList.add('big'); e.append(text); const bar = el('', e, 'i'); e.onpointerdown = ev => { ev.preventDefault(); input.touch(act, true); }; e.onpointerup = e.onpointercancel = e.onpointerleave = () => input.touch(act, false); return bar; }
  /* on glass the round buttons under the thumb do it (player/touch), so the words are only words, and a line that fills as you hold */
  const thumbs = () => input.device === 'touch' && game.player && !!game.player.touch, line = p => { const e = el('m-key', p); e.style.cssText = 'width:9em;height:.2em;padding:0'; const b = el('', e, 'i'); b.style.height = '100%'; return b; };
  const NAMES = {}; const called = id => NAMES[id] ??= id === 'dez' ? W('minute_you') : data.cast(id).name;
  return (N, M, real) => {
    const here = layers.now === 'minute' && !!M && !!N.stage && !N.printing; if (!here && !inWas) return; if (!root && !build()) return; if (cutWas !== N.printing) root.classList.toggle('cut', cutWas = N.printing);
    const street = here && (game.mode.is('minute')) && !N.reading; if (inWas !== here) { inWas = here; root.classList.toggle('in', here); if (!here) { was = ''; E.foot.classList.add('off'); E.way.classList.add('off'); } }
    const clock = here && N.inside > 0.5 && N.inside < 3.2 && !N.eyesOf; if (clock !== clockWas) { clockWas = clock; E.clock.textContent = M.def.clock || ''; E.clock.classList.toggle('in', clock); }
    const lid = here ? N.lid * 51 + (N.eyesOf ? 5.5 * (1 - N.lid) : 0) : 0; if (Math.abs(lid - lidWas) > 0.05) { lidWas = lid; E.lt.style.height = E.lb.style.height = lid.toFixed(1) + '%'; }
    const near = street ? N.near : null, on = near && M.isOn(near), s = street ? near + (on ? '+' : '-') + (N.eyesOf ? 'e' : '') + input.device + (near ? M.light(near).say : '') + N.may + M.S.entered + game.settings.get('text') + game.store.cards().length : '';
    if (s !== was) {
      was = s; root.classList.toggle('touch', input.device === 'touch'); E.foot.classList.toggle('off', !near); E.way.classList.toggle('off', !street || !!N.eyesOf || thumbs()); E.bar = null; if (near) { E.foot.replaceChildren(); const l = M.light(near); if (on) { el('m-who', E.foot).textContent = called(l.who); el('m-say', E.foot).textContent = l.say; } if (on && !N.eyesOf && !thumbs()) key(E.foot, 'eyes', l.who === 'dez' ? W('minute_own_eyes') : data.line('eyes')); if (!N.eyesOf && N.may) E.bar = thumbs() ? line(E.foot) : key(E.foot, 'putout', data.line(on ? 'putout' : 'undo')); }
      if (street && !N.eyesOf) { E.way.replaceChildren(); if (N.may && game.store.cards().length) key(E.way, 'setdown', data.line('setdown')); key(E.way, 'leave', data.line('leave')); } barWas = -1;
    }
    if (E.bar && N.progress !== barWas) { barWas = N.progress; E.bar.style.width = (barWas * 100).toFixed(0) + '%'; }
    const n = here && !clock && !(N.inside > 0.5 && N.inside < 3.9) && (street || N.reading) ? N.hear.now : null, R = here && N.reading && N.read && N.read.i < N.read.list.length - 1 && N.read.i >= 0 ? N.read : null, t = R ? R.text : n; if (t !== saidWas) { saidWas = t; E.cap.classList.toggle('off', !t); if (t) { E.cap.replaceChildren(); const who = R ? 'tally' : n.who; E.cap.classList.toggle('heard', !who); E.cap.classList.toggle('read', !!R); if (who) el('', E.cap, 'b').textContent = who === 'dez' ? 'Dez' : data.cast(who).name; E.cap.append(R ? t : n.text); } }
  };
}
