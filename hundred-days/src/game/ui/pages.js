/**
 * The satchel's other pages. Tasks, People and Bag are one thing with different things on it: a list to go through on the
 * left, and on the right a sheet about whichever one she is looking at, with what A does written on it.
 */
import { iconURL } from './icons.js';
import { describe, parseActivity, toldStories } from '../schedule.js';
import { CHAINS } from '../stories.js';
import { personOf, KEY_OF, CAST } from '../cast.js';
import { SIDE_NAME, sideOf } from '../sides/nodes.js';
import { setFocus } from './nav.js';
const $ = (s, r) => r.querySelector(s), first = (c) => c.name.split(' ')[0], low = (s) => s[0].toLowerCase() + s.slice(1), cap = (s) => s[0].toUpperCase() + s.slice(1), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const ic = (k) => `<i class="ic" style="background-image:url(${iconURL(k)})"></i>`, plain = (t) => t.replace(/<[^>]*>/g, '');
const BOND = ['Stranger', 'Met', 'Acquaintance', 'Friendly', 'Trusted', 'Close', 'Dear to you', 'Dear to you', 'Family, or near it'];
const pips = (n) => `<span class="pips">${Array.from({ length: 8 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

class ListPage {
  constructor(game, satchel) { this.G = game; this.bag = satchel; this.sel = null; }
  get ui() { return this.bag.ui; }
  html() { return '<div class="list"></div><article class="card"></article>'; }
  mount(root) {
    this.root = root; this.list = $('.list', root); this.box = $('.card', root); this.fill();
    root.onclick = (e) => { const b = e.target.closest('[data-id]'), a = e.target.closest('[data-do]'); if (b) this.pick(b.dataset.id); if (a) this.act(a.dataset.do); };
  }
  unmount() { this.root.onclick = null; this.root = null; }
  fill() {
    this.groups = this.make().filter((g) => g.rows.length || g.none); this.rows = this.groups.flatMap((g) => g.rows); if (!this.rows.some((r) => r.id === this.sel)) this.sel = this.rows[0]?.id ?? null;
    this.list.innerHTML = this.groups.map((g) => `<h4>${g.title}${g.small ? `<small>${g.small}</small>` : ''}</h4>${g.rows.map((r) => `<button type="button" class="row ${r.cls || ''}" data-id="${r.id}">${r.face || ic(r.icon || 'goal')}<span><b>${r.name}</b>${r.sub ? `<small>${r.sub}</small>` : ''}</span>${r.tag ? `<em class="${r.bad ? 'bad' : ''}">${r.tag}</em>` : ''}</button>`).join('') || `<p class="none">${g.none}</p>`}`).join('');
    this.pick(this.sel, true);
  }
  get row() { return this.rows.find((r) => r.id === this.sel); }
  pick(id, quiet) {
    this.sel = id; const el = id !== null && [...this.list.querySelectorAll('.row')].find((b) => b.dataset.id === id); setFocus(this.list, el || null); if (el && this.rows[0]?.id === id) this.list.scrollTop = 0; if (!quiet) this.G.sound.ui?.('move');
    this.card(); if (this.bag.isOpen) this.bag.footing();
  }
  card() { const r = this.row; this.box.innerHTML = r ? `${r.card()}${this.does(r)}` : ''; this.box.scrollTop = 0; if (r) this.after?.(r); }
  /** What can be done with it, on the sheet itself for the mouse and in the words along the foot for everybody. */
  does(r) { const l = this.doing(r); return l.length ? `<div class="acts">${l.map(([k, g, t]) => `<button type="button" data-skip data-do="${k}">${this.G.input.glyph(g)}${t}</button>`).join('')}</div>` : ''; }
  doing(r) { return [r.mark && ['mark', 'confirm', this.marked(r) ? 'Take the thread off' : 'Tie a thread there'], r.mark && ['show', 'alt1', 'Show on the map'], r.do && ['do', r.mark ? 'alt2' : 'confirm', r.do[0]]].filter(Boolean); }
  marked(r) { const A = this.ui.marker.at, p = A && this.ui.marker.where; return !!A && (r.mark.who ? A.who === r.mark.who : !A.who && Math.hypot(p.x - r.mark.x, p.z - r.mark.z) < 0.5); }
  act(what) {
    const r = this.row; if (!r) return; what ||= r.mark ? 'mark' : 'do';
    if (what === 'mark' && r.mark) { const M = this.ui.marker; if (this.marked(r)) { M.clear(); this.G.sound.ui?.('back'); } else M.set(r.mark, r.mark.who ? r.mark.who.name : 'Your mark', r.mark.who || null); this.G.rumble(0.1, 0.25, 60, 'ui'); this.card(); this.bag.footing(true); }
    if (what === 'show' && r.mark) { const p = r.mark.who ? this.bag.pages.map.whereIs(r.mark.who) : r.mark; this.bag.pages.map.goto = { x: p.x, z: p.z }; this.bag.turn('map'); }
    if (what === 'do' && r.do) { this.G.sound.ui?.('select'); r.do[1](); if (this.root) { this.fill(); this.bag.footing(true); } }
  }
  input(I) {
    const p = I.pressed; if (I.scroll) this.box.scrollTop += I.scroll;
    if (p.has('interact')) { p.delete('interact'); this.act(); return true; } if (p.has('alt1')) { this.act('show'); return true; } if (p.has('alt2')) { if (this.row?.mark) this.act('do'); return true; }
    const i = this.rows.findIndex((r) => r.id === this.sel); for (const [k, d] of [['up', -1], ['down', 1]]) if (p.has(k) && this.rows.length) { this.pick(this.rows[(i + d + this.rows.length) % this.rows.length].id); return true; }
    if (p.has('left') || p.has('right')) this.box.scrollBy({ top: (p.has('right') ? 1 : -1) * this.box.clientHeight * 0.4, behavior: 'smooth' }); return true;
  }
  foot() { const r = this.row, l = r ? this.doing(r).map(([, g, t]) => [g, t]) : []; if (this.box && this.box.scrollHeight > this.box.clientHeight + 8) l.push(['scroll', 'Read on']); return l; }
  at(p) { const q = this.bag.pages.map.door(p); return { x: q.x, z: q.z }; }
}

/* ------------------------------------------------------------ tasks */

export class TasksPage extends ListPage {
  /** Who or where a task is about, from its words: the person or place she knows of that is named in it. */
  locate(t) {
    const G = this.G, C = G.campaign, s = plain(t), beat = C.current().find((b) => b.goal && s.startsWith(plain(C.goalOf(b)).slice(0, 40))), person = (c) => ({ ...this.at(C.whereabouts(c)), who: c });
    if (beat) { const k = C.whoKey(beat), c = k && C.c(k), p = beat.pos ? beat.pos(C.S, C) : c ? null : beat.place ? C.spot(beat.place)?.pos : null; if (p) return this.at(p); if (c) return person(c); }
    let best = null, at = 1e9; for (const c of G.citizens) for (const n of [c.name, first(c)]) { const i = s.search(new RegExp(`\\b${n}\\b`)); if (i >= 0 && i < at) { at = i; best = c; } }
    const to = s.match(/\bto ([A-Z]\w+)/), who = to && G.citizens.find((x) => first(x) === to[1]); if (who) best = who;
    if (best) return person(best); const b = G.world.buildings.find((x) => x.name && s.includes(x.name)); return b ? this.at(b.door.outside) : null;
  }
  make() {
    const G = this.G, D = G.pageData(), hud = this.ui.hud, goal = hud.goals.now || hud.goals.main || null, has = (m) => { try { return new Set(m.journal()); } catch (e) { return new Set(); } }, story = has(G.stories), err = has(G.errands), act = has(G.action), proj = has(G.projects), risk = new Set((G.still.people.atRisk?.() || []).map((r) => r.text.replace(/<\/?b>/g, '')));
    const kind = (t) => (/in danger/.test(t.slice(0, 60)) || risk.has(t) ? 'key' : /is in the Stillness/.test(t.slice(0, 60)) ? 'still' : t.startsWith('Deliver') ? 'deliver' : story.has(t) ? 'star' : err.has(t) ? 'bubble' : act.has(t) ? (/run down/.test(t) ? 'key' : /crank|shift/i.test(t) ? 'goal' : 'lamp') : proj.has(t) ? 'bubble' : 'goal');
    const row = (t, i, o = {}) => {
      const m = t.match(/^<b>(.*?)<\/b>\s*(.*)$/s), s = plain(t), cut = m ? null : s.match(/^(.{12,}?[.!?:])(\s|$)(.*)$/s), name = m ? m[1].replace(/[.:]$/, '') : cut ? cut[1].replace(/[.:]$/, '') : s, rest = m ? plain(m[2]) : cut ? cut[3] : '', mark = o.pos ?? this.locate(t), k = o.icon || kind(t);
      return { id: `${o.g || 't'}${i}`, icon: k, name, sub: rest, cls: k === 'key' ? 'danger' : '', mark, card: () => this.sheet(o.title || (m ? name : null), m ? m[2] : t, mark, k) };
    };
    const like = D.tasks.filter((t) => /\(if you like\)/.test(t)), rest0 = D.tasks.filter((t) => !like.includes(t)), hand = rest0.filter((t) => t.startsWith('Deliver') || err.has(t) || story.has(t) || act.has(t) || proj.has(t)), rest = rest0.filter((t) => !hand.includes(t)), danger = rest.filter((t) => ['key', 'still'].includes(kind(t))), now = rest.filter((t) => !danger.includes(t));
    const gp = goal && hud._where(goal.pos), gm = gp ? { ...this.at(gp), ...(goal.pos.dna ? { who: goal.pos } : {}) } : null, open = G.courier.table().length + G.citizens.filter((c) => c.awake && G.courier.offerFrom(c)).length, strip = (t) => t.replace(/ ?<small>\(if you like\)<\/small>/, ''), day1 = G.guide.available && !G.guide.hidden ? G.guide.rows() : [];
    return [
      { title: D.head.title, small: `Day ${G.day}`, rows: [...(goal ? [row(goal.line, 0, { g: 'goal', pos: gm, title: 'Today', icon: 'goal' })] : []), ...now.map((t, i) => row(t, i, { g: 'now' }))], none: 'The day is yours.' },
      { title: 'In danger', rows: danger.map((t, i) => row(t, i, { g: 'dan' })) },
      { title: 'The first day', rows: day1.map((q, i) => ({ id: `first${i}`, icon: q.done ? 'tick' : 'goal', name: q.name, sub: q.done ? 'done' : '', cls: q.done ? 'done' : '', mark: q.pos ? this.at(q.pos) : null, do: ['Put this list away', () => G.guide.setHidden(true)], card: () => this.sheet(q.name, q.text, null, q.done ? 'tick' : 'goal') })) },
      { title: 'In hand', rows: hand.map((t, i) => row(t, i, { g: 'hand' })) },
      { title: 'Waiting to go out', rows: open ? [{ id: 'open', icon: 'offer', name: plural(open, 'thing'), sub: 'on your table, or in somebody’s hand', mark: this.at(G.home.door.outside), card: () => this.sheet('Waiting to go out', `${open === 1 ? 'There’s one thing' : `There are ${open} things`} to go out today, on your table up at Rookery Row or in people’s hands. An envelope over someone’s head means they’ve something to send.`, null, 'offer') }] : [] },
      { title: 'If you like', rows: like.map((t, i) => row(strip(t), i, { g: 'like' })) },
      { title: 'Lately', small: 'in case you missed it', rows: this.ui.notices.log.slice(-7).reverse().map((n, i) => ({ id: `news${i}`, icon: n.icon, name: plain(n.text), sub: `Day ${n.day}, ${this.bag.hhmm(n.hour)}`, cls: 'late', card: () => this.sheet(`Day ${n.day}, ${this.bag.hhmm(n.hour)}`, n.text, null, n.icon) })) },
    ];
  }
  sheet(title, text, mark, icon) {
    const c = mark?.who; return `<header>${c && (c.trust || c.stopped) ? this.ui.journal._face(c) : ic(icon)}<div><h3>${title || (c ? c.name : 'To do')}</h3>${c ? `<p>${title && title !== c.name ? `${c.name} · ` : ''}${this.where(c)}</p>` : ''}</div></header><p class="body">${text}</p>${title === 'Today' ? `<blockquote>${this.G.pageData().head.goal}</blockquote>` : ''}`;
  }
  where(c) { return c.stopped ? 'stopped' : c.state === 'inside' || !c.awake ? `indoors${c.home ? `, ${c.home.name}` : ''}` : describe(c.act || parseActivity('wander')); }
}

/* ------------------------------------------------------------ people */

export class PeoplePage extends ListPage {
  make() {
    const G = this.G, D = (this.D = G.pageData()), all = this.ui.dangers(), l = G.citizens.filter((c) => c.trust || c.stopped || all.some((d) => d.c === c)).sort((a, b) => b.trust - a.trust || a.name.localeCompare(b.name)), dan = (c) => all.find((d) => d.c === c), still = (c) => G.still.people.S.caught?.some((e) => e.k === KEY_OF[c.dna.id]);
    const row = (c) => ({ id: c.dna.id, face: this.ui.journal._face(c), name: c.trust || dan(c) ? c.name : 'Someone you never met', sub: c.stopped ? (still(c) ? 'in the Stillness' : 'stopped') : `${pips(Math.min(8, c.trust))}${D.roles[c.scheduleName]}`, tag: dan(c) && !c.stopped ? 'in danger' : '', bad: true, cls: c.stopped ? 'gone' : dan(c) ? 'danger' : '', mark: { ...this.at(G.campaign.whereabouts(c)), who: c }, card: () => this.person(c) });
    const bad = l.filter((c) => dan(c) && !c.stopped), up = l.filter((c) => !c.stopped && !bad.includes(c)), gone = l.filter((c) => c.stopped);
    return [{ title: 'In danger', rows: bad.map(row) }, { title: 'People you know', small: `${l.filter((c) => c.trust).length} of ${G.citizens.length}`, rows: up.map(row), none: bad.length ? '' : 'You haven’t met anyone yet. Walk up to someone in the plaza and say good morning.' }, { title: 'Stopped', rows: gone.map(row) }];
  }
  person(c) {
    const G = this.G, k = KEY_OF[c.dna.id], st = G.events.stopped.find((e) => e.id === c.dna.id), n = Math.min(8, c.trust), told = toldStories(c), me = personOf(c), d = c.stopped ? null : this.ui.dangers().find((q) => q.c === c), side = c.trust >= 2 && G.day >= 14 ? sideOf(k) : null;
    const chains = CHAINS.filter((ch) => { try { return ch.owner(G) === c; } catch (e) { return false; } }).map((ch) => [ch, G.stories.st(ch)]).filter(([, s]) => s.active || s.done);
    const memo = { wound: 'You wound them when they had run down.', got: (m) => `You brought them ${m.item}.`, sent: (m) => `You carried ${m.item} for them.`, sat: 'You sat with them for a while.', story: null };
    const mem = [...new Set((c.memory || []).map((m) => { const t = memo[m.kind]; return t ? `<li><small>Day ${m.day}</small> ${typeof t === 'function' ? t(m) : t}</li>` : ''; }).filter(Boolean))].slice(-4).reverse();
    return `<header class="big">${this.ui.journal._face(c)}<div><h3>${c.trust || d ? c.name : 'Someone you never met'}</h3><p>${this.D.roles[c.scheduleName]} · ${c.home ? c.home.name : 'no fixed door'}</p><div class="bond">${pips(n)}${BOND[n]}</div>${side ? `<p>Stands with ${SIDE_NAME[side]}</p>` : ''}</div></header>
