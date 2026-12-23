/**
 * The courier's book: tasks, people, keepsakes, the city. It opens in the dialogue element (so B,
 * Close and G.dialog.journal behave as ever) and takes over its looks and its buttons:
 * left / right or LB / RB turn to another section, up / down go through people or the page.
 */
import { drawDial, iconURL } from './icons.js';
import { describe, parseActivity, toldStories } from '../schedule.js';
import { CHAINS } from '../stories.js';
import { personOf } from '../cast.js';
import { LivesPage } from '../loop/page.js';
import { drawMap } from '../still/map.js';
const $ = (s, r = document) => r.querySelector(s);
const TABS = [['tasks', 'Tasks'], ['post', 'The round'], ['dead', 'Dead letters'], ['people', 'People'], ['keepsakes', 'Keepsakes'], ['city', 'The city'], ['lives', 'Lives']];
const BOND = ['Stranger', 'Met', 'Acquaintance', 'Friendly', 'Trusted', 'Close', 'Dear to you', 'Dear to you', 'Family, or near it'];
const first = (c) => c.name.split(' ')[0];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const low = (s) => s[0].toLowerCase() + s.slice(1);
const FACES = 'lhd-faces';

export class Journal {
  constructor(game, ui) {
    this.game = game; this.ui = ui; this.livesPage = new LivesPage(game); this.tab = 'tasks'; this.who = null; this.faces = {};
    try { this.faces = JSON.parse(localStorage.getItem(FACES) || '{}'); } catch (e) { /* */ }
  }
  forget() { this.faces = {}; try { localStorage.removeItem(FACES); } catch (e) { /* */ } }
  /** A small picture of someone, taken from the screen while they are talking to the courier. */
  portrait(c, canvas, x, y, r) {
    const p = (this.pc ||= Object.assign(document.createElement('canvas'), { width: 132, height: 160 })), g = p.getContext('2d'), k = canvas.width / innerWidth;
    try { g.drawImage(canvas, (x - r * 0.825) * k, (y - r) * k, r * 1.65 * k, r * 2 * k, 0, 0, 132, 160); this.faces[c.dna.id] = p.toDataURL('image/jpeg', 0.8); localStorage.setItem(FACES, JSON.stringify(this.faces)); } catch (e) { /* full, or not allowed */ }
  }
  _face(c) { const f = this.faces[c.dna.id]; return f && c.trust ? `<i class="face" style="background-image:url(${f})"></i>` : `<i class="face none">${c.trust ? c.name[0] : '?'}</i>`; }

  /** data: { tasks: [html], record: [[n, label]], roles } */
  html(data) {
    this.data = data;
    return `<div class="journal"><nav class="tabs"><span class="pad">${this.game.input.glyph('tabL')}</span>${TABS.map(([id, t]) => `<button type="button" data-tab="${id}">${t}</button>`).join('')}<span class="pad">${this.game.input.glyph('tabR')}</span></nav><div class="pages"></div></div>`;
  }
  /** Once it is in the page. */
  mount() {
    this.root = $('#dlgText .journal'); this.root.onclick = (e) => { const t = e.target.closest('[data-tab]'), p = e.target.closest('[data-who]'), l = e.target.closest('[data-life]'); if (l) { this.livesPage.at = +l.dataset.life; this.turn('lives'); } if (t) this.turn(t.dataset.tab); if (p) this.person(p.dataset.who); };
    this.turn(this.tab, true);
  }
  turn(tab, quiet) {
    this.tab = tab; this.root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    const page = $('.pages', this.root); page.className = `pages p-${tab}`; page.innerHTML = this[`_${tab}`](); page.scrollTop = 0;
    if (tab === 'people') this.person(this.who || this.people()[0]?.dna.id, true);
    if (tab === 'dead') page.querySelectorAll('[data-dead]').forEach((c) => this.game.courier.desk.picture(c, c.dataset.dead));
    if (tab === 'city') drawMap($('.stillmap', page), this.game.still);
    if (tab === 'city') { const c = $('canvas', page), r = this.game.reserveNow(); drawDial(c, { px: c.clientWidth || 170, frac: r, number: Math.round(r * 100), light: true }); }
    if (!quiet) this.game.sound.ui?.('page');
  }

