// cast.js: the seven rivals in the shape bots.js reads. Owner: fitzgerald, who writes the people in people.js; shape by voss.
// fight: starts trouble | nerve: stays in a losing fight, runs for the ferry | raid: goes for other people's doors
// greed: how much it carries before going home | skill: aim and dodging | bold: heavy blows, long combos
// way: how it meets a stranger: 'wave' (then hits), 'run', 'hoard' (ignores you until you are near its door), 'hunt', 'trade' (waves, means it), 'watch'
// Same order as PLOTS in map.js: 3 7 9 11 16 21 28.
import { PEOPLE, init as remember } from './people.js';
remember();   // harmless twice: main.js may call it too
export const CAST = PEOPLE.map((p) => ({
  name: p.name, plot: p.plot, look: p.look, way: p.way, fight: p.fight, nerve: p.brave, raid: p.plot === 3 ? 0.05 : p.greedy, greed: p.greedy, skill: p.skill, bold: p.bold,
  kind: p.neighbourly, hello: p.say.see, turns: p.say.hit, warn: p.say.warn,
}));
