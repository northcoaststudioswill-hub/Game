  /* ---------------------------------------------------------------- ASSETS
     The path from greybox to real art. Needs vendor/GLTFLoader.js (three.js's glTF loader, loaded by the page).
       kit.attachModel(target, src, { boneMap, scale, rotate, offset }): a rigged glTF / GLB character driven by a
         greybox skeleton, so every move, emote, ragdoll and transformation still works. target: 'hero',
         'form:shiba' (any beast form), 'dog' or 'mount'. boneMap: { modelBoneName: 'greyboxJoint', ... } (see the
         README for a Mixamo example); unmapped model bones keep their bind pose.
       kit.swapPiece(target, src, { fit, stretch, rotate }): a model in place of a grey piece, keeping its collision.
         target: a prop (from kit.addProp), a city piece name like 'building:Office tower', an interior, or a box.
       kit.loadModel(src): the raw glTF (src: a URL, a File / Blob or an ArrayBuffer).
       0 or the View button: model / skeleton / both, to check a match.
     Models listed in the config's `assets` load at start. A .glb dropped onto the page goes on the hero (Mixamo names unless the config says otherwise), or to kit.onModelDrop if the game set one.
     Browsers won't load files for a page opened from disk: serve the folder (e.g. python3 -m http.server) or drop the file in. */
  const ASSET = { loader: null, rigs: [], view: 'model', dropFn: null };
  // The hero rig's own joint and bone meshes (not the shift bones grown onto it), so model view can hide just these.
  const RIG_MESHES = [];
  (function collect(o) { if (o.userData.shift) return; if (o.isMesh) RIG_MESHES.push(o); for (const c of o.children) collect(c); })(rig);
  function loadModel(src) {
    return new Promise((resolve, reject) => {
      if (!T.GLTFLoader) return reject(new Error('vendor/GLTFLoader.js is not loaded'));
      const L = ASSET.loader || (ASSET.loader = new T.GLTFLoader());
      if (src instanceof ArrayBuffer) return L.parse(src, '', resolve, reject);
      if (typeof Blob !== 'undefined' && src instanceof Blob) return src.arrayBuffer().then((buf) => L.parse(buf, '', resolve, reject), reject);
      L.load(src, resolve, undefined, () => reject(new Error('Could not load ' + src + (location.protocol === 'file:' ? ' (a page opened from disk cannot load files: serve the folder, e.g. python3 -m http.server, or drop the file onto the page)' : ''))));
    });
  }
  const greyHeight = (g) => { g.updateMatrixWorld(true); return new T.Box3().setFromObject(g).getSize(new T.Vector3()).y; };
  function rigTarget(name) {
    if (!name || name === 'hero') return { N: nodes, root: rig, height: () => HERO.height, active: () => P.form === 'human' && !MORPH.on && rig.visible,
      showGrey: (v) => { for (const m of RIG_MESHES) m.visible = v; } };
    const critter = (cr) => ({ N: cr.N, root: cr.root, height: () => greyHeight(cr.body), active: () => cr.root.visible && !cr.off,
      showGrey: (v) => { cr.body.visible = v; if (cr.membrane) cr.membrane.visible = v; } });
    if (name.startsWith('form:')) {
      const cr = FORMS[name.slice(5)];
      if (!cr) throw new Error('kit.attachModel: no form ' + name.slice(5) + ' (shiba, spider, rat, snake, eagle, ocelot)');
      return critter(cr);
    }
    if (name.startsWith('critter:')) {
      const cr = CRITTERS.find((q) => q.id === name.slice(8) && !q.cfg.hero);
      if (!cr) throw new Error('kit.attachModel: no critter ' + name.slice(8));
      return critter(cr);
    }
    if (name === 'dog') return { N: DN, root: dogRoot, height: () => greyHeight(dogBody), active: () => MOD.dog && dogRoot.visible, showGrey: (v) => { dogBody.visible = v; } };
    if (name === 'mount') return { N: MN, root: mountRoot, height: () => greyHeight(mountBody), active: () => MOD.mount && mountRoot.visible, showGrey: (v) => { mountBody.visible = v; if (membrane) membrane.visible = v; } };
    throw new Error("kit.attachModel: target is 'hero', 'form:<name>', 'critter:<id>', 'dog' or 'mount'");
  }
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
    const c = o.children.find((k) => (k.isBone || k.isGroup || k.type === 'Group' || k.isObject3D) && k.position.lengthSq() > 1e-8 && !k.isMesh);
    return c ? out.copy(c.position).normalize() : null;
  };
  async function attachModel(targetName, src, opts) {
    opts = opts || {};
    const tgt = rigTarget(targetName), gltf = await loadModel(src), model = gltf.scene;
    const map = typeof opts.boneMap === 'string' ? BONE_MAPS[opts.boneMap] : opts.boneMap || {};
    if (!map) throw new Error('kit.attachModel: no bone map called ' + opts.boneMap + ' (' + Object.keys(BONE_MAPS).join(', ') + ')');
    // Size: fit the model's height to the body's, unless a scale is given.
    model.updateMatrixWorld(true);
    const size = new T.Box3().setFromObject(model).getSize(new T.Vector3());
    const H = tgt.height();
    model.scale.setScalar(opts.scale || (size.y > 1e-4 ? H / size.y : 1));
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    scene.add(model);
    // Rest poses: the greybox rig with every joint at zero, the model in its bind pose, both in their roots' space.
    const saved = new Map();
    for (const j of Object.values(tgt.N)) { saved.set(j, j.quaternion.clone()); j.quaternion.identity(); }
    tgt.root.updateMatrixWorld(true); model.updateMatrixWorld(true);
    const rootInv = tgt.root.getWorldQuaternion(new T.Quaternion()).invert(), modelInv = model.getWorldQuaternion(new T.Quaternion()).invert();
    const pairs = [], missing = [];
    for (const [boneName, jointName] of Object.entries(map)) {
      const bone = findBone(model, boneName), joint = tgt.N[jointName];
      if (!bone || !joint) { if (joint && typeof opts.boneMap === 'string' && /Hand(Thumb|Index|Middle|Ring|Pinky)/.test(boneName)) continue;   // a ready-made map's fingers: fine if the model has none
        missing.push(!bone ? 'model bone ' + boneName : 'joint ' + jointName); continue; }
      const qj0 = rootInv.clone().multiply(joint.getWorldQuaternion(new T.Quaternion()));
      const qb0 = modelInv.clone().multiply(bone.getWorldQuaternion(new T.Quaternion()));
      // Line the bone up with the joint at rest (a T-posed model on an arms-down rig), so only the motion is copied.
      const gd = childDir(joint, vA), md = childDir(bone, vB);
      let align = new T.Quaternion();
      if (gd && md) align = new T.Quaternion().setFromUnitVectors(md.applyQuaternion(qb0).normalize(), gd.applyQuaternion(qj0).normalize());
      let depth = 0; for (let o = bone; o && o !== model; o = o.parent) depth++;
      pairs.push({ bone, joint, qj0inv: qj0.clone().invert(), qb0: align.multiply(qb0), depth, hips: jointName === 'pelvis' || jointName === 'spine1' && !map.pelvis });
    }
    for (const [j, q] of saved) j.quaternion.copy(q);
    pairs.sort((a, b) => a.depth - b.depth);
    if (missing.length) console.warn('greybox kit.attachModel: not found:', missing.join(', '));
    const R = { target: targetName, tgt, model, pairs, rotate: (opts.rotate || 0) * Math.PI / 180, offset: new T.Vector3(...(opts.offset || [0, 0, 0])) };
    ASSET.rigs.push(R);
    if ($('bView')) $('bView').style.display = '';
    toast('Model attached to ' + (targetName || 'hero') + (missing.length ? ' (' + missing.length + ' names not found: see console)' : ''));
    return R;
  }
  // Every frame, after the skeletons are posed: copy each joint's motion onto its bone.
  function updateAssetRigs() {
    for (const R of ASSET.rigs) {
      const on = R.tgt.active();
      R.model.visible = on && ASSET.view !== 'skeleton';
      R.tgt.showGrey(ASSET.view !== 'model' || !on);
      if (!on) continue;
      R.tgt.root.updateMatrixWorld(true);
      const rootQ = R.tgt.root.getWorldQuaternion(qC);
      R.model.position.copy(R.tgt.root.getWorldPosition(vA)).add(R.offset);
      R.model.quaternion.copy(rootQ).multiply(qA.setFromAxisAngle(vB.set(0, 1, 0), R.rotate));
      R.model.updateMatrixWorld(true);
      const rootInv = rootQ.clone().invert(), modelQ = R.model.quaternion.clone();
      for (const p of R.pairs) {
        // the joint's turn from rest, in the rig's own space, applied to the bone's (aligned) rest
        const qj = rootInv.clone().multiply(p.joint.getWorldQuaternion(qA));
        const want = modelQ.clone().multiply(qj.multiply(p.qj0inv).multiply(p.qb0));
        const parentQ = p.bone.parent.getWorldQuaternion(qB);
        p.bone.quaternion.copy(parentQ.invert().multiply(want));
        if (p.hips) p.bone.position.copy(p.bone.parent.worldToLocal(p.joint.getWorldPosition(vA)));   // the hips go where the pelvis goes
        p.bone.updateMatrixWorld(true);
      }
    }
  }
  function toggleModelView() {
    if (!ASSET.rigs.length) return toast('No model attached yet');
    ASSET.view = { model: 'skeleton', skeleton: 'both', both: 'model' }[ASSET.view];
    $('bView').textContent = 'View: ' + ASSET.view;
    toast('View: ' + ASSET.view);
  }
  if (!$('bView') && $('tools')) {   // pages made from an older kit have no View button: add one
    const b = document.createElement('button'); b.id = 'bView'; b.type = 'button'; b.textContent = 'View: model'; b.style.display = 'none';
    $('tools').insertBefore(b, $('bFlop') || null);
  }
  if ($('bView')) tap('bView', toggleModelView);
  window.addEventListener('keydown', (e) => { if (e.code === 'Digit0' && !e.repeat && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) toggleModelView(); });
  // A model in place of a grey piece. The grey meshes hide; their collision boxes stay.
  async function swapPiece(target, src, opts) {
    opts = opts || {};
    let meshes = [], prop = null, interior = null;
    if (typeof target === 'string') {
      const g = CITY.pieces.find((q) => q.name === target);
      if (!g) throw new Error('kit.swapPiece: no city piece called ' + target + ' (greybox.city.pieces lists them)');
      g.traverse((o) => { if (o.isMesh) meshes.push(o); });
    } else if (Array.isArray(target)) meshes = target.map((m) => m.mesh || m);   // e.g. what kit.furniture returns
    else if (target && target.k && target.mesh) { prop = target; meshes = [target.mesh]; }
    else if (target && target.meshes && target.x0 !== undefined) { interior = target; meshes = target.meshes.map((e) => e.m); }
    else if (target && target.mesh) meshes = [target.mesh];
    else if (target && target.isObject3D) target.traverse((o) => { if (o.isMesh) meshes.push(o); });
    if (!meshes.length) throw new Error('kit.swapPiece: nothing to replace');
    const gltf = await loadModel(src), model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    // Fit the model into the grey piece's box, standing on its base.
    const box3 = new T.Box3();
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
    return model;
  }
  // Drop a .glb / .gltf onto the page: onto the hero, or to the game's kit.onModelDrop handler.
  window.addEventListener('dragover', (e) => { e.preventDefault(); });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    const f = [...(e.dataTransfer ? e.dataTransfer.files : [])].find((q) => /\.(glb|gltf)$/i.test(q.name));
    if (!f) return;
    if (ASSET.dropFn) ASSET.dropFn(f);
    else attachModel('hero', f, (CFG.assets && CFG.assets.hero) || { boneMap: 'mixamo' }).catch((err) => toast(String(err.message || err)));
  });
  // Models named in the config load at start.
  function loadConfigAssets() {
    const A = CFG.assets;
    if (!A) return;
    const fail = (what) => (err) => { toast(what + ': ' + (err.message || err)); console.warn(err); };
    if (A.hero && A.hero.url) attachModel('hero', A.hero.url, A.hero).catch(fail('hero model'));
    for (const [form, a] of Object.entries(A.forms || {})) if (a.url) attachModel('form:' + form, a.url, a).catch(fail(form + ' model'));
    if (A.dog && A.dog.url) attachModel('dog', A.dog.url, A.dog).catch(fail('dog model'));
    if (A.mount && A.mount.url) attachModel('mount', A.mount.url, A.mount).catch(fail('mount model'));
    for (const p of A.pieces || []) swapPiece(p.target, p.url, p).catch(fail(p.target));
  }
