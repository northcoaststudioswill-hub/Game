/**
 * The bag: Ilse, as she stands, and beside her what she carries. Letters and parcels first, in the order she means to walk them; then
 * the key-blade and the ways of holding it; what people have given her; what waits at home; the dead letters; the round book.
 * One thing at a time is taken out and looked at, on the sheet of glass.
 */
import { RowPage, cap, first, plain, plural, words, oclock } from './rows.js';
import { ic, KEY } from './kit.js';
import { skin } from './skin.js';
import { CAST } from '../cast.js';
const $ = (s, r) => r.querySelector(s);
skin(`
.p-bag .head { position: absolute; left: 2.8rem; right: 2.8rem; top: 5.8rem; pointer-events: none; } .p-bag .head .aside { margin-top: .4rem; text-shadow: var(--sh); }
.p-bag .bg { position: absolute; left: 0; right: 0; top: 0; bottom: 0; overflow-y: auto; scrollbar-width: none; padding: 21rem 2rem 14rem calc(100% - 19.6rem); -webkit-mask-image: linear-gradient(transparent 15rem, #000 20rem, #000 calc(100% - 15rem), transparent calc(100% - 9.5rem)); mask-image: linear-gradient(transparent 15rem, #000 20rem, #000 calc(100% - 15rem), transparent calc(100% - 9.5rem)); } .p-bag .bg::-webkit-scrollbar { display: none; }
.p-bag .grp { position: relative; padding-left: 1.6rem; } .p-bag .grp + .grp { margin-top: 5.2rem; } .p-bag .grp::before { content: ''; position: absolute; left: 0; top: .3rem; bottom: .3rem; width: 1px; background: #ffffff66; } .p-bag .grp.hers::before { background: var(--you); } .p-bag .grp h2 { margin: 0 0 1.6rem; font: italic 500 1.7rem/1.2 var(--serif); }
.p-bag .ln { position: relative; } .p-bag .ln + .ln { margin-top: 3rem; } .p-bag .ln .nm { font-size: 1.4rem; line-height: 1.25; } .p-bag .ln .dim { font-size: 1.2rem; margin-top: .1rem; } .p-bag .ln.open .k { display: none; } .p-bag .ln .more { display: none; } .p-bag .ln .ky { position: absolute; left: -5.9rem; top: .1rem; opacity: 0; transition: opacity .2s; } .p-bag .ln.open .ky { opacity: 1; } .p-bag.up .ln:not(.open) { opacity: .5; } .p-bag .ln { transition: opacity .2s; }
#bagSheet { position: absolute; left: 1.4rem; right: 1.4rem; bottom: calc(max(2rem, env(safe-area-inset-bottom)) + 7.6rem); max-width: 46rem; margin: 0 auto; border-radius: 2.4rem; padding: 1.6rem 1.8rem 1.7rem; z-index: 2; max-height: calc(100dvh - 22rem); overflow-y: auto; scrollbar-width: none; opacity: 0; visibility: hidden; transform: translateY(1rem); transition: opacity .2s, transform .24s var(--ease), visibility .2s; } .p-bag.up #bagSheet { opacity: 1; visibility: visible; transform: none; } #bagSheet h3 { margin: 0 3rem 0 0; font: 600 var(--h3)/1.1 var(--serif); text-wrap: balance; } #bagSheet .x { position: absolute; right: .6rem; top: .6rem; width: 4.4rem; height: 4.4rem; display: grid; place-items: center; opacity: .8; } #bagSheet .pic { display: block; width: 100%; height: 13rem; margin: 1rem 0 .4rem; } #bagSheet p { margin-top: .5rem; font-size: 1.35rem; line-height: 1.5; } #bagSheet .aside { font-size: 1.6rem; }
.rule { display: flex; gap: 1.1rem; padding-top: .9rem; font-size: 1.3rem; line-height: 1.45; } .rule .ic1 { flex: none; margin-top: .1rem; } .clues { list-style: none; margin: .8rem 0 0; padding: 0; } .clues li { padding: .5rem 0 .5rem 1.6rem; position: relative; font-size: 1.3rem; line-height: 1.45; } .clues li::before { content: ''; position: absolute; left: 0; top: 1.3rem; width: .8rem; height: 1px; background: #ffffff90; } .clues .think { font: italic 500 1.6rem/1.35 var(--serif); }
.hands { display: grid; grid-template-columns: auto 1fr; gap: .8rem 1.2rem; align-items: center; margin: 1rem 0 0; font-size: 1.3rem; } .hands dt .gl { height: 2.2rem; } .hands dd { margin: 0; } .count { display: flex; flex-wrap: wrap; gap: 1rem 2.4rem; margin-top: 1.2rem; } .count b { display: block; font: 600 2.6rem/1 var(--serif); } .count span { font-size: 1.15rem; opacity: .75; } .log { list-style: none; margin: 1.2rem 0 0; padding: 0; font-size: 1.25rem; line-height: 1.6; } .log small { display: inline-block; width: 5rem; opacity: .7; font-size: inherit; }
`);
/** The picture for a thing in the post, by what's awkward about it. */
export const kindOf = (j, size) => (j.anon ? 'ask' : j.glass ? 'glass' : j.hot ? 'hot' : j.size >= 4 ? 'heavy' : j.quiet ? 'eye' : j.stopped ? 'cog' : j.turn ? 'key' : j.sign ? 'sign' : size > 1 ? 'parcel' : 'post');

