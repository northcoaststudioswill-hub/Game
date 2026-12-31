// The light of the great bell (Ada's idea, Ivo). The camera looks a little down, so the bell stands above the picture nearly everywhere.
// Its light does not: a soft golden column hangs from the bell to the ground, plain in the open, a breath of it through rock, gone when you are near.
// The sparks show the WAY, not the bell: from every bell post you wake to the next one, and again if you stay near it for long (a stranger ran at the wall in front of the light, six falls, Tess). Three draw calls, no textures.
import * as THREE from 'three';
const VS = 'varying vec2 u; varying vec3 w; void main(){ u=uv; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
const FS = `varying vec2 u; varying vec3 w; uniform vec3 c; uniform float a, t, h;
  float r(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ float x=abs(u.x*2.-1.), e=smoothstep(1.,0.,x), core=smoothstep(.34,0.,x);
    float y=u.y*h/3.2-t*1.3, m=0.; vec2 q=vec2(u.x*7.,y), i=floor(q), f=fract(q)-.5; float s=r(i); m=smoothstep(.3*s,0.,length(f+vec2(s-.5,r(i+7.)-.5)*.5))*step(.62,s);
    float v=smoothstep(0.,.22,u.y)*(.45+.55*u.y); float I=(e*e*.6+core*.4)*a*v; gl_FragColor=vec4(c*(I*1.25+m*e*a*v*1.8),I*.75); }`;
const PVS = 'attribute vec4 s; uniform vec3 p0,p1,p2; uniform float t,px; varying float k; void main(){ float l=clamp((t-s.x*.7)/1.5,0.,1.), e=l*l*(3.-2.*l), n=1.-e; vec3 p=p0*n*n+p1*2.*n*e+p2*e*e; float b=sin(l*3.1416); p+=vec3(sin(s.y+l*9.),cos(s.z+l*7.),sin(s.w+l*8.))*(.25+1.5*b); vec4 m=viewMatrix*vec4(p,1.); k=smoothstep(0.,.08,l)*smoothstep(1.,.7,l); gl_Position=projectionMatrix*m; gl_PointSize=min(26.,px*(.16+.12*fract(s.y))/max(.5,-m.z)); }';
const PFS = 'varying float k; uniform vec3 c; void main(){ float d=length(gl_PointCoord*2.-1.); float v=smoothstep(1.,0.,d); gl_FragColor=vec4(c*(v*v*1.6+smoothstep(.35,0.,d)*1.6)*k,1.); }';
export function createGoal(G) {
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }, root = new THREE.Group(), col = new THREE.Color(), V = () => new THREE.Vector3();
  const mk = far => new THREE.ShaderMaterial({ ...add, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthFunc: far ? THREE.GreaterDepth : THREE.LessEqualDepth, uniforms: { c: { value: col }, a: { value: 0 }, t: { value: 0 }, h: { value: 50 } }, vertexShader: VS, fragmentShader: FS });
  const open = mk(false), thru = mk(true), geo = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), A = new THREE.Mesh(geo, open), B = new THREE.Mesh(geo, thru); A.renderOrder = B.renderOrder = 9;
  const N = 34, pg = new THREE.BufferGeometry(), sd = new Float32Array(N * 4); for (let i = 0; i < N; i++) { sd[i * 4] = i / N; for (let j = 1; j < 4; j++) sd[i * 4 + j] = (i * 2.399 * j) % 6.283; }
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); pg.setAttribute('s', new THREE.BufferAttribute(sd, 4));
  const pm = new THREE.ShaderMaterial({ ...add, uniforms: { c: { value: new THREE.Color('#ffe7a0') }, p0: { value: V() }, p1: { value: V() }, p2: { value: V() }, t: { value: 9 }, px: { value: 900 } }, vertexShader: PVS, fragmentShader: PFS }), S = new THREE.Points(pg, pm); S.renderOrder = 10; for (const m of [A, B, S]) m.frustumCulled = false; root.add(A, B, S); root.name = 'goal-light';
  let bell = null, foot = 0, k = 0, t = 0, st = 9;
  let posts = [], far = -1, wait = 0; const here = V();   // bell posts in the order of the way; far = the furthest one woken
  const swarm = from => { if (!bell || G.game.state !== 'playing') return; const p = pm.uniforms, a = p.p0.value.copy(from); a.y += 1.8; const T = G.world?.thread, th = T?.on && Math.hypot(T.x - from.x, T.z - from.z) > 4, n = posts[far + 1], d = p.p2.value.copy(n || bell); if (th) d.set(T.x, T.y + 1.6, T.z); else if (n) d.y += 2.4; /* where a thread stands, the sparks go to it and not through the floors to the post above */ d.sub(a); const l = d.length(); if (l < (th ? 3 : 6)) return; d.multiplyScalar(Math.min(1, 46 / l)).add(a); p.p1.value.copy(a).lerp(d, .35).y += 4 + Math.min(6, l * .12); st = 0; };
  G.events.on('checkpoint', e => { if (!e?.pos) return; let b = 9; posts.forEach((q, i) => { const d = q.distanceTo(e.pos); if (d < b) { b = d; if (i > far) far = i; } }); here.copy(e.pos); wait = 0; swarm(e.pos); });
  return {
    start(level) { const f = (level.entities || []).find(e => e.type === 'finish' || e.type === 'greatfall'); root.removeFromParent(); bell = null; k = 0; st = 9; if (!f) return; posts = level.entities.filter(e => e.type === 'checkpoint').map(e => e.pos.isVector3 ? e.pos.clone() : V().fromArray(e.pos)); far = -1; wait = 0; here.copy(Array.isArray(level.spawn.pos) ? V().fromArray(level.spawn.pos) : level.spawn.pos); const p = f.pos; bell = p.isVector3 ? p.clone() : V().fromArray(p); const R = f.r || 2.6; bell.y -= R * 1.1; const s = level.spawn.pos; foot = Math.min(s.y, bell.y - 30) - 6; col.set(G.art.mood && level.mood === 'deep' ? '#ffc860' : '#ffc04a'); G.scene.add(root); },
    stop() { bell = null; root.removeFromParent(); },
    frame(dt) {
      if (!bell) return; t += dt; st += dt; if (G.game.state === 'playing' && !G.ride?.on && !G.tide?.on && G.player.grounded) { wait += dt; if (wait > (G.world?.thread?.on ? 7 : 11) && (G.world?.thread?.on || G.player.pos.distanceTo(here) < 30)) { wait = 0; swarm(G.player.pos); } } const c = G.camera.position, dx = c.x - bell.x, dz = c.z - bell.z, d = Math.hypot(dx, dz), on = ['playing', 'paused', 'dead'].includes(G.game.state) && !G.ride?.on && !G.tide?.on && G.player.state !== 'swim';
      k += ((on ? 1 : 0) - k) * Math.min(1, dt * 2.5); const near = Math.min(1, Math.max(0, (d - 26) / 34)), a = k * near, w = Math.min(20, 6 + d * .07);
      for (const [m, g] of [[A, .85], [B, .2]]) { m.visible = a > .01; m.position.set(bell.x, foot, bell.z); m.scale.set(w, bell.y - foot, 1); m.rotation.y = Math.atan2(dx, dz); const u = m.material.uniforms; u.a.value = m === B && far + 1 < posts.length ? 0 : a * g; u.t.value = t; u.h.value = bell.y - foot; }
      S.visible = st < 2.4 && k > .1; if (S.visible) { pm.uniforms.t.value = st; pm.uniforms.px.value = (G.canvas?.height || 720) * G.camera.projectionMatrix.elements[5] * .5; }
    },
  };
}
