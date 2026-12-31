// Road life: the little things that make driving round Wildborough feel lived-in.
//  · A horn (equipment button while driving). Residents in the road step aside, friends wave back, a dog barks,
//    birds and wild creatures scatter, the traffic toots back – and lean on it and people will tell you so.
//  · Wave out of the window (wave button) and friends on the pavement wave back.
//  · Headlight beams and a warm pool on the road after dark; tail lights flare when you brake or reverse.
//  · A radio (whistle button in a vehicle): Valley FM, Harbour Jazz, Night Owl Radio or off. Each station is its
//    own generative music, and tuning in gets you the day's forecast.
import * as THREE from 'three';
import { glowM } from '../render/materials.js';
import { lerp, clamp } from '../core/util.js';
import { firstName } from '../core/names.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const first = firstName;
export const STATIONS = [
  null,
  { id: 'radio_folk', name: 'Valley FM 88.2', host: 'Pip Larkspur', bits: ['Next up, a fiddle tune for anyone stuck behind a hay cart.', 'Lovely day for a drive – windows down, everybody!', 'Remember, the bakery closes at six. Plan accordingly.'] },
  { id: 'radio_jazz', name: 'Harbour Jazz 91.4', host: 'Mags Orrin', bits: ['Something slow for the harbour road.', 'This one\'s for the lighthouse keeper. You know who you are.', 'Smooth as a Tidewater soup.'] },
  { id: 'radio_lofi', name: 'Night Owl Radio 97.0', host: 'the Owl', bits: ['Easy listening for easy driving.', 'Mind the deer on the ridge road, night owls.', 'Turn it down a touch if anyone\'s asleep in the back.'] },
];
const SORRY = ['Oh! Sorry, sorry!', 'Coming through? Of course!', 'Eep – after you!', 'Right you are!', 'Out of your way!'];
const WAVE_BACK = ['Hi, {p}!', 'Hello there!', 'Toot toot!', 'Looking good, {p}!', 'Nice wheels!', 'Off somewhere nice?'];
const SPAM = ['All right, all right!', 'We heard you, {p}!', 'Goodness, the noise!', 'Some of us are reading!', 'Is that thing stuck?'];

let beamMat = null, poolMat = null;
function beamMaterial() {
  if (beamMat) return beamMat;
  beamMat = new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    // the cone is built pointing down the y axis: bright at the lamp (y = 0), gone by the far end (y = -1)
    fragmentShader: 'uniform float k; varying float vY; void main(){ float a = pow(clamp(1.0 + vY, 0.0, 1.0), 1.6); gl_FragColor = vec4(vec3(1.0, 0.88, 0.62) * a * 0.16 * k, 1.0); }',
  });
  return beamMat;
}
function poolMaterial() {
  if (poolMat) return poolMat;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,226,160,1)'); gr.addColorStop(0.5, 'rgba(255,210,140,0.45)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  poolMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: true, polygonOffset: true, polygonOffsetFactor: -2 });
  return poolMat;
}

