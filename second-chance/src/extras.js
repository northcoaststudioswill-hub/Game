'use strict';
/* SECOND CHANCE - extras: things to do in every night's places that are not the night's story.
   MATCHBOOKS: two dozen, one from each place that matters, each with a line of the city printed inside. Found where
   they were dropped; kept in the notebook's CASES page; five scrip each, and Ida Krupa pays for a full set.
   KESTREL RUSH JOBS: a callbox on the street; Nell gives Dez three drops and a clock; a beacon over each drop; paid by
   how fast. The best time is kept.
   AMBUSHES: once a night, somebody waiting for Dez where the street is wide, once the night's own story has moved on
   far enough that it won't trip over them.
   Built with each area (W.loadArea calls SC.extras). Flags in the night's own save: mb_ matchbooks, rj_ rush jobs (the
   best time), am_ ambushes. They carry from Friday into the weekend with the case's. */
(function () {
  const W = SC.world, G = SC.gfx, U = SC.ui, pl = SC.player, v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const ST = () => SC.story, F = () => (ST() && ST().flags ? ST().flags() : {}), save = () => { if (ST() && ST().saveNow) ST().saveNow(); };
  const night = () => (ST() && ST().night ? ST().night() : 'fri');
  const pro = () => !!(SC.prologue && SC.prologue.on);
  const has = k => !!F()[k], set = (k, v) => { F()[k] = v === undefined ? 1 : v; save(); };
  const busy = () => !pl.control || U.blocking() || (SC.combat && SC.combat.active) || SC.state !== 'play' || pro() || (ST() && (ST().scene || ST().enc));

  /* ---------- matchbooks ---------- */
  const MATCH = SC.MATCHBOOKS = [
    { id: 'lethe', area: 'block', x: -14.6, y: 0, z: 16.2, title: 'THE LETHE', text: 'Ferry Street. Open till the last one leaves. Nobody ever leaves.' },
    { id: 'okafor', area: 'block', x: -30.4, y: 0, z: 12.2, title: 'R. OKAFOR, ALTERATIONS', text: 'We take in. We let out. We never ask why.' },
    { id: 'bait', area: 'block', x: 44.2, y: 0, z: 8.4, title: 'SAL\'S BAIT', text: 'Worms, bait, the odd herring. Credit to nobody, ever, especially you.' },
    { id: 'kestrel', area: 'block', x: 1.6, y: 0, z: 26.0, title: 'KESTREL COURIERS', text: 'Anything, anywhere, by midnight. Ask for Nell. Don\'t ask Nell anything else.' },
    { id: 'palace', area: 'block', x: 14.0, y: 0, z: 12.4, title: 'THE PALACE CAFE', text: 'Coffee 5c. Pie 10c. Advice free, and worth it.' },
    { id: 'barrier', area: 'block', x: -34.6, y: 0, z: 12.2, title: 'CITY ROADS DEPT.', text: 'ROAD CLOSED. Inquiries to the hill. (There is no hill.)' },
    { id: 'stall', area: 'canal', x: -12.6, y: 0, z: 8.2, title: 'NELL\'S COFFEE', text: 'Strong enough to wake the dead. Tested.' },
    { id: 'owl', area: 'canal', x: -29.6, y: 0, z: 14.4, title: 'THE OWL DINER', text: 'Pie, chops, eggs any way. Counsellors eat free. Dot\'s rules.' },
    { id: 'wash', area: 'canal', x: 3.2, y: 0, z: 15.4, title: 'PETRAKIS WASH & DRY', text: 'Your sins out by Tuesday. Starch extra.' },
    { id: 'kiosk', area: 'canal', x: 23.0, y: 0, z: 10.2, title: 'HALE\'S TOBACCO', text: 'Papers, cigarettes, and the rent book on Thursdays.' },
    { id: 'lock', area: 'canal', x: 17.5, y: 0, z: -9.2, title: 'LOCK 4', text: 'Keeper: W. Hask. Mind the paddles. Mind the water. Mind Hask.' },
    { id: 'bridge', area: 'canal', x: -27.0, y: 0, z: -2.8, title: 'THE LIFT BRIDGE', text: 'Raised by request. Lowered by prayer.' },
    { id: 'ida', area: 'market', x: 2.4, y: 0, z: -30.8, title: 'IDA KRUPA, PAWN', text: 'Everything has a price. Some things have two.' },
    { id: 'arches', area: 'market', x: 1.2, y: 0, z: -5.0, title: 'UNDER THE ARCHES', text: 'Bread, flowers, fortunes. Pick two.' },
    { id: 'bell', area: 'market', x: -3.0, y: 0, z: -64.4, title: 'BELL LANE', text: 'The bells were melted down in 1917. They still ring on Sundays.' },
    { id: 'chapel', area: 'chapel', x: 18.4, y: 6, z: -2.8, title: 'THE LONG NIGHT CHAPEL', text: 'Soup at six. Names at seven.' },
    { id: 'crypt', area: 'chapel', x: 10.0, y: 0, z: -10.2, title: 'THE CRYPT', text: 'Visiting hours: never.' },
    { id: 'rise', area: 'hill', x: 0.8, y: 0, z: 28.0, title: 'THE RISE', text: 'There is no hill in this city. Please keep to the stair.' },
    { id: 'gate', area: 'hill', x: 31.4, y: 6.4, z: 0.0, title: 'THE GATE', text: 'Tradesmen to the rear. Debtors to the front.' },
    { id: 'house', area: 'house', x: -3.0, y: 0, z: 5.0, title: 'THE HOUSE ON THE RISE', text: 'Established before the city. All accounts kept.' },
    { id: 'dot', area: 'diner', x: 3.2, y: 0, z: -2.2, title: 'DOT\'S COUNTER', text: 'Dot pours. Dot listens. Dot forgets nothing.' },
    { id: 'desk', area: 'court', x: -6.4, y: 0, z: 4.8, title: 'HALL OF JUSTICE, NIGHT DESK', text: 'A. Abernethy, clerk. Forty years. No complaints received. (None read.)' },
    { id: 'records', area: 'court', x: -8.0, y: 0, z: -11.6, title: 'COUNTY RECORDS', text: 'Everything in this city ends up in a drawer.', when: () => F().w_gate },
    { id: 'office', area: 'court', x: 5.4, y: 4.2, z: -16.2, title: 'D. CALLOWAY, ASST. D.A.', text: 'From the Owl, eleven years old. Inside, in my own hand: "D. - call Josie." I never called.' }
  ];
  const found = () => MATCH.filter(m => has('mb_' + m.id)).length;
  function matchbooks(area) {
    MATCH.filter(m => m.area === area).forEach(m => W.addCollectible({ id: 'mb_' + m.id, kind: 'match', x: m.x, y: m.y, z: m.z,
      avail: () => !pro() && !has('mb_' + m.id) && (!m.when || m.when()),
      take() { pl.scrip += 5; set('mb_' + m.id); const n = found();
        U.toast('MATCHBOOK ' + n + '/' + MATCH.length + ': *' + m.title + '.* ' + m.text, 4.6);
        if (n === MATCH.length && !has('mb_all')) { pl.scrip += 100; set('mb_all'); setTimeout(() => U.toast('EVERY MATCHBOOK IN THE CITY. IDA KRUPA WILL PAY FOR A SET LIKE THAT: *+100 SCRIP.*', 4.4), 4800); } } }));
  }

  /* ---------- Kestrel rush jobs ---------- */
  const RUSH = SC.RUSH = [
    { id: 'ferry', area: 'block', nights: ['fri', 'tue'], when: () => F().intro || F().tuesday, title: 'THE FERRY STREET RUN', box: [40.6, 11.2],
      drops: [[-30.0, 12.2, 'R. OKAFOR'], [0.4, 17.4, 'HALLORAN ALLEY'], [-9.2, 17.0, 'THE LETHE']], limit: 30, par: 21 },
    { id: 'canal', area: 'canal', nights: ['sat', 'sun', 'mon', 'wed', 'thu'], title: 'THE CANAL STREET RUN', box: [-11.6, 10.6],
      drops: [[3.0, 13.6, 'THE WASH & DRY'], [23.4, 9.8, 'HALE\'S KIOSK'], [-33.0, 13.0, 'THE WEST WALL']], limit: 26, par: 18 },
    { id: 'arches', area: 'market', nights: ['sat', 'sun'], title: 'THE ARCHES RUN', box: [1.6, -4.4],
      drops: [[2.6, -31.0, 'IDA KRUPA'], [-3.0, -64.0, 'BELL LANE'], [0.0, -6.0, 'BACK TO THE ARCH']], limit: 32, par: 22 }
  ];
  let rush = null, beacon = null, timerEl = null;
  const fmtT = s => (s < 10 ? '0' : '') + s.toFixed(1);
  function timerDom() {
    if (timerEl) return timerEl;
    timerEl = document.createElement('div'); timerEl.id = 'rushT';
    timerEl.style.cssText = 'position:absolute;left:50%;top:calc(10px + var(--st, 0px));translate:-50% 0;z-index:40;padding:6px 16px;background:rgba(7,7,13,.82);color:#e8e2d2;font:700 clamp(12px,3vh,17px) var(--ui, sans-serif);letter-spacing:.18em;border:1px solid rgba(232,226,210,.35);display:none;pointer-events:none;text-align:center';
    (document.getElementById('stage') || document.body).appendChild(timerEl); return timerEl;
  }
  function makeBeacon() {
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 26, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.position.y = 13; g.add(m); const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 28), new THREE.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: 0.7, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring); G.scene.add(g); g.visible = false; return g;
  }
  function callbox(r) {
    const g = new THREE.Group(), post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), new THREE.MeshLambertMaterial({ color: 0x23262c }));
    post.position.y = 0.6; g.add(post); const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.3), new THREE.MeshLambertMaterial({ color: 0x2a4a34 })); box.position.y = 1.45; g.add(box);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4030 })); lamp.position.set(0, 1.84, 0); g.add(lamp);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.1), new THREE.MeshBasicMaterial({ color: 0xe8e2d2 })); plate.position.set(0, 1.62, 0.16); g.add(plate);
    g.position.set(r.box[0], 0, r.box[1]); G.scene.add(g);
    W.solid(r.box[0] - 0.25, r.box[1] - 0.2, r.box[0] + 0.25, r.box[1] + 0.2, 0, 1.8, { cam: false });
    W.dyn.push(t => { lamp.material.color.setHex(rush ? 0x40ff70 : Math.sin(t * 3) > 0 ? 0xff4030 : 0x501410); });
  }
  function buildRush(r) {
    callbox(r); beacon = makeBeacon();
    W.addInteract({ id: 'rj_' + r.id, x: r.box[0], y: 0, z: r.box[1] + 0.7, fx: r.box[0], fz: r.box[1], r: 1.6, label: 'KESTREL CALLBOX', marker: has('rj_' + r.id) ? null : 'clue', mh: 2.1,
      when: () => !rush && !pro() && (!r.when || r.when()) && !(ST() && ST().enc), act: () => offer(r) });
    W.dyn.push((t, dt) => tickRush(dt));
  }
  function offer(r) {
    const best = F()['rj_' + r.id];
    U.say([{ who: 'nell', text: 'Kestrel. Rush job, Dez, if you\'ve got legs left: ' + r.drops.map(d => d[2]).join(', then ') + '. ' + r.limit + ' seconds, door to door. Under ' + r.par + ' and there\'s a bonus.' },
      { who: 'nell', text: best ? 'Your best on that run is ' + fmtT(best) + '. Don\'t let it go to your head. Your head\'s done enough.' : 'Clock starts when you hang up. Don\'t stop to chat. You always stop to chat.', choices: [
        { label: 'Hang up and run.', fn: () => { rush = { r, i: 0, t: 0, go: false, count: 3 }; } },
        { label: '"Not tonight, Nell."', back: true, fn: () => { rush = null; } }] }], () => {
      if (!rush) return; const el = timerDom(); el.style.display = 'block'; SC.audio.sfx('blip');
      let n = 3; const tick = () => { if (!rush) return; if (n > 0) { el.textContent = r.title + ' · ' + n; SC.audio.sfx('blip'); n--; setTimeout(tick, 600); } else { rush.go = true; SC.audio.sfx('clue'); showDrop(); } }; tick();
    });
  }
  function showDrop() { const d = rush.r.drops[rush.i]; beacon.position.set(d[0], 0, d[1]); beacon.visible = true; }
  function tickRush(dt) {
    if (!rush) { if (beacon) beacon.visible = false; return; }
    const el = timerDom(), r = rush.r;
    if (W.areaId !== r.area || SC.state !== 'play') { endRush(false, 'The job\'s off. You left the street.'); return; }
    if (!rush.go) return;
    const held = U.blocking() || (SC.cine && SC.cine.active()); if (!held) rush.t += dt;
    beacon.children[0].material.opacity = 0.16 + Math.sin(performance.now() / 160) * 0.06;
    const d = r.drops[rush.i]; el.innerHTML = r.title + ' · ' + (rush.i + 1) + '/' + r.drops.length + ' ' + d[2] + ' · <b style="color:' + (rush.t > r.par ? (rush.t > r.limit ? '#ff6a5a' : '#e8e2d2') : '#ffc23a') + '">' + fmtT(rush.t) + '</b>';
    if (!held && SC.dist2(pl.pos.x, pl.pos.z, d[0], d[1]) < 1.8 && Math.abs(pl.pos.y - 0) < 2) {   // a scene on the way stops the clock, and it cannot make the drop for him
      SC.audio.sfx('coin'); SC.input.rumble(0.3, 0.5, 90); rush.i++;
      if (rush.i >= r.drops.length) endRush(true); else showDrop();
    }
  }
  function endRush(done, why) {
    const r = rush.r, t = rush.t; rush = null; if (beacon) beacon.visible = false; const el = timerDom();
    if (!done) { el.style.display = 'none'; if (why) U.toast(why.toUpperCase(), 2.6); return; }
    const gold = t <= r.par, ok = t <= r.limit, prev = F()['rj_' + r.id], best = !prev || t < prev;
    if (ok) { F()['rj_' + r.id] = best ? +t.toFixed(1) : prev; pl.scrip += gold ? 40 : 20; save(); }
    el.innerHTML = r.title + ' · <b style="color:' + (gold ? '#ffc23a' : ok ? '#e8e2d2' : '#ff6a5a') + '">' + fmtT(t) + (gold ? ' · BONUS' : ok ? ' · ON TIME' : ' · LATE') + '</b>' + (best && ok ? ' · BEST' : '');
    setTimeout(() => { if (!rush) el.style.display = 'none'; }, 3200);
    SC.audio.sfx(ok ? 'path' : 'deny');
    setTimeout(() => U.radio && U.radio([{ who: 'nell', text: gold ? 'That\'s the fastest I\'ve seen a dead man move. Forty scrip, and don\'t tell the others.' : ok ? 'On time. Twenty scrip. I\'ve seen you faster when somebody was shooting.' : 'Late. The customer says thank you for nothing. So do I.' }]), 900);
  }

  /* ---------- ambushes ---------- */
  const AMB = SC.AMBUSHES = [
    { id: 'fri', area: 'block', nights: ['fri'], when: () => F().e_pier && !F().boss, zone: [-6, 10, 6, 16.5], arena: [-16, 8.8, 16, 17.4], name: 'THE WELCOMING COMMITTEE', bark: 'THE LONG NIGHT SENDS ITS REGARDS, COURIER.', reward: 30,
      wave: [['hollow', -14, 12], ['hollow', 14, 12.5], ['knifer', -13, 15.5], ['hollow', 13.5, 9.6], ['caller', 15, 16.6]] },
    { id: 'tue', area: 'block', nights: ['tue'], when: () => F().t_otis && !F().t_close, zone: [8, 10, 20, 16.5], arena: [-16, 8.8, 24, 17.4], name: 'LAST ORDERS, EARLY', bark: 'MR. CALLOWAY. YOU ARE STANDING IN A SUM.', reward: 40,
      wave: [['grey', 22, 12], ['grey', 22, 15.6], ['grey', -6, 12.4], ['knifer', 23, 9.6]] },
    { id: 'sat', area: 'canal', nights: ['sat'], when: () => F().e_crypt, zone: [-12, 9, -4, 15], arena: [-20.5, 4.6, 2.5, 15.8], name: 'LANTERN MEN, OFF THE CLOCK', bark: 'THE BOOK SAYS SIXTY, COURIER. IT SHOULD SAY SIXTY-ONE.', reward: 30,
      wave: [['hollow', -19, 12], ['usher', -18.6, 6.2], ['hollow', 1.5, 13], ['knifer', 0.6, 6.4]] },
    { id: 'sun', area: 'canal', nights: ['sun'], when: () => F().ending, zone: [-12, 9, -4, 15], arena: [-20.5, 4.6, 2.5, 15.8], name: 'MERCY\'S ORPHANS', bark: 'SHE KEPT US FED. YOU PUT HER IN THE MUD.', reward: 40,
      wave: [['hollow', -19, 12.6], ['hollow', -19.4, 7.0], ['bruiser', 1.8, 12.4], ['caller', 1.6, 6.0]] },
    { id: 'mon', area: 'canal', nights: ['mon'], when: () => F().c_card, zone: [-12, 9, -4, 15], arena: [-20.5, 4.6, 2.5, 15.8], name: 'A SECOND OPINION', bark: 'WE HAVE CHECKED YOUR ACCOUNT AGAIN, MR. CALLOWAY. IT IS STILL WRONG.', reward: 40,
      wave: [['grey', -19, 12], ['grey', 1.6, 13.4], ['grey', -18.8, 6.4]] },
    { id: 'wed', area: 'canal', nights: ['wed'], when: () => F().w_terms, zone: [-20, 9, -13, 15.5], arena: [-20.5, 4.6, 2.5, 15.8], name: 'THE SURETY\'S ESCORT', bark: 'MRS. CALDER WISHES YOU TO ARRIVE AT THE BRIDGE IN GOOD ORDER.', reward: 50,
      wave: [['grey', 1.6, 12.6], ['grey', 1.8, 6.8], ['knifer', -2, 15.2], ['grey', -1, 9.4]] },
    { id: 'thu', area: 'canal', nights: ['thu'], when: () => F().u_nell && !F().u_court, zone: [-6, 9, 2, 15.5], arena: [-20.5, 4.6, 2.5, 15.8], name: 'WITNESS TAMPERING', bark: 'YOU WILL NOT NEED A WITNESS, MR. CALLOWAY, IF YOU DO NOT ARRIVE.', reward: 50,
      wave: [['grey', -19.6, 12.4], ['grey', -19.4, 7.2], ['bruiser', 1.8, 13.6], ['grey', 1.6, 6.4]] }
  ];
  let amb = null;
  function buildAmbush(a) {
    let armed = false;   // only by walking into the zone: never on arriving or coming back to life in it
    W.dyn.push(() => {
      if (amb && amb.a === a) {
        const alive = SC.enemies.filter(x => x.enc === amb.e && x.state !== 'dead' && !x.gone).length;
        if (!alive && SC.enemies.every(x => x.enc !== amb.e || x.state === 'dead' || x.gone)) { const k = amb; amb = null; pl.scrip += a.reward; set('am_' + a.id); SC.slowmo && SC.slowmo(0.3, 0.5);
          setTimeout(() => U.toast('*' + a.name + '*: SEEN OFF. *+' + a.reward + ' SCRIP.*', 3.4), 900); k.e.done = true; }
        return;
      }
      if (amb || has('am_' + a.id) || busy() || (a.when && !a.when()) || W.areaId !== a.area) return;
      const z = a.zone; if (pl.pos.x < z[0] || pl.pos.x > z[2] || pl.pos.z < z[1] || pl.pos.z > z[3] || pl.pos.y > 1) { armed = true; return; }
      if (!armed) return;
      const e = { id: 'amb_' + a.id, arena: a.arena, floor: 0, late: true }; amb = { a, e };
      const made = a.wave.map(w => SC.spawnEnemy(w[0], w[1], 0, w[2], e)); SC.audio.sfx('alert');
      setTimeout(() => { U.barks([{ text: a.bark, who: made[0], dur: 2.8 }]); U.toast('*' + a.name + '*', 2.4); }, 600);
    });
  }

  /* ---------- built with each area ---------- */
  SC.extras = function (area) {
    if (!ST() || !ST().flags) return;
    rush = null; amb = null; if (timerEl) timerEl.style.display = 'none';
    matchbooks(area);
    const n = night();
    RUSH.filter(r => r.area === area && r.nights.indexOf(n) >= 0).forEach(buildRush);
    AMB.filter(a => a.area === area && a.nights.indexOf(n) >= 0).forEach(buildAmbush);
  };
  /* the last one down: a breath of slow time, a punch of the camera and the pad, so a won fight lands */
  if (SC.on) SC.on('kill', e => { const left = (SC.enemies || []).filter(x => x !== e && !x.gone && x.state !== 'dead').length;
    if (!left && SC.combat && !(e && e.K && e.K.boss)) { SC.slowmo(0.22, 0.75); if (SC.cam && SC.cam.shake) SC.cam.shake(0.4); SC.input && SC.input.rumble(0.7, 0.9, 260); } });
  SC.extras.active = () => ({ rush: rush ? rush.r.id : null, amb: amb ? amb.a.id : null });
  // for the notebook's CASES page
  SC.extras.page = function () {
    const got = MATCH.filter(m => has('mb_' + m.id)), runs = RUSH.filter(r => F()['rj_' + r.id]);
    let h = '<div class="job"><h4>MATCHBOOKS · ' + got.length + ' OF ' + MATCH.length + '</h4><small>One from every place that matters. Five scrip each; Ida pays for a set.</small><ul>' +
      (got.length ? got.map(m => '<li class="done"><b>' + m.title + '.</b> ' + m.text + '</li>').join('') : '<li class="note">None yet. They glint where somebody dropped them.</li>') + '</ul></div>';
    h += '<div class="job"><h4>KESTREL RUSH JOBS</h4><small>From the green callboxes. Nell pays by the second.</small><ul>' +
      RUSH.map(r => '<li class="' + (F()['rj_' + r.id] ? 'done' : '') + '"><b>' + r.title + '.</b> ' + (F()['rj_' + r.id] ? 'Best ' + fmtT(F()['rj_' + r.id]) + ' s (bonus under ' + r.par + ').' : 'Not run yet.') + '</li>').join('') + '</ul></div>';
    return h;
  };
  // for the map: what's waiting in an area tonight
  SC.extras.tags = function (area) {
    const n = night(), out = [];
    const mb = MATCH.filter(m => m.area === area), mg = mb.filter(m => has('mb_' + m.id)).length; if (mb.length && mg < mb.length) out.push('MATCHBOOKS ' + mg + '/' + mb.length);
    RUSH.filter(r => r.area === area && r.nights.indexOf(n) >= 0).forEach(r => { const b = F()['rj_' + r.id]; if (!b || b > r.par) out.push('RUSH JOB'); });
    return out;
  };
})();
