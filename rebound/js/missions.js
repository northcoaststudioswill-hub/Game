// Story beats, NPC dialogue, objectives and the canal trick challenge.
import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const POOL_GAPS = ['spine', 'dive', 'poolrail'];

export class Missions {
  constructor(game) {
    this.g = game;
    this.s = { intro: 0, moe: 'unseen', tower: 'locked', galleria: 'locked', cal: 'unseen', challengeBest: 0, playgroundHint: 0 };
    this.challenge = null;
  }
  load(s) { if (s) Object.assign(this.s, s); }

  // current main objective for the tracker + compass marker
  objective() {
    const s = this.s, e = this.g.entities;
    if (s.moe === 'unseen') return { text: 'Find Moe at the Doorbell Emporium (west plaza)', at: V3(-28, 2, -15) };
    if (s.moe === 'active') {
      const left = e.enemies.filter((x) => x.alive).length;
      if (e.doorbell && !e.doorbell.got) return { text: 'Grab the Golden Doorbell!', at: e.doorbell.p.clone() };
      return { text: `Scrap the Clank gang in the junkyard (${left} left)`, at: V3(10, 2, 45) };
    }
    if (s.moe === 'return') return { text: 'Return the Golden Doorbell to Moe', at: V3(-28, 2, -15) };
    if (s.tower === 'active') return { text: 'Climb the construction tower — find the humming thing', at: V3(67, 5, 0) };
    if (s.galleria === 'active') {
      if (!e.shutter.latched && e.shutter.open < 0.5 && !(this.g.player.pos.x < -58)) return { text: 'Open the Galleria shutter (find a way to hold down the plate)', at: V3(-50, 1, 18) };
      if (!e.slab.broken) return { text: 'Something under the Galleria atrium floor... break through', at: V3(-80, 1, 0) };
      return { text: 'Recover the glowing thing in the basement', at: V3(-80, -5, 5) };
    }
    if (e.recover.got && s.playgroundHint < 2) return { text: 'Build with your recovered piece at The Playground (south-west)', at: V3(-70, 2, 72) };
    if (s.cal !== 'done') return { text: 'Optional: Coo-Coo Cal\'s Canal Session (by the bridge)', at: V3(7, 2, -57) };
    const ss = this.g.sessions;
    if (ss) {
      const r = ss.nextRival();
      if (r) return { text: `Optional: beat ${r.who}'s ${r.name} (${r.area})`, at: ss.rivals[r.id].p.clone().setY(ss.rivals[r.id].p.y + 2) };
    }
    // The Deep End has no NPC to send the player there, so the tracker points at it until its three gaps are found
    const gp = this.g.gaps;
    if (gp) {
      const n = POOL_GAPS.filter((id) => gp.found[id]).length;
      if (n < POOL_GAPS.length) return { text: `Optional: skate The Deep End pool (east lot) and find its gaps (${n}/${POOL_GAPS.length})`, at: V3(92, 2, 82) };
    }
    // then the districts, through their tunnels
    const dv = this.g.districts?.visited || {};
    if (!dv.pier) return { text: 'Optional: follow the arrows east past the Spillway: a tunnel runs to Saltwater Pier', at: V3(116, 2, 115) };
    if (!dv.canyon) return { text: 'Optional: take the lane north of the canal\'s east end: a tunnel runs out to Coyote Dam', at: V3(116, 2, -115) };
    if (!dv.hill) return { text: 'Optional: up the lane past the drive-in to the city\'s north-west corner: a tunnel climbs to Mission Hill', at: V3(-116, 2, -115) };
    if (!dv.yard) return { text: 'Optional: ride under the Freeway to Nowhere to its dead end: a tunnel runs out to Junction Yard', at: V3(-116, 2, 115) };
    const dr = ss?.nextRival(true);
    if (dr) {
      // from another district, point at the tunnel that leads there (the straight line would cut through the city)
      const here = this.g.districts?.current.id || 'city', tun = { pier: V3(116, 2, 115), canyon: V3(116, 2, -115), hill: V3(-116, 2, -115), yard: V3(-116, 2, 115) };
      const at = here === dr.district ? ss.rivals[dr.id].p.clone().setY(ss.rivals[dr.id].p.y + 2) : here === 'city' ? tun[dr.district] : tun[here].clone().setX(tun[here].x + this.g.districts.current.ox); // the way back out
      return { text: `Optional: beat ${dr.who}'s ${dr.name} (${dr.area}${here === dr.district ? '' : ', through its tunnel'})`, at };
    }
    const c = e.counts();
    if (c.tapes < c.tapesTotal) return { text: `Free roam! Hunt secret tapes (${c.tapes}/${c.tapesTotal}) and bolts`, at: null };
    return { text: 'Scrap City is yours. Chase a bigger combo!', at: null };
  }

