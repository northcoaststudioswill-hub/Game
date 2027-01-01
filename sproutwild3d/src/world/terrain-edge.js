/* The edge of the map, where you could walk into nothing at 478 m: a broken row of boulders just inside it on the three land sides (the west is the sea). In pieces of about 150 m, each drawn only while you are near. */
import {noise,rng,Mark} from './terrain-parts.js';import {regionAt} from '../core/height.js';
/* [stone, its dark side, what lies on top] */
const C={WASTES:['#d8804a','#93392a','#eab07a'],GLOOM:['#75659f','#3c3160','#9a68b4'],PEAK:['#a8b4c8','#78859f','#f4f8ff'],SHORE:['#c8b490','#8c7a64','#8cc05c'],SQUIRE:['#a3a9b0','#6d747f','#5f9a50'],HOLLOW:['#8f8a72','#5c5b4c','#6fa04e'],MEADOW:['#aaa392','#7c7464','#84c050']};
export function createEdge(G,W,far){const r=rng(476),R=[];
 const piece=(at,from,to)=>{const M=Mark(G,W,'edge');let n=0;for(let s=from;s<to;s+=5.5+r()*4.5){const q=noise(s*.045+at(1)[0]*.013,at(1)[1]*.021+s*.01),u=r(),k=r(),h=r();if(q<.4)continue;/* a gap */const[x,z]=at(s,467.5+u*7),y=W.heightAt(x,z),c=C[regionAt(x,z).id]||C.MEADOW,big=1.7+q*2.6+k*1.3;
    M.boulder(x,z,big,{y:y-.4,sy:.85+h*.75,sx:.9+k*.4,c:c[0],c2:c[1],cap:y>78?'#f4f8ff':h<.7?c[2]:0,seed:s*1.7+at(1)[0]});n++;
    if(k>.45){const[a,b]=at(s+big*1.25,465.5+h*4);M.boulder(a,b,big*(.3+u*.25),{c:c[0],c2:c[1],sy:.9})}}
  if(n){M.done();far(M,{see:125,cast:45,sink:5});R.push(M)}};
 for(let a=-470;a<470;a+=157)piece((s,d=470)=>[d,s],a,a+157);for(const q of[-1,1])for(let a=-392;a<460;a+=142)piece((s,d=470)=>[s,q*d],a,a+142);
 return R}
