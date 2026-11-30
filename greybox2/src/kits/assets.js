/* ASSETS: the path from greybox to real art (from greybox v22's 33-assets.js), for any character. Needs
   vendor/GLTFLoader.js (the page loads it).
     kit.attachModel(target, src, { boneMap, scale, rotate, offset, form }): a rigged glTF / GLB model driven by a
       greybox skeleton, so every move, emote, ragdoll and transformation still works. target: 'hero', a character,
       a character's name, 'design:<cast id>' (every character of that design), 'dog' or 'mount' (the first of
       each). form: the body the model is for (default: the body it has now); a character that changes form shows
       the model made for the form it is in. boneMap: { modelBoneName: 'greyboxJoint', ... } or 'mixamo';
       unmapped model bones keep their bind pose.
     kit.swapPiece(target, src, { fit, stretch, rotate, scale }): a model in place of a grey piece, keeping its
       collision. target: a city piece name like 'building:Office tower', a placed thing's spec, a prop, an
       interior, a box (what kit.box returns), a mesh or a list of meshes.
     kit.loadModel(src): the raw glTF (src: a URL, a File / Blob or an ArrayBuffer).
     0 or the View button: model / skeleton / both, to check a match.
   The game file's "assets" load at start: { "hero": { "url", "boneMap" }, "forms": { "shiba": { "url" } },
   "designs": { "guard": { "url", "boneMap" } }, "dog": {...}, "mount": {...}, "pieces": [{ "target", "url" }] }.
   A .glb dropped onto the page goes on player one (Mixamo names unless the game file says otherwise), or to
   kit.onModelDrop if the game set one. A page opened from disk cannot load files by URL: serve the folder or drop it in. */
