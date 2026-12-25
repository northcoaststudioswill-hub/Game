// Fight test hall (Knox). ?level=arena  &foes=shield,spear  places them in one encounter
export default function (K, G) {
  K.on?.(0, 0); K.box(0, -1, 0, 60, 1, 60, 'marble'); for (const [x, z, w, d] of [[0, -30, 60, 1], [0, 30, 60, 1], [-30, 0, 1, 60], [30, 0, 1, 60]]) K.box(x, 0, z, w, 3, d, 'wood');
  for (const [x, z] of [[-9, 8], [9, 8], [-12, -10], [12, -10]]) K.stock.push({ type: 'table', pos: [x, 0, z], yaw: x });
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; K.stock.push({ type: ['cup', 'vase', 'plates'][i % 3], pos: [Math.cos(a) * 20, 0, Math.sin(a) * 20] }); }
  const f = (G.params.get('foes') || 'shield,shield,spear').split(',').filter(x => x && x !== 'none'); if (f.length) K.entities.push({ type: 'encounter', id: 'arena', pos: [0, 0, 0], radius: 15, foes: f.map((t, i) => ({ type: t, pos: [(i - (f.length - 1) / 2) * 4, 0, -5 - (i % 2) * 2], yaw: 0 })) });
  return { floors: [{ name: 'Arena', y: 0, spawn: { pos: K.V(0, .1, 18), yaw: Math.PI }, bounds: [-30, -30, 30, 30], centre: K.V(0, 0, 0) }], spawn: { pos: K.V(0, .1, 18), yaw: Math.PI } };
}
