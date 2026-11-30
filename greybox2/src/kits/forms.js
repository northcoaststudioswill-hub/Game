/* FORMS: shapeshifting (from greybox v22). A person turns into a creature (the Shiba, spider, rat, snake, eagle or
   giant flying ocelot) and back. The skeleton reshapes in place: every joint of the old skeleton slides to a matching
   joint of the new one (heads to heads, arms to front legs or wings, legs to legs, spines and tails to spines and tails,
   left to left), the new bones stretching as they go, while she keeps moving. What she carries drops in a pile; back
   as herself nearby, she picks it up again.
     N / hold LB / Transform: the next form · U: back to herself
   A design's moves.forms lists the forms it may take (all of them if it doesn't say); the game file's forms limits
   the whole game. */
GB.module('forms', { needs: ['character', 'creatures', 'motion', 'sound', 'render', 'ui', 'input', 'camera'], uses: ['props'] }, (gb) => {
  const { scene } = gb.render, { sfx } = gb.sound;
  const ORDER = ['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'];
  const NAME = { human: 'yourself again', shiba: 'a Shiba', spider: 'a giant spider', rat: 'a rat', snake: 'a snake', eagle: 'an eagle', ocelot: 'a giant flying ocelot' };
  const REGION_FALLBACK = { wing: ['arm', 'body'], arm: ['body'], leg: ['body'], tail: ['body'], head: ['body'], body: ['head'] };
  function regionOf(n) {
    if (/head|skull|neck|jaw|ear|beak|chelicera|fang|palp|tongue|snout|whisker|nose/i.test(n)) return 'head';
    if (/tail/i.test(n)) return 'tail';
    if (/wing|primary|secondary|alula/i.test(n)) return 'wing';
    if (/^leg[12]|clavicle|shoulder|elbow|forearm|wrist|hand|index|middle|ring|pinky|thumb|scapula|front|dewclaw/i.test(n)) return 'arm';
    if (/^leg[34]|pelvisSide|hip|knee|ankle|foot|toe|hock|hind|hallux/i.test(n)) return 'leg';
    return 'body';
  }
  const SIDE_COL = { '0': new T.Color(0xffb020), '1': new T.Color(0x3d95ff), '-1': new T.Color(0xff5a52) };
  // Every joint of a character's skeleton as posed now: world position, side, size, parent, body region.
  function snapshot(c) {
    c.rig.updateMatrixWorld(true);
    const info = Object.fromEntries(c.spec.defs.map((d) => [d.name, d]));
    return c.jointList.map((j) => { const d = info[j.name] || {}; return { name: j.name, parent: d.parent, side: d.side || 0, r: (d.r || 0.02) * (c.creature ? 1 : c.scale) * (c.creature && c.bodyCfg.size ? c.bodyCfg.size : 1), region: regionOf(j.name), pos: new T.Vector3().setFromMatrixPosition(j.matrixWorld) }; });
  }
  function normalise(list, yaw, origin) {   // positions in the body's own frame, scaled to a 0..1 box
    const c = Math.cos(-yaw), sn = Math.sin(-yaw), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const q of list) {
      const x = q.pos.x - origin.x, z = q.pos.z - origin.z;
      q.n = [x * c + z * sn, q.pos.y - origin.y, -x * sn + z * c];
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q.n[k]); hi[k] = Math.max(hi[k], q.n[k]); }
    }
    for (const q of list) q.n = q.n.map((v, k) => (v - lo[k]) / Math.max(1e-3, hi[k] - lo[k]));
    return Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  }
  function bestMatch(q, pool) {
    let cands = pool.filter((o) => o.region === q.region);
    for (const fb of REGION_FALLBACK[q.region]) { if (cands.length) break; cands = pool.filter((o) => o.region === fb); }
    if (!cands.length) cands = pool;
    const same = cands.filter((o) => o.side === q.side || o.side === 0 || q.side === 0);
    if (same.length) cands = same;
    let best = cands[0], bd = Infinity;
    for (const o of cands) { const d = (o.n[0] - q.n[0]) ** 2 + (o.n[1] - q.n[1]) ** 2 + (o.n[2] - q.n[2]) ** 2; if (d < bd) { bd = d; best = o; } }
    return best;
  }
  // Stand a freshly built skeleton up at rest where the character is, so its joints can be measured.
  function standAtRest(c) {
    const P = c.state;
    if (c.creature) { const cr = c.creature; cr.root.position.set(P.pos.x, P.visY + cr.cfg.pivot, P.pos.z); cr.root.rotation.set(0, P.yaw, 0); cr.body.position.y = -cr.cfg.pivot; }
    else { c.rig.position.set(P.pos.x, P.visY, P.pos.z); c.rig.rotation.set(0, P.yaw, 0); c.nodes.pelvis.position.y = 1.0; }
  }
  const MORPH_TIME = 0.6;
  const ballGeo = new T.SphereGeometry(1, 10, 8), boneGeo = new T.CylinderGeometry(1, 1, 1, 6), UP = new T.Vector3(0, 1, 0);
  const allowed = (c) => {
    const game = gb.config.forms, mine = c.moves && c.moves.forms;
    return ORDER.filter((f) => (!game || game.includes(f)) && (!mine || mine.includes(f)) && !(c.locked && c.locked.has('form:' + f)));   // locked: kits/abilities
  };
  const formOf = (c) => (c.creature ? c.creature.id : 'human');
  function transform(c, form) {
    if (c.morph || formOf(c) === form || c.rd.on) return false;
    if (c.jammed) { if (c.player === 0) gb.ui.toast('Jammed!'); return false; }   // a crew jammer (kits/crew) blocks it
    if (form !== 'human' && !allowed(c).includes(form)) return false;
    if (!c.formHome) c.formHome = Object.assign({}, c.bodyCfg);   // her own body, to come back to
    const P = c.state, pos = P.pos.clone(), yaw = P.yaw, from = formOf(c);
    const A = snapshot(c);
    gb.emit('transform', c, form);
    const cfg = form === 'human' ? c.formHome : { species: form, colors: c.formHome.colors, name: c.formHome.name };
    if (c.state.carry && gb.props) gb.props.drop(c, false);
    gb.character.rebuild(c, cfg, cfg.colors);
    standAtRest(c);
    const B = snapshot(c);
    c.rig.visible = false; if (c.creature && c.creature.membrane) c.creature.membrane.visible = false;
    const size = Math.max(normalise(A, yaw, pos), normalise(B, yaw, pos), 0.4);
    const pairs = [], used = new Set();
    for (const a of A) { const b = bestMatch(a, B); used.add(b); pairs.push([a, b]); }
    for (const b of B) if (!used.has(b)) pairs.push([bestMatch(b, A), b]);
    const srcIdx = {}, tgtIdx = {};
    pairs.forEach(([a, b], i) => { if (i < A.length && srcIdx[a.name] === undefined) srcIdx[a.name] = i; if (tgtIdx[b.name] === undefined) tgtIdx[b.name] = i; });
    const srcLinks = [], tgtLinks = [];
    A.forEach((a, i) => { if (a.parent && srcIdx[a.parent] !== undefined) srcLinks.push([i, srcIdx[a.parent]]); });
    B.forEach((b) => { if (b.parent && tgtIdx[b.parent] !== undefined) tgtLinks.push([tgtIdx[b.name], tgtIdx[b.parent]]); });
    const boneSet = (links, fade) => { const im = new T.InstancedMesh(boneGeo, new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55, transparent: fade, opacity: 1 }), Math.max(1, links.length)); im.frustumCulled = false; im.castShadow = true; scene.add(im); return im; };
    const mesh = new T.InstancedMesh(ballGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }), pairs.length);
    mesh.frustumCulled = false; mesh.castShadow = true; scene.add(mesh);
    c.morph = { t: 0, from, to: form, pairs, mesh, size, srcLinks, tgtLinks, srcLines: boneSet(srcLinks, true), tgtLines: boneSet(tgtLinks, false), start: pos, yaw0: yaw,
      pts: pairs.map(() => new T.Vector3()), rad: pairs.map(() => 0.01), cracked: false };
    sfx('crack', 1, pos); sfx('creak', 0.9, pos);
    if (c.player === 0) gb.camera.shake(0.08);
    if (c.player >= 0) gb.ui.toast('You are ' + NAME[form]);
    return true;
  }
  const mP = new T.Vector3(), mM = new T.Matrix4(), mQ = new T.Quaternion(), mS = new T.Vector3(), mC = new T.Color(), mD = new T.Vector3(), turn = new T.Quaternion();
  function stepMorph(c, dt) {
    const m = c.morph, spread = 0.1, travel = MORPH_TIME - spread, P = c.state;
    m.t += dt;
    turn.setFromAxisAngle(UP, P.yaw - m.yaw0);
    let done = true;
    m.pairs.forEach(([a, b], i) => {
      const k = clamp((m.t - (1 - a.n[1]) * spread) / travel, 0, 1), e = smooth(k), strain = Math.sin(Math.PI * e);   // the head end goes a touch first
      if (k < 1) done = false;
      mP.lerpVectors(a.pos, b.pos, e);
      mP.x += Math.sin(m.t * 61 + i) * m.size * 0.004 * strain; mP.y += Math.sin(m.t * 53 + i * 1.7) * m.size * 0.004 * strain;   // a strained tremor
      mP.sub(m.start).applyQuaternion(turn).add(mD.set(P.pos.x, P.visY, P.pos.z));   // carried along as she moves
      m.pts[i].copy(mP);
      const r = lerp(a.r, b.r, e) * (1 + 0.25 * strain);
      m.rad[i] = r;
      m.mesh.setMatrixAt(i, mM.compose(mP, mQ.identity(), mS.set(r, r, r)));
      m.mesh.setColorAt(i, mC.copy(SIDE_COL[a.side] || SIDE_COL['0']).lerp(SIDE_COL[b.side] || SIDE_COL['0'], e));
    });
    m.mesh.instanceMatrix.needsUpdate = true;
    if (m.mesh.instanceColor) m.mesh.instanceColor.needsUpdate = true;
    const fill = (im, links) => {
      links.forEach(([i, j], k) => {
        const a = m.pts[i], b = m.pts[j];
        mD.subVectors(a, b);
        const len = mD.length(), r = Math.max(0.002, Math.min(m.rad[i], m.rad[j]) * 0.6);
        mQ.setFromUnitVectors(UP, len > 1e-6 ? mD.multiplyScalar(1 / len) : UP);
        im.setMatrixAt(k, mM.compose(mP.addVectors(a, b).multiplyScalar(0.5), mQ, mS.set(r, Math.max(len, 1e-4), r)));
      });
      im.count = links.length; im.instanceMatrix.needsUpdate = true;
    };
    fill(m.srcLines, m.srcLinks); fill(m.tgtLines, m.tgtLinks);
    const prog = clamp(m.t / MORPH_TIME, 0, 1);
    m.srcLines.material.opacity = 1 - prog;
    if (!m.cracked && prog > 0.55) { m.cracked = true; sfx('crack', 0.7, P.pos); }
    if (done) {
      for (const o of [m.mesh, m.srcLines, m.tgtLines]) { o.removeFromParent(); o.material.dispose(); o.dispose(); }
      c.morph = null; c.rig.visible = true;
      if (c.creature && c.creature.membrane) c.creature.membrane.visible = true;
    }
  }
  // The skeleton stays hidden while it reshapes; the morph joints are drawn instead.
  gb.phase('pose', (dt) => { for (const c of gb.character.ALL) if (c.morph) { c.rig.visible = false; stepMorph(c, dt); } });
  const I = gb.input;
  const canAny = (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && c.formHome !== false && allowed(c).length); };
  I.action('transform', { keys: ['KeyN'], padHold: 4, hint: 'transform', when: canAny, touch: { label: 'Transform', menu: true, pin: true } });
  I.action('unmorph', { keys: ['KeyU'], hint: 'back to yourself', when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && c.formHome && c.creature); } });
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      if (c.off || c.morph || c.player < 0) continue;
      const I2 = c.intent;
      if (I2.pressed('transform')) {
        const list = ['human'].concat(allowed(c)), i = list.indexOf(formOf(c));
        if (list.length < 2) gb.ui.toast('No forms'); else transform(c, list[(i + 1) % list.length]);
      } else if (I2.pressed('unmorph') && c.creature && c.formHome) transform(c, 'human');
    }
  });
  return { ORDER, transform, formOf, allowed,
    kit: { transform: (form, c) => transform(c || gb.character.ALL[0], form), form: (c) => formOf(c || gb.character.ALL[0]) } };
});
