// What can be changed, and what each change does to the page. How it looks is menuopts.js. main.js calls mount() once.
import * as A from './audio.js';
import * as I from './input.js';
import { G } from './gfx.js';
import { cleanMaps } from './padread.js';
import { pf } from './padfeel.js';
const mq = matchMedia('(prefers-reduced-motion:reduce)'),
  calm = () => mq.matches;
export const DEF = {
  music: 0.6,
  sfx: 0.8,
  voice: 0.8,
  said: 1, // 1: lines are written out as they are said. 0: all at once
  shake: 1,
  flash: 1,
  diff: 'swim',
  parry: 1, // parry window multiplier
  speed: 1, // game speed
  marks: 0, // 1: ground marks told apart by pattern and brightness, not hue
  still: null, // reduced motion; null follows the device
  text: 1,
  see: 0, // draw the sounds
  hear: 0, // sound the marks
  hand: 'right', // which thumb fights
  btn: 1, // touch button size
  swipe: 1,
  buzz: 1,
  stick: 0, // 1: move with the right stick
  pads: -1, // whose pictures of buttons; -1 looks at the pad
  // a pad (padread.js, padways.js). In a unit of how far it goes, where it is that
  cpOther: 0, // the stick that does not walk: 0 aims, 1 dashes that way, 2 nothing
  cpCross: 0, // the cross: 0 walks, 1 picks an art, 2 nothing
  cpDead: 0.2, // how far before a stick counts
  cpFull: 0.9, // and before that is as fast as it goes
  cpTrig: 0.4, // how far a trigger goes before it counts
  cpHalf: 0, // 1: everything is on the left half, menus too
  cpMaps: null, // what somebody has told us about a pad that would not say
  keys: null,
  // since the menus were built out. An old save has none of these and is none the worse
  setMono: 0, // both ears get all of it
  setSharp: 0, // how finely it is drawn: 0 works it out, 1 as fine as it goes, 2 soft and quick
  setFps: 60, // or 30
  setHud: 1, // how big health and the rest of it are
  setHudOn: 1,
  setDmg: 0, // say how much a cut did
  setAim: 1, // for hands that cannot point: 0 none, 1 as made, 2 for a mouse as well
  setLatch: 0, // the sword stays up until it is pressed again
  setLeave: 1, // stop when somebody clicks away
  setStory: 1, // 0: no pages of story, straight on to whatever comes after them
  pfTrig: 1, // the motors behind the triggers, on a pad that has them
  pfMarks: 0, // feel the marks
  pfMenu: 1, // a light touch in menus
  setGlass: null, // who sits where on the glass: four actions, the biggest place first
};
export const SEATS = ['atk', 'guard', 'dash', 'tech'];
// anything odd in a saved file falls back to the default for that one setting
export function clean(o) {
  const r = { ...DEF, ...(o && typeof o === 'object' ? o : {}) },
    num = (k, a, b) => {
      r[k] = Number.isFinite(r[k]) ? Math.min(b, Math.max(a, r[k])) : DEF[k];
    };
  num('music', 0, 1);
  num('sfx', 0, 1);
  num('voice', 0, 1);
  num('shake', 0, 1);
  num('flash', 0, 1);
  num('parry', 1, 2);
  num('speed', 0.7, 1);
  num('text', 1, 1.4);
  num('btn', 0.8, 1.4);
  if (!['tide', 'swim', 'abyss'].includes(r.diff)) r.diff = DEF.diff;
  if (!['left', 'one'].includes(r.hand)) r.hand = 'right';
  num('pads', -1, 3);
  r.stick = r.stick ? 1 : 0;
  for (const k of ['setMono', 'setHudOn', 'setDmg', 'setLatch', 'setLeave', 'setStory', 'pfTrig', 'pfMarks', 'pfMenu'])
    r[k] = r[k] ? 1 : 0;
  for (const k of ['setSharp', 'setAim']) r[k] = [0, 1, 2].includes(r[k]) ? r[k] : DEF[k];
  for (const k of ['cpOther', 'cpCross']) r[k] = [0, 1, 2].includes(r[k]) ? r[k] : DEF[k];
  r.cpHalf = r.cpHalf ? 1 : 0;
  num('cpDead', 0.05, 0.5);
  num('cpFull', 0.6, 1);
  num('cpTrig', 0.1, 0.9);
  r.cpMaps = cleanMaps(r.cpMaps);
  if (r.setFps !== 30) r.setFps = 60;
  num('setHud', 0.8, 1.5);
  num('buzz', 0, 1);
  const g = r.setGlass;
  if (!(Array.isArray(g) && g.length === 4 && SEATS.every((k) => g.includes(k)))) r.setGlass = null;
  return r;
}
export const maps = () => O.cpMaps;
export const still = (o) => (o.still == null ? calm() : !!o.still);
const CSS = `
#say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
/* what is on the screen in a fight */
:is(#vit,#boss,#prog){zoom:calc(var(--ts,1)*var(--hs,1))!important}body[data-nohud] :is(#vit,#boss,#prog){visibility:hidden}
/* text size */
.panel>.in,.panel>.sheet,#vit,#boss,#tip,#ban,#caps,#skip,#mk>*,#talk-b,#sh-name,#sh-sand,#sh-gift,#sh-chip>*,#prog{zoom:var(--ts,1)}.sheet{max-height:calc(88vh/var(--ts,1))}body[data-big] .panel{overflow:auto;touch-action:pan-y}body[data-big] .panel.on:not(:is(#title,#cards,#minfo,#meet,#choice)){display:grid;align-items:safe center;justify-items:center}body[data-big] #title{align-items:safe center}body[data-big] :is(#meet,#choice).panel.panel{align-items:safe flex-end}
#hp{max-width:calc(46vw/var(--ts,1))}.pick>*,.opt,.big{min-width:0;overflow-wrap:anywhere}body[data-big] h2{font-size:clamp(24px,4.4vw,40px)!important}
@media(max-width:760px){.pick{grid-template-columns:52px minmax(0,1fr)}}@media(max-width:760px),(max-height:480px){body[data-big] :is(#title,#cards,#minfo)>.in{zoom:calc(1 + (var(--ts) - 1)*.5)}body[data-big] .big .d{font-size:24px;overflow-wrap:normal}}
/* touch: size, hand, and what is spent */
#free{position:absolute;right:0;top:22%;bottom:0;width:52%;touch-action:none}#touch{--b:var(--bs,1)}@media(max-height:420px){#touch{--b:min(var(--bs,1),1.12)}}
#touch [data-seat='0']{width:calc(92px*var(--b));height:calc(92px*var(--b));right:22px;bottom:34px}#touch [data-seat='1']{width:calc(80px*var(--b));height:calc(80px*var(--b));right:calc(30px + 92px*var(--b));bottom:24px}#touch [data-seat='2']{width:calc(70px*var(--b));height:calc(70px*var(--b));right:calc(22px + 84px*var(--b));bottom:calc(34px + 80px*var(--b))}#touch [data-seat='3']{width:calc(64px*var(--b));height:calc(64px*var(--b));right:22px;bottom:calc(46px + 92px*var(--b))}
.tb::after{content:'';position:absolute;inset:-7px;border-radius:50%}.tb{transition:opacity .12s,background .08s}.tb.dry{opacity:.42;border-style:dashed}.tb.eat{background:var(--red);color:var(--cream)}
body[data-hand=left] #pad{left:auto;right:0}body[data-hand=left] #free{right:auto;left:0}
body[data-hand=left] #touch [data-seat='0']{right:auto;left:22px}body[data-hand=left] #touch [data-seat='1']{right:auto;left:calc(30px + 92px*var(--b))}body[data-hand=left] #touch [data-seat='2']{right:auto;left:calc(22px + 84px*var(--b))}body[data-hand=left] #touch [data-seat='3']{right:auto;left:22px}
/* reduced motion */
body[data-still] *,body[data-still] *::before{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}body[data-still] .eb em{animation:none}body[data-still] .fl{animation:stay .75s forwards!important}@keyframes stay{to{opacity:.99;transform:translate(-50%,-90%)}}
body[data-still] #wipe{transform:none;opacity:0;inset:0}body[data-still] #wipe.in{transition:opacity .3s!important;transform:none;opacity:1}body[data-still] #wipe.out{transition:opacity .3s!important;transform:none;opacity:0}body[data-still] :is(.btn,.big,.pick,.opt):is(:hover,:focus-visible){transform:none}
/* drawn sounds */
#caps{position:absolute;left:clamp(12px,2.4vw,30px);bottom:clamp(14px,3.4vh,34px);display:grid;gap:4px;justify-items:start}#caps p{background:var(--ink);color:var(--cream);font-weight:700;font-size:15px;padding:3px 11px}#caps .glint{background:var(--gold);color:var(--ink)}#caps .red{background:var(--red)}
body[data-dev=touch] #caps{bottom:auto;top:128px}
.cue{position:absolute;left:0;top:0;width:0;height:0;opacity:0}.cue.on{opacity:1}.cue i{position:absolute;left:-17px;top:-104px;width:34px;height:34px;background:var(--gold);border:5px solid var(--ink);transform-origin:17px 104px;border-radius:50% 50% 50% 50%/80% 80% 30% 30%}.cue.red i{background:var(--red);border-radius:0;clip-path:polygon(50% 0,100% 100%,0 100%);border:0;width:44px;height:44px;left:-22px;transform-origin:22px 104px}
.cue.red b{position:absolute;left:-15px;top:-76px}
`;
let O,
  H = {}, // what main.js lends: pace
  save,
  asking = null,
  hears = new Set(); // who wants to be told that something has been changed
