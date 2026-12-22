// DOM HUD: combo readout, balance meter, forms, hearts, bolts, objective
// compass, prompts, dialogue, toasts, challenge timer and build panel.
import { glyph, rich, glyphDevice, feel } from './glyphs.js';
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
    if (!c.active) { e.combo.classList.remove('on'); this._cKey = null; return; }
    e.combo.classList.add('on');
    // each trick is a sticker; the newest one slaps down. The score heats up as the combo grows (tiers 1-4)
    const key = c.list.length + '|' + c.list[c.list.length - 1];
    if (key !== this._cKey) { this._cKey = key; const L = c.list.slice(-5); e.comboList.textContent = '';
      L.forEach((t, i) => { const s = document.createElement('span'); s.textContent = t; if (i === L.length - 1) s.className = 'new'; if (i) e.comboList.append(' + '); e.comboList.append(s); }); }
    const base = Math.round(c.base).toLocaleString(), mult = Math.max(1, c.mult).toFixed(1).replace('.0', '');
    if (base !== this._cB || mult !== this._cM) { const up = mult !== this._cM; this._cB = base; this._cM = mult; e.comboScore.innerHTML = `<b>${base}</b> <i${up ? ' class="up"' : ''}>× ${mult}</i>`;
      const v = c.base * Math.max(1, c.mult), t = v >= 20000 ? 4 : v >= 8000 ? 3 : v >= 2500 ? 2 : 1; if (t !== this._cT) { this._cT = t; e.combo.dataset.tier = t; } }
    if (!this._run) e.combo.style.setProperty('--clock', Math.max(0, Math.min(1, c.clock / 2.4)));
  }
  hype(v, show, burn = null) {
    const e = this._hypeEl || (this._hypeEl = $('#hype')); if (!e) return;
    const full = v >= 1;
    e.classList.toggle('show', show || v > 0.02);
    // lit: the bar glows and shows how much burn time is left
    e.style.setProperty('--hype', Math.max(0, Math.min(1, burn ?? v)).toFixed(3));
    const some = v > 0.08; if (some !== this._hypeSome) { this._hypeSome = some; document.body.classList.toggle('hype-some', some); }
    if (full !== this._hypeFull) { this._hypeFull = full; e.classList.toggle('full', full); document.body.classList.toggle('hype-full', full); }
  }
  banked(score, names, landed = true) {
    const e = this.el.bank;
    e.textContent = landed ? `+${score.toLocaleString()}` : `BAIL −${score.toLocaleString()}`;
    e.className = landed ? 'pop good' : 'pop bad';
    void e.offsetWidth; e.classList.add('go');
  }
  // the run meter: the combo clock turns orange while Kip is off the board mid-combo
  // THE CONTROLS PANEL (left side): what the buttons do right now, for the device in hand. On unless
  // Settings turns it off; a fall on the Opening Line flashes it (and shows it even when it's off).
  ctrls(p, show) {
    const e = this._ctrlEl || (this._ctrlEl = $('#ctrls')); if (!e) return;
    const on = show && (this.ctrlsOn !== false || this._flashT > performance.now());
    if (on !== this._ctrlVis) { this._ctrlVis = on; e.classList.toggle('on', on); }
    if (!on) return;
    const st = p.state, m = p.mode;
    const ctx = st === 'pipe' ? 'pipe' : ['grind', 'manual', 'perch', 'skitch', 'lip'].includes(st) ? 'balance' : m === 'board' ? (st === 'air' ? 'boardAir' : 'board') : m === 'foot' ? (st === 'air' ? 'footAir' : 'foot') : m;
    const board = p.unlocked.board, key = ctx + glyphDevice() + feel() + (p.carrying ? 'c' : '') + (board ? '' : 'n');
    if (key === this._ctrlKey) return; this._ctrlKey = key;
    const g = glyph, touch = glyphDevice() === 'touch';
    const move = touch ? 'Left thumb' : g('move');
    const L = {
      foot: [[move, 'run'], [g('jump'), 'hop · <b>hold</b> for a big jump'], [g('jump') + ' ' + g('jump'), 'double jump'], [move, 'into a drainpipe: climb'], board && [g('form1'), 'hop on the board'], [g('trick'), 'spin attack'], [g('grind'), 'slide'], [g('grab'), p.carrying ? 'throw Moxie' : 'pick up · talk · read']],
      footAir: [[g('jump'), 'double jump'], [g('jump'), 'at a wall: wall jump'], [move, 'at a drainpipe: grab on'], [g('grind'), 'ground pound'], board && [g('form1'), 'board, mid-air']],
      pipe: [[move, 'up / down: climb'], ['top', 'pull onto the roof'], [g('jump'), 'kick off the wall'], [g('grind'), 'let go']],
      board: [[g('sprint'), 'push'], [g('jump'), feel() && !touch ? 'hold, let go: ollie' : 'ollie'], [g('grind'), 'grind a rail'], [g('manual'), 'manual'], [move, 'steer'], [g('foot'), 'hop off']],
      boardAir: [[g('trick'), 'flip trick'], [g('grab'), 'grab trick'], [feel() && !touch ? g('formPrev') + ' ' + g('formNext') : move, 'spin'], [g('grind'), 'grind on landing'], [g('jump'), 'at a wall: wallplant']],
      balance: [[move, 'keep the needle centred'], [g('jump'), 'pop off'], [g('trick'), 'switch it up']],
      sticky: [[move, 'crawl'], [g('jump'), 'leap off'], [g('grind'), 'let go · swing'], [g('foot'), 'put the goo away']],
      rubber: [[g('jump'), 'boing'], [g('grind'), 'dive'], [g('foot'), 'back on foot']],
      heavy: [[move, 'roll'], [g('grind'), 'meteor slam'], [g('foot'), 'back on foot']],
      crystal: [[g('jump') + ' held', 'glide'], [g('manual'), 'aim the beam'], [g('foot'), 'back on foot']],
    }[ctx] || [];
    e.innerHTML = '<h4>CONTROLS</h4>' + L.filter(Boolean).map(([k, v]) => `<div><span class="k">${k}</span><span>${v}</span></div>`).join('');
  }
  ctrlsFlash() {
    this._flashT = performance.now() + 5000; this._ctrlKey = null;
    const e = $('#ctrls'); if (!e) return; e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash');
    clearTimeout(this._cft); this._cft = setTimeout(() => e.classList.remove('flash'), 5000);
  }
  run(k) {
    const on = k > 0; if (on !== this._run) { this._run = on; this.el.combo.classList.toggle('run', on); }
    if (on) this.el.combo.style.setProperty('--clock', Math.max(0, Math.min(1, k)).toFixed(3));
  }
  balance(show, v, vertical = false) {
    this.el.bal.classList.toggle('on', show);
    this.el.bal.classList.toggle('vert', vertical);
    if (!show) return;
    const k = Math.max(-1, Math.min(1, v)) * 48;
    if (vertical) { this.el.balNeedle.style.left = ''; this.el.balNeedle.style.top = `${50 - k}%`; }
    else { this.el.balNeedle.style.top = ''; this.el.balNeedle.style.left = `${50 + k}%`; }
  }
  hearts(n, max) { this.el.hearts.innerHTML = Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'full' : ''}"></i>`).join(''); }
  stats(bolts, tapes, tapesTotal, score) {
    this.el.bolts.textContent = bolts; this.el.tapes.textContent = `${tapes}/${tapesTotal}`; this.el.score.textContent = score.toLocaleString();
  }
  forms(mode, unlocked) {
    this._formsArgs = [mode, unlocked];
    const order = [['foot', 'Foot', 'foot'], ['board', 'Board', 'form1'], ['rubber', 'Rubber', 'form2'], ['heavy', 'Heavy', 'form3'], ['sticky', 'Sticky', 'form4'], ['crystal', 'Crystal', 'form5']];
    this.el.forms.innerHTML = order.map(([k, n, act]) => `<div class="form ${k} ${mode === k ? 'on' : ''} ${k !== 'foot' && !unlocked[k] ? 'locked' : ''}"><b>${glyph(act)}</b><span>${k !== 'foot' && !unlocked[k] ? '???' : n}</span></div>`).join('');
  }
  objective(text, angle) {
    this.el.objText.textContent = text;
    if (angle === null || angle === undefined) this.el.arrow.style.display = 'none';
    else { this.el.arrow.style.display = ''; this.el.arrow.style.transform = `rotate(${angle}rad)`; }
  }
  prompt(text) {
    if (!text) { this.el.prompt.classList.remove('on'); this._prompt = null; return; }
    const k = text + '|' + glyphDevice();
    if (k !== this._prompt) { this.el.prompt.innerHTML = `${glyph('grab')} ${rich(text)}`; this._prompt = k; }
    this.el.prompt.classList.add('on');
  }
  dialogue(who, text, nextLabel, skipLabel) {
    const d = this.el.dialog;
    document.body.classList.toggle('dlg-open', !!who);
    if (!who) { d.classList.remove('on'); this._dlgArgs = null; return; }
    this._dlgArgs = [who, text, nextLabel, skipLabel];
    d.classList.add('on'); this.el.dWho.textContent = who === '~' ? '' : who; this.el.dText.innerHTML = rich(text); this.el.dNext.innerHTML = `${glyph('jump')} ${rich(nextLabel || 'Continue')}`;
    d.dataset.who = who === '~' ? 'narrator' : who.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '');
    const sk = document.getElementById('dSkip'); if (sk) sk.innerHTML = rich(`{pause} ${skipLabel || 'Skip intro'}`);
  }
  // Hold toasts for a while (the title card after the Opening Line): what comes in waits, then drips out one at a
  // time. While quiet() (the opening has the floor) the rewards ('good' toasts: a goal, a cheer) wait too; plain
  // feedback like a bail still shows. o.now posts at once (the line's own hints); o.front jumps the queue.
  // Game time (tickToasts runs in the game step), so a pause holds it too.
  holdToasts(sec) { this._hold = Math.max(this._hold || 0, sec); }
  tickToasts(dt) {
    if ((this._hold || 0) > 0) { this._hold -= dt; return; }
    const q = this._toastQ; if (!q || !q.length || this.quiet?.()) return;
    const [text, kind] = q.shift(); this._post(text, kind); if (q.length) this._hold = 1.1;
  }
  toast(text, kind = '', o = {}) {
    const q = this._toastQ || (this._toastQ = []);
    if (!o.now && ((this._hold || 0) > 0 || q.length || (kind === 'good' && this.quiet?.()))) {
      if (o.front) { let i = 0; while (i < q.length && q[i][2]) i++; q.splice(i, 0, [text, kind, true]); } else q.push([text, kind]); // front ones keep their own order
      return;
    }
    this._post(text, kind);
  }
  _post(text, kind) {
    for (const o of this.el.toasts.children) if (o._text === text && !o.classList.contains('out')) return; // no repeats on screen
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = rich(text); t._text = text;
    this.el.toasts.appendChild(t);
    while (this.el.toasts.children.length > 3) this.el.toasts.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200);
  }
  challenge(on, t, score, goal) {
    if (!on) { this.challengeText(false); return; }
    this.challengeText(true, t, `${Math.round(score).toLocaleString()} / ${goal.toLocaleString()}`, score >= goal, 'CANAL SESSION');
  }
  // the same timer box for the rival sessions: free text instead of score/goal
  // toasts drop below the challenge box when they would cover it (measured, so it holds at any size/zoom)
  placeToasts(on, changed = false) {
    const ts = document.getElementById('toasts'); if (!ts) return;
    const now = performance.now();
    if (!changed && on === this._tsOn && now - (this._tsT || 0) < 400) return;
    this._tsOn = on; this._tsT = now;
    ts.style.top = '';
    if (!on) return;
    const c = this.el.chal.getBoundingClientRect(), r = ts.getBoundingClientRect();
    if (!c.width || c.right <= r.left || c.left >= r.right || c.bottom <= r.top) return;
    // #toasts is zoomed by --uiz like every HUD child, so its own top is in zoomed pixels
    const par = ts.offsetParent || document.body, pr = par.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).getPropertyValue('--uiz')) || 1;
    ts.style.top = `${(c.bottom - pr.top + 6) / z}px`;
  }
  challengeText(on, t, text, won, label, how = '') {
    this.el.chal.classList.toggle('on', on);
    const h = document.getElementById('chalHow');
    if (h) { if (!on) how = ''; if (how !== this._how) { h.innerHTML = how; h.classList.toggle('on', !!how); this._how = how; } }
    document.body.classList.toggle('chal-on', on);
    if (!on) { this.placeToasts(false); return; }
    this.el.chalT.textContent = Math.ceil(t);
    this.el.chalS.textContent = text;
    this.el.chal.querySelector('small').textContent = label;
    this.el.chal.classList.toggle('won', !!won);
    this.placeToasts(true, how !== this._howPlaced || label !== this._labPlaced); // after the text: its height counts
    this._howPlaced = how; this._labPlaced = label;
  }
  build(on, info) {
    this.el.build.classList.toggle('on', on);
    if (!on || !info) return;
    this.el.build.querySelector('.piece').textContent = info.piece;
    this.el.build.querySelector('.inv').textContent = info.inv.join(' · ') || 'Inventory empty';
    this.el.build.classList.toggle('broke', !!info.buy && !info.afford);
    this._buy = !!info.buy;
    this.buildKeys();
  }
  buildKeys() {
    const rows = [[glyph('move'), 'move cursor'], [glyph('jump'), this._buy ? 'buy & place' : 'place'], [glyph('rotL') + glyph('rotR'), 'rotate'],
      [glyph('trick'), 'next piece'], [glyph('grind'), 'remove'], [glyph('grab'), 'done']];
    $('#buildKeys').innerHTML = rows.map(([g, t]) => `<li>${g} ${t}</li>`).join('');
  }
  // Re-render every control hint for the active device.
  refreshDevice() {
    if (this._formsArgs) this.forms(...this._formsArgs);
    if (this._dlgArgs) this.dialogue(...this._dlgArgs);
    this._prompt = null;
    this.buildKeys();
    const help = glyphDevice() === 'touch' ? [
      `Left thumb: move · drag on the right: camera`,
      `${glyph('jump')} jump / ollie · ${glyph('trick')} flip · ${glyph('grab')} grab / carry Moxie`,
      `${glyph('grind')} grind & wallride · ${glyph('manual')} manual / lip trick at a coping · ${glyph('sprint')} push`,
      `${glyph('form1')} board · ${glyph('form4')} sticky · ${glyph('form5')} crystal · ${glyph('foot')} hop off`,
      `On foot: hold ${glyph('jump')} for a big jump · run into a drainpipe to climb a building`,
    ] : [
      `${glyph('move')} move · ${glyph('look')} camera · ${glyph('sprint')} sprint / push`,
      feel() ? `On the board: hold ${glyph('jump')} to crouch, let go to ollie (longer = higher) · ${glyph('formPrev')}/${glyph('formNext')} spin in the air · flick ${glyph('move')} up-down: manual (down-up: nose manual) · ${glyph('sprint')} on a vert landing: revert`
        : `${glyph('jump')} jump / ollie — hold for height, tap again on foot to double jump`,
      `On foot: hold ${glyph('jump')} for a big jump (tap: a short hop) · push ${glyph('move')} into a drainpipe to climb a building`,
      `${glyph('form1')} Board · ${glyph('foot')} hop off · forms switch any time, even mid-air`,
      `Sticky (${glyph('foot')} again on foot): grab walls &amp; ceilings · ${glyph('grind')} in the air swings from hooks &amp; rails · ${glyph('jump')} leaps off`,
      `Crystal (${glyph('formPrev')}/${glyph('formNext')} cycle): hold ${glyph('jump')} falling to glide · ${glyph('manual')} stand &amp; aim the light beam · land soft or it shatters`,
      `${glyph('trick')} flip trick / spin attack · ${glyph('grab')} grab trick / carry &amp; throw Moxie`,
      `${glyph('grind')} grind near rails · wallride into walls · slide / ground pound on foot`,
      `${glyph('manual')} manual — keeps a combo alive between tricks; press again to step off and bank`,
      `HYPE full: ${glyph('trick')}+${glyph('grab')} in the air for a special · ${glyph(feel() ? 'sprint' : 'grind')} right after a quarter-pipe landing = revert`,
      `hold ${glyph('grind')} while rolling = powerslide`,
      `${glyph('manual')} at the top of a quarter pipe: lip trick (stick picks it) · ${glyph('jump')} drops back in · ${glyph('jump')} as you hit a wall: wallplant`,
      `Mid-combo, ${glyph('foot')} hops off: run, climb, then ${glyph('foot')} again before the orange meter empties = Caveman (jump first for an Air Caveman)`,
      `${glyph('grind')} coming down on a hydrant, bollard or bin: post spin (${glyph('move')} balances, ${glyph('trick')} reverses) · ${glyph('grab')} behind the scrap van: skitch, ${glyph('grab')} again to slingshot`,
      `${glyph('sprint')} just after leaving a quarter pipe: transfer over the lip (a spine: Spine Transfer) · ${glyph('sprint')} over a ramp dropping away: Acid Drop`,
      `Land square for a Perfect Landing; land past 45° off and it's Sloppy (speed lost) · HYPE full: it lights up for about 25 s and specials are free`,
      `${glyph('focus')} Focus: half-speed time while the HYPE meter lasts`,
    ];
    $('#helpList').innerHTML = help.map((h) => `<li>${h}</li>`).join('');
    const rows = [
      ['Move / steer', 'move'], ['Camera', 'look'], ['Recentre camera', 'camReset'], [feel() ? 'Jump · Ollie: hold to crouch, let go to pop (longer = higher)' : 'Jump · Ollie (hold = higher)', 'jump'],
      ...(feel() ? [['Spin left / right in the air (on the board)', 'formPrev', 'formNext'], ['Manual: flick the stick up then down (down then up: nose manual)', 'move']] : []),
      ['Flip trick · Spin attack · Switch grind', 'trick'], ['Grab trick · Pick up/throw Moxie · Talk (hold: recall Moxie)', 'grab'],
      ['Grind · Wallride · Slide · Ground pound · Dive', 'grind'], ['Revert (right after a quarter-pipe landing)', feel() ? 'sprint' : 'grind'],
      ['Powerslide (hold while rolling; let go with the stick held to cut a turn)', 'grind'],
      ['Manual (stick forward = nose manual; press again to step off)', 'manual'], ['Lip trick (at the top of a quarter pipe; stick picks it, Jump drops in)', 'manual'], ['Wallplant (as you hit a wall in the air)', 'jump'], ['Sprint · Push · Transfer (just off a quarter pipe) · Acid Drop', 'sprint'],
      ['Big jump: on foot, hold for a big jump (tap: a short hop)', 'jump'], ['Climb a drainpipe (push into it on foot; stick up/down, Jump kicks off, Grind lets go)', 'move'],
      ['Caveman: hop off mid-combo, then back on before the run meter empties', 'foot'], ['Post spin (coming down on a hydrant, bollard or bin)', 'grind'], ['Skitch the scrap van (from behind on the board; again to let go)', 'grab'], ['Focus: half-speed time, burns HYPE', 'focus'],
      ['Special trick (in the air, HYPE meter full)', 'trick', 'grab', 'special'],
      ['Board form', 'form1'], ['Rubber form', 'form2'], ['Heavy form', 'form3'], ['Hop off (on foot)', 'foot'], ['Sticky form (on foot) · Grind in the air to swing', 'form4'], ['Crystal form (cycle with LB/RB) · LT: stand still and aim', 'formPrev', 'formNext', 'form5'], ['Cycle forms', 'formPrev', 'formNext'],
      ['Build (Playground)', 'build'], ['Pause · Replay & photo mode is in the pause menu', 'pause'],
    ];
    $('#ctlBody').innerHTML = rows.map(([n, a, b, tch]) => `<tr><td>${n}</td><td class="c-pad">${glyph(a, 'pad')}${b ? (tch ? ' + ' : ' ') + glyph(b, 'pad') : ''}</td><td class="c-touch">${tch ? glyph(tch, 'touch') : glyph(a, 'touch') + (b ? ' ' + glyph(b, 'touch') : '')}</td></tr>`).join('');
    const d = glyphDevice();
    const nav = d === 'touch' ? '<span>Tap to choose</span>'
      : `<span>${glyph('dpad')} choose</span><span>${glyph('ok')} select</span><span>${glyph('back')} back</span>`;
    document.querySelectorAll('.navhint').forEach((e) => { e.innerHTML = nav; });
  }
  showHelp(on) { this.el.help.classList.toggle('on', on); if (on) clearTimeout(this._ht), this._ht = setTimeout(() => this.el.help.classList.remove('on'), 16000); }
}
