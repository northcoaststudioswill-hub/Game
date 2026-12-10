// Unquiet · visions: short scenes between fights. When a Warden or a Cantor falls, Ode sees something of Halcyon whole:
// the night the Static lit every lamp, the city from the signal tower, the Stilled watching, the fall through the broken gate.
// Each plays once, a few seconds long, and any tap or key ends it.
import * as THREE from './three.module.min.js';
import { G } from './si-mat.js';
import { Actor } from './si-anim.js';
import { halcyon, torchbearers, marchSpots, watchers, sky } from './vista.js';

const glowMat = (col, op = .9) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const basic = col => new THREE.MeshBasicMaterial({ color: col, fog: true });
const softTex = (() => { let t; return () => t || (t = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })()); })();
const v3 = new THREE.Vector3();

// what each vision is: a title, its lines (with when they start), how long it runs, and how its little world is built
const VISIONS = {
  lighting: { title: 'THE LIGHTING', dur: 10.5, lines: [[.8, 'Every night the Static light one lamp, on the roof of the old signal tower.'], [4, 'Once, before the Hush, they lit every lamp in Halcyon in a single night.'], [7.4, 'They walked in from the Saltreach with their torches, and nobody slept.']] },
  city: { title: 'FROM THE SIGNAL TOWER', dur: 11, lines: [[.8, 'From up here you can see all of it.'], [3.8, 'Seven seats round one Spire, and a string from every seat down into every street.'], [7.4, 'Cut one, and a whole district hears itself again.']] },
  watchers: { title: 'THE STILLED', dur: 10, lines: [[.8, 'They were people. Somewhere under the glaze, they still are.'], [4.2, "They watch the torch because it's the only thing in Halcyon that moves on its own."], [7.4, "Don't look away. They'd notice."]] },
  ward: { title: 'THE GLAZE', dur: 10, lines: [[.8, 'They tell you the glaze is peace.'], [3.8, "Hold your hand up to it. It isn't warm. It isn't anything."], [7, 'Keep it lit anyway.']] },
  fall: { title: 'THROUGH THE GATE', dur: 10.5, lines: [[.8, 'The gate broke, and for a moment there was nothing under me.'], [4.2, "I wasn't afraid. I'd been falling for years. I'd just never felt the air."], [7.6, 'The inner city was waiting at the bottom. So was I.']] }
};

// each scene's little world on its own, so the Stage can cut to them as B-roll
function lights(list) { const P = G.uLP.value, C = G.uLC.value; for (let i = 0; i < 8; i++) { const l = list[i]; if (l) { P[i].set(l[0], l[1], l[2], l[3]); C[i].set(l[4], l[5], l[6]); } else P[i].w = 0; } }
function ambient(sun, sky0, gnd) { G.uSunCol.value.setRGB(...sun); G.uSky.value.setRGB(...sky0); G.uGnd.value.setRGB(...gnd); G.uFogK.value = 0; G.uImpact.value = 0; }

