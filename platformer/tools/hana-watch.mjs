// NODE=1 CLUMSY=1 node --import ./tools/hana-watch.mjs tools/bot.mjs wrecks     Looks over the bot's shoulder: what does it cost when it goes wrong? One line per fall, hit, death. (Hana)
//   wait: seconds from the last firm ground until he plays again.  back: metres between where he slipped and where he stands again.  turned: degrees the picture differs from the way he was running.
let g = null; const LOG = globalThis.WRONG = [];
Object.defineProperty(globalThis, 'G', { configurable: true, get: () => g, set(v) { g = v; if (v?.events) hook(v); } });
function hook(G) {
  const st = { pos: null, t: 0, run: 0 }, em = G.events.emit.bind(G.events); let dead = null, hurt = null; const at = p => p.toArray().map(v => +v.toFixed(0)).join(','), wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), T = () => G.time.t;
  let hl = 0; const see = () => { const P = G.player; /* HELP=1: whoever sees the bubble goes to it, after a second and a half */ if (process.env.HELP && P?.help?.on && !P.help.riding) { if ((hl += 1 / 120) > 1.5) { hl = 0; P.pos.copy(P.help.pos).y -= 1; } } else hl = 0; if (P?.grounded && G.game.state === 'playing') { (st.pos ??= P.pos.clone()).copy(P.pos); st.t = T(); if (P.speed > 3) st.run = G.cam.yaw; } if (hurt && P && !['hurt', 'dead'].includes(P.state)) { LOG.push({ n: 'hit', at: hurt.at, wait: +(T() - hurt.t).toFixed(2) }); hurt = null; } };
  G.events.emit = (n, d) => { try {
    if (n === 'player:respawn') { const P = G.player, o = { n: d?.soft ? 'fall' : 'death', at: st.pos && at(st.pos), wait: +(T() - (d?.soft ? st.t : dead?.t ?? st.t)).toFixed(2), back: st.pos ? +P.pos.distanceTo(d?.soft ? st.pos : dead?.pos || st.pos).toFixed(0) : 0, turned: Math.round(Math.abs(wrap(G.cam.yaw - st.run)) * 57.3) }; if (!d?.soft && dead) o.reason = dead.reason; LOG.push(o); hurt = null; }
    if (n === 'help' && d.step === 'take') LOG.push({ n: d.gold ? 'gold' : 'bubble', at: at(d.pos), wait: 0 }); if (n === 'player:death') { dead = { t: d.reason === 'fall' ? st.t : T(), pos: st.pos?.clone(), reason: d.reason }; }
    if (n === 'player:hurt' && !d?.fall && G.player.health > 0) hurt ??= { t: T(), at: at(G.player.pos) };
  } catch (e) { LOG.push({ n: 'watch', e: e.message }); } return em(n, d); };
  const add = () => { const s = { name: 'watch', step: see }; if (Array.isArray(G.systems)) G.systems.push(s); }; let done = false; Object.defineProperty(G, 'booted', { configurable: true, get: () => done, set(v) { done = v; if (v) add(); } });
}
process.on('exit', () => { const by = {}; for (const e of LOG) { const k = e.n; (by[k] ??= []).push(e); } for (const k in by) { const w = by[k].map(e => e.wait).sort((a, b) => a - b); console.log(`WRONG ${k}: ${w.length} times, wait middle ${w[w.length >> 1]} s, longest ${w.at(-1)} s`); } for (const e of LOG) if (process.env.ALL || e.n !== 'hit' || e.wait > .8) console.log('  ', JSON.stringify(e)); });
