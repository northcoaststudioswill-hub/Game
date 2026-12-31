/* What every kind of buddy is good for at Sunkeep: numbers and one short line. No species file is touched; the 24 kinds whose `work` is empty get theirs here, by type.
   workOf(id) -> {KINDLING:1..3, ...}    skillAt(id,building) -> 0..3 (0: it can do it, badly)    talentOf(id) -> its BOND ability    what(id) -> 'Digs up ore. Good at the kiln.' */
import {sp} from './data.js';
const TYPE=['KINDLING','QUARRY','WATERING','CHARGE','PLANTING','FORTUNE'];
const LEVEL={LUCKNUT:1,CODPIECE:1,TOADHOLE:1,PECKLET:1,DANGIT:1,NICKELKID:1,BLIMPLE:1,RETCHLING:1,HONKOLITH:3,NEIGHSAYER:3}; /* everybody else of the 24: 2 */
/* who may do what. The first is what the building is for */
export const NEEDS={plot:['PLANTING','WATERING','CHARGE'],kiln:['KINDLING','CHARGE'],quarry:['QUARRY','CHARGE'],sawmill:['PLANTING','CHARGE']};
export const ABLE=['SMASH','DIG','SWIM','CLIMB','GLIDE','DASH','GLOW'];
const made={};
export function workOf(id){if(made[id])return made[id];const s=sp(id);if(!s)return{};let w=s.work;if(!w||!Object.keys(w).length){w={};for(const t of s.t)w[TYPE[t]]=LEVEL[id]||2}return made[id]=w}
export const skillAt=(id,k)=>{const w=workOf(id);let b=0;for(const s of NEEDS[k]||[])b=Math.max(b,w[s]||0);return b};
/* which of them it does it with, for how it looks: 'KINDLING' ... or '' if it has no idea */
export const wayAt=(id,k)=>{const w=workOf(id);let b=0,g='';for(const s of NEEDS[k]||[])if((w[s]||0)>b){b=w[s];g=s}return g};
export const talentOf=id=>{const s=sp(id);return s&&ABLE.includes(s.bond)?s.bond:'DASH'};
/* ours */
const DOES={SMASH:'Knocks logs and rocks apart.',DIG:'Digs up ore.',SWIM:'Shakes the river out over the beds.',CLIMB:'Shakes berries out of trees, then falls out.',GLIDE:'Flies out for fiber.',DASH:'Runs ahead of your parties.',GLOW:'Sits up with the new sprouts.'};
const PLACE={KINDLING:'the kiln',QUARRY:'the quarry',PLANTING:'planting and sawing',WATERING:'watering',CHARGE:'anything that turns',FORTUNE:'finding one more'},HOW=['','Good at ','Very good at ','Nobody better at '];
export function what(id){const w=workOf(id),L=Object.keys(PLACE).filter(k=>w[k]).sort((a,b)=>w[b]-w[a]);if(!L.length)return DOES[talentOf(id)];const top=w[L[0]],same=L.filter(k=>w[k]===top).slice(0,2);return DOES[talentOf(id)]+' '+HOW[Math.min(3,top)]+same.map(k=>PLACE[k]).join(' and ')+'.'}
