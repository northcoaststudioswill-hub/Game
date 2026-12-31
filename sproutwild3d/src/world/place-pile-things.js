/* What lies on the free pile (place-pile.js): the shapes, the painted cloth, the television's picture and the wardrobe's looking glass.
   Everything is made in the pile's own frame: +x along the road (north), +z towards the road, y 0 the ground in the middle.
   still(gy)     -> geometry of all that never moves        soft(gy) -> {g, base, ranges} the bed, its loose leg and the television, in one mesh with one painted cloth
   screen()      -> {mesh,u}    u.uM 0 off, 1 six stripes, 2 snow; u.uOn seconds since it was kicked        glass(w,h) -> {mesh,u,draw(...)}  a real mirror: who stands near it is in it */
import {THREE,part,merge,box,cyl,cone,ball,cap,tor,toon} from '../core/kit.js';import {TYPES} from '../core/data.js';import {shade,blend,noise} from './terrain-parts.js';import {letters} from '../home/life-things-models.js';
const {sin,cos,abs,max,min,hypot,PI}=Math,TAU=PI*2;
export const BED={x:-2.1,z:.25,w:3.4,d:2.35,top:1.36,frame:.36},SOFA={x:4.1,z:1.05,yaw:-1.88,w:2.5,h:.56},TV={x:1.35,z:-1.35,yaw:.86},WARD={x:-5.95,z:-.35,yaw:.78,w:1.5,h:2.75,d:.72,gw:.96,gh:2},SIGN={x:7,z:1.9,yaw:.62},POT={x:.55,z:3.05,yaw:.35},LAMP={x:5.35,z:-.75},BOX=[[3.1,-2.35,.85,.62,.3],[2.2,-2.75,.62,.5,-.25]],RUG={x:-2.4,z:-2.05};
/* ---- shapes ---- */
/* a box with round edges and true normals. seg: how many cuts along the flat middle of each side */
export function puff(w,h,d,r,seg=null,skip=''){const P=[],N=[],hw=w/2,hh=h/2,hd=d/2,[sx,sy,sz]=seg||[1,1,1],ax=(H,n)=>{const a=seg?[-H,-H+r*.42]:[-H],m=H-r;for(let i=0;i<=n;i++)a.push(-m+2*m*i/n);if(seg)a.push(H-r*.42);a.push(H);return a},X=ax(hw,sx),Y=ax(hh,sy),Z=ax(hd,sz),cl=(v,m)=>max(-m,min(m,v));
 const put=(x,y,z)=>{const ix=cl(x,hw-r),iy=cl(y,hh-r),iz=cl(z,hd-r);let a=x-ix,b=y-iy,c=z-iz;const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;P.push(ix+a*r,iy+b*r,iz+c*r);N.push(a,b,c)},face=(U,V,f)=>{for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){const q=[[U[i],V[j]],[U[i+1],V[j]],[U[i+1],V[j+1]],[U[i],V[j+1]]];for(const k of[0,1,2,0,2,3])put(...f(...q[k]))}};
 face(X,Y,(a,b)=>[a,b,hd]);face(X,Y,(a,b)=>[-a,b,-hd]);face(Z,Y,(a,b)=>[hw,b,-a]);face(Z,Y,(a,b)=>[-hw,b,a]);face(X,Z,(a,b)=>[a,hh,-b]);if(!skip.includes('b'))face(X,Z,(a,b)=>[a,-hh,b]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
const slab=(pts,t)=>{const s=new THREE.Shape();pts(s);const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.035,bevelThickness:.03,bevelSegments:1,curveSegments:5});g.translate(0,0,-t/2);return g};
/* parts put together in a thing's own frame, then stood where it belongs */
class Kit{constructor(){this.L=[]}add(g,c,o){this.L.push(part(g,c,o));return this}at(x,y,z,yaw=0,tilt=0){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,yaw,tilt)).setPosition(x,y,z);for(const g of this.L)g.applyMatrix4(m);return this.L}}
const wood=(a,b,f=9)=>(x,y,z)=>blend(a,b,noise(x*2.1+z*1.7,y*f+3)),cloth=(c,k=.12,s=2.2)=>(x,y,z,nx,ny)=>shade(c,1-k*.5+k*noise(x*s+1,z*s+y*s)+(ny>.6?.06:0));
/* ================= all that never moves ================= */
export function still(gy){const out=[],put=L=>out.push(...L);
 /* the sofa. It has been sat on by everybody. One cushion has given up, and a spring is out */
 {const k=new Kit(),c='#d86a3a',c2='#e88a50',{w,h}=SOFA,D=1.05;k.add(puff(w,.4,D,.1),cloth('#b8532c'),{p:[0,.3,0]});
  k.add(puff(w/2-.22,.24,D-.18,.09,null,'b'),cloth(c2),{p:[-w/4+.08,h-.09,.05],r:[0,0,.02]});k.add(puff(w/2-.22,.24,D-.18,.09,null,'b'),cloth(c2),{p:[w/4-.08,h-.09,.07],r:[-.03,0,-.03]});
  k.add(puff(w-.1,.82,.32,.13),cloth(c),{p:[0,.86,-D/2+.06],r:[-.2,0,0]});for(const s of[-1,1]){k.add(puff(w/2-.3,.56,.26,.12),cloth(c2,.14),{p:[s*(w/4-.08),.9,-D/2+.27],r:[-.24,0,s*.02]});k.add(puff(.34,.66,D+.04,.15),cloth(c),{p:[s*(w/2+.02),.46,.02]});k.add(ball(.052,0),'#8c3a20',{p:[s*(w/2+.02),.62,D/2+.03]});for(const z of[-.36,.36])k.add(cyl(.05,.035,.16,6),'#4a2c1c',{p:[s*(w/2-.12),.05,z]})}
  /* patches: one is a different sofa */
  k.add(puff(.4,.34,.05,.02),'#58b0a4',{p:[.62,1.0,-D/2+.385],r:[-.24,0,.15]});k.add(puff(.3,.05,.34,.02),'#f4d060',{p:[-.78,h+.035,.2],r:[0,.3,.02]});k.add(puff(.36,.3,.05,.02),'#58b0a4',{p:[-.35,.95,-D/2-.16],r:[-.2,0,-.12]});k.add(puff(.24,.26,.05,.02),'#f4d060',{p:[.5,.75,-D/2-.12],r:[-.2,0,.2]});
  for(let i=0;i<5;i++)k.add(tor(.055-.004*i,.012,8),'#c8d0d8',{p:[1.02,h+.07+i*.045,.36],r:[PI/2-.15,0,.1*i]});
  put(k.at(SOFA.x,gy(SOFA.x,SOFA.z),SOFA.z,SOFA.yaw))}
 /* the wardrobe: one door is a looking glass, the other one has let go of a sleeve. It stands on a book */
 {const k=new Kit(),{w,h,d,gw,gh}=WARD,a='#7c4628',b='#a5653a',e='#5a3018';k.add(box(w,h-.2,d),wood(a,b),{p:[0,h/2,0]});k.add(puff(w+.2,.17,d+.16,.05),wood('#8a5230','#b87848'),{p:[0,h-.02,.02]});k.add(puff(w+.12,.18,d+.1,.05),wood(e,a),{p:[0,.17,.01]});
  k.add(slab(s=>{s.moveTo(-.6,0);s.lineTo(.6,0);s.quadraticCurveTo(.56,.12,.34,.14);s.quadraticCurveTo(.18,.38,0,.38);s.quadraticCurveTo(-.18,.38,-.34,.14);s.quadraticCurveTo(-.56,.12,-.6,0)},.1),wood('#8a5230','#c08050'),{p:[0,h+.05,d/2-.05]});k.add(ball(.07,1),'#f0c868',{p:[0,h+.22,d/2+.04]});
  /* the frame round the glass, and the narrow door beside it */
  const X=-w/2+.12+gw/2,Y=.32+gh/2;for(const s of[-1,1]){k.add(box(.1,gh+.16,.08),wood('#b87848','#d89a60'),{p:[X+s*(gw/2+.03),Y,d/2+.03]});k.add(box(gw+.14,.1,.08),wood('#b87848','#d89a60'),{p:[X,Y+s*(gh/2+.03),d/2+.03]})}
  k.add(box(w-gw-.34,gh+.1,.05),wood('#94582f','#b87444'),{p:[w/2-(w-gw-.34)/2-.05,Y,d/2+.02]});k.add(ball(.045,1),'#f0c868',{p:[X+gw/2+.17,Y-.05,d/2+.09]});
  k.add(puff(.13,.62,.06,.025),cloth('#e86a9a'),{p:[w/2-.05,1.02,d/2+.07],r:[.04,0,.1]});k.add(puff(.15,.1,.08,.03),'#fff4e0',{p:[w/2-.02,.72,d/2+.075],r:[0,0,.1]});
  for(const s of[-1,1])for(const q of[-1,1])if(s<0||q<0)k.add(cyl(.07,.045,.2,6),e,{p:[s*(w/2-.1),.04,q*(d/2-.09)]});k.add(box(.3,.09,.24),(x,y)=>abs(y)<.026?'#fff4dc':'#3f78b0',{p:[w/2-.12,.05,d/2-.1],r:[0,.3,0]});k.add(box(.25,.05,.2),(x,y)=>abs(y)<.012?'#fff4dc':'#d04848',{p:[w/2-.12,.115,d/2-.1],r:[0,-.2,0]});
  /* on top: a suitcase and a stuffed fish nobody wanted */
  k.add(puff(.82,.26,.5,.06),(x,y)=>abs(abs(x)-.22)<.05?'#5a3018':'#c89a58',{p:[-.22,h+.2,-.08],r:[0,.12,0]});
  put(k.at(WARD.x,gy(WARD.x,WARD.z),WARD.z,WARD.yaw,.015))}
 /* the sign: the lid of a box on a broom */
 {const k=new Kit(),cb=wood('#c89a62','#dcb47c',3);k.add(cyl(.035,.035,1.9,6),'#e8c478',{p:[0,.8,-.05],r:[0,0,.03]});k.add(puff(1.5,1.04,.05,.02),cb,{p:[0,1.485,0],r:[-.06,0,-.05]});k.add(box(1.36,.03,.06),'#b08450',{p:[.01,1.36,.005],r:[-.06,0,-.05]});
  k.add(letters('FREE',.5,{seed:4,fit:1.2,w:.24}),'#d8323c',{p:[.01,1.66,.05],r:[-.06,0,-.05]});k.add(letters('NOT STAINED.',.145,{seed:7,fit:1.2,w:.14}),'#3a2c3c',{p:[0,1.268,.066],r:[-.06,0,-.035]});k.add(letters('PATTERNED.',.145,{seed:9,fit:1.05,w:.14}),'#3a2c3c',{p:[-.02,1.085,.077],r:[-.06,0,-.055]});
  for(let i=0;i<9;i++)k.add(cone(.035,.3,4),i%2?'#d8a848':'#f0c868',{p:[-.12+i*.03,1.98+.03*sin(i*2),-.05],r:[PI,0,(i-4)*.07]});put(k.at(SIGN.x,gy(SIGN.x,SIGN.z),SIGN.z,SIGN.yaw))}
 /* the good toilet. Somebody has a geranium in it, and it is doing well */
 {const k=new Kit(),c=(x,y,z,nx,ny)=>shade('#f2a8a4',.93+.1*max(0,ny)+.04*noise(x*3,y*3)),lat=(pts,n=12)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);k.add(lat([[.2,0],[.17,.08],[.15,.2],[.24,.34],[.29,.42],[.29,.46],[.21,.46],[.17,.36],[.01,.34]]),c,{s:[1,1,1.18]});k.add(tor(.25,.045,12),'#ffd9d2',{p:[0,.48,0],r:[PI/2,0,0],s:[1,1.18,1]});k.add(puff(.6,.5,.24,.06),c,{p:[0,.66,-.42]});k.add(puff(.66,.08,.3,.03),'#ffc4bc',{p:[0,.94,-.42]});k.add(cyl(.025,.025,.14,5),'#e8e8f0',{p:[-.2,.8,-.27],r:[0,0,1.4]});
  k.add(puff(.5,.56,.07,.03),'#ffc4bc',{p:[0,.76,-.26],r:[-.18,0,0]});k.add(cyl(.19,.19,.05,9),'#5a3c28',{p:[0,.45,0]});
  for(let i=0;i<9;i++){const a=i*2.4,r=.08+.02*i;k.add(ball(.095,0),i%2?'#4f9a48':'#6cb852',{p:[cos(a)*r,.53+.018*i%.09,sin(a)*r],s:[1,.45,1],r:[sin(a)*.6,a,0]})}for(const[x,z,h,q]of[[0,.02,.34,1],[.13,-.05,.25,0],[-.12,.06,.22,1],[.03,.15,.18,0]]){k.add(cyl(.014,.014,h,4),'#4f9a48',{p:[x,.5+h/2,z]});k.add(ball(.1,1),(px,py,pz)=>noise(px*22,py*22+pz*15)>.5?'#e83a48':'#ff6a68',{p:[x,.5+h,z],s:[1,.75,1]})}
  put(k.at(POT.x,gy(POT.x,POT.z),POT.z,POT.yaw,.02))}
 /* a floor lamp without a lamp, its shade on crooked */
 {const k=new Kit();k.add(cyl(.2,.24,.07,10),'#c89a48',{p:[0,.03,0]});k.add(cyl(.042,.042,1.7,6),'#d8ac58',{p:[.05,.88,0],r:[0,0,-.06]});k.add(cyl(.17,.36,.42,12),(x,y)=>y<-.15||y>.16?'#c8587c':'#f4a0b4',{p:[.14,1.74,.02],r:[.12,0,-.34]});for(let i=0;i<12;i++){const a=i/12*TAU;k.add(cone(.02,.09,4),'#c8587c',{p:[.07+cos(a)*.34,1.5+cos(a)*-.12,.045+sin(a)*.34],r:[PI,0,0]})}put(k.at(LAMP.x,gy(LAMP.x,LAMP.z),LAMP.z,.4))}
 /* boxes of things you might still need */
 for(const[x,z,w,h,yaw]of BOX){const k=new Kit(),c=wood('#c0905a','#d4a870',3),d=w*.8;for(const s of[-1,1]){k.add(box(w,h,.03),c,{p:[0,h/2,s*d/2]});k.add(box(.03,h,d),c,{p:[s*w/2,h/2,0]});k.add(box(w,.025,d*.42),c,{p:[0,h-.05,s*d*.68],r:[s*.55,0,0]})}k.add(box(w-.04,.03,d-.04),'#5a4028',{p:[0,h*.7,0]});
  if(w>.7){k.add(ball(.17,1),'#d89a60',{p:[-.12,h+.05,.02]});for(const s of[-1,1]){k.add(ball(.065,1),'#c08048',{p:[-.12+s*.13,h+.19,.02]});k.add(ball(.024,0),'#1a1622',{p:[-.12+s*.06,h+.09,.175]})}k.add(ball(.07,1),'#f4d8a8',{p:[-.12,h+.02,.155]});k.add(cyl(.02,.03,.62,5),'#58a0d0',{p:[.24,h+.12,-.1],r:[.1,0,-.4]});k.add(tor(.17,.025,12),'#e84858',{p:[.36,h+.46,-.13],r:[0,.4,0]})}
  else{for(let i=0;i<5;i++)k.add(box(.05,.36,.34),['#e85a4a','#f0c040','#3f9a8a','#f4ead0','#6a4a9a'][i],{p:[-.17+i*.075,h*.86,0],r:[0,0,.07*(i-1)]})}
  put(k.at(x,gy(x,z),z,yaw))}
 /* a carpet, rolled up, about as long as a person. Nobody asked */
 {const k=new Kit();k.add(cyl(.24,.24,2.5,10),(x,y)=>abs(abs(y)-1.02)<.07?'#f4d8a0':abs(abs(y)-.45)<.04?'#f4d8a0':'#a83c4c',{p:[0,.23,0],r:[0,0,PI/2]});for(const s of[-1,1]){k.add(tor(.13,.025,10),'#f4d8a0',{p:[s*1.26,.23,0],r:[0,PI/2,0]});k.add(tor(.25,.022,10),'#d8b070',{p:[s*.62,.23,0],r:[0,PI/2,0]})}put(k.at(RUG.x,gy(RUG.x,RUG.z),RUG.z,.1))}
 return merge(out)}
