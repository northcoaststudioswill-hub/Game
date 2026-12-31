/* a button for every cue */
export default { title: 'Every sound', setup(game) { if (game.ui.menu) game.ui.menu({ title: 'Every sound', items: Object.keys(game.sound.cues).map(c => ({ label: c, run: () => game.sound.cues[c].loop ? game.sound.loop(c, 1) : game.sound.play(c) })) }); } };
