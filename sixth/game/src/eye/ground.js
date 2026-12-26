// What one sees of the ground (Ada). One grid, dense near the hill, displaced by the same formula the physics uses. Low sun, furrows and mown stripes: they bend over the slope, so one reads it without thinking.
import * as THREE from 'three';
import { GLSL, uniforms, push, shape, base, height } from '../hill/shape.js';
import { SUN, LIGHT, LIGHT_GLSL, setHour } from './light.js';
export { SUN };
const NT = 16;
export default function create(G) {
  const R = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: G.quality !== 'low', powerPreference: 'high-performance' }); G.renderer = R; R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
  const U = { ...uniforms, ...LIGHT, uC: { value: new THREE.Vector2() }, uT: { value: Array.from({ length: NT }, () => new THREE.Vector4(0, -999, 0, .001)) }, uTime: { value: 0 }, uR: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) } }, q = G.quality, steps = q === 'high' ? 12 : q === 'medium' ? 7 : 4;
  // grid: cells .28 m at the hill, growing outwards to 420 m
  const n = q === 'high' ? 230 : q === 'medium' ? 170 : 120, pos = new Float32Array((n + 1) ** 2 * 3), idx = []; const f = u => Math.sign(u) * (Math.abs(u) * 17 + Math.pow(Math.abs(u), 5.5) * 403);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const k = (j * (n + 1) + i) * 3; pos[k] = f(i / n * 2 - 1); pos[k + 2] = f(j / n * 2 - 1); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const common = `precision highp float; ${GLSL} ${LIGHT_GLSL}`;
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: `${GLSL} uniform vec2 uC; varying vec3 vP; void main(){ vec2 p=position.xz+uC; vP=vec3(p.x,groundAt(p),p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: `${common} varying vec3 vP; uniform vec4 uT[${NT}]; uniform vec4 uR[6];   // rings where flying things will land: x, z, radius, strength
 uniform float uTime;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      float band(float x,float w){ float a=abs(fract(x)-.5)*2., d=fwidth(x)*2.; return mix(smoothstep(w-d,w+d,a),1.-w,clamp(d*1.2,0.,1.)); }
      void main(){ vec2 p=vP.xz; float e=.1, y=groundAt(p); vec3 N=normalize(vec3(groundAt(p-vec2(e,0))-groundAt(p+vec2(e,0)),2.*e,groundAt(p-vec2(0,e))-groundAt(p+vec2(0,e))));
        vec3 V=cameraPosition-vP; float dist=length(V); V/=dist; float bh=bumpAt(p)/max(abs(uHill.z),1.);
        // fields: big patches of meadow, hay, plough; inside each, stripes that follow its own direction
        vec2 cell=floor(p/64.+.12*sin(p.yx*.031)); float kind=hash(cell), a=floor(hash(cell+7.)*4.)*.785; vec2 dir=vec2(cos(a),sin(a)); float s=dot(p,dir);
        vec3 col=mix(vec3(.17,.36,.07),vec3(.30,.44,.08),noise(p*.11)); if(kind>.62) col=mix(vec3(.78,.50,.11),vec3(.88,.62,.17),noise(p*.2)); else if(kind>.44) col=vec3(.36,.17,.09);
        float mown=band(s/7.,.5), fur=band(s/(kind>.44&&kind<=.62?.9:1.75),kind>.44&&kind<=.62?.42:.86); col*=mix(.86,1.1,mown); col*=mix(.74,1.04,fur); col*=.92+.16*noise(p*2.3);
        // height rings on the hill itself, thin, like on a map: they say how steep it is
        float ring=band((y-landAt(p))/.8,.93), on=smoothstep(.05,.22,abs(bh)); col=mix(col,col*.55,(1.-ring)*on*.75);
        float L=max(dot(N,uSun),0.), sh=1.; vec3 q=vP+N*.05; if(length(p-uHill.xy)<uHill.w*9.) for(int i=1;i<=${steps};i++){ float t=float(i*i)*${(30 / (steps * steps)).toFixed(4)}; vec3 r=q+uSun*t; sh=min(sh,clamp(1.+(r.y-groundAt(r.xz))*(4./t),0.,1.)); }
        for(int i=0;i<${NT};i++){ vec4 b=uT[i]; vec3 o=b.xyz-vP; float t=dot(o,uSun), d=length(o-uSun*t); if(t>-.1) sh*=mix(smoothstep(b.w*.55,b.w*1.05+t*.05,d),1.,clamp(t/26.,0.,.8)); sh*=1.-.45*smoothstep(b.w*1.5,b.w*.3,length(o.xz))*step(abs(o.y),b.w*2.2); }
        vec3 o=lit(col,N,sh); o+=uKey*.42*pow(1.-max(dot(N,V),0.),4.)*.22*sh*max(dot(-V,uSun),0.);
        for(int i=0;i<6;i++){ vec4 b=uR[i]; if(b.w<.01) continue; float d=length(p-b.xy); float rr=smoothstep(.16,.05,abs(d-b.z))+smoothstep(.09,.03,abs(d-b.z*.45))*.6; o=mix(o,vec3(1.9,1.5,.75)*(1.-.4*uNight),clamp(rr*b.w,0.,1.)); }
        gl_FragColor=vec4(tone(mix(o,skyAt(normalize(-V*vec3(1,0,1)+vec3(0,.02,0))),fogAt(dist))),1.); }` });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; G.scene.add(mesh);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `precision highp float; ${LIGHT_GLSL} varying vec3 d; void main(){ vec3 e=normalize(d), c=skyAt(e); vec3 q=floor(e*140.); float h=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5); c+=vec3(.9,.92,1.)*uNight*smoothstep(.996,1.,h)*smoothstep(.02,.3,e.y); gl_FragColor=vec4(tone(c),1.); }` })); sky.frustumCulled = false; sky.renderOrder = -1; G.scene.add(sky);
  // poppies and stalks: they stand on the ground and lift and lean when the hill passes under them
  const M = q === 'high' ? 5200 : q === 'medium' ? 3000 : 1500, S = 90, fl = new THREE.InstancedBufferGeometry(), stalk = new THREE.ConeGeometry(.022, .46, 3, 1).translate(0, .23, 0), head = new THREE.IcosahedronGeometry(.075, 0).translate(0, .46, 0), P = [], C = [];
  for (const [k, gg] of [[0, stalk.toNonIndexed()], [1, head.toNonIndexed ? head.toNonIndexed() : head]]) { const a = gg.attributes.position; for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); C.push(k); } }
  fl.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fl.setAttribute('k', new THREE.Float32BufferAttribute(C, 1)); const I = new Float32Array(M * 4); for (let i = 0; i < M; i++) I.set([Math.random() * S * 2, Math.random() * S * 2, .7 + Math.random() * .9, Math.random()], i * 4); fl.setAttribute('i', new THREE.InstancedBufferAttribute(I, 4)); fl.instanceCount = M;
  const fm = new THREE.Mesh(fl, new THREE.ShaderMaterial({ uniforms: U, vertexShader: `${GLSL} uniform vec2 uC; uniform float uTime; attribute float k; attribute vec4 i; varying float vk,vd,vr; varying vec3 vw; void main(){ vec2 c=uC+mod(i.xy-uC,${(S * 2).toFixed(1)})-${S.toFixed(1)}; float e=.2,y=groundAt(c); vec2 sl=vec2(groundAt(c+vec2(e,0))-y,groundAt(c+vec2(0,e))-y)/e; vec3 p=position*i.z; vec2 w=vec2(sin(uTime*1.7+c.x*.3+c.y*.2),cos(uTime*1.3+c.y*.4))*.06; p.xz+=(w-sl*.55)*p.y; float edge=smoothstep(${S.toFixed(1)},${(S * .7).toFixed(1)},max(abs(c.x-uC.x),abs(c.y-uC.y))); p*=edge; vw=vec3(c.x,y,c.y)+p; vk=k; vr=i.w; vd=distance(vw,cameraPosition); gl_Position=projectionMatrix*viewMatrix*vec4(vw,1.); }`,
    fragmentShader: `precision highp float; ${LIGHT_GLSL} varying float vk,vd,vr; varying vec3 vw; void main(){ vec3 c=vk>.5?(vr<.6?vec3(1.15,.20,.10):vr<.85?vec3(1.1,.85,.25):vec3(.95,.9,.85)):vec3(.30,.42,.12); c=lit(c,vec3(0,1,0),1.)*.8; vec3 V=normalize(vw-cameraPosition); gl_FragColor=vec4(tone(mix(c,skyAt(normalize(V*vec3(1,0,1)+vec3(0,.02,0))),fogAt(vd))),1.); }` })); fm.frustumCulled = false; G.scene.add(fm);
  const lights = { sun: new THREE.DirectionalLight(0xffd8a0, 3.1), sky: new THREE.HemisphereLight(0xc6cdf0, 0x9a7440, 2.3) }; G.scene.add(lights.sun, lights.sky); const fixed = G.params.get('hour');
  let ratio = 1; return {
    resize(w, h) { const px = q === 'high' ? 2600000 : q === 'medium' ? 1100000 : 520000; ratio = Math.min(devicePixelRatio || 1, Math.sqrt(px / (w * h))); R.setPixelRatio(ratio); R.setSize(w, h, false); },
    frame(dt) { setHour(fixed != null ? +fixed : G.day ? G.day.t : .72, lights); U.uTime.value += dt; push(); U.uC.value.set(shape.x, shape.z); sky.position.copy(G.camera.position); const l = G.things.list || [], gv = G.hill.tune?.g || 22; let k = 0; for (const t of l) { if (k > 5) break; if (!(t.air > .12)) continue; const H = G.hill, Y = height(H.pos.x, H.pos.z), up = t.pos.y - Math.min(Y, t.pos.y - .5), T = (t.vel.y + Math.sqrt(Math.max(0, t.vel.y * t.vel.y + 2 * gv * up))) / gv; if (T < .1 || Math.hypot(t.pos.x - H.pos.x, t.pos.z - H.pos.z) > 40) continue; U.uR.value[k++].set(t.pos.x + t.vel.x * T, t.pos.z + t.vel.z * T, (t.r || .8) * .9 + T * 1.5, Math.min(1, (t.air - .1) * 6) * .95); } for (; k < 6; k++) U.uR.value[k].w = 0; for (let i = 0; i < NT; i++) { const t = l[i], v = U.uT.value[i]; if (t) v.set(t.pos.x, t.pos.y + (t.lift || 0), t.pos.z, t.r || .8); else v.set(0, -999, 0, .001); } },
    draw() { R.render(G.scene, G.camera); }, base,
  };
}
