/**
 * People: whoever it is fills the page, at whatever they are doing just now, and their faces go in a row along the foot. Under
 * the name are the things worth knowing before you walk over; the rest (what they've told her, what has been between them) comes
 * up over the picture when it is asked for. Those she hasn't met are a quiet ring with a number in it.
 */
import { cap, first, plain, words } from './rows.js';
import { skin } from './skin.js';
import { describe, parseActivity, toldStories } from '../schedule.js';
import { CHAINS } from '../stories.js';
import { personOf, KEY_OF } from '../cast.js';
import { SIDE_NAME, sideOf } from '../sides/nodes.js';
const l1 = (l) => l.length < 2, $ = (s, r) => r.querySelector(s), low = (s) => (/^(I|Ilse|Rosamund|Elspeth|The Same Share)\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
const BOND = ['You’ve never spoken', 'Knows your face', 'Says good morning first', 'Is glad when it’s you', 'Keeps you a chair', 'Trusts you with the small things', 'Trusts you with the rest of it', 'Would do anything, and never say so', 'Family, or near it'];
/** One dry line each. */
export const ASIDE = {
  brann: 'The workshop. Two benches, and both of them full.', ione: 'Hung bells once. Hangs shelves now, and they’re level.', fen: 'The Mender. The last to sit down.', odile: 'Springs and wire. Kind, and hopes nobody’s noticed.', perrin: 'Fine goods, near-fine goods, and goods.', lunet: 'Cloth and thread. Not speaking to Rosamund, loudly.',
  hollis: 'Writing a book. You may be sitting on it.', ulric: 'Records. Has done the sum again, to be sure.', vesna: 'The Watch. Counts everyone, sleeps badly.', rosamund: 'The night watch. Mostly lantern, and yawning.', dmitri: 'Laughs first, in case nobody else does.', kesh: 'Kept the Heartwell thirty years. Would like to stop.',
  bastien: 'Wants to see past the last lamp. Has been told.', quill: 'Will count your buttons, and tell you.', tamsin: 'After your job. Never ill, just mentioning it.', casimir: 'The Lord Assessor. Abolished you, in writing.', penwick: 'Lays the table for two.', corra: 'Would like to be asked. Won’t say so.',
  marrow: 'Keeps the lock. Don’t thank them.', jory: 'Has you in a book, with dates.', nettle: 'It’s eel. It’s always eel.', osric: 'The foundry. Hears more than you’d think.', mina: 'Looks after the hours. All nineteen of them.', dob: 'If you’ve lost it, they’ve got it.',
};
skin(`
.p-people .one { position: absolute; inset: 0; touch-action: none; } .p-people .all { touch-action: pan-y; } .p-people .who1 { position: absolute; left: 0; right: 0; bottom: calc(var(--bar) + 9.2rem); padding: 0 3.6rem 0 2.8rem; } .p-people .who1 h1 { font-size: 4.8rem; line-height: .92; } .p-people .who1 .aside { margin-top: .9rem; text-shadow: var(--sh); }
.trust { display: flex; gap: .5rem; align-items: center; margin-top: 1.5rem; font: 550 var(--f2)/1.3 var(--sans); } .trust i { flex: none; width: 3px; height: 1.3rem; border-radius: 2px; background: #fff; opacity: .3; } .trust i.on { opacity: 1; } .trust i:nth-of-type(8) { margin-right: .7rem; }
.days { margin-top: 1rem; } .days svg { display: block; width: 100%; max-width: 31rem; height: 2.6rem; overflow: visible; cursor: pointer; } .days .r { stroke: #fff; stroke-opacity: .32; stroke-width: 1; } .days .n { fill: #fff; stroke: #fff; stroke-width: 1.4; } .days .n.before { fill-opacity: .55; stroke-opacity: .8; } .days .n.heard, .days .n.gone { fill: none; } .days .n.gone { stroke-opacity: .5; } .days .now { stroke: var(--you); stroke-width: 2; stroke-linecap: round; } .days .pt { stroke: #fff; stroke-width: 1.4; } .days p { margin: .1rem 0 0; font: italic 500 1.5rem/1.3 var(--serif); opacity: .92; text-wrap: pretty; max-width: 33rem; } .days small { font: 550 var(--f2)/1.3 var(--sans); opacity: .75; margin-right: .6rem; }
.p-people .now1 { margin-top: 1.4rem; font-size: 1.4rem; line-height: 1.5; opacity: .94; text-wrap: pretty; } .p-people .now1 b { font-weight: 600; } .p-people .care { color: var(--care); } .p-people .do1 { display: flex; gap: .8rem; margin-top: 1.5rem; } .p-people .do1 .pill { min-height: 3.6rem; font-size: 1.25rem; } .p-people .faces { transition: opacity .2s; }
.faces { position: absolute; left: 0; right: 0; bottom: calc(var(--bar) + 1.2rem); display: flex; gap: 1.1rem; overflow-x: auto; scrollbar-width: none; padding: .8rem 2rem; scroll-padding: 0 7rem; overscroll-behavior: contain; } .faces::-webkit-scrollbar { display: none; }
.fc { flex: none; width: 5rem; height: 5rem; border-radius: 50%; border: 1px solid #ffffff80; background: #0f1a2266 center / cover; opacity: .82; display: grid; place-content: center; font: 600 1.8rem/1 var(--serif); position: relative; transition: opacity .16s, transform .2s var(--ease); } .fc.on { border: 2px solid var(--you); opacity: 1; transform: scale(1.06); } .fc.care::after { content: ''; position: absolute; right: .1rem; top: .1rem; width: 1rem; height: 1rem; border-radius: 50%; background: var(--care); border: 2px solid #14202a; } .fc.gone { filter: grayscale(1); opacity: .6; } .fc.un { background: none; font: 600 1.3rem/1 var(--sans); border-color: #ffffff66; }
.p-people .all { position: absolute; inset: 0; padding: 10rem 2.8rem 26rem; overflow-y: auto; scrollbar-width: none; opacity: 0; visibility: hidden; transition: opacity .22s; background: linear-gradient(#0b141c99, #0b141ce0 30%, #0b141cf2); } .p-people .all::-webkit-scrollbar { display: none; } .p-people .open .all { opacity: 1; visibility: visible; } .p-people .open .who1 > :not(.do1) { opacity: 0; } .p-people .who1 > * { transition: opacity .2s; }
.p-people .all { -webkit-mask-image: linear-gradient(#000 calc(100% - 25rem), transparent calc(100% - 20rem)); mask-image: linear-gradient(#000 calc(100% - 25rem), transparent calc(100% - 20rem)); } .all h2 { margin: 0; font: 600 var(--h2)/1 var(--serif); } .all h3 { margin: 2.6rem 0 .6rem; font: italic 500 1.9rem/1.2 var(--serif); } .all p, .all li { font-size: 1.4rem; line-height: 1.52; opacity: .92; text-wrap: pretty; } .all blockquote { margin: 0 0 1.2rem; font: italic 500 1.65rem/1.4 var(--serif); text-wrap: pretty; } .all ul { list-style: none; margin: 0; padding: 0; } .all li { display: flex; gap: 1.2rem; margin: .5rem 0; } .all li small { flex: none; width: 4.8rem; font-size: var(--f2); opacity: .7; }
@media (min-aspect-ratio: 1.2) { .p-people .who1 { padding: 0 0 0 var(--px); width: min(50rem, 48vw); bottom: calc(var(--bar) + 11rem); } .faces { left: 0; right: 0; padding-left: var(--px); padding-right: var(--px); bottom: calc(var(--bar) + 2rem); } .p-people .all { right: auto; width: min(56rem, 52vw); padding: calc(var(--pt) + 1rem) 2rem calc(var(--bar) + 18rem) var(--px); background: none; } .p-people .all { -webkit-mask-image: linear-gradient(transparent 3rem, #000 8rem, #000 calc(100% - 23rem), transparent calc(100% - 18rem)); mask-image: linear-gradient(transparent 3rem, #000 8rem, #000 calc(100% - 23rem), transparent calc(100% - 18rem)); } }
@media (max-height: 520px) and (min-aspect-ratio: 1.2) { .who1:has(.days) .aside { display: none; } .days { margin-top: .5rem; } .p-people .who1 { bottom: calc(var(--bar) + 6.6rem); } .p-people .who1 h1 { font-size: 3rem; } .p-people .who1 h1 br { display: none; } .p-people .who1 .aside { margin-top: .4rem; font-size: 1.5rem; } .trust { margin-top: .8rem; } .p-people .now1 { margin-top: .7rem; font-size: 1.3rem; line-height: 1.4; } .p-people .do1 { margin-top: .9rem; } .faces { bottom: calc(var(--bar) + .2rem); padding-top: .5rem; padding-bottom: .5rem; } .fc { width: 4.4rem; height: 4.4rem; } .p-people .all { padding-bottom: 17rem; -webkit-mask-image: linear-gradient(transparent 1.6rem, #000 5rem, #000 calc(100% - 18rem), transparent calc(100% - 15rem)); mask-image: linear-gradient(transparent 1.6rem, #000 5rem, #000 calc(100% - 18rem), transparent calc(100% - 15rem)); } }
`);

export class PeoplePage {
  constructor(game, satchel) { this.G = game; this.bag = satchel; this.sel = null; this.rows = []; }
  get ui() { return this.bag.ui; }
  html() { return '<div class="one"><div class="all"></div><div class="who1"></div></div><div class="faces"></div>'; }
  list() {
    const G = this.G, D = this.ui.dangers(), dan = (c) => D.find((d) => d.c === c), l = G.citizens.filter((c) => c.trust || c.stopped || dan(c)), rank = (c) => (dan(c) && !c.stopped ? 0 : c.stopped ? 2 : 1); this.dan = dan;
    this.rows = l.sort((a, b) => rank(a) - rank(b) || b.trust - a.trust || a.name.localeCompare(b.name)).map((c) => ({ id: c.dna.id, c })); this.unmet = G.citizens.length - l.length; if (this.unmet) this.rows.push({ id: 'unmet' }); if (!this.rows.some((r) => r.id === this.sel)) this.sel = this.rows[0]?.id ?? null;
  }
  get row() { return this.rows.find((r) => r.id === this.sel); }
  get c() { return this.row?.c || null; }
  shot() {
    if (!this.c) return { blur: 7 }; if (innerWidth > innerHeight) return this.ui.shots.person(this.c);
    const t = $('.who1', this.root).getBoundingClientRect().top / innerHeight, y = Math.max(0.17, Math.min(0.4, t * 0.73)); return this.ui.shots.person(this.c, { at: [-0.05, 1 - 2 * y], size: Math.min(0.19, t * 0.4) }); // the face in what the words leave free
  }
  mount(root) {
    this.root = root; this.list(); this.faces = $('.faces', root); this.open = false;
    this.faces.innerHTML = this.rows.map((r) => (r.c ? `<button type="button" data-skip class="fc ${this.dan(r.c) && !r.c.stopped ? 'care' : ''} ${r.c.stopped ? 'gone' : ''}" data-id="${r.id}" aria-label="${r.c.trust || this.dan(r.c) ? r.c.name : 'Someone you never met'}">${this.ui.faces.of(r.c) ? '' : first(r.c)[0]}</button>` : `<button type="button" data-skip class="fc un" data-id="unmet" aria-label="People you haven’t met">+${this.unmet}</button>`)).join('');
    for (const r of this.rows) this.face(r); this.ui.faces.want(this.rows.filter((r) => r.c).map((r) => r.c), (c) => this.face({ id: c.dna.id, c })); this.say(); this.mark(false);
    root.onclick = (e) => { const g = e.target.closest('[data-days]'); if (g) { const q = $('svg', g).getBoundingClientRect(); this.notched(1, l1(this.G.strands.days(this.c)) ? undefined : ((e.clientX - q.left) / q.width) * 100); return; } const f = e.target.closest('.fc'), d = e.target.closest('[data-do]'); if (f) this.pick(f.dataset.id); else if (d) this.act(d.dataset.do); };
    // a finger drawn across the picture goes to the next one
    const one = $('.one', root); let x = null; one.onpointerdown = (e) => { x = [e.clientX, e.clientY]; }; one.onpointerup = (e) => { if (!x) return; const dx = e.clientX - x[0], dy = e.clientY - x[1]; x = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) this.step(dx < 0 ? 1 : -1); };
    this.faces.onwheel = (e) => { this.faces.scrollLeft += e.deltaY + e.deltaX; };
  }
  unmount() { this.root.onclick = null; this.root = null; this.ui.faces.rest(); }
  face(r) { const e = this.root && r.c && [...this.faces.children].find((q) => q.dataset.id === r.id), f = r.c && this.ui.faces.of(r.c); if (e && f) { e.textContent = ''; e.style.backgroundImage = `url(${f})`; } }
  mark(smooth = true) { for (const e of this.faces.children) { const on = e.dataset.id === this.sel; e.classList.toggle('on', on); if (on) { const w = this.faces, x = e.offsetLeft - w.clientWidth / 2 + e.offsetWidth / 2; w.scrollTo({ left: x, behavior: smooth ? 'smooth' : 'instant' }); } } }
  pick(id) { if (id === this.sel || !id) return; this.sel = id; this.open = false; this.notch = null; $('.one', this.root).classList.remove('open'); this.mark(); this.say(); this.ui.stage.show(this.shot()); this.G.sound.ui?.('move'); this.bag.footing(); }
  step(d) { const i = this.rows.findIndex((r) => r.id === this.sel), n = this.rows.length; if (n > 1) this.pick(this.rows[(i + d + n) % n].id); }

  where(c) {
    const G = this.G, h = c.home?.name, k = this.ui.shots.how(c); if (k === 'caught') { const e = G.still.people.S.caught.find((q) => q.k === KEY_OF[c.dna.id]); return `In the Stillness, ${e.where}. You could reach them, if you were quick.`; } if (k === 'gone') { const e = G.events.stopped.find((q) => q.id === c.dna.id); return `Stopped on day ${words(e?.day ?? G.day)}. ${h ? `There’s a light left on at ${h}.` : 'Somebody has left flowers by the notice board.'}`; }
    if (k === 'down') return 'Run down. Go now.'; if (k === 'cot') return 'Resting, in a cot at the Mender’s.'; const day = G.courier.desk.day(c); return k === 'asleep' ? `Asleep${h ? `, at ${h}` : ''}. It can wait until morning.` : G.hour >= 19.5 ? `${cap(describe(c.act || parseActivity('wander')))}${c.awake ? '' : h ? `, at ${h}` : ''}.`.replace('Heading home, at', 'Indoors, at') : day;
  }
  say() {
    const G = this.G, c = this.c, el = $('.who1', this.root), T = G.input.mode === 'touch', pill = (k, g, t, cls = '') => `<button type="button" class="pill ${cls}" data-skip data-do="${k}">${T ? '' : G.input.glyph(g)}${t}</button>`;
    if (!c) { const none = this.rows.length < 2; el.innerHTML = `<h1>${none ? 'Nobody,<br>yet' : `${cap(words(this.unmet))}<br>more`}</h1><p class="aside">${none ? 'A whole plaza of people, and you haven’t said good morning.' : 'You’ve seen them about. You haven’t been introduced.'}</p><p class="now1">Walk up to somebody and talk to them. That’s all it takes, most of the time.</p>`; this._veil(); return; }
    const k = KEY_OF[c.dna.id], n = Math.min(8, c.trust), known = c.trust || this.dan(c), d = c.stopped ? null : this.dan(c), me = personOf(c), name = known ? c.name.split(' ') : ['Somebody', 'you never met'], want = c.trust >= 3 && me && !c.stopped && G.day >= (me.until || 0) ? `Wants ${low(me.want).replace(/^for (?=.* to )/, '')}` : '';
    el.innerHTML = `<h1>${name[0]} <br>${name.slice(1).join(' ')}</h1><p class="aside">${known ? ASIDE[k] || '' : ''}</p>${known ? `<div class="trust">${'<i></i>'.repeat(8)}<span>${BOND[n]}</span></div>${this.days(c)}` : ''}<p class="now1">${d ? `<b class="care">${d.until > G.day ? `In danger, until day ${words(d.until)}.` : 'In danger tonight.'}</b> ${plain(d.text.replace(/^<b>.*?<\/b>,?\s*/, '')) || plain(d.text)}` : `${c.state === 'rundown' ? `<b class="care">Run down.</b> Go now, before the cart does.` : this.where(c)}${want ? ` ${want}` : ''}`}</p><div class="do1">${pill('mark', 'confirm', this.marked(c) ? 'Stop guiding' : 'Guide me', '')}${pill('more', 'alt2', 'More', 'line')}</div>`;
    el.querySelectorAll('.trust i').forEach((e, i) => e.classList.toggle('on', i < n)); this._veil();
  }
  /** Their hundred days, with a notch for each that she knows of (strands/page.js), and what she'd say of one of them. */
  days(c) {
    const l = this.G.strands.days(c); if (!l.length) return ''; const today = this.G.day, k = l.find((q) => q.key === this.notch) || l.find((q) => q.day >= today && q.how !== 'seen') || l.at(-1); this.notch = k.key;
    return `<div class="days" data-days><svg aria-hidden="true"><line class="r" x1="0" x2="100%" y1="13" y2="13"/><line class="now" x1="${today}%" x2="${today}%" y1="8" y2="18"/>${l.map((q) => `<circle class="n ${q.how}" cx="${q.day}%" cy="13" r="${q === k ? 4.6 : 3.4}"/>${q === k ? `<line class="pt" x1="${q.day}%" x2="${q.day}%" y1="20" y2="25"/>` : ''}`).join('')}</svg><p><small>Day ${k.day}</small>${this.G.strands.say(k)}</p></div>`;
  }
  /** The next notch along, or the one nearest a finger. */
  notched(d, x) { const l = this.G.strands.days(this.c || {}); if (!l.length) return; const i = l.findIndex((q) => q.key === this.notch), t = x === undefined ? (i + d + l.length) % l.length : l.reduce((b, q, j) => (Math.abs(q.day - x) < Math.abs(l[b].day - x) ? j : b), 0); this.notch = l[t].key; this.G.sound.ui?.('move'); this.say(); }
  /** The dark comes up as far as the words do. */
  _veil() { this.bag.veil.style.setProperty('--tt', `${Math.max(24, Math.min(53, ($('.who1', this.root).getBoundingClientRect().top / innerHeight) * 100)).toFixed(0)}%`); }
  /** Everything else there is to know, over the picture. */
  all() {
    const G = this.G, c = this.c, me = personOf(c), told = toldStories(c), D = G.pageData(), chains = CHAINS.filter((ch) => { try { return ch.owner(G) === c; } catch (e) { return false; } }).map((ch) => [ch, G.stories.st(ch)]).filter(([, s]) => s.active || s.done), d = !c.stopped && this.dan(c);
    const days = G.strands.days(c), memo = { wound: 'You wound them, when they’d run down.', got: (m) => `You brought them ${m.item}.`, sent: (m) => `You carried ${m.item} for them.`, sat: 'You sat with them for a while.', still: 'You fetched them out of the grey.' }, mem = [...new Set((c.memory || []).map((m) => { const t = memo[m.kind]; return t ? `<li><small>Day ${m.day}</small><span>${typeof t === 'function' ? t(m) : t}</span></li>` : ''; }).filter(Boolean))].slice(-6).reverse();
    return `<h2>${c.trust || d ? c.name : 'Somebody you never met'}</h2><p style="margin-top:1rem">${D.roles[c.scheduleName]}. ${c.home ? `Lives at ${c.home.name}.` : 'No fixed door.'} ${c.stopped ? '' : this.where(c)}${c.trust >= 2 && G.day >= 14 && sideOf(KEY_OF[c.dna.id]) ? ` Stands with ${SIDE_NAME[sideOf(KEY_OF[c.dna.id])]}.` : ''}</p>${me && c.trust >= 3 && G.day >= (me.until || 0) ? `<h3>Wants</h3><p>${me.want}</p>${c.trust >= 5 ? `<h3>Is afraid of</h3><p>${me.fear}</p>` : ''}` : ''}${told.length ? `<h3>In their words</h3>${told.map((t) => `<blockquote>${t}</blockquote>`).join('')}` : ''}${!c.stopped && told.length < 3 ? `<p class="hint" style="opacity:.7">${told.length ? 'There’s more they might tell you.' : 'They might tell you about themselves, once they trust you.'}</p>` : ''}${chains.map(([ch, s]) => `<h3>${ch.title}</h3><p>${s.done ? 'Finished. You were there for all of it.' : ((j) => (typeof j === 'function' ? j(s, G, c, ch) : j) || '')(ch.steps[s.step]?.journal)}</p>`).join('')}${days.length ? `<h3>Days of their own</h3><ul>${days.map((k) => `<li><small>Day ${k.day}</small><span>${G.strands.say(k)}</span></li>`).join('')}</ul>` : ''}${mem.length ? `<h3>Between you</h3><ul>${mem.join('')}</ul>` : ''}`;
  }
  marked(c) { return this.ui.marker.at?.who === c; }
  act(what) {
    const c = this.c, M = this.ui.marker; if (!c) return;
    if (what === 'mark') { if (this.marked(c)) { M.clear(); this.G.sound.ui?.('back'); } else M.set(this.bag.pages.map.door(this.G.campaign.whereabouts(c)), c.trust || this.dan(c) ? c.name : 'Your mark', c); this.G.rumble(0.1, 0.25, 60, 'ui'); this.say(); this.wordMore(); this.bag.footing(true); }
    if (what === 'show') { const p = this.bag.pages.map.whereIs(c); this.bag.pages.map.goto = { x: p.x, z: p.z }; this.bag.turn('map'); }
    if (what === 'more') this.more(!this.open);
  }
  more(on) { this.open = on; if (on) { const a = $('.all', this.root); a.innerHTML = this.all(); a.scrollTop = 0; } $('.one', this.root).classList.toggle('open', on); this.wordMore(); this.G.sound.ui?.(on ? 'page' : 'back'); this.bag.footing(true); }
  wordMore() { const b = $('[data-do=more]', this.root); if (b) b.lastChild.textContent = this.open ? 'Less' : 'More'; }
  cancel() { if (!this.open) return false; this.more(false); return true; }
  back() { return this.open ? `Back to ${first(this.c)}` : ''; }
  input(I) {
    const p = I.pressed, a = $('.all', this.root); if (I.scroll && this.open) a.scrollTop += I.scroll;
    if (p.has('interact')) { p.delete('interact'); this.act('mark'); return true; } if (p.has('alt1')) { this.act('show'); return true; } if (p.has('alt2')) { this.act('more'); return true; }
    if (p.has('left')) this.step(-1); else if (p.has('right')) this.step(1); else if (this.open && (p.has('up') || p.has('down'))) a.scrollBy({ top: (p.has('down') ? 1 : -1) * a.clientHeight * 0.35, behavior: 'smooth' }); else if (p.has('up') || p.has('down')) { const d = p.has('down') ? 1 : -1; if (this.c && this.G.strands.days(this.c).length > 1) this.notched(d); else this.step(d); } return true;
  }
  foot() { return this.c ? [['confirm', this.marked(this.c) ? 'Stop guiding me' : 'Guide me'], ['alt1', 'On the map'], ['alt2', this.open ? 'Less' : 'More'], ...(this.open ? [['scroll', 'Read on']] : [])] : []; }
}
