/* PIECES: the props, furniture and poses brought in from the owner's other games (kits/library), made usable.

     { "type": "piece", "prop": "<id>", "at": [x, y, z], "turn": 0-3 }   a prop built from boxes and cylinders, turned in
                quarter turns; its solid parts are colliders, rugs and glows are walk-through. 212 props: furniture,
                kitchen, tech, gym, displays, lights, yard, street, signs, vehicles, architecture, nature, decor, clutter.
     { "type": "pieceset", "set": "<id>", "at": [x, y, z], "turn": 0-3 }   a themed group of props (cafe terrace,
                living room, home gym, back alley, town park ...) laid out round a spot.

   Poses: 86 poses for people (sneaks, casts, bow shots, melee wind-ups and strikes, throws, catches, jump shots) and
   12 for the small dog. kit.strikePose(id, c) holds one on a character (the hero if c is left out) until it moves;
   kit.libraryPoses('humanoid' | 'shiba') lists them. kit.libraryProps(cat) lists the props, kit.propSets() the sets. */
GB.module('pieces', { needs: ['level', 'render', 'character'], uses: ['library', 'hero'] }, (gb) => {
  const L = gb.level, T = THREE, LIB = gb.library || {}, PROPS = (LIB.props && LIB.props.list) || [], SETS = (LIB.props && LIB.props.sets) || [];
  const byId = {}; for (const q of PROPS) byId[q.id] = q;
  const rot = (x, z, k) => (k === 1 ? [z, -x] : k === 2 ? [-x, -z] : k === 3 ? [-z, x] : [x, z]);
  const colorOf = (c) => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c === undefined ? 0x9aa0a7 : c);
  function build(s) {
    const P = byId[s.prop]; if (!P) throw new Error('pieces: no prop "' + s.prop + '"');
    const at = s.at || [0, 0, 0], k = ((s.turn || 0) % 4 + 4) % 4, x0 = at[0], y0 = at.length === 3 ? at[1] : 0, z0 = at.length === 3 ? at[2] : at[1];
    const H = { parts: [], meshes: [] };
    for (const q of P.parts) {
      const o = rot(q.at[0], q.at[2], k), sz = k % 2 ? [q.size[2], q.size[1], q.size[0]] : q.size, x = x0 + o[0], y = y0 + q.at[1], z = z0 + o[1];
      if (q.solid !== false) {
        const b = L.box(x, y, z, sz[0], sz[1], sz[2], colorOf(q.color), !!q.climb);
        if (q.shape === 'cyl') { b.mesh.visible = false; b.mesh.userData.noBatch = true; }
        H.parts.push(b);
        if (q.shape !== 'cyl') continue;
      }
      // walk-through parts, and the round look of cylinders
      const geo = q.shape === 'cyl' ? new T.CylinderGeometry(sz[0] / 2, sz[0] / 2, sz[1], 16) : new T.BoxGeometry(sz[0], sz[1], sz[2]);
      const m = new T.Mesh(geo, L.mat(colorOf(q.color)));
      m.position.set(x, y + sz[1] / 2, z); m.castShadow = true; m.receiveShadow = true; m.userData.noBatch = true;
      gb.render.scene.add(m); H.meshes.push(m);
    }
    return H;
  }
  function unbuild(H) {
    for (const b of H.parts) { const i = L.solids.indexOf(b.solid); if (i >= 0) L.solids.splice(i, 1); const j = L.levelMeshes.indexOf(b.mesh); if (j >= 0) L.levelMeshes.splice(j, 1); gb.render.dispose(b.mesh); }
    for (const m of H.meshes) gb.render.dispose(m);
  }
  gb.thing('piece', { label: 'Prop', fields: { prop: PROPS.map((q) => q.id) }, place: (s) => build(s), remove: unbuild });
  // a set: its props in a loose row-by-row layout round the spot
  function setLayout(id) {
    const S = SETS.find((q) => q.id === id); if (!S) throw new Error('pieces: no set "' + id + '"');
    const items = S.items.map((pid) => byId[pid]).filter(Boolean), out = [];
    const cols = Math.ceil(Math.sqrt(items.length)); let x = 0, z = 0, rowD = 0, rowW = [];
    items.forEach((P, i) => {
      if (i && i % cols === 0) { z += rowD + 1; rowD = 0; x = 0; }
      out.push({ prop: P.id, x: x + P.size[0] / 2, z: z + P.size[2] / 2 });
      x += P.size[0] + 1; rowD = Math.max(rowD, P.size[2]); rowW[Math.floor(i / cols)] = x;
    });
    const w = Math.max(...rowW) - 1, d = z + rowD;
    return { items: out.map((q) => ({ prop: q.prop, x: q.x - w / 2, z: q.z - d / 2 })), size: [w, d] };
  }
  gb.thing('pieceset', { label: 'Prop set', fields: { set: SETS.map((q) => q.id) }, place: (s) => {
    const at = s.at || [0, 0, 0], k = ((s.turn || 0) % 4 + 4) % 4, y = at.length === 3 ? at[1] : 0, z0 = at.length === 3 ? at[2] : at[1];
    return setLayout(s.set).items.map((q) => { const o = rot(q.x, q.z, k); return build({ prop: q.prop, at: [at[0] + o[0], y, z0 + o[1]], turn: k }); });
  }, remove: (list) => list.forEach(unbuild) });

  // ---- poses
  const CH = LIB.characters || {}, POSES = (CH.poses || []).concat(CH.shibaPoses || []);
  function strike(id, c) {
    c = c || (gb.hero && gb.hero.hero);
    const P = POSES.find((q) => q.id === id); if (!P || !c) return false;
    if (P.for === 'humanoid' && !c.creature) { c.poseData = P.joints; c.state.act = { type: 'emote', name: 'mine', t: 0 }; return true; }
    if (P.for !== 'humanoid' && c.creature && c.creature.id === P.for) { c.creature.poseData = P.joints; c.creature.act = { name: 'mine', t: 0, dur: Infinity }; return true; }
    return false;
  }
  return { byId, SETS, POSES, build, setLayout,
    kit: {
      libraryProps: (cat) => PROPS.filter((q) => !cat || q.cat === cat).map((q) => ({ id: q.id, label: q.label, cat: q.cat, tags: q.tags, size: q.size })),
      propSets: () => SETS.map((q) => ({ id: q.id, label: q.label, items: q.items.slice() })),
      libraryPoses: (kind) => POSES.filter((q) => !kind || q.for === kind).map((q) => ({ id: q.id, label: q.label, for: q.for })),
      strikePose: (id, c) => strike(id, c)
    } };
});
