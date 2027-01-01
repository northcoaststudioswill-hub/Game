/* Shared shader bits for the land: a small generated noise texture, haze that never quite hides far landmarks, and the two landmark stones. */
import {THREE,toon} from '../core/kit.js';import {noise} from '../core/height.js';
let NT=null;
export function noiseTex(){if(NT)return NT;const n=128,d=new Uint8Array(n*n*4);
 /* tileable: blend four shifted copies of the valley's own noise */
 const tile=(x,y,f,o)=>{const u=x/n,v=y/n,s=(a,b)=>noise(a*f+o,b*f+o*1.7);return (s(u,v)*(1-u)+s(u-1,v)*u)*(1-v)+(s(u,v-1)*(1-u)+s(u-1,v-1)*u)*v};
 const st=(v)=>Math.max(0,Math.min(255,(v-.5)*1.55*255+127));
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4;d[k]=st(tile(i,j,6,11)*.6+tile(i,j,14,37)*.4);d[k+1]=st(tile(i,j,24,71)*.65+tile(i,j,48,5)*.35);d[k+2]=st(tile(i,j,10,93));d[k+3]=255}
 NT=new THREE.DataTexture(d,n,n);NT.wrapS=NT.wrapT=THREE.RepeatWrapping;NT.magFilter=THREE.LinearFilter;NT.minFilter=THREE.LinearMipmapLinearFilter;NT.generateMipmaps=true;NT.anisotropy=2;NT.needsUpdate=true;return NT}
export const U={uN:{value:null},uT:{value:0},uView:{value:300},uHaze:{value:.8}};
/* the sky patches three's fog text with its own mist and far hills; if it has not, use a plain fog that stops short of hiding everything */
export const skyFog=()=>!!THREE.ShaderChunk.__sproutFog,FOG=()=>skyFog()?'#include <fog_fragment>':PLAIN,fogU=()=>{const o={},f=THREE.UniformsLib.fog;for(const k in f)o[k]=/^fog/.test(k)?{value:f[k].value&&f[k].value.clone?f[k].value.clone():f[k].value}:f[k];return o};
const PLAIN=`#ifdef USE_FOG
 #ifdef FOG_EXP2
  float fogFactor=1.0-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
 #else
  float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
 #endif
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,min(fogFactor,uHaze));
#endif`;
/* far: how much of a landmark's own colour survives the haze */
export function patch(m,{vHead='',vBody='',fHead='',fColor='',key,far=0}){U.uN.value=noiseTex();
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=`#define NRM ${m.isMeshBasicMaterial?'vec3(0.0,1.0,0.0)':'normal'}\n`+'uniform float uView;uniform float uT;varying vec3 vWP;varying vec3 vWN;\n'+vHead+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.0)).xyz;vWN=NRM;\n'+vBody);
  s.fragmentShader='uniform sampler2D uN;uniform float uHaze;uniform float uT;varying vec3 vWP;varying vec3 vWN;\n'+fHead+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+fColor).replace('#include <fog_fragment>',far?`vec3 clearC=gl_FragColor.rgb;\n${FOG()}\ngl_FragColor.rgb=mix(gl_FragColor.rgb,clearC,${far.toFixed(2)}*smoothstep(90.0,320.0,length(vWP-cameraPosition)));`:FOG())};
 m.customProgramCacheKey=()=>'sw-'+key;return m}
/* built stone: courses of blocks drawn from world position, so any wall gets them for free */
export const BRICK=patch(toon(),{key:'brick',far:.34,fColor:`{vec3 n=abs(vWN);vec2 q=n.y>.7?vWP.xz*.8:vec2(dot(vWP.xz,normalize(vec2(-vWN.z,vWN.x)+1e-4)),vWP.y);
 float row=floor(q.y/.85);vec2 b=vec2(q.x/1.7+mod(row,2.0)*.5,q.y/.85);vec2 id=floor(b),f=abs(fract(b)-.5);float far=smoothstep(110.0,40.0,length(vWP-cameraPosition));
 float line=max(smoothstep(.455,.49,f.x),smoothstep(.42,.48,f.y));float r=fract(sin(dot(id,vec2(12.98,78.23)))*437.5);
 vec3 t=texture2D(uN,vWP.xz*.07+vWP.y*.05).rgb;diffuseColor.rgb*=(.9+.2*t.r)*(1.0+(r-.5)*.2*far)*(1.0-line*.3*far);}`});
/* natural rock and wood: soft blotches, darker toward the ground-facing sides */
export const ROCK=patch(toon(),{key:'rock',far:.34,fColor:`{vec3 t=texture2D(uN,vWP.xz*.05+vWP.y*.031).rgb;float s=texture2D(uN,vec2(vWP.y*.11,dot(vWP.xz,vec2(.013,.017)))).g;diffuseColor.rgb*=.8+.24*t.r+.16*s;}`});
/* lamps, eyes and runes on landmarks: these cut through the haze best */
export const LAMP=patch(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),{key:'lamp',far:.75});
