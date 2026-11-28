// GOT NEXT — friends, for the hosted web build (needs fbnet.js; on the Claude link there is no friends list).
//   /profiles/<uid>   { n: name, c: friend code, seen: last time online }   readable by any signed-in player
//   /codes/<code>     <uid>                                                 how a code finds a person
//   /friends/<uid>    { <friend uid>: { n, t } }                            only you can read or change your list
//   /requests/<uid>   { <from uid>: { n, c, via, t } }                      "so-and-so added you": you accept it, or it accepts itself
// Opening someone's invite link (?add=CODE) adds them AND asks them back with their own code attached, which is their
// permission, so it completes on their device without them doing anything. Asking a stranger in the park has no code, so
// they get an Accept / Nah.
'use strict';
const FR = { started: false, retryAt: 0, code: '', name: '', friends: {}, prof: {}, watching: {}, reqs: {}, reqBusy: {}, draft: '', msg: '', pending: '', tickT: 0 };
const FR_ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const frNorm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
const frOK = () => !!(FB.on && FB.db && FB.uid && FB.status !== 'error');
const frRef = p => FB.db.ref(p);
const frName = n => String(n || 'PLAYER').replace(/[<>]/g, '').slice(0, 12) || 'PLAYER';
const frIs = uid => !!(uid && FR.friends[uid]);
function frPeer(uid) { return netOthers().find(p => p.by === uid) || null; }
function frMsg(t) { FR.msg = t; if (UI.cur && UI.cur.live) rerender(); }

// an invite link opened on this device: remember it until there is a player and a connection to act on it
try {
  const q = new URLSearchParams(location.search), a = frNorm(q.get('add'));
  if (a) { try { localStorage.setItem('gotnext_pending_add', a); } catch (e) { } FR.pending = a; q.delete('add'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); }
  else { try { FR.pending = localStorage.getItem('gotnext_pending_add') || ''; } catch (e) { } }
} catch (e) { }

async function frStart() {
  if (FR.started || !frOK() || !S || !S.created || performance.now() < FR.retryAt) return; FR.started = true;
  const me = FB.uid;
  try {
    const pv = (await frRef('profiles/' + me).once('value')).val() || {}; let code = typeof pv.c === 'string' ? frNorm(pv.c) : '';
    for (let i = 0; i < 10 && !code; i++) {
      const c = Array.from({ length: 6 }, () => FR_ALPHA[Math.floor(Math.random() * FR_ALPHA.length)]).join('');
      try { await frRef('codes/' + c).set(me); code = c; } catch (e) { if (i === 9) throw e; }      // taken (the rules refuse a second owner): try another
    }
    if (!code) throw new Error('no code');
    FR.code = code; FR.name = frName(S.name); await frRef('profiles/' + me).update({ c: code, n: FR.name });
    frRef('profiles/' + me + '/seen').onDisconnect().set(firebase.database.ServerValue.TIMESTAMP).catch(() => { });
    frRef('friends/' + me).on('value', s => { FR.friends = s.val() || {}; frWatch(); if (UI.cur && UI.cur.live) rerender(); }, e => frMsg(fbWhy(e)));
    frRef('requests/' + me).on('child_added', s => { FR.reqs[s.key] = s.val(); frCheckReqs(); }, () => { });
    frRef('requests/' + me).on('child_removed', s => { delete FR.reqs[s.key]; }, () => { });
    if (UI.cur && UI.cur.live) rerender();
  } catch (e) { FR.started = false; FR.retryAt = performance.now() + 15000; FR.err = fbWhy(e); }
}
// each friend's profile, for their last-seen time and current name
function frWatch() {
  for (const uid in FR.friends) if (!FR.watching[uid]) {
    FR.watching[uid] = 1; frRef('profiles/' + uid).on('value', s => { FR.prof[uid] = s.val() || {}; if (UI.cur && UI.cur.live) rerender(); }, () => { });
  }
}
// called every frame from the world loop; does its work a couple of times a second
function frTick() {
  if (!FB.on) return; const now = performance.now(); if (now - FR.tickT < 600) return; FR.tickT = now;
  if (!FR.started) { frStart(); return; }
  if (S && S.created && frName(S.name) !== FR.name) { FR.name = frName(S.name); frRef('profiles/' + FB.uid).update({ n: FR.name }).catch(() => { }); }
  if (FR.pending && FR.code) { const c = FR.pending; FR.pending = ''; try { localStorage.removeItem('gotnext_pending_add'); } catch (e) { } frAddCode(c, true); }
  frCheckReqs();
}

