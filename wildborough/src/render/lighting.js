// Lighting, sky dome, environment reflections and the day/night palette.
import * as THREE from 'three';
import { nightGlow, roomGlass, PALETTE } from './materials.js';
import { clamp, lerp, smoothstep } from '../core/util.js';

// Key times of day → sky/sun colours. Interpolated through the day.
const KEYS = [
  { h: 0, top: '#101A33', hor: '#2A3557', sun: '#5D6FA8', sunI: 0.0, hemi: 0.46, amb: '#5A6CA0', fog: '#1E2A47' },
  { h: 5, top: '#24305A', hor: '#7C6A8A', sun: '#E89A7A', sunI: 0.1, hemi: 0.4, amb: '#8B7FA8', fog: '#5C5878' },
  { h: 6.5, top: '#6F9CC4', hor: '#F2C8A0', sun: '#FFC58F', sunI: 1.3, hemi: 0.62, amb: '#F0C9A8', fog: '#E8CDB0' },
  { h: 9, top: '#5E9CCB', hor: '#D9E6E3', sun: '#FFF0D6', sunI: 2.3, hemi: 0.72, amb: '#DDE6E0', fog: '#CFDDD8' },
  { h: 15, top: '#5899C9', hor: '#DDE7DF', sun: '#FFF2DC', sunI: 2.4, hemi: 0.72, amb: '#E2E8DE', fog: '#D3DFD6' },
  { h: 17, top: '#5689BE', hor: '#EBD6B8', sun: '#FFD9A0', sunI: 2.0, hemi: 0.68, amb: '#EFD6BA', fog: '#DFCDB4' },
  { h: 18.3, top: '#4E68A6', hor: '#F6AE74', sun: '#FF9A58', sunI: 1.4, hemi: 0.6, amb: '#F2BC98', fog: '#E2A883' },
  { h: 19.5, top: '#2A3568', hor: '#D9807C', sun: '#E07A6A', sunI: 0.35, hemi: 0.45, amb: '#A88CAA', fog: '#7E6680' },
  { h: 21, top: '#14203E', hor: '#3A4470', sun: '#6C7CB8', sunI: 0.0, hemi: 0.46, amb: '#5E6EA4', fog: '#26314F' },
  { h: 24, top: '#101A33', hor: '#2A3557', sun: '#5D6FA8', sunI: 0.0, hemi: 0.46, amb: '#5A6CA0', fog: '#1E2A47' },
];
const tmpA = new THREE.Color(), tmpB = new THREE.Color();
function sample(h, key) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].h <= h) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = (h - a.h) / (b.h - a.h);
  if (typeof a[key] === 'number') return lerp(a[key], b[key], t);
  return tmpA.set(a[key]).lerp(tmpB.set(b[key]), t).clone();
}

