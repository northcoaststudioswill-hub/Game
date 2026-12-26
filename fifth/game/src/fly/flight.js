// THE FLIGHT. Height is the only fuel, nearness pays. Energy is honest: folding gives nothing, it only stops the air from taking. Owned by Juno.
//   High up the stick says how steep. Low down it says HOW CLOSE: the glider follows the ground by itself, pushing brings you nearer and nearer, and the land ahead is what you have to read.
import * as THREE from 'three';
import { TUNE as T, METRICS } from './tune.js';
import { tip as wingTip } from '../craft/shape.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
// what lies flat, and what stands
const FLAT = new Set(['ground', 'water', 'wheat', 'grass', 'ice', 'sand', 'road', 'sea', 'snow', 'field', '']), stands = w => !!w && !FLAT.has(w);
const ROCK = new Set(['rock', 'wall', 'ice', 'cliff', 'ground']);
const SOFT = new Set(['wheat', 'tree', 'poplar', 'hedge', 'water', 'hay', 'grass', 'pine', 'larch', 'vine']);
const s = { x: 0, y: 0 }, AUTO = { stick: { x: 0, y: 0 }, fold: { down: false }, brake: { down: false }, rumble() { } };
export default function create(G) {
  const f = V(), r = V(), u = V(), n = V(), w = V(), p0 = V(), e = new THREE.Euler(0, 0, 0, 'YXZ'), tip = [V(), V()], mid = [V(), V()], belly = V(), pts = [tip[0], tip[1], belly, mid[0], mid[1]]; let yaw = 0, gam = 0, roll = 0, contact = 0, restT = 0, carried = null, fresh = 1, what = '', scrape = 0, soft = 1, trimV = 0, long = 0, idle = 0, since = 0, calmRoll = 0, mute = 0, cw = 0, slopeS = 0, thrown = 0, hop = 0, hopWant = 0, hopT = 0, puff = 0, lie = 0, stuck = 0, free = 0, ran = 0, toY = null, gifted = false; const ro = V(), off = V(), UP = V(0, 1, 0); let carY = 0, yaw0 = 0;
  const H = (x, z) => G.land.height(x, z);
  const F = {
    pos: V(), vel: V(), quat: new THREE.Quaternion(), speed: 30, height: 0, agl: 50, bank: 0, pitch: 0, path: 0, yaw: 0, folded: 0, braking: 0, stateName: 'fly', wings: tip, belly, gain: 0, closest: 99, nearWhat: '', nearPoint: V(), nearSide: 0, fresh: 1, load: 1, cushion: 0, under: 0, gift: null, lift: 0, metrics: METRICS, forward: f, right: r,
    get energy() { return F.speed * F.speed / (2 * T.g) + F.pos.y; },
    push(v) { const l = v.length(); if (l < .01) return; F.speed = clamp(F.speed + v.dot(f), T.vMin, T.vMax); gam = clamp(gam + v.y / Math.max(F.speed, 15), -1.2, 1.2); yaw -= v.dot(r) / Math.max(F.speed, 15); },
    teleport(p, y = 0, speed = 30) { F.pos.set(p.x, p.y, p.z); yaw = F.yaw = y; F.speed = speed; gam = T.trim; F.bank = roll = 0; F.folded = F.braking = 0; F.stateName = 'fly'; contact = restT = scrape = 0; carried = null; fresh = F.fresh = 1; F.gain = 0; F.gift = null; ran = 0; toY = null; gifted = false; F.closest = 99; trimV = long = idle = since = mute = cw = slopeS = thrown = hop = hopWant = puff = lie = stuck = free = 0; soft = 1; pose(0); measure(); },
    // come to rest on something that moves (the train): carry(obj) with obj.position and rotation.y, null lets go
    carry(o) { carried = o; if (o) { F.stateName = 'carried'; F.folded = F.braking = F.gain = 0; carY = o.rotation?.y || 0; off.copy(F.pos).sub(o.position).applyAxisAngle(UP, -carY); yaw0 = yaw - carY; } },
    step(dt) { if (carried) { const y = carried.rotation?.y || 0; F.pos.copy(off).applyAxisAngle(UP, y).add(carried.position); yaw = yaw0 + y; roll = F.bank = 0; gam = 0; F.speed = 0; pose(dt); return; } if (G.game.state === 'fly') fly(dt); else if (G.game.state === 'title') { F.bank = Math.sin(G.time.t * .3) * .12; } },
  };
  function pose(dt) {
    const a = F.stateName === 'roll' || F.stateName === 'rest' ? .03 : clamp(26 / Math.max(F.speed, 14), .15, 1.6) * .07 * (1 - F.folded) + F.braking * .05; F.pitch = gam + a; F.yaw = yaw; e.set(F.pitch, yaw, -F.bank); F.quat.setFromEuler(e); f.set(-Math.sin(yaw) * Math.cos(gam), Math.sin(gam), -Math.cos(yaw) * Math.cos(gam)); r.set(1, 0, 0).applyQuaternion(F.quat); u.set(0, 1, 0).applyQuaternion(F.quat);
    for (let i = 0; i < 2; i++) { wingTip(i ? 1 : -1, F.folded, tip[i]); mid[i].copy(tip[i]).multiplyScalar(.5).applyQuaternion(F.quat).add(F.pos); tip[i].applyQuaternion(F.quat).add(F.pos); } belly.copy(F.pos).addScaledVector(u, -T.belly);
  }
  // The honest number: the nearest point of the aeroplane to the nearest thing in the world
  function measure() {
    let d = 99, wh = '', side = 0; for (let i = 0; i < 5; i++) { const q = G.land.near(pts[i], T.reach + 2); if (q && q.d < d) { d = q.d; wh = q.what || 'ground'; F.nearPoint.copy(q.point); side = i === 0 ? -1 : i === 1 ? 1 : i === 3 ? -.5 : i === 4 ? .5 : 0; } }
    F.closest = d; F.nearSide = side; if (d < T.reach && wh !== what) { if (what) fresh = Math.min(1, fresh + (stands(wh) ? 1 : stands(what) ? 0 : .3)); what = wh; } F.nearWhat = d < T.reach ? wh : ''; F.height = H(F.pos.x, F.pos.z); F.agl = F.pos.y - F.height; return d;
  }

  const lowest = () => Math.min(F.agl - T.belly, F.wings[0].y - H(F.wings[0].x, F.wings[0].z), F.wings[1].y - H(F.wings[1].x, F.wings[1].z));
  // THE FIRST MORNING: the engine dies over the long slope and for eight seconds she needs nobody. Down into the wheat, two heartbeats of silence, up. A hand ends it at once
  //   F.gift null | {step sink|near|lift, t}     event gift {step sink|near|lift|end, hand}
  function giftStep(step) { gifted = true; F.gift = { step, t: 0 }; G.events.emit('gift', { step }); }

  function fly(dt) {
    const engine = G.game.engine || 0, v = F.speed; if (ran > 0 && engine <= 0) giftStep('sink'); ran = engine; const gift = F.gift;
    if (gift) { const J = G.input; gift.t += dt; if (Math.hypot(J.stick.x, J.stick.y) > .25 || gift.step !== 'sink' && (J.fold.down || J.brake.down) || gift.t > .7 && (J.fold.down || J.brake.down)) { F.gift = null; G.events.emit('gift', { step: 'end', hand: true }); } }
    const I = engine > 0 || F.gift ? AUTO : G.input; s.x = I.stick.x; s.y = I.stick.y < 0 ? I.stick.y * sm((v - 13) / 7) : I.stick.y; /* too slow to climb is too slow to climb */ if (F.stateName === 'rest') return; if (F.stateName === 'roll') return rollOut(dt);
    F.folded += ((I.fold.down && !I.brake.down ? 1 : 0) - F.folded) * (1 - Math.exp(-dt * (I.fold.down ? 11 : 8))); F.braking += ((I.brake.down ? 1 : 0) - F.braking) * (1 - Math.exp(-dt * 7)); if (F.folded < .004) F.folded = 0; if (F.braking < .004) F.braking = 0;
    // Unfolded she pulls out of a dive by herself, in time, whatever the thumb does. Folded she does not: that is the bet
    const c0 = F.agl - T.belly, need = v * v * (1 - Math.cos(Math.max(0, -gam + .05))) / (T.load * T.g), low = Math.max(sm((T.low - c0) / 13), sm((need * 1.35 + 5 - c0) / (need * .35 + 4))) * (1 - .8 * F.folded);

    // ---- bank and turn: near the ground the lower wing does not dig in unless you insist
    const room = Math.max(.12, (F.agl - .25) / T.span), bankMax = low > .3 ? Math.min(T.bank, Math.asin(clamp(room, 0, 1)) + .22 * Math.abs(s.x)) : T.bank; const lx = Math.cos(yaw) * 5, lz = -Math.sin(yaw) * 5; lie += ((c0 < 5 && F.braking < .3 ? Math.atan((H(F.pos.x + lx, F.pos.z + lz) - H(F.pos.x - lx, F.pos.z - lz)) / 10) * sm((5 - c0) / 3.5) : 0) - lie) * Math.min(1, dt * 9); roll += (s.x * bankMax * (1 - F.folded * .35) - lie - roll) * (1 - Math.exp(-dt * T.bankRate)); F.bank = roll; const om = T.g * Math.tan(clamp(roll + lie, -1.25, 1.25)) / Math.max(v, 15); yaw -= om * dt;

    // ---- how steep? High: the stick. Low: how close
    const stall = sm((21 - v) / 8); trimV += ((T.vTrim - v) * .006 - trimV) * Math.min(1, dt * 1.5); let want = s.y > 0 ? lerp(T.trim, -T.dive, s.y) : s.y < 0 ? lerp(T.trim, T.climb, -s.y) : T.trim - clamp(trimV, -.1, .12);
    if (F.folded > .02) want = lerp(want, Math.min(want, -.35) - T.foldDive * .5 * (1 - low * .85), F.folded * (s.y < -.25 ? .35 : 1)); if (F.braking > .02) want -= .09 * F.braking * (1 - low * .5); want -= stall * .55 * (1 - low * .6);
    if (low > .01) { const t = T.follow, ax = F.pos.x + f.x * v * t, az = F.pos.z + f.z * v * t, hd = Math.hypot(f.x, f.z) || 1, h1 = H(ax, az), h2 = H(F.pos.x + f.x * v * t * 2.2, F.pos.z + f.z * v * t * 2.2), slope = Math.max((h1 - F.height) / (v * t * hd), ((h2 - F.height) / (v * t * 2.2 * hd)) * .92), cb = F.agl - T.belly, c = Math.max(0, F.braking > .3 || F.folded > .6 ? cb : Math.min(cb, F.wings[0].y - H(F.wings[0].x, F.wings[0].z), F.wings[1].y - H(F.wings[1].x, F.wings[1].z)));
      // THE CUSHION. The help carries you down to a metre and a half and no further. Below that the air under the wing pushes back, and you hold her down with pressure on the stick.
      //   It pushes harder the lower and the faster you are, down to 30 cm. Below 30 cm it slips out to the sides and gives a little: there is no balance down there, you can only pass through.
      //   A hollow lets you sink, a crest lifts you. Too much and she touches, too little and she floats up.
      /* every morning's first crest: hands off she brushes over it by herself, then lifts */ const dn = Math.max(0, s.y, Math.hypot(s.x, s.y) < .12 && !gifted && !engine && !F.gift ? .55 * (G.run?.morning || 0) : 0) * (thrown > 0 ? 0 : 1), goal = lerp(6, T.cushion - .06, clamp(dn / .2)) * sm((v - 14) / 7), press = F.braking > .3 ? -(1.9 + c * .5) - dn * 4 + Math.max(0, -s.y) * (3.6 + c * .3) * sm((v - 13) / 6) : s.y < 0 ? -s.y * 26 : clamp((goal - c) * T.press, -Math.min(v * .8, 1 + c * .8), 7) + hop * 7;
      // a hedge, a haystack: she hops it by herself, unless you really hold her down or it is too high to hop
      hopT -= dt; if (hopT <= 0) { hopT = .05; let need = 0; if (c < 7 && dn < .8 && F.braking < .3) for (let m = 3, far = Math.min(v * .95, 80); m < far; m += 2.6) { ro.copy(F.pos).addScaledVector(p0.set(-Math.sin(yaw), 0, -Math.cos(yaw)), m); ro.y = H(ro.x, ro.z) + Math.max(c, .4) + .3; const q = G.land.near(ro, 2.5); if (q && q.d < 1.1 && stands(q.what)) { ro.y += 3.4; const q2 = G.land.near(ro, 2.5); if (!q2 || q2.d > 1.2 || !stands(q2.what)) { need = 1; break; } } } hopWant = need; } hop += (hopWant - hop) * Math.min(1, dt * (hopWant > hop ? 10 : 4)); F.hop = hop;
      let g2 = Math.atan(slope) + Math.atan2(press, Math.max(v, 12)) - stall * .1; const air = c < T.cushion + .3 && F.braking < .3 && s.y > -.2 && F.folded < .6 ? sm((T.cushion + .3 - c) / .3) : 0; F.cushion = air;
      if (air > 0) { const q = v * .2, hq = H(F.pos.x + f.x * q, F.pos.z + f.z * q), s0 = (hq - F.height) / (q * hd), s1 = (H(F.pos.x + f.x * q * 2.6, F.pos.z + f.z * q * 2.6) - hq) / (q * 1.6 * hd), k = c > .3 ? Math.pow(clamp((T.cushion - c) / (T.cushion - .3)), 1.5) : 1 - .3 * (.3 - c) / .3, breath = Math.sin(puff * 2.1) * .5 + Math.sin(puff * 3.7 + 1) * .32 + Math.sin(puff * .9 + 2) * .4, up = T.push * (.35 + .65 * v / 45) * k * (1 + T.breath * breath), dnF = T.hold * dn * sm((v - 14) / 7) + (1 - sm((v - 14) / 7)) * T.push; F.under = up;
        puff += dt; cw += (up - dnF * (1 - hop) + hop * (20 + v * .3) - T.damp * cw - T.feel * v * v * (s1 - s0) / (q * 1.3)) * dt; cw = clamp(cw, -5, 6 + v * .06); slopeS += (s0 - slopeS) * Math.min(1, dt * 22); g2 = lerp(g2, Math.atan(slopeS) + Math.atan2(cw, Math.max(v, 12)), air); }
      else { cw = clamp(v * (Math.tan(gam) - slope), -5, 5); slopeS = slope; } want = lerp(want, s.y < 0 && F.braking < .3 ? Math.max(g2, want) : g2, low); }
    else { F.cushion = 0; cw = 0; }
    if (engine > 0) want = toY === null ? 0 : clamp((toY - F.pos.y) * .035, -.1, .2);
    if (F.gift) { const g = F.gift, L = lowest(), q = v * .24, sl = (H(F.pos.x + f.x * q, F.pos.z + f.z * q) - H(F.pos.x, F.pos.z)) / (q * Math.max(.3, Math.hypot(f.x, f.z)));
      if (g.from === undefined) { g.from = Math.max(L, 4); g.z = F.pos.z; } if (g.step === 'sink' && (F.pos.z < T.giftAt || g.t > 14)) giftStep('near'); if (g.step === 'near' && (F.pos.z < T.giftUp || g.t > 3.5)) giftStep('lift');
      const aim = g.step === 'sink' ? .5 + (g.from - .5) * (1 - sm((g.z - F.pos.z) / Math.max(60, g.z - T.giftAt))) : g.step === 'near' ? .5 : 14; F.cushion = g.step === 'lift' ? 0 : 1; want = Math.atan(sl) + Math.atan2(clamp((aim - L) * 3 + hop * 7, -14, g.step === 'lift' ? 11 : 9), Math.max(v, 14)); if (g.step === 'lift' && (g.t > 1.6 || L > 12)) { F.gift = null; G.events.emit('gift', { step: 'end', hand: false }); } }
    const maxRate = Math.min(T.pitchRate, T.load * T.g / Math.max(v, 14)) * (1 - F.folded * .45), dg = clamp((want - gam) * lerp(6.5, 20, F.cushion), -maxRate, maxRate); gam = clamp(gam + dg * dt, -1.25, 1.1); F.load = 1 + dg * v / T.g * .5 + Math.abs(Math.tan(roll)) * .4;

    // ---- what the air does
    G.air.at(F.pos, w); const up = Math.max(0, w.y); F.lift = w.y; const pull = up > .5 ? clamp(up / 13) : 0, climb = Math.sin(gam);
    // ---- energy
    calmRoll += (Math.abs(roll) - calmRoll) * Math.min(1, dt * 1.6);
    const drag = (T.cd * v * v * (1 - F.folded * (1 - T.foldDrag)) + T.cd0 + T.slowDrag / Math.max(v * v, 80) * (1 - F.folded)) * (1 + T.turnDrag * (1 / Math.max(.35, Math.cos(calmRoll)) - 1)) * lerp(T.morning, 1, sm((since - 14) / 10)) + T.brakeDrag * v * v * F.braking * .55 + Math.max(0, Math.abs(dg) - .15) * v * .008 * (1 - F.folded);
    const near = G.land.near ? measure() : 99, pay = near > -.04 && near < T.reach && v > 14 ? T.pay * sm((v - 14) / 9) * Math.exp(-Math.pow(Math.max(0, near) * T.far, .7)) * (stands(F.nearWhat) ? ROCK.has(F.nearWhat) ? T.face : T.stand : 1) : 0; /* what is far is measured by the ground alone */ const sea = F.nearWhat === 'water' && G.land.country?.(F.pos.z) === 3; fresh = clamp(fresh + (near < 3 ? -T.tire * (sea ? 0 : 1) * (stands(F.nearWhat) ? .3 : 1.35) * (pay / 5 + .25) : T.fresh * sm((near - 2) / 5)) * dt, 0, 1); long = near < 5 && !sea ? Math.min(30, long + dt) : Math.max(0, long - dt * 5); F.fresh = fresh; F.gain = pay * lerp(T.floor * clamp(1 - (long - 24) / 12), 1, fresh); idle = Math.hypot(s.x, s.y) < .06 ? idle + dt : 0; const whisper = near < T.reach && v > 14 ? T.whisper * Math.exp(-Math.max(0, near) / T.whisperAt) * clamp(near / 7) * sm((v - 14) / 9) * clamp(1 - (idle - 4) / 4) : 0; mute -= dt; thrown -= dt; F.muted = clamp(mute / T.mute); F.gain = (F.gain * (mute > 0 ? 0 : 1) + whisper) * (1 - F.braking) * (G.run?.light ?? 1); since += dt;
    F.speed = clamp(v + (-T.g * climb * (climb > 0 ? 1 - pull : 1) - drag + F.gain) * dt, 9, T.vMax);
    F.vel.copy(f).multiplyScalar(F.speed); F.vel.y -= stall * stall * 5 * (1 - low * (F.braking > .3 && s.y < -.1 && c0 < 4 ? .92 : .6)) + F.braking * 1.2 * (1 - low); F.vel.add(w); F.pos.addScaledVector(F.vel, dt); F.path = gam;
    if (engine > 0) { if (toY === null) { toY = -1e9; for (let d = 0; d <= 255; d += 15) toY = Math.max(toY, H(F.pos.x + f.x * d, F.pos.z + f.z * d) + (d === 255 ? 25 : 9)); } /* the path: set below */ F.speed += (42 - F.speed) * Math.min(1, dt * 1.6); }
    pose(dt); touch(dt); if (F.stateName !== 'roll') F.stateName = F.folded > .5 ? 'fold' : F.braking > .5 && F.agl < 14 ? 'flare' : F.closest < 6 ? 'skim' : 'fly';
    contact -= dt; scrape -= dt; stuck = Math.max(0, stuck - dt * 1.2); free -= dt; if (free > 0) gam = Math.max(gam, .3);
  }

  // ---- touching: never a death
  function touch(dt) {
    measure(); const h = F.height, c = F.agl - T.belly;
    if (c < .02) { G.land.normal(F.pos.x, F.pos.z, n); const vn = -F.vel.dot(n), slow = F.speed < T.landAt + (F.braking > .5 ? 7 : 0); F.pos.y = h + T.belly + .02;
      if (slow && (F.braking > .3 || F.speed < 19) && n.y > .8) { soft = clamp(1 - Math.max(0, vn - .55) / 4) * clamp(1 - Math.abs(roll) * .6); F.stateName = 'roll'; restT = 0; const place = spot(); G.events.emit('touch', { soft, place, speed: F.speed, vn }); G.input.rumble(.35 + (1 - soft) * .6, .16); return; }
      { const k = clamp(vn / 14), was = F.speed; if (contact <= 0) F.speed *= 1 - T.bounceLoss * (.2 + 1.5 * k); else F.speed -= F.speed * .12 * dt; gam = Math.max(gam, Math.asin(clamp(-n.dot(p0.set(f.x, 0, f.z).normalize()), -.9, .9)) + clamp((vn * T.bounce + 1.4) / Math.max(F.speed, 12), .03, .5)); F.pos.y += .05; if (contact <= 0) { G.events.emit('bounce', { speed: was, vn, what: 'ground' }); G.input.rumble(.4 + k * .6, .12); G.cam?.shake?.(.2 + k * .5); mute = T.mute; thrown = .55; cw = 3.4 + k * 5; } contact = .25; } }
    // walls, trees, towers: you glance off
    if (free > 0) { if (F.closest < 0 && ROCK.has(F.nearWhat)) { n.copy(F.pos).sub(F.nearPoint).setY(0); if (n.lengthSq() > 1e-4) F.pos.addScaledVector(n.normalize(), Math.min(.6, -F.closest + .06)); F.pos.y += .3; free = Math.max(free, .35); pose(0); } return; }
    if (F.closest < 0 && F.nearWhat && F.nearWhat !== 'ground') { const q = F.nearPoint; n.copy(F.pos).sub(q); if (n.lengthSq() < 1e-4) n.set(0, 1, 0); n.normalize(); const into = -f.dot(n); F.pos.addScaledVector(n, Math.min(1.2, -F.closest + .06)); if (into > 0) { const y1 = Math.atan2(-(f.x + n.x * into * 1.35), -(f.z + n.z * into * 1.35)); let dy = y1 - yaw; dy -= Math.PI * 2 * Math.round(dy / Math.PI / 2); yaw += clamp(dy, -.5, .5); gam = clamp(gam + n.y * into * .8 + .05, -1, .9); } if (scrape <= 0 && F.nearSide && SOFT.has(F.nearWhat) && into * F.speed < 3) { scrape = .22; mute = Math.max(mute, .7); F.speed *= .975; G.events.emit('graze', { side: F.nearSide, what: F.nearWhat }); G.input.rumble(.3, .06); } else if (scrape <= 0) { if (++stuck > 5) { stuck = 0; free = 1.1; gam = Math.max(gam, .45); F.speed = Math.max(F.speed, 26); } const k = clamp(into * F.speed / 40); F.speed *= 1 - .07 - .2 * k; scrape = .3; mute = T.mute; G.events.emit('bounce', { speed: F.speed, vn: into * F.speed, what: F.nearWhat, side: F.nearSide }); G.input.rumble(.5 + k * .5, .15); G.cam?.shake?.(.25 + k * .5); } pose(0); }
    else if (F.closest < 0 && scrape <= 0 && F.nearSide) { scrape = .22; mute = Math.max(mute, .7); F.speed *= .975; roll -= Math.sign(F.nearSide) * .22; G.events.emit('graze', { side: F.nearSide, what: F.nearWhat }); G.input.rumble(.3, .06); }
  }
  function spot() { let b = null, bd = 1e9; for (const p of G.land.places || []) { const d = Math.hypot(p.pos.x - F.pos.x, p.pos.z - F.pos.z); if (d < (p.r || 40) && d < bd) { bd = d; b = p; } } return b; }
  function rollOut(dt) { restT += dt; const s = G.input.stick; roll *= Math.exp(-6 * dt); F.bank = roll; yaw -= s.x * dt * .8 * clamp(F.speed / 14); F.braking = Math.max(0, F.braking - dt * .5); F.folded *= Math.exp(-6 * dt); F.speed = Math.max(0, F.speed - (T.roll * (G.input.brake.down ? 1.25 : 1)) * dt); G.land.normal(F.pos.x, F.pos.z, n); p0.set(-Math.sin(yaw), 0, -Math.cos(yaw)); gam = Math.asin(clamp(-n.dot(p0) / Math.max(.3, n.y), -.6, .6)); pose(dt); F.vel.copy(f).multiplyScalar(F.speed); F.pos.addScaledVector(F.vel, dt); F.height = H(F.pos.x, F.pos.z); F.pos.y = F.height + T.belly; F.agl = T.belly; F.gain = 0; pose(0); if (F.speed < .4 || restT > 6) { F.speed = 0; F.stateName = 'rest'; G.game.landed(soft, spot()); } }
  return F;
}
