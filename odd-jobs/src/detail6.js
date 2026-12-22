// ===== detail6.js: "Keep detailing": storefront windows with unique lit interiors on every landmark =====
const INTERIORS = {
  garage: { bg: '#3a3a44', items: [['rect', 10, 60, 236, 8, '#777'], ['car', 60, 70, '#e0a820'], ['text', 128, 22, 'WORKS ON MY MACHINE', '#ffd23a', 15], ['tools', 180, 30]] },
  gas: { bg: '#f4f0e0', items: [['shelves', '#e05050', '#40a0e0', '#f0c030'], ['text', 128, 18, 'BATHROOM KEY: ASK (HUBCAP)', '#c02020', 13], ['circle', 220, 96, 14, '#aaa']] },
  farm: { bg: '#e8d8b0', items: [['crates', '#e05030', '#40a040', '#f0a020'], ['text', 128, 18, 'FRESH. ISH.', '#6a3a1a', 18]] },
  townhall: { bg: '#d8d0f0', items: [['rect', 80, 70, 96, 40, '#7a5a3a'], ['goose', 128, 58], ['text', 128, 18, 'TEMPORARY OFFICE (SINCE DAY 1)', '#3a2a6a', 13]] },
  brick: { bg: '#e0f4f4', items: [['shelves', '#20a0a8', '#f08030', '#d04060'], ['text', 128, 18, 'HALF OFF • HALF UP FRONT', '#105058', 15]] },
  mort: { bg: '#2a2440', items: [['circle', 128, 80, 34, '#e03020'], ['rect', 124, 40, 8, 12, '#3a8a2a'], ['text', 128, 18, "DON'T ASK ABOUT THE TOMATO", '#c8b8ff', 13]] },
  ch6: { bg: '#1340a8', items: [['rect', 40, 80, 176, 36, '#2a5ad8'], ['head', 90, 66, '#d83a3a'], ['head', 166, 66, '#f0c030'], ['text', 128, 18, 'HOLD THAT NOTE! • ON AIR', '#ffd000', 15]] },
  data: { bg: '#101014', items: [['racks'], ['text', 128, 18, 'NOT DRAINING THE LAKE', '#ff5050', 15]] },
  flat: { bg: '#f8e0ec', items: [['cans'], ['rect', 170, 40, 60, 50, '#fff8c0'], ['text', 200, 56, 'BACK LATER', '#a02060', 11], ['text', 200, 72, '— D.', '#a02060', 11], ['text', 128, 18, "TRISH & DIANE'S", '#a02060', 15]] },
  booth: { bg: '#d8e8c8', items: [['rect', 20, 70, 216, 10, '#7a5a3a'], ['rect', 40, 46, 40, 24, '#2a6ad8'], ['text', 60, 62, 'PAPERS', '#fff', 10], ['circle', 170, 60, 12, '#c89060'], ['text', 128, 18, "TODD'S SNACK DRAWER (LOCKED)", '#3a5a2a', 13]] },
  house: { bg: '#f0e8d8', items: [['rect', 30, 76, 120, 30, '#38c4b0'], ['circle', 200, 96, 18, '#e8a040'], ['text', 200, 70, 'LOUIE', '#7a4a1a', 11], ['text', 128, 18, 'LIVE LAUGH LOUIE', '#3a6a60', 16]] },
  flowpros: { bg: '#2a2a30', items: [['pipes'], ['text', 128, 18, "IF IT'S BROWN, WE'RE AROUND", '#f08a30', 14]] },
  bottie: { bg: '#101830', items: [['rect', 30, 40, 60, 40, '#40a0ff'], ['rect', 166, 40, 60, 40, '#40a0ff'], ['text', 60, 64, 'CLANK', '#fff', 12], ['text', 196, 64, 'CLANK', '#fff', 12], ['rect', 124, 60, 8, 50, '#888'], ['circle', 128, 56, 9, '#444'], ['text', 128, 18, "CLANKIN' IN THE CLOUD • RECORDING", '#ff4040', 12]] },
  pier: { bg: '#c8e0f0', items: [['rect', 20, 80, 216, 10, '#8a6a4a'], ['circle', 70, 70, 10, '#c84838'], ['text', 128, 18, 'BAIT • TACKLE • WARM ROCK VIEWING', '#2a4a6a', 12]] },
  pappy: { bg: '#e0d8c8', items: [['rect', 100, 70, 56, 40, '#8a5a3a'], ['text', 128, 18, 'IN MY DAY THIS WAS A WINDOW', '#4a3a2a', 13]] },
  hank: { bg: '#e8d0b0', items: [['rect', 40, 40, 30, 30, '#d02020'], ['rect', 190, 40, 30, 30, '#f0c030'], ['text', 128, 18, 'STAY ON THE DIRT', '#6a3a1a', 16]] },
  seep: { bg: '#2a1030', items: [['circle', 128, 74, 30, '#ff4fc8'], ['circle', 128, 74, 14, '#fff'], ['circle', 128, 74, 7, '#111'], ['text', 128, 18, 'THE FEED IS WATCHING. LIKE + SUBSCRIBE', '#ff9fe0', 11]] },
};
function interiorTex(def) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = def.bg; g.fillRect(0, 0, 256, 128); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 100, 256, 28);
  for (const it of def.items) { const k = it[0];
    if (k === 'rect') { g.fillStyle = it[5]; g.fillRect(it[1], it[2], it[3], it[4]); }
    else if (k === 'circle') { g.fillStyle = it[4]; g.beginPath(); g.arc(it[1], it[2], it[3], 0, 7); g.fill(); }
    else if (k === 'text') { g.fillStyle = it[4]; g.font = '900 ' + it[5] + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(it[3], it[1], it[2] + 6); }
    else if (k === 'shelves') { for (let r = 0; r < 3; r++) { g.fillStyle = '#8a6a4a'; g.fillRect(10, 40 + r * 26, 236, 4); for (let i = 0; i < 14; i++) { g.fillStyle = it[1 + (i + r) % 3]; g.fillRect(14 + i * 16, 26 + r * 26, 11, 14); } } }
    else if (k === 'crates') { for (let i = 0; i < 5; i++) { g.fillStyle = '#9a7040'; g.fillRect(14 + i * 48, 70, 40, 34); g.fillStyle = it[1 + i % 3]; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(22 + i * 48 + j * 8, 68, 6, 0, 7); g.fill(); } } }
    else if (k === 'car') { g.fillStyle = it[3]; g.fillRect(it[1], it[2] - 30, 90, 26); g.fillStyle = '#222'; g.fillRect(it[1] + 14, it[2] - 44, 56, 16); g.beginPath(); g.arc(it[1] + 18, it[2] - 4, 9, 0, 7); g.arc(it[1] + 72, it[2] - 4, 9, 0, 7); g.fill(); }
    else if (k === 'tools') { g.fillStyle = '#555'; for (let i = 0; i < 5; i++) g.fillRect(it[1] + i * 12, it[2], 4, 26 + (i % 2) * 8); }
    else if (k === 'goose') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(it[1], it[2], 22, 14, 0, 0, 7); g.fill(); g.fillRect(it[1] + 12, it[2] - 30, 7, 24); g.fillStyle = '#f08020'; g.fillRect(it[1] + 18, it[2] - 30, 10, 5); }
    else if (k === 'head') { g.fillStyle = '#e8b890'; g.fillRect(it[1] - 14, it[2] - 26, 28, 26); g.fillStyle = it[3]; g.fillRect(it[1] - 18, it[2], 36, 20); g.fillStyle = '#111'; g.fillRect(it[1] - 8, it[2] - 18, 5, 6); g.fillRect(it[1] + 3, it[2] - 18, 5, 6); }
    else if (k === 'racks') { for (let i = 0; i < 6; i++) { g.fillStyle = '#2a2a34'; g.fillRect(12 + i * 40, 30, 32, 76); for (let j = 0; j < 8; j++) { g.fillStyle = Math.random() < 0.5 ? '#ff3030' : '#30ff60'; g.fillRect(16 + i * 40, 36 + j * 8, 4, 3); } } }
    else if (k === 'cans') { for (let i = 0; i < 9; i++) { g.fillStyle = ['#d84878', '#c0c0c8', '#40a0e0'][i % 3]; g.fillRect(14 + i * 15, 82 - (i % 2) * 14, 10, 16); } }
    else if (k === 'pipes') { g.strokeStyle = '#c0c0c8'; g.lineWidth = 7; g.beginPath(); g.moveTo(10, 50); g.lineTo(120, 50); g.lineTo(120, 100); g.moveTo(140, 40); g.lineTo(240, 40); g.lineTo(240, 96); g.stroke(); g.fillStyle = '#c02020'; g.fillRect(170, 70, 8, 30); g.fillStyle = '#6a3a1a'; g.beginPath(); g.arc(174, 70, 10, 3.14, 0); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const WINDOWS6 = [];
function buildWindows6() {
  for (const id in LANDMARKS) { const L = LANDMARKS[id], def = INTERIORS[id]; if (!def) continue;
    let best = null, ba = 1e9; for (const b of COLL) { const ex = Math.max(b.x0 - L.x, 0, L.x - b.x1), ez = Math.max(b.z0 - L.z, 0, L.z - b.z1), dd = Math.hypot(ex, ez); const a = (b.x1 - b.x0) * (b.z1 - b.z0); const score = dd * 1000 + a; if (a > 20 && dd < 14 && score < ba) { ba = score; best = b; } }
    if (!best) continue;
    const dx = L.door.x - L.x, dz = L.door.z - L.z, hw = (best.x1 - best.x0) / 2, hd = (best.z1 - best.z0) / 2;
    const cx = (best.x0 + best.x1) / 2, cz = (best.z0 + best.z1) / 2; let px, pz, ry, along; if (Math.abs(dx) / hw > Math.abs(dz) / hd) { px = dx > 0 ? best.x1 + 0.08 : best.x0 - 0.08; pz = cz; ry = dx > 0 ? Math.PI / 2 : -Math.PI / 2; along = [0, 1]; } else { pz = dz > 0 ? best.z1 + 0.08 : best.z0 - 0.08; px = cx; ry = dz > 0 ? 0 : Math.PI; along = [1, 0]; }
    const span = along[0] ? hw : hd; const off = Math.min(span - 2.6, 4.2); if (off < 2.4) continue;
    const g = new THREE.Group(); g.position.set(px + along[0] * off, 0, pz + along[1] * off); g.rotation.y = ry; world.add(g);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshBasicMaterial({ map: interiorTex(def) })); win.position.set(0, 2.1, 0.02); g.add(win);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.16, depthWrite: false })); glass.position.set(0, 2.1, 0.05); g.add(glass);
    box(3.9, 0.16, 0.12, 0x2a2a2a, 0, 3.05, 0.04, g); box(3.9, 0.16, 0.12, 0x2a2a2a, 0, 1.15, 0.04, g); box(0.14, 2, 0.12, 0x2a2a2a, -1.88, 2.1, 0.04, g); box(0.14, 2, 0.12, 0x2a2a2a, 1.88, 2.1, 0.04, g);
    const aw = box(4.2, 0.12, 1.1, parseInt((L.color || '#ffd866').slice(1), 16), 0, 3.35, 0.5, g); aw.rotation.x = 0.25;
    WINDOWS6.push({ id, g });
  }
}
const _bpg7 = buildPartyGate; buildPartyGate = function () { _bpg7(); buildWindows6(); };