/* ================= the cloth: painted once ================= */
const S=1024;
function paintCloth(){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),rr=(q=>()=>(q=(q*16807)%2147483647)/2147483647)(77);x.fillStyle='#fff';x.fillRect(0,0,S,S);
 /* the top of the top one: blue ticking, and the pattern */
 x.fillStyle='#fbf3e0';x.fillRect(0,0,S,640);for(let i=0;i<16;i++){const X=32+i*64;x.fillStyle='#7fa8d8';x.fillRect(X-9,0,18,640);x.fillStyle='#a8c4e4';x.fillRect(X-20,0,4,640);x.fillRect(X+16,0,4,640)}
 const spot=(X,Y,k,a)=>{x.save();x.translate(X,Y);x.rotate(a);x.scale(k,k*.8);const edge=(R,j)=>{x.beginPath();for(let i=0;i<=40;i++){const q=i/40*TAU,r=R*(1+.13*sin(q*2+1+j)+.09*sin(q*3+.6)+.05*sin(q*7+j*2));x[i?'lineTo':'moveTo'](cos(q)*r,sin(q)*r)}x.closePath()};edge(70,0);x.fillStyle='rgba(222,170,66,.42)';x.fill();x.lineWidth=7;x.strokeStyle='rgba(176,116,34,.72)';x.stroke();edge(44,.4);x.fillStyle='rgba(230,184,84,.35)';x.fill();x.lineWidth=4;x.strokeStyle='rgba(190,132,48,.5)';x.stroke();x.restore()};
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)spot(140+i*250,112+j*208,1,.4);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){const X=265+i*250,Y=216+j*208;if(Y>600)continue;const g=x.createRadialGradient(X,Y,2,X,Y,26);g.addColorStop(0,'rgba(90,80,90,.55)');g.addColorStop(1,'rgba(90,80,90,0)');x.fillStyle=g;x.fillRect(X-26,Y-26,52,52);x.fillStyle='#f4a0a8';x.beginPath();x.arc(X,Y,9,0,TAU);x.fill()}
 /* four sides, 72 high each */
 const strip=(i,bg,f)=>{const y=648+i*80;x.save();x.beginPath();x.rect(0,y,S,72);x.clip();x.fillStyle=bg;x.fillRect(0,y,S,72);x.translate(0,y);f();const g=x.createLinearGradient(0,0,0,72);g.addColorStop(0,'rgba(60,30,60,0)');g.addColorStop(.75,'rgba(60,30,60,.05)');g.addColorStop(1,'rgba(60,30,60,.34)');x.fillStyle=g;x.fillRect(0,0,S,72);x.restore()};
 const pipe=c=>{x.fillStyle=c;x.fillRect(0,0,S,9);x.fillRect(0,63,S,9)};
 strip(0,'#fbf3e0',()=>{for(let i=0;i<32;i++){x.fillStyle='#7fa8d8';x.fillRect(12+i*32,0,10,72)}pipe('#5a86c0')});
 strip(1,'#f8a8bc',()=>{for(let i=0;i<22;i++){const X=24+i*47,Y=i%2?25:47;x.fillStyle='#fff4e8';for(let k=0;k<5;k++){const a=k/5*TAU+i;x.beginPath();x.arc(X+cos(a)*9,Y+sin(a)*9,7,0,TAU);x.fill()}x.fillStyle='#ffc83c';x.beginPath();x.arc(X,Y,6,0,TAU);x.fill()}pipe('#e0607c')});
 strip(2,'#8ad0c0',()=>{for(let i=0;i<32;i++)for(let j=0;j<3;j++)if((i+j)%2){x.fillStyle='#4fa898';x.fillRect(i*32,j*24,32,24)}pipe('#2f7f78')});
 strip(3,'#f8d468',()=>{for(let i=0;i<30;i++){x.fillStyle='#e8783c';x.beginPath();x.arc(17+i*34,i%2?26:46,8,0,TAU);x.fill()}pipe('#d08a2c')});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
