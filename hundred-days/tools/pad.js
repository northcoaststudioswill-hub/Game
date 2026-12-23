// A controller made of nothing, for the tools that play the game (put in the page before anything else).
//
// Tools write to window.__pad as if the layout were the standard one: buttons[0] is "act" out and about and A in a menu,
// buttons[2] is "strike", and so on. What the game sees is whatever the player's layout says that is, so every tool plays
// under every layout without knowing. Set __sim.raw = true to press the real buttons instead.
//
//   __press(i, ms)            press and let go
//   __sim.drift = [x, y, x, y]    what the sticks say when nobody touches them (added to whatever is written)
//   __sim.worn = { rest, max }    triggers that never quite let go, or never quite arrive
//   __sim.wire = 'linux'          an unmapped controller, the way Firefox reports one; 'odd': one nobody knows
//   __unplug(k) / __plug(k)       k: 0 or 1. __pad2 is the second controller, unplugged to begin with
//   __blur() / __focus()          the window goes away, and comes back
//   __layout(name)                'standard' | 'adventure' | 'left' | 'mixed' (everything somewhere else)
(() => {
  const make = (index, on) => ({ id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', index, connected: on, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), at: [] });
  const pads = [make(0, true), make(1, false)], sim = (window.__sim = { raw: false, drift: null, worn: null, wire: null }); window.__rumbles = [];
  window.__pad = pads[0]; window.__pad2 = pads[1];
  const actuator = { effects: ['dual-rumble', 'trigger-rumble'], playEffect: (t, o) => { window.__rumbles.push(o.strongMagnitude); (window.__effects ||= []).push({ t, ...o }); return Promise.resolve('complete'); }, reset: () => Promise.resolve('complete') };
  const std = ['act', 'leap', 'strike', 'wheel', 'out', 'in', 'guard', 'run', 'map', 'satchel', 'keep', 'behind', 'info', 'whistle', 'prev', 'next'];
  /** Where the finger goes: decided when it goes down, and kept until it comes up. */
  function real(p, i) { const G = window.__game, I = G?.input; if (sim.raw || i > 15 || !I?.bindings || p.index) return i; if (I.where() === 'menu' || (G.wheel?.on && i !== 3)) return i; return I.bindings.button(std[i]); }
  function view(p) {
    const v = new Array(17).fill(0), I = window.__game?.input;
    p.buttons.forEach((b, i) => { const x = b.value || (b.pressed ? 1 : 0); if (x > 0) { if (p.at[i] === undefined) p.at[i] = real(p, i); v[p.at[i]] = Math.max(v[p.at[i]], x); } else p.at[i] = undefined; });
    let a = [...p.axes]; if (!sim.raw && !p.index && I?.bindings?.dev.swap && I.where() !== 'menu') a = [a[2], a[3], a[0], a[1]]; if (sim.drift) a = a.map((x, k) => Math.max(-1, Math.min(1, x + sim.drift[k])));
    if (sim.worn) for (const k of [6, 7]) v[k] = sim.worn.rest + (sim.worn.max - sim.worn.rest) * v[k];
    const b = (x) => ({ pressed: x > 0.1, touched: x > 0, value: x });
    if (sim.wire === 'linux') return { ...p, id: '045e-02ea-Microsoft X-Box One S pad', mapping: '', buttons: [0, 1, 2, 3, 4, 5, 8, 9, 16, 10, 11].map((k) => b(v[k])), axes: [a[0], a[1], v[6] * 2 - 1, a[2], a[3], v[7] * 2 - 1, v[15] - v[14], v[13] - v[12]], vibrationActuator: null };
    if (sim.wire === 'odd') return { ...p, id: 'Generic USB Joystick (Vendor: 0079 Product: 0006)', mapping: '', buttons: [3, 1, 0, 2, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => b(v[k])), axes: [a[0], a[1], a[2], a[3], v[15] - v[14], v[13] - v[12]], vibrationActuator: null };
    return { ...p, buttons: v.map(b), axes: a, vibrationActuator: actuator };
  }
  navigator.getGamepads = () => pads.map((p) => (p.connected ? view(p) : null));
  const say = (ev, p) => { const e = new Event(ev); e.gamepad = view(p); dispatchEvent(e); };
  window.__unplug = (k = 0) => { pads[k].connected = false; say('gamepaddisconnected', pads[k]); };
  window.__plug = (k = 0) => { pads[k].connected = true; say('gamepadconnected', pads[k]); };
  window.__blur = () => dispatchEvent(new Event('blur')); window.__focus = () => dispatchEvent(new Event('focus'));
  window.__press = (i, ms = 120, p = pads[0]) => new Promise((r) => { p.buttons[i] = { pressed: true, value: 1 }; setTimeout(() => { p.buttons[i] = { pressed: false, value: 0 }; setTimeout(r, 120); }, ms); });
  // nothing where it was, and nothing where another layout has it either, but every trigger on a trigger's kind of job
  window.__layout = (name) => { const B = window.__game.input.bindings; if (name === 'mixed') { const D = B.dev; D.binds = ['whistle', 'strike', 'leap', 'act', 'run', 'wheel', 'in', 'guard', 'satchel', 'info', 'map', 'out', 'next', 'behind', 'keep', 'prev']; D.swap = false; B._name(); B.touch(); } else B.use(name); };
})();
1