  talk(id) {
    const s = this.s, g = this.g;
    if (g.sessions?.talk(id)) return;
    if (id === 'moe') {
      if (s.moe === 'unseen') {
        g.dialog([
          ['Moe Grubbins', 'Hrrmph! A customer! Or a burglar. You got the look of both.'],
          ['Kip', '...'],
          ['Moe Grubbins', 'Name\'s Moe. I collect doorbells. Rang every one myself. Two thousand, one hundred and nine of \'em.'],
          ['Moe Grubbins', 'Last night the Clank gang rolled outta the junkyard and swiped the crown jewel: my GOLDEN DOORBELL.'],
          ['Moe Grubbins', 'You and your bouncy little pal there look like trouble. Go be trouble at THEM. South, past the plaza.'],
          ['Moe Grubbins', 'Bounce on their heads, spin \'em silly, chuck that ball at \'em. The big armored one? Make it hit a wall, then pounce.'],
        ], () => { s.moe = 'active'; g.save(); g.hud.toast('Mission: Doorbell Heist'); });
      } else if (s.moe === 'active') {
        g.dialog([['Moe Grubbins', 'Still no doorbell? Junkyard\'s south. Big rusty fence. Can\'t miss it. I mean, you could. Don\'t.']]);
      } else if (s.moe === 'return') {
        g.dialog([
          ['Moe Grubbins', '*ding-dong* ...Oh, that\'s the stuff. That\'s the stuff right there.'],
          ['Moe Grubbins', 'A deal\'s a deal. Here — a SPRING CORE. Pulled it outta a pogo stick the size of a bus.'],
          ['Moxie', '*boing?*'],
          ['Moe Grubbins', 'Feed it to the ball. Now it bounces like a rumor. Hold {jump} as you land to bounce sky-high.'],
          ['Moe Grubbins', 'And kid — something up on that construction tower east of here has been humming all week. Heavy-sounding hum. Go look.'],
        ], () => {
          s.moe = 'done'; s.tower = 'active';
          g.unlock('rubber');
        });
      } else {
        const lines = [
          ['Moe Grubbins', 'Every doorbell has a voice. Most of \'em say "ding". Some say "dong". One time one said "Gerald".'],
          ['Moe Grubbins', 'The Galleria\'s been shuttered since the arcade flooded. Shutter opens on a pressure plate in the parking lot. Weight, kid. Real weight.'],
          ['Moe Grubbins', 'I don\'t live in the fridge. I SLEEP in the fridge. Big difference. Huge.'],
          ['Moe Grubbins', 'That junkyard lot down south-west? Used to be your granddad\'s. Make it something.'],
        ];
        g.dialog([lines[(this._moeIdx = ((this._moeIdx || 0) + 1)) % lines.length]]);
      }
    }
    if (id === 'cal') {
      if (g.sessions?.active) { g.dialog([['Coo-Coo Cal', 'Whoa whoa, you\'re mid-run! Finish that, then come see Cal.']]); return; }
      const best = s.challengeBest;
      g.dialog([
        ['Coo-Coo Cal', 'Yo yo yo, the canal is LIVE. This is the Canal Session, baby. Sixty seconds. Score 15,000.'],
        ['Coo-Coo Cal', 'Grinds, flips, manuals, bounces, smashing stuff — it ALL counts. Mix it up, repeats get stale.'],
        ['Coo-Coo Cal', best ? `Your best: ${best.toLocaleString()}. Run it back?` : 'Hit me with a combo. You in?'],
      ], () => this.startChallenge(), 'Start the session!');
    }
  }

