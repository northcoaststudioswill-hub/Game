// GOT NEXT — THE AVENUE (0.25): a second street, off the back lot. A rooftop court (the same runs as The Cages, played up on a
// roof with the city all round), a corner store with three deals a day, a barbershop (hair, and the mirror for your face) and the
// WALL OF FAME (you, your homies, your friends and the ladder, painted on the wall at the end of the street).
'use strict';
const AVE = { roof: [0, -10.2], store: [-6.4, -1.5], barber: [6.4, -1.5], fame: [2.6, 10.4], back: [-3.4, 10.8] };
const AVE_GATE = [11.4, 17.4];
const AVE_CHAIR = [7.1, 2.0];      // the barber's chair on the east sidewalk, facing the street      // on The Block: the alley out of the back lot
function buildAve() {
  if (S && !S.aveSeen) { S.aveSeen = 1; save(); }
  if (typeof ROOMS !== 'undefined' && !ROOMS.ave) { ROOMS.ave = ROOMS.hub; ostRoom('ave'); }
  scene.background = new THREE.Color(0x17131e); scene.fog = new THREE.Fog(0x17131e, 30, 130);
  baseLights(scene, 0xffd9c0, 0x2e2a36, 0xffc6a0, 1.3);
  for (const [x, z, c] of [[-6, -1.5, 0x3dffa0], [6, -1.5, 0xff2d78], [0, -9, 0xf2c14e], [0, 9, 0x7de3ff]]) { const l = new THREE.PointLight(c, 12, 13, 1.5); l.position.set(x, 3.4, z); scene.add(l); }
  // the street: asphalt with a centre line, two sidewalks with curbs
  const road = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#26262c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${RNG() < 0.5 ? '0,0,0' : '255,255,255'},${rnd(0.02, 0.06)})`; x.fillRect(rnd(0, w), rnd(0, h), rnd(2, 12), rnd(2, 4)); } x.fillStyle = '#d8b84a'; for (let y = 0; y < h; y += 64) x.fillRect(w / 2 - 3, y + 8, 6, 36); });
  const rd = new THREE.Mesh(new THREE.PlaneGeometry(10, 26), new THREE.MeshToonMaterial({ map: road, gradientMap: ramp() })); rd.rotation.x = -Math.PI / 2; scene.add(rd);
  for (const sx of [-1, 1]) { M(box(3.4, 0.16, 26), toon('#4a4a52'), sx * 6.7, 0.08, 0, scene); M(box(0.16, 0.2, 26), toon('#6a6a72'), sx * 5.05, 0.1, 0, scene); }
  const g2 = M(new THREE.PlaneGeometry(300, 300), toon('#141418'), 0, -0.05, 0, scene); g2.rotation.x = -Math.PI / 2;
  skyline(scene, 44, 56, ['#ff2d78', '#f2c14e', '#7de3ff', '#ffe9a8']);
  // the four places
  building(-14.2, -1.5, 12, 8, 7, '#6a4a3a', 'CORNER STORE', '#3dffa0', 'e'); spot(AVE.store[0], AVE.store[1], 2.0, 'CORNER STORE (daily deals)', uiStore);
  M(box(0.1, 1.6, 3.2), flat(0x3dffa0), -8.1, 1.3, -1.5, scene);      /* the lit shop window */
  building(14.2, -1.5, 12, 8, 8, '#454a5e', 'BARBERSHOP', '#ff2d78', 'w'); spot(AVE.barber[0], AVE.barber[1], 2.0, 'BARBERSHOP (hair & face)', uiBarber);
  { const pole = canvasTex(64, 256, (x, w, h) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.lineWidth = 16; for (let i = -4; i < 12; i++) { x.strokeStyle = i % 2 ? '#d6302f' : '#2f4fd6'; x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32 + 48); x.stroke(); } });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 12), new THREE.MeshBasicMaterial({ map: pole })); p.position.set(7.9, 2.2, -4.4); scene.add(p); W.pole = p; }
  building(0, -17.4, 18, 8, 13, '#3e3a48', 'ROOFTOP COURT ↑', '#f2c14e', 's'); spot(AVE.roof[0], AVE.roof[1], 2.2, 'ROOFTOP COURT (stairs up)', uiRoof);
  M(box(2.2, 2.8, 0.2), toon('#16181c'), 0, 1.4, -13.3, scene); glow(0, 2.2, -13.0, 0xf2c14e, 2.6, null, 0.45);      /* the stairwell door */
  // the WALL OF FAME closes the south end
  const fame = fameList().slice(0, 8), tex = canvasTex(1024, 360, (x, w, h) => {
    x.fillStyle = '#1b1820'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2c14e'; x.font = '900 64px Archivo, Impact, sans-serif'; x.textAlign = 'center'; x.fillText('WALL OF FAME', w / 2, 76);
    x.font = '800 30px Archivo, sans-serif'; fame.forEach((f, i) => { const cx = (i % 4 + 0.5) * w / 4, cy = 150 + Math.floor(i / 4) * 110; x.fillStyle = f.me ? '#ff2d78' : f.kind === 'ladder' ? '#7de3ff' : '#ece9e2'; x.fillText(f.n.slice(0, 12), cx, cy); x.fillStyle = '#8d8d99'; x.font = '700 22px Archivo, sans-serif'; x.fillText(f.ovr + ' OVR · ' + f.tag, cx, cy + 34); x.font = '800 30px Archivo, sans-serif'; });
  });
  { const wl = M(box(16, 5.2, 0.6), toon('#2a2630'), 0, 2.6, 13.4, scene); ink(wl, 1.01); const m = new THREE.Mesh(new THREE.PlaneGeometry(15, 5.2), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(0, 2.6, 13.08); m.rotation.y = Math.PI; scene.add(m); solid(-8, 8, 13, 13.8); }
  spot(AVE.fame[0], AVE.fame[1], 2.0, 'WALL OF FAME', uiFame);
  spot(AVE.back[0], AVE.back[1], 1.8, 'BACK TO THE BLOCK', () => enterWorld('hub', AVE_GATE[0], AVE_GATE[1] - 1.4, Math.PI));
  // filler buildings down both sides, lamps, a car, the people who work here
  for (const [x, z, h, c] of [[-14.2, -10.5, 11, '#4a3c3a'], [-14.2, 8, 9, '#3c4450'], [14.2, -10.5, 10, '#504048'], [14.2, 8, 12, '#3a4038']]) { ink(M(box(12, h, 8), brickMat(c, 12, h), x, h / 2, z, scene), 1.015); solid(x - 6.4, x + 6.4, z - 4.4, z + 4.4); }
  for (const z of [-8, 0, 8]) { lamp(-5.4, z, 0xffe9a8); lamp(5.4, z, 0xffe9a8); }
  { const car = grp(scene, -3, 0, 4.5); ink(M(box(1.8, 0.7, 4.0), toon('#7a1f2a'), 0, 0.55, 0, car), 1.04); ink(M(box(1.6, 0.55, 2.0), toon('#2a1418'), 0, 1.15, -0.2, car), 1.04); for (const [wx, wz] of [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]]) M(cyl(0.33, 0.33, 0.25, 10), toon('#111'), wx, 0.33, wz, car).rotation.z = Math.PI / 2; solid(-4.1, -1.9, 2.3, 6.7); }
  // the barber's chair, out on the sidewalk by the shop (it spins)
  { const ch = grp(scene, AVE_CHAIR[0], 0, AVE_CHAIR[1]); ch.rotation.y = -Math.PI / 2; const chrome = toon('#c8cdd6'), red = toon('#8e1c28');
    M(cyl(0.32, 0.38, 0.08, 14), chrome, 0, 0.04, 0, ch); M(cyl(0.07, 0.07, 0.42, 8), chrome, 0, 0.26, 0, ch);
    const top = grp(ch, 0, 0, 0); ink(M(box(0.56, 0.12, 0.52), red, 0, 0.53, 0, top), 1.05); ink(M(box(0.56, 0.72, 0.1), red, 0, 0.95, -0.27, top), 1.05);
    for (const sx of [-1, 1]) M(box(0.07, 0.05, 0.46), chrome, sx * 0.31, 0.72, 0, top); M(box(0.4, 0.04, 0.16), chrome, 0, 0.18, 0.38, top);
    W.chair = top; solid(AVE_CHAIR[0] - 0.4, AVE_CHAIR[0] + 0.4, AVE_CHAIR[1] - 0.4, AVE_CHAIR[1] + 0.4); }
  spot(AVE_CHAIR[0] - 1.1, AVE_CHAIR[1], 1.3, 'BARBER CHAIR (fresh cut)', () => uiBarber({ chair: true }));
  const razor = addNpc(blockBuild('RAZOR', 'general', { top: 't_tee', head: 'hd_none', hair: 'h_flat' }, 66), 7.3, -3.2, -Math.PI / 2, 'idle', { still: true });
  const dot = addNpc(blockBuild('DOT', 'sniper', { top: 't_hoodie', head: 'hd_cap' }, 60), -7.3, 0.6, Math.PI / 2, 'idle', { still: true });
  W.razor = razor; if (razor) { razor.home = [razor.x, razor.z, razor.face]; }
  for (const [n, l] of [[razor, ['Sit down, I can fix that.', 'Fresh cut, fresh game.', 'Your hairline called. It wants a lawyer.']], [dot, ['Three deals a day. Tomorrow they change.', 'Everything is cheaper here than at The Plug. Do not tell them.', 'No, the gum is not for sale.']]]) if (n) n.lines = l;
  W.bounds = [-7.5, 7.5, -12.6, 12.4]; W.camBox = [-8.0, 8.0, -13.2, 13.0];      /* the sidewalks too (the barber's chair is on one) */
}
// everyone worth a spot on the wall: you, your homies, friends (web build), and the ladder's kings; best first
function fameList() {
  const L = [{ n: S.name, ovr: ovrOf(S.attrs), tag: 'YOU', me: true, kind: 'me' }];
  for (const h of (S.homies || [])) if (h && h.attrs) L.push({ n: h.name, ovr: ovrOf(h.attrs), tag: h.net ? 'MET ONLINE' : 'HOMIE', kind: 'homie' });
  if (typeof FR !== 'undefined' && FB.on) for (const uid in FR.friends) { const f = FR.friends[uid], nm = frName((FR.prof[uid] || {}).n || f.n); if (!L.some(x => x.n === nm)) L.push({ n: nm, ovr: 0, tag: 'FRIEND', kind: 'friend' }); }
  (typeof LADDER !== 'undefined' ? LADDER : []).forEach((l, i) => L.push({ n: l.name, ovr: l.ovr, tag: i < (S.ladder | 0) ? 'BEATEN' : 'LADDER #' + (i + 1), kind: 'ladder' }));
  return L.sort((a, b) => b.ovr - a.ovr);
}
function uiFame() {
  openPanel(() => {
    const L = S.life || {}, list = fameList();
    let h = `<div class="ph"><h2>WALL OF FAME</h2>${Btn('✕', uiClose, 'alt sm')}</div><div class="pb">`;
    h += `<div class="card sel"><h3>${esc(S.name)} · ${ovrOf(S.attrs)} OVR · ${RANKS[rankOf(S.rep)].n}</h3><p>${L.games | 0} games · ${L.wins | 0} wins · ${L.pts | 0} points · best game ${L.bestPts | 0} points · ${L.shutouts | 0} shutouts</p></div>`;
    h += `<div class="cat">ON THE WALL</div>` + list.map((f, i) => `<div class="card${f.me ? ' sel' : ''}"><div class="row"><div class="g"><h3>${i + 1}. ${esc(f.n)}</h3><p class="mu">${f.ovr ? f.ovr + ' OVR · ' : ''}${esc(f.tag)}</p></div></div></div>`).join('');
    return h + `<p class="mu" style="margin-top:8px">The wall is repainted every time you come back to the Avenue.</p></div>`;
  }, 'side');
}
// ---------- the corner store: three deals a day, the same for everyone, 35% under The Plug ----------
function storeDeals() {
  const rk = rankOf(S.rep); let h = 2166136261; for (const c of String(dayKey()) + '|' + rk) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rnd2 = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const pool = DRIP.filter(d => d.src === 'shop' && d.cost >= 200 && d.kind !== 'none' && d.rank <= rk), out = [];      /* deals you can buy: the same for everyone at your rank today */
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rnd2() * pool.length), 1)[0]);
  return out;
}
function uiStore() {
  openPanel(() => {
    const r = rankOf(S.rep); let h = `<div class="ph"><h2>CORNER STORE</h2>${vcLine()}${Btn('✕', uiClose, 'alt sm')}</div><div class="pb"><p class="mu">Three deals, 35% under The Plug. New ones tomorrow.</p><div class="grid">`;
    for (const d of storeDeals()) {
      const own = S.owned.includes(d.id), price = Math.round(shopPrice(d.cost) * 0.65), lock = d.rank > r;
      const act = own ? (S.worn[d.slot] === d.id ? `<span class="mu">WEARING</span>` : Btn('WEAR', () => { S.worn[d.slot] = d.id; save(); worldPlayerRig(); rerender(); }, 'sm alt'))
        : lock ? `<span class="mu">${RANKS[d.rank].n} RANK</span>` : Btn('BUY · ' + price + ' HC', () => { S.vc -= price; S.owned.push(d.id); S.worn[d.slot] = d.id; sfx('buy'); toast('DEAL: ' + d.n, price + ' HC at the corner store'); save(); worldPlayerRig(); checkAch(); rerender(); }, 'sm', S.vc < price);
      h += `<div class="card"><h3>${esc(d.n)}</h3><p class="mu">${esc((SLOTS.find(s => s[0] === d.slot) || ['', d.slot])[1])} · <s>${shopPrice(d.cost)}</s> <b class="ye">${price} HC</b></p><div style="margin-top:6px">${act}</div></div>`;
    }
    return h + `</div></div>`;
  }, 'side');
}
function uiBarber(o) {
  if (W && W.cut) return;      /* mid-cut: one thing at a time */
  const was = { hair: S.worn.hair, face: JSON.stringify(faceOf(S.build)) };
  uiShop(false, 'hair', { title: o && o.chair ? 'THE CHAIR · RAZOR' : 'BARBERSHOP', only: ['hair'], mirror: true });
  if (UI.cur) UI.cur.onClose = () => { if (S.worn.hair !== was.hair || JSON.stringify(faceOf(S.build)) !== was.face) setTimeout(() => barberCut(was), 0); };      /* something changed: sit down, he cuts */
}
// the cut: you sit, the cape goes on, Razor works the clippers behind you, the chair spins, and you come round with the new look
function barberCut(was) {
  if (W && W.cut) return;      /* already in the chair */
  if (!W || W.kind !== 'ave' || !W.chair) { worldPlayerRig(); return; }
  const me = W.me, old = Object.assign({}, myBuild(), { worn: Object.assign({}, S.worn, { hair: was.hair }), build: Object.assign({}, S.build, { face: JSON.parse(was.face) }) });
  if (me.rig) scene.remove(me.rig.root); me.rig = makeRig(old); scene.add(me.rig.root);      /* the old look in the chair; the new one comes round */
  const cape = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.78, 18, 1, true), new THREE.MeshToonMaterial({ color: 0xf4f1ea, side: THREE.DoubleSide, gradientMap: ramp() })); cape.position.set(AVE_CHAIR[0], 0.92, AVE_CHAIR[1]); scene.add(cape);
  W.cut = { t: 0, cape, yaw0: -Math.PI / 2, swapped: false, tick: 0 }; me.emote = null; me.sit = null; me.vx = me.vz = 0; W.auto = null;
  const R = W.razor; if (R) { R.x = AVE_CHAIR[0] + 0.62; R.z = AVE_CHAIR[1] + 0.12; R.face = -Math.PI / 2 - 0.4; R.anim = 'clip'; }
  document.body.classList.add('fitcheck'); sfx('ui');      /* no HUD for the scene (the fit check's rule) */
}
function cutStep(dt) {
  const C = W.cut; if (!C) return; C.t += dt; const me = W.me, t = C.t;
  me.x = AVE_CHAIR[0]; me.z = AVE_CHAIR[1];
  if (t < 2.2) { C.tick -= dt; if (C.tick <= 0) { C.tick = 0.22; sfx('ui'); } }      /* the clippers */
  const sp = t < 2.2 ? 0 : Math.min(1, (t - 2.2) / 0.9), e = sp * sp * (3 - 2 * sp); C.yaw = C.yaw0 + e * Math.PI * 2; me.face = C.yaw; if (W.chair) W.chair.rotation.y = e * Math.PI * 2;
  if (!C.swapped && t > 2.62) { C.swapped = true; worldPlayerRig(); }      /* facing away: the new look */
  if (t > 3.7) {
    scene.remove(C.cape); W.cut = null; document.body.classList.remove('fitcheck'); if (W.chair) W.chair.rotation.y = 0;
    me.x = AVE_CHAIR[0] - 1.2; me.face = -Math.PI / 2; W.yaw = me.face; W.camInit = false;
    const R = W.razor; if (R && R.home) { R.x = R.home[0]; R.z = R.home[1]; R.face = R.home[2]; R.anim = 'idle'; }
    sfx('unlock'); toast('FRESH CUT', 'Razor approves. The Block will notice.', 'ach');
  }
}
// the rooftop: the same runs as The Cages, on a roof
function uiRoof() {
  openPanel(() => `<div class="ph"><h2>ROOFTOP COURT</h2>${Btn('✕', uiClose, 'alt sm')}</div><div class="pb"><p class="mu">The same runs as The Cages, five floors up. The city is watching.</p>`
    + MODES.map(m => `<div class="card"><div class="row" style="flex-wrap:wrap"><div class="g"><h3>${m.n}</h3><p class="mu">${esc(m.d)}</p></div>${Btn('CALL NEXT', () => { uiClose(); uiMode(m, { roof: true }); })}</div></div>`).join('') + `</div>`, 'side');
}
