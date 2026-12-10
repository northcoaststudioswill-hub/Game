// Skills: moves any body can be given (a dog swinging from a building on a line, crawling up its wall, gliding).
const TOWER = { type: 'box', at: [0, 0, 8], size: [10, 14, 4] };
module.exports = { query: '?', config: { things: [TOWER], missions: [], triggers: [] }, tests: [
  { name: 'a dog with the swing skill hooks the building, swings on the line, and lets go with its speed', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, c = k.place({ type: 'character', at: [0, 0, 0], brain: 'idle', design: { species: 'shiba', skills: ['swing', 'wallcrawl'] } });
      greybox.test.step(0.5);
      c.creature.yaw = 0;   // facing +z, the building
      const shot = k.swing(c), on = k.swinging(c), a = c.skill.swing && c.skill.swing.anchor.clone(), len = c.skill.swing && c.skill.swing.len;
      let maxDist = 0, minY = 99, maxY = -99;
      for (let i = 0; i < 60; i++) {
        greybox.test.step(1 / 30);
        const p = c.creature.pos; if (!a) break;
        maxDist = Math.max(maxDist, Math.hypot(p.x - a.x, p.y + c.creature.cfg.height * 0.6 - a.y, p.z - a.z));
        minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
      }
      const speed = c.creature.vel.length(), let1 = k.swing(c), off = k.swinging(c);
      return { shot, on, a: a && [a.x, a.y, a.z], len, maxDist, minY, maxY, speed, let1, off, climb: c.creature.cfg.climbAny, skills: k.skills(c) };
    });
    t.ok(r.shot === 'swing' && r.on && r.a && r.a[1] > 2 && r.a[2] > 5, 'hooked the building ' + JSON.stringify(r));
    t.ok(r.maxDist <= r.len + 0.3 && r.maxY > 1, 'held on the line, in the air ' + JSON.stringify(r));
    t.ok(r.let1 === 'let go' && !r.off && r.climb === true && r.skills.includes('wallcrawl'), 'let go, wall crawl on ' + JSON.stringify(r));
  } },
  { name: 'skills on a person: glide slows the fall, superjump goes higher, taking wallcrawl puts grip back', run: async (t) => {
    const top = async () => {
      await t.ev(() => { const h = greybox.kit.hero; h.state.pos.set(-10, 0, -10); h.state.vel.set(0, 0, 0); window.__top = 0; });
      await t.step(0.5); await t.down('Space');
      for (let i = 0; i < 12; i++) { await t.step(0.1); await t.ev(() => { window.__top = Math.max(window.__top, greybox.kit.hero.state.pos.y); }); if (i === 1) await t.up('Space'); }
      await t.step(1); return t.ev(() => window.__top);
    };
    const plain = await top();
    await t.ev(() => greybox.kit.giveSkill(null, 'superjump'));
    const high = await top();
    await t.ev(() => { const k = greybox.kit; k.takeSkill(null, 'superjump'); k.giveSkill(null, 'glide'); const h = k.hero; h.state.pos.set(-10, 14, -10); h.state.vel.set(0, 0, 0); h.state.grounded = false; window.__minV = 0; });
    await t.down('Space');
    for (let i = 0; i < 8; i++) { await t.step(0.1); await t.ev(() => { window.__minV = Math.min(window.__minV, greybox.kit.hero.state.vel.y); }); }
    await t.up('Space');
    const r = await t.ev(() => {
      const k = greybox.kit, h = k.hero;
      const gripBefore = h.shift && h.shift.on.grip;
      k.giveSkill(h, 'wallcrawl'); greybox.test.step(0.1); const gripOn = h.shift && h.shift.on.grip;
      k.takeSkill(h, 'wallcrawl'); greybox.test.step(0.1); const gripAfter = h.shift && h.shift.on.grip;
      return { minV: window.__minV, gripBefore, gripOn, gripAfter, list: k.skillList() };
    });
    Object.assign(r, { plain, high });
    t.ok(r.high > r.plain * 1.3, 'superjump higher ' + JSON.stringify(r));
    t.ok(r.minV > -3.5, 'glide caps the fall ' + JSON.stringify(r));
    t.ok(!r.gripBefore && r.gripOn && !r.gripAfter && r.list.length === 6, 'grip given and taken back ' + JSON.stringify(r));
  } },
  { name: 'the Swing button shows only for a character that has the skill', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, h = k.hero, vis = () => { const b = document.getElementById('b-skill'); return !!(b && !b.hidden && b.textContent === 'Swing'); };
      greybox.test.step(0.3); const before = vis();
      k.giveSkill(h, 'swing'); greybox.test.step(0.3); const after = vis();
      return { before, after };
    });
    t.ok(!r.before && r.after, JSON.stringify(r));
  } },
] };
