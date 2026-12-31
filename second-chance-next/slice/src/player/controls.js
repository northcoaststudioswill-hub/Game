/* PLAYER: changing the buttons. A list like any other (ui.menu), reached from the pause menu: eight actions, each shows what it is on now, in the
   words of whatever is in the player's hands. Choose one, press the button you want. If something else was on it, the two change places, so
   nothing is ever left without a button. The interface may draw this better; the list is player.controls() */
import { ACTIONS } from '../core/input.js';
export function makeControls(game) {
  const { input, settings, bus, data } = game, L = id => data.line(id); let waiting = '', shut = 0, row = 0;
  const round = v => Math.round(v * 100) / 100, near = (l, v) => { let b = 0; for (let i = 0; i < l.length; i++) if (Math.abs(l[i] - v) < Math.abs(l[b] - v)) b = i; return b; };
  const pick = (label, key, list, show) => ({ label: L(label), value: () => show(settings.get(key)), turn: d => settings.set(key, list[Math.max(0, Math.min(list.length - 1, near(list, settings.get(key)) + d))]) });
  /* the one that has to move over gets the button that has just been given up */
  function bind(a, dev, code) { const m = dev === 'key' ? input.moveKeys.indexOf(code) : -1; if (m >= 0 && input.bindOf(a).key[0]) input.moveKey(m, input.bindOf(a).key[0]); const mine = input.bindOf(a)[dev].slice(), other = ACTIONS.find(n => n !== a && input.bindOf(n)[dev].includes(code)); input.rebind(a, dev, code); if (other && !input.bindOf(other)[dev].length && mine.length) { const keep = mine.find(c => c !== code); if (keep !== undefined) input.rebind(other, dev, keep); } }
  /* the same for the four keys he walks with */
  function step(i, code) { const old = input.moveKeys[i], k = input.moveKeys.indexOf(code), other = ACTIONS.find(n => input.bindOf(n).key.includes(code)); if (/^(Arrow|Mouse)/.test(code)) return; if (k >= 0) input.moveKey(k, old); input.moveKey(i, code); if (other) input.rebind(other, 'key', old); }
  function open(at = 0) {
    const items = ACTIONS.map((a, i) => ({ label: L('act_' + a), value: () => waiting === a ? L('buttons_wait') : input.device === 'touch' ? '' : input.label(a), run() { if (input.device === 'touch') return; waiting = a; row = i; input.catchNext((dev, code) => { waiting = ''; if (!(code === 'Escape' && a !== 'pause')) bind(a, dev, code); shut = 3; game.ui.menu(menu(i)); }); } })); const moves = input.device !== 'keys' ? [] : ['move_up', 'move_left', 'move_down', 'move_right'].map((id, i) => ({ label: L(id), value: () => waiting === id ? L('buttons_wait') : input.keyName(input.moveKeys[i]), run() { waiting = id; row = items.length + i; input.catchNext((dev, code) => { waiting = ''; if (dev === 'key' && code !== 'Escape') step(i, code); shut = 3; game.ui.menu(menu(items.length + i)); }); } })); let list = items.concat(moves,
     
      pick('speed_pad', 'pad', [0.4, 0.55, 0.7, 0.85, 1, 1.2, 1.4, 1.7, 2], v => v.toFixed(2)), pick('speed_mouse', 'mouse', [0.3, 0.45, 0.6, 0.8, 1, 1.25, 1.5, 2, 3], v => v.toFixed(2)), pick('deadzone', 'deadzone', [0.05, 0.08, 0.12, 0.16, 0.2, 0.25, 0.3, 0.35], v => Math.round(v * 100) + '%'), pick('rumble', 'rumble', [0, 0.5, 1], v => L('rumble_' + round(v * 2))),
      { label: L('invert_x'), value: () => L(settings.get('invertX') ? 'invert_yes' : 'invert_no'), turn: () => settings.set('invertX', !settings.get('invertX')) }, { label: L('buttons_reset'), run: () => input.unbind() }, { label: L('buttons_back'), run: () => bus.emit('ui.close') });
    const menu = i => ({ title: L('buttons'), i, items: list, close }); return menu(at);
  }
  /* the press that was being caught may also be "back": then this list is still wanted */
  function close() { if (waiting) { waiting = ''; input.catchNext(null); } if (shut > 0) { game.ui.menu(open(row)); return; } if (game.paused) bus.emit('flow.pause', true); else game.mode.pop('menu'); }
  bus.on('flow.pause', on => {
    if (!on && shut > 0) { game.flow.pause(true); game.ui.menu(open(row)); return; } const ui = game.ui; if (!ui || ui.withButtons || !ui.menu) return; ui.withButtons = true; const inner = ui.menu;
    ui.menu = m => { if (m && m.title === L('pause') && !m.items.some(i => i.buttons)) m.items.splice(Math.max(1, m.items.length - 1), 0, { label: L('buttons'), buttons: true, run: () => ui.menu(open()) }); inner(m); };
  });
  const show = () => { if (!game.paused) game.mode.push('menu'); game.ui.menu(open()); }; show.bind = bind; show.tick = () => { if (shut > 0) shut--; }; show.waiting = () => waiting; return show;
}
