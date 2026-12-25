// Options. What there is to change and what each change does is options.js; this is how it looks: a page for each sort of thing, and beside it somebody
// showing what the one you are on does, there and then. A row is a line in ROWS. To add one: a line here, a line in DEF, and something in SHOW.
import * as O from './options.js';
import { DEF, SEATS } from './options.js';
import { bout } from './menubout.js';
import { picture, ACTS } from './menupads.js';
import { padPage, look, tick, noPad } from './menupad.js';
import { DIFFS } from './data.js';
import { Teller } from './babble.js';
import { el, $ } from './menu.js';
import { hum, lead } from './padfeel.js';
const pct = (v) => Math.round(v * 100) + '%',
  ONOFF = [[0, 'Off'], [1, 'On']]; // prettier-ignore
// k: the setting. t: what it is called. d: what it does, if that is not plain. r: from, to, by. s: [value, word]. g: what it is now, when that is worked out
// at: only on these ('kb', 'pad', 'touch'), or when
const ROWS = {
  sound: [
    { k: 'music', t: 'Music', r: [0, 1, 0.05] },
    { k: 'sfx', t: 'Effects', r: [0, 1, 0.05] },
    { k: 'voice', t: 'Voices', r: [0, 1, 0.05] },
    { k: 'setMono', t: 'Both ears the same', d: 'Everything comes from both sides, so nothing is lost on one ear.', s: ONOFF },
    { k: 'see', t: 'Show sounds', d: 'An arrow points at whoever is making a warning. Other sounds are written down.', s: ONOFF },
    { k: 'hear', t: 'Sound the marks', d: 'A double knock when you stand in one. Then a tick when it is time: high to parry, low to dash.', s: ONOFF },
  ],
  picture: [
    { k: 'full', t: 'Whole screen', s: [[0, 'In a window'], [1, 'Whole screen']], g: () => (document.fullscreenElement ? 1 : 0), at: () => !!document.fullscreenEnabled },
    { k: 'setSharp', t: 'Drawn', d: 'By itself: as finely as this machine can keep up with.', s: [[0, 'By itself'], [1, 'Finest'], [2, 'Soft and quick']] },
    { k: 'setFps', t: 'Pictures a second', d: 'Thirty is easier on a battery. The fight itself does not change.', s: [[60, 'Sixty'], [30, 'Thirty']] },
    { k: 'still', t: 'Movement', d: 'Less: no shaking, no sliding, no flicker, and nothing is thrown about.', s: [[0, 'All of it'], [1, 'Less']], g: (o) => (O.still(o) ? 1 : 0) },
    { k: 'shake', t: 'Shake', r: [0, 1, 0.1] },
    { k: 'flash', t: 'Red when you are hurt', r: [0, 1, 0.1] },
    { k: 'setHudOn', t: 'Health and the rest', d: 'Hidden: you sag when there is not much of you left, and the edge goes red.', s: [[1, 'Shown'], [0, 'Hidden']] },
    { k: 'setHud', t: 'How big that is', r: [0.8, 1.5, 0.1] },
  ],
  fight: [
    { k: 'diff', t: 'The water', d: (o) => DIFFS[o.diff].desc, s: ['tide', 'swim', 'abyss'].map((k) => [k, DIFFS[k].name]) },
    { k: 'parry', t: 'Room to parry in', d: 'The gold part is when a parry works. Press as it lands and see.', s: [[1, 'As made'], [1.4, 'Wide'], [2, 'Very wide']] },
    { k: 'speed', t: 'Speed', d: 'How fast all of it goes. The clock that times you slows down too.', r: [0.7, 1, 0.05] },
    { k: 'setAim', t: 'Help with aim', d: (o) => ['You cut where you are pushing, or facing.', 'Without a mouse, your cut finds whoever is near.', 'With a mouse as well, it finds whoever is near where you point.'][o.setAim], s: [[0, 'None'], [1, 'As made'], [2, 'More']] },
    { k: 'setLatch', t: 'Holding the sword up', d: 'Press: it stays up until you press again, or do something else. A press is always a parry too.', s: [[0, 'Hold'], [1, 'Press']] },
    { k: 'setDmg', t: 'Say how much', d: 'A number for every blow you land.', s: ONOFF },
    { k: 'setLeave', t: 'If you click away', s: [[1, 'Stop and wait'], [0, 'Carry on']], at: (dev) => dev !== 'touch' },
  ],
  read: [
    { k: 'text', t: 'Size of words', s: [[1, 'As made'], [1.18, 'Large'], [1.36, 'Larger']] },
    { k: 'said', t: 'Speech', s: [[1, 'As it is said'], [0, 'All at once']] },
    { k: 'setStory', t: 'Pages of story', d: 'Skipped: straight on to whatever comes next. People still talk to you, and you can still ask them things.', s: [[1, 'Shown'], [0, 'Skipped']] },
    { k: 'marks', t: 'Marks on the ground', d: 'Patterned: gold ones are plain and pale, red ones are dark and crossed out.', s: [[0, 'By colour'], [1, 'Patterned']] },
  ],
  glass: [
    { k: 'hand', t: 'Fight with', d: 'One thumb: slide to walk, tap to cut, tap as gold lands to parry, flick to dash.', s: [['right', 'Right thumb'], ['left', 'Left thumb'], ['one', 'One thumb']] },
    { k: 'btn', t: 'Size of the buttons', r: [0.8, 1.4, 0.1] },
    { k: 'swipe', t: 'Tap and swipe', d: 'Between the buttons, a tap cuts and a swipe dashes.', s: ONOFF },
    { k: 'buzz', t: 'Buzz', r: [0, 1, 0.1] },
  ],
  pad: [
    { k: 'pads', t: 'Pictures of the buttons', s: [[-1, 'Match the pad'], [0, '\ue000\ue001\ue002\ue003'], [1, '\ue020\ue021\ue022\ue023'], [2, '\ue040\ue041\ue042\ue043'], [3, '\ue060']], say: ['Match the pad', 'A, B, X, Y', 'Shapes', 'B, A, Y, X', 'By where they are'] },
    { k: 'stick', t: 'Walk with', s: [[0, 'Left stick'], [1, 'Right stick']] },
    { k: 'cpOther', t: 'The other stick', d: (o) => ['You face the way it is pushed.', 'Push it, and you dash that way. Let it come back before the next.', 'It turns people round in menus, and that is all.'][o.cpOther], s: [[0, 'Aims'], [1, 'Dashes'], [2, 'Nothing']] },
    { k: 'cpCross', t: 'The cross', d: (o) => ['In a fight it walks. In a menu it always goes about.', 'Up, right, down and left are your first four arts, in the order you ate them.', 'In a fight, nothing. In a menu it goes about.'][o.cpCross], s: [[0, 'Walks'], [1, 'Picks an art'], [2, 'Nothing']] },
    { k: 'cpDead', t: 'A stick begins at', d: 'If you walk when nobody is touching it, more. The ring in the picture is where it begins, and the dot is where it is.', r: [0.05, 0.5, 0.05] },
    { k: 'cpFull', t: 'And is all the way at', d: 'From here on it is as fast as you go.', r: [0.6, 1, 0.05] },
    { k: 'cpTrig', t: 'A trigger counts at', d: 'Less, and it goes off sooner. The line across it in the picture is where.', r: [0.1, 0.9, 0.1] },
    { k: 'cpHalf', t: 'Yes and no in menus', d: 'On the left half: the trigger is yes, the shoulder is no, and the cross turns the page.', s: [[0, 'Where they are'], [1, 'On the left half']] },
    { k: 'buzz', t: 'Buzz', d: 'How hard, in a pad that can. At nothing it never does.', r: [0, 1, 0.1] },
    { k: 'pfTrig', t: 'Buzz in the triggers', d: 'Some pads have two more motors there. The rest take no notice.', s: ONOFF },
    { k: 'pfMenu', t: 'Buzz in menus', d: 'A light touch as you move, and a little more when you choose.', s: ONOFF },
    { k: 'pfMarks', t: 'Feel the marks', d: 'A double knock when you stand in one, and then one more when it is time. In the right hand, parry. In the left, dash.', s: ONOFF },
  ],
}; // prettier-ignore
const TABS = [['sound', 'Sound'], ['picture', 'Picture'], ['keys', 'Controls'], ['fight', 'The fight'], ['read', 'Reading'], ['copy', 'This copy']], // prettier-ignore
  FIELD = { sound: 'dusk', picture: 'sun', keys: 'sea', fight: 'weir', read: 'rose', copy: 'gold' };
