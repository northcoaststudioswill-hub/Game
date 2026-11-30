/* BLOCKS: movement pieces for any level. The moves themselves live in body/motion (every character can use them);
   this kit builds the pieces and tells the motion code where they are.

   Things (game file or kit.place):
     { type: 'zipline',    from: [x, y, z], to: [x, y, z] }              jump up and grab it; it carries you down
     { type: 'pole',       at: [x, y0, z], height }                       climb it and spin round it
     { type: 'bar',        at: [x, y, z], length, alongX, posts }         swing on it, let go to fly
     { type: 'ladder',     at: [x, y0, z], height, alongX }               climb it
     { type: 'trampoline', at: [x, y, z], size: [w, h, d], bounce }       land on it and it throws you up */
GB.module('blocks', { needs: ['level', 'motion', 'character', 'sound', 'render'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render;
  const METAL = 0x7b8189;
  function zipline(a, b) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b);
    const dir = B.clone().sub(A), len = dir.length();
    dir.normalize();
    const cable = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, len, 6), new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.4 }));
    cable.position.copy(A).add(B).multiplyScalar(0.5);
    cable.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    scene.add(cable);
    const posts = [];
    for (const end of [A, B]) {   // a post at each end
      const post = new T.Mesh(new T.BoxGeometry(0.12, 2.6, 0.12), L.mat(L.colors.DARK));
      post.position.set(end.x, end.y - 1.1, end.z); post.castShadow = true;
      scene.add(post); posts.push(post);
    }
    const z = { A, B, dir, len, meshes: [cable, ...posts] };
    M.ZIPS.push(z);
    return z;
  }
  function pole(x, z, height, y0) {
    y0 = y0 || 0;
    const m = L.addMesh(new T.CylinderGeometry(0.05, 0.05, height, 10), METAL);
    m.position.set(x, y0 + height / 2, z);
    const p = { x, z, y0, y1: y0 + height, mesh: m, meshes: [m] };
    M.POLES.push(p);
    return p;
  }
  function bar(x, y, z, length, alongX, posts) {
    const m = L.addMesh(new T.CylinderGeometry(0.035, 0.035, length, 10), METAL);
    m.position.set(x, y, z); m.rotation.set(alongX ? 0 : Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    const pieces = [];
    if (posts !== false) for (const e of [-1, 1]) {   // uprights at both ends (solid: something to run into)
      const px = alongX ? x + e * length / 2 : x, pz = alongX ? z : z + e * length / 2;
      pieces.push(L.box(px, 0, pz, 0.12, y + 0.06, 0.12, METAL));
    }
    const b = { x, y, z, len: length, alongX: !!alongX, mesh: m, meshes: [m], pieces };
    M.BARS.push(b);
    return b;
  }
  function ladder(x, z, height, alongX, y0) {
    y0 = y0 || 0;
    const w = 0.55, made = L.box(x, y0, z, alongX ? w : 0.1, height, alongX ? 0.1 : w, L.colors.CLIMB, true);
    made.mesh.visible = false;   // the solid is what she climbs; rails and rungs are what you see
    made.solid.ladder = true; made.solid.surface = 'metal';
    const col = 0x8a6f4d, meshes = [];
    for (const e of [-1, 1]) { const r = L.addMesh(new T.BoxGeometry(0.05, height, 0.05), col); r.position.set(x + (alongX ? e * w / 2 : 0), y0 + height / 2, z + (alongX ? 0 : e * w / 2)); meshes.push(r); }
    for (let y = 0.3; y < height; y += 0.3) { const r = L.addMesh(new T.BoxGeometry(alongX ? w : 0.04, 0.04, alongX ? 0.04 : w), col); r.position.set(x, y0 + y, z); meshes.push(r); }
    made.meshes = meshes;
    return made;
  }
  const BOUNCERS = [];
  function trampoline(x, y, z, w, h, d, bounce) {
    const b = L.box(x, y, z, w, h || 0.4, d, L.colors.COOL);
    b.solid.bounce = bounce || 13;
    BOUNCERS.push(b.solid);
    return b;
  }
  // Anyone landing on a trampoline goes back up (after the move, so the landing has happened).
  function bounceOn(s0) {
    for (const s of BOUNCERS) {
      if (s0.pos.x > s.x0 && s0.pos.x < s.x1 && s0.pos.z > s.z0 && s0.pos.z < s.z1 && Math.abs(s0.pos.y - s.y1) < 0.08 && s0.vel.y <= 0.01) {
        s0.vel.y = s.bounce; s0.grounded = false; s0.pos.y = s.y1 + 0.01; s0.coyote = 0;
        gb.sound.sfx('boing', 1, s0.pos);
        return true;
      }
    }
    return false;
  }
  gb.phase('physics', () => {
    if (!BOUNCERS.length) return;
    for (const c of gb.character.ALL) if (!c.off && c.state && c.state.grounded && !c.riding) bounceOn(c.state);
  });

  // Taking a piece out again (an editor removing it).
  const dropMeshes = (o) => { for (const m of o.meshes || []) { L.levelMeshes.splice(L.levelMeshes.indexOf(m), 1); gb.render.dispose(m); } };
  const out = (list, o) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); };
  gb.thing('zipline', { label: 'Zipline', place: (s) => zipline(s.from, s.to), remove: (z) => { out(M.ZIPS, z); for (const m of z.meshes) gb.render.dispose(m); } });
  gb.thing('pole', { label: 'Pole', place: (s) => pole(s.at[0], s.at[2], s.height || 4, s.at[1]), remove: (p) => { out(M.POLES, p); dropMeshes(p); } });
  gb.thing('bar', { label: 'Swing bar', place: (s) => bar(s.at[0], s.at[1], s.at[2], s.length || 3, s.alongX, s.posts), remove: (b) => { out(M.BARS, b); dropMeshes(b); for (const p of b.pieces) L.removePiece(p); } });
  gb.thing('ladder', { label: 'Ladder', place: (s) => ladder(s.at[0], s.at[2], s.height || 3, s.alongX, s.at[1]), remove: (l) => { dropMeshes(l); L.removePiece(l); } });
  gb.thing('trampoline', { label: 'Trampoline', place: (s) => { const [w, h, d] = s.size || [3, 0.4, 3]; return trampoline(s.at[0], s.at[1], s.at[2], w, h, d, s.bounce); },
    remove: (b) => { out(BOUNCERS, b.solid); L.removePiece(b); } });

  return { zipline, pole, bar, ladder, trampoline, BOUNCERS,
    kit: { zipline: (a, b) => zipline(a, b), pole: (x, z, height, y0) => pole(x, z, height, y0), bar: (x, y, z, length, alongX, posts) => bar(x, y, z, length, alongX, posts),
      ladder: (x, z, height, alongX, y0) => ladder(x, z, height, alongX, y0), trampoline: (x, y, z, w, h, d, bounce) => trampoline(x, y, z, w, h, d, bounce) } };
});
