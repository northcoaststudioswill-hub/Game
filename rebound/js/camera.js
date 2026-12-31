// Third-person orbit camera: auto-follows momentum, avoids walls with an
// analytic ray against the collision world, and adds speed/shake feedback.
import THREE from './three.js';
import { clamp, damp, dampAngle, wrapAngle } from './util.js';

export class CamRig {
  constructor(camera, world) {
    this.cam = camera; this.world = world;
    this.yaw = Math.PI; this.pitch = 0.32; this.dist = 6.2; this.curDist = 6.2;
    this.target = new THREE.Vector3(); this.idle = 0; this.fov = 62;
    this.shake = 0; this.sens = 1; this.invertY = false;
    this._d = new THREE.Vector3(); this._p = new THREE.Vector3(); this._up = new THREE.Vector3(0, 1, 0); this._look = new THREE.Vector3();
    this.boss = 0; // 0..1: pull back and look up while a big boss is close
    // a framed shot another system can blend to (w 0..1: the hoops dunk camera): pos and look are world points
    this.shot = { w: 0, pos: new THREE.Vector3(), look: new THREE.Vector3() };
  }
  snap(player) { this.yaw = player.yaw; this.target.copy(player.pos).add(new THREE.Vector3(0, 1.4, 0)); this.curDist = this.dist; }
  forward() { return new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  right() { return new THREE.Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw)); }

  // a two-shot for a conversation: Kip and whoever he's talking to, from the side, three-quarters on Kip.
  // talk = where the other one stands (set by game.dialog, cleared by endTalk)
  talkCam(dt, player) {
    const K = player.pos.clone(), N = this.talk, mid = K.clone().lerp(N, 0.5); mid.y = Math.max(K.y, N.y) + 0.95;
    const ax = N.x - K.x, az = N.z - K.z, L = Math.hypot(ax, az) || 1, ux = ax / L, uz = az / L;
    const dist = clamp(L * 1.2 + 2.6, 3.4, 6.5);
    // whoever's speaking gets the shot (js/main.js showLine sets `cover`): 1 Kip, 2 them, 0 the pair. A cut each time, over
    // the other one's shoulder and always from the same side; a wall in the way means the pair again
    const cv = this.cover || 0, new1 = this._cov !== cv; this._cov = cv; this._cut = new1; let single = null;
    if (cv && this._talkP && L > 0.8) {
      const on = cv === 1 ? K : N, H = cv === 1 ? 1.12 : (this.talkH || 1.6) * 0.72, s = this._side || 1, tx = (cv === 1 ? ux : -ux), tz = (cv === 1 ? uz : -uz), at = on.clone(); at.y += H;
      const d = new THREE.Vector3(tx * 0.86 + uz * s * 0.52, 0.1, tz * 0.86 - ux * s * 0.52).normalize(), D = cv === 1 ? 2.9 : 1.5 + (this.talkH || 1.6) * 1.15, room = this.world.raycast(at, d, D + 0.4); if (room > D * 0.72) single = { at, D, pos: at.clone().addScaledVector(d, Math.min(D, room - 0.35)) };
    }
    if (single) {
      if (new1 || !this._single) { this._talkP.copy(single.pos).addScaledVector(single.pos.clone().sub(single.at), 0.07); this._talkL.copy(single.at); this._talkL.y -= single.D * 0.13; this._cut = true; } this._single = true;
      this._talkP.lerp(single.pos, 1 - Math.exp(-0.7 * dt)); this.cam.position.copy(this._talkP); this.cam.lookAt(this._talkL); this._look.copy(this._talkL); this.lens(this.portrait ? 58 : 46); return;
    }
    if (!this._talkP) {
      // which side: the one nearer where the camera is now, unless a wall is in the way
      const c = this.cam.position, side = Math.sign((c.x - mid.x) * uz - (c.z - mid.z) * ux) || 1;
      const pick = (s) => { const d = new THREE.Vector3(uz * s - ux * 0.55, 0.32, -ux * s - uz * 0.55).normalize(); return { d, room: this.world.raycast(mid, d, dist + 0.4) }; };
      let a = pick(side), way = side; const b = pick(-side); if (a.room < dist && b.room > a.room) { a = b; way = -side; }
      this._side = way; this._talkD = a.d; this._talkP = this.cam.position.clone(); this._talkL = this._look.clone();
    }
    const room = this.world.raycast(mid, this._talkD, dist + 0.4), want = mid.clone().addScaledVector(this._talkD, Math.max(1.2, Math.min(dist, room - 0.35)));
    const k = this._single ? 1 : 1 - Math.exp(-4 * dt); if (this._single) this._cut = true; this._single = false; this.lens(this.portrait ? 78 : 62);
    this._talkP.lerp(want, k); this._talkL.lerp(mid, k);
    this.cam.position.copy(this._talkP); this.cam.lookAt(this._talkL); this._look.copy(this._talkL);
  }
  lens(f) { this.fov = f; if (Math.abs(this.cam.fov - f) > 0.05) { this.cam.fov = f; this.cam.updateProjectionMatrix(); } }
  // back to following: carry on from where the two-shot is, no snap
  endTalk(player) {
    const c = this.cam.position, t = this.target;
    this.yaw = Math.atan2(t.x - c.x, t.z - c.z);
    this.curDist = Math.max(1, Math.hypot(c.x - t.x, c.z - t.z)); this.idle = 0;
    this.talk = null; this._talkP = null; this._single = false; this._cov = this.cover = 0;
  }
  update(dt, player, input, shake = 0) {
    if (this.talk) { this.talkCam(dt, player); return; }
    const look = input.look;
    if (Math.abs(look.x) > 1e-4 || Math.abs(look.y) > 1e-4) this.idle = 0; else this.idle += dt;
    this.yaw -= look.x * this.sens;
    this.pitch = clamp(this.pitch + look.y * this.sens * (this.invertY ? -1 : 1), -0.35, 1.2);
    const v = player.vel, hs = Math.hypot(v.x, v.z);
    // in a pipe the camera is always behind him, the way skate games have always shot it: chasing him at the next wall with
    // the wall filling the frame, then up over his shoulder while he's in the air, looking down past him at the lip he's
    // coming back to. It holds on that wall until he's well down it, then whips round behind. The right stick still wins
    const pipe = player.mode === 'board' && player.pipe ? player.pipe : null, fly = pipe && player.vertAir; this.pipeK = damp(this.pipeK || 0, pipe && pipe.n > 0 ? 1 : 0, 3, dt); this.flyK = damp(this.flyK || 0, fly ? 1 : 0, fly ? 3.2 : 4.5, dt);
    if (pipe && this.idle > 0.4 && (pipe.n > 0 || fly || pipe.whip)) {
      const c = player.groundCol, wall = !fly && player.state === 'ground' && c?.type === 'ramp', down = wall && v.y < 0, facing = Math.atan2(pipe.up.x, pipe.up.z);
      if (fly || (down && player.normal.y < 0.72)) { this.yaw = dampAngle(this.yaw, facing, 5, dt); this._whip = player.vert?.dir || 1; }
      else if (hs > 1.5) { const h = Math.atan2(v.x, v.z), d = wrapAngle(h - this.yaw); if (Math.abs(d) > 2.6 && this._whip) this.yaw += this._whip * 2.2 * dt; /* pick a side and go */ this.yaw = dampAngle(this.yaw, h, 5.2, dt); if (Math.abs(d) < 1.5) this._whip = 0; }
      const back = Math.abs(wrapAngle(Math.atan2(v.x, v.z) - this.yaw)); this.pitch = damp(this.pitch, fly ? 0.34 + 0.5 * clamp((player.vert?.u ?? 0) * 2, 0, 1) : back > 1 && !wall ? 0.5 : 0.27, fly ? 3 : 4, dt);
    } else if (this.idle > 0.7 && hs > 2.5 && player.state !== 'hang') {
      const heading = Math.atan2(v.x, v.z);
      const back = Math.abs(wrapAngle(heading - this.yaw));
      const rate = (player.mode === 'foot' ? 1.4 : 2.4) * Math.min(1, (this.idle - 0.7) * 2) * (back > 2.6 && !player.pipe ? 0.25 : 1);
      this.yaw = dampAngle(this.yaw, heading, rate, dt);
      const wantPitch = player.mode === 'board' ? 0.24 : 0.32;
      this.pitch = damp(this.pitch, wantPitch + (player.state === 'air' ? 0.08 : 0), 1.2, dt);
    }
    if (input.pressed('camReset', 0.01)) { input.consume('camReset'); this.yaw = player.yaw; this.pitch = 0.3; }
    // target follows player; vertical lag smooths bounces
    const ride = player.rideHeight || 0;
    const tx = player.pos.x, tz = player.pos.z, ty = player.pos.y + (player.mode === 'board' && player.state !== 'grind' ? 1.2 : 1.35) + ride * 0.7;
    this.target.x = damp(this.target.x, tx, 22, dt);
    this.target.z = damp(this.target.z, tz, 22, dt);
    this.target.y = damp(this.target.y, ty, player.vertAir ? (v.y < 0 ? 22 : 13) : player.state === 'air' || player.mode === 'rubber' ? 5 : 14, dt);
    // keep target from lagging too far
    if (Math.abs(this.target.y - ty) > 4) this.target.y = ty - Math.sign(ty - this.target.y) * 4;
    // on the board the camera sits closer and lower so the rider and the deck read; speed is sold by the FOV kick
    const board = player.mode === 'board';
    let want = board ? this.dist - 1.7 + Math.min(1.2, hs * 0.05) : this.dist + Math.min(2.5, hs * 0.08) + (player.mode === 'rubber' || player.mode === 'heavy' ? 1.2 : 0);
    want += this.boss * 3.5 - (this.pipeK || 0) * 0.5 + (this.flyK || 0) * 0.3;
    if (player.indoor) want = Math.min(want, 5);
    const cp = Math.cos(this.pitch);
    this._d.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp).normalize();
    // (in a pipe the camera hangs back over the middle, clear of the wall he's on, and still looks at him)
    const po = this.pipeOff ||= new THREE.Vector3(), onWall = pipe && player.pipe.t === 0 ? 0.8 : 0; po.x = damp(po.x, onWall ? -pipe.up.x * onWall : 0, 6, dt); po.z = damp(po.z, onWall ? -pipe.up.z * onWall : 0, 6, dt);
    const org = (this._org ||= new THREE.Vector3()).copy(this.target).add(po), hit = this.world.raycast(org, this._d, want + 0.4);
    // never closer than the wall allows; when cramped, rise over Kip's shoulder instead of entering the wall
    const allowed = Math.max(0.55, hit - 0.35);
    this.curDist = allowed < this.curDist ? damp(this.curDist, allowed, 30, dt) : damp(this.curDist, Math.min(want, allowed), 3, dt);
    this.curDist = Math.min(this.curDist, allowed);
    this._p.copy(org).addScaledVector(this._d, this.curDist);
    // cramped against a wall: rise a little over the shoulder and look past Kip, not down on him
    const cramp = clamp((2.2 - this.curDist) / 1.6, 0, 1);
    this._look.copy(this.target); this._look.y += this.boss * 2.2;
    if (cramp > 0) {
      const lift = cramp * 0.75;
      const up = this.world.raycast(this._p, this._up, lift + 0.4, false);
      this._p.y += Math.max(0, Math.min(lift, up - 0.4));
      this._look.x -= this._d.x * cramp * 3; this._look.z -= this._d.z * cramp * 3; this._look.y += cramp * 0.2;
    }
    // never sink beneath the ground under the camera
    const g = this.world.baseGround(this._p.x, this._p.z);
    if (this._p.y < g + 0.4) this._p.y = g + 0.4;
    if (this.shot.w > 0.001) { const w = this.shot.w; this._p.lerp(this.shot.pos, w); this._look.lerp(this.shot.look, w); }
    this.cam.position.copy(this._p);
    if (shake > 0) this.cam.position.add(new THREE.Vector3((Math.random() - 0.5) * shake * 0.4, (Math.random() - 0.5) * shake * 0.4, (Math.random() - 0.5) * shake * 0.4));
    this.cam.lookAt(this._look);
    // portrait screens are narrow: a taller vertical FOV keeps the sides of the street in view
    const fov = (this.portrait ? 78 : 62) + clamp((hs - 8) * 0.9, 0, 12);
    this.fov = damp(this.fov, fov, 3, dt);
    if (Math.abs(this.cam.fov - this.fov) > 0.05) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
  }
}