  _tasks() {
    const G = this.game, has = (m) => { try { return new Set(m.journal()); } catch (e) { return new Set(); } };
    const story = has(G.stories), err = has(G.errands), act = has(G.action), proj = has(G.projects);
    const kind = (t) => (t.startsWith('Deliver') ? 'deliver' : story.has(t) ? 'star' : err.has(t) ? 'bubble' : act.has(t) ? (/run down/.test(t) ? 'key' : /crank|shift/i.test(t) ? 'goal' : 'lamp') : proj.has(t) ? 'bubble' : 'goal');
    const row = (t) => `<li><i class="ic" style="background-image:url(${iconURL(kind(t))})"></i><span>${t}</span></li>`;
    const now = this.ui.hud.current?.line, open = this.game.courier.table().length + G.citizens.filter((c) => c.awake && G.courier.offerFrom(c)).length;
    const head = this.data.head;
    return `${head ? `<h4>${head.title}</h4><p><i>${head.goal}</i></p>` : ''}${now ? `<p class="lead">${now}</p>` : ''}${this.data.tasks.length ? `<ul class="todo">${this.data.tasks.map(row).join('')}</ul>` : '<p class="none">Nothing in hand. Look for the brass tokens above people’s heads: an envelope is something to carry, a speech bubble is a favour, a star is something personal.</p>'}${open ? `<p class="foot">${open === 1 ? 'There’s one thing waiting to go out today, on your table or in somebody’s hand' : `There are ${open} things waiting to go out today, on your table or in people’s hands`}.</p>` : ''}`;
  }