export class BagPage extends RowPage {
  html() { return '<div class="bg"></div><header class="head"><h1>In the bag</h1><p class="aside"></p></header><div id="bagSheet" class="glass"></div>'; }
  shot() { return this.ui.shots.ilse(); }
  mount(root) { this.root = root; this.scroller = $('.bg', root); this.pad = [200, 160]; this.sheet = $('#bagSheet', root); this.listen(root); this.sel = null; this.fill(); if (this.G.input.mode !== 'touch' && this.rows.length) this.pick(this.rows[0].id, { quiet: true }); }
  line(r) { return super.line(r).replace('<div class="more">', `${KEY}<div class="more">`); }
  more() {}
  changed() {
    const r = this.row, up = !!r && (this.G.input.mode === 'touch' || this.up); this.root.classList.toggle('up', up); if (!r || !up) return; const l = this.doing(r), T = this.G.input.mode === 'touch';
    this.sheet.innerHTML = `<button type="button" class="x" data-skip data-do="shut" aria-label="Put it back">${ic('close', 18)}</button><h3>${r.title || r.name}</h3>${r.pic ? '<canvas class="pic"></canvas>' : ''}${r.full || ''}${l.length ? `<div class="acts">${l.map(([k, g, t], i) => `<button type="button" class="pill ${i ? 'line' : ''}" data-skip data-do="${k}">${T ? '' : this.G.input.glyph(g)}${t}</button>`).join('')}</div>` : ''}`; this.sheet.scrollTop = 0; if (r.pic) r.pic($('.pic', this.sheet)); const e = this.el(r.id); if (e) { const a = e.getBoundingClientRect(), b = this.sheet.offsetTop; if (a.bottom > b - 20 && this.sheet.offsetLeft + this.sheet.offsetWidth > a.left) this.scroller.scrollBy({ top: a.bottom - b + 40, behavior: 'smooth' }); }
  }
  /** On the pad the list is walked, and A takes a thing out to look at it; then the sheet has the buttons. */
  input(I) {
    const p = I.pressed; if (I.mode === 'touch') return super.input(I); if (this.up) { if (I.scroll) this.sheet.scrollTop += I.scroll; if (p.has('interact')) { p.delete('interact'); this.act(); return true; } if (p.has('alt1')) { this.act('show'); return true; } if (p.has('alt2')) { this.act('do'); return true; } const i = this.rows.findIndex((r) => r.id === this.sel), n = this.rows.length; for (const [k, d] of [['up', -1], ['down', 1]]) if (p.has(k)) { this.pick(this.rows[(i + d + n) % n].id); return true; } return true; }
    if (p.has('interact')) { p.delete('interact'); this.up = true; this.changed(); this.G.sound.ui?.('select'); this.bag.footing(true); return true; } p.delete('alt2'); return super.input(I);
  }
  act(what) { if (what === 'shut') { this.cancel(); this.G.sound.ui?.('back'); return; } super.act(what); this.changed(); }
  pick(id, o) { if (this.G.input.mode === 'keyboard' && o === undefined && id !== null) this.up = true; super.pick(id, o); }
  cancel() { if (this.root && this.root.classList.contains('up')) { this.up = false; if (this.G.input.mode === 'touch') this.pick(null, { quiet: true }); else { this.root.classList.remove('up'); this.bag.footing(true); } return true; } return false; }
  back() { return this.root?.classList.contains('up') ? 'Put it back' : ''; }
  foot() { return this.up ? this.doing(this.row).map(([, g, t]) => [g, t]) : this.row ? [['confirm', 'Take it out']] : []; }

