/* Northeast Ohio buddies, NICKELKID and what it grows into, HICCENTAUR (docs/OHIO.md A5 and C1). Names, lines and numbers are a first pass by
   us, for Will to change BEFORE a build with them goes out: ids live in saves. Merged at the END of SPECIES in data.js.
   LINK_F goes into EVO in data.js. */
export const MOVES_OHIO_F={lastcall:{n:'LAST CALL',t:2,p:55,acc:90,d:'Somebody threw a stool.'}};
const LEARN=()=>[[1,'tackle'],[1,'headbutt'],[5,'bubblesnap'],[8,'lastcall'],[11,'fortunefang'],[14,'tideslam'],[17,'warcry']];
export const OHIO_F=[
 {id:'NICKELKID',t:[2,5],hp:34,atk:13,def:11,spd:11,catch:.45,work:{},learn:LEARN(),d:'Had one beer. Walks like it was nine. Charges in curves and hugs whatever it hits.',pal:{g:'#e8e0cc'},temper:'curious',bond:'CLIMB',h:.8,fav:'head'},
 {t:[2,5],catch:.1,learn:LEARN(),pal:{g:'#e8e0cc'},base:'NICKELKID',id:'HICCENTAUR',hp:60,atk:21,def:15,spd:9,work:{},h:1.9,temper:'fierce',bond:'CLIMB',d:'Half goat, half keg, all bad ideas. In its defense, it was a really good price.'}];
export const LINK_F={NICKELKID:'HICCENTAUR'};
