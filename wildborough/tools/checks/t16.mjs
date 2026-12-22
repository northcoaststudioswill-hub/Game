// Controller test: two simulated Xbox pads (standard Gamepad API mapping) driving the real input layer,
// dialogue menus, the device, the code box and the title lobby. No real browser or real pad is involved.
const mkEl = () => {
  const cls = new Set(), kids = [];
  const el = { style: { setProperty() {} }, dataset: {}, children: kids, _html: undefined, value: '', readOnly: false,
    classList: { add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), toggle: (c, on) => (on === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : on ? cls.add(c) : cls.delete(c)), contains: (c) => cls.has(c) },
    addEventListener(ev, fn) { (this._ev || (this._ev = {}))[ev] = fn; }, appendChild(c) { kids.push(c); c.parent = this; return c; }, remove() { this.removed = true; },
    querySelector(q) { if (q === 'h3' || q === 'p') return this['_' + q] || (this['_' + q] = mkEl()); if (q === '.cb-card') return this._card || (this._card = mkEl()); if (q === 'textarea') return this._ta || (this._ta = mkEl()); if (q.startsWith('.cb-')) { const b = this['_' + q] || (this['_' + q] = mkEl()); b.click = () => b._ev && b._ev.click && b._ev.click({ stopPropagation() {} }); return b; } return null; },
    querySelectorAll() { return []; }, focus() {}, select() {}, scrollIntoView() {}, set innerHTML(v) { this._inner = v; }, get innerHTML() { return this._inner || ''; } };
  return el;
};
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: (t) => Object.assign(mkEl(), { getContext: () => ctx2d, width: 0, height: 0 }), execCommand() {} };
globalThis.addEventListener = () => {};
const pads = [null, null, null, null];
const mkPad = (i) => ({ index: i, id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
try { navigator.getGamepads = () => pads; } catch (e) { Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => pads }, configurable: true }); }
const W = new URL('../../src', import.meta.url).pathname;
const { Input } = await import(W + '/input/input.js');
const { Dialogue } = await import(W + '/ui/dialogue.js');
const { Device } = await import(W + '/ui/device.js');
const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const input = new Input({ addEventListener() {} });
pads[0] = mkPad(0); pads[1] = mkPad(1);
const log = [];
const g = { ui: mkEl(), audio: { sfx() {}, init() {} }, toast: (p, t) => log.push(`toast ${p ? p.slot : '-'} ${t}`), state: { day: 3, hour: 10, funds: 100, settings: {} }, views: { mode: 'dynamic' }, players: [] };
const mkP = (slot, source) => ({ slot, source, name: slot ? 'Sam' : 'Will', game: g, input: input.state(source), loc: 'world', pos: { x: 0, z: 0 } });
const p0 = mkP(0, 'pad0'), p1 = mkP(1, 'pad1'); g.players = [p0, p1];
const dlg = new Dialogue(g), dev = new Device(g); dlg.npcOptions = () => {}; // the real one needs a full resident g.dialogue = dlg; g.device = dev;
// real tabs, but rows that need the full game fall back to a list of 12 plain rows so navigation can still be checked
const realRows = dev.rows.bind(dev); let fallback = 0;
dev.rows = (p, tab) => { if (tab === 'zz') return Array.from({ length: 5 }, (_, i) => ({ label: `zz ${i}`, fn: () => log.push(`row zz ${i} by ${p.slot}`) })); try { return realRows(p, tab); } catch (e) { fallback++; return Array.from({ length: 12 }, (_, i) => ({ label: `${tab} ${i}`, fn: () => log.push(`row ${tab} ${i} by ${p.slot}`) })); } };
dev.render = () => {};
const frame = (dt = 1 / 60) => { input.poll(dt); for (const p of g.players) { p.input = input.state(p.source); p.uiGrace = Math.max(0, (p.uiGrace || 0) - dt); } dev.update(dt); dlg.update(dt); };
const press = (pi, b, hold = 2) => { pads[pi].buttons[b] = { pressed: true, value: 1 }; for (let i = 0; i < hold; i++) frame(); pads[pi].buttons[b] = { pressed: false, value: 0 }; frame(); };
const idle = (n = 20) => { for (let i = 0; i < n; i++) frame(); };
const ok = (name, cond) => { console.log((cond ? 'PASS ' : 'FAIL ') + name); if (!cond) process.exitCode = 1; };

