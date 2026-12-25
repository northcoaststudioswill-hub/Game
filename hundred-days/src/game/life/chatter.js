/**
 * Overheard. Now and then, when the courier is near enough to hear and not busy, two people who are standing together
 * say two or three lines to each other (lines.js), or somebody mutters over their work. Words appear by their heads,
 * in the interface's own type; the voices are the citizens' own. The same words don't come round again for a long time.
 */
import * as THREE from 'three';
import { ALONE, FALLEN, HAIL, STEADY, TALK } from './lines.js';

const v = new THREE.Vector3(), HEAR = 9.5, READ = (t) => 1.25 + t.length * 0.052;
const inHours = ([a, b], h) => (a <= b ? h >= a && h < b : h >= a || h < b);
const CSS = `.overheard{position:fixed;left:0;top:0;z-index:3;pointer-events:none;max-width:20rem;padding:.7rem 1.4rem;background:radial-gradient(closest-side,#0b141c8c,#0b141c57 48%,#0b141c00);font:500 1.6rem/1.2 var(--serif);color:#fff;text-align:center;text-shadow:0 1px 2px #000b,0 0 .8rem #0009,0 0 1.6rem #0008;opacity:0;transition:opacity .22s;will-change:transform;text-wrap:balance}.overheard.on{opacity:1}.overheard.own{font-weight:600;padding:1.1rem 2rem;background:radial-gradient(closest-side,#0b141cc4,#0b141c8a 52%,#0b141c00)}.overheard.low{font-style:italic}body.talking .overheard,body.sheeted .overheard,body.busy .overheard,body:not(.playing) .overheard{opacity:0}`;

if (typeof location !== 'undefined' && /debug/.test(location.search)) window.T_ALK = TALK;
export class Chatter {
  constructor(life) {
    this.life = life; this.G = life.G; this.talk = null; this.wait = 6; this.day = 0; this.solo = 0;
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    this.tags = [0, 1, 2].map(() => { const el = document.createElement('div'); el.className = 'overheard'; document.body.append(el); return { el, c: null, t: 0 }; });
  }
  newDay() { this.stop(); this.wait = 5; }
  stop() { this.talk = null; for (const t of this.tags) if (t.c) { t.c.saying = 0; t.c = null; t.t = 0; t.el.classList.remove('on'); } }

  /* ------------------------------------------------------------ choosing */

  /** Conditions of a line (lines.js). a, b: the people it would be between. */
  fits(w, a, b) {
    if (!w) return true; const G = this.G, C = G.campaign, W = G.weather, ch = C.chapter.n;
    if (w.ch && (ch < w.ch[0] || ch > w.ch[1])) return false; if (w.day && (G.day < w.day[0] || G.day > w.day[1])) return false; if (w.h && !inHours(w.h, G.hour)) return false;
    if (w.rain && !(W.raining && !W.snowing)) return false; if (w.snow && !(W.snow > 0.25)) return false; if (w.cold && !this.life.cold) return false; if (w.low && G.reserveNow() > 0.5) return false;
    if (w.doing && a.doing?.name !== w.doing && b?.doing?.name !== w.doing) return false; if (w.gone && !C.c(w.gone)?.stopped) return false; if (w.here && C.c(w.here)?.stopped) return false; return !w.holds || C.holds(w.holds);
  }
  /** 2: by name, 1: by trade, 0.35: anybody, 0: no. */
  is(who, c) { return who === '*' ? 0.35 : who[0] === '*' ? (c.arch === who.slice(1) ? 1 : 0) : this.life.key(c) === who ? 2.6 : 0; }
  _fresh(i, day) { const d = this.life.S.heard[i]; return d === undefined || day - d > 40 || day < d; }
  _choose(a, b) {
    const day = this.G.day; let best = null, bw = 0;
    TALK.forEach((e, i) => {
      if (!this._fresh('t' + i, day)) return; let k = this.is(e[0], a) * this.is(e[1], b), x = a, y = b; const r = this.is(e[0], b) * this.is(e[1], a); if (r > k) { k = r; x = b; y = a; } if (!k || !this.fits(e[2], x, y)) return;
      if (e[2]) k *= 1.6; k *= 0.4 + Math.random(); if (k > bw) { bw = k; const last = e[e.length - 1], o = typeof last === 'object' ? last : null; best = { id: 't' + i, lines: e.slice(3, o ? -1 : undefined), who: [x, y], laugh: !!o?.l, low: !!e[2]?.hush }; }
    });
    return best;
  }
  _alone(c, busy) {
    const day = this.G.day; let best = null, bw = 0;
    ALONE.forEach((e, i) => { const k0 = this.is(e[0], c); if (!k0 || (busy && !e[1]?.doing) || !this._fresh('a' + i, day) || !this.fits(e[1], c)) return; const k = k0 * (e[1] ? 1.5 : 1) * (0.4 + Math.random()); if (k > bw) { bw = k; best = { id: 'a' + i, lines: [e[2]], who: [c], loud: ['hawk', 'chase', 'crates', 'ladder'].includes(e[1]?.doing), low: !['hawk', 'aloud', 'chase', 'crates', 'ladder'].includes(e[1]?.doing) }; } });
    return best;
  }
  _can(c) { return c.awake && !c.stopped && !c.halted && !c.gather?.hushed && !c.chatWith && !(c.busy) && !['rundown', 'getup', 'door-in', 'door-out', 'enter', 'exit', 'bed', 'sitdown', 'standup'].includes(c.state); }

