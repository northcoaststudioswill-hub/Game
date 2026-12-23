/**
 * Living it again (`G.loop`). A life is a hundred days, or less. When one ends Ilse wakes on day 1, and what she has
 * learned comes with her. docs/OVERHAUL.md has the rules.
 *
 *   life             which one this is, from 1.    lives: those that are over: { life, side, ending, title, day, lost, turns, min }
 *   knows(id)        something learned, in any life.   learn(id, line): learned, for ever, and written down at once
 *   turn(id, text)   a turning point for the page of lives (most come from facts.js TURNS by themselves)
 *   ended(kind, how) this life is over early ('still', 'duel', ...): its ending is shown, and the next one begins
 *   seen(beat)       that scene has been played in an earlier life; said(beat): what she answered
 *
 * It is kept under its own key, apart from the life being lived, and written the moment something changes, with the one
 * before as a spare: closing the page at any moment loses nothing that was learned. The life's own save carries the
 * number of its life; one that belongs to a life already over is put aside.
 */
import { FACTS, TURNS, ENDED } from './facts.js';
import { CUT, FLICKER, REMEMBER, waking } from './words.js';
import { Uses } from './uses.js';
import { KEY_OF, CAST } from '../cast.js';
import { passBy } from '../campaign.js';

const KEY = 'lhd-lives-v1', SPARE = 'lhd-lives-v1b';
const fresh = () => ({ v: 1, life: 1, know: {}, lives: [], seen: {}, said: {}, close: {}, met: {}, turns: [], min: 0, out: false });

export class Loop {
  constructor(G) { this.G = G; this.D = fresh(); this.uses = new Uses(this); this.t = 0; this._load(); this._days(); }
  get life() { return this.D.life; }
  get lives() { return this.D.lives; }
  get again() { return this.D.life > 1; }

  /* ------------------------------------------------------------ what she knows */

  knows(id) { return !!this.D.know[id]; }
  learn(id, line, quiet = false) {
    if (this.knows(id)) return false; const f = FACTS[id]; line ||= f?.line || id;
    this.D.know[id] = { line, life: this.life, day: this.G.day }; this.save();
    if (!quiet) this.G.toast(`<b>You won’t forget this.</b> ${line}`);
    return true;
  }
  /** Facts that have come true since last asked. */
  _sweep(quiet) {
    const S = this.G.campaign.S; for (const [id, f] of Object.entries(FACTS)) if (!this.knows(id) && (f.beats?.some((b) => S.done[b]) || f.flag?.(S) || f.when?.(this.G))) this.learn(id, f.line, quiet);
    for (const l of S.losses || []) if (!l.still && CAST[l.key] && !this.knows(`lost:${l.key}`)) this.learn(`lost:${l.key}`, `${CAST[l.key].name} stopped, on day ${l.day}. Nobody had been looking.`, true);
    if (S.lost && CAST[S.lost] && !this.knows(`lost:${S.lost}`)) this.learn(`lost:${S.lost}`, `${CAST[S.lost].name} stopped, on the morning of the seventieth. Nobody had been looking.`, true);
  }
  turn(id, text) { const T = this.D.turns; if (!T.some((t) => t.id === id && t.text === text)) { T.push({ id, day: this.G.day, text }); this.save(); } }

  /* ------------------------------------------------------------ scenes she has been in before */

  seen(id) { return this.again && !!this.D.seen[id] && this.D.seen[id] < this.life; }
  said(id, i) { return this.again && (this.D.said[id] || []).includes(i); }
  /** campaign.js tells of scenes finished and answers given. */
  finished(id) { const E = this.G.campaign.S.early; if (id === 'confession' && E?.confession) for (const b of ['clutch', 'crew', 'turn']) E[b] = Math.min(E[b] ?? 999, this.G.day); // (loop/uses.js)
    if (!this.D.seen[id]) { this.D.seen[id] = this.life; this.save(); } this._sweep(); }
  answered(id, i) { const l = (this.D.said[id] ||= []); if (!l.includes(i)) l.push(i); }
  /** She has their name already, whatever they think. */
  knowsName(c) { return this.again && !!this.D.met[KEY_OF[c.dna.id]]; }
  /** The first words from someone she was close to in another life. */
  flicker(c) { const k = KEY_OF[c.dna.id], S = this.G.campaign.S; if (!this.again || (this.D.close[k] || 0) < 3 || S.flick?.[k]) return null; (S.flick ||= {})[k] = 1; return FLICKER[k] || null; }

  /* ------------------------------------------------------------ the end of one, and the next */

