'use strict';
// Starhaven (3D): the namespace, small maths helpers and every feel number in one place.
// Units are metres; +Y is up. Hollowmere's square is at the origin; the Winter Wood lies east (+X); the Horizon,
// where the sky comes down to the ground, stands beyond the wood.
window.SH = window.SH || {};
(function (S) {
  S.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  S.lerp = (a, b, k) => a + (b - a) * k;
  S.damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
  S.angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  S.dampAng = (a, b, rate, dt) => a + S.angDiff(a, b) * (1 - Math.exp(-rate * dt));
  S.smooth = k => k * k * (3 - 2 * k);
  S.rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // seeded value noise for the ground (same idea as the kit's noise.js)
  S.noise2 = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, h = (a, b) => S.rnd(a * 57 + b * 131);
    const u = S.smooth(xf), v = S.smooth(yf);
    return S.lerp(S.lerp(h(xi, yi), h(xi + 1, yi), u), S.lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
  };
  // the colour helper the portraits use
  // ---- settings, kept in this browser: picture, effects, text, sound, camera, accessibility
  S.settings = Object.assign({ quality: 'auto', graphics: 'auto', rumble: true, bloom: true, dof: true, textSpeed: 'normal', autoAdvance: false, music: 0.7, sfx: 0.85, voice: 1, sens: 1, invert: false, fps: false,
    largeText: false, contrast: false, calm: false, holdSkip: true, hints: true, difficulty: 'normal', aimAssist: true, mouseLock: true }, (() => { try { return JSON.parse(localStorage.getItem('starhaven3d.settings') || '{}'); } catch (e) { return {}; } })());
  if (S.settings.quality === 'smooth' && S.settings.graphics === 'auto') S.settings.graphics = 1;   // the old Picture setting, carried over
  // how hard the fights are: what a hit costs her, how much her cuts take off them, how long they wind up, how often
  // wisps spit. Read at the moment of each hit or wind-up, so a change in the menu applies at once.
  const DIFF = { easy: { taken: 0.5, out: 1.35, windup: 1.35, gap: 1.5, inv: 1.5 }, normal: { taken: 1, out: 1, windup: 1, gap: 1, inv: 1.1 }, hard: { taken: 1, out: 0.8, windup: 0.8, gap: 0.75, inv: 0.85 } };
  S.diff = () => DIFF[S.settings.difficulty] || DIFF.normal;
  S.saveSettings = () => { try { localStorage.setItem('starhaven3d.settings', JSON.stringify(S.settings)); } catch (e) {} };
  S.shade = function (hex, f) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
    r *= f; g *= f; b *= f;
    if (f < 1) { const k = Math.min(0.5, (1 - f) * 0.55); r += (38 - r) * k; g += (30 - g) * k; b += (96 - b) * k; }
    else if (f > 1) { const k = Math.min(0.45, (f - 1) * 0.5); r += (255 - r) * k; g += (238 - g) * k; b += (196 - b) * k; }
    const c = v => Math.max(0, Math.min(255, Math.round(v)));
    return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1);
  };

  // every feel number
  S.T = {
    walk: 2.2, run: 5.2, accel: 7, accelLin: 6, decel: 6, decelLin: 8, turn: 9,   // metres a second; how hard she pushes off and pulls up (m/s² per m/s short, plus a steady part), and turns to face it
    rollSpeed: 8.2, rollTime: 0.46, rollCool: 0.18,     // the dodge roll
    gravity: 22, stepUp: 0.55,                          // she walks up anything shorter than a step and slides off steeper
    hearts: 5,
    camDist: 4.8, camDistCombat: 6.2, camPitch: 0.28, camFov: 56,
    attackReach: 1.7, attackArc: 1.35,                  // a dagger cut: how far, how wide (radians)
    arrowSpeed: 38, trueShot: 0.35, bowDraw: 0.75, arrowGrav: 9.8, nock: 0.35, inkMax: 3, wardScale: 1, emberArrows: false,   // a real arrow: its speed at full draw, seconds to a full draw, its fall, and the moment to take the next from the quiver
  };
  // the story's memory: what has happened. The choices she makes are kept in the save too, so a later part (after the
  // page has started again) can remember what she said in the square, what she gave the Umbra, how she took the Tether
  const CHOICE = new Set(['nessaEat', 'nessaHard', 'paintPromise', 'rowanHonest', 'rowanKnife', 'painted', 'gave', 'muralName', 'tether', 'tideEnd', 'tideToast', 'king', 'mural']);
  S.flags = new Proxy({}, { set(o, k, v) { o[k] = v; if (CHOICE.has(k) && S.save) { const c = S.save.get().choices || {}; c[k] = v; S.save.put('choices', c); } return true; } });
})(window.SH);
