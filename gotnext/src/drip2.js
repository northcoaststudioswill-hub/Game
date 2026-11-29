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
