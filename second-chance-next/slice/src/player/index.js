/* PLAYER: Dez's body in the player's hands, and the street camera. Owner: movement and climbing.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     player.body          a Mover with r 0.26, h 1.8, and { vx, vz, vy, state, lit, eyes }. state: 'walk' 'climb' (a ladder) 'fall' 'over'
                          (vaulting, climbing up, letting himself down) 'hang' (by his hands) 'down' (a hard landing or a roll) 'held' 'busy'
                          lit is world.lit() at his chest, refreshed every few steps. aside: 1 to 0 while he steps aside
     player.figure        his Figure (people.get('dez'))
     player.place(mark | [x,y,z,yaw])     stand there now
     player.hold(why) / player.release(why)   somebody else has his body (a scene, a grab). Several may hold it at once
     player.go(mark, seconds)             walk there without the stick, for staging. Emits player.arrived(mark)
     player.plant(seconds, k)             feet down for a blow: for that long he moves at k of his speed (0). Stepping aside breaks it
     player.pace                          1. Everything he does on foot times this: hurt, carrying, being held by the coat
     player.focus         null, or a mover { x, y, z } to face: he squares up and walks round it, and the camera makes room for both.
                          In a fight, while 'square' is held, it is the nearest man by itself
     player.view.yaw      which way the stick's "forward" is. view.pitch, and view.sinceLook: seconds since the player touched the camera
     player.near(x, z)    distance
     player.shot          over(me, him, out, o) two(a, b, out) low(...): places for a camera that are never in a wall. shots.js
     player.controls()    opens the list for changing buttons
     player.nearTo        which thing in reach is meant, and why. reach.js
   Uses input.x/y (move), 'use' (climb, talk, through game.act.use()), 'step' (step aside; over an edge, lower yourself; hanging or on a
   ladder, let go; on a ladder with the stick down, slide). Only in mode 'street', 'fight' and 'minute'.
   Needs no button: a long run becomes a sprint; low things are vaulted and higher ones climbed by running or pushing at them; ladders too.
   Camera rigs it owns: 'street' (over the shoulder; it knows about fights, ladders, ledges, the wet road and the zones in the map's
   "camera" list) and 'minute' (closer, lower, slower). The fight and talk departments own theirs.
   Emits: player.climb(id) player.top(id) player.rung(id, sliding) player.over(kind, height) player.let_go player.leap player.land(speed, hard, canvas: it gave under him)
          player.step_aside(dx, dz) player.skid player.sprint(on) player.teeter player.arrived(mark)
   Saves: where he stands and which way he looks.
   Files: feel.js the numbers, climb.js over and up and down, camera.js, reach.js, touch.js, mouse.js, controls.js, shots.js, poses.js */
