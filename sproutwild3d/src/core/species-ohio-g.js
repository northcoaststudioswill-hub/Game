/* Northeast Ohio buddies: OHFER, the spider that has never won, and OOMPAPAW, the badger that is an accordion (docs/OHIO.md A5, A6 and C1). Names,
   lines and numbers are a first pass by us, for Will to change BEFORE a build with them goes out: ids live in saves. Merged at the END of SPECIES in data.js. */
export const MOVES_OHIO_G={
 goodgame:{n:'GOOD GAME',t:5,p:30,acc:100,eff:'atkdn',d:'Eight sweaty handshakes. Lowers foe ATTACK.'},
 onemoresong:{n:'ONE MORE SONG',t:5,p:50,acc:100,d:'Nobody asked for one.'}};
export const OHIO_G=[
 {id:'OHFER',t:[4,5],hp:38,atk:13,def:13,spd:11,catch:.35,work:{},learn:[[1,'tackle'],[1,'vinelash'],[5,'sporepuff'],[8,'goodgame'],[11,'fortunefang'],[14,'shellup'],[17,'thornstorm']],d:'Won 20, lost 134. Shakes hands after every one. It has eight hands. Bring a snack.',pal:{g:'#d8d0b8'},temper:'calm',bond:'CLIMB',h:1.3,fav:'back'},
 {id:'OOMPAPAW',t:[5,3],hp:46,atk:14,def:13,spd:7,catch:.3,work:{},learn:[[1,'tackle'],[1,'sparknip'],[5,'headbutt'],[8,'onemoresong'],[11,'warcry'],[13,'fortunefang'],[16,'voltrush']],d:'It knows one song. The song is forty minutes. You are at minute three.',pal:{g:'#c03850'},temper:'curious',bond:'SMASH',h:1.3,fav:'back'}];
