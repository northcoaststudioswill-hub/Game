// Tender, as a real anime model: a VRM character (rigged, sculpted face, spring-physics hair, MToon shading) driven
// by the game's own skeleton every frame. The procedural body still does all the thinking (poses, fists, the walk);
// this copies its joints onto the model's bones. While the helmet is on, the procedural suit shows instead.
// Stand-in models until the cast's own exist (see prototype/assets/CREDITS.md):
//   Tender  Seed-san by VirtualCast, Inc. (VRM Public License 1.0, credit required), recoloured toward her
//   Noor    VRM1_Constraint_Twist_Sample by pixiv Inc. (VRM Public License 1.0), recoloured toward her, textures slimmed
// Any humanoid built with anime: true can wear one: wear(h, file, look). The procedural body keeps doing the thinking.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const ZQ = (a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a);
// our arms hang down at rest; the model's stand out in a T. These turn one into the other.
const OL = ZQ(-Math.PI / 2), OLi = OL.clone().invert(), OR = ZQ(Math.PI / 2), ORi = OR.clone().invert();
const _q = new THREE.Quaternion();

export async function start(ctx) {
  const { player, camera, TICKS, QB_ASSETS, ST, HB, TG, OR: ORBIT, DP, DOCKED, COARSE, QB_SAFE, CREW } = ctx;
  const q = new URLSearchParams(location.search);
  if (q.has('novrm')) return; // ?novrm: the procedural bodies only
  // every device gets the models. Safe mode (after a crash, or ?safe) keeps the procedural cast unless ?vrm forces it.
  if (QB_SAFE && !q.has('vrm')) return;
  const loader = new GLTFLoader(); loader.register(p => new VRMLoaderPlugin(p));
  const convict = ST || HB || TG || ORBIT || DP || DOCKED;

  // ---- put a model on a humanoid: tint it, fit it to the body's height, hand it the body's joints every frame
  async function wear(h, file, look) {
    if (!h || !h.anime || !h.setHelmet) return null;
    const gltf = await loader.loadAsync(QB_ASSETS + file), vrm = gltf.userData.vrm;
    VRMUtils.removeUnnecessaryVertices(gltf.scene); if (VRMUtils.combineSkeletons) VRMUtils.combineSkeletons(gltf.scene);
    vrm.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    // phones: shrink the textures so the models fit in an iPhone's graphics memory (nobody can tell at phone size)
    if (COARSE) { const MAX = 512, done = new Set();
      vrm.scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) for (const k in m) { const t = m[k]; if (!t || !t.isTexture || done.has(t)) continue; done.add(t);
        const im = t.image; if (!im || !im.width || Math.max(im.width, im.height) <= MAX) continue; const f = MAX / Math.max(im.width, im.height);
        const c = document.createElement('canvas'); c.width = Math.round(im.width * f); c.height = Math.round(im.height * f); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        if (im.close) im.close(); t.image = c; t.needsUpdate = true; } }); }
    // the look: hide what isn't theirs, tint the rest (MToon multiplies its texture by these, so pale textures take colour best)
    vrm.scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (look.hide && look.hide.test(m.name)) { m.visible = false; continue; }
      const k = Object.keys(look.tint).find(r => new RegExp(r).test(m.name)), c = k ? look.tint[k] : null;
      if (!c) { if (look.dim && m.color) m.color.multiplyScalar(look.dim); continue; }
      if (m.color) m.color.setHex(c); if (m.shadeColorFactor) m.shadeColorFactor.setHex(c).multiplyScalar(.55); } });
    // the same height as the body it replaces: measure the model's hips standing at rest
    // hair collides with the arms in these models; they were set up for arms held out, and ours hang down, so long hair
    // gets shoved out sideways like wings. Hair only collides with the head and body here.
    const SB = vrm.springBoneManager; if (SB) for (const j of SB.joints) if (j.colliderGroups) j.colliderGroups = j.colliderGroups.filter(g => !g.colliders.some(c => /arm|hand|elbow|shoulder/i.test((c.parent && c.parent.name) || '')));
    vrm.scene.updateMatrixWorld(true); const hipsN = vrm.humanoid.getNormalizedBoneNode('hips'), rest = new THREE.Vector3(); vrm.humanoid.getRawBoneNode('hips').getWorldPosition(rest);
    const SCALE = .968 * (h.scale || 1) * (look.tall || 1) / rest.y;
    vrm.scene.scale.setScalar(SCALE); h.root.add(vrm.scene); h.vrm = vrm;
    // ---- the helmet decides which body shows
    const setHelmet0 = h.setHelmet.bind(h);
    h.setHelmet = on => { setHelmet0(on); h.tilt.visible = on; vrm.scene.visible = !on; };
    h.setHelmet(!!h.helmet);
    // ---- every frame: the body's joints onto its bones, the face's frames onto its expressions
    const N = n => vrm.humanoid.getNormalizedBoneNode(n), P = h.parts, cur = h.cur, hipY = hipsN.position.y;
    const copy = (bone, part) => { const b = N(bone); if (b && part) b.quaternion.copy(part.quaternion); };
    const conj = (bone, part, O, Oi) => { const b = N(bone); if (b && part) b.quaternion.copy(Oi).multiply(part.quaternion).multiply(O); };
    const FING = ['Index', 'Middle', 'Ring', 'Little'], SEG = ['Proximal', 'Intermediate', 'Distal'];
    vrm.lookAt && (vrm.lookAt.target = camera);
    TICKS.push(dt => {
      if (!vrm.scene.visible || !h.root.visible) return;
      copy('spine', P.spine); copy('chest', P.chest); copy('neck', P.neck); copy('head', P.head);
      hipsN.position.y = hipY - cur.crouch / SCALE;
      copy('leftShoulder', P.lClav); copy('rightShoulder', P.rClav);
      { const b = N('leftUpperArm'); b && b.quaternion.copy(P.lArm.quaternion).multiply(OL); } conj('leftLowerArm', P.lFore, OL, OLi); conj('leftHand', P.lWrist, OL, OLi);
      { const b = N('rightUpperArm'); b && b.quaternion.copy(P.rArm.quaternion).multiply(OR); } conj('rightLowerArm', P.rFore, OR, ORi); conj('rightHand', P.rWrist, OR, ORi);
      copy('leftUpperLeg', P.lLeg); copy('leftLowerLeg', P.lKnee); copy('leftFoot', P.lAnkle); copy('leftToes', P.lToe);
      copy('rightUpperLeg', P.rLeg); copy('rightLowerLeg', P.rKnee); copy('rightFoot', P.rAnkle); copy('rightToes', P.rToe);
      // fingers curl toward the palm (about the bone's z in a T-pose); thumbs fold across
      for (const [side, g, s] of [['left', cur.lGrip, -1], ['right', cur.rGrip, 1]]) { if (!g) continue;
        FING.forEach(f => SEG.forEach((sg, i) => { const b = N(side + f + sg); if (b) b.quaternion.setFromAxisAngle(_z, s * g[0] * [1.1, 1.4, 1.1][i]); }));
        for (const [sg, k] of [['ThumbProximal', .5], ['ThumbDistal', .7]]) { const b = N(side + sg); if (b) b.quaternion.setFromAxisAngle(_y, -s * g[2] * k); } }
      // the face: blink, talk, wince, from the same frames the procedural face uses
      const fr = h.face ? h.face.fr : 0, E = vrm.expressionManager;
      if (E) { E.setValue('blink', fr === 3 ? 1 : 0); E.setValue('aa', fr === 4 ? .8 : fr === 5 ? .35 : 0); E.setValue('angry', fr === 6 ? .8 : 0); E.setValue('relaxed', fr === 0 ? .15 : 0); }
      vrm.update(dt);
    });
    console.info(`VRM character loaded: ${file} on ${h.name || 'a humanoid'}`);
    return vrm;
  }

  // ---- Tender: dark auburn hair; Cordon blue before the fall, convict grey after. Seed-san's backpack, robot arm and lights aren't her kit.
  await wear(player.h, 'characters/seed-san.vrm', { tint: { '^hair$': 0xa04a30, '^huku_bake$': convict ? 0x6f7278 : 0x3f5f94 }, dim: .85,
    hide: /^(backpack_|green_emit|anim_logo|arm_mat|arm_plastic|armgear_plastic)/ });
  // ---- Noor Lampkeeper, aboard the Second Opinion: black hair, darker skin, the tug's teal work shirt over dark trousers
  const noor = TG && CREW && CREW.NOOR && CREW.NOOR.h;
  if (noor) await wear(noor, 'characters/noor.vrm', { tint: { '_HAIR$': 0x3a2c2a, '_SKIN$': 0xd9ad8c, 'Tops_': 0x3f8682, 'Bottoms_': 0x8a8a8a, 'Shoes_': 0x6a6058 } });
}
const _z = new THREE.Vector3(0, 0, 1), _y = new THREE.Vector3(0, 1, 0);
