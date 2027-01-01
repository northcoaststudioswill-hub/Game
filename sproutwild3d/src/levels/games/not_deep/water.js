/* IT'S NOT THAT DEEP, the shaft: one round wall made of rings that travel with you, one light, one fog, for everything that is wet.
   createWater(keep) -> {group,U,wet(mat),glow,band(z,out),place(z,dt),signs,floor,...}. The world: x,y as in rules.js, depth z = -Z. */
import {THREE,toon,rng,clamp,lerp} from '../../../core/kit.js';import {wide,B,EYES,MOUTH} from './rules.js';
const C=h=>new THREE.Color(h);
/* depth, fog, daylight 0..1, own lamp, how thick */
const BAND=[[0,'#3fd0d2',1.15,0,.030],[40,'#1fa9bd',1.0,0,.032],[78,'#1286a6',.85,0,.032],[112,'#0c5a80',.62,.25,.034],[142,'#0a3a60',.42,.6,.036],[153,'#03142e',.12,1.0,.040],[172,'#020a1c',.04,1.15,.040],[191.9,'#02081a',.10,1.1,.040],[193,'#6d0f33',.80,.30,.050],[244,'#570a30',.72,.35,.055],[249,'#010208',.0,1.0,.036],[300,'#010208',.0,1.15,.036]].map(b=>({z:b[0],c:C(b[1]),d:b[2],l:b[3],k:b[4]}));
export function band(z,o){let i=0;while(i<BAND.length-2&&BAND[i+1].z<z)i++;const a=BAND[i],b=BAND[i+1],k=clamp((z-a.z)/(b.z-a.z),0,1);o.c.copy(a.c).lerp(b.c,k);o.d=lerp(a.d,b.d,k);o.l=lerp(a.l,b.l,k);o.k=lerp(a.k,b.k,k);return o}
export const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
export function createWater(keep){const group=new THREE.Group(),b0={c:new THREE.Color(),d:1,l:0,k:.03};
 const U={uFog:{value:new THREE.Color()},uDay:{value:1},uLamp:{value:0},uThick:{value:.03},uMe:{value:new THREE.Vector3()},uReach:{value:7},uT:{value:0},uBeat:{value:0},uLampC:{value:C('#ffe6b0')}};
 /* everything that swims gets the same water over it */
 const wet=(mat=null,own=0)=>{const m=keep(mat||toon());m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vWet;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWet=mvPosition.xyz;');s.fragmentShader='varying vec3 vWet;uniform vec3 uFog,uMe,uLampC;uniform float uDay,uLamp,uThick,uReach;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{float dd=length(vWet),ld=distance(vWet,uMe)/uReach;outgoingLight*=vec3(uDay)+uLampC*uLamp*exp(-ld*ld)+${own.toFixed(2)};float f=1.-exp(-pow(dd*uThick,1.7));outgoingLight=mix(outgoingLight,uFog,f);}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'wet'+own+m.type;return m};
 /* ---- the wall ---- */
 const N=74,M=48,SP=.92,pos=new Float32Array((N+1)*(M+1)*3),ang=new Float32Array((N+1)*(M+1)*2),ix=[];
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const k=i*(M+1)+j;ang[k*2]=j/M;ang[k*2+1]=i;if(i<N&&j<M){const a=k,b=k+1,c=k+M+1,d=c+1;ix.push(a,b,c,b,d,c)}}
 const g=keep(new THREE.BufferGeometry());g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('a',new THREE.BufferAttribute(ang,2));g.setIndex(ix);const RR=new Float32Array(N+1);
 const wallM=keep(new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,uR:{value:RR},uZ0:{value:0},uSP:{value:SP},uPuck:{value:0}},
  vertexShader:`attribute vec2 a;uniform float uR[${N+1}],uZ0,uSP,uT,uBeat;varying vec2 q;varying vec3 v,w;${NOISE}
   void main(){int i=int(a.y+.5);float z=uZ0+a.y*uSP,r=uR[i],t=a.x*6.2831853;float rock=smoothstep(66.,86.,z)*(1.-smoothstep(191.,192.5,z)),gut=step(192.4,z)*(1.-step(${(B.D+.3).toFixed(1)},z)),low=step(${(B.D+.3).toFixed(1)},z);
    vec2 p=vec2(cos(t),sin(t));float n=ns(vec2(cos(t)*2.3+7.,z*.42+sin(t)*2.3))+.5*ns(vec2(cos(t)*5.+3.,z*.9+sin(t)*5.));
    r+=(rock+low)*(n*1.9-.55);r+=gut*(.34*sin(z*2.4-uT*2.6)+.16*sin(t*5.+z*.8)-.42*uBeat*exp(-pow(mod(z-uT*9.,18.)-9.,2.)*.25)); 
    vec3 P=vec3(p*r,-z);q=vec2(a.x,z);vec4 mv=modelViewMatrix*vec4(P,1.);v=mv.xyz;w=P;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uFog,uMe,uLampC;uniform float uDay,uLamp,uThick,uReach,uT,uBeat;varying vec2 q;varying vec3 v,w;${NOISE}
   void main(){float z=q.y,a=q.x;vec3 n=normalize(cross(dFdx(v),dFdy(v)));float facing=abs(dot(n,normalize(v)));
    /* tiles, a mosaic somebody was proud of */
    vec2 tl=vec2(a*44.,z*1.15);vec2 id=floor(tl),f=fract(tl);float rr=h1(id+3.);vec3 tile=mix(vec3(.10,.62,.70),vec3(.30,.86,.86),rr);tile=mix(tile,vec3(.95,.98,.94),step(.93,rr));float bandz=step(.5,fract(z/16.))*step(fract(z/16.),.5+.128);tile=mix(tile,mod(id.x+id.y,2.)<1.?vec3(.96,.97,.92):vec3(.05,.28,.55),bandz);
    float gr=smoothstep(.0,.07,f.x)*smoothstep(1.,.93,f.x)*smoothstep(0.,.07,f.y)*smoothstep(1.,.93,f.y);tile=mix(vec3(.03,.30,.36),tile*(.92+.12*f.y),gr);
    /* where the tiles stop, somebody just kept digging */
    float n1=ns(vec2(a*26.,z*.55)),n2=ns(vec2(a*70.+4.,z*1.9));vec3 rock=mix(vec3(.16,.30,.36),vec3(.34,.42,.40),n1);rock=mix(rock,vec3(.15,.46,.34),smoothstep(.55,.8,n2)*.8);rock*=.72+.5*smoothstep(.2,.9,facing);
    float edge=smoothstep(68.,84.,z+8.*(ns(vec2(a*18.,z*.35))-.5)*2.);float gone=step(.5,edge+.35*(h1(id+9.)-.5));vec3 c=mix(tile,rock,gone);
    float gut=step(192.4,z)*(1.-step(${(B.D+.3).toFixed(1)},z)),low=step(${(B.D+.3).toFixed(1)},z);
    float fold=.5+.5*sin(z*2.4-uT*2.6),ve=ns(vec2(a*22.,z*.9));vec3 pink=mix(vec3(.62,.10,.24),vec3(1.,.50,.52),fold*.75+.25*facing);pink=mix(pink,vec3(.55,.10,.42),smoothstep(.62,.72,ve)*.6);pink*=1.+uBeat*.35;pink+=vec3(1.,.7,.7)*pow(facing,18.)*.35;c=mix(c,pink,gut);
    c=mix(c,vec3(.10,.11,.17)*(.6+.9*n1)+vec3(.02,.05,.07)*n2,low);
    /* light that dances, only where there is any */
    float top=(1.-smoothstep(10.,66.,z));float ca=sin(a*88.+uT*1.3+2.*sin(z*.8-uT))+sin(z*2.1+uT*1.7+2.5*sin(a*50.));c+=vec3(.7,.95,.8)*pow(max(0.,1.-abs(ca)*.55),4.)*.42*top;
    float d=length(v),ld=distance(v,uMe)/(uReach*1.12);c*=uDay*(.78+.3*facing)+uLampC*uLamp*exp(-ld*ld*1.35)*(.34+.62*facing);float k=1.-exp(-pow(d*uThick,1.7));c=mix(c,uFog,k);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}));
 const wall=new THREE.Mesh(g,wallM);wall.frustumCulled=false;group.add(wall);
 /* ---- what is written on it. A pool needs signs ---- */
 const SG=[[7,'3 FT',.56,1.5,'#0b3e6b','#ffffff'],[17,'NO DIVING',.06,1.0,'#d92b3a','#ffffff'],[33,'NO REALLY. 3 FT',.22,.9,'#0b3e6b','#ffffff'],[42,'NO RUNNING',.30,1.1,'#d92b3a','#fff7c8'],[66,'OK. 200 FT',.12,1.0,'#0b3e6b','#ffffff'],[98,'WHO DUG THIS',.18,1.1,'#f2e6b0','#00000000'],[120,'STILL A HOT TUB',.33,1.05,'#f2e6b0','#00000000'],[151,'SHH',.30,1.6,'#9fd8e8','#00000000'],[219,'BRO',.25,1.0,'#ffd0d0','#00000000']];
 const cv=document.createElement('canvas');cv.width=1024;cv.height=SG.length*112;const c2=cv.getContext('2d');const wd=SG.map(([,t,,,fg,bg],i)=>{c2.font='900 76px ui-rounded,"SF Pro Rounded","Avenir Next",system-ui,sans-serif';const w=Math.min(1000,c2.measureText(t).width+56);if(bg!=='#00000000'){c2.fillStyle=bg;c2.beginPath();c2.roundRect(4,i*112+4,w-8,104,18);c2.fill();c2.lineWidth=7;c2.strokeStyle=fg;c2.stroke()}c2.fillStyle=fg;c2.textBaseline='middle';c2.textAlign='center';if(bg==='#00000000'){c2.save();c2.translate(w/2,i*112+58);c2.rotate(-.03);c2.fillText(t,0,0);c2.restore()}else c2.fillText(t,w/2,i*112+60);return w});
 const tx=keep(new THREE.CanvasTexture(cv));tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
 /* each one lies on the wall and is read from above, coming down */
 const signs=new THREE.Group(),sm=wet(new THREE.MeshBasicMaterial({map:tx,transparent:true,side:THREE.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}),.25);
 SG.forEach(([z,,at,s],i)=>{const H=s*1.9,W=H*wd[i]/112,R=wide(z)-(z>84&&z<190?.45:.14),n=12,p=[],u=[],x=[];for(let j=0;j<=n;j++){const k=j/n,a=(at*Math.PI*2)-(k-.5)*W/R*(Math.sin(at*Math.PI*2)>=-.2?-1:1)*-1;for(const e of[0,1]){p.push(Math.cos(a)*(R-.02),Math.sin(a)*(R-.02),-(z+(e?-H/2:H/2)));u.push(k*wd[i]/1024,1-(i*112+(e?2:110))/cv.height)}if(j<n){const q=j*2;x.push(q,q+1,q+2,q+1,q+3,q+2)}}const gg=keep(new THREE.BufferGeometry());gg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));gg.setIndex(x);gg.computeVertexNormals();const m=new THREE.Mesh(gg,sm);m.userData.z=z;m.renderOrder=1;signs.add(m)});group.add(signs);
 /* ---- the last wall: he never drew it. Squared paper, and the line of code that keeps you in ---- */
 const fc=document.createElement('canvas');fc.width=fc.height=512;const f2=fc.getContext('2d');f2.fillStyle='#e9eef2';f2.fillRect(0,0,512,512);f2.strokeStyle='#a9c0d6';f2.lineWidth=2;for(let i=0;i<=512;i+=24){f2.beginPath();f2.moveTo(i,0);f2.lineTo(i,512);f2.moveTo(0,i);f2.lineTo(512,i);f2.stroke()}f2.fillStyle='#22304a';f2.font='bold 33px ui-monospace,Menlo,monospace';f2.textAlign='center';f2.fillText('if (y < -100)',256,150);f2.fillText('y = -y;',256,192);f2.fillStyle='#d92b3a';f2.font='bold 25px ui-monospace,Menlo,monospace';f2.fillText('// nobody gets down here',256,372);
 const ft=keep(new THREE.CanvasTexture(fc));ft.colorSpace=THREE.SRGBColorSpace;const floor=new THREE.Mesh(keep(new THREE.CircleGeometry(8.6,32)),wet(new THREE.MeshBasicMaterial({map:ft,toneMapped:false}),.10));floor.position.set(0,0,-B.end-.1);floor.scale.setScalar(.9);group.add(floor);
 return{group,U,wet,wall,signs,floor,place(z,dt,reach){U.uT.value+=dt;const s=Math.floor((z-11)/SP)*SP;wallM.uniforms.uZ0.value=s;for(let i=0;i<=N;i++)RR[i]=wide(Math.max(0,s+i*SP));band(z,b0);U.uFog.value.copy(b0.c);U.uDay.value=b0.d;U.uLamp.value=b0.l;U.uThick.value=b0.k;U.uReach.value=reach;for(const m of signs.children)m.visible=m.userData.z>z-14&&m.userData.z<z+46;floor.visible=z>B.D-2;return b0}}}
