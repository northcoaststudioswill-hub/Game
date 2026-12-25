/**
 * District projects: longer requests whose results stay changed for the rest of the hundred days.
 *
 *   The Mender's oil     the Mender (a worker) needs three flasks of clock oil from the merchants.
 *                        Once stocked, people who run down are carried to the Mender at four in the
 *                        afternoon and wound.
 *   Lamp oil             once lamps start failing, the night watch shows the courier how to keep a wick
 *                        burning on oil. Merchants spare a flask a day each; each flask relights a dead
 *                        lamp (it lasts until the reserve falls another tenth).
 *   The music box        a gentleman lost a music box on the west street the night of the last dance.
 *                        Found and returned, it plays at The Slack Spring every evening.
 */
import * as THREE from 'three';

import { KEY_OF } from './cast.js';

/** What each merchant says as they look at the shelf. */
const OIL = {
  odile: 'I haven’t any. …That’s not oil. All right, it’s oil. It isn’t charity, tell Fen. It’s an investment. In ankles.',
  perrin: 'Clock oil? Friend, you’re speaking to the city’s foremost — oh, for the Mender. Take it. No, take it. You’ve ruined my whole pitch.',
  lunet: 'I only keep it for the scissors. The scissors can manage. Tell Fen their cuff’s coming down, I noticed it on Tuesday.',
};
const LAMP = {
  odile: 'Lamp oil. Nobody’s bought lamp oil in fifty years. It’s been a very patient tin. Go on.',
  perrin: 'Lamp oil, friend! I’ve been calling it “vintage”. Go and light something.',
  lunet: 'For the lamps? For the night watch? …Take the big one. You needn’t say who from. You can if it comes up.',
};
const MUSIC_SPOT = new THREE.Vector3(-37.5, 0, 1.6);

export class Projects {
  constructor(game) {
    this.game = game;
    this.mender = { stage: 0, carry: 0, delivered: 0, asked: {} };
    this.lamps = { stage: 0, carry: 0, relit: 0, asked: {} };
    this.music = { stage: 0 };
    this.group = new THREE.Group(); game.scene.add(this.group);
  }

  get menderC() { return this.game.citizens.filter((c) => c.arch === 'worker' && c.dna.id !== 'brann')[1]; }
  get watchC() { return this.game.citizens.find((c) => c.scheduleName === 'nightwatch'); }
  get musicC() { return this.game.citizens.find((c) => c.arch === 'aristocrat' && c.dna.id !== 'casimir'); }
  get menderOpen() { return this.mender.stage >= 2; }
  get musicOn() { return this.music.stage >= 3; }

