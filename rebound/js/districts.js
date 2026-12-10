// DISTRICTS: Scrap City is one district; more live far off in the same scene, each joined to the city
// by a skateable tunnel (the American Wasteland approach: no loading screen, the combo carries
// through). The tunnel is Z-shaped and built identically at both ends; its middle leg is a portal.
// Crossing the midpoint moves Kip, Moxie and the camera by the district's offset, and the turns at
// either end mean you never see the far end of the copy you're in. Nothing pops.
import * as THREE from 'three';

export const TUNNEL = { x0: 130, x1: 138, zMid: 123 }; // the middle leg, in each copy's local coords
export const DISTRICTS = [
  { id: 'city', name: 'SCRAP CITY', ox: 0, centre: [0, 0] },
  { id: 'pier', name: 'SALTWATER PIER', ox: 800, centre: [1030, 130], home: [1000, 0.1, 131, Math.PI / 2] },
];

export class Districts {
  constructor(game) { this.g = game; this.cur = 'city'; this.prevZ = null; this.visited = {}; }
  at(x) { return x > 500 ? DISTRICTS[1] : DISTRICTS[0]; }
  get current() { return this.at(this.g.player.pos.x); }
  shift(dx) {
    const g = this.g, off = new THREE.Vector3(dx, 0, 0);
    g.player.pos.add(off); g.moxie.pos.add(off);
    g.camRig.target.add(off); g.camera.position.add(off);
    if (g.gaps) { g.gaps.lastPos.x += dx; if (g.gaps.take) g.gaps.take.x += dx; }
  }
  update(dt) {
    const g = this.g, P = g.player.pos, D = this.at(P.x), lx = P.x - D.ox;
    if (this.prevZ !== null && lx >= TUNNEL.x0 && lx <= TUNNEL.x1 && P.y < 6) {
      const pier = DISTRICTS[1];
      if (D.id === 'city' && this.prevZ < TUNNEL.zMid && P.z >= TUNNEL.zMid) this.shift(pier.ox);
      else if (D.id === 'pier' && this.prevZ >= TUNNEL.zMid && P.z < TUNNEL.zMid) this.shift(-pier.ox);
    }
    this.prevZ = P.z;
    const now = this.at(P.x);
    if (now.id !== this.cur) {
      this.cur = now.id;
      g.hud.toast(now.name, 'good');
      if (!this.visited[now.id]) { this.visited[now.id] = true; g.missions?.event('district:' + now.id); }
    }
    // the sea: falling in sends you back to the beach
    if (now.id === 'pier' && P.y < -1.3 && P.x > 1060) this.splash();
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
