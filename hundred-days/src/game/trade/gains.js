/**
 * What people do for a courier who keeps turning up. None of it can be bought, all of it can be seen, and each
 * one changes how a round goes:
 *   whistle   her own, off its hook: people come to her            boots    Brann: running costs her a third less
 *   bag       Lunet: three more places in the satchel              tamsin   an apprentice: takes one thing round for her
 *   cellar    Bastien: down at the tavern, up at the Watch House
 */
import * as noise from './noise.js';

export class Gains {
  constructor(game, courier) { this.G = game; this.J = courier; this.S = {}; }
  has(k) { return k === 'tamsin' ? this.G.campaign.S.tamsin === 'hired' && !this.G.campaign.c('tamsin')?.stopped : !!this.S[k]; }
  get room() { return this.S.bag ? 9 : 6; }
  _get(k) { if (this.S[k]) return; this.S[k] = this.G.day; this.G.rumble?.(0.2, 0.4, 300); this.G.sound.ui?.('note'); this.J.things.wear(); this.G.save(); }

  /** Who could do her a good turn now, in the courier's words (journal). */
  hints() {
    const G = this.G, C = G.campaign, t = (k) => C.trust(k), up = (k) => !C.c(k)?.stopped, out = [];
    if (!this.S.whistle && G.day >= 4) out.push('Your whistle is on its hook, by the door of your room.');
    if (!this.S.boots && G.day >= 6 && up('brann')) out.push(t('brann') >= 3 ? 'Your boots want soling. Brann has looked at them twice.' : 'Your boots want soling. Brann might, if he knew you a bit better.');
    if (!this.S.bag && G.day >= 10 && up('lunet')) out.push(t('lunet') >= 3 ? 'The satchel’s too small for what people send. Lunet has been eyeing the seams.' : 'The satchel’s too small for what people send. It would take somebody who sews.');
    if (!this.S.cellar && G.day >= 10 && up('bastien') && t('bastien') >= 2) out.push('Bastien and Tamsin keep arguing about a quicker way round the tavern.');
    return out;
  }

  options(c, ui) {
    const G = this.G, k = G.campaign.key(c), out = [];
    if (k === 'brann' && !this.S.boots && G.day >= 6 && c.trust >= 3) out.push(['My boots are letting in', () => {
      ui.say(c, 'I know. I can hear them. Give them here. Stand on that. …Who did these? You did these. What with, a spoon?');
      G.dialogChoice([['Stand on that', () => { G.closeDialog(); G.fadeOut(() => { noise.hammer(G.sound); G.later(1500, () => { document.querySelector('#fade').classList.remove('on'); this._get('boots'); G.toast('Brass at the heel, brass at the toe. “You’ll hear yourself coming,” says Brann. “So will they. That’s the idea of it.” Running takes less out of you now.'); }); }); }], ['When I’ve got a minute', () => { ui.say(c, 'You’ll have wet feet and no minutes. Suit yourself.'); ui.refresh(); }]]);
    }]);
    if (k === 'lunet' && !this.S.bag && G.day >= 10 && c.trust >= 3) out.push(['I can’t get everything in the bag', () => {
      ui.say(c, 'No, well, it was made for somebody who was going to have less to carry. Stand still. No, keep it on, I’ll do it on you. …Breathe out.');
      G.dialogChoice([['Breathe out', () => { this._get('bag'); ui.say(c, 'There. I’ve let it out at both sides. It’s your scarf’s colour, so it’ll look as if you meant it. You could get a small child in there. Don’t.'); ui.toast('The satchel holds nine now: three more letters, or a parcel and a letter.'); ui.refresh(); }]]);
    }]);
    if (k === 'bastien' && !this.S.cellar && G.day >= 10 && c.trust >= 2) out.push(['Is there a quicker way round the tavern?', () => {
      this._get('cellar'); ui.say(c, 'You don’t KNOW? You’ve been doing this for nineteen years! It’s the cellar. You go down by the barrels, and you come up next to the Watch House, and in the middle there’s a bit where you have to say sorry to the spiders. I’ll show you where it sticks.');
      ui.toast('The tavern cellar runs through to the Watch House. There’s a hatch at each end.'); ui.refresh();
    }]);
    if (k === 'tamsin' && this.J.out) { const j = this.J.out.job; out.push([`Have you still got ${j.item.replace(/^an? /, 'the ')}?`, () => { ui.say(c, `It’s going. I’m being thorough. ${this.J.byId(j.to).name.split(' ')[0]}’ll have it by ${Math.ceil(this.J.out.at) % 12 || 12}. I’ve written it on my hand, look.`); ui.refresh(); }]); }
    return out;
  }

  /** Somebody who could help has noticed: said once, in passing. */
  notice() {
    const G = this.G, J = this.J, at = (k) => { const c = G.campaign.c(k); return c && c.awake && !c.stopped && c.state !== 'rundown' && c.pos.distanceTo(G.player.pos) < 7 ? c : null; };
    for (const [g, k, day, trust, t] of [['boots', 'brann', 6, 3, 'Brann looks at your boots, and then at you, and then goes on with what he was doing.'], ['bag', 'lunet', 10, 3, 'Lunet Sallow is looking at the seams of your satchel the way other people look at a cake.'], ['cellar', 'bastien', 10, 2, 'Bastien Rook watches you go the long way round the tavern, and winces.']])
      if (!this.S[g] && !J.told['n:' + g] && G.day >= day) { const c = at(k); if (c && c.trust >= trust) { J.told['n:' + g] = G.day; G.toast(t); } }
  }

  /** The two ends of the cellar. */
  get hatches() { return this.J.things.hatches; }
  interactables(offer, score) {
    if (!this.S.cellar || this.G.action.lamprun.run || this.G.rooms.of(this.G.player.pos)) return;
    this.hatches.forEach((h, i) => offer(score(h.stand, 1.5) + 0.3, { label: i ? 'Go down, and come up at the tavern' : 'Go down, and come up by the Watch House', act: () => this.through(1 - i) }));
  }
  through(i) {
    const G = this.G, P = G.player, to = this.hatches[i], veil = G.rooms.veil, hold = () => {}; if (G.fadeTo) return;
    if (this.J.round.heavy) { G.toast('Not with this. You’d be down there still when they came to rebuild it.'); return; }
    G.fadeTo = hold; P.state = 'door'; P.moving = 0; veil.style.opacity = 1; G.sound.fx?.('creak', { gain: 0.25 }); G.sound.fx?.('doorShut', { gain: 0.3, t: (G.sound.ctx?.currentTime || 0) + 0.25 });
    G.later(480, () => { P.body.pos.copy(to.out); P.body.yaw = to.yaw; P.body.play('idle', { fade: 0 }); G.rooms._look(to.yaw); G.hour = Math.min(23.9, G.hour + 0.04); if (G.fadeTo === hold) G.fadeTo = null; P.state = 'free'; veil.style.opacity = 0; G.sound.fx?.('latch', { gain: 0.3 }); });
  }

  save() { return this.S; }
  load(s) { this.S = { ...(s || {}) }; this.J.things?.wear(); }
  rewind(day) { for (const k in this.S) if (this.S[k] > day) delete this.S[k]; this.J.things?.wear(); }
  reset() { this.S = {}; this.J.things?.wear(); }
}