// ---------- adding people ----------
async function frAddCode(code, fromLink) {
  code = frNorm(code); if (!frOK() || !FR.code) { frMsg('Not connected yet.'); return false; }
  if (code.length < 4) { frMsg('That code is too short.'); return false; }
  if (code === FR.code) { frMsg(fromLink ? '' : 'That is your own code.'); if (fromLink) toast('THAT IS YOUR OWN LINK', 'Send it to a friend instead.'); return false; }
  try {
    const uid = (await frRef('codes/' + code).once('value')).val();
    if (!uid) { frMsg('No player has the code ' + code + '.'); if (fromLink) toast('INVITE NOT FOUND', 'That link does not match a player. Ask for a new one.'); return false; }
    return frAddUid(uid, code, fromLink);
  } catch (e) { frMsg(fbWhy(e)); return false; }
}
async function frAddUid(uid, via, fromLink) {
  if (!frOK() || uid === FB.uid) return false;
  try {
    const pv = (await frRef('profiles/' + uid).once('value')).val() || {}, nm = frName(pv.n), me = FB.uid;
    if (!FR.friends[uid]) await frRef('friends/' + me + '/' + uid).set({ n: nm, t: Date.now() });
    await frRef('requests/' + uid + '/' + me).set({ n: FR.name || frName(S.name), c: FR.code, via: via || null, t: Date.now() });
    if (fromLink) toast('NEW FRIEND: ' + nm, 'You are on each other\'s list. Run with them from My Player → FRIENDS.', 'ach'); else frMsg('Added ' + nm + '. They get a message to add you back.');
    sfx('unlock'); return true;
  } catch (e) { frMsg(fbWhy(e)); return false; }
}
function frRemove(uid) { if (!frOK()) return; frRef('friends/' + FB.uid + '/' + uid).remove().catch(() => { }); }
function frDrop(from) { delete FR.reqs[from]; delete FR.reqBusy[from]; if (frOK()) frRef('requests/' + FB.uid + '/' + from).remove().catch(() => { }); }
async function frAccept(from, nm) {
  try { await frRef('friends/' + FB.uid + '/' + from).set({ n: nm, t: Date.now() }); toast('NEW FRIEND: ' + nm, 'They are on your list now.', 'ach'); sfx('unlock'); } catch (e) { frMsg(fbWhy(e)); }
  frDrop(from);
}
function frCheckReqs() {
  if (!frOK() || !FR.code) return;
  for (const from in FR.reqs) {
    const r = FR.reqs[from]; if (!r || FR.reqBusy[from]) continue; const nm = frName(r.n);
    if (FR.friends[from]) { frDrop(from); continue; }                              // already on the list
    if (r.via && r.via === FR.code) { FR.reqBusy[from] = 1; frAccept(from, nm); continue; }   // they opened my invite link
    if (!canAnswer()) continue;                                                   // not mid-game: asked again on the next tick
    FR.reqBusy[from] = 1;
    uiDialog(nm + ' WANTS TO BE FRIENDS', `${nm} added you. Accept and you can see each other online and call each other into a crew.`, [
      ['Accept', () => { uiClose(); frAccept(from, nm); }], ['Nah', () => { uiClose(); frDrop(from); }, 'alt']]);
  }
}

