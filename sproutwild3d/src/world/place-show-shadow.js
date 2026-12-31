/* THE DRIVE-IN'S SHADOW (place-show.js): a second, small picture of whoever stands in the light, black on nothing, taken from the lamp. The wall reads it.
   The eye of that picture lies on the ground, not in the lamp: so everybody's feet stand on one line near the bottom of the wall, near the lamp as well as far from it, and nobody is cut off at the knees.
   createShadow(G,{D,W,H,feet}) D metres from the lamp to the wall, W and H the wall, feet how far above its lower edge the ground is
    place(x,y,z,yaw)      where the lamp's foot is, and which way it looks          draw(roots,extra) takes the picture: roots are models or meshes of the game, extra shapes only the wall sees
    extra                 a group in the wall's own metres, 0,0 its middle at the foot line, +x right as you look at it: hands
    snap() keeps this moment as 48 by 27 dots          burn() makes what was kept the burnt pose and answers it as a string of 216 letters          show(string|'')  puts an old one back
    U                     the wall's uniforms          cost {calls,tris} of the last picture */
import {THREE} from '../core/kit.js';
const BW=48,BH=27,AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export function createShadow(G,{D,W,H,feet}){
 const R=G.renderer,low=()=>G.q.low===true,RT=(w,h)=>new THREE.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),rt=RT(384,216),small=RT(BW,BH),scene=new THREE.Scene(),cam=new THREE.Camera(),extra=new THREE.Group(),
  black=new THREE.MeshBasicMaterial({color:'#000000',fog:false,toneMapped:false,side:THREE.DoubleSide}),px=new Uint8Array(BW*BH*4),dots=new Uint8Array(BW*BH),burnt=new THREE.DataTexture(dots,BW,BH,THREE.RedFormat),clear=new THREE.Color(),swap=[],hid=[],cost={calls:0,tris:0};let sprout=null,kept=false;
 burnt.minFilter=burnt.magFilter=THREE.LinearFilter;burnt.unpackAlignment=1;burnt.needsUpdate=true;scene.matrixWorldAutoUpdate=false;cam.matrixAutoUpdate=false;cam.matrixWorldAutoUpdate=false;
 {const n=.3,k=n/D;cam.projectionMatrix.makePerspective(-W/2*k,W/2*k,(H-feet)*k,-feet*k,n,D+2,R.coordinateSystem);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
 extra.visible=false;
 /* the sprouts are bent by their own shader; its plain twin draws them here with alpha 1 */
 const twin=m=>{if(!sprout){const d=m.customDepthMaterial;sprout=new THREE.MeshDepthMaterial();sprout.onBeforeCompile=d.onBeforeCompile;sprout.customProgramCacheKey=d.customProgramCacheKey}return sprout};
 function take(o){if(!o.visible)return;if(o.isMesh||o.isPoints||o.isSprite||o.isLine){const m=o.material;if(!o.isMesh||!m||m.transparent||Array.isArray(m)){o.visible=false;hid.push(o);return}swap.push(o,m);o.material=o.customDepthMaterial&&o.isInstancedMesh?twin(o):black}for(const c of o.children)take(c)}
 const U={uM:{value:rt.texture},uB:{value:burnt},uBk:{value:0},uOn:{value:1},uPic:{value:0},uAmb:{value:new THREE.Color()},uT:{value:0}};
 function shoot(to){const a=R.autoClear,ca=R.getClearAlpha();R.getClearColor(clear);R.setClearColor(0,0);R.autoClear=true;R.setRenderTarget(to);R.render(scene,cam);R.setRenderTarget(null);R.setClearColor(clear,ca);R.autoClear=a}
 return{U,cost,extra,cam,rt,
  place(x,y,z,yaw){cam.matrix.makeRotationY(yaw+Math.PI).setPosition(x,y,z);cam.matrixWorld.copy(cam.matrix);cam.matrixWorldInverse.copy(cam.matrix).invert();extra.matrix.makeRotationY(yaw+Math.PI).setPosition(x+Math.sin(yaw)*(D-.4),y,z+Math.cos(yaw)*(D-.4));extra.matrixAutoUpdate=false},
  draw(roots){const L=scene.children;L.length=0;for(const o of roots)if(o&&o.visible){o.updateMatrixWorld(true);L.push(o)}if(extra.visible){extra.updateMatrixWorld(true);L.push(extra)}for(const o of L)take(o);
   const i=R.info.render,c=i.calls,t=i.triangles;try{shoot(rt);if(this.wish){this.wish=false;shoot(small);kept=true}}finally{for(let k=0;k<swap.length;k+=2)swap[k].material=swap[k+1];for(const o of hid)o.visible=true;swap.length=hid.length=0;L.length=0}cost.calls=i.calls-c;cost.tris=i.triangles-t},
  wish:false,snap(){this.wish=true},get kept(){return kept},drop(){kept=false;this.wish=false},
  burn(){if(!kept)return'';kept=false;R.readRenderTargetPixels(small,0,0,BW,BH,px);let s='',n=0,on=0;for(let i=0;i<BW*BH;i++){const b=px[i*4+3]>127?1:0;on+=b;n=n<<1|b;if(i%6===5){s+=AB[n];n=0}}if(on<12)return'';this.show(s);return s},
  show(s){if(typeof s!=='string'||s.length!==BW*BH/6){dots.fill(0);burnt.needsUpdate=true;return false}for(let i=0;i<s.length;i++){const n=Math.max(0,AB.indexOf(s[i]));for(let k=0;k<6;k++)dots[i*6+k]=n>>(5-k)&1?255:0}burnt.needsUpdate=true;return true},
  get low(){return low()}}}
