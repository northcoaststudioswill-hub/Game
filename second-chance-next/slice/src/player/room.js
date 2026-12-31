/* Dez on the street with nobody in it: walk, run, climb, fall. &at=ledge for any mark, &map=stub */
export default { title: 'Movement', setup(game) { game.world.load(game.params.map || 'ferry'); game.layers.set('tonight'); game.player.place(game.params.at || 'start'); game.cam.use('street'); } };
