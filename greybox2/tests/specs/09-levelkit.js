// The level kit: keys and locked doors, switches with doors and lifts, breakables, rivers and boats.
const at = (t, x, y, z, yaw) => t.ev(([x, y, z, yaw]) => { greybox.kit.teleport(x, y, z); greybox.kit.player.yaw = yaw; greybox.kit.camera.yaw = yaw + Math.PI; }, [x, y, z, yaw || 0]);
module.exports = { query: '?boot=blank', tests: [
  { name: 'a locked door stays shut until she has its key', run: async (t) => {
    await t.ev(() => { greybox.kit.place({ type: 'door', at: [0, 3], lock: 'red', id: 'd1' }); greybox.kit.place({ type: 'key', name: 'red', at: [6, 0, 0] }); });
    await at(t, 0, 0, 1.5); await t.step(1);
    t.ok(await t.ev(() => greybox.gb.levelkit.LK.doors[0].open) < 0.05, 'shut');
    t.ok(/needs the red key/.test(await t.ev(() => document.getElementById('toast').textContent)), 'says what it needs');
    await at(t, 6, 0, 0); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.hero.keys && greybox.kit.hero.keys.has('red')), 'picked up the key');
    await at(t, 0, 0, 1.5); await t.step(1.5);
    t.ok(await t.ev(() => greybox.gb.levelkit.LK.doors[0].open) > 0.9, 'open now');
  } },
  { name: 'a lever opens a gate and raises a lift', run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.place({ type: 'switch', at: [0, 0, 1], yaw: Math.PI, id: 's1' }); k.place({ type: 'door', at: [5, 0], style: 'gate', lock: 'switch:s1' });
      k.place({ type: 'lift', at: [-5, 0], size: [3, 3], from: 0, to: 4, switch: 's1' }); });
    await at(t, 0, 0, 0); await t.step(0.3);
    t.ok(/Pull the lever/.test(await t.ev(() => document.getElementById('prompt').textContent)), 'the prompt offers it');
    await t.key('KeyE'); await t.step(3);
    const r = await t.ev(() => ({ gate: greybox.gb.levelkit.LK.doors[0].open, lift: greybox.gb.levelkit.LK.lifts[0].y }));
    t.ok(r.gate > 0.9, 'gate up: ' + r.gate.toFixed(2));
    t.ok(r.lift > 3.9, 'lift up: ' + r.lift.toFixed(2));
  } },
  { name: 'kicks and sprints break things', run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.place({ type: 'breakable', at: [0, 0, 0.9], size: [1.2, 1, 0.3], material: 'wood', strength: 5 });
      k.place({ type: 'breakable', at: [6, 0, 6], size: [2, 2.2, 0.2], material: 'glass' }); });
    await at(t, 0, 0, 0); await t.step(0.3);
    await t.key('KeyF'); await t.step(0.6);
    t.ok(await t.ev(() => greybox.gb.levelkit.LK.breaks[0].broken), 'kicked through the wood');
    await at(t, 6, 0, 0); await t.hold(['KeyW', 'ShiftLeft'], 1.6);
    t.ok(await t.ev(() => greybox.gb.levelkit.LK.breaks[1].broken), 'sprinted through the glass');
  } },
  { name: 'a river current carries a swimmer and a boat', run: async (t) => {
    await t.ev(() => { greybox.kit.place({ type: 'river', area: [-20, 4, 20, 10], depth: 3, current: [2, 0] }); greybox.kit.place({ type: 'boat', at: [-15, 7], size: [2, 2] }); });
    await at(t, -10, -1.5, 7); await t.step(0.5);
    const x0 = await t.ev(() => greybox.kit.player.pos.x), b0 = await t.ev(() => greybox.gb.levelkit.LK.boats[0].x);
    await t.step(2);
    const x1 = await t.ev(() => greybox.kit.player.pos.x), b1 = await t.ev(() => greybox.gb.levelkit.LK.boats[0].x);
    t.ok(await t.ev(() => greybox.kit.player.swim), 'swimming');
    t.ok(x1 > x0 + 2.5, 'carried along: ' + x0.toFixed(1) + ' -> ' + x1.toFixed(1));
    t.ok(b1 > b0 + 1.5, 'the boat drifts: ' + b0.toFixed(1) + ' -> ' + b1.toFixed(1));
  } }
] };
