/* PERSONA: everyone walks like themself. A persona (confidence, vigour, anxiety, discipline, grace, age, tiredness, each
   0..1) shapes a layer over the walk and the stand: how far she leans, where the head hangs, shoulders shrugged or
   proud, how big the arm swing is, the hip sway and twist, the pace, a tremble when worn out. While someone talks,
   their hands beat with the words and the head nods (big and open when confident, small and close when anxious).
   Acted gestures for talk and cutscenes: shrug, nod, no (head shake), think (hand to chin), sigh, scoff, beckon, fist.
   Persona comes from a design's "persona" (a preset name or numbers) or "gait"; else from its face temperament
   (kits/faces), else it is plain. Presets: proud, timid, weary, swagger, brisk, graceful, elder, sneaky, hulking, plain.
   Game file: "persona": false turns it off. Kit: setPersona(c, preset | {numbers}), personaOf(c), gesture(c, name, secs),
   gestures(), personas(). Event: gesture (c, name). */
GB.module('persona', { needs: ['character', 'motion'], uses: ['faces', 'hero', 'dialogue'] }, (gb) => {
  const M = gb.motion;
  const on = gb.config.persona !== false;
  const BASE = { confidence: 0.5, vigor: 0.5, anxiety: 0.2, discipline: 0.5, grace: 0.4, age: 0.2, tired: 0 };
  const PRESETS = {
    plain: {},
    proud: { confidence: 0.95, vigor: 0.6, anxiety: 0, discipline: 0.8, grace: 0.5 },
    timid: { confidence: 0.1, vigor: 0.35, anxiety: 0.9, discipline: 0.5, grace: 0.3 },
    weary: { confidence: 0.3, vigor: 0.15, anxiety: 0.3, tired: 0.9 },
    swagger: { confidence: 0.9, vigor: 0.7, anxiety: 0, discipline: 0.1, grace: 0.8 },
    brisk: { confidence: 0.6, vigor: 0.95, anxiety: 0.2, discipline: 0.9, grace: 0.3 },
    graceful: { confidence: 0.7, vigor: 0.5, anxiety: 0.1, discipline: 0.6, grace: 1 },
    elder: { confidence: 0.5, vigor: 0.2, anxiety: 0.2, age: 1, tired: 0.3 },
    sneaky: { confidence: 0.3, vigor: 0.5, anxiety: 0.7, discipline: 0.7, grace: 0.7 },
    hulking: { confidence: 0.8, vigor: 0.6, anxiety: 0, discipline: 0.3, grace: 0 }
  };
  // a face temperament (kits/faces) as a persona
  const FROM_TEMPER = { cheery: 'brisk', calm: 'plain', hype: 'swagger', stoic: 'proud', regal: 'proud', tired: 'weary', cocky: 'swagger', grump: 'hulking', nervous: 'timid', kid: 'brisk', eerie: 'sneaky' };
  const mk = (p) => Object.assign({}, BASE, typeof p === 'string' ? PRESETS[p] || {} : p || {});
  function personaFor(c) {
    const d = c.bodyCfg || {}, s = c.spec || {};
    const named = d.persona || s.persona || d.gait || s.gait;
    if (named) return { name: typeof named === 'string' ? named : 'custom', P: mk(named) };
    const F = gb.faces && gb.faces.FACES && gb.faces.FACES.get(c), tp = F && F.temper;
    if (tp && FROM_TEMPER[tp]) return { name: FROM_TEMPER[tp], P: mk(FROM_TEMPER[tp]) };
    return { name: 'plain', P: mk('plain') };
  }
  // what a persona does to the body (radians); like the gait parameters of the source, tuned for Greybox joints
  // relative to the plain persona, so plain changes nothing
  function params(P) {
    const a = rawParams(P), b = RAW0, o = {};
    for (const k in a) o[k] = k === 'arm' || k === 'pace' || k === 'talk' ? a[k] / b[k] : k === 'tremble' ? a[k] : a[k] - b[k];
    return o;
  }
  function rawParams(P) {
    const t = P.tired;
    return {
      lean: (2 + 8 * P.anxiety - 6 * P.confidence + 7 * P.age + 8 * t) * 0.012,
      neck: (-2 + 7 * P.anxiety - 6 * P.confidence + 6 * P.age + 6 * t) * 0.015,
      shrug: (3 * P.anxiety - 3 * P.confidence + 3 * t) * 0.03,
      arm: Math.max(0.3, 0.7 + 0.5 * P.confidence * (1 - P.discipline * 0.5) + 0.3 * P.grace - 0.4 * P.anxiety - 0.35 * t - 0.3 * P.age),
      elbow: (10 * P.discipline + 10 * P.anxiety - 5) * 0.012,
      sway: (0.6 + 2.6 * P.grace + 0.8 * (1 - P.discipline)) * 0.012,
      twist: (3 + 6 * P.grace + 3 * (1 - P.discipline)) * 0.01,
      width: (6 * (1 - P.grace) - 2) * 0.008,
      pace: Math.max(0.7, Math.min(1.2, 0.95 + 0.12 * P.vigor - 0.18 * P.age - 0.15 * t + 0.05 * P.anxiety)),
      talk: 0.35 + 0.65 * P.confidence * (1 - 0.5 * P.anxiety),
      tremble: Math.max(0, t - 0.5) * 0.04 + Math.max(0, P.age - 0.3) * 0.015
    };
  }
  const RAW0 = rawParams(Object.assign({}, BASE));
  const S = new Map();   // character -> { name, P, K, g: gesture, beat, ... }
  function stateOf(c) {
    let st = S.get(c);
    if (!st) { const p = personaFor(c); st = { name: p.name, P: p.P, K: params(p.P), g: null, beatT: 0, beat: 0, bk: [0, 0], nod: 0, auto: true, recheck: 0.5 }; S.set(c, st); }
    return st;
  }
  gb.on('characterGone', (c) => S.delete(c));
  // the pace
  M.hook('speed', (c, v) => { if (!on || c.creature || !c.nodes) return v; const st = S.get(c); return st ? v * st.K.pace : v; });

  // ---- acted gestures: offsets keyed over time (radians), eased in and out
  // each: dur, and fn(k 0..1 through it, w envelope) -> { joint: [x, y, z] } added on top of the pose
  const GEST = {
    shrug: { dur: 1.2, fn: (k, w) => ({ clavicleL: [0, 0, 0.35 * w], clavicleR: [0, 0, -0.35 * w], shoulderL: [-0.2 * w, 0, 0.35 * w], shoulderR: [-0.2 * w, 0, -0.35 * w], elbowL: [-0.9 * w, 0, 0], elbowR: [-0.9 * w, 0, 0], neck: [0, 0, 0.15 * w] }) },
    nod: { dur: 1.0, fn: (k, w) => ({ neck: [0.35 * w * Math.max(0, Math.sin(k * Math.PI * 4)), 0, 0] }) },
    no: { dur: 1.1, fn: (k, w) => ({ neck: [0, 0.45 * w * Math.sin(k * Math.PI * 6), 0] }) },
    think: { dur: 2.6, fn: (k, w) => ({ shoulderR: [-0.9 * w, 0, 0.25 * w], elbowR: [-2.0 * w, 0, 0], neck: [0.12 * w, 0, -0.1 * w], shoulderL: [-0.3 * w, 0, 0.1 * w], elbowL: [-1.2 * w, 0, 0] }) },
    sigh: { dur: 1.8, fn: (k, w) => ({ clavicleL: [0, 0, 0.25 * w * Math.sin(k * Math.PI)], clavicleR: [0, 0, -0.25 * w * Math.sin(k * Math.PI)], spine2: [0.15 * w * Math.max(0, Math.sin((k - 0.3) * Math.PI)), 0, 0], neck: [0.25 * w * k, 0, 0] }) },
    scoff: { dur: 1.0, fn: (k, w) => ({ neck: [-0.25 * w, 0.3 * w, 0], spine3: [0, 0.15 * w, 0] }) },
    beckon: { dur: 1.6, fn: (k, w) => ({ shoulderR: [-1.0 * w, 0, -0.1 * w], elbowR: [-(0.6 + 0.7 * Math.max(0, Math.sin(k * Math.PI * 5))) * w, 0, 0] }) },
    fist: { dur: 1.2, fn: (k, w) => ({ shoulderR: [-1.6 * w, 0, -0.2 * w], elbowR: [-1.3 * w, 0, 0], spine2: [-0.08 * w, 0, 0] }) }
  };
  function gesture(c, name, secs) {
    const G = GEST[name]; if (!c || !G || !c.nodes) return false;
    const st = stateOf(c); st.g = { name, t: 0, dur: secs || G.dur };
    gb.emit('gesture', c, name);
    return true;
  }
  const add = (n, v) => { if (n) { n.rotation.x += v[0]; n.rotation.y += v[1]; n.rotation.z += v[2]; } };
  M.afterPose((c, dt, t) => {
    if (!on || c.creature || !c.nodes || c.off || (c.rd && c.rd.on) || c.attached) return;
    const P = c.state; if (!P) return;
    const st = stateOf(c), N = c.nodes, A = c.anim || {};
    if (st.auto && st.recheck > 0 && (st.recheck -= dt) <= 0) { const p = personaFor(c); st.name = p.name; st.P = p.P; st.K = params(p.P); }   // the face's temperament may come a moment later
    const K = st.K;
    const busy = !!(P.act && /climb|ledge|hang|roll|slide|swim|wall/.test(P.act.type || ''));
    const walk = P.grounded && !busy ? Math.min(1, A.gait || 0) : 0, stand = P.grounded && !busy ? 1 : 0;
    const ph = A.phase || 0, run = A.run || 0;
    // posture (standing and walking): lean, head, shoulders, elbows
    if (stand) {
      const ln = K.lean * (1 + run * 0.5);
      add(N.spine2, [ln * 0.5, 0, 0]); add(N.spine3, [ln * 0.3, 0, 0]);
      add(N.neck, [K.neck - ln * 0.4, 0, 0]);
      add(N.clavicleL, [0, 0, K.shrug]); add(N.clavicleR, [0, 0, -K.shrug]);
      add(N.elbowL, [-K.elbow * walk, 0, 0]); add(N.elbowR, [-K.elbow * walk, 0, 0]);
    }
    // the walk: arm swing scaled, hips sway and twist, arms held a little wider or closer
    if (walk > 0.05) {
      for (const n of [N.shoulderL, N.shoulderR]) if (n) n.rotation.x *= 1 + (K.arm - 1) * walk;
      if (N.shoulderL) N.shoulderL.rotation.z += K.width * walk; if (N.shoulderR) N.shoulderR.rotation.z -= K.width * walk;
      add(N.pelvis, [0, K.twist * Math.cos(ph) * walk, K.sway * Math.sin(ph) * walk]);
      add(N.spine3, [0, -K.twist * 0.6 * Math.cos(ph) * walk, -K.sway * 0.5 * Math.sin(ph) * walk]);
    }
    // worn out or old: a tremble in the hands and head
    if (K.tremble > 0.002 && stand) { const tr = K.tremble * Math.sin(t * 23 + (c.id || 0)); add(N.wristL, [tr, 0, 0]); add(N.wristR, [-tr, 0, 0]); add(N.neck, [tr * 0.3, 0, 0]); }
    // talking: beats with the words (hands lift and drop, the head nods), sized by confidence
    const talking = (c.sayT || 0) > 0 && !busy && walk < 0.5;
    st.talkW = (st.talkW || 0) + ((talking ? 1 : 0) - (st.talkW || 0)) * Math.min(1, dt * 6);
    if (st.talkW > 0.01) {
      if ((st.beatT -= dt) <= 0) { st.beatT = 0.28 + Math.random() * 0.4; st.bk = [Math.random(), Math.random()]; st.beat = 1; }
      st.beat = Math.max(0, st.beat - dt * 3);
      const w = st.talkW * Math.min(1.3, 0.6 * K.talk), b = st.beat * st.beat;
      add(N.shoulderR, [-(0.35 + 0.35 * st.bk[0] * b) * w, 0, -0.15 * w]); add(N.elbowR, [-(0.9 + 0.5 * b) * w, 0, 0]);
      add(N.shoulderL, [-(0.2 + 0.3 * st.bk[1] * b) * w * 0.7, 0, 0.12 * w]); add(N.elbowL, [-(0.7 + 0.4 * b * st.bk[1]) * w, 0, 0]);
      add(N.neck, [0.12 * b * st.talkW, 0.08 * Math.sin(t * 2.1) * st.talkW, 0]);
    }
    // an acted gesture on top
    const g = st.g;
    if (g) {
      g.t += dt; const k = Math.min(1, g.t / g.dur);
      const w = Math.min(1, g.t / 0.18, (g.dur - g.t) / 0.25);
      if (k >= 1) st.g = null;
      else { const off = GEST[g.name].fn(k, Math.max(0, w)); for (const n in off) add(N[n], off[n]); }
    }
  });
  // a gesture for each line someone says in a talk (kits/dialogue): read from the words, not every line
  let lastGest = '';
  gb.on('talkLine', () => {
    const T = gb.dialogue && gb.dialogue.TALK, sp = T && T.speaker && T.speaker.c;
    if (!on || !sp || !T.full) return;
    const tx = String(T.full).toLowerCase();
    const g = /^(no|never|not)\b|\bcan't\b|\bwon't\b/.test(tx) ? 'no' : /\b(welcome|come|follow|this way|over here)\b/.test(tx) ? 'beckon'
      : /\?$/.test(tx.trim()) || /\b(maybe|perhaps|who knows|hmm)\b/.test(tx) ? 'think' : /!$/.test(tx.trim()) ? 'fist'
      : /\b(sigh|tired|long time|alas|sadly)\b/.test(tx) ? 'sigh' : 'nod';
    if (g === lastGest && g === 'nod' && Math.random() < 0.5) return;
    lastGest = g; gesture(sp, g);
  });
  return { kit: {
    setPersona: (c, p) => { c = c || gb.hero.hero; const st = stateOf(c); st.auto = false; st.P = mk(p); st.name = typeof p === 'string' ? p : 'custom'; st.K = params(st.P); return st.name; },
    personaOf: (c) => { const st = stateOf(c || gb.hero.hero); return { name: st.name, persona: Object.assign({}, st.P), pace: +st.K.pace.toFixed(3), arm: +st.K.arm.toFixed(3), lean: +st.K.lean.toFixed(3) }; },
    gesture: (c, name, secs) => gesture(c || gb.hero.hero, name, secs),
    gestures: () => Object.keys(GEST), personas: () => Object.keys(PRESETS)
  } };
});
