// LIGHT (Vera). Reading the ground IS the game, so the picture is half the control:
//   the sun stands low, ahead and to the right: what rises before you is dark and cool, what falls away is bright and warm, and every crest has an edge of light
//   the grass lies down the slope like brushed fur, so the whole land says which way is down; a gust is a bright band that runs over it before it reaches you
//   two shadows, straight below: hers small (there you land), the big one's a wing. And between them the line's
//   nothing in the world is red except her and the line. Tight = straight and glowing, slack = a grey thread that hangs
// Everything is painted in one go: no lights, no shadow maps, no passes, the ground is drawn once. All colours are picture colours (sRGB).
// Reads only: G.S (Hana) or G.body.s (stand-in). G.look.ground(mesh, water) is the hook; G.look.sun is where the sun stands.
import * as THREE from 'three'; import { createGrass } from './grass.js'; import { hour, dawn, COLOURS } from './hours.js'; import * as LN from '../land/land.js';
export const SUN = new THREE.Vector3(.52, .27, -.81).normalize();
// where one SEES it: lower than where it shines from, so that it stands in the picture and the shapes still have a bright and a dark side
export const DISC = new THREE.Vector3(.21, .125, -.97).normalize();
const AIR = `
uniform vec3 uSun,uDir,uAir,uAirS; uniform vec3 uGlow; uniform float uFar;
vec3 foot(vec3 n){ vec3 h=normalize(vec3(n.x,0.,n.z)); float s=max(0.,dot(h,normalize(vec3(uDir.x,0.,uDir.z)))), a=acos(clamp(dot(h,uDir),-1.,1.)); return mix(uAir,uAirS,s*s*s)+uGlow*(.30*exp(-a*3.6)+.20*exp(-a*14.)); }
vec3 airy(vec3 c, vec3 p, float far){ vec3 v=p-cameraPosition; float d=length(v); return mix(c, foot(v/d), 1.-exp(-pow(d/far,1.35))); }`;
const LAND = `uniform vec3 uBase,uLit,uMid,uShade,uDeep,uKid,uHer,uHerD; uniform float uKidH,uHerS,uTight;${AIR}
vec3 land(vec3 N){ float s=dot(N,uSun); return mix(mix(uDeep,uShade,smoothstep(-.35,.02,s)), mix(uMid,uLit,smoothstep(.18,.52,s)), smoothstep(-.03,.24,s)); }
vec3 deepen(vec3 c, vec3 p, float s, float w){ float d=smoothstep(20.,38.,uBase.x+p.z*uBase.y-uBase.z*p.x*p.x-p.y)*smoothstep(3.,12.,p.y); return mix(c,mix(uDeep*.80,mix(uAir,uLit,.35),.04+.46*smoothstep(.12,.52,s)+.10*w),d*.94); }
// two shadows and the line between them, straight below
vec3 shades(vec3 c, vec3 p){ vec2 q=p.xz, k=q-uKid.xz; float d=distance(p,cameraPosition), kr=.55+uKidH*.045, ks=1.-smoothstep(kr*.45,kr,length(k)); c=mix(c,c*vec3(.30,.33,.46),ks*mix(.92,.62,smoothstep(0.,40.,uKidH)));
  if(uHerS>.01){ vec2 e=q-uHer.xz, f=uHerD.xz; vec2 o=vec2(e.x*-f.y+e.y*f.x, dot(e,f))/uHerS; float ax=abs(o.x), wing=1.-smoothstep(.0,.10,abs(o.y+ax*ax*.55-.02)-(.26*(1.-ax*ax*.9))), body=1.-smoothstep(.10,.2,length(o*vec2(1.,.34)+vec2(0.,.05))); float a=max(wing*step(ax,1.03),body); c=mix(c,c*vec3(.36,.38,.52),a*.8);
    vec2 ab=uHer.xz-uKid.xz; float t=clamp(dot(k,ab)/max(dot(ab,ab),1e-3),0.,1.), dl=length(k-ab*t); c*=1.-.34*uTight*(1.-smoothstep(.05,.16+d*.002,dl)); } return c; }`;
