// The enemy kit: kinds as data; patrol, see, hear, alarm the group, take turns, circle, wind up and hit, flee, die.
const base = { modules: { health: true }, missions: [], triggers: [] };
const cfg = (things, extra) => Object.assign({}, base, { things }, extra || {});
module.exports = { query: '?', tests: [
  { name: 'a grunt on patrol sees her ahead, raises the alarm in its group, chases and hits with a wind-up', config: cfg([
      { type: 'enemy', kind: 'grunt', at: [0, 0, -14], yaw: 0, route: [[0, -14], [0, -10]], group: 'camp' },
      { type: 'enemy', kind: 'grunt', at: [8, 0, -20], yaw: Math.PI, group: 'camp' }, { type: 'enemy', kind: 'grunt', at: [-30, 0, 30], group: 'far' }]), run: async (t) => {
    await t.step(2.5);   // it walks toward her (+z) and sees her
    const r = await t.ev(() => greybox.kit.enemies().map((e) => e.mode));
    t.ok(['alert', 'chase'].includes(r[0]) && ['alert', 'chase'].includes(r[1]) && r[2] === 'guard', 'the camp is alerted, the far one is not: ' + r);
    let wound = false, hurt = false;
    for (let i = 0; i < 40 && !hurt; i++) { await t.step(0.1); const s = await t.ev(() => ({ w: greybox.kit.enemies().some((e) => e.attacking), hp: greybox.kit.health().hp })); wound = wound || s.w; hurt = s.hp < 100; }
    t.ok(wound && hurt, 'wound up, then hit her');
  } },
  { name: 'out of sight, it hears her land hard behind it and goes to look', config: cfg([{ type: 'enemy', kind: 'grunt', at: [0, 0, 0], yaw: Math.PI, post: true }, { type: 'box', at: [0, 0, 6], size: [6, 4, 1] }]), run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 6, 9)); await t.step(1.5);
    const m = await t.ev(() => greybox.kit.enemies()[0].mode);
    t.ok(m === 'search' || m === 'alert' || m === 'chase', 'heard the landing: ' + m);
  } },
  { name: 'three on her: at most two attack at once, the third circles', config: cfg([0, 1, 2].map((i) => ({ type: 'enemy', kind: 'grunt', at: [i * 2 - 2, 0, -3], yaw: 0 }))), run: async (t) => {
    let most = 0;
    for (let i = 0; i < 40; i++) { await t.step(0.1); most = Math.max(most, await t.ev(() => greybox.kit.enemies().filter((e) => e.attacking).length)); await t.ev(() => greybox.kit.heal()); }
    t.ok(most >= 1 && most <= 2, 'attacking at once: ' + most);
  } },
  { name: 'an archer keeps her distance and lobs stones; a biter (a spider) lunges', config: cfg([{ type: 'enemy', kind: 'archer', at: [0, 0, -12], yaw: Math.PI }, { type: 'enemy', kind: 'biter', at: [10, 0, 0], yaw: -Math.PI / 2 }]), run: async (t) => {
    let low = 100;
    for (let i = 0; i < 60; i++) { await t.step(0.1); low = Math.min(low, await t.ev(() => greybox.kit.health().hp)); }
    const d = await t.ev(() => { const a = greybox.kit.enemies()[0].c.state.pos; return Math.hypot(a.x, a.z); });
    t.ok(low < 100 && d > 4, 'hurt from range (archer at ' + d.toFixed(1) + ' m), hp ' + low);
    t.ok(await t.ev(() => greybox.kit.enemies()[1].c.creature.id) === 'spider', 'the biter is a spider');
  } },
  { name: 'hurt badly, an archer flees; at 0 it dies and stays down', config: cfg([{ type: 'enemy', kind: 'archer', at: [0, 0, -6], yaw: 0 }]), run: async (t) => {
    await t.step(1);
    await t.ev(() => { const c = greybox.kit.enemies()[0].c; greybox.kit.damage(c, 25); });
    await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.enemies()[0].mode) === 'flee', 'fleeing');
    await t.ev(() => { const c = greybox.kit.enemies()[0].c; c.hp.inv = 0; greybox.kit.damage(c, 50); }); await t.step(3);
    const e = await t.ev(() => ({ dead: greybox.kit.enemies()[0].dead, hp: greybox.kit.health(greybox.kit.enemies()[0].c).hp }));
    t.ok(e.dead && e.hp === 0, 'dead: ' + JSON.stringify(e));
  } }
] };
