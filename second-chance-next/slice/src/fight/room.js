/* The two men and the satchel, on the real street, again and again. &id=grip: the hand on the coat. &id=stub&map=stub&at=alley_mouth: the engine's own */
let game = null, id = '', at = '', t = 0;
const go = () => { game.fight.reset(); for (const l of game.world.lamps) if (l.on !== false) game.world.setLamp(l.id, 1); game.player.place(at); game.fight.start(id); };
export default {
  title: 'The fight',
  setup(g) { game = g; const P = g.params; id = P.id || 'satchel'; at = P.at || (id === 'grip' ? 'grab' : 'wake'); t = 0; g.world.load(P.map || 'ferry'); g.layers.set('tonight'); g.player.place(at); g.cam.use('street'); g.bus.on('fight.end', () => { t = 9; }); go(); },
  fixed(dt) { if (t > 0 && (t -= dt) <= 0) go(); }
};