  startChallenge() {
    const g = this.g;
    this.challenge = { t: 60, score: 0, goal: 15000 };
    g.audio.playTrack('challenge');
    g.hud.challenge(true, 60, 0, 15000);
    g.hud.toast('GO! 60 seconds — make it count!');
    if (g.player.mode === 'foot') g.player.tryForm('board');
  }
  onBank(score) { if (this.challenge) this.challenge.score += score; }
  update(dt) {
    const c = this.challenge, g = this.g;
    if (c) {
      c.t -= dt;
      g.hud.challenge(true, Math.max(0, c.t), c.score + (g.combo.active ? g.combo.score : 0), c.goal);
      if (c.t <= 0 && !g.combo.active) this.endChallenge();
      if (c.t <= -8) { g.combo.bank(); this.endChallenge(); }
    }
    const s = this.s;
    if (s.intro === 0 && g.state === 'play') {
      s.intro = 1;
      g.dialog([
        ['???', '*boing* ... *boing* ... *BOING*'],
        ['Kip', '...huh? Who\'s bouncing on my dumpster.'],
        ['Moxie', '*chirp!* (A living ball with a face stares at you. It has clearly chosen you.)'],
        ['Kip', 'Okay. Fine. You can come. Don\'t be weird.'],
        ['Moxie', '*morphs into a skateboard and slides under your feet*'],
        ['Kip', '...okay that\'s a little weird. Let\'s roll.'],
        ['Moxie', '(Ride: {form1} board · {foot} hop off. {jump} ollie · {trick} flip · {grab} grab · {grind} grind · {manual} manual.)'],
      ], () => { if (g.settings.school === false || g.school?.s.done) g.hud.showHelp(true); g.save(); });
    }
    // reaching the playground the first time after recovering
    if (g.entities.recover.got && s.playgroundHint < 2 && g.playground.inLot(g.player.pos)) {
      s.playgroundHint = 2;
      g.dialog([
        ['Kip', 'Granddad\'s old lot. Junk everywhere.'],
        ['Moxie', '*chirp chirp!* (Moxie bounces toward the toolbox kiosk.)'],
        ['Kip', 'We could build something here. Something ridiculous.'],
      ], () => g.hud.toast('Press {build} at the kiosk (or anywhere in the lot) to build'));
    }
  }
  endChallenge() {
    const c = this.challenge, g = this.g; if (!c) return;
    this.challenge = null;
    g.hud.challenge(false);
    g.audio.playTrack(g.districtTrack());
    const s = this.s;
    const newBest = c.score > s.challengeBest;
    if (newBest) s.challengeBest = c.score;
    if (c.score >= c.goal) {
      const first = s.cal !== 'done';
      s.cal = 'done';
      g.dialog([
        ['Coo-Coo Cal', `${c.score.toLocaleString()}!! THE CANAL IS SHAKING. That's a session, baby!`],
        ...(first ? [['Coo-Coo Cal', 'Take this — a MEGA RAIL and a SPRING PAD for that playground of yours. Coo coo!']] : []),
        ...(newBest ? [['Coo-Coo Cal', 'New personal record, too. Framing it. On my boombox.']] : []),
      ], () => { if (first) { g.playground.give('megarail'); g.playground.give('spring'); g.hud.toast('New playground pieces: Mega Rail, Spring Pad'); } g.save(); });
    } else {
      g.dialog([['Coo-Coo Cal', `${c.score.toLocaleString()}. Not bad, not BAD... but the canal wants ${c.goal.toLocaleString()}. Mix your tricks, keep that combo alive with manuals ({manual})!`]], () => g.save());
    }
  }

  event(name) {
    const s = this.s, g = this.g;
    if (name === 'doorbell') {
      if (s.moe === 'active' || s.moe === 'unseen') { s.moe = 'return'; g.audio.bigCollect(); g.hud.toast('Got the GOLDEN DOORBELL! Bring it to Moe.'); g.celebrate(); g.save(); }
    }
    if (name === 'enemyDown') {
      if (g.entities.enemies.every((e) => !e.alive)) { g.hud.toast('Clank gang SCRAPPED!'); }
    }
    if (name === 'heavyCore') {
      g.celebrate();
      g.dialog([
        ['Moxie', '*gulp* ... *CLUNK*'],
        ['Kip', 'Whoa. You\'re... heavy. Like, iron heavy.'],
        ['Moxie', '(HEAVY FORM: roll downhill like a wrecking ball, press {form3} in the air then {grind} to slam down. Smashes cracked floors.)'],
      ], () => { s.tower = 'done'; s.galleria = 'active'; g.unlock('heavy'); g.hud.toast('Mission: Open the Gutterglow Galleria'); });
    }
    if (name === 'slab') g.save();
    if (name === 'substation' || name === 'cistern' || name === 'shed') { g.celebrate(); g.save(); }
    if (name === 'plateLatched') g.save();
  }
}
