/**
 * What knowing things is good for: from the second life on she can say to people what they told her in the first. Each
 * use does what the scene it replaces would have done, so everything after it follows as it always has.
 *
 * S.early[beat] = day: that beat may be done from this day on, whatever its own day says (campaign.js open).
 */
import { CAST } from '../cast.js';

export class Uses {
  constructor(loop) { this.L = loop; }
  get G() { return this.L.G; }
  begin(S) { S.early = {}; S.flick = {}; S.watched = {}; }
  _set(id, flags, done = []) { const C = this.G.campaign, S = C.S; C._set({ id }, flags); C.sideEffects?.({ uncanny: 1 }); for (const b of done) if (!S.done[b]) S.done[b] = this.G.day; }
  _early(...ids) { const S = this.G.campaign.S; for (const id of ids) (S.early ||= {})[id] = Math.min(S.early[id] ?? 999, this.G.day); }

  options(c, ui) {
    const L = this.L, G = this.G, C = G.campaign, S = C.S, k = C.key(c), out = []; if (!L.again || !k) return out;
    const say = (t) => { ui.say(c, t); ui.refresh(); G.save(); }, add = (label, fn) => out.push([label, () => { G.sound.click(); fn(); }]);
    if (k === 'vesna' && L.knows('bridge') && S.bridge !== 'down' && !S.bridgeBy) add('The key to the west bridge, please. Third hook', () => {
      this._set('early:bridge', { bridgeBy: 'post', signal: 'bridge' }, ['signal', 'order']); this._early('lower', 'crossing', 'tally', 'nineteen'); G.bond(c, 1, 'scene');
      say('How do you know which hook it’s… I dust that. Nobody’s asked for it in nine years. “Until tempers cool.” …I suppose they must have. Here. It’s clean.');
    });
    if (k === 'kesh' && L.knows('king') && !S.king && G.day <= 14) add('Left pocket, Kesh', () => { this._set('early:king', { king: 'pocket' }, ['king', 'king2']); G.bond(c, 1, 'scene'); G.bond(C.c('dmitri'), 1, 'scene'); say('I haven’t the faintest idea what you —. …Sixty years I’ve known Dmitri, and it’s taken you one morning. Give it back to them. Say it was under the bench.'); });
    if (k === 'kesh' && L.knows('clutch') && !S.clutch && S.done.parcel) add('Open it now. It’s about the winding shaft', () => {
      this._set('early:letter', { clutch: true }, ['drawing', 'evasion', 'notyet', 'letter']); this._early('confession'); G.bond(c, 2, 'scene'); L.finished('letter');
      say('Is it? …It’s still sealed. How would you — no. Give me my glasses. …“They’re the best crew I ever saw.” Oh, you old fool, Hale. …Take this lump of iron to Brann. “Don’t let them put it on the boy.” You tell him that first, before he sees what’s in your hand.');
    });
    if (k === 'corra' && L.knows('corra') && G.day < 14 && !S.corra && !S.fell) add('On the fourteenth, sit down before noon. There’ll be a frost', () => {
      this._set('early:corra', { corra: 'you' }, ['fall']); G.bond(c, 3, 'wound');
      say('Who’s been talking? Nobody knows that. I’ve made very sure that nobody knows that. …A frost. Right. Suppose I do sit down. Suppose you come by, and all. I’m only supposing.');
    });
    if (k === 'penwick' && L.knows('cellar') && !S.line && C.trust('penwick') >= 2) add('How long is the queue, Auberon? She’d ask you that', () => {
      this._set('early:line', { line: 'given' }, ['grating', 'elspeth']); G.bond(c, 5, 'scene'); L.finished('elspeth');
      say('…Elspeth would. In those words. Nobody has said her name to me in four winters, and you’ve come up and used her voice. Eighteen parts in the hundred. Give me a few days. I should like to be the one who does it.');
    });
    if (k === 'nettle' && L.knows('short') && S.bridge === 'down' && !S.tally) add('I’m short', () => { this._set('early:tally', { tally: 'asked' }, ['tally']); this._early('nineteen'); G.bond(c, 5, 'scene'); G.player.energy = Math.min(1, G.player.energy + 0.3); say('Well! Somebody brought you up properly. Hush, and take it. Move over, Dob. …Now, who are you, love? Not that it matters. You said it, so you live here.'); });
    if (k === 'fen' && G.day >= 40 && S.lost === undefined) for (const id of Object.keys(L.D.know)) {
      const w = id.startsWith('lost:') && id.slice(5); if (!w || L.D.know[id].day > 74 || S.watched?.[w] || !C.c(w) || C.c(w).stopped) continue;
      add(`Go and see ${CAST[w].name.split(' ')[0]}, on the sixty-ninth. In the evening`, () => { (S.watched ||= {})[w] = G.day; G.bond(c, 1, 'scene'); say(`Why the sixty-ninth? …You’ve got a face on. I know that face, I see it over the bench all day. All right. I’ll take the good oil. I’ll say I was passing.`); }); break;
    }
    return out;
  }
  interactables() {}
}
