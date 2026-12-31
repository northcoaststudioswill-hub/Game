/* THE PLACES (docs/WORLD.md): small spots in the empty stretches where one thing can be done. Each is one module, place-<id>.js:
     export const createHill=(G,W,K)=>({id,x,z,r,update(dt,d)})        d: metres from Will to x,z
   made while the land is made (so what it makes solid counts as a landmark), long before G.player, G.wild, G.sprouts, G.ui, G.interact and G.sky exist: touch those in update, in K.ready(...) or in an answer to something.
   update is not called on the title page or in the menu. Nothing about a place may break the game: a place that throws is reported once in the console and left out until the page is opened again.
   G.world.places  {list, get(id), been() -> [{id,x,z}] those he has been to, for a small dot on the map, stop() everything borrowed goes home, update(dt), hush() true while the big name of a land has to wait: a place may have hush(), when something is on just where two lands meet} */
import {createKit} from './places-kit.js';
import {createHill} from './place-hill.js';import {createShow} from './place-show.js';import {createPile} from './place-pile.js';import {createLight} from './place-light.js';import {createWheel} from './place-wheel.js';import {createLanes} from './place-lanes.js';
import {createShip} from './place-ship.js';import {createSalt} from './place-salt.js';
const ALL=[['hill',createHill],['show',createShow],['pile',createPile],['light',createLight],['wheel',createWheel],['lanes',createLanes],['ship',createShip],['salt',createSalt]];
import {createStack} from './place-stack.js';ALL.push(['stack',createStack]);
import {createShed} from './place-shed.js';ALL.push(['shed',createShed]);
export function createPlaces(G,W){const kit=createKit(G,W),list=[],bad=(id,e)=>console.error('place '+id,e);
 for(const[id,make]of ALL){const K=kit.of(id);try{const p=make(G,W,K);K.place=p;p.id=id;p.K=K;list.push(p)}catch(e){bad(id,e)}}
 const P={list,kit,get:id=>list.find(p=>p.id===id)||null,been:()=>list.filter(p=>kit.been(p.id)).map(p=>({id:p.id,x:p.x,z:p.z})),stop:why=>kit.stop(why||'stop'),hush:()=>list.some(p=>!p.broken&&p.hush&&p.hush()),
  update(dt){kit.draw(dt);if(!G.player||G.mode==='title'||G.mode==='menu')return;kit.begin(dt);const q=G.player.pos;for(const p of list){if(p.broken)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);try{p.K.tick(dt,d);p.update(dt,d)}catch(e){p.broken=true;p.K.stop('broken');bad(p.id,e)}}}};
 return P}
