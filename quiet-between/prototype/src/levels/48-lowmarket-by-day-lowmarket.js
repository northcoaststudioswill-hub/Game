// ================================================================ LOWMARKET BY DAY (#lowmarket)
const LMS = { seen: {} };
// lowmarket: lifted to game/levels/lowmarket.js (loaded on demand)
if (MF) { // a second tram stop at the street's head, for Lowmarket
  { const g = new THREE.Group(); g.position.set(8, 0, 22); level.add(g); box(4.2, .15, 2.2, M.beam, 0, 2.9, 0, g); for (const x of [-1.9, 1.9]) box(.12, 2.9, .12, M.beam, x, 1.45, -.9, g); box(3.4, .45, .5, LEDGE, 0, .25, -.8, g); }
  travelPoint('go-lowmarket', 8, 23, 2.4, 'take the tram to Lowmarket', () => travel('lowmarket', 'lm', 'The Lowmarket tram. Down-spin, past the reservoirs, toward the air plant.'), 'LOWMARKET TRAM · AIR PLANT No.4', { p: [8, 3.3, 21.95], ry: 0 });
  if (ARRIVE === 'lowmarket') { player.x = 8; player.z = 20.5; player.yaw = Math.PI; camYaw = 0; }
}
