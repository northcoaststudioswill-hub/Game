// Rainbows: when daytime rain clears, a rainbow often hangs in the sky opposite the sun for a while (a band 42°
// round the antisolar point, as the real ones are). Residents out of doors stop and point. Once a day at most.
import * as THREE from 'three';

const VERT = `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
const FRAG = `uniform float op; varying vec2 vP;
vec3 spec(float t){ // outer red → inner violet
  return clamp(vec3(abs(t*6.-3.)-1., 2.-abs(t*6.-2.), 2.-abs(t*6.-4.)), 0., 1.); }
void main(){
  float r = length(vP), t = clamp((r - 0.9) / 0.1, 0., 1.);
  vec3 c = spec(0.78 - t * 0.78);
  float a = smoothstep(0., 0.18, t) * smoothstep(1., 0.82, t) * smoothstep(-0.02, 0.12, vP.y) * op;
  gl_FragColor = vec4(mix(c, vec3(1.), 0.2), a * 0.42);
}`;

export class Rainbow {
  constructor(game) {
    this.game = game; this.t = 0; this.life = 0; this.wasWet = false; this.day = -1;
    this.u = { op: { value: 0 } };
    this.mesh = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 96, 1, 0, Math.PI),
      new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.mesh.visible = false; this.mesh.renderOrder = -1; this.mesh.frustumCulled = false; game.scene.add(this.mesh);
  }
  /** Start one now (tests, or a festival). */
  show(secs = 100) { this.life = secs; this.t = 0; this.mesh.visible = true; }
  update(dt) {
    const g = this.game, W = g.weather; if (!W) return;
    const h = g.state.hour, rain = W.now.rain, day = g.state.day;
    if (rain > 0.3 && !W.snowing()) this.wasWet = true;
    if (this.wasWet && rain < 0.08) {
      this.wasWet = false;
      if (h > 7 && h < 18.5 && this.day !== day && this.life <= 0 && Math.random() < 0.75) { this.day = day; this.show(); this.announce(); }
    }
    if (this.life <= 0) { this.mesh.visible = false; return; }
    this.t += dt; this.life -= dt;
    this.u.op.value = Math.min(1, this.t / 8, this.life / 8) * (1 - Math.min(1, rain * 3));
    // place it opposite the sun, round the antisolar point, out past the town
    const ps = g.players.filter((p) => p && p.loc === 'world'); if (!ps.length) { this.mesh.visible = false; return; }
    this.mesh.visible = true;
    const cx = ps.reduce((a, p) => a + p.pos.x, 0) / ps.length, cz = ps.reduce((a, p) => a + p.pos.z, 0) / ps.length;
    const s = g.light.state.sunDir || new THREE.Vector3(0, 1, 0), hl = Math.hypot(s.x, s.z) || 1, D = 300;
    const ax = -s.x / hl, az = -s.z / hl, elev = Math.atan2(s.y, hl);
    const y = 2 - Math.tan(Math.max(0, elev)) * D;
    this.mesh.position.set(cx + ax * D, y, cz + az * D);
    this.mesh.scale.setScalar(D * Math.tan(42 * Math.PI / 180));
    this.mesh.lookAt(cx, y, cz);
  }
  announce() {
    const g = this.game;
    g.toast(null, '🌈 A rainbow over the valley! (Look away from the sun.)', 'big');
    if (g.audio) g.audio.sfx('chime');
    if (!g.npcs || !g.reactions) return;
    let n = 0;
    for (const r of g.npcs.list) {
      if (n >= 4 || !g.reactions.free(r)) continue;
      if (!g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - r.pos.x, p.pos.z - r.pos.z) < 30)) continue;
      n++; r.anim.play('scan', 2.4); r.ch.face.expression = 'happy'; r.exprT = 2.5;
      g.reactions.say(r, pick(['Look – a rainbow!', 'Oh, would you look at that!', 'A rainbow! Make a wish!', 'Worth the rain, that.']), 3.5);
      g.npcs.remember(r.id, 'we had a lovely rainbow after the rain');
    }
  }
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
