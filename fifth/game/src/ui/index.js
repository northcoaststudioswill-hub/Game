// STUB by Leader. Echo replaces this.
export default function create(G) { const go = () => { if (G.game.state === 'title') G.game.setState('fly'); else if (G.game.state === 'landed') G.game.nextDay(); }; addEventListener('keydown', e => e.code === 'Enter' && go()); addEventListener('pointerdown', go); return { frame() { if (G.input.menu.yes.pressed && G.input.kind === 'pad') go(); } }; }
