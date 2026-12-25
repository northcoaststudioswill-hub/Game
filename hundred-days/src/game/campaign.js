/**
 * The campaign: runs script.js over the hundred days.
 *
 *   days       some days are worth playing (script.js DAYS). From bed the player can sleep until
 *              morning, or let the days go by until the next of them; `pass` lives those days in a
 *              moment (rundowns, people stopping, lamps, parcels) and `dawn` tells what happened.
 *   beats      today's goals. Each is finished, or missed when its window closes, and a missed beat
 *              sets its own consequences, so nothing later ever waits for it.
 *   staging    people wanted for a scene stand where they can be found (`override`, `spot`).
 *   pressure   the stool ration, who runs down and how often follow from what was decided.
 *
 * State lives in `S`: plain data, saved with the game. `log` remembers which beat set which flag, so
 * that jumping back to an earlier day can take back what hadn't happened yet.
 */
import { words } from './ui/rows.js';
import * as THREE from 'three';
import { makeRng } from '../core/rng.js';
import { CAST, KEYS, KEY_OF } from './cast.js';
import { LANTERN_DAY } from './weather.js';
import { clock } from './wait.js';
import { REMEMBER } from './loop/words.js';
import { BEATS, CAMPAIGN_DAYS, CHAPTERS, COLD_OPEN, DAYS, EFFECTS, LETTERS, LOSABLE, NEEDLE, NEWS, STANCES, chapterOf, ending } from './script.js';

import { isAct, isList, leaves, play } from './sides/play.js';
import { TURNED, nightOf } from './sides/index.js';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/** Above the ruled line, if the council chooses the List. */
const LISTED = ['fen', 'vesna', 'rosamund', 'brann', 'ulric', 'ione', 'odile', 'perrin', 'kesh', 'casimir', 'penwick'];
/** People later scenes are built on: they can fall, but not stop for good. */
const NEEDED = ['brann', 'fen', 'quill', 'casimir', 'vesna', 'tamsin', 'kesh', 'marrow', 'nettle', 'mina', 'jory'];
const NEEDS_TRUST = { list: 4, open: 3 };

/** Played days she needn't stop for any more: from the second life on, the ones that only taught her the work (loop/). */
export const passBy = new Set();
export const nextDayAfter = (day) => CAMPAIGN_DAYS.find((d) => d > day && !passBy.has(d)) || 100;
const lastDay = (b) => (b.only ? b.day : b.until ?? nextDayAfter(b.day) - 1 + (b.day === 100 ? 1 : 0));
const fresh = () => ({ side: null, standing: { watch: 0, share: 0, mend: 0 }, promised: {}, danger: {}, losses: [], done: {}, missed: {}, log: [], at: {}, heard: {}, pledged: [], last: {}, given: [], dawned: 0, upto: 0, news: 0 });
const val = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
/** 'a letter with no comma in it' is 'the letter', once she has it in the bag. */
const brief = (t) => { if (/^something/.test(t)) return t.split(' in ')[0]; const h = t.replace(/^(an?|the|some|two|three) /i, '').split(/,| (?:that|with|which|in|for|from|marked|sealed|folded|torn|much|on|to|by|about|addressed|wrapped in|tied up) /)[0].replace(/^(?:pair|bundle|jar|flask|box|bag|tin|pot) of (?:\S+ )?(?=\S+$)/, ''); return `the ${h.split(' ').length > 3 ? h.split(' ').slice(-1)[0] : h}`; };

export class Campaign {
  constructor(game) {
    this.game = this.G = game;
    this.S = fresh();
    this.beats = BEATS;
    this.run = null;    // the scene being played
    this.slots = new Map();
    this.passed = null; // what to tell in the morning
    this.goalText = undefined;
    this.t = 0;
    this.away = null;   // { b, day }: a scene put by while she is off doing something it asked for (sides/play.js)
    this.auto = null;   // tools/bot.cjs: how such things come out, without doing them
  }
  /** Which time round this is (loop/). */
  get life() { return this.G.loop?.life || 1; }

  /* ------------------------------------------------------------ what scripts may ask */

  c(key) { return this.G.citizens.find((c) => c.dna.id === CAST[key]?.id); }
  key(c) { return KEY_OF[c?.dna.id]; }
  name(key) { return CAST[key]?.name || ''; }
  /** key: a cast key, or a citizen. */
  first(key) { return (key?.name || this.name(key)).split(' ')[0]; }
  trust(key) { return this.c(key)?.trust || 0; }
  /** How many people trust the courier at least this much, and are still going. */
  friends(n) { return this.G.citizens.filter((c) => !c.stopped && c.trust >= n).length; }
  closest(n) { return KEYS.map((k) => [k, this.c(k)]).filter(([, c]) => c && !c.stopped).sort((a, b) => b[1].trust - a[1].trust).slice(0, n).map(([k]) => k); }
  firstOf(...keys) { return keys.find((k) => this.c(k) && !this.c(k).stopped) || 'tamsin'; }
  vigilWith() { const w = this.S.with; return CAST[w] && !this.c(w).stopped ? w : this.closest(1)[0]; }
  whereabouts(c) { return c.stopped ? this.G.courier.restingPlace(c).pos : c.state === 'inside' && c.home ? c.home.door.outside : c.pos; }
  parcelPos() {
    const J = this.G.courier, mine = J.carrying()[0], P = this.G.player.pos;
    if (mine) return this.whereabouts(J.byId(mine.to));
    return J.jobs.filter((j) => j.state === 'offered' && j.day === this.G.day).map((j) => J.byId(j.from)).filter((c) => c.awake).sort((a, b) => a.pos.distanceTo(P) - b.pos.distanceTo(P))[0]?.pos;
  }
  oilPos() {
    const M = this.G.projects.mender;
    if (M.carry + M.delivered >= 3) return this.c('fen').pos;
    return ['odile', 'perrin', 'lunet'].map((k) => this.c(k)).find((c) => c.awake && M.asked[c.dna.id] !== this.G.day)?.pos;
  }
  atWinding() { const G = this.G; return G.events.isRitualDay(G.day) && G.hour >= 12 && G.hour < 12.6 && G.player.pos.length() < 11.5; }
  /** Corra has fallen, and is up again or gone: who got there first? */
  corraSettled() {
    const S = this.S, c = this.c('corra');
    if (S.fell !== 14 || c.state === 'rundown') return false;
    S.corra = this.G.events.helped > S.fellHelped ? 'you' : 'cart'; S.at.corra = this.G.day;
    return true;
  }
  missingParts() { const Q = this.G.quest, W = { steel: 'the spring steel (Odile Ember)', gaskets: 'the gaskets (Ione Gearing)', drawings: 'the drawings (Hollis Quarry)', key: 'the winding key (Corra Brindle)' }; return Object.keys(W).filter((k) => !Q.given.includes(k)).map((k) => W[k]).join(', '); }
  turnGoal(short = false) {
    const Q = this.G.quest, G = this.G, next = G.day >= 100 ? 100 : Math.ceil((G.day + (G.day % 10 === 0 && G.hour > 12.4 ? 1 : 0)) / 10) * 10;
    if (short) return Q.stage < 2 ? 'Find parts for the hand-winder' : Q.stage === 2 ? 'Wait for Brann’s hand-winder' : next === G.day ? (next === 100 ? 'Turn the hand-winder tonight' : 'Turn the hand-winder at noon') : `Turn the hand-winder on day ${next}`;
    if (Q.stage < 2) return `The hand-winder still needs ${this.missingParts()}.`;
    if (Q.stage === 2) return `Brann is building the hand-winder. It’ll be ready on day ${Math.max(Q.readyDay, G.day + 1)}.`;
    if (next === 100) return G.day === 100 ? 'Everyone will be at the Heartwell tonight. Turn the hand-winder.' : 'The hand-winder is ready. The last night will be the last chance to turn it.';
    const n = this.S.pledged.length, hands = `${n || 'Nobody'} ${n === 1 ? 'has' : n ? 'have' : 'has'} said yes`, wait = next < 90 ? ` It only turns once: noon today with the hands you have, or day ${next + 10} with more.` : '';
    return next === G.day ? `Turn the hand-winder at noon, when the plaza has gathered. ${hands}.${wait}` : `The hand-winder is ready for the gathering on day ${next}. ${hands}. The more hands, the more days.`;
  }
  effectsLeft(lost = this.S.lost) { return Object.keys(EFFECTS[lost] || {}).filter((k) => !this.S.given.includes(`${lost}:${k}`) && this.c(k) && !this.c(k).stopped); }
  lastHeld() { return Object.keys(this.S.last).filter((k) => this.S.last[k] === 'held'); }
  lastTo(k) { return this.c(CAST[k].last.to); }
  get turned() { return this.G.quest.stage >= 4; }
  get chapter() { return chapterOf(this.G.day); }

