// The Grand Hermit's square (Knox blocks it out, Moss and Vera may dress outside radius 27).
export default function (K, G) {
  K.mesa(0, 0, 30, 0, { base: -26, bump: 0, topMat: 'stone', sideMat: 'stone', wob: .03, lip: .6 });
  K.entity({ type: 'hermit', pos: [0, 0, 0], arena: 27 });
  K.zone({ min: K.G.THREE ? new K.G.THREE.Vector3(-31, -4, -31) : null, max: new K.G.THREE.Vector3(31, 40, 31), dist: 13, pitch: .2 });
  return { name: 'The Grand Hermit', spawn: { pos: [0, .3, 25], yaw: Math.PI }, killY: -24, mood: 'hermit', bounds: 60 };
}
