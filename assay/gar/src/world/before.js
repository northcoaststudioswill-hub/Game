// The places of the memories from before the Spire (game/recall.js): Ashgate Square on the night of the First
// Fire, Bay Three and the heart-furnace at last bell, and the sealed pump room under Tier Six.
//
// Canon names them and gives a few things in them: the Lumen Pillar and the paper lanterns of the First Fire;
// Valve Bank Seven, the grating, the furnace doors and the furnace vents of Bay Three; the table, the lamp and the
// gold wire of the pump room. Everything else (the shapes, the sizes, the light) is OURS.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const glow = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; return c; };
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// rock: a dark rough wall, the cavern that holds every tier
function rockTexture() {
  return tex(256, 256, (g) => {
    g.fillStyle = '#2a2420'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { const k = rnd(); g.fillStyle = `rgba(${k > 0.5 ? '70,60,52' : '12,10,9'},${0.15 + rnd() * 0.3})`; g.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 14, 1 + rnd() * 6); }
  }, [4, 2]);
}
function gratingTexture() {
  return tex(128, 128, (g) => {
    g.fillStyle = '#16120f'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#4a423a'; for (let i = 0; i < 128; i += 16) { g.fillRect(i, 0, 4, 128); g.fillRect(0, i, 128, 4); }
    g.fillStyle = 'rgba(120,90,60,.25)'; for (let i = 0; i < 60; i++) g.fillRect(rnd() * 128, rnd() * 128, 2, 2);
  }, [10, 10]);
}
// Seren's sun: white-gold, rays all round, unfinished on one side
function sunTexture() {
  return tex(256, 256, (g) => {
    g.fillStyle = '#2a2622'; g.fillRect(0, 0, 256, 256);
    const r = g.createRadialGradient(128, 128, 6, 128, 128, 70); r.addColorStop(0, '#fffbe8'); r.addColorStop(0.5, '#f6dc8a'); r.addColorStop(1, '#e8a840');
    g.fillStyle = r; g.beginPath(); g.arc(128, 128, 62, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f0c060'; g.lineCap = 'round';
    for (let i = 0; i < 18; i++) { if (i > 13) continue; const a = i / 18 * Math.PI * 2; g.lineWidth = 6 + (i % 2) * 4; g.beginPath(); g.moveTo(128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76); g.lineTo(128 + Math.cos(a) * (104 + (i % 2) * 14), 128 + Math.sin(a) * (104 + (i % 2) * 14)); g.stroke(); }
  });
}

// --------------------------------------------------------------------------- Ashgate Square, the First Fire
export function buildSquare() {
  const g = new THREE.Group(); seed = 5;
  const rock = std('#4a4038', { map: rockTexture(), roughness: 0.95 }), flag = std('#5a5048', { roughness: 0.9 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 48), flag); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  // the cavern: a ring of rock going up into the dark, and tier walkways with lamps
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 22, 40, 1, true), rock); wall.material.side = THREE.BackSide; wall.position.y = 10; g.add(wall);
  for (let t = 0; t < 3; t++) {
    const y = 4 + t * 4.5, ring = new THREE.Mesh(new THREE.TorusGeometry(14.2, 0.16, 6, 64), std('#3a322c')); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring);
    for (let i = 0; i < 30; i++) { if (rnd() < 0.4) continue; const a = i / 30 * Math.PI * 2; const w = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), glow(rnd() < 0.7 ? '#ffb060' : '#f8d890', 0.8)); w.position.set(Math.cos(a) * 14.6, y + 0.6, Math.sin(a) * 14.6); w.lookAt(0, y + 0.6, 0); g.add(w); }
  }
  // the Lumen Pillar: what Cinderwell has instead of a sun
  const pillar = cyl(0.55, 0.7, 14, glow('#fff2cc', 1.25), 0, 7, -6, 24); pillar.castShadow = false; g.add(pillar);
  g.add(cyl(1.1, 1.3, 0.5, std('#4a4038'), 0, 0.25, -6, 24));
  const pl = new THREE.PointLight('#ffe8b8', 30, 26, 1.4); pl.position.set(0, 4, -5); g.add(pl);
  // paper lanterns, strung across the square on lines
  const lanterns = [];
  const COL = ['#e86a3a', '#f0a040', '#e85060', '#f0c060'];
  for (let s = 0; s < 4; s++) {
    const z = -3 + s * 2.6, y0 = 3.4 + (s % 2) * 0.4;
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 13 }, (_, i) => new THREE.Vector3(-9 + i * 1.5, y0 - Math.sin(i / 12 * Math.PI) * 0.6, z))), new THREE.LineBasicMaterial({ color: '#2a2018' }));
    g.add(line);
    for (let i = 1; i < 12; i++) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), glow(COL[(i + s) % 4], 1.1)); l.scale.y = 1.3;
      l.position.set(-9 + i * 1.5, y0 - Math.sin(i / 12 * Math.PI) * 0.6 - 0.25, z); g.add(l); lanterns.push(l);
    }
  }
  const warm = [];
  for (const [x, z] of [[-3, 0], [3, 2], [0, 4.5]]) { const w = new THREE.PointLight('#ff9a50', 4, 9, 1.6); w.position.set(x, 3, z); g.add(w); warm.push(w); }
  g.add(new THREE.HemisphereLight('#3a3048', '#1a120c', 0.7));
  // Seren's board on its easel, and the brass washer
  const easel = new THREE.Group(); easel.position.set(0.6, 0, 1.2); easel.rotation.y = -0.5; g.add(easel);
  const wood = std('#4a3222', { roughness: 0.7 });
  for (const x of [-0.28, 0.28]) { const leg = box(0.04, 1.55, 0.04, wood, x, 0.76, 0); leg.rotation.x = -0.12; easel.add(leg); }
  const back = box(0.04, 1.5, 0.04, wood, 0, 0.72, -0.32); back.rotation.x = 0.28; easel.add(back);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), std('#ffffff', { map: sunTexture(), roughness: 0.8 })); board.position.set(0, 1.22, 0.06); board.rotation.x = -0.12; easel.add(board);
  easel.add(box(0.7, 0.03, 0.06, wood, 0, 0.9, 0.08));
  const washer = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 8, 20), std('#d0a040', { metalness: 0.9, roughness: 0.3 }));
  g.add(washer); washer.visible = false;
  let t = 0;
  return { group: g, washer, light: pl,
    cam: { at: [0, 1.2, 0] },
    update(dt) { t += dt; lanterns.forEach((l, i) => { l.position.y += Math.sin(t * 1.3 + i) * 0.0006; }); warm.forEach((w, i) => { w.intensity = 4 * (0.9 + Math.sin(t * 3 + i * 2) * 0.06); }); },
  };
}