  /** Conditions used by the cast's news and by script.js NEWS: 'policy:list', 'turned', joined by '+'. */
  holds(cond) {
    if (!cond) return true;
    if (cond.includes('+')) return cond.split('+').every((x) => this.holds(x));
    const S = this.S, G = this.G, [k, v] = cond.split(':');
    const old = (f) => (S.at[f] ?? 0) < G.day; // people hear of it the next day
    switch (k) {
      case 'turned': return G.quest.stage >= 4;
      case 'mender': return G.projects.menderOpen;
      case 'music': return G.projects.musicOn;
      case 'lamps': return G.action.lamprun.stats.nights > 0 || G.projects.lamps.relit > 0;
      case 'story': return !!G.stories.state[v]?.done;
      case 'stopped': return !!this.c(v)?.stopped;
      case 'strand': { const [s, how] = v.split('.'); return this.G.strands?.D.end[s]?.[0] === how; }
      case 'have': return G.quest.have.includes(v);
      case 'absent': return S.vote === 'absent';
      case 'voted': return S.vote === v && old('vote');
      case 'line': return old('line') && (v === 'any' ? ['told', 'given'].includes(S.line) && G.day >= 40 : S.line === v && (v === 'kept' || G.day >= 28));
      case 'truth': return old('truth') && (v === 'any' ? ['told', 'brann'].includes(S.truth) : S.truth === v);
      default: return S[k] === v && old(k);
    }
  }
  /** Something this person has heard and not mentioned yet. */
  newsFor(c) {
    const k = this.key(c), p = CAST[k]; if (!p) return null;
    const heard = (this.S.heard[k] ||= []);
    const back = this.G.rule?.folk.tell(c); if (back) return back; // what they thought of it, or what might be done about it
    const side = this.sideGreet(c); if (side) return side;
    const hint = this.G.strands?.hint(c); if (hint) return hint;
    const i = p.news.findIndex(([cond], n) => !heard.includes(n) && this.holds(cond));
    if (i < 0) return null;
    heard.push(i);
    return p.news[i][1];
  }

  /* ------------------------------------------------------------ beats */

  open(b) {
    const S = this.S, day = this.G.day;
    if (typeof b === 'string') b = BEATS.find((x) => x.id === b);
    if (S.done[b.id] || S.missed[b.id] || day < (S.early?.[b.id] ?? b.day) || day > lastDay(b)) return false; // (early: she knew; loop/uses.js)
    if (this.away?.b === b) return false;
    if (b.eve && !b.after?.some((id) => S.done[id] === day) && BEATS.reduce((n, x) => n + (x.eve && S.done[x.id] === day ? 1 : 0), 0) >= 2) return false; // a day has room for two things nobody insists on; there are other days, and other lives
    if (b.who) { const c = this.c(this.whoKey(b)); if (!c || c.stopped) return false; } // nobody there to talk to any more: it lapses, and the world goes on
    return (!b.after || b.after.every((id) => S.done[id] || S.missed[id])) && (!b.when || !!b.when(S, this));
  }
  whoKey(b) { return b.who && val(b.who, this.S, this); }
  /** Everything that can be done now, today's first. */
  current() { return BEATS.filter((b) => this.open(b)); }
  /** Nothing the day insisted on is still to do. */
  get dayDone() { return !this.current().some((b) => b.main && !this._idle(b) && (b.day === this.G.day || lastDay(b) === this.G.day)); }
  /** What a goal says: the thing to do and where, with the hour it opens, or the hour it closes once that is near. */
  goalOf(b) {
    let t = val(b.goal, this.S, this); const h = this.G.hour, going = t && this.soonStill(b);
    if (going) t += ` The Stillness will be there ${going <= 1 ? 'tomorrow' : `in ${going} days`}.`;
    if (!t || !b.hours || b.timed) return t;
    if (h < b.hours[0] - 0.05) return `${t} From ${clock(b.hours[0])}.`;
    return lastDay(b) === this.G.day && b.hours[1] < 22.5 && b.hours[1] - h < 3 && h < b.hours[1] ? `${t} Before ${clock(b.hours[1])}.` : t;
  }
  /** The same in five or six words, for the screen (docs/LOOK.md): a beat's `short`. The full line is on the Today page. */
  shortOf(b) { return val(b.short, this.S, this) || this.goalOf(b); }
  /** 'from six' or 'before five', when that is what matters about it. */
  hoursOf(b) { const h = this.G.hour; if (!b.hours || b.timed) return ''; return h < b.hours[0] - 0.05 ? `from ${clock(b.hours[0])}` : lastDay(b) === this.G.day && b.hours[1] < 22.5 && b.hours[1] - h < 3 && h < b.hours[1] ? `before ${clock(b.hours[1])}` : ''; }
  /** Nothing to be done about it just now. (Hands for the winder, long before anybody else would think of it: when it suits her. loop/uses.js) */
  _idle(b) { const S = this.S, G = this.G; return !!b.idle?.(S, this) || (!!S.early?.[b.id] && G.day < b.day && (b.id === 'crew' || (b.id === 'turn' && !(G.quest.stage === 3 && S.pledged.length >= 6 && G.events.isRitualDay(G.day) && G.hour < 12.6)))); }
  /** Where a beat is played, if that is out of doors; null for the plaza's middle and for rooms. */
  _where(b) { const id = b.place || b.spot; if (!id || typeof id !== 'string' || !this.G.still) return null; const p = this.spot(id)?.pos; return p && p.x < 500 && this.G.day < 100 ? p : null; }
  /** Days until the Stillness has the place, if that is soon. */
  soonStill(b) { const p = this._where(b), S = this.G.still; if (!p || Math.hypot(p.x, p.z) < 16) return 0; const n = S.daysTo(p); return n > 0 && n <= 6 ? Math.ceil(n) : 0; }
  /** The rest of today, for anyone deciding whether to wait: [{ h, what }], soonest first. */
  upcoming() {
    const G = this.G, h = G.hour, day = G.day, out = [];
    const add = (t, what) => { if (t > h && !out.some((o) => Math.abs(o.h - t) < 0.3)) out.push({ h: t, what }); };
    for (const b of this.current()) if ((b.main || b.eve) && b.hours && h < b.hours[0] && !this._idle(b)) add(b.hours[0], b.soon || (b.who ? `${this.first(this.whoKey(b))} will be about` : 'what today is for'));
    if (G.events.isRitualDay(day)) add(11.9, 'the winding');
    if (day === LANTERN_DAY) add(20.4, 'the lanterns');
    if (day >= 100) add(19.2, 'the last evening');
    for (const m of G.stories.meetings()) add(m.h, m.what);
    if (G.action.lamprun.due(day)) add(18.7, 'the lamp round');
    return out.sort((a, b) => a.h - b.h);
  }

