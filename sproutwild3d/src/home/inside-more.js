/* The rooms besides the cottage and the relay. inside.js makes them on its first frame and calls update(dt) every frame, also outside. */
import {createRoomKit} from './inside-kit.js';import {createBarn} from './inside-barn.js';import {createLoo} from './inside-loo.js';import {createLounge} from './inside-van.js';
export function createMore(G){const K=createRoomKit(G),L=[G.barn=createBarn(G,K),G.loo=createLoo(G,K),G.lounge=createLounge(G,K)];return{K,update(dt){K.update(dt);for(const o of L)if(o.update)o.update(dt)}}}
