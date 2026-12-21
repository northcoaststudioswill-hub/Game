// Shaders ready before the fight. The graphics driver builds a shader the first time something that needs it is drawn, and
// on a phone each one can cost a visible hitch: the first swing, the first puff of dust, the first person to walk in. While
// the title is up (or in the first second of play, if there was no title) this asks the driver for all of them at once: the
// chapter's own, and the ones only a fight uses, built from throwaway copies that are never put in the scene.
import * as THREE from 'three';

export function start(ctx) {
  const { scene, camera, renderer, G, POST, HUMS, FACES, humanoid, PUFF_TEX, ENEMY_TYPES } = ctx, t0 = performance.now(), keep = [];
  const hold = (mat, geo = new THREE.PlaneGeometry(1, 1), kind = THREE.Mesh) => { keep.push(mat); return new kind(geo, mat); }; // kept for good: a shader is thrown away with its last material
  const sprite = (o, wrap = new THREE.Group()) => { const m = new THREE.SpriteMaterial({ map: PUFF_TEX, transparent: true, depthWrite: false, ...o }); keep.push(m); wrap.add(new THREE.Sprite(m)); return wrap; };
  function fightKit() { // one of each thing the fight code makes on the spot (14, 15, 38)
    const g = new THREE.Group(), add = THREE.AdditiveBlending;
    for (const fog of [true, false]) for (const blending of [THREE.NormalBlending, add]) sprite({ fog, blending }, g);
    g.add(hold(new THREE.MeshBasicMaterial({ transparent: true, blending: add, depthWrite: false, side: THREE.DoubleSide, fog: false, forceSinglePass: true })), hold(new THREE.MeshBasicMaterial({ color: 1 })), hold(new THREE.MeshBasicMaterial({ fog: false })), hold(new THREE.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false })), hold(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })),
      hold(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true })), hold(new THREE.MeshStandardMaterial({ roughness: .7, metalness: .4 })), hold(new THREE.LineBasicMaterial({ transparent: true }), undefined, THREE.Line), hold(new THREE.LineBasicMaterial({ transparent: true, fog: false }), undefined, THREE.Line));
    return g;
  }
  function stranger(gun) { // somebody to fight, dressed and then let go: the same cloth, visor and weapon metal the real ones wear
    const nH = HUMS.length, nF = FACES.length, h = humanoid({ ...ENEMY_TYPES[gun ? 'gunner' : 'bruiser'] }); scene.remove(h.root); HUMS.length = nH; FACES.length = nF;
    const g = new THREE.Group(), seen = new Set(), bone = new THREE.Bone(), skel = new THREE.Skeleton([bone]);
    h.root.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (seen.has(m)) continue; seen.add(m); keep.push(m); g.add(new THREE.Mesh(o.geometry, m));
      if (window.QB_BATCH && !m.transparent) { const s = new THREE.SkinnedMesh(o.geometry, m); s.bind(skel); g.add(s); } } }); // merged people are skinned (draw-batch.js), which is a shader of its own
    return g;
  }
  let step = 0;
  const timer = setInterval(() => {
    if (G.levelLoading || performance.now() - t0 < 900 || !window.QB_BATCH && performance.now() - t0 < 1500 || document.hidden) return;
    if (POST.on && !POST.rt) return; // the first frame hasn't been drawn yet: nothing to match
    const was = renderer.getRenderTarget(); renderer.setRenderTarget(POST.on ? POST.rt : null); // a shader is made for where it draws to
    try {
      if (step === 0) renderer.compile(fightKit(), camera, scene);
      else if (step < 3) renderer.compile(stranger(step === 2), camera, scene);
      else { if (G.phase === 'title') renderer.compile(scene, camera); clearInterval(timer); window.QB_WARM = true; }
    } catch (e) { clearInterval(timer); console.warn('shader warm-up skipped:', e.message); }
    renderer.setRenderTarget(was); step++;
  }, 260);
}
