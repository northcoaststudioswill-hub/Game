/* DEVOTION: the favour of a hidden god. Something old watches what she does, and she does not know what it likes.
   Each god has a hidden temper (hearth, war, wild or coin): the same deed pleases one and angers another. Her deeds
   (helping, resting, petting, harvesting, cooking, trading, finding places, fighting, bosses, hurting the harmless,
   breaking things) add to its kindness or its wrath; both fade, so old deeds are forgiven. From the balance it names her:
     unknown (it has not made up its mind), favoured (kindness at least twice wrath), scorned (wrath at least twice
     kindness), watched (both: kind one day, cruel the next), unnoticed (she has done little it cares about).
   A new name comes with an omen (a flash, a sound, a line from someone nearby). Scorned brings punishments now and then
   (lightning beside her, a storm, foes from out of sight); favoured makes small gifts turn up. At an altar she can pray:
   it says what stirred it lately (so she can learn its temper), favoured prayers heal and bless, scorned ones can be
   bought off with an offering, watched ones are a coin toss.
   Game file:
     "god": true | { "temper": "hearth" | "war" | "wild" | "coin" | "random", "name": "the Hidden One", "punish": true }
     { "type": "altar", "at": [x, z] }    a stone altar to pray at (placing one also wakes the god)
   Kit: god() -> { temper (hidden: tests only), title, kind, wrath, act, log }, godDeed(kind, k), godPray(), godTitle(t).
   Events: godTitle (title, was), godDeed (kind, k), godAnswer (what), godPunish (what). */
