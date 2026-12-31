/* UI: words and buttons over the picture. Owner: interface designer.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     ui.layer(name)       an element to draw in. From the back: 'world' (labels pinned to things) 'hud' 'touch' 'talk' 'minute' 'sheet' (the coat, the last pages) 'menu' 'note'
     ui.note(text, seconds, kind)      one short line at the top. kind 'bad' stays twelve seconds, and the pause menu goes on saying it
     ui.menu({ title, items: [{ label, value(), turn(dir), run(), help, level(), sure, card }], i, close, front, state() })
                          a list that works with pad, keys, mouse and touch. help: a line id, said under the list while that row is picked. level: 0..1, drawn as bars.
                          sure: asks once more before it runs. card: the id of a thing, drawn. A list opened from inside another comes back to it when it is closed. ui.menu(null) shuts everything
     ui.pin(element, x, y, z)          keep an element over a place in the street; it hides when that is behind you
     ui.hide(on)          for pictures
     ui.key(act)          an element: that action's button as it looks in the player's hand, or null on glass
     ui.u                 the size of ordinary text in pixels, from what is in the player's hand and the size of the window, times settings.text.
                          Never under 26 on a television with a pad, 18 at a desk, 16 on a phone at the smallest step. Size everything in em
     ui.draws             { talk, radio, pages }: what this department draws for the others
     ui.coat()            opens the coat: what he carries, what people told him, tonight's question. Emits coat.look(card id) for each thing the player has looked at
     ui.state()           what is on screen, as words. Works in Node: the menu and note are plain data first and drawn second. menu.beside: See, Hear, Reach, Pace, next to Start
   Settings it adds: bright 0.8..1.75, flash full | soft, fight 1..0.45 (how fast a fight goes, everybody in it), plate dark | solid | none (behind what is said). It carries out edges and captions too
   Classes anybody may use: .key (a button as it looks in your hand: dom.js), .slip (a thing you can do), .tape inside .say (a thing somebody says), .lab (a label on a thing)
   THE RULE OF THE LOOK: white paper is yours, what you can do or have written down. White on black is the world's. What you have picked turns into the paper.
   Reads talk, flow, minute, fight, act, saves. It never changes the game except by calling what they offer: answer(), next(), press(), menu runs and input.touch().
   All English comes from content/lines (data.line('id')) or from content. No marker, no arrow, no objective: the player may ask Nell.
   It must never say or show that an answer is right.
   Saves nothing. Emits coat.look, and for the sound department ui.move, ui.run, ui.turn (a value changed), ui.back, ui.paper (a thing turned over); listens for ui.close.
   pages.js the lists as data · view.js how they are drawn · talk.js what is said · coat.js · hud.js the street, a fight, sounds in words · last.js the name, the flash, the last press · front.js the first page · hand.js a pen · things.js what is in the coat */
