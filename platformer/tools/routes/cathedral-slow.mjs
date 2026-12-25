// The climb by someone who hesitates before every jump: is the tide fair to them? DELAY=seconds
import { climb } from './cathedral.mjs';
// (nobody waits on a crumbling plate)
const d = +(process.env.DELAY || 1); let on = false, prev = null;
export default climb.flatMap(s => { if (s[0] === 'ring' && s[1] === 0) on = true; const mid = prev === 'ring'; prev = s[0]; const w = on && !mid && s[0] === 'go' && ![19, 21.1, 79.2, 81, 82.7].includes(s.at(-1)?.y) ? [['wait', d]] : []; return [...w, s]; });
