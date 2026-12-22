/*
  NH_AVATAR: realistic skinned characters (Microsoft Rocketbox, MIT licence) driven by the game's own joint rig.
  The procedural figure from people.js stays in the scene as an invisible driver: every gameplay system (walking,
  Greybox moves, ragdolls, climbing, set pieces) keeps posing it exactly as before. Each frame, just before the
  avatar's matrices update, every mapped avatar bone takes its driver joint's rotation relative to the rest pose.
  The face runs on the model's own blend shapes (blinks, brows, eyes, jaw, smile/frown, speech shapes).

  Data: window.NH_AVATARS[id] = { meta, data, morphs, tex } written by the converter (tests/avatar-convert).
*/
(function (root) {
  var T = root.THREE;
  function dec(b64, Type) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Type(u.buffer); }
  var TEXC = {};
  // 16-bit quantised attributes (the crowd's slimmed models): q / 65535 between the stored min and max per component
  function deq(b64, r, n) { var q = dec(b64, Uint16Array), out = new Float32Array(q.length); for (var i = 0; i < q.length; i++) { var c = i % n; out[i] = r[c] + q[i] / 65535 * (r[n + c] - r[c]); } return out; }
  function tex(url, srgb) { if (!url) return null; if (TEXC[url]) return TEXC[url]; var img = new Image(), t = new T.Texture(img); img.onload = function () { t.needsUpdate = true; }; img.src = url; if (srgb && T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.flipY = true; return TEXC[url] = t; }

  // driver joint (rig.js names) for each avatar bone, and the child each one points at (for the rest-pose match)
  // side 'A'/'B' are resolved to L/R by which side of the body each lands on
  var MAP = [
    ['Pelvis', 'pelvis', 'Spine', 'spine2'], ['Spine', 'spine1', 'Spine1', 'spine3'], ['Spine1', 'spine3', 'Spine2', 'spine4'], ['Spine2', 'spine4', 'Neck', 'neck'],
    ['Neck', 'neck', 'Head', 'head'], ['Head', 'head', null, 'headTop']
  ];
  var LIMBS = [
    ['Clavicle', 'clavicle', 'UpperArm', 'shoulder'], ['UpperArm', 'shoulder', 'Forearm', 'elbow'], ['Forearm', 'elbow', 'Hand', 'wrist'], ['Hand', 'wrist', 'Finger2', 'middle1'],
    ['Finger0', 'thumb1', 'Finger01', 'thumb2'], ['Finger01', 'thumb2', 'Finger02', 'thumb3'], ['Finger02', 'thumb3', null, 'thumbTip'],
    ['Finger1', 'index1', 'Finger11', 'index2'], ['Finger11', 'index2', 'Finger12', 'index3'],
    ['Finger2', 'middle1', 'Finger21', 'middle2'], ['Finger21', 'middle2', 'Finger22', 'middle3'],
    ['Finger3', 'ring1', 'Finger31', 'ring2'], ['Finger31', 'ring2', 'Finger32', 'ring3'],
    ['Finger4', 'pinky1', 'Finger41', 'pinky2'], ['Finger41', 'pinky2', 'Finger42', 'pinky3'],
    ['Thigh', 'hip', 'Calf', 'knee'], ['Calf', 'knee', 'Foot', 'ankle'], ['Foot', 'ankle', 'Toe0', 'foot']
  ];
  // face: expression -> blend shape weights
  var FACE = {
    calm: {}, worried: { BrowInnerUp: 0.5, MouthFrownL: 0.25, MouthFrownR: 0.25 },
    fear: { BrowInnerUp: 0.9, BrowOuterUpL: 0.5, BrowOuterUpR: 0.5, EyeWideL: 0.7, EyeWideR: 0.7, JawOpen: 0.22, MouthStretchL: 0.45, MouthStretchR: 0.45 },
    relief: { BrowInnerUp: 0.25, MouthSmileL: 0.4, MouthSmileR: 0.4 }, smile: { MouthSmileL: 0.75, MouthSmileR: 0.75, CheekSquintL: 0.35, CheekSquintR: 0.35 },
    laugh: { MouthSmileL: 1, MouthSmileR: 1, CheekSquintL: 0.6, CheekSquintR: 0.6, JawOpen: 0.45, EyeSquintL: 0.4, EyeSquintR: 0.4 },
    grief: { BrowInnerUp: 1, MouthFrownL: 0.75, MouthFrownR: 0.75, EyeSquintL: 0.35, EyeSquintR: 0.35, MouthStretchL: 0.2, MouthStretchR: 0.2 },
    anger: { BrowDownL: 0.85, BrowDownR: 0.85, EyeSquintL: 0.45, EyeSquintR: 0.45, MouthStretchL: 0.25, MouthStretchR: 0.25 },
    love: { MouthSmileL: 0.45, MouthSmileR: 0.45, BrowInnerUp: 0.15, EyeSquintL: 0.15, EyeSquintR: 0.15 }
  };
  var ALIAS = { AK_09_EyeBlinkLeft: 'BlinkL', AK_10_EyeBlinkRight: 'BlinkR', AK_03_BrowInnerUp: 'BrowInnerUp', AK_01_BrowDownLeft: 'BrowDownL', AK_02_BrowDownRight: 'BrowDownR', AK_04_BrowOuterUpLeft: 'BrowOuterUpL', AK_05_BrowOuterUpRight: 'BrowOuterUpR', AK_21_EyeWideLeft: 'EyeWideL', AK_22_EyeWideRight: 'EyeWideR', AK_19_EyeSquintLeft: 'EyeSquintL', AK_20_EyeSquintRight: 'EyeSquintR', AK_25_JawOpen: 'JawOpen', AK_44_MouthSmileLeft: 'MouthSmileL', AK_45_MouthSmileRight: 'MouthSmileR', AK_30_MouthFrownLeft: 'MouthFrownL', AK_31_MouthFrownRight: 'MouthFrownR', AK_46_MouthStretchLeft: 'MouthStretchL', AK_47_MouthStretchRight: 'MouthStretchR', AK_07_CheekSquintLeft: 'CheekSquintL', AK_08_CheekSquintRight: 'CheekSquintR', AA_VI_10_aa: 'VisAA', AA_VI_13_O: 'VisO', AA_VI_01_PP: 'VisPP' };

  function build(A) {
    var M = A.meta, D = A.data, nv = M.nv, C = A._shared;
    var g = C ? C.g : new T.BufferGeometry(), dict = C ? C.dict : {};
    if (!C) {
    g.setAttribute('position', new T.BufferAttribute(D.posQ ? deq(D.posQ, D.pq, 3) : dec(D.pos, Float32Array), 3));
    var n8 = dec(D.n8, Int8Array), nf = new Float32Array(n8.length); for (var i = 0; i < n8.length; i++) nf[i] = n8[i] / 127; g.setAttribute('normal', new T.BufferAttribute(nf, 3));
    g.setAttribute('uv', new T.BufferAttribute(D.uvQ ? deq(D.uvQ, D.uq, 2) : dec(D.uv, Float32Array), 2));
    var si = dec(D.si, Uint8Array), sw = dec(D.sw, Uint8Array), swf = new Float32Array(sw.length); for (i = 0; i < sw.length; i++) swf[i] = sw[i] / 255;
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(new Uint16Array(si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(swf, 4));
    g.setIndex(new T.BufferAttribute(D.ix32 ? dec(D.ix, Uint32Array) : dec(D.ix, Uint16Array), 1));
    M.groups.forEach(function (gr) { g.addGroup(gr[0], gr[1], gr[2]); });
    g.morphAttributes.position = A.morphs.map(function (mo, k) { var arr = new Float32Array(nv * 3), ids = dec(mo.ids, Uint32Array), d = dec(mo.d, Float32Array); for (var j = 0; j < ids.length; j++) { arr[ids[j] * 3] = d[j * 3]; arr[ids[j] * 3 + 1] = d[j * 3 + 1]; arr[ids[j] * 3 + 2] = d[j * 3 + 2]; } dict[ALIAS[mo.name] || mo.name] = k; return new T.BufferAttribute(arr, 3); });
    g.morphTargetsRelative = true;
    g.computeBoundingSphere(); g.boundingSphere.radius *= 2;
    }
    // skeleton: the FBX's Bip01 frame, then the bones in their bind pose
    var holder = new T.Group(), bip = new T.Object3D(); bip.matrixAutoUpdate = true;
    if (M.rootParentWorld) new T.Matrix4().fromArray(M.rootParentWorld).decompose(bip.position, bip.quaternion, bip.scale);
    holder.add(bip);
    var bones = M.bones.map(function (b) { var o = new T.Bone(); o.name = b.name; o.position.fromArray(b.p); o.quaternion.fromArray(b.q); o.scale.fromArray(b.s); return o; });
    M.bones.forEach(function (b, k) { (b.parent >= 0 ? bones[b.parent] : bip).add(bones[k]); });
    var inv = M.inv.map(function (a) { return new T.Matrix4().fromArray(a); });
    var mats = C ? C.mats : M.mats.map(function (nm) {
      if (/opacity/.test(nm)) return new T.MeshStandardMaterial({ map: tex(A.tex.opacity, true), transparent: true, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.8, depthWrite: true });
      var head = /head/.test(nm);
      return new T.MeshStandardMaterial({ map: tex(head ? A.tex.head_color : A.tex.body_color, true), normalMap: tex(head ? A.tex.head_normal : A.tex.body_normal, false), roughness: head ? 0.62 : 0.82, metalness: 0 });
    });
    if (!C) A._shared = { g: g, dict: dict, mats: mats };
    var mesh = new T.SkinnedMesh(g, mats); mesh.morphTargetDictionary = dict; mesh.morphTargetInfluences = new Array(g.morphAttributes.position.length).fill(0);
    new T.Matrix4().fromArray(M.meshWorld).decompose(mesh.position, mesh.quaternion, mesh.scale);
    holder.add(mesh); holder.updateMatrixWorld(true);
    var skel = new T.Skeleton(bones, inv); mesh.bind(skel, mesh.matrixWorld.clone());
    mesh.frustumCulled = false; mesh.castShadow = true;
    var byName = {}; bones.forEach(function (b) { byName[b.name] = b; });
    return { holder: holder, mesh: mesh, bones: byName, list: bones };
  }

  var q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3();
  // World transforms. Outside drive() these walk the whole parent chain every call (always right, slow). Inside drive()
  // they remember what they already worked out this pass (MEMO): each node's world matrix is built once, so a body costs
  // about a hundred matrix products a frame instead of a few thousand.
  var MEMO = false, STAMP = 0, vMp = new T.Vector3(), vMs = new T.Vector3();
  function uw(o) { if (o._nhS === STAMP) return; var p = o.parent; if (p) uw(p); if (o.matrixAutoUpdate) o.updateMatrix(); if (p) o.matrixWorld.multiplyMatrices(p.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); o._nhS = STAMP; }
  function wq(o, out) { if (!MEMO) { o.updateWorldMatrix(true, false); return o.getWorldQuaternion(out); } uw(o); o.matrixWorld.decompose(vMp, out, vMs); return out; }
  function wp(o, out) { if (!MEMO) { o.updateWorldMatrix(true, false); return o.getWorldPosition(out); } uw(o); return out.setFromMatrixPosition(o.matrixWorld); }

  // put an avatar on a people.js figure: m from NH_PEOPLE.make, A the avatar data
  function attach(m, A) {
    var av = build(A), N = m.N; if (!N) return null;
    var fig = m.fig; fig.updateMatrixWorld(true);
    var cont = av.holder; fig.add(cont);
    // stand the avatar on the driver: scale by leg length, face +Z like the rig, pelvis on pelvis
    cont.updateMatrixWorld(true);
    var B = av.bones, legT = wp(B.L_Thigh, v1).distanceTo(wp(B.L_Foot, v2)), legD = wp(N.hipL, v1).distanceTo(wp(N.ankleL, v2));
    var s = legD / Math.max(1e-6, legT); cont.scale.setScalar(s); cont.updateMatrixWorld(true);
    var nose = B.MNose || B.Head, fwd = wp(nose, v1).sub(wp(B.Head, v2)); if (fwd.z < 0) { cont.rotation.y = Math.PI; cont.updateMatrixWorld(true); }
    // which avatar side is the rig's -x (L) side?
    var aSideL = wp(B.L_Thigh, v1).applyMatrix4(new T.Matrix4().copy(fig.matrixWorld).invert()).x < 0 ? 'L' : 'R';
    var pairs = [];
    MAP.forEach(function (r) { pairs.push({ b: B[r[0]], d: N[r[1]], bc: r[2] ? B[r[2]] : null, dc: N[r[3]] }); });
    ['L', 'R'].forEach(function (rigSide) {
      var av2 = rigSide === 'L' ? aSideL : (aSideL === 'L' ? 'R' : 'L');
      LIMBS.forEach(function (r) { pairs.push({ b: B[av2 + '_' + r[0]], d: N[r[1] + rigSide], bc: r[2] ? B[av2 + '_' + r[2]] : null, dc: N[r[3] + rigSide] }); });
    });
    pairs = pairs.filter(function (p) { return p.b && p.d; });
    // the face is level in the model's bind pose: remember where the eyes sit relative to the head, so the head can be
    // put back level after the neck is bent to match the rig
    var eyeMid = function () { return wp(B.LEye || B.Head, new T.Vector3()).add(wp(B.REye || B.Head, new T.Vector3())).multiplyScalar(0.5); };
    var face0 = eyeMid().sub(wp(B.Head, new T.Vector3())).normalize();
    // rest-pose match: rotate each avatar bone so it points the way its driver joint points (parent first)
    pairs.forEach(function (p) {
      if (!p.bc || !p.dc) return;
      var dt = wp(p.dc, v1).sub(wp(p.d, v2)).normalize(), at = wp(p.bc, v3).sub(wp(p.b, v2)).normalize();
      if (dt.lengthSq() < 1e-8 || at.lengthSq() < 1e-8) return;
      q1.setFromUnitVectors(at, dt); var bw = wq(p.b, q2), want = q1.multiply(bw), pw = wq(p.b.parent, q3).invert();
      p.b.quaternion.copy(pw.multiply(want)); p.b.updateWorldMatrix(false, true);
    });
    var face1 = eyeMid().sub(wp(B.Head, new T.Vector3())).normalize();
    q1.setFromUnitVectors(face1, face0); var hw = wq(B.Head, q2), hwant = q1.multiply(hw), hpw = wq(B.Head.parent, q3).invert(); B.Head.quaternion.copy(hpw.multiply(hwant)); B.Head.updateWorldMatrix(false, true);
    pairs.forEach(function (p) { p.restD = wq(p.d, new T.Quaternion()).invert(); p.restB = wq(p.b, new T.Quaternion()); });
    var pelvisOff = wp(B.Pelvis, new T.Vector3()).sub(wp(N.pelvis, new T.Vector3())); var pelvisRest = B.Pelvis.position.clone();
    // hide the procedural body (it keeps driving), keep its ring
    fig.traverse(function (o) { if (o.isMesh && o !== av.mesh && !isIn(o, cont)) { o.visible = false; o.userData.nhHidden = true; } });
    // the night on this body: its own materials (sharing the textures) carry soot, oil and wet, and the passenger's
    // own skin tone (the base body's measured skin colour taken to theirs)
    var U = { uWear: { value: new T.Vector4(0, 0, 0, 0) }, uTone: { value: new T.Vector3(1, 1, 1) }, uSkinLo: { value: 0.02 } };
    if (m._skin != null && M_SKIN(A)) { var tc = new T.Color(m._skin), bs = A.meta.skin; U.uSkinLo.value = 0.5 * Math.pow(Math.max(bs[0], bs[1], bs[2]), 2.2); ['r', 'g', 'b'].forEach(function (c, i) { U.uTone.value.setComponent(i, Math.max(0.25, Math.min(1.8, tc[c] / Math.max(0.004, Math.pow(bs[i], 2.2))))); }); }
    av.mesh.material = [].concat(av.mesh.material).map(function (mt) { var c = mt.clone(); c.onBeforeCompile = function (sh) { sh.uniforms.uWear = U.uWear; sh.uniforms.uTone = U.uTone; sh.uniforms.uSkinLo = U.uSkinLo;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uWear; uniform vec3 uTone; uniform float uSkinLo;').replace('#include <map_fragment>', '#include <map_fragment>\n' + WEAR_GLSL).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= 1.0 - 0.55 * uWear.y;'); };
      c.customProgramCacheKey = function () { return 'nhav' + (c.transparent ? 't' : ''); }; return c; });
    var st = { U: U, sex: /^c?f\d/.test((A.meta.mats || [''])[0]) ? 'f' : 'm', pairs: pairs, av: av, cont: cont, s: s, pelvisOff: pelvisOff, pelvisRest: pelvisRest, face: { cur: {} }, m: m };
    var base = T.Object3D.prototype.updateMatrixWorld;
    // a body that is switched off (far away, light figure shown instead) costs nothing: its 80 bones are not walked
    st.on = true; cont.updateMatrixWorld = function (force) { if (!st.on) { st.stale = true; return; } if (st.stale) { st.stale = false; force = true; } drive(st); return base.call(this, force); };
    m.avatar = st;
    return st;
  }
  function M_SKIN(A) { return A.meta && A.meta.skin; }
  var WEAR_GLSL = [
    '#ifdef USE_MAP',
    'vec3 wc = diffuseColor.rgb; float wmx = max(wc.r, max(wc.g, wc.b)), wmn = min(wc.r, min(wc.g, wc.b)), wsat = (wmx - wmn) / max(wmx, 1e-3);',
    'float wskin = step(wc.b, wc.g) * step(wc.g, wc.r) * smoothstep(0.12, 0.25, wsat) * (1.0 - smoothstep(0.66, 0.8, wsat)) * smoothstep(uSkinLo, uSkinLo * 1.5, wmx);',
    'diffuseColor.rgb = mix(wc, wc * uTone, wskin);',
    'float wn = fract(sin(dot(floor(vUv * 52.0), vec2(12.9898, 78.233))) * 43758.5453), wn2 = fract(sin(dot(floor(vUv * 11.0), vec2(39.3, 11.1))) * 1531.7);',
    'float wsm = smoothstep(0.3, 0.95, wn2 * 0.75 + wn * 0.25);',
    'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.008, 0.006, 0.005), clamp((uWear.x * 0.85 + uWear.z * 0.6) * wsm, 0.0, 0.85));',
    'diffuseColor.rgb *= 1.0 - 0.38 * uWear.y;',
    '#endif'].join('\n');
  // soot, wet, oil from the page (0..1 each)
  function wear(m, soot, wet, oil) { var st = m.avatar; if (!st) return; st.U.uWear.value.set(soot || 0, wet || 0, oil || 0, 0); }
  // a cut on the face: a decal on the head bone, over the brow or the cheek, facing out of the face
  function cut(m, where, tex) {
    var st = m.avatar; if (!st || !tex) return null; var B = st.av.bones, H = B.Head, LE = B.LEye || B.Head, RE = B.REye || B.Head; if (!H) return null;
    H.updateWorldMatrix(true, false); var eyeL = LE.getWorldPosition(new T.Vector3()), eyeR = RE.getWorldPosition(new T.Vector3()), mid = eyeL.clone().add(eyeR).multiplyScalar(0.5), hp = H.getWorldPosition(new T.Vector3());
    var fwd = mid.clone().sub(hp); fwd.y = 0; fwd.normalize(); var eyeD = eyeL.distanceTo(eyeR);
    var at = (where === 'cheek' ? eyeR.clone().add(new T.Vector3(0, -eyeD * 0.9, 0)) : eyeL.clone().add(new T.Vector3(0, eyeD * 0.75, 0))).add(fwd.clone().multiplyScalar(eyeD * 0.6));
    var mt = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), d = new T.Mesh(new T.PlaneGeometry(eyeD * 1.1, eyeD * 0.9), mt);
    H.add(d); var inv = new T.Matrix4().copy(H.matrixWorld).invert(); d.position.copy(at.applyMatrix4(inv)); var look = at.clone().add(fwd).applyMatrix4(new T.Matrix4().copy(H.matrixWorld)); d.lookAt(look);
    var wq0 = new T.Quaternion(); d.getWorldQuaternion(wq0); var target = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), fwd); d.quaternion.premultiply(wq0.invert()).premultiply(target); d.quaternion.copy(new T.Quaternion().copy(H.getWorldQuaternion(new T.Quaternion())).invert().multiply(target));
    return d;
  }
  function isIn(o, p) { for (var x = o; x; x = x.parent) if (x === p) return true; return false; }
  var wpPel = new T.Vector3(), wpPel2 = new T.Vector3(), invM = new T.Matrix4();
  function drive(st) {
    var m = st.m, N = m.N;
    // once per frame is enough (the scene is drawn more than once a frame: mirror, post); the page counts frames in
    // NH_AVATAR.frame. m.animHold: the page did not move this body's rig this frame (far or off screen), keep the pose.
    var fr = root.NH_AVATAR.frame; if (fr && st.fr === fr) return; st.fr = fr; if (m.animHold && st.driven) { st.held = (st.held || 0) + 1; return; } st.driven = true;
    MEMO = true; STAMP++;
    try { driveBody(st, m, N); } finally { MEMO = false; st.held = 0; }
  }
  function driveBody(st, m, N) {
    // pelvis follows the driver pelvis
    var B = st.av.bones;
    wp(N.pelvis, wpPel).add(st.pelvisOff);
    var par = B.Pelvis.parent; par.updateWorldMatrix(true, false); invM.copy(par.matrixWorld).invert(); B.Pelvis.position.copy(wpPel.applyMatrix4(invM));
    for (var i = 0; i < st.pairs.length; i++) {
      var p = st.pairs[i];
      var dq = wq(p.d, q1).multiply(p.restD).multiply(p.restB); // desired world rotation
      var pq = wq(p.b.parent, q2).invert(); p.b.quaternion.copy(pq.multiply(dq)); p.b.updateWorldMatrix(false, false); p.b._nhS = STAMP;
    }
    loco(st);
    face(st);
  }
  // ---- locomotion from motion capture (Rocketbox clips on the same skeleton). The page sets m.loco = { ok, speed, limp,
  // crouch, scared } each frame; while ok, the body plays real walks/runs/idles blended by speed, timed to the ground
  // speed so the feet don't slide. Anything special (climbing, carrying, ragdoll...) falls back to the rig over 0.25 s.
  var CLIPS = null, CSPEED = { m_walk_neutral_01: 0.98, m_walk_fast_01: 1.39, m_run_neutral_01: 2.75, m_run_fast_01: 5.4, m_walk_bruised: 0.71, m_run_injured: 3.1, m_walk_drunk: 0.79,
    f_walk_neutral_01: 1.16, f_walk_fast_01: 1.48, f_run_neutral_01: 2.5, f_run_fast_01: 4.99, f_walk_bruised: 1.27, f_run_injured: 2.43, f_walk_drunk: 0.87 };
  function clips() {
    if (CLIPS || !root.NH_AVATARS || !root.NH_AVATARS.anims) return CLIPS; CLIPS = {};
    var A = root.NH_AVATARS.anims; Object.keys(A).forEach(function (k) { var c = A[k]; if (c.err) return; var q = {}; Object.keys(c.q).forEach(function (b) { q[b] = new Float32Array(c.q[b]); }); CLIPS[k] = { n: c.n, fps: c.fps, dur: c.dur, q: q, pel: new Float32Array(c.pel), speed: CSPEED[k] || 0 }; });
    return CLIPS;
  }
  var tmpA = [0, 0, 0, 0], tmpB = [0, 0, 0, 0], qa = new T.Quaternion(), qb = new T.Quaternion();
  function sample(c, ph, bone, out) { var arr = c.q[bone]; if (!arr) return false; var f = ph * c.n, i0 = Math.floor(f) % c.n, i1 = (i0 + 1) % c.n, a = f - Math.floor(f); T.Quaternion.slerpFlat(out, 0, arr, i0 * 4, arr, i1 * 4, a); return true; }
  function sampleY(c, ph) { var f = ph * c.n, i0 = Math.floor(f) % c.n, i1 = (i0 + 1) % c.n, a = f - Math.floor(f); return c.pel[i0 * 3 + 1] * (1 - a) + c.pel[i1 * 3 + 1] * a; }
  // women and girls move with the female captures; coughing after the water; a stagger when dazed
  function pickClips(L, sx) {
    var sp = L.speed || 0, x = sx === 'f' ? 'f_' : 'm_';
    if (L.crouch && sp < 0.3) return [[x + 'crouch_idle', 1]];
    if (sp < 0.15) return [[L.cough ? x + 'idle_cough_01' : L.scared ? x + 'idle_nervous_01' : (L.tired ? x + 'idle_breathe_01' : x + 'idle_neutral_01'), 1]];
    if (L.stagger) return [[x + 'walk_drunk', 1]];
    if (L.limp) return sp < 1.6 ? [[x + 'walk_bruised', 1]] : [[x + 'run_injured', 1]];
    var steps = [[x + 'walk_neutral_01', CSPEED[x + 'walk_neutral_01']], [x + 'walk_fast_01', CSPEED[x + 'walk_fast_01']], [x + 'run_neutral_01', CSPEED[x + 'run_neutral_01']], [x + 'run_fast_01', CSPEED[x + 'run_fast_01']]];
    if (sp <= steps[0][1]) return [[steps[0][0], 1]];
    for (var i = 0; i < steps.length - 1; i++) if (sp <= steps[i + 1][1]) { var k = (sp - steps[i][1]) / (steps[i + 1][1] - steps[i][1]); return [[steps[i][0], 1 - k], [steps[i + 1][0], k]]; }
    return [[steps[3][0], 1]];
  }
  function loco(st) {
    var C = clips(), m = st.m, L = m.loco || {}; if (!C) return;
    var now = performance.now() / 1000, dt = Math.min(0.05 * (1 + Math.min(4, st.held || 0)), Math.max(0, now - (st.lt || now))); st.lt = now;
    var ok = L.ok && L.t && now - L.t < 0.75; // a page that stops saying 'plain movement' hands the body back to the rig
    st.w = (st.w || 0) + ((ok ? 1 : 0) - (st.w || 0)) * Math.min(1, dt * 8); if (st.w < 0.01) return;
    var picks = pickClips(L, st.sex).filter(function (pk) { return C[pk[0]]; }); if (!picks.length) return;
    // one shared phase: moving clips advance by ground speed / stride, idles by their own clock
    var lead = C[picks[0][0]], moving = lead.speed > 0;
    if (moving) { var cyc = picks.reduce(function (a, pk) { var c = C[pk[0]]; return a + pk[1] * c.dur * Math.max(0.6, Math.min(1.6, (L.speed || c.speed) / c.speed)); }, 0); st.ph = ((st.ph || 0) + dt / Math.max(0.2, picks.reduce(function (a, pk) { var c = C[pk[0]]; return a + pk[1] * c.dur; }, 0)) * Math.max(0.6, Math.min(1.6, (L.speed || lead.speed) / (picks.reduce(function (a, pk) { return a + pk[1] * C[pk[0]].speed; }, 0) || 1)))) % 1; }
    else st.iph = ((st.iph || 0) + dt / lead.dur) % 1;
    var ph = moving ? st.ph : st.iph, B = st.av.bones, w = st.w;
    Object.keys(lead.q).forEach(function (bn) {
      var bone = B[bn]; if (!bone) return;
      var acc = null;
      picks.forEach(function (pk) { if (!sample(C[pk[0]], ph, bn, tmpA)) return; qa.fromArray(tmpA); if (!acc) { acc = qb.copy(qa); acc.wt = pk[1]; } else { acc.slerp(qa, pk[1] / (acc.wt + pk[1])); acc.wt += pk[1]; } });
      if (acc) bone.quaternion.slerp(acc, w);
    });
    STAMP++; // every bone just moved: nothing remembered is still true
    // the body's bob comes from the clip's root height (the rig still places him; this only lifts or drops the hips)
    var y = picks.reduce(function (a, pk) { return a + pk[1] * sampleY(C[pk[0]], ph); }, 0), bip = B.Pelvis.parent;
    if (st.bipY0 == null) st.bipY0 = bip.position.y; bip.position.y = st.bipY0 + (y - st.bipY0) * w;
    if (w > 0.5) B.Pelvis.position.lerp(st.pelvisRest, w);
    STAMP++;
    // keep the head turning toward what Ezra looks at
    if (B.Head && m._lookY) { var hw = wq(B.Head, q1); q3.setFromAxisAngle(v1.set(0, 1, 0), m._lookY * 0.8 * w); var want = q3.multiply(hw), pq2 = wq(B.Head.parent, q2).invert(); B.Head.quaternion.copy(pq2.multiply(want)); }
    // worn out or hurt, it shows in the captured walk too: the chest sinks forward and the head hangs
    var tk = Math.min(1, m.tiredK || 0) * w; if (tk > 0.08 && B.Spine1) { m.fig.getWorldQuaternion(q3); v2.set(1, 0, 0).applyQuaternion(q3); bip.updateWorldMatrix(false, true); lean(B.Spine1, v2, 0.2 * tk); lean(B.Head, v2, 0.13 * tk); }
    bip.updateWorldMatrix(false, true);
  }
  function lean(bone, axis, ang) { if (!bone) return; var bw = wq(bone, q1); q3.setFromAxisAngle(axis, ang); var want = q3.multiply(bw), pq = wq(bone.parent, q2).invert(); bone.quaternion.copy(pq.multiply(want)); bone.updateWorldMatrix(false, true); STAMP++; }
  // the face: expression from people.js (m.exKind / last express kind), blinks, eyes and the mouth while talking
  function face(st) {
    var m = st.m, mesh = st.av.mesh, dict = mesh.morphTargetDictionary, inf = mesh.morphTargetInfluences, f = m.face || {};
    var want = FACE[m._exKind] || FACE.calm, cur = st.face.cur, k;
    for (k in dict) { var w = want[k] || 0; cur[k] = (cur[k] || 0) + (w - (cur[k] || 0)) * 0.15; inf[dict[k]] = cur[k]; }
    var shut = m.blink != null && m.blink < 0.13; if (dict.BlinkL != null) { inf[dict.BlinkL] = shut ? 1 : Math.max(inf[dict.BlinkL], m.tiredK ? m.tiredK * 0.35 : 0); inf[dict.BlinkR] = inf[dict.BlinkL]; }
    var talk = f.m ? Math.max(0, Math.min(1, (f.m.scale.y - 0.12) / 0.7)) : 0; if (dict.VisAA != null) { inf[dict.VisAA] = Math.max(inf[dict.VisAA], talk * 0.7); inf[dict.JawOpen] = Math.max(inf[dict.JawOpen], talk * 0.25); }
    // eyes follow the rig's eye direction
    var B = st.av.bones, ey = (m._eyeY || 0) + (m._sac ? m._sac.x : 0), ex = m._sac ? m._sac.y : 0;
    [B.LEye, B.REye].forEach(function (e) { if (!e) return; if (!e.userData.q0) e.userData.q0 = e.quaternion.clone(); e.quaternion.copy(e.userData.q0); e.rotateY(ey * 0.8); e.rotateX(ex * 0.6); });
  }
  // swap between the realistic body and the light procedural one (for people far from the camera)
  function setOn(m, on) { var st = m.avatar; if (!st || st.on === on) return; st.on = on; st.cont.visible = on; m.fig.traverse(function (o) { if (o.userData.nhHidden) o.visible = !on; }); }
  root.NH_AVATAR = { attach: attach, build: build, setOn: setOn, wear: wear, cut: cut, frame: 0 };
})(typeof window !== 'undefined' ? window : this);
