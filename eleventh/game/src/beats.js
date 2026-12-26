// WHAT HE WANTS (Noor). Who stands where, who waits and who does not. No word, no cut, and the stick is never taken away: this file moves nobody but the cranes, and only by telling flock.js WHAT, never HOW.
//   The three laws: A. she can only see him when he is tall. B. every look costs her. C. on the ground cranes fear what is tall (not yet in here).
//   1 ROOST    he stands small in the wet among their legs. They go, faster and faster. She waits for him, as long as it takes, and when he has come up, she comes up to him.
//   2 MORNING  she flies last and looks back whenever his head is above the mist, not for ever: every look costs her (flock.js keeps the account).
//   3 EVENING  the last stretch of the way: she does not look any more, they go down behind the hill. His own steps. Then water, and the mist closes: from the first wood of legs to the first wood of legs.
// Told to flock.js, all of it optional: roost(x, z) · leave(k) k go up, she never · her.mode 'stand' | 'call' | 'go' | 'fly' | 'away', go(on). Events from here: 'beat' {name, from}, 'call' {x, y, z} (in the roost: she asks him).
export const N = { flock: 24, first: 1.8, gap: 1.9, faster: .8, least: .3,      // when the first one goes, how long until the next, how much shorter each time, never shorter
  met: .9, away: 13, wait: 5,                                                  // s he must have been up there with her before she comes up to him; or m he has run; s between her calls down to him
  shore: 45, close: 1.7, open: 1.4,                                             // m out into the water until the mist closes; s in which it closes and opens
  hill: 250 };                                                                  // m before the hill: from here on nobody looks back
export default G => {
  const r = G.rng ? G.rng('beats') : () => .5, B = { name: '', t: 0, left: 0, up: 0, calls: 0, pressed: false, seen: false };
  let next = 0, gap = 0, x0 = 0, z0 = 0, met = 0, call = 0, veil = 0;
  const her = () => G.flock?.her, last = () => G.flock?.last || G.S, say = (n, d = {}) => G.events.emit(n, d), at = () => { const p = last(); return { x: p.x, y: p.y, z: p.z }; };
  const mode = m => { const h = her(); if (h && h.mode !== m) h.mode = m; };
  const go = name => { const from = B.name; B.name = name; B.t = 0; say('beat', { name, from }); };
  // his head above the milk: the same number for her eyes and for the player's
  const tall = () => { const S = G.S; return S.y + 1 > (G.light?.mist ?? 4.4); };
  // metres to the beginning of the first piece with this name; no such piece in the way: never
  const togo = name => { const L = G.land, n = L?.way?.().length, p = n && L.pieces().slice(0, n).find(p => p.name === name); return p ? p.u - L.uOf(G.S.x, G.S.z) : Infinity; };
  function begin() {
    const s = G.land?.start?.() || { x: 0, z: 22 }; G.S.reset?.(s.x, s.z, 0); x0 = s.x; z0 = s.z;
    Object.assign(B, { left: N.flock - 1, up: 0, calls: 0, pressed: false, seen: false }); next = N.first; gap = N.gap; met = 0; call = N.wait;
    B.name = ''; G.flock?.roost?.(x0, z0); mode('stand'); go(G.flock?.roost ? 'roost' : 'morning'); if (B.name === 'morning') mode('fly');
  }
  // the roost empties. The first ones go before he has done anything: it was not his doing. His first press only brings the next ones on, and if he runs, they all run
  function empty(dt, S) {
    const away = Math.hypot(S.x - x0, S.z - z0) > N.away; if (!B.left) return away; if (away) { next = Math.min(next, .1); gap = Math.min(gap, .25); }
    if (S.hold && !B.pressed) { B.pressed = true; next = Math.min(next, .35); gap = Math.min(gap, .9); }
    if ((next -= dt) <= 0) { const k = Math.min(B.left, away ? 3 : B.up < 3 ? 1 : 2); G.flock?.leave?.(k); B.left -= k; B.up += k; gap = Math.max(away ? .12 : N.least, gap * N.faster); next = gap * (.8 + .4 * r()); }
    return away;
  }
  // the mist closes. As long as light.js has no veil of its own, a pale sheet of the colour of the milk lies over the picture and under the buttons
  let sheet = null; const mist = () => { const v = veil * veil * (3 - 2 * veil); if (G.light && 'veil' in G.light) { G.light.veil = v; return; } if (!sheet) { if (!G.canvas?.after) return; sheet = document.createElement('div'); sheet.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:linear-gradient(#a9b1ae,#8fa1a6 55%,#6f8792)'; G.canvas.after(sheet); } sheet.style.opacity = v; sheet.style.display = v > 0 ? '' : 'none'; };
  const did = {
    roost(dt, S) {
      const away = empty(dt, S), up = tall(); if (up) { B.seen = true; met += dt; }
      // he is down there and does nothing: she bends down to him, stretches up again, and now and then she asks
      if (!up && B.left < N.flock / 2 && (call -= dt) <= 0) { call = N.wait; B.calls++; mode('call'); say('call', at()); } else if (up || call < N.wait - 1.8) mode('stand');
      if (met > N.met || away && !B.left) { mode('go'); go('morning'); }
    },
    // her looks and her calls are WREN's from here on, and what they cost her too (G.flock.patience). Here only: from where on nobody looks back
    morning(dt, S) { empty(dt, S); if (togo('hill') < N.hill) { mode('away'); G.flock?.go?.(true); go('evening'); } },
    evening() { if (togo('sea') < -N.shore) go('end'); },
    // the shore of the first version: he runs out into the water, the mist closes, and when it opens there are legs all round him again
    end(dt) { veil = Math.min(1, veil + dt / N.close); mist(); if (veil === 1) G.again?.(); },
  };
  G.events.on('again', begin);
  return Object.assign(B, { N, tall, togo, ready() { begin(); }, step(dt) { const S = G.S; if (!S || !B.name) return; B.t += dt; if (veil > 0 && B.name !== 'end') { veil = Math.max(0, veil - dt / N.open); mist(); } did[B.name]?.(dt, S); } });
};