// blows for showing things with. Real ones, slowed down or made larger so that they can be seen
export const GOLD = [{ pre: 0.55, shape: { t: 'arc', r: 3.6, a: 2.2 }, dmg: 8, lunge: 0.5, rec: 0.9 }],
  RED = [{ pre: 0.5, shape: { t: 'disc', r: 2.7 }, red: 1, dmg: 8, rec: 1 }],
  NEAR = { you: [0, 1.15], them: [0, -1.05] };

export class Options {
  // c: { opt, A, I, title() puts the difficulty on the title right, ship, gone(): it has been closed }
  constructor(menu, c) {
    Object.assign(this, { m: menu, c, dev: null, msg: '' });
    this.tell = new Teller();
    menu.add('options', {
      name: 'Options',
      field: (t) => FIELD[t],
      leaf: () => 'half',
      tabs: () => TABS.map(([id, name]) => ({ id, name })),
      body: (box, tab) => this.page(box, tab),
      view: (k, tab) => this.view(k, tab),
      foot: () => this.foot(),
      every: (dt, i) => this.every(dt, i),
      back: () => (O.busy() ? (O.cancelAsk(), true) : false),
      out: () => this.out(),
    });
    // Escape leaves the whole screen without asking anybody
    document.addEventListener('fullscreenchange', () => menu.on && menu.d.id === 'options' && this.sync());
    // something was changed, here or on another pad
    O.onChange((k) => {
      if (!menu.on || !menu.d || menu.d.id !== 'options') return;
      if (k === null) return menu.tab === 'keys' ? menu.draw() : undefined;
      this.sync();
      this.did(k);
    });
  }
  get o() {
    return this.c.opt;
  }
  sync() {
    (this.draws || []).forEach((f) => f());
  }
  page(box, tab) {
    this.draws = [];
    this.tab = tab;
    // while everything is held still the music is in the next room (audio.js hush). Not while you are asking how loud it is
    this.c.A.hush(tab !== 'sound' && this.c.paused());
    if (tab === 'keys') return this.keys(box);
    if (tab === 'copy') return this.copy(box);
    box.append(...ROWS[tab].filter((R) => !R.at || R.at(this.c.I.device)).map((R) => this.row(R)), this.undo(tab));
    // somewhere to feel the difference
    if (tab === 'fight') box.lastChild.append(this.m.btn('yard', 'Try it in the practice yard', () => this.m.open('practice'), { id: 'o-yard' })); // prettier-ignore
    // the way in is what it is set to, and not whatever button comes first
    const f = box.querySelector('input,[aria-pressed=true]');
    if (f) f.dataset.first = 1;
  }
  // one line: a name, something to move, and what it does
  row(R) {
    const { o, c } = this,
      id = 'op-' + R.k,
      row = el('div', 'setrow'),
      name = el('b', '', R.t);
    name.id = id;
    row.append(name);
    if (R.r) {
      const [a, b, by] = R.r,
        box = el('div', 'setrg'),
        i = el('input'),
        out = el('output'),
        put = (v) => this.set(R.k, Math.round(Math.max(a, Math.min(b, v)) * 100) / 100),
        step = (s, d, t) => {
          const q = el('button', 'setst', s);
          q.tabIndex = -1;
          q.setAttribute('aria-label', `${R.t}, ${t}`);
          q.onclick = () => (this.m.seen(i), put(o[R.k] + d * by));
          return q;
        };
      Object.assign(i, { className: 'setin', type: 'range', min: a, max: b, step: by, id: 'o-' + R.k });
      i.dataset.k = R.k;
      i.setAttribute('aria-labelledby', id);
      i.oninput = () => put(+i.value);
      this.draws.push(() => {
        i.value = o[R.k];
        i.style.setProperty('--v', (o[R.k] - a) / (b - a));
        out.textContent = pct(o[R.k]);
        i.setAttribute('aria-valuetext', out.textContent);
      });
      box.append(step('−', -1, 'less'), i, step('+', 1, 'more'), out);
      row.append(box);
    } else {
      const g = el('div', 'setseg');
      g.id = 'o-' + R.k;
      g.setAttribute('role', 'group');
      g.setAttribute('aria-labelledby', id);
      R.s.forEach(([v, t], n) => {
        const b = el('button', '', t);
        if (R.say) b.setAttribute('aria-label', R.say[n]);
        b.dataset.k = R.k;
        b.onclick = () => (c.A.start(), c.A.play('ui'), this.set(R.k, v));
        this.draws.push(() => b.setAttribute('aria-pressed', String((R.g ? R.g(o) : o[R.k]) === v)));
        g.append(b);
      });
      row.append(g);
    }
    if (R.d) {
      const p = el('p');
      this.draws.push(() => (p.textContent = typeof R.d === 'function' ? R.d(o) : R.d));
      row.append(p);
    }
    this.draws.slice(-9).forEach((f) => f());
    return row;
  }
  set(k, v) {
    if (k === 'full') return this.full(v);
    O.set(k, v);
    if (k === 'diff') this.c.title();
  }
  async full(v) {
    try {
      await (v ? document.documentElement.requestFullscreen() : document.exitFullscreen());
    } catch (e) {
      this.cap(this.c.I.device === 'pad' ? 'A browser will not do that for a pad. F11 on the keyboard does it, or pressing this with a mouse.' : 'This window is not allowed to fill the screen. Your browser may have a button that can.'); // prettier-ignore
    }
    this.sync();
  }
  // back to how they were made: one page, or everything
  undo(tab) {
    const L = tab === 'keys' ? (this.dev === 'touch' ? ROWS.glass : this.dev === 'pad' ? ROWS.pad : []) : ROWS[tab],
      name = { sound: 'these', picture: 'these', fight: 'these', read: 'these', keys: { kb: 'the keys', pad: 'the pad', touch: 'the glass' }[this.dev] }[tab]; // prettier-ignore
    return this.m.line(
      this.m.btn('undo', `Put ${name} back`, () =>
        this.m.ask('As they were made?', 'Everything on this page goes back to how it came. The other pages stay as they are.', 'Put them back', 'Leave them', () => { // prettier-ignore
          for (const { k } of L) if (k in DEF) this.o[k] = DEF[k];
          if (tab === 'keys' && this.dev !== 'touch') O.unbind(this.dev);
          if (tab === 'keys' && this.dev === 'touch') this.o.setGlass = null;
          this.all();
        }),
        { c: 'setalt', id: tab === 'keys' ? 'keyr' : 'o-undo' }), // prettier-ignore
    );
  }
  all() {
    O.set('music', this.o.music);
    this.c.title();
    this.c.A.play('ok');
    this.msg = '';
    this.m.draw();
  }
  // ------------------------------------------------------------ which button does what
  keys(box) {
    const { m, c } = this,
      I = c.I;
    if (!this.dev) this.dev = I.device;
    const seg = el('div', 'setseg'),
      say = el('p', 'setsaid', this.msg || HOW[this.dev]),
      art = el('div', 'setart'),
      list = el('div', 'setbinds');
    [['kb', 'Keys and mouse'], ['pad', 'Pad'], ['touch', 'Glass']].forEach(([d, t]) => {
      const b = m.btn('dev_' + d, t, () => ((this.dev = d), (this.msg = ''), O.cancelAsk(), m.draw()), { on: this.dev === d });
      b.className = '';
      seg.append(b);
    }); // prettier-ignore
    seg.id = 'o-dev';
    say.id = 'setsaid';
    say.setAttribute('role', 'status');
    const d = this.dev,
      P = d === 'pad' && padPage(this),
      rows = d === 'touch' ? (this.o.hand === 'one' ? [] : SEATNAME.map((t, i) => [i, t])) : ACTS.filter(([a]) => I.binds[d][a]);
    for (const [a, t] of rows) {
      const seat = d === 'touch',
        act = seat ? (this.o.setGlass || SEATS)[a] : a,
        b = m.btn(`${d}.${act}`, null, () => (seat ? this.swap(a) : this.ask(d, a)), { c: '' });
      b.className = 'setbind';
      b.dataset.bind = `${d}.${a}`;
      b.append(el('b', '', t));
      const w = el('span');
      if (seat) w.append(el('kbd', '', WORD[act]));
      else
        for (const c0 of I.binds[d][a]) w.append(el('kbd', d === 'pad' ? 'pic' : '', d === 'pad' ? I.picOf(c0) : I.nameOf(c0)));
      b.append(w);
      b.setAttribute('aria-label', `${t}: ${I.words(w.textContent && [...w.children].map((q) => q.textContent).join(', '))}`);
      if (P) {
        const q = el('div', 'cpbind'),
          n = m.btn(`${d}+${act}`, '+', () => this.ask(d, a, 1), { c: 'cpand' });
        n.setAttribute('aria-label', `${t}: a second button`);
        q.append(b, n);
        list.append(q);
      } else list.append(b);
    }
    this.drawn = (w) => picture(d, { I, opt: this.o, w, press: (a) => list.querySelector(`[data-bind="${d}.${a}"]`)?.click() });
    art.append(this.drawn());
    if (P) art.classList.add('cpart');
    box.append(seg, ...(P ? [P[0]] : []), art, say, ...(P ? [P[1]] : []), list, ...(d === 'kb' ? [] : ROWS[d === 'pad' ? 'pad' : 'glass'].map((R) => this.row(R))), ...(P ? [P[2]] : []), this.undo('keys')); // prettier-ignore
    box.lastChild.append(m.btn('how', 'What they are for', () => m.open('how'), { id: 'o-how' }));
  }
  // the next thing pressed is for this
  ask(d, a, second = 0) {
    const { m, c } = this,
      at = `[data-bind="${d}.${a}"]`,
      name = ACTS.find((q) => q[0] === a)[1];
    if (d === 'pad' && !c.I.padsOf().length) return this.said(noPad());
    O.ask(d, a, (r) => {
      if (r === undefined) return;
      const who = r && r.lost && ACTS.find((q) => q[0] === r.lost)[1],
        n = (q) => (d === 'pad' ? c.I.picOf(q) : c.I.nameOf(q));
      this.msg = !r
        ? 'Nothing was changed.'
        : who
          ? `${n(r.c)} was ${who}. Now it is ${name}, and ${who} is ${r.now.slice(0, 2).map(n).join(' or ')}.`
          : second && !c.I.binds[d][a].includes(r.c)
            ? `${n(r.c)} is not ${name} any more.`
            : `${n(r.c)} is ${name} now.`;
      if (m.on && m.d.id === 'options') (m.draw(), see(document.activeElement));
      O.say(this.msg);
    }, second); // prettier-ignore
    const b = $('mn-b').querySelector(at);
    b.classList.add('ask');
    b.lastChild.replaceChildren(el('kbd', '', d === 'kb' ? 'Press a key' : 'Press a button'));
    this.said(d === 'kb' ? 'Press the key or the mouse button you would like. Escape leaves it as it is.' : `${second ? 'Press a second one for it. The one it has already comes off again.' : 'Press the button you would like.'} Do nothing, and it stays as it is.`); // prettier-ignore
    see(b);
  }
  // on glass there is nothing to press but what is there, so two of them change places
  swap(i) {
    if (this.pick == null) {
      this.pick = i;
      const b = $('mn-b').querySelector(`[data-bind="touch.${i}"]`);
      b.classList.add('ask');
      document.querySelector(`.setart [data-seat="${i}"]`)?.classList.add('hot');
      return this.said('Now press the one it should change places with.');
    }
    const L = (this.o.setGlass || SEATS).slice(),
      j = this.pick;
    this.pick = null;
    if (i !== j) {
      [L[i], L[j]] = [L[j], L[i]];
      this.o.setGlass = L;
      O.set('setGlass', L);
      this.msg = `${WORD[L[i]]} and ${WORD[L[j]]} have changed places.`;
    } else this.msg = 'Nothing was changed.';
    this.m.draw();
    O.say(this.msg);
  }
  said(t) {
    this.msg = t;
    const e = $('setsaid');
    if (e) e.textContent = t;
    O.say(t);
  }
  // ------------------------------------------------------------ what this window can and cannot do
  copy(box) {
    const m = this.m,
      { c } = this,
      ok = window.__ship.saves.ok,
      yes = (t, v, d) => m.row(null, t, d, v ? 'Yes' : 'No');
    box.append(
      m.rows(
        yes('It remembers', ok, ok ? 'What you do is kept in this browser, on this machine.' : 'Nothing is kept once this window is closed. Copy your save out before you go.'), // prettier-ignore
        yes('It may fill the screen', !!document.fullscreenEnabled),
        yes('There is a pad', c.I.padsOf().length > 0, c.I.padsOf().length ? null : noPad()),
      ),
      m.rows(
        m.row('saves', 'Saves', 'Three of you, and how to take one somewhere else', '', () => c.ship.saves(), { id: 'o-saves' }),
        m.row('about', 'What is in it, and who made it', null, '', () => m.open('news', null, 'note'), { id: 'o-about' }),
      ),
      el('p', 'mnote', 'Options belong to this machine and not to a save. All three of you share them.'),
      m.line(
        m.btn('all', 'Put every option back', () =>
          m.ask('Every option?', 'All six pages, and all of the buttons, go back to how they came. Your saves are not touched.', 'Put them all back', 'Leave them', () => { // prettier-ignore
            for (const k in DEF) this.o[k] = DEF[k];
            O.unbind();
            this.all();
          }), { c: 'setalt', id: 'o-all' }), // prettier-ignore
      ),
    );
  }
  // ------------------------------------------------------------ whoever is showing it
  view(k, tab) {
    if (tab === 'keys') look(this, k);
    k = k || (ROWS[tab] || [{ k: '' }])[0].k; // on glass nothing is picked until it is touched
    if (this.k !== k) {
      this.k = k;
      if (this.sayer) (this.tell.stop(), (this.sayer = 0));
      this.foot0 = k;
      if (this.m.top) this.m.foot();
    }
    const f = SHOW[k] || SHOW[(k || '').split(/[.+]/)[1]] || (tab === 'copy' ? SHOW.copy : tab === 'keys' ? SHOW.keys : null);
    if (!f) return undefined;
    const [cap, v] = f(this);
    this.cap(cap);
    return v;
  }
  cap(t, c = '') {
    let e = $('setcap');
    if (!e) {
      e = el('p');
      e.id = 'setcap';
      $('mn-win').append(e);
    }
    e.className = c;
    e.hidden = !t;
    if (t !== null) e.textContent = t || '';
    return e;
  }
  // it has just been moved: show it now, and not when it comes round again
  did(k) {
    const f = DID[k];
    this.view(this.k = k, this.tab); // prettier-ignore
    const v = SHOW[k] && SHOW[k](this)[1];
    if (v) this.m.look(v);
    if (f) f(this);
  }
  foot() {
    return this.k === 'parry' || this.k === 'setLatch' ? [['tech', this.k === 'parry' ? 'Parry it' : 'Sword up', () => this.press()]] : []; // prettier-ignore
  }
  press() {
    if (this.m.bout) this.m.bout.tap = 1;
  }
  every(dt, i) {
    this.tell.update(dt);
    if (this.tab === 'keys' && this.dev === 'pad') tick(this);
    if (O.busy() || O.asked()) {
      i.nav = i.tab = i.key = null;
      i.ok = i.back = i.pause = i.enter = false;
    }
  }
  out() {
    O.cancelAsk();
    this.tell.stop();
    this.dev = this.pick = this.k = null;
    this.msg = '';
    $('setcap')?.remove();
    this.c.A.hush(this.c.paused());
    this.c.gone();
  }
}
// what is said above it may be longer or shorter than it was
const see = (e) => e.scrollIntoView({ block: 'nearest' });
const WORD = { atk: 'Cut', guard: 'Parry', dash: 'Dash', tech: 'Art' },
  SEATNAME = ['The biggest, in the corner', 'Beside it', 'Above that one', 'At the top'],
  HOW = {
    kb: 'Press one of these to change it.',
    pad: 'Press one of these to change it.',
    touch: 'Press two of these and they change places.',
  };
