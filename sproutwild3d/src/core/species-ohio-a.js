/* Northeast Ohio buddies, first three (docs/OHIO.md A3 and C1). Names, lines and numbers are a first pass by us, for Will to change BEFORE
   a build with them goes out: ids live in saves. Merged at the END of SPECIES in data.js. Where they live: WILDS and BANKS in data.js.
   fav: the spot it likes best when you stroke it. work is empty on purpose: buddies do not work. */
export const MOVES_OHIO_A={
 mirrormatch:{n:'MIRROR MATCH',t:0,p:55,acc:100,d:'Three quick ones for whoever is in there.'},
 rightofway:{n:'RIGHT OF WAY',t:1,p:60,acc:95,d:'The truck goes first.'},
 headstart:{n:'HEAD START',t:0,p:55,acc:95,d:'The head goes first. The rest catches up.'}};
export const OHIO_A=[
 {id:'PECKLET',t:[0],hp:28,atk:13,def:8,spd:13,catch:.5,work:{},learn:[[1,'tackle'],[1,'quicknip'],[5,'warcry'],[8,'mirrormatch'],[11,'embershot'],[14,'flameburst'],[17,'headbutt']],d:'It lost a fight with a window. It says the window cheated.',pal:{g:'#c8283a'},temper:'fierce',bond:'GLIDE',h:.8,fav:'head'},
 {id:'HONKOLITH',t:[1,3],hp:56,atk:15,def:18,spd:5,catch:.22,work:{},learn:[[1,'tackle'],[1,'rocktoss'],[6,'shellup'],[8,'rightofway'],[10,'sparknip'],[13,'headbutt'],[16,'boulderbash']],d:'Ninety years of directing traffic. There has never been any traffic.',pal:{g:'#d2b078'},temper:'calm',bond:'SMASH',h:2.3,fav:'back'},
 {id:'NEIGHSAYER',t:[0],hp:42,atk:17,def:11,spd:16,catch:.22,work:{},learn:[[1,'embershot'],[1,'quicknip'],[6,'headbutt'],[8,'headstart'],[12,'flameburst'],[14,'warcry'],[18,'magmaburst']],d:'It lost its head in the woods one winter. The head came back. It has complaints.',pal:{g:'#3a2e38'},temper:'fierce',bond:'DASH',h:1.9,fav:'chin'}];
