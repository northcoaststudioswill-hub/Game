/* What the chimney is made of (place-stack.js): one mesh of drums that is bent on the processor, because it only ever moves for a few seconds.
   Own frame, a group at the foot: +x is the way it falls, y up, +z the other side. A drum stands on y 0 of its own frame, its axis is y.
   puppet(): add(geometry, joint, tag) while it is made, then pose(mats, shown) puts every joint's matrix on its pieces; a piece whose tag is not shown is not there. */
import {THREE,part,box,cyl,toon,rng} from '../core/kit.js';import {noise} from '../core/height.js';import {patch} from './terrain-paint.js';import {letters} from '../home/life-things-models.js';
const {sin,cos,PI,max,min,abs,hypot}=Math,T=PI*2,C=new THREE.Color(),C2=new THREE.Color();
const mix=(a,b,k)=>C.set(a).lerp(C2.set(b),max(0,min(1,k)));
/* ---- how tall and how wide ---- */
export const FOOT=1.5,STUMP=7.6,CROWN=28.3,TOP=30.1,N=7,LEN=(CROWN-STUMP)/N,SIDES=14;
export const rad=y=>2.12-.96*Math.pow(max(0,(y-FOOT)/(TOP-FOOT)),.8);
/* joints: 0,1 the stump · 2..8 the seven drums that come down · 9 the crown · 10 the ground */
export const J={stump:[0,1],up:2,crown:9,ground:10,n:11};
export const BASE=[[FOOT,3.05],[FOOT+3.05,3.05],...Array.from({length:N},(_,i)=>[STUMP+i*LEN,LEN]),[CROWN,TOP-CROWN]];
export const BANDS=['#ff5fa2','#ffd23c','#3cc8c0','#8a6bff','#7ed957'];
const BRICKS=['#8a3b3c','#9c4744','#74323a'],MORTAR='#efe2c6',INSIDE='#33211f',SOOT='#1f1418';
/* it was white once. Low down, and in patches, the brick has come through */
const wash=(a,y,i)=>{const f=a/SIDES*T,n=(y>16.2&&y<25.4?-.4:0)+noise(cos(f)*1.5+7,sin(f)*1.5+y*.26)+.16*noise(a*3+1,y*1.4),k=.98-1.9*max(0,.36-y/11)-(n>.76?.6:n>.68?.3:0);return k>.62?mix('#d8cbb2','#fbf4e2',n):k>.4?mix('#c08a78','#e4cdb4',n):BRICKS[abs(i)%3]};
/* bricks and joints that belong to the thing and not to the place it is in: bk = round it, along it, how much */
export const material=()=>patch(toon({side:THREE.DoubleSide}),{key:'stack',far:.4,vHead:'attribute vec3 bk;varying vec3 vBk;',vBody:'vBk=bk;',fHead:'varying vec3 vBk;',
 fColor:`if(vBk.z>.01){float row=floor(vBk.y/.42);vec2 b=vec2(vBk.x/.95+mod(row,2.0)*.5,vBk.y/.42),id=floor(b),f=abs(fract(b)-.5);float away=smoothstep(95.0,30.0,length(vWP-cameraPosition));
  float line=max(smoothstep(.44,.48,f.x),smoothstep(.38,.46,f.y)),r=fract(sin(dot(id,vec2(12.98,78.23)))*437.5);vec3 t=texture2D(uN,vBk.xy*.07).rgb;
  diffuseColor.rgb*=(.84+.3*t.r)*(1.0+(r-.5)*.34*away*vBk.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.27,.24),line*.30*away*vBk.z);}`});