/* ================= the bed, its loose leg, the television ================= */
export function soft(gy){const G=[],R={},g0=gy(BED.x,BED.z);let n=0;const add=(key,g,uv)=>{const c=g.attributes.position.count,a=new Float32Array(c*2);if(uv){const p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<c;i++){const[u,v]=uv(p.getX(i),p.getY(i),p.getZ(i),q.getX(i),q.getY(i),q.getZ(i));a[i*2]=u;a[i*2+1]=1-v}}else for(let i=0;i<c;i++){a[i*2]=.5;a[i*2+1]=1-1000/S}g.setAttribute('uv',new THREE.BufferAttribute(a,2));G.push(g);const r=R[key]||(R[key]={a:n,n:0});r.n+=c;n+=c};
 const {w,d,frame,top}=BED,T=(top-frame)/4,wd=wood('#b86a3c','#d8905a'),dk=wood('#8c4a28','#b06a3c');
 /* the frame: long boards, three legs that hold and one that does not (its own range), and a headboard with a heart cut out of it */
 for(const s of[-1,1])add('bed',part(puff(w,.2,.13,.04),wd,{p:[0,frame-.05,s*(d/2-.03)]}));add('bed',part(puff(.13,.2,d,.04),wd,{p:[w/2-.03,frame-.05,0]}));add('bed',part(box(w-.2,.08,d-.2),'#6a3a20',{p:[0,frame-.06,0]}));
 const leg=()=>{const L=new THREE.LatheGeometry([[.03,0],[.075,.06],[.055,.13],[.1,.22],[.07,.3],[.085,.4]].map(p=>new THREE.Vector2(...p)),8);return L};for(const s of[-1,1])add('bed',part(leg(),dk,{p:[-w/2+.12,-.06,s*(d/2-.08)]}));add('bed',part(leg(),dk,{p:[w/2-.12,-.06,-d/2+.08]}));add('leg',part(leg(),dk,{p:[0,-.2,0]}));
 add('bed',part(slab(s=>{const W=d/2+.06;s.moveTo(-W,.1);s.lineTo(W,.1);s.lineTo(W,1.6);s.quadraticCurveTo(W,1.86,W-.26,1.88);s.quadraticCurveTo(.45,1.92,.3,2.22);s.quadraticCurveTo(0,2.5,-.3,2.22);s.quadraticCurveTo(-.45,1.92,-W+.26,1.88);s.quadraticCurveTo(-W,1.86,-W,1.6);s.closePath();const h=new THREE.Path();h.moveTo(0,1.72);h.bezierCurveTo(-.34,1.94,-.24,2.16,-.1,2.14);h.quadraticCurveTo(-.02,2.12,0,2.03);h.quadraticCurveTo(.02,2.12,.1,2.14);h.bezierCurveTo(.24,2.16,.34,1.94,0,1.72);s.holes.push(h)},.12),wd,{p:[-w/2-.02,0,0],r:[0,PI/2,0]}));
 for(const s of[-1,1])add('bed',part(ball(.12,1),'#f0c868',{p:[-w/2-.02,1.94,s*(d/2-.02)]}));
 /* four mattresses, none of them quite on top of the other */
 const off=[[.05,.04,.012],[-.08,-.05,-.03],[.09,.05,.035],[-.02,-.02,-.012]];
 for(let i=0;i<4;i++){const[ox,oz,q]=off[i],W=w-.12-(i===1?.1:0),D=d-.02-(i===2?.08:0),g=puff(W,T+.02,D,.1,i===3?[6,1,4]:[4,1,3],'b'),s=3-i,Y=k=>(648+s*80+36-k*70)/S,p=part(g,(x,y,z,nx,ny)=>i<3&&ny>.6?'#e0d4d8':'#ffffff'),uv=(x,y,z,nx,ny)=>i===3&&ny>.55?[x/W*.98+.5,(z/D*.98+.5)*638/S]:[(abs(nx)>.7?z:x)/3.6+.5,Y(max(-.5,min(.5,y/(T+.02))))];
  add('mat',p,uv);const m=new THREE.Matrix4().makeRotationY(q).setPosition(ox,frame+T*(i+.5),oz);G[G.length-1].applyMatrix4(m)}
 for(const s of[-1,1]){const g=part(puff(.52,.24,.86,.11,[1,1,1],'b'),s>0?cloth('#fff8ec',.05):cloth('#bfe0ea',.08));g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,s*.12,.24)).setPosition(-w/2+.42,top+.13,s*.52));add('pil',g)}
 /* the television stands on a crate. It was the good one, once */
 {const cr='#e85a48';for(const s of[-1,1]){for(const y of[.06,.2,.34]){add('tv',part(box(.66,.07,.04),cr,{p:[0,y,s*.25]}));add('tv',part(box(.04,.07,.5),cr,{p:[s*.31,y,0]}))}for(const q of[-1,1])add('tv',part(box(.06,.4,.06),'#c84838',{p:[s*.31,.2,q*.24]}))}
  add('tv',part(puff(1.06,.8,.62,.08),wood('#9a5a30','#c07c48'),{p:[0,.8,-.02]}));add('tv',part(puff(.98,.7,.1,.045),'#f0e4c8',{p:[0,.8,.28]}));add('tv',part(puff(.72,.58,.08,.03),'#3a3440',{p:[-.11,.81,.305]}));for(const y of[.96,.78])add('tv',part(cyl(.055,.065,.06,9),'#5a4a44',{p:[.375,y,.345],r:[PI/2,0,0]}));for(let i=0;i<4;i++)add('tv',part(box(.12,.018,.02),'#8a7a68',{p:[.375,.66-i*.035,.335]}));
  add('tv',part(puff(.6,.5,.3,.08),'#4a4450',{p:[0,.78,-.4]}));add('tv',part(ball(.09,1),'#d8dce4',{p:[.05,1.22,-.05],s:[1,.6,1]}));add('tv',part(cyl(.012,.016,.8,5),'#d8dce4',{p:[-.16,1.56,-.05],r:[0,0,.55]}));add('tv',part(cyl(.012,.016,.42,5),'#d8dce4',{p:[.15,1.39,-.05],r:[0,0,-.5]}));add('tv',part(cyl(.011,.012,.34,5),'#d8dce4',{p:[.41,1.52,-.05],r:[0,0,-1.75]}));add('tv',part(ball(.075,0),'#e8eef4',{p:[-.37,1.9,-.05]}))}
 const g=merge(G);const base=g.attributes.position.array.slice(),nor=g.attributes.normal.array.slice();g.attributes.position.setUsage(THREE.DynamicDrawUsage);g.attributes.normal.setUsage(THREE.DynamicDrawUsage);return{g,base,nor,R,g0,T}}