// ---------- the invite link ----------
function frLink() { return location.origin + location.pathname + '?add=' + FR.code; }
async function frShare() {
  if (!FR.code) return; const url = frLink();
  if (navigator.share) { try { await navigator.share({ title: 'GOT NEXT', text: 'Run with me on GOT NEXT. Tap to link up:', url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('INVITE LINK COPIED', 'Paste it in a text. Opening it makes you friends.'); } catch (e) { toast('COPY THE LINK', 'It is in the box under INVITE A FRIEND.'); }
}

// ---------- the screen ----------
function frAgo(ts) {
  const s = Math.max(0, (Date.now() - (+ts || 0)) / 1000); if (!ts) return 'offline'; if (s < 90) return 'just left'; if (s < 3600) return 'on ' + Math.round(s / 60) + ' min ago';
  if (s < 86400) return 'on ' + Math.round(s / 3600) + ' h ago'; return 'on ' + Math.round(s / 86400) + ' d ago';
}
function frWhere(p) { const w = p.presence.w; return w === 'game' ? 'In a game right now' : 'On ' + (w === 'pit' ? 'The Cages' : String(w || '').startsWith('crib') ? 'a crib' : 'The Block'); }
function friendsBlock() {
  if (!FB.on) return `<div class="card"><h3>FRIENDS</h3><p>The friends list is in the web version of the game. On the Claude link, people who have the game open show up under CREW.</p></div>`;
  if (FB.status === 'error') return `<div class="card"><h3>NOT CONNECTED</h3><p>${esc(FB.err)}</p><div style="margin-top:6px">${Btn('TRY AGAIN', () => { fbRetry(); setTimeout(() => rerender(), 600); }, 'sm')}</div></div>`;
  if (!FR.code) return `<div class="card"><h3>FRIENDS</h3><p>${FB.status === 'online' ? 'Setting up your friend code…' : FB.slow ? 'Still connecting. A school or work network can block this: try your phone data or another network.' : 'Connecting…'}${FR.err ? ' ' + esc(FR.err) : ''}</p>${FB.slow && FB.status !== 'online' ? `<div style="margin-top:6px">${Btn('TRY AGAIN', () => { fbRetry(); setTimeout(() => rerender(), 800); }, 'sm')}</div>` : ''}</div>`;
  const dr = () => $('frCode') ? frNorm($('frCode').value) : FR.draft;
  let h = `<div class="card sel"><h3>INVITE A FRIEND</h3><p>Send them this link. When they open it they are on your list and you are on theirs, nothing else to do. Your code is <b>${FR.code}</b>.</p>`
    + `<input type="text" readonly value="${esc(frLink())}" onfocus="this.select()" data-padkb="1" style="margin-top:6px"><div style="margin-top:6px">${Btn('SEND INVITE LINK', frShare, 'sm')}</div></div>`;
  h += `<div class="card"><h3>ADD BY CODE</h3><div class="row"><input type="text" id="frCode" maxlength="12" placeholder="FRIEND'S CODE" value="${esc(FR.draft)}" data-padkb="1" data-k="${on(el => { FR.draft = frNorm(el.value); })}" style="flex:1">${Btn('ADD', async () => { const c = dr(); FR.draft = ''; await frAddCode(c); rerender(); }, 'sm')}</div>${FR.msg ? `<p class="mu" style="margin-top:6px">${esc(FR.msg)}</p>` : ''}</div>`;
  const ids = Object.keys(FR.friends), rows = ids.map(uid => ({ uid, p: frPeer(uid), n: frName((FR.prof[uid] || {}).n || FR.friends[uid].n), seen: (FR.prof[uid] || {}).seen }));
  rows.sort((a, b) => (!!b.p - !!a.p) || a.n.localeCompare(b.n));
  const nOn = rows.filter(r => r.p).length;
  h += `<div class="cat">FRIENDS · ${ids.length}${nOn ? ` · <span style="color:var(--go)">${nOn} online</span>` : ''}</div>`;
  if (!rows.length) h += `<p class="mu">Nobody yet. Send your link to a friend, or press + FRIEND next to someone in the park.</p>`;
  const crew = NET.crew ? NET.crew.m : [];
  for (const r of rows) {
    const p = r.p, busy = p && (p.presence.w === 'game' || !!NET.out), inCrew = p && (crew.includes(p.peer) || NET.inCrew === p.peer), full = crew.length >= 5;
    h += `<div class="card ${p ? 'sel' : ''}"><div class="row" style="flex-wrap:wrap"><div class="g"><h3><span style="color:${p ? 'var(--go)' : 'var(--mu, #8d8d99)'}">●</span> ${esc(r.n)}${p ? ` <span class="mu">${p.presence.o | 0} OVR</span>` : ''}</h3><p>${p ? esc(frWhere(p)) + (inCrew ? ' · in your crew' : '') : esc(frAgo(r.seen))}</p></div>`
      + (p && !inCrew && !NET.inCrew ? Btn('+ CREW', () => { netInvite(p.peer, null, 0, 'crew'); rerender(); }, 'sm cy', busy || full) : '')
      + Btn('REMOVE', () => { frRemove(r.uid); }, 'sm alt') + `</div></div>`;
  }
  return h;
}
// the Online screen when there is no live room yet: why, in plain words
function offlineCard() {
  if (FB.on) {
    const bad = FB.status === 'error';
    return `<div class="card"><h3>${bad ? 'NOT CONNECTED' : FB.slow ? 'STILL CONNECTING…' : 'CONNECTING…'}</h3><p>${bad ? esc(FB.err) : FB.slow ? 'This is taking a while. A school or work network can block online play: try your phone data or another network.' : 'Getting you into the park.'}</p>${bad || FB.slow ? `<div style="margin-top:6px">${Btn('TRY AGAIN', () => { fbRetry(); setTimeout(() => rerender(), 800); }, 'sm')}</div>` : ''}</div>`;
  }
  return `<div class="card"><h3>OFFLINE</h3><p>Online play works from the game's shared Claude link, for people signed in that it is shared with, or from the web version. Opened as a file, the game is single player (plus local player 2 with a controller on a computer).</p></div>`;
}
