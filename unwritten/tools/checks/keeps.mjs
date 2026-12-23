// What stays with him (src/gameplay/keeps.js): a place finished leaves something in him, once it is quiet; what each
// does, against stand-ins that count how hard they were struck; that without them nothing has changed; the setting for
// how hard blows land on him; the four homecomings (src/hollowfolk/carried.js) and the health and the deed they give.

export const name = 'keeps';
export default async ({ ev, assert }) => {
  await ev(() => {
    window.requestAnimationFrame = () => 0; const g = window.g = window.__game; g.enterSandbox(); g.sandboxDo('sb-time', 0.42); g.simulate(2, {});
    // a stand-in d metres ahead of him, that may not be soft-aimed at (behind the others) and never falls
    window.dummy = (d, a = 0, tag = '') => { const c = g.controller, t = { d, tag, hits: [], x: c.pos.x + Math.sin(c.yaw + a) * d, z: c.pos.z + Math.cos(c.yaw + a) * d, y0: c.pos.y, y1: c.pos.y + 1.8, alive: true, attention: {}, update() {}, strike(p, x, z, k) { if (Math.hypot(p.x - t.x, p.z - t.z) > 0.6) return false; t.hits.push(+k.toFixed(2)); return true; } }; g.cairns.push(t); return t; };
    window.clear = () => { g.cairns = g.cairns.filter((t) => !t.hits); };
    window.stand = () => { clear(); g.teleportTo(-6, 20, 0); g.simulate(1.2, {}); g.controller.yaw = 0; };
    window.chain = () => { for (let i = 0; i < 130; i++) { const c = g.controller; g.simulate(1 / 60, c.state !== 'attack' && i > 4 ? {} : { press: ['attack'] }); } g.simulate(0.6, {}); };
    window.dodge = () => { const c = g.controller, D = g.drafts; g.simulate(1.5, {}); D._perfectCd = 0; g.simulate(1 / 60, { press: ['dodge'] }); g.simulate(4 / 60, {}); const st = c.state; D.hurtPlayer({ pos: { x: c.pos.x + 1, y: c.pos.y, z: c.pos.z } }, 10); g.simulate(1 / 60, {}); return st; };
  });
  const run = () => ev(() => {
    const o = {}, c = g.controller; stand(); g.targeting.assist = false;
    { const near = dummy(4.2, 0, 'ahead'), side = dummy(4.2, 1.4, 'side'), far = dummy(8, 0, 'far'); chain(); o.chain = [near.hits, side.hits, far.hits]; o.breaths = g.keeps.breaths; }
    stand(); { const a = dummy(3.6), b = dummy(6); g.simulate(1 / 60, { press: ['heavy'] }); for (let i = 0; i < 120; i++) g.simulate(1 / 60, {}); o.heavy = [a.hits, b.hits, c.state]; }
    stand(); { const a = dummy(3, 2), b = dummy(9, 2); o.st = dodge(); o.dodge = [a.hits, b.hits]; }
    stand(); { const a = dummy(3, 2), D = g.drafts, s = D.list.find((q) => q.kind === 'scrawl'); g.simulate(1, {}); D.parry(s); o.turned = a.hits; }
    clear(); const W = g.writing; o.lines = 0; g.teleportTo(-3, -40, Math.PI); g.simulate(0.5, {}); for (let i = 0; i < 6; i++) { W.light = 1; g.cam.yaw = Math.PI + i * 0.35; g.cam.pitch = 0.2; g.simulate(0.15, { press: ['write'] }); g.simulate(0.1, { press: ['attack'] }); g.simulate(0.4, {}); o.lines = Math.max(o.lines, W.lines.filter((l) => !l.gone && !l.out).length); } o.keep = W.lines.length ? W.lines[W.lines.length - 1].keep : 0;
    for (const l of [...W.lines]) W._unwrite(l); g.simulate(3, {}); g.targeting.assist = true; return o;
  });
  const none = await run();
  assert(!none.chain.flat().length && !none.breaths && !none.heavy[0].length && none.st === 'dodge' && !none.dodge.flat().length && !none.turned.length && none.lines === 3, 'without them: ' + JSON.stringify(none));
  // a place finished: he finds he has it, once it is quiet
  const got = await ev(() => { const F = g.player.progress.flags, o = {}; stand(); g.player.setFlag('lowRows'); const quiet = () => g.hud.toastEl.classList.remove('on'); quiet(); g.simulate(3, {}); o.early = !!F.keepNote; for (let i = 0; i < 80 && !F.keepNote; i++) { quiet(); g.simulate(0.5, {}); } o.note = !!F.keepNote; o.toast = g.hud.toastEl.textContent; g.simulate(4, {}); o.u = g.character.uniforms.uKeeps.value.toArray(); return o; });
  assert(!got.early && got.note && /note, kept/i.test(got.toast) && got.u[0] > 0.9 && got.u[1] === 0, 'a place finished: ' + JSON.stringify(got));
  await ev(() => g.sandboxDo('sb-keeps', 'all')); const all = await run();
  assert(all.chain[0].length === 1 && all.chain[0][0] > 0.9 && !all.chain[1].length && !all.chain[2].length && all.breaths === 1, 'the breath: ' + JSON.stringify(all));
  assert(all.heavy[0].length === 1 && !all.heavy[1].length, 'the weight: ' + JSON.stringify(all));
  assert(all.dodge[0].length === 1 && !all.dodge[1].length && all.turned.length === 1, 'the note: ' + JSON.stringify(all));
  assert(all.lines === 4 && all.keep === none.keep * 2, 'the line: ' + JSON.stringify([none.lines, none.keep, all.lines, all.keep]));
  // how hard blows land
  const harm = await ev(() => { const o = {}; for (const k of ['light', 'softer', 'full']) { g.config.combat.harm = k; g.applyConfig(); g.player.heal(999); g.player.damage(20, 'x'); o[k] = +(g.player.health.max - g.player.health.current).toFixed(1); } g.player.heal(999); return o; });
  assert(harm.full === 20 && harm.softer === 12 && harm.light === 6, 'how hard blows land: ' + JSON.stringify(harm));
  // the journal, and the four taken home
  const home = await ev(() => {
    const E = g.encounters, V = g.village, out = {}; g.teleportTo(-10, 4, 0); for (let i = 0; i < 60 && !V.ready; i++) g.simulate(1, {}); const L = E.lore; L.stage = 'named';
    const act = (a) => { for (let i = 0; i < 80 && !(E.wait && E.wait.ask); i++) g.simulate(0.5, {}); if (!E.wait || !E.wait.ask) return null; const n = E.wait.ask.length; E.answer = a; E.wait = null; E._advance(); return n; };
    for (const [id, i] of [['oru', 0], ['hann', 1], ['brann', 0], ['darra', 1]]) {
      const p = V.people.find((q) => q.id === id); if (!p) { out[id] = 'nobody'; continue; } g.teleportTo(p.pos.x + 1.8, p.pos.z + 1); g.simulate(0.5, {});
      E.start(E.chat(p)); for (let k = 0; k < 80 && !(E.wait && E.wait.ask); k++) g.simulate(0.5, {}); const at = E.wait && E.wait.ask ? E.wait.ask.findIndex((q) => q.act === 'carried') : -1; if (at < 0) { out[id] = 'no option'; continue; }
      act(at); const n = act(i); for (let k = 0; k < 160 && E.script; k++) g.simulate(0.5, {}); out[id] = [n, !E.script, g.player.health.max];
    }
    E.deedCheck(); out.deed = L.deeds.includes('low'); out.left = ['oru', 'hann', 'brann', 'darra'].filter((id) => g.keeps.carried(id)); return out;
  });
  assert(home.oru[1] && home.hann[1] && home.brann[1] && home.darra[1] && home.darra[2] === 140 && home.deed && !home.left.length, 'taken home: ' + JSON.stringify(home));
  // the first post of the road (src/low/posts/home.js): silent, until he carries something; then out by it, and home
  const post = await ev(() => {
    const H = g.low.posts.home, P = g.low.posts, q = H.p, c = g.controller, o = {}, F = g.player.progress.flags, quiet = () => g.hud.toastEl.classList.remove('on'); g.sandbox = false; q.awake = false; delete F.lowPost_home;
    const stand = () => { g.teleportTo(q.x + Math.sin(q.yaw) * 1.3, q.z + Math.cos(q.yaw) * 1.3, q.yaw + Math.PI); g.simulate(0.3, {}); };
    const kept = ['keepNote', 'keepWeight', 'keepBreath', 'keepLine'].map((k) => [k, F[k]]); for (const [k] of kept) delete F[k]; stand(); quiet(); g.simulate(0.1, { press: ['interact'] }); g.simulate(1.6, {}); o.dead = [q.awake, P.chooser.open, g.hud.toastEl.textContent.includes('says nothing')];
    for (const [k, v] of kept) F[k] = v; for (let i = 0; i < 40 && !q.awake; i++) { quiet(); g.simulate(0.5, {}); } o.woke = q.awake && !!F.lowPost_home; g.sandbox = true;
    stand(); g.simulate(0.1, { press: ['interact'] }); g.simulate(1.8, {}); o.open = P.chooser.open; if (!o.open) return o; const i = P.chooser.list.findIndex((l) => l.id === 'house'); P.chooser.age = 1; P.chooser._go(i); g.simulate(5, {}, 1 / 30); o.there = [Math.hypot(c.pos.x - P.post('house').x, c.pos.z - P.post('house').z), g.input.enabled, c.locked, c.invulnerable];
    P._choose(P.post('house')); o.first = P.chooser.open && P.chooser.list[0].id; P.chooser.age = 1; P.chooser._go(0); g.simulate(5, {}, 1 / 30); o.back = [Math.hypot(c.pos.x - q.x, c.pos.z - q.z), g.input.enabled, c.locked, c.invulnerable]; return o;
  });
  assert(!post.dead[0] && !post.dead[1] && post.dead[2] && post.woke, 'the first post: ' + JSON.stringify(post));
  assert(post.open && post.there[0] < 4 && post.there[1] && !post.there[2] && !post.there[3] && post.first === 'home' && post.back[0] < 4 && post.back[1] && !post.back[2] && !post.back[3], 'out by it, and home: ' + JSON.stringify(post));
};
