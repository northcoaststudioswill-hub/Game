/**
 * Today: the day as a tape from a watch, unrolled down the page. Whatever has an hour lies at its hour; whatever hasn't comes under
 * the tape: who is in danger, what can be done any time, what is only if she likes. Behind it the plaza, as it was, out of focus.
 */
import { RowPage, cap, first, plain, placed, words, oclock, hourIn } from './rows.js';
import { dial } from './kit.js';
import { skin } from './skin.js';
import { CHAINS } from '../stories.js';
import { describe, parseActivity } from '../schedule.js';
const $ = (s, r) => r.querySelector(s);
const hm = (h) => (Math.abs(h - Math.round(h)) < 0.02 ? `${Math.round(h) % 24}` : `${Math.floor(h)}:${String(Math.floor((h % 1) * 60 + 0.01)).padStart(2, '0')}`);
skin(`
.scroll { position: absolute; inset: 0; overflow-y: auto; scrollbar-width: none; overscroll-behavior: contain; scroll-padding: 9rem 0 calc(var(--bar) + 4rem); padding: var(--pt) 0 calc(var(--bar) + 5rem); -webkit-mask-image: linear-gradient(transparent 2rem, #000 7rem, #000 calc(100% - 15rem), transparent calc(100% - 9.5rem)); mask-image: linear-gradient(transparent 2rem, #000 7rem, #000 calc(100% - 15rem), transparent calc(100% - 9.5rem)); } .scroll::-webkit-scrollbar { display: none; }
.p-tasks .head { position: relative; padding: 0 9rem 0 2.8rem; } .p-tasks .head .aside { margin-top: 1.1rem; } .p-tasks .day { position: absolute; right: 1.8rem; top: -1.6rem; width: 5rem; height: 5rem; } .day b { position: absolute; inset: 0 0 1px; display: grid; place-content: center; font: 600 1.9rem/1 var(--serif); }
.tape { position: relative; margin-top: 8rem; } .tape svg.tk { position: absolute; left: 6.4rem; top: 0; width: 2.6rem; overflow: visible; } .tape .hr { position: absolute; left: 1.6rem; width: 4.4rem; text-align: right; font: 600 1.5rem/1 var(--serif); opacity: .92; } .tape .nowline { position: absolute; left: 6.2rem; width: 3rem; height: 2px; border-radius: 2px; background: var(--you); }
.p-tasks .ln { padding: 0 2.6rem 0 10.4rem; margin-top: 3rem; } .p-tasks h2 { margin: 4.6rem 2.8rem -1rem 10.4rem; font: italic 500 1.9rem/1.2 var(--serif); }
.ln > button { display: flex; gap: 1.1rem; width: 100%; text-align: left; align-items: flex-start; position: relative; } .ln > button::before { content: ''; position: absolute; inset: -.9rem -1rem; } .ln .tx { min-width: 0; flex: 1; display: block; } .ln .nm { display: flex; align-items: center; flex-wrap: wrap; gap: .2rem .8rem; font: 600 var(--f4)/1.3 var(--sans); } .ln .nm b { font-weight: 600; text-wrap: pretty; min-width: 0; } .ln .dim { display: block; margin-top: .2rem; text-wrap: pretty; } .ln .li { margin-top: .1rem; }
.ln .k { width: 0; overflow: hidden; margin-right: -.8rem; opacity: 0; transition: width .2s var(--ease), opacity .2s, margin .2s; } .ln.open .k { width: 4rem; margin: 0 .2rem 0 0; opacity: 1; }
.ln em { font: 650 1.05rem/1 var(--sans); font-style: normal; padding: .35rem .8rem .4rem; border-radius: .95rem; border: 1px solid #ffffff90; white-space: nowrap; } .ln em.care { border-color: var(--care); color: var(--care); } .ln.now .nm { color: #ffb4a3; } .ln.like > button { opacity: .74; } .ln.like.open > button { opacity: 1; }
.ln .more:not(:empty) { padding-top: .8rem; animation: fade .24s; } .ln .full { font-size: 1.35rem; line-height: 1.5; opacity: .9; text-wrap: pretty; } .ln .full p { margin: .5rem 0; } .ln.open.says .dim { display: none; } .acts { display: flex; flex-wrap: wrap; gap: .8rem; margin-top: 1.2rem; } .acts .pill { min-height: 3.6rem; font-size: 1.25rem; }
@media (min-aspect-ratio: 1.2) { .p-tasks .head { padding-left: var(--px); padding-right: calc(var(--px) + 7rem); } .p-tasks .head .day { right: var(--px); top: 0; } .p-tasks .cols { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 0 6rem; padding: 0 var(--px); align-items: start; } .p-tasks .tape { margin-top: 5.4rem; margin-left: -1.6rem; } .p-tasks .rest { margin-top: 5.6rem; } .p-tasks .rest .ln, .p-tasks .rest h2 { padding-left: 0; margin-left: 0; margin-right: 0; } .p-tasks .rest h2:first-child { margin-top: 0; } .p-tasks .tape .ln { padding-right: 0; } }
@media (max-height: 520px) and (min-aspect-ratio: 1.2) { .p-tasks .tape, .p-tasks .rest { margin-top: 3.4rem; } .scroll { -webkit-mask-image: linear-gradient(transparent 1.6rem, #000 5rem, #000 calc(100% - 9rem), transparent calc(100% - 5.4rem)); mask-image: linear-gradient(transparent 1.6rem, #000 5rem, #000 calc(100% - 9rem), transparent calc(100% - 5.4rem)); } }
`);
/** How people came to be on a place that is about to go. */
const LEFT = { wheel: ', and so has everyone on it', house: ', and so has everyone in it', street: ', and so has anybody standing in it' };