export function puppet(mat){const L=[];let mesh=null,P,Q,p0,n0,seg,tag,cnt=0;const v=new THREE.Vector3(),nm=new THREE.Matrix3();
 return{add(g,joint=J.ground,t=''){if(!g.attributes.bk)g.setAttribute('bk',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));for(const k in g.attributes)if(!/^(position|normal|color|bk)$/.test(k))g.deleteAttribute(k);L.push({g,joint,t});cnt+=g.attributes.position.count},
  get tris(){return cnt/3},tag:(t,f)=>{const c=mesh.geometry.attributes.color;for(let i=0;i<cnt;i++)if(tag[i]===t){f(C);c.setXYZ(i,C.r,C.g,C.b)}c.needsUpdate=true},
  done(){const G=new THREE.BufferGeometry(),A={position:new Float32Array(cnt*3),normal:new Float32Array(cnt*3),color:new Float32Array(cnt*3),bk:new Float32Array(cnt*3)};seg=new Uint8Array(cnt);tag=[];let i=0;for(const{g,joint,t}of L){for(const k in A)A[k].set(g.attributes[k].array,i*3);for(let j=0;j<g.attributes.position.count;j++){seg[i+j]=joint;tag.push(t)}i+=g.attributes.position.count}
   p0=A.position.slice();n0=A.normal.slice();for(const k in A)G.setAttribute(k,new THREE.BufferAttribute(A[k],3));G.attributes.position.setUsage(THREE.DynamicDrawUsage);P=G.attributes.position;Q=G.attributes.normal;mesh=new THREE.Mesh(G,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=true;G.boundingSphere=new THREE.Sphere(new THREE.Vector3(6,13,0),30);G.boundingBox=new THREE.Box3(new THREE.Vector3(-3,-2,-4),new THREE.Vector3(24,31,4));return mesh},
  pose(M,shown){let was=-1,m,on;const a=P.array,b=Q.array;let lt=null;for(let i=0;i<cnt;i++){const s=seg[i];if(s!==was){was=s;m=M[s].elements;nm.setFromMatrix4(M[s])}if(tag[i]!==lt){lt=tag[i];on=shown(lt)}const k=i*3;if(!on){a[k]=a[k+2]=0;a[k+1]=-5;continue}
    const x=p0[k],y=p0[k+1],z=p0[k+2];a[k]=m[0]*x+m[4]*y+m[8]*z+m[12];a[k+1]=m[1]*x+m[5]*y+m[9]*z+m[13];a[k+2]=m[2]*x+m[6]*y+m[10]*z+m[14];const e=nm.elements,X=n0[k],Y=n0[k+1],Z=n0[k+2];b[k]=e[0]*X+e[3]*Y+e[6]*Z;b[k+1]=e[1]*X+e[4]*Y+e[7]*Z;b[k+2]=e[2]*X+e[5]*Y+e[8]*Z}P.needsUpdate=Q.needsUpdate=true}}}
/* ---- pieces ---- */
/* faces straight from corners: quads of four [x,y,z], each with a colour and a place among the bricks */
function quads(L){const p=[],n=[],c=[],k=[],a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3();for(const[q,col,uv]of L){a.set(...q[1]).sub(d.set(...q[0]));b.set(...q[3]||q[2]).sub(d);a.cross(b).normalize();C.set(col);for(const i of q.length>3?[0,1,2,0,2,3]:[0,1,2]){p.push(...q[i]);n.push(a.x,a.y,a.z);c.push(C.r,C.g,C.b);k.push(...(uv?uv[i]:[0,0,0]))}}
 const g=new THREE.BufferGeometry(),f=x=>new THREE.Float32BufferAttribute(x,3);g.setAttribute('position',f(p));g.setAttribute('normal',f(n));g.setAttribute('color',f(c));g.setAttribute('bk',f(k));return g}