// --------------------------------------------------------------------------- Bay Three, the heart-furnace
export function buildBay() {
  const g = new THREE.Group(); seed = 9;
  const iron = std('#3a3430', { roughness: 0.6, metalness: 0.5 }), rust = std('#5a3a28', { roughness: 0.8, metalness: 0.3 }), rock = std('#3a302a', { map: rockTexture(), roughness: 0.95 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), std('#ffffff', { map: gratingTexture(), roughness: 0.7, metalness: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  // the walls: rock behind iron, pipes up them
  const back = box(20, 12, 0.4, rock, 0, 6, -6.2); g.add(back);
  for (const x of [-10, 10]) g.add(box(0.4, 12, 16, rock, x, 6, 1.8));
  for (let i = 0; i < 9; i++) { const x = -9 + i * 2.2 + rnd() * 0.5; if (Math.abs(x) < 2.6) continue; g.add(cyl(0.12 + rnd() * 0.1, 0.12, 11, i % 3 ? iron : rust, x, 5.5, -5.8, 10)); }
  for (let i = 0; i < 4; i++) { const p = cyl(0.14, 0.14, 20, iron, 0, 3 + i * 1.6, -5.7, 10); p.rotation.z = Math.PI / 2; g.add(p); }
  // Valve Bank Seven, on the left wall: wheels on a manifold
  for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 16), std('#8a2a1e', { roughness: 0.6 })); w.position.set(-9.6, 1.4 + (i % 2) * 0.7, -3 + Math.floor(i / 2) * 1.1); w.rotation.y = Math.PI / 2; g.add(w); }
  // the heart-furnace: an iron mouth in the back wall, two doors, the fire behind them
  const F = new THREE.Group(); F.position.set(0, 0, -5.6); g.add(F);
  F.add(box(5.4, 5.2, 1.2, iron, 0, 2.6, -0.2));
  F.add(box(5.8, 0.5, 1.4, rust, 0, 5.3, -0.1));
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.1), glow('#ff7a2a', 1.6)); fire.position.set(0, 1.65, 0.41); F.add(fire);
  const doorM = std('#2c2622', { roughness: 0.55, metalness: 0.6 });
  const doors = [-1, 1].map(s => { const pivot = new THREE.Group(); pivot.position.set(1.36 * s, 0, 0.5); F.add(pivot); const d = box(1.36, 3.3, 0.14, doorM, -0.68 * s, 1.65, 0); pivot.add(d); for (let k = 0; k < 4; k++) pivot.add(box(1.2, 0.06, 0.04, rust, -0.68 * s, 0.4 + k * 0.85, 0.09)); return { pivot, s }; });
  // a step of grating up to the mouth, rails either side
  F.add(box(3.2, 0.24, 1.6, iron, 0, 0.12, 1.3));
  for (const x of [-1.7, 1.7]) { F.add(cyl(0.03, 0.03, 1.1, iron, x, 0.75, 1.5, 6)); }
  const fireL = new THREE.PointLight('#ff6a20', 0, 22, 1.2); fireL.position.set(0, 2, -4.2); g.add(fireL);
  // the vents above, where the ash comes down
  for (const x of [-2.2, 2.2]) g.add(cyl(0.35, 0.45, 1.6, iron, x, 7.4, -5.2, 12));
  // working light: two caged lamps, cold
  const lampA = new THREE.PointLight('#c8b8a0', 3, 14, 1.6); lampA.position.set(-4, 5, 0); g.add(lampA);
  const lampB = new THREE.PointLight('#c8b8a0', 3, 14, 1.6); lampB.position.set(4, 5, 1); g.add(lampB);
  for (const L of [lampA, lampB]) g.add(cyl(0.12, 0.16, 0.24, glow('#f0e0c0', 0.9), L.position.x, L.position.y, L.position.z, 10));
  g.add(new THREE.HemisphereLight('#3a3440', '#1a100c', 0.55));
  // ash: a slow fall of flakes from the vents, off until the doors close
  const ash = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#b8aca0', size: 0.03, transparent: true, opacity: 0.0, depthWrite: false }));
  { const P = []; for (let i = 0; i < 260; i++) P.push((rnd() - 0.5) * 10, rnd() * 7, -4 + rnd() * 8); ash.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
  g.add(ash);
  let t = 0, open = 0, want = 0, heat = 0, heatWant = 0, ashWant = 0;
  return { group: g,
    open(v) { want = v ? 1 : 0; heatWant = v ? 1 : 0.15; },
    roar(k = 1) { heat = Math.max(heat, 1.4 * k); },
    ash(v) { ashWant = v ? 0.75 : 0; },
    reset() { open = want = 0; heat = heatWant = 0; ashWant = 0; ash.material.opacity = 0; doors.forEach(d => (d.pivot.rotation.y = 0)); fireL.intensity = 0; },
    update(dt) {
      t += dt; open += (want - open) * Math.min(1, dt * (want > open ? 1.4 : 3));
      doors.forEach(d => (d.pivot.rotation.y = d.s * open * 1.7));
      heat += (heatWant - heat) * Math.min(1, dt * 1.2);
      const f = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
      fireL.intensity = (6 + 90 * open * heat) * f; fire.material.color.setRGB(1.6 * f, 0.5 * f, 0.16);
      ash.material.opacity += (ashWant - ash.material.opacity) * Math.min(1, dt * 0.8);
      if (ash.material.opacity > 0.01) { const p = ash.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) { p[i + 1] -= dt * (0.25 + (i % 7) * 0.03); p[i] += Math.sin(t + i) * dt * 0.05; if (p[i + 1] < 0) p[i + 1] = 7; } ash.geometry.attributes.position.needsUpdate = true; }
    },
  };
}

