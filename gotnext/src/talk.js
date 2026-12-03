// GOT NEXT — 0.32: trash talk, celebrations for the moment, and street smarts you earn by doing the thing.
'use strict';
// ---------- trash talk ----------
// A big play (a make, a dunk, a block, a steal, an ankle-breaker) opens a short window. TALK (T, d-pad ↓, the TALK button on a
// phone) says something about it. It can fire you up (a small boost for a while) or wake up the man guarding you (he locks in,
// and guards you harder). Talking after a dunk or a block lands more often; talking while you are losing is a gamble.
const TALK_WIN = 3.2, TALK_UP = 5, WOKE_UP = 7, TALK_T = 16, WOKE_T = 22;
const WOKE_ATTS = { perd: 1, intd: 1, steal: 1, block: 1, str: 1 };
const TALK_LINES = {
  dunk: ['GET OFF MY RIM', 'PUT THAT ON A POSTER', 'TOO SMALL', 'YOU SAW THAT'],
  three: ['COOKIN\'', 'THAT\'S WET', 'CASH', 'KEEP LEAVING ME OPEN'],
  make: ['TOO EASY', 'BUCKET', 'GET A HAND UP', 'ALL DAY'],
  block: ['NOT IN MY HOUSE', 'GET THAT WEAK STUFF OUT', 'TRY AGAIN', 'NOPE'],
  steal: ['THANK YOU', 'TOO LOOSE', 'MINE NOW', 'PROTECT IT'],
  ankles: ['GET UP', 'MIND YOUR STEP', 'ANKLES CHECK', 'SKATES ON'],
  phys: ['TOO SOFT', 'YOU FEEL THAT?', 'GROWN MAN STRENGTH', 'MOVE', 'STAY OUT THE PAINT', 'GET IN THE WEIGHT ROOM'],
};
const WOKE_LINES = ['OH, IT\'S LIKE THAT?', 'KEEP TALKING', 'BET.', 'NOW I\'M LOCKED IN', 'YOU WOKE ME UP'];
function bigPlay(p, kind) { if (!p || !MT || MT.practice || MT.drill) return; p.bigT = MT.time; p.bigK = kind; if (p.user && !p.remote) jitTip('talk'); if (!p.user && !p.remote) aiTalk(p); }
function talkOpen(p) { return !!(p && MT && p.bigT !== undefined && MT.time - p.bigT < TALK_WIN && p.talkAt !== p.bigT && !MT.practice && !MT.drill); }
function talkMark(p) { const M_ = MT, d = M_.P.find(o => o.team !== p.team && o.man === p) || nearestOpp(p)[0]; return d; }
// how it goes: a loud play backs you up; trailing does not
function talkOdds(p) {
  const M_ = MT, k = p.bigK, lead = M_.score[p.team] - M_.score[1 - p.team];
  return clamp(0.58 + (k === 'dunk' || k === 'block' || k === 'ankles' ? 0.14 : 0) + 0.05 * Math.min(3, p.hot || 0) + (lead <= -3 ? -0.25 : lead >= 3 ? 0.06 : 0) + px(p, 'talk') + (typeof persTalkBonus === 'function' ? persTalkBonus(p) : 0), 0.22, 0.9);
}
function talkTry(p) {
  const M_ = MT; if (!talkOpen(p)) { if (p.user && M_.time - (p.talkNo || -9) > 1.5) { p.talkNo = M_.time; floatTxt(p, 'MAKE A PLAY FIRST', '#8d8d99'); } return false; }
  p.talkAt = p.bigT; p.stats.talk = (p.stats.talk || 0) + 1; const k = p.bigK, d = talkMark(p);
  persBub(p, (typeof persTalkLine === 'function' && persTalkLine(p, k)) || pick(TALK_LINES[k] || TALK_LINES.make)); if (M_.net === 'host') netEv({ k: 'sb', i: p.i, t: '…' });
  if (M_.phase === 'live' && p.st === 'free' && !(M_.B.holder === p)) { p.st = 'celeb'; p.t = 0; p.celebT = 0.8; p.celebStyle = celebFor(p, k === 'block' || k === 'steal' || k === 'ankles' ? 'block' : k === 'dunk' ? 'dunk' : 'three') || 'wag'; p.celebAt = d || null; }      /* on a live ball it costs you a beat */
  else if (p.st === 'celeb') { const c = celebFor(p, k === 'dunk' ? 'dunk' : k === 'three' ? 'three' : 'block'); if (c) p.celebStyle = c; p.celebAt = d || null; }
  if (Math.random() < talkOdds(p)) {
    p.talkT = TALK_T; addBrav(p, 0.12); floatTxt(p, 'FIRED UP', '#ffc531'); sfxM('hype'); if (typeof crowdReact === 'function') crowdReact('score', p.team); p.stats.talkUp = (p.stats.talkUp || 0) + 1;
    if (p.user) firstTip('talk', 'TRASH TALK', 'You talked and it landed: FIRED UP. A small boost to everything for a few possessions. It does not always land: sometimes it wakes up the man guarding you instead.');
  } else if (d) {
    d.wokeT = WOKE_T; setTimeout(() => { if (MT === M_) persBub(d, pick(WOKE_LINES)); }, 650); floatTxt(d, 'WOKE HIM UP', '#ff6a5a'); sfxM('woke');
    if (p.user) firstTip('woke', 'YOU WOKE HIM UP', 'That talk backfired: the man guarding you is locked in now. Better defense from him for a while. Talk after the loud plays (a dunk, a block, ankles) and it lands more often. Talking while you are behind is a gamble.');
  }
  return true;
}
// the other side talks too, now and then
function aiTalk(p) {
  const M_ = MT; if (M_.net === 'guest' || (S.set && S.set.talk === 0)) return; const loud = p.bigK === 'dunk' || p.bigK === 'block' || p.bigK === 'ankles';
  if (Math.random() > (loud ? 0.3 : 0.1) * (0.5 + 0.5 * (p.aiLvl || 0.5))) return;
  setTimeout(() => { if (MT === M_ && M_.phase !== 'over' && talkOpen(p)) talkTry(p); }, 500 + Math.random() * 900);
}
function talkStep(p, dt) { if (p.talkT > 0) p.talkT -= dt; if (p.wokeT > 0) p.wokeT -= dt; }
const talkAtt = (p, id) => (p.talkT > 0 ? TALK_UP : 0) + (p.wokeT > 0 && WOKE_ATTS[id] ? WOKE_UP : 0);

