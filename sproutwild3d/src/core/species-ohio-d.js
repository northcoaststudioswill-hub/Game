/* Northeast Ohio buddies, fourth table: RIVETROUT, and DANGIT who grows into DAMNIT (docs/OHIO.md A4 and C1). Names, lines and numbers are a
   first pass by us, for Will to change BEFORE a build with them goes out: ids live in saves. Merged at the END of SPECIES in data.js. */
export const MOVES_OHIO_D={
 upstream:{n:'UPSTREAM',t:2,p:55,acc:100,d:'Through you, if need be.'},
 jumpercables:{n:'JUMPER CABLES',t:3,p:55,acc:100,d:'Red to red. Black to you.'}};
export const OHIO_D=[
 {id:'RIVETROUT',t:[2],hp:44,atk:16,def:14,spd:12,catch:.25,work:{},learn:[[1,'tackle'],[1,'bubblesnap'],[5,'headbutt'],[8,'upstream'],[11,'tideslam'],[14,'shellup'],[17,'tidalsurge']],d:'Somebody told it home was upstream. It has been angry at the river ever since.',pal:{g:'#7f9aa8'},temper:'fierce',bond:'DASH',h:1.6,fav:'back'},
 {id:'DANGIT',t:[3,1],hp:34,atk:13,def:12,spd:11,catch:.45,work:{},learn:[[1,'tackle'],[1,'sparknip'],[5,'rocktoss'],[8,'jumpercables'],[11,'shellup'],[14,'voltrush'],[17,'headbutt']],d:'Eats cars. Ask it where the bumper went and it will look at the sky.',pal:{g:'#8a5a34'},temper:'curious',bond:'SMASH',h:.9,fav:'tail'}];
/* grown: type, moves and colours come from the small one, as in species-grown.js */
export const OHIO_D_GROWN=[
 {base:'DANGIT',id:'DAMNIT',hp:54,atk:20,def:17,spd:13,work:{},h:1.8,temper:'fierce',bond:'SMASH',d:'Runs on a car battery and spite. Shout its name in town and four people say "what?"'}];
