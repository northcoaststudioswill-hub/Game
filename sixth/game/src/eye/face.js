// The hill is somebody (Ada). Two eyes in the slope towards us, under a brow of turf: they look up at whatever rides, ahead while running, follow what flies, squint when it lands, look round for what fell off, and are shut at night.
import * as THREE from 'three';
import { shape, height, normal, base } from '../hill/shape.js';
import { LIGHT, LIGHT_GLSL } from './light.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
export default function create(G) {
  const geo = new THREE.SphereGeometry(1, 26, 18), U = { ...LIGHT }, n = new THREE.Vector3(), F = new THREE.Vector3(), R = new THREE.Vector3(), UP = new THREE.Vector3(), t = new THREE.Vector3(), c = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const make = s => {
    const u = { ...U, uP: { value: new THREE.Vector3(0, 0, 1) }, uF: { value: new THREE.Vector3(0, 0, 1) }, uU: { value: new THREE.Vector3(0, 1, 0) }, uR: { value: new THREE.Vector3(1, 0, 0) }, uTop: { value: .5 }, uLow: { value: -.7 }, uTilt: { value: 0 }, uWide: { value: 0 }, uGreen: { value: 1 } };
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 n,w; void main(){ n=normalize(position); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
      fragmentShader: `precision highp float; ${LIGHT_GLSL} varying vec3 n,w; uniform vec3 uP,uF,uU,uR; uniform float uGreen,uTop,uLow,uTilt,uWide;
        void main(){ vec3 N=normalize(n); float x=dot(N,uR), y=dot(N,uU)+x*uTilt, z=dot(N,uF); float L=max(dot(N,uSun),0.);
          float arc=.16*x*x; bool lid=y>uTop-arc||y<uLow+arc||z<-.05; vec3 c;
          if(lid){ float d=min(abs(y-uTop+arc),abs(y-uLow-arc)); c=mix(mix(vec3(.30,.18,.07),vec3(.10,.20,.05),uGreen),mix(vec3(.68,.46,.20),vec3(.22,.38,.08),uGreen),smoothstep(0.,.13,d)); if(uTop-uLow<.05){ float k=abs(y-uTop-.34*x*x+.09), wd=clamp(.012+distance(w,cameraPosition)*.0009,.016,.05); c=mix(vec3(.05,.03,.02),c,smoothstep(wd,wd*1.9,k)); } c=lit(c,N,1.)*1.1; }
          else { float p=dot(N,uP), r=acos(clamp(p,-1.,1.)); c=vec3(1.,.97,.88)*(uKey*.38*L+uFill*1.05+.08); float ir=mix(.56,.50,uWide), pu=mix(.36,.27,uWide); c=mix(c,vec3(.72,.40,.07)*(1.05-.6*smoothstep(pu,ir,r)),1.-smoothstep(ir-.03,ir+.02,r)); c=mix(c,vec3(.05,.03,.03),1.-smoothstep(pu-.02,pu+.03,r)); vec3 hl=normalize(uP+uU*.36-uR*.26); c+=vec3(1.4)*(1.-smoothstep(.10,.15,acos(clamp(dot(N,hl),-1.,1.)))); float e=min(uTop-arc-y,y-uLow-arc); c*=.45+.55*smoothstep(0.,.22,e); }
          gl_FragColor=vec4(tone(c),1.); }` })); m.frustumCulled = false; G.scene.add(m); return { s, m, u };
  }, eyes = [-1, 1].map(make), asleep = [];   // asleep: the faces of the old hills
  // your nights lie in the country with shut eyes, large, and breathe. The newest one grows out of the ground during the night
  function sleepers() {
    const D = G.day, l = D?.nights?.list || []; let k = 0; const C = G.camera.position; for (let i = l.length - 1; i >= 0 && k < 6; i--) { const L = l[i]; if (!(L.h > 3) || L.up === false && D.phase === 'day') continue; if (Math.hypot(L.x - C.x, L.z - C.z) > 1500) continue; const now = L === D.last && D.phase !== 'day', g = !now || D.phase === 'dawn' ? 1 : D.phase === 'night' ? clamp((D.k || 0) / .4, 0, 1) : 0; if (g <= .02) continue;
      if (L.face == null) L.face = +Math.atan2(C.x - L.x, C.z - L.z).toFixed(2); const P = asleep[k] ||= [make(-1), make(1)]; k++; const S = L.w * .15 * (.25 + .75 * g) * (1 + .018 * Math.sin(G.time.real * 1.1 + i)), rad = L.w * .72, gr = G.ground.greenAt?.(L.x, L.z) ?? 1;
      for (const { s, m, u } of P) { const a = L.face + s * .34, x = L.x + Math.sin(a) * rad, z = L.z + Math.cos(a) * rad, y = base(x, z); m.visible = true; m.position.set(x, y - S * .16, z); m.scale.setScalar(S); F.set(Math.sin(L.face), .22, Math.cos(L.face)).normalize(); R.crossVectors(Y, F).normalize(); UP.crossVectors(F, R); u.uF.value.copy(F); u.uP.value.copy(F); u.uU.value.copy(UP); u.uR.value.copy(R); u.uTop.value = .30; u.uLow.value = .28; u.uTilt.value = 0; u.uGreen.value = gr; } }
    for (; k < asleep.length; k++) for (const q of asleep[k]) q.m.visible = false;
  }
  let yaw = null, open = 1, want = 1, blink = 2, bt = 9, wide = 0, squint = 0, sad = 0, gx = 0, gy = .3, born = 0; const lost = { t: 0, x: 0, z: 0 };
  G.events.on('land', e => { squint = Math.max(squint, Math.min(1, (e.v || 5) / 13)); }); G.events.on('up', () => { wide = Math.max(wide, .6); }); G.events.on('throw', () => { wide = 1; }); G.events.on('riding', e => { if (e.n < e.was) { sad = 1; const b = G.things.list.filter(b => !b.on).sort((a, b) => Math.hypot(a.pos.x - shape.x, a.pos.z - shape.z) - Math.hypot(b.pos.x - shape.x, b.pos.z - shape.z))[0]; if (b) { lost.t = 1.6; lost.b = b; } } else if (e.n > e.was) wide = Math.max(wide, .8); });
  return {
    get open() { return open; }, blink() { bt = 0; },
    frame(dt, real) {
      sleepers(); if (G.title?.on) born = .25; born += real; const H = G.hill, e = r => 1 - Math.exp(-r * real), cy = Math.atan2(G.camera.position.x - shape.x, G.camera.position.z - shape.z); if (yaw === null) yaw = cy; yaw = wrap(yaw + wrap(cy - yaw) * e(5));
      wide *= Math.exp(-1.7 * real); squint *= Math.exp(-3.4 * real); sad *= Math.exp(-.8 * real); lost.t -= real; if ((blink -= real) < 0) { blink = 1.6 + Math.random() * 4; bt = 0; } bt += real;
      // what do they look at: something that just fell off, something in the air, the load, or the way ahead
      let k = 0, air = null; t.set(0, 0, 0); for (const b of G.things.list) if (b.on) { t.x += b.pos.x; t.y += b.pos.y + (b.r || .8); t.z += b.pos.z; k++; if (b.air > .15 && (!air || b.pos.y > air.pos.y)) air = b; } if (lost.t > 0 && lost.b) t.copy(lost.b.pos); else if (air) t.copy(air.pos); else if (k) t.multiplyScalar(1 / k); else { t.set(shape.x + H.vel.x * 2, base(shape.x, shape.z) + 5, shape.z + H.vel.z * 2); if (H.speed < 1.5) { t.copy(G.camera.position); } }
      const night = G.day ? Math.max(G.day.night ? 1 : 0, G.day.lie || 0) : 0; want = clamp(1 - night - squint * .9, 0, 1) * clamp((born - .7) * .9, 0, 1); open += (want - open) * e(want < open ? 30 : 9); const bl = bt < .16 ? Math.abs(bt / .08 - 1) : 1;
      const hollow = clamp((.6 - shape.h) / 1.6, 0, 1), rad = 6 * (shape.w / 6) ** .7 * (.62 - .1 * hollow), sc = .88 * (1 + wide * .13);
      for (const { s, m, u } of eyes) {
        const a = yaw + s * .36, x = shape.x + Math.sin(a) * rad, z = shape.z + Math.cos(a) * rad; normal(x, z, n); c.set(x, height(x, z), z).addScaledVector(n, .10); m.position.copy(c); m.scale.set(sc, sc, sc);
        F.copy(G.camera.position).sub(c); F.normalize().lerp(n, .3).normalize(); R.crossVectors(Y, F).normalize(); UP.crossVectors(F, R).normalize(); u.uF.value.copy(F); u.uU.value.copy(UP); u.uR.value.copy(R);
        const d = t.clone().sub(c).normalize(); gx += (clamp(d.dot(R) * 1.1, -.62, .62) - gx) * e(11) * .5; gy += (clamp(d.dot(UP) * 1.05, -.5, .62) - gy) * e(11) * .5; u.uP.value.copy(F).addScaledVector(R, gx - s * .06).addScaledVector(UP, gy).normalize();
        const o = open * bl; u.uTop.value = -.35 + o * (.98 + wide * .3 - sad * .12); u.uLow.value = -.35 - o * (.42 + wide * .15); u.uTilt.value = s * (sad * .42 - squint * .25); u.uWide.value = clamp(wide, 0, 1); u.uGreen.value += ((G.ground.greenAt?.(shape.x, shape.z) ?? 1) - u.uGreen.value) * e(3);
      }
    },
  };
}