/* ================= the picture ================= */
export function screen(){const u={uM:{value:0},uOn:{value:9},uTv:{value:0},uSky:{value:new THREE.Color('#bfe0f0')},uC:{value:TYPES.map(t=>new THREE.Color(t.c))}},m=new THREE.MeshBasicMaterial();
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec2 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=uv;');
  s.fragmentShader='varying vec2 vQ;uniform float uM,uOn,uTv;uniform vec3 uC[6],uSky;\nfloat hh(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}\n'+s.fragmentShader.replace('#include <map_fragment>',`{vec2 q=vQ-.5;float e=smoothstep(.0,.06,.5-max(abs(q.x),abs(q.y)));vec3 off=vec3(.035,.05,.05)+uSky*.2*smoothstep(.1,.9,vQ.y*.8+vQ.x*.3)*step(.0,vQ.y);vec3 c=off;
   if(uM>.5){float t=uTv,w=.012*sin(vQ.y*9.+t*5.)*step(.93,hh(vec2(floor(t*7.),3.)))+.004*sin(vQ.y*60.+t*30.);float x=clamp(vQ.x+w,0.,.999);
    if(uM<1.5){int i=int(floor(x*6.));c=i==0?uC[0]:i==1?uC[1]:i==2?uC[2]:i==3?uC[3]:i==4?uC[4]:uC[5];c*=1.25;}
    else{float n=hh(vec2(floor(vQ.x*46.),floor(vQ.y*34.))+floor(t*17.)*vec2(7.3,3.7));float roll=smoothstep(.12,.0,abs(fract(vQ.y+t*.23)-.5));c=vec3(n*n*1.05+.06)*vec3(.92,.98,1.08)+roll*.16;}
    c*=.86+.14*sin(vQ.y*210.);c*=1.-1.1*dot(q,q);float o=min(uOn/.22,1.),band=smoothstep(o*.52+.004,o*.5,abs(q.y))*smoothstep(min(uOn/.1,1.)*.52+.01,min(uOn/.1,1.)*.5,abs(q.x));c=mix(off,c+(1.-o)*1.5,band);}
   diffuseColor.rgb=c*(.35+.65*e);}`)};m.customProgramCacheKey=()=>'pile-tv';
 const g=new THREE.PlaneGeometry(.66,.52,6,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.33,y=p.getY(i)/.26;p.setZ(i,.035*(1-x*x*.5-y*y*.5))}const mesh=new THREE.Mesh(g,m);mesh.name='pile tv';return{mesh,u}}