  /** Turning points of the life being lived, in order. */
  turnsNow() {
    const S = this.G.campaign.S, out = [];
    for (const [f, [d, what, V]] of Object.entries(TURNS)) if (S[f] && V[S[f]]) out.push({ id: f, v: S[f], day: S.at?.[f] || d, what, text: V[S[f]] });
    return [...out, ...this.D.turns].sort((a, b) => a.day - b.day);
  }
  /** Values of a turning point nobody has seen yet, in this life or before. */
  unseen(f) { const V = TURNS[f]?.[2]; if (!V) return 0; const got = new Set([this.G.campaign.S[f], ...this.D.lives.flatMap((l) => l.turns.filter((t) => t.id === f).map((t) => t.v))]); return Object.keys(V).filter((v) => !got.has(v)).length; }
  /** Written down before anything is shown: from here on this life is over, whatever happens to the page. */
  close(kind, e, how = '') {
    if (this.closed) return this.closed; const G = this.G, S = G.campaign.S, C = G.campaign; this._sweep(true);
    for (const c of G.citizens) { const k = KEY_OF[c.dna.id]; if (!k) continue; if (c.trust) this.D.met[k] = 1; this.D.close[k] = Math.max(this.D.close[k] || 0, c.trust || 0); }
    const lost = G.events.stopped.map((x) => ({ k: KEY_OF[x.id], day: x.day, still: !!x.still })).filter((x) => x.k);
    this.closed = { life: this.life, side: S.side || null, ending: e.id, title: e.title, how, day: kind === 'midnight' ? 100 : G.day, lost, turns: this.turnsNow(), min: Math.round(this.D.min), out: !!e.out || e.id === 'out', bonus: G.quest.bonus, wind: Math.round(G.reserveNow() * 1000) / 1000 };
    this.D.lives.push(this.closed); this.D.turns = []; this.D.min = 0; this.D.out = this.closed.out; this.D.life++; this.save(); void C;
    return this.closed;
  }
  ended(kind, how = '') {
    const G = this.G; if (this.closed || G.ended) return; if (kind === 'fell') { kind = /grey|patient|echo|door|toller|file|lamplighter/.test(JSON.stringify(how?.foes || '')) ? 'grey' : 'duel'; } if (typeof how !== 'string') how = ''; // (fight/ says who with)
    const c = CUT[kind] || CUT.broken;
    G.finishLife(kind, { id: kind, title: c[0], paras: [...(how ? [how] : []), ...c[1], 'It isn’t the end of it, though. You’d thought it would be.'] }, how);
  }
  /** Day 1 again. game.js has put everything back; this is what's different. */
  begin() {
    const G = this.G; this.closed = null; this._days(); if (!this.again) return; const S = G.campaign.S;
    G.guide.stop(); for (const id of ['round', 'count', 'table', 'whistle', 'king', 'king2', 'crank']) if (this.D.seen[id]) S.done[id] = 1; // she has been taught
    for (const b of G.campaign.beats) if (b.teach && this.D.seen[b.id]) S.done[b.id] = 1;
    if (this.D.seen.whistle && !G.courier.gains.has('whistle')) G.courier.gains.S.whistle = 1;
    if (this.D.seen.table) G.courier.told.table = 1;
    if (G.fight) G.fight.armed = true;
    this.uses.begin(S);
  }
  /** The second day is the queue, the table and the crank; the tenth is a winding that isn't joined on to anything, and two talks that will keep till the fourteenth. She may still get up for them; the calendar no longer stops there. */
  _days() { passBy.clear(); if (!this.again) return; if (this.D.seen.table) passBy.add(2); if (this.D.seen.winding10) passBy.add(10); }
  card() { return waking(this); }

  /* ------------------------------------------------------------ the page being closed */

  save() { try { const was = localStorage.getItem(KEY); if (was) localStorage.setItem(SPARE, was); localStorage.setItem(KEY, JSON.stringify(this.D)); } catch (e) { /* private mode */ } }
  _load() { for (const k of [KEY, SPARE]) { try { const d = JSON.parse(localStorage.getItem(k) || 'null'); if (d?.v === 1 && d.life >= 1) { this.D = { ...fresh(), ...d }; return; } } catch (e) { /* the spare, then */ } } }
  wipe() { this.D = fresh(); this.closed = null; passBy.clear(); try { localStorage.removeItem(KEY); localStorage.removeItem(SPARE); } catch (e) { /* */ } }
  /** Whose save is this? True if it can be gone on with. */
  accepts(s) { const n = s.lifeNo || 1; if (n < this.D.life) return false; if (n > this.D.life) this.D.life = n; return true; }

  update(dt) { if (dt <= 0) return; this.D.min += dt / 60; if ((this.t -= dt) > 0) return; this.t = 2; this._sweep(!!this.G.dialog && false); if ((this.n = (this.n || 0) + 1) % 30 === 0) this.save(); }
  interactables(offer, score) { this.uses.interactables(offer, score); }
  options(c, ui) { return this.uses.options(c, ui); }
  how(l) { return ENDED[l.ending] || l.title; }
}
export { REMEMBER };
