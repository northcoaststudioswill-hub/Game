/* ---------- after everything is loaded ----------
   Moves added after 20_data.js (the knacks, the backgrounds, the regulars, the neighbour's trades, the Mistake Bay
   regulars as enemies) missed the defaults 20_data gives every move. Without `who` an attack is never hostile, so it
   did no damage and its mark or stun never landed. Found by tests/balance_sim.js. Give every move the same defaults,
   now and at the start of every fight in case something adds a move later. */
function moveDefaults(){for(const id in M){const m=M[id];if(!m||typeof m!=='object')continue;if(!m.id)m.id=id;if(!m.who)m.who=m.sh==='self'||m.sh==='allies'?'ally':'enemy';if(m.l==null)m.l=0}}
moveDefaults();
{const sf=startFight;startFight=function(){moveDefaults();return sf.apply(this,arguments)}}