/* where a drum ends, the bricks end raggedly; the one above fits into it */
const tooth=(y,i)=>y<=FOOT||y>=CROWN-.01?0:(noise(((i%SIDES)+SIDES)%SIDES*1.7+y*3.1,y*2.3)-.5)*.7;
function drum(y0,len,o={}){const L=[],LB=[],y1=y0+len,rows=o.band?[0,.3,1.35,len]:[0,len/2,len],a=i=>i/SIDES*T,pt=(i,y,r)=>[cos(a(i))*r,y,sin(a(i))*r],IN=.42;
 for(let i=0;i<SIDES;i++){const e=(j,h)=>h===0?tooth(y0,j):h===len?len+tooth(y1,j):h;
  for(let r=0;r+1<rows.length;r++){const A=rows[r],B=rows[r+1],q=[pt(i,e(i,A),rad(y0+A)),pt(i,e(i,B),rad(y0+B)),pt(i+1,e(i+1,B),rad(y0+B)),pt(i+1,e(i+1,A),rad(y0+A))],uv=[[i,A],[i,B],[i+1,B],[i+1,A]].map(([k,h])=>[k/SIDES*T*1.75,y0+h,1]);(o.band&&r===1?LB:L).push([q,C.set(wash(i,y0+(A+B)/2,i*5+r+(y0|0))).getHex(),uv])}
  const ri=y=>max(.25,rad(y)-IN);L.push([[pt(i+1,e(i+1,0),ri(y0)),pt(i+1,e(i+1,len),ri(y1)),pt(i,e(i,len),ri(y1)),pt(i,e(i,0),ri(y0))],INSIDE]);
  for(const[h,y,s]of[[0,y0,-1],[len,y1,1]]){const q=[pt(i,e(i,h),rad(y)),pt(i,e(i,h),ri(y)),pt(i+1,e(i+1,h),ri(y)),pt(i+1,e(i+1,h),rad(y))];L.push([s<0?q.reverse():q,'#c07a5c'])}}
 return{shell:quads(L),band:LB.length?quads(LB):null}}
