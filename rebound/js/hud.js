// DOM HUD: combo readout, balance meter, forms, hearts, bolts, objective
// compass, prompts, dialogue, toasts, challenge timer and build panel.
const $ = (s) => document.querySelector(s);

export class HUD {
  constructor() {
    this.el = {
      hud: $('#hud'), combo: $('#combo'), comboList: $('#comboList'), comboScore: $('#comboScore'), bank: $('#bank'),
      bal: $('#balance'), balNeedle: $('#balNeedle'), hearts: $('#hearts'), bolts: $('#bolts'), tapes: $('#tapes'), score: $('#score'),
      forms: $('#forms'), obj: $('#objective'), objText: $('#objText'), arrow: $('#arrow'), prompt: $('#prompt'),
      dialog: $('#dialog'), dWho: $('#dWho'), dText: $('#dText'), dNext: $('#dNext'), toasts: $('#toasts'),
      chal: $('#challenge'), chalT: $('#chalT'), chalS: $('#chalS'), build: $('#buildPanel'), help: $('#help'),
    };
    this.toastQ = [];
  }
  show(on) { this.el.hud.classList.toggle('hidden', !on); }
  combo(c) {
    const e = this.el;
    if (!c.active) { e.combo.classList.remove('on'); return; }
    e.combo.classList.add('on');
    e.comboList.textContent = c.list.slice(-6).join(' + ');
    e.comboScore.textContent = `${Math.round(c.base).toLocaleString()} × ${Math.max(1, c.mult).toFixed(1).replace('.0', '')}`;
    e.combo.style.setProperty('--clock', Math.max(0, Math.min(1, c.clock / 2.4)));
  }
  banked(score, names, landed = true) {
    const e = this.el.bank;
    e.textContent = landed ? `+${score.toLocaleString()}` : `BAIL −${score.toLocaleString()}`;
    e.className = landed ? 'pop good' : 'pop bad';
    void e.offsetWidth; e.classList.add('go');
  }
  balance(show, v) {
    this.el.bal.classList.toggle('on', show);
    if (show) this.el.balNeedle.style.left = `${50 + Math.max(-1, Math.min(1, v)) * 48}%`;
  }
  hearts(n, max) { this.el.hearts.innerHTML = Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'full' : ''}"></i>`).join(''); }
  stats(bolts, tapes, tapesTotal, score) {
    this.el.bolts.textContent = bolts; this.el.tapes.textContent = `${tapes}/${tapesTotal}`; this.el.score.textContent = score.toLocaleString();
  }
  forms(mode, unlocked) {
    const order = [['foot', 'Foot', 'F'], ['board', 'Board', '1'], ['rubber', 'Rubber', '2'], ['heavy', 'Heavy', '3']];
    this.el.forms.innerHTML = order.map(([k, n, key]) => `<div class="form ${k} ${mode === k ? 'on' : ''} ${k !== 'foot' && !unlocked[k] ? 'locked' : ''}"><b>${key}</b><span>${k !== 'foot' && !unlocked[k] ? '???' : n}</span></div>`).join('');
  }
  objective(text, angle) {
    this.el.objText.textContent = text;
    if (angle === null || angle === undefined) this.el.arrow.style.display = 'none';
    else { this.el.arrow.style.display = ''; this.el.arrow.style.transform = `rotate(${angle}rad)`; }
  }
  prompt(text, key) {
    if (!text) { this.el.prompt.classList.remove('on'); return; }
    this.el.prompt.innerHTML = `<kbd>${key}</kbd> ${text}`; this.el.prompt.classList.add('on');
  }
  dialogue(who, text, nextLabel) {
    const d = this.el.dialog;
    if (!who) { d.classList.remove('on'); return; }
    d.classList.add('on'); this.el.dWho.textContent = who; this.el.dText.textContent = text; this.el.dNext.textContent = nextLabel || 'Continue ▸';
    d.dataset.who = who.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '');
  }
  toast(text, kind = '') {
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = text;
    this.el.toasts.appendChild(t);
    while (this.el.toasts.children.length > 3) this.el.toasts.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200);
  }
  challenge(on, t, score, goal) {
    this.el.chal.classList.toggle('on', on);
    if (!on) return;
    this.el.chalT.textContent = Math.ceil(t);
    this.el.chalS.textContent = `${Math.round(score).toLocaleString()} / ${goal.toLocaleString()}`;
    this.el.chal.classList.toggle('won', score >= goal);
  }
  build(on, info) {
    this.el.build.classList.toggle('on', on);
    if (!on || !info) return;
    this.el.build.querySelector('.piece').textContent = info.piece;
    this.el.build.querySelector('.inv').textContent = info.inv.join(' · ') || 'Inventory empty';
  }
  showHelp(on) { this.el.help.classList.toggle('on', on); if (on) clearTimeout(this._ht), this._ht = setTimeout(() => this.el.help.classList.remove('on'), 16000); }
}
