// fx.js (tull) - sparks, dust, blade arcs, ground tells, the stamina ring, and everything that makes an echo an echo.
// Colour law: cyan = echoes only, orange-red = danger only, warm white = you and your tools.
import * as THREE from 'three';
import { on, G } from './state.js';

const DANGER = new THREE.Color('#ff4d1c'), CYAN = new THREE.Color('#46d8f5'), WARM = new THREE.Color('#ffeccb'), WHITE = new THREE.Color('#ffffff');
const flatV = `varying vec2 vP; void main(){ vP=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const decal = (u, frag, add) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: flatV, fragmentShader: frag, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const plane = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);

const TELL = `uniform vec4 uS; uniform float uType,uK,uO,uT,uR; uniform vec3 uC; varying vec2 vP;
  void main(){ vec2 p=vP*uR; float d, prog; float r=length(p), an=abs(atan(p.x,p.y));
    if(uType<.5){ float side=(an-uS.y*.5)*r; d=max(r-uS.x, side); if(an-uS.y*.5>1.57) d=max(d,r); prog=r/uS.x; }
    else if(uType<1.5){ vec2 q=p-vec2(0.,uS.y); d=length(q)-uS.x; prog=length(q)/uS.x; }
    else if(uType<2.5){ d=max(abs(p.x)-uS.y*.5, max(-p.y,p.y-uS.x)); prog=p.y/uS.x; }
    else { d=max(r-uS.x,uS.y-r); prog=(r-uS.y)/(uS.x-uS.y); }
    if(d>.12) discard;
    float edge=smoothstep(.13,.03,abs(d)), fill=step(prog,uK)*step(d,0.), front=smoothstep(.10,.0,abs(prog-uK))*step(d,0.);
    float hatch=step(.5,fract((p.x+p.y)*1.3-uT*.6));
    float a=edge*(.55+.45*uK)+fill*(.16+.16*hatch+.25*uK*uK)+front*.45+step(d,0.)*.07;
    vec3 c=mix(uC,vec3(1.,.86,.62),clamp(front*.6+smoothstep(.86,1.,uK)*.75,0.,1.));
    gl_FragColor=vec4(c,clamp(a,0.,1.)*uO);
    #include <colorspace_fragment>
  }`;

export function createFx(scene) {
  // ---- particles: one streaky additive batch (sparks), one soft batch (dust)
  const mk = (N, soft) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), c = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
    g.setAttribute('iP', a); g.setAttribute('iV', b); g.setAttribute('iC', c); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: soft ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: `attribute vec4 iP,iV,iC; varying vec2 vQ; varying vec4 vC; void main(){ vQ=position.xy; vC=iC; vec4 c=viewMatrix*vec4(iP.xyz,1.);
        ${soft ? 'c.xy+=position.xy*iP.w;' : 'vec3 e=(viewMatrix*vec4(iV.xyz,0.)).xyz; float l=length(e.xy); vec2 d=l>.01?e.xy/l:vec2(0.,1.); c.xy+=d*position.y*(iP.w+l*.022)+vec2(-d.y,d.x)*position.x*iP.w;'}
        gl_Position=projectionMatrix*c; }`,
      fragmentShader: `varying vec2 vQ; varying vec4 vC; void main(){ float d=${soft ? 'dot(vQ,vQ); float a=(1.-d)*(1.-d)' : 'max(abs(vQ.x),abs(vQ.y)*abs(vQ.y)); float a=1.-d*d'}; if(d>1.) discard; gl_FragColor=vec4(vC.rgb,vC.a*a);
        #include <colorspace_fragment>
      }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = soft ? 6 : 9; scene.add(mesh);
    const P = []; return {
      add(o) { if (P.length >= N) P.shift(); P.push(o); },
      step(dt) { let n = 0; for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; } }
        for (const p of P) { p.vy -= (p.g || 0) * dt; const dr = Math.exp(-(p.drag || 0) * dt); p.vx *= dr; p.vy *= dr; p.vz *= dr; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .03) { p.y = .03; p.vy *= -.35; p.vx *= .6; p.vz *= .6; }
          const k = p.t / p.life, s = p.s * (soft ? 1 + k * 2.2 : 1 - k * .6), al = p.a * (soft ? Math.min(1, k * 8) * (1 - k) : 1 - k * k); a.setXYZW(n, p.x, p.y, p.z, s); b.setXYZW(n, p.vx, p.vy, p.vz, 0); c.setXYZW(n, p.c.r, p.c.g, p.c.b, al); n++; }
        g.instanceCount = n; mesh.visible = n > 0; a.needsUpdate = b.needsUpdate = c.needsUpdate = n > 0; },
      clear() { P.length = 0; },
    };
  };
  const sparks = mk(420, false), dusts = mk(160, true), R = (a, b) => a + Math.random() * (b - a), DUST = new THREE.Color('#8a8580');
  const burst = (x, y, z, dir, n, sp, col, spread = 1) => { for (let i = 0; i < n; i++) { const a = dir + (Math.random() - .5) * 2.4 * spread, v = R(.25, 1) * sp; sparks.add({ x, y, z, vx: Math.sin(a) * v, vy: R(.1, .8) * sp * .7, vz: Math.cos(a) * v, g: 16, drag: 2.2, s: R(.012, .035), a: 1, c: col, t: 0, life: R(.18, .55) }); } };
  const puff = (x, y, z, n, r, sp, col = DUST, al = .3) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3; dusts.add({ x: x + Math.sin(a) * r * R(.2, 1), y: y + R(0, .2), z: z + Math.cos(a) * r * R(.2, 1), vx: Math.sin(a) * sp * R(.3, 1), vy: R(.1, .7), vz: Math.cos(a) * sp * R(.3, 1), drag: 3, s: R(.18, .42), a: al, c: col, t: 0, life: R(.5, 1.1) }); } };

  // ---- pooled flat things
  const tells = [], rings = [], arcs = [], stars = [], marks = new Set(), columns = [];
  const ringMat = c => decal({ uK: { value: 0 }, uO: { value: 1 }, uC: { value: new THREE.Color(c) } }, `uniform float uK,uO; uniform vec3 uC; varying vec2 vP; void main(){ float r=length(vP), w=.02+.12*(1.-uK); float a=smoothstep(w,0.,abs(r-.98+w)); a+=.25*smoothstep(.5,1.,r)*step(r,.98)*(1.-uK); gl_FragColor=vec4(uC,a*uO*(1.-uK));
    #include <colorspace_fragment>
  }`, true);
  const ring = (x, z, r, color = '#ffeccb', life = .5) => { const m = new THREE.Mesh(plane, ringMat(color)); m.position.set(x, .07, z); m.renderOrder = 4; scene.add(m); rings.push({ m, t: 0, life, r }); };
  // impact star: three frames of hard white, the punctuation of every hit
  const starMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Color() } },
    vertexShader: 'varying vec2 vQ; void main(){ vQ=position.xy; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*c; }',
    fragmentShader: `uniform float uK,uA; uniform vec3 uC; varying vec2 vQ; void main(){ float c=cos(uA),s=sin(uA); vec2 q=mat2(c,-s,s,c)*vQ; float r=length(q), l=max(0.,1.-abs(q.x))*smoothstep(.05*(1.-uK),0.,abs(q.y)*(1.+abs(q.x)*2.)), m=max(0.,1.-abs(q.y)*1.7)*smoothstep(.04*(1.-uK),0.,abs(q.x));
      float a=l+m+smoothstep(.26*(1.-uK),0.,r); gl_FragColor=vec4(mix(uC,vec3(1.),smoothstep(.3,.0,r)),a*(1.-uK*uK));
      #include <colorspace_fragment>
    }` });
  const star = (x, y, z, dir, size, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), starMat()); m.position.set(x, y, z); m.scale.setScalar(size); m.material.uniforms.uA.value = dir + Math.PI / 2; m.material.uniforms.uC.value.copy(col); m.frustumCulled = false; m.renderOrder = 10; scene.add(m); stars.push({ m, t: 0, life: .16 }); };

  // ---- blade arcs: fired automatically by models.js when a strike pose starts
  const arcGeo = (() => { const p = [], u = [], ix = [], N = 28; for (let i = 0; i <= N; i++) { const k = i / N, a = -1.35 + 2.7 * k; for (const q of [0, 1]) { const r = q ? 1 : .42 + .3 * Math.abs(k - .5) * 2; p.push(Math.sin(a) * r, 0, Math.cos(a) * r); u.push(k, q); } if (i < N) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; })();
  const arcMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uC: { value: new THREE.Color() }, uD: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uK,uD; uniform vec3 uC; varying vec2 vU; void main(){ float x=uD>0.?vU.x:1.-vU.x; float head=min(1.,uK*2.6)*1.08, tail=max(0.,uK*1.7-.62); float a=smoothstep(tail-.02,head,x)*step(x,head); a*=pow(vU.y,1.6)*(.45+.55*smoothstep(.8,1.,vU.y))+.35*smoothstep(.93,1.,vU.y); a*=1.-smoothstep(.55,1.,uK); gl_FragColor=vec4(mix(uC,vec3(1.),smoothstep(.85,1.,vU.y)*.7),a);
      #include <colorspace_fragment>
    }` });
  function swing(s) {
    const foe = s.kind !== 'hero', col = s.echo && !s.hostile ? CYAN : foe || s.hostile ? DANGER : WARM; if (s.style === 'throw' || s.style === 'lunge' && s.kind === 'skitter') return;
    const m = new THREE.Mesh(arcGeo, arcMat()), reach = foe ? (s.kind === 'husk' ? 2.2 : s.s * 1.95) : 2.35, g = new THREE.Group(); m.material.uniforms.uC.value.copy(col); g.position.set(s.x, (foe ? .95 : 1.0) * Math.min(s.s, 1.6), s.z); g.rotation.y = s.a; g.add(m); m.scale.setScalar(reach); let life = .24;
    if (s.style === 'overhead') { m.rotation.set(0, 0, Math.PI / 2); m.scale.set(reach * .95, 1, reach * .95); m.rotation.y = 0; m.rotation.x = -.35; m.material.uniforms.uD.value = -1; life = .22; }
    else if (s.style === 'thrust' || s.style === 'lunge') { m.scale.set(reach * .22, 1, reach * 1.35); }
    else if (s.style === 'slam') { m.scale.set(.01, 1, .01); }
    else { m.material.uniforms.uD.value = s.style === 'swingL' ? -1 : 1; m.rotation.z = s.style === 'swingL' ? -.2 : .22; m.rotation.x = .1; if (s.style === 'sweep') { m.scale.setScalar(s.s * 2.7); life = .34; } }
    m.frustumCulled = false; m.renderOrder = 8; scene.add(g); arcs.push({ m, g, t: 0, life });
  }
  on('swing', swing);

  // ---- stamina ring: yours alone; the spent slice burns white then shrinks
  const stam = new THREE.Mesh(plane, decal({ uK: { value: 1 }, uL: { value: 1 }, uH: { value: 0 }, uV: { value: 0 } }, `uniform float uK,uL,uH,uV; varying vec2 vP; void main(){ float r=length(vP), a=atan(vP.x,-vP.y)/6.2832+.5; float w=smoothstep(.055,.03,abs(r-.86)), th=smoothstep(.02,.008,abs(r-.86));
      float on=step(a,uK), lag=step(a,uL)*(1.-on); float notch=step(.06,abs(fract(a*20.)-.5)*2.*.5+.02); vec3 c=mix(vec3(1.,.95,.84),vec3(1.,.3,.1),uH); float al=(w*(on*.85+lag)*notch+th*.22)*uV; gl_FragColor=vec4(lag>.5?vec3(1.):c,al);
      #include <colorspace_fragment>
    }`)); stam.position.y = .055; stam.scale.setScalar(.82); stam.renderOrder = 3; scene.add(stam); let lagK = 1, vis = 0;

  // ---- your boot prints: 160 of them, oldest overwritten. The moon keeps everything.
  const PN = 160, prints = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .36).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; void main(){ vec2 p=vU*2.-1.; float w=.72+.22*p.y; float b=smoothstep(1.,.82,length(vec2(p.x/w,p.y))); float tr=step(.42,fract(vU.y*7.)); gl_FragColor=vec4(vec3(.035,.035,.045),b*(.24+.38*tr)); }' }), PN), PM = new THREE.Matrix4(), PQ = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1), PV = new THREE.Vector3(); let pi = 0, foot = 1, lx = null, lz = 0;
  for (let i = 0; i < PN; i++) prints.setMatrixAt(i, PM.makeScale(0, 0, 0)); prints.frustumCulled = false; prints.renderOrder = 1; scene.add(prints);
  function step() { const p = G.player; if (!p) return; if (lx === null || Math.hypot(p.x - lx, p.z - lz) > 6) { lx = p.x; lz = p.z; return; } const d = Math.hypot(p.x - lx, p.z - lz); if (d < .62) return; const a = Math.atan2(p.x - lx, p.z - lz); lx = p.x; lz = p.z; foot = -foot;
    prints.setMatrixAt(pi, PM.compose(PV.set(p.x + Math.cos(a) * .15 * foot, .035, p.z - Math.sin(a) * .15 * foot), PQ.setFromAxisAngle(UP, a), ONE)); prints.instanceMatrix.needsUpdate = true; pi = (pi + 1) % PN; if (p.speed > 4) puff(p.x, .04, p.z, 1, .1, .5, DUST, .14); }

  // ---- the echo's mark: a nine-notch clock at its feet, the path it walked, and a thread of light you can see from far off
  const dialFrag = `uniform float uK,uO,uT; uniform vec3 uC; varying vec2 vP; void main(){ float r=length(vP), a=atan(vP.x,-vP.y)/6.2832+.5; float seg=step(.05,fract(a*9.))*step(fract(a*9.),.95); float ringA=smoothstep(.05,.02,abs(r-.88))*seg; float done=step(a,uK); float hand=smoothstep(.02,.0,abs(a-uK)*r)*step(r,.95)*step(.3,r);
      float al=ringA*(.28+.72*done)+hand*.9+smoothstep(.0,1.,r)*step(r,.84)*.12*done; gl_FragColor=vec4(mix(uC,vec3(1.),hand),al*uO);
      #include <colorspace_fragment>
    }`;
  const beamGeo = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), beamMat = (c, o) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: c.clone() }, uO: { value: o }, uT: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uC; uniform float uO,uT; varying vec2 vU; void main(){ float x=abs(vU.x-.5)*2.; float a=(smoothstep(1.,0.,x)*.22+smoothstep(.16,0.,x))*pow(1.-vU.y,1.4)*(.7+.3*step(.5,fract(vU.y*26.-uT*1.6))); gl_FragColor=vec4(uC,a*uO);
      #include <colorspace_fragment>
    }` });
  const pathGeo = pts => { const p = [], u = [], ix = []; let L = 0; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * .05, nz = (b[0] - a[0]) / d * .05; if (i) L += Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]); p.push(pts[i][0] + nx, 0, pts[i][1] + nz, pts[i][0] - nx, 0, pts[i][1] - nz); u.push(i / (pts.length - 1), L, i / (pts.length - 1), L); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; };

  const api = {
    hit(x, y, z, dir = 0, heavy = false, faction) { const c = faction === 'echo' ? CYAN : heavy ? new THREE.Color('#ffd9a0') : WARM; burst(x, y, z, dir, heavy ? 30 : 16, heavy ? 12 : 8.5, c, .75); burst(x, y, z, dir + Math.PI, heavy ? 8 : 4, 4, WHITE, 1.4); star(x, y, z, dir, heavy ? 1.9 : 1.15, c); puff(x, y * .4, z, heavy ? 5 : 2, .3, 2); if (heavy) ring(x, z, 1.8, c, .3); },
    dust(x, z, n = 6) { puff(x, .08, z, n, .35, 1.6); },
    ring,
    spark(x, y, z, n = 14) { burst(x, y, z, Math.random() * 6.3, n, 6, WHITE, 3); star(x, y, z, Math.random() * 3, .7, WHITE); },
    slam(x, z, r = 2) { puff(x, .1, z, 16, r * .8, r * 1.8, DUST, .42); ring(x, z, r * 1.25, '#ffd9b0', .42); burst(x, .1, z, 0, 14, 7, new THREE.Color('#b9aea0'), 3); },
    tell(sh, x, z, a = 0, seconds = .6, friendly = false) {
      const type = { arc: 0, circle: 1, line: 2, ring: 3 }[sh.type] ?? 1, S = type === 0 ? [sh.reach, Math.min(sh.arc, 6.28)] : type === 1 ? [sh.reach, sh.ahead || 0] : type === 2 ? [sh.reach, sh.width] : [sh.reach, sh.inner], ext = sh.reach + (type === 1 ? (sh.ahead || 0) : 0) + .3;
      const u = { uS: { value: new THREE.Vector4(S[0], S[1], 0, 0) }, uType: { value: type }, uK: { value: 0 }, uO: { value: 1 }, uT: { value: 0 }, uR: { value: ext }, uC: { value: friendly ? CYAN : DANGER } }, m = new THREE.Mesh(plane, decal(u, TELL)); m.scale.set(ext, 1, ext); m.position.set(x, .06 + tells.length % 5 * .004, z); m.rotation.y = a; m.renderOrder = 2; scene.add(m);
      const o = { m, u, t: 0, life: Math.max(.05, seconds), out: 0 }; tells.push(o); return { end() { o.done = true; }, set(nx, nz, na) { m.position.x = nx; m.position.z = nz; if (na !== undefined) m.rotation.y = na; } };
    },
    clear() { for (const o of tells) o.done = true; sparks.clear(); dusts.clear(); },
    // the moment of death: the tape tears out of you
    echoBorn(x, z) { ring(x, z, 5.5, '#46d8f5', .9); ring(x, z, 2.6, '#e2fdff', .5); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.3, r = R(.2, 1.1); sparks.add({ x: x + Math.sin(a) * r, y: R(.1, 1.9), z: z + Math.cos(a) * r, vx: Math.sin(a) * R(-.4, .8), vy: R(1.5, 7), vz: Math.cos(a) * R(-.4, .8), g: -1.5, drag: 1.2, s: R(.012, .03), a: .95, c: CYAN, t: 0, life: R(.6, 1.6) }); }
      const m = new THREE.Mesh(beamGeo, beamMat(CYAN, 1.5)); m.position.set(x, 0, z); m.scale.set(2.4, 22, 1); m.frustumCulled = false; m.renderOrder = 8; scene.add(m); columns.push({ m, t: 0, life: 1.5 }); },
    // taken: it folds into the hand that took it
    echoGone(x, z) { ring(x, z, 1.6, '#46d8f5', .45); for (let i = 0; i < 40; i++) { const a = Math.random() * 6.3; sparks.add({ x: x + Math.sin(a) * 1.3, y: R(.1, 2), z: z + Math.cos(a) * 1.3, vx: -Math.sin(a) * 3.4, vy: R(-.6, .6), vz: -Math.cos(a) * 3.4, g: 0, drag: .4, s: R(.01, .024), a: .9, c: CYAN, t: 0, life: R(.25, .42) }); } },
    // one per living echo. path = [[x,z],...]; set(loop 0..1, x, z, strength 0..1)
    echoMark({ x, z, path = [], hostile = false }) {
      const c = hostile ? DANGER : CYAN, d = new THREE.Mesh(plane, decal({ uK: { value: 0 }, uO: { value: 1 }, uT: { value: 0 }, uC: { value: c } }, dialFrag, true)); d.scale.setScalar(.95); d.position.set(x, .06, z); d.renderOrder = 3; scene.add(d);
      const b = new THREE.Mesh(beamGeo, beamMat(c, .5)); b.scale.set(.5, 15, 1); b.position.set(x, 0, z); b.renderOrder = 7; b.frustumCulled = false; scene.add(b); let p = null;
      const slim = path.filter((q, i) => !i || i === path.length - 1 || Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]) > .02);
      if (slim.length > 2) { p = new THREE.Mesh(pathGeo(slim), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uC: { value: c }, uO: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float uK,uO; uniform vec3 uC; varying vec2 vU; void main(){ float d=uK-vU.x; float a=.20*step(.4,fract(vU.y*3.))+step(0.,d)*exp(-d*9.)*.9; gl_FragColor=vec4(uC,a*uO);
        #include <colorspace_fragment>
      }` })); p.position.y = .05; p.renderOrder = 3; scene.add(p); }
      const o = { b }; marks.add(o);
      return { set(k, nx = x, nz = z, s = 1) { d.material.uniforms.uK.value = k; d.position.set(nx, .06, nz); b.position.set(nx, 0, nz); d.material.uniforms.uO.value = s; b.material.uniforms.uO.value = .5 * s; if (p) { p.material.uniforms.uK.value = k; p.material.uniforms.uO.value = s; } },
        end() { marks.delete(o); for (const m of [d, b, p]) if (m) { m.removeFromParent(); m.material.dispose(); } if (p) p.geometry.dispose(); } };
    },
    shot(kind) {
      const c = kind === 'echo' ? CYAN : kind === 'player' ? WARM : DANGER, g = new THREE.Group(), core = new THREE.Mesh(new THREE.OctahedronGeometry(.17), new THREE.MeshBasicMaterial({ color: '#fff3df' })), halo = new THREE.Mesh(new THREE.OctahedronGeometry(.32), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })), spot = new THREE.Mesh(plane, decal({ uC: { value: c } }, `uniform vec3 uC; varying vec2 vP; void main(){ float r=length(vP); gl_FragColor=vec4(uC,(1.-r)*step(r,1.)*.55);
        #include <colorspace_fragment>
      }`, true)); core.scale.set(1, 1, 2); g.add(core, halo); scene.add(g, spot); let px = null, pz, n = 0;
      return { set(x, y, z) { if (px !== null) { const a = Math.atan2(x - px, z - pz); if (x !== px || z !== pz) g.rotation.y = a; if (n++ % 2 === 0) sparks.add({ x, y, z, vx: Math.sin(a) * -1 + R(-.6, .6), vy: R(-.2, 1), vz: Math.cos(a) * -1 + R(-.6, .6), g: 5, drag: 1, s: R(.015, .035), a: .9, c, t: 0, life: .35 }); } px = x; pz = z; g.position.set(x, y, z); halo.rotation.z += .4; spot.position.set(x, .06, z); }, end() { if (px !== null) burst(px, g.position.y, pz, g.rotation.y + Math.PI, 12, 5, c, 1.2); g.removeFromParent(); spot.removeFromParent(); core.geometry.dispose(); halo.geometry.dispose(); } };
    },
    staminaRing(x, z, k, spent) { stam.position.x = x; stam.position.z = z; const u = stam.material.uniforms; k = Math.max(0, Math.min(1, k)); u.uK.value = k; if (k >= lagK) lagK = k; u.uL.value = lagK; u.uH.value += ((k < .16 || spent ? 1 : 0) - u.uH.value) * .3; vis = k < .995 ? 1.3 : vis; },
    update(dt) {
      step(); sparks.step(dt); dusts.step(dt); lagK = Math.max(stam.material.uniforms.uK.value, lagK - dt * .55); vis = Math.max(0, vis - dt); stam.material.uniforms.uV.value += (Math.max(.3, Math.min(1, vis)) - stam.material.uniforms.uV.value) * Math.min(1, dt * 9);
      const kill = (L, i) => { const o = L[i]; (o.g || o.m).removeFromParent(); o.m.material.dispose(); L.splice(i, 1); };
      for (let i = tells.length - 1; i >= 0; i--) { const o = tells[i]; o.t += dt; o.u.uK.value = Math.min(1, o.t / o.life); o.u.uT.value += dt; if (o.done || o.t > o.life + 3) { o.out += dt * 7; o.u.uO.value = 1 - o.out; if (o.out >= 1) kill(tells, i); } }
      for (let i = rings.length - 1; i >= 0; i--) { const o = rings[i]; o.t += dt; const k = Math.min(1, o.t / o.life); o.m.material.uniforms.uK.value = k; const s = Math.max(.01, o.r * (1 - (1 - k) ** 3)); o.m.scale.set(s, 1, s); if (k >= 1) kill(rings, i); }
      for (let i = arcs.length - 1; i >= 0; i--) { const o = arcs[i]; o.t += dt; const k = Math.min(1, o.t / o.life); o.m.material.uniforms.uK.value = k; if (k >= 1) kill(arcs, i); }
      for (let i = stars.length - 1; i >= 0; i--) { const o = stars[i]; o.t += dt; const k = Math.min(1, o.t / o.life); o.m.material.uniforms.uK.value = k; if (k >= 1) { o.m.geometry.dispose(); kill(stars, i); } }
      for (let i = columns.length - 1; i >= 0; i--) { const o = columns[i]; o.t += dt; const k = o.t / o.life; o.m.material.uniforms.uO.value = 1.6 * (1 - k) ** 2; o.m.material.uniforms.uT.value += dt; o.m.scale.x = 2.4 * (1 - k * .8); if (k >= 1) kill(columns, i); }
      for (const o of marks) o.b.material.uniforms.uT.value += dt;
    },
  };
  // keepers: one hidden copy of every material, so programs are compiled behind the title and never thrown away
  const keep = new THREE.Group(); keep.position.y = -14; scene.add(keep); const KG = new THREE.PlaneGeometry(.1, .1);
  for (const m of [ringMat('#fff'), starMat(), arcMat(), decal({ uS: { value: new THREE.Vector4(1, 1, 0, 0) }, uType: { value: 1 }, uK: { value: 0 }, uO: { value: 0 }, uT: { value: 0 }, uR: { value: 1 }, uC: { value: DANGER } }, TELL), beamMat(CYAN, 0)]) { const k = new THREE.Mesh(KG, m); k.frustumCulled = false; keep.add(k); }
  const ks = api.shot('foe'), km = api.echoMark({ x: 0, z: 0, path: [[0, 0], [1, 0], [2, 1]] }); ks.set(0, -14, 0); km.set(0, 0, 0, 0); const KEEP = scene.children.slice(-6); setTimeout(() => { keep.visible = false; for (const o of KEEP) if (o !== keep) o.visible = false; }, 2500);
  return api;
}
