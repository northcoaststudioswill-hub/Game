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
  // max: on the lower graphics tiers a big texture is drawn down to max x max before it is uploaded (a quarter of the memory)
  function tex(url, srgb, max) { if (!url) return null; var key = (max || '') + url; if (TEXC[key]) return TEXC[key]; var img = new Image(), t = new T.Texture(img);
    img.onload = function () { if (max && img.width > max && typeof document !== 'undefined') { var c = document.createElement('canvas'); c.width = c.height = max; c.getContext('2d').drawImage(img, 0, 0, max, max); t.image = c; } t.needsUpdate = true; t.userData.ready = true; };
    img.src = url; if (srgb && T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.flipY = true; return TEXC[key] = t; }
  // which graphics tier to build for: the page may set NH_AVATAR.quality to a number or a function (0 Low .. 3 Ultra); unset = full
  function quality() { var q = root.NH_AVATAR && root.NH_AVATAR.quality; if (typeof q === 'function') q = q(); return q == null ? 3 : q; }
  // one draw call per material: the converter leaves the triangles in many short runs (up to 18 a body); sort them by material
  function mergeGroups(ix, groups) {
    var mats = [], out = new ix.constructor(ix.length), at = 0, res = [];
    groups.forEach(function (gr) { if (mats.indexOf(gr[2]) < 0) mats.push(gr[2]); }); mats.sort();
    mats.forEach(function (mi) { var st = at; groups.forEach(function (gr) { if (gr[2] !== mi) return; out.set(ix.subarray(gr[0], gr[0] + gr[1]), at); at += gr[1]; }); res.push([st, at - st, mi]); });
    return at === ix.length ? { ix: out, groups: res } : { ix: ix, groups: groups };
  }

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
    var mg = mergeGroups(D.ix32 ? dec(D.ix, Uint32Array) : dec(D.ix, Uint16Array), M.groups);
    g.setIndex(new T.BufferAttribute(mg.ix, 1));
    mg.groups.forEach(function (gr) { g.addGroup(gr[0], gr[1], gr[2]); });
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
    // textures by tier: Low draws the big colour maps down to 512 and drops the normal maps, Medium keeps the face at full size
    var ql = quality();
    var mats = C ? C.mats : M.mats.map(function (nm) {
      if (/opacity/.test(nm)) return new T.MeshStandardMaterial({ map: tex(A.tex.opacity, true), transparent: true, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.8, depthWrite: true });
      var head = /head/.test(nm), mx = ql <= 0 ? 512 : (ql === 1 && !head ? 512 : 0);
      return new T.MeshStandardMaterial({ map: tex(head ? A.tex.head_color : A.tex.body_color, true, mx), normalMap: ql <= 0 ? null : tex(head ? A.tex.head_normal : A.tex.body_normal, false), roughness: head ? 0.62 : 0.82, metalness: 0 });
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
  function wq(o, out) { o.updateWorldMatrix(true, false); return o.getWorldQuaternion(out); }
  function wp(o, out) { o.updateWorldMatrix(true, false); return o.getWorldPosition(out); }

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
    // for the fast path in drive(): each pair's parent pair, whether motion capture owns the bone, and its world rotation this frame
    pairs.forEach(function (p) { p.wq = new T.Quaternion(); p.pp = null; p.stamp = -1; p.clip = !!CLIPBONES[p.b.name]; for (var k2 = 0; k2 < pairs.length; k2++) if (pairs[k2].b === p.b.parent) { p.pp = pairs[k2]; break; } });
    // where the eyes sit in the head's own frame (for the glint in each eye, and for reading colours off the face)
    var eyeF = null; if (B.LEye && B.REye && B.Head) { B.Head.updateWorldMatrix(true, false); var hInv = new T.Matrix4().copy(B.Head.matrixWorld).invert(), eL = wp(B.LEye, new T.Vector3()).applyMatrix4(hInv), eR = wp(B.REye, new T.Vector3()).applyMatrix4(hInv);
      var upL = new T.Vector3(0, 1, 0).transformDirection(hInv), rt = eR.clone().sub(eL).normalize(), mid2 = eL.clone().add(eR).multiplyScalar(0.5), fw = mid2.clone(); fw.addScaledVector(upL, -fw.dot(upL)).addScaledVector(rt, -fw.dot(rt)).normalize();
      eyeF = { L: eL, R: eR, up: upL, right: rt, fwd: fw, mid: mid2, d: eL.distanceTo(eR) }; if (!A._eyeF) A._eyeF = eyeF; }
    var pelvisOff = wp(B.Pelvis, new T.Vector3()).sub(wp(N.pelvis, new T.Vector3())); var pelvisRest = B.Pelvis.position.clone();
    // hide the procedural body (it keeps driving), keep its ring
    fig.traverse(function (o) { if (o.isMesh && o !== av.mesh && !isIn(o, cont)) { o.visible = false; o.userData.nhHidden = true; } });
    // the night on this body: its own materials (sharing the textures) carry soot, oil and wet, and the passenger's
    // own skin tone (the base body's measured skin colour taken to theirs)
    // uWear.w is the far-figure cross-fade (0 = all here, 1 = gone): a screen-door dissolve, so nothing pops and nothing needs sorting
    var U = { uWear: { value: new T.Vector4(0, 0, 0, 0) }, uTone: { value: new T.Vector3(1, 1, 1) }, uSkinLo: { value: 0.02 }, uDress: { value: new T.Vector4(0, 0, 0, 0) }, uDress0: { value: new T.Vector4(0, 0, 0, 0) }, uLegs: { value: new T.Vector4(0, 0, 0, 0) }, uLegC: { value: new T.Vector3(0, 0, 0) } }, matN = 0;
    if (m._skin != null && M_SKIN(A)) { var tc = new T.Color(m._skin), bs = A.meta.skin; U.uSkinLo.value = 0.5 * Math.pow(Math.max(bs[0], bs[1], bs[2]), 2.2); ['r', 'g', 'b'].forEach(function (c, i) { U.uTone.value.setComponent(i, Math.max(0.25, Math.min(1.8, tc[c] / Math.max(0.004, Math.pow(bs[i], 2.2))))); }); }
    av.mesh.material = [].concat(av.mesh.material).map(function (mt) { var c = mt.clone(), dyed = /body|opacity/.test(A.meta.mats[matN++] || '') && !/head|opacity/.test(A.meta.mats[matN - 1]); c.onBeforeCompile = function (sh) { sh.uniforms.uDress = dyed ? U.uDress : U.uDress0; sh.uniforms.uLegs = dyed ? U.uLegs : U.uDress0; sh.uniforms.uLegC = U.uLegC; sh.uniforms.uWear = U.uWear; sh.uniforms.uTone = U.uTone; sh.uniforms.uSkinLo = U.uSkinLo; sh.uniforms.uRim = ENV.uRim; sh.uniforms.uFill = ENV.uFill; sh.uniforms.uCut = ENV.uCut;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uWear; uniform vec4 uDress; uniform vec4 uLegs; uniform vec3 uLegC; uniform vec3 uTone; uniform float uSkinLo; uniform vec4 uRim; uniform vec3 uFill; uniform vec2 uCut; float nhSkin = 0.0; float nhN = 0.5;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + CUT_GLSL).replace('#include <map_fragment>', '#include <map_fragment>\n' + WEAR_GLSL).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + ROUGH_GLSL).replace('#include <output_fragment>', RIM_GLSL + '\n#include <output_fragment>'); };
      c.customProgramCacheKey = function () { return 'nhav2' + (c.transparent ? 't' : ''); }; return c; });
    // (agent/ezra) the waterline on his clothes: wet below a height on the body as it was built (so it stays put when he
    // moves), not all over. uWet = (line, softness, how wet above the line 0..1, how wet below it at least). The
    // default is "wet all over by uWear.y", which is what everyone but Ezra gets. NH_AVATAR.wetLine(m, ...) sets it.
    (function () {
      var g = av.mesh.geometry; if (!g.boundingBox) g.computeBoundingBox(); var bb = g.boundingBox, ex = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
      var ax = bb.max.z > 3 * bb.max.y && ex[2] > 0.6 * ex[0] ? 2 : 1, lo = Math.max(0, ax === 2 ? bb.min.z : bb.min.y), hi = ax === 2 ? bb.max.z : bb.max.y; // Rocketbox bodies are built z-up
      U.uWet = { value: new T.Vector4(1e6, 1, 1, 0) }; U.wetAx = ax; U.wetLo = lo; U.wetHi = hi;
      // people.js tint() clones every material it finds on a figure the first time it is wet or sooty, and a clone has
      // no onBeforeCompile: the body lost this whole shader (wear, its own skin tone, the rim light, the dissolve) the
      // moment it got wet. tint() leaves basic materials alone, so the list says it is one: the shader does the wet look.
      av.mesh.material.isMeshBasicMaterial = true;
      av.mesh.material.forEach(function (c) { var ob = c.onBeforeCompile; c.onBeforeCompile = function (sh) { ob(sh); sh.uniforms.uWet = U.uWet;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vNhY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNhY = position.' + (ax === 2 ? 'z' : 'y') + ';');
        sh.fragmentShader = sh.fragmentShader.split('uWear.y').join('nhWet').replace('uniform vec4 uWear;', 'uniform vec4 uWet; varying float vNhY;\n#define nhWet mix(max(uWear.y, uWet.w), uWear.y * uWet.z, smoothstep(uWet.x - uWet.y, uWet.x + uWet.y, vNhY))\nuniform vec4 uWear;'); };
        c.customProgramCacheKey = function () { return 'nhav3' + ax + (c.transparent ? 't' : ''); }; });
    })();
    var st = { A: A, eyeF: eyeF, lod: 0, every: 1, eyes: true, k: (SEQ++) % 6, fid: -1, U: U, sex: /^c?f\d/.test((A.meta.mats || [''])[0]) ? 'f' : 'm', pairs: pairs, av: av, cont: cont, s: s, pelvisOff: pelvisOff, pelvisRest: pelvisRest, face: { cur: {} }, m: m };
    var base = T.Object3D.prototype.updateMatrixWorld;
    st.on = true; freeze(st, true); cont.updateMatrixWorld = function (force) { if (st.on && due(st)) { var t0 = performance.now(); drive(st); PERF.acc += performance.now() - t0; PERF.cnt++; } return base.call(this, force); };
    m.avatar = st;
    return st;
  }
  function M_SKIN(A) { return A.meta && A.meta.skin; }
  var WEAR_GLSL = [
    '#ifdef USE_MAP',
    'vec3 wc = diffuseColor.rgb; float wmx = max(wc.r, max(wc.g, wc.b)), wmn = min(wc.r, min(wc.g, wc.b)), wsat = (wmx - wmn) / max(wmx, 1e-3);',
    'float wskin = step(wc.b, wc.g) * step(wc.g, wc.r) * smoothstep(0.12, 0.25, wsat) * (1.0 - smoothstep(0.66, 0.8, wsat)) * smoothstep(uSkinLo, uSkinLo * 1.5, wmx); nhSkin = wskin;',
    'diffuseColor.rgb = mix(wc, wc * uTone, wskin);',
    // the same clothes dyed another colour for another guest: the weave and the folds stay, the skin is left alone (dress())
    'if (uDress.w > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, uDress.rgb * (0.35 + 1.5 * sqrt(max(dot(wc, vec3(0.3, 0.6, 0.1)), 0.0))), uDress.w * (1.0 - max(wskin, step(wc.b, wc.g) * smoothstep(0.62, 0.52, wc.g / max(wc.r, 1e-3)) * smoothstep(uSkinLo * 0.55, uSkinLo, wmx))));',
    'if (uLegs.w > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, uLegC * (0.55 + 0.7 * sqrt(max(dot(wc, vec3(0.3, 0.6, 0.1)), 0.0))), uLegs.w * smoothstep(uLegs.x - uLegs.z, uLegs.x, vNhY) * (1.0 - smoothstep(uLegs.y - uLegs.z, uLegs.y, vNhY)));',
    'float wn = fract(sin(dot(floor(vUv * 52.0), vec2(12.9898, 78.233))) * 43758.5453), wn2 = fract(sin(dot(floor(vUv * 11.0), vec2(39.3, 11.1))) * 1531.7);',
    'float wsm = smoothstep(0.3, 0.95, wn2 * 0.75 + wn * 0.25); nhN = dot(wc, vec3(0.3, 0.6, 0.1));',
    'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.008, 0.006, 0.005), clamp((uWear.x * 0.85 + uWear.z * 0.6) * wsm, 0.0, 0.85));',
    'diffuseColor.rgb *= 1.0 - (0.46 - 0.2 * wskin) * uWear.y;', // wet cloth and hair go darker than wet skin
    '#endif'].join('\n');
  // THE LOOK of a body up close. Shared by every avatar (one program), all of it a handful of instructions per pixel.
  // Too close to the camera a body dissolves instead of showing its inside (uCut: gone below x metres, whole beyond y).
  var CUT_GLSL = [
    'float nhDth = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));',
    'float nhCam = length(vViewPosition);',
    'if (nhCam < uCut.y && nhDth >= smoothstep(uCut.x, uCut.y, nhCam)) discard;',
    'if (uWear.w > 0.0 && nhDth < uWear.w) discard;'].join('\n');
  // roughness follows the cloth's own pattern (dark weave rougher, pale thread and buttons a little shinier), skin is a
  // little glossier; wet makes everything shine, oil too
  var ROUGH_GLSL = [
    'roughnessFactor = mix(roughnessFactor * (1.1 - 0.32 * nhN), roughnessFactor * 0.8, nhSkin);',
    'roughnessFactor = clamp(roughnessFactor * (1.0 - (0.28 + 0.42 * nhSkin) * uWear.y - 0.3 * uWear.z), 0.1, 1.0);'].join('\n');
  // a rim of light on the edges turned away from the camera (uRim: colour and strength, set by the page from where they
  // stand) so a face still reads in a dark corridor or under the red lamps, and a soft fill in the skin's shadows (uFill)
  var RIM_GLSL = [
    'vec3 nhV = normalize(vViewPosition); float nhF = 1.0 - saturate(dot(normal, nhV));',
    'float nhRim = nhF * nhF * nhF * (0.55 + 0.45 * normal.y);',
    'outgoingLight += uRim.rgb * (uRim.w * nhRim * (1.0 + 1.2 * uWear.y)) * (diffuseColor.rgb * 0.75 + 0.05) * (0.28 + 0.72 * nhSkin);',
    'outgoingLight += diffuseColor.rgb * uFill * (nhSkin * (0.6 + 0.4 * nhF));'].join('\n');
  var ENV = { uRim: { value: new T.Vector4(1, 0.92, 0.8, 0.4) }, uFill: { value: new T.Vector3(0.035, 0.028, 0.022) }, uCut: { value: new T.Vector2(0.16, 0.34) }, glint: 0.85 };
  var SEQ = 0, FID = 0, CLIPBONES = {};
  ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'].forEach(function (n) { CLIPBONES[n] = 1; });
  ['Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot', 'Toe0'].forEach(function (n) { CLIPBONES['L_' + n] = CLIPBONES['R_' + n] = 1; });
  // The page may bracket its render with frame(true) / frame(false). While a frame is open each body is posed at most once
  // (the mirror and shadow passes used to pose everyone again), and bodies at a lower level of detail only every 2nd or 3rd frame.
  function frame(on) { FID = on ? (FID < 0 ? -FID : FID) + 1 : -Math.abs(FID); }
  function due(st) { if (FID <= 0) return true; if (st.skipFid === FID) { st.fid = FID; return false; } if (st.fid === FID) return false; st.fid = FID; return !(st.every > 1 && st.posed && (FID + st.k) % st.every); }
  // level of detail from the page: lod 0 = everything (face, fingers, eyes), 1 = body only; every = pose it each Nth frame
  function lod(m, level, every, eyes) { var st = m.avatar; if (!st) return; st.lod = level; st.every = every || 1; st.eyes = !!eyes; }
  // dye the clothes: a colour, and how far to take them to it (0 = as they came)
  // trousers and shoes (or only boots) their own colour: everything between two heights on the body as it was built, 0 the soles, 1 the crown
  function legs(m, color, k, from, to) { var st = m.avatar; if (!st) return; var c = new T.Color(color), U = st.U, h = U.wetHi - U.wetLo; U.uLegC.value.set(c.r, c.g, c.b); U.uLegs.value.set(from > 0 ? U.wetLo + h * from : -1e6, U.wetLo + h * to, h * 0.004, k); }
  function dress(m, color, k) { var st = m.avatar; if (!st) return; var c = new T.Color(color); st.U.uDress.value.set(c.r, c.g, c.b, k == null ? 1 : k); }
  // cross-fade with the far figure: k = 1 all here, 0 gone
  function fade(m, k) { var st = m.avatar; if (st) st.U.uWear.value.w = k >= 1 ? 0 : 1 - k; }
  // soot, wet, oil from the page (0..1 each)
  // frac 0..1 up the body (0 feet, 1 the top of the head); soft: the width of the edge as a fraction; top: how wet he is
  // above the line (0..1 of the wetness the page gives him); low: at least this wet below it. frac < 0 turns it off.
  function wetLine(m, frac, soft, top, low) { var st = m.avatar; if (!st || !st.U.uWet) return false; var U = st.U, v = U.uWet.value, H = U.wetHi - U.wetLo; if (!(frac >= 0)) { v.set(1e6, 1, 1, 0); return true; } v.set(U.wetLo + frac * H, Math.max(0.004, soft == null ? 0.02 : soft) * H, top == null ? 1 : top, low || 0); return true; }
  function wear(m, soot, wet, oil) { var st = m.avatar; if (!st) return; var w = st.U.uWear.value; w.x = soot || 0; w.y = wet || 0; w.z = oil || 0; }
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
  var dP = new T.Vector3(), dS = new T.Vector3(), STAMP = 0;
  function drive(st) {
    var m = st.m, N = m.N, B = st.av.bones, pairs = st.pairs, i, p, pp;
    st.posed = true; STAMP++;
    // how much of the body motion capture owns this frame; at 1 the rig's pose for those bones would only be overwritten
    locoWeight(st); var full = !(st.w >= 1);
    if (full) {
      // pelvis follows the driver pelvis (the rig's joints are already up to date: they come before the avatar under the figure)
      wpPel.setFromMatrixPosition(N.pelvis.matrixWorld).add(st.pelvisOff);
      var par = B.Pelvis.parent; par.updateWorldMatrix(true, false); invM.copy(par.matrixWorld).invert(); B.Pelvis.position.copy(wpPel.applyMatrix4(invM));
    } else if (st.lod > 0 && st.fingered) pairs = null; // far and walking: the fingers keep the pose they had
    if (pairs) for (i = 0; i < pairs.length; i++) {
      p = pairs[i]; if (!full && p.clip) continue;
      p.d.matrixWorld.decompose(dP, q1, dS); p.wq.copy(q1).multiply(p.restD).multiply(p.restB); p.stamp = STAMP; // desired world rotation
      pp = p.pp;
      if (pp) { if (pp.stamp !== STAMP) { pp.d.matrixWorld.decompose(dP, q1, dS); pp.wq.copy(q1).multiply(pp.restD).multiply(pp.restB); pp.stamp = STAMP; } q2.copy(pp.wq).invert(); }
      else wq(p.b.parent, q2).invert();
      p.b.quaternion.copy(q2.multiply(p.wq));
    }
    if (!full) st.fingered = true;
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
  function locoWeight(st) {
    var m = st.m, L = m.loco || {}; if (!clips()) { st.w = 0; return; }
    var now = performance.now() / 1000, dt = Math.min(st.every > 1 ? 0.12 : 0.05, Math.max(0, now - (st.lt || now))); st.lt = now; st.dt = dt;
    var ok = L.ok && L.t && now - L.t < 0.75; // a page that stops saying 'plain movement' hands the body back to the rig
    st.w = (st.w || 0) + ((ok ? 1 : 0) - (st.w || 0)) * Math.min(1, dt * 8); if (ok && st.w > 0.995) st.w = 1;
  }
  function loco(st) {
    var C = CLIPS, m = st.m, L = m.loco || {}; if (!C) return;
    var dt = st.dt || 0; if (st.w < 0.01) return;
    var picks = pickClips(L, st.sex), i, pk; for (i = picks.length - 1; i >= 0; i--) if (!C[picks[i][0]]) picks.splice(i, 1); if (!picks.length) return;
    // one shared phase: moving clips advance by ground speed / stride, idles by their own clock
    var lead = C[picks[0][0]], moving = lead.speed > 0;
    if (moving) { var durs = 0, sps = 0; for (i = 0; i < picks.length; i++) { durs += picks[i][1] * C[picks[i][0]].dur; sps += picks[i][1] * C[picks[i][0]].speed; } st.ph = ((st.ph || 0) + dt / Math.max(0.2, durs) * Math.max(0.6, Math.min(1.6, (L.speed || lead.speed) / (sps || 1)))) % 1; }
    else st.iph = ((st.iph || 0) + dt / lead.dur) % 1;
    var ph = moving ? st.ph : st.iph, B = st.av.bones, w = st.w, keys = lead.keys || (lead.keys = Object.keys(lead.q));
    for (var kI = 0; kI < keys.length; kI++) {
      var bn = keys[kI], bone = B[bn]; if (!bone) continue;
      var acc = null, wt = 0;
      for (i = 0; i < picks.length; i++) { pk = picks[i]; if (!sample(C[pk[0]], ph, bn, tmpA)) continue; qa.fromArray(tmpA); if (!acc) { acc = qb.copy(qa); wt = pk[1]; } else { acc.slerp(qa, pk[1] / (wt + pk[1])); wt += pk[1]; } }
      if (acc) { if (w >= 1) bone.quaternion.copy(acc); else bone.quaternion.slerp(acc, w); }
    }
    // the body's bob comes from the clip's root height (the rig still places him; this only lifts or drops the hips)
    var y = 0, bip = B.Pelvis.parent; for (i = 0; i < picks.length; i++) y += picks[i][1] * sampleY(C[picks[i][0]], ph);
    if (st.bipY0 == null) st.bipY0 = bip.position.y; bip.position.y = st.bipY0 + (y - st.bipY0) * w;
    if (w > 0.5) B.Pelvis.position.lerp(st.pelvisRest, w);
    // keep the head turning toward what Ezra looks at
    if (B.Head && m._lookY) { var hw = wq(B.Head, q1); q3.setFromAxisAngle(v1.set(0, 1, 0), m._lookY * 0.8 * w); var want = q3.multiply(hw), pq2 = wq(B.Head.parent, q2).invert(); B.Head.quaternion.copy(pq2.multiply(want)); }
    // worn out or hurt, it shows in the captured walk too: the chest sinks forward and the head hangs
    var tk = Math.min(1, m.tiredK || 0) * w; if (tk > 0.08 && B.Spine1) { m.fig.getWorldQuaternion(q3); v2.set(1, 0, 0).applyQuaternion(q3); bip.updateWorldMatrix(false, true); lean(B.Spine1, v2, 0.2 * tk); lean(B.Head, v2, 0.13 * tk); }
  }
  function lean(bone, axis, ang) { if (!bone) return; var bw = wq(bone, q1); q3.setFromAxisAngle(axis, ang); var want = q3.multiply(bw), pq = wq(bone.parent, q2).invert(); bone.quaternion.copy(pq.multiply(want)); bone.updateWorldMatrix(false, true); }
  // the face: expression from people.js (m.exKind / last express kind), blinks, eyes and the mouth while talking
  function face(st) {
    var m = st.m, mesh = st.av.mesh, dict = mesh.morphTargetDictionary, inf = mesh.morphTargetInfluences, f = m.face || {};
    // further off nobody can read a face: it rests, once, and costs nothing after
    if (st.lod > 0) { if (!st.faceOff) { st.faceOff = true; for (var z = 0; z < inf.length; z++) inf[z] = 0; if (st.glint) st.glint.visible = false; } return; }
    st.faceOff = false;
    var want = FACE[m._exKind] || FACE.calm, cur = st.face.cur, k;
    for (k in dict) { var w = want[k] || 0; cur[k] = (cur[k] || 0) + (w - (cur[k] || 0)) * 0.15; inf[dict[k]] = cur[k]; }
    var shut = m.blink != null && m.blink < 0.13; if (dict.BlinkL != null) { inf[dict.BlinkL] = shut ? 1 : Math.max(inf[dict.BlinkL], m.tiredK ? m.tiredK * 0.35 : 0); inf[dict.BlinkR] = inf[dict.BlinkL]; }
    var talk = f.m ? Math.max(0, Math.min(1, (f.m.scale.y - 0.12) / 0.7)) : 0; if (dict.VisAA != null) { inf[dict.VisAA] = Math.max(inf[dict.VisAA], talk * 0.7); inf[dict.JawOpen] = Math.max(inf[dict.JawOpen], talk * 0.25); }
    // eyes follow the rig's eye direction
    var B = st.av.bones, ey = (m._eyeY || 0) + (m._sac ? m._sac.x : 0), ex = m._sac ? m._sac.y : 0;
    [B.LEye, B.REye].forEach(function (e) { if (!e) return; if (!e.userData.q0) e.userData.q0 = e.quaternion.clone(); e.quaternion.copy(e.userData.q0); e.rotateY(ey * 0.8); e.rotateX(ex * 0.6); });
    // a point of light in each eye, so they are alive (one small mesh on the head; hidden in a blink)
    if (st.eyes && !st.glint && st.eyeF && ENV.glint > 0) st.glint = glint(st);
    if (st.glint) { st.glint.visible = st.eyes && !shut && ENV.glint > 0.02; st.glint.material.opacity = ENV.glint; }
  }
  var GLINT_TEX = null, GLINT_MAT = null;
  function glint(st) {
    var F = st.eyeF, H = st.av.bones.Head, r = F.d * 0.195, sz = r * 0.17, // the eye bone sits well behind the cornea: 1.75 r forward clears it on every body
       pos = [], uv = [], ix = [];
    if (!GLINT_TEX) { var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); GLINT_TEX = new T.CanvasTexture(c);
      GLINT_MAT = new T.MeshBasicMaterial({ map: GLINT_TEX, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false }); }
    [F.L, F.R].forEach(function (e, k) {
      var c = e.clone().addScaledVector(F.fwd, r * 1.75).addScaledVector(F.up, r * 0.16).addScaledVector(F.right, r * 0.24), b = k * 4;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var v = c.clone().addScaledVector(F.right, q[0] * sz).addScaledVector(F.up, q[1] * sz); pos.push(v.x, v.y, v.z); uv.push(q[0] * 0.5 + 0.5, q[1] * 0.5 + 0.5); });
      ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    var mt = GLINT_MAT.clone(); mt.side = T.DoubleSide; var me = new T.Mesh(g, mt); me.renderOrder = 3; me.matrixAutoUpdate = false; H.add(me); return me;
  }
  // The colours of a body, read once off its textures (legs, torso, skin, hair): the page's far figures wear them, so a
  // person keeps their colours when they drop to the simple figure. Null until the images have loaded. A is NH_AVATARS[id].
  function swatchBase(A) {
    if (!A || !A.meta) return null; if (A._sw !== undefined) return A._sw;
    if (!A._shared) { try { build(A); } catch (e) { A._sw = null; return null; } }
    var C = A._shared, M = A.meta, mats = C.mats, imgs = [], k;
    for (k = 0; k < mats.length; k++) { var mp = mats[k].map; if (!mp || !mp.userData.ready) return null; }
    try {
      var S = 48; for (k = 0; k < mats.length; k++) { var cv = document.createElement('canvas'); cv.width = cv.height = S; var cx = cv.getContext('2d'); cx.drawImage(mats[k].map.image, 0, 0, S, S); imgs.push(cx.getImageData(0, 0, S, S).data); }
      var g = C.g, pos = g.attributes.position, uv = g.attributes.uv, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ix = g.index.array, sum = { legs: [0, 0, 0, 0], torso: [0, 0, 0, 0], skin: [0, 0, 0, 0], hair: [0, 0, 0, 0] };
      // the eyes in the head bone's own frame, from the bind pose (the model stands y-up)
      var bi2 = {}; M.bones.forEach(function (b, i) { bi2[b.name] = i; });
      var toHead = null, mid = new T.Vector3(), up = new T.Vector3(0, 1, 0), fwd = new T.Vector3(), eD = 1;
      if (bi2.Head != null && bi2.LEye != null && bi2.REye != null) {
        var hInv = new T.Matrix4().fromArray(M.inv[bi2.Head]), eL = new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(M.inv[bi2.LEye]).invert()).applyMatrix4(hInv), eR = new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(M.inv[bi2.REye]).invert()).applyMatrix4(hInv);
        up.transformDirection(hInv); var rt = eR.clone().sub(eL).normalize(); mid.copy(eL).add(eR).multiplyScalar(0.5); fwd.copy(mid); fwd.addScaledVector(up, -fwd.dot(up)).addScaledVector(rt, -fwd.dot(rt)).normalize(); eD = eL.distanceTo(eR) || 1;
        toHead = hInv.multiply(new T.Matrix4().fromArray(M.meshWorld));
      }
      var v = new T.Vector3(), col = new T.Color();
      g.groups.forEach(function (gr) {
        var nm = M.mats[gr.materialIndex] || '', head = /head/.test(nm); if (/opacity/.test(nm)) return; var px = imgs[gr.materialIndex];
        for (var i = gr.start; i < gr.start + gr.count; i += 2) {
          var vi = ix[i], bi = si.getX(vi), bw = sw.getX(vi); if (sw.getY(vi) > bw) { bi = si.getY(vi); bw = sw.getY(vi); }
          var bn = (M.bones[bi] || {}).name || '', part = null;
          if (/Thigh|Calf/.test(bn)) part = 'legs'; else if (/Spine|Clavicle|UpperArm|Pelvis/.test(bn)) part = 'torso';
          else if (head && toHead && !/Neck/.test(bn)) { v.fromBufferAttribute(pos, vi).applyMatrix4(toHead).sub(mid); var yy = v.dot(up) / eD, zz = v.dot(fwd) / eD; if (yy > 1.05) part = 'hair'; else if (yy > -1.3 && yy < 0.5 && zz > -0.1) part = 'skin'; }
          if (!part) continue;
          var tx = Math.min(S - 1, Math.max(0, Math.floor(uv.getX(vi) * S))), ty = Math.min(S - 1, Math.max(0, Math.floor((1 - uv.getY(vi)) * S))), o = (ty * S + tx) * 4;
          col.setRGB(px[o] / 255, px[o + 1] / 255, px[o + 2] / 255).convertSRGBToLinear(); var a = sum[part]; a[0] += col.r; a[1] += col.g; a[2] += col.b; a[3]++;
        }
      });
      var mk = function (a, fb) { return a[3] > 4 ? new T.Color(a[0] / a[3], a[1] / a[3], a[2] / a[3]) : fb; };
      var torso = mk(sum.torso, new T.Color(0.2, 0.2, 0.22)), skin = mk(sum.skin, new T.Color(0.5, 0.33, 0.25));
      A._sw = { legs: mk(sum.legs, torso.clone().multiplyScalar(0.6)), torso: torso, skin: skin, hair: mk(sum.hair, new T.Color(0.05, 0.04, 0.03)) };
    } catch (e) { A._sw = null; }
    return A._sw;
  }
  // swap between the realistic body and the light procedural one (for people far from the camera)
  function setOn(m, on) { var st = m.avatar; if (!st || st.on === on) return; st.on = on; st.cont.visible = on; m.fig.traverse(function (o) { if (o.userData.nhHidden) o.visible = !on; }); freeze(st, on); }
  // while the realistic body is showing, the hidden pieces of the built figure stop recomputing their matrices every frame
  // (dozens a person); the joints that drive the avatar are not touched
  function freeze(st, on) {
    var m = st.m, keep = []; if (m.N) Object.keys(m.N).forEach(function (k) { keep.push(m.N[k]); });
    m.fig.traverse(function (o) { if (!o.userData.nhHidden || o.children.length || keep.indexOf(o) >= 0) return; o.matrixAutoUpdate = !on; if (!on) o.matrixWorldNeedsUpdate = true; });
  }
  // ---- (agent/touch2) hands on people, on the body that is drawn. While motion capture owns a walk the rig's arms are
  // not what is seen, so a hand that must stay on someone is solved here, on the avatar's own bones, after its pose:
  //   now(m)                      pose this body now (the page calls it once its rig is final); the coming render will not pose it again
  //   joint(m, name, out)         where the avatar's bone for a rig joint is in the world (after now())
  //   hand(m, S, wp, w, pole)     the wrist of arm S ('L' | 'R', the rig's sides) to a world point, elbow toward pole (world direction), mixed by w
  var hA = new T.Vector3(), hB = new T.Vector3(), hC = new T.Vector3(), hN = new T.Vector3(), hP = new T.Vector3(), hE = new T.Vector3(), hQ = new T.Quaternion(), hQ2 = new T.Quaternion(), hQ3 = new T.Quaternion();
  function boneOf(st, name) { var c = st.jb || (st.jb = {}); if (c[name] !== undefined) return c[name]; var d = st.m.N[name], b = null; for (var i = 0; i < st.pairs.length; i++) if (st.pairs[i].d === d) { b = st.pairs[i].b; break; } return c[name] = b; }
  function now(m) {
    var st = m.avatar; if (!st || !st.on || !m.N || m.root.visible === false) return false;
    m.fig.updateWorldMatrix(true, true); drive(st); st.skipFid = Math.abs(FID) + 1; st.nowAt = performance.now();
    st.av.bones.Pelvis.parent.updateWorldMatrix(true, true); return true;
  }
  function joint(m, name, out) { var st = m.avatar, b = st && boneOf(st, name); if (!b) return null; return out.setFromMatrixPosition(b.matrixWorld); }
  function turnTo(bone, from, to, w) { // swing a bone (in the world) so the direction 'from' becomes 'to'
    if (from.lengthSq() < 1e-10 || to.lengthSq() < 1e-10) return; hQ.setFromUnitVectors(from.normalize(), to.normalize()); wq(bone, hQ2); hQ.multiply(hQ2); wq(bone.parent, hQ3).invert(); hQ3.multiply(hQ);
    if (w >= 1) bone.quaternion.copy(hQ3); else bone.quaternion.slerp(hQ3, w); bone.updateWorldMatrix(false, true);
  }
  function hand(m, S, wp, w, pole) {
    var st = m.avatar; if (!st || !(w > 0.003)) return 9; var ua = boneOf(st, 'shoulder' + S), fa = boneOf(st, 'elbow' + S), hd = boneOf(st, 'wrist' + S); if (!ua || !fa || !hd) return 9;
    hA.setFromMatrixPosition(ua.matrixWorld); hB.setFromMatrixPosition(fa.matrixWorld); hC.setFromMatrixPosition(hd.matrixWorld);
    var l1 = hA.distanceTo(hB), l2 = hB.distanceTo(hC), d = hA.distanceTo(wp); if (l1 < 1e-4 || l2 < 1e-4 || d < 1e-4) return 9;
    var dc = Math.max(Math.abs(l1 - l2) + 0.01, Math.min((l1 + l2) * 0.998, d)), ca = (l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc); ca = ca < -1 ? -1 : ca > 1 ? 1 : ca;
    hN.copy(wp).sub(hA).multiplyScalar(1 / d); if (pole) hP.copy(pole); else hP.copy(hB).sub(hA); hP.addScaledVector(hN, -hP.dot(hN)); if (hP.lengthSq() < 1e-8) { hP.copy(hB).sub(hA); hP.addScaledVector(hN, -hP.dot(hN)); } if (hP.lengthSq() < 1e-8) hP.set(0, -1, 0); hP.normalize();
    hE.copy(hN).multiplyScalar(l1 * ca).addScaledVector(hP, l1 * Math.sqrt(Math.max(0, 1 - ca * ca))); // shoulder to elbow
    w = w > 1 ? 1 : w; turnTo(ua, hB.sub(hA), hE, w);
    hB.setFromMatrixPosition(fa.matrixWorld); hC.setFromMatrixPosition(hd.matrixWorld); hE.copy(wp).sub(hB); turnTo(fa, hC.sub(hB), hE, w);
    return hC.setFromMatrixPosition(hd.matrixWorld).distanceTo(wp);
  }
  function locoW(m) { var st = m.avatar; return st && st.on ? st.w || 0 : 0; }
  // cost counters: call NH_AVATAR.perf.roll() once a frame; ms/n are the last frame's time in drive() and how many bodies it posed
  var PERF = { acc: 0, cnt: 0, ms: 0, n: 0, roll: function () { PERF.ms = PERF.acc; PERF.n = PERF.cnt; PERF.acc = 0; PERF.cnt = 0; } };
  root.NH_AVATAR = { perf: PERF, attach: attach, build: build, setOn: setOn, wear: wear, wetLine: wetLine, cut: cut, env: ENV, frame: frame, lod: lod, fade: fade, dress: dress, legs: legs, now: now, joint: joint, hand: hand, locoW: locoW, swatchBase: swatchBase, quality: root.NH_AVATAR && root.NH_AVATAR.quality };
})(typeof window !== 'undefined' ? window : this);