export default G => {
  const low = G.quality === 'low', C = h => ({ value: new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace) }), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  // noise: fine blades in R, broad clouds in G. Baked once, 256 square, repeats
  const n = 256, px = new Uint8Array(n * n * 4), h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, val = (x, y, p, s) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = q => ((q % p) + p) % p; return (h(w(X), w(Y), s) * (1 - u) + h(w(X + 1), w(Y), s) * u) * (1 - v) + (h(w(X), w(Y + 1), s) * (1 - u) + h(w(X + 1), w(Y + 1), s) * u) * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; px[k] = h(x, y, 3) * 255; px[k + 1] = (val(x / 64, y / 64, 4, 1) * .55 + val(x / 32, y / 32, 8, 2) * .3 + val(x / 16, y / 16, 16, 4) * .15) * 255; px[k + 2] = val(x / 4, y / 4, 64, 5) * 255; px[k + 3] = 255; }
  const tex = new THREE.DataTexture(px, n, n); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
  const U = { uSun: { value: SUN }, uDir: { value: DISC }, uFar: { value: 900 }, uStars: { value: 0 }, uSize: { value: .062 }, uThere: { value: 1 }, uT: { value: 0 }, uNoise: { value: tex }, uWind: { value: V(.35, 0, -.94) },
    uKid: { value: V() }, uKidH: { value: 0 }, uHer: { value: V(0, -999, 0) }, uHerD: { value: new THREE.Vector3(0, 0, -1) }, uHerS: { value: 0 }, uTight: { value: 0 } };
  // the mountain without its waves: whatever lies far below that is DEPTH, and depth has its own colour, however the sun stands: not down there
  U.uBase = { value: V() }; const base = () => { const v = [], d = LN.LAND?.drop || 0, k = LN.LAND?.back || 0; for (let z = -20; z > -1080; z -= 23) for (let x = -80; x <= 80; x += 16) v.push(LN.height(x, z) - z * d + k * x * x); v.sort((a, b) => a - b); U.uBase.value.set(v[v.length >> 1], d, k); };
  const NAME = n => 'u' + n[0].toUpperCase() + n.slice(1); for (const n of COLOURS) U[NAME(n)] = C('#ffffff');
  const ground = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 p,n; void main(){ p=position; n=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p,n; uniform sampler2D uNoise; uniform vec3 uRim,uGust,uWind; uniform float uT;${LAND}
void main(){
  vec3 N=normalize(n), v=normalize(cameraPosition-p); float d=distance(p,cameraPosition), steep=length(N.xz);
  // which way is down: the blades lie that way. A few looks along the slope smear fine noise into fur
  vec2 down=N.xz/max(steep,.02), q=p.xz; float fur=0.; const int K=${low ? 3 : 5}; for(int i=0;i<K;i++) fur+=texture2D(uNoise,(q-down*float(i)*.34)*.055).r; fur/=float(K); float near=exp(-d*.016);
  float s=dot(N,uSun), l=smoothstep(-.10,.62,s);      // -: turned away, 1: full in the sun
  vec3 c=land(N);
  float wide=texture2D(uNoise,q*.0031).g; c*=mix(.74+.42*wide+.16*texture2D(uNoise,q*.013).g,.93+.14*wide,l);      // shade is alive: clouds of darker and lighter grass, never as bright as flat ground
  c*=1.+(fur-.5)*(.95*near+.10)*smoothstep(.03,.22,steep)*(1.-.75*smoothstep(.5,.8,steep));
  // the gust: bands that run with the wind, brighter where the blades bend towards the sun
  vec2 w=q*.0062-uWind.xz*uT*.085; float g=smoothstep(.54,.74,texture2D(uNoise,w*vec2(1.6,.9)).g); c=mix(c,mix(c*1.12,uGust,.34*l),g*.65*(.25+.75*l));
  // the edge of a crest: there one lets go
  float rim=pow(1.-max(dot(N,v),0.),5.)*smoothstep(8.,60.,d); c=mix(c,uRim,rim*.62*smoothstep(-.05,.3,s));
  c=deepen(c,p,s,wide);
  c=shades(c,p);
  gl_FragColor=vec4(airy(c,p,uFar),1.);
}` });
  const water = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader: `varying vec3 p; uniform sampler2D uNoise; uniform vec3 uSea,uSeaS; uniform float uT;${AIR}
void main(){ vec3 v=p-cameraPosition; float d=length(v); vec2 a=normalize(v.xz), s=normalize(uDir.xz); float road=pow(max(dot(a,s),0.),90.), r=texture2D(uNoise,p.xz*.004+uT*.004).b*texture2D(uNoise,p.xz*.0013-uT*.003).g; vec3 c=mix(uSea,uSeaS,clamp(road*(.35+r*2.2),0.,1.)); c*=.9+.25*texture2D(uNoise,p.xz*.0007+uT*.002).g; gl_FragColor=vec4(airy(c,p,uFar*4.),1.); }` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=q.xyww; }',
    fragmentShader: `varying vec3 d; uniform sampler2D uNoise; uniform vec3 uTop,uLow,uDisc; uniform float uT,uStars,uSize,uThere;${AIR}
float h2(vec2 q){ q=fract(q*vec2(123.34,345.45)); q+=dot(q,q+34.345); return fract(q.x*q.y); }
void main(){ vec3 n=normalize(d); float e=max(n.y,0.), a=acos(clamp(dot(n,uDir),-1.,1.)); vec3 g=uGlow*(.30*exp(-a*3.6)+.20*exp(-a*14.)), c=mix(uLow,uTop,smoothstep(.04,.62,e))+g; c=mix(foot(n),c,smoothstep(0.,.13,e));
  if(uStars>.01){ vec2 q=vec2(atan(n.x,-n.z)*sqrt(max(.05,1.-n.y*n.y)),n.y)*46., f=fract(q)-.5; float h=h2(floor(q)); vec2 o=(vec2(h2(floor(q)+7.),h2(floor(q)+13.))-.5)*.7; float w2=fwidth(q.x)*.75+.03; c+=vec3(.80,.88,1.)*uStars*step(.80,h)*smoothstep(w2+.05,w2*.3,length(f-o))*(.35+.65*fract(h*57.))*smoothstep(.02,.22,n.y)*(.8+.2*sin(uT*2.+h*90.)); }
  float m=atan(n.x,-n.z), b=texture2D(uNoise,vec2(m*.5+uT*.0006,e*3.1)).g; c=mix(c,uDisc,smoothstep(.56,.70,b)*smoothstep(.0,.05,e)*smoothstep(.5,.16,e)*.34);      // long thin clouds
  float w=fwidth(a)+1e-5; c=mix(c,uDisc,uThere*(1.-smoothstep(uSize-w,uSize+w,a))); gl_FragColor=vec4(c,1.); }` })); sky.frustumCulled = false; sky.renderOrder = 9; G.scene.add(sky); G.scene.background = null;
  // THE LINE: a ribbon that always faces us, never thinner than two dots
  const M = 28, lp = new Float32Array(M * 6), la = new Float32Array(M * 2), li = []; for (let i = 0; i < M - 1; i++) { const a = i * 2; li.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } for (let i = 0; i < M; i++) { la[i * 2] = -1; la[i * 2 + 1] = 1; } const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage)); lg.setAttribute('s', new THREE.BufferAttribute(la, 1)); lg.setIndex(li);
  const line = new THREE.Mesh(lg, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { uTight: U.uTight, uT: U.uT, uForce: { value: 0 } }, vertexShader: 'attribute float s; varying float k; void main(){ k=s; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'varying float k; uniform float uTight,uForce; void main(){ float a=1.-abs(k); vec3 c=mix(vec3(.33,.27,.28),mix(vec3(.86,.13,.08),vec3(1.,.62,.36),clamp(uForce*.22,0.,1.)*smoothstep(.2,.9,a)),uTight); gl_FragColor=vec4(c,smoothstep(0.,.35,a)*mix(.75,1.,uTight)); }' })); line.frustumCulled = false; line.renderOrder = 12; line.visible = false; G.scene.add(line);
  const grass = createGrass(G, U, LAND); const a = V(), b = V(), p = V(), q = V(), dir = V(), side = V(), was = V(); let tight = 0, force = 0, free = 0;
  // where in the day: S.way (Hana, sim/day.js), and how far down. At every new way the mountain may be another one (Moss), so it is measured again. At the farewell the sun comes up by itself, in eight seconds
  const h0 = {c: {}}, tint = new THREE.Color(1, 1, 1); let run = 0, forced = G.params?.has?.('run') ? +G.params.get('run') || 0 : null, at = 0, set = -1, fixed = null, rise = 0, up = false; G.events.on('again', () => { up = false; rise = 0; set = -1; base(); grass.again(); }); G.events.on('farewell', () => { up = true; }); base();
  const dirTo = (v, az, y) => { const k = Math.sqrt(1 - y * y); v.set(Math.sin(az) * k, y, -Math.cos(az) * k); };
  function light(z, real) { const way = forced ?? G.S?.way ?? 0; if (way !== run) { run = way; set = -1; } if (up && rise < 1) { rise = Math.min(1, rise + real / 8); if (set >= 0) set = at + 1; } const want = Math.min(1, Math.max(0, -z / (100 - (LN.LAST ?? -1080)))); at = set === -1 ? want : at + (want - at) * (1 - Math.exp(-1.2 * real)); if (fixed !== null) at = fixed; if (Math.abs(at - set) < 1e-4) return; set = at; dawn(hour(run, at, h0), rise); for (const n of COLOURS) U[NAME(n)].value.setRGB(...h0.c[n], THREE.LinearSRGBColorSpace); U.uGlow.value.multiplyScalar(h0.g); dirTo(SUN, ...h0.sun); dirTo(DISC, h0.see[0], h0.see[1]); U.uSize.value = h0.see[2]; U.uThere.value = h0.see[3]; U.uFar.value = h0.far; U.uStars.value = h0.stars; tint.copy(U.uTint.value); }
  light(0, 1); set = -1;
  return {
    sun: SUN, disc: DISC, U, tint, line, get run() { return run; }, set run(v) { forced = v; set = -1; }, get hour() { return run + at; }, set hour(v) { fixed = v === null ? null : v - Math.floor(v); forced = v === null ? null : Math.floor(v); set = -1; }, get dawn() { return rise; }, set dawn(v) { v = Math.min(1, Math.max(0, +v || 0)); if (v !== rise) { rise = v; set = set < 0 ? -1 : at + 1; } }, get far() { return U.uFar.value; }, get night() { return U.uStars.value; }, sky, grass, ground(mesh, sea) { mesh.material = ground; if (sea) sea.material = water; },
    frame(dt, real) {
      const S = G.S || G.body?.S, o = S?.body?.p ? S.body.p : G.body?.s, H = S?.her, e = k => 1 - Math.exp(-k * real), land = S?.land?.height || G.height; if (!o) return; U.uT.value += dt; U.uKid.value.set(o.x, o.y, o.z); const gy = land ? land(o.x, o.z) : o.y; U.uKidH.value = Math.max(0, o.y - gy); grass.frame(o.x, o.z); light(o.z, real);
      const on = !!H?.p; if (on) { U.uHer.value.set(H.p.x, H.p.y, H.p.z); const vx = H.v?.x || 0, vz = H.v?.z || 0, l = Math.hypot(vx, vz); if (l > .5) { dir.set(vx / l, 0, vz / l); U.uHerD.value.lerp(dir, e(6)).normalize(); } U.uHerS.value = H.size || 4.2; } else U.uHerS.value = 0;
      const T = H?.T ?? 0, want = S?.hold && (H?.planted || T > 0) ? 1 : 0; tight += (want - tight) * e(want ? 30 : 9); force += (T - force) * e(14); U.uTight.value = tight; line.material.uniforms.uForce.value = force; line.visible = on; if (!on) return;
      const hand = G.child?.hand; if (hand) a.copy(hand); else a.set(o.x, o.y + 1.15, o.z); const foot = G.herBody?.knot || G.her?.knot; if (foot) b.copy(foot); else b.set(H.p.x, H.p.y, H.p.z); /* he has let go: the end runs out of his hand and trails behind her */ free = S?.last === 'gone' ? Math.min(1, free + real / 1.3) : 0; if (free > 0) { const f = free * free * (3 - 2 * free), vx = H.v?.x || 0, vy = H.v?.y || 0, vz = H.v?.z || 0, vl = Math.hypot(vx, vy, vz) || 1, w = Math.min(1, vl / 12); q.set(b.x - vx / vl * 15 * w + Math.sin(U.uT.value * 1.7) * .8, b.y - 14 * (1 - w * .55) + Math.sin(U.uT.value * 2.3) * .5, b.z - vz / vl * 15 * w); a.lerp(q, f); } const L = a.distanceTo(b), sag = (1 - tight) * Math.min(6, L * .16), eye = G.camera.position; dir.copy(b).sub(a).normalize(); was.copy(a);
      for (let i = 0; i < M; i++) { const u = i / (M - 1), y = Math.sin(u * Math.PI) * -sag, hum = tight * Math.sin(u * Math.PI * 3) * Math.sin(U.uT.value * 90) * Math.min(.03, force * .008); p.copy(a).lerp(b, u); p.y += y; q.copy(eye).sub(p); const wd = Math.max(.028, q.length() * .0021) * (1 + tight * .5); side.crossVectors(dir, q).normalize(); p.addScaledVector(side, hum); const k = i * 6; lp[k] = p.x - side.x * wd; lp[k + 1] = p.y - side.y * wd; lp[k + 2] = p.z - side.z * wd; lp[k + 3] = p.x + side.x * wd; lp[k + 4] = p.y + side.y * wd; lp[k + 5] = p.z + side.z * wd; } lg.attributes.position.needsUpdate = true;
    } };
};
