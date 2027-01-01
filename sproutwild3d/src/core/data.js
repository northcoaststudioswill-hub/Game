export * from './species.js';
import {SPECIES,EVO} from './species.js';import {GROWN,LINKS} from './species-grown.js';
for(const g of GROWN){const b=SPECIES.find(s=>s.id===g.base);SPECIES.push(Object.assign({t:b.t.slice(),catch:.1,learn:b.learn.map(l=>l.slice()),pal:Object.assign({},b.pal)},g));EVO[g.base]=g.id}
Object.assign(EVO,LINKS);
import {OHIO_B,MOVES_B} from './species-ohio-b.js';import {MOVES as MVB} from './species.js';SPECIES.push(...OHIO_B);Object.assign(MVB,MOVES_B);
import {OHIO_A,MOVES_OHIO_A} from './species-ohio-a.js';import {MOVES as MVA} from './species.js';SPECIES.push(...OHIO_A);Object.assign(MVA,MOVES_OHIO_A); /* Northeast Ohio, always at the end: the guide numbers them by place */
import {addGrown} from './species-ohio-c.js';addGrown(SPECIES,EVO); /* and their grown forms */
import {OHIO_D,OHIO_D_GROWN,MOVES_OHIO_D} from './species-ohio-d.js';import {MOVES as MVD} from './species.js';SPECIES.push(...OHIO_D);for(const g of OHIO_D_GROWN){const b=SPECIES.find(s=>s.id===g.base);SPECIES.push(Object.assign({t:b.t.slice(),catch:.1,learn:b.learn.map(l=>l.slice()),pal:Object.assign({},b.pal)},g));EVO[g.base]=g.id}Object.assign(MVD,MOVES_OHIO_D); /* Ohio d */
import {OHIO_E,MOVES_OHIO_E} from './species-ohio-e.js';import {MOVES as MVE} from './species.js';SPECIES.push(...OHIO_E);Object.assign(MVE,MOVES_OHIO_E);
import {OHIO_F,MOVES_OHIO_F} from './species-ohio-f.js';import {MOVES as MVF} from './species.js';SPECIES.push(...OHIO_F);Object.assign(MVF,MOVES_OHIO_F);
import {OHIO_G,MOVES_OHIO_G} from './species-ohio-g.js';import {MOVES as MVG} from './species.js';SPECIES.push(...OHIO_G);Object.assign(MVG,MOVES_OHIO_G);
import {OHIO_H,MOVES_OHIO_H} from './species-ohio-h.js';import {MOVES as MVH} from './species.js';SPECIES.push(...OHIO_H);Object.assign(MVH,MOVES_OHIO_H);
import {OHIO_I,OHIO_I_GROWN,MOVES_OHIO_I} from './species-ohio-i.js';import {MOVES as MVI} from './species.js';SPECIES.push(...OHIO_I);for(const g of OHIO_I_GROWN){const b=SPECIES.find(s=>s.id===g.base);SPECIES.push(Object.assign({t:b.t.slice(),catch:.1,learn:b.learn.map(l=>l.slice()),pal:Object.assign({},b.pal)},g))}Object.assign(MVI,MOVES_OHIO_I);
/* and what the last of the small ones grow into: every family has its link */
import {LINK_F} from './species-ohio-f.js';import {LINK_H} from './species-ohio-h.js';import {LINK_I} from './species-ohio-i.js';Object.assign(EVO,LINK_F,LINK_H,LINK_I);
/* the six sprout kinds are also the six types */
export const TYPES=[{n:'EMBER',c:'#f07830',d:'#983818',l:'#f8c070',tip:'Burns brambles. Hits hardest.'},{n:'PEB',c:'#98a0b0',d:'#4c5466',l:'#dce2ea',tip:'Breaks rock. Carries double.'},{n:'DEW',c:'#48a0f0',d:'#2050a8',l:'#b0e0f8',tip:'Floats. Waters the garden.'},
 {n:'ZIP',c:'#f0d020',d:'#806008',l:'#fff8a0',tip:'Fastest thrower and runner.'},{n:'LEAF',c:'#58c048',d:'#286028',l:'#b0f090',tip:'Clears thorns. Best gardener.'},{n:'LUCKY',c:'#f078c0',d:'#902868',l:'#ffc8e8',tip:'Finds extra of everything.'}];
export const BEATS={0:[4,3],1:[3,0],2:[0,1],3:[2,4],4:[2,1],5:[]}; /* key is strong against the listed */
export const effect=(moveType,targetTypes)=>{if(moveType<0)return 1;let m=1;for(const t of targetTypes){if(BEATS[moveType].includes(t))m*=1.6;else if(BEATS[t]&&BEATS[t].includes(moveType))m*=.65}return m};
export const statsOf=(s,lv)=>({hp:s.hp+4*(lv-1),atk:s.atk+2*(lv-1),def:s.def+2*(lv-1),spd:s.spd+(lv-1)});
export const xpFor=lv=>12+lv*lv*2;
/* who lives where: [species, weight, from] and level range. from: a kind that is only out once your best buddy is within one level of it, and never below it.
   lone: they live there too, but never come to a gathering (as tall as a door, or only out at night).
   RIVER is the Rocky River, which runs through the other lands: riverside() in height.js says where. Hours are in play/wild-sense.js */
