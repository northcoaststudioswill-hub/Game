// GOT NEXT — 0.34: drip worth buying. Every piece's boost now scales with its rarity (a grail is a real upgrade, not +1), pieces
// that gave nothing get a boost that fits the slot, and the whole fit counts: FRESH is a rating of everything you have on, and
// it pays Respect (and starts you with some Bravado). A complete fit from one game pays HC on top. Drip boosts stop at +8 per
// rating, so it is a real edge without making the attributes pointless.
'use strict';
const DRIP_BUDGET = [1, 2, 4, 6, 9];      /* total boost by rarity: GR, LIMITED, EXCLUSIVE, GRAIL, 1 OF 1 */
const DRIP_CAP = 8;
const SLOT_THEME = { head: ['iq', 'three', 'perd'], face: ['iq', 'perd', 'mid'], top: ['str', 'stam', 'intd'], arm: ['three', 'handle', 'pass'], bottom: ['speed', 'vert', 'layup'], socks: ['accel', 'stam'], shoes: ['speed', 'vert', 'accel', 'dunk'], back: ['stam', 'str', 'reb'] };
(function dripRescale() {
  const ok = k => typeof ATTR !== 'undefined' ? !!ATTR[k] : true;
  for (const d of DRIP) {
    if (d.src === 'start' || d.slot === 'hair' || d.slot === 'ball' || d.id === 'hd_none') continue;
    const want = DRIP_BUDGET[d.r] || 1; let b = d.buff ? Object.assign({}, d.buff) : null;
    if (!b) { const th = SLOT_THEME[d.slot]; if (!th) continue; let h = 0; for (const c of d.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; b = {}; b[th[h % th.length]] = 2; if (want >= 4) b[th[(h + 1) % th.length]] = 1; }
    for (const k of Object.keys(b)) if (!ok(k)) delete b[k]; let keys = Object.keys(b).sort((x, y) => b[y] - b[x]); if (!keys.length) continue;
    const had = d.buff ? keys.reduce((t, k) => t + b[k], 0) : 0; if (had >= want) continue;      /* never weaker than before */
    keys = keys.slice(0, Math.max(1, Math.min(keys.length, want))); const tot = keys.reduce((t, k) => t + b[k], 0), out = {}; let sum = 0;
    for (const k of keys) { out[k] = Math.max(1, Math.round(want * b[k] / tot)); sum += out[k]; }
    while (sum > want) { const k = keys.find(x => out[x] > 1) || keys[0]; out[k]--; sum--; } while (sum < want) { out[keys[0]]++; sum++; }
    d.buff = out; d.buff0 = d.buff0 || null;
  }
})();
// FRESH: what everything you have on adds up to
const FRESH_W = [1, 2, 3, 5, 8];
const FRESH_T = [{ n: 'PLAIN', at: 0, rep: 0, brav: 0, col: '#8d8d99' }, { n: 'FRESH', at: 10, rep: 0.04, brav: 0, col: '#5aa9ff' }, { n: 'CLEAN', at: 18, rep: 0.08, brav: 0.05, col: '#a78bff' }, { n: 'ICED', at: 28, rep: 0.13, brav: 0.12, col: '#7de3ff' }, { n: 'UNTOUCHABLE', at: 40, rep: 0.2, brav: 0.2, col: '#ff2d78' }];
function fullFit(worn) { const on = new Set(Object.values(worn || {})); return (typeof FITS !== 'undefined' ? FITS : []).find(f => f.items.every(id => on.has(id))) || null; }
function freshOf(worn) {
  let s = 0; for (const sl in worn || {}) { const d = DRIPS[worn[sl]]; if (!d || d.id === 'hd_none' || d.src === 'start' && d.slot !== 'hair') continue; s += FRESH_W[d.r] || 1; }
  const fit = fullFit(worn); if (fit) s += 6; let t = 0; for (let i = 0; i < FRESH_T.length; i++) if (s >= FRESH_T[i].at) t = i;
  return { s, t, T: FRESH_T[t], fit, next: FRESH_T[t + 1] || null };
}
// feeds cribFx: Respect, starting Bravado, and HC for a full fit
function freshFx(k) { if (typeof S === 'undefined' || !S || !S.worn) return 0; const f = freshOf(S.worn); return k === 'rep' ? f.T.rep : k === 'brav' ? f.T.brav : k === 'vc' && f.fit ? 0.1 : 0; }
function freshTag(worn, big) { const f = freshOf(worn); return `<span class="tag" style="color:${f.T.col};border-color:${f.T.col}${big ? ';font-size:12px' : ''}">${f.T.n} · ${f.s}</span>` + (f.fit ? ` <span class="tag" style="color:var(--go);border-color:var(--go)">FULL FIT</span>` : ''); }
function freshLine(worn) { const f = freshOf(worn); return `${freshTag(worn, true)} <span class="mu">${f.T.rep ? '+' + Math.round(f.T.rep * 100) + '% Respect' : 'no bonus yet'}${f.T.brav ? ' · start with ' + Math.round(f.T.brav * 100) + '% Bravado' : ''}${f.fit ? ' · +10% HC (full fit: ' + esc(f.fit.n) + ')' : ''}${f.next ? ` · ${f.next.at - f.s} to ${f.next.n}` : ''}</span>`; }
const buffTxt = d => d && d.buff ? Object.keys(d.buff).map(k => `+${d.buff[k]} ${ATTR[k] ? ATTR[k].n : k}`).join(' · ') : '';

// ---------- item icons (0.38): a small drawing of the piece in its own colours, instead of a colour square ----------
const _dIcon = {};
function dripIcon(d) {
  if (!d) return ''; if (_dIcon[d.id]) return _dIcon[d.id];
  const W_ = 96, cv = document.createElement('canvas'); cv.width = cv.height = W_; const x = cv.getContext('2d'), c = d.c || '#888', c2 = d.c2 || shade(c, -0.35), ink = '#0b0b12';
  x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = 4; x.strokeStyle = ink;
  const P = (pts, fill) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = fill; x.fill(); x.stroke(); };
  const R = (a, b, w, h, fill, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r || 6) : x.rect(a, b, w, h); x.fillStyle = fill; x.fill(); x.stroke(); };
  const k = d.kind;
  switch (d.slot) {
    case 'top': {
      const sl = k === 'tank' ? 0 : k === 'tee' || k === 'jersey' || k === 'pads' ? 14 : 26, wide = k === 'puffer' || k === 'armor' || k === 'pads' ? 6 : 0;
      P([[30 - wide, 18], [40, 14], [48, 22], [56, 14], [66 + wide, 18], [66 + wide + sl, 30 + sl * 0.6], [66 + wide + sl - 10, 36 + sl * 0.7], [66 + wide, 32], [66 + wide, 84], [30 - wide, 84], [30 - wide, 32], [30 - wide - sl + 10, 36 + sl * 0.7], [30 - wide - sl, 30 + sl * 0.6]], c);
      if (k === 'jersey' || k === 'tank') { x.fillStyle = c2; x.fillRect(32 - wide, 76, 32 + wide * 2, 6); x.fillRect(42, 16, 12, 4); }
      if (k === 'hoodie' || k === 'puffer') { x.fillStyle = c2; x.beginPath(); x.ellipse(48, 20, 12, 7, 0, 0, Math.PI * 2); x.fill(); x.stroke(); if (k === 'puffer') for (const y of [40, 54, 68]) { x.beginPath(); x.moveTo(30, y); x.lineTo(66, y); x.stroke(); } }
      if (k === 'suit') { P([[48, 22], [42, 40], [48, 60], [54, 40]], c2); }
      if (d.print) { x.fillStyle = d.pc || c2; x.font = '900 13px sans-serif'; x.textAlign = 'center'; x.fillText(String(d.print).split('\n')[0].slice(0, 6), 48, 54); }
      break; }
    case 'bottom': { const long = k === 'pants'; P([[28, 20], [68, 20], [72, long ? 88 : 66], [52, long ? 88 : 66], [48, 40], [44, long ? 88 : 66], [24, long ? 88 : 66]], c); x.fillStyle = c2; x.fillRect(28, 20, 40, 7); x.strokeRect(28, 20, 40, 7); break; }
    case 'shoes': { const hi = k === 'high' || k === 'boot'; P([[14, 66], [16, hi ? 30 : 44], [36, hi ? 28 : 42], [52, 50], [78, 56], [84, 66]], c); R(12, 64, 74, 12, k === 'boot' ? '#3a2a1c' : (d.c2 && d.c2 !== d.c ? c2 : '#f1eee6'), 5); x.strokeStyle = c2; x.lineWidth = 3; x.beginPath(); x.moveTo(30, 48); x.lineTo(56, 58); x.stroke(); break; }
    case 'head': {
      if (k === 'halo') { x.lineWidth = 7; x.strokeStyle = c; x.beginPath(); x.ellipse(48, 46, 30, 11, 0, 0, Math.PI * 2); x.stroke(); break; }
      if (k === 'crown') { P([[22, 66], [22, 34], [36, 50], [48, 28], [60, 50], [74, 34], [74, 66]], c); break; }
      if (k === 'band') { R(18, 40, 60, 16, c, 7); x.fillStyle = c2; x.fillRect(22, 46, 52, 4); break; }
      x.fillStyle = c; x.beginPath(); x.arc(48, 56, 28, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
      if (k === 'cap' || k === 'captain' || k === 'lid') { P([[60, 56], [88, 58], [84, 64], [58, 62]], c2); }
      if (k === 'beanie' || k === 'hood') { R(20, 52, 56, 10, c2, 4); }
      if (k === 'antenna') { x.beginPath(); x.moveTo(52, 28); x.lineTo(58, 10); x.stroke(); x.fillStyle = c2; x.beginPath(); x.arc(58, 10, 5, 0, 7); x.fill(); }
      break; }
    case 'face': {
      if (k === 'mask') { R(24, 38, 48, 26, c, 10); break; } if (k === 'eyeblack') { R(20, 44, 20, 8, '#111', 3); R(56, 44, 20, 8, '#111', 3); break; }
      if (k === 'patch') { x.beginPath(); x.moveTo(14, 36); x.lineTo(82, 50); x.stroke(); x.fillStyle = c; x.beginPath(); x.ellipse(60, 52, 14, 11, 0, 0, 7); x.fill(); x.stroke(); break; }
      const vis = k === 'visor' || k === 'goggles'; if (vis) { R(14, 36, 68, 24, c, 12); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(22, 40, 20, 5); }
      else { x.fillStyle = c; for (const cx of [32, 64]) { x.beginPath(); x.ellipse(cx, 48, 15, 12, 0, 0, 7); x.fill(); x.stroke(); } x.beginPath(); x.moveTo(46, 46); x.lineTo(50, 46); x.stroke(); }
      break; }
    case 'arm': { if (k === 'wrist') { R(30, 40, 36, 18, c, 8); break; } R(34, 14, 28, 70, c, 12); x.fillStyle = c2; x.fillRect(34, 22, 28, 6); if (k === 'sleeves') { R(14, 26, 16, 56, c, 7); } break; }
    case 'socks': { const hi = k === 'high'; P([[38, hi ? 10 : 36], [58, hi ? 10 : 36], [58, 66], [76, 70], [76, 84], [38, 84]], c); x.fillStyle = c2; x.fillRect(38, hi ? 16 : 40, 20, 5); break; }
    case 'back': {
      if (k === 'cape' || k === 'wings' || k === 'towel') { P([[30, 16], [66, 16], [80, 86], [16, 86]], c); x.fillStyle = c2; x.fillRect(30, 16, 36, 6); break; }
      if (k === 'chain') { x.lineWidth = 5; x.strokeStyle = c; x.beginPath(); x.arc(48, 30, 26, 0.2, Math.PI - 0.2); x.stroke(); x.fillStyle = c2 || c; x.strokeStyle = ink; x.lineWidth = 3; x.beginPath(); x.arc(48, 62, 10, 0, 7); x.fill(); x.stroke(); break; }
      if (k === 'sword') { R(44, 12, 8, 60, '#c8d0d8', 3); R(34, 66, 28, 8, c, 3); R(45, 72, 6, 14, c2, 2); break; }
      if (k === 'shield') { P([[24, 18], [72, 18], [72, 50], [48, 84], [24, 50]], c); break; }
      R(26, 20, 44, 62, c, 10); R(32, 50, 32, 22, c2, 6); break; }
    case 'hair': { x.fillStyle = '#c8956b'; x.beginPath(); x.arc(48, 56, 24, 0, 7); x.fill(); x.stroke(); x.fillStyle = c; const big = /fro|puffs|curly|pineapple|dreads|mohawk|hightop/.test(k);
      if (k === 'mohawk') R(42, 14, 12, 34, c, 4); else if (k === 'hightop' || k === 'flattop') R(26, 18, 44, 28, c, 4); else if (k !== 'bald') { x.beginPath(); x.arc(48, 52, big ? 34 : 26, Math.PI * 1.02, Math.PI * 1.98); x.closePath(); x.fill(); x.stroke(); }
      if (k === 'dreads' || k === 'braids' || k === 'twists' || k === 'cornrows') for (let i = 0; i < 5; i++) R(24 + i * 11, 44, 6, 34, c, 3);
      break; }
    case 'ball': default: { x.fillStyle = c; x.beginPath(); x.arc(48, 48, 32, 0, 7); x.fill(); x.stroke(); x.strokeStyle = c2; x.lineWidth = 3; x.beginPath(); x.moveTo(16, 48); x.lineTo(80, 48); x.moveTo(48, 16); x.lineTo(48, 80); x.stroke(); x.beginPath(); x.ellipse(48, 48, 15, 32, 0, 0, 7); x.stroke(); }
  }
  return (_dIcon[d.id] = cv.toDataURL());
}
function shade(hex, k) { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString(); }
const dIconTag = (d, px) => `<img class="dicon" alt="" src="${dripIcon(d)}" style="width:${px || 46}px;height:${px || 46}px;box-shadow:0 0 0 2px ${RAR[d.r][1]}${d.r >= 3 ? ',0 0 12px ' + RAR[d.r][1] : ''}">`;
// HC and Respect: one look everywhere
const ICON_HC = `<svg class="ico" viewBox="0 0 20 20" width="14" height="14"><circle cx="10" cy="10" r="8" fill="#f2c14e" stroke="#0b0b12" stroke-width="2"/><text x="10" y="14" text-anchor="middle" font-size="10" font-weight="900" fill="#0b0b12">H</text></svg>`;
const ICON_REP = `<svg class="ico" viewBox="0 0 20 20" width="14" height="14"><path d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L1.4 7.8l6-.7z" fill="#7de3ff" stroke="#0b0b12" stroke-width="1.6"/></svg>`;
