// What the hands feel: an Xbox pad's two motors, and on a phone only the real blows. (Finn)
// The deep motor belongs to the giants and the ground, the light one to the blade and to her.
export function createFeel(G) {
  const R = (s, w, t) => G.input.rumble(s, w, t), on = (n, f) => G.events.on(n, e => { if (!G.game?.restoring && ['playing', 'cutscene', 'dead'].includes(G.game?.state)) f(e || {}); });
  const D = p => { const q = G.player.pos; return p ? Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) : 1e3; }, near = (p, far) => Math.max(0, 1 - D(p) / far), later = (ms, f) => setTimeout(() => { if (G.game?.state !== 'paused') f(); }, ms);
  on('player:land', e => { const v = Math.min(1, (e.speed || 0) / 26); if (v > .22) R(v * v * 1.1, v * .6, .08 + v * .16); });
  on('player:clean', () => R(0, .4, .22));   // a clean carve locks in
  on('loop', e => { const a = Math.min(1, (e.area || 60) / 900); later(100, () => R(.45 + .55 * a, .7, .16)); later(300, () => R(.12, .3 + .3 * a, .45)); });   // the crack, then the trembling
  on('loop:up', e => { if (D(e.shape?.centre || e.centre) < 30) R(.7, .3, .55); });
  on('loop:down', e => { const k = near(e.shape?.centre || e.centre, 90); if (k > .05) R(.95 * k, .35 * k, .5); });
  // a foot as big as a house: through the ground first, before you hear it
  on('walker:step', e => { const k = near(e.pos, 95); if (k > .04) R(k ** 1.3 * (.5 + .5 * (e.w ?? .7)), k * k * .5, .1 + .14 * k); });
  on('walker:held', () => R(.6, .8, .3)); on('walker:stumble', () => R(.7, .4, .5)); on('walker:hit', () => R(.8, .8, .4)); on('walker:down', () => R(1, 1, 1.1)); on('walker:seam', () => R(.1, .55, .12)); on('rib:close', () => R(.8, .8, .5));
  on('walker:kneel', () => { R(1, .5, .9); later(1000, () => R(.4, .2, .7)); });
  on('hunter:touch', () => { R(.25, 1, .12); later(190, () => R(.8, .25, .5)); });
  on('statue', () => R(1, .1, 1)); on('warm', () => R(0, .3, .6)); on('foe:caught', () => R(.4, .5, .14)); on('left', () => R(0, .35, .3));
  on('last', e => { if (e.step === 'hand') R(0, .5, 1.2); else if (e.step === 'close') R(.6, .2, 1.5); });
  on('first:close', () => R(.35, .5, .3)); on('mast:down', e => { const k = near(e.pos, 70); if (k > .05) R(k, .5 * k, .2); });
  on('night', e => { if (e.step === 'call') { R(.5, .2, .8); later(900, () => R(.8, .3, .9)); } else if (e.step === 'seat') R(1, .4, .9); else if (e.step === 'spin') R(.05, .3, .5); else if (e.step === 'fling') R(.5 * (e.k ?? .6), .7, .3); else if (e.step === 'dawn') R(.1, .4, 1.4); });
  on('walker:aim', () => { for (let i = 0; i < 6; i++) later(i * 270, () => R(.03 * i, .15 + .1 * i, .12)); }); on('walker:strike', e => { const k = e.hit ? 1 : near(e.pos, 60); if (k > .05) R(k, .7 * k, .28); }); on('walker:buck', () => R(.8, .5, .35)); on('player:toss', e => R(.4 + .5 * (e.k ?? .5), .3, .16));
  // her: a heart that beats faster the closer she is, only while the ears hear her too
  let t = 0; const beat = () => { const n = G.audio?.near || 0; if (G.game?.state === 'playing' && n > .12) { R(.05 + n * .16, .12 + n * .3, .06); later(170, () => R(0, .1 + n * .2, .05)); t = 1100 - 520 * n; } else t = 400; setTimeout(beat, t); }; if (!G.TEST) beat();
}
