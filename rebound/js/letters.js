// C-O-M-B-O LETTERS: four sets of five floating letters, each strung along a line through one part of town.
// Touch the first one and a 12-second clock starts; get all five before it runs out and the set is yours
// (50 bolts). Run out of time and the letters come back. The point is the line: each set teaches one way
// through its area. They wait while a session, the Crown or a delivery has the timer, and save once done.
//   · Canal fence: five letters strung along the canal-side Fence Rail. One long grind.
//   · Rail Yard: the whole length of the loading platform's steel edge.
//   · Starlite Drive-In: over the parking humps, row after row, to the screen.
//   · Rooftop Run: across the 10 m roof, up the plank and onto the 14 m roof.
import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const WORD = 'COMBO';
const TIME = 12;
export const SETS = [
  { id: 'canal', name: 'Canal Fence', area: 'the canal-side fence rail', pts: [[22, 2.0, -61.4], [34, 2.0, -61.4], [46, 2.0, -61.4], [58, 2.0, -61.4], [70, 2.0, -61.4]] },
  { id: 'yard', name: 'Rail Yard', area: 'the Rail Yard loading platform', pts: [[69, 2.2, 107.95], [78, 2.2, 107.95], [87.5, 2.2, 107.95], [97, 2.2, 107.95], [105, 2.2, 107.95]] },
  { id: 'drive', name: 'Starlite Drive-In', area: 'over the drive-in rows', pts: [[-84.3, 1.6, 104], [-84.3, 1.7, 108.75], [-84.3, 1.6, 112], [-84.3, 1.7, 115.25], [-84.3, 1.6, 120.5]] },
  { id: 'roofs', name: 'Rooftop Run', area: 'up the plank between the first two warehouse roofs', pts: [[-95, 11.5, -95.5], [-87.5, 11.5, -95.5], [-80, 12.9, -95.5], [-74.5, 14.7, -95.5], [-66, 15.5, -95.5]] },
];

function letterTex(ch, got) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.font = '900 104px Bungee, Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = '#1a1030'; g.strokeText(ch, 64, 70);
  g.fillStyle = got ? '#3ff2d6' : '#ffd23f'; g.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Letters {
  constructor(game) {
    this.g = game; this.list = SETS; this.s = { done: {} };
    this.cur = null; this.t = 0; this.time = 0; this.busy = false;
    const mats = {};
    for (const ch of new Set(WORD)) mats[ch] = new THREE.SpriteMaterial({ map: letterTex(ch, false), depthWrite: false, color: new THREE.Color(1.6, 1.6, 1.6) });
    this.sprites = SETS.map((set) => set.pts.map(([x, y, z], i) => {
      const sp = new THREE.Sprite(mats[WORD[i]]); sp.scale.setScalar(1.15); sp.position.set(x, y, z); sp.userData.base = y; game.scene.add(sp); return sp;
    }));
    this.got = SETS.map(() => [false, false, false, false, false]);
  }
  get found() { return SETS.filter((q) => this.s.done[q.id]).length; }
  get total() { return SETS.length; }

  update(dt) {
    const g = this.g, P = g.player; this.t += dt;
    // another timed thing owns the timer box: hide the letters and drop a run in progress
    const other = document.body.classList.contains('chal-on') && !this.showing;
    SETS.forEach((set, si) => this.sprites[si].forEach((sp, i) => {
      sp.visible = !this.s.done[set.id] && !this.got[si][i] && !other;
      if (sp.visible) sp.position.y = sp.userData.base + Math.sin(this.t * 2.6 + i) * 0.12;
    }));
    if (other) { if (this.cur !== null) this.reset(this.cur, false); return; }
    if (g.cine?.on || g.dlg || P.state === 'bail') { if (this.cur !== null && P.state === 'bail') this.reset(this.cur, true); return; }
    const c = V3(P.pos.x, P.pos.y + 0.8, P.pos.z);
    SETS.forEach((set, si) => {
      if (this.s.done[set.id]) return;
      set.pts.forEach((p, i) => {
        if (this.got[si][i]) return;
        const sp = this.sprites[si][i];
        if (sp.position.distanceTo(c) < 1.35) this.take(si, i);
      });
    });
    if (this.cur !== null) {
      this.time -= dt;
      const si = this.cur, word = WORD.split('').map((ch, i) => (this.got[si][i] ? ch : '_')).join(' ');
      g.hud.challengeText(true, Math.max(0, this.time), word, false, `C-O-M-B-O · ${SETS[si].name.toUpperCase()}`);
      this.showing = true;
      if (this.time <= 0) this.reset(si, true);
    }
  }
  take(si, i) {
    const g = this.g;
    if (this.cur !== null && this.cur !== si) this.reset(this.cur, false); // a letter from another set starts that one instead
    if (this.cur === null) { this.cur = si; this.time = TIME; }
    this.got[si][i] = true;
    g.audio?.collect?.(this.got[si].filter(Boolean).length * 3);
    g.fx?.burst?.(this.sprites[si][i].position.clone(), 0xffd23f, 10, 3);
    g.combo?.add?.(`Letter ${WORD[i]}`, 50, 0.2);
    if (this.got[si].every(Boolean)) {
      const set = SETS[si];
      this.s.done[set.id] = 1; this.cur = null; this.hideBox();
      g.addBolts?.(50, g.player.pos.clone()); g.celebrate?.(); g.audio?.bigCollect?.();
      g.hud.toast(`C-O-M-B-O! ${set.name} letters (+50 bolts) · ${this.found}/${this.total} sets`, 'good');
      if (this.found === this.total) g.hud.toast('Every C-O-M-B-O set spelled. You know the lines now.', 'good');
      g.save?.();
    }
  }
  reset(si, say) {
    this.got[si] = [false, false, false, false, false]; this.cur = null; this.hideBox();
    if (say) this.g.hud.toast(`Out of time: the ${SETS[si].name} letters are back. Find the line and try again.`);
  }
  hideBox() { if (this.showing) { this.g.hud.challengeText(false); this.showing = false; } }
  render() {
    const el = document.querySelector('#letterList'); if (!el) return;
    el.innerHTML = SETS.map((q) => this.s.done[q.id]
      ? `<li class="done"><i>✔</i><span>${q.name} <small>(${q.area})</small></span><b>50</b></li>`
      : `<li><i></i><span>${q.name} <small>(${q.area})</small></span><b>50</b></li>`).join('');
    document.querySelector('#letterCount').textContent = `${this.found}/${this.total}`;
  }
  serialize() { return { done: { ...this.s.done } }; }
  load(s) { this.s = { done: { ...(s?.done || {}) } }; this.got = SETS.map(() => [false, false, false, false, false]); this.cur = null; this.hideBox(); }
}