  _set(b, flags) {
    if (!flags) return; if (b.into) { Object.assign(b.into, flags); return; } // a strand keeps its own (strands/)
    const S = this.S;
    for (const [k, v] of Object.entries(flags)) { S[k] = v; S.at[k] = this.G.day; if (TURNED[k]?.[v]) this.G.loop?.turn?.(k, TURNED[k][v]); }
    S.log.push([b.id, flags]);
  }
  _effects(e) {
    if (!e) return;
    const G = this.G;
    for (const [k, n] of Object.entries(e.trust || {})) { const c = this.c(k); if (!c || c.stopped) continue; if (n > 0) G.bond(c, n * 2, 'scene'); else G.sour(c, -n); }
    if (e.all) for (const c of G.citizens) if (!c.stopped && c.trust) G.bond(c, e.all, 'scene');
    this.sideEffects(e);
    if (e.energy) G.player.energy = Math.max(0.05, G.player.energy + e.energy);
    if (e.hours) G.hour = Math.min(23, G.hour + e.hours);
  }
  /** How a caper on the roofs came out (move/high.js): kept like any other choice. */
  flag(id, flags) { this._set({ id }, flags); }
  finish(b, quiet) {
    if (this.S.done[b.id]) return;
    this.S.done[b.id] = this.G.day; this.G.loop?.finished(b.id);
    const d = val(b.done, this.S, this);
    if (d && !quiet) this.G.toast(d);
    if (b.gain) this.sideEffects({ stand: b.gain });
    this.t = 0;
  }
  _miss(b, quiet) {
    const S = this.S;
    S.missed[b.id] = this.G.day;
    if (b.miss) { const f = {}; for (const [k, v] of Object.entries(b.miss)) if (S[k] === undefined) f[k] = v; this._set(b, f); }
    if (b.missDo) this.sideDo(b.missDo);
    if (b.missToast && !quiet) (this.passed ||= { lines: [] }).lines.unshift(b.missToast);
  }

  /** The day number has changed, by however much and in whichever way. */
  newDay(day) {
    const S = this.S, quiet = day - S.upto > 14;
    if (day < S.upto) this._rewind(day);
    for (let d = Math.min(day, S.upto + 1); d <= day; d++) {
      for (const b of BEATS) if (!S.done[b.id] && !S.missed[b.id] && lastDay(b) < d) {
        const applies = !b.when || b.when(S, this);
        if (applies) this._miss(b, quiet); else S.missed[b.id] = d;
      }
      if (d >= 31 && !S.policy) S.policy = 'list';
      // Kesh, at a time of their own choosing
      if ((S.kesh === 'rest' && d > S.at.kesh) || (S.kesh === 'talk' && d >= 92)) this.stop('kesh', d);
      if (d === 60 && !S.side) this.markSomeone();
      if (d === 70) this._loss();
      for (const [k, w] of Object.entries(S.danger)) if (d > w.until) { const n = this.name(k); if (S.watched?.[k]) this.safe(k); else if (this.lose(k)) (this.passed ||= { lines: [] }).lines.push(`<b>${n} stopped.</b> You’d been told.`); }
    }
    S.upto = day;
    this.goalText = undefined;
  }

  /** Someone stops for good. */
  stop(key, day) {
    const c = this.c(key); if (!c || c.stopped) return false;
    c.stopped = true; c.busy = false;
    this.G.events.stopped.push({ id: c.dna.id, day });
    return true;
  }
  /* ------------------------------------------------------------ whose side (sides/, docs/OVERHAUL.md) */

  /** C.side() says whose side she is on; C.side('watch' | 'share' | 'mend' | null) puts her on it. */
  side(id) { const S = this.S; if (id !== undefined) { S.side = id; S.at.side = this.G.day; } return S.side; }
  /** How a side thinks of her, -5..5. */
  stand(id, n = 0) { const T = this.S.standing; if (n) T[id] = Math.max(-5, Math.min(5, T[id] + n)); return T[id]; }
  /** Someone could be lost, and the player is told so in plain words, with days to do something about it. */
  warn(key, text, until) { if (this.c(key)?.stopped) return; this.S.danger[key] = { text, until, day: this.G.day }; this.G.toast(`<b>${this.first(key)} is in danger.</b> ${text}`, { danger: key }); }
  safe(key) { delete this.S.danger[key]; }
  /** Someone is lost for this life. `why` is what people say of it. */
  lose(key, why = '') { if (!this.stop(key, this.G.day)) return false; const S = this.S; S.losses.push({ key, why, day: this.G.day, warned: S.danger[key]?.day ?? null }); delete S.danger[key]; return true; }

  /** The seventieth morning: whoever the city was least careful of. */
  _loss() {
    const S = this.S, open = this.G.projects.menderOpen;
    if (S.lost !== undefined) return;
    S.menderShut = !open;
    const k = Object.keys(S.danger).find((q) => S.danger[q].until < 70 && !S.watched?.[q] && this.c(q) && !this.c(q).stopped); // nobody goes who wasn’t warned of
    S.lost = k || null;
    if (k) this.lose(k);
  }
  /** Who that would be, some days before it: the one the courier knows least among those nobody is looking after. (The Stillness has its own story with Bastien: still/people.js.) */
  leastSafe() {
    const S = this.S, open = this.G.projects.menderOpen;
    if (open && (S.policy === 'need' || S.line === 'given' || (S.policy === 'shares' && S.line === 'told'))) return null;
    return LOSABLE.filter((k) => k !== 'bastien' && this.c(k) && !this.c(k).stopped && !S.watched?.[k] && !(S.policy === 'list' && LISTED.includes(k))).sort((a, b) => this.trust(a) - this.trust(b))[0] || null;
  }

  _rewind(day) {
    const S = this.S, keep = (id) => (BEATS.find((b) => b.id === id)?.day || 0) < day;
    const N = fresh();
    for (const [id, f] of S.log) if (keep(id)) { Object.assign(N, f); N.log.push([id, f]); for (const k in f) N.at[k] = S.at[k]; }
    for (const id in S.done) if (keep(id)) N.done[id] = S.done[id];
    for (const id in S.missed) if (keep(id) && S.missed[id] <= day) N.missed[id] = S.missed[id];
    if (day > 14) for (const k of ['corra', 'fell', 'fellHelped']) N[k] = S[k];
    N.heard = S.heard; N.pledged = day > 56 ? S.pledged : []; N.last = day > 88 ? S.last : {}; N.upto = day; N.helped = S.helped; N.carried = S.carried;
    const E = this.G.events;
    for (const e of E.stopped) if (e.day >= day) this.G.citizens.find((c) => c.dna.id === e.id).stopped = false;
    E.stopped = E.stopped.filter((e) => e.day < day);
    if (S.lost && !this.c(S.lost).stopped) delete N.lost; else if (S.lost !== undefined && day > 70) { N.lost = S.lost; N.given = S.given; }
    for (const k of ['side', 'double', 'policy', 'lost']) if (N[k] === undefined) N[k] = k === 'side' ? null : undefined;
    this.away = null; if (day > 6) { N.standing = S.standing; N.promised = S.promised; N.losses = S.losses.filter((l) => l.day < day); N.said = S.said; N.uncanny = S.uncanny; } if (N.lost === undefined) delete N.lost; if (N.policy === undefined) delete N.policy;
    this.S = N;
  }

  /* ------------------------------------------------------------ staging */

