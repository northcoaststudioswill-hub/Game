// GOT NEXT — 0.53: your phone. The people on the Block text you: a good morning with the day's event and the weather,
// run invites (show up at that court today and the game pays extra), and what they thought of your last game. Reply and
// they like you more; the people who like you most send the invites that pay best. A week ahead on the calendar.
// Open it with the 📱 button, O on a keyboard, or from the map.
'use strict';
const PHONE_WHO = {
  'TREY': { c: '#ff2d78', i: '🎲' }, 'SHARPIE': { c: '#33e0ff', i: '✏️' }, 'COACH OVERTIME': { c: '#3dffa0', i: '📋' },
  'SOY DOG SAL': { c: '#f2c14e', i: '🌭' }, 'AARON': { c: '#f2c14e', i: '🥤' }, 'NEXX': { c: '#a78bff', i: '🎥' },
  'BOTTIE': { c: '#c8d0d8', i: '🤖' }, 'OLD HEAD': { c: '#ff8a3c', i: '👴' },
};
const PHONE_PLACES = { pit: 'THE CAGES', roof: 'THE ROOF', crib: 'YOUR CRIB' };
const PHONE_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
function phone() { const P = S.phone || (S.phone = { th: {}, rel: {}, day: '', inv: null, unread: 0, seq: 0 }); P.th = P.th || {}; P.rel = P.rel || {}; return P; }
function phoneRel(n) { return phone().rel[n] || 0; }
function phoneHearts(n) { const r = Math.min(10, phoneRel(n)), f = Math.floor(r / 2); return '♥'.repeat(f) + '♡'.repeat(5 - f); }
// a text arrives. replies: [[button, what you send, how much they like it]]
function phoneText(n, txt, replies, quiet) {
  const P = phone(), th = P.th[n] || (P.th[n] = []);
  th.push({ id: ++P.seq, from: n, txt, t: Date.now(), rp: replies || null, done: !replies });
  if (th.length > 30) th.splice(0, th.length - 30);
  P.unread++; P.last = n; phoneBadge();
  if (!quiet && !MT) { toast('📱 ' + n, txt.length > 70 ? txt.slice(0, 68) + '…' : txt); sfx('ui'); }
}
function phoneReply(n, msg, i) {
  const P = phone(), r = msg.rp && msg.rp[i]; if (!r || msg.done) return;
  msg.done = true; msg.pick = i; P.th[n].push({ id: ++P.seq, from: 'me', txt: r[1], t: Date.now(), done: true });
  P.rel[n] = clamp((P.rel[n] || 0) + (r[2] || 0), 0, 10); save(); sfx('ui');
}
function phoneBadge() {
  const b = typeof document !== 'undefined' && document.querySelector('#emobar [data-em=phone]'); if (!b) return;
  const n = (S && S.phone && S.phone.unread) || 0; b.dataset.n = n > 9 ? '9+' : n || ''; b.classList.toggle('badge', n > 0);
}
// ---------- the day ----------
function phoneDayKey(off) { const d = new Date(); d.setDate(d.getDate() + off); return { k: d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), wd: d.getDay(), d: d.getDate() }; }
function phoneDayOf(k) { return { ev: DAY_EVENTS[dayHash(k, 7) % DAY_EVENTS.length], wx: WEATHERS[dayHash(k, 13) % WEATHERS.length][1] }; }
// first time on the Block each day: good morning, and somebody wants you at their run
function phoneDaily() {
  if (!S || !S.created) return; const P = phone(), k = dayKey(); if (P.day === k) return; P.day = k;
  const { ev, wx } = phoneDayOf(k);
  phoneText('TREY', `Morning. ${wx} today. It's ${ev.n}: ${ev.d} Odds are posted.`, [['👍', '👍', 1], ['Odds on me?', 'What are the odds on me today?', 1]], true);
  // the invite: from whoever likes you most (a little luck in it), to a court, for a bonus if you show and play there today
  const who = Object.keys(PHONE_WHO).filter(n => n !== 'TREY'), h = dayHash(k, 29);
  const by = who.map((n, i) => [n, phoneRel(n) + ((h >> i) & 3)]).sort((a, b) => b[1] - a[1])[0][0];
  const place = ['pit', 'pit', 'roof', 'crib'][h % 4], vc = 60 + phoneRel(by) * 12;
  P.inv = { by, place, vc, day: k, used: false };
  phoneText(by, `Run at ${PHONE_PLACES[place]} today. Pull up and play one there: +${vc} HC on me if you win it, half if you don't.`, [['I\'m there', 'I\'m there.', 2], ['Maybe', 'Maybe. We\'ll see.', 0]], true);
  evMorning(); if (typeof kkDaily === 'function') kkDaily(); save(); if (!MT) setTimeout(() => toast('📱 ' + P.unread + ' NEW TEXTS', 'Open your phone: the 📱 button, O, or the map.'), 900);
}
// ---------- after a game ----------
function phonePlaceOf(st) { return st && st.roof ? 'roof' : st && st.crib ? 'crib' : 'pit'; }
// the invite pays out, and somebody has something to say about it
function phoneGame(res, m, st) {
  if (!S || !res || res.quit || res.practice || res.drill) return null; const P = phone(), s = res.stats; let out = null;
  const I = P.inv; if (I && !I.used && I.day === dayKey() && I.place === phonePlaceOf(st)) {
    I.used = true; const vc = res.win ? I.vc : Math.round(I.vc / 2); P.rel[I.by] = clamp((P.rel[I.by] || 0) + 1, 0, 10);
    out = { vc, rep: res.win ? 10 : 4, note: `SHOWED UP FOR ${I.by}'S RUN · +${vc} HC` };
  }
  const r = phoneReact(res, s); if (r) setTimeout(() => phoneText(r[0], r[1], r[2]), 4200);
  save(); return out;
}
// what the Block thought: the most notable thing about the game picks who texts
function phoneReact(res, s) {
  const rp = (a, b) => [[a, a, 1], [b, b, 2]], fga = s.fga || 0, fgm = s.fgm || 0;
  const opts = [];
  if (s.pts >= 9) opts.push([5, 'SHARPIE', `${s.pts}. I wrote it down. Twice, in case the first one was a mistake.`, rp('Write it bigger', 'Appreciate the ink')]);
  if (s.dunks >= 2) opts.push([4, 'BOTTIE', `${s.dunks} DUNKS. THE RIM HAS FILED A COMPLAINT. I AM ITS LAWYER.`, rp('Tell it to toughen up', 'My bad, rim')]);
  if (s.ankles >= 1) opts.push([4, 'OLD HEAD', `Saw you put that boy on the floor. Back in my day we helped him up. Then did it again.`, rp('That\'s the plan', 'Learned it from you')]);
  if (s.ast >= 4) opts.push([3, 'COACH OVERTIME', `${s.ast} assists. That's basketball. Everything else is just people throwing a ball.`, rp('Easy', 'Thanks Coach')]);
  if (res.grade === 'A') opts.push([3, 'COACH OVERTIME', `Teammate grade A. That's the one I care about. Points come and go.`, rp('Points too though', 'Means a lot')]);
  if (s.blk >= 2) opts.push([3, 'NEXX', `Got both blocks on tape. Sending to everyone. Everyone.`, rp('Send it to his mom', 'Send me the clip')]);
  if (!res.win && res.score && res.score[0] === 0) opts.push([6, 'COACH OVERTIME', `Skunked. Film session, my place. Bring snacks. Bring humility.`, rp('It was the rim', 'Yeah. I\'ll be there')]);
  if (!res.win && fga >= 8 && fgm / Math.max(1, fga) < 0.35) opts.push([5, 'COACH OVERTIME', `${fgm} for ${fga}. Pass it once. I dare you.`, rp('They were good looks', 'Fair')]);
  if (res.win && res.shutout) opts.push([6, 'TREY', `A skunk. I had the under. You owe me nothing and I'm still mad.`, rp('Should\'ve bet on me', 'Sorry Trey')]);
  if (res.win) opts.push([1, pick(['SOY DOG SAL', 'AARON']), pick(['Heard you won. Next one\'s on me.', 'W! Come by, I\'ll have one ready.', 'Winner\'s plate is waiting.']), rp('On my way', 'You\'re the best')]);
  else opts.push([1, pick(['SOY DOG SAL', 'OLD HEAD']), pick(['Tough one. Food fixes it. Come by.', 'Losing is just winning that hasn\'t happened yet. I think.', 'Shake it off. Run it back.']), rp('Run it back', 'Thanks for that')]);
  opts.sort((a, b) => b[0] - a[0]); const o = opts[0]; return [o[1], o[2], o[3]];
}
// ---------- the phone itself ----------
function uiPhone(tab, who) {
  if (!S) return; if (W && W.me) { W.me.vx = W.me.vz = 0; } phoneDaily();
  const st = { tab: tab || 'texts', who: who || null };
  openPanel(() => {
    const P = phone(); if (st.who) { const th = P.th[st.who] || []; th.forEach(m => m.seen = true); }
    P.unread = Object.values(P.th).reduce((a, th) => a + th.filter(m => m.from !== 'me' && !m.seen).length, 0); phoneBadge();
    const tabs = [['texts', 'TEXTS'], ['week', 'WEEK'], ['people', 'PEOPLE'], ['squad', 'SQUAD'], ['kicks', 'KICKS']];
    let h = `<div class="ph"><h2>📱 PHONE</h2>${Btn('✕', uiClose, 'alt sm')}</div><div class="tabs tight">` + tabs.map(([k, n]) => Btn(n, () => { st.tab = k; st.who = null; rerender(); }, st.tab === k ? 'sel' : '')).join('') + `</div><div class="pb">`;
    if (st.tab === 'texts' && st.who) h += phoneThread(st, P);
    else if (st.tab === 'texts') h += phoneInbox(st, P);
    else if (st.tab === 'week') h += phoneWeek(P);
    else if (st.tab === 'squad') h += sqPage(st);
    else if (st.tab === 'kicks') h += kkPage(st);
    else h += phonePeople(P);
    return h + `</div>`;
  }, 'side');
}
function phoneInbox(st, P) {
  const names = Object.keys(P.th).filter(n => P.th[n].length).sort((a, b) => P.th[b][P.th[b].length - 1].t - P.th[a][P.th[a].length - 1].t);
  if (!names.length) return `<p class="mu" style="margin-top:8px">No texts yet. People on the Block text you in the morning and after your games.</p>`;
  return names.map(n => { const th = P.th[n], m = th[th.length - 1], un = th.filter(x => x.from !== 'me' && !x.seen).length, W_ = PHONE_WHO[n] || { c: '#ece9e2', i: '💬' };
    return `<div class="card${un ? ' sel' : ''}"><div class="row"><div class="g"><h3 style="color:${W_.c}">${W_.i} ${esc(n)}${un ? ` <span class="cy">· ${un} new</span>` : ''}</h3><p class="mu">${m.from === 'me' ? 'You: ' : ''}${esc(m.txt.length > 80 ? m.txt.slice(0, 78) + '…' : m.txt)}</p></div>${Btn('OPEN', () => { st.who = n; rerender(); }, 'sm')}</div></div>`; }).join('');
}
function phoneThread(st, P) {
  const n = st.who, th = P.th[n] || [], W_ = PHONE_WHO[n] || { c: '#ece9e2', i: '💬' };
  let h = `<div class="row" style="margin:8px 0">${Btn('◂ TEXTS', () => { st.who = null; rerender(); }, 'sm alt')}<h3 style="color:${W_.c};margin-left:8px">${W_.i} ${esc(n)} <span class="mu">${phoneHearts(n)}</span></h3></div>`;
  for (const m of th) {
    const me = m.from === 'me';
    h += `<div class="card" style="max-width:86%;${me ? 'margin-left:auto;border-color:var(--gold)' : ''}"><p>${esc(m.txt)}</p>`;
    if (!me && m.rp && !m.done) h += `<div style="margin-top:6px">` + m.rp.map((r, i) => Btn(esc(r[0]), () => { phoneReply(n, m, i); rerender(); }, 'sm')).join(' ') + `</div>`;
    h += `</div>`;
  }
  const I = P.inv; if (I && I.by === n && I.day === dayKey() && !I.used) h += `<p class="mu">Invite: play a game at ${PHONE_PLACES[I.place]} today for +${I.vc} HC (half if you lose).</p>`;
  return h;
}
function phoneWeek(P) {
  let h = `<p class="mu" style="margin:8px 0">The Block's week: each day's event and weather.</p>`;
  for (let i = 0; i < 7; i++) {
    const D = phoneDayKey(i), { ev, wx } = phoneDayOf(D.k), I = P.inv && P.inv.day === D.k ? P.inv : null;
    h += `<div class="card${i === 0 ? ' sel' : ''}"><h3>${i === 0 ? 'TODAY' : PHONE_DAYS[D.wd] + ' ' + D.d} · ${esc(ev.n)}</h3><p class="mu">${esc(ev.d)} · ${esc(wx)}</p>`
      + (I ? `<p class="cy">${esc(I.by)}'s run at ${PHONE_PLACES[I.place]}: +${I.vc} HC${I.used ? ' · played ✓' : ''}</p>` : '') + evCard(i === 0 ? evWeekday() : D.wd, i === 0) + `</div>`;
  }
  return h;
}
function phonePeople(P) {
  return `<p class="mu" style="margin:8px 0">Reply to texts and show up to their runs and they like you more. The people who like you most send the runs that pay best (+12 HC an invite for every heart point).</p>`
    + Object.keys(PHONE_WHO).map(n => { const W_ = PHONE_WHO[n]; return `<div class="card"><div class="row"><div class="g"><h3 style="color:${W_.c}">${W_.i} ${esc(n)}</h3><p class="mu">${phoneHearts(n)} · invites pay +${60 + phoneRel(n) * 12} HC</p></div>${P.th[n] && P.th[n].length ? Btn('TEXTS', () => uiPhone('texts', n), 'sm alt') : ''}</div></div>`; }).join('');
}
addEventListener('keydown', e => { if (e.code === 'KeyO' && W && !MT && !uiBusy() && !W.build && !W.fc && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); uiPhone(); } });
