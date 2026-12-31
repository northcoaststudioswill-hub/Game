/* WORLD: the street itself, what is solid, what is wet, what is lit. Owner: level designer and environment artist.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT                               metres. x east, z south, y up. yaw 0 looks south (+z); forward is (sin yaw, cos yaw) in (x, z)
     world.load(mapId)                    builds content/maps/<id> into the "street" and "tonight" groups. The format is CONTRACTS.md section 6
     world.map                            the map in use
     world.mark(id)                       { x, y, z, yaw } of a named place. Staging is by name: talk, minute, fight and cameras never hold numbers
     world.ground(x, z, y)                the height you would stand at, looking down from y (a small step up is allowed). -Infinity: nothing there
     world.floor(x, z, y)                 what that ground is made of, for footsteps: 'road' 'pave' 'roof' 'iron' 'wood', and 'cloth' on the awning
     world.move(body, dx, dz)             slides body { x, y, z, r, h } along walls. True if it touched one. Does not change y
     world.ray(ox,oy,oz, dx,dy,dz, max, sight)   distance to the first solid (direction must be of length 1)
     world.sees(ax,ay,az, bx,by,bz)       a clear line? Railings and glass do not block it. Witnesses, guards and the test of an alibi all use this
     world.solid(id, on)                  a gate shuts, a crate is gone
     world.wet(x, z)                      0 dry .. 1 standing water. Exactly what the road shader draws
     world.lit(x, y, z)                   0 dark .. 1 under a lamp, walls counted. Fights and hiding use it
     world.setLamp(id, 0..1, seconds)     THE switch. Light, bounce, reflection, glow, wet() and lit() all follow. Saved. Effect: "lamp alley 0"
     world.lamp(id), world.lamps          { id, at, level, ... }
     world.ladders, world.ledges          what can be climbed: { id, at, top, yaw, up } and { id, a, b, yaw }. "up": hooked up out of reach until solid(id, true)
     world.ladderDown(id)                 can it be climbed now?
     world.solids                         the Solids object, for anything else
     world.door(id, 0..1, seconds)        a leaf swings. For the picture only: what is solid does not change. Effect: "door side_door 1 0.6"
     world.clock(minutes)                 what the Lethe's clock says tonight, in minutes since noon or midnight. Left alone it runs on from 11:46. In that minute it says 11:47
     world.prop(id, on)                   a thing of the map is there, or is not. Left alone: until it is picked up, and only while its own "when" holds
     world.under(x, z, y)                 what is over your head: a "cover" of the map ('tin_hood' 'awning' 'shelter' 'landing' 'recess'), or ''. No garbage
   Emits: world.loaded(id), world.lamp(id, level), world.door(id, open)
   Saves: the lamps, the opened and closed solids, the doors.
   The map says what is solid and who can see whom. What it looks like is street/ (Ferry Street, made in code) put into the scene by dress.js.
   A map with no look of its own ("stub") is drawn in grey boxes. */
import * as THREE from 'three';
import { Solids, STEP_UP } from './collide.js';
import { EXTRA_SOLIDS, BIG_SOLIDS, SCENERY_LAMPS } from './street/index.js';
import { dress } from './dress.js';
/* maps that have a street made for them */
const LOOKS = { ferry: { solids: EXTRA_SOLIDS.concat(BIG_SOLIDS), lamps: SCENERY_LAMPS,
  /* a wet mark on a dry step is seen by the lamp that shines on it. Put the lamp out and it has gone with the light */
  things: { print: { when: 'lamp:alley' } } } }, NIGHT = 23 * 60 + 46.6;

