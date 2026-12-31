// THROUGH THE DOORS AND BACK (Pip). Until the levels exist, every door leads to one small terrace (levels/beyond.js); who comes back finds the town as if the level were cleared.
export default function (G) {
  let busy = false; const wait = ms => new Promise(r => setTimeout(r, ms)), veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;opacity:0;transition:opacity .28s ease-in;background:radial-gradient(circle at 50% 45%,#bff3e6,#2f9d94 55%,#0b4a4f)'; document.body.append(veil);
  async function through(level, after) { if (busy) return; busy = true; G.ui.prompt?.(null); veil.style.opacity = 1; await wait(G.TEST ? 0 : 320); try { await G.game.startLevel(level); after?.(); } catch (e) { console.error('door', level, e); } if (!G.TEST) for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); veil.style.transition = 'opacity .6s ease-out'; veil.style.opacity = 0; setTimeout(() => { veil.style.transition = 'opacity .28s ease-in'; busy = false; }, 650); }
  G.events.on('town:door', ({ id }) => { if (busy || !G.town.open(id)) return; G.town.from = id; through('beyond'); });
  G.events.on('beyond:back', () => { const id = G.town.from; through('town', () => setTimeout(() => G.town.clear(id), G.TEST ? 0 : 1500)); });   // he first sees where he stands, then it becomes bright
  G.events.on('state', e => { if (e.state === 'title' && G.booted && !busy) { G.town.from = null; G.game.state = 'boot'; through('town'); } });
}