// ------------------------------------------------------------ k: f(options) => [words under it, who is there and what they are doing]
const every = (n, f) => (i, b) => b.n % n === 0 && f(i, b),
  dummy = { foe: 'skit', steps: [], ...NEAR },
  cut = every(26, (i) => (i.atk = true)),
  answer = (i, b) => b.left < 0.08 && (b.red ? (i.dash = true) : (i.guardP = true)),
  // which way the marks and the hurt are shown: they swing, and you stand there
  take = { foe: 'skit', steps: GOLD, ...NEAR },
  // somebody you know already, to do the talking
  friend = (q) => (((q.c.led().m || {}).reed || {}).spared || ((q.c.led().m || {}).reed || {}).ate ? 'reed' : 'skit');
let duo = 0;
const SHOW = {
  music: (q) => [
    'As loud as this.',
    {
      who: 'you',
      key: 'music',
      h: 3,
      tick: (o, t, dt, r) => {
        const b = Math.floor(t * 2);
        if (b !== q.beat) ((q.beat = b), r.kick && r.kick((b % 4 ? 4 : 9) * q.o.music));
        o.a += Math.sin(t * Math.PI) * 0.35 * q.o.music;
      },
    },
  ],
  sfx: (q) => ['Two swords, as loud as this.', bout(q.m, 'sfx', { foe: 'skit', steps: GOLD, ...NEAR, hand: answer, loud: 1 })],
  voice: (q) => ['', { who: friend(q), yaw: 0.35 }],
  setMono: (q) => [q.o.setMono ? 'Left and right: both, in both ears.' : 'Left, and then right.', bout(q.m, 'mono', { foe: 'skit', steps: [], hand: every(50, (i, b) => (b.m.c.A.play('parry', { x: (duo ^= 1) ? 9 : -9, w: 'drowned' }), (i.atk = true))), ...NEAR })],
  see: (q) => [q.o.see ? '' : 'You would have to hear it.', bout(q.m, 'see' + q.o.see, { foe: 'skit', steps: RED, ...NEAR, hand: answer, frame: q.o.see ? cue : null})],
  hear: (q) => [q.o.hear ? 'Listen: a knock, and then a tick.' : 'You would have to look.', bout(q.m, 'hear' + q.o.hear, { foe: 'skit', steps: RED, ...NEAR, hand: answer, frame: q.o.hear ? knock(q) : null })],
  still: (q) => ['', bout(q.m, 'still' + O.still(q.o), { ...dummy, foe: 'spear', hand: cut })],
  shake: (q) => ['', bout(q.m, 'shake', { ...dummy, body: { blade: 'penance' }, hand: cut })],
  flash: (q) => ['', bout(q.m, 'flash', take)],
  setHud: (q) => ['', hud(q)],
  setHudOn: (q) => ['', hud(q)],
  setSharp: () => ['Look at the edges.', { who: 'you', yaw: 0.35 }],
  setFps: (q) => ['Watch the sword.', bout(q.m, 'atk', { ...dummy, hand: cut })],
  full: () => ['', { who: 'you', yaw: 0.35 }],
  diff: (q) => ['', bout(q.m, 'diff' + q.o.diff, { foe: 'skit', steps: GOLD, ...NEAR, hand: answer, start: (b) => (b.sim.diff = DIFFS[q.o.diff]) })],
  parry: (q) => ['', bout(q.m, 'parry' + q.o.parry, { foe: 'skit', steps: GOLD, ...NEAR, win: q.o.parry, rate: 0.5, hand: window_(q), frame: strip })],
  speed: (q) => ['', bout(q.m, 'speed', { foe: 'skit', str: 0, ...NEAR, hand: answer, frame: (b) => (b.warp = q.o.speed) })],
  setAim: (q) => ['', bout(q.m, 'aim' + q.o.setAim, { ...dummy, them: [1.1, -1.1], home: 0, hand: every(44, (i, b) => ((i.aim = q.o.setAim ? Math.atan2(b.e.x - b.sim.p.x, b.e.z - b.sim.p.z) : -0.9), (i.atk = true))), start: (b) => (b.keep = 1) })],
  setLatch: (q) => [q.o.setLatch ? 'Pressed, and let go of. It stays.' : 'It comes down when you let go.', bout(q.m, 'latch' + q.o.setLatch, { foe: 'skit', steps: GOLD, ...NEAR, hand: latch(q) })],
  setDmg: (q) => ['', bout(q.m, 'dmg', { ...dummy, hand: cut, on: (v, b) => void (v.k === 'hit' && q.o.setDmg && b.float(v.dmg, v.x, 2.2, v.z)) })],
  setLeave: () => ['', { who: 'you', yaw: 2.6 }],
  marks: (q) => ['', bout(q.m, 'marks', { foe: 'skit', steps: [GOLD[0], { ...RED[0], pre: 0.9 }], ...NEAR, hand: answer })],
  text: (q) => ['“Sit down. You must be full.”', { who: friend(q), yaw: 0.35 }],
  said: (q) => [null, { who: friend(q), yaw: 0.35 }],
  setStory: (q) => [q.o.setStory ? '' : 'Right. Where were we?', { who: 'you', yaw: 0.35 }],
  copy: () => ['', { who: 'you', yaw: 0.35 }],
  keys: (q) => ['', bout(q.m, 'walk', WALK)],
  hand: (q) => ['', bout(q.m, 'walk', WALK)],
  btn: (q) => ['', bout(q.m, 'walk', WALK)],
  swipe: (q) => ['', bout(q.m, 'dash', DASH)],
  pfTrig: (q) => ['', bout(q.m, 'guard', { foe: 'skit', steps: GOLD, ...NEAR, hand: answer })],
  pfMenu: () => ['', { who: 'you', yaw: 0.35 }],
  pfMarks: (q) => [q.o.pfMarks ? 'Right hand: parry. Left hand: dash.' : 'You would have to look.', bout(q.m, 'feel' + q.o.pfMarks, { foe: 'skit', steps: [GOLD[0], { ...RED[0], pre: 0.9 }], ...NEAR, hand: answer, frame: q.o.pfMarks ? touch : null })],
  buzz: (q) => ['', bout(q.m, 'guard', { foe: 'skit', steps: GOLD, ...NEAR, hand: answer })],
  pads: (q) => ['', bout(q.m, 'walk', WALK)],
  stick: (q) => ['', bout(q.m, 'walk', WALK)],
  cpOther: (q) => ['', bout(q.m, q.o.cpOther === 1 ? 'dash' : 'walk', q.o.cpOther === 1 ? DASH : WALK)],
  cpCross: (q) => (q.o.cpCross === 1 ? SHOW.swap(q) : ['', bout(q.m, 'walk', WALK)]),
  cpDead: (q) => ['Push it a little, and see.', bout(q.m, 'mine', MINE(q))],
  cpFull: (q) => ['Push it, and see.', bout(q.m, 'mine', MINE(q))],
  cpTrig: (q) => ['Squeeze one, and see.', bout(q.m, 'squeeze', { ...dummy, hand: squeeze(q) })],
  cpHalf: () => ['', { who: 'you', yaw: 0.35 }],
  you: () => ['You, and what you have grown. On the shore, the stair.', { who: 'you', yaw: 0.35 }],
  up: (q) => ['', bout(q.m, 'walk', WALK)],
  left: (q) => ['', bout(q.m, 'walk', WALK)],
  down: (q) => ['', bout(q.m, 'walk', WALK)],
  right: (q) => ['', bout(q.m, 'walk', WALK)],
  atk: (q) => ['Cut. Again before it is over, and it goes on.', bout(q.m, 'atk', { ...dummy, hand: cut })],
  guard: (q) => ['Parry gold, as it lands.', bout(q.m, 'guard', { foe: 'skit', steps: GOLD, ...NEAR, hand: answer })],
  dash: (q) => ['Out of red, or anywhere.', bout(q.m, 'dash', DASH)],
  tech: (q) => ['An art. Each one costs an egg.', bout(q.m, 'tech', { ...dummy, them: [0, -2.4], body: { techs: ['cut', 'reed'], tech: 'cut' }, hand: every(110, (i) => (i.tech = true)) })],
  swap: (q) => ['The next art, if you have more than one.', bout(q.m, 'swap', { ...dummy, hand: () => 0, frame: (b) => b.n % 60 === 1 && b.n !== b.sw && ((b.sw = b.n), b.float(['Echo', 'Reed Through Water'][(b.n / 60) & 1], 0, 3, 0.8, 'good')) })],
  pause: () => ['Everything waits.', { who: 'you', yaw: 0.35 }],
}; // prettier-ignore
const WALK = { ...dummy, alone: 1, home: 0, you: [-1.1, 0], hand: (i, b) => ((i.mx = 0.45 * Math.sin(b.n / 26)), (i.mz = 0.45 * Math.cos(b.n / 26))), v: { wide: 4.6 } }, // prettier-ignore
  DASH = { foe: 'skit', steps: RED, ...NEAR, hand: answer },
  // it goes where the pad in your hands says, however little that is
  MINE = (q) => ({ ...dummy, alone: 1, home: 0, you: [0, 0], v: { wide: 4.6 }, hand: (i, b) => {
    const r = q.c.I.padNow(), p = b.sim.p;
    if (r) [i.mx, i.mz] = q.c.I.walk(r);
    p.x *= 0.985;
    p.z *= 0.985;
  } }), // prettier-ignore
  squeeze = (q) => (i, b) => {
    const r = q.c.I.padNow(),
      n = r ? (r.n[6] | 0) + (r.n[7] | 0) : 0;
    if (b.cpN !== undefined && n !== b.cpN) i.atk = true;
    b.cpN = n;
  };
