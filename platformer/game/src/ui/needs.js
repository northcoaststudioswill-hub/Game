// TWO THINGS A PLAYER HAS TO KNOW AND CANNOT GUESS (Ada). One line at the top, no button, gone as soon as it is no longer true.
//   A browser may refuse the sound until somebody clicks or presses a key; a pad does not count. Whoever plays by pad alone would hear nothing and never know why.
//   A private window, a full or forbidden storage keeps nothing. Said on the title and beside 'Who is playing?', where it can still be changed.
export default function needs(G) {
  if (G.TEST && !G.params.has('needs')) return; const el = document.createElement('div'); el.id = 'needs'; el.style.cssText = "position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);max-width:min(86vw,34em);box-sizing:border-box;padding:.5em 1.1em;border-radius:1.4em;background:#06302fd9;color:#f2fff8;font:600 clamp(15px,2.1vmin,22px)/1.35 Gabarito,'Trebuchet MS',sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .3s;z-index:70"; document.body.append(el);
  // in play at the top; on the title never on his name: at the lower edge, upright under the name
  const place = () => { const t = G.game?.state === 'title' && G.ui?.screen === 'title', up = innerWidth < innerHeight; el.style.top = !t ? 'max(14px,env(safe-area-inset-top))' : up ? '19vh' : 'auto'; el.style.bottom = t && !up ? 'max(12px,env(safe-area-inset-bottom))' : 'auto'; };
  let pressed = 0, dumb = 0, said = '';
  setInterval(() => {
    if (!G.booted || document.hidden) return; const set = G.save.data.settings, ctx = G.audio?.engine?.ctx, loud = (set.master ?? set.volume ?? 1) > 0; if (G.input.device === 'pad') pressed = 1; const mute = pressed && G.input.device === 'pad' && loud && ctx?.state !== 'running'; dumb = mute ? dumb + 1 : 0; if (mute && dumb < 9) G.audio.unlock?.();   /* asked again a few times: a browser may change its mind at the next button */
    const say = dumb > 3 ? 'One click for sound' : G.save.kept === false && /^(title|slots)$/.test(G.ui?.screen || '') ? 'This window cannot save: your pearls are gone when you close it' : ''; if (say === said) { if (say) place(); return; } said = say; if (say) el.textContent = say; place(); el.style.opacity = say ? 1 : 0;
  }, 250);
}