export function install(game) {
  const { bus, render, layers, content } = game; let solids = new Solids(), floors = [], lamps = [], byId = {}, marks = {}, built = [], shut = {}, look = null, doors = {}, clockAt = null, said = -1, props = [], propT = 0, doorT = 0;
  const W = {
    map: null, solids, ladders: [], ledges: [], lamps,
    load(id) {
      if (W.map && W.map.id === id) return; const m = content.maps[id]; if (!m) throw new Error('no map ' + id); W.clear(); W.map = { ...m, id }; const mine = LOOKS[id]; W.solids = solids = new Solids(mine ? m.solids.concat(mine.solids) : m.solids); floors = m.floors; W.ladders = m.ladders || []; W.ledges = m.ledges || []; marks = Object.fromEntries((m.marks || []).map(k => [k.id, { x: k.at[0], y: k.at[1], z: k.at[2], yaw: (k.yaw || 0) * Math.PI / 180 }]));
      W.lamps = lamps = (m.lamps || []).concat(mine ? mine.lamps : []).map(l => ({ ...l, level: l.on === false ? 0 : 1, to: l.on === false ? 0 : 1, rate: 0 })); byId = Object.fromEntries(lamps.map(l => [l.id, l])); render.pools(m.pools || []); for (const l of lamps) { if (l.light !== false) render.addLamp({ ...l, layer: 'tonight' }); render.setLamp(l.id, l.level); }
      if (mine) { if (!game.headless) furnish(m); } else build(m); doors = {}; for (const d of m.doors || []) if (d.hinge) doors[d.id] = { id: d.id, open: 0, to: 0, rate: 0 }; props = (m.things || []).map(t => ({ id: t.id, when: t.when || '', force: null, taken: false, card: (t.effects || []).map(e => /^give (\w+)/.exec(e)).filter(Boolean).map(e => e[1])[0] || null, on: true })); said = -1; propT = 0; for (const k of ['things', 'zones']) for (const t of m[k] || []) (k === 'things' ? game.act.add : game.act.zone)({ ...t, ...(mine && mine.things && k === 'things' ? mine.things[t.id] : null) }); bus.emit('world.loaded', id);
    },
    clear() { for (const o of built) { o.removeFromParent(); o.traverse(q => q.geometry && q.geometry.dispose()); } built = []; look = null; render.clearLamps('tonight'); game.act.clear(); W.map = null; },
    mark(id) { const k = marks[id]; if (!k) throw new Error(`no mark "${id}" on map ${W.map && W.map.id}`); return k; }, marks: () => marks,
    ground(x, z, y) { let best = solids.top(x, z, y + STEP_UP); for (let i = 0; i < floors.length; i++) { const f = floors[i]; if (f.y <= y + STEP_UP && f.y > best && Math.abs(x - f.at[0]) <= f.size[0] / 2 && Math.abs(z - f.at[1]) <= f.size[1] / 2) best = f.y; } return best; },
    floor(x, z, y) {
      const g = W.ground(x, z, y); let k = 'roof'; for (let i = 0; i < floors.length; i++) { const f = floors[i]; if (Math.abs(f.y - g) < 0.01 && Math.abs(x - f.at[0]) <= f.size[0] / 2 && Math.abs(z - f.at[1]) <= f.size[1] / 2) return f.mat; }
      /* on top of something: a landing rings, a crate knocks */
      const S = W.map ? W.map.solids : null; if (S) for (let i = 0; i < S.length; i++) { const s = S[i]; if (s.mat && Math.abs(s.at[1] + s.size[1] - g) < 0.01 && Math.abs(x - s.at[0]) <= s.size[0] / 2 && Math.abs(z - s.at[2]) <= s.size[2] / 2) k = s.mat === 'iron' || s.mat === 'wood' || s.mat === 'cloth' ? s.mat : k; } return k;
    },
    move(b, dx, dz) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (b.r * 0.7))); let hit = false; for (let i = 0; i < n; i++) { b.x += dx / n; b.z += dz / n; if (solids.push(b)) { hit = true; solids.push(b); } } return hit; },
    ray: (a, b, c, d, e, f, max, sight) => solids.ray(a, b, c, d, e, f, max, sight), sees: (a, b, c, d, e, f) => solids.sees(a, b, c, d, e, f),
    solid(id, on) { shut[id] = on; solids.set(id, on); if (look) { const l = W.ladders.find(q => q.id === id); if (l && l.up) look.ladder(id, on ? 0 : 1); } for (const o of built) o.traverse(q => { if (q.userData.solid === id) q.visible = on; }); },
    wet(x, z) { const p = W.map && W.map.pools; let w = 0; if (p) for (let i = 0; i < p.length; i++) { const q = p[i], d = Math.sqrt(((x - q.at[0]) / q.r[0]) ** 2 + ((z - q.at[1]) / q.r[1]) ** 2), k = Math.min(1, Math.max(0, (d - 0.75) / 0.25)); w = Math.max(w, 1 - k * k * (3 - 2 * k)); } return w; },
    lit(x, y, z) { let s = 0; for (let i = 0; i < lamps.length; i++) { const l = lamps[i]; if (l.level < 0.02 || l.light === false || l.scenery) continue; const dx = l.at[0] - x, dy = l.at[1] - y, dz = l.at[2] - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), R = (l.range || 14) * 0.75; if (d > R) continue; const a = l.aim || [l.at[0], 0, l.at[2]], ax = a[0] - l.at[0], ay = a[1] - l.at[1], az = a[2] - l.at[2], al = Math.sqrt(ax * ax + ay * ay + az * az) || 1, c = -(dx * ax + dy * ay + dz * az) / (d * al || 1); if (c < Math.cos(Math.min(1.4, (l.angle || 62) * Math.PI / 180))) continue; if (!solids.sees(l.at[0], l.at[1], l.at[2], x, y, z)) continue; const k = 1 - d / R; s += l.level * Math.min(1, k * 2.2) * Math.min(1, (l.power || 40) / 40); } return Math.min(1, s); },
    lamp: id => byId[id] || null, ladderDown: id => { const l = W.ladders.find(q => q.id === id); return !!l && (!l.up || shut[id] === true); },
    setLamp(id, v, secs = 0) { const l = byId[id]; if (!l) throw new Error('no lamp ' + id); l.to = v; if (secs > 0) l.rate = Math.abs(v - l.level) / secs; else { l.rate = 0; l.level = v; render.setLamp(id, v); } bus.emit('world.lamp', id, v); },
    lampState: () => Object.fromEntries(lamps.map(l => [l.id, Math.round(l.level * 100) / 100])),
    door(id, open, secs = 0, own = false) { const d = doors[id]; if (!d) throw new Error('no door ' + id); if (!own) d.asked = true; if (d.to === open) return; d.to = open; if (secs > 0) d.rate = Math.abs(open - d.open) / secs; else { d.rate = 0; d.open = open; swing(d); } bus.emit('world.door', id, open); },
    doorOpen: id => doors[id] ? doors[id].open : 0,
    clock(minutes) { clockAt = minutes === null || minutes === undefined ? null : minutes - game.t / 60; said = -1; },
    prop(id, on) { const p = props.find(q => q.id === id); if (!p) throw new Error('no such thing ' + id); p.force = on; propT = 0; },
    under(x, z, y = 0) { const C = W.map && W.map.cover; if (C) for (let i = 0; i < C.length; i++) { const c = C[i]; if (x > c.x[0] && x < c.x[1] && z > c.z[0] && z < c.z[1] && y >= c.y[0] - 0.2 && y < c.y[1]) return c.id; } return ''; },
    fixed(dt) {
      /* his door stands open while he is on his step, unless somebody has said otherwise */
      const sd = doors.side_door; if (sd && !sd.asked && --doorT <= 0) { doorT = 20; const o = game.people && game.people.get('otis'), on = o && o.layer !== 'minute' && Math.abs(o.root.position.x + 2.25) < 1 && Math.abs(o.root.position.z - 16.5) < 1.2 ? 1 : 0; if (sd.to !== on) W.door('side_door', on, 0.7, true); }
      for (const id in doors) { const d = doors[id]; if (d.open !== d.to) { const s = d.rate * dt; d.open = Math.abs(d.to - d.open) <= s ? d.to : d.open + Math.sign(d.to - d.open) * s; swing(d); } }
      if (--propT <= 0) { propT = 15; for (let i = 0; i < props.length; i++) { const p = props[i], on = p.force !== null ? p.force : !(p.card && game.store.has(p.card)) && (!p.when || game.rules.test(p.when)); if (on !== p.on) { p.on = on; solids.set(p.id, on && layers.now !== 'minute'); if (look) look.prop(p.id, on); } } }
      if (look) { const now = Math.floor((clockAt === null ? NIGHT : clockAt) * 4 + game.t / 15); if (now !== said) { said = now; look.clock(now / 4); } }
      for (let i = 0; i < lamps.length; i++) { const l = lamps[i]; if (l.level !== l.to) { const s = l.rate * dt; l.level = Math.abs(l.to - l.level) <= s ? l.to : l.level + Math.sign(l.to - l.level) * s; render.setLamp(l.id, l.level); } } }
  };
  /* the light behind a door is as much of it as the door lets out */
  function swing(d) { if (look) look.door(d.id, d.open); if (d.id === 'side_door' && byId.kitchen) W.setLamp('kitchen', Math.min(1, d.open * 1.4)); }
  function furnish(m) {
    const street = new THREE.Group(), tonight = new THREE.Group(); street.name = 'world.street'; tonight.name = 'world.tonight'; look = dress(game, m, { street, tonight }); W.look = look; tonight.add(render.fx('rain')); layers.groups.street.add(street); layers.groups.tonight.add(tonight); layers.groups.minute.add(look.stopped); built.push(street, tonight, look.stopped);
    for (const l of m.ladders || []) if (l.up) look.ladder(l.id, shut[l.id] ? 0 : 1);
  }
  bus.on('quality.tier', () => { if (look) look.tier(); });
  /* in that minute he had come out in a hurry, and it stands half open */
  bus.on('layer', l => { for (const p of props) solids.set(p.id, p.on && l !== 'minute'); if (look && doors.side_door) look.door('side_door', l === 'minute' ? 0.55 : doors.side_door.open); });
  /* ---------- grey boxes, joined by material so a street is a handful of draws */
  function build(m) {
    const street = new THREE.Group(), tonight = new THREE.Group(), bins = new Map(); street.name = 'world.street'; tonight.name = 'world.tonight';
    const put = (g, spec) => { const k = JSON.stringify(spec); if (!bins.has(k)) bins.set(k, { spec, list: [] }); bins.get(k).list.push(g); };
    for (const f of m.floors) { const g = new THREE.PlaneGeometry(f.size[0], f.size[1]); g.rotateX(-Math.PI / 2); g.translate(f.at[0], f.y, f.at[1]); put(g, { kind: f.mat }); if (f.y > 0.02) { const s = new THREE.BoxGeometry(f.size[0], f.y, f.size[1]); s.translate(f.at[0], f.y / 2 - 0.004, f.at[1]); put(s, { kind: 'pave' }); } }
    for (const s of m.solids) { if (s.hidden) continue; const g = new THREE.BoxGeometry(...s.size); g.rotateY(s.yaw || 0); g.translate(s.at[0], s.at[1] + s.size[1] / 2, s.at[2]); if (s.moves) { const o = new THREE.Mesh(g, render.mat({ kind: s.mat || 'wood', tone: s.tone })); o.userData.solid = s.id; o.castShadow = o.receiveShadow = true; street.add(o); } else put(g, { kind: s.mat || 'wall', tone: s.tone }); }
    for (const l of m.ladders || []) { for (const e of [-0.22, 0.22]) { const g = new THREE.BoxGeometry(0.05, l.top - l.at[1] + 0.9, 0.05); const y = (l.yaw || 0) * Math.PI / 180; g.translate(l.at[0] + Math.cos(y) * e, (l.top + 0.9 + l.at[1]) / 2, l.at[2] - Math.sin(y) * e); put(g, { kind: 'iron' }); } for (let y = l.at[1] + 0.3; y < l.top; y += 0.3) { const g = new THREE.BoxGeometry(0.44, 0.03, 0.03); g.rotateY((l.yaw || 0) * Math.PI / 180); g.translate(l.at[0], y, l.at[2]); put(g, { kind: 'iron' }); } }
    for (const l of lamps) { if (l.kind === 'street') { const a = l.aim || [l.at[0], 0, l.at[2] + 1], ax = l.at[0] - a[0], az = l.at[2] - a[2], d = Math.hypot(ax, az) || 1, g = new THREE.CylinderGeometry(0.05, 0.08, l.at[1] + 0.3, 8); g.translate(l.at[0] + ax / d * 0.45, l.at[1] / 2 + 0.15, l.at[2] + az / d * 0.45); put(g, { kind: 'iron' }); } const s = l.kind === 'neon' || l.kind === 'window' ? new THREE.BoxGeometry(...(l.box || [0.8, 0.5, 0.06])) : new THREE.SphereGeometry(0.14, 12, 8), at = l.face || l.at; const o = new THREE.Mesh(s, render.mat({ kind: 'neon', color: l.color, glow: l.glow || 4, keep: l.kind === 'neon' || l.kind === 'window' ? 'neon' : undefined, lamp: l.id })); o.position.set(...at); tonight.add(o); }
    for (const { spec, list } of bins.values()) { const o = new THREE.Mesh(join(list), render.mat(spec)); o.castShadow = spec.kind !== 'road'; o.receiveShadow = true; o.matrixAutoUpdate = false; street.add(o); }
    const rain = render.fx('rain'); tonight.add(rain); layers.groups.street.add(street); layers.groups.tonight.add(tonight); built.push(street, tonight);
  }
  function join(list) { let n = 0, m = 0; for (const g of list) { n += g.attributes.position.count; m += g.index.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = new Uint32Array(m); let a = 0, b = 0; for (const g of list) { P.set(g.attributes.position.array, a * 3); N.set(g.attributes.normal.array, a * 3); for (let i = 0; i < g.index.count; i++) I[b + i] = g.index.array[i] + a; a += g.attributes.position.count; b += g.index.count; g.dispose(); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); o.setIndex(new THREE.BufferAttribute(I, 1)); return o; }

  game.rules.effect('door', ['?', '?', '?'], (id, v, s) => W.door(id, +(v ?? 1), +(s || 0)));
  game.rules.effect('toggle', ['lamps'], id => W.setLamp(id, W.lamp(id).to > 0.5 ? 0 : 1, 0.15)); game.rules.effect('lamp', ['lamps', '?', '?'], (id, v, s) => W.setLamp(id, +(v ?? 1), +(s || 0))); game.rules.effect('solid', ['?', '?'], (id, on) => W.solid(id, on !== '0')); game.rules.fact('lamp', id => { const l = byId[id]; return l && l.level > 0.5; }, 'lamps');
  game.saves.part('world', { save: () => ({ map: W.map && W.map.id, lamps: W.lampState(), shut: { ...shut }, doors: Object.fromEntries(Object.keys(doors).map(k => [k, doors[k].to])) }), load(o) { if (o.map) W.load(o.map); for (const id in o.lamps) if (byId[id]) W.setLamp(id, o.lamps[id]); for (const id in o.shut) W.solid(id, o.shut[id]); for (const id in o.doors || {}) if (doors[id]) W.door(id, o.doors[id]); }, reset() { for (const id in shut) W.solid(id, true); shut = {}; for (const l of W.ladders) if (l.up && look) look.ladder(l.id, 1); for (const id in doors) { W.door(id, 0); doors[id].asked = false; } clockAt = null; said = -1; for (const p of props) p.force = null; for (const l of lamps) if (l.id !== 'kitchen') W.setLamp(l.id, l.on === false ? 0 : 1); } });
  return W;
}