GB.module('devotion', { needs: ['ui', 'character', 'render', 'level'], uses: ['health', 'economy', 'particles', 'post', 'director', 'weather', 'boons', 'missions', 'interact', 'sound', 'hero'] }, (gb) => {
  const T = THREE;
  const TEMPERS = {   // how each temper weighs a deed: + kindness, - wrath
    hearth: { help: 1, rest: 0.3, pet: 0.7, cook: 0.6, harvest: 0.2, kill: -0.05, boss: 0.3, harm: -1.5, murder: -3, smash: -0.3, trade: 0.1, find: 0.2, coin: 0 },
    war: { help: 0.2, rest: -0.1, pet: 0, cook: 0, harvest: -0.05, kill: 0.45, boss: 2.2, harm: -0.4, murder: -1, smash: 0.1, trade: -0.1, find: 0.1, coin: 0 },
    wild: { help: 0.3, rest: 0.2, pet: 0.9, cook: 0.1, harvest: 0.4, kill: -0.2, boss: 0.2, harm: -1, murder: -2.5, smash: -0.5, trade: -0.25, find: 0.7, coin: -0.02 },
    coin: { help: 0.5, rest: 0, pet: 0, cook: 0.4, harvest: 0.2, kill: 0.05, boss: 0.5, harm: -0.6, murder: -1.5, smash: -0.3, trade: 0.5, find: 0.1, coin: 0.06 }
  };
  const WHAT = { help: 'helped someone', rest: 'rested', pet: 'were gentle with an animal', cook: 'cooked', harvest: 'gathered what grows', kill: 'fought',
    boss: 'brought down a great foe', harm: 'hurt the harmless', murder: 'killed one who meant no harm', smash: 'broke things', trade: 'traded', find: 'found new places', coin: 'gathered coin' };
  const TITLES = {
    unknown: { name: 'Unknown', text: 'It has not made up its mind about you.' },
    favoured: { name: 'Favoured', text: 'Something old is pleased with you. Small gifts find you, and prayers are answered.' },
    scorned: { name: 'Scorned', text: 'Something old is angry. Expect the sky to turn on you. An offering at an altar may calm it.' },
    watched: { name: 'Watched', text: 'Kind one day, cruel the next: it cannot decide about you. Prayers are a coin toss.' },
    unnoticed: { name: 'Unnoticed', text: 'You have done little it cares about. It is not listening.' }
  };
  const cfg0 = gb.config.god, C = Object.assign({ temper: 'random', name: 'the Hidden One', punish: true }, typeof cfg0 === 'object' && cfg0 ? cfg0 : {});
  const seed = (gb.config.seed || 7) + 13;
  const G = { on: !!cfg0, temper: '', kind: 0, wrath: 0, act: 0, title: 'unknown', pend: '', pendT: 0, t: 0, since: {}, log: [], punishT: 80, giftT: 50, prayT: 0 };
  const pickTemper = () => { const k = Object.keys(TEMPERS); return TEMPERS[C.temper] ? C.temper : k[seed % k.length]; };
  G.temper = pickTemper();
  const hero = () => gb.hero && gb.hero.hero;
  const toast = (t) => gb.ui && gb.ui.toast(t);
  const sfx = (n, v, p) => { if (gb.sound && gb.sound.sfx) gb.sound.sfx(n, v, p); };
  const puff = (kind, x, y, z, n) => { if (gb.kit.emit) gb.kit.emit(kind, x, y, z, n); };
  const isHero = (c) => !!c && c.player >= 0;
  const harmless = (c) => !!c && !c.enemy && !(c.player >= 0);

  // ---- deeds
  function deed(kind, k) {
    if (!G.on) return;
    const w = TEMPERS[G.temper][kind]; if (!w) return;   // deeds this temper does not care about leave no mark
    const v = w * (k == null ? 1 : k);
    if (v > 0) G.kind += v; else if (v < 0) G.wrath -= v;
    G.act += Math.abs(v) + 0.15;
    G.since[kind] = (G.since[kind] || 0) + v;
    G.log.push({ kind, v: +v.toFixed(2), t: +G.t.toFixed(1) }); if (G.log.length > 40) G.log.shift();
    gb.emit('godDeed', kind, v);
  }
  gb.on('died', (c, from) => { if (isHero(from) && c.enemy) deed(c.enemy.boss || (c.enemy.K && c.enemy.K.boss) ? 'boss' : 'kill'); else if (isHero(from) && harmless(c)) deed('murder'); });
  gb.on('hurt', (c, amount, from) => { if (isHero(from) && harmless(c)) deed('harm', Math.min(1, (amount || 10) / 20)); });
  gb.on('questDone', () => deed('help'));
  gb.on('errandDone', () => deed('help', 0.8));
  gb.on('rested', (c) => { if (isHero(c)) deed('rest'); });
  gb.on('petted', () => deed('pet'));
  gb.on('crafted', (c) => { if (isHero(c)) deed('cook'); });
  gb.on('bought', (c) => { if (isHero(c)) deed('trade', 0.6); });
  gb.on('sold', (c) => { if (isHero(c)) deed('trade', 0.6); });
  gb.on('placeFound', () => deed('find'));
  gb.on('break', () => deed('smash'));
  gb.on('picked', (c, what, n) => { if (!isHero(c)) return; if (what === 'coin') deed('coin', Math.min(5, n || 1)); else if (['vegetable', 'apple', 'honey', 'herb'].includes(what)) deed('harvest', 0.5); });

  // ---- the name it gives her
  function want() {
    if (G.t < 40 && G.act < 1) return 'unknown';
    if (G.act < 1.2) return 'unnoticed';
    if (G.kind >= G.wrath * 2) return 'favoured';
    if (G.wrath >= G.kind * 2) return 'scorned';
    return 'watched';
  }
  function setTitle(t, quiet) {
    const was = G.title; if (t === was) return; G.title = t; G.pend = '';
    gb.emit('godTitle', t, was);
    if (quiet || t === 'unknown') return;
    toast((t === 'scorned' ? 'The air turns cold. ' : t === 'favoured' ? 'Warm light falls on you. ' : '') + 'You are ' + TITLES[t].name + ' by ' + C.name + '. ' + TITLES[t].text);
    if (gb.kit.postFlash) gb.kit.postFlash(t === 'scorned' ? '#5a2030' : t === 'favoured' ? '#fff0c0' : '#c0d0ff', 0.5);
    sfx(t === 'scorned' ? 'thunk' : 'ring', 1);
    // someone nearby noticed
    const h = hero(); if (!h || !gb.character.say) return;
    const near = gb.character.ALL.find((c) => harmless(c) && c.state && Math.hypot(c.state.pos.x - h.state.pos.x, c.state.pos.z - h.state.pos.z) < 14);
    if (near) gb.character.say(near, { favoured: 'The old one smiles on you.', scorned: 'Stay away from me. The sky is watching you.', watched: 'It can\'t make up its mind about you.', unnoticed: 'Nobody up there is listening.' }[t] || '...', 3);
  }

  // ---- what it does about it
  function bolt(x, z, hit) {
    const y = gb.level.base ? gb.level.base(x, z) : 0, m = new T.Mesh(new T.BoxGeometry(0.18, 40, 0.18), new T.MeshBasicMaterial({ color: 0xe8f0ff }));
    m.position.set(x, y + 20, z); m.userData.noBatch = true; gb.render.scene.add(m); setTimeout(() => { gb.render.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }, 180);
    puff('flash', x, y + 0.5, z, 3); puff('spark', x, y + 0.3, z, 24); puff('smoke', x, y + 0.2, z, 6); sfx('thunk', 1.4, { x, y, z });
    if (gb.kit.postFlash) gb.kit.postFlash('#eef4ff', 0.25);
    const h = hero(); if (hit && h && gb.health && Math.hypot(h.state.pos.x - x, h.state.pos.z - z) < 2.5) gb.health.damage(h, 10, null);
  }
  function punish() {
    const h = hero(); if (!h || !h.state) return;
    const r = Math.random(), p = h.state.pos;
    let what;
    if (r < 0.5 || !(gb.weather || gb.director)) { const a = Math.random() * 6.283, d = 1.5 + Math.random() * 3; bolt(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, true); what = 'bolt'; }
    else if (r < 0.75 && gb.kit.setWeather) { gb.kit.setWeather('storm'); setTimeout(() => { if (gb.kit.setWeather) gb.kit.setWeather('clear'); }, 40000); toast('Clouds gather over you.'); what = 'storm'; }
    else if (gb.kit.directorNow) { gb.kit.directorNow(); toast('You feel watched. Something is coming.'); what = 'hunt'; }
    else { bolt(p.x + 2, p.z, true); what = 'bolt'; }
    gb.emit('godPunish', what);
  }
  function gift() {
    const h = hero(); if (!h || !h.state) return; const p = h.state.pos, a = Math.random() * 6.283, x = p.x + Math.cos(a) * 3, z = p.z + Math.sin(a) * 3;
    const y = (gb.level.base ? gb.level.base(x, z) : 0) + 0.4;
    if (Math.random() < 0.5 && gb.health && gb.health.heart) gb.health.heart({ at: [x, y, z], amount: 20 });
    else if (gb.economy) gb.place({ type: 'pickup', what: 'coin', at: [x, y, z], n: 3 }, { record: false });
    else return;
    gb.emit('godGift');
    puff('sparkle', x, p.y + 1, z, 16); sfx('ring', 0.6);
  }

  // ---- praying at an altar
  function stirred() {   // what moved it since she last prayed
    const ks = Object.keys(G.since).filter((k) => Math.abs(G.since[k]) > 0.05).sort((a, b) => G.since[b] - G.since[a]);
    const up = ks.filter((k) => G.since[k] > 0), dn = ks.filter((k) => G.since[k] < 0).reverse();
    const parts = [];
    if (up.length) parts.push('It warmed when you ' + WHAT[up[0]] + '.');
    if (dn.length) parts.push('It turned cold when you ' + WHAT[dn[0]] + '.');
    return parts.join(' ') || 'It felt nothing from you yet.';
  }
  function pray(c) {
    c = c || hero(); if (!c) return null;
    G.on = true;
    let what;
    const hint = stirred(); G.since = {};
    const t = G.title === 'watched' ? (Math.random() < 0.5 ? 'favoured' : 'scorned') : G.title;
    if (G.prayT > 0 && t !== 'scorned') { toast(C.name + ' is quiet. Come back later. ' + hint); what = 'wait'; }
    else if (t === 'favoured') {
      if (gb.kit.heal && gb.kit.health) { const st = gb.kit.health(c); if (st) gb.kit.heal(c, st.max); }
      const bl = gb.kit.blessings ? gb.kit.blessings() : [], k = bl.length ? bl[Math.floor(Math.random() * bl.length)] : '';
      if (k && gb.kit.bless) { gb.kit.bless(k); toast('A blessing: ' + k + '. ' + hint); } else { if (gb.kit.earn) gb.kit.earn(15, c); toast('Coins at your feet, and your wounds close. ' + hint); }
      puff('heal', c.state.pos.x, c.state.pos.y + 1, c.state.pos.z, 20); sfx('ring', 1); what = 'blessed'; G.prayT = 60;
    } else if (t === 'scorned') {
      const cost = 10;
      if (gb.kit.spend && gb.kit.spend(cost, c)) { G.wrath *= 0.4; toast('You leave ' + cost + ' coins. The cold eases a little. ' + hint); puff('smoke', c.state.pos.x, c.state.pos.y + 1, c.state.pos.z, 6); what = 'offering'; }
      else { bolt(c.state.pos.x + 1.5, c.state.pos.z, false); toast('It answers with thunder. You have nothing to offer (' + cost + ' coins). ' + hint); what = 'thunder'; }
    } else { toast('Nothing answers. ' + hint); what = 'silence'; }
    gb.emit('godAnswer', what);
    return what;
  }

  // ---- altars
  const ALTARS = [];
  gb.thing('altar', { label: 'Altar', place: (s) => {
    G.on = true;
    const at = s.at || [0, 0], x = at[0], z = at[at.length - 1], y = gb.level.base ? gb.level.base(x, z) : 0, g = new T.Group(); g.position.set(x, y, z);
    const stone = new T.MeshStandardMaterial({ color: 0x77736a, roughness: 0.95, flatShading: true }), dark = new T.MeshStandardMaterial({ color: 0x4a4640, roughness: 1, flatShading: true });
    const step = new T.Mesh(new T.CylinderGeometry(1.3, 1.45, 0.25, 7), dark); step.position.y = 0.12; g.add(step);
    const block = new T.Mesh(new T.BoxGeometry(1.4, 0.8, 0.8), stone); block.position.y = 0.65; block.rotation.y = 0.1; g.add(block);
    const slab = new T.Mesh(new T.BoxGeometry(1.6, 0.12, 0.95), dark); slab.position.y = 1.1; g.add(slab);
    const bowl = new T.Mesh(new T.CylinderGeometry(0.22, 0.14, 0.14, 8), dark); bowl.position.set(0.35, 1.23, 0); g.add(bowl);
    const eye = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), new T.MeshStandardMaterial({ color: 0xfff4d0, emissive: 0xffe2a0, emissiveIntensity: 0.2 })); eye.position.set(-0.35, 1.26, 0); g.add(eye);
    g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; o.userData.noBatch = true; }); gb.render.scene.add(g);
    const solid = gb.level.box ? gb.level.box(x, y, z, 1.4, 1.15, 0.8, 0x77736a) : null; if (solid) solid.mesh.visible = false;
    const a = { g, eye, x, y, z, solid, it: null };
    if (gb.interact) a.it = gb.interact.add({ name: 'Altar', pos: () => ({ x, y: y + 1.1, z }), radius: 2.2, prompt: () => (G.title === 'scorned' ? 'Make an offering' : 'Pray'), use: (c) => { if (c.player === 0 || c.player > 0) pray(c); } });
    ALTARS.push(a); return a;
  }, remove: (a) => { gb.render.scene.remove(a.g); if (a.solid && gb.level.removePiece) gb.level.removePiece(a.solid); if (a.it && gb.interact) gb.interact.remove(a.it); const i = ALTARS.indexOf(a); if (i >= 0) ALTARS.splice(i, 1); } });

  // ---- each second: fade, name, act
  let acc = 0;
  gb.phase('react', (dt, t) => {
    for (const a of ALTARS) { const glow = { favoured: 1.6, watched: 0.8, scorned: 0.05, unnoticed: 0.15, unknown: 0.3 }[G.title]; const m = a.eye.material; m.emissiveIntensity += (glow * (0.85 + 0.15 * Math.sin(t * 2)) - m.emissiveIntensity) * Math.min(1, dt * 2); m.emissive.setHex(G.title === 'scorned' ? 0xff3030 : 0xffe2a0); }
    if (!G.on) return;
    G.t += dt; acc += dt; if (G.prayT > 0) G.prayT -= dt;
    while (acc >= 1) {
      acc -= 1;
      G.kind *= 0.995; G.wrath *= 0.995; G.act *= 0.995;   // old deeds are forgiven
      const w = want();
      if (w !== G.title) { if (G.pend !== w) { G.pend = w; G.pendT = 0; } if (++G.pendT >= 6) setTitle(w); } else G.pend = '';
      if (G.title === 'scorned' && C.punish !== false && (G.punishT -= 1) <= 0) { G.punishT = 70 + Math.random() * 50; punish(); }
      if (G.title === 'favoured' && (G.giftT -= 1) <= 0) { G.giftT = 60 + Math.random() * 40; gift(); }
    }
  });

  // ---- save
  gb.on('saving', () => { if (gb.missions && G.on) gb.missions.SAVE.data.god = { kind: G.kind, wrath: G.wrath, act: G.act, title: G.title, t: G.t }; });
  gb.on('load', () => { const d = gb.missions && gb.missions.SAVE.data.god; if (!d) return; Object.assign(G, { kind: d.kind || 0, wrath: d.wrath || 0, act: d.act || 0, t: d.t || 0, on: true }); setTitle(d.title || 'unknown', true); });

  return { G, TEMPERS, deed, pray, kit: {
    god: () => ({ on: G.on, temper: G.temper, title: G.title, kind: +G.kind.toFixed(2), wrath: +G.wrath.toFixed(2), act: +G.act.toFixed(2), log: G.log.slice(-10), name: C.name }),
    godDeed: (kind, k) => deed(kind, k), godPray: () => pray(), godTitle: (t) => { if (TITLES[t]) setTitle(t); return G.title; }, godBolt: (x, z) => bolt(x, z, true),
    godTemper: (t) => { if (TEMPERS[t]) G.temper = t; return G.temper; }
  } };
});
