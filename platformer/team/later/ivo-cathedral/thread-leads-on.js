// THE THREAD (Ivo, after Tess and Kit). In a tower what comes next is above the edge of the picture: a stranger stood 199 s under the bell he had to ring and saw walls.
// So a thin thread of gold stands exactly where the next leap goes, at his own height, and runs up out of the picture. Rung or reached, it stands at the next one. It only shows; no leap gets shorter, nothing hits less.
// A place brings its rooms: level.thread = [{ box: [x0, x1, z0, z1], way: [[x, y, z, 'g' a bell in the air | 's' a sill or stone one only comes to from the one before it], ...] in order }]. One quad, one draw call, no texture. G.world.thread = { x, y, z its foot, top = the bell it means, or how far the light stands over a stone, on }.
import * as THREE from 'three';
// THE LOOK (Vera): this room is full of pale light, nets on every wall, yellow panes, slanted beams. So the thread is amber and has a dark sheath, then it holds before everything; it is the small sister of the light over the great bell (goal.js).
// It stands nearly still. Every 2.2 s a ring on the floor draws IN and then the light climbs: a stroke of a bell runs out over the floor, this is the same thing backwards. One looks at the floor and then up, and nobody has drawn an arrow.
const VS = `attribute float k; varying vec2 u; varying float vk; uniform vec3 p; uniform float w,h; void main(){ u=uv; vk=k; vec2 d=normalize(cameraPosition.xz-p.xz+1e-4);
  vec3 q=k<.5 ? p+vec3(d.y,0.,-d.x)*position.x*w+vec3(0.,position.y*h,0.) : p+vec3(position.x*3.,.06,position.y*3.); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`;
const FS = `varying vec2 u; varying float vk; uniform float a,t,h,b,floor1; float r(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ float ph=fract(t/2.2), up=ph/.42; vec3 AMBER=vec3(1.,.42,.06), GOLD=vec3(1.,.80,.42);
    if(vk>.5){ float d=length(u*2.-1.), q=clamp((ph-.55)/.45,0.,1.), ring=smoothstep(.13,.0,abs(d-(1.-q)*.92))*smoothstep(0.,.25,q), disc=pow(max(0.,1.-d),1.7); float I=(disc*.72+ring*.70*(1.-d*.4))*floor1; gl_FragColor=vec4(mix(AMBER,GOLD,disc*.8)*I*1.25*a,min(1.,I*.62+pow(max(0.,1.-d),.8)*.30*floor1)*a); return; }
    float y=u.y*h, x=min(1.,abs(u.x*2.-1.)/mix(1.,.55,smoothstep(0.,.55,u.y))), core=pow(smoothstep(.34,0.,x),1.4), halo=pow(max(0.,1.-x),2.2), end=smoothstep(1.,.5,u.y)*smoothstep(-.02,.02,u.y), low=mix(.50,1.,smoothstep(4.5,.5,y)), yc=up*(h+3.), go=y<yc?smoothstep(4.5,0.,yc-y):smoothstep(.7,0.,y-yc), at=exp(-(y-b)*(y-b)*1.1);
    vec2 g=vec2(u.x*4.,y*1.1-t*1.5), i=floor(g), f=fract(g)-.5; float s=r(i), m=smoothstep(.30*s,0.,length(f+vec2(s-.5,r(i+7.)-.5)*.5))*step(.6,s);      // dust, and it rises: the bell above hums
    float I=((core*.36+halo*.22)*low+(core*.95+halo*.85)*go*step(up,1.2)+halo*at*.55+m*halo*.9)*end; gl_FragColor=vec4(mix(AMBER,GOLD,clamp(core*.6+go*step(up,1.2)*.7+m*.5,0.,1.))*I*1.56*a, min(1.,I*.70+smoothstep(1.,.15,x)*.46*end)*a); }`;
