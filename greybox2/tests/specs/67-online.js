// Online play: room codes over NCNet (the local transport here: two tabs of one browser), friends as characters,
// the host's enemies and pickups shared.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// both pages run a few frames, with real time between (the net uses real timers)
async function both(a, b, secs) { for (let i = 0; i < Math.ceil(secs * 10); i++) { await a.step(0.1); await b.step(0.1); await wait(25); } }
const CFG = { modules: { online: true, health: true }, things: [
  { type: 'enemy', kind: 'grunt', at: [6, 0, -16], route: [] }, { type: 'pickup', what: 'coin', at: [-4, 0, 4], n: 3 }], missions: [], triggers: [] };

// A stand-in for the artifact room capability (presence only, as Viewers get it), between tabs.
const MOCK_ROOM = () => {
  const me = Math.random().toString(36).slice(2);
  window.claude = { use: async (n) => n !== 'room' ? null : {
    connected: () => true,
    join: async (name) => {
      const ch = new BroadcastChannel('mockroom:' + name), peers = new Map(), fns = [];
      let mine = {};
      const view = () => [...peers.values()];
      const tell = (c) => setTimeout(() => fns.forEach((f) => f(Object.assign({ peers: view(), joined: [], left: [], updated: [] }, c))), 0);
      ch.onmessage = (e) => {
        const m = e.data;
        if (m.bye) { const p = peers.get(m.id); peers.delete(m.id); if (p) tell({ left: [p] }); return; }
        const had = peers.has(m.id), p = { peer: m.id, isMe: false, presence: m.pr };
        peers.set(m.id, p); tell(had ? { updated: [p] } : { joined: [p] });
        if (!had) ch.postMessage({ id: me, pr: mine });
      };
      return {
        name, connected: () => true, peers: view,
        presence: async (patch) => { mine = Object.assign({}, mine, JSON.parse(JSON.stringify(patch))); window.PRESENCE_BYTES = Math.max(window.PRESENCE_BYTES || 0, JSON.stringify(mine).length); ch.postMessage({ id: me, pr: mine }); },
        onPeers: (f) => { fns.push(f); return () => fns.splice(fns.indexOf(f), 1); },
        emit: async () => { throw Object.assign(new Error('not permitted'), { code: 'not_permitted' }); },
        leave: async () => { ch.postMessage({ bye: true, id: me }); ch.close(); }
      };
    } } };
};
module.exports = { query: '?', config: CFG, tests: [
  { name: 'NCNet by itself: host gets a code, a friend joins with it, state and messages go both ways, a wrong code is refused', run: async (t) => {
    const b = await t.twin();
    const code = await t.ev(async () => {
      const net = window.TN = await NCNet.host({ game: 'spec', name: 'Sam', transport: 'local' });
      window.GOT = []; net.on('ping', (d, from) => GOT.push([d, from]));
      return net.code;
    });
    const j = await b.ev(async (c) => {
      const net = window.TN = await NCNet.join(c.toLowerCase(), { game: 'spec', name: 'Ali', transport: 'local' });
      window.GOT = []; net.on('pong', (d, from) => GOT.push([d, from]));
      net.set({ hp: 7 });
      return { host: net.host() && net.host().name, peers: net.peers().length, code: net.code };
    }, code);
    await wait(300);
    const a1 = await t.ev(() => ({ peers: TN.peers().map((p) => [p.name, p.isHost, p.st.hp || 0]).sort() }));
    await b.ev(() => TN.send('ping', { n: 1 }));
    await t.ev(() => { TN.send('pong', 'all'); TN.send('pong', 'just you', TN.peers().find((p) => !p.isMe).id); TN.send('pong', 'nobody', 'someone-else'); });
    await wait(200);
    const a2 = await t.ev(() => GOT.map((g) => g[0]));
    const b2 = await b.ev(() => GOT.map((g) => g[0]));
    const bad = await b.ev(() => NCNet.join('ZZZZ', { game: 'spec', transport: 'local' }).then(() => 'joined', (e) => e.message));
    await t.ev(() => TN.leave());
    await wait(300);
    const b3 = await b.ev(() => ({ alive: TN.alive }));
    t.ok(/^[A-Z]{4}$/.test(code) && j.host === 'Sam' && j.peers === 2 && j.code === code, 'joined ' + JSON.stringify({ code, j }));
    t.ok(JSON.stringify(a1.peers) === JSON.stringify([['Ali', false, 7], ['Sam', true, 0]]), 'host sees both ' + JSON.stringify(a1));
    t.ok(a2.length === 1 && a2[0].n === 1 && JSON.stringify(b2) === '["all","just you"]', 'messages ' + JSON.stringify({ a2, b2 }));
    t.ok(bad === 'No game with that code', 'wrong code ' + bad);
    t.ok(b3.alive === false, 'host leaving ends it ' + JSON.stringify(b3));
  } },
  { name: 'in a Claude artifact it plays over the room (presence only, so Viewers can play too)', run: async (t) => {
    const b = await t.twin();
    await t.ev(MOCK_ROOM); await b.ev(MOCK_ROOM);
    const code = await t.ev(async () => { const net = window.TN = await NCNet.host({ game: 'spec', name: 'Sam' }); window.GOT = []; net.on('ping', (d) => GOT.push(d)); return net.code + ':' + net.transport; });
    const j = await b.ev(async (c) => { const net = window.TN = await NCNet.join(c, { game: 'spec', name: 'Ali' }); net.set({ hp: 3 }); net.send('ping', 1); net.send('ping', 2); return net.transport + ':' + (net.host() && net.host().name); }, code.split(':')[0]);
    await wait(300);
    const a = await t.ev(() => ({ peers: TN.peers().map((p) => p.name + (p.st.hp || '')).sort(), got: GOT, bytes: PRESENCE_BYTES }));
    await t.ev(() => TN.leave()); await wait(200);
    const alive = await b.ev(() => TN.alive);
    t.ok(/:room$/.test(code) && j === 'room:Sam', 'room transport ' + code + ' ' + j);
    t.ok(JSON.stringify(a.peers) === '["Ali3","Sam"]' && JSON.stringify(a.got) === '[1,2]' && a.bytes < 4096, 'state and messages ' + JSON.stringify(a));
    t.ok(alive === false, 'host left ends it');
  } },
  { name: 'in a game: the Online sheet hosts, a friend joins by code and appears as a named character that follows them', run: async (t) => {
    const b = await t.twin();
    await t.ev(() => { greybox.kit.onlineTransport('local'); greybox.kit.onlineOpen(); });
    await t.ev(() => { document.querySelector('#onlineSheet [data-f="name"]').value = 'Sam'; document.querySelector('#onlineSheet [data-a="host"]').click(); });
    await wait(200);
    const code = await t.ev(() => document.querySelector('#onlineSheet .code') && document.querySelector('#onlineSheet .code').textContent);
    await b.ev(() => greybox.kit.onlineTransport('local'));
    const joined = await b.ev((c) => greybox.kit.onlineJoin(c, 'Ali').then((n) => !!n), code);
    await b.ev(() => greybox.gb.motion.teleport(greybox.kit.hero, 5, 0, 2));
    await both(t, b, 1.5);
    const a = await t.ev(() => {
      const f = greybox.gb.character.ALL.find((c) => c.netPlayer);
      return { players: greybox.kit.onlinePlayers().map((p) => p.name).sort(), friend: f && [f.state.pos.x, f.state.pos.z], label: [...document.querySelectorAll('#labels span')].some((s) => s.textContent === 'Ali'),
        list: document.querySelector('#onlineSheet ul').textContent };
    });
    await b.ev(() => greybox.gb.motion.teleport(greybox.kit.hero, -6, 0, -3));
    await both(t, b, 1.5);
    const a2 = await t.ev(() => { const f = greybox.gb.character.ALL.find((c) => c.netPlayer); return [f.state.pos.x, f.state.pos.z]; });
    await b.ev(() => greybox.kit.onlineLeave());
    await both(t, b, 0.6);
    const gone = await t.ev(() => greybox.gb.character.ALL.filter((c) => c.netPlayer).length);
    t.ok(/^[A-Z]{4}$/.test(code) && joined, 'hosted and joined ' + code);
    t.ok(JSON.stringify(a.players) === '["Ali","Sam"]' && a.label && /Ali/.test(a.list), 'players ' + JSON.stringify(a));
    t.ok(a.friend && Math.hypot(a.friend[0] - 5, a.friend[1] - 2) < 0.8, 'friend where they are ' + JSON.stringify(a.friend));
    t.ok(Math.hypot(a2[0] + 6, a2[1] + 3) < 0.8, 'friend follows ' + JSON.stringify(a2));
    t.ok(gone === 0, 'friend gone when they leave ' + gone);
  } },
  { name: 'the host runs the enemies and pickups: a friend sees them, hits them through the host, and a coin taken is gone for both', run: async (t) => {
    const b = await t.twin();
    await t.ev(() => greybox.kit.onlineTransport('local')); await b.ev(() => greybox.kit.onlineTransport('local'));
    const code = await t.ev(() => greybox.kit.onlineHost('Sam').then((n) => n.code));
    await b.ev((c) => greybox.kit.onlineJoin(c, 'Ali'), code);
    // the host's grunt walks somewhere; the friend's copy follows
    await t.ev(() => { const e = greybox.gb.character.ALL.find((c) => c.enemy); greybox.gb.motion.teleport(e, 2, 0, -9); });
    await both(t, b, 1.5);
    const seen = await b.ev(() => { const e = greybox.gb.character.ALL.find((c) => c.enemy); return [e.state.pos.x, e.state.pos.z, !!e.net]; });
    const real = await t.ev(() => { const e = greybox.gb.character.ALL.find((c) => c.enemy); return [e.state.pos.x, e.state.pos.z, !!e.net]; });
    // the friend hits it: the host's grunt is hurt
    await b.ev(() => { const e = greybox.gb.character.ALL.find((c) => c.enemy); greybox.gb.health.damage(e, 12, greybox.kit.hero); });
    await both(t, b, 0.8);
    const hp = await t.ev(() => { const e = greybox.gb.character.ALL.find((c) => c.enemy); return greybox.kit.health(e).hp + '/' + greybox.kit.health(e).max; });
    const hpB = await b.ev(() => { const e = greybox.gb.character.ALL.find((c) => c.enemy); return greybox.kit.health(e).hp; });
    // the friend takes the coin
    await b.ev(() => greybox.gb.motion.teleport(greybox.kit.hero, -4, 0, 4));
    await both(t, b, 1.5);
    const coins = await t.ev(() => greybox.kit.pickups().filter((p) => p.what === 'coin').length);
    const coinsB = await b.ev(() => ({ left: greybox.kit.pickups().filter((p) => p.what === 'coin').length, money: greybox.kit.money() }));
    // the host's grunt hitting the friend's character hurts the friend
    const before = await b.ev(() => greybox.kit.health().hp);
    await t.ev(() => { const f = greybox.gb.character.ALL.find((c) => c.netPlayer), e = greybox.gb.character.ALL.find((c) => c.enemy); greybox.gb.health.damage(f, 9, e); });
    await both(t, b, 0.6);
    const after = await b.ev(() => greybox.kit.health().hp);
    t.ok(seen[2] && !real[2] && Math.hypot(seen[0] - real[0], seen[1] - real[1]) < 1.2 && Math.hypot(real[0], real[1] + 16) > 3, 'friend sees the grunt where the host has it ' + JSON.stringify({ seen, real }));
    t.ok(/^\d+(\.\d+)?\//.test(hp) && +hp.split('/')[0] <= +hp.split('/')[1] - 12 && hpB === +hp.split('/')[0], 'hit through the host ' + hp + ' friend sees ' + hpB);
    t.ok(coins === 0 && coinsB.left === 0 && coinsB.money >= 3, 'coin gone for both ' + JSON.stringify({ coins, coinsB }));
    t.ok(after <= before - 9, 'hurt by the host\'s grunt ' + before + ' -> ' + after);
  } },
] };