// ---------- celebrations: one for each moment ----------
// '' = let the game pick (it mixes your main celebration with ones that fit the play)
const CEL_SLOTS = [['dunk', 'AFTER A DUNK'], ['three', 'AFTER A THREE'], ['block', 'AFTER A STOP (TALK on a block, steal or ankles)'], ['win', 'THE GAME-WINNER']];
function celebFor(p, slot) { if (!p || !p.mine || typeof S === 'undefined' || !S.moves || !S.moves.cel) return ''; const id = S.moves.cel[slot]; return id && S.moves.owned.includes(id) ? id : ''; }
// Respect unlocks them: reach the rank, it is yours
function celebUnlock(quiet) {
  if (!S || !S.moves || !S.moves.owned) return []; const r = rankOf(S.rep || 0), got = [];
  for (const c of CELEBS) if (c.rank <= r && !S.moves.owned.includes(c.id)) { S.moves.owned.push(c.id); got.push(c.n); }
  if (got.length && !quiet) toast('NEW CELEBRATION' + (got.length > 1 ? 'S' : ''), got.join(' · ') + ' · set them in MY PLAYER → MOVES', 'ach');
  return got;
}
function celebUI(r) {
  const cel = S.moves.cel || (S.moves.cel = { dunk: '', three: '', block: '', win: '' }), own = CELEBS.filter(c => S.moves.owned.includes(c.id));
  let h = `<div class="cat">CELEBRATIONS <span class="mu" style="text-transform:none;letter-spacing:.02em">— Respect unlocks them: reach the rank and it is yours. Pick one for each moment</span></div>`;
  h += `<div class="card"><p class="mu">MAIN: <b>${esc((CELEBS.find(c => c.id === S.moves.celeb) || CELEBS[0]).n)}</b> (the one you do when nothing below is set). TALK (T · d-pad ↓ · TALK on a phone) after a big play does the moment's celebration and says something.</p>`
    + `<div style="margin-top:6px">${own.map(c => Btn(c.n, () => { S.moves.celeb = c.id; save(); sfx('ui'); rerender(); if (W) worldPlayerRig(); }, 'sm ' + (S.moves.celeb === c.id ? '' : 'alt'))).join(' ')}</div></div>`;
  for (const [k, n] of CEL_SLOTS) h += `<div class="card"><h3>${n}</h3><div style="margin-top:4px">${Btn('MIX IT UP', () => { cel[k] = ''; save(); sfx('ui'); rerender(); }, 'sm ' + (cel[k] ? 'alt' : ''))} ${own.map(c => Btn(c.n, () => { cel[k] = c.id; save(); sfx('ui'); rerender(); }, 'sm ' + (cel[k] === c.id ? '' : 'alt'))).join(' ')}</div></div>`;
  const next = CELEBS.filter(c => !S.moves.owned.includes(c.id)).sort((a, b) => a.rank - b.rank);
  if (next.length) h += `<div class="card lock"><h3>STILL TO EARN</h3><p>${next.map(c => `${esc(c.n)} <span class="mu">(${RANKS[c.rank].n})</span>`).join(' · ')}</p></div>`;
  return h;
}

