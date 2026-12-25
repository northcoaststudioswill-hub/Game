/**
 * What scenes about the sides can ask of the game, besides talk. Mixed into the campaign (campaign.js `_act`).
 *
 *   { warn: key, text, until }     someone can be lost, said plainly       { lose: key, why }   someone is
 *   { safe: key }                                                          { learn: id, line }  known for ever (G.loop)
 *   { teach: id }                  a technique (G.fight.learn)
 *   { stand: { watch: 1 } }        how a side thinks of her
 *   { fight: { foes, place, mortal, can }, won, lost, spared…, talk }      the key (G.fight); `talk` where there is no fighting
 *   { wind: { title, beats, bpm, hint, seed, pass }, good, poor }          the winding rhythm (rhythm.js)
 *   { climb: { at, name, task, label, limit, who }, won, lost }            up on the roofs, by a time (move/high.js), and who is up there
 *   { do: 'arm' | 'bridgeUp' | 'castOut' | 'markCorra' | … }
 *
 * The last three leave the page: the scene is put by, and goes on where it was with whatever came of it.
 */
import { MEMBERS, POLICY_OF, SIDES, SIDE_NAME, sideOf } from './nodes.js';
import { GREET, UNCANNY } from './lines.js';

const val = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
const TAKES = ['fight', 'wind', 'climb'];
export const leaves = (n) => !!n && typeof n === 'object' && !Array.isArray(n) && TAKES.some((k) => n[k]);
/** Several nodes, not one line. A line may begin with null: whoever the scene belongs to. */
export const isList = (n) => Array.isArray(n) && typeof n[0] !== 'string' && !(n[0] === null && typeof n[1] === 'string');
export const isAct = (n) => !!n && typeof n === 'object' && !Array.isArray(n) && !n.choose;