import { makePages } from './pages.js'; import { el, key, dress } from './dom.js'; import { makeView } from './view.js'; import { makeTalkView } from './talk.js'; import { makeHud } from './hud.js'; import { makeLast } from './last.js'; import { makeFront } from './front.js';
const LAYERS = ['world', 'hud', 'touch', 'talk', 'minute', 'sheet', 'menu', 'note'];
export function install(game) {
  const { bus, input, settings, data } = game, L = data.line, head = game.headless; let menu = null, note = null, noteT = 0, bad = false, kept = '', keptT = 0, told = false, u = 18, dev = '', closing = null, running = null, asked = null, draw = () => {}, mark = null, parts = [];
  const rows = m => m.beside ? m.flat ||= m.items.concat(m.beside) : m.items;
  const U = {
    withButtons: true, draws: { talk: true, radio: true, pages: true },
    get u() { return u; }, get open() { return menu; }, get noted() { return note; }, get bad() { return bad; }, get kept() { return keptT > 0 ? kept : ''; }, get asked() { return asked; }, layer: () => null, pin() {}, hide() {},
    state: () => ({ menu: menu && { title: menu.title, at: menu.i, items: menu.items.map(i => i.label + (i.value ? ': ' + i.value() : '')), ...(menu.beside ? { beside: menu.beside.map(i => i.label) } : {}), ...(menu.kind ? { kind: menu.kind } : {}) }, note, kept: U.kept }),
    note(text, secs = 4, kind = '') { bad = kind === 'bad'; note = text; noteT = bad ? 12 : secs; draw(); },
    menu(m) { asked = null; if (!m) { menu = null; draw(); return; } const up = m.up || (closing ? closing.up : running && running.mine ? running : menu && menu.title === m.title && !m.root ? menu.up : null); menu = { i: 0, ...m }; menu.up = up; if (menu.front && !menu.beside) { menu.beside = pages.doors(); menu.mine = true; if (game.saves.latest()) for (const it of menu.items) if (it.label === L('restart')) it.sure = true; } menu.i = Math.max(0, Math.min(rows(menu).length - 1, menu.i)); draw(); },
    /* one step back. The first page is not left by going back */
    close() { const m = menu; if (!m || (m.front && !m.up)) return; bus.emit('ui.back'); asked = null; menu = null; closing = m; try { if (m.close) m.close(); } finally { closing = null; } if (m.up && (!menu || menu.root)) menu = m.up; draw(); }, back: () => U.close(),
    /* i: which row was touched */
    pick(i) { if (menu && i !== menu.i && i >= 0 && i < rows(menu).length) { menu.i = i; const again = asked; asked = null; if (again || !mark || !mark()) draw(); } },
    run(i, d = 0) { const m = menu; if (!m) return; if (i !== undefined) { if (i !== m.i) asked = null; m.i = i; } const it = rows(m)[m.i]; if (!it) return; bus.emit(m.kind === 'coat' ? 'ui.paper' : it.run ? 'ui.run' : 'ui.turn'); if (it.sure && asked !== it) { asked = it; draw(); return; } asked = null; running = m; try { if (it.run) it.run(); else if (it.turn) it.turn(d || 1); } finally { running = null; } draw(); },
    turn(i, d) { const m = menu; if (!m) return; m.i = i; const it = rows(m)[i]; if (it.turn) it.turn(d); draw(); },
    redraw: () => draw(),
    copy(c) { const no = () => U.note(L('code_select'), 6), yes = () => U.note(L('code_done'), 4); try { navigator.clipboard.writeText(c).then(yes, no); } catch (e) { no(); } },
    coat() { const s = game.minute.model, cards = game.store.cards(), seen = new Set(), look = id => { if (id && !seen.has(id)) { seen.add(id); bus.emit('coat.look', id); } };
      const m = { title: L('coat'), kind: 'coat', turned: false, question: s ? s.def.question : '', told: s ? s.lights() : [], items: cards.map(id => ({ label: data.card(id).name, value: () => data.card(id).line, card: id, run: () => { menu.turned = !menu.turned; look(id); } })), look, close: () => game.mode.pop('menu') }; game.mode.push('menu'); U.menu(m); if (cards.length) look(cards[0]); },
    fixed(dt) {
      if (note && (noteT -= dt) <= 0) { note = null; bad = false; draw(); } if (keptT > 0 && (keptT -= dt) <= 0) draw();
      const m = menu; if (m) {
        const at = m.i;
        const R = rows(m), n = R.length, it = R[m.i], side = m.kind === 'coat' || m.front || m.kind === 'things';
        if (m.kind === 'coat') { if (input.navX && n) { m.i = (m.i + input.navX + n) % n; m.turned = false; m.look(R[m.i].card); draw(); } else if (input.navY) { m.scroll = input.navY; draw(); } if (input.take('coat')) { U.close(); return; } }
        else if (n && side && (input.navX || input.navY)) { m.i = (m.i + (input.navX || input.navY) + n) % n; asked = null; draw(); } else if (n && input.navY) { m.i = (m.i + input.navY + n) % n; asked = null; draw(); } else if (n && input.navX && it && it.turn) { it.turn(input.navX); bus.emit('ui.turn'); draw(); }
        if (menu === m && m.i !== at) bus.emit('ui.move');
        if (input.take('ok')) U.run(); else if (input.take('back')) U.close(); return;
      }
      if ((game.mode.is('street') || game.mode.is('minute') && !game.minute.reading && !game.minute.eyesOf) && !game.flow.staging && input.take('coat')) U.coat();
      /* at a desk a click turns the page as well: there is nothing else it could mean while somebody is speaking */
      const T = game.talk.now; if (T && T.line && !T.stop && game.mode.is('talk') && input.device === 'keys' && input.take('press')) game.talk.next();
      for (let i = 0; i < parts.length; i++) if (parts[i].fixed) parts[i].fixed(dt);
    }, reset() { menu = null; note = null; asked = null; bad = false; keptT = 0; for (const p of parts) if (p.reset) p.reset(); draw(); }
  };
  const pages = U.pages = makePages(game, U); bus.on('ui.close', U.close);
  bus.on('flow.pause', on => { if (on) { const up = closing; closing = null; U.menu(pages.root()); closing = up; } else if (menu) { menu = null; asked = null; draw(); } }); bus.on('flow.ask_nell', s => { if (s) U.note('Nell: ' + s.goal, 6); });
  /* it says it kept your place only when it has read it back. When it cannot, it says so in full once, and after that in two words */
  bus.on('save.ok', r => { kept = pages.fill(L('kept'), { place: r.label }); keptT = 2.6; told = false; draw(); }); bus.on('save.failed', r => { if (told) { kept = L('not_kept'); keptT = 2.6; draw(); } else { told = true; U.note(L('save_' + r.why), 1, 'bad'); } });
  /* offered once more, once, to somebody who has just been knocked flat: that a fight can go slower. It is never called easier */
  let offered = false; bus.on('flow.up', () => { if (offered || settings.get('fight') < 1) return; offered = true; U.note(L('pace_again'), 7); });
  /* a slower fight: fewer steps for each second that passes, so everybody in it slows together and nothing else about it changes */
  { const loop = () => game.loop; let wrapped = false; bus.on('fight.begin', () => { if (wrapped || !loop()) return; wrapped = true; const plain = game.loop.advance; game.loop.advance = real => plain(game.mode.is('fight') ? real * settings.get('fight') : real); }); }
  if (head) return U;

  /* ---------- the page */
  const root = document.getElementById('scn'), lay = {}; for (const n of LAYERS) lay[n] = el('div', 'lay l-' + n, root); U.layer = n => lay[n]; U.root = root; U.hide = on => root.classList.toggle('noui', on);
  function size() {
    const h = innerHeight, w = innerWidth, k = settings.get('text'), d = input.device; dev = d; u = (d === 'touch' ? 17.3 : d === 'pad' ? Math.max(19.4, h * 0.026) : Math.max(19.4, h * 0.0205)) * k; root.style.setProperty('--u', u.toFixed(1) + 'px'); root.dataset.dev = d; root.dataset.plate = settings.get('plate'); root.classList.toggle('huge', u > Math.min(w, h) * 0.05); root.classList.toggle('still', settings.get('motion') === 'less');
    const b = settings.get('bright'); root.style.setProperty('--eye', b === 1 ? 'none' : `brightness(${b}) contrast(${(1 - (b - 1) * 0.16).toFixed(3)})`); for (const p of parts) if (p.size) p.size(); draw();
  }
  /* a press on a button of ours is also what lets a browser make a sound, and says what is in the player's hand: but only once the press is over, or the button would be drawn again under it */
  let finger = false; root.addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; bus.emit('input.gesture'); }, true); root.addEventListener('click', e => { bus.emit('input.gesture'); if (e.detail) input.setDevice(finger ? 'touch' : 'keys'); }); root.addEventListener('mousedown', e => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault(); });
  if (matchMedia('(hover: none) and (pointer: coarse)').matches) input.setDevice('touch');
  U.key = act => key(input, act); const eye = new MutationObserver(L => { for (const m of L) for (const e of m.addedNodes) if (e.nodeType === 1) { if (e.classList.contains('key')) dress(input, e); else for (const k of e.querySelectorAll('.key:not([aria-label])')) dress(input, k); } }); for (const n of ['world', 'minute']) eye.observe(lay[n], { childList: true, subtree: true });
  const pins = []; U.pin = (e, x, y, z) => { const p = pins.find(q => q.e === e); if (p) { p.x = x; p.y = y; p.z = z; } else pins.push({ e, x, y, z, vis: true }); };
  const proj = U.proj = { x: 0, y: 0 }; U.project = (x, y, z) => { const m = game.cam.three.matrixWorldInverse.elements, p = game.cam.three.projectionMatrix.elements, vx = m[0] * x + m[4] * y + m[8] * z + m[12], vy = m[1] * x + m[5] * y + m[9] * z + m[13], vz = m[2] * x + m[6] * y + m[10] * z + m[14]; if (vz > -0.1) return false; proj.x = (vx * p[0] / -vz * 0.5 + 0.5) * root.clientWidth; proj.y = (0.5 - vy * p[5] / -vz * 0.5) * root.clientHeight; return true; };
  const view = makeView(game, U); parts = [makeTalkView(game, U), makeHud(game, U), makeLast(game, U), makeFront(game, U)]; draw = view.draw; mark = view.mark;
  bus.on('input.device', size); bus.on('settings.change', size); addEventListener('resize', size); if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  U.frame = (alpha, real) => {
    if (dev !== input.device) size(); for (let i = 0; i < pins.length; i++) { const p = pins[i], v = U.project(p.x, p.y, p.z); if (v) p.e.style.transform = `translate(${proj.x | 0}px, ${proj.y | 0}px)`; if (v !== p.vis) { p.vis = v; p.e.style.visibility = v ? '' : 'hidden'; } }
    view.frame(); for (let i = 0; i < parts.length; i++) if (parts[i].frame) parts[i].frame(alpha, real);
  };
  size(); return U;
}