export function visionScene(key, O) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .05, 1200), ode = new Actor(O.built, scene); ode.setWeapon(O.weapon || 'rattle'); ode.echoAmt = 0;
  const tipOf = () => (ode.mesh.tip ? ode.mesh.tip.getWorldPosition(v3) : v3.set(ode.x, 1.8, ode.z)).clone();
  let upd = () => { };
  if (key === 'lighting') { // a street at night; the Static walking towards us behind Ode, torches coming up as they come
    scene.background = new THREE.Color(0x0a0d13); scene.fog = new THREE.Fog(0x0a0d13, 10, 55);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(30, 120), basic(0x121418)); gr.rotation.x = -Math.PI / 2; gr.position.z = -30; scene.add(gr);
    for (const sd of [-1, 1]) for (let i = 0; i < 12; i++) { const h = 7 + (i * 37 % 9), b = new THREE.Mesh(new THREE.BoxGeometry(5, h, 7), basic(0x161a21)); b.position.set(sd * (6.5 + (i % 2)), h / 2, 8 - i * 8); scene.add(b); }
    const S = torchbearers(marchSpots(13, 1.35)); S.position.z = -1.5; scene.add(S);
    ode.setWeapon('rattle'); ode.perform('torchMarch', 100, 0, .01);
    upd = (t, dt) => { const sp = .75; ode.z += sp * dt; S.position.z += sp * dt; const lift = Math.min(1, Math.max(0, (t - 3.5) / 2.5)); S.userData.update(t, lift);
      cam.position.set(1.4 - t * .05, .9 + t * .03, ode.z + 6.2 - t * .12); cam.lookAt(0, 1.6, ode.z - 3);
      const tp = tipOf(), L = [[tp.x, tp.y, tp.z, 4, .3, 1.1, 1]]; for (let r = 0; r < 4; r++) L.push([0, 2.2, S.position.z - 1.5 - r * 2.2, 6, .2 * (.6 + lift), .8 * (.6 + lift), .72 * (.6 + lift)]); lights(L);
      ambient([.06, .08, .13], [.02, .03, .05], [.01, .012, .016]); };
  } else if (key === 'city') { // the roof of the signal tower, Ode at the parapet, all of Halcyon out there
    scene.add(sky([.006, .01, .025], [.13, .16, .24])); scene.fog = new THREE.Fog(0x1c2538, 80, 520);
    const city = halcyon({ seed: 11 }); city.position.set(0, -55, -170); scene.add(city);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8, .4, 6), basic(0x24262a)); roof.position.set(0, -.2, 0); scene.add(roof);
    const par = new THREE.Mesh(new THREE.BoxGeometry(8, .9, .3), basic(0x2c2e33)); par.position.set(0, .45, -2.9); scene.add(par);
    const mast = new THREE.Mesh(new THREE.BoxGeometry(.16, 6, .16), basic(0x34363a)); mast.position.set(2.8, 3, -2.2); scene.add(mast);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 14, 10), glowMat(0x3fe6d4)); lamp.position.set(2.8, 6.1, -2.2); scene.add(lamp);
    ode.x = -.3; ode.z = -2.2; ode.yaw = Math.PI; ode.setWeapon('rattle');
    upd = (t) => { city.userData.update(t); const k = Math.min(1, t / 9), e = k * k * (3 - 2 * k);
      cam.position.set(1.5 - e * .9, 2.1 - e * .25, 1.8 - e * 2.3); cam.lookAt(-4 + e * 3, -4 - e * 6, -170);
      lamp.material.opacity = .8 + Math.sin(t * 2) * .15; const tp = tipOf(); lights([[2.8, 6.1, -2.2, 7, .3, 1, .9], [tp.x, tp.y, tp.z, 3, .3, 1, .9], [0, 30, -60, 80, .25, .2, .4]]);
      ambient([.12, .14, .22], [.05, .06, .1], [.02, .02, .03]); ode.yaw = Math.PI; };
  } else if (key === 'watchers') { // Ode alone with the torch up, the Stilled standing all round in the dark, only their eyes lit
    scene.background = new THREE.Color(0x05070b); scene.fog = new THREE.Fog(0x05070b, 6, 40);
    const gr = new THREE.Mesh(new THREE.CircleGeometry(60, 48), basic(0x0e1014)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    const W = watchers({ seed: 3, n: 340, near: 7, far: 38, arc: 2, facing: 0, cx: 0, cz: 0, eye: .3 }); scene.add(W);
    ode.setWeapon('rattle'); ode.perform('torchHigh', 80, 0, .01);
    upd = (t) => { const an = .6 + t * .09; cam.position.set(Math.sin(an) * 4.2, 1.35 + t * .04, Math.cos(an) * 4.2); cam.lookAt(0, 1.7, 0);
      const tp = tipOf(), fl = 1 + Math.sin(t * 17) * .06; lights([[tp.x, tp.y, tp.z, 7 * fl, .35, 1.2, 1.05], [tp.x, tp.y + 1, tp.z, 14, .06, .2, .18]]); W.userData.eyes.material.opacity = .7 + Math.sin(t * 3) * .1;
      ambient([.02, .025, .04], [.01, .012, .02], [.005, .005, .008]); };
  } else if (key === 'ward') { // a huge cold light, a hooded shape in it, and Ode with a hand up against it and the torch held high behind
    scene.background = new THREE.Color(0x0a0708); scene.fog = new THREE.Fog(0x0a0708, 14, 60);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xfff0c8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); disc.position.set(1.5, 5.5, -18); scene.add(disc);
    const core = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ color: 0xfff6e2, fog: false })); core.position.set(1.5, 5.5, -18.2); scene.add(core);
    const hood = new THREE.Group(); hood.position.set(3.2, 0, -12); scene.add(hood); const hm = basic(0x070506);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.6, 8, 16), hm); body.position.y = 4; hood.add(body); const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), hm); head.position.y = 8.6; head.scale.set(1, 1.25, 1); hood.add(head);
    const eyes = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), glowMat(0xff2a1a)); eyes.position.set(-.25, 8.6, .95); const e2 = eyes.clone(); e2.position.x = .25; hood.add(eyes, e2);
    const red = new THREE.Mesh(new THREE.PlaneGeometry(40, 8), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x8a1010, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); red.position.set(0, .5, -9); scene.add(red);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), basic(0x0d0b0b)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    ode.setWeapon('rattle'); ode.yaw = Math.PI - .35; ode.play('pWard', { fade: .4 });
    upd = (t) => { const k = Math.min(1, t / 10); cam.position.set(-2.2 + k * .6, .55 + k * .2, 3.6 - k * .7); cam.lookAt(.8, 2.2, -6); hood.position.z = -12 + k * 1.5; disc.material.opacity = .85 + Math.sin(t * 1.3) * .1;
      const tp = tipOf(); lights([[1.5, 5, -6, 14, 1.6, 1.35, 1], [tp.x, tp.y, tp.z, 3, .3, 1.1, 1], [-1, 1, 2, 4, .5, .08, .08]]); ambient([.25, .2, .17], [.04, .03, .03], [.03, .01, .01]); ode.yaw = Math.PI - .35; };
  } else if (key === 'fall') { // the broken gate: Ode in the air, the sky all round, pieces of the gate falling with them, the inner city's fires far below
    scene.add(sky([.18, .34, .5], [.75, .62, .45], 300));
    const bits = []; const mats = [basic(0x8a8278), basic(0x5a4a3c), basic(0xb8b0a0), basic(0x6a2a20)];
    for (let i = 0; i < 26; i++) { const s = .2 + Math.random() * .9, m = new THREE.Mesh(i % 3 ? new THREE.BoxGeometry(s * .2, s * 2.4, s * .2) : new THREE.BoxGeometry(s, s * .6, s * .8), mats[i % 4]);
      m.position.set((Math.random() - .5) * 12, (Math.random() - .5) * 14, -2 - Math.random() * 10); m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); bits.push([m, (Math.random() - .5) * 1.4, .4 + Math.random() * 1.3]); scene.add(m); }
    const clouds = []; for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xf4efe4, transparent: true, opacity: .45, depthWrite: false, fog: false }));
      c.position.set((Math.random() - .5) * 50, (Math.random() - .5) * 40, -18 - Math.random() * 30); clouds.push(c); scene.add(c); }
    const fire = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xff8a3a, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); fire.position.set(0, -16, -20); scene.add(fire);
    ode.setWeapon('rattle'); ode.perform('freefall', 90, 0, .01); ode.sink = 0;
    upd = (t, dt) => { for (const [m, r, up] of bits) { m.position.y += up * dt * 2.2; m.rotation.x += r * dt; m.rotation.z += r * dt * .7; if (m.position.y > 9) m.position.y -= 18; }
      for (const c of clouds) { c.position.y += dt * 3.2; if (c.position.y > 22) c.position.y -= 44; c.lookAt(cam.position); }
      fire.position.y = -16 + t * .35; fire.material.opacity = .55 + t * .03;
      cam.position.set(Math.sin(t * .2) * 1.5, -.6 - t * .05, 4.6 - t * .08); cam.lookAt(0, 2.1, 0); cam.up.set(Math.sin(t * .3) * .25, 1, 0).normalize();
      lights([[2, 8, 4, 30, 1.4, 1.25, 1.05], [0, -8, -6, 30, .9, .45, .2]]); ambient([.9, .85, .75], [.3, .45, .6], [.5, .3, .18]); };
  }
  return { scene, cam, ode, upd };
}

