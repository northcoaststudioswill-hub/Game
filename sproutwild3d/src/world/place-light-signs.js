/* Boards at four forks (docs/WORLD.md E.3): which way is what. Two words a board. One of them points at the ground. */
import {THREE,part,box,cyl,cone} from '../core/kit.js';import {blend} from './terrain-parts.js';import {noise} from '../core/height.js';import {letters} from '../home/life-things-models.js';
const INK='#3a2c3c',PI=Math.PI;
/* the third stands across the road from where the plan put it: there a big mushroom hides it.
   x, z, the boards from the top down: [words, x and z of where it points, null is down] */
const FORKS=[[-10.6,80,[['SUNKEEP',0,30],['LANTERN TOWN',-60,92]]],[0,119.6,[['CROOKED HOLLOW',70,118],["SQUIRE'S WOODS",-4,175]]],[208,143.5,[['EMBER WASTES',250,70],['MEADOW',130,140],['HERE',null]]],[42.2,-56.8,[['EMBER WASTES',90,-40],['SUNKEEP',0,-60]]]];
export function createSigns(G,W,K){const C=new THREE.Color(),wood=(a,b)=>(x,y,z)=>blend(a,b,noise(x*2+z,y*9+3));
 FORKS.forEach(([x,z,L],f)=>{const M=K.mark('fork'+f),y=K.H(x,z),keep=(p,m)=>{p.applyMatrix4(m);const a=p.attributes.color;let i=0;M.rock(p,()=>C.setRGB(a.getX(i),a.getY(i),a.getZ(i++)))},lean=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.03*(f%2?1:-1),f,.035)).setPosition(x,y,z),H=1.95+L.length*.7;
  keep(part(cyl(.1,.15,H+.5,7,3),wood('#5a3a26','#8a5a34')),lean.clone().multiply(new THREE.Matrix4().makeTranslation(0,(H-.5)/2,0)));keep(part(cone(.2,.22,7),'#6a8c4a'),lean.clone().multiply(new THREE.Matrix4().makeTranslation(0,H+.08,0)));
  L.forEach(([s,tx,tz],i)=>{const down=tx===null,w=down?1.15:s.length*.235+.6,h=down?.52:.62,q=new THREE.Shape([[-.28,-h/2],[w-.28,-h/2],[w+.02,0],[w-.28,h/2],[-.28,h/2],[-.18,0]].map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(q,{depth:.1,bevelEnabled:false}),yaw=down?-2.1:Math.atan2(tx-x,tz-z)-PI/2,m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,yaw,down?-PI/2+.06:[.05,-.045,.03][i],'YXZ')).setPosition(x,y+H-.4-i*.72,z);
   if(down)m.setPosition(x+Math.sin(yaw)*.14,y+H-.4-i*.72,z+Math.cos(yaw)*.14);g.translate(0,0,-.05);const cs=[['#d9a860','#f0cf90'],['#c89450','#dcb274'],['#e8c890','#f6e2b8']][i%3];
   keep(part(g,wood(...cs)),m);const T=letters(s,down?.32:.39,{seed:f*3+i+2,fit:down?w-.42:w-.58,w:.17});
   if(down){/* the words stay upright on a board that hangs */for(const b of[0,PI])keep(part(T.clone(),INK,{p:[(w-.3)/2-.02,0,b?-.056:.056],r:[0,b,0]}),m)}else for(const b of[0,PI])keep(part(T.clone(),INK,{p:[(w-.08)/2,0,b?-.056:.056],r:[0,b,0]}),m);
   /* two nails */for(const b of[-.056,.056])keep(part(box(.05,.05,.02),'#5b5668',{p:[0,.0,b]}),m)});
  for(const[a,d,r]of[[f+.4,.34,.24],[f+2.6,.36,.17],[f+4.4,.42,.2]])M.boulder(x+Math.cos(a)*d,z+Math.sin(a)*d,r,{solid:false,force:true,seed:f*5+a});M.done();for(const m of M.meshes)m.material=K.thin(m.material);K.solid({x,z,r:.24});K.clear([[x,z,1.6]]);K.far(M,{see:95,cast:40,sink:3})});}
