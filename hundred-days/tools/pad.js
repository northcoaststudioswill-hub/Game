window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), vibrationActuator: { playEffect: (t, o) => { (window.__rumbles ||= []).push(o.strongMagnitude); return Promise.resolve(); } } };
navigator.getGamepads = () => [window.__pad];
window.__press = (i, ms = 120) => new Promise((r) => { __pad.buttons[i] = { pressed: true, value: 1 }; setTimeout(() => { __pad.buttons[i] = { pressed: false, value: 0 }; setTimeout(r, 120); }, ms); });
1