export const VISION_KEYS = Object.keys(VISIONS);

export function createVisions(renderer, getOde) {
  const el = document.createElement('div'); el.id = 'vision';
  el.innerHTML = '<div class="vt"></div><div class="vl"></div><div class="vs">tap to go on</div>';
  const css = document.createElement('style');
  css.textContent = `#vision{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}#vision.on{display:block}
    #vision .vt{position:absolute;top:9%;left:0;right:0;text-align:center;font:700 clamp(14px,2.4vw,22px) 'Courier New',monospace;letter-spacing:.5em;color:#d8f5ef;opacity:.85;text-shadow:0 0 12px rgba(63,214,200,.6)}
    #vision .vl{position:absolute;bottom:13%;left:8%;right:8%;text-align:center;font:italic clamp(16px,2.8vw,28px)/1.35 Georgia,serif;color:#efe9da;text-shadow:0 2px 6px #000,0 0 18px rgba(0,0,0,.8);min-height:2.7em}
    #vision .vs{position:absolute;bottom:4%;right:5%;font:11px system-ui;letter-spacing:.2em;text-transform:uppercase;color:#fff;opacity:.35}
    #vision:before,#vision:after{content:'';position:absolute;left:0;right:0;height:max(9%,calc(60px + env(safe-area-inset-top)));background:#000}#vision:before{top:0}#vision:after{bottom:0}`;
  document.head.appendChild(css); document.body.appendChild(el);
  let V = null, onEnd = null;
  const skip = e => { if (V && V.t > .6) { V.skip = true; if (e && e.cancelable) e.preventDefault(); } };
  addEventListener('keydown', skip, true); addEventListener('pointerdown', skip, true);

  function start(key, then) {
    const D = VISIONS[key]; if (!D) { then && then(); return false; }
    const b = visionScene(key, getOde()); V = { key, D, t: 0, li: -1, ...b }; onEnd = then;
    el.querySelector('.vt').textContent = ''; el.querySelector('.vl').textContent = ''; el.classList.add('on'); return true;
  }
  function end() { if (!V) return; V.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); V = null; el.classList.remove('on'); const f = onEnd; onEnd = null; f && f(); }
  // one frame of the vision; returns false when nothing is playing, so the game draws itself
  function frame(dt) {
    if (!V) return false; V.t += dt; const t = V.t, D = V.D;
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; if (t > .6 && pads.some(p => p.buttons.some(b => b.pressed))) V.skip = true;
    V.upd(t, dt); V.ode.vx = V.ode.vx || 0; V.ode.update(dt, t);
    G.uTime.value = t; G.uView.value.copy(V.cam.position).sub(new THREE.Vector3(V.ode.x, 1.5, V.ode.z)).normalize();
    // the title types in, then each line in its turn
    const ti = Math.min(D.title.length, Math.floor(t * 22)); el.querySelector('.vt').textContent = D.title.slice(0, ti);
    let li = -1; for (let i = 0; i < D.lines.length; i++) if (t >= D.lines[i][0]) li = i;
    if (li >= 0) { const [s, txt] = D.lines[li], n = Math.floor((t - s) * 38); el.querySelector('.vl').textContent = txt.slice(0, n); el.querySelector('.vl').style.opacity = Math.min(1, (t - s) * 3) * (li === D.lines.length - 1 ? Math.min(1, (D.dur - t) * 1.5) : Math.min(1, ((D.lines[li + 1] || [D.dur])[0] - t) * 3)); }
    V.cam.aspect = innerWidth / innerHeight; V.cam.updateProjectionMatrix();
    renderer.setRenderTarget(null); renderer.render(V.scene, V.cam);
    if (t > D.dur || V.skip) end();
    return true;
  }
  return { start, frame, get on() { return !!V; }, get V() { return V; }, keys: Object.keys(VISIONS) };
}
