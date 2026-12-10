/* Greybox 2: a skeleton-first 3D game engine. Built by build.py from src/ (do not edit greybox.js by hand).
   Needs vendor/three.min.js (global THREE) loaded first, and the game file (game.greybox.js) if the game has one.
   Layers: core (no gameplay) < body (characters) < kits (game systems) < content (packs) < the game.
   See README.md and ARCHITECTURE.md. */
(function () {
  'use strict';
  // The only names every module shares. Everything else goes through gb.
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
  const smooth = (k) => k * k * (3 - 2 * k);
  // Raycasts (picking, the camera's wall check, ground probes) see every layer: the batcher moves the meshes it draws
  // for them onto a layer the camera skips, and they must still be found.
  for (const fn of ['intersectObject', 'intersectObjects']) {
    const orig = T.Raycaster.prototype[fn];
    T.Raycaster.prototype[fn] = function (...a) { this.layers.enableAll(); return orig.apply(this, a); };
  }

  // The module registry. build.py sets GB.layer before each module's file.
  const GB = { layer: 'core', defs: [] };
  GB.module = (name, spec, factory) => {
    GB.defs.push({ name, layer: GB.layer, needs: spec.needs || [], uses: spec.uses || [], on: spec.on, factory });
  };
