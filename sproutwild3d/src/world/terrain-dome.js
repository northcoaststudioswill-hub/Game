/* King Bibi's Iron Dome: riveted iron hexagons over the Gloom. You can walk through its edge. When it falls, the plates let go from the top down. */
import {THREE,box,cyl,heightAt,noise,shade,blend,open,roadDist,Mark} from './terrain-parts.js';import {U,FOG,fogU} from './terrain-paint.js';
export const DOME={x:195,z:-285,r:104,y:6,sq:.82};
export function createDome(G,W){const g=new THREE.IcosahedronGeometry(1,8),p=g.attributes.position,keep=[],bary=[],cen=[];
 for(let i=0;i<p.count;i+=3){if(Math.max(p.getY(i),p.getY(i+1),p.getY(i+2))<-.08)continue;for(let k=0;k<3;k++){keep.push(p.getX(i+k),p.getY(i+k),p.getZ(i+k));bary.push(k===0?1:0,k===1?1:0,k===2?1:0);cen.push(p.getY(i),p.getY(i+1),p.getY(i+2))}}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));q.setAttribute('aB',new THREE.Float32BufferAttribute(bary,3));q.setAttribute('aC',new THREE.Float32BufferAttribute(cen,3));
 const uOpen={value:0},uLit={value:1},m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:Object.assign(fogU(),{uT:U.uT,uHaze:U.uHaze,uOpen,uLit,uN:U.uN}),
  vertexShader:`attribute vec3 aB;attribute vec3 aC;varying vec3 vB;varying vec3 vC;varying vec3 vN;varying vec3 vWP;
  #include <fog_pars_vertex>
  void main(){vB=aB;vC=aC;vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.0);vWP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,fragmentShader:`uniform float uT;uniform float uHaze;uniform float uOpen;uniform float uLit;uniform sampler2D uN;varying vec3 vB;varying vec3 vC;varying vec3 vN;varying vec3 vWP;
  #include <fog_pars_fragment>
  void main(){float a=max(vB.x,max(vB.y,vB.z)),lo=min(vB.x,min(vB.y,vB.z)),md=1.0-a-lo,e=a-md; /* e: 0 on a seam between plates */
   float cy=vB.x>=a?vC.x:(vB.y>=a?vC.y:vC.z); /* height of this plate's middle */
   float go=clamp(uOpen*2.6-(1.0-max(cy,0.0))*1.5,0.0,1.0);if(e<go*1.02&&go>0.0||go>=1.0)discard;
   vec3 V=normalize(cameraPosition-vWP);float fr=1.0-abs(dot(vN,V));float rib=1.0-smoothstep(.075,.1,e),ed=smoothstep(.1,.115,e)*(1.0-smoothstep(.13,.17,e));
   float c=length(vB-vec3(1.0/3.0));float riv=1.0-smoothstep(.085,.1,c);float sm=length(vec2(e-.05,fract(lo*18.0)-.5)*vec2(9.0,1.0));float bolt=(1.0-smoothstep(.2,.3,sm))*rib;
   float up=.55+.45*vN.y;vec3 iron=mix(vec3(.13,.10,.19),vec3(.36,.31,.46),up);iron=mix(iron,vec3(.62,.52,.66),max(riv,bolt*.8));
   float n=texture2D(uN,vWP.xy*.013+uT*.006).r;vec3 pane=mix(vec3(.15,.08,.30),vec3(.45,.24,.72),pow(fr,1.6)*.8+n*.25);float pulse=.5+.5*sin(uT*.7-vN.y*9.0);
   vec3 col=mix(pane,iron,max(rib,riv));col=mix(col,vec3(.72,.38,1.0),ed*(.25+.45*pulse));col*=uLit;float out1=gl_FrontFacing?1.0:.62;
   float al=mix((.2+.42*fr)*out1,.93*mix(1.0,.8,1.0-out1),max(rib,riv));al=max(al,ed*.6);gl_FragColor=vec4(col,al);
  ${FOG()}
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 const D=new THREE.Mesh(q,m);D.position.set(DOME.x,DOME.y,DOME.z);D.scale.set(DOME.r,DOME.r*DOME.sq,DOME.r);D.renderOrder=4;D.name='dome';G.scene.add(D);
 /* the iron feet that hold it down stay standing afterwards */
 const M=Mark(G,W,'domefeet');for(let i=0;i<22;i++){const a=i/22*6.28319,x=DOME.x+Math.sin(a)*DOME.r,z=DOME.z+Math.cos(a)*DOME.r,h=heightAt(x,z);if(!open(x,z,3)||x>400)continue;const tilt=.12;M.rock(box(4.6,11,3.2).toNonIndexed(),(px,py,pz,nx,ny)=>blend('#2e2840','#6a6080',ny*.4+.3+py/22+noise(px,py)*.2),{p:[x,h+2,z],r:[0,a,0]});M.rock(box(5.6,1.2,4.2),'#8a7a9c',{p:[x,h+6.8,z],r:[0,a,0]});for(const s of[-1,1])for(const y of[1,4.4])M.rock(new THREE.OctahedronGeometry(.45),'#b8a4c4',{p:[x+Math.sin(a)*1.6+Math.cos(a)*s*1.5,h+y,z+Math.cos(a)*1.6-Math.sin(a)*s*1.5]});M.glow(box(3,.35,.2),'#a060ff',{p:[x+Math.sin(a)*1.65,h+2.8,z+Math.cos(a)*1.65],r:[0,a,0]});M.solid(x,z,2.6)}M.done();
 let to=0,k=0;const set=(v,now)=>{to=v?1:0;if(now)k=to};const dome={get isOpen(){return to===1},get mesh(){return D},
  open(now){if(to&&!now)return;set(1,now);const w=G.save.d.world=G.save.d.world||{};w.dome=1},close(){set(0,true)},
  update(dt){if(k<to){k=Math.min(1,k+dt/6)}uOpen.value=k;D.visible=k<1;if(G.sky&&G.sky.isNight!==undefined)uLit.value+=((G.sky.isNight?.45:1)-uLit.value)*Math.min(1,dt*.5)}};
 G.on('domeDown',()=>dome.open());G.on('newgame',()=>set(0,true));G.on('loaded',()=>{const d=G.save.d;set(!!(d.world&&d.world.dome||d.flags&&(d.flags.domeDown||d.flags.dome)),true)});
 G.on('ready',()=>{const s=G.sky,f=s&&s.domeDown;if(f)s.domeDown=function(){dome.open();return f.apply(s,arguments)}});return dome}
