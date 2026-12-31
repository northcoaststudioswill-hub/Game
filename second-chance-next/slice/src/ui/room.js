/* one screen with nothing behind it. &show=pause | note | saves */
export default { title: 'The interface', setup(game) { const s = game.params.show || 'pause'; if (s === 'note') game.ui.note(game.data.line('save_blocked'), 1, 'bad'); else game.bus.emit('flow.pause', true); } };
