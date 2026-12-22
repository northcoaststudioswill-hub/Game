// City Goals: skate-and-platform objectives for replay value. Each pays out
// bolts; finishing all of them unlocks the "Goal Getter" gold hoodie.
// Progress lives in the save. Shown in Pause → City Goals.
const LIPS = ['Axle Stall', 'Rock to Fakie', 'Blunt Stall', 'Disaster', 'Handplant'];
const GRIND_NAMES = ['50-50', 'Boardslide', 'Nosegrind', 'Crooked', '5-0', 'Smith', 'Feeble', 'Overcrook'];

export const GOALS = [
  { id: 'combo2k', name: 'Land a 2,500-point combo', reward: 40 },
  { id: 'combo10k', name: 'Land a 10,000-point combo', reward: 120 },
  { id: 'combo25k', name: 'Land a 25,000-point combo', reward: 250 },
  { id: 'rim', name: 'Grind the Fountain Rim for 4 seconds straight', reward: 60, at: [0, 4] },
  { id: 'grinds4', name: 'Pull 4 different grinds in one combo', reward: 90 },
  { id: 'wall3', name: 'Wallride 3 times in one combo', reward: 90 },
  { id: 'spin540', name: 'Spin a 540 on the board', reward: 70 },
  { id: 'air2', name: 'Stay airborne for 2 seconds on the board', reward: 70 },
  { id: 'manual5', name: 'Hold a manual for 5 seconds', reward: 60 },
  { id: 'boing3', name: 'Super Boing 3 times in one combo', reward: 70 },
  { id: 'crates8', name: 'Smash 8 crates', reward: 50, count: 8 },
  { id: 'crane', name: 'Goo-swing from the dock crane\'s hook while it moves', reward: 60, at: [0, 114] },
  { id: 'lip3', name: 'Pull 3 different lip tricks in one combo', reward: 80 },
  { id: 'plant2', name: 'Wallplant twice in one combo', reward: 60 },
  { id: 'runGold', name: 'Get gold in a Two-Minute Run (Pause → Two-Minute Runs)', reward: 100 },
  { id: 'skateWin', name: 'Beat Fig at S.K.A.T.E. (by the skatepark)', reward: 100, at: [12, -12] },
  { id: 'spotAll', name: 'Clear all 12 spot goals in Two-Minute Runs', reward: 150 },
  { id: 'book', name: 'Land every trick in the Trick Book (Pause → Trick Book)', reward: 200 },
  { id: 'nestLap', name: "Grind the Crow's Nest railing all the way round", reward: 80 },
  { id: 'boardRails', name: 'Grind all three Billboard Row catwalks in one combo', reward: 100 },
  { id: 'lockLip', name: 'Pull a lip trick on the mini ramp inside the Lockup', reward: 60 },
  { id: 'secret', name: 'Find the secret spot behind a cracked wall', reward: 80 },
  { id: 'garage', name: 'Gap from the Gutter Garage roof onto the Rustway (Rust Flats)', reward: 100, at: [-2594, 98] },
  { id: 'ditch', name: 'Grind the Spillway\'s Ditch Rail for 2 seconds', reward: 50, at: [-2712, 164] },
  { id: 'screen', name: 'Wallride the Skyview Drive-In screen (Rust Flats)', reward: 60, at: [-2802, 1] },
  { id: 'guard', name: 'Grind a Freeway Guard Rail for 3 seconds', reward: 70, at: [-2761, 159] },
  { id: 'pier', name: 'Skate the tunnel through to Saltwater Pier', reward: 100, at: [122, 75] },
  { id: 'canyon', name: 'Find the north tunnel out to Coyote Dam', reward: 100, at: [122, -115] },
  { id: 'pipeline', name: 'Grind the Pipeline over the reservoir for 3 seconds', reward: 70, at: [1784, -180] },
  { id: 'balcony', name: 'Dive off the Sundown Motel balcony into the pool', reward: 90, at: [1800, -74] },
  { id: 'hill', name: 'Find the north-west tunnel up to Mission Hill', reward: 100, at: [-122, -115] },
  { id: 'switchback', name: 'Gap the ravine: Switchback Gap on Mission Hill', reward: 100, at: [-1012, -122] },
  { id: 'aqueduct', name: 'Grind the Aqueduct Rail for 3 seconds', reward: 70, at: [-1077, -150] },
  { id: 'cistern', name: 'Break into the secret under Mission Hill', reward: 120 },
  { id: 'shed', name: 'Break into the old engine shed at Junction Yard', reward: 120 },
  { id: 'yard', name: 'Take the south-west tunnel to Junction Yard', reward: 100, at: [-122, 115] },
  { id: 'flats', name: 'Find the west tunnel out to Rust Flats', reward: 100, at: [-122, -19] },
  { id: 'humprail', name: 'Grind the Hump Rail over the crest', reward: 70, at: [-1791, 92] },
  { id: 'boxhop', name: 'Boxcar Hop down the parked train at Junction Yard', reward: 90, at: [-1837, 99] },
  { id: 'gaps10', name: 'Find 10 different gaps', reward: 100, count: 10 },
  { id: 'bolts60', name: 'Find 60 of the bolts hidden around the city', reward: 0, count: 60 },
  // late: only there once the story's over, so the gold hoodie doesn't wait for them
  { id: 'works', name: 'Go back to the Ironworks after the story', reward: 60, late: true, at: [-40, -120] },
  { id: 'slagrail', name: 'Grind a Slag Rail over the molten channel', reward: 70, late: true, at: [3184, -26] },
  { id: 'catwalk', name: 'Grind the Ironworks Catwalk Rail for 3 seconds', reward: 80, late: true, at: [3155, -30] },
  { id: 'singer', name: 'Get gold on the Night Shift', reward: 150, late: true, at: [3190, 46] },
];

