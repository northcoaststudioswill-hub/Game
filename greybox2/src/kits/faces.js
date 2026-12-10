/* FACES: everyone with the block skull gets a live face: eyes that blink, brows, a mouth, and cartoon marks (sweat,
   dizzy stars, a cross vein, a !). Twenty named faces are set by brow tilt and lift, how open the eyes are, the eye
   shape and the mouth. Which face shows comes from what is happening (hurt, knocked about, swinging, chasing, low on
   health, talking, cheering, down) and from a temperament that colours the quiet moments (cheery, calm, hype, stoic,
   regal, tired, cocky, grump, nervous, kid, eerie). Faces ease between each other rather than snap.
   Game file: "faces": false turns them off; a design may say "temper": "grump". Kit: setFace(c, name, secs),
   faceOf(c) -> name, faceNames(), temperOf(c). (Smooth-skin looks keep the face their look was made with.) */
GB.module('faces', { needs: ['character', 'render'], uses: ['health', 'enemies', 'hero'] }, (gb) => {
  if (gb.config.faces === false) return { kit: {} };
  const FX = {
    calm: {}, mad: { ba: 0.34, by: -0.15, mo: 'grit' }, fume: { ba: 0.4, by: -0.2, mo: 'grit', vein: 1 }, yell: { ba: 0.38, by: -0.1, eo: 0.9, mo: 'open' },
    hurt: { es: 'sq', ba: -0.3, by: 0.25, mo: 'open' }, dizzy: { eo: 0.55, ba: -0.16, mo: 'wavy', dizzy: 1 }, shock: { eo: 1.3, ba: -0.1, by: 0.5, mo: 'o', bang: 1 },
    ko: { es: 'x', ba: -0.2, by: 0.2, mo: 'tongue' }, happy: { es: 'hap', by: 0.25, mo: 'grin' }, sad: { ba: -0.4, eo: 0.65, mo: 'frown' },
    smug: { ba: 0.1, asym: 0.5, eo: 0.75, mo: 'smirk' }, worry: { ba: -0.34, by: 0.15, mo: 'wavy', sweat: 1 }, annoy: { ba: 0.24, asym: -0.35, eo: 0.7, mo: 'flat' },
    grin: { ba: 0.16, mo: 'grin' }, sleepy: { eo: 0.5, ba: -0.1 }, yawn: { eo: 0.1, by: 0.35, mo: 'open' }, focus: { ba: 0.2, eo: 0.85 }, stare: { eo: 1.18 },
    brow: { asym: 0.4 }, talk: { mo: 'talk' }
  };
  const TEMPERS = ['cheery', 'calm', 'hype', 'stoic', 'regal', 'tired', 'cocky', 'grump', 'nervous', 'kid', 'eerie'];
  const mat = (c) => new T.MeshBasicMaterial({ color: c });
  const M = { dark: mat(0x1a1416), mouth: mat(0x6a2a28), inside: mat(0x3a1418), white: mat(0xffffff), tongue: mat(0xf06080), sweat: mat(0x8fd8ff), vein: mat(0xe83030), star: mat(0xffd94d) };
  const BOX = new T.BoxGeometry(1, 1, 1); BOX.userData.shared = true;
  const hash = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const FACES = new Map();
  function piece(parent, m) { const b = new T.Mesh(BOX, m); b.userData.noBatch = true; b.castShadow = false; parent.add(b); return b; }
  function build(c) {
    const head = c.nodes && c.nodes.head; if (!head) return null;
    const skull = head.children.find((o) => o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.height > o.geometry.parameters.width && o.geometry.parameters.depth > 0.15);
    if (!skull) return null;
    const hK = skull.geometry.parameters.height / 0.21, g = new T.Group(); g.position.set(0, 0, 0.113 * hK); head.add(g);
    const F = { c, g, skull, hK, eyes: [], brows: [], lids: [], mouth: new T.Group(), marks: new T.Group(), A: { ba: 0, by: 0, eo: 1, as: 0 }, cur: 'calm', mo: '', es: '', forced: null, forcedT: 0, hurtT: 9, swingT: 9, seed: (hash(c.name || c.id || Math.random()) % 1000) / 1000,
      temper: (c.bodyCfg && c.bodyCfg.temper) || (c.spec && c.spec.temper) || TEMPERS[hash(c.name || 'x' + Math.random()) % TEMPERS.length], t: 0 };
    for (const s of [-1, 1]) {
      const e = new T.Group(); e.position.set(s * 0.038 * hK, 0.122 * hK, 0); g.add(e);
      F.eyes.push({ e, parts: [], s });
      const b = piece(g, M.dark); b.scale.set(0.05 * hK, 0.011 * hK, 0.006); F.brows.push(b);
    }
    g.add(F.mouth); F.mouth.position.set(0, 0.035 * hK, 0); head.add(F.marks); F.marks.position.set(0, 0.105 * hK, 0);
    FACES.set(c, F); return F;
  }
  function clear(group) { for (let i = group.children.length - 1; i >= 0; i--) group.remove(group.children[i]); }
  // eyes: open (a dark block whose height follows openness, with a shine), squeezed, crosses, or happy arcs
  function eyes(F, es, eo) {
    for (const E of F.eyes) {
      for (const o of E.e.children) o.geometry === BOX || o.geometry.dispose();
      clear(E.e); const k = F.hK;
      if (es === 'x') { for (const r of [0.785, -0.785]) { const b = piece(E.e, M.dark); b.scale.set(0.034 * k, 0.008 * k, 0.006); b.rotation.z = r; } }
      else if (es === 'hap') { for (const s2 of [-1, 1]) { const b = piece(E.e, M.dark); b.scale.set(0.02 * k, 0.007 * k, 0.006); b.position.set(s2 * 0.007 * k, 0.002 * k, 0); b.rotation.z = -s2 * 0.62; } }
      else if (es === 'sq') { for (const s2 of [1, -1]) { const b = piece(E.e, M.dark); b.scale.set(0.024 * k, 0.007 * k, 0.006); b.position.set(0, s2 * 0.005 * k, 0); b.rotation.z = s2 * E.s * 0.5; } }
      else { const h = Math.max(0.004, 0.032 * eo) * k, b = piece(E.e, M.dark); b.scale.set(0.02 * k, h, 0.006); if (eo > 0.5) { const w = piece(E.e, M.white); w.scale.set(0.007 * k, 0.008 * k, 0.004); w.position.set(-0.004 * k, h * 0.25, 0.004); } }
    }
  }
  function mouth(F, mo, open) {
    clear(F.mouth); const k = F.hK, bx = (x, y, w, h, m, z) => { const b = piece(F.mouth, m); b.position.set(x * k, y * k, (z || 0)); b.scale.set(w * k, h * k, 0.006); return b; };
    if (mo === 'flat') bx(0, 0, 0.034, 0.007, M.mouth);
    else if (mo === 'smile') { bx(0, -0.002, 0.036, 0.007, M.mouth); bx(-0.022, 0.004, 0.009, 0.009, M.mouth); bx(0.022, 0.004, 0.009, 0.009, M.mouth); }
    else if (mo === 'frown') { bx(0, 0.002, 0.036, 0.007, M.mouth); bx(-0.022, -0.005, 0.009, 0.009, M.mouth); bx(0.022, -0.005, 0.009, 0.009, M.mouth); }
    else if (mo === 'open' || mo === 'tongue') { bx(0, -0.002, 0.03, 0.024, M.inside); bx(0, 0.007, 0.025, 0.006, M.white, 0.002); bx(mo === 'tongue' ? 0.006 : 0, mo === 'tongue' ? -0.016 : -0.009, mo === 'tongue' ? 0.014 : 0.016, mo === 'tongue' ? 0.02 : 0.007, M.tongue, 0.003); }
    else if (mo === 'grin') { bx(0, 0, 0.05, 0.018, M.inside); bx(0, 0, 0.045, 0.012, M.white, 0.002); }
    else if (mo === 'grit') { bx(0, 0, 0.042, 0.016, M.inside); bx(0, 0, 0.036, 0.011, M.white, 0.002); bx(0, 0, 0.036, 0.002, M.inside, 0.003); }
    else if (mo === 'smirk') { bx(0.004, 0, 0.032, 0.007, M.mouth); bx(0.024, 0.006, 0.009, 0.009, M.mouth); }
    else if (mo === 'o') bx(0, -0.002, 0.018, 0.021, M.inside);
    else if (mo === 'wavy') { bx(-0.014, 0.003, 0.014, 0.007, M.mouth); bx(0, -0.003, 0.014, 0.007, M.mouth); bx(0.014, 0.003, 0.014, 0.007, M.mouth); }
    else if (mo === 'talk') { bx(0, -0.002, 0.026, 0.006 + 0.016 * open, M.inside); }
  }
  function marks(F, X, t) {
    clear(F.marks); const k = F.hK;
    if (X.sweat) for (let i = 0; i < 2; i++) { const ph = (t * 0.8 + i * 0.5) % 1, b = piece(F.marks, M.sweat); b.scale.set(0.012 * k, 0.018 * k, 0.012 * k); b.position.set((i ? -1 : 1) * 0.095 * k, 0.07 * k - ph * 0.06 * k, 0.04 * k); }
    if (X.dizzy) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.094, b = piece(F.marks, M.star); b.scale.setScalar(0.026 * k); b.position.set(Math.cos(a) * 0.12 * k, 0.15 * k, Math.sin(a) * 0.12 * k); b.rotation.set(0.785, a * 2, 0.785); }
    if (X.vein) for (const r of [0, Math.PI / 2]) { const b = piece(F.marks, M.vein); b.scale.set(0.034 * k, 0.008 * k, 0.006); b.position.set(0.05 * k, 0.085 * k, 0.103 * k); b.rotation.z = r + 0.785; }
    if (X.bang) { const a = piece(F.marks, M.star); a.scale.set(0.02 * k, 0.05 * k, 0.02 * k); a.position.set(0, 0.2 * k, 0); const d = piece(F.marks, M.star); d.scale.setScalar(0.02 * k); d.position.set(0, 0.155 * k, 0); }
  }
  // which face, right now
  function pick(F) {
    const c = F.c, P = c.state, act = P && P.act, H = c.hp, tp = F.temper, cold = tp === 'stoic' || tp === 'eerie', proud = tp === 'regal' || tp === 'grump';
    if (F.forcedT > 0) return F.forced;
    if (H && H.dead) return 'ko';
    if (act && (act.type === 'ragdoll' || act.type === 'bonk')) return act.heavy || act.type === 'ragdoll' ? 'dizzy' : 'hurt';
    if (F.hurtT < 0.9) return tp === 'nervous' || tp === 'kid' ? 'worry' : proud ? 'fume' : 'hurt';
    if (act && act.type === 'stumble') return 'shock';
    if (c.sayT > 0) return 'talk';
    if (F.swingT < 0.5) return cold ? 'focus' : 'yell';
    if (act && act.type === 'emote') { const n = act.name; if (n === 'cheer' || n === 'dance' || n === 'wave' || n === 'fan') return tp === 'cocky' || tp === 'regal' ? 'smug' : 'happy'; if (n === 'lie' || n === 'sit' || n === 'lounge') return 'sleepy'; if (n === 'pant') return 'worry'; if (n === 'fold' || n === 'hips') return proud ? 'annoy' : 'smug'; }
    if (c.enemy) { const m = c.enemy.mode; if (m === 'alert') return cold ? 'focus' : 'mad'; if (m === 'suspect' || m === 'search') return 'focus'; }
    if (H && H.max && H.hp < H.max * 0.3) return cold || tp === 'regal' ? 'mad' : 'worry';
    if (P && !P.grounded && P.vel && P.vel.y < -6) return 'shock';
    if (tp === 'tired') return (F.t + F.seed * 30) % 9 < 1.3 ? 'yawn' : 'sleepy';
    if (tp === 'eerie') return 'stare'; if (tp === 'cocky') return 'brow'; if (tp === 'cheery' || tp === 'kid') return 'grin'; if (tp === 'grump') return 'annoy';
    return 'calm';
  }
  gb.on('hurt', (c) => { const F = FACES.get(c); if (F) F.hurtT = 0; });
  gb.on('swing', (c) => { const F = FACES.get(c); if (F) F.swingT = 0; });
  gb.phase('pose', (dt) => {
    const cam = gb.render.camera.position;
    for (const c of gb.character.ALL) {
      if (c.off || !c.nodes || c.creature) continue;
      let F = FACES.get(c);
      if (F === undefined) { F = build(c); if (!F) { FACES.set(c, null); continue; } }
      if (!F) continue;
      F.t += dt; F.hurtT += dt; F.swingT += dt; F.forcedT = Math.max(0, F.forcedT - dt); if (c.sayT > 0) c.sayT -= dt;
      const show = F.skull.visible && c.rig && c.rig.visible !== false && c.state.pos.distanceToSquared(cam) < 900; F.g.visible = F.marks.visible = show;
      if (!show) continue;
      const nm = pick(F), X = FX[nm] || FX.calm, es = X.es || 'n';
      let eo = X.eo === undefined ? 1 : X.eo;
      if (es === 'n' && eo > 0.4 && F.temper !== 'eerie') { const per = (F.temper === 'kid' ? 1.7 : F.temper === 'nervous' ? 1.9 : 3.2) + F.seed; if ((F.t + F.seed * 5) % per < 0.12) eo = 0.08; }   // a blink
      const A = F.A, k = Math.min(1, dt * 14);
      A.ba += ((X.ba || 0) - A.ba) * k; A.by += ((X.by || 0) - A.by) * k; A.eo += (eo - A.eo) * Math.min(1, k * 1.8); A.as += ((X.asym || 0) - A.as) * k;
      const wob = X.dizzy ? Math.sin(F.t * 9) : 0;
      const eoNow = Math.max(0.08, Math.min(1.4, A.eo * (1 + wob * 0.3))), ek = es + Math.round(eoNow * 12);
      if (ek !== F.es) { eyes(F, es, eoNow); F.es = ek; }
      F.brows.forEach((b, i) => { const s = i ? 1 : -1, up = s > 0 ? A.as : 0; b.position.set(s * 0.038 * F.hK, (0.155 + A.by * 0.03 + (up > 0 ? up * 0.02 : up * 0.01)) * F.hK, 0.002); b.rotation.z = -s * (A.ba * (up > 0 ? 0.3 : 1)) - (up < 0 ? up * 0.5 : 0); });
      const mo = X.mo || (F.temper === 'cheery' ? 'smile' : 'flat'), open = mo === 'talk' ? Math.abs(Math.sin(F.t * 14)) : 0;
      if (mo !== F.mo || mo === 'talk') { mouth(F, mo, open); F.mo = mo; }
      if (X.sweat || X.dizzy || X.vein || X.bang || F.marks.children.length) marks(F, X, F.t);
      F.cur = nm;
    }
  });
  gb.on('removed', (c) => { const F = FACES.get(c); if (F) { F.g.removeFromParent(); F.marks.removeFromParent(); } FACES.delete(c); });
  return { FX, FACES, kit: { setFace: (c, name, secs) => { const F = FACES.get(c) || build(c); if (!F || !FX[name]) return false; F.forced = name; F.forcedT = secs || 1.5; return true; },
    faceOf: (c) => { const F = FACES.get(c || gb.hero.hero); return F ? F.cur : null; }, faceNames: () => Object.keys(FX), temperOf: (c) => { const F = FACES.get(c); return F ? F.temper : null; },
    setTemper: (c, t) => { const F = FACES.get(c) || build(c); if (F && TEMPERS.includes(t)) F.temper = t; return !!F; } } };
});
