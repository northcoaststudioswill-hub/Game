/* every checkpoint as a button */
export default { title: 'Checkpoints', setup(game) { const C = game.content.checkpoints; game.ui.menu({ title: 'Go to', items: Object.keys(C).map(id => ({ label: C[id].name || id, run: () => { game.ui.menu(null); game.room = null; game.flow.goto(id); } })) }); } };
