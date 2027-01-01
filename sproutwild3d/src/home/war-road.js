/* What the war needs to know of the valley: its roads, and who of a land is small enough to carry a sofa. */
import {ROADS,regionAt} from '../core/height.js';import {WILDS} from '../core/data.js';
export {ROADS};
/* six kinds that walk on legs and are neither tiny nor huge */
const NO=['PYTHORN','BESSIE','BESSLING','WYRMLUME','DRIZZLET'],MORE=['PEBBLIT','CINDERCAP','FERNFANG','ZIPWIG','CLOVERIMP','CUYAPUP'];
export function WILDS_ON(G,x,z){const L=(WILDS[regionAt(x,z).id]||WILDS.MEADOW).t.map(e=>e[0]).filter(id=>{const s=G.DATA.sp(id);return s&&s.h>.55&&s.h<1.15&&!NO.includes(id)});for(const id of MORE)if(L.length<6&&!L.includes(id))L.push(id);return L.slice(0,7)}
