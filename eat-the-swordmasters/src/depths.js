// What lies past the first ending, on the page: the tide you choose at the foot of the stair, special rooms, people who come back,
// and the place under the bottom step. The rules are in tides.js, goals.js, strangers.js and below.js; this only shows them.
// main.js makes one of these and calls it at a few named moments.
import { MASTERS, GLINT, POOLS } from './data.js';
import { TIDES, TIDESAY, MAXTIDE, HEARDYOU, enter, enterMaster, newTide, landing, mendTide, reached } from './tides.js';
import { SPECIAL, THROUGH, FEAST, STAKE, prize } from './goals.js';
import { resolve } from './run.js';
import { remember, visitor, strangerById, meeting } from './strangers.js';
import * as B from './below.js';
import { RIGS, INKCOL, Fist } from './rigs.js';
import { oneInk } from './deeprigs.js';
import { flood, Dark, Fire } from './underworld.js';
import { TALK, homes } from './shoretalk.js';
import { Actor } from './shore.js';
import { V, ink, part, lathe, TAU } from './gfx.js';
import * as THREE from 'three';
import * as D from './deeds.js';
import './supper.js';
const $ = (id) => document.getElementById(id),
  list = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]);
const CSS = `#tides{align-items:center;justify-content:center;background:color-mix(in srgb,var(--ink) 66%,transparent)}
#tides .in{width:min(980px,100%);max-height:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px 26px;align-items:start}
#tides h2{grid-column:1/3;background:var(--ink);color:var(--cream);width:max-content;max-width:100%;padding:.06em .36em .18em;font-size:clamp(26px,4.4vw,46px)}
#td-l{display:flex;flex-direction:column-reverse;gap:4px;max-height:min(66vh,620px);overflow:auto;touch-action:pan-y;padding:4px}
#td-l button{min-height:44px;padding:6px 14px;background:var(--cream);font-weight:700;font-size:17px;border-left:14px solid #18b0a4;display:flex;gap:12px;align-items:center}
#td-l button i{font:400 17px Dela,Impact;font-style:normal;min-width:1.5em}
#td-l button.on{background:#7fe0cf;border-color:#0f8f92}#td-l button.top{background:var(--gold);border-color:var(--red)}
#td-l button:disabled{background:color-mix(in srgb,var(--cream) 40%,var(--ink));cursor:default}
#td-r{background:var(--ink);color:var(--cream);padding:18px 22px;box-shadow:inset 0 0 0 4px var(--ink),inset 0 0 0 5.5px color-mix(in srgb,var(--cream) 45%,var(--ink));display:grid;gap:10px}
#td-r b{color:var(--gold);font:400 23px/1.1 Dela,Impact}#td-r p{font-size:17px}#td-r small{font-size:14px;opacity:.85}
#td-b{display:flex;gap:10px;flex-wrap:wrap}#td-b .btn{color:var(--ink);background:var(--cream)}#td-b #td-go{background:var(--gold)}#td-s[aria-pressed=true]{background:var(--gold)!important}
.door.shut{--pc:#5b2a9d!important;--ac:#2b1260}.door.hold{--pc:#ffb01f!important;--ac:#ff5a2f}.door.ward{--pc:#fff4dc!important;--ac:#ff7a4a}.door.stake{--pc:#7fe8c4!important;--ac:#6a3fd0}.door.dark{--pc:#1b1430!important;--ac:#5b46d0}.door.dark svg{stroke:#fff4dc}.door.dark svg .mis{stroke:#ff2f4e}.door.shut svg{stroke:#fff4dc}.door.shut svg .mis{stroke:#ff2f4e}.door.chase{--pc:#8fb8ff!important;--ac:#3f7bff}.door.feast{--pc:#ffc9d8!important;--ac:#ff3f6b}
#floats .eb em{white-space:nowrap}#goal{position:absolute;left:50%;top:clamp(12px,2.6vw,26px);transform:translateX(-50%);background:var(--ink);color:var(--cream);font-weight:700;font-size:17px;padding:4px 16px 6px;display:none;white-space:nowrap}#goal.on{display:block}#goal u{display:block;height:6px;background:linear-gradient(var(--gold) 0 0) 0 0/calc(100%*var(--v,0)) 100% no-repeat #4a3a5c;margin-top:3px;text-decoration:none}
@media(min-width:900px){#mt-o:has(.opt:nth-child(4)){grid-template-columns:repeat(4,minmax(0,1fr))}}
body[data-place=shore][data-knock] #t-gd{display:block}
#choice .in.three .two{grid-template-columns:repeat(3,minmax(0,1fr))}#choice .big:disabled{background:color-mix(in srgb,var(--cream) 35%,var(--ink));color:var(--cream);transform:none;cursor:default}#ch-3{background:var(--gold)}#choice .three .big .d{font-size:clamp(22px,3.4vw,44px)}
@media(max-width:760px){#tides .in{grid-template-columns:minmax(0,1fr);gap:10px}#tides h2{grid-column:1}#td-l{max-height:44vh}#td-l button{font-size:16px}#goal{top:92px;font-size:15px}#choice .in.three .two{grid-template-columns:minmax(0,1fr);gap:8px}#choice .three .big{min-height:0;padding:9px 16px 12px}#choice .three .big .d{font-size:23px;padding-bottom:.1em}}
@media(max-height:480px){#tides{padding:10px 18px}#tides .in{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:8px 18px}#tides h2{grid-column:1/3;font-size:24px}#choice .in.three .two{grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}#mt-o:has(.opt:nth-child(4)){grid-template-columns:repeat(4,minmax(0,1fr))}#td-r .btn{padding:8px 14px}#td-l{max-height:68vh}#td-r{padding:10px 14px;gap:5px}#td-r b{font-size:18px}#td-r p{font-size:15px}#goal{top:10px;font-size:14px}#choice .three .big .d{font-size:19px}}`;
const GLY = {
  hold: 'M24 6q12 12 8 22-3 10-12 8-10-4-5-15 3 3 4 7 6-8 5-22zM8 42h32',
  ward: 'M24 8q12 12 12 22a12 12 0 0 1-24 0Q12 20 24 8zM12 26l6 5 6-6 6 6 6-5',
  stake: 'M8 8h12q0 14-6 14T8 8zM14 22v14M8 38h12M28 8h12q0 14-6 14T28 8zM34 22v14M28 38h12',
  dark: 'M8 24q16-16 32 0-16 16-32 0zM8 40L40 8',
  chase: 'M16 14q8 6 16 0l8 18q-2 10-16 10T8 32zM16 14l-3-7 11 3 11-3-3 7',
  feast: 'M6 30q18-20 36 0zM4 34h40M24 16v-6',
  shut: 'M12 44V6h24v38zM12 6l14 7v38l-14-7M20 28h1',
};
export class Depths {
  // c: everything of main.js's that this needs. See the call in main.js
  constructor(c) {
    this.c = c;
    this.dark = new Dark(c.scene);
    this.ghosts = new Set();
    this.know = { t: 0, n: 0, st: 'off', still: 0 };
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.append(s);
    const p = document.createElement('section');
    p.className = 'panel';
    p.id = 'tides';
    p.innerHTML =
      '<div class="in"><h2>How high is the water?</h2><div id="td-l"></div><div id="td-r"><b id="td-n"></b><p id="td-d"></p><small id="td-k"></small><div id="td-b"><button class="btn" id="td-go" data-first>Go up</button><button class="btn alt" id="td-s" hidden>Leave the sword</button><button class="btn alt" id="td-no">Not yet</button></div></div></div>';
    document.body.insertBefore(p, $('maw'));
    const g = document.createElement('div');
    g.id = 'goal';
    g.append(document.createElement('span'), document.createElement('u'));
    $('hud').append(g);
    const b = document.createElement('button');
    b.className = 'big';
    b.id = 'ch-3';
    b.hidden = true;
    b.innerHTML = '<b class="d"></b><span></span>';
    $('choice').querySelector('.two').append(b);
    Object.keys(B.SUPPERSAY).forEach((k) => TALK[k] && (TALK[k].on.end.supper = B.SUPPERSAY[k]));
  }
  // ------------------------------------------------------------ the record
  get T() {
    return mendTide(this.c.led().tide);
  }
  set(p) {
    this.c.setLed({ tide: { ...this.T, ...p } });
  }
  ends() {
    return this.c.store.get().ends || {};
  }
  after() {
    return Object.keys(this.ends()).length > 0;
  }
  clue(k) {
    const T = this.T;
    if (!k || T.heard[k]) return;
    this.set({ heard: { ...T.heard, [k]: 1 } });
  }
  // ------------------------------------------------------------ the foot of the stair
  // how high it may be set. Somebody who finished before there were tides starts with one
  top() {
    return Math.max(this.T.best, this.after() ? 1 : 0);
  }
  // called as you set off. It only stops you when the water has just risen; otherwise it stays where you left it, and there is a mark
  // by the stair to change it at. Returns true if it has a question first
  ask(go, back) {
    return this.after() && this.c.has('tides') && this.T.best > (this.T.asked || 0) && this.mark(go, back);
  }
  mark(go, back) {
    const T = { ...this.T, best: this.top() },
      bare = !!T.below;
    let n = go ? T.best : Math.min(T.best, T.set || 0),
      sword = !T.bare;
    const L = $('td-l'),
      draw = () => {
        [...L.children].forEach((q, i) => {
          q.classList.toggle('on', i <= n && i > 0);
          q.classList.toggle('top', i === n);
          q.setAttribute('aria-pressed', i === n);
        });
        const q = TIDES[n - 1];
        $('td-n').textContent = q ? q.name : 'Slack water';
        $('td-d').textContent = q ? q.desc : 'The stair as you first met it.';
        $('td-k').textContent =
          n > 1
            ? `Also: ${TIDES.slice(0, n - 1)
                .map((t) => t.name)
                .join('. ')}.`
            : '';
        const s = $('td-s');
        s.hidden = !bare;
        s.setAttribute('aria-pressed', !sword);
        s.textContent = sword ? 'Leave the sword here' : 'Nothing in your hands';
        s.title = 'Answering and slipping through blows opens people three times as fast. An empty arm hardly hurts';
        if (!sword)
          $('td-k').textContent =
            'No sword: an open arm hardly hurts, but every parry and every slip counts for nearly three. ' +
            $('td-k').textContent;
      };
    L.replaceChildren(
      ...Array.from({ length: Math.min(MAXTIDE, T.best + 1) + 1 }, (_, i) => {
        const b = document.createElement('button'),
          I = document.createElement('i'),
          open = i <= T.best;
        I.textContent = i;
        b.append(I, open ? (i ? TIDES[i - 1].name : 'Slack water') : 'Not that high yet');
        b.disabled = !open;
        b.onclick = () => {
          n = i;
          this.c.A.play('ui');
          draw();
        };
        return b;
      }),
    );
    draw();
    $('td-go').textContent = go ? 'Go up' : 'Leave it there';
    $('td-s').onclick = () => {
      sword = !sword;
      this.c.A.play('ui');
      draw();
    };
    $('td-go').onclick = () => {
      this.set({ set: n, bare: sword ? 0 : 1, asked: T.best });
      this.c.A.play('ok');
      this.c.show(null);
      if (go) go();
      else this.S && this.S.build();
    };
    this.back = () => {
      this.c.show(null);
      back && back();
    };
    $('td-no').onclick = this.back;
    this.c.show('tides', '#td-go');
    L.children[n].scrollIntoView({ block: 'nearest' });
    return true;
  }
  // a new hunt has just been made
  began(run) {
    run.after = this.after() ? 1 : 0;
    run.spec = [];
    if (!run.after || run.rush) return;
    const T = this.T;
    newTide(Math.random, run, this.c.has('tides') ? Math.min(this.top(), T.set || 0) : 0, this.c.led().deeds);
    run.bare = T.below && T.bare ? 1 : 0;
    D.add(run.deeds, 'tide', run.tide);
  }
  // ------------------------------------------------------------ rooms
  // sets up the sim for the room at run.floor/room. Returns true if this took care of all of it
  room() {
    const { run, sim } = this.c;
    if (!run.after || run.rush) return false;
    if (run.door === 'feast') return (this.table(FEAST, null), true);
    if (run.door === 'stake' && !run.stake) return (this.table(STAKE, 'second'), true);
    sim.bare = !!run.bare;
    const R = enter(sim, run, Math.random);
    this.dress(R.T, R.goal);
    this.say(R);
    return 'fight';
  }
  say({ T, goal }) {
    const { banner, run } = this.c;
    if (goal) {
      const S = {
        hold: ['Keep it alight', 'Stand inside the ring'],
        ward: ['It likes shiny things', 'A parry covers you both'],
        stake: ['First touch', 'Break its stance before it touches you'],
        dark: ['The lamp is out', 'Watch for the glint'],
        chase: ['Stop that', 'It has your art charges'],
      }[goal.k];
      if (S) banner(...S);
    } else if (T.red) banner('Nothing gold', 'Every blow in here is red. Move');
    else if (T.flood && !run.wetSaid) {
      run.wetSaid = 1;
      this.c.later(() => banner('The water is up', 'You slide further. Heavy blows make waves'), 2600);
    } else if (run.tide && !run.tideSaid) {
      run.tideSaid = 1;
      this.c.later(() => banner(TIDES[run.tide - 1].name, TIDESAY[TIDES[run.tide - 1].id]), 2600);
    }
  }
  dress(T, goal) {
    const { world, scene } = this.c;
    this.undress();
    flood(world, !!T.flood);
    this.wet = !!T.flood;
    if (goal && goal.k === 'dark') this.dark.set(world, true);
    if (goal && goal.k === 'hold') this.fire = new Fire(scene, goal);
    if (goal && goal.k === 'ward') this.chick = RIGS.chick(scene);
  }
  undress() {
    const { world } = this.c;
    if (this.dark.on) this.dark.set(world, false);
    if (this.wet) flood(world, false);
    this.wet = false;
    if (this.fire) this.fire.dispose();
    if (this.chick) this.chick.dispose();
    this.fire = this.chick = null;
    this.ghosts.clear();
    $('goal').className = '';
  }
  master(B0) {
    const { run, sim } = this.c;
    sim.bare = !!run.bare;
    const e = enterMaster(sim, run, B0);
    this.dress(sim.T, null);
    return e;
  }
  // one more line as you walk in, if they have been told about you
  heard(lines) {
    const { run, sim } = this.c;
    if (!run.after || run.below || !sim.T.learned) return lines;
    return [HEARDYOU[sim.T.learned], ...lines.slice(-1)];
  }
  guest(lines) {
    return this.c.sim.enemies.some((e) => e.k === 'post')
      ? [lines[0], 'I have brought the post. I have told it all about you.']
      : lines;
  }
  mends() {
    return !landing(this.c.run);
  }
  // people and decisions, on the same panel as the strangers
  table(q, k) {
    const { c } = this,
      { run, sim } = c;
    sim.clearField();
    c.npc(k ? [{ k, x: 1.5, z: 0.7, a: -Math.PI / 2 + 0.7 }] : [{ k: 'skit', x: 0.9, z: -0.9, a: -0.9 }, { k: 'nurse', x: 3.3, z: -0.7, a: -0.5 }, { k: 'spear', x: 4.6, z: 0.8, a: -1.2 }], q); // prettier-ignore
    if (!k) this.pie(2.5, 0.7);
    else this.glasses(0.1, 1.5);
    Object.assign(sim.p, { x: -1.6, z: 1.2, a: Math.PI / 2 - 0.5 });
    c.cine({ k: 'kneel', e: { x: 1.4, z: 0.6, k: 'npc' } });
    c.mode('choice');
    c.A.music(c.floorId(), 0);
    c.ask(q.name, q.text, q.opts, (o) => {
      c.A.play('ok');
      if (q === STAKE) {
        run.stake = o.fx;
        return c.wipe(() => c.startRoom());
      }
      run.spec.push('feast');
      resolve(sim, run, o.fx, Math.random);
      this.clue(o.clue);
      c.cards([o.then], () => this.onward(), q.name);
    });
  }
  pie(x, z) {
    const { scene } = this.c,
      g = new THREE.Group();
    g.add(part(new THREE.CylinderGeometry(1.15, 1.0, 0.5, 20), ink(0xfff4e4, { shade: 0xd89ab8 }), { p: [0, 0.25, 0] }));
    g.add(part(lathe([[0, 0], [0.5, 0], [0.66, 0.24], [0.6, 0.3], [0, 0.42]], 18), ink(0xe0913c, { shade: 0x8f3f2f, rim: 0xffe0a0 }), { p: [0, 0.5, 0] })); // prettier-ignore
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.5;
      g.add(
        part(new THREE.CylinderGeometry(0.2, 0.17, 0.05, 12), ink(i ? 0xffffff : 0xff3b2f), {
          p: [Math.sin(a) * 0.86, 0.53, Math.cos(a) * 0.86],
        }),
      );
    }
    g.position.set(x, 0, z);
    scene.add(g);
    this.props = g;
  }
  // where somebody used to practise
  ground(bowl) {
    const g = new THREE.Group(),
      m = new THREE.MeshBasicMaterial({
        color: 0x1b0d2b,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        toneMapped: false,
      });
    for (const k of [-1, 1]) {
      const q = new THREE.Mesh(new THREE.CircleGeometry(1, 20), m);
      q.rotation.set(-Math.PI / 2, 0, 0.12 * k);
      q.scale.set(0.17, 0.62, 1);
      q.position.set(0.34 * k, 0.02, 0.1 * k);
      g.add(q);
    }
    if (bowl) g.add(part(lathe([[0, 0], [0.3, 0.02], [0.52, 0.32], [0.55, 0.42], [0.46, 0.4], [0, 0.14]], 18), ink(0xff3b2f), { p: [0, 0.03, 0.1] })); // prettier-ignore
    g.position.set(1.5, 0, 0.7);
    this.c.scene.add(g);
    this.props = g;
  }
  glasses(x, z) {
    const g = new THREE.Group(),
      m = ink(0xeafcff, { shade: 0x9fc8f0, rim: 0xffffff, gloss: 0.9 });
    for (const k of [-1, 1]) {
      g.add(part(lathe([[0, 0], [0.2, 0.01], [0.05, 0.06], [0.045, 0.3], [0.2, 0.44], [0.23, 0.72]], 14), m, { p: [k * 0.32, 0, k * 0.1] })); // prettier-ignore
      g.add(
        part(new THREE.CircleGeometry(0.2, 14), ink(0xff3f6b, { glow: 1 }), {
          p: [k * 0.32, 0.6, k * 0.1],
          r: [-Math.PI / 2, 0, 0],
          out: false,
          sh: false,
        }),
      );
    }
    g.position.set(x, 0, z);
    this.c.scene.add(g);
    this.props = g;
  }
  // called whenever a room's people are cleared away
  tidy() {
    if (this.props) {
      this.c.scene.remove(this.props);
      this.props.traverse((o) => o.geometry && o.geometry.dispose());
      this.props = null;
    }
  }
  onward() {
    const { c } = this,
      { run } = c;
    run.room++;
    run.door = 'hunt';
    run.stake = null;
    run.fell = 0;
    c.next();
  }
  // the reward for a special room. Returns null if this was not one
  prize() {
    const { run, sim, banner } = this.c;
    if (!run.after || !SPECIAL[run.door]) return null;
    run.spec.push(run.door);
    D.add(run.deeds, (sim.goal && sim.goal.lost ? 'missed_' : 'kept_') + run.door);
    const r = prize(sim, run, run.door);
    run.stake = null;
    if (r) banner(r[0], r[1]);
    return r;
  }
  parting() {
    const { sim } = this.c,
      g = sim.goal;
    if (g && g.k === 'stake') return { lines: g.lost ? STAKE.lost : STAKE.won, name: STAKE.name };
    return null;
  }
  door(k, i) {
    const { run } = this.c;
    if (run.after && (run.shut || []).includes(i))
      return { name: 'A shut door', gives: 'Something, and an art charge', desc: THROUGH[k], shut: 1 };
    return null;
  }
  // ------------------------------------------------------------ people who come back
  who(id) {
    const { run } = this.c,
      q = id && strangerById(id);
    return q ? meeting(q, run.after ? this.T.met : {}) : visitor(Math.random, run, this.T.met);
  }
  met(q, o) {
    this.set({ met: remember({ ...this.T.met }, q, o.fx) });
    this.clue(o.clue);
    const { run } = this.c;
    if (run.skip) {
      run.skip = 0;
      run.room++;
    }
  }
  pool() {
    // the ordinary pools, and among them a few that are not
    const L = [...POOLS, ...B.DARKPOOLS.map((l) => [...l, 'pool']), ...B.MIRROR.map((l) => [...l, 'mirror'])],
      T = this.T,
      fresh = L.filter((l) => l[2] && !T.heard[l[2]]),
      l = fresh.length && Math.random() < 0.55 ? fresh[(Math.random() * fresh.length) | 0] : L[(Math.random() * L.length) | 0];
    if (l[2]) this.clue(l[2]);
    return l.slice(0, 2);
  }
  // a hunt is over. Raises the water, and slips a clue into the ending
  won(run, id, text) {
    const T = this.T,
      E = B.ENDCLUE[id];
    if (E) {
      text.splice(text.length - 1, 0, E[1]);
      this.clue(E[0]);
    }
    if (run.tide === MAXTIDE)
      text.splice(1, 0, 'The crown was only ever paper. It had been keeping it for whoever came up last.');
    this.set({ best: this.after() ? reached(T, run.tide || 0) : 1, done: Math.max(T.done, run.tide || 0) });
    return text;
  }
  // how the end of a hunt reads: what has changed for next time
  after2(run) {
    const T = this.T;
    if (!run.after) return 'The water has started to rise.';
    if ((run.tide || 0) >= T.best) return run.tide === MAXTIDE ? 'The water does not go any higher than that.' : '';
    return run.tide + 1 === T.best && T.done === run.tide ? `The water can come higher now: ${TIDES[run.tide].name}.` : '';
  }
  // ------------------------------------------------------------ every frame
  draw(dt, t) {
    const { sim, rigs, cam, fx } = this.c,
      g = sim.goal;
    for (const e of sim.enemies)
      if (e.shade && !this.ghosts.has(e.id) && rigs.get(e.id)) {
        this.ghosts.add(e.id);
        oneInk(rigs.get(e.id), e.k);
      }
    if (this.dark.on) this.dark.draw(sim, rigs, cam);
    if (this.fire && g) this.fire.update(g, t, dt, fx);
    if (this.chick && g && g.w) {
      const w = g.w;
      this.gone = g.lost ? (this.gone || 0) + dt : 0;
      this.chick.vis(this.gone < 1.6);
      this.chick.update({ ...w, y: this.gone ? this.gone * 0.1 : 0, x: w.x - this.gone * 4, z: w.z + this.gone * 1.5, k: 'chick', d: {}, spawnT: 0, flash: w.inv > 1.2 ? 0.1 : 0, scared: w.inv > 0 || g.lost, hop: w.inv > 1 ? Math.sin((1.4 - w.inv) * 7.8) * 0.5 : 0 }, dt, GLINT); // prettier-ignore
    }
    for (const r of sim.risen) {
      if (Math.random() < 0.5)
        fx.p(
          r.x + (Math.random() - 0.5) * 0.9,
          0.1,
          r.z + (Math.random() - 0.5) * 0.9,
          0,
          1.6 + r.t,
          0,
          INKCOL[r.k.split(/[:^]/)[0]] ?? 0xffffff,
          0.12,
          0.5,
          -1,
        );
    }
    if (sim.bare) this.c.bareHands();
    const e = $('goal');
    if (g && this.c.fighting() && ['hold', 'ward', 'chase', 'nine'].includes(g.k)) {
      const [s, v] =
        g.k === 'hold'
          ? [g.done ? 'It has caught' : g.in ? 'Stay with it' : 'It is going out', g.v / g.need]
          : g.k === 'ward'
            ? [
                g.lost
                  ? 'It has gone home'
                  : ['', 'One more and it goes home', 'It is having a lovely time', 'It is having a lovely time'][g.w.hp],
                g.w.hp / 3,
              ]
            : g.k === 'nine'
              ? ['Answer each of them once', sim.enemies.filter((q) => q.k === 'guest' && q.st === 'kneel').length / 9]
              : ['It is getting away', 1 - g.t / g.T];
      e.className = 'on';
      e.firstChild.textContent = s;
      e.lastChild.style.setProperty('--v', Math.max(0, Math.min(1, v)));
    } else e.className = '';
  }
  // things that happen in a fight that main.js has never heard of
  event(v) {
    const { fx, A, float, sh, banner, sim, friend } = this.c,
      e = v.e,
      p = sim.p;
    switch (v.k) {
      case 'cue':
        if (v.c === 'other') {
          A.play('gong');
          banner(MASTERS[v.who].name, 'Could not wait');
        }
        if (v.c === 'helper') {
          const w = { chick: ['Somebody small', 'It said it would see you upstairs', 'chick'], reedling: ['Elbow!', 'Four reedlings, all at once', 'skit'], barnacle: ['“Hit first!” “Hold on!”', 'Two barnacles, mid-argument', 'shell'], stilt: ['A stilt, passing', 'It falls on them. It is fine', 'spear'], hand: ['A hand comes down', 'It is very careful about it', 'hand'] }[v.who]; // prettier-ignore
          if (!w) break;
          banner(w[0], w[1]);
          A.play(v.who === 'hand' ? 'boom' : 'heavy');
          sh(0.5);
          fx.ring(e.x, e.z, 0.4, 3, 0.4, 0xffffff, 0.5, 0.9);
          if (w[2] === 'hand') friend(new Hand2(this.c.scene), e.x, e.z, 1.6);
          else
            for (let i = 0; i < (v.who === 'reedling' ? 4 : v.who === 'barnacle' ? 2 : 1); i++)
              friend(
                RIGS[w[2]](this.c.scene),
                e.x + (i % 2 ? 1 : -1) * (1.7 + e.r) + i * 0.2,
                e.z + 0.8 - (i >> 1) * 1.6,
                2.6,
                w[2],
                i % 2 ? -1.6 : 1.6,
              );
        }
        break;
      case 'bowedout':
        float('shaken', e.x, e.z, 'good');
        fx.burst(e.x, 1, e.z, 20, 0, TAU, 7, INKCOL[e.k], { up: 5, s: 0.13 });
        break;
      case 'gotup':
        A.play('ward');
        float('up again', e.x, e.z, 'dim');
        break;
      case 'wavelet':
        A.play('boom');
        banner('The wave gets in the way', '“Sorry!” it says. “Sorry! Sorry!”');
        fx.ring(v.x, v.z, 0.4, 6, 0.6, 0x23b7c9, 0.9, 0.3);
        for (let i = 0; i < 40; i++)
          fx.burst(v.x, 0.2, v.z, 1, Math.random() * TAU, 0.4, 9, i % 3 ? 0x7de3ff : 0xffffff, { up: 7, s: 0.17, T: 0.8 });
        sh(0.5);
        break;
      case 'goal':
        A.sting('spare');
        fx.ring(v.x, v.z, 0.4, 7, 0.7, 0xffc400, 0.7);
        break;
      case 'ouch':
        A.play('hurt');
        fx.burst(v.x, 0.6, v.z, 8, 0, TAU, 4, 0xfffaf0, { up: 4, s: 0.1 });
        float(v.hp > 0 ? 'ow' : 'going home', v.x, v.z, 'dim');
        break;
      case 'touch':
        A.play(v.lost ? 'gong' : 'break');
        fx.ring(e.x, e.z, 0.4, 3, 0.4, 0xffffff, 0.5, 0.9);
        break;
      case 'gotaway':
        A.play('dash');
        fx.burst(e.x, 1, e.z, 16, 0, TAU, 6, 0x3f7bff, { up: 5, s: 0.12 });
        break;
      case 'drop':
        A.play('swing', { n: 1 });
        break;
      case 'sat':
        A.play('charge');
        float('thank you', e.x, e.z, 'good');
        break;
      case 'bite':
        if (this.c.run && this.c.run.below) {
          fx.burst(e.x, 1.4, e.z, 26, 0, TAU, 3, INKCOL[e.k] ?? 0xffe2a0, { up: 9, g: -3, s: 0.13, T: 1.1 });
          if (e.k === 'nobody') {
            const [a, b] = B.telling(this.c.led(), (this.told = (this.told || 0) + 1) - 1);
            banner(a, b);
          }
        }
        break;
      case 'strike':
        if (v.s.under) {
          // it comes up through the floor
          A.play('boom');
          fx.burst(v.shape.x, 0.1, v.shape.z, 14, 0, TAU, 3, 0xf3e8d2, { up: 9, s: 0.12, T: 0.6 });
        }
        break;
    }
  }
  phaseName(e) {
    return e.k === 'nobody' ? B.TEXT.phase[e.phase - 2] : e.phase === 3 ? 'All of them at once' : 'The second lesson';
  }
  // what the word over an open enemy says
  eatWord(e) {
    const { run } = this.c;
    return run && run.below ? (e.k === 'nobody' ? 'TELL IT' : 'LET GO') : null;
  }
  // ------------------------------------------------------------ the shore: a knock, a chip, an empty place
  build(S) {
    const T = this.T,
      [x, z] = S.L.stair,
      n = B.heardN(T);
    this.S = S;
    this.know = { t: 0, n: 0, st: 'off', still: 0 };
    this.ready = this.c.has('clues') && B.ready(T, this.ends());
    if (T.open || (n && this.c.has('clues')))
      S.thing({
        id: 'understep',
        x: x + 1.25,
        z: z + 1.0,
        r: 0,
        reach: 1.5,
        h: 1.0,
        name: () => 'The bottom step',
        desc: () =>
          T.open ? (T.below ? 'It has been left open' : 'Nobody is in') : this.ready ? 'Nobody is knocking' : 'It sounds hollow',
        verb: () => (T.open ? 'Go under' : ''),
        use: () => this.under(true),
      });
    if (this.after() && this.c.has('tides')) {
      // a pole with a ring on it, at whatever height you last left the water
      const X = x + 3.25,
        Z = z + 0.9,
        h = 0.3 + (Math.min(this.top(), T.set || 0) / MAXTIDE) * 2.1;
      for (let i = 0; i < 6; i++)
        S.put(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 8), i % 2 ? S.M.teal : S.M.cream, X, 0.21 + i * 0.42, Z, { sh: i < 3 });
      S.put(new THREE.TorusGeometry(0.24, 0.08, 7, 16), S.M.gold, X, h, Z, { r: [Math.PI / 2, 0, 0], sh: false });
      S.thing({
        id: 'water',
        talk: 1,
        x: X,
        z: Z,
        r: 0.3,
        reach: 1.3,
        h: 2.8,
        name: () => 'The water',
        desc: () =>
          T.set
            ? `${TIDES[Math.min(this.top(), T.set) - 1].name}${T.bare ? '. No sword' : ''}`
            : T.bare
              ? 'No sword'
              : 'As low as it goes',
        verb: () => 'Look at',
        new: () => this.top() > (this.T.asked || 0),
        use: () => this.mark(null, null),
      });
    }
    if (T.open) {
      // the step stands open on a stone, and it is dark in there
      S.put(new THREE.BoxGeometry(3.5, 0.08, 0.9), S.M.ink, x, 0.05, z + 0.62, { sh: false });
      S.put(new THREE.BoxGeometry(3.7, 0.3, 1.15), S.M.gold, x, 0.62, z + 0.5, { r: [-0.5, 0, 0] });
      S.put(new THREE.SphereGeometry(0.2, 10, 7), S.M.stone, x + 1.4, 0.16, z + 0.95);
    }
    // the places where people you ate used to be, once you have let go of them
    for (const q of S.trace)
      if (T.freed[q.k]) {
        S.bowl(q.x + 0.9, q.z + 0.7, 1);
        S.thing({
          id: 'less_' + q.k,
          x: q.x,
          z: q.z,
          r: 0,
          reach: 1.9,
          h: 1.3,
          name: () => MASTERS[q.k].name,
          desc: () => B.lessGone(q.k),
          verb: () => '',
        });
      }
    if (T.below) this.sit(S);
  }
  sit(S) {
    const [x, z] = S.L.stair,
      A = new Actor('nobody', S.g, x - 3.0, z + 1.7, 0.35, null, 0.52);
    S.actors.push(A);
    S.thing({
      id: 'nobody',
      x: A.x,
      z: A.z,
      r: 0.75,
      reach: 1.9,
      h: 2.7,
      name: () => 'Nobody',
      desc: () => 'Is here',
      verb: () => 'Sit with',
      use: () => {
        const T = this.T,
          day = S.S.day,
          i = T.day === day ? Math.max(0, T.sit - 1) : T.sit,
          L = T.day === day && this.satDay === day ? ['You sit for a while longer.'] : B.SITS[i % B.SITS.length];
        this.satDay = day;
        if (T.day !== day) this.set({ sit: T.sit + 1, day });
        S.speak(
          L.map((t) => ({ w: null, t })),
          A,
          null,
        );
      },
    });
  }
  shoreStep(ev, dt) {
    const S = this.S,
      { c } = this;
    if (!S || !S.on || S.panel()) return;
    const T = this.T,
      p = c.sim.p,
      K = this.know,
      [x, z] = S.L.stair,
      still = Math.hypot(p.vx, p.vz) < 0.7;
    // stand a while where somebody used to be
    const q = S.trace.find((r) => Math.hypot(r.x - p.x, r.z - p.z) < 2);
    if (q && still && !T.heard.place && !T.freed[q.k]) {
      this.at = (this.at || 0) + dt;
      if (this.at > 1.6) {
        this.at = 0;
        c.A.play('knock');
        S.mutter({ x: q.x, z: q.z, top: () => 0.9 }, 'There is nobody here.');
        this.clue('place');
      }
    } else this.at = 0;
    if (T.open || !B.heardN(T)) return;
    const near = Math.abs(p.x - x) < 3.4 && p.z < z + 5.2;
    if (!near) {
      if (K.st !== 'off') this.quiet();
      return;
    }
    if (this.ready) document.body.dataset.knock = 1;
    K.t += dt;
    if (ev.some((v) => v.k === 'guard')) K.press = 0;
    else K.press = (K.press ?? 9) + dt;
    const at = V(x, 0, z + 1.6),
      G = c.sim.glint;
    if (K.st === 'off') {
      K.still = still ? K.still + dt : 0;
      if (K.still > 1.1) Object.assign(K, { st: 'wait', t: 0, n: 0, gap: 0.2 });
    } else if (K.st === 'wait' && K.t > K.gap) {
      Object.assign(K, { st: 'glint', t: 0, press: 9 });
      if (this.ready) {
        c.A.play('glint');
        c.fx.star(x, 0.55, z + 0.5, 0.9, 0xffffff, 0, 0, c.cam);
        c.fx.mark({ t: 'disc', x: at.x, z: at.z, r: 1.7, a0: 0 }, false, G, 'z');
      }
    } else if (K.st === 'glint' && K.t >= G) {
      // it lands, exactly when it said it would. A thumb is allowed to be a little late
      c.A.play('knock');
      c.fx.burst(x, 0.3, z + 0.7, 7, 0, 2.4, 3, S.P.sand, { up: 3, s: 0.09 });
      Object.assign(K, { st: 'land', t: 0, was: K.press < c.sim.parryWin * 1.35 });
    } else if (K.st === 'land' && (K.was || K.t > 0.09)) {
      const good = this.ready && (K.was || K.press < 0.09);
      if (good) {
        K.n++;
        c.A.play('parry', { n: K.n });
        c.fx.star(p.x, 1.2, p.z - 0.7, 1.35, 0xffc400, 0, 0, c.cam);
        c.fx.ring(at.x, at.z, 0.2, 1.4 + K.n * 0.9, 0.4, 0xffffff, 0.28, 0.1);
        c.fx.burst(p.x, 1.1, p.z - 0.6, 16, Math.PI, 2.6, 10, 0xffe45c, { s: 0.09, T: 0.35, g: 6 });
      } else if (this.ready) K.n = 0;
      if (K.n >= 3) {
        this.quiet();
        c.A.sting('spare');
        c.sh(0.5);
        this.set({ open: 1 });
        c.later(() => this.under(false), 900);
        this.ready = false;
        return;
      }
      K.k = ((K.k || 0) + 1) % 3;
      // three, and then it is somebody else's turn
      Object.assign(K, { st: 'wait', t: 0, gap: good || K.k ? 0.5 : 2.6 });
      if (!good && !K.k) K.n = 0;
    }
  }
  quiet() {
    this.know = { t: 0, n: 0, st: 'off', still: 0 };
    delete document.body.dataset.knock;
  }
  // ------------------------------------------------------------ under the bottom step
  under(again) {
    const { c } = this,
      T = this.T,
      L = B.plate(c.led(), T);
    this.quiet();
    this.told = 0;
    c.setRun({
      v: 2,
      below: 1,
      after: 1,
      level: 0,
      plateful: L,
      deeds: { below: 1 },
      seats: [],
      eaten: [],
      spared: [],
      met: [],
      floor: 0,
      room: 0,
      deaths: 0,
      time: 0,
      fell: 0,
      diff: c.opt.diff,
      blade: c.led().blade,
      door: 'hunt',
      p: null,
    });
    this.home = homes(c.shoreS(), c.led());
    if (again && T.at) c.run.level = T.at;
    c.wipe(() => {
      c.leaveShore();
      c.load();
      c.sim.clearField();
      c.A.music('under', 0);
      c.stage.start('descend', {});
      c.cards(again ? B.TEXT.again : B.TEXT.open, () => c.wipe(() => this.level()));
    });
  }
  // whoever is alive on the shore comes down with you, in the ways they taught you
  load() {
    const { sim, run } = this.c;
    if (!run.p) B.dress(sim.p, this.home || []);
    sim.bare = true;
  }
  level() {
    const { c } = this,
      { run, sim } = c,
      L = B.LEVELS[run.level];
    c.cine(null);
    c.wipeRigs();
    c.world.set('under', run.level, L === 'nobody' ? 'nobody' : null);
    this.undress();
    this.set({ at: run.level });
    c.snap();
    const t = B.TEXT;
    if (L === 'her') return this.her();
    B.enterBelow(sim, run);
    if (L === 'nobody') return this.meetNobody();
    c.A.music(L === 'table' ? 'nine' : 'under', 1);
    const go = () => {
      c.cine(null);
      c.mode('fight');
      c.show(null);
      c.banner(...(L === 'step' ? t.step : t.tableB));
      if (L === 'step') c.later(() => c.run === run && c.fighting() && c.banner(...t.how), 2700);
    };
    if (L === 'table' && !run.tableSaid) {
      run.tableSaid = 1;
      c.cine({ k: 'rest' });
      c.cards(t.table, go);
    } else go();
  }
  clear() {
    const { c } = this,
      { run, sim } = c,
      t = B.TEXT,
      L = B.LEVELS[run.level];
    c.mode('wait');
    sim.heal(sim.p.max * 0.35);
    const on = () => {
      run.level++;
      run.fell = 0;
      sim.mercy = 1;
      c.wipe(() => this.level());
    };
    let say = t.after;
    if (L === 'step') {
      const F = run.plateful.slice(0, 4);
      if (F.length) this.set({ freed: { ...this.T.freed, ...Object.fromEntries(F.map((k) => [k, 1])) } });
      say = F.length ? t.freed(list(F.map((k) => MASTERS[k].name))) : t.hats;
    }
    c.later(() => {
      if (c.getMode() !== 'wait') return;
      c.cine({ k: 'rest' });
      c.cards(say, on);
    }, 700);
  }
  her() {
    const { c } = this,
      { sim, run } = c,
      h = B.TEXT.her;
    sim.clearField();
    c.npc([{ k: 'her', x: 1.6, z: 0.4, a: -Math.PI / 2 + 0.8, st: 'kneel' }], { ...h, id: 'her' });
    Object.assign(sim.p, { x: -1.5, z: 0.9, a: Math.PI / 2 - 0.4 });
    c.cine({ k: 'kneel', e: { x: 1.4, z: 0.4, k: 'npc' } });
    c.mode('choice');
    c.A.music('her', 0);
    c.ask(h.name, h.text, h.opts, (o) => {
      c.A.play('ok');
      resolve(sim, run, o.fx, Math.random);
      c.cards([o.then, ...h.end], () => {
        run.level++;
        c.snap();
        c.wipe(() => this.level());
      }, h.name); // prettier-ignore
    });
  }
  meetNobody() {
    const { c } = this,
      { sim } = c,
      e = sim.enemies[0],
      N = B.FOES.nobody;
    e.spawnT = 0;
    e.a = 0;
    sim.p.z = 4.4;
    c.A.music('nobody', 0);
    c.intro(e, N.name, N.epithet, N.intro);
  }
  // both of the things you know how to do, and neither of them is it
  kneel(e) {
    const { c } = this,
      { sim } = c,
      t = B.TEXT,
      box = $('choice').querySelector('.in'),
      b3 = $('ch-3');
    c.mode('wait');
    c.slow(0.25, 0.9);
    c.A.music('nobody', 0);
    c.later(() => {
      e.x = 1.2;
      e.z = -0.4;
      e.a = -0.5;
      Object.assign(sim.p, { x: e.x - 3.2, z: e.z + 0.7, a: Math.PI / 2, st: 'free' });
      c.cine({ k: 'kneel', e, far: 1.18, up: 0.35 });
      c.mode('choice');
      $('ch-n').textContent = 'Nobody';
      $('ch-l').textContent = t.down;
      const E = $('ch-eat'),
        S = $('ch-sp'),
        was = [E.onclick, S.onclick],
        reset = () => {
          [E.onclick, S.onclick] = was;
          E.disabled = S.disabled = false;
          b3.hidden = true;
          box.classList.remove('three');
          E.firstChild.textContent = 'Eat';
          S.firstChild.textContent = 'Spare';
        },
        third = () => {
          if (!b3.hidden) return;
          b3.hidden = false;
          box.classList.add('three');
          b3.firstChild.textContent = t.third[0];
          b3.lastChild.textContent = t.third[1];
          b3.onclick = () => {
            reset();
            c.A.play('ok');
            this.supper();
          };
          if (c.device() !== 'touch') setTimeout(() => b3.focus({ preventScroll: true }), 60);
        };
      $('ch-eat-d').textContent = t.eat[1];
      $('ch-sp-d').textContent = t.spare[1];
      E.onclick = () => {
        E.disabled = true;
        $('ch-eat-d').textContent = t.eat[2];
        c.A.play('empty');
        third();
      };
      S.onclick = () => {
        S.disabled = true;
        $('ch-sp-d').textContent = t.spare[2];
        c.A.play('knock');
        third();
      };
      this.reset = reset;
      c.show('choice', '#ch-eat');
    }, 1300);
  }
  supper() {
    const { c } = this,
      { run } = c,
      T = this.T,
      cook = this.home.includes('cook'),
      text = B.SUPPER.text(cook);
    c.mode('wait');
    c.show(null);
    D.add(run.deeds, 'end_supper');
    c.over(run, 'below');
    c.store.set({ ends: { ...this.ends(), supper: 1 } });
    this.set({ below: T.below + 1, at: 0 });
    c.endId('supper');
    c.shoreStir();
    c.A.sting('supper');
    const spared = this.home.filter((k) => k !== 'first');
    c.wipe(() => {
      c.wipeRigs();
      c.sim.clearField();
      c.A.music('ending_supper', 0);
      c.stage.start('supper', { n: text.length, cook, spared });
      c.cards(text, () => {
        c.mode('end');
        $('en-t').textContent = B.SUPPER.title;
        $('en-s').textContent = T.below
          ? 'It had been hoping you would.'
          : `${run.deaths ? 'It took a few goes. ' : ''}There is one more at the water now. From now on you may leave the sword at the foot of the stair, if you like.`;
        c.show('ending');
      });
    });
  }
  dispose() {
    this.undress();
  }
  larder() {
    const s = this.ends();
    return s.supper ? [[B.SUPPER.title, 'found', 1]] : [];
  }
  tideRow() {
    const T = this.T;
    return this.after()
      ? [['The water', T.done ? `${T.done} of ${MAXTIDE}: ${TIDES[T.done - 1].name.toLowerCase()}` : 'has started to rise', 1]]
      : [];
  }
}
export { GLY };
// the one from upstairs, open handed this time
class Hand2 {
  constructor(scene) {
    this.f = new Fist(scene);
  }
  update(o) {
    const g = this.f.g,
      u = Math.min(1, o.t / 0.16);
    g.position.set(o.x, o.t < 1 ? 12 * (1 - u) * (1 - u) : (o.t - 1) * 26, o.z);
  }
  dispose() {
    this.f.dispose();
  }
}
