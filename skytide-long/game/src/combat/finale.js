// The ending of the fight: Tolly falls through the broken crown, hangs inside the bell and becomes its clapper. (Knox)
// Inside: a pendulum. Press throw as you pass the middle to swing wider (stick helps too). It widens slowly by itself, so nobody can get stuck.
// Strike -> hit-stop -> total silence -> the ring leaves the bell across the whole seabed -> the sea comes home.
import * as THREE from 'three';
import { createLook } from '../cine/house.js';
const GOLD = 0xffe7a0, a = new THREE.Vector3(), b = new THREE.Vector3(), clamp = THREE.MathUtils.clamp, ease = k => k * k * (3 - 2 * k);

export function createFinale(G, base, rigParts, H) {
  let state = 'fall', t = 0, th = .16, w = 0, glow = 0, sweet = 0, white = 0, passed = 0, lastSide = 1, pushes = 0, flood = false, done = false, look = null;
  const from = G.player.pos.clone(), pivot = base.clone().setY(base.y + 11.6), LEN = 6.4, WALL = .6, room = new THREE.Group(); room.position.copy(base); room.visible = false; G.scene.add(room);
  const prof = [[6.0, 0], [5.7, 1.1], [4.9, 2.6], [4.4, 5], [4.1, 7.4], [3.6, 9.6], [2.6, 11.2], [1.1, 12]].map(p => new THREE.Vector2(...p));
  const uni = { g: { value: 0 }, t: { value: 0 }, s: { value: 0 } };
  const wallM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: uni, vertexShader: 'varying vec3 p; varying vec2 u; void main(){ p = position; u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float g, t, s; varying vec3 p; varying vec2 u; float h(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ float y = p.y / 12.; vec3 c = mix(vec3(.16,.06,.09), vec3(.62,.34,.10), smoothstep(-.1, .9, y)); float band = smoothstep(.035, .0, abs(fract(p.y * .55) - .5) - .06); c += vec3(.35,.2,.06) * band * .35; c *= .75 + .5 * n(vec2(u.x * 90., p.y * 2.2));
      float cr = abs(n(vec2(u.x * 15., p.y * .7)) - .5); float crack = smoothstep(.022, .0, cr) * smoothstep(.2, .6, n(vec2(u.x * 6. + 3., p.y * .3))); c += vec3(1., .86, .5) * crack * (1.1 + g * 3.);           // daylight through the cracks you made
      c += vec3(1.,.7,.28) * smoothstep(.72, 1., y) * 1.1;  float ringy = smoothstep(.5, .0, abs(p.y - 5.2 - s * 7.)) * s; c += vec3(1.,.85,.5) * (g * .8 + ringy); gl_FragColor = vec4(c, 1.); }` });
  const wall = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), wallM), floor = new THREE.Mesh(new THREE.CircleGeometry(6, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a0812 }));
  const sky = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24).rotateX(Math.PI / 2).translate(0, 11.95, 0), new THREE.MeshBasicMaterial({ color: 0xfff3cf })); room.add(wall, floor, sky);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 2.6, 11.8, 24, 1, true).translate(0, 5.9, 0), new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); room.add(shaft);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1, 6), new THREE.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0x7a1208 })); room.add(rope);
  const mark = new THREE.Mesh(new THREE.TorusGeometry(1.15, .06, 8, 48), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true })); room.add(mark);
  const lamp = new THREE.PointLight(0xffc870, 0, 30, 1.2); lamp.position.set(0, 9.5, 0); room.add(lamp);
  const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;background:#fff7e2;opacity:0;pointer-events:none;z-index:5'; document.body.appendChild(veil);
  const show = inside => { room.visible = inside; for (const o of rigParts()) o.visible = !inside; };
  const bobPos = v => v.set(pivot.x + Math.sin(th) * LEN, pivot.y - Math.cos(th) * LEN - .9, pivot.z);
  G.game.setState('cutscene'); G.player.setCine(true); G.events.emit('boss:finale', { step: 'fall' });

  function strike() {
    state = 'strike'; t = 0; white = 1; G.hitstop(.32); G.events.emit('boss:bell', {}); G.events.emit('silence', { time: 2.6 }); G.audio.duck?.(3); G.ui.prompt?.(null);
  }
  return {
    get state() { return state; }, get swing() { return th; }, get pose() { return look?.pose; }, get look() { return look; }, get pushes() { return pushes; },
    step(dt) {
      t += dt; const P = G.player;
      if (state === 'fall') {                                          // drop through the crown
        const k = Math.min(1, t / .95); P.pos.lerpVectors(from, a.copy(base).setY(base.y + H - 1), ease(k)); P.pos.y += Math.sin(k * Math.PI) * 3.5; white = clamp((k - .72) * 4, 0, 1);
        if (k === 1) { state = 'swing'; t = 0; th = .02; w = .34; show(true); G.events.emit('boss:finale', { step: 'inside' }); G.audio.setMuffle?.(.75); G.ui.prompt?.('throw', 'Swing', 45);   /* it stays until the bell rings, nobody hangs here without a word (Noor) */ }
      } else if (state === 'swing') {
        white = Math.max(0, white - dt * 2.2); const g = 26 / LEN; w += -Math.sin(th) * g * dt; w += Math.sign(w || 1) * .035 * dt;
        if (Math.abs(G.input.move.x) > .3 && Math.sign(G.input.move.x) === Math.sign(w)) w += Math.sign(w) * .07 * dt;
        sweet = Math.max(0, 1 - Math.abs(th) / .24); passed = Math.max(0, passed - dt);
        if ((G.input.throw.pressed || G.input.jump.pressed) && passed <= 0) { passed = .45; const good = sweet > 0; w += Math.sign(w || 1) * (good ? .23 : .05); pushes += good; glow = good ? 1 : .25; G.events.emit('boss:swing', { good, n: pushes }); if (good) { G.hitstop(.03); G.cam?.shake?.(.15, .15); } }
        th += w * dt; bobPos(P.pos); if (Math.abs(th) >= WALL) strike(); if (t > 40) strike();
      } else if (state === 'strike') {                                 // silence. nothing moves but the light
        uni.s.value = Math.min(1, t / 1.6); white = clamp(1 - t * .8, 0, 1) + clamp((t - 1.5) * 1.6, 0, 1); if (t > 2.2) { state = 'out'; t = 0; show(false); try { look = createLook(G, base, rigParts()); } catch (e) { console.warn('look', e); } /* cine/house.js: two without a house (Vera) */ P.pos.copy(base).y += H - .1; G.audio.setMuffle?.(0); G.art.pulse?.(a.copy(base).setY(base.y + 6), 420, 3); G.fx.ringWave?.(a, 60, GOLD); G.cam?.shake?.(.6, 1.2); G.events.emit('boss:finale', { step: 'ring' }); }
      } else if (state === 'out') {
        white = Math.max(0, 1 - t * .9); if (t > 1.4 && !flood && !G.ride?.has('hermit')) { /* with the last ride the sky falls when he has reached the bay, see ride.js */ flood = true; G.events.emit('ending', { pos: base }); }
        look?.step(dt); if ((look ? look.done : t > (G.ride?.has('hermit') ? 4.6 : 9)) && !done) { done = true; if (!G.ride?.start(base)) G.game.completeLevel(); }
      }
    },
    frame(dt, real) {
      glow = Math.max(0, glow - real * 1.6); uni.g.value = glow; uni.t.value = G.time.t; veil.style.opacity = clamp(white, 0, 1).toFixed(3); const C = G.camera;
      if (room.visible) {
        lamp.intensity = 30 + glow * 70; bobPos(b).y += .9 + .55; a.copy(pivot).sub(base); b.sub(base); rope.position.copy(a).lerp(b, .5); rope.scale.y = a.distanceTo(b); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
        mark.position.set(0, 11.6 - LEN + .0, 0); mark.material.opacity = .25 + sweet * .75; mark.scale.setScalar(1 + (1 - sweet) * .35);
        C.position.set(base.x + Math.sin(th) * .5, base.y + 1.6, base.z + 5.0); C.lookAt(base.x + Math.sin(th) * 1.6, base.y + 5.6, base.z); C.rotateZ(-th * .12);
      } else if (state === 'out' && look && !look.done) look.frame(); else if (state === 'out' && !G.ride?.on) { const k = ease(Math.min(1, t / 9)), an = .5 + k * .5, d = 24 + k * 22; C.position.set(base.x + Math.sin(an) * d, base.y + 9 + k * 9, base.z + Math.cos(an) * d); C.lookAt(base.x, base.y + 9 + k * 6, base.z); }
      else if (state === 'fall') { C.lookAt(G.player.pos); }
    },
    dispose() { look?.dispose(); G.scene.remove(room); veil.remove(); wall.geometry.dispose(); wallM.dispose(); G.audio.setMuffle?.(0); },
  };
}
