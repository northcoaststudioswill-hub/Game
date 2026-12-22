// ===== cast25.js (pass 27, round 21): Cousin Dan, in the Lantern Dome =====
// Will asked for her: orange sweater, looks like a dopey kid, is a forty-year-old woman, can't stand the family.
// Round 21b (Will, Dec 16): she wanders all over town and hates on Mama; no ties to Will, Erin or Louie.
// Her sign and the rest of her things live at her own house in the Lantern Dome. The joke is on Dan. =====
const D25 = { err: 0, firstErr: '', built: 0, talks: 0, pos: null, met: false };
function err25(e) { D25.err++; if (!D25.firstErr) D25.firstErr = String(e && e.stack || e).slice(0, 300); }
CAST.dan = { name: 'COUSIN DAN', col: '#f07a18', look: { top: 0xf07a18, vest: 0xe86f10, bot: 0x3d5f8e, hc: 0xa8602a, hair: 'short', shoe: 0xf2efe8, s: 0.86, dan25: 1 } };
const DAN25 = {
  idle: [
    'Mama called. I let it ring. On purpose. Twice.',
    "Don't tell Mama you saw me. If she asks, I moved. Far.",
    'Mama signs her texts "Love, Mama." I know it is you, Mama. It says Mama at the top.',
    "I'm forty. FORTY. Mama still asks if I packed a jacket.",
    "Everybody in this dome owes me an apology. Mama's is the longest.",
    'Mama put me on the prayer list. For "attitude."',
  ],
  mama: [
    "Mama says family is everything. Mama also says Applebee's is fancy.",
    "Mama keeps a picture of me on the fridge from when I was nine. I'm holding a fish. I have not held a fish since. On purpose.",
    "Mama asked if I'm coming to Thanksgiving. I said I'd think about it. I've been thinking about it for six years.",
    "Mama knit me this sweater. I wear it every day so she knows I'm still mad.",
    "Mama tells people I'm 'finding myself.' I found myself. I'm right here. Being mad.",
    'Mama called the radio station to say hi to me. On air. I changed stations. She called that one too.',
    'Mama tells everyone I was a beautiful baby. WAS. She says was.',
    "Mama still cuts my sandwiches into triangles. I'm forty. I eat them. That's not the point.",
    "Mama thinks the Dome is a weather thing. I've explained it four times. She nods. She does not get it.",
    'Mama left a casserole on my step. I threw it out. After I ate it. It was bad. It was really good.',
    "Mama has a group chat with half the town. I'm in it. I muted it. I read every message.",
    "Mama says I have my father's temper. I say I have HER temper. She says that's not funny. It's a little funny.",
  ],
  town: [
    "Mayor Glenn's been temporary longer than I've been alive. And I'm forty.",
    "Pappy says this town was three tents and a dream. It's still three tents. The dream moved out.",
    "Officer Todd stopped me for jaywalking. On a sidewalk. He's still looking it up.",
    'Brick charged me half up front for saying hi.',
    "Vern gave me two stars. I gave him one. To his face. He said that's generous.",
    'Marcus called me bro. I am a forty-year-old woman, Marcus.',
    'June wrote me up at the block party. For standing. Near the soup.',
    "Mort says it's his minute. It's been his minute since I was twelve.",
    'Channel Six interviewed me once. Nigel learned nothing. First thing we ever had in common.',
  ],
  honk: ["Honk at me again. I'll tell Mama it was you."],
};
IDLE_LINES.dan = DAN25.idle;
if (typeof HONK_LINES !== 'undefined') HONK_LINES.dan = DAN25.honk[0];
// the look: bowl cut and cowlick, big ears, freckles, a gap-toothed grin, a hand-knit sweater with a D on it,
// cuffed jeans and untied white sneakers. From across the street you'd guess twelve.
function danRig25(r, look) {
  if (!r || r.kind !== 'human' || !r.head || !r.torso) return;
  const hc = look.hc, skin = look.skin || 0xf0c8a4, sw = look.top, dk = tone23(sw, 0.74), lt = lift23(sw, 0.25);
  const hd = P23();
  hd.ball(0.62, 0.17, 0.3, hc, 0, 0.9, 0.4);                                   // straight bowl fringe across the brow
  for (const x of [-1, 1]) hd.ball(0.1, 0.24, 0.4, hc, x * 0.6, 0.76, 0.1);  // bowl sides down over the ears' tops
  hd.ball(0.06, 0.2, 0.06, hc, 0.08, 1.22, -0.06); hd.ball(0.05, 0.16, 0.05, hc, 0.16, 1.24, -0.02); // the cowlick
  for (const x of [-1, 1]) { hd.ball(0.1, 0.19, 0.14, skin, x * 0.71, 0.5, 0.04, true); hd.ball(0.045, 0.1, 0.06, tone23(skin, 0.8), x * 0.78, 0.5, 0.08, true); } // ears that stick out
  const fr = tone23(skin, 0.72);
  [[-0.3, 0.47], [-0.36, 0.43], [-0.25, 0.42], [-0.33, 0.5], [0.3, 0.47], [0.36, 0.43], [0.25, 0.42], [0.33, 0.5], [-0.06, 0.52], [0.06, 0.52]].forEach(([x, y]) => hd.ball(0.018, 0.018, 0.01, fr, x, y, 0.535 - Math.abs(x) * 0.08, true)); // freckles
  hd.ball(0.22, 0.085, 0.07, 0x8a2a30, 0, 0.29, 0.54);                         // a wide, dopey grin
  hd.box(0.2, 0.06, 0.03, 0xfaf6ea, 0, 0.32, 0.58); hd.box(0.035, 0.065, 0.034, 0x3a1418, 0, 0.32, 0.585); // front teeth with the gap
  merge23(r.head, hd);
  const ts = P23();
  ts.add(new THREE.TorusGeometry(0.47, 0.05, 6, 20), dk, [0, 0.06, 0], [1, 0.66, 1], [Math.PI / 2, 0, 0]);  // ribbed hem
  ts.add(new THREE.TorusGeometry(0.2, 0.045, 6, 16), dk, [0, 0.88, 0.02], [1, 0.8, 1], [Math.PI / 2, 0, 0]); // crew neck
  for (const x of [-0.17, 0, 0.17]) { if (x === 0) continue; for (let i = 0; i < 6; i++) ts.ball(0.035, 0.05, 0.02, lt, x, 0.18 + i * 0.1, 0.345, true); } // cable knit down the front
  ts.box(0.24, 0.26, 0.02, 0xf4e6c8, 0, 0.56, 0.352); ts.box(0.05, 0.2, 0.025, 0x8a3a10, -0.06, 0.56, 0.36); // Mama's hand-knit D
  ts.add(new THREE.TorusGeometry(0.075, 0.025, 4, 10, Math.PI), 0x8a3a10, [-0.04, 0.56, 0.36], [1, 1.3, 1], [0, 0, -Math.PI / 2]);
  ts.box(0.1, 0.03, 0.02, dk, 0.2, 0.3, 0.35, 0, 0, 0.6); ts.box(0.06, 0.03, 0.02, dk, 0.24, 0.27, 0.35, 0, 0, -0.4); // a darned patch
  merge23(r.torso, ts);
  for (const arm of [r.armL, r.armR]) { if (!arm) continue; const as = P23(); as.add(new THREE.TorusGeometry(0.15, 0.045, 5, 12), dk, [0, -0.5, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); as.ball(0.17, 0.1, 0.17, sw, 0, -0.44, 0); merge23(arm, as); } // baggy sleeves, rolled cuffs
  for (const leg of [r.legL, r.legR]) { if (!leg) continue; const ls = P23();
    ls.add(new THREE.TorusGeometry(0.19, 0.05, 5, 12), lift23(look.bot, 0.3), [0, -0.72, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); // cuffed jeans
    ls.box(0.03, 0.18, 0.02, 0xf2efe8, 0.06, -1.06, 0.33, 0.9, 0, 0.3); ls.box(0.03, 0.16, 0.02, 0xf2efe8, -0.05, -1.07, 0.32, 0.9, 0, -0.5); // untied laces
    merge23(leg, ls); }
}
{ const _mr25 = makeRig; makeRig = function (look) { const r = _mr25.apply(this, arguments); try { if (look && look.dan25) danRig25(r, look); } catch (e) { err25(e); } return r; }; }
// she starts near her house; the house gets dressed and the roaming starts once the town is built
function buildDan25() {
  const p = c5Free([206, 38], 3); D25.pos = p;
  placeNPC('dan', p[0], p[1], Math.PI * 0.85); D25.built++;
}
// her house: the nearest house in the Lantern Dome to where she starts, not the one at Will & Erin's.
// In the front yard, beside the path: the NO FAMILY sign, her lawn chair, a cooler, and a barn mailbox by the curb.
function danHouse25() {
  if (D25.house || typeof doorList24 !== 'function') return; D25.house = 'none';
  let best = null, bd = 1e9; const V = new THREE.Vector3();
  for (const g of doorList24()) { const d = g.userData.door24; if (!d || !d.house) continue; g.updateMatrixWorld(true); V.set(d.dx, 0, d.fz).applyMatrix4(g.matrixWorld);
    if (!inLanternDome(V.x, V.z) || Math.hypot(V.x - 112, V.z - 20) < 30) continue; const dd = Math.hypot(V.x - 206, V.z - 38); if (dd < bd) { bd = dd; best = g; } }
  if (!best) return;
  const d = best.userData.door24, e = best.matrixWorld.elements, door = new THREE.Vector3(d.dx, 0, d.fz).applyMatrix4(best.matrixWorld);
  let nx = e[8], nz = e[10]; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl; const sx = nz, sz = -nx; // out of the door, and to its side
  const yaw = Math.atan2(nx, nz), gy = typeof gH21 === 'function' ? (x, z) => gH21(x, z) : () => 0;
  const at = (o, s) => [door.x + nx * o + sx * s, door.z + nz * o + sz * s];
  const yard = (o, s, fn, w, dpt) => { for (const side of [1, -1]) { const [x, z] = at(o, s * side); if (blockedAt(x, z, 0.6) || doorBlocked24(x - w, x + w, z - dpt, z + dpt)) continue; const g = new THREE.Group(); g.position.set(x, gy(x, z), z); g.rotation.y = yaw; world.add(g); fn(g); addOutlines(g, true); COLL.push({ x0: x - w * 0.6, x1: x + w * 0.6, z0: z - dpt * 0.6, z1: z + dpt * 0.6 }); return [x, z]; } return null; };
  const sign = yard(3.2, 3.0, g => {
    const L = P23(), al = 0xc8ccd0, web = [0x2a8a5a, 0xf0e8d0];
    L.cyl(0.05, 2.0, 0x8a6a40, -0.9, 1.0, 0, 0, 0, 0.04);
    for (const x of [0.2, 1.04]) { L.cyl(0.03, 0.9, al, x, 0.45, 0.25, 0.25, 0, 0, true); L.cyl(0.03, 0.9, al, x, 0.45, -0.25, -0.25, 0, 0, true); L.cyl(0.03, 0.8, al, x, 0.95, -0.5, -0.3, 0, 0, true); }
    for (let i = 0; i < 5; i++) L.box(0.84, 0.03, 0.1, web[i % 2], 0.62, 0.6, 0.2 - i * 0.1);
    for (let i = 0; i < 5; i++) L.box(0.84, 0.1, 0.03, web[i % 2], 0.62, 0.75 + i * 0.12, -0.47 + i * 0.03, -0.25, 0, 0);
    L.box(0.8, 0.5, 0.5, 0xd84030, 1.8, 0.25, 0.3); L.box(0.84, 0.08, 0.54, 0xf4f0e8, 1.8, 0.54, 0.3);
    merge23(g, L);
    const sg = signMesh(["DAN'S HOUSE", 'NO FAMILY', '(ESPECIALLY MAMA)'], 1.5, 0.9, { bg: '#f4e6c8', fg: '#8a3a10' }); sg.position.set(-0.9, 1.75, 0.06); sg.rotation.z = 0.05; g.add(sg);
    const sb = sg.clone(); sb.rotation.y = Math.PI; sb.position.z = -0.06; g.add(sb);
  }, 1.6, 0.8);
  const mail = yard(6.6, 1.9, g => {
    const L = P23(); L.cyl(0.06, 1.1, 0x6a4a2a, 0, 0.55, 0);
    L.box(0.42, 0.34, 0.6, 0xf07a18, 0, 1.25, 0); L.add(new THREE.CylinderGeometry(0.21, 0.21, 0.6, 10, 1, false, 0, Math.PI), 0xf07a18, [0, 1.42, 0], [1, 1, 1], [Math.PI / 2, 0, Math.PI / 2]);
    L.box(0.44, 0.04, 0.04, 0xf4f0e8, 0, 1.25, 0.31); L.box(0.03, 0.3, 0.3, 0xf4f0e8, 0, 1.25, 0.31, 0, 0, 0);
    L.box(0.03, 0.26, 0.05, 0xd02020, 0.24, 1.5, -0.1); L.box(0.03, 0.08, 0.16, 0xd02020, 0.24, 1.6, -0.03); // the flag, up
    merge23(g, L);
    const t = signMesh(['DAN'], 0.4, 0.16, { bg: '#f07a18', fg: '#fff', border: false }); t.position.set(0.215, 1.25, 0); t.rotation.y = Math.PI / 2; g.add(t);
  }, 0.4, 0.4);
  D25.house = [door.x, door.z]; D25.mail = mail; D25.sign = sign;
  D25.haunts.unshift(at(4.2, sign ? -2.2 : 2.2)); // home is one of her haunts
}
// her haunts: next to the regulars all over both domes (never at Will & Erin's), and out by her own house
const SKIP25 = { dan: 1, will: 1, erin: 1, louie: 1, bibi: 1, bobby: 1, byron: 1, hal: 1, nigel: 1, diane: 1, merv: 1, beef: 1, cache: 1, bottie: 1 };
D25.haunts = []; D25.roamT = 6; D25.hops = 0; D25.at = -1;
function danHaunts25() {
  const out = [];
  for (const id in NPCS) { if (SKIP25[id]) continue; const n = NPCS[id], h = n.home8 || [n.x, n.z]; if (Math.hypot(h[0] - 112, h[1] - 20) < 25) continue;
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.4, pt = [h[0] + Math.cos(a) * 5, h[1] + Math.sin(a) * 5];
      if (inLake(pt[0], pt[1]) || blockedAt(pt[0], pt[1], 1.2) || doorBlocked24(pt[0] - 1, pt[0] + 1, pt[1] - 1, pt[1] + 1)) continue; out.push(pt); break; } }
  return out;
}
function danRoam25(dt) {
  const n = NPCS.dan; if (!n || mode !== 'play' || MS || (typeof IN7 !== 'undefined' && IN7.room)) return;
  if (!D25.house) { danHouse25(); D25.haunts = D25.haunts.concat(danHaunts25()); }
  if ((D25.roamT -= dt) > 0 || D25.haunts.length < 2) return;
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, far = (x, z) => Math.hypot(px - x, pz - z) > 55;
  if (!far(n.x, n.z)) { D25.roamT = 4; return; } // she only moves on while you're not looking
  const opts = D25.haunts.map((h, i) => i).filter(i => i !== D25.at && far(D25.haunts[i][0], D25.haunts[i][1]));
  if (!opts.length) { D25.roamT = 4; return; }
  const i = pick(opts), h = D25.haunts[i]; D25.at = i; D25.hops++;
  n.x = h[0]; n.z = h[1]; n.home8 = [h[0], h[1]]; n.yaw = Math.random() * 6.283; if (n.w8) n.w8.go = false;
  n.rig.root.position.set(h[0], 0, h[1]); n.rig.root.rotation.y = n.yaw;
  D25.roamT = rand(35, 70);
}
{ const _cl25 = castLife8; castLife8 = function (dt) { _cl25(dt); try { danRoam25(dt); } catch (e) { err25(e); } }; }
{ const _bc25 = buildCast5; buildCast5 = function () { _bc25(); try { buildDan25(); } catch (e) { err25(e); } }; }
// talking to her: Mama, Mama, and now and then whoever is nearby
function danTalk25() {
  D25.talks++; const R = DAN25, lines = [];
  if (!D25.met) { D25.met = true; lines.push(['you', '(Orange sweater with a big D on it. Bowl cut. Freckles. A grin with a gap in it. You would guess twelve. Cousin Dan is forty. Do not guess out loud.)']); }
  if (Math.random() < 0.35) lines.push(['dan', pick(R.town)]);
  const m1 = pick(R.mama); let m2 = pick(R.mama); for (let i = 0; i < 4 && m2 === m1; i++) m2 = pick(R.mama);
  lines.push(['dan', m1], ['dan', m2]);
  lines.push(['dan', pick(["You didn't hear it from me. You heard it from me.", 'Write that down. Tell Mama. No, don\'t tell Mama.', 'Anyway. I have to go be somewhere Mama isn\'t.'])]);
  try { rigAct(NPCS.dan.rig, 'talk', 2); } catch (e) { }
  D25.last = lines; talk(lines);
}
function danMail25() {
  D25.last = [['you', '(A mailbox shaped like a little barn, painted orange. DAN on the side. The flag is up. Inside: six letters from Mama, every one stamped RETURN TO SENDER in Dan\'s handwriting.)'],
    ['you', pick(['(Someone has also written "NOT HOME" on the flag.)', '(The newest letter just says "CALL YOUR MOTHER" on the envelope. It came back too.)'])]];
  talk(D25.last);
}
{ const _ia25 = interactables; interactables = function () {
  const L = _ia25(); try { if (!NPCS.dan || MS || !NPCS.dan.rig.root.visible) return L;
    L.push({ x: NPCS.dan.x, z: NPCS.dan.z, r: 5, label: 'COUSIN DAN: HEAR ABOUT MAMA', npc: NPCS.dan, go: danTalk25 });
    if (P.onFoot && D25.mail) L.push({ x: D25.mail[0], z: D25.mail[1], r: 2.4, label: "LOOK: DAN'S MAILBOX", go: danMail25 });
  } catch (e) { err25(e); } return L; }; }
// settings: camera look direction
{ const _ss25 = showSettings; showSettings = function () { const r = _ss25.apply(this, arguments);
  try { const pb = $('pB'); if (pb && pb.parentElement) { const row = document.createElement('div'); row.className = 'row'; row.innerHTML = 'Camera look<button class="btn" id="sInv25">' + (settings.invCam ? 'INVERTED' : 'NORMAL') + '</button>'; pb.parentElement.insertBefore(row, pb);
    $('sInv25').onclick = () => { settings.invCam = !settings.invCam; saveSettings(); showSettings(); }; } } catch (e) { err25(e); }
  return r; }; }
window.__oj25 = { D25, danTalk25, danMail25, DAN25, lookSign25, danRoam25: (dt) => danRoam25(dt) };
