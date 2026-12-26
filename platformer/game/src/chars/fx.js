// Particles, shockwaves, water columns, shell debris and the speed ribbon (Pip). Everything is pooled: 5 draw calls for the lot.
import * as THREE from 'three';
import { createShatter } from './shatter.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, R = (a = 1, b) => b === undefined ? (Math.random() - .5) * 2 * a : a + Math.random() * (b - a);
const SH = { puff: 0, streak: 1, star: 2, bubble: 3, drop: 4, disc: 5, note: 6, glow: 7 };
export default function create(G) {
  const MAX = G.quality === 'low' ? 420 : G.quality === 'medium' ? 640 : 1000, DENS = G.quality === 'low' ? .6 : G.quality === 'medium' ? .8 : 1;
  // ---- billboards
  const quad = new THREE.InstancedBufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); quad.setIndex([0, 1, 2, 0, 2, 3]);
  const mk = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n).setUsage(THREE.DynamicDrawUsage); return a; }, iP = mk(3), iV = mk(3), iC = mk(4), iS = mk(4); quad.setAttribute('iP', iP); quad.setAttribute('iV', iV); quad.setAttribute('iC', iC); quad.setAttribute('iS', iS); quad.instanceCount = 0;
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
    vertexShader: `attribute vec3 iP,iV; attribute vec4 iC,iS; varying vec2 v; varying vec4 vC; varying vec2 vK; void main(){ v=position.xy; vC=iC; vK=iS.zw; vec4 m=viewMatrix*vec4(iP,1.); vec2 p=position.xy*iS.x; if(iS.z>.5&&iS.z<1.5||iS.z>3.5&&iS.z<4.5){ vec2 d=(viewMatrix*vec4(iV,0.)).xy; float l=length(d); d=l>.001?d/l:vec2(0.,1.); float st=1.+min(l*.11,5.); p=vec2(-d.y,d.x)*position.x*iS.x*.42+d*position.y*iS.x*st; } else { float c=cos(iS.y),s=sin(iS.y); p=mat2(c,s,-s,c)*p; } m.xy+=p; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `varying vec2 v; varying vec4 vC; varying vec2 vK; void main(){ float r=length(v),k=floor(vK.x+.5),a=0.; vec3 c=vC.rgb;
      if(k<.5){ float t=atan(v.y,v.x); float e=.74+.1*sin(t*5.)+.07*sin(t*3.+1.7); a=1.-smoothstep(e-.16,e,r); c*=.86+.26*smoothstep(-.7,.7,v.y); }
      else if(k<1.5){ a=(1.-smoothstep(.2,1.,abs(v.x)))*(1.-smoothstep(.1,1.,abs(v.y))); c*=1.+a*.8; }
      else if(k<2.5){ vec2 q=abs(v); float d=pow(q.x,.55)+pow(q.y,.55); a=1.-smoothstep(.84,.96,d); c*=1.25; }
      else if(k<3.5){ a=smoothstep(.13,.07,abs(r-.8))*.9+smoothstep(.2,.12,length(v-vec2(-.32,.36)))*.9+(r<.8?.12:0.); }
      else if(k<4.5){ a=1.-smoothstep(.72,.9,length(vec2(v.x*(1.35+v.y*.7),v.y))); c*=.85+.5*smoothstep(0.,-.6,v.y); }
      else if(k<5.5) a=1.-smoothstep(.82,.9,r);
      else if(k<6.5){ vec2 h=v-vec2(-.22,-.5); h=mat2(.94,.34,-.34,.94)*h; a=1.-smoothstep(.95,1.05,length(h/vec2(.36,.26))); a=max(a,step(.06,v.x)*step(v.x,.19)*step(-.5,v.y)*step(v.y,.75)); a=max(a,step(.06,v.x)*step(v.x,.62)*step(abs(v.y-.72+ (v.x-.06)*.55),.13)); }
      else a=pow(max(0.,1.-r),2.2);
      a*=vC.a; if(a<.004) discard; gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-vK.y)); }` });
  const pmesh = new THREE.Mesh(quad, pm); pmesh.frustumCulled = false; pmesh.renderOrder = 20; pmesh.name = 'particles'; G.scene.add(pmesh);
  const P = [], col = new THREE.Color();
  function emit(o) { // p v col size life shape add grav drag grow spin alpha fade
    if (P.length >= MAX) P.shift(); o.t = -(o.delay || 0); o.rot ??= R(0, TAU); col.set(o.c); const h = o.hdr || 1; o.r = col.r * h; o.g = col.g * h; o.b = col.b * h; o.k = SH[o.shape || 'puff']; o.gr ??= 0; o.drag ??= 1; o.grow ??= 0; o.spin ??= 0; o.a ??= 1; o.add ??= 0; P.push(o);
  }
  const cone = (n, f) => { n = Math.max(1, Math.round(n * DENS)); for (let i = 0; i < n; i++) emit(f(i, i / n * TAU + R(.25), n)); };
  // ---- debris: real lit chips that bounce once
  const CH = 90, chipG = new THREE.BufferGeometry(); chipG.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, -.35, .5, .05, -.25, .1, .1, .55, -.3, .28, .1, .35, .24, .05], 3)); chipG.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 3, 4, 0, 1, 4, 0, 4, 3]); const chipGeo = chipG.toNonIndexed(); chipGeo.computeVertexNormals();
  const chips = new THREE.InstancedMesh(chipGeo, new THREE.MeshStandardMaterial({ roughness: .6, side: THREE.DoubleSide }), CH); chips.instanceMatrix.setUsage(THREE.DynamicDrawUsage); chips.frustumCulled = false; chips.castShadow = true; chips.count = 0; chips.setColorAt(0, col.set(0xffffff)); G.scene.add(chips); const C = [], mm = new THREE.Matrix4(), mq = new THREE.Quaternion(), me = new THREE.Euler(), ms = V();
  const chip = (p, v, c, s, life = 1.3) => { if (C.length >= CH) C.shift(); C.push({ p: p.clone(), v, c: new THREE.Color(c), s, life, t: 0, r: V(R(0, 6), R(0, 6), R(0, 6)), w: V(R(9), R(9), R(9)), fl: G.physics?.groundAt?.(p.x, p.y + .4, p.z, 6)?.point.y ?? -1e9 }); };
  // ---- shockwaves: a flat ring plus a low flaring wall
  const ringMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { c: { value: new THREE.Color() }, a: { value: 0 }, w: { value: .2 } }, vertexShader: 'varying vec2 v; varying float vh; void main(){ v=uv; vh=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; varying float vh; uniform vec3 c; uniform float a,w; void main(){ float x=v.x; float k=x<=1.? smoothstep(1.-w,1.,x)*smoothstep(1.,.985,x) : pow(1.-clamp(v.y,0.,1.),2.)*.55; float core=x<=1.?smoothstep(1.-w*.35,.99,x):smoothstep(.25,0.,v.y); float al=k*a; if(al<.004) discard; gl_FragColor=vec4(mix(c,vec3(1.),core*.5)*.95,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*al,al*.35); }` });
  const N = 56, rp = [], ru = [], ri = []; for (let i = 0; i <= N; i++) { const a = i / N * TAU, x = Math.cos(a), z = Math.sin(a); rp.push(x * .45, 0, z * .45, x, 0, z, x, 0, z, x * 1.05, .16, z * 1.05); ru.push(.45, 0, 1, 0, 2, 0, 2, 1); if (i < N) { const k = i * 4; ri.push(k, k + 1, k + 4, k + 1, k + 5, k + 4, k + 2, k + 3, k + 6, k + 3, k + 7, k + 6); } }
  const ringG = new THREE.BufferGeometry(); ringG.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); ringG.setAttribute('uv', new THREE.Float32BufferAttribute(ru, 2)); ringG.setIndex(ri);
  const rings = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(ringG, ringMat()); m.visible = false; m.renderOrder = 18; m.frustumCulled = false; G.scene.add(m); return { m, t: 9, life: 1, r: 1, face: 0 }; }); let rk = 0;
  function ringWave(pos, radius = 5, color = 0xffe7a0, { life = .5, normal, face = 0, width = .3, alpha = 1, delay = 0 } = {}) { const r = rings[rk++ % rings.length]; r.t = -delay; r.life = life; r.r = radius; r.face = face; r.a = alpha; r.m.position.copy(pos); r.m.material.uniforms.c.value.set(color); r.m.material.uniforms.w.value = width; r.m.quaternion.setFromUnitVectors(V(0, 1, 0), normal || V(0, 1, 0)); }
  // ---- water columns
  const colG = new THREE.CylinderGeometry(1, 1, 1, 20, 14, true).translate(0, .5, 0), columns = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(colG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 0 } }, vertexShader: 'varying vec2 v; uniform float t; void main(){ v=uv; vec3 p=position; float k=1.+.12*sin(uv.y*14.-t*13.)+.55*pow(1.-uv.y,5.)+.6*pow(uv.y,7.); p.xz*=k; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: `varying vec2 v; uniform float t,a; void main(){ float s=sin(v.x*44.+sin(v.y*7.-t*9.)*1.6)*.5+.5; float n=sin(v.x*25.+v.y*9.-t*17.)*.5+.5; float f=smoothstep(.55,.95,s*.6+n*.5); vec3 c=mix(vec3(.12,.72,.66),vec3(.92,1.,.96),f+smoothstep(.85,1.,v.y)*.7); float al=(.42+.5*f)*a*(1.-smoothstep(.93,1.,v.y)*.8); gl_FragColor=vec4(c,al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.visible = false; m.renderOrder = 15; G.scene.add(m); return { m, t: 9, life: 1, h: 5, r: 1 }; }); let ck = 0;
  function column(pos, { height = 7, radius = .8, life = 1.1 } = {}) { const c = columns[ck++ % columns.length]; c.t = 0; c.life = life; c.h = height; c.r = radius; c.m.position.copy(pos); }
  // ---- speed ribbon behind Tolly
  const RN = 26, rb = new THREE.BufferGeometry(), rbp = new Float32Array(RN * 6), rba = new Float32Array(RN * 2), rbe = new Float32Array(RN * 2).map((_, i) => i % 2 ? 1 : -1), rbix = []; for (let i = 0; i < RN - 1; i++) { const k = i * 2; rbix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } rb.setAttribute('position', new THREE.BufferAttribute(rbp, 3).setUsage(THREE.DynamicDrawUsage)); rb.setAttribute('ed', new THREE.BufferAttribute(rbe, 1)); rb.setAttribute('al', new THREE.BufferAttribute(rba, 1).setUsage(THREE.DynamicDrawUsage)); rb.setIndex(rbix);
  const ribbon = new THREE.Mesh(rb, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { c: { value: new THREE.Color(0xffe7a0) } }, vertexShader: 'attribute float al,ed; varying float a,e; void main(){ a=al; e=ed; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying float a,e; uniform vec3 c; void main(){ float k=a*(pow(1.-abs(e),1.3)*.75+smoothstep(.16,0.,abs(abs(e)-.72))*.5); gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*k,k*.3); }` })); ribbon.frustumCulled = false; ribbon.renderOrder = 17; G.scene.add(ribbon); const rh = Array.from({ length: RN }, () => ({ p: V(), a: 0 })); let rbA = 0;

  const CHAIN = [0xffe7a0, 0xffd257, 0xffb347, 0xff8f6b, 0xff7fb0, 0xd79bff, 0x9fc4ff, 0x8ff5e0], chainCol = n => CHAIN[Math.min(CHAIN.length - 1, Math.max(0, n - 1))];
  const SURF = { sand: 0xffe2cc, stone: 0xf0e2da, wood: 0xe8cba8, metal: 0xf0d2b4, coral: 0xffd2c6 };
  const tmp = V(), sp = (a, h, v) => V(Math.cos(a) * h, v, Math.sin(a) * h);
  const NAMES = {
    dust: (p, o) => cone(o.n || 4, (i, a) => ({ p: p.clone().add(sp(a, .15, .08)), v: sp(a, R(.4, 1.2), R(.4, 1.3)).addScaledVector(o.dir || ms.set(0, 0, 0), -1.2), c: o.color || SURF[o.surface] || SURF.sand, size: R(.12, .24) * (o.scale || 1), life: R(.28, .5), grow: 1.2, drag: 4, a: .8 })),
    jump: (p, o) => { cone(9, (i, a) => ({ p: p.clone().add(sp(a, .25, .08)), v: sp(a, R(2, 3.4), R(.3, 1)), c: SURF[o.surface] || SURF.sand, size: R(.16, .28), life: R(.3, .45), grow: 1, drag: 5, a: .85 })); },
    land: (p, o) => { const k = Math.min(1.7, .55 + (o.speed || 8) / 18); cone(8 + 9 * k, (i, a) => ({ p: p.clone().add(sp(a, .35, .1)), v: sp(a, R(3, 5) * k, R(.4, 1.6) * k), c: SURF[o.surface] || SURF.sand, size: R(.18, .36) * k, life: R(.32, .6), grow: 1.1, drag: 5, a: .9 })); },
    flutter: p => { cone(12, (i, a) => ({ p: p.clone().add(sp(a, .4, .15)), v: sp(a + .8, R(2, 3), R(-1.5, 0)), c: 0xdffcf2, size: R(.07, .15), life: R(.3, .5), shape: 'bubble', drag: 3, gr: 3 })); ringWave(p, 1.5, 0xdffcf2, { life: .28, alpha: .7 }); },
    ring: (p, o) => { const c = chainCol(o.chain || 1), k = o.scale || 1; emit({ p: p.clone(), v: V(), c, size: 1.5 * k, life: .13, shape: 'glow', add: .9, hdr: .8, a: .5 * (o.veil || 1), grow: 1 }); if (!o.veil) emit({ p: p.clone(), v: V(), c: 0xfff3cf, size: .8 * k, life: .13, shape: 'star', add: .4, hdr: .95, a: .8, grow: 1.6, rot: .4 });
      cone(12, (i, a) => ({ p: p.clone(), v: sp(a, R(8, 14), R(-3, 6)), c, size: R(.12, .2) * k, life: R(.2, .4), shape: 'streak', add: .8, hdr: 1.7, drag: 4 })); cone(5, (i, a) => ({ p: p.clone(), v: sp(a, R(2, 4), R(3, 6)), c, size: R(.13, .22), life: R(.6, .95), shape: 'star', add: .6, hdr: 1.4, drag: 2, gr: -7, spin: 5 }));
      if ((o.chain || 0) >= 2) cone(Math.min(5, o.chain - 1), (i, a) => ({ p: p.clone().add(sp(a, .5, .3)), v: sp(a, R(.8, 1.6), R(2.5, 4)), c, size: .25, life: R(.8, 1.1), shape: 'note', hdr: 1.3, drag: 2, rot: R(.25), spin: R(.8) })); },
    ringPerfect: (p, o) => { NAMES.ring(p, { ...o, scale: 1.25, veil: .35 }); emit({ p: p.clone().add(V(0, .9, 0)), v: V(), c: 0xfff3cf, size: .55, life: .16, shape: 'star', add: .4, hdr: 1, a: .8, grow: 1.6, rot: 0, spin: 4 }); cone(16, (i, a) => ({ p: p.clone(), v: sp(a, R(12, 19), R(-1, 8)), c: i % 2 ? 0xffb347 : 0xffe7a0, size: R(.16, .28), life: R(.25, .5), shape: 'streak', add: .8, hdr: 2, drag: 4 })); ringWave(p, 6.5, 0xffd257, { life: .45, alpha: .8 }); ringWave(p, 3.4, 0xfff0c4, { life: .26, face: 1, width: .07, alpha: .45 }); },
    slam: (p, o) => { NAMES.land(p, { ...o, speed: 26 }); cone(14, (i, a) => ({ p: p.clone().add(sp(a, .6, .1)), v: sp(a, R(1, 2.4), R(4, 8)), c: SURF[o.surface] || SURF.sand, size: R(.08, .16), life: R(.4, .7), gr: -20, shape: 'disc' })); emit({ p: p.clone().add(V(0, .3, 0)), v: V(), c: 0xffe7a0, size: 1.6, life: .13, shape: 'glow', add: .9, hdr: .8, a: .5, grow: 1 }); },
    pearl: (p, o) => { emit({ p: p.clone(), v: V(), c: 0xfff0dc, size: .3, life: .16, shape: 'star', add: .3, hdr: 1, a: .9, grow: .8, rot: 0 }); cone(5, (i, a) => ({ p: p.clone(), v: sp(a, R(1, 2), R(1, 3)), c: i % 2 ? 0xffe1ee : 0xd9fff4, size: R(.05, .1), life: R(.3, .5), shape: 'bubble', drag: 3, gr: 2 })); },
    relic: p => { emit({ p: p.clone(), v: V(), c: 0xffe7a0, size: 2, life: .5, shape: 'glow', add: .9, hdr: .8, a: .6, grow: 1 }); cone(26, (i, a) => ({ p: p.clone(), v: sp(a, R(2, 6), R(2, 8)), c: [0xffe7a0, 0xffffff, 0x9ff5e0][i % 3], size: R(.14, .32), life: R(.7, 1.3), shape: i % 4 ? 'star' : 'note', add: .5, hdr: 1.5, drag: 2, gr: -5, spin: R(5), delay: R(0, .12) })); ringWave(p, 5, 0xffe7a0, { life: .6 }); ringWave(p, 3, 0xffffff, { life: .45, face: 1, delay: .08 }); },
    checkpoint: p => { cone(18, (i, a) => ({ p: p.clone().add(sp(a, .7, 0)), v: sp(a + 1.4, 1.2, R(3, 6)), c: i % 2 ? 0xffe7a0 : 0x9ff5e0, size: R(.1, .2), life: R(.6, 1), shape: 'star', add: .5, hdr: 1.5, drag: 1.5, spin: 4, delay: i * .012 })); ringWave(p, 4, 0xffe7a0, { life: .6 }); },
    splash: (p, o) => { const k = o.scale || 1; cone(20, (i, a) => ({ p: p.clone().add(sp(a, .4 * k, 0)), v: sp(a, R(1.5, 4) * k, R(4, 9) * k), c: i % 3 ? 0xa8efe0 : 0xf4fffb, size: R(.1, .22) * k, life: R(.5, .9), shape: 'drop', gr: -20, drag: .6 })); cone(10, (i, a) => ({ p: p.clone(), v: sp(a, R(1, 3) * k, R(.5, 2)), c: 0xe8fff8, size: R(.2, .4) * k, life: R(.3, .5), grow: 1.4, drag: 4, a: .7 })); ringWave(p, 3 * k, 0xc8fff0, { life: .5 }); },
    column: (p, o) => { column(p, o); NAMES.splash(p, o); },
    bubbles: (p, o) => cone(o.n || 6, (i, a) => ({ p: p.clone().add(sp(a, R(0, .5), R(.4))), v: sp(a, R(.2, .6), R(1, 2.4)), c: 0xe4fff8, size: R(.05, .16), life: R(.7, 1.4), shape: 'bubble', drag: 1, gr: 1.5 })),
    hurt: p => { emit({ p: p.clone(), v: V(), c: 0xfff0d2, size: .9, life: .13, shape: 'star', add: .3, hdr: .95, a: .85, grow: 1.2, rot: .3 }); cone(12, (i, a) => ({ p: p.clone(), v: sp(a, R(5, 9), R(1, 6)), c: i % 2 ? 0xff5a48 : 0xfff0d2, size: R(.14, .24), life: R(.3, .5), shape: i % 3 ? 'streak' : 'star', drag: 4, hdr: 1.3 })); },
    shell: (p, o) => { const c = o.color || 0xf1ddc8, k = o.scale || 1; const own = !o.color && !o.dir, n = Math.round((own ? 3 : 11) * DENS); for (let i = 0; i < n; i++) { const a = i / n * TAU + R(.3), v = sp(a, R(2.5, 6.5), R(4, 9)); if (o.dir) v.addScaledVector(o.dir, 6); chip(p, v, i % 4 === 0 ? 0xf3b9c4 : c, R(.2, .46) * k * (own ? .5 : 1)); } cone(own ? 5 : 9, (i, a) => ({ p: p.clone(), v: sp(a, R(2, 4) * k, R(.5, 3)), c: 0xfff0e2, size: R(.25, .5) * k * (own ? .7 : 1), life: R(.3, .5), grow: 1.3, drag: 5, a: own ? .55 : .85 })); },
    crack: (p, o) => { for (let i = 0; i < 4; i++) chip(p, sp(R(0, TAU), R(1.5, 4), R(3, 6)), o.color || 0xf1ddc8, R(.12, .24), .9); NAMES.spark(p, o); },
    spark: (p, o) => cone(o.n || 8, (i, a) => ({ p: p.clone(), v: sp(a, R(4, 9), R(0, 6)).addScaledVector(o.dir || ms.set(0, 0, 0), 4), c: o.color || 0xffd98a, size: R(.08, .15), life: R(.18, .36), shape: 'streak', add: .8, hdr: 1.8, drag: 3, gr: -14 })),
    tell: (p, o) => { emit({ p: p.clone(), v: V(), c: 0xff2e9a, size: 1.1, life: .28, shape: 'star', add: .8, hdr: 1.8, grow: 2, rot: 0, spin: 3 }); ringWave(p, 1.6, 0xff2e9a, { life: .3, face: 1, width: .2 }); },
    trail: (p, o) => emit({ p: p.clone().add(V(R(.2), R(.2), R(.2))), v: V(R(.3), R(.3), R(.3)), c: o.color || 0xffe7a0, size: R(.08, .18) * (o.scale || 1), life: R(.25, .5), shape: o.shape || 'star', add: .5, hdr: 1.3, drag: 2, spin: 3 }),
    poof: (p, o) => cone(12, (i, a) => ({ p: p.clone(), v: sp(a, R(1, 3), R(-.5, 2.5)), c: o.color || 0xfff0e2, size: R(.25, .5) * (o.scale || 1), life: R(.3, .55), grow: 1.2, drag: 5, a: .9 })),
    // one shell takes the next: twice as wide, and two notes go up
    bowl: (p, o) => { ringWave(p, 7, 0xffd257, { life: .5 }); ringWave(p, 4, 0xffffff, { life: .32, face: 1, width: .08, alpha: .6 }); cone(14, (i, a) => ({ p: p.clone(), v: sp(a, R(7, 13), R(1, 8)), c: i % 2 ? 0xffd257 : 0xfff3cf, size: R(.14, .26), life: R(.3, .55), shape: 'streak', add: .8, hdr: 1.9, drag: 4 })); for (let i = 0; i < 2; i++) emit({ p: p.clone().add(V(i * .7 - .35, .6, 0)), v: V(i - .5, 4.4, 0), c: CHAIN[2 + i], size: .42, life: 1.1, shape: 'note', hdr: 1.4, drag: 2, rot: i ? .2 : -.2, delay: i * .09 }); },
    // where the blow came from: o.dir is the way he is thrown. A hard fan of red streaks on that side, nothing over his face
    from: (p, o) => { const d = o.dir || V(0, 0, 1), s = V(-d.z, 0, d.x), q = p.clone().addScaledVector(d, -.75); emit({ p: q.clone(), v: V(), c: 0xfff0d2, size: .75, life: .12, shape: 'star', add: .4, hdr: 1.2, a: .95, grow: 1.4, rot: .4 }); for (let i = 0; i < Math.round(11 * DENS); i++) { const k = (i / 10 - .5) * 2; emit({ p: q.clone(), v: d.clone().multiplyScalar(R(9, 15)).addScaledVector(s, k * 7).add(V(0, R(-1, 5), 0)), c: i % 3 ? 0xff5a48 : 0xfff0d2, size: R(.16, .3), life: R(.2, .38), shape: 'streak', add: .4, hdr: 1.5, drag: 5 }); } },
    last: (p, o) => { const r = o.radius || 14; ringWave(p, r, 0xffe7a0, { life: .9, width: .14 }); ringWave(p, r * .7, 0xffffff, { life: .8, delay: .1, width: .1 }); cone(16, (i, a) => ({ p: p.clone().add(sp(a, 1, .3)), v: sp(a, R(2, 6), R(5, 10)), c: CHAIN[i % 8], size: R(.18, .34), life: R(.9, 1.5), shape: i % 3 ? 'star' : 'note', add: .4, hdr: 1.4, drag: 1.6, gr: -5, spin: R(3), delay: i * .012 })); },
    toll: (p, o) => { for (let i = 0; i < 4; i++) ringWave(p, (o.radius || 30) * (1 - i * .1), i % 2 ? 0xffffff : 0xffe7a0, { life: 1.5, delay: i * .16, width: .16 }); cone(40, (i, a) => ({ p: p.clone(), v: sp(a, R(4, 16), R(3, 14)), c: CHAIN[i % 8], size: R(.25, .6), life: R(1.2, 2.4), shape: i % 5 ? 'star' : 'note', add: .5, hdr: 1.6, drag: 1.2, gr: -3, spin: R(4) })); },
  };
  const warned = new Set();
  function burst(name, pos, o = {}) { const f = NAMES[name]; if (!f) { if (!warned.has(name)) { warned.add(name); console.warn('fx: no burst called', name); } return NAMES.poof(tmp.copy(pos), o); } f(pos.clone ? pos : V(pos.x, pos.y, pos.z), o); }

  // ---- wired to the event bus, so nobody has to call these by hand
  const E = G.events, me0 = () => G.player.pos.clone(), mid = () => me0().add(V(0, .8, 0));
  const surf = () => G.physics?.groundAt?.(G.player.pos.x, G.player.pos.y + .5, G.player.pos.z, 2)?.mesh?.userData.surface;
  E.on('player:jump', e => e.air ? burst('flutter', me0()) : burst('jump', me0(), { surface: surf() }));
  E.on('player:land', e => (e.speed || 0) > 4 && burst('land', me0(), e));
  E.on('player:step', e => burst('dust', me0(), { n: 2, surface: e.surface, dir: G.player.facing, scale: .9 }));
  E.on('ring', e => { const c = chainCol(e.chain || 1), p = e.pos.clone(); if (e.kind === 'air') { burst('flutter', p); return; } if (e.kind === 'slam') { burst('slam', p, { surface: surf() }); ringWave(p.clone().add(V(0, .12, 0)), e.radius || 5, c, { life: .45 }); ringWave(p.clone().add(V(0, .3, 0)), (e.radius || 5) * .6, 0xffffff, { life: .32, delay: .05 }); if (e.target) burst('ring', p, { chain: e.chain }); return; }
    burst(e.perfect ? 'ringPerfect' : 'ring', p, { chain: e.chain }); ringWave(p, e.radius || 4.5, c, { life: .42 }); ringWave(p, 2.4, c, { life: .28, face: 1, width: .22 }); });
  E.on('player:hurt', e => { const m = mid(); burst('hurt', m); if (e?.from) { const d = V(m.x - e.from.x, 0, m.z - e.from.z); if (d.lengthSq() > .001) burst('from', m, { dir: d.normalize() }); } });
  // the foes: what they leave is themselves. A cracked shell loses a chip in its own colour, a broken one flies apart where it stood
  const OWN = { snapper: 0x8f6fd6, charger: 0xd9713f, spitter: 0xc9a2c8, drifter: 0x6f86e8, puffer: 0xffc23d }, chipsOf = (p, type, n) => { for (let i = 0; i < n; i++) chip(p, sp(R(0, TAU), R(2, 5), R(4, 7.5)), i % 3 ? OWN[type] || 0xf1ddc8 : 0xffe9dc, R(.14, .28), 1.1); };
  // KNOX calls this out of feel(): kind 'crack' | 'break' | 'perfect' | 'slam', {pos, dir, ctl, by}. ctl.object still stands there. Without ctl it is the Hermit or a thing: the old bursts
  function hit(kind, { pos, dir = null, ctl = null, object = ctl?.object, type = ctl?.type, by = null, left = 2 } = {}) {
    const foe = OWN[type], p = pos.clone(); dir = dir && dir.lengthSq() > .01 ? dir.clone().setY(0).normalize() : null;
    if (kind === 'crack') { burst('spark', p, { n: 8 }); if (foe) chipsOf(p.clone().add(V(0, .35, 0)), type, by === 'clench' ? 2 : left <= 1 ? 9 : 5); }
    else if (kind === 'break') { burst('shell', p, {}); const o = object, fly = by === 'throw' || ctl?.state === 'fly'; if (foe && o) shatter.burst(type, o, { from: !fly && G.player.pos.distanceTo(p) < 4 ? mid() : null, dir: fly && ctl?.vel?.lengthSq?.() > 4 ? ctl.vel.clone().setY(0).normalize() : by === 'ring' ? null : dir, speed: fly ? 11 : 8, spin: fly ? 1.5 : 1 }); if (fly) { ringWave(p, 5, OWN[type] || 0xffe7a0, { life: .42 }); cone(8, (i, a) => ({ p: p.clone(), v: sp(a, R(6, 11), R(1, 7)), c: 0xffe7a0, size: R(.13, .24), life: R(.25, .45), shape: 'streak', add: .8, hdr: 1.8, drag: 4 })); } }
    else if (kind === 'perfect') { burst('ringPerfect', p, {}); ringWave(p, 9, 0xffe7a0); if (foe) chipsOf(p, type, 4); }
    else if (kind === 'slam') burst('slam', p, {});
  }
  E.on('enemy:bowl', e => e.pos && burst('bowl', e.pos.clone())); E.on('encounter:last', e => e.pos && burst('last', V(e.pos.x, e.pos.y, e.pos.z), { radius: 14 }));
  let slideT = 0, flyT = 0; const shatter = createShatter(G);
  return {
    shatter, hit,
    burst, ringWave, column, chainColor: chainCol, emit, count: () => P.length,
    levelStart() { try { shatter.prepare(); shatter.clear(); } catch (e) { console.warn('shatter', e); } P.length = 0; C.length = 0; for (const r of rings) r.t = 9; for (const c of columns) c.t = 9; for (const h of rh) { h.p.copy(G.player.pos); h.a = 0; } rbA = 0; },
    frame(dt, real) {
      const d = G.game?.state === 'paused' ? 0 : dt > 0 ? dt : real * .15;   // sparks creep forward through a hit-stop
      let n = 0; const p = iP.array, v = iV.array, c = iC.array, s = iS.array;
      for (let i = P.length - 1; i >= 0; i--) { const o = P[i]; o.t += d; if (o.t >= o.life) { P.splice(i, 1); continue; } if (o.t < 0) continue; const k = Math.exp(-o.drag * d); o.v.x *= k; o.v.y = o.v.y * k + o.gr * d; o.v.z *= k; o.p.addScaledVector(o.v, d); o.rot += o.spin * d; }
      for (const o of P) { if (o.t < 0) continue; const u = o.t / o.life, a = o.a * (1 - u * u * u), z = o.size * (1 + o.grow * u) * (o.k === 0 ? Math.min(1, .4 + u * 6) * (u > .55 ? 1 - (u - .55) / .45 * .75 : 1) : o.k === 7 ? 1 : 1 - u * u * .8); p.set([o.p.x, o.p.y, o.p.z], n * 3); v.set([o.v.x, o.v.y, o.v.z], n * 3); c.set([o.r, o.g, o.b, a], n * 4); s.set([z, o.rot, o.k, o.add], n * 4); n++; }
      quad.instanceCount = n; pmesh.visible = n > 0; if (n) for (const [a, w] of [[iP, 3], [iV, 3], [iC, 4], [iS, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * w); a.needsUpdate = true; }
      for (let i = C.length - 1; i >= 0; i--) { const o = C[i]; o.t += d; if (o.t > o.life) { C.splice(i, 1); continue; } o.v.y -= 24 * d; o.p.addScaledVector(o.v, d); o.r.addScaledVector(o.w, d); if (o.p.y < o.fl + .06 && o.v.y < 0) { o.p.y = o.fl + .06; o.v.y *= -.42; o.v.x *= .6; o.v.z *= .6; o.w.multiplyScalar(.5); } }
      chips.count = C.length; chips.visible = C.length > 0; C.forEach((o, i) => { const q = o.s * Math.min(1, (o.life - o.t) * 4); chips.setMatrixAt(i, mm.compose(o.p, mq.setFromEuler(me.set(o.r.x, o.r.y, o.r.z)), ms.setScalar(q))); chips.setColorAt(i, o.c); }); if (C.length) { chips.instanceMatrix.needsUpdate = true; chips.instanceColor.needsUpdate = true; }
      shatter.frame(d);
      // a shell on its way: a tail in his own colour and a ring of light round it, so one can follow it with the eye to the place where it lands
      if (dt > 0 && G.combat?.enemies && (flyT -= dt) < 0) { flyT = .022; for (const e of G.combat.enemies) if (e.state === 'fly' && e.target) { const p = e.target.pos, v = e.vel; emit({ p: p.clone(), v: v.clone().multiplyScalar(.12), c: OWN[e.type] || 0xffd257, size: .8, life: .42, shape: 'glow', add: .7, hdr: 1.4, a: .9, grow: -.6 }); emit({ p: p.clone().add(V(R(.25), R(.25), R(.25))), v: v.clone().multiplyScalar(.3), c: 0xffe7a0, size: R(.14, .26), life: R(.25, .45), shape: 'streak', add: .7, hdr: 1.7, drag: 2 }); } }
      for (const r of rings) { r.t += d; const u = r.t / r.life; r.m.visible = u >= 0 && u < 1; if (!r.m.visible) continue; const e = 1 - (1 - u) ** 3; r.m.scale.setScalar(Math.max(.05, r.r * e)); r.m.material.uniforms.a.value = (1 - u) ** 1.3 * r.a; if (r.face) { r.m.quaternion.setFromUnitVectors(ms.set(0, 1, 0), tmp.subVectors(G.camera.position, r.m.position).normalize()); } }
      for (const o of columns) { o.t += d; const u = o.t / o.life; o.m.visible = u < 1; if (!o.m.visible) continue; const up = Math.min(1, u * 5); o.m.scale.set(o.r * (1 - u * .35), o.h * (1 - (1 - up) ** 2) * (u > .7 ? 1 - ((u - .7) / .3) ** 2 : 1) + .01, o.r * (1 - u * .35)); o.m.material.uniforms.t.value = o.t; o.m.material.uniforms.a.value = 1 - u * u; }
      // ribbon
      const Pl = G.player, st = Pl.state, fast = st === 'zip' || st === 'slam' || st === 'longjump' || ((st === 'bounce' || st === 'ring') && (Pl.chain || 0) >= 2); rbA += ((fast ? 1 : 0) - rbA) * Math.min(1, d * (fast ? 40 : 9));
      if (dt > 0) { const h = rh.pop(); h.p.copy(Pl.pos); h.p.y += .75; h.a = rbA; if (h.p.distanceTo(rh[0].p) > 6) for (const o of rh) o.a = 0; rh.unshift(h); if (st === 'slide' && (slideT -= dt) < 0) { slideT = .035; burst('dust', Pl.pos, { n: 2, scale: 1.3, dir: Pl.facing, surface: 'sand' }); } }
      let any = 0; const cam = G.camera.position; for (let i = 0; i < RN; i++) { const h = rh[i], b = rh[Math.min(RN - 1, i + 1)], f = i ? rh[i - 1] : h; tmp.subVectors(f.p, b.p); ms.subVectors(cam, h.p); tmp.cross(ms); const l = tmp.length(), w = l > 1e-5 ? .42 * (1 - i / RN) / l : 0; rbp.set([h.p.x + tmp.x * w, h.p.y + tmp.y * w, h.p.z + tmp.z * w, h.p.x - tmp.x * w, h.p.y - tmp.y * w, h.p.z - tmp.z * w], i * 6); const a = h.a * (1 - i / (RN - 1)) ** 1.5 * .55; rba[i * 2] = rba[i * 2 + 1] = i ? a : 0; any = Math.max(any, a); }
      ribbon.visible = any > .01; if (ribbon.visible) { rb.attributes.position.needsUpdate = rb.attributes.al.needsUpdate = true; ribbon.material.uniforms.c.value.set(chainCol(Pl.chain || 1)); }
    },
  };
}