export function createLighting(renderer, scene) {
  const gC = new THREE.Color();
  const hemi = new THREE.HemisphereLight('#DDE6E0', '#8A7A62', 0.8);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFF0D6', 2.2);
  sun.castShadow = true;
  const mobile = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent);
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  const S = 34; Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 160 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3;
  scene.add(sun); scene.add(sun.target);
  const moonFill = new THREE.DirectionalLight('#7F95D6', 0.0); scene.add(moonFill); moonFill.position.set(-40, 60, 30);

  // Sky dome: vertical gradient + soft sun disc + horizon haze bands.
  const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, night: { value: 0 }, moonDir: { value: new THREE.Vector3(0, 1, 0) }, fogC: { value: new THREE.Color() }, dusk: { value: 0 }, cloud: { value: 0 }, time: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; gl_Position.z = gl_Position.w*0.9999; }`,
    fragmentShader: `uniform vec3 top,hor,sunDir,sunCol,moonDir,fogC; uniform float night,dusk,cloud,time; varying vec3 vP;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5); }
      float h31(vec3 p){ return fract(sin(dot(p, vec3(41.3,289.1,157.7)))*43758.5); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ return vn(p)*.5 + vn(p*2.1+3.1)*.27 + vn(p*4.3+7.7)*.15 + vn(p*8.9+1.3)*.08; }
      void main(){ vec3 d = normalize(vP); float y = max(d.y, 0.);
        vec2 az = normalize(d.xz + 1e-4), sz = normalize(sunDir.xz + 1e-4); float toSun = dot(az, sz)*.5+.5, sd = max(dot(d, sunDir), 0.);
        // three washes: horizon, middle air, zenith; at dusk the side away from the sun goes violet, the sun's side burns
        vec3 mid = mix(hor, top, .52) * mix(vec3(1.), vec3(1.10,.92,1.06), dusk);
        vec3 lowC = mix(mix(hor, mix(hor, top, .5)*vec3(1.06,.90,1.12), dusk*.75), hor*mix(vec3(1.), vec3(1.16,1.0,.80), dusk), smoothstep(.15,.95,toSun));
        vec3 c = mix(lowC, mid, smoothstep(0., .20, y)); c = mix(c, top, smoothstep(.12, .75, y));
        c += sunCol * exp(-y*7.) * pow(toSun, 5.) * dusk * .42;
        // high thin cloud, combed out by the wind
        vec2 q = d.xz/(d.y+.22); q = vec2(q.x*.94+q.y*.34, q.y*.94-q.x*.34); q += vec2(time*.0022, 0.); float w = fbm(q*vec2(.55,1.5)+3.), n = fbm(q*vec2(1.0,3.6)+w*2.2);
        float ci = smoothstep(.50-cloud*.12, .82, n) * smoothstep(.35,.62,w) * smoothstep(.02,.16,d.y) * (1.-.35*smoothstep(.5,1.,d.y));
        vec3 cc = mix(mix(vec3(1.), hor, .35)*1.02, mix(hor*1.12, sunCol*1.05, pow(toSun,2.)), dusk); cc = mix(cc, top*1.7+.02, night); c = mix(c, cc, ci*mix(.62,.30,night));
        c += sunCol*(pow(sd,700.)*2.2 + pow(sd,60.)*.22 + pow(sd,9.)*.17)*(1.-cloud*.7);
        // stars: round, of different sizes, breathing a little; thicker in one long band
        if (night > .02) { float band = smoothstep(.42,.0,abs(dot(d, normalize(vec3(.55,.38,-.74))))); float S = 0.;
          for (int k=0;k<2;k++){ vec3 g = d*(k==0?64.:118.)+float(k)*31.; vec3 id=floor(g), f=fract(g)-.5; float h=h31(id); if (h > (k==0?.972:.982-band*.045)) { vec3 o=(vec3(h31(id+1.7),h31(id+4.1),h31(id+9.3))-.5)*.6; float r=(k==0?.15:.13)*(.6+.8*h31(id+2.9)); S += smoothstep(r,r*.15,length(f-o))*(.45+.55*h31(id+6.6))*(.78+.22*sin(time*(1.+3.*h31(id+5.))+h*90.)); } }
          c += vec3(.95,.97,1.05)*S*night*smoothstep(.02,.22,d.y)*(1.-ci)*(1.-cloud); c += vec3(.10,.11,.17)*band*fbm(q*2.3+9.)*night*smoothstep(.05,.5,d.y)*(1.-cloud);
          float md = dot(d, moonDir), disc = smoothstep(.99915,.99935,md); vec3 mx = normalize(cross(moonDir, vec3(0.,1.,0.))), my = cross(mx, moonDir); vec2 mp = vec2(dot(d,mx),dot(d,my))*52.; float mare = smoothstep(.45,.7,vn(mp*1.6+4.))*.16+smoothstep(.55,.8,vn(mp*3.7+1.))*.09;
          c = mix(c, vec3(1.0,.96,.86)*(1.02-mare), disc*night*(1.-cloud*.85)); c += vec3(.62,.70,.95)*(pow(max(md,0.),420.)*.42+pow(max(md,0.),26.)*.10)*night*(1.-cloud*.8); }
        c = mix(c, fogC, smoothstep(.035,-.03,d.y)*.92);
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  scene.fog = new THREE.Fog('#CFDDD8', 90, 420);

  // Environment map for controlled ceramic reflections: a soft studio made of the sky + warm panels.
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envSky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ vec3 c = mix(vec3(0.55,0.5,0.44), vec3(0.78,0.86,0.92), smoothstep(-0.3,0.6,vP.y)); gl_FragColor=vec4(c,1.); }',
  }));
  envScene.add(envSky);
  const panel = (x, y, z, c, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m); };
  panel(0, 40, 0, '#FFF6E6', 40); panel(35, 15, 10, '#FFE2B8', 18); panel(-30, 12, -20, '#CFE4F0', 20);
  scene.environment = pm.fromScene(envScene, 0.04).texture;

  const state = { hour: 9, night: 0 };
  const wx = { cloud: 0, rain: 0, fog: 0 };
  const grey = (c, k, dim = 1) => { const l = (c.r * 0.3 + c.g * 0.59 + c.b * 0.11) * dim; return c.lerp(tmpA.setRGB(l, l, l * 1.04), k); };
  function setWeather(w) { wx.cloud = w.cloud; wx.rain = w.rain; wx.fog = w.fog; }
  function setTime(hour) {
    if (saved.on) setIndoor(false);
    state.hour = hour;
    const ang = ((hour - 6) / 24) * Math.PI * 2; // sunrise at 6
    const sd = new THREE.Vector3(Math.cos(ang) * 0.75, Math.sin(ang), 0.45).normalize();
    // keep a low warm sun at night as "moon" direction for shadows
    const lightDir = sd.y > 0.08 ? sd : new THREE.Vector3(-sd.x, Math.max(0.5, -sd.y), 0.3).normalize();
    state.sunDir = lightDir; skyU.moonDir.value.set(-sd.x * 0.8, Math.max(0.34, -sd.y * 0.62), -0.62).normalize(); skyU.dusk.value = smoothstep(16.6, 18.4, hour) * (1 - smoothstep(19.4, 20.6, hour)) + smoothstep(4.6, 6, hour) * (1 - smoothstep(6.6, 8, hour));
    skyU.top.value.copy(sample(hour, 'top')); skyU.hor.value.copy(sample(hour, 'hor'));
    skyU.sunDir.value.copy(sd); skyU.sunCol.value.copy(sample(hour, 'sun')).multiplyScalar(sd.y > -0.05 ? 1 : 0);
    const night = 1 - smoothstep(5.5, 7, hour) + smoothstep(18.5, 20.5, hour);
    state.night = clamp(night, 0, 1); skyU.night.value = state.night;
    sun.color.copy(sample(hour, 'sun')); sun.intensity = sample(hour, 'sunI');
    moonFill.intensity = state.night * 0.72;
    if (sd.y <= 0.08) { sun.color.set('#9DB0E8'); sun.intensity = 0.42 * state.night + sample(hour, 'sunI'); }
    hemi.color.copy(sample(hour, 'amb')); hemi.intensity = sample(hour, 'hemi');
    hemi.groundColor.set(state.night > 0.5 ? '#3A3550' : '#8A7A62');
    scene.fog.color.copy(sample(hour, 'fog'));
    scene.environmentIntensity = lerp(1, 0.35, state.night);
    // weather: overcast greys the sky and softens the sun; fog and rain pull the fog in
    const c = wx.cloud, f = Math.max(wx.fog, wx.rain * 0.45);
    if (c > 0 || f > 0) {
      grey(skyU.top.value, c * 0.8, 1.05); grey(skyU.hor.value, c * 0.6, 1.0); skyU.sunCol.value.multiplyScalar(1 - c * 0.9);
      sun.intensity *= 1 - c * 0.72; hemi.intensity *= 1 - c * 0.12; grey(hemi.color, c * 0.5);
      grey(scene.fog.color, Math.min(1, c * 0.6 + wx.fog * 0.4), 1.0);
    }
    scene.fog.near = lerp(90, 10, f); scene.fog.far = lerp(420, 95, f);
    skyU.fogC.value.copy(scene.fog.color); skyU.cloud.value = c;
    for (const m of nightGlow) m.emissiveIntensity = lerp(0.05, 1.6, state.night) * (m.userData.lit ?? 1);
    { const n = state.night, d = Math.min(1, n * 2), k = Math.max(0, n * 2 - 1); roomGlass.color.set('#CFE6EC').lerp(gC.set('#E2A183'), d).lerp(gC.set('#22305A'), k); roomGlass.emissive.copy(roomGlass.color); roomGlass.emissiveIntensity = lerp(0.9, 0.35, n); }
  }
  /** Re-centre the shadow frustum on whatever a viewport is looking at. */
  function focus(x, y, z) {
    const d = state.sunDir || new THREE.Vector3(0, 1, 0);
    // snap to texel grid to avoid shimmering
    const step = 0.5; x = Math.round(x / step) * step; z = Math.round(z / step) * step;
    sun.target.position.set(x, y, z); sun.position.set(x + d.x * 80, y + d.y * 80, z + d.z * 80);
    sun.target.updateMatrixWorld(); sky.position.set(x, 0, z);
  }
  const saved = { on: false }, inC = new THREE.Color();
  function setIndoor(mode) {
    // Interiors live far away: warm, steady lamp lighting regardless of the hour. Caves: cool, dim, rune-lit.
    if (saved.on && saved.mode !== mode) {
      saved.on = false; hemi.intensity = saved.hemiI; hemi.color.copy(saved.hemiC); hemi.groundColor.copy(saved.hemiG); sun.intensity = saved.sunI; sun.color.copy(saved.sunC); scene.environmentIntensity = saved.env;
      scene.fog.near = saved.fogN; scene.fog.far = saved.fogF; scene.fog.color.copy(saved.fogC); for (const m of nightGlow) m.emissiveIntensity = saved.glow * (m.userData.lit ?? 1);
    }
    if (mode && !saved.on) {
      Object.assign(saved, { on: true, mode, hemiI: hemi.intensity, hemiC: hemi.color.clone(), hemiG: hemi.groundColor.clone(), sunI: sun.intensity, sunC: sun.color.clone(), env: scene.environmentIntensity, fogN: scene.fog.near, fogF: scene.fog.far, fogC: scene.fog.color.clone(), glow: lerp(0.05, 1.6, state.night) });
      if (mode === 'cave') {
        hemi.intensity = 0.7; hemi.color.set('#AFC4EE'); hemi.groundColor.set('#3A3050'); sun.intensity = 0.45; sun.color.set('#9FF3E4'); scene.environmentIntensity = 0.35;
        scene.fog.near = 14; scene.fog.far = 75; scene.fog.color.set('#2A2840'); for (const m of nightGlow) m.emissiveIntensity = 1.5;
      } else {
        // lamplight: soft by day, lower and more golden in the evening
        const n = state.night; hemi.intensity = lerp(1.25, 0.86, n); hemi.color.set('#FFE8CC').lerp(inC.set('#FFCB94'), n); hemi.groundColor.set('#8A6A52').lerp(inC.set('#6A4636'), n); sun.intensity = lerp(1.1, 0.92, n); sun.color.set('#FFE2B8').lerp(inC.set('#FFBE78'), n); scene.environmentIntensity = lerp(0.8, 0.46, n); scene.fog.near = 200; scene.fog.far = Math.max(scene.fog.far, 400);
      }
    }
  }
  setTime(9);
  return { sun, hemi, sky, skyU, state, setTime, focus, setIndoor, setWeather, wx };
}

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, /Mobi|iPhone|Android/.test(navigator.userAgent) ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setScissorTest(true);
  return renderer;
}
export { PALETTE };