export class TodayPage extends RowPage {
  html() { return '<div class="scroll"><header class="head"><h1>Today</h1><p class="aside"></p><div class="day"></div></header><div class="cols"><div class="tape"><svg class="tk"></svg><div class="hrs"></div><i class="nowline"></i><div class="ls"></div></div><div class="rest"></div></div></div>'; }
  shot() { return { blur: 7 }; }
  mount(root) { this.root = root; this.scroller = $('.scroll', root); this.pad = [90, 150]; this.listen(root); this.sel = this.G.input.mode === 'touch' ? null : this.sel ?? null; this.fill(); this.ro = new ResizeObserver(() => this.ticks()); this.ro.observe($('.ls', root)); }
  unmount() { this.ro.disconnect(); super.unmount(); }
  changed() { this.ticks(); }

  aside() {
    const G = this.G, n = G.still?.next(), day = cap(words(G.day)), D = this.ui.dangers()[0]; if (G.day === 1) return 'Day one. A hundred days of wind, and most of a morning.'; if (G.day >= 100) return 'The hundredth day. There isn’t a page after this one.';
    const place = n && G.still.by[n.id], kind = n?.id === 'wheel' ? 'wheel' : place?.house ? 'house' : /street/.test(n?.name || '') ? 'street' : '';
    return `Day ${words(G.day)}. ${n && n.days <= 12 ? `${cap(placed(n.name))} ${/(roofs|stacks|quays|streets|stalls|ends|benches)$/.test(n.name) ? 'have' : 'has'} ${n.days <= 1 ? 'until tomorrow' : `${words(n.days)} days left`}${LEFT[kind] || ''}.` : D ? `${first(D.c)} has ${D.until <= G.day ? 'until tonight' : `${words(D.until - G.day + 1)} days`}, and you have a good pair of boots.` : `${cap(words(100 - G.day))} to go, and the kettle’s on.`}`; void day;
  }
  /** Who or where a line is about, from its words: the person or place she knows of that is named in it. */
  locate(t) {
    const G = this.G, C = G.campaign, s = plain(t), beat = C.current().find((b) => b.goal && s.startsWith(plain(C.goalOf(b)).slice(0, 40))), person = (c) => ({ ...this.at(C.whereabouts(c)), who: c });
    if (beat) { const p = this.beatAt(beat); if (p) return p; }
    let best = null, at = 1e9; for (const c of G.citizens) for (const n of [c.name, first(c)]) { const i = s.search(new RegExp(`\\b${n}\\b`)); if (i >= 0 && i < at) { at = i; best = c; } }
    const to = s.match(/\bto ([A-Z]\w+)/), who = to && G.citizens.find((x) => first(x) === to[1]); if (who) best = who;
    if (best) return person(best); const b = G.world.buildings.find((x) => x.name && s.includes(x.name)); return b ? this.at(b.door.outside) : null;
  }
  beatAt(b) { const C = this.G.campaign, k = C.whoKey(b), c = k && C.c(k), p = b.pos ? b.pos(C.S, C) : c ? null : b.place ? C.spot(b.place)?.pos : null; return p ? this.at(p) : c ? { ...this.at(C.whereabouts(c)), who: c } : null; }
  far(m) { const G = this.G; if (!m) return ''; const p = { x: m.x, y: 0, z: m.z }, d = Math.round(G.gap ? G.gap(G.player.pos, { ...p, distanceTo: undefined }) : Math.hypot(p.x - G.player.pos.x, p.z - G.player.pos.z)); return d > 4 ? `${d} m` : 'Right here'; }
  /** What a goal says besides its short form: the sentence that isn't the same thing again. */
  rest(line, short) { const l = plain(line).replace(/\s(?:From|Before) [^.]*\.$/, '').match(/[^.!?]+[.!?…]+/g)?.map((x) => x.trim()) || [plain(line)], key = new Set(short.toLowerCase().match(/[a-z’]{4,}/g) || []), same = (x) => { const w = x.toLowerCase().match(/[a-z’]{4,}/g) || []; return w.filter((q) => key.has(q)).length / Math.max(1, w.length); }; const s = l.filter((x) => same(x) < 0.5); return (s.length ? s : l).sort((a, b) => a.length - b.length)[0]; }
  here() { const G = this.G, P = G.player; if (G.room) return `You’re indoors, at ${G.room.name}.`; const M = this.bag.pages.map; M.low ??= false; const l = [...G.world.buildings.filter((b) => b.name).map((b) => [b.name === 'Rookery Row' ? 'your own door' : b.name, b.door.outside]), ['the Heartwell', { x: 0, z: 0 }], ['the notice board', G.world.noticeBoard.pos], ['the stalls', G.world.stations.find((s) => s.group === 'stall')?.pos], ['the crates', G.world.stations.find((s) => s.group === 'crate')?.pos], ['the stools', { x: -4.2, z: 3.6 }]].filter(([, p]) => p).map(([n, p]) => [n, Math.hypot(p.x - P.pos.x, p.z - P.pos.z)]).sort((a, b) => a[1] - b[1])[0]; return P.pos.y > 2 ? 'You’re up on the roofs, where you’re not supposed to be.' : l[1] > 14 ? (P.pos.x < -56 ? 'You’re over the canal.' : 'You’re a fair way from anywhere.') : `You’re by ${l[0]}.`; }

