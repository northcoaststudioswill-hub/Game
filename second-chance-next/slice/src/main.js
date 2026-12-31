/* The page. Order: the still picture is already showing; make the game; load what the first minute needs; compile; give the player the stick. */
import { createGame } from './core/game.js'; import { browserStorage } from './core/saves.js'; import rooms from '#rooms'; import './ui/style.css';
const root = document.getElementById('scn'), still = document.getElementById('still'), bar = still.querySelector('i'), words = still.querySelector('p');
const params = Object.fromEntries(new URLSearchParams(location.search)), fatal = m => { still.style.opacity = 1; root.append(still); words.textContent = m; };
/* the page may have been put inside somebody else's skeleton: set what a head would have */
if (!document.querySelector('meta[name=viewport]')) { const m = document.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width, initial-scale=1, viewport-fit=cover'; document.head.append(m); } document.documentElement.style.background = '#06070a';
let game; try { game = createGame({ params, storage: browserStorage(), build: __BUILD__ }); } catch (e) { console.error(e); fatal('This browser could not draw the game. It needs WebGL 2. ' + (e && e.message || '')); }
if (game) (async () => {
  window.SCN = game.hooks; game.roomNames = Object.keys(rooms); const { bus, render, input } = game; root.prepend(render.canvas); input.attach(render.canvas);
  bus.on('render.lost', () => fatal('The picture stopped. Your place was kept if the game said so. Load the page again to go on.')); addEventListener('error', e => game.errors.push(String(e.message))); addEventListener('unhandledrejection', e => game.errors.push(String(e.reason && e.reason.stack || e.reason)));
  try { await game.assets.load(game.assets.boot(), k => { bar.style.width = k * 70 + '%'; }); } catch (e) { fatal('Something did not arrive. Check the connection and load the page again. ' + e.message); return; }
  if (params.room) { const id = params.room, r = rooms[id]; if (!r) { const { menu } = await import('./core/rooms.js'); menu(root, rooms); still.remove(); return; } const { open } = await import('./core/rooms.js'); await open(game, id, await r()); } else game.flow.begin();
  /* nobody is ever seen in a body that is not his: Dez before the first picture, and the man by the truck before anybody can start */
  try { await game.people.ready(['dez']); bar.style.width = '85%'; } catch (e) { fatal('Something did not arrive. Check the connection and load the page again. ' + e.message); return; }
  await render.warm(); bar.style.width = '100%'; game.loop.step(1 / 60); if (params.manual === undefined) game.loop.start(); else game.loop.manual = true; if (game.loop.manual) still.remove(); else { still.style.opacity = 0; still.style.pointerEvents = 'none'; setTimeout(() => still.remove(), 700); } game.hooks.ready = true; bus.emit('game.ready');
  game.people.ready(Object.keys(game.content.cast)).then(() => render.prepare(), () => {});   // everybody else, while the first page is up; and what they are made of, so nobody's arrival is a stumble
})();
