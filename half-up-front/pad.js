// Half Up Front: controllers. Reading them, naming their buttons, drawing those buttons, shaking them, and remembering how you like yours.
'use strict';
const Pads = (() => {
  // what a controller can do during a shift: [id, what it says, buttons]. Numbers are the standard browser layout, which is an Xbox controller
  const ACTIONS = [['use', 'Grab, place, hold to work', [0, 7]], ['toss', 'Throw', [1]], ['move', 'Your own move', [2, 5]], ['find', 'Look at the worst problem', [3]], ['aim', 'Hold to aim a throw', [6]], ['back', 'Camera behind you', [4]], ['hand', 'High five', [10]], ['zoom', 'Camera near or far', [11]], ['photo', 'Photo mode', [8]], ['pause', 'Pause', [9]]];
  const SHOUT = { 12: 'here', 15: 'help', 14: 'nice', 13: 'dance' };
  const NAME = {
    x: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', '▲', '▼', '◀', '▶', 'Home'],
    s: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', '▲', '▼', '◀', '▶', 'Home'],
    n: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'LS', 'RS', '▲', '▼', '◀', '▶', 'Home']
  }, WORD = { x: NAME.x, s: ['Cross', 'Circle', 'Square', 'Triangle', ...NAME.s.slice(4)], n: NAME.n };
  const INK = { x: ['#8fe04a', '#ff6a5a', '#5ab8ff', '#ffd23c'], s: ['#9ac4ff', '#ff8a8a', '#ffa8dc', '#8af0c8'], n: ['#fff', '#fff', '#fff', '#fff'] };
  const brand = p => /057e|nintendo|joy-con|pro controller/i.test(p.id) ? 'n' : /054c|dualsense|dualshock|playstation/i.test(p.id) ? 's' : 'x';
  // ---- settings, one set per controller socket ----
  const KEY = 'halfupfront.pads', DEF = { look: 1, flip: 0, vib: 2, sticks: 0, dead: 1, dpad: 0, map: {} }; let all = null;
  function cfg(i) { if (!all) { try { all = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!all || typeof all !== 'object') all = {}; } const c = all[i] = Object.assign({}, DEF, all[i]); for (const [k, n] of [['look', 3], ['flip', 2], ['vib', 3], ['sticks', 2], ['dead', 3], ['dpad', 2]]) if (![0, 1, 2].slice(0, n).includes(c[k])) c[k] = DEF[k]; const m = c.map && typeof c.map === 'object' ? c.map : {}; c.map = {}; for (const a of ACTIONS) if (Array.isArray(m[a[0]]) && m[a[0]].length && m[a[0]].every(b => Number.isInteger(b) && b >= 0 && b < 17)) c.map[a[0]] = m[a[0]].slice(); return c; }
  const set = (i, o) => { Object.assign(cfg(i), o); try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { } };
  const conf = i => all && all[i] && all[i].map ? all[i] : cfg(i);
  const keysFor = (i, act) => conf(i).map[act] || ACTIONS.find(a => a[0] === act)[2];
  function bind(i, act, b) { // a button does one thing. Whatever had it takes the old one
    const m = {}; for (const a of ACTIONS) m[a[0]] = keysFor(i, a[0]).slice(); const old = m[act]; if (old[0] === b) return; const loser = ACTIONS.map(a => a[0]).find(a => a !== act && m[a].includes(b)); m[act] = [b, ...old.slice(1).filter(k => k !== b)];
    if (loser) { m[loser] = m[loser].filter(k => k !== b); if (!m[loser].length) m[loser] = [old[0]]; } set(i, { map: m });
  }
  // ---- reading ----
  const DEAD = [.1, .18, .3], round = (x, y, dead) => { const m = Math.hypot(x, y); if (m < dead) return [0, 0]; const k = Math.min(1, (m - dead) / (.94 - dead)) / m; return [x * k, y * k]; }, seen = {}, eaten = {};
  function read(p) { // buttons as true or false, sticks with the wobble taken out
    const i = p.index, c = conf(i), B = p.buttons, X = p.axes; let v = k => B[k] ? (typeof B[k] === 'object' ? B[k].value || (B[k].pressed ? 1 : 0) : B[k]) : 0, ax = [X[0] || 0, X[1] || 0, X[2] || 0, X[3] || 0];
    if (p.mapping !== 'standard' && X.length >= 8 && B.length >= 10 && B.length < 16) { // the raw Linux Xbox layout, which some browsers pass straight through
      const m = [0, 1, 2, 3, 4, 5, -1, -1, 6, 7, 9, 10], s = seen[i] = seen[i] || {}, t = k => { if (X[k]) s[k] = 1; return s[k] ? (X[k] + 1) / 2 : 0; }, raw = v;
      v = k => k === 6 ? t(2) : k === 7 ? t(5) : k === 12 ? +(X[7] < -.5) : k === 13 ? +(X[7] > .5) : k === 14 ? +(X[6] < -.5) : k === 15 ? +(X[6] > .5) : m[k] >= 0 ? raw(m[k]) : 0; ax = [X[0], X[1], X[3], X[4]];
    }
    const d = DEAD[c.dead] || .18, l = round(ax[0], ax[1], d), r = round(ax[2], ax[3], d), on = k => v(k) > .35, e = eaten[i]; if (e) for (const k of [...e]) if (!on(k)) e.delete(k);
    return { i, brand: brand(p), L: c.sticks ? r : l, R: c.sticks ? l : r, v, on, b: k => on(k) && !(e && e.has(k)), act(a) { return keysFor(i, a).some(k => this.b(k)); } };
  }
  // a button that closed a menu does not also grab the nearest dryer
  function swallow(list) { for (const p of list) { const r = read(p), e = eaten[p.index] = eaten[p.index] || new Set(); for (let k = 0; k < 17; k++) if (r.on(k)) e.add(k); } }
  // ---- shaking ----
  const shake = {};
  function buzz(p, strong, ms, weak = strong * .7, trig = 0) {
    const v = p && p.vibrationActuator, k = v && [0, .45, 1][conf(p.index).vib]; if (!k || !v.playEffect) return; const t = performance.now(), s = shake[p.index], m = Math.max(strong, weak * .6); if (s && t < s.end && s.m > m) return; shake[p.index] = { end: t + ms, m };
    const fx = v.effects || [], o = { duration: ms, startDelay: 0, strongMagnitude: Math.min(1, strong * k), weakMagnitude: Math.min(1, weak * k) }; try { const r = trig && [...fx].includes('trigger-rumble') ? v.playEffect('trigger-rumble', Object.assign(o, { leftTrigger: 0, rightTrigger: Math.min(1, trig * k) })) : v.playEffect('dual-rumble', o); if (r && r.catch) r.catch(() => { }); } catch (e) { }
  }
  const still = p => { const v = p && p.vibrationActuator; delete shake[p.index]; if (v && v.reset) try { const r = v.reset(); if (r && r.catch) r.catch(() => { }); } catch (e) { } };
  // ---- pictures of buttons ----
  const html = (b, br = 'x') => `<span class="gb${b < 4 ? '' : ' w'}" style="--k:${b < 4 ? INK[br][b] : '#fff'}" role="img" aria-label="${WORD[br][b]}">${NAME[br][b]}</span>`;
  function draw(ox, b, br, x, y, h) { // x is the left edge, y the middle. Gives back how wide it was
    const t = NAME[br][b], f = b < 4; ox.save(); ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.font = '800 ' + h * (f ? .7 : .56) + 'px "Grandstander","Trebuchet MS",sans-serif'; const w = f ? h : Math.max(h, ox.measureText(t).width + h * .6);
    ox.fillStyle = '#1c1626'; ox.beginPath(); ox.roundRect(x, y - h / 2, w, h, f ? h / 2 : h * .3); ox.fill(); ox.lineWidth = h * .08; ox.strokeStyle = f ? INK[br][b] : '#ffffff99'; ox.beginPath(); ox.roundRect(x + h * .08, y - h * .42, w - h * .16, h * .84, f ? h / 2 : h * .24); ox.stroke(); ox.fillStyle = f ? INK[br][b] : '#fff'; ox.fillText(t, x + w / 2, y + h * .06); ox.restore(); return w;
  }
  const width = (ox, b, br, h) => { if (b < 4) return h; ox.save(); ox.font = '800 ' + h * .56 + 'px "Grandstander","Trebuchet MS",sans-serif'; const w = Math.max(h, ox.measureText(NAME[br][b]).width + h * .6); ox.restore(); return w; };
  // the whole thing, drawn. Parts light up when you press them
  function picture(br) {
    const n = NAME[br], face = [[322, 146, 0], [348, 120, 1], [296, 120, 2], [322, 94, 3]].map(([x, y, b]) => `<g data-b="${b}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 1}" style="fill:${INK[br][b]}">${n[b]}</text></g>`).join('');
    const box = (b, x, y, w, h, r) => `<g data-b="${b}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/><text x="${x + w / 2}" y="${y + h / 2 + 1}">${n[b]}</text></g>`, stick = (b, x, y, s) => `<circle class="well" cx="${x}" cy="${y}" r="29"/><g data-b="${b}" data-s="${s}"><circle cx="${x}" cy="${y}" r="21"/><text x="${x}" y="${y + 1}">${n[b]}</text></g>`;
    return `<svg class="padpic" viewBox="0 0 440 290" role="img" aria-label="Your controller. Parts light up when you press them.">${box(6, 78, 4, 62, 26, 11)}${box(7, 300, 4, 62, 26, 11)}${box(4, 66, 36, 86, 20, 9)}${box(5, 288, 36, 86, 20, 9)}
      <path class="shell" d="M128 56 H312 C352 52 384 66 396 102 L430 214 C442 262 402 292 370 258 L328 212 H112 L70 258 C38 292 -2 262 10 214 L44 102 C56 66 88 52 128 56 Z"/>${face}${box(8, 172, 104, 40, 20, 10)}${box(9, 228, 104, 40, 20, 10)}${stick(10, 112, 116, 0)}${stick(11, 272, 182, 1)}
      ${[[12, 160, 158], [13, 160, 200], [14, 139, 179], [15, 181, 179]].map(([b, x, y]) => `<g data-b="${b}"><rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="4"/><text x="${x}" y="${y + 1}" style="font-size:9px">${n[b]}</text></g>`).join('')}</svg>`;
  }
  function light(svg, r) { for (const g of svg.querySelectorAll('[data-b]')) { g.classList.toggle('lit', r.on(+g.dataset.b)); if (g.dataset.s) { const a = g.dataset.s === '0' ? r.L : r.R; g.setAttribute('transform', `translate(${a[0] * 9} ${a[1] * 9})`); } } }
  return { ACTIONS, SHOUT, NAME, WORD, brand, conf, set, bind, keysFor, read, swallow, buzz, still, html, draw, width, picture, light, reset(i) { conf(i); all[i] = null; cfg(i); set(i, {}); } };
})();