// --- the device, both players at once
idle(); press(0, B.START); idle(12);
ok('Start opens P1 device only', p0.menuOpen && !p1.menuOpen);
press(1, B.START); idle(12);
ok('P2 Start opens P2 device too', p1.menuOpen);
const t0 = dev.ui[0].tab; press(0, B.RB); ok('RB next tab for P1 only', dev.ui[0].tab !== t0 && dev.ui[1].tab === t0);
press(0, B.LB); ok('LB back to the first tab', dev.ui[0].tab === t0);
press(0, B.RIGHT); const t1 = dev.ui[0].tab; ok('D-pad right also changes tab', t1 !== t0);
pads[0].axes[0] = -0.95; idle(3); pads[0].axes[0] = 0; idle(3); ok('stick flick left changes tab once', dev.ui[0].tab === t0);
dev.ui[0].tab = 'help'; dev.ui[0].sel = 0; press(0, B.DOWN); press(0, B.DOWN); ok('D-pad down moves selection (help tab)', dev.ui[0].sel === 2);
pads[0].axes[1] = -0.9; for (let i = 0; i < 30; i++) frame(); pads[0].axes[1] = 0; idle(2);
ok('holding the stick up repeats (wraps through the list)', dev.ui[0].sel !== 2);
const nHelp = dev.rows(p0, 'help').length; dev.ui[0].sel = 0; press(0, B.RT); ok(`RT pages down 6 (help has ${nHelp} rows)`, dev.ui[0].sel === Math.min(6, nHelp - 1));
press(0, B.LT); ok('LT pages back up', dev.ui[0].sel === 0);
dev.ui[1].tab = 'zz'; dev.ui[1].sel = 3; press(1, B.A); ok('P2 A activates their own row', log.some((l) => l === 'row zz 3 by 1'));
press(0, B.B); ok('B closes P1 device, P2 still open', !p0.menuOpen && p1.menuOpen);
press(1, B.START); ok('Start closes P2 device', !p1.menuOpen);
idle(20);

// --- a dialogue menu with a shop quantity and a disabled option
let picked = null, qty = 1;
p0.dialog = { kind: 'npc', title: 'Teddy', text: 'Hi', sel: 0, options: [{ label: 'Chat', fn: () => (picked = 'chat') }, { label: 'Tea', alt: () => qty--, fn: () => qty++ }, { label: 'Closed', disabled: 'The café opens at 7.', fn: () => (picked = 'bad') }, { label: 'Bye', fn: () => dlg.close(p0) }] };
idle(12); press(0, B.DOWN); ok('dialogue D-pad down', p0.dialog.sel === 1);
press(0, B.RIGHT); press(0, B.LEFT); press(0, B.LEFT); ok('D-pad left/right change the quantity', qty === 0);
pads[0].axes[0] = 0.9; idle(4); pads[0].axes[0] = 0; idle(2); ok('a stick flick right also changes it', qty === 1);
press(0, B.DOWN); press(0, B.A); ok('A on a disabled option says why and does nothing', picked === null && log.some((l) => l.includes('opens at 7')));
press(0, B.UP); press(0, B.UP); press(0, B.X); ok('X also confirms', picked === 'chat');
const shop = { kind: 'shop', title: 'Shop', text: '', sel: 0, options: [{ label: 'a', fn() {} }], prev: p0.dialog }; p0.dialog = shop; idle(12);
press(0, B.B); ok('B in a shop goes back to the conversation', p0.dialog && p0.dialog.title === 'Teddy');
press(0, B.B); ok('B again closes it', !p0.dialog);
p1.dialog = { kind: 'npc', title: 'Bettina', text: '', sel: 0, options: [{ label: 'x', fn() {} }, { label: 'y', fn() {} }] }; idle(12);
press(1, B.DOWN); ok('P2 navigates their own dialogue while P1 is free', p1.dialog.sel === 1 && !p0.dialog);
press(1, B.B); idle(20);

// --- the code box (save code / playtest report) used to be mouse-only
press(0, B.START); idle(12);
dev.codeBox(p0, 'Your save code', 'Copy this', 'WB1:abc', null); idle(15);
ok('code box freezes the player', p0.uiBox === true);
press(0, B.B); ok('B closes the code box but leaves the device open', !dev.box && p0.menuOpen && !p0.uiBox);
let imported = null; dev.codeBox(p0, 'Import', 'Paste', '', (t) => (imported = t, true), {}); idle(15);
dev.box._ta.value = 'WB1:xyz'; press(0, B.A); ok('A presses Import', imported === 'WB1:xyz' && !dev.box);
dev.codeBox(p1, 'Note', '', '', () => true, { ok: 'Save note' }); idle(15); press(0, B.B);
ok("P1's B doesn't close P2's box", !!dev.box && dev.box.owner === p1);
press(1, B.B); ok("P2's B closes it", !dev.box);
press(0, B.B); idle(20);

// --- unplugging a pad mid-menu
press(0, B.START); idle(12); pads[0] = null; idle(5); ok('a disconnected pad leaves no buttons stuck', !Object.values(input.state('pad0').held).some(Boolean));
pads[0] = mkPad(0); idle(5); press(0, B.B); ok('plugging it back in, B still closes the device', !p0.menuOpen);

// --- title lobby
const title = (await import('node:fs')).readFileSync(W + '/ui/title.js', 'utf8');
ok('title: player 2 can leave the lobby with their own B', /inp\.state\(this\.joined\[1\]\)\.pressed\.back/.test(title));
console.log('tabs that needed the stand-in rows:', fallback ? 'some (full game not loaded)' : 'none');
