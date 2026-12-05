// City Goals: skate-and-platform objectives for replay value. Each pays out
// bolts; finishing all of them unlocks the "Goal Getter" gold hoodie.
// Progress lives in the save. Shown in Pause → City Goals.
const LIPS = ['Axle Stall', 'Rock to Fakie', 'Blunt Stall', 'Disaster', 'Handplant'];
const GRIND_NAMES = ['50-50', 'Boardslide', 'Nosegrind', 'Crooked', '5-0', 'Smith'];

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
  { id: 'bolts60', name: 'Find 60 of the bolts hidden around the city', reward: 0, count: 60 },
];

export class Goals {
  constructor(game) {
    this.g = game;
    this.done = {}; this.prog = {};
    this.rimT = 0; this.manT = 0;
    const prev = game.combo.onAdd;
    game.combo.onAdd = (name, v) => { prev?.(name, v); this.onAdd(name, v); };
  }
  serialize() { return { done: this.done, prog: this.prog }; }
  load(s) { if (s) { this.done = s.done || {}; this.prog = s.prog || {}; } }
  get count() { return Object.keys(this.done).length; }
  markers() { return GOALS.filter((q) => q.at && !this.done[q.id]).map((q) => ({ x: q.at[0], z: q.at[1] })); }

  complete(id) {
    if (this.done[id]) return;
    const q = GOALS.find((x) => x.id === id); if (!q) return;
    this.done[id] = true;
    const g = this.g;
    if (q.reward) g.boltCount += q.reward;
    g.hud.toast(`GOAL! ${q.name}${q.reward ? ` (+${q.reward} bolts)` : ''}`, 'good');
    g.audio.bigCollect(); g.input.rumble(0.5, 0.6, 260); g.celebrate();
    if (this.count === GOALS.length) {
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
    if (p.state === 'manual') { this.manT += dt; if (this.manT >= 5) this.complete('manual5'); } else this.manT = 0;
    if (this.g.entities.counts().bolts >= 60) this.complete('bolts60');
    if (p.state === 'swing' && p.anchorSrc && p.anchorSrc === this.g.docks?.hook) this.complete('crane');
  }
  progress(q) {
    if (q.id === 'crates8') return `${Math.min(8, this.prog.crates8 || 0)}/8`;
    if (q.id === 'spotAll' && this.g.runs) return `${this.g.runs.spotGoals}/${this.g.runs.spotGoalTotal}`;
    if (q.id === 'book' && this.g.tricks) return `${this.g.tricks.count}/${this.g.tricks.total}`;
    if (q.id === 'bolts60') return `${Math.min(60, this.g.entities.counts().bolts)}/60`;
    return '';
  }
  render() {
    const el = document.querySelector('#goalList');
    el.innerHTML = GOALS.map((q) => `<li class="${this.done[q.id] ? 'done' : ''}"><i>${this.done[q.id] ? '✔' : ''}</i><span>${q.name}</span><b>${this.done[q.id] ? 'Done' : this.progress(q) || (q.reward ? `+${q.reward}` : '')}</b></li>`).join('');
    document.querySelector('#goalCount').textContent = `${this.count}/${GOALS.length}`;
  }
}