  /** { timed: [...], groups: [{ title, rows }] } */
  gather() {
    const G = this.G, C = G.campaign, J = G.courier, h = G.hour, goal = this.ui.hud.current, timed = [], soon = [], any = [], like = [], danger = [], has = (m) => { try { return m.journal(); } catch (e) { return []; } };
    let n = 0; const put = (r) => { r.id ||= `t${n++}`; if (r.h !== undefined && r.h !== null && r.h > h && r.h < 24) timed.push(r); else { r.h = null; (r.dim ? like : r.soon ? soon : any).push(r); } return r; };
    // the day's one line
    const gp = goal && this.ui.hud._where(goal.pos), gm = gp ? { ...this.at(gp), ...(goal.pos?.dna ? { who: goal.pos } : {}) } : null, day1 = G.guide.available && !G.guide.hidden ? G.guide.rows() : [];
    if (goal) { const b = C.current().find((x) => C.shortOf(x) === goal.short || C.goalOf(x) === goal.line), rest = this.rest(goal.line, goal.short); put({ id: 'goal', name: goal.short, sub: [rest === goal.short ? '' : rest, this.far(gm)].filter(Boolean).join(' '), full: plain(goal.line), mark: gm, h: b?.hours && h < b.hours[0] - 0.05 ? b.hours[0] : null, soon: true }); }
    // the rest of the story's
    for (const b of C.current()) { if (!b.goal || !(b.main || b.eve)) continue; const line = C.goalOf(b), short = C.shortOf(b); if (goal && (line === goal.line || short === goal.short)) continue; const w = b.hours && !b.timed ? b.hours : null, wait = w && h < w[0] - 0.05, m = this.beatAt(b), closing = w && !wait && w[1] < 22 && w[1] - h < 3; put({ id: `b${b.id}`, name: short, sub: closing ? `Before ${oclock(w[1])}. ${this.far(m)}` : this.rest(line, short), full: plain(line), mark: m, h: wait ? w[0] : closing ? w[1] : null, dim: !!b.eve, soon: !!b.main && !b.eve }); }
    // the round
    const bag = []; for (const j of J.carrying()) { if (j.anon) { bag.push({ name: 'A letter with no name on it' }); continue; } const c = J.byId(j.to), by = j.by && j.due <= G.day ? j.by : null, hot = j.hot && j.left && j.hotTo > h ? j.hotTo : null, at = by || hot, m = { ...this.at(J.whereTo(j)), ...(J.through(j) || c.stopped ? {} : { who: c }) };
      if (at && at > h) put({ id: `j${j.id}`, name: j.turn ? `A spare turn for ${first(c)}` : cap(j.item), sub: j.turn ? `They’ll stop by ${oclock(at)} without it` : hot && !by ? `${first(c)}, while it’s hot` : `${first(c)}, before ${oclock(at)}`, tag: j.turn ? 'running down' : at - h < 0.75 ? 'soon' : '', care: true, mark: m, h: at }); else bag.push({ name: j.item, to: first(c), late: by && by <= h }); }
    if (bag.length) { const to = bag.filter((b) => b.to).map((b) => b.to), say = (l) => l.join(', ').replace(/, ([^,]*)$/, ' and $1'); any.unshift({ id: 'round', name: bag.length === 1 ? `${cap(bag[0].name)}${bag[0].to ? ` for ${bag[0].to}` : ''}` : `${cap(words(bag.length))} more for the round`, sub: bag.length === 1 ? 'Any time today' : to.length ? `For ${say([...new Set(to)])}` : '', do: ['Look in the bag', () => this.bag.turn('bag')] }); }
    const open = J.table().length + G.citizens.filter((c) => c.awake && J.offerFrom(c)).length; if (open) any.push({ id: 'open', name: `${cap(words(open))} thing${open === 1 ? '' : 's'} waiting to go out`, sub: 'On your table, or in somebody’s hand', full: 'What’s on your table is up at Rookery Row. An envelope over somebody’s head means they’ve something to send.', mark: this.at(G.home.door.outside) });
    // what people have asked for, and what has come up
    const told = (t, o = {}) => { const m = t.match(/^<b>(.*?)<\/b>\s*(.*)$/s), s = plain(m ? m[2] : t), l = s.match(/^(.{8,}?[.!?])(\s|$)(.*)$/s), name = m ? plain(m[1]).replace(/[.:]$/, '') : l ? l[1].replace(/\.$/, '') : s, long = name.length > 54; put({ name: long ? `${name.slice(0, name.lastIndexOf(' ', 50))}…` : name, sub: m ? s : l?.[3] || '', full: long || (m ? s : l?.[3] || '').length > 74 ? s : '', mark: this.locate(t), h: hourIn(t, h), ...o }); };
    for (const t of has(G.errands)) told(t); for (const t of has(G.action)) told(t, /run down/.test(t) ? { tag: 'run down', care: true, soon: true } : {}); for (const ch of CHAINS) { const s = G.stories.st(ch); if (!s.active || s.done) continue; const own = has(G.stories).find((t) => t.startsWith(`<b>${ch.title}`)); if (own) told(own); }
    for (const r of G.strands?.rows() || []) put({ ...r, mark: this.at(r.pos) }); // what she knows of other people's days (strands/)
    for (const t of has(G.projects)) told(t); for (const t of has(G.low)) told(t); const Q = G.quest; if (Q.stage === 1 && !C.current().some((b) => b.id === 'turn')) told(G.pageData().tasks.find((t) => t.startsWith('The hand-winder:')) || 'The hand-winder.'); if (Q.stage === 2) told(`Brann is building the hand-winder. Ready on day ${Q.readyDay}.`);
    // what the city does by the clock
    if (G.events.isRitualDay(G.day) && h < 12 && !timed.some((r) => Math.abs(r.h - 12) < 0.2)) put({ id: 'winding', name: 'The winding', sub: 'Everybody will be at the Heartwell', mark: { x: 0, z: 0 }, h: 12, dim: true });
    // people: who won't last
    for (const d of this.ui.dangers()) { const left = d.until - G.day; danger.push({ id: `d${d.k}`, name: d.c.name, sub: this.where(d.c), full: plain(d.text.replace(/^<b>.*?<\/b>,?\s*/, '')) || plain(d.text), tag: left < 1 ? 'tonight' : left < 2 ? 'by tomorrow' : `${words(left)} days`, care: true, mark: { ...this.at(C.whereabouts(d.c)), who: d.c } }); }
    for (const e of G.still.people.S.caught || []) { const c = C.c(e.k); danger.push({ id: `c${e.k}`, name: c.name, sub: `In the Stillness, ${e.where}`, full: `Walk in, give them a turn, and run. You’ll have ${words(Math.round(G.still.limit))} seconds, wound as you are.`, tag: 'caught', care: true, mark: { x: e.x, z: e.z } }); }
    const D = C.heading(), note = C.sideNote(), log = this.ui.notices.log.slice(-6).reverse();
    return { timed: timed.sort((a, b) => a.h - b.h), soon, groups: [
      { title: 'In danger', rows: danger }, { title: 'The first day', rows: day1.map((q, i) => ({ id: `first${i}`, name: q.name, icon: q.done ? 'tick' : null, sub: '', full: q.done ? 'Done.' : q.text, dim: q.done, mark: q.done || !q.pos ? null : this.at(q.pos), do: ['Put this list away', () => G.guide.setHidden(true)] })) },
      { title: 'Any time', rows: any }, { title: 'If you like', rows: like },
      { title: 'The long of it', rows: [{ id: 'chapter', name: D.title.replace(/^[IVX]+\. /, ''), sub: D.goal }, ...(note ? [{ id: 'side', name: plain(note.match(/<b>(.*?)<\/b>/)?.[1] || '').replace(/\.$/, ''), sub: plain(note.replace(/<b>.*?<\/b>/, '')) }] : [])] },
      { title: 'Lately', rows: log.map((l, i) => { const t = plain(l.text), s = t.match(/^(.{6,}?[.!?])\s+(.*)$/s); return { id: `n${i}`, name: s ? s[1].replace(/\.$/, '') : t, sub: `Day ${words(l.day)}, ${oclock(l.hour)}`, full: s ? s[2] : '', dim: true }; }) }] };
  }
  where(c) { return c.stopped ? 'Stopped' : c.state === 'inside' || !c.awake ? `Indoors${c.home ? `, at ${c.home.name}` : ''}` : cap(describe(c.act || parseActivity('wander'))); }