  /** Is this a moment when two people could be overheard? */
  get open() { const G = this.G; return G.started && !G.dialog && !G.fadeTo && !G.ended && !G.action.busy && !G.errands.race && !G.errands.quarrel && !(G.wait?.on) && !G.input.fastHeld && G.speed <= 1 && !G.campaign.run && ['free', 'seated'].includes(G.player.state); }
  _find() {
    const G = this.G, P = G.player.pos, near = G.citizens.filter((c) => this._can(c) && c.pos.distanceTo(P) < HEAR), pairs = [];
    for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
      const a = near[i], b = near[j], d = a.pos.distanceTo(b.pos); if (d > 2.7 || this.life.manner.feud(a, b)) continue;
      const still = (c) => ['social', 'seated', 'station', 'idle', 'hold', 'escort'].includes(c.state), together = (a.gather && a.gather === b.gather) || a.guest === b || b.guest === a || a.lead?.c === b || b.lead?.c === a || (still(a) && still(b) && d < 2.3);
      if (!together || (a.act?.kind === 'ritual' && G.day < 100)) continue; pairs.push([a, b]);
    }
    pairs.sort(() => Math.random() - 0.5);
    if (pairs.length && Math.random() < 0.28) { const t = G.still?.people.overheard(true); if (t && this._fresh(t[0], G.day)) { this.solo = 0; return { id: t[0], lines: t[1], who: pairs[0], low: true }; } }
    if (this.solo > 1 || !pairs.length || Math.random() < 0.7) for (const [a, b] of pairs) { const t = this._choose(a, b); if (t) { this.solo = 0; return t; } }
    { const st = this.G.still?.people, c = near[0], t = st && c && Math.random() < 0.2 ? st.overheard(false) : null; if (t && this._fresh(t[0], G.day)) return { id: t[0], lines: t[1], who: [c], low: true }; }
    const ones = near.filter((c) => c.pos.distanceTo(P) < 7.5).sort(() => Math.random() - 0.5); for (const c of ones) { const t = this._alone(c, !!c.doing?.a.clip); if (t) { this.solo++; return t; } }
    return null;
  }

  /* ------------------------------------------------------------ saying */

  /** Words by somebody's head. Returns how long they stay up. */
  bark(c, text, o = {}) {
    const t = o.t || READ(text), tag = this.tags.find((q) => q.c === c) || this.tags.find((q) => !q.c) || this.tags.reduce((x, y) => (x.t < y.t ? x : y));
    if (tag.c) tag.c.saying = 0; tag.c = c; tag.t = t; tag.text = text; tag.el.textContent = text; tag.el.classList.toggle('low', !!o.low); tag.el.classList.toggle('own', !!o.far); tag.w = 0; tag.far = o.far || 16; tag.own = !!o.far; c.saying = t;
    this.G.sound?.voice(c.dna.seed, Math.min(8, 2 + Math.round(text.length / 13)), o.low ? 0.035 : o.loud ? 0.085 : 0.05, { ask: /\?/.test(text) }); return t;
  }
  /** Two people exchange a few lines. talk: { lines, who: [a, b], laugh, low, id } */
  say(talk) { if (this.talk) return false; this.talk = { ...talk, i: 0, t: 0.15 }; for (const c of talk.who) c.inTalk = true; if (talk.id) this.life.S.heard[talk.id] = this.G.day; return true; }
  murmur(f, c, kind) { if (this.talk || !this.open || f.pos.distanceTo(this.G.player.pos) > HEAR) return; const l = STEADY[Math.floor(Math.random() * STEADY.length)]; if (kind === 'steady') this.say({ lines: l, who: [f, c], low: true }); }
  fallen(c) { if (!this.open || c.pos.distanceTo(this.G.player.pos) > 12) return; this.bark(c, FALLEN[Math.floor(Math.random() * FALLEN.length)][0], { loud: true }); }
  hail(c) { if (this.talk || !this.open) return; const k = c.trust >= 7 ? 7 : c.trust >= 5 ? 5 : 3, l = HAIL[k], h = (this.hailed ||= {}); let i = Math.floor(Math.random() * l.length); for (let n = 0; n < l.length && h[k + ':' + i] === this.G.day; n++) i = (i + 1) % l.length; if (h[k + ':' + i] === this.G.day) return; h[k + ':' + i] = this.G.day; if (/Morning/.test(l[i]) && this.G.hour > 12) return; this.bark(c, l[i]); this.wait = Math.max(this.wait, 5); }

  update(dt, ctx) {
    const G = this.G, T = this.talk;
    if (T) {
      const gone = T.who.some((c) => !this._can(c)) || !this.open || (T.who[1] && T.who[0].pos.distanceTo(T.who[1].pos) > 4.5) || T.who[0].pos.distanceTo(G.player.pos) > 15;
      if (gone) { this._end(T, true); } else if ((T.t -= dt) <= 0) {
        if (T.i >= T.lines.length) this._end(T); else {
          const text = T.lines[T.i], a = T.who[T.who.length > 1 ? T.i % 2 : 0], b = T.who.length > 1 ? T.who[1 - (T.i % 2)] : null; T.t = this.bark(a, text, { low: T.low, loud: T.loud }) * 0.93;
          this._act(a, b, text); T.i++;
          if (T.i === T.lines.length) T.t += 0.2;
        }
      }
    } else if ((this.wait -= dt) <= 0) { this.wait = 1.2; if (this.open && !this.G.strands?.on && !(this.life.moments.R && this.life.moments.R.t < 30)) { const t = this._find(); if (t) { this.say(t); this.wait = 0; } } }
    this._draw(dt);
  }
  /** The speaker's hands and the listener's eyes. Whoever is working says it over their work. */
  _act(a, b, text) {
    const M = this.life.manner; if (b) { a.eye = { at: b, t: READ(text) }; b.eye = { at: a, t: READ(text) + 0.4 }; if (a.gather && a.gather === b.gather) { a.gather.speaker = a; a.gather.t = READ(text) + 0.5; a.gather.t0 = ctx0++; a._gest = M.gesture(text, a); a._talks = a.gather.t0; return; } } else if (!a.doing?.a.clip) return;
    const working = a.doing?.a.clip && a.doing.a.clip !== 'sit', still = ['idle', 'station', 'seated', 'hold'].includes(a.state);
    if (still && !working && b) { a.fid = null; M.habit(a, M.gesture(text, a), READ(text)); } if (b && ['idle', 'station'].includes(b.state) && !b.doing?.a.clip && !b.fid) M.habit(b, M.listens(b), READ(text) + 0.6);
  }
  _end(T, cut) {
    this.talk = null; this.wait = cut ? 3 : 7 + Math.random() * 9;
    for (const c of T.who) c.inTalk = false;
    if (!cut && T.laugh) for (const c of T.who) if (!(c.doing?.a.clip && c.doing.a.clip !== 'sit') && ['idle', 'station', 'seated', 'social'].includes(c.state)) { c.fid = null; this.life.manner.habit(c, 'laugh', 2.2); }
  }

  /** The words follow the head, kept off the edges of the screen and off each other. */
  _draw(dt) {
    const cam = this.G.camera, W = innerWidth, H = innerHeight, news = this.G.ui?.notices.box; let prev = null;
    for (const q of this.tags) {
      if (!q.c) continue; const c = q.c; q.t -= dt; c.saying = q.t;
      c.body.headPos(v); const d = v.distanceTo(cam.position); v.y += c.body.char.M.headH * 1.25 + 0.06; v.project(cam);
      const on = q.t > 0 && c.awake && v.z < 1 && Math.abs(v.x) < 1.02 && v.y < 1.1 && v.y > -1 && d < q.far;
      if (!q.w || q.size !== W) { q.size = W; const r = q.el.getBoundingClientRect(); q.w = r.width || 1; q.h = r.height || 1; }
      let x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H; const h2 = q.w / 2 + 8; x = Math.max(h2, Math.min(W - h2, x)); y = Math.max(q.h + 70, y); if (q.own) { const k = H > W ? W / 390 : Math.min(1.6, H / 390); y = Math.min(H * (H > W ? 0.6 : 0.68), y); if (H > W) y = Math.max(210 * k + q.h * 0.5, y); else if (y - q.h < 150 * k) x = Math.max(Math.min(x, W - 200 * k - q.w / 2), Math.min(W / 2, 300 * k + q.w / 2)); } // clear of the thumbs, the prompt, the news and the clock
      if (news && x - q.w / 2 < news.right + 6 && y - q.h - 8 < news.bottom + 6) y = Math.min(H * 0.7, news.bottom + q.h + 14); // under the news, not behind it
      if (prev && Math.abs(prev.x - x) < (prev.w + q.w) / 2 && Math.abs(prev.y - y) < q.h + 6) y = prev.y - prev.h - 8;
      if (on) { q.el.style.transform = `translate(${(x - q.w / 2).toFixed(1)}px,${(y - q.h - 8).toFixed(1)}px) scale(${Math.max(0.9, Math.min(1, 1.15 - d * 0.02)).toFixed(3)})`; prev = { x, y, w: q.w, h: q.h }; }
      if (q.on !== on) { q.on = on; q.el.classList.toggle('on', on); }
      if (q.t < -0.3) { c.saying = 0; q.c = null; q.on = false; }
    }
  }
}
let ctx0 = 1;