// ---- things that need a little more than that
// a press that is a little early every time: it goes in as the gold opens, however wide it is
const window_ = (q) => (i, b) => {
    const auto = b.left < b.sim.parryWin * 0.85 && b.t > (q.pressT || -9) + 4;
    if (b.tap || auto) i.guardP = true;
    if (b.tap) q.pressT = b.t;
    b.tap = 0;
  },
  latch = (q) => (i, b) => {
    if (b.tap || (b.left < 0.09 && !b.up)) ((i.guardP = true), (b.up = b.n), (b.tap = 0));
    i.guard = b.up && b.n - b.up < (q.o.setLatch ? 80 : 14);
    if (b.up && b.n - b.up > 90) b.up = 0;
  };
// when a parry works, on a line. The gold part, and the moment it lands
function strip(b) {
  if (!b.cv) {
    b.cv = el('canvas', 'setstrip');
    b.box.append(b.cv);
  }
  const cv = b.cv,
    k = Math.min(2, devicePixelRatio || 1),
    W = Math.round(cv.clientWidth * k),
    H = Math.round(cv.clientHeight * k);
  if (!W) return;
  if (cv.width !== W || cv.height !== H) ((cv.width = W), (cv.height = H));
  const g = cv.getContext('2d'),
    S = b.sim,
    e = S.enemies[0],
    T = 1.1,
    now = !e ? 0 : e.st === 'glint' ? T - 0.25 - (S.glint - e.t) : e.st === 'pre' ? T - 0.25 - S.glint - Math.max(0, 0.55 - e.t) : e.st === 'rec' ? T - 0.25 + e.t : -1, // prettier-ignore
    X = (t) => (t / T) * W;
  if (S.p.st === 'guard' && S.p.t < 0.03 && now > 0) b.peg = now;
  if (now < 0 || (e && e.st === 'pre')) b.peg = null;
  g.fillStyle = '#1b0d2b';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffc400';
  g.fillRect(X(T - 0.25 - S.parryWin), H * 0.24, X(S.parryWin + 0.05 * S.assist), H * 0.52);
  g.fillStyle = '#fff4dc';
  g.fillRect(X(T - 0.25) - 1.5 * k, H * 0.1, 3 * k, H * 0.8);
  if (now >= 0) g.fillRect(X(now) - k, 0, 2 * k, H);
  if (b.peg != null) {
    const x = X(b.peg);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(x - 9 * k, 0);
    g.lineTo(x + 9 * k, 0);
    g.lineTo(x, 16 * k);
    g.fill();
    g.fillRect(x - 1.5 * k, 10 * k, 3 * k, H - 12 * k);
  }
}
// the arrow round you, and what was heard, written down
function cue(b) {
  if (!b.cu) {
    b.cu = el('div', 'cue on red');
    b.cu.append(el('i'));
    b.ca = el('p', 'setheard', 'A low rasp');
    b.box.append(b.cu, b.ca);
  }
  const on = b.left < 9,
    p = b.sim.p,
    e = b.sim.enemies[0],
    q = b.at(p.x, 1, p.z),
    r = e ? b.at(e.x, 1, e.z) : q;
  if (on) b.ct = b.t;
  b.cu.classList.toggle('on', on);
  b.ca.style.opacity = b.t - (b.ct || -9) < 1.2 ? 1 : 0;
  b.cu.style.transform = `translate(${q[0]}px,${q[1]}px)`;
  b.cu.firstChild.style.transform = `rotate(${Math.atan2(r[0] - q[0], q[1] - r[1])}rad)`;
}
const knock = (q) => (b) => {
  if (b.left < 9 && !b.kn) ((b.kn = 1), q.c.A.play('inside', { x: 0 }));
  if (b.left < 0.1 && b.kn === 1) ((b.kn = 2), q.c.A.play('count', { red: true, x: 0 }));
  if (b.left > 9 - 1e-6) b.kn = 0;
};
// the same for the hands
const touch = (b) => {
  if (b.left > 9 - 1e-6) b.kn = 0;
  else if (!b.kn) ((b.kn = 1), hum(b.red ? 'inD' : 'inP'));
  else if (b.kn === 1 && b.left < lead(b.sim, b.red)) ((b.kn = 2), hum(b.red ? 'goD' : 'goP'));
};
// a fight with what is on the screen in one, drawn in the gap: the same pieces, in a frame
function hud(q) {
  return bout(q.m, 'hud', {
    foe: 'skit', steps: GOLD, ...NEAR, hand: answer,
    frame: (b) => {
      if (!b.hud) {
        b.hud = $('vit').cloneNode(true);
        b.hud.removeAttribute('id');
        b.hud.className = 'setvit';
        b.hud.querySelector('#hp').style.width = '150px';
        b.hud.querySelector('#tech-n')?.remove();
        b.hud.querySelectorAll('i').forEach((i) => (i.style.transform = ''));
        b.box.append(b.hud);
      }
      b.hud.style.visibility = q.o.setHudOn ? 'visible' : 'hidden';
    },
  }); // prettier-ignore
}
// ---- what happens the moment one of them is moved
const loud = (k, o) => (q) => q.c.A.play(k, o),
  speak = (q) => {
    const e = q.cap(' ');
    q.sayer = 1;
    q.tell.plain = !q.o.said;
    q.tell.tell([{ el: e, who: friend(q), text: '“You are holding it like a spoon. Most people do.”', all: true }], () => q.m.stand.r && q.m.stand.r.kick && q.m.stand.r.kick(0.9)); // prettier-ignore
  };
const DID = {
  sfx: loud('parry', { w: 'drowned', n: 1 }),
  voice: speak,
  said: speak,
  shake: (q) => q.m.stand && (q.m.stand.jolt = O.still(q.o) ? 0 : 0.8 * q.o.shake),
  flash: (q) => q.m.bout && q.m.bout.ouch(),
  buzz: (q) => (q.c.I.device === 'pad' ? hum('parry') : q.c.I.rumble(0.8, 0.8, 160, 60)),
  pfTrig: () => hum('pull'),
  setMono: (q) => (q.c.A.play('parry', { x: -9 }), q.m.later(() => q.c.A.play('parry', { x: 9, n: 2 }), 0.45)),
};
