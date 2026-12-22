// ===== lore7.js (pass 7): cleaner floating labels, more of the town's own storefronts, Kevin Two, more barks =====
// 1) labels: rounded pills with a colored edge instead of heavy dark boxes; landmark labels shrink as you get close and hide on arrival
labelSprite = function (text, color = '#ffd866', scale = 10) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  let fs = 50; g.font = '900 ' + fs + 'px "Trebuchet MS", sans-serif'; while (g.measureText(text).width > 440 && fs > 22) { fs -= 3; g.font = '900 ' + fs + 'px "Trebuchet MS", sans-serif'; }
  const tw = Math.min(480, g.measureText(text).width + 56), x0 = (512 - tw) / 2, r = 34;
  g.beginPath(); g.moveTo(x0 + r, 8); g.lineTo(x0 + tw - r, 8); g.arc(x0 + tw - r, 48, 40, -Math.PI / 2, Math.PI / 2); g.lineTo(x0 + r, 88); g.arc(x0 + r, 48, 40, Math.PI / 2, Math.PI * 1.5); g.closePath();
  g.fillStyle = 'rgba(22,16,34,0.78)'; g.fill(); g.lineWidth = 6; g.strokeStyle = color; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.strokeText(text, 256, 50); g.fillStyle = color; g.fillText(text, 256, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: true, fog: false })); s.scale.set(scale, scale * 96 / 512, 1); return s;
};
// 2) the town's own places on the filler buildings (woven in so they all show up)
(function () {
  const addMB = ["Tony's", 'Gutter Lanes', 'Lucky Dome Casino', 'Spin City Laundromat', 'Mistake Bay Mall', 'The Motel', 'H.O.A. Headquarters', 'Kevin Two Fan Club'];
  const addPL = ["Erin's Seed Swap", 'Flow Pros Annex', 'Lantern Light Bakery', 'Bottie Merch Stand'];
  Object.assign(SHOP_TAG, { "Tony's": "EAT HERE. OR DON'T.", 'Gutter Lanes': 'FOUR LANES. THREE WORK.', 'Lucky Dome Casino': 'THE HOUSE IS BRICK', 'Spin City Laundromat': 'ONE SOCK GOES. ON PURPOSE.', 'Mistake Bay Mall': 'HALF OPEN', 'The Motel': 'VACANCY (ALWAYS)', 'H.O.A. Headquarters': 'NO AUDIBLE JOY AFTER 9 P.M.', 'Kevin Two Fan Club': 'HE IS A HOT DOG', "Erin's Seed Swap": 'NICE AND STEADY', 'Flow Pros Annex': 'DO NOT TOUCH THE JAR', 'Lantern Light Bakery': 'WARM ROCK BREAD', 'Bottie Merch Stand': 'CLANK CLANK' });
  const weave = (arr, add) => { const out = []; let j = 0; arr.forEach((n, i) => { out.push(n); if (i % 2 === 1 && j < add.length) out.push(add[j++]); }); while (j < add.length) out.push(add[j++]); arr.length = 0; arr.push(...out); };
  weave(SHOPS_MB, addMB); weave(SHOPS_PL, addPL);
  const more = {
    zeke: ['I have nine users. Six are me.', 'Works on my machine. My machine is also on fire.'],
    june: ["That's a write-up. That's your ninth.", 'My zucchini won county. Twice. It has an agent.'],
    vern: ["Welcome to Gas-N-Go. Don't.", 'Employee of the month. Nineteen ninety-eight.', 'The slushie has been blue for nine years.'],
    brick: ["Drain Daddies. We go deep. It's on the van.", 'Read my reviews. Five stars. I wrote four of them.', 'Need a plunger? I keep a loaner by the counter.'],
    glenn: ['Approved. Pending me.', 'The coalition is me and a goose.', 'I always come back.'],
    mort: ['Hello, meat. I foresaw this.', 'Your watch is wrong. All watches are wrong.'],
    trish: ['Up since four.'], will: ['Who approved that PR?', 'Shipped it.'], erin: ['Off my beds, please.'],
    marcus: ['All gas, bro.', "That's reportable, bro.", 'Rule one: do not touch the jar.'], derek: ['Parked it in one try.'],
    bottie: ['ERROR 404: DIGNITY.', "Clankin' in the Cloud."], louie: ['BORK!'], gary: ['(Gary pats the cooler.)'],
  };
  for (const k in more) IDLE_LINES[k] = (IDLE_LINES[k] || []).concat(more[k]);
})();
// 3) Kevin Two: the giant hot dog on a pole outside Gas-N-Go
const KEV7 = { g: null };
function buildKevin7() {
  const L = LANDMARKS.gas; if (!L) return;
  const pt = c5Free([L.x + 15, L.door.z + 3], 3);
  const g = new THREE.Group(); g.position.set(pt[0], 0, pt[1]); scene.add(g); KEV7.g = g;
  cyl(0.35, 11, 0x8a8a90, 0, 5.5, 0, g); cyl(1.1, 0.5, 0x5a5a60, 0, 0.25, 0, g);
  const dog = new THREE.Group(); dog.position.y = 12.2; g.add(dog);
  [-1, 1].forEach(s => { const b = cyl(0.95, 5.6, 0xe8b060, 0, 0, s * 0.55, dog); b.rotation.z = Math.PI / 2; b.scale.z = 1.3; });
  const sau = cyl(0.62, 6.4, 0xc0402a, 0, 0.55, 0, dog); sau.rotation.z = Math.PI / 2; [-3.2, 3.2].forEach(x => sph(0.62, 0xc0402a, x, 0.55, 0, dog));
  for (let i = 0; i < 9; i++) { const m = box(0.75, 0.14, 0.14, 0xf0d020, -2.6 + i * 0.65, 1.2, 0, dog); m.rotation.y = i % 2 ? 0.7 : -0.7; }
  [-0.5, 0.5].forEach(x => { sph(0.22, 0xffffff, x, 1.2, 0.95, dog); sph(0.11, 0x1a1420, x, 1.2, 1.12, dog); }); box(0.8, 0.12, 0.08, 0x1a1420, 0, 0.75, 1.2, dog);
  const s = signMesh(['KEVIN TWO', 'SINCE 2017'], 4.6, 1.5, { bg: '#c0402a', fg: '#fff3c8' }); s.position.set(0, 9.3, 0.4); g.add(s);
  addOutlines(g, false); CIRC.push({ x: pt[0], z: pt[1], r: 0.8 });
  KEV7.dog = dog; KEV7.x = pt[0]; KEV7.z = pt[1];
}
// 4) per frame: Kevin turns, landmark labels scale with distance, first-time tool belt tip
const _uhr7l = updateHR;
updateHR = function (dt) {
  _uhr7l(dt);
  if (!KEV7.built) { KEV7.built = true; buildKevin7(); }
  if (KEV7.dog) KEV7.dog.rotation.y += dt * 0.35;
  const cx = camera.position.x, cz = camera.position.z;
  for (const id in LANDMARKS) { const L = LANDMARKS[id], s = L.label; if (!s) continue; const d = Math.hypot(cx - L.x, cz - L.z); s.visible = d > 22 && d < 420; s.userData.s0 = s.userData.s0 || s.scale.x; const k = clamp(d / 140, 0.4, 1) * s.userData.s0; s.scale.set(k, k * 96 / 512, 1); }
  if (!S.tip7 && T > 6 && mode === 'play') { S.tip7 = 1; toast(IS_TOUCH ? 'NEW: walk onto a yellow WALK IN mat to go inside. Shops hide tools for your belt.' : 'NEW: walk onto a yellow WALK IN mat and press E to go inside. Shops hide tools for your belt (Q to switch).', 4); }
  if (KEV7.dog && P.onFoot && !S.kev7 && dist2(P.x, P.z, KEV7.x, KEV7.z) < 36) { S.kev7 = 1; addCoins(5); say('vern', 'That\'s Kevin Two. Kevin One is not discussed. Two stars, but he\'s family.', 3); }
};
// 5) minimap: little yellow doors for the walk-in shops
const _dm7 = drawMinimap;
drawMinimap = function () {
  _dm7(); if (IN7.room || !IN7.mats.length) return;
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, W = mini.width, sc = 1.3;
  mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc); mg.fillStyle = '#ffd23a'; mg.strokeStyle = '#1a1420'; mg.lineWidth = 1;
  for (const m of IN7.mats) { const x = m.x - px, z = m.z - pz; if (Math.abs(x) > 140 || Math.abs(z) > 140) continue; mg.fillRect(x - 2.5, z - 2.5, 5, 5); mg.strokeRect(x - 2.5, z - 2.5, 5, 5); }
  mg.restore();
};
// test hooks (harmless in play)
window.__oj7 = { W7, WPN7, WPN7_ORDER, giveW7, cycleW7, w7, ammoOf7, IN7, ROOMS7, enterRoom7, exitRoom7, buildRoom7, KEV7, freezePed7, interact: () => { if (curAct) curAct.go(); return curAct && curAct.label; }, get act() { return curAct && curAct.label; } };