  /** Where the script wants someone at this hour, as an activity, or null. */
  override(c, hour) {
    const S = this.S, day = this.G.day, k = this.key(c);
    if (!k) return null;
    if (S.gather === day && hour < S.gatherTo && k !== 'kesh') return 'ritual';
    for (const b of this._staged()) {
      if (b.hours && (hour < b.hours[0] || hour >= b.hours[1])) continue;
      if (this.whoKey(b) === k) return `spot:${val(b.spot, S, this)}`;
      const at = b.stage?.[k] || (b.cast && b.cast[k]);
      if (at) return `spot:${at}`;
      if (b.crowd && !c.stopped) return `spot:${b.crowd}:${6 + KEYS.indexOf(k)}`;
    }
    const stand = !this.G.events.isRitualDay(day) || hour > 13 ? this.sideStand(k, hour) : null; if (stand) return `spot:${stand}`;
    return null;
  }
  curfew(c, hour) { return this.S.order === 'post' && this.S.at.order < this.G.day && hour >= 18.2 && !!c.home && !c.low && !['nightwatch', 'soldier'].includes(c.scheduleName); }
  /** The last night is spent at home, and not round the Heartwell. */
  get nightIn() { return this.G.day >= 100 && ['home', 'round', 'knock'].includes(nightOf(this.S)); }
  /** A last evening that is a walk, and needs somewhere to walk (evenings.js). */
  get doorsteps() { return this.G.day >= 100 && !!nightOf(this.S); }
  /** Where the last evening has somebody, if it isn't in the ring with the rest (events.js). */
  lastNight(c, hour) {
    if (this.nightIn) return 'home'; if (!nightOf(this.S) || hour < 19) return null; const k = this.key(c);
    for (const b of this._staged()) if (b.spot && this.whoKey(b) === k) return `spot:${val(b.spot, this.S, this)}`; return null;
  }
  /** Open beats that put people somewhere. Asked for every citizen every frame, so looked up once a frame. */
  _staged() {
    if (this._frame !== this.G.frame || this._sday !== this.G.day) { this._frame = this.G.frame; this._sday = this.G.day; this._list = BEATS.filter((b) => b.spot || b.stage || b.cast ? this.open(b) : false); }
    return this._list;
  }
  /** Is this person wanted today? Then they won't run down by chance. */
  needs(c) { const k = this.key(c); return BEATS.some((b) => (this.open(b) || (b.day === this.G.day && !this.S.done[b.id])) && (this.whoKey(b) === k || b.cast?.[k] || b.stage?.[k])); }
  protects(c) { return NEEDED.includes(this.key(c)); }

