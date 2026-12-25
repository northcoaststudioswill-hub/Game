// Combat test range (Knox). ?level=arena  Optional &foe=snapper to load a single type.
export default function (K, G) {
  K.mesa(0, 0, 26, 0, { base: -12, bump: .02 }); K.mesa(38, -4, 7, 1.5, { base: -12 }); K.mesa(-34, -14, 8, 2, { base: -12 });
  K.boulder(9, .8, -6, 2.2, { mat: 'coral_b' }); K.boulder(-11, .8, 5, 2, { mat: 'coral_a' });
  const one = G.params.get('foe');
  if (one) { if (one !== 'none') K.entity({ type: one, pos: [0, ['drifter', 'puffer'].includes(one) ? 1.6 : 0, 0], cracks: +G.params.get('cracks') || undefined }); }
  else {
    K.entity({ type: 'snapper', pos: [0, 0, -2] }); K.entity({ type: 'snapper', pos: [4, 0, -6] }); K.entity({ type: 'charger', pos: [-10, 0, -10] }); K.entity({ type: 'spitter', pos: [10, 0, -14] }); K.entity({ type: 'puffer', pos: [-6, 1.8, 0] });
    for (let i = 0; i < 2; i++) K.entity({ type: 'drifter', pos: [-20 - i * 6, 3 + i, -10 - i * 2] });
    K.entity({ type: 'spikes', pos: [14, 0, 6], size: [4, 3] }); K.entity({ type: 'sweeper', pos: [16, 0, -4], radius: 5 }); K.entity({ type: 'current', pos: [-16, 0, 14], size: [4, 9, 4], push: [0, 55, 0] });
  }
  return { name: 'Arena', spawn: { pos: [0, .3, 12], yaw: Math.PI }, killY: -14, mood: 'mesas' };
}