// ---------- street smarts you earn by doing ----------
// Every smart has a thing that grows it: do it in real games and the tier comes to you (the attribute still has to back it
// up). Smarts points still buy a tier straight away, as before.
const BX_KEY = { postman: 'post', heatcheck: 'hopmk', showtime: 'bravs', hardhat: 'clean', clamps: 'clamp', ironchin: 'chin', lobby: 'tmk', gravity: 'dunks', softmoney: 'lay', putback: 'putb', manifest: 'deep', opencarry: 'open', filibuster: 'cmk', greencard: 'greens', ankletax: 'ankles', trickle: 'ast', getaway: 'mvmk', nda: 'keep', ground: 'cont', eminent: 'reb', repo: 'stl', nofly: 'blk' };
const BX_WHAT = { post: 'post buckets', hopmk: 'hop jumpers and floaters made', bravs: 'Bravado filled', clean: 'clean contests (no foul)', clamp: 'body-up stops', chin: 'RUCKUS hits blocked or shrugged off', tmk: 'finishes made through a hand', dunks: 'dunks', lay: 'layups made', putb: 'putbacks', deep: 'deep threes made', open: 'open threes made', cmk: 'jumpers made through a hand', greens: 'green releases', ankles: 'ankles broken', ast: 'assists', mvmk: 'buckets right off a dribble move', keep: 'steal tries beaten', cont: 'shots contested', reb: 'rebounds', stl: 'steals', blk: 'blocks' };
const BX_NEED = [0, 6, 18, 45, 100];
const BX_SCALE = { reb: 2, cont: 2, clean: 2, clamp: 1.5, lay: 1.5, greens: 1.5, ast: 1.5, keep: 1.2, chin: 0.8, post: 0.7, putb: 0.6, deep: 0.7, hopmk: 0.8 };
const bxNeed = (b, t) => Math.max(1, Math.round(BX_NEED[t] * (BX_SCALE[BX_KEY[b.id]] || 1)));
const stx = (p, k, n) => { p.stats[k] = (p.stats[k] || 0) + (n === undefined ? 1 : n); };
// a bucket: what kind it was, for the smarts it grows
function bxScore(p, how) {
  const M_ = MT, B = M_.B, c = B.cx || 0;
  if (how === 'dunk') { if (c > 0.3) stx(p, 'tmk'); }
  else if (B.kind === 'close') { stx(p, 'lay'); if (c > 0.3) stx(p, 'tmk'); }
  else { if (B.auto) stx(p, 'hopmk'); if (c >= 0.4) stx(p, 'cmk'); if (B.kind === 'three') { if (c < 0.1) stx(p, 'open'); if (Math.hypot(B.sx || 0, B.sz || 0) > 7.6) stx(p, 'deep'); } }
  if (p.putT > 0) stx(p, 'putb'); if (M_.time - (p.postAt || -9) < 2.5) stx(p, 'post'); if (M_.time - (p.mvAt || -9) < 2.5) stx(p, 'mvmk');
}
// after a game: add up, and hand out what was earned
function bxGame(st) {
  if (!st) return []; S.bprog = S.bprog || {};
  for (const b of BADGES) { const k = BX_KEY[b.id]; let n = k === 'clamp' ? Math.floor(st.clamp || 0) : (st[k] | 0); if (n > 0) S.bprog[b.id] = (S.bprog[b.id] || 0) + n; }
  return bxCheck();
}
function bxCheck() {
  const up = []; S.bprog = S.bprog || {};
  for (const b of BADGES) { const t0 = S.badges[b.id] || 0; let t = t0; while (t < 4 && (S.bprog[b.id] || 0) >= bxNeed(b, t + 1) && (S.attrs[b.req[0]] || 0) >= b.req[t + 1]) t++; if (t > t0) { S.badges[b.id] = t; S.bxEarned = 1; up.push(b.n + ' → ' + TIERS[t]); } }
  return up;
}
function bxRow(b) {
  const t = S.badges[b.id] || 0; if (t >= 4) return ''; const k = BX_KEY[b.id], have = (S.bprog || {})[b.id] || 0, need = bxNeed(b, t + 1), ok = (S.attrs[b.req[0]] || 0) >= b.req[t + 1];
  return `<div class="row" style="margin-top:4px"><div class="g mu" style="font-size:11px">EARN IT: ${BX_WHAT[k]}</div><div class="ab" style="flex:1;max-width:110px"><i style="width:${Math.min(100, have / need * 100)}%;background:${have >= need ? (ok ? 'var(--go)' : 'var(--warn)') : TIER_COL[t + 1]}"></i></div><div class="av" style="width:auto;font-size:11px">${Math.min(have, need)}/${need}</div></div>` + (have >= need && !ok ? `<p class="mu" style="font-size:11px">Earned · waiting on ${ATTR[b.req[0]].n} ${b.req[t + 1]}</p>` : '');
}