// ---- pass 5: sheds with windows for open-structure landmarks, Gas-N-Go overlap fix ----
INTERIORS.sunkeep = { bg: '#3a2a10', items: [['circle', 128, 74, 30, '#ffd040'], ['circle', 128, 74, 18, '#fff4c0'], ['text', 128, 18, 'LANTERN GIFT SHOP • DO NOT LICK', '#ffd040', 13]] };
const SHED_NAME = { data: 'SERVER SHED', seep: 'FEED VIEWING BOOTH', farm: "JUNE'S PRODUCE SHED", mort: "MORT'S POTTING SHED", pier: 'BAIT SHACK', hank: 'ROAD POST OFFICE', booth: 'GUARD BREAK ROOM', sunkeep: 'LANTERN GIFT SHOP' };
function buildSheds6() {
  const have = new Set(WINDOWS6.map(w => w.id));
  // the lantern window floated off its tower: replace it with a gift shop shed
  for (let i = WINDOWS6.length - 1; i >= 0; i--) if (WINDOWS6[i].id === 'sunkeep') { world.remove(WINDOWS6[i].g); WINDOWS6.splice(i, 1); have.delete('sunkeep'); }
  for (const id in SHED_NAME) { if (have.has(id)) continue; const L = LANDMARKS[id], def = INTERIORS[id]; if (!L || !def) continue;
    const dx = L.door.x - L.x, dz = L.door.z - L.z, d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d, px = -nz, pz = nx;
    let side = 8; if (inLake(L.door.x - nx * 4 + px * 8, L.door.z - nz * 4 + pz * 8 - 5)) side = -8; // pass 6: the Bait Shack sat over the lake, flip it onto the shore
    const pt = c5Free([L.door.x - nx * 4 + px * side, L.door.z - nz * 4 + pz * side], 3.2);
    const g = new THREE.Group(); g.position.set(pt[0], 0, pt[1]); g.rotation.y = Math.atan2(nx, nz); world.add(g);
    const col = parseInt((L.color || '#ffd866').slice(1), 16);
    box(5, 3.2, 3, 0xe8e0d0, 0, 1.6, -1.5, g); box(5.4, 0.3, 3.4, col, 0, 3.35, -1.5, g);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshBasicMaterial({ map: interiorTex(def) })); win.position.set(0, 1.9, 0.02); g.add(win);
    box(3.9, 0.16, 0.12, 0x2a2a2a, 0, 2.85, 0.04, g); box(3.9, 0.16, 0.12, 0x2a2a2a, 0, 0.95, 0.04, g); box(0.14, 2, 0.12, 0x2a2a2a, -1.88, 1.9, 0.04, g); box(0.14, 2, 0.12, 0x2a2a2a, 1.88, 1.9, 0.04, g);
    const s = signMesh([SHED_NAME[id]], 4.6, 0.6, { bg: L.color || '#ffd866', fg: '#111' }); s.position.set(0, 3.0, 0.08); g.add(s);
    addOutlines(g, true); COLL.push({ x0: pt[0] - 2.8, x1: pt[0] + 2.8, z0: pt[1] - 2.8, z1: pt[1] + 2.8 });
    WINDOWS6.push({ id, g, shed: true });
  }
  // Gas-N-Go: slide the window to the other side of the door, clear of the old dark window
  const gw = WINDOWS6.find(w => w.id === 'gas'); if (gw) { const L = LANDMARKS.gas; const vx = gw.g.position.x - L.x, vz = gw.g.position.z - L.z; const ry = gw.g.rotation.y; const ax = Math.cos(ry), az = -Math.sin(ry); const along = vx * ax + vz * az; gw.g.position.x -= ax * along * 2; gw.g.position.z -= az * along * 2; gw.g.position.y = -0.35; }
}
const _bpg8 = buildPartyGate; buildPartyGate = function () { _bpg8(); buildSheds6(); };