${d ? `<p class="bad"><b>In danger${d.until > G.day ? `, before day ${d.until + 1}` : ', tonight'}.</b> ${d.text}</p>` : ''}
<p>${st ? `Stopped on day ${st.day}.` : `<b>Now:</b> ${c.awake ? describe(c.act || parseActivity('wander')) : 'indoors'}.<br><b>Today:</b> ${low(G.courier.desk.day(c))}`}</p>
${c.trust >= 3 && me && G.day >= (me.until || 0) ? `<p><b>Wants</b> ${low(me.want)}${c.trust >= 5 ? `<br><b>Fears</b> ${low(me.fear)}` : ''}</p>` : ''}
${told.length ? `<h4>In their words</h4>${told.map((t) => `<blockquote>${t}</blockquote>`).join('')}` : ''}${!st && told.length < 3 ? `<p class="hint">${told.length ? 'There is more they might tell you.' : 'They might tell you about themselves, once they trust you.'}</p>` : ''}
${chains.map(([ch, s]) => `<h4>${ch.title}</h4><p>${s.done ? 'Finished. You were there for all of it.' : ((j) => (typeof j === 'function' ? j(s, G, c, ch) : j) || '')(ch.steps[s.step]?.journal)}</p>`).join('')}
${mem.length ? `<h4>Between you</h4><ul class="mem">${mem.join('')}</ul>` : ''}`;
  }
}

/* ------------------------------------------------------------ the bag */

export class BagPage extends ListPage {
  make() {
    const G = this.G, J = G.courier, D = J.dead, F = G.fight, T = F?.teachings || {}, knows = (F?.techniques || []).filter((t) => T[t]), hints = J.gains.hints(), rec = G.pageData().record;
    const kind = (j) => (j.anon ? 'quest' : j.glass ? 'glass' : j.hot ? 'hot' : j.size >= 4 ? 'heavy' : j.quiet ? 'shut' : j.stopped ? 'cog' : j.turn ? 'key' : j.sign ? 'sign' : j.by ? 'clock' : J.size(j) > 1 ? 'deliver' : 'offer');
    const post = (j) => { const c = J.byId(j.to), st = J.state(j); return { id: `j${j.id}`, icon: kind(j), name: cap(j.item), sub: j.anon ? 'no name on it' : `for ${c.name}${st ? ` · ${st}` : ''}`, mark: j.anon ? null : { ...this.at(J.whereTo(j)), ...(J.through(j) || c.stopped ? {} : { who: c }) }, card: () => `<canvas class="pic"></canvas><h3>${cap(j.item)}</h3>${j.anon ? '' : `<p>For <b>${c.name}</b>. ${c.stopped ? 'They’ve stopped.' : J.through(j) && c.home ? `Through the door at ${c.home.name}.` : J.desk.day(c)}</p>`}${J.desk._rules(j)}`, pic: j }; };
    const lines = J.round.hist.slice(-9).reverse().map((h) => `<li><small>Day ${h.d}</small> ${plural(h.n, 'thing')} delivered${h.k ? '. <b>A clean round.</b>' : [h.l && `${h.l} late`, h.b && `${h.b} damaged`, h.s && `${h.s} seen by the wrong person`].filter(Boolean).map((t) => `, ${t}`).join('') + '.'}</li>`);
    const dead = D.S.opened ? [...D.left.map((d) => ({ id: `d${d.id}`, icon: d.last ? 'star' : 'quest', name: d.title, sub: D.inBag === d ? 'in your coat' : 'in the crate at home', card: () => `<canvas class="pic"></canvas><h3>${d.title}</h3>${J.desk.clues(d)}`, dead: d.id })), ...D.placed.map((d) => ({ id: `d${d.id}`, icon: 'tick', name: d.title, sub: `delivered on day ${D.st(d.id).day}`, cls: 'done', card: () => `<h3>${d.title}</h3><p class="body">${D.st(d.id).at === 'left' ? 'You read it to the door.' : d.after}</p>` }))] : [];
    const hands = [['strike', 'Strike. Hold it back to wind up.'], ['guard', 'Guard, and keep facing one of them.'], ['parry', 'Just as a blow lands: turn it aside.'], ['dodge', 'Step clear.'], ['next', 'Look at the next one.']];
    return [
      { title: 'In the bag', small: `${J.used} of ${J.cap} places`, rows: [...J.carrying().map(post), ...this.extra()], none: 'Nothing. It’s a strange feeling, on the shoulder.' },
      { title: 'Still on the table at home', rows: J.table().map(post) },
      { title: 'The key-blade', rows: [...(F?.armed ? [{ id: 'blade', icon: 'blade', name: 'A winding key, as long as your arm', sub: 'across your back', card: () => `<h3>The key-blade</h3><p class="body">It winds, it stops, and with some persuasion it settles an argument.</p><dl class="keys">${hands.map(([g, t]) => `<dt>${G.input.glyph(g)}</dt><dd>${t}</dd>`).join('')}</dl>${knows.length < Object.keys(T).length ? '<p class="hint">Other people know other ways of holding it. They’d have to like you.</p>' : ''}` }] : []), ...knows.map((t) => ({ id: `k${t}`, icon: 'blade', name: T[t].name, sub: `from ${(CAST[T[t].by]?.name || 'somebody').split(' ')[0]}`, card: () => `<h3>${T[t].name}</h3><p class="body">${T[t].how}</p><blockquote>${T[t].line}</blockquote><p class="hint">Yours for good, whatever happens to the hundred days.</p>` }))] },
      { title: 'Keepsakes', rows: G.stories.keepsakes.map((x, i) => ({ id: `s${i}`, icon: 'star', name: cap(x.text), sub: `from ${x.who}`, card: () => `<div class="keepsake">${ic('star')}<p>${cap(x.text)}.</p><small>from ${x.who}</small></div>` })), none: 'Nothing yet. People give you something of their own, when you’ve seen their story through. A gold star marks somebody with one to begin.' },
      { title: 'Dead letters', small: dead.length ? `${D.placed.length} delivered` : '', rows: dead },
      { title: 'The round book', rows: [{ id: 'book', icon: 'book', name: `${plural(J.delivered, 'thing')} carried`, sub: J.round.cleans ? plural(J.round.cleans, 'clean round') : 'and what else you’ve done', card: () => `<h3>The round book</h3><div class="count">${rec.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>${lines.length ? `<h4>Lately</h4><ul class="mem">${lines.join('')}</ul>` : ''}${hints.length ? `<h4>It would help</h4><ul>${hints.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}` }] },
    ];
  }
  /** What the story has given her to carry: every part of the game hands these over as list items. */
  extra() {
    const G = this.G, d = document.createElement('ul'); d.innerHTML = G.campaign.carried() + G.quest.satchel() + G.errands.carried() + G.projects.carried() + G.stories.carried() + G.low.carried() + G.action.carried();
    return [...d.children].map((li, i) => { const sm = li.querySelector('small'), sub = sm?.textContent || ''; sm?.remove(); const t = li.textContent.trim(); return { id: `x${i}`, icon: 'deliver', name: cap(t), sub, mark: this.bag.pages.tasks.locate(t), card: () => `<h3>${cap(t)}</h3>${sub ? `<p class="body">${cap(sub)}.</p>` : ''}` }; });
  }
  after(r) { const cv = $('.pic', this.box), D = this.G.courier.desk; if (!cv) return; if (r.dead) D.picture(cv, r.dead); else if (r.pic) D.pictureOf(cv, r.pic); }
}

/* ------------------------------------------------------------ the lives */

export class LivesView {
  constructor(game, satchel) { this.G = game; this.bag = satchel; }
  get P() { return this.bag.ui.journal.livesPage; }
  html() { return `<article class="card wide">${this.P.html()}</article>`; }
  mount(root) { this.root = root; root.onclick = (e) => { const l = e.target.closest('[data-life]'); if (l) { this.P.at = +l.dataset.life; this.redraw(); } }; }
  unmount() { this.root.onclick = null; }
  redraw() { this.root.firstElementChild.innerHTML = this.P.html(); this.G.sound.ui?.('move'); }
  input(I) { const p = I.pressed, d = p.has('down') ? 1 : p.has('up') ? -1 : 0, b = this.root.firstElementChild; if (I.scroll) b.scrollTop += I.scroll; if (d) { if (this.P.step(d)) this.redraw(); else b.scrollBy({ top: d * b.clientHeight * 0.4, behavior: 'smooth' }); } return true; }
  foot() { return [...(this.P.list.length > 1 ? [['nav', 'Another life']] : []), ['scroll', 'Read on']]; }
}