  fill() {
    const G = this.G, D = this.gather(), h = G.hour, now = { id: 'now', name: 'Now', sub: this.here(), h }; this.tape = [now, ...D.soon, ...D.timed]; if (this.tape.length === 1 && !D.groups.some((g) => g.title === 'Any time' && g.rows.length)) this.tape.push({ id: 'free', name: 'The day is yours', sub: 'Sit on a bench to let the time pass, or go home when you’ve had enough.', h: null });
    this.rows = [...this.tape.filter((r) => r !== now), ...D.groups.flatMap((g) => g.rows)]; const s = $('.aside', this.root); s.textContent = this.aside(); $('.day', this.root).innerHTML = `${dial(50, 1, 40)}<b>${G.day}</b>`; $('.day .dial', this.root).style.cssText = 'width:100%;height:100%'; $('.day', this.root).querySelectorAll('line').forEach((l, i) => l.setAttribute('stroke-opacity', i / 40 < h / 24 ? 1 : 0.28));
    $('.ls', this.root).innerHTML = this.tape.map((r) => (r === now ? `<div class="ln now" data-row="now"><button type="button" tabindex="-1" data-skip><span class="tx"><span class="nm"><b>Now</b></span><span class="dim">${r.sub}</span></span></button></div>` : this.line(r))).join('');
    $('.rest', this.root).innerHTML = D.groups.filter((g) => g.rows.length).map((g) => `<h2>${g.title}</h2>${g.rows.map((r) => this.line(r)).join('')}`).join(''); for (const r of this.rows) if (r.full) this.el(r.id)?.classList.add('says');
    if (this.sel && !this.row) this.sel = null; if (!this.sel && G.input.mode !== 'touch') this.sel = this.rows[0]?.id ?? null; if (this.sel) this.pick(this.sel, { quiet: true, scroll: false }); this.ticks();
  }
  /** The tape is as long as the lines are, and stretched so that each of them lies at its own hour. */
  ticks() {
    const T = $('.tape', this.root || document); if (!this.root || !T) return; const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), box = T.getBoundingClientRect(), at = this.tape.map((r) => { const e = this.el(r.id).querySelector('.nm').getBoundingClientRect(); return { r, y: e.top - box.top + e.height / 2 }; }), marks = at.filter((a) => a.r.h !== null && a.r.h !== undefined), H = $('.ls', T).offsetHeight + 5 * rem, step = 0.96 * rem; if (!marks.length) return;
    const y0 = marks[0].y - 5 * step, ys = []; let last = y0; const anchors = [...marks.map((m) => m.y), Math.max(H, marks.at(-1).y + 8 * step, innerHeight * 0.4)]; ys.push([y0, 0]); let i = 0; for (const a of anchors) { const n = Math.max(1, Math.round((a - last) / step)); for (let q = 1; q <= n; q++) ys.push([last + ((a - last) * q) / n, ++i]); last = a; }
    const big = new Set(marks.map((m) => Math.round(m.y))); $('svg.tk', T).innerHTML = ys.map(([y, k]) => { const b = big.has(Math.round(y)) || k % 6 === 0; return `<line x1="0" x2="${(b ? 1.6 : 0.8) * rem}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#fff" stroke-opacity="${b ? 0.85 : 0.4}" stroke-width="1.2"/>`; }).join('');
    $('.hrs', T).innerHTML = marks.map((m) => `<span class="hr" style="top:${(m.y - 0.75 * rem).toFixed(1)}px">${hm(m.r.h)}</span>`).join(''); $('.nowline', T).style.top = `${marks[0].y - 1}px`;
  }
}