export class Goals {
  constructor(game) {
    this.g = game;
    this.done = {}; this.prog = {};
    this.rimT = 0; this.manT = 0; this.ditchT = 0; this.guardT = 0; this.pipeT = 0; this.aqT = 0;
    const prev = game.combo.onAdd;
    game.combo.onAdd = (name, v) => { prev?.(name, v); this.onAdd(name, v); };
  }
  serialize() { return { done: this.done, prog: this.prog }; }
  load(s) { if (s) { this.done = s.done || {}; this.prog = s.prog || {}; } }
  get count() { return Object.keys(this.done).length; }
  get whole() { return GOALS.every((q) => q.late || this.done[q.id]); }
  markers() { const late = this.g.act3?.s.step === 'done'; return GOALS.filter((q) => q.at && !this.done[q.id] && (late || !q.late)).map((q) => ({ x: q.at[0], z: q.at[1] })); }

  complete(id) {
    if (this.done[id]) return;
    const q = GOALS.find((x) => x.id === id); if (!q) return;
    this.done[id] = true;
    const g = this.g;
    if (q.reward) g.boltCount += q.reward;
    g.hud.toast(`GOAL! ${q.name}${q.reward ? ` (+${q.reward} bolts)` : ''}`, 'good');
    g.audio.bigCollect(); g.input.rumble(0.5, 0.6, 260); g.celebrate();
    if (this.whole && !q.late) {
      g.hud.toast('Every City Goal done! Gold "Goal Getter" hoodie unlocked (Pause → Style)', 'good');
    }
    g.save();
  }
  onAdd(name, v) {
    const m = /^(\d+) Spin$/.exec(name);
    if (m && +m[1] >= 540) this.complete('spin540');
    if (name === 'Big Air' && v >= 240) this.complete('air2');
    if (name === 'Crate Smash') { this.prog.crates8 = (this.prog.crates8 || 0) + 1; if (this.prog.crates8 >= 8) this.complete('crates8'); }
  }
  onGap(id) { if (id === 'garage' || id === 'balcony' || id === 'switchback' || id === 'boxhop') this.complete(id); }
  onBank(score, combo) {
    if (score >= 2500) this.complete('combo2k');
    if (score >= 10000) this.complete('combo10k');
    if (score >= 25000) this.complete('combo25k');
  }
  // live combo checks (counts reset when the combo banks)
  update(dt) {
    const p = this.g.player, c = this.g.combo.counts || {};
    if (GRIND_NAMES.filter((n) => c[n]).length >= 4) this.complete('grinds4');
    if ((c.Wallride || 0) >= 3) this.complete('wall3');
    if ((c['Super Boing'] || 0) >= 3) this.complete('boing3');
    if (LIPS.filter((n) => c[n]).length >= 3) this.complete('lip3');
    if ((c.Wallplant || 0) >= 2) this.complete('plant2');
    if (p.state === 'grind' && p.rail?.name === 'Fountain Rim') { this.rimT += dt; if (this.rimT >= 4) this.complete('rim'); } else this.rimT = 0;
    if (p.state === 'grind' && p.rail?.name === 'Ditch Rail') { this.ditchT += dt; if (this.ditchT >= 2) this.complete('ditch'); } else this.ditchT = 0;
    if (p.state === 'grind' && p.rail?.name === 'Guard Rail') { this.guardT += dt; if (this.guardT >= 3) this.complete('guard'); } else this.guardT = 0;
    if (p.state === 'grind' && p.rail?.name === 'Aqueduct Rail') { this.aqT += dt; if (this.aqT >= 3) this.complete('aqueduct'); } else this.aqT = 0;
    if (p.state === 'grind' && p.rail?.name === 'Pipeline') { this.pipeT += dt; if (this.pipeT >= 3) this.complete('pipeline'); } else this.pipeT = 0;
    if (p.state === 'wallride' && p.lastWallCol?.tags?.screen) this.complete('screen');
    if (this.g.districts?.visited.pier) this.complete('pier');
    if (this.g.districts?.visited.canyon) this.complete('canyon');
    if (this.g.districts?.visited.hill) this.complete('hill');
    if (this.g.districts?.visited.yard) this.complete('yard');
    if (this.g.districts?.visited.flats) this.complete('flats');
    if (p.state === 'grind' && p.rail?.name === 'Hump Rail' && p.pos.y > 1.8) this.complete('humprail');
    if (this.g.districts?.cur === 'works' && this.g.shift?.open) { this.complete('works'); if (p.state === 'grind' && p.rail?.name === 'Slag Rail' && Math.abs(p.pos.z + 26.5) < 2.2) this.complete('slagrail'); if (p.state === 'grind' && p.rail?.name === 'Catwalk Rail') { this.catT = (this.catT || 0) + dt; if (this.catT >= 3) this.complete('catwalk'); } else this.catT = 0; }
    if ((this.g.gaps?.count || 0) >= 10) this.complete('gaps10');
    if (this.g.entities.crackWall?.broken) this.complete('secret');
    if (this.g.entities.crackWalls?.[1]?.broken) this.complete('cistern');
    if (this.g.entities.crackWalls?.find((w) => w.id === 'shed')?.broken) this.complete('shed');
    if (p.state === 'manual') { this.manT += dt; if (this.manT >= 5) this.complete('manual5'); } else this.manT = 0;
    if (this.g.entities.counts().bolts >= 60) this.complete('bolts60');
    if (p.state === 'swing' && p.anchorSrc && p.anchorSrc === this.g.docks?.hook) this.complete('crane');
  }
  progress(q) {
    if (q.id === 'crates8') return `${Math.min(8, this.prog.crates8 || 0)}/8`;
    if (q.id === 'spotAll' && this.g.runs) return `${this.g.runs.spotGoals}/${this.g.runs.spotGoalTotal}`;
    if (q.id === 'book' && this.g.tricks) return `${this.g.tricks.count}/${this.g.tricks.total}`;
    if (q.id === 'gaps10') return `${Math.min(10, this.g.gaps?.count || 0)}/10`;
    if (q.id === 'bolts60') return `${Math.min(60, this.g.entities.counts().bolts)}/60`;
    return '';
  }
  render() {
    const el = document.querySelector('#goalList');
    el.innerHTML = GOALS.map((q) => `<li class="${this.done[q.id] ? 'done' : ''}"><i>${this.done[q.id] ? '✔' : ''}</i><span>${q.name}</span><b>${this.done[q.id] ? 'Done' : this.progress(q) || (q.reward ? `+${q.reward}` : '')}</b></li>`).join('');
    document.querySelector('#goalCount').textContent = `${this.count}/${GOALS.length}`;
  }
}