const STEP = 3.4, BELL = 6.6, NEAR = 9.5, FAR = 34;   // metres he gets up to a stone and to a bell; what he reaches from here; further away the thread belongs to another part of the place
// one that stands and turns to the lens, one that lies on the floor; together one draw call
const quads = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0, -.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setAttribute('k', new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 1, 1, 1], 1)); g.setIndex([4, 5, 6, 4, 6, 7, 0, 1, 2, 0, 2, 3]); return g; };
export function createThread(G) {
  const m = new THREE.Mesh(quads(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { p: { value: new THREE.Vector3() }, w: { value: 1.3 }, b: { value: 4 }, floor1: { value: 1 }, a: { value: 0 }, t: { value: 0 }, h: { value: 12 } }, vertexShader: VS, fragmentShader: FS }));
  m.frustumCulled = false; m.renderOrder = 9; m.visible = false; m.name = 'thread'; let lies = 1, rooms = null, way = null, at = -1, want = -1, k = 0, t = 0, tick = 0, veil = 0; const next = new THREE.Vector3(), foot = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), ray = new THREE.Vector3();
  // the furthest point of the way he can get to from here; if none is near, the nearest one of this height
  function pick(x, y, z, up = 0) {
    let near = -1, any = -1, bd = FAR; if (!way) return -1; if (way.flat) return y > 9 ? -1 : way.findIndex(q => q[2] > z + 5);   // a path along the ground, in the order of z (Moss)
    way.forEach((p, i) => { if (p[3] === 's') return;   // a sill one only comes to from the bell before it
      const d = Math.hypot(p[0] - x, p[2] - z), h = p[1] - y; if (h < .5 || h > (p[3] ? BELL : STEP) + up || d > FAR) return; if (d < bd) { bd = d; any = i; } if (d < NEAR) near = i; });
    return near >= 0 ? near : any;
  }
  // on a sill or a stone that only leads on: the one after it, however he came there; so nothing calls him back out of the window
  function led(p) { let j = -1; way?.forEach((q, i) => { if (q[3] === 's' && way[i + 1]?.[3] === 's' && Math.hypot(q[0] - p.x, q[2] - p.z) < 9 && Math.abs(q[1] - p.y) < 1.6) j = i + 1; }); return j; }
  // the foot stands on the floor he would leap from: straight below the bell, or the higher floor within two metres beside it (else pool and ring lie under his stone, Vera)
  function put(i) {
    const p = way[i]; next.set(p[0], p[1], p[2]); foot.copy(next); lies = 1; if (p[3] !== 'g') return;
    const y = G.player.pos.y, low = Math.min(y, p[1]) - 2.5; let best = -1e9;
    for (const [dx, dz] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const g = G.physics.raycast(ray.set(p[0] + dx, p[1] - .5, p[2] + dz), DOWN, 40), f = g ? g.point.y : -1e9; if (f > best && f < y + 1.2) best = f; }
    lies = best >= low ? 1 : 0; foot.y = Math.max(best, low);
  }
  G.events.on('ring', e => { if (!way || !e.target) return; const p = e.target.pos, k0 = way.findIndex(q => q[3] && Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z) < 1.6), q = way[k0 + 1], i = k0 >= 0 && q && Math.hypot(q[0] - p.x, q[2] - p.z) < 14 && Math.abs(q[1] - p.y) < 8 ? k0 + 1 : pick(p.x, p.y, p.z, 1.5); /* a bell of the way: straight on to what follows it, a sill or a stone may lie lower */ if (i >= 0) want = i; tick = .25; });
  return {
    get x() { return foot.x; }, get y() { return foot.y; }, get z() { return foot.z; }, get top() { return next.y > foot.y + .1 ? next.y : foot.y + 9; }, get on() { return !!way && at >= 0 && k > .4; }, get index() { return at; }, get way() { return way; },
    start(l) { rooms = l.thread?.length ? l.thread : null; way = null; at = want = -1; k = 0; m.removeFromParent(); m.visible = false; if (rooms) G.scene.add(m); },
    stop() { rooms = way = null; at = want = -1; m.removeFromParent(); },
    step(dt) {
      if (!rooms || G.game.state !== 'playing' || (tick -= dt) > 0) return; const P = G.player, p = P.pos, air = !P.grounded || P.groundMover, on = way && at >= 0 ? way[at] : null;
      // there: a stone or a sill counts as reached when he is over it, even if he never stops hopping
      if (on && on[3] !== 'g' && Math.hypot(p.x - on[0], p.z - on[2]) < 2.4 && p.y > on[1] - .4 && p.y < on[1] + 6) { tick = .15; want = way[at + 1]?.[3] === 's' ? at + 1 : pick(on[0], on[1], on[2]); if (want === at) want = -1; return; }
      if (air) return; tick = .15; const r = rooms.find(r => p.x > r.box[0] && p.x < r.box[1] && p.z > r.box[2] && p.z < r.box[3])?.way || null; if (!r && on?.[3] === 's' && Math.hypot(p.x - on[0], p.z - on[2]) < 16) return;   // led in over a sill: it stays until he is there
      if (r !== way) { way = r; at = -1; k = 0; } want = led(p); if (want < 0) want = pick(p.x, p.y, p.z);
    },
    frame(dt) {
      if (!rooms) return; if (!way) { m.visible = false; return; } t += dt; const P = G.player.pos, on = G.game.state === 'playing' && !G.ride?.on && !G.tide?.on && !G.combat?.fight; if (at !== want) { k -= dt * 6; if (k <= 0) { k = 0; at = want; if (at >= 0) put(at); } } else k += ((on && at >= 0 ? 1 : 0) - k) * Math.min(1, dt * 5);
      m.visible = k > .02 && at >= 0; if (!m.visible) return; const c = G.camera.position, h = 13 + (next.y - foot.y), d = Math.hypot(P.x - foot.x, P.z - foot.z); /* it shows the way and never stands before him (Dov, Hana): between lens and Tolly it goes back to a breath */ { const lx = P.x - c.x, lz = P.z - c.z, L = Math.hypot(lx, lz) || 1, fx = foot.x - c.x, fz = foot.z - c.z, al = (fx * lx + fz * lz) / L, off = Math.abs(fx * lz - fz * lx) / L, hid = al > .3 && al < L - .4 ? Math.min(1, Math.max(0, (1.9 - off * L / Math.max(al, 1)) / 1)) : 0; veil += (hid - veil) * Math.min(1, dt * 7); }
      const u = m.material.uniforms; u.a.value = k * Math.min(1, .45 + d * .16) * (1 - .82 * veil); u.t.value = t; u.h.value = h; u.p.value.copy(foot); u.b.value = next.y - foot.y; u.floor1.value = lies; /* never thinner than a few dots, on a phone and across the nave */ u.w.value = Math.max(1.3, Math.hypot(c.x - foot.x, c.y - foot.y, c.z - foot.z) * .085);
    },
  };
}