import { Mover, turnTo } from '../core/game.js';
import { FEEL, BUZZ } from './feel.js'; import { makePoses } from './poses.js'; import { makeClimb } from './climb.js'; import { makeCamera } from './camera.js'; import { makeReach } from './reach.js'; import { makeShots } from './shots.js'; import { makeControls } from './controls.js'; import { makeTouch } from './touch.js'; import { makeMouse } from './mouse.js';
export { FEEL };
export function install(game) {
  const { input, cam, world, people, bus, act } = game, b = new Mover(); Object.assign(b, { r: 0.26, h: 1.8, vx: 0, vz: 0, vy: 0, state: 'walk', lit: 0, eyes: 1.62, aside: 0 });
  const held = new Set(), gone = new Set(), pose = makePoses(people); let fig = null, tick = 0, walkTo = null, near = [];
  const s = { dodge: 0, again: 0, dx: 0, dz: 0, run: 0, sprint: false, skid: 0, down: 0, downMax: 1, roll: 0, rollMax: 0, plant: 0, plantK: 0, push: 0, wait: 0, teeter: 0, wx: 0, wz: 0, still: 0, blip: 0, ladder: 0, nudge: 0, ledge: false, leapt: false, near: null, side: '' };
  const palmL = { x: 0, y: 0, z: 0 }, palmR = { x: 0, y: 0, z: 0 }, PALM = { over: 0.1, shape: 'flat' }; let grip = '';
  const lean = { x: 0, z: 0, px: 0, pz: 0, r: 0, pr: 0 };
  const buzz = n => { const f = BUZZ[n]; if (!f) return; input.rumble(f[0], f[1], f[2]); if (input.device === 'touch' && f[0] > 0.2) P.touch.buzz(f[2] * 0.25 * game.settings.get('rumble')); };
  const feet = { buzz, strike: pose.strike, speed: v => { fig.speed = v; }, phase: v => { if (!pose.real) fig.phase = v; }, real: () => pose.real,
    /* his hands on the thing itself, if he has a body that can: a point each, along the edge at (x, y, z) with (dx, dz) the way he faces. how: 'L', 'both' or '' */
    hands(how, x = 0, y = 0, z = 0, dx = 0, dz = 0, over = 0.08) { if (!fig || !fig.touch) return; const two = how === 'both', w = two ? 0.23 : 0.16; if (how) { palmL.x = x + dz * w; palmL.y = palmR.y = y + 0.07; palmL.z = z - dx * w; palmR.x = x - dz * w; palmR.z = z + dx * w; } if (how === grip) return; grip = how; PALM.over = how ? over : 0.12; fig.touch('L', how ? palmL : null, PALM); fig.touch('R', two ? palmR : null, PALM); },
    rungs: l => { if (fig.ladder) fig.ladder({ gap: 0.3, reach: 0.34, base: l.at[1] }); }, landed };
  const P = {
    body: b, FEEL, pace: 1, focus: null, get figure() { return fig; }, get posing() { return pose.now; }, get sprinting() { return s.sprint; }, doing: s, lean,
    place(at) { const m = typeof at === 'string' ? world.mark(at) : { x: at[0], y: at[1], z: at[2], yaw: at[3] || 0 }; const y = world.ground(m.x, m.z, m.y); b.place(m.x, y > -1e3 ? y : m.y, m.z, m.yaw); still(); feet.hands(''); b.vy = 0; b.state = 'walk'; C.ladder = null; V.yaw = m.yaw; V.pitch = V.home; V.snap(); if (!people.get('dez')) { fig = people.make('dez', 'tonight'); game.untrack(fig.mover); game.track(b, fig.root); fig.mover = b; fig.root.rotation.order = 'YXZ'; pose.watch(fig); if (game.layers.now) game.layers.groups[game.layers.now].add(fig.root); } fig.root.position.set(b.x, b.y, b.z); fig.root.rotation.set(0, b.yaw, 0); lean.x = lean.z = lean.px = lean.pz = 0; fig.speed = 0; fig.pose('idle'); },
    /* somebody else has the picture and he is not in it: hide('eyes'), show('eyes') */
    hide: w => { gone.add(w); if (fig) fig.root.visible = false; }, show: w => { gone.delete(w); }, get hidden() { return gone.size > 0; },
    hold: w => { held.add(w); still(); }, release: w => { held.delete(w); }, near: (x, z) => Math.hypot(x - b.x, z - b.z),
    go(mark, secs = 6) { const m = world.mark(mark); walkTo = { m, id: mark, t: secs, turn: 0.3 }; }, plant(secs, k = 0) { s.plant = secs; s.plantK = k; },
    reset() { held.clear(); gone.clear(); walkTo = null; for (const k in s) s[k] = typeof s[k] === 'number' ? 0 : typeof s[k] === 'string' ? '' : k === 'near' ? null : false; s.downMax = 1; fig = null; grip = ''; P.pace = 1; P.focus = null; b.aside = 0; C.ladder = null; near = []; V.reset(); },
    fixed(dt) {
      if (!fig) return; const M = game.mode.now, hands = M === 'street' || M === 'fight' || M === 'minute', free = held.size === 0 && hands;
      lean.px = lean.x; lean.pz = lean.z; lean.pr = lean.r; V.look(dt, hands); if (++tick % 6 === 0) b.lit = world.lit(b.x, b.y + 1.2, b.z);
      const ix = free ? input.x : 0, iy = free ? input.y : 0; let push = Math.min(1, Math.sqrt(ix * ix + iy * iy)), wx = 0, wz = 0; const fy = V.forward(push), sy = Math.sin(fy), cy = Math.cos(fy), ox = b.x, oz = b.z, oyaw = b.yaw, ovx = b.vx, ovz = b.vz;
      if (push > 0.05) { wx = (sy * iy - cy * ix) / push; wz = (cy * iy + sy * ix) / push; } else push = 0; s.wx = wx; s.wz = wz; s.wait = Math.max(0, s.wait - dt); s.again -= dt;
      if (b.state === 'climb') C.ladderStep(dt, iy, free && input.take('step', 0.1));
      else if (b.state === 'over') C.overStep(dt);
      else if (b.state === 'hang') C.hang(dt, wx, wz, push, free && input.take('use'), free && input.take('step', 0.1));
      else if (b.state === 'fall') fall(dt, wx, wz, push);
      else ground(dt, M, free, wx, wz, push);
      weigh(dt, ox, oz, oyaw, ovx, ovz); V.follow(dt);
    },
    /* he leans, and once in a while goes right over */
    frame(alpha, real) {
      P.controls.tick(); P.touch.frame(); if (P.mouse.frame) P.mouse.frame(real || 0); if (!fig) return; const r = fig.root, x = lean.px + (lean.x - lean.px) * alpha, z = lean.pz + (lean.z - lean.pz) * alpha, o = lean.r > 0 ? lean.pr + (lean.r - lean.pr) * alpha : 0; r.rotation.x = x + o; r.rotation.z = z;
      if (o > 0) { const c = 0.46, y = c * (1 - Math.cos(o)), f = -c * Math.sin(o), a = r.rotation.y; r.position.y += y; r.position.x += Math.sin(a) * f; r.position.z += Math.cos(a) * f; }
      const hide = V.inside || gone.size > 0; if (r.visible === hide) r.visible = !hide; 
    }
  };
  const C = makeClimb(game, P, feet), V = P.view = makeCamera(game, P, s, C);
  function still() { b.vx = b.vz = 0; s.run = 0; s.dodge = 0; b.aside = 0; s.skid = 0; if (s.sprint) { s.sprint = false; bus.emit('player.sprint', false); } }

  /* ---------- on his feet */
  function ground(dt, M, free, wx, wz, push) {
    let auto = false, top = 0, tx = wx, tz = wz;
    if (walkTo) { const m = walkTo.m, ax = m.x - b.x, az = m.z - b.z, d = Math.sqrt(ax * ax + az * az); walkTo.t -= dt; if (d < 0.12 || walkTo.t <= 0) { b.vx = b.vz = 0; const q = turnTo(b.yaw, m.yaw); b.yaw += q * Math.min(1, dt * 12); if (Math.abs(q) < 0.04 || (walkTo.turn -= dt) <= 0) { b.yaw = m.yaw; const id = walkTo.id; walkTo = null; bus.emit('player.arrived', id); } push = 0; } else { auto = true; tx = ax / d; tz = az / d; push = 1; } }
    const f = !free || auto ? null : P.focus || (M === 'fight' && input.held('square') ? nearest() : null), slow = !f && !auto && input.held('attend') && M !== 'fight'; V.target = f;
    if (free) {
      if (input.take('use')) P.nearTo.use() || (push > 0 && ladderAt(wx, wz, 0.75, true));
      if (b.state === 'climb') return;
      if (s.again <= 0 && M !== 'minute' && (s.down <= s.downMax * 0.45 || M === 'fight') && input.take('step', FEEL.buffer)) { aside(wx, wz, push, f); if (b.state === 'over') return; }
    }
    /* how fast he means to go */
    if (auto) top = FEEL.walk; else if (push > 0) { top = push < FEEL.walkTo ? FEEL.walk * push / FEEL.walkTo : push < FEEL.runFrom ? FEEL.walk + (FEEL.run - FEEL.walk) * (push - FEEL.walkTo) / (FEEL.runFrom - FEEL.walkTo) : FEEL.run; if (f) top = Math.min(top, FEEL.square); if (slow) top = Math.min(top, FEEL.attend); if (M === 'minute') top *= 0.62; }
    const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz); if (tick % 4 === 0) s.ledge = b.y > 1 && onLedge(); if (s.ledge) top = Math.min(top, FEEL.careful); top *= P.pace;
    const keen = push > 0.88 && !f && !slow && !auto && M !== 'minute' && P.pace > 0.95 && !s.ledge; s.run = keen && v > FEEL.run * 0.8 ? s.run + dt : keen ? Math.max(0, s.run - dt * 2) : 0; const fast = s.run > FEEL.sprintAfter; if (fast !== s.sprint) { s.sprint = fast; bus.emit('player.sprint', fast); } if (fast) top = FEEL.sprint * P.pace;
    if (s.plant > 0) { s.plant -= dt; top *= s.plantK; }
    /* a hard landing, and what is left of it */
    if (s.down > 0) { s.down -= dt; if (s.rollMax) { const k = 1 - Math.max(0, s.down) / s.downMax; s.roll = Math.min(1, k * 1.12); lean.r = pose.real ? 0 : s.roll * Math.PI * 2; top = 4.4 * (1 - 0.35 * k); if (!push) { tx = Math.sin(b.yaw); tz = Math.cos(b.yaw); push = 1; } } else top *= s.downMax > 0.3 ? 0.12 : 0.55; if (s.down <= 0) { s.rollMax = 0; s.roll = 0; lean.r = lean.pr = 0; if (b.state === 'down') b.state = 'walk'; } }
    if (s.dodge > 0) { s.dodge -= dt; const k = 1 - Math.max(0, s.dodge) / FEEL.asideTime, sp = FEEL.aside * (1 - 0.68 * k); b.vx = s.dx * sp; b.vz = s.dz * sp; b.aside = Math.max(0, s.dodge / FEEL.asideTime); if (s.dodge <= 0) { b.aside = 0; s.blip = 0.05; } }
    else {
      /* turning right round at a run: plant a foot, then go */
      if (push && v > 3.4 && !s.skid && !f && (tx * b.vx + tz * b.vz) / v < -0.35) { s.skid = FEEL.skid; s.run = 0; buzz('skid'); bus.emit('player.skid'); } if (s.skid > 0) { s.skid = Math.max(0, s.skid - dt); if (s.skid > 0.05) top = 0; }
      const gx = tx * top, gz = tz * top, ax = gx - b.vx, az = gz - b.vz, a = Math.sqrt(ax * ax + az * az), on = push > 0 && top > 0, rate = (s.skid > 0 ? FEEL.plant : !on ? FEEL.stop : v > FEEL.run * 0.97 && top > v ? FEEL.build : FEEL.accel) * dt; if (a <= rate) { b.vx = gx; b.vz = gz; } else { b.vx += ax / a * rate; b.vz += az / a * rate; }
      if (f) b.yaw += turnTo(b.yaw, Math.atan2(f.x - b.x, f.z - b.z)) * (1 - Math.exp(-14 * dt)); else if (push && !(s.plant > 0)) b.yaw += turnTo(b.yaw, Math.atan2(tx, tz)) * (1 - Math.exp(-(v > 3 ? FEEL.turnFast : FEEL.turn) * dt));
      /* things in the way */
      if (free && push > 0.5 && !f && !slow && s.wait <= 0 && !(s.down > 0) && M !== 'minute' && (M !== 'fight' || v > 3)) {
        const o = C.ahead(wx, wz, 0.42 + v * 0.075); if (o) { s.push += dt; if (s.push >= (o.kind === 'mantle' ? (v > 4 ? 0.1 : 0.24) : v > 3.6 ? 0 : 0.14)) { s.push = 0; s.wait = 0.25; C.over(o, wx, wz, v); return; } } else s.push = 0;
        const l = o || M !== 'street' ? null : tick % 4 ? s.near : ladderAt(wx, wz, 0.62, false); s.near = l; if (l) { if ((s.ladder += dt) > 0.3) { s.ladder = 0; C.mount(l, v > 3); return; } } else s.ladder = 0;
      }
      /* a long way down? he stops with his toes over it, unless you go on meaning it */
      if (b.y < FEEL.balk) s.teeter = 0; else if (push && !auto && (v > 0.2 || s.teeter > 0)) {
        const e = C.drop(wx, wz, 0.24 + v * v / (2 * FEEL.plant), FEEL.balk);
        if (!e) { if (v > 0.5) s.teeter = 0; } else if (s.teeter < FEEL.balkTime || push < 0.6) { const w = Math.sqrt(b.vx * b.vx + b.vz * b.vz), q = Math.sqrt(2 * FEEL.plant * Math.max(0, e.d - 0.14)); if (w > q) { b.vx *= q / w; b.vz *= q / w; } if (e.d < 0.25) { if (!s.teeter) { buzz('teeter'); bus.emit('player.teeter'); } s.teeter += dt; } }
      } else if (!push) s.teeter = 0;
    }
    const x = b.x, z = b.z; world.move(b, b.vx * dt, b.vz * dt); if (push > 0.4 && !(s.dodge > 0)) corner(dt, tx, tz, top, x, z); people_(); if (!(s.dodge > 0)) { b.vx = (b.x - x) / dt; b.vz = (b.z - z) / dt; }   /* a wall takes the speed out of him */ const y = world.ground(b.x, b.z, b.y);
    if (y < -1e3) { b.x = x; b.z = z; b.vx = b.vz = 0; }
    else if (y < b.y - 0.4) { const h = b.y - y, sp = Math.sqrt(b.vx * b.vx + b.vz * b.vz); b.state = 'fall'; s.leapt = sp > 4.2 && h > 0.7; b.vy = s.leapt ? FEEL.leap : 0; s.dodge = 0; b.aside = 0; s.down = 0; s.rollMax = 0; lean.r = lean.pr = 0; if (b.vy) bus.emit('player.leap'); }
    else { b.y += (y - b.y) * Math.min(1, dt * (y > b.y ? 16 : 20)); if (Math.abs(y - b.y) < 0.002) b.y = y; b.vy = 0; }
    legs(dt, M, f, push, x, z);
  }
  /* caught on a corner by less than his own width: he goes round it, as anybody would */
  function corner(dt, tx, tz, top, x, z) {
    const q = top * dt * 0.3; if (top < 0.3 || (b.x - x) * (b.x - x) + (b.z - z) * (b.z - z) > q * q) { s.nudge = 0; return; }
    if (tick % 4 === 0) { s.nudge = 0; const y = b.y + 0.6; for (let i = 1; i >= -1 && !s.nudge; i -= 2) if (world.ray(b.x - tz * i * 0.32, y, b.z + tx * i * 0.32, tx, 0, tz, 0.7) > 0.65 && world.ray(b.x, y, b.z, -tz * i, 0, tx * i, 0.45) > 0.4) s.nudge = i; }
    if (s.nudge) world.move(b, -tz * s.nudge * 1.7 * dt, tx * s.nudge * 1.7 * dt);
  }
  /* which picture his legs are in */
  function legs(dt, M, f, push, x, z) {
    const v = Math.sqrt((b.x - x) ** 2 + (b.z - z) ** 2) / dt; fig.speed = b.state === 'fall' ? 0 : v; s.blip = Math.max(0, s.blip - dt); if (!pose.free(dt) && (M !== 'street' || v < 0.4)) return;
    if (b.state === 'fall') pose.strike(s.leapt ? 'leap' : 'fall', 0.14); else if (s.dodge > 0) pose.strike(s.side, 0.06, 1 - b.aside, FEEL.asideTime + 0.06); else if (s.rollMax) pose.strike('roll', 0.05, s.roll, s.downMax); else if (s.down > 0) pose.strike(s.downMax > 0.3 ? 'land_hard' : 'land', 0.06, 0, s.downMax + 0.12); else if (s.skid > 0) pose.strike('about', 0.08, 0, FEEL.skid + 0.05); else if (!push && v > 2.6) pose.strike('skid', 0.08, 0, 0.3);
    else if (s.teeter > 0 && s.teeter < 0.6) pose.strike('teeter', 0.12); else if (v > FEEL.run * 1.08) pose.strike('sprint', 0.2); else if (v > 2.7) pose.strike('run', 0.16); else if (f && v < 2.7) pose.strike(v > 0.3 ? 'walk' : 'guard', 0.16); else if (v > 0.15) pose.strike(s.ledge && pose.real ? 'edge' : 'walk', 0.18); else pose.strike(M === 'fight' ? 'guard' : s.ledge ? 'edge' : 'idle', 0.2);
  }
  function aside(wx, wz, push, f) {
    const back = push < 0.2; let dx = back ? -Math.sin(b.yaw) : wx, dz = back ? -Math.cos(b.yaw) : wz;
    /* over nothing, stepping aside means going down by the hands */
    if (game.mode.is('street')) { const e = C.drop(back ? Math.sin(b.yaw) : wx, back ? Math.cos(b.yaw) : wz, 0.75, 1.5); if (e && C.lower(e)) return; }
    if (b.state === 'down') b.state = 'walk'; s.dodge = FEEL.asideTime; s.again = FEEL.asideAgain; s.dx = dx; s.dz = dz; b.aside = 1; s.plant = 0; s.down = 0; s.rollMax = 0; lean.r = lean.pr = 0; s.skid = 0;
    const fy = f ? Math.atan2(f.x - b.x, f.z - b.z) : b.yaw, l = dx * Math.cos(fy) - dz * Math.sin(fy), a = dx * Math.sin(fy) + dz * Math.cos(fy); s.side = a < -0.5 && Math.abs(l) < 0.7 ? 'aside_b' : l > 0 ? 'aside_l' : 'aside_r'; buzz('aside'); bus.emit('player.step_aside', dx, dz);
  }
  /* he does not walk through people. In a fight the men keep their own distance */
  function people_() {
    if (tick % 12 === 0) near = people.all(); if (game.mode.is('fight')) return;
    for (let i = 0; i < near.length; i++) { const o = near[i]; if (o === fig || o.layer !== game.layers.now || !o.root.visible || o.poseName === 'down') continue; const m = o.mover, dx = b.x - m.x, dz = b.z - m.z, d = dx * dx + dz * dz; if (d > 0.1764 || Math.abs(b.y - m.y) > 1.2) continue; const l = Math.sqrt(d) || 0.01; world.move(b, dx / l * (0.42 - l), dz / l * (0.42 - l)); }
  }
  function nearest() { const L = game.fight.men; let t = null, bd = 7; if (L) for (let i = 0; i < L.length; i++) { const m = L[i]; if (m.state === 'down' || !m.body) continue; const d = Math.hypot(m.body.x - b.x, m.body.z - b.z) - (m.body === V.target ? 0.7 : 0); if (d < bd) { bd = d; t = m.body; } } return t; }
  function onLedge() { const L = world.ledges; for (let i = 0; i < L.length; i++) { const l = L[i]; if (Math.abs(b.y - l.a[1]) > 0.3) continue; const ax = l.b[0] - l.a[0], az = l.b[2] - l.a[2], q = ax * ax + az * az, t = Math.max(0, Math.min(1, ((b.x - l.a[0]) * ax + (b.z - l.a[2]) * az) / q)); if (Math.hypot(b.x - l.a[0] - ax * t, b.z - l.a[2] - az * t) < 0.55) return true; } return false; }
  /* a ladder he is walking into, or standing over the top of */
  function ladderAt(wx, wz, far, go) { for (let i = 0; i < world.ladders.length; i++) { const l = world.ladders[i]; if (Math.abs(b.y - l.at[1]) > 0.5 && Math.abs(b.y - l.top) > 0.5) continue; if (!world.ladderDown(l.id)) continue; const y = (l.yaw || 0) * Math.PI / 180, nx = Math.sin(y), nz = Math.cos(y), dx = b.x - l.at[0], dz = b.z - l.at[2]; if (Math.abs(dx * nz - dz * nx) > 0.4) continue; const o = dx * nx + dz * nz, low = Math.abs(b.y - l.at[1]) <= 0.5, w = wx * nx + wz * nz; if (low ? o > 0 && o < far && w < -0.8 : o < 0 && o > -far && w > 0.8) { if (go) C.mount(l, false); return l; } } return null; }

  /* ---------- in the air */
  function fall(dt, wx, wz, push) {
    const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz), k = FEEL.air * dt * push; if (push) { const nx = b.vx + wx * k, nz = b.vz + wz * k, n = Math.sqrt(nx * nx + nz * nz), cap = Math.max(v, 2.2); b.vx = nx * Math.min(1, cap / (n || 1)); b.vz = nz * Math.min(1, cap / (n || 1)); b.yaw += turnTo(b.yaw, Math.atan2(wx, wz)) * (1 - Math.exp(-5 * dt)); if (b.vy < 1 && push > 0.5 && game.mode.is('street') && C.grasp(wx, wz)) return; }
    b.vy = Math.max(-FEEL.fallMax, b.vy - FEEL.gravity * dt); const x = b.x, z = b.z; world.move(b, b.vx * dt, b.vz * dt); let y = world.ground(b.x, b.z, b.y); if (y < -1e3) { b.x = x; b.z = z; b.vx = b.vz = 0; y = world.ground(x, z, b.y); } b.y += b.vy * dt; pose.strike(s.leapt && b.vy > -6 ? 'leap' : 'fall', 0.16); fig.speed = 0;
    if (b.y <= y && b.vy <= 0) { const give = C.canvas(b.x, y, b.z), hit = -b.vy * (give ? 0.58 : 1); b.y = y; b.vy = 0; b.state = 'walk'; landed(hit, push > 0.4 && v > 0.8, give); }
  }
  /* how he comes down depends on how far, and on whether you are still running */
  function landed(hit, moving, give = false) {
    const hard = hit >= FEEL.firm; bus.emit('player.land', hit, hard, give); if (hit < FEEL.soft) { if (hit > 2.4) s.blip = 0.08; return; } s.run = 0; V.dip(hit);
    if (!hard) { s.down = s.downMax = 0.14; buzz('land'); } else if (moving) { s.down = s.downMax = hit > FEEL.hard ? 0.62 : 0.52; s.rollMax = 1; s.roll = 0; b.state = 'down'; buzz('roll'); if (hit > FEEL.hard) cam.shake(0.4); } else { s.down = s.downMax = hit > FEEL.hard ? 0.6 : 0.36; b.state = 'down'; b.vx = b.vz = 0; buzz('land_hard'); cam.shake(hit > FEEL.hard ? 0.7 : 0.4); }
  }
  /* weight: into a corner, forward off the mark, back on his heels to stop */
  function weigh(dt, ox, oz, oyaw, ovx, ovz) {
    let x = 0, z = 0; if (!pose.real && b.state === 'walk' && !(s.dodge > 0)) { const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz), t = turnTo(oyaw, b.yaw) / dt, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), a = ((b.vx - ovx) * fx + (b.vz - ovz) * fz) / dt; z = -Math.max(-0.17, Math.min(0.17, t * v * 0.009)); x = Math.max(-0.16, Math.min(0.13, a * 0.006)) + (s.sprint ? 0.09 : 0); }
    const k = 1 - Math.exp(-9 * dt); lean.x += (x - lean.x) * k; lean.z += (z - lean.z) * k;
  }

  P.shot = makeShots(game); P.nearTo = makeReach(game, P, C); P.controls = makeControls(game); P.touch = makeTouch(game, P); makeMouse(game, P);
  /* he goes wherever the picture goes */
  bus.on('layer', l => { if (fig) { /* fig.layer stays 'tonight': he is not one of the people a layer clears away */ game.layers.groups[l].add(fig.root); near = people.all(); } });
  game.rules.effect('go', ['marks', '?'], (m, t) => P.go(m, +(t || 6)));
  game.saves.part('player', { save: () => ({ x: b.x, y: b.y, z: b.z, yaw: b.yaw, look: V.yaw }), load(o) { P.place([o.x, o.y, o.z, o.yaw]); V.yaw = o.look; V.snap(); }, reset() {} });
  return P;
}
