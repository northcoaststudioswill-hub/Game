// Models over skeletons: a Mixamo-named glTF follows the hero's joints; a model in place of a grey piece.
// A tiny glTF made here: a Mixamo-named skeleton (plain nodes) with a triangle on the head.
const tri = Buffer.from(new Float32Array([-0.1, 0, 0, 0.1, 0, 0, 0, 0.2, 0]).buffer).toString('base64');
const names = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
const parent = { Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck', LeftShoulder: 'Spine2', LeftArm: 'LeftShoulder', LeftForeArm: 'LeftArm', LeftHand: 'LeftForeArm',
  RightShoulder: 'Spine2', RightArm: 'RightShoulder', RightForeArm: 'RightArm', RightHand: 'RightForeArm', LeftUpLeg: 'Hips', LeftLeg: 'LeftUpLeg', LeftFoot: 'LeftLeg', RightUpLeg: 'Hips', RightLeg: 'RightUpLeg', RightFoot: 'RightLeg' };
const off = { Hips: [0, 1, 0], Spine: [0, 0.1, 0], Spine1: [0, 0.12, 0], Spine2: [0, 0.12, 0], Neck: [0, 0.15, 0], Head: [0, 0.1, 0], LeftShoulder: [0.05, 0.1, 0], LeftArm: [0.12, 0, 0], LeftForeArm: [0.26, 0, 0], LeftHand: [0.25, 0, 0],
  RightShoulder: [-0.05, 0.1, 0], RightArm: [-0.12, 0, 0], RightForeArm: [-0.26, 0, 0], RightHand: [-0.25, 0, 0], LeftUpLeg: [0.09, -0.05, 0], LeftLeg: [0, -0.43, 0], LeftFoot: [0, -0.42, 0], RightUpLeg: [-0.09, -0.05, 0], RightLeg: [0, -0.43, 0], RightFoot: [0, -0.42, 0] };
const nodes = names.map((n) => ({ name: n, translation: off[n], children: names.map((k, i) => (parent[k] === n ? i : -1)).filter((i) => i >= 0).concat(n === 'Head' ? [names.length] : []) }));
nodes.push({ name: 'Face', mesh: 0 });
const GLTF = { asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes,
  meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
  accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [-0.1, 0, 0], max: [0.1, 0.2, 0] }],
  bufferViews: [{ buffer: 0, byteLength: 36 }], buffers: [{ byteLength: 36, uri: 'data:application/octet-stream;base64,' + tri }] };
module.exports = { query: '?', config: { things: [{ type: 'box', at: [0, 0, -6], size: [2, 1, 2] }], missions: [], triggers: [] }, tests: [
  { name: 'a Mixamo model on the hero: bones paired, it follows her and her elbow, the grey skeleton hides; View cycles', run: async (t) => {
    const R = await t.ev(async (g) => { const R = await greybox.kit.attachModel('hero', g, { boneMap: 'mixamo' }); return { bones: R.pairs.length, missing: R.missing.length }; }, GLTF);
    t.ok(R.bones >= 18, 'bones paired: ' + JSON.stringify(R));
    await t.hold('KeyW', 1);
    const r = await t.ev(() => {
      const m = greybox.gb.assets.ASSET.rigs[0], h = greybox.kit.hero, T3 = greybox.kit.THREE;
      const hips = m.model.getObjectByName('Hips').getWorldPosition(new T3.Vector3()), pel = h.nodes.pelvis.getWorldPosition(new T3.Vector3());
      const rel = () => { const f = m.model.getObjectByName('LeftForeArm').getWorldQuaternion(new T3.Quaternion()), e = h.nodes.elbowL.getWorldQuaternion(new T3.Quaternion()); return { r: e.clone().invert().multiply(f), e }; };
      const a = rel(); greybox.test.step(12); const b = rel();
      const drift = a.r.angleTo(b.r), swing = a.e.angleTo(b.e);
      return { gap: hips.distanceTo(pel), modelOn: m.model.visible, greyOff: !h.nodes.head.children.find((o) => o.isMesh).visible, drift, swing };
    });
    t.ok(r.gap < 0.05 && r.modelOn && r.greyOff, 'the model stands where she does, grey hidden: ' + JSON.stringify(r));
    t.ok(r.swing > 0.2 && r.drift < 0.05, 'the forearm follows the elbow: swing ' + r.swing.toFixed(2) + ', drift ' + r.drift.toFixed(3));
    await t.key('Digit0');
    t.ok(await t.ev(() => greybox.kit.modelView()) === 'skeleton', 'View: skeleton');
  } },
  { name: 'when she changes form, the model waits; back in her own body, it is on again', run: async (t) => {
    await t.ev(async (g) => { await greybox.kit.attachModel('hero', g, { boneMap: 'mixamo' }); }, GLTF);
    await t.ev(() => greybox.kit.transform('shiba')); await t.step(1.2);
    t.ok(await t.ev(() => !greybox.kit.models()[0].visible), 'hidden as a Shiba');
    await t.key('KeyU'); await t.step(1.2);
    t.ok(await t.ev(() => greybox.kit.models()[0].visible && greybox.kit.models()[0].bones >= 18), 'back on her, bound to the new skeleton');
  } },
  { name: 'swap a grey block for a model: it fits the block and the collision stays', run: async (t) => {
    const r = await t.ev(async (g) => {
      const spec = greybox.kit.config.things.find((q) => q.type === 'box');
      const model = await greybox.kit.swapPiece(spec, g);
      const T3 = greybox.kit.THREE, b = new T3.Box3().setFromObject(model);
      return { h: b.max.y - b.min.y, solid: greybox.gb.level.solids.some((s) => Math.abs(s.x0 + 1) < 0.01 && Math.abs(s.z0 + 7) < 0.01) };
    }, GLTF);
    t.ok(r.h > 0.5 && r.h < 1.05 && r.solid, 'fitted, collision kept: ' + JSON.stringify(r));
  } }
] };