GB.module('assets', { needs: ['render', 'character', 'hero', 'ui', 'input'], uses: ['cast'] }, (gb) => {
  const { scene } = gb.render, game = gb.game;
  const ASSET = { loader: null, rigs: [], view: 'model', dropFn: null };
  function loadModel(src) {
    return new Promise((resolve, reject) => {
      if (!T.GLTFLoader) return reject(new Error('vendor/GLTFLoader.js is not loaded'));
      const Ld = ASSET.loader || (ASSET.loader = new T.GLTFLoader());
      if (src instanceof ArrayBuffer) return Ld.parse(src, '', resolve, reject);
      if (typeof src === 'object' && src && src.asset) return Ld.parse(JSON.stringify(src), '', resolve, reject);   // a glTF as data
      if (typeof Blob !== 'undefined' && src instanceof Blob) return src.arrayBuffer().then((buf) => Ld.parse(buf, '', resolve, reject), reject);
      Ld.load(src, resolve, undefined, () => reject(new Error('Could not load ' + src + (location.protocol === 'file:' ? ' (a page opened from disk cannot load files: serve the folder, e.g. python3 -m http.server, or drop the file onto the page)' : ''))));
    });
  }
  const formOf = (c) => (c.creature ? c.creature.id : 'human');
  function characterOf(name) {
    if (!name || name === 'hero') return [gb.hero.hero];
    if (name.isObject3D === undefined && name.state && name.rig) return [name];   // a character
    if (typeof name === 'string' && name.startsWith('design:')) return gb.character.ALL.filter((c) => c.design === name.slice(7));
    if (name === 'dog') { const d = gb.character.ALL.find((c) => c.dog); return d ? [d] : []; }
    if (name === 'mount') { const m = gb.character.ALL.find((c) => c.mount); return m ? [m] : []; }
    return gb.character.ALL.filter((c) => c.name === name);
  }
  // The character's own grey meshes (not the shift bones grown onto it), so model view can hide just these.
  function greyMeshes(c) {
    const out = [];
    (function collect(o) { if (o.userData.shift) return; if (o.isMesh) out.push(o); for (const k of o.children) collect(k); })(c.creature ? c.creature.body : c.rig);
    if (c.creature && c.creature.membrane) out.push(c.creature.membrane);
    return out;
  }
  const heightOf = (c) => (c.creature ? c.creature.cfg.height : (c.bodyCfg && c.bodyCfg.height) || 1.68 * (c.K || 1));
  // Ready-made name maps. Mixamo's names (also the usual names from Blender's Rigify export and many store models).
  const BONE_MAPS = {
    mixamo: { Hips: 'pelvis', Spine: 'spine1', Spine1: 'spine2', Spine2: 'spine4', Neck: 'neck', Head: 'head',
      LeftShoulder: 'clavicleL', LeftArm: 'shoulderL', LeftForeArm: 'elbowL', LeftHand: 'wristL',
      RightShoulder: 'clavicleR', RightArm: 'shoulderR', RightForeArm: 'elbowR', RightHand: 'wristR',
      LeftUpLeg: 'hipL', LeftLeg: 'kneeL', LeftFoot: 'ankleL', LeftToeBase: 'footL',
      RightUpLeg: 'hipR', RightLeg: 'kneeR', RightFoot: 'ankleR', RightToeBase: 'footR' }
  };
  for (const S of ['Left', 'Right']) for (const [f, g] of [['Thumb', 'thumb'], ['Index', 'index'], ['Middle', 'middle'], ['Ring', 'ring'], ['Pinky', 'pinky']])
    for (let i = 1; i <= 3; i++) BONE_MAPS.mixamo[S + 'Hand' + f + i] = g + i + S[0];
  // A model bone by name: exact, or ignoring case, punctuation and a prefix ('mixamorig:Hips' loads as 'mixamorigHips').
  const normName = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '');
  function findBone(model, name) {
    const exact = model.getObjectByName(name);
    if (exact) return exact;
    const want = normName(name);
    let hit = null, tail = null;
    model.traverse((o) => { if (hit || !o.name) return; const n = normName(o.name); if (n === want) hit = o; else if (!tail && n.endsWith(want)) tail = o; });
    return hit || tail;
  }
  const qA = new T.Quaternion(), qB = new T.Quaternion(), qC = new T.Quaternion(), vA = new T.Vector3(), vB = new T.Vector3();
  const childDir = (o, out) => {   // the way a joint or bone points: toward its first child with an offset
    const k = o.children.find((q) => !q.isMesh && q.position.lengthSq() > 1e-8);
    return k ? out.copy(k.position).normalize() : null;
  };
  // Pair each model bone with its joint, at rest. Done again whenever the character's skeleton is rebuilt.
  function bind(R) {
    const c = R.c, N = c.nodes, root = c.rig, model = R.model, map = R.map;
    R.rig = root; R.grey = greyMeshes(c); R.pairs = []; R.missing = [];
    model.position.set(0, 0, 0); model.quaternion.identity();
    model.updateMatrixWorld(true);
    if (!R.sized) {   // size: the model's height to the body's, unless a scale is given
      const size = new T.Box3().setFromObject(model).getSize(new T.Vector3());
      model.scale.setScalar(R.opts.scale || (size.y > 1e-4 ? heightOf(c) / size.y : 1));
      R.sized = true; model.updateMatrixWorld(true);
    }
    // Rest poses: the greybox rig with every joint at zero, the model in its bind pose, both in their roots' space.
    for (const b of R.restBones) b.o.quaternion.copy(b.q);
    model.updateMatrixWorld(true);
    const saved = new Map();
    for (const j of Object.values(N)) { saved.set(j, j.quaternion.clone()); j.quaternion.identity(); }
    root.updateMatrixWorld(true);
    const rootInv = root.getWorldQuaternion(new T.Quaternion()).invert(), modelInv = model.getWorldQuaternion(new T.Quaternion()).invert();
    for (const [boneName, jointName] of Object.entries(map)) {
      const bone = findBone(model, boneName), joint = N[jointName];
      if (!bone || !joint) { if (joint && R.named && /Hand(Thumb|Index|Middle|Ring|Pinky)/.test(boneName)) continue;   // a ready-made map's fingers: fine if the model has none
        R.missing.push(!bone ? 'model bone ' + boneName : 'joint ' + jointName); continue; }
      const qj0 = rootInv.clone().multiply(joint.getWorldQuaternion(new T.Quaternion()));
      const qb0 = modelInv.clone().multiply(bone.getWorldQuaternion(new T.Quaternion()));
      const gd = childDir(joint, vA), md = childDir(bone, vB);   // line the bone up with the joint at rest, so only motion is copied
      let align = new T.Quaternion();
      if (gd && md) align = new T.Quaternion().setFromUnitVectors(md.applyQuaternion(qb0).normalize(), gd.applyQuaternion(qj0).normalize());
      let depth = 0; for (let o = bone; o && o !== model; o = o.parent) depth++;
      R.pairs.push({ bone, joint, qj0inv: qj0.clone().invert(), qb0: align.multiply(qb0), depth, hips: jointName === 'pelvis' || (jointName === 'spine1' && !map.pelvis) });
    }
    for (const [j, q] of saved) j.quaternion.copy(q);
    R.pairs.sort((a, b) => a.depth - b.depth);
  }
  async function attachModel(target, src, opts) {
    opts = opts || {};
    const list = characterOf(target);
    if (!list.length) throw new Error('kit.attachModel: no character ' + target);
    const map = typeof opts.boneMap === 'string' ? BONE_MAPS[opts.boneMap] : opts.boneMap || (list[0].creature ? {} : BONE_MAPS.mixamo);
    if (!map) throw new Error('kit.attachModel: no bone map called ' + opts.boneMap + ' (' + Object.keys(BONE_MAPS).join(', ') + ')');
    const out = [];
    for (const c of list) {
      const gltf = await loadModel(src), model = gltf.scene;
      model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } o.userData.noBatch = true; });
      scene.add(model);
      const restBones = []; model.traverse((o) => restBones.push({ o, q: o.quaternion.clone() }));
      const R = { c, form: opts.form || formOf(c), model, map, named: typeof opts.boneMap === 'string' || !opts.boneMap, opts, restBones,
        rotate: (opts.rotate || 0) * Math.PI / 180, offset: new T.Vector3(...(opts.offset || [0, 0, 0])) };
      ASSET.rigs = ASSET.rigs.filter((q) => { if (q.c === c && q.form === R.form) { gb.render.dispose(q.model); return false; } return true; });   // one model per character and form
      ASSET.rigs.push(R);
      if (formOf(c) === R.form) bind(R);
      out.push(R);
      if (R.missing && R.missing.length) console.warn('greybox kit.attachModel: not found:', R.missing.join(', '));
    }
    gb.ui.show('bView', true);
    const miss = out[0].missing ? out[0].missing.length : 0;
    gb.ui.toast('Model attached to ' + (typeof target === 'string' ? target : target.name || 'hero') + (miss ? ' (' + miss + ' names not found: see console)' : ''));
    return out.length === 1 ? out[0] : out;
  }
  function detachModel(R) {
    const i = ASSET.rigs.indexOf(R); if (i < 0) return false;
    ASSET.rigs.splice(i, 1); gb.render.dispose(R.model); if (R.grey) for (const m of R.grey) m.visible = true;
    return true;
  }
  gb.on('rebuild', (c) => { for (const R of ASSET.rigs) if (R.c === c) { R.pairs = null; if (formOf(c) === R.form) bind(R); } });
  gb.on('characterGone', (c) => { for (const R of ASSET.rigs.slice()) if (R.c === c) detachModel(R); });
  // Every frame, after the skeletons are posed: copy each joint's motion onto its bone.
  gb.phase('pose', () => {
    for (const R of ASSET.rigs) {
      const c = R.c, on = !c.off && !c.morph && formOf(c) === R.form && c.rig.visible;
      if (on && (!R.pairs || R.rig !== c.rig)) bind(R);
      R.model.visible = on && ASSET.view !== 'skeleton';
      if (R.grey) { const showGrey = ASSET.view !== 'model' || !on; for (const m of R.grey) if (formOf(c) === R.form) m.visible = showGrey; }
      if (!on) continue;
      const root = c.rig;
      root.updateMatrixWorld(true);
      const rootQ = root.getWorldQuaternion(qC);
      R.model.position.copy(root.getWorldPosition(vA)).add(R.offset);
      R.model.quaternion.copy(rootQ).multiply(qA.setFromAxisAngle(vB.set(0, 1, 0), R.rotate));
      R.model.updateMatrixWorld(true);
      const rootInv = rootQ.clone().invert(), modelQ = R.model.quaternion.clone();
      for (const p of R.pairs) {   // the joint's turn from rest, in the rig's own space, applied to the bone's (aligned) rest
        const qj = rootInv.clone().multiply(p.joint.getWorldQuaternion(qA));
        const want = modelQ.clone().multiply(qj.multiply(p.qj0inv).multiply(p.qb0));
        const parentQ = p.bone.parent.getWorldQuaternion(qB);
        p.bone.quaternion.copy(parentQ.invert().multiply(want));
        if (p.hips) p.bone.position.copy(p.bone.parent.worldToLocal(p.joint.getWorldPosition(vA)));   // the hips go where the pelvis goes
        p.bone.updateMatrixWorld(true);
      }
    }
  });
  function toggleView(v) {
    if (!ASSET.rigs.length) { gb.ui.toast('No model attached yet'); return ASSET.view; }
    ASSET.view = v || { model: 'skeleton', skeleton: 'both', both: 'model' }[ASSET.view];
    const b = document.getElementById('bView'); if (b) b.textContent = 'View: ' + ASSET.view;
    gb.ui.toast('View: ' + ASSET.view);
    return ASSET.view;
  }
  gb.ui.button('bView', 'View: model', () => toggleView()); gb.ui.show('bView', false);
  gb.input.action('modelView', { keys: ['Digit0'], hint: 'model / skeleton view', players: 'one', when: () => ASSET.rigs.length > 0 });
  gb.phase('input', () => { if (gb.input.one.pressed('modelView')) toggleView(); });
  // ---- a model in place of a grey piece: the grey meshes hide; their collision stays
  function meshesOf(target) {
    let meshes = [], interior = null, prop = null;
    const collect = (o) => o.traverse((q) => { if (q.isMesh) meshes.push(q); });
    if (typeof target === 'string') {
      const g = gb.kit.cityPieces ? gb.kit.cityPieces().find((q) => q.name === target) : null;
      if (!g) throw new Error('kit.swapPiece: no city piece called ' + target + ' (kit.cityPieces() lists them)');
      collect(g);
    } else if (Array.isArray(target)) meshes = target.map((m) => m.mesh || m);
    else if (target && target.type && gb.kit.placed) {   // a placed thing's spec
      const r = gb.kit.placed().find((q) => q.spec === target);
      if (!r) throw new Error('kit.swapPiece: that thing is not placed');
      return meshesOf(r.handle);
    } else if (target && target.k && target.mesh) { prop = target; meshes = [target.mesh]; }
    else if (target && target.meshes && target.x0 !== undefined) { interior = target; meshes = target.meshes.map((e) => e.m); }
    else if (target && target.mesh) meshes = [target.mesh];
    else if (target && target.isObject3D) collect(target);
    return { meshes, interior, prop };
  }
  async function swapPiece(target, src, opts) {
    opts = opts || {};
    const { meshes, interior, prop } = meshesOf(target);
    if (!meshes.length) throw new Error('kit.swapPiece: nothing to replace');
    const gltf = await loadModel(src), model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const box3 = new T.Box3();   // fit the model into the grey piece's box, standing on its base
    for (const m of meshes) { m.updateMatrixWorld(true); box3.expandByObject(m); }
    const want = box3.getSize(new T.Vector3()), bottom = new T.Vector3((box3.min.x + box3.max.x) / 2, box3.min.y, (box3.min.z + box3.max.z) / 2);
    model.rotation.y = (opts.rotate || 0) * Math.PI / 180;
    model.updateMatrixWorld(true);
    const hs = new T.Box3().setFromObject(model).getSize(new T.Vector3());
    if (opts.scale) model.scale.setScalar(opts.scale);
    else if (opts.fit !== false) {
      const k = [want.x / Math.max(hs.x, 1e-4), want.y / Math.max(hs.y, 1e-4), want.z / Math.max(hs.z, 1e-4)];
      if (opts.stretch) model.scale.set(k[0], k[1], k[2]); else model.scale.setScalar(Math.min(...k));
    }
    model.updateMatrixWorld(true);
    const fitted = new T.Box3().setFromObject(model), fc = new T.Vector3((fitted.min.x + fitted.max.x) / 2, fitted.min.y, (fitted.min.z + fitted.max.z) / 2);
    model.position.add(bottom.sub(fc));
    if (meshes.length === 1 && !interior) {   // one mesh (a prop, a box): the model rides on it, so it moves, rolls and hides with it
      const m = meshes[0];
      m.material = m.material.clone(); m.material.visible = false;
      m.attach(model);
    } else {
      scene.add(model);
      for (const m of meshes) { m.visible = false; m.userData.swapped = true; m.userData.swapModel = model; }
      if (interior) interior.model = model;
    }
    model.userData.swapFor = prop || interior || target;
    gb.emit('swapPiece', target, model);
    return model;
  }
  // ---- a .glb / .gltf dropped onto the page
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    const f = [...(e.dataTransfer ? e.dataTransfer.files : [])].find((q) => /\.(glb|gltf)$/i.test(q.name));
    if (!f) return;
    e.preventDefault();
    if (ASSET.dropFn) ASSET.dropFn(f);
    else { const c = gb.character.ALL.find((q) => q.player === 0) || gb.hero.hero; const A = game.assets || {}; attachModel(c, f, (c === gb.hero.hero && A.hero) || { boneMap: c.creature ? {} : 'mixamo' }).catch((err) => gb.ui.toast(String(err.message || err))); }
  });
  // ---- the game file's models, at start
  gb.on('placed', () => {
    const A = game.assets; if (!A) return;
    const fail = (what) => (err) => { gb.ui.toast(what + ': ' + (err.message || err)); console.warn(err); };
    if (A.hero && A.hero.url) attachModel('hero', A.hero.url, A.hero).catch(fail('hero model'));
    for (const [form, a] of Object.entries(A.forms || {})) if (a.url) attachModel('hero', a.url, Object.assign({ form }, a)).catch(fail(form + ' model'));
    for (const [id, a] of Object.entries(A.designs || {})) if (a.url) attachModel('design:' + id, a.url, a).catch(fail(id + ' model'));
    if (A.dog && A.dog.url) attachModel('dog', A.dog.url, A.dog).catch(fail('dog model'));
    if (A.mount && A.mount.url) attachModel('mount', A.mount.url, A.mount).catch(fail('mount model'));
    for (const p of A.pieces || []) swapPiece(p.target, p.url, p).catch(fail(p.target));
  });
  return { ASSET, BONE_MAPS, bind,
    kit: {
      loadModel: (src) => loadModel(src), attachModel: (target, src, opts) => attachModel(target, src, opts), detachModel: (R) => detachModel(R),
      swapPiece: (target, src, opts) => swapPiece(target, src, opts), boneMaps: BONE_MAPS, modelView: (v) => (v ? toggleView(v) : ASSET.view),
      onModelDrop: (f) => { ASSET.dropFn = f; }, models: () => ASSET.rigs.map((R) => ({ character: R.c.name, form: R.form, bones: R.pairs ? R.pairs.length : 0, visible: R.model.visible }))
    } };
});