export const WILDS={MEADOW:{lv:[2,5],n:14,t:[['CINDERCAP',3],['PEBBLIT',3],['FERNFANG',3],['DRIZZLET',2],['ZIPWIG',2],['PECKLET',3],['LUCKNUT',2]]},SQUIRE:{lv:[5,8],n:11,t:[['LANTERNWISP',2],['FERNFANG',3],['PEBBLIT',2],['DRIZZLET',2],['CLOVERIMP',2],['LUCKNUT',2],['RETCHLING',3]]},
 HOLLOW:{lv:[7,11],n:11,t:[['MELONKIN',4],['FERNFANG',2],['MAGMOSS',1],['CLOVERIMP',2],['OHFER',3],['OOMPAPAW',2]]},WASTES:{lv:[9,14],n:12,t:[['CINDERCAP',3],['MAGMOSS',2],['PEBBLIT',2],['BOULDERHOUND',2],['ZIPWIG',2],['TOADHOLE',3],['DANGIT',2]],lone:[['HONKOLITH',1]]},
 SHORE:{lv:[8,13],n:12,t:[['DRIZZLET',3],['TIDEBUD',3],['FERNFANG',1],['CLOVERIMP',2],['FLAMINGONE',2],['BLIMPLE',1]],lone:[['HAGWASH',3]]},
 GLOOM:{lv:[14,18],n:11,t:[['MAGMOSS',2],['TIDEBUD',2],['VOLTHARE',3],['LANTERNWISP',2]],lone:[['NEIGHSAYER',3],['SOURPUFF',3]]},PEAK:{lv:[17,22],n:11,t:[['VOLTHARE',3],['BOULDERHOUND',2],['ZIPWIG',2],['NICKELKID',3],['BLIMPLE',2]]},
 RIVER:{lv:[4,9],n:9,t:[['CODPIECE',3],['RIVETROUT',2,6],['DANGIT',2],['DRIZZLET',2]],lone:[['HONKOLITH',1,8]]}};
/* the old table of the banks. Everything in it lives in WILDS.RIVER now; the name stays for whoever still asks */
export const BANKS={n:'the Rocky River',most:3,t:[],at:[]};
/* everyone who lives in one land, loners too */
export const livesIn=id=>WILDS[id]?WILDS[id].t.concat(WILDS[id].lone||[]):[];
/* the four GUARDIANS OF THE LIGHT. Each keeps a Sigil. x,z is the middle of its arena, r the arena radius */
export const GUARDIANS=[{sp:'STONESQUIRE',region:'SQUIRE',lv:8,x:25,z:330,r:26,sigil:'STONE SIGIL',c:'#c8ccd4'},{sp:'PYTHORN',region:'HOLLOW',lv:12,x:205,z:165,r:20,sigil:'ROOT SIGIL',c:'#c89058'},
 {sp:'BLOOMBOAR',region:'WASTES',lv:15,x:345,z:-95,r:22,sigil:'VERDANT SIGIL',c:'#7ec850'},{sp:'AURICORN',region:'GLOOM',lv:19,x:195,z:-300,r:24,sigil:'GOLD SIGIL',c:'#f8e060'}];
export const BOTTIE={x:-55,z:-350,r:22,lv:24};
/* Lantern posts: light one to rest and fast travel */
export const POSTS=[['BASE',0,-22],['MEADOW',-6,62],['TOWN',-172,92],['SQUIRE',12,238],['HOLLOW',178,132],['WASTES',300,-40],['SHORE',-318,-28],['GLOOM',215,-250],['PEAK',-20,-300]].map(([id,x,z])=>({id,x,z}));
export const SPOTS={lantern:[0,-52],spawn:[0,-30],soil:[-16,-38],erin:[9,-34],marcus:[14,-50],louie:[4,-28],elder:[-188,78],pip:[-178,90],ranger:[-200,96],kiss:[10,215],derek:[262,62],mama:[-330,-15],bibi:[178,-262]};
export const RES=['wood','stone','berry','fiber','ore','ingot','petal','heart'];
export const BUILDS=[{k:'cottage',n:'COTTAGE',cost:{wood:8},max:1,d:'A roof for your buddies. Sleep here to skip the night.'},{k:'plot',n:'CROP PLOT',cost:{wood:4,stone:2},max:6,own:[4,2],yields:'berry',d:'Grows berries. LEAF and DEW buddies are best at it.'},
 {k:'kiln',n:'KILN',cost:{stone:8,wood:4},max:2,own:[0],yields:'ingot',d:'Turns ore into ingots. EMBER buddies are best at it.'},{k:'quarry',n:'QUARRY PIT',cost:{wood:8},max:2,own:[1],yields:'stone',d:'Digs stone. PEB buddies are best at it.'},
 {k:'barn',n:'BUDDY BARN',cost:{stone:8,wood:6},max:1,d:'Buddies who live at home learn twice as fast.'},{k:'bench',n:'TINKER BENCH',cost:{wood:10,ingot:1},max:1,d:'Brew tonics and make light bombs and charms.'},{k:'sawmill',n:'SAWMILL',cost:{wood:10,stone:4},max:2,own:[4],yields:'wood',d:'Mills wood from the grove. LEAF buddies are best at it.'},
 {k:'pen',n:'SPROUT PEN',cost:{wood:12,ingot:2},max:4,d:'Four more sprouts in your squad.'},{k:'statue',n:'LANTERN STATUE',cost:{stone:8,ingot:2},max:1,d:'Gratitude hearts drop more often.'}];
export const RECIPES=[{k:'tonic',n:'TONIC',cost:{berry:3},d:'Heals you and your buddy.'},{k:'bait',n:'BERRY BAIT',cost:{berry:2},d:'Wild buddies wander over to eat.'},{k:'bomb',n:'LIGHT BOMB',cost:{fiber:2,ore:1},d:'A burst of light. Breaks a dark shield faster.'},{k:'cloak',n:'REED CLOAK',cost:{fiber:8},d:'You are harder to see. Lasts for good.',once:1}];