const el = (t, p = {}) => Object.assign(document.createElement(t), p);
// everything was drawn for a window about 1280 by 720. In a bigger one it grows, though not as fast as the window does
export function fit() {
  const k = Math.min(innerWidth / 1280, innerHeight / 720);
  document.documentElement.style.setProperty('--ts', (O ? O.text : 1) * (k > 1.08 ? Math.min(2.2, 1 + (k - 1) * 0.72) : 1));
}
// how much bigger it is than it thinks
export const zoomed = (e) => e.currentCSSZoom || +getComputedStyle(e).zoom || 1;
export function apply() {
  const b = document.body,
    r = document.documentElement.style,
    s = still(O);
  s ? (b.dataset.still = '1') : delete b.dataset.still;
  O.text > 1 ? (b.dataset.big = '1') : delete b.dataset.big;
  O.setHudOn ? delete b.dataset.nohud : (b.dataset.nohud = '1');
  fit();
  r.setProperty('--bs', O.btn);
  r.setProperty('--hs', O.setHud);
  b.dataset.hand = O.hand;
  (O.setGlass || SEATS).forEach((k, i) => (document.querySelector(`#touch [data-a=${k}]`).dataset.seat = i));
  A.vol.music = O.music;
  A.vol.sfx = O.sfx;
  A.vol.voice = O.voice;
  A.vol.mono = O.setMono;
  A.setVol();
  G.uSafe.value = O.marks ? 1 : 0;
  I.feel.swipe = !!O.swipe;
  I.feel.buzz = O.buzz;
  Object.assign(pf, { trig: O.pfTrig, marks: O.pfMarks, menu: O.pfMenu });
  I.feel.stick = O.stick;
  Object.assign(I.feel, { other: O.cpOther, cross: O.cpCross, dead: O.cpDead, full: O.cpFull, trig: O.cpTrig, half: O.cpHalf, maps: O.cpMaps }); // prettier-ignore
  I.feel.latch = !!O.setLatch;
  I.pretend(O.pads);
  I.feel.one = O.hand === 'one';
  Object.assign(
    I.LABEL.touch,
    O.hand === 'one'
      ? { move: 'Slide', atk: 'Tap', guard: 'Tap', dash: 'Flick' }
      : { move: O.hand === 'left' ? 'Drag on the right' : 'Drag on the left', atk: 'Cut', guard: 'Parry', dash: 'Dash' },
  );
  if (H.pace && H.pace.fixed !== O.setSharp) (H.pace.choose(O.setSharp, devicePixelRatio || 1), H.resize());
}
export function set(k, v) {
  O[k] = v;
  apply();
  save();
  tell(k);
}
const tell = (k) => hears.forEach((f) => f(k));
export const onChange = (f) => (hears.add(f), () => hears.delete(f));
export const redraw = () => O && tell(null); // another pad was picked up
export function mount(opt, saver, h = {}) {
  O = opt;
  H = h;
  save = saver;
  document.head.append(el('style', { textContent: CSS }));
  I.setBinds(O.keys);
  mq.addEventListener?.('change', () => (apply(), tell('still')));
  // names for things that only had looks
  for (const [p, l] of Object.entries({
    title: '',
    cards: 'card-t',
    minfo: 'mi-n',
    choice: 'ch-n',
    reward: 'rw-t',
    meet: 'mt-n',
    doors: 'dr-t',
  })) {
    const s = document.getElementById(p);
    if (!s) continue;
    if (p !== 'title') {
      s.setAttribute('role', 'dialog');
      s.setAttribute('aria-modal', 'true');
    }
    l ? s.setAttribute('aria-labelledby', l) : s.setAttribute('aria-label', 'Eat the Swordmasters');
  }
  for (const [p, l] of [
    ['blades', 'Which sword?'],
    ['larder', 'The larder'],
  ]) {
    const s = document.getElementById(p);
    if (!s) continue;
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-modal', 'true');
    s.setAttribute('aria-label', l);
  }
  const say = el('div', { id: 'say' });
  say.setAttribute('role', 'status');
  document.body.append(say);
  document.getElementById('floats').setAttribute('aria-hidden', 'true');
  document.getElementById('c').setAttribute('role', 'img');
  apply();
}
// ---- which button does what. d: 'kb' | 'pad'
// the next thing pressed on d is for a. done(what else had to move, or null): it is over, whichever way it went
// at 1: a second one for it, beside the one it has
export function ask(d, a, done, at = 0) {
  if (asking) cancelAsk();
  const me = (asking = { d, a, done });
  // there is no Escape on a pad, so doing nothing for a while is how to say never mind
  if (d === 'pad') setTimeout(() => asking === me && cancelAsk(), 8000);
  // let the click or press that opened this finish first
  setTimeout(() => {
    if (asking !== me) return;
    I.capture(d, (c) => {
      asking = null;
      quiet = performance.now();
      if (c === null) return done(null);
      const was = JSON.parse(JSON.stringify(I.binds[d]));
      I.rebind(d, a, c, at);
      O.keys = JSON.parse(JSON.stringify(I.binds));
      save();
      A.play('ok');
      // whoever had it before has been given something else, or has lost a spare
      const lost = Object.keys(was).filter((k) => k !== a && was[k].includes(c));
      done({ c, lost: lost[0] || null, now: lost[0] ? I.binds[d][lost[0]] : null });
    });
    done(undefined);
  }, 120);
}
export const asked = () => asking;
// the whole of the pad at once: { b: buttons, and any settings } (padways.js)
export function lay(w) {
  I.setBinds({ ...I.binds, pad: w.b });
  O.keys = JSON.parse(JSON.stringify(I.binds));
  for (const k of ['stick', 'cpOther', 'cpCross', 'cpHalf']) O[k] = w[k] || 0;
  set('stick', O.stick);
}
// back to how they were made. d: only those
export function unbind(d) {
  if (d) I.setBinds({ ...I.binds, [d]: null });
  else I.setBinds(null);
  O.keys = d ? JSON.parse(JSON.stringify(I.binds)) : null;
  save();
}
// true while a key is being chosen, and for a moment after, so the key chosen does not also press something
let quiet = -9e9;
export const busy = () => !!asking || performance.now() - quiet < 250;
export function cancelAsk() {
  if (!asking) return;
  const { done } = asking;
  I.capture('kb', null);
  asking = null;
  done(null);
}
export const say = (s) => {
  const e = document.getElementById('say');
  if (e) e.textContent = I.words(s);
};