  options(c, ui) {
    const G = this.game, out = [], day = G.day, first = (x) => x.name.split(' ')[0];
    const M = this.mender, L = this.lamps, S = this.music;
    // the Mender
    if (c === this.menderC) {
      if (M.stage === 0 && day >= 6 && !G.campaign.open('oil')) out.push(['Is something wrong at The Mender?', () => {
        ui.say(c, 'Wrong? The oil stores are dry, that’s what. Three flasks of clock oil and I could take in everyone who runs down, wind them by hand, send them home whole. The merchants have it. They won’t give it to me.');
        G.dialogChoice([
          ['I’ll ask them for you', () => { M.stage = 1; ui.say(c, 'Would you? Three flasks. Each of them has a little put by.'); ui.toast('Ask the merchants for clock oil, then bring it to the Mender.'); ui.refresh(); }],
          ['Not now', () => { ui.say(c, 'Nobody ever has time. That’s the trouble with time.'); ui.refresh(); }],
        ]);
      }]);
      if (M.stage === 1 && M.carry) out.push([`Here’s clock oil (${M.carry})`, () => {
        G.bond(c, M.carry, 'oil'); M.delivered += M.carry; M.carry = 0;
        if (M.delivered >= 3) {
          M.stage = 2;
          ui.say(c, 'That’s enough. That’s enough! I’ll open the back room tonight. Anyone who runs down, bring them to me. No more Watch carts.');
          ui.toast('The Mender is open. From now on, people who run down are carried there and wound.');
        } else ui.say(c, `Good, good. ${3 - M.delivered} more and I can open the back room.`);
        ui.refresh();
      }]);
    }
    // merchants: clock oil and lamp oil
    if (c.arch === 'merchant') {
      if (M.stage === 1 && M.delivered + M.carry < 3 && M.asked[c.dna.id] !== day) out.push(['Clock oil for the Mender?', () => {
        M.asked[c.dna.id] = day;
        if (c.trust >= 1) { M.carry++; ui.say(c, OIL[KEY_OF[c.dna.id]] || 'For the Mender? …Fine. One flask.'); ui.toast(`Clock oil: ${M.carry + M.delivered} of 3.`); }
        else ui.say(c, 'And who are you to ask?');
        ui.refresh();
      }]);
      if (L.stage === 1 && L.carry < 3 && L.asked[c.dna.id] !== day) out.push(['Could you spare lamp oil?', () => {
        L.asked[c.dna.id] = day; L.carry++;
        ui.say(c, LAMP[KEY_OF[c.dna.id]] || 'Lamp oil? Here. Light something.');
        ui.toast(`Lamp oil in your satchel: ${L.carry}. Fill a dead lamp with it.`);
        ui.refresh();
      }]);
    }
    // the night watch: lamp oil
    if (c === this.watchC && L.stage === 0 && (G.world.lampsOut || 0) >= 1) out.push(['The lamps are going out', () => {
      L.stage = 1;
      ui.say(c, 'They are. The wind feeds them, and the wind is going. But an old wick will burn on oil, if you fill the reservoir by hand. The merchants still keep a little. A flask a day, each, if you ask nicely.');
      ui.toast('Ask merchants for lamp oil, then fill dead lamps.');
      ui.refresh();
    }]);
    if (c === this.watchC && L.relit && !L.thanked) out.push(['I’ve been filling the lamps', () => { L.thanked = true; G.bond(c, 3, 'lamps'); ui.say(c, `I’ve seen. ${L.relit} of them burning that shouldn’t be. You walk the night better than I do, courier.`); ui.refresh(); }]);
    // the music box
    if (c === this.musicC) {
      if (S.stage === 0 && day >= 4 && c.trust >= 2) out.push(['You seem far away today', () => {
        ui.say(c, 'Do I? I was thinking of a music box. My wife’s. I dropped it on the west street, the night of the last dance, and never found it. She put it on a list. Silly. It probably doesn’t even play.');
        G.dialogChoice([
          ['I’ll look for it', () => { S.stage = 1; ui.say(c, 'You would? Near the far end of the west street, where the lamps stop. Thank you.'); ui.toast('Search the far end of the west street for the music box.'); ui.refresh(); }],
          ['I’m sorry', () => { ui.say(c, 'Don’t be. It was a long time ago.'); ui.refresh(); }],
        ]);
      }]);
      if (S.stage === 2) out.push(['I found your music box', () => {
        S.stage = 3; G.bond(c, 6, 'story');
        ui.say(c, 'That’s… that’s it. The dent in the lid. Listen. It still plays. I’ll leave it at The Slack Spring, so everyone can hear it in the evenings. She’d like that. She’d have liked it.');
        ui.toast('The music box plays at The Slack Spring every evening now.');
        G.remember(c, { kind: 'got', who: null, item: 'the music box' });
        ui.refresh();
      }]);
    }
    return out;
  }

  interactables(offer, score) {
    const G = this.game, L = this.lamps;
    if (L.carry > 0) for (const l of G.world.lamps) {
      if (l.lit !== 0 || l.off) continue;
      offer(score(new THREE.Vector3(l.x, 0, l.z), 1.6) + 0.25, { label: 'Fill the lamp with oil', act: () => {
        l.death = Math.max(0, (G.reserveNow() - 0.1));
        L.carry--; L.relit++;
        G.sound.click();
        G.toast(`The wick catches. ${L.relit} lamp${L.relit === 1 ? '' : 's'} burning on oil.`);
      } });
    }
    if (this.music.stage === 1) offer(score(MUSIC_SPOT, 1.6) + 0.3, { label: 'Pick up the music box', act: () => { this.music.stage = 2; G.sound.click(); G.toast(`A small dented box. Take it back to ${this.musicC.name.split(' ')[0]}.`); } });
  }

