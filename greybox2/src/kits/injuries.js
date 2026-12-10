/* INJURIES: a bad fight or a hard fall leaves a mark that lasts a while, instead of only costing a life. Where the
   worst harm came from picks it: a fall hurts a knee (slower, and she limps), blows to the body crack a rib (less
   most health), a beaten guard hurts an arm (her hits land softer). It heals by itself after a few minutes, at once
   with a full rest (campfire, tent, bed) or a big heal, or with kit.treat() (a healer, a potion).
   Also the body language of being hurt (for every person): under a third of their health they guard their ribs
   with an arm and carry one shoulder low; an injured knee limps.
   Game file: "injuries": { "on": true, "lasts": 180, "falls": 25, "hit": 0.35 } (needs "modules": { "health": true }).
   Kit: injuries(c), injure(c, kind), treat(c, kind). Events: injured (c, kind), treated (c, kind). */
GB.module('injuries', { needs: ['character', 'motion', 'ui', 'hero'], uses: ['health', 'sound', 'particles'] }, (gb) => {
  const M = gb.motion, H = gb.health;
  const CFG = Object.assign({ on: true, lasts: 180, falls: 25, hit: 0.35 }, gb.config.injuries === false ? { on: false } : gb.config.injuries || {});
  const KINDS = {
    knee: { label: 'Hurt knee', says: 'Hurt knee: slower for a while', speed: 0.8 },
    rib: { label: 'Cracked rib', says: 'Cracked rib: less health for a while', max: 0.8 },
    arm: { label: 'Sore arm', says: 'Sore arm: your hits are softer for a while', deal: 0.7 }
  };
  const isPlayer = (c) => c && c.player >= 0;
  const list = (c) => c.injuries || (c.injuries = {});
  function apply(c) {   // the stat changes from what she carries
    const I = list(c);
    c.dealMul = I.arm ? KINDS.arm.deal : 1;
    if (H) { const h = H.hp(c); if (!h.baseMax) h.baseMax = h.max; h.max = Math.round(h.baseMax * (I.rib ? KINDS.rib.max : 1)); h.hp = Math.min(h.hp, h.max); }
  }
  function injure(c, kind) {
    if (!KINDS[kind] || !c) return false;
    const I = list(c), had = !!I[kind]; I[kind] = { t: CFG.lasts }; apply(c);
    if (!had) { if (c.player === 0) gb.ui.toast(KINDS[kind].says); gb.emit('injured', c, kind); }
    return true;
  }
  function treat(c, kind) {
    const I = list(c), ks = kind ? [kind] : Object.keys(I); let n = 0;
    for (const k of ks) if (I[k]) { delete I[k]; n++; gb.emit('treated', c, k); }
    if (n) { apply(c); if (c.player === 0) gb.ui.toast(n > 1 ? 'Your injuries have healed' : KINDS[ks[0]] ? KINDS[ks[0]].label + ' has healed' : 'Healed'); }
    return n;
  }
  M.hook('speed', (c, v) => (c.injuries && c.injuries.knee ? v * KINDS.knee.speed : v));

  // where the harm came from, over the last stretch of a fight
  const TAKEN = new Map();   // c -> { knee, rib, arm, t }
  if (CFG.on && H) {
    gb.on('hurt', (c, amount, from) => {
      if (!isPlayer(c) || !from || from === 'kill') return;   // scripted harm with no source never injures
      const h = H.hp(c), T = TAKEN.get(c) || { knee: 0, rib: 0, arm: 0, t: 0 }; T.t = 12; TAKEN.set(c, T);
      if (from === 'fell' || from === 'fall') T.knee += amount * 1.5;
      else if (from && from.state) { const guard = c.state.act && /guard|block|parry/.test(c.state.act.type || ''); if (guard) T.arm += amount * 1.4; else if (Math.random() < 0.6) T.rib += amount; else T.arm += amount * 0.8; }
      else if (typeof from === 'string') T.rib += amount * 0.5;   // hazards: fire, spikes ...
      const bad = (from === 'fell' || from === 'fall') ? amount >= CFG.falls : (amount >= CFG.hit * h.max || h.hp < 0.3 * h.max);
      if (bad && from !== 'kill') { const k = ['knee', 'rib', 'arm'].sort((a, b) => T[b] - T[a])[0]; if (T[k] > 0 && !list(c)[k]) injure(c, k); T.knee = T.rib = T.arm = 0; }
    });
    gb.on('landed', (c, impact) => { if (isPlayer(c) && impact > 14 && !(c.injuries && c.injuries.knee) && Math.random() < 0.5) injure(c, 'knee'); });
    gb.on('healed', (c, got) => { if (!c.injuries || !H) return; const h = H.hp(c); if (got >= h.max * 0.5 || (h.hp >= h.max && got >= 20)) treat(c); });
    gb.on('rested', (c) => treat(c || gb.hero.hero));
  }
  gb.phase('react', (dt) => {
    for (const [c, T] of TAKEN) { T.t -= dt; if (T.t <= 0) TAKEN.delete(c); }
    for (const c of gb.character.ALL) { const I = c.injuries; if (!I) continue; for (const k in I) { I[k].t -= dt; if (I[k].t <= 0) treat(c, k); } }
  });

  // body language: guarding the ribs when badly hurt, a limp on a hurt knee
  const ease = (k) => k * k * (3 - 2 * k);
  M.afterPose((c, dt) => {
    if (c.creature || c.off || !c.nodes || !c.state || (c.rd && c.rd.on) || c.state.form && c.state.form !== 'human') return;
    const N = c.nodes, P = c.state, busy = P.act && P.act.type !== 'emote';
    let low = 0; if (H && c.hp) low = c.hp.dead ? 0 : c.hp.hp < c.hp.max / 3 ? 1 : 0;
    c.guardW = (c.guardW || 0) + (low - (c.guardW || 0)) * Math.min(1, dt * 4);
    const w = ease(c.guardW) * (busy ? 0.15 : 1);
    if (w > 0.01 && N.shoulderL) {
      const sh = N.shoulderL.rotation; sh.x += (-0.35 - sh.x) * w * 0.85; sh.y += (-0.9 - sh.y) * w * 0.85; sh.z += (0.12 - sh.z) * w * 0.85;   // a forearm across the ribs
      N.elbowL.rotation.x += (-1.6 - N.elbowL.rotation.x) * w * 0.85;
      if (N.spine3) N.spine3.rotation.x += 0.12 * w; if (N.spine2) N.spine2.rotation.z += 0.07 * w; if (N.neck) N.neck.rotation.x += 0.08 * w;
      if (N.clavicleL) N.clavicleL.rotation.z -= 0.08 * w;
    }
    if (c.injuries && c.injuries.knee && c.anim && P.grounded && !busy && N.kneeR) {
      const sp = Math.hypot(P.vel.x, P.vel.z), k = Math.min(1, sp / 2) * (P.crouch ? 0.3 : 1), ph = Math.sin(c.anim.phase || 0);
      N.kneeR.rotation.x *= 1 - 0.55 * k;    // a stiff right leg
      N.hipR.rotation.x *= 1 - 0.3 * k;      // a shorter step on it
      N.pelvis.rotation.z += 0.09 * k * Math.max(0, ph);   // the hip drops as weight goes onto it
      if (N.spine3) N.spine3.rotation.z -= 0.08 * k * Math.max(0, ph);   // and the body leans off it
      if (N.head) N.head.rotation.z += 0.04 * k * Math.max(0, ph);
    }
  });
  return { KINDS, injure, treat,
    kit: { injuries: (c) => Object.keys(list(c || gb.hero.hero)), injure: (c, k) => injure(c || gb.hero.hero, k), treat: (c, k) => treat(c || gb.hero.hero, k) } };
});
