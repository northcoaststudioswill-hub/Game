// World (Moss): builds a place with the kit and runs its moving parts. Places: store.js, and any levels/<id>.js with the same signature.
import * as THREE from 'three';
import { createKit } from './kit.js';
import { registerDevices } from './devices.js';
export default function create(G) {
  registerDevices(G); let level = null, lit = -1, t0 = 0, tick = 0, worth = null, cworth = null, extra = [0, 0, 0, 0, 0], down = [null, null, null, null, null]; const fl = y => Math.max(0, Math.min(4, Math.floor((y + 1) / 11)));
  G.events.on('level:unload', () => { extra = [0, 0, 0, 0, 0]; down = [null, null, null, null, null]; }); G.events.on('foe:break', e => { if (e.pos) extra[fl(e.pos.y)] += 400; });
  return {
    async build(id) {
      if (id === 'gym') return (await import('./gym.js')).default(G);
      const mod = await (id === 'store' ? import('./store.js') : import(`./levels/${id}.js`)), K = createKit(G), info = mod.default(K, G) || {}, floorRoots = K.bake(), sp = info.spawn || { pos: new THREE.Vector3(0, .1, 0), yaw: Math.PI };
      return Object.assign({ id, killY: -20, mood: 'morning', floors: [{ name: id, y: 0, spawn: sp, bounds: [-40, -40, 40, 40], centre: new THREE.Vector3() }] }, info, { spawn: sp, root: K.root, floorRoots, colliders: K.colliders, movers: K.movers, entities: K.entities, stock: K.stock, windows: K.windows, cameraZones: K.cameraZones, solids: K.solids, updaters: K.updaters });
    },
    levelStart(l) { lit = -1; tick = 0; worth = null; this.bills = [0, 0, 0, 0, 0]; level = l; t0 = G.time.t; if (l.mood) G.art.mood?.(l.mood); },
    levelEnd() { level = null; },
    // The bill: what lies broken on a floor, in pounds. The shutters read it, so the shop itself is the key.
    quota: [12000, 20000, 14000, 40000, 0], bills: [0, 0, 0, 0, 0], left(f) { return Math.max(0, this.quota[f] - this.bills[f]); },
    // after a resume: staff fees and the double count are not in the stock, so lift each bill back to what was already paid (Echo)
    restoreBills(b = []) { for (let f = 0; f < 5; f++) { const gap = (b[f] || 0) - this.bills[f]; if (gap > 0) extra[f] += down[f] === null ? gap : gap / 2; } tick = 0; },
    get time() { return G.time.t - t0; },
    // only the storey he is on throws structure shadows: the slabs hide the others, and it saves about 40 draws
    frame() { if (!level?.floorRoots || level.id !== 'store') return; const f = G.game.floor; if (f === lit) return; lit = f; level.floorRoots.forEach((r, i) => r?.traverse(m => { if (m.isMesh) { m.userData.sh ??= m.castShadow; m.castShadow = m.userData.sh && i === f; } })); },
    step(dt) { if (!level) return;
      if (level.id === 'store' && (tick -= dt) <= 0) { tick = .3; const s = [0, 0, 0, 0, 0], c = [0, 0, 0, 0, 0], own = i => i.tag?.startsWith?.('centre'); for (const i of G.stock.items) if (i.alive) (own(i) ? c : s)[i.floor0] += i.D.value; if (!worth) { worth = [0, 0, 0, 0, 0]; cworth = [0, 0, 0, 0, 0]; for (const i of G.stock.items) (own(i) ? cworth : worth)[i.floor0] += i.D.value; } for (let f = 0; f < 5; f++) { const raw = Math.max(0, worth[f] - s[f]) + Math.min(this.quota[f] * .5, Math.max(0, cworth[f] - c[f])) + extra[f]; if (down[f] === null && G.centreBroken?.(f)) down[f] = raw; const b = down[f] === null ? raw : raw * 2 - down[f];   // once the centrepiece is down everything counts double: a victory lap, not tidying up
         if (b !== this.bills[f]) { const was = this.left(f); this.bills[f] = b; const now = this.left(f); if (was !== now) { G.events.emit('quota', { floor: f, left: now, total: this.quota[f] }); if (!now) G.events.emit('quota:met', { floor: f }); } } } } level.update?.(G.time.t); for (const u of level.updaters || []) u(G.time.t - t0, dt); const P = G.player; if (level.id === 'store' && P?.grounded && G.game.state === 'playing') { const f = Math.max(0, Math.min(4, Math.floor((P.pos.y + 1.5) / 11))); if (Math.abs(P.pos.y - f * 11) < 1.6) G.game.setFloor(f); } },
  };
}