/* something flat laid on the outside of a drum: cells of a picture, mid at angle f and height y from the drum's foot */
function decal(y0,cells,f,col,{w=.3,h=.3,out=1.018}={}){const L=[];for(const[x,y,W=1,H=1]of cells){const at=(u,q)=>{const r=rad(y0+q)*out/cos(PI/SIDES)*.985+.02,a=f-u/rad(y0+q);return[cos(a)*r,q,sin(a)*r]};L.push([[at(x*w,y*h),at((x+W)*w,y*h),at((x+W)*w,(y+H)*h),at(x*w,(y+H)*h)],col])}return quads(L)}
const pix=(rows)=>{const o=[],H=rows.length;rows.forEach((s,j)=>{let k=0;while(k<s.length){if(s[k]===' '){k++;continue}let e=k;while(e<s.length&&s[e]!==' ')e++;/* long rows are cut in two, so that they lie round the curve */for(let a=k;a<e;a+=2)o.push([a-s.length/2,H-1-j,min(2,e-a),1]);k=e}});return o};
const U=pix(['## ##','## ##','## ##','## ##','## ##','#####',' ### ']),PP=pix(['#### ','## ##','## ##','#### ','##   ','##   ','##   ']),ARROW=pix(['  ##  ',' #### ','######','  ##  ','  ##  ','  ##  ']);
/* bk for a piece made with part(): bricks along its faces */
const bricked=(g,k=1)=>{const p=g.attributes.position,n=g.attributes.normal,b=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const up=abs(n.getY(i))>.7;b[i*3]=(up?p.getX(i):abs(n.getX(i))>abs(n.getZ(i))?p.getZ(i):p.getX(i))*1.75;b[i*3+1]=up?p.getZ(i):p.getY(i);b[i*3+2]=k}g.setAttribute('bk',new THREE.BufferAttribute(b,3));return g};
export const LOOKS=-1.95;/* the side the words are on, and the crack: towards the road and the chairs */
export function build(P,gy){const add=(g,j,t)=>P.add(g,j,t);
 /* the drums, bands on five of them */
 BASE.forEach(([y,len],i)=>{if(i===J.crown)return;const b=i>=2&&i<7?i-2:-1,d=drum(y,len,{band:b>=0});add(d.shell,i);if(d.band){add(d.band.clone(),i,'plain'+b);const q=d.band;add(q,i,'band'+b)}});
 for(const[g,i]of[[PP,5],[U,6],[ARROW,7]])for(const f of[LOOKS,LOOKS+PI])add(decal(BASE[i][0]+1.4,g,f,'#b8323a',{w:.31,h:.205}).translate(0,1.4,0),i,'');
 /* the crown: steps outwards, a pale lip, and it is black inside */
 {const[y0,l]=BASE[J.crown],r=rad(y0),ring=(ra,rb,ya,yb,c,k=1)=>{const q=[];for(let i=0;i<SIDES;i++){const a=i/SIDES*T,b=(i+1)/SIDES*T,p=(t,R,y)=>[cos(t)*R,y,sin(t)*R];q.push([[p(a,ra,ya),p(a,rb,yb),p(b,rb,yb),p(b,ra,ya)],typeof c==='function'?c(i):c,k?[[i*.8,ya,k],[i*.8,yb,k],[i*.8+.8,yb,k],[i*.8+.8,ya,k]]:null])}return quads(q)},br=i=>BRICKS[i%3];
  for(const[a,b,c,d,e,k]of[[r,r,0,.35,br,1],[r,r+.18,.35,.36,MORTAR,0],[r+.18,r+.18,.36,.62,MORTAR,0],[r+.18,r+.38,.62,.63,br,1],[r+.38,r+.42,.63,1.35,br,1],[r+.42,r+.52,1.35,1.36,MORTAR,0],[r+.52,r+.52,1.36,l,MORTAR,0],[r+.52,r-.2,l,l,'#cdb793',0],[r-.2,r-.34,l,.02,SOOT,0],[r-.34,r,.02,0,'#b06c52',0]])add(ring(a,b,c,d,e,k),J.crown)}
 /* iron: three hoops, and what is left of a ladder on the far side */
 for(const[i,y]of[[1,.35],[4,2.35],[7,2.5]]){const g=new THREE.TorusGeometry(rad(BASE[i][0]+y)+.045,.06,4,SIDES);add(part(g,'#4a4650',{p:[0,y,0],r:[PI/2,0,0]}),i)}
 for(let i=0;i<9;i++){const len=BASE[i][1];if(i===4)continue;const f=.55,r=rad(BASE[i][0]+len/2)+.2;for(const s of[-.24,.24]){const x=cos(f)*r-sin(f)*s,z=sin(f)*r+cos(f)*s;add(part(box(.06,len*.92,.06),'#55505c',{p:[x,len/2,z],r:[0,-f,0]}),i)}for(let k=0;k<4;k++)if((i*3+k)%5)add(part(box(.05,.05,.5),'#6a6472',{p:[cos(f)*r,(k+.5)*len/4,sin(f)*r],r:[0,-f,0]}),i)}
 /* the crack. It gets wider every time */
 const zig=[[-.05,-.2],[.32,.55],[-.22,1.1],[.18,1.75],[-.3,2.3],[.12,3.15]],crack=(i,w,t,sh=0,c=SOOT)=>{const L=[],y0=BASE[i][0],s=i%2?-1:1,at=(u,q)=>{const r=rad(y0+q)*1.022+.03,a=LOOKS+sh+u/r;return[cos(a)*r,q,sin(a)*r]};for(let k=0;k+1<zig.length;k++){const[a,b]=zig[k],[c2,d]=zig[k+1],W=q=>w*(.55+.45*sin(q*2.4+i));L.push([[at(s*a-W(b),b),at(s*c2-W(d),d),at(s*c2+W(d),d),at(s*a+W(b),b)],c])}add(quads(L),i,t)};
 for(const i of[0,1]){crack(i,.075,'c0');crack(i,.17,'c1');crack(i,.30,'c2')}crack(1,.05,'c1',.5);crack(1,.05,'c2',-.62);crack(0,.06,'c2',.42);
 /* bricks that are not there any more: the beaver has them */
 for(const[i,x,y,t]of[[0,.75,.62,'c0'],[0,-.9,1.25,'c1'],[0,1.05,1.7,'c1'],[0,.35,2.2,'c2'],[1,-.8,.4,'c2'],[1,.85,.95,'c2']]){const h=.4,w=.5;add(decal(BASE[i][0],[[x/w-.5,y/h,1,1]],LOOKS,'#150e10',{w,h,out:1.03}),i,t)}
 /* ---- what stays on the ground: the foot, an oven door, a wall with a window and nothing behind it ---- */
 const g0=(g,c,o,b=1)=>{const q=part(g,c,o);add(b?bricked(q):q,J.ground)},bc=(x,y,z)=>mix(BRICKS[abs((x*3|0)+(y*2|0))%3],'#c98a5a',max(0,noise(x,z+y)-.6)*1.2);
 g0(cyl(2.55,2.8,3.4,8),bc,{p:[0,-.3,0],r:[0,PI/8,0]});g0(cyl(2.32,2.62,.3,8),MORTAR,{p:[0,1.52,0],r:[0,PI/8,0]},0);
 const F=OVEN.f,fx=cos(F),fz=sin(F),D=OVEN.d;g0(box(1.1,2.2,2.1),bc,{p:[fx*(D-.6),.35,fz*(D-.6)],r:[0,-F,0]});g0(box(.14,1.35,1.3),SOOT,{p:[fx*D,.55,fz*D],r:[0,-F,0]},0);
 for(let i=0;i<7;i++){const a=(i-3)/3*1.45,c=[0,1.05+cos(a)*.66,sin(a)*.72];g0(box(.24,.42,.27),i%2?MORTAR:'#cdb793',{p:[fx*(D+.02)-fz*c[2],c[1],fz*(D+.02)+fx*c[2]],r:[0,-F,0]},0)}
 /* its iron door hangs open */g0(box(.09,1.15,1.05),(x,y)=>mix('#5c5866','#8a5a44',noise(y*3,x*9)),{p:[fx*(D+.55)-fz*1.02,.62,fz*(D+.55)+fx*1.02],r:[0,-F+1.25,.05]},0);
 const w=(x,z,W,H,yaw=0)=>g0(box(W,H,.55),bc,{p:[x,gy(x,z)+H/2-.4,z],r:[0,yaw,0]});w(-4.6,2.9,1.1,3.6);w(-2.4,2.9,1.2,4.3);w(-3.5,2.87,1.3,1.5);g0(box(1.7,.3,.7),MORTAR,{p:[-3.5,gy(-3.5,2.9)+2.35,2.9]},0);g0(box(1.25,.9,.5),bc,{p:[-3.45,gy(-3.5,2.9)+2.9,2.9],r:[0,0,.06]});w(-5.4,1.9,2.4,1.6,PI/2-.1);
 /* two heaps that are only there when it is down */
 const heap=(x,z,r,h,t)=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.78+.44*noise(a*2+x,c*2+b);p.setXYZ(i,a*k,b*k,c*k)}add(part(g,(a,b,c)=>mix(BRICKS[abs((a*9|0)+(c*7|0))%3],'#d8a070',.15+b*.5),{p:[x,gy(x,z)-.1,z],s:[r,h,r*.85]}),J.ground,t)};heap(TIP.a+1.5,0,2.5,TIP.h*.8,'down');heap(2.5,.9,1.5,.7,'down');heap(9,1.7,1.3,.5,'down');
 /* and the stump is full of itself */add(part(cyl(1.72,1.5,.5,10),(x,y,z)=>mix(BRICKS[abs((x*5|0)+(z*4|0))%3],'#d8a070',noise(x*3,z*3)*.5),{p:[0,2.85,0]}),1,'down')}
