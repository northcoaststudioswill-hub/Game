/* DREAMSTATE: an experimental dream simulator, built as a Greybox 2 game.
   Built by build.py from src/ (do not edit game.js by hand). Runs after greybox.js has booted.

   The dream layer has its own small module registry, the same shape as the engine's GB.module:

     DS.module('name', (ds) => { ...; return { shared } });   // ds.name.shared from any other dream module

   Modules start in src/ORDER. The engine is reached through ds.gb (phases, events, level solids, input, the hero)
   and ds.kit; the engine itself is never edited. What the dream simulation is made of:

     seed      deterministic random streams (a dream seed replays the same dream from the same subconscious)
     psyche    the persistent subconscious: ten hidden variables, memories of places, beings, objects and links
     look      the late-PS1 picture: low resolution, vertex snapping, dithered colour, painted textures, the sky
     build     the world builder: textured pieces, hidden colliders, touchables, zones, miniatures
     audio     ambience beds, sparse music with a motif that follows you between dreams, voices, familiar sounds
     env       the place library (each place is its own file: suburb, mall, coast, plain, bedroom)
     mutate    how a place changes between visits (older, enormous, snowed in, emptied, moved, or exactly the same)
     links     the subconscious association engine: what a touched thing leads to, and why (or no reason)
     beings    the recurring inhabitants and their behaviours
     anomaly   spatial anomalies as systems (loops, doors, windows, unseen changes, false awakenings ...)
     player    first-person body: camera, gaze, touching, how the dreamer moves
     director  a dream from falling asleep to waking: timers, transitions, the record of what happened
     journal   the dream journal and the dream map
     dev       developer mode (backquote, or ?dev): seeds, hidden variables, forcing places and anomalies */
(function () {
  'use strict';
  if (!window.greybox || !window.greybox.gb) { console.error('dreamstate: greybox.js did not boot'); return; }
  const T = THREE, G = window.greybox, gb = G.gb, kit = G.kit;
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (err) { return new URLSearchParams(''); } })();

  // ---- hashing and seeded random streams
  function hash(...parts) {
    let h = 2166136261 >>> 0;
    for (const p of parts) {
      const s = String(p);
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      h ^= 0x9e; h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // A random stream with helpers. rng() is a float in [0, 1).
  function rngOf(...parts) {
    const r = mulberry(hash(...parts));
    const R = () => r();
    R.range = (a, b) => a + (b - a) * r();
    R.int = (a, b) => Math.floor(a + (b - a + 1) * r());
    R.pick = (arr) => arr[Math.floor(r() * arr.length)];
    R.chance = (p) => r() < p;
    R.sign = () => (r() < 0.5 ? -1 : 1);
    R.weighted = (entries) => {   // [[item, weight], ...]
      let sum = 0; for (const e of entries) sum += Math.max(0, e[1]);
      if (sum <= 0) return entries.length ? entries[0][0] : null;
      let x = r() * sum;
      for (const e of entries) { x -= Math.max(0, e[1]); if (x <= 0) return e[0]; }
      return entries[entries.length - 1][0];
    };
    R.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    R.fork = (...more) => rngOf(r(), ...more);
    return R;
  }
  const seedText = (n) => (n >>> 0).toString(16).toUpperCase().padStart(8, '0').replace(/(....)(....)/, '$1-$2');
  const parseSeed = (s) => { if (s === null || s === undefined || s === '') return null; const t = String(s).replace(/[^0-9a-fA-F]/g, ''); return t.length >= 1 && t.length <= 8 && /^[0-9a-fA-F]+$/.test(String(s).replace('-', '')) ? parseInt(t, 16) >>> 0 : hash(s); };
  const freshSeed = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] >>> 0; } catch (err) { return (Math.random() * 4294967296) >>> 0; } };

  // ---- the dream module registry
  const DS = { defs: [] };
  DS.module = (name, factory) => { DS.defs.push({ name, factory }); };
