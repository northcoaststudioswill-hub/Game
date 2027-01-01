/* The Northeast Ohio round, third table: what PECKLET, LUCKNUT and CODPIECE grow into (docs/OHIO.md A4, A5, C1). Lines and numbers are a
   first pass for Will to change; the three names are final. Kind, moves and colours come from the small one, as with every grown form. */
export const OHIO_C=[
 {base:'PECKLET',id:'PECKERHEAD',hp:50,atk:21,def:13,spd:19,work:{},h:1.7,temper:'fierce',bond:'GLIDE',d:'Nobody has told it what it is called. Nobody is going to.'},
 {base:'LUCKNUT',id:'NUTSACKER',hp:56,atk:19,def:20,spd:11,work:{},h:1.8,temper:'fierce',bond:'GLOW',d:'Swings one nut at you and guards the other with its life. You would too.'},
 {base:'CODPIECE',id:'DUNKLUMP',hp:60,atk:21,def:18,spd:6,work:{},h:2,temper:'fierce',bond:'SWIM',d:'Once the terror of the sea. Then somebody measured it, and now everyone calls it stout.'}];
/* put them behind everything else and tie each to the one it grows from */
export function addGrown(SPECIES,EVO,list=OHIO_C){for(const g of list){const b=SPECIES.find(s=>s.id===g.base);if(!b||SPECIES.some(s=>s.id===g.id))continue;SPECIES.push(Object.assign({t:b.t.slice(),catch:.1,learn:b.learn.map(l=>l.slice()),pal:Object.assign({},b.pal)},g));EVO[g.base]=g.id}}
