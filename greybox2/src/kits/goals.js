/* GOALS: rings to pass through (in the sky for a flyer or a mount, in the water for a swimmer) and flags on high
   tops (from greybox v22's 28-goals.js). Anyone a player controls collects them, riding or in any form.

     { "type": "ring", "at": [x, y, z], "r": 3, "toward": [x, y, z] }   the hole faces `toward` (the next ring)
     { "type": "flag", "at": [x, y, z] }                                  y = the top it stands on

   Found ones are remembered in this browser (per game title) and count in kit.goals(); missions can wait for them
   (gb.on('goal', (kind, n, total) => ...)). The Tune panel's "Clear rings and flags" starts again. */
GB.module('goals', { needs: ['render', 'character', 'sound', 'ui'] }, (gb) => {
  const { scene } = gb.render, { sfx } = gb.sound;
  const RINGS = [], FLAGS = [];
  const GOAL = 0xffb020, GOT = 0x45c46a;
  const key = 'greybox-goals:' + (gb.config.title || 'game');
  let saved = { rings: [], flags: [] };
  try { saved = JSON.parse(localStorage.getItem(key) || 'null') || saved; } catch (err) { /* nothing saved */ }
  const idOf = (list, at) => list.length + ':' + at.map((v) => Math.round(v * 10) / 10).join(',');
  function mark(item, got) {
    item.got = got;
    const m = item.mesh ? item.mesh.material : item.cloth.material;
    m.color.setHex(got ? GOT : GOAL); m.emissive.setHex(got ? 0x0f3a1c : 0x5a3a00);
    if (item.mesh) m.opacity = got ? 0.35 : 1;
  }
  function addRing(s) {
    const [x, y, z] = s.at, r = s.r || 3;
    const mesh = new T.Mesh(new T.TorusGeometry(r, Math.max(0.09, r * 0.07), 8, 40),
      new T.MeshStandardMaterial({ color: GOAL, emissive: 0x5a3a00, roughness: 0.4, transparent: true, opacity: 1 }));
    mesh.position.set(x, y, z);
    if (s.toward) mesh.rotation.y = Math.atan2(s.toward[0] - x, s.toward[2] - z);
    scene.add(mesh);
    const R = { mesh, r, got: false, id: idOf(RINGS, s.at) };
    RINGS.push(R);
    if (saved.rings.includes(R.id)) mark(R, true);
    return R;
  }
  function addFlag(s) {
    const [x, y, z] = s.at, g = new T.Group();
    const m = new T.MeshStandardMaterial({ color: GOAL, emissive: 0x5a3a00, roughness: 0.5 });
    const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.6, 6), new T.MeshStandardMaterial({ color: 0x2b3138 }));
    pole.position.y = 0.8;
    const cloth = new T.Mesh(new T.BoxGeometry(0.6, 0.38, 0.03), m);
    cloth.position.set(0.3, 1.38, 0); cloth.userData.dynamic = true;
    pole.castShadow = cloth.castShadow = true;
    g.add(pole, cloth); g.position.set(x, y, z);
    scene.add(g);
    const F = { g, cloth, got: false, id: idOf(FLAGS, s.at) };
    FLAGS.push(F);
    if (saved.flags.includes(F.id)) mark(F, true);
    return F;
  }
  function save() {
    saved = { rings: RINGS.filter((q) => q.got).map((q) => q.id), flags: FLAGS.filter((q) => q.got).map((q) => q.id) };
    try { localStorage.setItem(key, JSON.stringify(saved)); } catch (err) { /* storage blocked */ }
  }
  const count = () => ({ rings: RINGS.filter((q) => q.got).length, flags: FLAGS.filter((q) => q.got).length, totalRings: RINGS.length, totalFlags: FLAGS.length });
  function found(kind, c) {
    save();
    const n = count(), got = n.rings + n.flags, total = n.totalRings + n.totalFlags;
    gb.emit('goal', kind, got, total, c);
    if (got === total) {
      setTimeout(() => { gb.ui.toast('All ' + total + ' found!'); sfx('all'); }, 900);
      const P = c.state;
      if (!c.creature && !c.riding && P.grounded && !P.act) P.act = { type: 'emote', name: 'cheer', t: 0 };
    }
  }
  function clear() { for (const q of RINGS) mark(q, false); for (const q of FLAGS) mark(q, false); save(); gb.ui.toast('Rings and flags cleared'); }
  const centre = new T.Vector3();
  gb.phase('react', (dt, t) => {
    for (const f of FLAGS) f.cloth.rotation.y = 0.25 * Math.sin(t * 3 + f.g.position.x);
    for (const c of gb.character.ALL) {
      if (c.player < 0 || c.off || !c.state) continue;
      const riding = !!c.riding, b = riding ? c.riding.creature : c.state;
      const up = riding ? 0 : c.creature ? c.creature.cfg.height * 0.5 : 1.0 * (c.K || 1);
      centre.set(b.pos.x, (b.visY !== undefined ? b.visY : b.pos.y) + up, b.pos.z);
      const slack = riding ? 1.4 : 0.5;
      for (const r of RINGS) {
        if (r.got || centre.distanceTo(r.mesh.position) > r.r + slack) continue;
        mark(r, true); gb.ui.toast('Ring ' + RINGS.filter((q) => q.got).length + ' of ' + RINGS.length); sfx('ring'); found('ring', c);
      }
      for (const f of FLAGS) {
        if (f.got) continue;
        const fx = f.g.position.x - centre.x, fz = f.g.position.z - centre.z, fy = f.g.position.y + 0.8 - centre.y;
        if (Math.hypot(fx, fz) < (riding ? 2.6 : 1.4) && Math.abs(fy) < (riding ? 2.5 : 1.6)) {
          mark(f, true); gb.ui.toast('Flag ' + FLAGS.filter((q) => q.got).length + ' of ' + FLAGS.length); sfx('flag'); found('flag', c);
        }
      }
    }
  });
  const removeFrom = (list, o, obj) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); gb.render.dispose(obj); };
  gb.thing('ring', { label: 'Ring', place: (s) => addRing(s), remove: (R) => removeFrom(RINGS, R, R.mesh) });
  gb.thing('flag', { label: 'Flag', place: (s) => addFlag(s), remove: (F) => removeFrom(FLAGS, F, F.g) });
  return { RINGS, FLAGS, clear,
    kit: { goals: () => count(), clearGoals: () => clear(), ring: (x, y, z, r, toward) => gb.kit.place({ type: 'ring', at: [x, y, z], r, toward }), flag: (x, y, z) => gb.kit.place({ type: 'flag', at: [x, y, z] }) } };
});