export class RoadLife {
  constructor(game) { this.game = game; this.t = 0; this.blasts = []; this.pending = []; this.honks = [[], []]; this.spamDay = {}; }
  // ------------------------------------------------------------------ fitting each vehicle
  /** Called whenever a vehicle's model is (re)built: beams, a ground pool and its own tail-light material. */
  fit(v) {
    const lights = (v.mesh && v.mesh.lights) || [];
    const fx = new THREE.Group(); fx.visible = false; fx.name = 'headbeams';
    for (const l of lights) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1, 18, 1, true), beamMaterial());
      // apex at the lamp, opening forward and a little down
      cone.geometry.translate(0, -0.5, 0); cone.scale.set(1, 7.5, 1);
      cone.position.copy(l.position); cone.rotation.x = -Math.PI / 2 + 0.1; // y-down → +z, dipped a touch
      cone.renderOrder = 3; cone.castShadow = false; cone.frustumCulled = false; fx.add(cone);
    }
    if (lights.length) {
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.5), poolMaterial());
      pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.06, (v.spec.hl || 1) + 3.8); pool.renderOrder = 2; fx.add(pool);
      (v.body || v.root).add(fx);
    }
    v.beams = lights.length ? fx : null;
    // tail lights: give this vehicle its own copy of the shared night-glow material so it can flare alone
    const shared = glowM('terracotta', 'tail'); v.tailM = null;
    v.root.traverse((o) => { if (o.isMesh && o.material === shared) { if (!v.tailM) { v.tailM = shared.clone(); } o.material = v.tailM; } });
  }
  // ------------------------------------------------------------------ the horn
  horn(p, v) {
    const g = this.game; if (!v || this.t - (v.hornT || -9) < 0.35) return;
    v.hornT = this.t; v.bodyPV = (v.bodyPV || 0) + 0.25;
    g.audio.horn && g.audio.horn(v.type, { x: v.x, z: v.z });
    this.blasts.push({ x: v.x, z: v.z, r: 16, until: this.t + 1.2 });
    if (p) {
      const H = this.honks[p.slot] || (this.honks[p.slot] = []); H.push(this.t); while (H.length && this.t - H[0] > 6) H.shift();
      g.input.rumble(p.source, 0.2, 80);
      this.pending.push({ at: this.t + 0.3, p, v, spam: H.length >= 4 });
    }
  }
  react({ p, v, spam }) {
    const g = this.game, Rx = g.reactions, s = Math.sign(v.speed) || 1, fx = Math.sin(v.yaw) * s, fz = Math.cos(v.yaw) * s;
    let waved = 0, scolded = false;
    for (const n of g.npcs.list) {
      if (!n.visible || n.loc !== 'world' || n.lod > 0 || n.away || n.talkingTo) continue;
      const rx = n.pos.x - v.x, rz = n.pos.z - v.z, d = Math.hypot(rx, rz); if (d > 16) continue;
      const ahead = rx * fx + rz * fz, lat = rx * fz - rz * fx, R = Rx.rx(n);
      n.yaw = Math.atan2(v.x - n.pos.x, v.z - n.pos.z); n.reactT = 3;
      if (ahead > 0 && ahead < 11 && Math.abs(lat) < 2.2 && !(n.activity === 'sit' && !n.dest)) { // in the road: hop aside, politely
        const side = Math.abs(lat) < 0.2 ? (Math.random() < 0.5 ? 1 : -1) : Math.sign(lat);
        n.dodge = { x: fz * side * 5.5, z: -fx * side * 5.5, t: 0.4 }; n.anim.play('nod', 0.8); n.ch.face.expression = 'surprised'; n.exprT = 1.2;
        if (this.t - (R.hornSay || -99) > 6) { R.hornSay = this.t; Rx.say(n, pick(SORRY)); }
        continue;
      }
      if (spam && !scolded && d < 12) { // leaning on it
        if (g.memory) g.memory.add(n.id, 'honk', [p.slot]); scolded = true; n.anim.play('hips', 1.4); n.ch.face.expression = 'angry'; n.exprT = 1.8; Rx.say(n, pick(SPAM).replace('{p}', p.name));
        const day = g.state.day; if (this.spamDay[p.slot] !== day) { this.spamDay[p.slot] = day; g.npcs.befriend(n.id, p.slot, -0.03); }
        continue;
      }
      if (!spam && waved < 3 && d < 13 && Rx.friendship(n, p) >= 1 && this.t - (R.hornWave || -99) > 20) {
        R.hornWave = this.t; waved++; n.anim.play('wave', 1.5); n.ch.face.expression = 'happy'; n.exprT = 1.6;
        if (Math.random() < 0.7) Rx.say(n, pick(WAVE_BACK).replace('{p}', p.name));
      } else if (d < 8) { n.anim.play('turn', 0.8); n.ch.face.expression = 'surprised'; n.exprT = 1; }
    }
    // dogs bark and bounce; cats are not impressed
    if (g.pets) for (const q of g.pets.list) {
      if (q.loc !== 'world' || q.settle || q.agil || q.show || q.state === 'sleep' || !q.view || !q.view.root.visible) continue;
      const d = Math.hypot(q.pos.x - v.x, q.pos.z - v.z); if (d > 15) continue;
      q.yaw = Math.atan2(v.x - q.pos.x, v.z - q.pos.z); q.goal = null;
      if (q.rec.look.kind === 'dog') { q.state = Math.random() < 0.5 ? 'bark' : 'jumpup'; q.stateT = 1.4; g.pets.voice('dog', q.pos, 0.8); }
      else if (d < 5) { q.state = 'hiss'; q.stateT = 1.2; } else { q.state = 'slowblink'; q.stateT = 1.2; }
    }
    // wild things bolt
    if (g.wildlife) for (const c of g.wildlife.list) {
      if (!c.visible || c.loc !== 'world' || c.resident || c.following || g.wildlife.isFriend(c) || c.flee > 0) continue;
      if (Math.hypot(c.pos.x - v.x, c.pos.z - v.z) < 22) g.wildlife.alarm(c, { x: v.x, z: v.z });
    }
    // the traffic toots back
    if (g.traffic) for (const t of g.traffic.list) {
      const o = t.v; if (Math.hypot(o.x - v.x, o.z - v.z) > 18 || this.t - (t.tootT || -99) < 10) continue;
      t.tootT = this.t; this.pending.push({ at: this.t + 0.5 + Math.random() * 0.4, toot: o });
    }
  }
  /** A friendly wave out of the window: friends on the pavement wave back. */
  wave(p, v) {
    const g = this.game, Rx = g.reactions; p.anim.play('wave', 1.4); p.ch.face.expression = 'happy'; p.exprT = 1.5;
    let n0 = null;
    for (const n of g.npcs.list) {
      if (!n.visible || n.loc !== 'world' || n.lod > 0 || n.talkingTo) continue;
      const d = Math.hypot(n.pos.x - v.x, n.pos.z - v.z); if (d > 14) continue;
      const R = Rx.rx(n); if (this.t - (R.carWave || -99) < 15) continue; R.carWave = this.t;
      n.yaw = Math.atan2(v.x - n.pos.x, v.z - n.pos.z); n.reactT = 2.5; n.anim.play('wave', 1.4); n.ch.face.expression = 'happy'; n.exprT = 1.5;
      if (!n0 || Rx.friendship(n, p) > Rx.friendship(n0, p)) n0 = n;
    }
    if (n0 && Math.random() < 0.8) Rx.say(n0, pick(WAVE_BACK).replace('{p}', p.name));
  }
  // ------------------------------------------------------------------ radio
  tune(p, v) {
    const g = this.game; v.radio = ((v.radio || 0) + 1) % STATIONS.length; const st = STATIONS[v.radio];
    g.audio.sfx('tick');
    if (!st) { g.toast(p, '📻 Radio off.'); return; }
    const wx = g.weather, fc = wx && wx.forecastText ? wx.forecastText(wx.plan(g.state.day)) : null;
    g.toast(p, `📻 ${st.name} – ${st.host}: “${pick(st.bits)}”${fc && Math.random() < 0.6 ? ` Today: ${fc}.` : ''}`);
    for (const o of v.occ) if (o && o !== p) g.toast(o, `📻 ${p.name} tuned to ${st.name}.`);
  }
  /** The station playing for the audio mix: whatever's on in a vehicle player 1 (or else player 2) is sitting in. */
  station() {
    for (const p of this.game.players) { const v = p && p.mode === 'vehicle' && p.vehicle && p.vehicle.veh; if (v && v.radio && STATIONS[v.radio]) return STATIONS[v.radio].id; }
    return null;
  }
  admire() {
    const g = this.game, Rx = g.reactions, day = g.state.day;
    for (const v of g.vehicles.list) {
      if (!v.owned || v.traffic || v.occ.some(Boolean) || v.auto) continue;
      const p = g.players.find((q) => q && q.loc === 'world' && Math.hypot(q.pos.x - v.x, q.pos.z - v.z) < 14); if (!p) continue;
      for (const n of g.npcs.list) {
        if (!n.visible || n.loc !== 'world' || n.lod > 0 || n.speed < 0.3 || n.eventDest || n.talkingTo || n.dodge) continue;
        if (Math.hypot(n.pos.x - v.x, n.pos.z - v.z) > 2.8) continue;
        const R = Rx.rx(n); if (R.admireDay === day || Math.random() > 0.3) continue; R.admireDay = day;
        n.yaw = Math.atan2(v.x - n.pos.x, v.z - n.pos.z); n.reactT = 2.5; n.anim.play('watch', 2); n.ch.face.expression = 'happy'; n.exprT = 2;
        const up = Object.keys(v.upgrades || {}).filter((k) => v.upgrades[k]).length;
        Rx.say(n, pick([`Ooh, ${v.paint} – lovely colour.`, `Is this your ${v.spec.name}, ${p.name}?`, up ? 'Somebody\'s been spoiling this car.' : 'She\'s a beauty.', 'I always wanted one of these.', 'Look at the shine on that!']));
        return;
      }
    }
  }
  // ------------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game; this.t += dt;
    if (this.pending.length) for (let i = this.pending.length - 1; i >= 0; i--) {
      const e = this.pending[i]; if (this.t < e.at) continue; this.pending.splice(i, 1);
      if (e.toot) { g.audio.horn && g.audio.horn(e.toot.type, { x: e.toot.x, z: e.toot.z }, true); e.toot.bodyPV = (e.toot.bodyPV || 0) + 0.15; } else this.react(e);
    }
    for (let i = this.blasts.length - 1; i >= 0; i--) if (this.t > this.blasts[i].until) this.blasts.splice(i, 1);
    // passers-by admire your parked car now and then
    this.admT = (this.admT || 0) - dt;
    if (this.admT <= 0) { this.admT = 1; this.admire(); }
    // lights
    const night = g.light ? g.light.state.night : 0, base = lerp(0.05, 1.6, night);
    if (beamMat) beamMat.uniforms.k.value = g.volume && g.volume.on && g.volume.real ? 0 : clamp((night - 0.25) / 0.5, 0, 1); // (real beams when the light in the air is on)
    if (poolMat) poolMat.opacity = clamp((night - 0.25) / 0.5, 0, 1) * 0.42;
    for (const v of g.vehicles.list) {
      const live = !!(v.occ[0] || v.auto), near = g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - v.x, p.pos.z - v.z) < 110);
      if (v.beams) v.beams.visible = live && near && night > 0.25 && !v.isMount;
      if (v.tailM) {
        const braking = live && (((v.brakeIn || 0) > 0.05 && v.speed > 0.3) || v.speed < -0.3);
        v.tailM.emissiveIntensity = braking ? Math.max(base, 0.9) + 1.4 : live ? Math.max(base, 0.25) : base * 0.4;
      }
    }
  }
}