/* ================= the looking glass ================= */
function paintCracks(){const c=document.createElement('canvas');c.width=192;c.height=384;const x=c.getContext('2d'),r=(q=>()=>(q=(q*16807)%2147483647)/2147483647)(4242);x.fillStyle='#000';x.fillRect(0,0,192,384);x.globalCompositeOperation='lighter';x.lineCap='round';
 const HIT=[[92,262,'#f00',9],[60,300,'#0f0',8],[128,176,'#00f',11]];for(const[X,Y,col,n]of HIT){x.strokeStyle=col;x.fillStyle=col;x.beginPath();x.arc(X,Y,3,0,TAU);x.fill();for(let i=0;i<n;i++){let a=i/n*TAU+r()*.5,px=X,py=Y,l=(i%3===0?210:46+r()*70),w=2.4;while(l>0){const s=10+r()*16,nx=px+cos(a)*s,ny=py+sin(a)*s;x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();w=max(.8,w*.9);px=nx;py=ny;a+=(r()-.5)*.55;l-=s;if(px<0||py<0||px>192||py>384)break}}x.lineWidth=1.2;for(const R of[13,24]){x.beginPath();for(let i=0;i<=9;i++){if(r()<.25){x.stroke();x.beginPath();continue}const a=i/9*TAU;x[i&&1?'lineTo':'moveTo'](X+cos(a)*R*(.85+r()*.3),Y+sin(a)*R*(.85+r()*.3))}x.stroke()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t}
/* the mirror looks back at whoever looks at it: a second eye, as far behind the glass as the camera is before it, through a window exactly as big as the glass. Only the list it is given is drawn, on a painted meadow */
export function glass(w,h,phone){const rt=new THREE.WebGLRenderTarget(phone?128:192,phone?256:384,{type:THREE.HalfFloatType,generateMipmaps:false,samples:phone?0:2}),cam=new THREE.PerspectiveCamera(),u={tR:{value:rt.texture},tC:{value:paintCracks()},uN:{value:0},uLive:{value:0},uSky:{value:new THREE.Color('#bfe0f0')},uL:{value:new THREE.Color(1,1,1)},uHit:{value:0}},m=new THREE.MeshBasicMaterial();cam.matrixAutoUpdate=false;cam.matrixWorldAutoUpdate=false;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec2 vQ;varying vec3 vW;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=uv;vW=(modelMatrix*vec4(position,1.)).xyz;vec3 nn=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));vR=reflect(vW-cameraPosition,nn);');
  s.fragmentShader='varying vec2 vQ;varying vec3 vW;varying vec3 vR;uniform sampler2D tR,tC;uniform float uN,uLive,uHit;uniform vec3 uSky,uL;\n'+s.fragmentShader.replace('#include <map_fragment>',`{vec3 k=texture2D(tC,vQ).rgb;float a1=step(.5,uN),a2=step(1.5,uN),a3=step(2.5,uN),line=max(k.r*a1,max(k.g*a2,k.b*a3));
   vec2 o=a1*sign(dot(vQ-vec2(.48,.32),vec2(.83,.55)))*vec2(.006,.004)+a2*sign(dot(vQ-vec2(.31,.22),vec2(-.4,.9)))*vec2(.007,-.005)+a3*sign(dot(vQ-vec2(.67,.54),vec2(.95,-.3)))*vec2(-.008,.006);o.x+=uHit*.01*sin(vQ.y*40.+uHit*50.);
   vec3 r=normalize(vR);r.y+=o.y*4.;float az=atan(r.x,r.z);float hill=.05+.03*sin(az*5.+1.)+.018*sin(az*13.)+.012*sin(az*31.);
   vec3 sky=mix(uSky*1.02,uSky*vec3(.62,.8,1.05),smoothstep(.0,.6,r.y)),far=mix(vec3(.20,.42,.20)*uL,uSky*.8,.35),grass=mix(vec3(.25,.52,.10),vec3(.17,.40,.09),smoothstep(-.02,-.6,r.y))*uL;
   vec3 c=r.y>0.?mix(far,sky,smoothstep(hill,hill+.012,r.y)):mix(far,grass,smoothstep(0.,-.03,r.y));
   vec4 q=texture2D(tR,vec2(1.-vQ.x,vQ.y)+vec2(-o.x,o.y));c=mix(c,q.rgb/max(q.a,.001),clamp(q.a,0.,1.)*uLive);
   c=c*vec3(.93,.97,.97)+.035*uL;float shine=smoothstep(.05,.0,abs(fract(vQ.x*.8+vQ.y*.55+.18)-.5)-.035)*.09;c+=shine*uL;float ed=smoothstep(.035,.0,min(min(vQ.x,1.-vQ.x),min(vQ.y,1.-vQ.y)*2.));c*=1.-.35*ed;c=mix(c,vec3(.92,.98,1.)*(.35+.65*uL),line*.85);diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>'pile-glass';
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);mesh.name='pile glass';const c=new THREE.Vector3(),n=new THREE.Vector3(),e=new THREE.Vector3(),X=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),col=new THREE.Color(),mt=new THREE.Matrix4();
 /* false: the camera is behind it, or it looks past it */
 function draw(R,scene,eye,list){mesh.updateWorldMatrix(true,false);c.setFromMatrixPosition(mesh.matrixWorld);n.setFromMatrixColumn(mesh.matrixWorld,2).normalize();e.copy(eye.position).sub(c);const D=e.dot(n);if(D<.25)return false;
  /* the second eye */e.addScaledVector(n,-2*D);X.crossVectors(n,Y).normalize();const ex=e.dot(X),up=c2.crossVectors(X,n),ey=e.dot(up);mt.makeBasis(X,up,c3.copy(n).negate()).setPosition(c.x+e.x,c.y+e.y,c.z+e.z);cam.matrixWorld.copy(mt);cam.matrix.copy(mt);cam.matrixWorldInverse.copy(mt).invert();
  const near=max(.05,D-.02),k=near/D;cam.projectionMatrix.makePerspective((-w/2-ex)*k,(w/2-ex)*k,(h/2-ey)*k,(-h/2-ey)*k,near,D+14);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.near=near;cam.far=D+14;
  const kids=scene.children,au=scene.matrixWorldAutoUpdate,sm=R.shadowMap,sa=sm.autoUpdate,sn=sm.needsUpdate,was=R.getRenderTarget(),al=R.getClearAlpha();R.getClearColor(col);
  try{scene.children=list;scene.matrixWorldAutoUpdate=false;sm.autoUpdate=false;sm.needsUpdate=false;R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.render(scene,cam)}finally{scene.children=kids;scene.matrixWorldAutoUpdate=au;sm.autoUpdate=sa;sm.needsUpdate=sn;R.setRenderTarget(was);R.setClearColor(col,al)}return true}
 const c2=new THREE.Vector3(),c3=new THREE.Vector3();return{mesh,u,rt,draw}}
export const bedMaterial=()=>toon({map:paintCloth()});