  fill() {
    const G = this.G, J = G.courier, D = J.dead, F = G.fight, T = F?.teachings || {}, knows = (F?.techniques || []).filter((t) => T[t]), hints = J.gains.hints(), rec = G.pageData().record, desk = J.desk, rule = (j) => desk._rules(j);
    const post = (j, home) => { const c = J.byId(j.to), f = c && first(c), sz = J.size(j), by = j.by && j.due <= G.day ? (j.by > G.hour ? `, by ${oclock(j.by)}` : ', late') : '', sub = j.anon ? 'No name on it' : c.stopped ? `${f}, who has stopped` : j.turn ? `${f}, before ${oclock(j.by)}` : `${f}${by || (j.glass ? '. Glass: walk' : j.hot ? ', while it’s hot' : j.quiet ? `. Not in front of ${first(J.byId(j.quiet))}` : j.sign ? '. To be signed for' : j.size >= 4 ? '. No running' : J.through(j) ? '. Through the slot' : '')}`;
      return { id: `j${j.id}`, icon: kindOf(j, sz), name: cap(j.item), sub, mark: home || j.anon ? null : { ...this.at(J.whereTo(j)), ...(J.through(j) || c.stopped ? {} : { who: c }) }, pic: (cv) => desk.pictureOf(cv, j), full: `${j.anon ? '' : `<p>For <b>${c.name}</b>. ${c.stopped ? 'They’ve stopped.' : J.through(j) && c.home ? `Through the door at ${c.home.name}.` : desk.day(c)}</p>`}${rule(j)}` }; };
    const hands = [['strike', 'Strike. Hold it back to wind up.'], ['guard', 'Guard, and keep facing one of them.'], ['parry', 'Just as a blow lands: turn it aside.'], ['dodge', 'Step clear.'], ['next', 'Look at the next one.']], touch = G.input.mode === 'touch', n = J.carrying().length, room = J.cap - J.used;
    const log = J.round.hist.slice(-8).reverse().map((h) => `<li><small>Day ${h.d}</small>${plural(h.n, 'thing')}${h.k ? ', and a clean round' : [h.l && `${h.l} late`, h.b && `${h.b} damaged`, h.s && `${h.s} seen by the wrong person`].filter(Boolean).map((t) => `, ${t}`).join('')}</li>`).join('');
    const groups = [
      { rows: [...J.carrying().map((j) => post(j)), ...this.extra()] },
      { hers: true, rows: [...(F?.armed ? [{ id: 'blade', icon: 'blade', name: 'The key-blade', sub: knows.length ? `Knows ${knows.slice(0, 2).map((t) => T[t].name).join(' and ')}${knows.length > 2 ? `, and ${words(knows.length - 2)} more` : ''}` : 'Across your back', full: `<p class="aside">It winds, it stops, and with some persuasion it settles an argument.</p>${touch ? '' : `<dl class="hands">${hands.map(([g, t]) => `<dt>${G.input.glyph(g)}</dt><dd>${t}</dd>`).join('')}</dl>`}${knows.length < Object.keys(T).length ? '<p>Other people know other ways of holding it. They’d have to like you.</p>' : ''}` }] : []), ...knows.map((t) => ({ id: `k${t}`, icon: 'star', name: T[t].name, sub: `From ${(CAST[T[t].by]?.name || 'somebody').split(' ')[0]}`, full: `<p>${T[t].how}</p><p class="aside">${T[t].line}</p><p class="dim">Yours for good, whatever happens to the hundred days.</p>` }))] },
      { title: 'Kept', rows: G.stories.keepsakes.map((x, i) => ({ id: `s${i}`, icon: 'star', name: cap(x.text), sub: `From ${x.who}`, title: `From ${x.who}`, full: `<p class="aside">${cap(x.text)}.</p>` })) },
      { title: 'On the table at home', rows: J.table().map((j) => post(j, true)) },
      { title: 'Dead letters', rows: D.S.opened ? [...D.left.map((d) => ({ id: `d${d.id}`, icon: 'ask', name: d.title, sub: D.inBag === d ? 'In your coat' : 'In the crate at home', pic: (cv) => desk.picture(cv, d.id), full: desk.clues(d) })), ...D.placed.map((d) => ({ id: `d${d.id}`, icon: 'tick', name: d.title, sub: `Delivered on day ${words(D.st(d.id).day)}`, dim: true, full: `<p>${D.st(d.id).at === 'left' ? 'You read it to the door.' : d.after}</p>` }))] : [] },
      { title: 'The round book', rows: [{ id: 'book', icon: 'book', name: `${cap(words(J.delivered))} thing${J.delivered === 1 ? '' : 's'} carried`, sub: J.round.cleans ? plural(J.round.cleans, 'clean round') : 'And what else you’ve done', title: 'The round book', full: `<div class="count">${rec.map(([q, t]) => `<div><b>${q}</b><span>${t}</span></div>`).join('')}</div>${log ? `<ul class="log">${log}</ul>` : ''}${hints.length ? `<p>${hints.map(plain).join(' ')}</p>` : ''}` }] },
    ].filter((g) => g.rows.length);
    this.rows = groups.flatMap((g) => g.rows); $('.aside', this.root).textContent = !n ? 'Nothing. It’s a strange feeling, on the shoulder.' : `${cap(words(n))} thing${n === 1 ? '' : 's'}, and ${room <= 0 ? 'not room for a stamp' : `room for ${words(room)} more`}.`;
    this.scroller.innerHTML = groups.map((g) => `<section class="grp ${g.hers ? 'hers' : ''}">${g.title ? `<h2>${g.title}</h2>` : ''}${g.rows.map((r) => this.line(r)).join('')}</section>`).join(''); if (this.sel && !this.row) this.sel = null; if (this.sel) this.pick(this.sel, { quiet: true, scroll: false });
  }
  /** What the story has given her to carry: every part of the game hands these over as list items. */
  extra() {
    const G = this.G, d = document.createElement('ul'); d.innerHTML = G.campaign.carried() + G.quest.satchel() + G.errands.carried() + G.projects.carried() + G.stories.carried() + G.low.carried() + G.action.carried();
    return [...d.children].map((li, i) => { const sm = li.querySelector('small'), sub = sm?.textContent || '', who = li.textContent.replace(sub, '').match(/\bfor ([A-Z][^.<]*)$/); sm?.remove(); const t = li.textContent.trim(), name = li.querySelector('b')?.textContent || t; return { id: `x${i}`, icon: 'parcel', name: cap(name), sub: cap([who?.[1], sub].filter(Boolean).join(', ')), mark: this.bag.pages.tasks.locate(t), full: `<p>${cap(t)}${sub ? `, ${sub}` : ''}.</p>` }; });
  }
  unmount() { this.up = false; super.unmount(); }
}
