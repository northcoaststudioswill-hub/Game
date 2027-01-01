/* Fog that belongs to the sky. Patches three's fog shader text once, so every fogged material in the game gets it for free:
   distance by true range, the sun's glow inside the haze, low mist near the ground, far hills that stay as pale shapes, drifting cloud
   shadows on toon things. The haze has three colours: a near one, a middle one and the horizon's, so far hills look like layers of paper.
   It also carries the wave that runs over a land when its Guardian is lit. Also softens the edge of the shadow map. Import this before any material is compiled. */
import {THREE} from '../core/kit.js';
export const FOG={a:new Float32Array(4)/* sun dir xyz, glow */,b:new Float32Array(4)/* glow rgb, cloud shadow */,c:new Float32Array(4)/* cloud drift xz, far clearness, mist base y */,d:new Float32Array(4)/* mist amount, mist height, -, - */,
 n:new Float32Array(4)/* near haze rgb */,m:new Float32Array(4)/* middle haze rgb */,w:new Float32Array(4)/* wave: centre xz, radius, strength */,wc:new Float32Array(4)/* wave rgb */};
const U={uSkyA:{value:FOG.a},uSkyB:{value:FOG.b},uSkyC:{value:FOG.c},uSkyD:{value:FOG.d},uSkyN:{value:FOG.n},uSkyM:{value:FOG.m},uSkyW:{value:FOG.w},uSkyX:{value:FOG.wc}},C=THREE.ShaderChunk;
if(!C.__sproutFog){Object.defineProperty(C,'__sproutFog',{value:1,enumerable:false});
 Object.assign(THREE.UniformsLib.fog,U);for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u&&u.fogColor)Object.assign(u,U)}
 C.fog_pars_vertex=`
#ifdef USE_FOG
 varying float vFogDepth;varying vec4 vSky;uniform vec4 uSkyA,uSkyB,uSkyC,uSkyD,uSkyW,uSkyX;
#endif`;
 C.fog_vertex=`
#ifdef USE_FOG
{vec3 fw=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;vFogDepth=length(fw);vec3 fd=fw/max(vFogDepth,.001);
 float sd=max(dot(fd,uSkyA.xyz),0.);vSky.x=(sd*sd*sd*sd*.75+sd*.25)*uSkyA.w;
 vec2 wp=fw.xz+cameraPosition.xz+uSkyC.xy;float n=sin(wp.x*.023+sin(wp.y*.017)*1.7)+sin(wp.y*.029+sin(wp.x*.013+2.)*1.9);
 vSky.y=smoothstep(.15,1.3,n)*uSkyB.w;
 float wy=fw.y+cameraPosition.y-uSkyC.w;vSky.z=uSkyD.x*exp(-max(wy,0.)*uSkyD.y)*smoothstep(12.,120.,vFogDepth);
 vSky.w=uSkyW.w>0.?length(fw.xz+cameraPosition.xz-uSkyW.xy)-uSkyW.z:99.;}
#endif`;
 C.fog_pars_fragment=`
#ifdef USE_FOG
 uniform vec3 fogColor;varying float vFogDepth;varying vec4 vSky;uniform vec4 uSkyA,uSkyB,uSkyC,uSkyD,uSkyN,uSkyM,uSkyW,uSkyX;
 #ifdef FOG_EXP2
 uniform float fogDensity;
 #else
 uniform float fogNear;uniform float fogFar;
 #endif
#endif`;
 C.fog_fragment=`
#ifdef USE_FOG
{
 #ifdef TOON
 gl_FragColor.rgb*=1.-vSky.y;
 #endif
 if(uSkyW.w>0.){ /* the wave: a bright front, a soft tail, and richer colour once it has passed */
  float w1=smoothstep(-13.,-.4,vSky.w)*(1.-smoothstep(-.4,.9,vSky.w)),w2=1.-smoothstep(-3.,0.,vSky.w),wl=dot(gl_FragColor.rgb,vec3(.3,.55,.15));w1*=w1;
  gl_FragColor.rgb=mix(mix(vec3(wl),gl_FragColor.rgb,1.+.24*w2*uSkyW.w),uSkyX.rgb*(.42+wl*1.7),w1*.78*uSkyW.w)+uSkyX.rgb*w1*w1*w1*.55*uSkyW.w;}
 #ifdef FOG_EXP2
 float ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
 #else
 float ft=clamp((vFogDepth-fogNear)/(fogFar-fogNear),0.,1.);float ff=ft*(.55+.45*ft);
 ff*=1.-uSkyC.z*(1.-smoothstep(fogFar,fogFar*3.2,vFogDepth));
 #endif
 ff=clamp(ff+(1.-ff)*vSky.z,0.,1.);
 #ifdef FOG_EXP2
 vec3 hz=fogColor;
 #else
 float hd=vFogDepth/fogFar;vec3 hz=mix(mix(uSkyN.rgb,uSkyM.rgb,clamp(hd*2.9-.3,0.,1.)),fogColor,clamp(hd*.68-.44,0.,1.));
 #endif
 gl_FragColor.rgb=mix(gl_FragColor.rgb,hz+uSkyB.rgb*vSky.x,ff);
}
#endif`;
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace('return mix( 1.0, shadow, shadowIntensity );','vec2 se=abs(shadowCoord.xy-.5)*2.;return mix(1.0,shadow,shadowIntensity*(1.-smoothstep(.82,.99,max(se.x,se.y))));');
}
