/* The last touch: soft bloom, a light colour grade and a vignette. One scene pass at 4x smoothing, five tiny passes, one final pass. */
import {THREE} from '../core/kit.js';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makePost(renderer,{samples=4}={}){
 const gl=renderer.getContext();if(!renderer.capabilities.isWebGL2||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
 const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));tri.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(tri);quad.frustumCulled=false;const scene=new THREE.Scene();scene.add(quad);scene.matrixWorldAutoUpdate=false;
 /* nobody reads the depth afterwards, so a phone never has to write it out */
 const RT=(d,s)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:d,resolveDepthBuffer:false,samples:s,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
 const main=RT(true,samples),a=RT(false,0),b=RT(false,0),c=RT(false,0),b2=RT(false,0),a2=RT(false,0);
 const mat=(u,f,o)=>new THREE.ShaderMaterial(Object.assign({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,fog:false},o));
 /* bright parts only, at a quarter of the size, 4 soft taps */
 const mB=mat({t:{value:null},px:{value:new THREE.Vector2()},th:{value:.86}},`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));return c*(smoothstep(th,th+.7,l))/(1.+l*.25);}
  void main(){gl_FragColor=vec4((g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.25,1.);}`);
 const mD=mat({t:{value:null},px:{value:new THREE.Vector2()}},`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v-px).rgb+texture2D(t,v+px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c*.125,1.);}`);
 const mU=mat({t:{value:null},k:{value:null},px:{value:new THREE.Vector2()},w:{value:.7}},`varying vec2 v;uniform sampler2D t,k;uniform vec2 px;uniform float w;void main(){vec3 c=texture2D(t,v+vec2(-px.x*2.,0.)).rgb+texture2D(t,v+vec2(px.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,px.y*2.)).rgb+texture2D(t,v+vec2(0.,-px.y*2.)).rgb;
  c+=(texture2D(t,v+vec2(-px.x,px.y)).rgb+texture2D(t,v+px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v-px).rgb)*2.;gl_FragColor=vec4(c/12.*w+texture2D(k,v).rgb,1.);}`);
 const U={t:{value:main.texture},bl:{value:a2.texture},k:{value:.55},sat:{value:1.06},con:{value:.05},vig:{value:.2},sh:{value:new THREE.Color(0,0,0)},hi:{value:new THREE.Color(1,1,1)},asp:{value:1}};
 const mF=mat(U,`varying vec2 v;uniform sampler2D t,bl;uniform float k,sat,con,vig,asp;uniform vec3 sh,hi;
  void main(){vec3 c=texture2D(t,v).rgb;vec3 b=texture2D(bl,v).rgb;c+=b*k;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  c=sqrt(max(gl_FragColor.rgb,0.));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c*=mix(vec3(1.),hi,smoothstep(.3,.9,l));c+=sh*(1.-smoothstep(0.,.6,l));c=mix(c,c*c*(3.-2.*c),con);
  vec2 q=(v-.5)*vec2(min(asp,1.25),min(1./asp,1.25));c*=1.-vig*smoothstep(.22,.85,dot(q,q)*2.2);
  c=max(c,0.);gl_FragColor=vec4(c*c,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}`,{toneMapped:true});
 let W=0,H=0;const sz=new THREE.Vector2();let checked=false,bad=false;
 const pass=(m,rt)=>{quad.material=m;renderer.setRenderTarget(rt);renderer.render(scene,cam)};
 const px=(m,w,h)=>m.uniforms.px.value.set(1/w,1/h);
 return{U,main,get bad(){return bad},size:null,render(world,camera){if(this.size)sz.set(this.size.x,this.size.y);else renderer.getDrawingBufferSize(sz);if(sz.x!==W||sz.y!==H){W=sz.x;H=sz.y;main.setSize(W,H);const s=(r,d)=>r.setSize(Math.max(2,W/d|0),Math.max(2,H/d|0));s(a,4);s(a2,4);s(b,8);s(b2,8);s(c,16);U.asp.value=W/H}
   renderer.setRenderTarget(main);renderer.render(world,camera);
   if(!checked){checked=true;const s=gl.checkFramebufferStatus(gl.FRAMEBUFFER);if(s!==gl.FRAMEBUFFER_COMPLETE||renderer.getContext().isContextLost()){bad=true;renderer.setRenderTarget(null);return false}}
   mB.uniforms.t.value=main.texture;px(mB,W,H);pass(mB,a);
   mD.uniforms.t.value=a.texture;px(mD,a.width,a.height);pass(mD,b);
   mD.uniforms.t.value=b.texture;px(mD,b.width,b.height);pass(mD,c);
   mU.uniforms.t.value=c.texture;mU.uniforms.k.value=b.texture;px(mU,c.width,c.height);pass(mU,b2);
   mU.uniforms.t.value=b2.texture;mU.uniforms.k.value=a.texture;px(mU,b2.width,b2.height);pass(mU,a2);
   pass(mF,null);return true},
  dispose(){for(const r of[main,a,b,c,a2,b2])r.dispose()}}}
