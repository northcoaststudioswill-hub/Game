// The longer climb, on the page. One object, made once in main.js and called at a few named moments; the rules are in wide*.js beside it.
// It is told: began, room, entered, prize, left, dead, over, event, draw, wipe, dress.
import * as THREE from 'three';
import { TAU, clamp } from './gfx.js';
import { Ground, stage, errandProps } from './wideview.js';
import { plan, lengthen, rooms, pieceAt, isPiece, isErrand } from './widerun.js';
import { PIECES, prizeOf } from './wideset.js';
import { PLACES, mine } from './wideground.js';
import { errand, dues } from './wideerrands.js';
import { RIVALS, isRival, choose, remember } from './widerivals.js';
import { WBLADES } from './widedata.js';
import { LAND } from './roadsim.js';
import { BLADES, ENEMIES } from './data.js';
import { INKCOL } from './rigs.js';
import { fuse } from './forge.js';
import * as Fg from './forge.js';
import * as D from './deeds.js';
const el = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
const $ = (id) => document.getElementById(id);
// what is on each door
export const WGL = {
  p_ferry: 'M6 30h36l-5 9H11zM24 30V6M24 8l12 9-12 5M4 44q5-4 10 0t10 0 10 0 10 0',
  p_wind: 'M4 18h24a6 6 0 1 0-6-6M4 26h34a6 6 0 1 1-6 6M4 34h16a5 5 0 1 1-5 5',
  p_soup: 'M6 22h36q0 18-18 18T6 22zM16 16q-4-5 0-10M24 16q-4-5 0-10M32 16q-4-5 0-10M34 24L44 8',
  p_vespers: 'M12 26q0-14 7-14t7 14l2 3H10zM17 32a2 2 0 1 0 4 0M30 36q0-9 5-9t5 9l2 2H28zM34 41a1 1 0 1 0 2 0M19 12V6',
  p_mirror: 'M24 4v40M18 14a6 7 0 1 0-1 13M6 40q0-10 10-12M30 14a6 7 0 1 1 1 13M42 40q0-10-10-12',
  p_pairs: 'M14 18a6 6 0 1 0-1 0M34 18a6 6 0 1 0 1 0M8 40V28q6-6 12 0v12M28 40V28q6-6 12 0v12M20 32h8',
  p_chains: 'M14 8a7 7 0 1 0 6 11l6-6a7 7 0 1 0-6-7M34 40a7 7 0 1 0-6-11l-6 6a7 7 0 1 0 6 7M20 28l8-8',
  p_wicks: 'M10 42V26M10 22q-4-5 0-12 4 7 0 12M22 42V30M22 26q-4-5 0-12 4 7 0 12M34 42V26M34 22q-4-5 0-12 4 7 0 12M4 42h38',
  p_seats: 'M10 6v36M10 24h12v18M10 14h2M38 6v36M38 24H26v18',
  p_flight: 'M4 42h10v-9h10v-9h10v-9h10V6M8 24l12-12M12 12h8v8',
  e_cloak: 'M24 6a4 4 0 1 1 4 5q-4 1-4 5L6 32h36L24 16M10 32v10h28V32',
  e_loan: 'M8 6h26l6 6v30H8zM14 16h14M14 23h20M14 30h20M14 37h8M34 6v6h6',
  e_seed: 'M12 26h24l-4 17H16zM24 26V14M24 18Q12 18 12 8q12 0 12 10M24 14q0-8 10-9 0 9-10 9',
  e_signs: 'M24 4v40M24 9H10l-5 5 5 5h14M24 23h14l5 5-5 5H24',
  e_pawn: 'M6 30h36M10 30v12h28V30M24 24a10 8 0 0 1 10 6H14a10 8 0 0 1 10-6zM24 20v4M12 12l4 4M36 12l-4 4M24 6v6',
};
const CSS = `
.door[class*=' p_']{--pc:#37e0c0!important;--ac:#1c0a26}.door[class*=' e_']{--pc:#ffd36b!important;--ac:#6a3fd0}
#prog .p{border-radius:0;clip-path:polygon(50% 0,64% 34%,100% 50%,64% 66%,50% 100%,36% 66%,0 50%,36% 34%);background:var(--ink);border:0;width:21px;height:21px}#prog .p.now{background:var(--gold);width:27px;height:27px}#prog .p.next{background:var(--cream)}
#wbar{position:absolute;left:50%;top:clamp(12px,2.6vw,26px);transform:translateX(-50%);background:var(--ink);color:var(--cream);font-weight:700;font-size:17px;padding:4px 16px 6px;display:none;white-space:nowrap}#wbar.on{display:block}#wbar u{display:block;height:6px;background:linear-gradient(var(--gold) 0 0) 0 0/calc(100%*var(--v,0)) 100% no-repeat #4a3a5c;margin-top:3px;text-decoration:none}
@media(min-width:900px){#bl-g:has(:nth-child(8)){grid-template-columns:repeat(4,minmax(0,1fr))}}#ban-b{max-width:calc(100% - 24px);text-wrap:balance;line-height:1.35}@media(max-width:760px){#wbar{top:196px;font-size:15px}}@media(max-height:480px){#wbar{top:10px;font-size:14px}}`;
export class Wide {
  // c: see the call in main.js
  constructor(c) {
    this.c = c;
    this.ground = new Ground(c);
    this.st = null;
    this.met = new Set();
    const s = el('style');
    s.textContent = CSS;
    document.head.append(s);
    const b = (this.bar = el('div'));
    b.id = 'wbar';
    b.append(el('span'), el('u'));
    $('hud').append(b);
    // the dark in the room with four wicks: over the floor and the sky, under every mark
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.veil = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        transparent: true,
        uniforms: { k: { value: 0 } },
        vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader: `uniform float k;void main(){gl_FragColor=vec4(.05,.03,.16,k);}`,
      }),
    );
    this.veil.frustumCulled = false;
    this.veil.renderOrder = 0.47;
    this.veil.visible = false;
    c.scene.add(this.veil);
    this.vc = {
      scene: c.scene,
      fx: c.fx,
      world: c.world,
      cam: c.cam,
      play: (k, o) => c.A.play(k, o),
      float: c.float,
      sh: c.sh,
      sim: () => this.sim0 || c.sim,
      you: c.you,
      still: c.still,
      dim: (k) => {
        this.veil.visible = k > 0.02;
        this.veil.material.uniforms.k.value = 0.62 * k;
      },
    };
  }
  get led() {
    return this.c.led().wide || {};
  }
  set(p) {
    this.c.setLed({ wide: { ...this.led, ...p } });
  }
  has(k) {
    return this.c.has(k);
  }
  // ------------------------------------------------------------ a hunt begins
  began(run) {
    if (run.rush || run.road || run.below || run.kidL) return;
    const L = this.led;
    plan(run, Math.random, (k) => this.has(k), {
      ...(L.seen || {}),
      riv: Object.fromEntries(Object.entries(L.riv || {}).map(([k, m]) => [k, m.n])),
    });
    const died = D.get(this.c.led().deeds, 'died');
    run.wide.mem = structuredClone(L.riv || {});
    for (const k of Object.keys(RIVALS))
      run.wide.mem[k] = { n: 0, kind: 0, died: 0, sword: 'drowned', ...run.wide.mem[k], all: died };
    run.wide.own = this.c.led().blades.slice();
    // what they have come to do for you, every time
    if ((run.wide.mem.bunting.n || 0) >= RIVALS.bunting.meet.length) run.tip = 1;
  }
  loaded(run, first) {
    if (first && run.wide && (run.wide.mem.plank.n || 0) >= RIVALS.plank.meet.length)
      (this.c.sim.p.perk = this.c.sim.p.perk || {}).wbox = 1;
  }
  // the first moment of a stop, before anything is set up. New things may have turned up: the stair is as long as it is now
  step(run) {
    if (!run.wide || run.fell) return;
    lengthen(run, (k) => this.has(k));
    // a stair that has just grown a set piece has it here, if this is where it goes
    const pc = pieceAt(run);
    if (pc && !isPiece(run.door)) run.door = 'p_' + pc;
    if (run.room === 0) this.owed('floor');
  }
  owed(at) {
    const { run, sim } = this.c;
    if (!run.wide) return;
    const L = dues(sim, run, at, Math.random);
    if (L.grown) this.c.wear(L.grown);
    L.forEach(([a, b], i) => this.c.later(() => this.c.run === run && this.c.banner(a, b), 2700 + i * 2700));
    if (L.length) this.c.snap();
  }
  // which ground the room has, for world.set
  under(sim) {
    const A = sim.A;
    if (!mine(A)) return null;
    const L = LAND[A.id];
    return L.kind === 'bar' || L.hole || L.x !== 11 || L.z !== 7.6 ? A.id : null;
  }
  // a stop where nobody fights. True: this has taken care of it
  door() {
    const { c } = this,
      { run, sim } = c;
    if (!isErrand(run.door)) return false;
    const id = run.door.slice(2),
      q = errand(sim, run, id, Math.random);
    sim.clearField();
    D.add(run.deeds, 'errand_' + id);
    c.npc(q.k ? [{ k: q.k, x: 1.5, z: 0.7, a: -Math.PI / 2 + 0.7 }] : [], { ...q, id });
    Object.assign(sim.p, { x: -1.6, z: 1.2, a: Math.PI / 2 - 0.5 });
    this.props(id);
    c.cine({ k: 'kneel', e: { x: 1.4, z: 0.6, k: 'npc' } });
    c.mode('choice');
    c.A.music(c.floorId(), 0);
    c.ask(q.name, q.text, q.opts, (o) => {
      c.A.play('ok');
      const was = sim.p.blade,
        had = Object.keys(sim.p.mut),
        more = o.go();
      if (sim.p.blade !== was) c.setBlade(sim.p.blade);
      const got = Object.keys(sim.p.mut).filter((k) => !had.includes(k));
      if (got.length) c.wear(got);
      c.cards([o.then, more].filter(Boolean), () => c.fused(fuse(sim.p), () => this.on()), q.name);
    });
    return true;
  }
  on() {
    const { run } = this.c;
    run.room++;
    run.door = 'hunt';
    run.fell = 0;
    this.c.next();
  }
  // what is on the floor beside whoever it is
  props(id) {
    this.c.prop(errandProps(id), id);
    void ENEMIES;
  }
  // ------------------------------------------------------------ the fight has just been set up
  entered(sim) {
    const { c } = this,
      { run } = c;
    this.dress(sim, run);
    const g = sim.goal;
    if (g && PIECES[g.k]) {
      const q = PIECES[g.k];
      if (!run.fell) c.banner(...q.how);
      return;
    }
    const pl = mine(sim.A) && PLACES[sim.A.id];
    if (pl && !run.fell) {
      // said the first few times, and then you know
      const S = this.led.lands || {},
        n = S[sim.A.id] || 0;
      if (n < 2) {
        this.set({ lands: { ...S, [sim.A.id]: n + 1 } });
        c.later(() => c.run === run && c.fighting() && c.banner(...pl.say), run.room ? 500 : 2700);
      }
    }
  }
  // everything that stands in it. Also for a fight being watched again
  dress(sim, run) {
    this.wipe();
    this.sim0 = sim;
    if (sim.wst.length || mine(sim.A)) this.ground.build(sim);
    void sim;
    const g = sim.goal;
    if (g && PIECES[g.k]) {
      this.st = stage(g.k, this.vc, sim, g, run || this.c.run);
      this.sk = g.k;
    }
  }
  wipe() {
    this.ground.wipe();
    if (this.st) this.st.end();
    this.st = null;
    this.sk = null;
    this.vc.dim(0);
    this.bar.className = '';
  }
  // ------------------------------------------------------------ what there is for it. Null: this was not one of ours
  prize() {
    const { c } = this,
      { run, sim } = c;
    if (!isPiece(run.door)) return null;
    const id = run.door.slice(2),
      g = sim.goal || {},
      r = prizeOf(sim, run, id);
    D.add(run.deeds, (g.lost ? 'missed_' : 'kept_') + id);
    const L = this.led;
    this.set({ seen: { ...(L.seen || {}), [id]: ((L.seen || {})[id] || 0) + 1 } });
    if (r) c.banner(r[0], r[1]);
    if (r && r[2] === 'deep') return ((run.door = 'elite'), [r[0], r[1], 'mut']);
    if (r && r[2] === 'two') run.wtwo = 1;
    return r;
  }
  // a sword that is not beaten out of anybody. then: carry on
  finds(then) {
    const k = this.got;
    this.got = null;
    if (!k || this.c.led().blades.includes(k)) return then();
    this.c.found(k, then);
  }
  // seen the first time this hunt, as it happens
  earned(k) {
    if (this.c.led().blades.includes(k) || this.got) return;
    this.got = k;
  }
  // ------------------------------------------------------------ somebody who came looking has been beaten
  rival(e) {
    const { run, sim } = this.c,
      k = e.k;
    if (!isRival(k) || !run.wide) return;
    const m = remember(run.wide.mem[k], { beaten: 1, sword: sim.p.blade, died: D.get(this.c.led().deeds, 'died') + run.deaths });
    run.wide.mem[k] = m;
    this.set({ riv: { ...(this.led.riv || {}), [k]: m } });
    if (k === 'nettle' && m.n > RIVALS.nettle.meet.length) sim.heal(25);
    if (k === 'nettle' && m.n >= 3 && (m.kind >= 2 || m.n >= 4)) this.earned('after');
  }
  // they have a question. P: { name, who, ask }
  ask(P, then) {
    const { c } = this,
      { sim, run } = c,
      k = P.who;
    sim.clearField();
    this.wipe();
    c.npc([{ k, x: 1.5, z: 0.7, a: -Math.PI / 2 + 0.7, wriv: { ...(run.wide.mem[k] || {}), n: Math.max(0, (run.wide.mem[k].n || 1) - 1) }, wlid: k === 'plank' ? 9 : 0 }], { id: k, k }); // prettier-ignore
    Object.assign(sim.p, { x: -1.6, z: 1.2, a: Math.PI / 2 - 0.5 });
    c.cine({ k: 'kneel', e: { x: 1.4, z: 0.6, k: 'npc' } });
    c.mode('choice');
    c.ask(P.name, P.ask.text, P.ask.opts, (o) => {
      c.A.play('ok');
      const [more, kind] = choose(sim, run, o.fx, Math.random),
        m = remember(run.wide.mem[k], { kind });
      run.wide.mem[k] = m;
      this.set({ riv: { ...(this.led.riv || {}), [k]: m } });
      if (k === 'nettle' && m.n >= 3 && (m.kind >= 2 || m.n >= 4)) this.earned('after');
      c.cards([o.then || more, o.then ? more : null].filter(Boolean), () => (c.endMeet(), c.cine(null), then()), P.name, k, 1);
    });
  }
  dead() {
    const { run, sim } = this.c;
    if (run && run.wide && sim.enemies.some((e) => isRival(e.k))) run.wide.fell = (run.wide.fell || 0) + 1;
  }
  // ------------------------------------------------------------ what happened
  event(v, sim, own) {
    const { c } = this,
      { fx, A, float, sh } = c,
      e = v.e,
      p = sim.p;
    this.ground.event(v);
    if (this.st && this.st.ev) this.st.ev(v);
    switch (v.k) {
      // they are about to do the thing they do. Long before the glint, and under it
      case 'wind': {
        const k = e && e.k,
          s = e && e.atk && e.atk.s;
        if (!s) break;
        if (e.d.flags || (e.atk.str && e.atk.str.flags))
          e.atk.str.flags.forEach((_, i) => !e.atk.i && A.play('wcry', { k, n: i, at: i * 0.13 }));
        else if (s.tumble || s.slop || s.seam || s.swoop || ['nettle', 'pea', 'pod'].includes(k))
          A.play('wcry', { k: s.seam ? 'stitch' : k });
        break;
      }
      case 'splash':
        if (this.sk === 'soup' || !mine(sim.A)) break;
        A.play('wsplash');
        fx.ring(v.x, v.z, 0.2, 1.8, 0.5, 0xffffff, 0.3);
        fx.burst(v.x, -0.2, v.z, 22, 0, TAU, 4, c.world.P.wave, { up: 9, s: 0.16, T: 0.8 });
        float('over it goes', v.x, v.z, 'good');
        break;
      case 'wpiece':
        if (!own) break;
        if (v.k === 'wpiece' && v.clean) {
          if (this.sk === 'ferry') this.earned('oar');
          if (this.sk === 'wind') this.earned('reply');
        }
        // rung right through without a wrong one, or for having stood there and rung them twice
        if (this.sk === 'vespers' && (v.clean || ((this.led.seen || {}).vespers || 0) >= 1)) this.earned('clapper');
        if (!v.clean && this.sk === 'wind' && ((this.led.seen || {}).wind || 0) >= 2) this.earned('reply'); // or for keeping at it
        break;
      case 'wgust':
        A.play('glint');
        break;
      case 'again':
        if (this.sk === 'wind') fx.stroke(Array.from({ length: 14 }, (_, i) => [v.shape.x + Math.sin(v.shape.a0) * i * 2, 0.9 + 0.3 * Math.sin(i * 1.4), v.shape.z + Math.cos(v.shape.a0) * i * 2]), 0.8, 0xffffff, 0.4); // prettier-ignore
        break;
      case 'wanswer':
        float(`${v.n}`, p.x, p.z, 'good');
        break;
      case 'wcrack':
        A.play('wbreak');
        fx.burst(v.x, 0.7, v.z, 18, v.a, 2.4, 8, { pot: 0x3b57b0, lamp: 0xffe9a0, spool: 0xe8b48a, sheaf: 0xffc93d }[v.w], {
          up: 5,
          s: 0.14,
        });
        if (v.w === 'sheaf') fx.stroke(Array.from({ length: 9 }, (_, i) => [v.x + Math.sin(v.a) * i * 0.7, 1.5 * (1 - i / 9), v.z + Math.cos(v.a) * i * 0.7]), 1.5, 0xffc93d, 0.45); // prettier-ignore
        break;
      case 'mine':
        if (v.what === 'wpot' || v.what === 'wlamp') {
          A.play('boom');
          sh(0.4);
          fx.ring(v.x, v.z, 0.4, v.shape.r * 1.05, 0.4, v.what === 'wpot' ? 0xffb070 : 0x9fe8ff, 0.6);
          fx.burst(v.x, 0.4, v.z, 34, 0, TAU, 7, v.what === 'wpot' ? 0xff8a3c : 0xfff0b0, { up: 8, s: 0.17, T: 0.8 });
        }
        if (v.what === 'wsheaf') {
          A.play('boom');
          sh(0.3);
          for (let i = 1; i < 6; i++) fx.burst(v.x + Math.sin(v.shape.a0) * i, 0.2, v.z + Math.cos(v.shape.a0) * i, 6, 0, TAU, 4, 0xffd76a, { up: 5, s: 0.12 }); // prettier-ignore
        }
        break;
      case 'tied':
        A.play('string');
        v.L.forEach((q) => fx.ring(q.x, q.z, 1.4, 0.5, 0.4, 0xff7fb4, 0.2, 0.8));
        break;
      case 'wrung':
        A.play('wbell', { n: v.n });
        sh(0.2);
        break;
      case 'wmown':
        A.play('flick');
        fx.burst(v.x, 0.6, v.z, 16, p.a, 2.2, 6, 0x5fcf8a, { up: 5, s: 0.1, T: 0.7 });
        break;
      case 'whid':
        A.play('poised');
        float('they have lost you', p.x, p.z, 'good');
        break;
      case 'wambush':
        fx.star(e.x, 1.4, e.z, 1.3, 0x5fcf8a, 0.4, 1.2, c.cam);
        float('out of nowhere', e.x, e.z, 'good');
        break;
      case 'wwade':
        fx.ring(v.x, v.z, 0.2, 1.4, 0.4, 0xffffff, 0.18);
        A.play('step');
        break;
      case 'wtock':
        A.play('ward');
        fx.burst(v.x, 1, v.z, 7, 0, TAU, 5, 0xfff4dc, { s: 0.08, T: 0.25 });
        break;
      case 'wbonk':
        A.play('wbonk');
        sh(0.3);
        fx.star(v.x, 1.2, v.z, 1.3, 0xffe45c, 0.2, 0, c.cam);
        float('ow', e.x, e.z, 'good');
        break;
      case 'wwoke':
        A.play('wcry', { k: 'doze' });
        fx.star(e.x, 2, e.z, 1, 0xff5f7a, 0, 0, c.cam);
        float(v.why === 'dash' ? 'you woke it up' : 'it is awake', e.x, e.z, 'dim');
        break;
      case 'wyawn':
        A.play('heal');
        float('it slept through all of it', e.x, e.z, 'good');
        break;
      case 'wpot':
        v.left > 0 ? A.play('wcry', { k: 'crock' }) : A.play('wbreak');
        fx.burst(e.x, 0.9, e.z, v.left > 0 ? 8 : 26, 0, TAU, 8, 0xf4ead8, { up: 6, s: v.left > 0 ? 0.09 : 0.18 });
        if (v.left <= 0) float('it is only small', e.x, e.z, 'good');
        break;
      case 'wpotted':
        A.play('wcry', { k: 'crock' });
        float('found another', e.x, e.z, 'dim');
        break;
      case 'wpane':
        A.play('wcry', { k: 'pane' });
        fx.star(e.x + Math.sin(e.a) * 0.7, 1.4, e.z + Math.cos(e.a) * 0.7, 0.9, 0xffffff, 0, 0, c.cam);
        float('straight back', e.x, e.z, 'dim');
        break;
      case 'wpinch':
        A.play('wcry', { k: 'snuff' });
        for (let i = 0; i < 9; i++) fx.p(p.x, 1.1, p.z, (e.x - p.x) * 2.6, 2, (e.z - p.z) * 2.6, 0x7de3ff, 0.13, 0.4, 4);
        float('it has your charge', e.x, e.z, 'dim');
        break;
      case 'wsplit':
        A.play('wcry', { k: 'pod' });
        fx.burst(v.x, 0.8, v.z, 20, 0, TAU, 7, 0x3fae5a, { up: 5, s: 0.13 });
        break;
      case 'wtumble':
        A.play('wcry', { k: 'cask' });
        sh(0.25);
        fx.ring(e.x, e.z, 0.3, 2, 0.3, 0xffe0a0, 0.4);
        break;
      case 'wbeat':
        A.play('wcry', { k: 'drum' });
        fx.ring(e.x, e.z, 0.6, 2.4 + v.n, 0.35, 0x7de3ff, 0.16);
        break;
      case 'wlid':
        A.play('wcry', { k: 'plank' });
        float('the lid is off', e.x, e.z, 'good');
        fx.burst(e.x, 1.4, e.z, 12, 0, TAU, 7, INKCOL.plank, { up: 5, s: 0.12 });
        break;
      case 'wbox':
        A.play('gong');
        c.banner('You sit up in the box', '“There,” says Mr Plank. “I knew it would come in”');
        fx.ring(v.x, v.z, 0.4, 5, 0.6, INKCOL.plank, 0.6);
        fx.burst(v.x, 0.5, v.z, 30, 0, TAU, 7, INKCOL.plank, { up: 8, s: 0.18, T: 0.9 });
        sh(0.5);
        break;
      case 'cue':
        if (v.c === 'helper' && (v.who === 'ferry' || v.who === 'big')) {
          sh(0.6);
          if (v.who === 'ferry') {
            A.play('wcry', { k: 'ferry' });
            c.banner('The ferrywoman looks in', '“Do not mind me,” she says, and puts the pole through them');
            fx.pierce(e.x - 5, 1.4, e.z + 1, Math.PI / 2 + 0.15, 9, 0x37e0c0, 0.6, 0.5);
            A.play('whit', { w: 'oar', h: 1 });
          } else {
            c.banner('It said it would find you', 'It comes up through the floor, very carefully');
            fx.burst(e.x, 0.2, e.z, 40, 0, TAU, 6, 0x5fd0e0, { up: 12, s: 0.2, T: 0.9 });
            fx.ring(e.x, e.z, 0.5, 4, 0.5, 0xffffff, 0.6);
            A.play('boom');
          }
        }
        break;
    }
  }
  // ------------------------------------------------------------ every frame
  draw(dt, t, sim, live) {
    const c0 = this.c.getCine();
    if (sim !== this.sim0 && this.sim0 && (this.st || this.ground.g)) {
      // another fight entirely
      if (!sim.wst.length && !sim.goal) return this.wipe();
    }
    const cn = c0 && c0.k === 'master' ? c0.e : null;
    this.ground.draw(dt, sim, t, cn);
    const g = sim.goal;
    if (this.st && g && g.k === this.sk) this.st.f(dt, t, g, sim);
    // asleep: it says so
    for (const e of sim.enemies) if (e.asleep && e.spawnT <= 0 && Math.random() < 0.025) this.c.float('z', e.x + 0.6, e.z, 'dim');
    const b = this.bar;
    if (!g || !live || !PIECES[g.k] || ['pairs', 'seats'].includes(g.k)) return void (b.className = '');
    const [s, v] = {
      ferry: () => [g.t > g.T - 6 ? 'Nearly there' : 'On the way over', g.t / g.T],
      wind: () => [`Answered ${g.ok} of ${g.n}`, g.ok / g.n],
      soup: () => [`${Math.min(g.got, g.need)} of ${g.need} in the pot`, g.got / g.need],
      vespers: () => [`${g.i} of ${g.need} rung`, g.i / g.need],
      mirror: () => ['Mind the other one', 1],
      chains: () => [`${g.ch.filter((q) => q.hp > 0).length} to go`, 1 - g.ch.reduce((a, q) => a + q.hp, 0) / 6],
      wicks: () => [(g.lit ?? 2) > 2 ? 'Three alight. Hold on' : 'Light three of them', g.v / g.need],
      flight: () => ['Up', g.v || 0],
    }[g.k]();
    b.className = 'on';
    if (b.firstChild.textContent !== s) b.firstChild.textContent = s;
    b.lastChild.style.setProperty('--v', clamp(v, 0, 1));
  }
  // the dots in the corner: one for every stop, a star for what is in the middle
  dots(run) {
    const n = rooms(run);
    return Array.from({ length: n + 1 }, (_, i) =>
      el(
        'i',
        `${i < run.room ? 'done' : i === run.room ? 'now' : 'next'}${i === n ? ' m' : pieceAt(run, run.floor, i) ? ' p' : ''}`,
      ),
    );
  }
  // which swords there is a place for on the log
  shows(k) {
    return !WBLADES[k] || this.c.led().blades.includes(k) || this.has('wswords');
  }
  // six people on the stair, each once
  spoke(run) {
    const L = { ...(this.led.people || {}) };
    (run.met || []).forEach((id) => (L[id] = 1));
    this.set({ people: L });
    if (Object.keys(L).length >= 6) this.earned('question');
  }
  over(run) {
    void run;
    void Fg;
    void BLADES;
  }
}
