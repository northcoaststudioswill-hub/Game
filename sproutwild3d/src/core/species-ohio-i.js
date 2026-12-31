/* Northeast Ohio buddies: RETCHLING, the buzzard chick, and RETCHARD, what it grows into; ABYSMAL, what a TOADHOLE grows into (docs/OHIO.md A5, A6
   and C1). Names, lines and numbers are a first pass by us, for Will to change BEFORE a build with them goes out: ids live in saves.
   Merged at the END of SPECIES in data.js. A grown form has the type, moves and colours of the small one (OHIO_I_GROWN, as in species-grown.js). */
export const MOVES_OHIO_I={returnmeal:{n:'RETURN MEAL',t:0,p:55,acc:95,d:'Ten feet, with a bow afterwards.'}};
export const OHIO_I=[
 {id:'RETCHLING',t:[0],hp:30,atk:13,def:9,spd:12,catch:.5,work:{},learn:[[1,'tackle'],[1,'embershot'],[5,'quicknip'],[8,'returnmeal'],[11,'sporepuff'],[14,'flameburst'],[17,'headbutt']],d:'Comes home on the same morning every year. Looks around. Throws up. Settles in.',pal:{g:'#4a3a40'},temper:'calm',bond:'GLIDE',h:.8,fav:'head'}];
export const OHIO_I_GROWN=[
 {base:'RETCHLING',id:'RETCHARD',hp:52,atk:19,def:14,spd:15,work:{},h:1.9,temper:'calm',bond:'GLIDE',d:'Very sorry for your loss. Was standing next to your loss at the time.'},
 {base:'TOADHOLE',id:'ABYSMAL',hp:64,atk:18,def:19,spd:3,work:{},h:1.2,temper:'calm',bond:'DIG',d:'The same hole, only more of it. The wheelbarrow is still in there. So is the man.'}];
/* goes into EVO in data.js */
export const LINK_I={RETCHLING:'RETCHARD',TOADHOLE:'ABYSMAL'};
