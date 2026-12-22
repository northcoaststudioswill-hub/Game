// DISTRICTS: Scrap City is one district; five more (Saltwater Pier, Coyote Dam, Mission Hill, Junction Yard, Rust Flats) live far off in the same scene, each joined to the city
// by a skateable tunnel (the American Wasteland approach: no loading screen, the combo carries
// through). The tunnel is Z-shaped and built identically at both ends; its middle leg is a portal.
// Crossing the midpoint moves Kip, Moxie and the camera by the district's offset, and the turns at
// either end mean you never see the far end of the copy you're in. Nothing pops.
import THREE from './three.js';

export const TUNNEL = { x0: 130, x1: 138, zMid: 123 }; // the middle leg, in each copy's local coords
// sz: which way the tunnel runs (+1 south, -1 north; mirrored in z), sx: which edge (+1 east, -1 west),
// cz: how far the city's copy slides along that edge (the district's copy never moves)
export const DISTRICTS = [
  { id: 'city', name: 'SCRAP CITY', ox: 0, centre: [0, 0] },
  { id: 'pier', name: 'SALTWATER PIER', ox: 800, sz: 1, cz: -40, centre: [1030, 130], home: [1000, 0.1, 131, Math.PI / 2] },
  { id: 'canyon', name: 'COYOTE DAM', ox: 1600, sz: -1, centre: [1830, -130], home: [1790, 0.1, -131, Math.PI / 2] },
  { id: 'hill', name: 'MISSION HILL', ox: -800, sz: -1, sx: -1, centre: [-1030, -130], home: [-966, 0.1, -131, -Math.PI / 2] },
  { id: 'yard', name: 'JUNCTION YARD', ox: -1600, sz: 1, sx: -1, centre: [-1830, 130], home: [-1790, 0.1, 131, -Math.PI / 2] },
  { id: 'flats', name: 'RUST FLATS', ox: -2400, sz: 1, sx: -1, cz: -134, centre: [-2688, 51], home: [-2566, 0.1, 131, -Math.PI / 2] },
  // no tunnel: you go in through the gate behind Warehouse Row (js/act3.js)
  { id: 'works', name: 'THE IRONWORKS', ox: 3200, gate: true, centre: [3200, -45], home: [3200, 0.05, 50, Math.PI] },
];
// where each tunnel leaves the city: the middle of leg A, on the east (sx 1) or west (sx -1) edge
export const MOUTHS = DISTRICTS.slice(1).filter((D) => !D.gate).map((D) => ({ id: D.id, sx: D.sx || 1, sz: D.sz, z: D.sz * 115 + (D.cz || 0) }));

export class Districts {
  constructor(game) { this.g = game; this.cur = 'city'; this.prevZ = null; this.visited = {}; }
  at(x) { return x > 2600 ? DISTRICTS[6] : x > 1300 ? DISTRICTS[2] : x > 500 ? DISTRICTS[1] : x < -2000 ? DISTRICTS[5] : x < -1300 ? DISTRICTS[4] : x < -500 ? DISTRICTS[3] : DISTRICTS[0]; }
  get current() { return this.at(this.g.player.pos.x); }
  shift(dx, dz = 0) {
    const g = this.g, off = new THREE.Vector3(dx, 0, dz);
    g.player.pos.add(off); g.moxie.pos.add(off);
    g.camRig.target.add(off); g.camera.position.add(off);
    if (g.gaps) { g.gaps.lastPos.x += dx; g.gaps.lastPos.z += dz; if (g.gaps.take) { g.gaps.take.x += dx; g.gaps.take.z += dz; } }
    this.prevZ += dz;
  }
  update(dt) {
    const g = this.g, P = g.player.pos, D = this.at(P.x), lx = P.x - D.ox;
    if (this.prevZ !== null && Math.abs(lx) >= TUNNEL.x0 && Math.abs(lx) <= TUNNEL.x1 && P.y < 6) {
      // s is the distance along leg B from the city end: crossing the midpoint outward goes to the
      // district, crossing it back comes home
      for (const T of D.id === 'city' ? DISTRICTS.slice(1).filter((q) => !q.gate) : D.gate ? [] : [D]) {
        const cz = D.id === 'city' ? T.cz || 0 : 0, s0 = (this.prevZ - cz) * T.sz, s1 = (P.z - cz) * T.sz;
        if (s0 < 100 || s0 > 140 || lx * (T.sx || 1) < 0) continue; // wrong tunnel for this stretch of edge
        if (D.id === 'city' && s0 < TUNNEL.zMid && s1 >= TUNNEL.zMid) { this.shift(T.ox, -(T.cz || 0)); break; }
        if (D.id !== 'city' && s0 >= TUNNEL.zMid && s1 < TUNNEL.zMid) { this.shift(-T.ox, T.cz || 0); break; }
      }
    }
    this.prevZ = P.z;
    const now = this.at(P.x);
    if (now.id !== this.cur) {
      this.cur = now.id;
      g.hud.toast(now.name, 'good');
      if (!this.visited[now.id]) { this.visited[now.id] = true; g.missions?.event('district:' + now.id); }
    }
    // the sea: falling in sends you back to the beach
    if (now.id === 'pier' && P.y < -1.3 && P.x > 1060 && P.x < 1300) this.splash();
  }
  splash() {
    const g = this.g, p = g.player, h = DISTRICTS[1].home;
    g.fx?.burst?.(p.pos.clone(), [0x9fdcef, 0xffffff], 18, 6); g.audio?.noise?.(0.5, 700, 0.4, 'lowpass');
    p.pos.set(h[0], h[1], h[2]); p.vel.set(0, 0, 0); p.yaw = h[3]; p.state = 'air';
    p.combo.fail();
    g.moxie.pos.copy(p.pos).add(new THREE.Vector3(1.5, 1, 0)); g.moxie.vel?.set(0, 0, 0);
    g.camRig.snap(p);
    g.hud.toast('SPLASH! Back to the beach.');
  }
  serialize() { return { visited: this.visited }; }
  load(s) { this.visited = (s && s.visited) || {}; }
}