export const TIP={a:0,h:0};/* where the end of it comes to lie, set before build() */
export const OVEN={f:-2.75,d:2.95};
/* one loose brick */
export const brick=()=>part(box(.62,.27,.32),(x,y)=>y>0?'#c8694f':'#93453a');
/* the board: DAYS SINCE LAST TIME, and the number. '9' is as far as it goes */
export function board(P,x,y,z,yaw){const j=J.ground,m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,yaw,.035)).setPosition(x,y,z),add=(g,t)=>{g.applyMatrix4(m);P.add(g,j,t)},W='#7a5233';
 for(const s of[-1,1])add(part(box(.13,2.1,.13),W,{p:[s*.92,.6,-.06]}));add(part(box(2.3,1.5,.1),(x,y)=>mix('#f6ecd2','#e4d2a8',.5-y*.6),{p:[0,1.45,0]}));for(const s of[-1,1])add(part(box(2.42,.09,.15),'#3f7d5a',{p:[0,1.45+s*.76,0]}));add(part(box(.72,.72,.05),'#2b2430',{p:[-.68,1.45,.06]}));
 [['DAYS',1.86],['SINCE LAST',1.46],['TIME',1.06]].forEach(([s,h],i)=>add(part(letters(s,.3,{seed:i+3,w:.2,fit:1.3}),'#2f4a3a',{p:[.4,h,.062]})));
 for(let d=0;d<10;d++){const n=NUM[d],L=[];for(let k=0;k<15;k++)if(n[k]==='1')L.push(part(new THREE.PlaneGeometry(.125,.105),d?'#ffe27a':'#ff6a5a',{p:[-.68+(k%3-1)*.125,1.45+(2-(k/3|0))*.105,.095]}));for(const g of L)add(g,'d'+d)}}