  /** The bag as packed, what is still at home, and how the rounds have gone. */
  _post() {
    const G = this.game, J = G.courier, bag = J.carrying(), tab = J.table(), H = [...J.round.hist, ...(J.round.S.done ? [{ d: G.day, n: J.round.S.done, l: J.round.S.late, b: J.round.S.broke, s: J.round.S.seen, k: J.round.clean ? 1 : 0, x: J.round.S.best }] : [])].slice(-9).reverse(), hints = J.gains.hints();
    const row = (j) => { const c = J.byId(j.to), st = J.state(j); return `<li><i class="ic" style="background-image:url(${iconURL(j.anon ? 'quest' : j.glass ? 'glass' : j.hot ? 'hot' : j.size >= 4 ? 'heavy' : j.quiet ? 'shut' : j.stopped ? 'cog' : j.turn ? 'key' : j.sign ? 'sign' : j.by ? 'clock' : J.size(j) > 1 ? 'deliver' : 'offer')})"></i><span><b>${j.item[0].toUpperCase()}${j.item.slice(1)}</b>${j.anon ? '' : ` for ${c.name}`}<br><small>${[c.home && !j.anon ? c.home.name : '', st].filter(Boolean).join(' · ')}</small></span></li>`; };
    const line = (h) => `<li><small>Day ${h.d}</small> ${plural(h.n, 'thing')} delivered${h.k ? '. <b>A clean round.</b>' : [h.l && `${h.l} late`, h.b && `${h.b} damaged`, h.s && `${h.s} seen by the wrong person`].filter(Boolean).map((t) => `, ${t}`).join('') + '.'}</li>`;
    return `<h4>In the bag<small> · ${J.used} of ${J.cap} places</small></h4>${bag.length ? `<ul class="todo">${bag.map(row).join('')}</ul>` : '<p class="hint">Nothing. It’s a strange feeling, on the shoulder.</p>'}${tab.length ? `<h4>Still on the table</h4><ul class="todo">${tab.map(row).join('')}</ul>` : ''}${hints.length ? `<h4>It would help</h4><ul>${hints.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${H.length ? `<h4>The round book${J.round.cleans ? `<small> · ${plural(J.round.cleans, 'clean round')}</small>` : ''}</h4><ul class="mem">${H.map(line).join('')}</ul>` : ''}`;
  }
  _dead() {
    const J = this.game.courier, D = J.dead, done = D.placed, left = D.left, bag = D.inBag;
    if (!D.S.opened) return '<p class="none">There’s nothing on this page yet but a ruled line. It was a big post office. There must be things that never found anybody.</p>';
    return `${left.length ? `<div class="deads">${left.map((d) => `<section><canvas data-dead="${d.id}"></canvas><div><h4>${d.title}${bag === d ? '<small> · in your coat</small>' : ''}</h4>${J.desk.clues(d)}</div></section>`).join('')}</div>` : `<p class="hint">${done.length >= 10 ? 'The crate’s empty.' : 'Nothing left in the crate that you can reach. There’s another layer under the lining paper.'}</p>`}${done.length ? `<h4>Delivered</h4><ul class="mem">${done.map((d) => `<li><small>Day ${D.st(d.id).day}</small> <b>${d.title}.</b> ${D.st(d.id).at === 'left' ? 'You read it to the door.' : d.after}</li>`).join('')}</ul>` : ''}`;
  }
  people() { return this.game.citizens.filter((c) => c.trust || c.stopped).sort((a, b) => b.trust - a.trust || a.name.localeCompare(b.name)); }
  _people() {
    const list = this.people(), G = this.game;
    if (!list.length) return '<p class="none">You haven’t met anyone yet. Walk up to someone in the plaza and say good morning.</p>';
    return `<div class="who">${list.map((c) => `<button type="button" data-who="${c.dna.id}" class="${c.stopped ? 'gone' : ''}">${this._face(c)}<span><b>${c.trust ? c.name : 'Someone you never met'}</b><small>${this.data.roles[c.scheduleName]}</small></span></button>`).join('')}<p class="foot">${list.filter((c) => c.trust).length} of ${G.citizens.length} known</p></div><div class="card"></div>`;
  }
  person(id, quiet) {
    const G = this.game, c = G.citizens.find((x) => x.dna.id === id), box = $('.card', this.root); if (!c || !box) return;
    this.who = id; this.root.querySelectorAll('[data-who]').forEach((b) => { const on = b.dataset.who === id; b.classList.toggle('on', on); if (on) b.scrollIntoView({ block: 'nearest' }); });
    const st = G.events.stopped.find((e) => e.id === id), n = Math.min(8, c.trust), told = toldStories(c);
    const chains = CHAINS.filter((ch) => { try { return ch.owner(G) === c; } catch (e) { return false; } }).map((ch) => [ch, G.stories.st(ch)]).filter(([, s]) => s.active || s.done);
    const memo = { wound: 'You wound them when they had run down.', got: (m) => `You brought them ${m.item}.`, sent: (m) => `You carried ${m.item} for them.`, sat: 'You sat with them for a while.', story: null };
    const mem = [...new Set((c.memory || []).map((m) => { const t = memo[m.kind]; return t ? `<li><small>Day ${m.day}</small> ${typeof t === 'function' ? t(m) : t}</li>` : ''; }).filter(Boolean))].slice(-4).reverse();
    box.innerHTML = `<header>${this._face(c)}<div><h3>${c.trust ? c.name : 'Someone you never met'}</h3><p>${this.data.roles[c.scheduleName]} · ${c.home ? c.home.name : 'no fixed door'}</p><div class="bond"><span class="pips">${Array.from({ length: 8 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>${BOND[n]}</div></div></header>
<p class="nowat">${st ? `Stopped on day ${st.day}.` : c.awake ? `Just now: ${describe(c.act || parseActivity('wander'))}.` : 'Indoors at the moment.'}</p>
${c.trust >= 3 && personOf(c) && G.day >= (personOf(c).until || 0) ? `<p><b>Wants</b> ${low(personOf(c).want)}${c.trust >= 5 ? `<br><b>Fears</b> ${low(personOf(c).fear)}` : ''}</p>` : ''}
${told.length ? `<h4>In their words</h4>${told.map((t) => `<blockquote>${t}</blockquote>`).join('')}` : ''}${!st && told.length < 3 ? `<p class="hint">${told.length ? 'There is more they might tell you.' : 'They might tell you about themselves, once they trust you.'}</p>` : ''}
${chains.map(([ch, s]) => `<h4>${ch.title}</h4><p>${s.done ? 'Finished. You were there for all of it.' : ((j) => (typeof j === 'function' ? j(s, G, c, ch) : j) || '')(ch.steps[s.step]?.journal)}</p>`).join('')}
${mem.length ? `<h4>Between you</h4><ul class="mem">${mem.join('')}</ul>` : ''}`;
    box.scrollTop = 0; if (!quiet) this.game.sound.ui?.('move');
  }

  _keepsakes() {
    const k = this.game.stories.keepsakes;
    return k.length ? `<ul class="keep">${k.map((x, i) => `<li style="--r:${((i * 37) % 5) - 2}deg"><i class="ic" style="background-image:url(${iconURL('star')})"></i><p>${x.text[0].toUpperCase()}${x.text.slice(1)}</p><small>from ${x.who}</small></li>`).join('')}</ul>` : '<p class="none">Nothing yet. People give you something of their own when you have seen their story through to the end. A gold star marks someone who has one to begin.</p>';
  }
  _lives() { return this.livesPage.html(); }
  _city() {
    const nx = this.game.still.next(), G = this.game, R = G.reserveNow(), W = G.world, next = G.day >= 90 ? null : Math.ceil((G.day + (G.day % 10 === 0 && G.hour >= 12.5 ? 1 : 0)) / 10) * 10;
    const facts = [
      `Your spring can be wound to ${Math.round(G.player.cap(R) * 100)}%.`,
      W.lampsOut ? `${W.lampsOut} of the ${W.lamps.length} street lamps have gone dark.` : 'Every street lamp still burns.',
      next === null ? 'There will be no more windings at noon.' : next === G.day ? 'The plaza gathers for the winding today at noon.' : `The plaza gathers for the winding at noon on day ${next}.`,
      ...(G.projects.menderOpen ? ['The Mender takes in everyone who runs down.'] : []), ...(G.quest.stage >= 3 ? ['The hand-winder stands on the north side of the Heartwell.'] : []),
    ];
    return `<div class="dialbox"><canvas></canvas><p>${plural(Math.round(R * 100), 'day')} of wind${G.quest.bonus ? `<br><small>${plural(G.quest.bonus, 'day')} of it won by hand</small>` : ''}</p><canvas class="stillmap" style="width:19rem;height:15.5rem;border:1px solid #b99a62;border-radius:.3rem;margin-top:.6rem"></canvas><p><small>${nx ? `Grey is what has stopped. Next: ${nx.name}, ${nx.days <= 1 ? 'tomorrow' : `in ${nx.days} days`}.<br>Dotted: ten days from now, if nobody winds it.` : ''}</small></p></div><div><h4>The Heartwell and the streets</h4><ul>${facts.map((f) => `<li>${f}</li>`).join('')}</ul><h4>Your work so far</h4><div class="count">${this.data.record.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>${G.events.stopped.length ? `<h4>In memory</h4><ul>${G.events.stopped.map((e) => `<li>${G.citizens.find((c) => c.dna.id === e.id)?.name}, ${e.still ? 'in the Stillness since ' : ''}day ${e.day}</li>`).join('')}</ul>` : ''}</div>`;
  }

  scroller() { return $('.card', this.root) || $('.pages', this.root); }
  /** true if the press was the book's. */
  input(I) {
    const p = I.pressed, turn = p.has('tabR') || p.has('right') ? 1 : p.has('tabL') || p.has('left') ? -1 : 0;
    if (turn) { const i = TABS.findIndex(([id]) => id === this.tab); this.turn(TABS[(i + turn + TABS.length) % TABS.length][0]); return true; }
    const dy = p.has('down') ? 1 : p.has('up') ? -1 : 0;
    if (dy) {
      if (this.tab === 'lives' && this.livesPage.step(dy)) { this.turn('lives'); return true; }
      if (this.tab === 'people') { const l = this.people(), i = l.findIndex((c) => c.dna.id === this.who); if (l[i + dy]) this.person(l[i + dy].dna.id); }
      else { const s = this.scroller(); s.scrollBy({ top: dy * s.clientHeight * 0.35, behavior: 'smooth' }); }
      return true;
    }
    return false;
  }
}