  update(dt, ctx) {
    const G = this.game;
    // the music box glints when you get near
    if (this.music.stage === 1) {
      if (!this.glint) {
        this.glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.errands.tex.glint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        this.glint.position.copy(MUSIC_SPOT).setY(0.12); this.group.add(this.glint);
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.11), new THREE.MeshStandardMaterial({ color: '#8a6a3a', metalness: 0.6, roughness: 0.4 }));
        box.position.copy(MUSIC_SPOT).setY(0.04); box.rotation.y = 0.6; this.group.add(box); this.box = box;
      }
      const d = G.player.pos.distanceTo(MUSIC_SPOT), tw = 0.5 + 0.5 * Math.sin(performance.now() / 200);
      this.glint.visible = d < 10; this.glint.scale.setScalar(0.2 + 0.12 * tw); this.glint.material.opacity = Math.min(1, (10 - d) / 3) * (0.5 + 0.5 * tw);
    } else if (this.glint) { this.group.remove(this.glint, this.box); this.glint = null; }
  }

  carried() {
    const out = [];
    if (this.mender.carry) out.push(`<li><b>${this.mender.carry} flask${this.mender.carry > 1 ? 's' : ''} of clock oil</b> for the Mender<small>${this.mender.delivered + this.mender.carry} of 3</small></li>`);
    if (this.lamps.carry) out.push(`<li><b>${this.lamps.carry} flask${this.lamps.carry > 1 ? 's' : ''} of lamp oil</b><small>fill a dead lamp</small></li>`);
    if (this.music.stage === 2) out.push(`<li><b>a dented music box</b> for ${this.musicC.name}<small>a project</small></li>`);
    return out.join('');
  }
  journal() {
    const out = [], M = this.mender, L = this.lamps, S = this.music;
    if (M.stage === 1) out.push(`The Mender’s oil: ${M.delivered} of 3 flasks delivered${M.carry ? `, ${M.carry} in your satchel` : ''}. Ask the merchants (once a day each).`);
    if (M.stage === 2) out.push('The Mender is open: whoever runs down is carried there and wound, at four in the afternoon.');
    if (L.stage === 1) out.push(`Lamp oil: ${L.relit} lamp${L.relit === 1 ? '' : 's'} relit. Merchants spare a flask a day each.`);
    if (S.stage === 1) out.push('Find the music box at the far end of the west street.');
    if (S.stage === 2) out.push(`Return the music box to ${this.musicC.name}.`);
    if (S.stage === 3) out.push('The music box plays at The Slack Spring in the evenings.');
    return out;
  }

  // a lamp run overrides l.death for the night and parks the real value in l.hold (lamprun.js)
  save() { return { mender: this.mender, lamps: this.lamps, music: this.music, deaths: this.game.world.lamps.map((l) => +(l.hold ?? l.death).toFixed(4)) }; }
  load(s) {
    if (!s) return;
    Object.assign(this.mender, s.mender || {}); Object.assign(this.lamps, s.lamps || {}); Object.assign(this.music, s.music || {});
    for (const l of this.game.world.lamps) delete l.hold;
    if (s.deaths) this.game.world.lamps.forEach((l, i) => { if (s.deaths[i] !== undefined) l.death = s.deaths[i]; });
  }
  reset() {
    this.mender = { stage: 0, carry: 0, delivered: 0, asked: {} };
    this.lamps = { stage: 0, carry: 0, relit: 0, asked: {} };
    this.music = { stage: 0 };
    for (const l of this.game.world.lamps) { l.death = l.death0; delete l.hold; }
  }
}
