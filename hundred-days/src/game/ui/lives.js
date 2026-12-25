/**
 * Lives: a thread for each of them over the Heartwell, from the first day to its last, leaving an earlier one at the first thing
 * that went differently (loop/page.js draws it and finds the words). A touch, or up and down, goes through them.
 */
import { LivesPage } from '../loop/page.js';
import { cap, words } from './rows.js';
import { skin } from './skin.js';
const $ = (s, r) => r.querySelector(s);
skin(`
.p-lives .scroll { padding-left: var(--px); padding-right: var(--px); } .p-lives .aside { margin-top: 1.1rem; max-width: 30rem; } .p-lives .threads { margin: 3.4rem 0 0; } .threads svg { display: block; overflow: visible; } .threads text { fill: #fff; stroke: none; } .threads .d { font: 500 1.05rem var(--sans); fill-opacity: .65; } .threads .t { font: 600 1.55rem var(--serif); } .threads .life { cursor: pointer; transition: opacity .2s; }
.p-lives .of { margin-top: 3.4rem; } .p-lives .of h2 { margin: 0; font: 600 var(--h2)/1.02 var(--serif); text-wrap: balance; } .p-lives .of .dim { margin-top: .5rem; } .p-lives h3 { margin: 3.4rem 0 1rem; font: italic 500 1.9rem/1.2 var(--serif); } .turns { list-style: none; margin: 2rem 0 0; padding: 0; } .turns li { display: flex; gap: 1.4rem; margin-top: 1.4rem; font-size: 1.4rem; line-height: 1.45; } .turns li > b { flex: none; width: 3.2rem; text-align: right; font: 600 1.7rem/1.2 var(--serif); } .turns span { text-wrap: pretty; } .turns i { display: block; font: italic 500 1.45rem/1.35 var(--serif); opacity: .8; }
@media (min-aspect-ratio: 1.2) { .p-lives .two { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 0 7rem; align-items: start; } .p-lives .aside { max-width: 60rem; } .p-lives .of { margin-top: 3rem; } }
`);
export class LivesView {
  constructor(game, satchel) { this.G = game; this.bag = satchel; this.P = new LivesPage(game); }
  html() { return '<div class="scroll"><h1>Lives</h1><p class="aside"></p><div class="two"><div class="threads"></div><div class="of"></div></div></div>'; }
  shot() { return this.bag.ui.shots.heart(); }
  mount(root) { this.root = root; this.box = $('.scroll', root); this.redraw(true); this.ro = new ResizeObserver(() => this.lines()); this.ro.observe(this.box); root.onclick = (e) => { const l = e.target.closest('[data-life]'); if (l && +l.dataset.life !== this.P.at) { this.P.at = +l.dataset.life; this.redraw(); } }; }
  unmount() { this.ro.disconnect(); this.root.onclick = null; this.root = null; }
  lines() { if (!this.root) return; const e = $('.threads', this.root), w = Math.floor(e.clientWidth), r = parseFloat(getComputedStyle(document.documentElement).fontSize); if (w > 40) e.innerHTML = this.P.draw(w, r); }
  aside() { const l = this.P.list, n = l.length, last = l.at(-2); return n === 1 ? 'The first, as far as anybody knows.' : `This is the ${['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n] || `${words(n)}th`}. The last one ${last.day >= 100 ? 'went the distance.' : `got as far as day ${words(last.day)}.`}`; }
  redraw(quiet) {
    const l = this.P.settle()[this.P.at], w = this.P.words(l), know = this.P.know(); $('.aside', this.root).textContent = this.aside(); this.lines();
    $('.of', this.root).innerHTML = `<h2>${w.title}</h2><p class="dim">${cap(w.sub)}</p>${w.loose ? `<p class="aside">${w.loose}</p>` : ''}${w.turns.length ? `<ul class="turns">${w.turns.map(([d, t, m]) => `<li><b>${d}</b><span>${t}${m ? `<i>${m}</i>` : ''}</span></li>`).join('')}</ul>` : '<p class="aside">Nothing has gone one way or the other yet.</p>'}${w.lost.length ? `<h3>Lost</h3><p>${w.lost.join('. ')}.</p>` : ''}<h3>What you know now</h3>${know.length ? `<ul class="turns" style="margin-top:0">${know.map(([t, u]) => `<li><span>${t}${u ? `<i>${u}</i>` : ''}</span></li>`).join('')}</ul>` : '<p class="dim">Nothing you couldn’t have been told.</p>'}`; if (!quiet) this.G.sound.ui?.('move');
  }
  input(I) { const p = I.pressed, d = p.has('down') ? 1 : p.has('up') ? -1 : 0, b = this.box; if (I.scroll) b.scrollTop += I.scroll; if (d) { if (this.P.step(d)) { this.redraw(); b.scrollTo({ top: 0, behavior: 'smooth' }); } else b.scrollBy({ top: d * b.clientHeight * 0.4, behavior: 'smooth' }); } p.delete('interact'); return true; }
  foot() { return [...(this.P.list.length > 1 ? [['nav', 'Another life']] : []), ['scroll', 'Read on']]; }
}
