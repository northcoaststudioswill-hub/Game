/* DREAMLOOP: a first-person dream built straight on WebGL (three.js), with no game engine underneath.
   Built by build.py from src/ (do not edit game.js by hand).

   Every place is made with a different technique, so the dream never settles into one way of being drawn:
     the folds      a raymarched fractal (signed distance fields in a fragment shader, depth written for the rest)
     the lanterns   thousands of painted sprites in layers, a night market in a forest, lit by its lanterns
     the swarm      a landscape of a quarter of a million particles; beings made of particles dense enough to see
     the dunes      endless shader terrain displaced on the GPU, under an aurora, lit by drifting lights
     the one lamp   a dark house lit only by your torch and a swinging bulb, with real shadows
   Over all of them a chain of filters (feedback trails, chromatic split, kaleidoscope, warp, grain, posterise ...)
   changes with the place and with how unstable the dream has become.

   Modules: DL.module('name', (dl) => { ...; return { shared } }), reached as dl.name. In the page: window.dreamloop. */
(function () {
  'use strict';
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (err) { return new URLSearchParams(''); } })();
  function hash(...parts) {
    let h = 2166136261 >>> 0;
    for (const p of parts) { const s = String(p); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= 0x9e; h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function rngOf(...parts) {
    const r = mulberry(hash(...parts));
    const R = () => r();
    R.range = (a, b) => a + (b - a) * r();
    R.int = (a, b) => Math.floor(a + (b - a + 1) * r());
    R.pick = (arr) => arr[Math.floor(r() * arr.length)];
    R.chance = (p) => r() < p;
    R.sign = () => (r() < 0.5 ? -1 : 1);
    R.weighted = (entries) => { let sum = 0; for (const e of entries) sum += Math.max(0, e[1]); if (sum <= 0) return entries.length ? entries[0][0] : null; let x = r() * sum; for (const e of entries) { x -= Math.max(0, e[1]); if (x <= 0) return e[0]; } return entries[entries.length - 1][0]; };
    R.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    R.fork = (...more) => rngOf(r(), ...more);
    return R;
  }
  const seedText = (n) => (n >>> 0).toString(16).toUpperCase().padStart(8, '0').replace(/(....)(....)/, '$1-$2');
  const parseSeed = (s) => { if (s === null || s === undefined || s === '') return null; const t = String(s).replace(/-/g, ''); return /^[0-9a-fA-F]{1,8}$/.test(t) ? parseInt(t, 16) >>> 0 : hash(s); };
  const freshSeed = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] >>> 0; } catch (err) { return (Math.random() * 4294967296) >>> 0; } };
  // Value noise and fbm, the same numbers on the CPU as in the shaders (GLSL: dl.gfx.NOISE), so the ground you stand
  // on is the ground you see.
  const fract = (x) => x - Math.floor(x);
  const h2 = (x, y) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453123);
  function vnoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, oct) { let v = 0, a = 0.5, f = 1; for (let i = 0; i < (oct || 4); i++) { v += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return v; }

  const DL = { defs: [] };
  DL.module = (name, factory) => { DL.defs.push({ name, factory }); };