  /** A standing place for a scene: 'records:2' is the third place outside the Hall of Records. */
  spot(id) {
    const indoors = this.G.rooms?.spot(id); if (indoors) return indoors; // 'slack:n' in the tavern, 'ward:n' at the Mender's (rooms/)
    const over = this.G.low?.spot(id); if (over) return over; // 'canal', 'windlass', 'footing:n', 'quay:n', 'chapel:n' (quarter/low.js)
    if (id.startsWith('strand~')) return this.G.strands.spot(id); // where somebody has taken to being (strands/)
    if (id.startsWith('rule~')) return this.G.rule.spot(id.slice(5)) || this.spot('benches:4'); // what a power has put up (rule/)
    if (this.slots.has(id)) return this.slots.get(id);
    const [name, n = 0] = id.split(':'), W = this.G.world, V = (x, z) => new THREE.Vector3(x, 0, z);
    const door = { records: 'Hall of Records', mender: 'The Mender', watch: 'Watch House', tavern: 'The Slack Spring', copperleaf: 'Copperleaf', workshop: 'Gearwright Hall', home: 'Rookery Row' }[name];
    let at, to;
    if (door) { at = W.buildings.find((b) => b.name === door).door.outside.clone(); to = at.clone().normalize().multiplyScalar(-1); at.addScaledVector(to, 1.1); }
    else {
      at = { gauge: V(1.7, 5.1), stools: V(-4.6, 4.2), north: V(2.4, -5.4), post: this.c('rosamund') ? W.stations.find((s) => s.group === 'post').pos.clone() : V(0, -9), board: W.noticeBoard.pos.clone(), crates: W.stations.find((s) => s.group === 'crate').pos.clone(), benches: W.stations.filter((s) => s.group === 'bench')[0].approach.clone(), heart: V(0, 4.4), crank: V(4.05, 0.75), winder: W.winder.stand.clone() }[name] || V(0, 6);
      to = at.clone().normalize().multiplyScalar(at.length() < 8 ? 1 : -1);
      if (['board', 'crates', 'post'].includes(name)) at.addScaledVector(to, 1);
    }
    const i = +n, side = V(to.z, -to.x), pos = at.clone();
    if (i >= 6) pos.addScaledVector(to, 1.9 + Math.floor(i / 6) * 0.95).addScaledVector(side, ((i % 6) - 2.5) * 0.95 + (Math.floor(i / 6) % 2) * 0.4); // a crowd, in rows, facing whoever is there
    else if (i) pos.addScaledVector(side, (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.95).addScaledVector(to, Math.ceil(i / 2) * 0.35);
    W.resolve(pos, 0.4);
    const look = (i >= 6 ? at.clone() : at.clone().addScaledVector(to, 2.4)).sub(pos);
    const s = { pos, yaw: Math.atan2(look.x, look.z), occupant: null };
    this.slots.set(id, s);
    return s;
  }

  /* ------------------------------------------------------------ scenes */

  /** Dialogue options for someone, most important first. */
  options(c, ui) {
    const out = [], S = this.S, G = this.G, k = this.key(c);
    if (!k) return out;
    for (const b of this.current()) if (b.who && b.scene && this.whoKey(b) === k && (!b.hours || (G.hour >= b.hours[0] - 0.5 && G.hour < b.hours[1] + 0.5))) out.push([val(b.label, S, this), () => this.play(b, c)]);
    // what someone who has stopped left behind
    for (const L of new Set([S.lost, ...S.losses.map((l) => l.key)])) if (L && (L !== S.lost || S.done.box || S.missed.box) && this.effectsLeft(L).includes(k)) { const [thing, line] = EFFECTS[L][k]; out.push([`${this.first(L)} left you ${thing}`, () => { S.given.push(`${L}:${k}`); G.bond(c, 3, 'scene'); ui.say(c, line); ui.refresh(); }]); }
    // the last post
    for (const f of this.lastHeld()) if (CAST[f].last.to === k) out.push([`Last post, from ${this.first(f)}`, () => { S.last[f] = 'sent'; G.bond(c, 1.5, 'letter'); G.sound.click(); ui.say(c, CAST[f].last.reply); ui.refresh(); }]);
    if (G.day >= 88 && !S.last[k] && c.trust >= 2) out.push(['Last post. Anything to send?', () => {
      S.last[k] = 'held'; G.sound.click();
      ui.say(c, CAST[k].last.ask + (this.lastTo(k).stopped ? ' I know. I know they won’t. Take it anyway.' : ''));
      ui.refresh();
    }]);
    // hands for the winder
    if ((G.day >= 56 || S.early?.crew) && G.quest.stage < 4 && (S.done.clutch || S.missed.clutch) && !S.pledged.includes(k) && S.asked?.[k] !== G.day) out.push(['Will you take hold of the hand-winder with us?', () => {
      const yes = c.trust >= (S.truth === 'hushed' ? NEEDS_TRUST.list : NEEDS_TRUST.open);
      if (yes) { S.pledged.push(k); G.toast(S.pledged.length === 1 ? 'One person has said yes.' : `${S.pledged.length} people have said yes.`); } else (S.asked ||= {})[k] = G.day;
      ui.say(c, CAST[k].pledge[yes ? 0 : 1]); ui.refresh();
    }]);
    out.push(...this.sideOptions(c, ui));
    return out;
  }

  interactables(offer, score) {
    const G = this.G, S = this.S;
    for (const b of this.current()) if (b.place && b.scene && (!b.hours || (G.hour >= b.hours[0] && G.hour < b.hours[1]))) offer(score(this.spot(b.place).pos, 2) + 0.45, { label: b.label, act: () => this.play(b, null) });
    if (G.day >= 88) for (const f of this.lastHeld()) {
      const to = this.lastTo(f); if (!to.stopped) continue;
      const r = G.courier.restingPlace(to);
      offer(score(r.pos, 1.8) + 0.4, { label: `Leave ${this.first(f)}’s letter ${r.where}`, act: () => { S.last[f] = 'sent'; G.sound.click(); G.toast('You leave it where they’d have found it. It was addressed. It’s been delivered.'); } });
    }
  }

  play(b, c) {
    if (!c) { this.G.dialog = { panel: true }; this.G.player.state = 'chat'; }
    this.run = { b, c, queue: [...b.scene], held: false, d: this.G.dialog, known: !!this.G.loop?.seen(b.id) };
    this._step();
  }
  _expand(n) { while (typeof n === 'function') n = this.run?.b.T ? n(this.run.b.T) : n(this.S, this); return n; }
  _step() {
    const R = this.run, G = this.G; if (!R) return;
    let n;
    for (;;) {
      if (!R.queue.length) return this._endScene();
      n = this._expand(R.queue.shift());
      if (!n) continue;
      if (isList(n)) { R.queue.unshift(...n); continue; }
      if (isAct(n)) { if (this._act(R.b, n)) return; continue; }
      if (Array.isArray(n) && !n[0]) n = [R.b.who ? this.whoKey(R.b) : '-', ...n.slice(1)];
      if (Array.isArray(n) && n[0] !== '-' && (!this.c(n[0]) || this.c(n[0]).stopped)) continue;
      if (R.skip && !n.choose) { R.lastNode = n; continue; } // she remembers this
      break;
    }
    if (n.choose) {
      const L = this.G.loop, at = (R.asked = (R.asked || 0) + 1) * 10; R.skip = false;
      const opts = n.choose.map(([label, reply, flags, eff], i) => [`${val(label, this.S, this)}${L?.said(R.b.id, at + i) ? ' <small>· last time</small>' : ''}`, () => {
        L?.answered(R.b.id, at + i);
        this._set(R.b, flags); this._effects(eff);
        R.held = true; // chosen: closing the panel now still finishes the scene
        R.queue.unshift(...(reply || []));
        this._step();
      }]);
      this._show(R, R.lastNode, opts);
      return;
    }
    const nx = R.queue.length ? this._peek(R) : null;
    R.lastNode = n;
    // a question straight after a line is asked on the same page
    if (nx?.choose) { R.queue.shift(); R.queue.unshift(nx); this._step(); return; }
    const last = !R.queue.some((q) => !(isAct(q) && !leaves(q)));
    if (last && R.c && !R.b.T && n[0] === this.key(R.c)) { this._show(R, n, []); this._flush(R); return this._endScene(true); }
    this._show(R, n, [...(R.known && !R.held && !last ? [[REMEMBER, () => { R.skip = true; this._step(); }]] : []), [n[2] || (last ? 'Leave' : 'Go on'), () => this._step()]]);
  }
  _peek(R) {
    const q = R.queue[0]; if (q === null || q === undefined) { if (!R.queue.length) return undefined; R.queue.shift(); return this._peek(R); }
    if (isAct(q) && !leaves(q) && !q.do && R.queue[1]?.choose) { R.queue.shift(); this._act(R.b, q); return this._peek(R); } // (what a line sets going needn't have a page to itself before the question)
    if (typeof q !== 'function') return q; const n = this._expand(q); if (isList(n)) { R.queue.splice(0, 1, ...n); return this._peek(R); } R.queue[0] = n; return n ? n : this._peek(R);
  }
  _show(R, n, opts) {
    const G = this.G, note = !n || n[0] === '-', c = note ? null : this.c(n[0]), other = c && c !== R.c;
    G.sceneShow({ voice: c, title: c ? c.name : R.b.title || (R.c ? R.c.name : ''), sub: other ? '' : R.c ? null : '', text: n ? n[1] : '', note, opts });
  }
  /** set / do nodes. True if the scene can't simply go on (the screen has been taken over). */
  _act(b, n) {
    const G = this.G;
    if (n.set) this._set(b, n.set);
    if (n.trust || n.all || (n.energy && !leaves(n))) this._effects(n);
    if (this.sideAct(b, n)) return true;
    if (n.do === 'startMender' && G.projects.mender.stage === 0) { G.projects.mender.stage = 1; }
    if (n.do === 'startWinder' && G.quest.stage === 0) { G.quest.stage = 1; }
    if (n.do === 'give' && G.dialog?.c) { G.dialog.giving = { t: 0 }; G.player.body.play('exchange', { fade: 0.25 }); G.rumble(0.15, 0.35, 160); }
    if (n.do === 'gauge') G.guide.note('gauge');
    if (n.do === 'race') { const c = this.run.c; this._endScene(); G.closeDialog(); G.errands.dare(c, n.to); return true; }
    if (n.do === 'high') { this._endScene(); G.closeDialog(); G.high.begin(n.id, b.id); return true; }
    if (n.do === 'go') { this._endScene(); G.closeDialog(); return true; } // off she runs
    if (n.do === 'needle') { this._endScene(); G.closeDialog(); this._needle(); return true; }
    if (n.do === 'bridge') { this._endScene(); G.closeDialog(); G.low.lowerBridge(); return true; }
    if (n.do === 'midnight') { this._endScene(); G.closeDialog(); G.fadeOut(() => { G.hour = 23.97; G.player.state = 'free'; }); return true; }
    return false;
  }
  _flush(R) { for (const q of R.queue.splice(0)) { const n = typeof q === 'function' ? null : q; if (isAct(n) && !leaves(n)) this._act(R.b, n); } }
  /** A scene takes up some of the day, however fast it is read: an hour, or near enough, never past anything today is waiting for. */
  _spend(b, hours = 1) {
    const G = this.G, h = G.hour; if (h < 6 || h > 21 || G.day >= 100 || !b.who || G.high?.run) return; let to = h + hours;
    for (const u of this.upcoming()) to = Math.min(to, Math.max(h, u.h - 0.1));
    for (const o of this.current()) if (o !== b && o.main && o.hours && h < o.hours[1] && lastDay(o) === G.day) to = Math.min(to, Math.max(h, o.hours[1] - 1.5));
    G.hour = to;
  }
  _endScene(stay) {
    const R = this.run; if (!R) return;
    this.run = null; this._spend(R.b);
    this.finish(R.b);
    this.G.save();
    if (R.after) this.G.later(50, R.after);
    if (stay) { this.G.dialog.text = R.lastNode[1]; this.G.refreshChat(); }
    else if (this.G.dialog === R.d) this.G.closeDialog();
  }
  /** The panel was closed: a scene past its choice counts as finished, one before it can be begun again. */
  closed() {
    const R = this.run; if (!R) return; this.run = null;
    // a choice still to be made, or something she has set out to do: closing the page doesn’t get her out of it
    const kept = R.held && this._owing(R); if (kept) { this.away = { b: R.b, day: this.G.day }; this._return({ b: R.b, c: R.c, after: R.after, queue: kept }, []); return; }
    if (R.held) { this._flush(R); this.finish(R.b); this.G.save(); if (R.after) this.G.later(50, R.after); }
  }
  _owing(R) {
    const q = []; for (const n of R.queue) { let e = typeof n === 'function' ? this._expand(n) : n; if (!e) continue; if (isList(e)) q.push(...e); else q.push(e); }
    R.queue = q; const i = q.findIndex((n) => typeof n === 'function' || n?.choose || leaves(n)); if (i < 0) return null;
    for (const n of q.slice(0, i)) if (isAct(n)) this._act(R.b, n);
    return [...(q[i].choose ? [q[i - 1] && Array.isArray(q[i - 1]) ? q[i - 1] : ['-', 'They’re still waiting for you to say.']] : []), ...q.slice(i)];
  }

  /** 07:18 on the first day. */
  _needle() {
    const G = this.G, S = this.S;
    G.player.state = 'collapsed'; G.player.body.play('idle', { fade: 0.2 });
    G.rumble(0.8, 0.5, 900); G.sound.bell(1); G.world.flare = 2.4;
    G.later(900, () => G.fadeOut(() => {
      G.hour = Math.max(G.hour, 7.3) + 0.1;
      S.gather = G.day; S.gatherTo = G.hour + 1.1;
      for (const c of G.citizens) { c.busy = false; c.placeForHour(G.hour); }
      const k = this.spot('gauge').pos, P = G.player;
      P.body.pos.set(k.x + 1.1, 0, k.z + 0.7); P.body.yaw = Math.atan2(-P.pos.x, -P.pos.z); G.cam.yaw = P.body.yaw + Math.PI; G.cam.cur = null;
      P.state = 'free';
      this._card([NEEDLE[0], NEEDLE[1], `${NEEDLE[2]}<br><br>And then somebody points. Out past the last roofs, the hills have gone grey. It isn’t mist. Nothing on them is moving.`, NEEDLE[3]]);
    }));
  }
  _card([title, sub, html, btn], then) { this.G.panel(title, sub, html, [[btn || 'Get up', () => { this.G.closeDialog(); then?.(); }]]); }

  /* ------------------------------------------------------------ pressure */

  /** The share of a winding a citizen may draw in a day at the stools; 0 for no limit. */
  ration(R) {
    const S = this.S, day = this.G.day;
    if (day < 22) return 0;
    let r = 0.2 + 0.4 * R;
    if (S.low === 'book') r *= 0.93; if (S.low === 'asking') r += 0.03; // sixty-one more to share with, or sixty-one who know how
    if (S.policy === 'list') r *= S.place === 'given' ? 0.6 : 1.25;
    if (S.policy === 'need') r *= 0.85;
    if (S.line === 'told' || S.line === 'given') r += 0.05;
    if (S.night === 'broken') r *= 0.7;
    if (S.standing.watch <= -3) r *= 0.6; else if (S.side === 'watch') r *= 1.25; // the Watch keeps the stools, whoever has the say of them
    return r;
  }
  /** How many run down today, and who is likeliest. */
  falls(n) { const S = this.S; if (this.G.day < 30) return n; return Math.max(0, Math.min(4, n + (['kept', 'lost'].includes(S.line) ? 1 : 0) - (S.policy === 'need' ? 1 : 0) - (S.low === 'asking' ? 1 : 0))); }
  weight(c) { const S = this.S; if (c.low) return S.engine === 'low' ? -9 : S.low === 'apart' ? 1 : -1; return S.policy === 'list' ? (LISTED.includes(this.key(c)) ? 0 : 3) : S.policy === 'shares' && c.arch === 'elder' ? 3 : 0; }

  /* ------------------------------------------------------------ the days between */

  /**
   * At her own door. While today's work waits, the door says so. After that the courier can stay in
   * until the next thing with an hour to it, sleep, or let the days go by; nobody has to stand about.
   */
  rest(carried) {
    if (!carried && this.knock()) return;
    const G = this.G, S = this.S, day = G.day, h = G.hour, next = nextDayAfter(day), early = h > 5 && h < 17.5;
    // in the small hours of a day that hasn't begun: it's still to come, and nothing of it is over
    if (h < 5 && CAMPAIGN_DAYS.includes(day) && !passBy.has(day)) { const L = G.rooms.letter(true); G.ui.night.show({ title: 'Good night', aside: `Gone ${h < 1 ? 'midnight' : clock(Math.floor(h))}. The kettle, the chair, the other chair.`, html: L ? `<p class="letter"><small>${L[0].startsWith('no') || L[0] === 'the crates' ? 'On the doorstep' : `Under the door, from ${L[0]}`}</small>${L[1]}</p>` : '', opts: [['Sleep until morning', () => { G.closeDialog(); G.sleep(false); }], ['Not yet', () => G.closeDialog()]] }); return; }
    const main = this.current().filter((b) => b.main && !this._idle(b)), left = main.filter((b) => lastDay(b) === day), later = main.filter((b) => lastDay(b) > day);
    const now = main.filter((b) => (b.day === day || lastDay(b) === day) && (day <= 4 || lastDay(b) < next) && (!b.hours || (h >= b.hours[0] - 0.05 && h < b.hours[1])));
    if (early && h < 15 && now.length && G.player.energy > 0.2) { G.toast(`Not yet. ${this.goalOf(now[0])}`); return; }
    const soon = this.upcoming().filter((u) => u.h - h > 0.2), held = day >= 100 || (early && left.some((b) => b.hours && h < b.hours[0]));
    const L = held ? null : G.rooms.letter(true); // once; after that it's on her wall
    const lines = [];
    if (L) lines.push(`<p class="letter"><small>${L[0].startsWith('no') || L[0] === 'the crates' ? 'On the doorstep' : `Under the door, from ${L[0]}`}</small>${L[1]}</p>`);
    const post = G.courier.table().filter((j) => j.due <= day);
    if (post.length && early) lines.push(`<p>On the table still: ${post.map((j) => `${j.item}${j.anon ? '' : ` for ${this.first(G.courier.byId(j.to))}`}`).join(', ')}.</p>`);
    for (const d of [...this.dangers(), ...(G.still?.people.risks(next) || [])]) lines.push(`<p class="care">${d}</p>`);
    if (left.length) lines.push(`<p><b>It won’t keep.</b> ${left.map((b) => this.shortOf(b)).join('. ')}.</p>`);
    // what would lapse if the days went by, said plainly before the choice
    const lapse = later.filter((b) => lastDay(b) < next);
    if (!held && lapse.length && next > day + 1) lines.push(`<p><b>If you let the days go by, you’ll miss this.</b> ${lapse.map((b) => this.shortOf(b)).join('. ')}.</p>`);
    const missed = !held && next > day + 1 ? G.strands.between(day, next) : []; if (missed.length) lines.push(`<p>And ${missed.slice(0, 2).join('; ')}. Only if you like.</p>`);
    const opts = [];
    const stay = (u) => [`Stay in until ${clock(u.h)}: ${u.what}`, () => { G.closeDialog(); G.fadeOut(() => { G.wait.skip(u.h); if (G.player.state !== 'seated') G.player.state = 'free'; G.save(); }); }];
    if (soon.length && (held || early)) opts.push(...soon.slice(0, 2).map(stay));
    if (!held) {
      if (next > day + 1) opts.push([`Let the days go by, until day ${next}: ${DAYS[next].next}`, () => this._chooseStance(next)]);
      opts.push([next > day + 1 ? `Get up tomorrow all the same: an ordinary day` : early ? 'Sleep the day away' : 'Sleep until morning', () => { G.closeDialog(); G.sleep(false); }]);
    }
    opts.push([early ? 'Go out again' : 'Not yet', () => G.closeDialog()]);
    G.ui.night.show({ title: early ? 'Lie down?' : 'Good night', aside: early ? `Day ${words(day)}, ${clock(h)}, and it’s light out.` : `The evening of day ${words(day)}. The kettle, the chair, the other chair.`, html: lines.join(''), opts });
  }
  _chooseStance(to) {
    const G = this.G, n = to - G.day - 1, list = STANCES.filter((s) => G.day >= (s.from || 0));
    const go = (s) => { G.closeDialog(); G.fadeOut(() => { this.pass(to, s.id); G.wake(to); }); };
    if (list.length < 2) return go(list[0]); const said = (this.S.stanced ||= {}); // (what each of them comes to is said three times; after that she knows)
    G.ui.night.show({ title: n === 1 ? 'The day between' : `${words(n)[0].toUpperCase()}${words(n).slice(1)} days`, aside: `Until day ${words(to)}. How will you spend ${n === 1 ? 'it' : 'them'}?`, opts: [...list.map((s) => [s.label, () => go(s), (said[s.id] = (said[s.id] || 0) + 1) <= 3 ? s.text : undefined]), ['Think again', () => { G.closeDialog(); this.rest(); }]] });
  }

  /** Live the days up to (not including) `to`. */
  pass(to, stance) {
    const G = this.G, S = this.S, from = G.day, lines = [];
    let n = 0, runs = 0, fell = 0;
    const lost = [], known = () => G.citizens.filter((c) => !c.stopped && c.trust);
    for (let d = from + 1; d < to; d++) {
      G.day = d; G.hour = 12;
      this.newDay(d); G.still?.sync();
      const R = G.reserveNow(), r = makeRng(d * 4241 + 7);
      if (G.quest.newDay(d)) lines.push('Brann finished the hand-winder. It’s on the north side of the Heartwell, under a sheet that fools nobody.');
      if (stance === 'carry') {
        runs += 1 + (S.tamsin === 'hired' ? d % 2 : 0);
        const c = d % 2 && known().filter((x) => x.trust < 4).sort((a, b) => a.trust - b.trust)[Math.floor(r.next() * 3)];
        if (c) G.bond(c, 1.5, 'post', true);
      }
      const falls = G.events.fallen(d, R);
      for (const c of falls) {
        fell++;
        if (stance === 'mend') { n++; G.bond(c, 2.5, 'wound', true); continue; }
        if (!G.projects.menderOpen && G.events.wontWake(c, d, R) && this.stop(this.key(c), d)) lost.push(this.name(this.key(c)));
      }
    }
    G.courier.pass(stance);
    if (stance === 'carry') { n = runs; S.carried = (S.carried || 0) + runs; }
    if (stance === 'mend') S.helped = (S.helped || 0) + n;
    if (stance === 'lamps') {
      const R = Math.max(0, 1 - (to - G.quest.bonus) / 100);
      for (const l of [...G.world.lamps].filter((l) => l.death > R).sort((a, b) => a.death - b.death).slice(0, Math.min(6, to - from))) { l.death = Math.max(0, R - 0.1); n++; }
      const w = this.c('rosamund'); if (!w.stopped) G.bond(w, 2.5, 'lamps', true);
    }
    lines.unshift(STANCES.find((s) => s.id === stance).did(n));
    for (let d = Math.ceil((from + 1) / 10) * 10; d < to; d += 10) if (d > from && d < 30) lines.push(`The winding came round on the ${d}th. You stood where you always stand.`);
    if (stance !== 'mend' && fell) lines.push(G.projects.menderOpen ? `${plural(fell, 'person').replace('persons', 'people')} ran down, and Fen’s back room had all of them up by supper.` : `${plural(fell, 'person').replace('persons', 'people')} ran down. The Watch’s cart was out until late.`);
    for (const l of lost) lines.push(`<b>${l} stopped.</b> The Watch couldn’t wake them.`);
    G.hour = 6; G.day = to;
    this.passed = { from: from + 1, to: to - 1, lines: [...(this.passed?.lines || []), ...lines] };
  }

  /** The morning page: what happened, and what today is. Shown once, as soon as the courier is up. */
  _dawn() {
    const G = this.G, S = this.S, day = G.day, D = DAYS[day], pass = this.passed, ch = this.chapter;
    S.dawned = day; this.passed = null;
    const unheard = NEWS.filter(([d, who, , yes, no]) => d > S.news && d < day && this.c(who) && !this.c(who).stopped && (yes || no)).filter(([, , cond, , no]) => this.holds(cond) || no);
    S.news = Math.max(S.news, day - 1);
    const told = unheard.filter(([, who]) => this.c(who).trust || day > 20).slice(-2).map(([, , cond, yes, no]) => (this.holds(cond) ? yes : no));
    if (day === 1 && !S.done.parcel) { this._card(G.loop?.again ? G.loop.card() : COLD_OPEN); return; }
    told.push(...(G.still?.news(pass?.from || day, day) || []));
    told.push(...(G.strands?.news() || []));
    if (day === 100) { this._lastParcel(told.slice(-2)); return; }
    if (!D && !pass) { if (told.length) G.toast(told[told.length - 1]); return; }
    const span = pass?.from ? (pass.from === pass.to ? `Day ${pass.from}` : `Days ${pass.from} to ${pass.to}`) : '';
    const html = [...(pass || told.length ? [`<p>${span ? `<small>${span}</small><br>` : ''}${[...(pass?.lines || []), ...told].join('<br>')}</p>`] : []), ...(D?.dawn ? [`<p>${val(D.dawn, S, this)}</p>`] : []), ...(day >= 6 && G.courier.told.packed === day ? ['<p>The bag’s by the door. You’ve taken to packing it before you’re properly awake: whatever’s due, nearest first. The odd things you leave on the table, to look at.</p>'] : [])].join('');
    if (html) this._card([`Day ${day}`, `${ROMAN[ch.n]}. ${ch.name}`, html, 'Get up']);
  }
  /** The hundredth morning: a parcel for the courier. */
  _lastParcel(told = []) {
    const n = this.friends(3), who = this.closest(3).map((k) => this.first(k));
    this._card(['VI. Last Post', 'The hundredth day', (told.length ? `<p>${told.join('<br>')}</p>` : '') + (n >= 5
      ? `There’s a parcel on your step. It’s the size of a loaf. The label is addressed to you, in ${n} different hands; ${who[0]} has done the I and the L, and by the look of it ${who[1]} and ${who[2]} fought over the V.<br><br>Inside there’s one ha’penny, drilled, on a loop of red thread.<br><br><b>POSTAGE PAID.</b>`
      : 'There’s a parcel on your step. It’s small, and it’s addressed to you, and there’s no name on the back. Inside is a ha’penny.<br><br>On the paper, in old brown ink, in your postmaster’s writing: “For the next one that’s short. Don’t hold it. — Anselm.” The date stamp is from the week he stopped.<br><br>So it was late, too.'), 'Put it in your pocket']);
  }

  /* ------------------------------------------------------------ every frame */

  update(dt, ctx) {
    const G = this.G, S = this.S;
    if (S.upto !== G.day) { this.newDay(G.day); G.still?.sync(); }
    // Corra, on the fourteenth
    if (G.day === 14 && !S.fell && !S.corra) {
      const c = this.c('corra'), near = c.pos.distanceTo(G.player.pos) < 17 && G.player.state === 'free' && !G.dialog;
      if (c.awake && !c.chatWith && !c.busy && ['social', 'idle', 'walk', 'turn', 'station'].includes(c.state) && ctx.hour > 6.3 && (near || ctx.hour > 13)) { S.fell = 14; S.fellHelped = G.events.helped; c.runDown(); }
    }
    this._smallHours(ctx);
    this.t -= dt;
    if (this.t > 0 && G.frame % 20) return;
    this.t = 0.4;
    for (const b of BEATS) {
      if (!this.open(b)) continue;
      if (b.skip?.(S, this)) { this.finish(b, true); continue; }
      if (b.test?.(S, this)) { this.finish(b); continue; }
      if (b.over && ctx.hour > b.over) this._miss(b, true);
      else if (!b.who || !this.run) { const p = this._where(b); if (p && G.still.at(p) > 0.5) { this._miss(b, true); if (b.main) G.toast('The Stillness has got there first. That one will have to go unsaid.'); } }
    }
    if (S.dawned !== G.day && ctx.hour >= 5.9 && !G.dialog && !G.fadeTo && !G.ui.notices.holding && !G.ended && G.player.state === 'free') { if (this.muted) S.dawned = G.day; else this._dawn(); }
    if (this.nightIn && ctx.hour >= 19) for (const c of G.citizens) if (!c.stopped && c.awake && !c.chatWith && (!c.home || c.state === 'rundown') && !G.action.rescue.holds(c)) { c._release(); G.events._indoors(c); } // somebody has taken them in
    this.fetch(ctx);
    this._objective();
  }

  /** Up past midnight, with nothing to stay up for: her feet take her home, and she's asked how the days between will go. */
  _smallHours(ctx) {
    const G = this.G, S = this.S, h = ctx.hour, day = G.day; if (h > 4.5 || S.late === day || (CAMPAIGN_DAYS.includes(day) && !passBy.has(day)) || nextDayAfter(day) <= day + 1) return;
    if (G.player.state !== 'free' || G.dialog || G.fadeTo || G.action.busy || G.high?.run && !G.high.run.perch || G.errands.race || G.still?.inT || this.run || this.away || this.muted) return;
    S.late = day; G.fadeOut(() => { if (G.room?.id !== 'home') G.rooms.wake(); G.player.state = 'free'; G.toast('It’s gone midnight. Your feet took you home without asking.'); this._chooseStance(nextDayAfter(day)); });
  }

  /** What to do next, and where. */
  goal() {
    const G = this.G, S = this.S, h = G.hour, late = h >= 17.5 || h < 5;
    const all = this.current().filter((b) => b.goal && !this._idle(b) && !(late && b.day !== G.day && G.day < 100));
    const now = (b) => !b.hours || (h >= b.hours[0] - 0.05 && h < b.hours[1]);
    const today = (b) => (b.day === G.day ? 0 : 1);
    const list = [...all.filter((b) => b.main && now(b)), ...all.filter((b) => b.eve && now(b))].sort((a, b) => !!b.main - !!a.main || lastDay(a) - lastDay(b) || today(a) - today(b)); // what won’t keep comes first
    const wait = all.filter((x) => x.main && x.hours && h < x.hours[0]).sort((x, y) => x.hours[0] - y.hours[0])[0], bag = this._nextParcel();
    const b = list[0] || (bag && wait && wait.hours[0] - h > 0.6 ? null : wait);
    if (!b) {
      // what the day was for is done: bed is the way on, and everything else is said to be extra
      if (this.dayDone && G.day > 1 && G.day < 100 && !late && !wait) {
        const n = G.courier.carrying().length, t = G.courier.table().filter((j) => j.due <= G.day).length, extra = n ? `There ${n === 1 ? 'is one thing' : `are ${n} things`} in the bag, if you’d like the walk.` : t ? 'There’s post on the table, if you’d like the walk.' : 'Anything else is up to you.';
        return { text: `That’s what today was for. Go home to bed when you like. ${extra}`, short: 'Go home to bed', pos: G.rooms.home.bed.approach };
      }
      const to = bag && G.courier.byId(bag.to), gone = bag && !bag.anon && G.still?.at(G.courier.whereTo(bag)) > 0.5; // that door is in the Stillness
      if (bag && !gone && !(late && to.state === 'inside' && !to.home)) {
        const slot = G.courier.through(bag) && !to.stopped;
        return { text: slot ? (to.home ? `Post ${bag.item} for ${to.name} through the door at ${to.home.name}.` : `Put ${bag.item} for ${to.name} in ${to.low ? 'the bucket on the red boat, over the canal' : 'the tin by the crates'}.`) : `Take ${bag.item} to ${to.name}${to.stopped ? ', who has stopped' : to.state === 'inside' && to.home ? `, at ${to.home.name}` : ''}.`, short: `${slot ? 'Post' : 'Take'} ${brief(bag.item)} ${slot && to.home ? `for ${this.first(to)}` : `to ${this.first(to)}`}`, pos: slot ? G.courier.whereTo(bag) : this.whereabouts(to), who: slot ? null : to };
      }
      if (!late && G.courier.table().some((j) => j.due <= G.day && G.courier.fits(j))) return { text: 'There’s still post on your table, up at Rookery Row.', short: 'Fetch the post from your table', pos: G.rooms.home.deskAt };
      if (late) return { text: 'Go home to Rookery Row, and rest.', short: 'Go home, and rest', pos: G.rooms.home.bed.approach };
      // the long form once a day; after that she knows
      if (this._freeDay === G.day && this._freeSaid !== this.goalText) return { text: 'The day is yours.', pos: null };
      this._freeDay = G.day;
      return { text: this._freeSaid = this._offers() ? 'The day is yours. People with a token over their heads could use you; or go home when you’ve had enough.' : 'The day is yours. Sit on a bench to let the time pass, or go home when you’ve had enough.', short: 'The day is yours', pos: null };
    }
    const w = this.whoKey(b), c = w && this.c(w), extra = !b.main;
    const pos = b.pos ? b.pos(S, this) : c ? this.whereabouts(c) : b.place ? this.spot(b.place).pos : null;
    return { text: extra ? `If you like: ${this.goalOf(b)}` : this.goalOf(b), short: this.shortOf(b), when: this.hoursOf(b), pos: pos || null, who: c, beat: b.id };
  }
  /** The parcel to point at. */
  _nextParcel() {
    return this.G.courier.next(); // in the order she packed them
  }
  /** Is anyone about who wants something? Looked up now and then, and slow to change its mind. */
  _offers() {
    const G = this.G;
    if (G.frame - (this._offerAt ?? -999) > 240 || G.frame < this._offerAt) { this._offerAt = G.frame; this._offerN = G.courier.jobs.filter((j) => j.state === 'offered' && j.day === G.day).length + G.errands.list.filter((e) => e.state === 'offered').length + G.stories.sprites.size; }
    return this._offerN > 0;
  }
  _objective() {
    const G = this.G;
    if (G.ended || this.muted === 'all') return;
    const g = this.goal(), key = g.text;
    if (key !== this.goalText || (g.pos && (!this._gp || this._gp.distanceTo(g.pos) > 0.5)) || (!g.pos && this._gp)) {
      this.goalText = key; this._gp = g.pos ? g.pos.clone() : null;
      G.objective(g.text, g.who && g.who.awake ? g.who : this._gp, 'main', { short: g.short, when: g.when });
    }
  }
  journal() {
    const S = this.S;
    const now = this.goalText; // the page already leads with this one
    const about = [this.sideNote(), ...this.dangers()].filter(Boolean);
    return about.concat(this.current().filter((b) => b.goal && this.goalOf(b) !== now && (b.main || b.eve)).map((b) => `${this.goalOf(b)}${b.eve ? ' <small>(if you like)</small>' : ''}`));
  }
  carried() {
    const out = [], S = this.S;
    if (S.envelope === 'held' && !S.done.envelope2 && !S.missed.envelope2) out.push('<li><b>an envelope that weighs nothing</b> for Rosamund<small>from Lunet</small></li>');
    if (S.clutch && !S.done.confession && !S.missed.confession && this.G.day < 50) out.push('<li><b>a lump of iron</b> for Brann<small>forty-one years late</small></li>');
    if (S.kesh === 'unsent') out.push('<li><b>Kesh’s letter</b> for Fen<small>in pencil</small></li>');
    const n = this.lastHeld(); if (n.length) out.push(`<li><b>${plural(n.length, 'letter')}</b> for ${n.map((k) => this.lastTo(k).name.split(' ')[0]).join(', ')}<small>the last post</small></li>`);
    return out.join('');
  }
  heading() { const ch = this.chapter; return { title: `${ROMAN[ch.n]}. ${ch.name}`, goal: ch.goal, from: ch.from }; }
  ending() { return ending(this.S, this); }

  save() { return this.S; }
  load(s) { this.away = null; this.S = { ...fresh(), ...(s ? JSON.parse(JSON.stringify(s)) : {}) }; if (!s) this.S.dawned = this.G.day; this.run = null; this.passed = null; this.goalText = undefined; }
  reset() { this.away = null; this.S = fresh(); this.run = null; this.passed = null; this.goalText = undefined; }
}
Object.assign(Campaign.prototype, play);
export { BEATS, CHAPTERS };