/* the wall itself: planks painted white by hand, the light of one lamp, a sharp black shadow, and what was burnt into it */
export function wallMat(U){const m=new THREE.MeshBasicMaterial({color:'#ffffff'});m.defines={USE_UV:''};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader='uniform sampler2D uM,uB;uniform float uBk,uOn,uPic,uT;uniform vec3 uAmb;float h1(float n){return fract(sin(n*127.1)*4375.5);}float sh(vec2 p){return texture2D(uM,p).a;}\n'+s.fragmentShader.replace('#include <color_fragment>',`
 {vec2 p=vUv;float row=p.y*13.,id=floor(row),f=fract(row),w=fwidth(row);float x=p.x*3.+h1(id)*3.,bi=floor(x),bf=fract(x),bw=fwidth(x);float fine=1.-smoothstep(.10,.45,w);
  float seam=max((1.-smoothstep(.0,.05+w,min(f,1.-f))),(1.-smoothstep(.0,.012+bw,min(bf,1.-bf))))*fine;float r=h1(id*7.+bi*3.);
  vec3 wood=mix(vec3(.93,.90,.83),vec3(.86,.80,.74),r*.8);wood=mix(wood,vec3(.80,.72,.68),smoothstep(.93,.97,h1(id*3.+bi*11.)));
  float drip=smoothstep(.55,1.,p.y)*smoothstep(.72,1.,sin(p.x*61.+sin(p.x*17.)*3.)*.5+.5);wood*=1.-.10*drip;wood*=1.-.42*seam;
  wood*=mix(vec3(.80,.86,.74),vec3(1.),smoothstep(.0,.10+.05*sin(p.x*40.)*sin(p.x*13.),p.y));
  vec2 e=vec2(.0022,.0039);float s=(sh(p)*2.+sh(p+vec2(e.x,0.))+sh(p-vec2(e.x,0.))+sh(p+vec2(0.,e.y))+sh(p-vec2(0.,e.y)))/6.;s=smoothstep(.30,.62,s)*uPic;
  float b=smoothstep(.30,.70,texture2D(uB,p).r)*uBk;
  vec2 q=(p-vec2(.5,.42))*vec2(1.,.82);float pool=1.-smoothstep(.12,.80,length(q)*1.12);float edge=smoothstep(0.,.03,p.x)*smoothstep(0.,.03,1.-p.x)*smoothstep(0.,.05,1.-p.y);
  float fl=1.-.035*step(.93,fract(sin(floor(uT*11.))*91.7));
  vec3 light=vec3(1.06,.96,.76)*(.40+.78*pool)*mix(.55,1.,edge)*uOn*fl;
  wood*=mix(vec3(1.),vec3(.60,.47,.42),b*.62);
  diffuseColor.rgb=wood*(uAmb*mix(1.-.5*uOn,.12,s*uOn)+light*(1.-s));}`)};m.customProgramCacheKey=()=>'sw-drivein';return m}
