/* What the valley's people do at the Rocky River (docs/OHIO.md B5). Nobody says a word about any of it. The days are in life-days.js:
   every third day   DEREK fishes in the pool instead of the lake, seven to nine
   day 2, 6, 10 ...  RUBY, ten to noon, throws her red car into the pool. The fish with the hat throws it back. MAMA does not look up
   day 1, 5, 9 ...   MARCUS, two to four, measures it for a lazy river: pegs, a tape and a rubber ring
   day 3, 7, 11 ...  the GYM man, who has gone for a very long run, is asleep on the warm rock
   createRiver(G,{seen,near,set}) -> {toss(n) Ruby's game, a script for life-habits.js · update(dt) · lazy(day) · car} */
import {THREE,MAT,part,merge,box,cyl,cone} from '../core/kit.js';
/* once the favor has begun there is nothing left to measure (ask-lazy.js) */const begun=()=>{const G=typeof window!=='undefined'&&window.G,a=G&&G.save&&G.save.d&&G.save.d.asks;return!!(a&&(a.done&&a.done.lazy||a.on==='lazy'||a.s&&a.s.lazy))};
export const lazy=c=>c.day%4===1&&!begun(),pool=c=>c.day%4===2,nap=c=>c.day%4===3,angler=c=>c.day%3===0;
const DROP=[-85.6,-66.2],PEGS=[[-77.9,-62.6],[-77.2,-58],[-77.5,-53]],TUBE=[-76.6,-60.2];
export function createRiver(G,X){const W=G.world,R=Math.random,Y=(x,z)=>W.heightAt(x,z),v=new THREE.Vector3(),fl={t:1e9,T:1,a:new THREE.Vector3(),b:new THREE.Vector3(),h:1};let car=null,kit=null,tick=0;
 const snd=(n,p,o)=>{try{G.audio.play(n,Object.assign({pos:p},o))}catch(e){}},fx=(k,...a)=>G.fx[k]&&G.fx[k](...a);
 const model=()=>{const m=new THREE.Mesh(merge([part(box(.17,.11,.36),'#e8302c',{p:[0,.09,0]}),part(box(.145,.1,.18),'#bfe6ff',{p:[0,.18,-.02]}),part(box(.15,.03,.19),'#e8302c',{p:[0,.24,-.02]}),...[-1,1].flatMap(s=>[-.1,.12].map(z=>part(cyl(.05,.05,.04,8),'#2a2430',{p:[s*.085,.05,z],r:[0,0,Math.PI/2]})))]),MAT);m.castShadow=false;m.visible=false;m.name='red car';m.scale.setScalar(1.5);G.scene.add(m);return m};
 const send=(x0,y0,z0,x1,y1,z1,h,T)=>{car=car||model();fl.a.set(x0,y0,z0);fl.b.set(x1,y1,z1);fl.h=h;fl.T=T;fl.t=0;car.visible=true};
 const water=()=>{const w=W.waterAt(...DROP);return w===null?Y(...DROP):w};
 function*toss(n){const set=(a,i)=>X.set(n,a,i),hand=()=>{const a=n.yaw;return[n.pos.x+Math.sin(a)*.25,n.pos.y+.75,n.pos.z+Math.cos(a)*.25]};
  try{for(;;){set('','toycar');n.face=Math.atan2(DROP[0]-n.pos.x,DROP[1]-n.pos.z);yield 1+R()*1.6;
   n._m&&n._m.play('throw');yield .34;n.L.item=null;send(...hand(),DROP[0],water(),DROP[1],2.3,1.05);yield 1.05;
   v.set(DROP[0],water()+.1,DROP[1]);fx('burst','water',v,{n:12,size:.7});fx('ring',v,{color:'#e4f8ff',r:1.4,t:.8});snd('splash',v,{vol:.35,rate:1.6});n._m&&n._m.play('cheer');yield 2+R()*1.8;
   /* and back it comes. If no fish is free this minute she waits, and so does the car */
   const K=W.rocky;for(let i=0;i<30&&!(K&&K.fetch&&K.fetch(DROP[0]-1,DROP[1],DROP[0]+1.3,DROP[1]+.5));i++)yield .6;yield .42;const h=hand();v.set(DROP[0],water()+1.7,DROP[1]);send(v.x,v.y,v.z,h[0],h[1]-.1,h[2],1,.85);snd('plink',v,{vol:.5});yield .85;
   set('','toycar');snd('bounce',n.pos,{vol:.3,rate:1.4});n._m&&n._m.play('cheer');yield 1.6;if(R()<.5&&n._m){n._m.play('point');yield 1.8}yield 2.5+R()*4}}finally{if(car)car.visible=false;fl.t=1e9}}
 /* ---- what Marcus brought ---- */
 function lay(){const L=[],col=['#ff8a2a','#ff5a78','#ff8a2a'],top=[];PEGS.forEach(([x,z],i)=>{const y=Y(x,z);L.push(part(cyl(.035,.05,.95,6),'#e8d0a0',{p:[x,y+.4,z],r:[.04*(i-1),0,.05]}),part(box(.02,.12,.34),col[i],{p:[x+.02,y+.78,z+.17]}));top.push([x,y+.6,z])});
  /* the tape: it hangs through, in three pieces between two pegs */for(let i=0;i<2;i++){const a=top[i],b=top[i+1];for(let k=0;k<4;k++){const P=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*.17,a[2]+(b[2]-a[2])*u],p=P(k/4),q=P((k+1)/4),dy=q[1]-p[1],dz=q[2]-p[2],dx=q[0]-p[0],l=Math.hypot(dx,dy,dz);L.push(part(box(.02,.075,l),k%2?'#ffe04a':'#f4c81e',{p:[(p[0]+q[0])/2+.05,(p[1]+q[1])/2,(p[2]+q[2])/2],r:[-Math.asin(dy/l)*Math.sign(dz||1)*-1,Math.atan2(dx,dz),0]}))}}
  /* the ring. Pink, with a duck's neck */const[x,z]=TUBE,y=Y(x,z);for(let i=0;i<10;i++){const a=(i+.5)/10*Math.PI*2,g=new THREE.TorusGeometry(.55,.2,7,2,Math.PI/5);L.push(part(g,i%2?'#fff4e8':'#ff7fae',{p:[x,y+.2,z],r:[-Math.PI/2+.1,0,a],s:[1,1,1]}))}
  L.push(part(cyl(.09,.13,.5,7),'#ffd23e',{p:[x-.52,y+.55,z],r:[0,0,.12]}),part(new THREE.IcosahedronGeometry(.17,1),'#ffd23e',{p:[x-.55,y+.86,z]}),part(cone(.075,.2,6),'#ff8a2a',{p:[x-.75,y+.84,z],r:[0,0,Math.PI/2]}));
  kit=new THREE.Mesh(merge(L),MAT);kit.name='lazy river';kit.castShadow=true;kit.receiveShadow=true;kit.visible=false;G.scene.add(kit)}
 let out=false;return{toss,lazy,get car(){return car},get kit(){return kit},reset(){out=null;if(car)car.visible=false;fl.t=1e9},
  update(dt,c){if(fl.t<fl.T&&car){fl.t+=dt;const u=Math.min(1,fl.t/fl.T);car.position.lerpVectors(fl.a,fl.b,u);car.position.y+=Math.sin(u*Math.PI)*fl.h;car.rotation.set(fl.t*9,fl.t*4,0);if(u>=1){car.visible=false;fl.t=1e9}}
   if((tick-=dt)>0||!c)return;tick=.5;const h=G.sky.hour,P=G.camera.position,d=Math.hypot(P.x+77,P.z+58),want=lazy(c)&&h>=13.8&&h<16.5&&!(G.sky.wet>.35);
   if(want!==out&&(out===null||d>70||!X.seen(-77.4,-58,3,95)))out=want;const show=!!out&&d<85;if(show&&!kit)lay();if(kit)kit.visible=show}}}
