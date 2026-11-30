  const PRESETS = { apartment: (s) => presetApartment(s.at[0], s.at[1]), walkup: (s) => presetWalkUp(s.at[0], s.at[1], s.floors), 'walk-up': (s) => presetWalkUp(s.at[0], s.at[1], s.floors),
    shop: (s) => presetShop(s.at[0], s.at[1]), subway: (s) => presetSubway(s.at[0], s.at[1], s.length) };
  gb.thing('interior', { label: 'Building', fields: { preset: Object.keys(PRESETS) },
    place: (s) => s.preset ? PRESETS[s.preset](Object.assign({ at: [0, 0] }, s)) : kitInterior(s) });
  gb.phase('camera', (dt) => updateInteriors(dt));
  return { INTERIORS, DOORS, kitInterior, FURNITURE,
    kit: {
      interior: (spec) => kitInterior(spec),
      interiorPreset: (name, x, z, opts) => PRESETS[name](Object.assign({ at: [x, z] }, opts || {})),
      furniture: (type, x, y, z, rot) => iFurniture(null, type, x, y || 0, z, rot, 0),
      furnitureTypes: () => Object.keys(FURNITURE),
      inside: () => (INSIDE ? INSIDE.name : null)
    } };
});