export const play = {
  /** Things that happen between two lines. Returns true if the page has been left. */
  sideAct(b, n) {
    const G = this.G, S = this.S;
    if ((n.stand || n.uncanny || n.power || n.promise) && !(n.trust || n.all || (n.energy && !leaves(n)))) this.sideEffects(n); // (_effects has done it, with the rest)
    if (n.warn) this.warn(n.warn, n.text, n.until ?? G.day);
    if (n.safe) this.safe(n.safe);
    if (n.lose) this.lose(n.lose, n.why);
    if (n.learn) { G.loop?.learn?.(n.learn, n.line); S.learned = { ...S.learned, [n.learn]: G.day }; }
    if (n.teach) G.fight?.learn?.(n.teach); // a way of fighting, from somebody who has it
    if (n.do) this.sideDo(n.do);
    if (leaves(n)) { this._leave(b, n); return true; }
    return false;
  },
  sideDo(what) {
    const S = this.S, G = this.G;
    if (what === 'arm') { if (G.fight) G.fight.armed = true; }
    if (what === 'bridgeUp') { S.bridge = 'up'; S.at.bridge = G.day; for (const c of G.low?.people || []) this.safe(this.key(c)); G.low?.sync(); G.sound.at?.('creak', -47, 0); G.rumble(0.8, 0.5, 900); }
    if (what === 'castOut') { this.stand(S.side || S.double, -4); this.stand(S.double, -4); S.side = null; S.double = null; this.sideDo('shutOut'); }
    if (what === 'shutOut') { S.shut = 'yes'; S.at.shut = G.day; for (const s of SIDES) this.stand(s, Math.min(0, -2 - this.stand(s))); }
    if (what === 'markCorra') this.warnQuiet('corra', 'They’ve been put out of the Watch House, and below a line of seven.', 69);
    if (what === 'warnFen') this.warnQuiet('fen', 'They haven’t slept for days, and nobody has made them stop.', 69);
    if (what === 'loseMarrow') if (!S.danger.marrow) S.lockmarrow = 'carried'; /* nobody goes who wasn’t warned of */ else this.lose('marrow', 'is standing at the lock, with one hand on the gate, beside a lamp that’s still going');
  },
  sideEffects(e) {
    const S = this.S, said = [];
    if (e.promise) S.promised = { ...S.promised, [e.promise]: this.G.day };
    if (e.uncanny) S.uncanny = (S.uncanny || 0) + (this.life > 1 ? e.uncanny : 0);
    if (e.power) { S.policy = POLICY_OF[e.power]; S.at.policy = this.G.day; if (this.G.day >= 60 && this.G.day < 70) this.markSomeone(); }
    for (const [k, n] of Object.entries(e.stand || {})) if (n && SIDES.includes(k)) { const was = this.stand(k); if (this.stand(k, n) !== was && Math.abs(n) >= 2) said.push(`${SIDE_NAME[k][0].toUpperCase()}${SIDE_NAME[k].slice(1)} ${n > 3 ? 'will not forget that' : n > 0 ? 'thinks better of you' : n < -3 ? 'has finished with you' : 'thinks worse of you'}.`.replace('Menders thinks', 'Menders think').replace('Menders has', 'Menders have')); }
    if (said.length) this.G.toast(said.join(' '));
  },
  warnQuiet(key, text, until) { const c = this.c(key); if (c && !c.stopped) this.S.danger[key] = { text, until, day: this.G.day }; },
  /** In a life without a side, or one that has just changed it: whoever the city is being least careful of. */
  markSomeone() {
    const S = this.S; if (S.mark) return; const k = this.leastSafe(); if (!k) return;
    S.mark = k; this.warnQuiet(k, 'They’ve been sitting down a good deal. They won’t see the seventieth as things are.', 69);
  },
  /** For the page at bed, and the journal. */
  dangers() { return Object.entries(this.S.danger).filter(([k]) => this.c(k) && !this.c(k).stopped).map(([k, d]) => `<b>${this.name(k)} is in danger.</b> ${d.text} <small>${d.until > this.G.day ? `(before day ${d.until + 1})` : '(tonight)'}</small>`); },
  sideNote() {
    const S = this.S, T = S.standing; if (this.G.day < 22 && !S.side) return '';
    const word = (n) => (n >= 4 ? 'one of their own' : n >= 2 ? 'a friend' : n >= 0 ? 'nobody much' : n > -4 ? 'not to be trusted' : 'an enemy');
    return `<b>${S.out ? 'All three, at once.' : S.side ? `You’re with ${SIDE_NAME[S.side]}.` : 'You’re on nobody’s side.'}</b> To ${SIDES.map((s) => `${SIDE_NAME[s]} you’re ${word(T[s])}`).join('; to ')}.${S.double ? ` ${SIDE_NAME[S.double][0].toUpperCase()}${SIDE_NAME[S.double].slice(1)} still think you’re theirs.` : ''}`;
  },

  /** Where people stand, on days with no scene for them, now that somebody has the say: { spot } or null. */
  sideStand(k, h) {
    const S = this.S, day = this.G.day; if (day < 31 || day >= 100) return null; const P = S.policy, at = (a, b) => h >= a && h < b;
    if (S.corraHome === 'post' && k === 'corra' && at(7, 19)) return 'home:3';
    if (P === 'list') { if (k === 'vesna' && (at(8, 11) || at(14, 17))) return 'stools:3'; if (k === 'casimir' && at(9.5, 11.4)) return 'board:1'; if (S.order === 'hard' && k === 'corra' && at(10, 17)) return 'north:4'; }
    if (P === 'shares') { if (k === 'ulric' && (at(8, 10) || at(12, 12.7))) return 'stools:3'; if (S.bell === 'said' && at(12, 12.7) && MEMBERS.share.concat('odile').includes(k)) return `heart:${6 + MEMBERS.share.concat('odile').indexOf(k)}`; }
    if (P === 'need') { if (k === 'quill' && at(8, 12)) return 'mender:3'; if (['perrin', 'lunet', 'hollis'].includes(k) && at(9, 11)) return `mender:${8 + ['perrin', 'lunet', 'hollis'].indexOf(k)}`; if (S.ring && S.ring !== 'left' && k === 'brann' && at(13, 17)) return 'gauge:4'; }
    return null;
  },
  /** What the notice board has to say about it. */
  sideNotices() {
    const S = this.S, out = [];
    if (S.order === 'hard') out.push('BY ORDER: the List is revised. There are seven names.');
    if (S.order === 'post') out.push('EVERYBODY HOME BY DUSK. THE WATCH WILL WALK YOU. THE POST KNOWS THE DOORS.');
    if (S.order === 'soft') out.push('BY THE WATCH: there is a queue. Join it anywhere. The Sergeant will see that it moves.');
    if (S.bell === 'said') out.push('NOON, DAILY: a bell. If you are short, say so. If you aren’t, hush, and pass it.');
    if (S.crumb === 'post') out.push('IF YOU CAN’T COME FOR IT, it will be brought. Leave a lamp in the window. If you’re all right, say who isn’t.');
    if (S.crumb === 'cut') out.push('BY VOTE: certain shares are discontinued, so as to keep the others equal.');
    if (S.ring === 'open' || S.ring === 'given') out.push('THE THIRD RING is off for repair. Please don’t lean on it. You may look.');
    if (S.table === 'laid') out.push('THE SLACK SPRING: the table under the clock is taken, evenings. You know who you are.');
    if (S.out) out.push('ON THE HUNDREDTH NIGHT: come and sit down. Bring something to sit on. Bring somebody. Nobody will be in charge. V. Hask, Sgt., who is in charge.');
    return out;
  },

  /* ------------------------------------------------------------ how people greet her for it */

  sideGreet(c) {
    const S = this.S, k = this.key(c), day = this.G.day, L = GREET[k], s = sideOf(k), said = (S.said ||= {});
    if ((S.uncanny || 0) >= 2 && UNCANNY[k] && !said[`u${k}`]) { said[`u${k}`] = day; return UNCANNY[k]; }
    if (!L || !s || day < 30 || S.out) return null;
    const n = this.stand(s), lv = n <= -4 && this.G.rule?.mood(c) !== 'cold' ? 'shut' : n <= -2 ? 'cold' : n >= 2 && S.side === s ? 'warm' : S.side && S.side !== s ? 'with' : null;
    if (!lv || !L[lv]) return null;
    const last = said[`${lv}${k}`]; if (last && day - last < 20) return null;
    said[`${lv}${k}`] = day; const all = L[lv].split('|'); return all[Math.floor(day / 10) % all.length];
  },
  /** What a side does for a friend, once a day, and doesn't for anybody it has finished with. */
  sideOptions(c, ui) {
    const S = this.S, G = this.G, k = this.key(c), out = [], day = G.day, P = G.player; if (day < 30) return out;
    const ask = { vesna: ['watch', 'Could you walk me to a stool?'], rosamund: ['watch', 'Could you walk me to a stool?'], corra: ['share', 'I’m short'], ulric: ['share', 'I’m short'], nettle: ['share', 'I’m short'], fen: ['mend', 'Could you look at my spring?'], quill: ['mend', 'Could you look at my spring?'] }[k];
    if (!ask || (S.asks ||= {})[ask[0]] === day || P.energy > P.cap(G.reserveNow()) * 0.85) return out;
    const n = this.stand(ask[0]);
    out.push([ask[1], () => {
      S.asks[ask[0]] = day;
      if (n <= -2) { ui.say(c, { watch: 'No. There’s an order, and it’s got your name on it, and I’d have to read it out. Don’t make me read it out.', share: 'I heard you. …I’d give it to anyone who said that. It’s only that you’ve said such a lot of things.', mend: 'You’re walking. You’re talking. There’s nine that aren’t. Wait there. …You’ll be waiting a while.' }[ask[0]]); ui.refresh(); return; }
      if (n < 1) { ui.say(c, { watch: 'I’m not a cab. …Go on, then. As far as the lamp.', share: 'Are you? Here. It’s not much. That’s sort of the idea.', mend: 'Sit. Up. Sit. You’re tired, that’s all it is. Next.' }[ask[0]]); P.energy = Math.min(P.cap(G.reserveNow()), P.energy + 0.08); ui.refresh(); return; }
      P.energy = Math.min(P.cap(G.reserveNow()), P.energy + 0.25); if (ask[0] === 'watch') { P.drawn = 0; P.rationed = false; }
      G.rumble(0.15, 0.3, 300); ui.say(c, { watch: 'With me. Eyes front. …Sit. I’ll stand here, and look as if you were under arrest.', share: 'There. …You went a bit pink. It wears off. I’ve done it three times today.', mend: 'Give me your back. Hold still. Quarter turns. There. You’d let it go down to nothing, you would.' }[ask[0]]); ui.refresh();
    }]);
    return out;
  },

  /* ------------------------------------------------------------ things too good to miss by accident */

  /** At her own door, or her bed: whoever was waiting outside comes to her (`knock`), and so does whoever was sent for her (`fetch`). */
  knock() {
    const G = this.G, S = this.S, today = this.current().filter((q) => q.day === G.day), b = today.find((q) => q.knock);
    if (b && G.hour >= 15) {
      if (G.player.state === 'seated') G.player.standUp?.();
      G.closeDialog(); G.sound.fx?.('knock', { gain: 0.5 }); G.toast('There’s somebody at the door.');
      G.later(900, () => { if (!G.dialog && this.open(b)) this.play(b, null); }); return true;
    }
    const f = today.find((q) => q.fetch && (S.fetched?.[q.id] || 0) < 3 && G.hour >= q.hours[0] - 0.6 && G.hour < q.hours[1] - 0.1); if (!f) return false;
    G.sound.fx?.('knock', { gain: 0.5 }); this._fetched(f); return true;
  },
  /** Somebody comes for her, wherever she is, in the last of the time (a beat's `fetch`: { who, at, again, hour, to, line, yes, no }). */
  fetch(ctx) {
    const G = this.G, P = G.player, S = this.S; if (G.dialog || G.fadeTo || G.ended || this.away || this.muted || P.state !== 'free' && P.state !== 'seated' || G.action?.busy || G.fight?.busy || P.move.high || G.errands.race) return;
    const b = this.current().find((q) => { const n = S.fetched?.[q.id] || 0; return q.fetch && q.day === G.day && ctx.hour < q.hours[1] - 0.1 && (n < 1 ? ctx.hour >= q.fetch.at : n < 2 && ctx.hour >= (q.fetch.again ?? 99)); }); if (!b) return;
    if (P.pos.distanceTo(this.spot(b.fetch.to || val(b.spot, S, this)).pos) < (b.id.startsWith('winding') ? 11 : 6)) return;
    this._fetched(b);
  },
  _fetched(b) {
    const G = this.G, P = G.player, S = this.S, F = b.fetch, to = this.spot(F.to || val(b.spot, S, this)), c = this.c(F.who);
    (S.fetched ||= {})[b.id] = (S.fetched[b.id] || 0) + 1; G.sound.bell?.(1);
    G.panel(c && !c.stopped ? c.name : 'A child you half know', 'out of breath', `<p>“${F.line}”</p>`, [[F.yes || 'I’m coming', () => { G.closeDialog(); G.fadeOut(() => {
      G.wait?.stop(); if (P.seat) { P.seat.occupant = null; P.seat = null; } P.move.reset(); P.env.targets = {}; const at = to.pos.clone(); at.x += Math.sin(to.yaw) * 1.7; at.z += Math.cos(to.yaw) * 1.7; G.world.resolve(at, 0.3);
      P.body.pos.copy(b.who ? at : to.pos); P.body.yaw = b.who ? to.yaw + Math.PI : Math.atan2(-to.pos.x, -to.pos.z); P.body.play('idle', { fade: 0 }); P.state = 'free'; G.cam.yaw = P.body.yaw + Math.PI; G.cam.cur = null;
      G.hour = Math.max(G.hour, F.hour || 0, (b.hours?.[0] || 0) + 0.05); for (const q of G.citizens) if (!q.busy && !q.chatWith && q.state !== 'rundown') q.placeForHour(G.hour); G.save();
    }); }], [F.no || 'Not now', () => G.closeDialog()]]);
  },

  /* ------------------------------------------------------------ leaving the page, and coming back to it */

  _leave(b, n) {
    const G = this.G, R = this.run, run = G.run, kept = { b, c: R?.c || null, queue: R ? R.queue : [], after: R?.after || null };
    this.run = null; this.away = { b, day: G.day };
    G.closeDialog();
    const back = (nodes) => { if (G.run !== run || !this.away) return; this._return(kept, (nodes || []).filter(Boolean)); };
    if (this.auto) { const w = this.auto(n); setTimeout(() => back(n[w] || (w === 'lost' || w === 'poor' ? n.lost || n.poor : n.won || n.good)), 0); return; } // tools/bot.cjs
    G.later(60, () => { if (n.fight) this._fight(n, back); else if (n.wind) this._windIt(n, back); else this._climb(n, kept, back); });
  },
  /** Once whatever it was has let go of her: the rest of the scene, beside whoever it was with, or on a page by itself. */
  _return(kept, nodes) {
    const G = this.G, run = G.run, P = G.player;
    const open = () => {
      if (G.run !== run || !this.away) return;
      if (G.dialog || G.fadeTo || G.paused || (P.state !== 'free' && P.state !== 'chat')) { setTimeout(open, 120); return; }
      this.away = null;
      const c = kept.c, near = c && !c.stopped && c.awake && c.state !== 'rundown' && c.pos.distanceTo(P.pos) < 3.6 && !P.move.high;
      if (near) { G.dialog = { c, n: 0, name: c.name, sub: '' }; c.startChat(P); } else G.dialog = { panel: true };
      P.state = 'chat';
      this.run = { ...kept, c: near ? c : null, queue: [...nodes, ...kept.queue], held: true, d: G.dialog };
      this._step();
    };
    open();
  },
  async _fight(n, back) {
    const G = this.G, F = G.fight; let how = null;
    if (F?.start) { try { how = await F.start({ music: true, ...n.fight }); } catch (e) { console.warn('fight', e); } }
    if (how === 'lost' && F.last?.mortal && F.last.verdict === 'stands') { this.away = null; return; } // that was this life (loop/)
    if (how) { this.S.fights = (this.S.fights || 0) + 1; }
    back(!how ? n.talk || n.won : n[how] || (how === 'lost' || how === 'fled' ? n.lost : n.won));
  },
  _windIt(n, back) {
    const A = this.G.action, w = n.wind;
    if (!A.enabled || !A.rhythm.play({ falter: 0, doubles: 0.08, ...w, onHit: () => { this.G.world.flare = Math.min(0.6, (this.G.world.flare || 0) + 0.1); } }, (score) => back(score >= (w.pass ?? 0.5) ? n.good : n.poor))) back(n.good);
  },
  /** Somewhere on the roofs, before a clock runs out. The run belongs to move/high.js, like the ones it has already. */
  _climb(n, kept, back) {
    const G = this.G, H = G.high, k = n.climb;
    if (!H || !G.action.enabled) { back(n.won); return; }
    H.cancel(); H._ready(); const at = H.at(k.at).clone(), limit = k.limit * ({ off: 1, some: 1.15, lots: 1.6 }[G.player.move.help] || 1); let left = limit, over = false;
    const c = k.who && this.c(k.who); let drop = null;
    if (c && !c.stopped && !c.busy) { const p = at.clone(), out = at.clone().setY(0).normalize(); p.x += out.x * 0.9; p.z += out.z * 0.9; const y = H.F.floor(p.x, p.z, at.y + 1.5); if (Math.abs(y - at.y) < 1.2) p.y = y; else p.copy(at); drop = H._lift(c, p, Math.atan2(-out.x, -out.z)); }
    const down = () => { drop?.(); drop = null; };
    const done = (nodes) => { if (over) return; over = true; H.end(); kept.after = () => { H._down(); G.later(950, down); }; back(nodes); };
    H.run = {
      name: k.name, mark: at, task: k.task,
      update: (dt) => { left -= dt; H.hud({ title: k.name, text: `${Math.round(at.distanceTo(G.player.pos))} m · ${Math.max(0, Math.ceil(left))} s`, frac: left / limit, tone: left < 20 ? 'warn' : null }); if (left <= 0) done(n.lost); },
      prompt: (p) => (p.distanceTo(at) < 2.3 ? { label: k.label, act: () => done(n.won) } : null),
      stop: () => { if (!over) { over = true; this.away = null; down(); } }, // the day changed, or something else took over: the scene can be begun again
    };
    G.toast(k.task);
  },
};
