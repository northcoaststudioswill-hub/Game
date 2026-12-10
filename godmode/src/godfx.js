'use strict';
/* GODMODE.EXE: what the new tools look and sound like (0.9). main.js passes every sim event here
   before its own handling; anything not listed is left to main.js. */

function rainFx(x, y, z, r, hex, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r;
    fxSpark(x + Math.sin(a) * d, y + 6 + Math.random() * 4, z + Math.cos(a) * d, hex, 1, 0.1, -2, -14, 0.7);
  }
}
function godFx(S, e, y) {
  const P0 = BELIEFS;
  switch (e.type) {
    case 'feast': rainFx(e.x, y, e.z, 4, '#ffb23d', 40); fxRing(e.x, y, e.z, '#ffd447', 6, 0.9); sfx('bless'); break;
    case 'heal': fxRing(e.x, y, e.z, '#9dffcf', e.r, 0.9); fxSpark(e.x, y + 0.5, e.z, '#9dffcf', 30, 3, 3.5, -1, 1.2); fxBeam(e.x, y, e.z, '#9dffcf'); sfx('bless'); break;
    case 'rain': rainFx(e.x, y, e.z, e.r, '#7cc8ff', 140); sfx('rain'); break;
    case 'loveburst': fxSpark(e.x, y + 1.4, e.z, '#ff8ad8', 40, 3, 3, -1, 1.4); fxRing(e.x, y, e.z, '#ff8ad8', 6, 1); sfx('love'); break;
    case 'plague': fxSpark(e.x, y + 1.2, e.z, '#9be05a', 24, 1.6, 1.5, 0.5, 1.6); sfx('plague'); break;
    case 'infect': fxSpark(e.x, y + 1.2, e.z, '#9be05a', 8, 0.8, 1, 0.5, 1.2); break;
    case 'blight': fxRing(e.x, y, e.z, '#6b5a2a', 9, 1.2); fxSpark(e.x, y + 0.6, e.z, '#8a7a3a', 40, 5, 1, 0.4, 2); sfx('plague'); break;
    case 'quake': R.shake = 1.6; fxRing(e.x, y, e.z, '#c9a27a', e.r, 1); fxRing(e.x, y, e.z, '#8a6a4a', e.r * 0.6, 0.7); fxSpark(e.x, y + 0.2, e.z, '#b9a68c', 60, e.r, 2, -6, 1.2); sfx('quake'); buzz(120); break;
    case 'cracked': fxSpark(e.x, y + 0.8, e.z, '#cfc2a8', 18, 1.6, 3, -8, 0.9); break;
    case 'ignite': fxSpark(e.x, y + 1, e.z, '#ff9d3c', 30, 2, 4, -2, 1); sfx('fire'); break;
    case 'douse': fxSpark(e.x, y + 1, e.z, '#bfe9ff', 6, 0.8, 2.4, -6, 0.6); break;
    case 'fireout': fxSpark(e.x, y + 0.8, e.z, '#8a8fa8', 14, 0.9, 2.5, 0.5, 1.6); break;
    case 'madness': fxSpark(e.x, y + 1.6, e.z, '#ff5fd2', 20, 1.4, 2.4, -2, 1); fxRing(e.x, y, e.z, '#ff5fd2', 2.4, 0.7); sfx('mad'); break;
    case 'meteorfall': sfx('meteor'); break;
    case 'meteor':
      R.flashL = 1.6; R.shake = 2.2; buzz(200);
      fxRing(e.x, y, e.z, '#ffffff', 10, 1.1); fxRing(e.x, y, e.z, '#ff9d3c', 16, 1.8);
      fxSpark(e.x, y + 0.5, e.z, '#ffd27a', 90, 8, 8, -9, 1.6); fxSpark(e.x, y + 0.5, e.z, '#ff5f3c', 50, 5, 10, -9, 1.4);
      $('flash').style.transition = 'none'; $('flash').style.opacity = '0.9';
      requestAnimationFrame(() => { $('flash').style.transition = 'opacity .8s'; $('flash').style.opacity = '0'; });
      sfx('impact'); break;
    case 'invent': banner('WOOD FLOATS', 'They can build boats now. Docks and voyages will follow.', '#3fe8ff'); sfx('stage'); break;
    case 'joy': fxSpark(e.x, y + 1.4, e.z, '#ffd447', 26, 1.8, 3, -2, 1.2); sfx('love'); break;
    case 'terror': fxRing(e.x, y, e.z, '#ff4f6e', 6, 0.8); sfx('argue'); break;
    case 'wonder': fxSpark(e.x, y + 1.8, e.z, '#3fe8ff', 24, 1.2, 3.5, -1, 1.3); sfx('inspire'); break;
    case 'ambition': fxSpark(e.x, y + 1.6, e.z, '#ffd447', 18, 1, 3, -3, 1); sfx('coin'); break;
    case 'genius': fxBeam(e.x, y, e.z, '#3fe8ff'); fxSpark(e.x, y + 1.8, e.z, '#ffffff', 30, 1.6, 4, -1, 1.3); sfx('inspire'); break;
    case 'mercy': fxRing(e.x, y, e.z, '#8dff7a', 3, 0.9); fxSpark(e.x, y + 1.4, e.z, '#8dff7a', 16, 1.2, 2.4, -1, 1.2); sfx('bless'); break;
    case 'send': fxRing(e.x, y, e.z, '#3fe8ff', 1.4, 0.8); sfx('drop'); break;
    case 'arrive': fxRing(e.x, y, e.z, '#3fe8ff', 1.2, 0.5); break;
    case 'summon': fxRing(e.x, y, e.z, '#ffc857', e.r, 1.4); fxRing(e.x, y, e.z, '#ffffff', 2, 0.9); fxBeam(e.x, y, e.z, '#ffc857'); sfx('stage'); break;
    case 'scatter': fxRing(e.x, y, e.z, '#dff6ff', 7, 0.5); fxSpark(e.x, y + 0.6, e.z, '#dff6ff', 40, 9, 1, -1, 0.7); sfx('gust'); break;
    case 'exile': fxRing(e.x, y, e.z, '#ff4f6e', 2, 0.8); sfx('death'); break;
    case 'bondpair': case 'bondgroup': fxSpark(e.x, y + 1.4, e.z, '#8dff7a', 24, 2, 2.4, -1, 1.2); fxRing(e.x, y, e.z, '#8dff7a', 3.5, 0.9); sfx('pair'); break;
    case 'feud': case 'divide': fxSpark(e.x, y + 1.4, e.z, '#ff4f6e', 24, 2, 2.4, -2, 1); fxRing(e.x, y, e.z, '#ff4f6e', 3.5, 0.8); sfx('argue'); break;
    case 'mentor': fxSpark(e.x, y + 1.6, e.z, '#3fe8ff', 14, 1, 2, -1, 1); sfx('pair'); break;
    case 'swap': fxSpark(e.x, y + 1.6, e.z, '#ff5fd2', 40, 2.5, 3, -1, 1.4); fxRing(e.x, y, e.z, '#ff5fd2', 3, 1); fxBeam(e.x, y, e.z, '#ff5fd2'); sfx('inspire'); break;
    case 'unite': fxRing(e.x, y, e.z, P0[e.k].hex, 5, 1.1); fxBeam(e.x, y, e.z, P0[e.k].hex); sfx('age'); break;
    case 'eclipse': banner('ECLIPSE', 'The sun has gone out.', '#ff8ae6'); sfx('omen'); buzz(60); break;
    case 'comet': banner('A COMET', 'Everyone is looking up.', '#3fe8ff'); R.cometT0 = R.time; sfx('omen'); break;
    case 'prayer': fxSpark(e.x, y + 1.8, e.z, '#ffc857', 10, 0.3, 3.5, 0.5, 1.4); sfx('observe'); break;
    case 'answered': fxBeam(e.x, y, e.z, '#ffd447'); fxRing(e.x, y, e.z, '#ffd447', 2.5, 0.9); fxSpark(e.x, y + 1.4, e.z, '#ffe98a', 24, 1.4, 3, -1, 1.3); sfx('bless'); break;
    case 'twisted': fxRing(e.x, y, e.z, '#ff5fd2', 2.5, 0.9); fxSpark(e.x, y + 1.4, e.z, '#ff5fd2', 20, 1.4, 2.6, -1, 1.2); break;
    case 'offering': fxSpark(e.x, y + 1, e.z, '#ffd447', 14, 0.8, 3, -2, 1); sfx('coin'); break;
    case 'smash': R.shake = 0.4; fxSpark(e.x, y + 1.2, e.z, '#c9ccdc', 40, 2.4, 4, -9, 1); sfx('punch'); break;
    case 'defiant': fxRing(e.x, y, e.z, '#ff4f6e', 2.2, 0.8); sfx('argue'); break;
    case 'godtitle': banner(GOD_TITLES[e.title].name, 'That is what they call you now.', GOD_TITLES[e.title].hex); sfx('age'); break;
    case 'stranger': fxBeam(e.x, y, e.z, P0[e.k].hex); fxRing(e.x, y, e.z, P0[e.k].hex, 3, 1); break;
  }
}
