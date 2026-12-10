/* Greybox Joint Rig
   A grey box test level and a many-jointed skeleton you can run around in it.
   Input: keyboard + mouse, Xbox-style gamepad, touch. Needs vendor/three.min.js (global THREE).

   Needs creatures.js first for the mount (the giant flying ocelot).

   Sections: TUNING, LEVEL, SKELETON, INPUT, PLAYER (movement + collision + swimming), POSE (animation),
   MOUNT (ride, fly, swim), CAMERA, LOOP */
(function () {
  'use strict';
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));

