/* Dez with nobody in the way: walk, run, vault, climb, hang, fall. &map=course (the yard, every kind of edge), &map=stub, &at= any mark */
export default { title: 'Movement', setup(game) { const map = game.params.map || 'course'; game.world.load(map); game.layers.set('tonight'); game.player.place(game.params.at || Object.keys(game.world.marks())[0]); game.cam.use('street'); } };