const NUM=['111101101101111','010110010010111','111001111100111','111001011001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
/* what people brought to sit on. Feet at 0, looks along +z */
const seats={
 armchair(){const G='#4f8f7a',D='#3a6e5e';return[[box(1.0,.42,.9),G,[0,.32,0]],[box(1.0,.95,.26),D,[0,.75,-.42],[-.12,0,0]],[box(.24,.66,.95),D,[-.58,.42,0]],[box(.24,.66,.95),D,[.58,.42,0]],[box(.78,.16,.7),'#7cbfa4',[0,.55,.05]],[box(.3,.3,.06),'#e8d28a',[.18,.95,-.27],[-.12,0,.4]],[box(.16,.1,.2),'#fff6e2',[-.56,.77,.3],[0,.4,0]]]},
 toilet(){const W='#fbf7ee';return[[cyl(.24,.3,.36,8),W,[0,.18,.02]],[cyl(.38,.27,.2,10),W,[0,.44,.06]],[cyl(.4,.4,.06,10),'#e9dfc8',[0,.56,.06]],[cyl(.25,.25,.065,10),'#3b3440',[0,.565,.08]],[box(.72,.5,.26),W,[0,.78,-.36]],[box(.78,.07,.32),'#e9dfc8',[0,1.05,-.36]],[box(.16,.05,.05),'#c9a05c',[.24,.92,-.21]]]},
 bucket(){return[[cyl(.36,.46,.62,9),'#d8543c',[0,.31,0]],[cyl(.47,.47,.05,9),'#a83c2a',[0,.04,0]],[cyl(.33,.33,.03,9),'#eb7a5e',[0,.63,0]]]},
 bench(){return[[box(2,.13,.5),'#c08a52',[0,.52,0]],[box(2,.32,.09),'#a8743f',[0,.98,-.27],[-.15,0,0]],...[-.8,.8].map(x=>[box(.13,1.05,.44),'#6e4a2c',[x,.5,-.1]])]}};
export function seat(P,kind,x,y,z,yaw){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,yaw,0)).setPosition(x,y,z);for(const[g,c,p,r]of seats[kind]()){const q=part(g,c,{p,r:r||[0,0,0]});q.applyMatrix4(m);P.add(q,J.ground)}}
