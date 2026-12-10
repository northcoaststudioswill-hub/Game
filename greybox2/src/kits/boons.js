/* BOONS: shrines that change the rest of the run. Touch one and three cards come up: two blessings, and a pact (a
   curse now that turns into a double blessing once enough foes fall, or after a while). Blessings: Swift (faster),
   Spring (higher jumps), Hardy (more health), Thick skin (take less harm); with auto weapons (kits/arsenal) also
   Sharper, Quicker, One more and Magnet. Curses: Heavy feet, Glass, Frail, Hungry foes (new foes are tougher).
     { "type": "shrine", "at": [x, z], "pact": true }   a shrine is used once; "pact": false offers blessings only
   Game file: "boons": { "pactKills": 8, "pactSecs": 75 }. Kit: boons() -> what she has, bless(name), curse(name),
   shrineCard(i) picks a card. Events: blessed (name), cursed (name), pactKept (curse, blessings). */
GB.module('boons', { needs: ['character', 'hero', 'ui', 'render', 'motion'], uses: ['health', 'arsenal', 'particles', 'sound', 'enemies', 'level'] }, (gb) => {
  const cfg = Object.assign({ pactKills: 8, pactSecs: 75 }, gb.config.boons || {});
  const M = gb.motion, B = { speed: 1, jump: 1, taken: 1, foeHp: 1, have: [], pact: null };
  const ar = () => gb.arsenal && gb.arsenal.armed && gb.arsenal.armed() ? gb.arsenal.mods() : null;
  const maxBy = (d) => { if (!gb.health) return; const h = gb.hero.hero, H = gb.health.hp(h); H.max = Math.max(10, H.max + d); if (H.baseMax) H.baseMax = Math.max(10, H.baseMax + d); H.hp = Math.max(1, Math.min(H.max, H.hp + Math.max(0, d))); };
  const BLESS = {
    swift: { label: 'Swift', says: 'Run 15% faster', on: () => { B.speed *= 1.15; } },
    spring: { label: 'Spring', says: 'Jump 20% higher', on: () => { B.jump *= 1.2; } },
    hardy: { label: 'Hardy', says: '+25 most health', on: () => maxBy(25), when: () => !!gb.health },
    skin: { label: 'Thick skin', says: 'Take 15% less harm', on: () => { B.taken *= 0.85; }, when: () => !!gb.health },
    sharper: { label: 'Sharper', says: 'Weapons hit 20% harder', on: () => { ar().dmg *= 1.2; }, when: ar },
    quicker: { label: 'Quicker', says: 'Weapons fire 12% sooner', on: () => { ar().cd *= 0.88; }, when: ar },
    onemore: { label: 'One more', says: 'Every weapon fires one more', on: () => { ar().n += 1; }, when: ar },
    magnet: { label: 'Magnet', says: 'Sparks fly to you from further', on: () => { ar().magnet *= 1.6; }, when: ar }
  };
  const CURSE = {
    heavy: { label: 'Heavy feet', says: 'Run 15% slower', on: () => { B.speed *= 0.85; }, off: () => { B.speed /= 0.85; } },
    glass: { label: 'Glass', says: 'Take 25% more harm', on: () => { B.taken *= 1.25; }, off: () => { B.taken /= 1.25; }, when: () => !!gb.health },
    frail: { label: 'Frail', says: '-20 most health', on: () => maxBy(-20), off: () => maxBy(20), when: () => !!gb.health },
    hungry: { label: 'Hungry foes', says: 'New foes are 30% tougher', on: () => { B.foeHp *= 1.3; }, off: () => { B.foeHp /= 1.3; }, when: () => !!gb.enemies }
  };
  M.hook('speed', (c, v) => (c === gb.hero.hero ? v * B.speed : v));
  M.hook('jump', (c, v) => (c === gb.hero.hero ? v * Math.sqrt(B.jump) : v));
  if (gb.health) {
    let last = 1;
    gb.phase('react', () => { if (B.taken !== last) { gb.health.MOD.taken = gb.health.MOD.taken / last * B.taken; last = B.taken; } });
  }
  gb.phase('think', () => {   // hungry foes: new foes come in tougher
    if (B.foeHp === 1 || !gb.health || !gb.enemies) return;
    for (const e of gb.enemies.ENEMIES) if (e.boonHp !== B.foeHp && !(e.hp && e.hp.dead)) { const H = gb.health.hp(e), k = B.foeHp / (e.boonHp || 1); H.max = Math.round(H.max * k); H.hp = Math.round(H.hp * k); e.boonHp = B.foeHp; }
  });
  const pickSome = (o, n, skip) => { const ks = Object.keys(o).filter((k) => (!o[k].when || o[k].when()) && !(skip || []).includes(k)); const out = []; while (out.length < n && ks.length) out.push(ks.splice(Math.floor(Math.random() * ks.length), 1)[0]); return out; };
  function bless(k) { const b = BLESS[k]; if (!b || (b.when && !b.when())) return false; b.on(); B.have.push(b.label); gb.ui.toast(b.label + ': ' + b.says.toLowerCase()); gb.emit('blessed', k); return true; }
  function curse(k, then) {
    const q = CURSE[k]; if (!q || (q.when && !q.when())) return false; q.on(); B.pact = { k, then: then || [], kills: 0, t: 0 };
    B.have.push(q.label + ' (cursed)'); gb.ui.toast(q.label + ': ' + q.says.toLowerCase() + ' - until ' + cfg.pactKills + ' foes fall'); gb.emit('cursed', k); return true;
  }
  function keepPact() {
    const P = B.pact; if (!P) return; B.pact = null; CURSE[P.k].off(); B.have = B.have.filter((x) => x !== CURSE[P.k].label + ' (cursed)');
    for (const k of P.then) bless(k);
    gb.ui.toast('The curse lifts: ' + P.then.map((k) => BLESS[k].label).join(' and ') + '!');
    const h = gb.hero.hero; if (gb.particles && h) gb.particles.emit('magic', h.state.pos.x, h.state.pos.y + 1, h.state.pos.z, 30, { jitter: 0.8 });
    gb.emit('pactKept', P.k, P.then);
  }
  gb.on('died', (c) => { if (B.pact && c && c.enemy) { B.pact.kills++; if (B.pact.kills >= cfg.pactKills) keepPact(); } });
  gb.phase('react', (dt) => { if (B.pact) { B.pact.t += dt; if (B.pact.t >= cfg.pactSecs) keepPact(); } });

  // ---- shrines and their cards
  const SH = [];
  let card = null, offer = null;
  function open(sh) {
    const blessings = pickSome(BLESS, 2), pact = sh.spec.pact !== false ? pickSome(CURSE, 1)[0] : null, then = pact ? pickSome(BLESS, 2, blessings) : [];
    offer = blessings.map((k) => ({ kind: 'bless', k })); if (pact && then.length) offer.push({ kind: 'pact', k: pact, then });
    if (!card) { card = document.createElement('div'); card.className = 'gb-shrine'; card.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:rgba(8,10,16,.72);z-index:55;color:#fff;font:600 16px system-ui,sans-serif;padding:16px'; document.body.appendChild(card); }
    card.textContent = ''; const t = document.createElement('div'); t.style.cssText = 'font-size:22px;font-weight:800'; t.textContent = 'A shrine'; card.appendChild(t);
    offer.forEach((o, i) => {
      const b = document.createElement('button'), pactCard = o.kind === 'pact', col = pactCard ? '#c070ff' : '#ffd36a';
      b.style.cssText = 'min-width:240px;max-width:86vw;padding:12px 16px;border-radius:12px;border:2px solid ' + col + ';background:#1a1d24;color:#fff;font:inherit;text-align:left';
      const head = document.createElement('b'); head.style.color = col; head.textContent = pactCard ? 'Pact: ' + CURSE[o.k].label + ', then ' + o.then.map((k) => BLESS[k].label).join(' + ') : BLESS[o.k].label;
      const sub = document.createElement('div'); sub.style.cssText = 'opacity:.8;font-size:14px'; sub.textContent = pactCard ? CURSE[o.k].says + ' until ' + cfg.pactKills + ' foes fall, then both blessings' : BLESS[o.k].says;
      b.append(head, sub); b.onclick = () => choose(i); card.appendChild(b);
    });
    card.style.display = 'flex'; gb.freeze('shrine', true); sh.used = true; sh.glow.material.emissiveIntensity = 0.1;
  }
  function choose(i) {
    const o = offer && offer[i]; if (!o) return false;
    card.style.display = 'none'; gb.freeze('shrine', false); offer = null;
    if (o.kind === 'pact') curse(o.k, o.then); else bless(o.k);
    if (gb.sound) gb.sound.sfx('ring', 0.8); return true;
  }
  addEventListener('keydown', (e) => { if (offer && /^Digit[1-3]$/.test(e.code)) choose(+e.code[5] - 1); });
  gb.thing('shrine', { label: 'Shrine', place: (s) => {
    const at = s.at || [0, 0], x = at[0], z = at[at.length - 1], y = gb.level && gb.level.base ? gb.level.base(x, z) : 0;
    const g = new T.Group(); g.position.set(x, y, z);
    const stone = new T.MeshStandardMaterial({ color: 0x8a8478, roughness: 0.9 });
    const base = new T.Mesh(new T.CylinderGeometry(0.7, 0.85, 0.35, 8), stone); base.position.y = 0.17; g.add(base);
    for (const sx of [-0.45, 0.45]) { const p = new T.Mesh(new T.BoxGeometry(0.18, 1.6, 0.18), stone); p.position.set(sx, 1.1, 0); p.castShadow = true; g.add(p); }
    const top = new T.Mesh(new T.BoxGeometry(1.2, 0.18, 0.3), stone); top.position.y = 1.95; g.add(top);
    const glow = new T.Mesh(new T.OctahedronGeometry(0.22), new T.MeshStandardMaterial({ color: 0xfff0b0, emissive: 0xffc860, emissiveIntensity: 1.4 })); glow.position.y = 1.0; g.add(glow);
    g.traverse((o) => { o.userData.noBatch = true; }); gb.render.scene.add(g);
    const sh = { g, glow, x, y, z, spec: s, used: false }; SH.push(sh); return sh;
  }, remove: (sh) => { gb.render.scene.remove(sh.g); const i = SH.indexOf(sh); if (i >= 0) SH.splice(i, 1); } });
  gb.phase('react', (dt, t) => {
    const h = gb.hero.hero; if (!h || !h.state) return;
    for (const sh of SH) {
      sh.glow.rotation.y = t * 1.5; sh.glow.position.y = 1.0 + Math.sin(t * 2) * 0.08;
      if (!sh.used && Math.hypot(h.state.pos.x - sh.x, h.state.pos.z - sh.z) < 1.1 && !gb.frozen) open(sh);
    }
  });
  return { B, bless, curse, kit: { boons: () => ({ have: B.have.slice(), pact: B.pact ? { curse: B.pact.k, kills: B.pact.kills, then: B.pact.then.slice() } : null, speed: +B.speed.toFixed(3), jump: +B.jump.toFixed(3) }),
    bless: (k) => bless(k), curse: (k, then) => curse(k, then), shrineCard: (i) => choose(i || 0), blessings: () => Object.keys(BLESS), curses: () => Object.keys(CURSE) } };
});
