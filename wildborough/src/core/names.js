// One way to say a resident's first name everywhere: their nickname if they have one ("Teddy", "Dash"), otherwise
// their first name without a title ("Hollis", not "Mayor"). Takes an id, a full name, or a resident object.
import { NPC_BY_ID } from '../data/npcs.js';

export function firstName(x) {
  if (!x) return 'someone';
  const name = typeof x === 'string' ? (NPC_BY_ID[x] ? NPC_BY_ID[x].name : x) : (x.def && x.def.name) || x.name || '';
  const nick = name.match(/"([^"]+)"/); if (nick) return nick[1];
  return name.replace(/^(Mayor|Professor|Prof\.?|Dr\.?|Doctor|Captain|Mrs?\.?|Ms\.?|Miss)\s+/, '').split(' ')[0] || name;
}
