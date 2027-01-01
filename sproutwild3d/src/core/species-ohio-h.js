/* Northeast Ohio buddies: BLIMPLE, a balloon pup, and what it grows into, ZEPPELOAF (docs/OHIO.md A6 and C1). Names, lines and numbers are a first
   pass by us, for Will to change BEFORE a build with them goes out: ids live in saves. Merged at the END of SPECIES in data.js.
   LINK_H goes into EVO in data.js. */
export const MOVES_OHIO_H={indoorrain:{n:'INDOOR RAIN',t:2,p:50,acc:100,d:'Its own weather, and now yours.'}};
const LEARN=()=>[[1,'tackle'],[1,'bubblesnap'],[5,'sparknip'],[8,'indoorrain'],[11,'shellup'],[14,'voltrush'],[17,'tideslam']];
export const OHIO_H=[
 {id:'BLIMPLE',t:[3,2],hp:32,atk:11,def:9,spd:11,catch:.5,work:{},learn:LEARN(),d:'Full of hot air and proud of it. Let go and it flies around the room making THAT noise.',pal:{g:'#f2c838'},temper:'curious',bond:'GLIDE',h:.8,fav:'back'},
 {t:[3,2],catch:.1,learn:LEARN(),pal:{g:'#f2c838'},base:'BLIMPLE',id:'ZEPPELOAF',hp:66,atk:17,def:16,spd:5,work:{},h:2,temper:'calm',bond:'GLIDE',d:'So big inside that it has its own weather. Do not hug it. It squeaks for a week.'}];
export const LINK_H={BLIMPLE:'ZEPPELOAF'};