// --------------------------------------------------------------------------- the pump room under Tier Six
// Pump Room Seven for Ilse's table; Brand's room is the same kind of place, cleared to the walls.
export function buildPumpRoom() {
  const g = new THREE.Group(); seed = 13;
  const iron = std('#3a3430', { roughness: 0.6, metalness: 0.5 }), conc = std('#4a4440', { roughness: 0.95 }), wood = std('#4a3424', { roughness: 0.7 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), conc); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  g.add(box(9, 4, 0.3, conc, 0, 2, -3.6)); g.add(box(0.3, 4, 9, conc, -4, 2, 0)); g.add(box(0.3, 4, 9, conc, 4, 2, 0));
  // the old pumps, cold, along the back wall
  for (const x of [-2.6, 2.4]) { g.add(cyl(0.6, 0.6, 1.8, iron, x, 0.9, -2.8, 18)); g.add(cyl(0.18, 0.18, 2.4, iron, x, 2.9, -2.8, 10)); }
  for (let i = 0; i < 3; i++) { const p = cyl(0.1, 0.1, 9, iron, 0, 3.1 + i * 0.25, -3.35, 8); p.rotation.z = Math.PI / 2; g.add(p); }
  // the table, carried down a piece at a time
  const table = new THREE.Group(); g.add(table);
  table.add(box(0.8, 0.07, 2.0, wood, 0, 0.78, 0));
  for (const [x, z] of [[-0.34, -0.9], [0.34, -0.9], [-0.34, 0.9], [0.34, 0.9]]) table.add(box(0.06, 0.76, 0.06, wood, x, 0.38, z));
  // straps across it, the spool of gold wire beside it
  const strapM = std('#3a2a1e', { roughness: 0.6 });
  const straps = [-0.5, 0.15, 0.62].map(z => { const s = box(0.84, 0.012, 0.07, strapM, 0, 0.82, z); table.add(s); return s; });
  const spool = cyl(0.07, 0.07, 0.1, std('#d0a040', { metalness: 0.9, roughness: 0.25 }), 1.0, 0.84, -0.3, 14); spool.rotation.z = Math.PI / 2; g.add(spool);
  g.add(box(0.5, 0.06, 0.5, wood, 1.0, 0.76, -0.3)); g.add(box(0.05, 0.74, 0.05, wood, 1.0, 0.37, -0.3));
  // the lamp: bare, on a cord, over the table
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), glow('#fff0d0', 1.6)); bulb.position.set(0, 2.05, 0); g.add(bulb);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1.9, 4), std('#111')).translateY(3.0));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 16, 1, true), std('#2a2622', { side: THREE.DoubleSide, metalness: 0.5 })); shade.position.set(0, 2.12, 0); g.add(shade);
  const lamp = new THREE.SpotLight('#ffe8c8', 40, 8, 0.75, 0.55, 1.4); lamp.position.set(0, 2.05, 0); lamp.target.position.set(0, 0.8, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0004; g.add(lamp, lamp.target);
  g.add(new THREE.HemisphereLight('#3a3a44', '#16100c', 0.5));
  const fill = new THREE.PointLight('#8a98b8', 2, 10, 1.6); fill.position.set(-2.5, 2.8, 2.5); g.add(fill);
  let t = 0;
  return { group: g, table, straps, spool, lamp,
    clear(v) { table.visible = !v; spool.visible = !v; g.children.forEach(c => { if (c.geometry?.type === 'BoxGeometry' && Math.abs(c.position.x - 1) < 0.01) c.visible = !v; }); },
    update(dt) { t += dt; const f = 1 + Math.sin(t * 13) * 0.015; lamp.intensity = 40 * f; },
  };
}
