// THE RIGGING (Moss): shape and collision out of rigging/plan.js. When he rings, the wind turns, and the wood of masts turns with it.
// What moves is world/wind.js (Dov: yard, sail, gust), the open water is rigging/buoy.js (Dov). Here: what stands still, the swell that throws him back, the spoons, Finch, and the flight home.
import * as THREE from 'three';
import P from '../../rigging/plan.js';
import { gravity } from '../../player/metrics.js';
export const seed = 19;
const M = {}, FILES = { buoy: () => import('../../rigging/buoy.js'), finch: () => import('../../chars/finch.js'), words: () => import('../../story/words.js'), doors: () => import('../../town/doors.js'), bubble: () => import('../../town/bubble.js') };
export async function ready() { for (const n in FILES) try { M[n] = await FILES[n](); } catch (e) { console.warn('rigging: ' + n + ' left out:', e.message || e); } }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
// how fast a sail has to throw so that he comes down at `to`, having been `over` metres above it. Reckoned with the player's own gravity, so it cannot drift from it
export function toss(from, to, over = 2) {
  const top = Math.max(to[1], from[1]) + over; let lo = 5, hi = 90; const fly = v0 => { let y = from[1], v = v0, t = 0, hiY = y; while (t < 9) { v = Math.max(-31, v - gravity(v, true) / 180); y += v / 180; t += 1 / 180; hiY = Math.max(hiY, y); if (v < 0 && y <= to[1]) break; } return [hiY, t]; };
  for (let i = 0; i < 34; i++) { const m = (lo + hi) / 2; fly(m)[0] < top ? lo = m : hi = m; } const t = fly(lo)[1]; return { launch: [(to[0] - from[0]) / t, lo, (to[2] - from[2]) / t], time: t };
}
export default function (K, G) {
  const box = (x0, x1, y0, y1, z0, z1, m, o) => K.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, o), lands = [], rope = (a, b, w = .08) => K.beam(a, b, w, w, { mat: 'rope', collide: false });
  const land = (pos, r, yaw = 0, o = {}) => lands.push({ pos: V(...pos), r, yaw, ...o });

  // ---- masts, and the discs round them
  for (const [x, z, y0, y1, r] of P.MASTS) K.log([x, y0, z], [x, y1, z], r, { taper: .6 });
  for (const n of P.NESTS) { const [x, y, z] = n.pos; K.add(new THREE.CylinderGeometry(n.r, n.r * .94, .3, 22).translate(x, y - .15, z), 'wood', { oneWay: true }); K.add(new THREE.CylinderGeometry(n.r * .8, .7, .9, 14).translate(x, y - .75, z), 'wood_dark', { collide: false }); if (n.post || n.land) land(n.pos, n.r + 1.4, n.yaw); if (n.post) post(n.pos, n.r, n.yaw); }
  for (const y of P.YARDS) if (y.nest) { K.add(new THREE.CylinderGeometry(y.nest, y.nest * .94, .3, 20).translate(y.pos[0], y.pos[1] - .2, y.pos[2]), 'wood', { oneWay: true }); }
  function post([x, y, z], r, yaw = 0) { const a = yaw + 2.3; K.entity({ type: 'checkpoint', pos: [x + Math.sin(a) * (r - .9), y, z + Math.cos(a) * (r - .9)], face: yaw }); }

  // ---- 1 the tender, broken in the middle
  { const [x0, x1, z0, z1] = P.DECKS.stern, [, , b0, b1] = P.DECKS.bow, y = P.DECKS.y;
    box(x0, x1, y - .4, y, z0, z1, 'wood'); for (const s of [x0, x1 - .5]) box(s, s + .5, -5, y - .4, z0, z1, 'wood_dark'); box(x0, x1, -5, y - .4, z1 - .5, z1, 'wood_dark'); box(x0, x1, -5, .4, z0, z1, 'wood_dark');
    // the captain's cabin under it: one gets in from the ledge before the gap, through a hole, without the bell
    box(x0, -.75, .4, y - .4, z0, z0 + .5, 'wood_dark', { lens: true }); box(.75, x1, .4, y - .4, z0, z0 + .5, 'wood_dark', { lens: true }); box(-.75, .75, 1.55, y - .4, z0, z0 + .5, 'wood_dark', { lens: true }); box(-2.4, 2.4, -3, .4, z0 - 2.2, z0, 'wood');
    box(x0, x1, -5, y, b0, b1, 'wood_dark'); box(x0, x1, y - .3, y + .02, b0, b1, 'wood'); K.add(new THREE.ConeGeometry(4.6, 9, 4, 1).rotateY(Math.PI / 4).rotateX(-Math.PI / 2).scale(1, .8, 1).translate(0, -.4, b0 - 4.4), 'wood_dark');
    for (let z = z0 + .3; z > b1; z -= 2.4) K.add(new THREE.TorusGeometry(4.6, .26, 6, 12, Math.PI).rotateZ(Math.PI).translate(0, 3.4, z), 'wood', { collide: false });   // the ribs of the piece that is missing
    for (const [a, b] of [[x0, z1], [x1, z1]]) for (let z = z0 + 1; z < z1; z += 3) K.log([a - Math.sign(a) * .2, y, z], [a - Math.sign(a) * .2, y + 1, z], .1);
    land([0, y, 110], 9, Math.PI); land([0, y, 86], 5.6, Math.PI); K.entity({ type: 'checkpoint', pos: [3, y, 113.6], face: Math.PI }); K.put('snapper', -2.4, 79.4, { from: y + 1 }); }
  // ---- slopes and rafts between the parts
  { const s = P.STAY, [x0, y0, z0] = s.from, [x1, y1, z1] = s.to, at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 1.4, z0 + (z1 - z0) * k]; K.path([at(0), at(.2), at(.45), at(.7), at(.92), at(1)], s.w, { th: .5, mat: 'rope', topMat: 'shell', wob: 0 }); }
  for (const f of P.RAFTS) { const [x, y, z] = f.pos; K.add(new THREE.CylinderGeometry(f.r, f.r * .9, .4, 22).translate(x, y - .2, z), 'wood'); K.log([x, -8, z], [x, y - .3, z], .5); land(f.pos, f.r + 1.2, f.yaw); if (f.post) post(f.pos, f.r, f.yaw); }
  { const s = P.SPRIT; K.log(s.from, s.to, s.r, { taper: .8 }); }
  // ---- rope: one looks along it and sees how the ships stand
  for (const [a, b] of [[[0, 17, 97.5], [0, 25, 78]], [[0, 25, 78], [10, 25, 52]], [[10, 25, 52], [50, 27, 38]], [[50, 27, 38], [50, 33, 20]], [[50, 33, 20], [50, 41, 2]], [[72, 45, 38], [72, 31, 20]], [[72, 31, 20], [72, 27, 2]], [[50, 41, 2], [62, 13, -45]], [[0, 84, 0], [-20, 56, 0]], [[-20, 56, 0], [-44, 9, -36]], [[0, 84, 0], [22, 50, 0]], [[0, 80, 0], [50, 41, 2]]]) rope(a, b);

  // ---- what turns and what blows
  for (const y of P.YARDS) K.entity({ type: 'yard', id: y.id, pos: y.pos, yaw: y.at * Math.PI / 2, turn: y.turn ?? 1, arm: [-y.arms[1], y.arms[0]], w: y.w ?? 1.3, carry: (y.hang || []).map(h => ({ type: h.type, id: h.id, at: h.d, down: h.drop })) });
  for (const s of P.SAILS) { const [x, y, z] = s.pos, t = toss([x, y + .1, z], s.to, s.over), dx = s.to[0] - x, dz = s.to[2] - z; s.time = t.time; K.entity({ type: 'sail', id: s.id, pos: s.pos, yaw: Math.atan2(dx, dz), w: s.size[0], d: s.size[1], along: s.wind === 0, up: Math.max(s.to[1], y) + s.over - y, on: Math.hypot(dx, dz) / t.time }); }
  for (const g of P.GUSTS) K.entity({ type: 'gust', id: g.id, pos: g.a, to: g.b, r: g.r, along: g.wind === 0 });
  for (const g of P.GONGS) K.gong(...g.pos, { mount: 'none', id: g.id });
  for (const h of P.HOOPS) { K.entity({ type: 'hoop', pos: h.pos, pole: false, down: 0, id: h.id }); }
  M.buoy?.default?.(K, G, P);

  // ---- the town, small and far behind the tender: only the look-out shows it
  { const far = { collide: false, shadow: false }, z = 236, t = (w, h, d, x, y, zz, m) => K.add(new THREE.BoxGeometry(w, h, d).translate(x, y, zz), m, far); for (let i = 0; i < 26; i++) { const x = -46 + (i % 9) * 11 + (i % 2) * 4, k = Math.floor(i / 9), h = 5 + (i * 7 % 5); t(7, h, 7, x, 2 + k * 5 + h / 2, z + k * 12, 'shell'); K.add(new THREE.ConeGeometry(6, 4, 4).rotateY(Math.PI / 4).translate(x, 4 + k * 5 + h, z + k * 12), i % 3 ? 'coral_a' : 'coral_b', far); } t(9, 46, 9, 2, 22, z + 44, 'stone'); K.add(new THREE.SphereGeometry(8, 14, 8, 0, 6.3, 0, 1.6).scale(1, 1.3, 1).translate(2, 46, z + 44), 'coral_a', far); K.add(new THREE.CylinderGeometry(76, 92, 6, 30).translate(0, -1.4, z + 30), 'rock', far); }

  // the lens lower and further back than in 1.0: what comes next hangs above him, and Finch above everything
  K.zone({ min: V(-200, -9, -200), max: V(200, 60, 200), pitch: .06, dist: 11.5 }); K.zone({ min: V(-200, 60, -200), max: V(200, 120, 200), pitch: .16, dist: 12 });

  // ---- painted signs, by somebody who wanted to sleep
  if (M.words?.SIGNS && globalThis.document?.createElement) for (const [n, x, y, z, yaw] of [[1, -2.7, 3, 107, 0], [2, 2.6, 3, 87.6, 0], [4, -20.9, 17, 2.4, -1.2]]) try {
    const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#c9a27a'; g.fillRect(0, 0, 512, 192); g.fillStyle = '#3a2444'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = M.words.SIGNS[n].split(' '), l = w.length > 3 ? [w.slice(0, 2).join(' '), w.slice(2).join(' ')] : [w.join(' ')]; g.font = '700 ' + (l.length > 1 ? 74 : 84) + 'px Gabarito, sans-serif'; l.forEach((t, i) => g.fillText(t, 256, l.length > 1 ? 58 + i * 80 : 98, 480));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), toneMapped: false })); m.position.set(x, y + 1.55, z); m.rotation.y = yaw; K.root.add(m); K.log([x, y - .3, z - .1], [x, y + 1.9, z - .1], .09); K.add(new THREE.BoxGeometry(2.6, 1.05, .08).rotateY(yaw).translate(x - Math.sin(yaw) * .06, y + 1.55, z - Math.cos(yaw) * .06), 'wood', { collide: false }); } catch { }
  // something loose, needed for nothing: a hatch cover adrift beside the tender. Pulled into the gap it is a step
  K.entity({ type: 'loose', id: 'hatch', kind: 'crate', floats: true, sea: 0, size: [2.6, .4, 2.6], pos: [9, .3, 98], far: 17, stay: 9 });

  // ---- the spoons
  G.spawners.spoon = d => {
    const o = new THREE.Group(), m = G.art.material('brass'), b = new THREE.Mesh(new THREE.SphereGeometry(.34, 14, 9).scale(1, .35, 1.4).translate(0, 0, .6), m), h = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 1.2, 7).rotateX(Math.PI / 2).translate(0, 0, -.4), m); o.add(b, h); const at = d.pos.toArray ? d.pos.toArray() : d.pos; o.position.set(...at); let gone = !!G.town?.found(d.id), t = 0; o.visible = !gone;
    return { object: o, dispose() { b.geometry.dispose(); h.geometry.dispose(); }, step() { if (gone || G.game.state !== 'playing') return; const p = G.player.pos; if (Math.hypot(p.x - at[0], p.y + .7 - at[1], p.z - at[2]) < 1.5) { gone = true; o.visible = false; G.town?.find(d.id, 'spoon'); G.fx?.burst?.('relic', o.position); G.audio?.sfx?.('relic', { pos: o.position }); } }, frame(dt) { t += dt || 0; o.rotation.set(-.6, t * 1.6, 0); o.position.y = at[1] + Math.sin(t * 2) * .1; } };
  };
  for (const s of P.SPOONS) if (s.pos) K.entity({ type: 'spoon', id: s.id, pos: s.pos });

  // ---- the swell, Finch, home
  let last = lands[0], carry = null, throw_ = null, home = null, top = 0, told = false; const tmp = V(), F = P.NESTS.find(n => n.id === 'finch'), way = new THREE.CatmullRomCurve3(P.HOME.map(p => V(...p)), false, 'centripetal'), LEN = way.getLength();
  const api = { land, lands, get last() { return last; }, get flying() { return !!home; }, get carried() { return !!carry; } };
  // a sail means a place: without the stick, or with the stick the way it throws, he comes down there. Pull against it or throw at something and he is free
  K.on('sail:throw', e => { const s = P.SAILS.find(q => Math.hypot(q.pos[0] - e.pos.x, q.pos[1] - e.pos.y, q.pos[2] - e.pos.z) < .5); throw_ = s ? { to: s.to, left: s.time * .84 } : null; }); K.on('player:latch', () => { throw_ = null; });
  K.update((t, dt) => {
    const p = G.player, q = throw_; if (!q || !p || !(dt > 0)) return; q.left -= dt; if (q.left < -.8 || p.grounded) { throw_ = null; return; } if (!['bounce', 'air', 'jump', 'flutter'].includes(p.state)) return;
    const I = G.input.move || { x: 0, y: 0 }, y = G.cam.yaw, s = Math.sin(y), c = Math.cos(y), wx = -c * I.x + s * I.y, wz = s * I.x + c * I.y, T = Math.max(.12, q.left), X = (q.to[0] - p.pos.x) / T, Z = (q.to[2] - p.pos.z) / T, l = Math.hypot(X, Z) || 1; if (Math.hypot(wx, wz) > .3 && (wx * X + wz * Z) / l < -.35) { throw_ = null; return; } const k = 1 - Math.exp(-14 * dt); p.vel.x += (X - p.vel.x) * k; p.vel.z += (Z - p.vel.z) * k;
  });
  // HE RIDES: whoever stamps on a yard hops up a little, and in that hop the wood would turn away under him. So it takes him along in the air, and he comes down where he stood on it, a quarter further round
  let ride = null; const spin = V(); K.on('ring', e => { if (e.kind !== 'slam') return; ride = null; for (const y of G.wind.things) if (y.mover && y.mover === e.mover) ride = { y, a: y.angle, left: .75 }; });
  K.update((t, dt) => { const p = G.player, r = ride; if (!r || !(dt > 0)) return; r.left -= dt; if (r.left < 0 || p.grounded && r.left < .6 || ['zip', 'swing', 'throw', 'cine', 'ring'].includes(p.state)) { ride = null; return; } const b = r.y.angle, d = b - r.a; r.a = b; if (p.grounded || !d) return; spin.copy(p.pos).sub(r.y.pos).applyAxisAngle(UP, d); p.pos.x = r.y.pos.x + spin.x; p.pos.z = r.y.pos.z + spin.z; const c = Math.cos(d), s = Math.sin(d), vx = p.vel.x; p.vel.x = vx * c + p.vel.z * s; p.vel.z = p.vel.z * c - vx * s; });
  K.update((t, dt) => {
    const p = G.player; if (!p || G.game.state !== 'playing' || !(dt > 0)) return;
    if (home) { // the whole way back in forty seconds, everything he climbed below him; the stick leans him a little
      home.t += dt; const u = Math.min(1, home.t / home.sec), k = u * u * (3 - 2 * u) * .35 + u * .65; way.getPointAt(k, tmp); p.pos.copy(tmp); way.getTangentAt(k, home.d); p.yaw = Math.atan2(home.d.x, home.d.z); p.facing.set(Math.sin(p.yaw), 0, Math.cos(p.yaw));
      if (u >= 1) { home = null; p.setCine(false); last = lands.find(l => l.pos.z > 100) || lands[0]; G.events.emit('rigging:home', {}); G.events.emit('level:done', { id: 'rigging' }); } return;
    }
    if (carry) { const c = carry; c.t += dt; const u = Math.min(1, c.t / c.sec), e = u * u * (3 - 2 * u); p.pos.lerpVectors(c.a, c.b, e); p.pos.y = c.a.y + (c.b.y - c.a.y) * u + c.h * 4 * u * (1 - u); if (u >= 1) { carry = null; const hp = p.health; p.setCine(false); p.vel.set(0, 0, 0); p.health = hp; G.events.emit('swell', { step: 'down', pos: c.b }); } return; }
    if (p.grounded) for (const l of lands) if (Math.abs(p.pos.y - l.pos.y) < 1.2 && Math.hypot(p.pos.x - l.pos.x, p.pos.z - l.pos.z) < l.r) { if (last !== l) { last = l; G.events.emit('rigging:land', { pos: l.pos }); } break; }
    if (p.pos.y < P.SEA - .3 && !['cine', 'dead'].includes(p.state)) { const a = p.pos.clone(), b = last.pos.clone(), d = a.distanceTo(b); b.y += .1; carry = { a, b, t: 0, sec: Math.min(2.4, Math.max(1.1, d / 34)), h: 3 + d * .1 + Math.max(0, a.y - b.y) }; p.setCine(true); G.fx?.burst?.('splash', a, { scale: 2.6 }); G.audio?.sfx?.('splash', { pos: a }); G.events.emit('swell', { step: 'up', pos: a }); return; }
    if (p.grounded && Math.abs(p.pos.y - F.pos[1]) < 1 && Math.hypot(p.pos.x, p.pos.z) < F.r + .5) { top += dt; if (!told) { told = true; G.events.emit('rigging:top', {}); } if (top > (G.TEST ? 1 : 13.4) || top > 2 && G.input.jump.pressed) { top = 0; home = { t: 0, sec: LEN / 10, d: V() }; p.setCine(true); G.events.emit('rigging:strike', {}); } } else top = Math.max(0, top - dt);
  });
  K.on('level:unload', () => { carry = home = null; });
  // Finch, his lamp and his bell
  G.spawners.rigfinch = () => {
    let look = null, f = null, say = null, line = -1, lineT = 0, voice = 0, stuck = 0, turned = false, sung = 0; const said = [], F_ = M.words?.FINCH, me = { pos: V(-1.8, F.pos[1], -1.8), top: 2.7 }, off = G.events.on('wind:turn', () => { turned = true; stuck = 0; }); const o = new THREE.Group(); o.position.set(-1.8, F.pos[1], -1.8); try { f = M.finch?.default ? M.finch.default(G) : M.finch?.createFinch?.(G); if (f) o.add(f.group || f.object); } catch (e) { console.warn('finch', e); }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.9, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffd98a })); lamp.position.set(1.8, 5.6, 1.8); if (!f) o.add(lamp); let hanging = false;
    // he shouts from far off, large and short; at the top, face to face, in a bubble; on the way home over his shoulder (NOOR's words)
    const shoutNow = l => { if (l) { G.ui?.toast?.(l, 3.6); G.events.emit('finch:shout', { line: l, pos: me.pos }); } };
    function speak(dt) {
      const p = G.player.pos; if (!F_ || G.game.state !== 'playing') return; if (home) { const u = home.t / home.sec, n = [.03, .3, .56, .82].filter(k => u > k).length; if (n > sung) shoutNow(F_.home[sung++]); if (say) { say.dispose(); say = null; } return; } sung = 0;
      if (told && top > 0) { if (!say && M.bubble?.createBubble) try { say = M.bubble.createBubble(G, []); } catch { } if ((lineT -= dt) < 0) { line++; lineT = 3.4; if (F_.top[line]) say?.open(me, F_.top[line], F_.name); } } say?.frame(dt);
      stuck += turned || p.z < 100 ? -stuck : dt; if ((voice -= dt) > 0 || told) return; voice = 1; const part = p.z < -44 ? 3 : last.pos.z > 48 && last.pos.x < 30 ? 1 : last.pos.x > 30 ? 2 : 4, k = part === 1 ? (113 - p.z) / 62 : part === 2 ? (p.y - 12) / 18 : part === 3 ? (62 - p.x) / 108 : (p.y - 17) / 58; const l = M.words.shout(part, k, said, stuck); if (l) { voice = 9; shoutNow(l); }
    }
    return { object: o, finch: f, dispose() { off?.(); say?.dispose(); look?.stop?.(); f?.dispose?.(); lamp.geometry.dispose(); lamp.material.dispose(); }, frame(dt, real) {
      const r = real ?? dt ?? .016; if (!look && M.doors?.beyondLook) look = M.doors.beyondLook(G, 'rigging', { water: P.SEA, at: [0, 0, 60], yaw: Math.PI, near: false }); look?.frame?.(r); speak(r); if (!f) return; const p = G.player.pos, near = p.distanceTo(o.position) < 9;
      if (home) { if (!hanging) { hanging = true; f.pose?.('hang'); } o.position.set(p.x - Math.sin(G.player.yaw) * 2.2, p.y - 2.2, p.z - Math.cos(G.player.yaw) * 2.2); o.rotation.y = G.player.yaw; } else { f.pose?.(near ? 'cheer' : 'wave'); if (!hanging) o.rotation.y = Math.atan2(p.x - o.position.x, p.z - o.position.z); } f.frame?.(r); } };
  }; K.entity({ type: 'rigfinch', pos: F.pos });
  G.rigging = api;
  return { plan: P, name: 'The Rigging', spawn: P.SPAWN, killY: -40, mood: M.doors?.beyondLook ? 'beyond' : 'wrecks', noFloor: true, move: 'town', wind: true, cell: 70, seaY: 200, ceilingY: 200, level: 'rigging' };
}
