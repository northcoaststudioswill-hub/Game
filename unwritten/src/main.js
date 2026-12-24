// THE UNWRITTEN — Genesis Build 001
// Entry point: wires renderer, world, character, controller, camera, input,
// gameplay objects and UI. Each of those lives in its own module; this file only
// connects them and owns the frame loop.

import * as THREE from 'three';
import { ContourCharacter } from './character/character.js';
import { REGION } from './character/anatomy.js';
import { Animator } from './animation/animator.js';
import { ATTACK_DEFS, HEAVY, PLUNGE } from './animation/motions.js';
import { CharacterController } from './physics/controller.js';
import { ThirdPersonCamera } from './camera/thirdPersonCamera.js';
import { Input } from './input/input.js';
import { buildTestWorld } from './world/testWorld.js';
import { buildFirstStratum } from './world/firstStratum.js';
import { PlayerState } from './gameplay/playerState.js';
import { InteractionSystem } from './gameplay/interaction.js';
import { MemoryFragment } from './gameplay/memoryFragment.js';
import { StrikeStele } from './gameplay/strikeStele.js';
import { HandTrail, ImpactRings, ContactShadows, Footprints, HitBurst } from './gameplay/effects.js';
import { Cairn, CAIRN_SITES } from './gameplay/cairn.js';
import { Waveform } from './gameplay/waveform.js';
import { Echoes } from './gameplay/echoes.js';
import { Sherds, SHERDS } from './gameplay/sherds.js';
import { Traces } from './gameplay/traces.js';
import { ChimePool } from './gameplay/pool.js';
import { StandingStones } from './gameplay/standingStones.js';
import { KolusWay } from './gameplay/way.js';
import { Descent } from './descent/index.js';
import { Meru } from './meru/index.js';
import { Pits } from './pits/index.js';
import { LowCountry } from './low/index.js';
import { RayArm, GATHER } from './gameplay/rayArm.js';
import { buildHollowfolk } from './hollowfolk/build.js';
import * as ROSTER from './hollowfolk/roster.js';
import { HollowAnimator, EMOTIONS, GESTURE_NAMES } from './hollowfolk/animator.js';
import { ListeningHollow, HOLLOW, CAMP, MEND } from './hollowfolk/hollow.js';
import { Village } from './hollowfolk/village.js';
import { light as dayAt, blank as dayBlank } from './world/daylight.js';
import { Small } from './world/small.js';
import { CampLife } from './hollowfolk/campLife.js';
import { Encounters } from './hollowfolk/encounter.js';
import { Hud } from './ui/hud.js';
import { TouchControls } from './ui/touch.js';
import { Lab } from './ui/lab.js';
import { Menu } from './ui/menu.js';
import { placeAt, placeSub } from './world/places.js';
import { Lives } from './world/lives.js';
import { Sherdlings } from './world/sherdlings.js';
import { knownWords } from './hollowfolk/lore.js';
import { defaultConfig, mergeConfig, cloneConfig, DETAIL, SHADOW_SIZE } from './config.js';
import { DEG, damp } from './core/math.js';
import { Sound } from './core/audio.js';
import { Post } from './render/post.js';
import { Drafts, lineZ } from './drafts/drafts.js';
import { Journey } from './gameplay/journey.js';
import { ARCS } from './hollowfolk/stories.js';
import { DAY } from './hollowfolk/village.js';
import { PLACES } from './world/places.js';
import { fallY } from './world/layout.js';
import { installSaves } from './core/saves.js';
import { Plumb } from './gameplay/plumb.js';
import { Keeps } from './gameplay/keeps.js';
import { Writing } from './gameplay/writing.js';
import { Score } from './core/score.js';
import { Lamp, Lamps } from './render/lamps.js';
import { Warmer } from './render/warm.js';
import { fillTiles, tilesFull } from './low/ground/tex.js';
import { closeUp, fireAll, setClose } from './world/close.js';
import { Targeting } from './gameplay/targeting.js';

// Saves: slots and the sandbox's keep-nothing mode wrap localStorage before anything reads it (core/saves.js).
installSaves();

const q = new URLSearchParams(location.search);
const UP = new THREE.Vector3(0, 1, 0);

const VALLEY_SMALL = new Set(['traces', 'cairn', 'sherds', 'memory-fragment', 'liri-stones', 'strike-stele', 'hiv-stones', 'sherdlings', 'descent-life', 'descent-rest']);

class Game {
  constructor(hud) {
    const canvas = document.getElementById('view');
    this.canvas = canvas; this.hud = hud;
    this.mobile = matchMedia('(pointer: coarse)').matches || q.has('mobile');
    this.manual = q.has('manual');             // automated tests drive step() themselves
    this.config = defaultConfig(this.mobile);
    try { if (!this.manual) mergeConfig(this.config, JSON.parse(localStorage.getItem('unwritten.config') || 'null')); } catch (e) { /* ignore a damaged save */ }
    this.config.debug = defaultConfig().debug;

    // with the picture pass on, the scene is multisampled into its own target, so the canvas needs none
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: this.config.render.post === 'off', powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // the picture: haze, the unwritten lowlands, sun shafts and each place's grade (render/post.js)
    this.post = new Post(this.renderer, { mobile: this.mobile });
    this.post.setLevel(this.config.render.post);
    this.basePixelRatio = Math.min(devicePixelRatio || 1, 2);
    this.resScale = 1;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(52, 1, 0.08, 2600);
    this.time = 0; this.paused = false; this.hitStop = 0;

    // lights (direction, colour and intensity are applied from the config)
    this.sun = new THREE.DirectionalLight(0xffffff, 2.5);
    this.sun.castShadow = true; this.shadowExtent = 34; this.shadowSize = 0;
    const sc = this.sun.shadow.camera, se = this.shadowExtent; sc.left = -se; sc.right = se; sc.top = se; sc.bottom = -se; sc.near = 1; sc.far = 220;
    this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.045;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
    this.scene.add(this.sun, this.sun.target, this.hemi);
    this.sunDir = new THREE.Vector3(0, 1, 0);
    this.lamps = new Lamps(this.scene); this.warm = new Warmer(this.renderer, this.post, this.scene, this.camera);

    this.buildWorld();

    this.character = new ContourCharacter({ density: this.config.character.density, proportions: { ...this.config.character.proportions } });
    this.scene.add(this.character.group);
    this.animator = new Animator(this.character);
    this.controller = new CharacterController(this.world.collision);
    const sp = this.world.spawn;
    this.controller.teleport(sp.x, sp.y, sp.z, sp.yaw);
    this.safe = new THREE.Vector3(sp.x, sp.y, sp.z);
    this.input = new Input(canvas);
    if (this.mobile) this.input.lastDevice = 'touch';          // a phone starts with touch hints, before the first tap
    this.cam = new ThirdPersonCamera(this.camera, this.world.collision);
    this.cam.snapTo(this.controller, sp.yaw);
    this.cam.pitch = 0.16;
    this.targeting = new Targeting(this); this.controller.targeter = this.targeting;

    // gameplay foundation
    this.player = new PlayerState();
    this.player.on('collapse', () => {
      // DESCENT (life part): come apart down the stair, he wakes at the rest area instead (descent/life.js collapse, which hands him to Kolu's fire, rest.takeCollapse)
      // AHN-MERU: come apart there, he wakes in Brann's dome once he has rested there (meru/life.js collapse)
      // THE CLAY PITS: come apart there, he wakes at the pit-head once he has rested there (pits/life.js collapse)
      // THE LOW COUNTRY: the last place he rested there, or the pit-head (low/index.js collapse)
      if (this.low && this.low.collapse(this)) return;
      if (this.pits && this.pits.life && this.pits.life.collapse(this)) return;
      if (this.meru && this.meru.life && this.meru.life.collapse(this)) return;
      if (this.descent && this.descent.life && this.descent.life.collapse(this)) return;
      if (this.drafts) this.drafts.collapse(); else this.player.heal(this.player.health.max);
    });
    this.interactions = new InteractionSystem();
    this.trail = new HandTrail(); this.scene.add(this.trail.mesh);
    this.rings = new ImpactRings(8); this.scene.add(this.rings.group);
    this.burst = new HitBurst(); this.scene.add(this.burst.mesh);
    this.contact = new ContactShadows(); this.scene.add(this.contact.group);
    this.contact.prints = new Footprints(); this.scene.add(this.contact.prints.mesh);
    this.sound = new Sound();
    this.score = new Score(this.sound);
    this.phase = new Waveform(); this.scene.add(this.phase.group); this.phase.prints = this.contact.prints;
    this.ray = new RayArm(); this.scene.add(this.ray.group);
    this.plumb = new Plumb(this);                 // his once he has found it (gameplay/plumb.js)
    this.phase.onPhase = (p) => this.sound.shift(this.phase.anchor.lengthSq() ? this.phase.anchor : this.controller.pos, p);
    this.contact.prints.onStep = (x, y, z, surface) => { this._sp3 = this._sp3 || new THREE.Vector3(); if (surface !== 'wet' && this.way && this.way.isGlass(x, z)) surface = 'glass'; else if (this.way && this.way.stairSand(x, y, z)) surface = 'sand'; this.sound.step(this._sp3.set(x, y, z), surface, this.controller.speed); };
    // the water only lies in the valley (water.js): the low ground down Kolu's Way is dry
    this.contact.isWet = (x, z) => !!(this.world && this.world.water) && x < 32 && z > -28 && z < 16 && this.world.collision.terrain(x, z) < this.world.water.level + 0.03;
    this.lives = new Lives(this);             // his notes on the small lives (they outlive a world rebuild)
    this.setupGameplay();

    // interface
    this.touch = (this.mobile || 'ontouchstart' in window || q.has('touch')) ? new TouchControls(this.input, canvas) : null;
    if (this.touch && !this.mobile && !q.has('touch')) this.touch.setVisible(false);
    this.lab = null;
    // menus: title, pause, settings, controls, journal
    this.menu = new Menu(this);
    this.started = false; this.place = null; this.journalNew = false;
    // the shape of a first visit: three acts, things to try, first-time tips (gameplay/journey.js)
    this.journey = new Journey(this);
    this.sandbox = false; this.cine = null; this.timeScale = 1;
    try { this.hintsWanted = localStorage.getItem('unwritten.hints') !== '0'; } catch (e) { this.hintsWanted = true; }
    hud.onPause = () => { if (this.started && !this.menu.isOpen) this.menu.open('pause'); };
    hud.onJournal = () => { if (this.started && !this.menu.isOpen) this.menu.open('journal'); };
    // losing the mouse (Esc in the browser) while playing pauses, unless a panel asked for it
    document.addEventListener('pointerlockchange', () => {
      if (!document.pointerLockElement && this.started && !this.menu.isOpen && !(this.lab && this.lab.visible) && !this._unlockOk) this.menu.open('pause');
      this._unlockOk = false;
    });
    addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (this.menu.isOpen) return;
      if (e.code === 'KeyL' || e.code === 'Backquote') this.toggleLab();
      if (e.code === 'KeyH') hud.showHints(!hud.hintsOn);
    });
    if (q.has('lab')) this.toggleLab();

    this.applyConfig();
    addEventListener('resize', () => this.resize());
    this.resize();

    this.warm.add(this.scene);
    this.frameMs = 16.7; this.perfT = 0; this.slowT = 0; this.quietT = 0; this.ease = 0; this.topScale = 1;
    this.last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const raw = Math.max(0, now - this.last); this.last = now;
      const dt = Math.max(0, Math.min(raw / 1000, 1 / 20));   // the first frame can be stamped before the world finished building
      if (!this.manual) { this.step(dt); this.measure(raw); }
      this.menu.update(dt);
      this.render();
      this.warm.step(this.started && !this.menu.isOpen ? 3 : 10);
    };
    requestAnimationFrame(loop);
    this.ready = true;
  }

  // ------------------------------------------------------------------ world
  buildWorld() {
    const c = this.config;
    if (this.world) { this.scene.remove(this.world.group); disposeGroup(this.world.group); }
    this.world = q.get('world') === 'test' ? buildTestWorld() : buildFirstStratum({
      detail: DETAIL[c.render.quality] ?? 1, layerDensity: c.world.layerDensity, layerThickness: c.world.layerThickness, erosion: c.world.erosion, palette: c.world.palette,
    });
    this.scene.add(this.world.group);
    // the Listening Hollow is sculpted a few milliseconds per frame (see step)
    this.hollow = this.world.site ? new ListeningHollow(this.world, { detail: Math.min(1, DETAIL[c.render.quality] ?? 1) }) : null;
    // and its people, sculpted after it, one at a time
    if (this.village) this.village.dispose();
    this.village = this.hollow ? new Village(this.world, this.hollow, { scene: this.world.group, detail: Math.min(1, DETAIL[c.render.quality] ?? 1) }) : null;
    this.scene.background = this.world.sky || this.world.fog.color;
    this.scene.fog = new THREE.FogExp2(this.world.fog.color.clone(), this.world.fog.density);
    this._palette = c.world.palette;
    // night: the hearths are lit
    if (this.hearths) for (const h of this.hearths) h.removeFromParent();
    this.hearths = [];
    if (this.world.site) {
      const G = this.world.collision;
      for (const [x, z, col, dy] of [[CAMP.hearth.x, CAMP.hearth.z, 0xffc890, 0.9], [HOLLOW.gather.x, HOLLOW.gather.z, 0xffd6a0, 1.4]]) {
        const L = new Lamp(col, 0, 11, 1.7); L.position.set(x, G.groundHeight(x, z, 50) + dy, z); L.userData.base = dy;
        this.world.group.add(L); this.hearths.push(L);
      }
    }
    this.dayL = dayBlank(); this._dayT = 1e9;
  }

  rebuildWorld() {
    this.buildWorld();
    this.controller.world = this.world.collision; this.cam.world = this.world.collision;
    this.setupGameplay();
    this.applyConfig(); this.lamps.prune(); this.warm.add(this.scene);
  }

  rebuildCharacter() {
    const c = this.config.character;
    this.character.options.density = c.density; Object.assign(this.character.options.proportions, c.proportions);
    this.character.build();
    if (this.phase) this.phase.reset(this.character, this.controller);
    this.animator.rebind();
    this.applyConfig();
  }

  /**
   * Plants and pebbles are scattered with the ground, before most of what stands on it: take away any
   * that would grow through something (anything solid, by its collider), and keep the trodden places
   * bare: the Clay Shelf's yard, the clay pit, under the fallen stones, where things were left lying.
   */
  clearFlora() {
    const w = this.world, F = w.flora; if (!F || !F.clear) return;
    const W = w.collision, shapes = W.shapes.filter((s) => s.tag !== 'hollowfolk' && s.rIn === undefined);
    const spots = [[9.2, 26.3, 1.7]];
    for (const s of (this.stones && this.stones.list) || []) spots.push([s.x, s.z, 1.9]);
    for (const L of [this.sherds && this.sherds.list, this.echoes && this.echoes.list]) for (const o of L || []) spots.push([o.def.at[0], o.def.at[1], 0.9]);
    const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
    F.clear((x, y, z, kind) => {
      // past the last line nothing was ever laid down: no plants, no stones, a bare page (a few strays at the edge)
      const past = lineZ(x) - z;
      if (past > 2.5 || (past > 0 && hash(x * 3.1, z * 1.7) < past / 2.5)) return true;
      const m = kind === 'pebble' ? 0.04 : 0.28;
      for (const s of shapes) if (s.y1 > y + 0.04 && s.y0 < y + 1.2 && s.sd(x, z) < m) return true;
      for (const [cx, cz, r] of spots) if (Math.hypot(x - cx, z - cz) < r) return true;
      // the Shelf's yard: trodden bare, thinning out to a few plants at its edge
      const d = Math.hypot(x - 11.6, z - 30.4);
      return d < 4.2 || (d < 6.8 && hash(x, z) < (6.8 - d) / 2.6 && kind !== 'pebble');
    });
  }

  /** Objects that live in the world but belong to gameplay: the memory fragment and the strike stele. */
  /** The end of one of their stories, seen (or, onLoad, seen before): what it changes, and stays changed. */
  storyDone(id, onLoad) {
    const V = this.village, F = this.world.fauna, toast = (t, b) => { if (!onLoad) this.hud.toast(t, b, 8); };
    const at = (x, z, dy = 0.6) => new THREE.Vector3(x, this.world.collision.groundHeight(x, z, 40) + dy, z);
    if (id === 'stone-raised' && this.hollow && this.hollow.raiseStone(!onLoad) && !onLoad) {
      const p = at(MEND.x, MEND.z); this.sound.settle(p, 4); this.sound.whoosh(p, 0.6, true); V.cheer(p, 22);
      toast('Hiv\u2019s stone', '<i>Mended with the blue clay and stood up again. In the wind it whistles Hiv\u2019s note.</i>');
    }
    if (id === 'eighth-chime' && this.camp && this.camp.addTube() && !onLoad) toast('Liri\u2019s cup', '<i>An eighth chime. The wind found it at once.</i>');
    if (onLoad) return;
    if (id === 'darra-once') { const p = at(HOLLOW.gather.x, HOLLOW.gather.z); V.cheer(p, 26); this.sound.settle(p, 1); toast('Once', '<i>Darra\u2019s note rang once, and stayed. Oru put it in the spire.</i>'); }
    if (id === 'kiln-opened') {
      const p = at(CAMP.kiln.x, CAMP.kiln.z, 0.9);
      if (F && F.burst) F.burst(p.x, p.y, p.z, 14);
      if (this.sherdlings) this.sherdlings.crackPot(1.45);
      this.sound.whoosh(p, 0.7, true);
    }
    if (id === 'sang-out') toast('Heard back', '<i>Oru sang across the last line, and something out there stopped to listen.</i>');
  }

  /** Through the day: where the moths drift (to the kiln while it is hot, the spire while Oru sings, the water at
   *  midday, the Mouth when Oru sings out over the line), and his light, lit and held still, for them to come to. */
  dayLife(dt) {
    const F = this.world.fauna, V = this.village, c = this.controller;
    if (!F || !F.drift) return;
    F.light = c.armed && c.speed < 0.3 && this.animator.handWorld ? this.animator.handWorld[1] : null;
    if (!V) return;
    const doing = (id, ...names) => { const p = V.person(id); return !!(p && p.ready && !p.inside && !p.moving && p.task && names.includes(p.task.name)); };
    const hann = V.person('hann'), kilnHot = doing('hann', 'fire') || !!(hann && hann.task && hann.task.act.face === 'kiln' && !hann.moving);
    F.drift(0, CAMP.kiln.x, CAMP.kiln.z - 0.4, kilnHot, 0.7);
    F.drift(1, HOLLOW.spire.x + 0.6, HOLLOW.spire.z - 0.6, doing('oru', 'sing'), 1.4);
    const mid = V.phase > 0.4 && V.phase < 0.6;
    F.drift(2, -3.4, -6.4, mid, 0, mid ? 1 : 0);
    F.drift(6, -1.4, -38.6, doing('oru', 'singout'), 1.0);
  }

  setupGameplay() {
    const w = this.world, I = this.interactions, P = this.player, c = this.controller;
    if (this.fragment) this.scene.remove(this.fragment.group);
    if (this.stele) this.scene.remove(this.stele.group);
    for (const k of this.cairns || []) this.scene.remove(k.group);
    I.items.length = 0; this.fragment = null; this.stele = null; this.memoryItem = null; this.cairns = [];
    // meetings with the Hollowfolk (dialogue and voices outlive a world rebuild)
    if (this.encounters) this.encounters.dlg.clear();
    this.encounters = this.village ? new Encounters(this, this.encounters) : null;
    if (this.echoes) { this.echoes.dispose(); this.echoes = null; }
    if (this.sherds) { this.sherds.dispose(); this.sherds = null; }
    if (this.traces) { this.traces.dispose(); this.traces = null; }
    if (this.pool) { this.pool.dispose(); this.pool = null; }
    if (this.stones) { this.stones.dispose(); this.stones = null; }
    if (this.way) { this.way.dispose(); this.way = null; }
    if (this.camp) { this.camp.dispose(); this.camp = null; }
    if (this.drafts) { this.scene.remove(this.drafts.group); this.drafts.dispose(); this.drafts = null; }
    if (this.writing) this.writing.clear();
    this.writing = this.writing || new Writing(this, this.scene);
    this.keeps = this.keeps || new Keeps(this);       // what each of the Low Country's places leaves in him
    if (this.sherdlings) { this.scene.remove(this.sherdlings.group); this.sherdlings.dispose(); this.sherdlings = null; }
    if (w.fauna) w.fauna.onNote = null;
    if (!w.site) return;
    // the Drafts: what the Makers never finished, past the last line
    this.drafts = new Drafts(this); this.scene.add(this.drafts.group);
    // the small lives: sherdlings in the old rows' pieces; the moths' notes; the Ouren's part in it (lives.js)
    this.sherdlings = new Sherdlings(this); this.scene.add(this.sherdlings.group);
    if (w.fauna) w.fauna.onNote = (id, x, z) => this.lives.note(id, x, z, id === 'moth-line' ? 9 : 6);
    // the Ouren live beside them without seeing them: they hear them, they see him fight them, they mend him after
    if (this.village) {
      const V = this.village;
      V.unseen = this.drafts; V.fauna = w.fauna || null; V.critters = this.sherdlings;
      if (!V._livesHooked) { V._livesHooked = true; V.on('note', (id, x, z) => this.lives.note(id, x, z)); }
      // their days (stories.js): a beat he saw goes in the journal; an ending changes the world
      if (!V._storyHooked) { V._storyHooked = true; V.on('beat', () => { this.journalNew = true; }); V.stories.onDone = (id, onLoad) => this.storyDone(id, onLoad); }
      this._storiesApplied = false;
      V.hurt = () => this.player.health.current / this.player.health.max;
      V.heal = (n) => this.player.heal(n);
      V.on('mend', (p) => {
        this.sound.settle(p.pos, 2); this.character.surge(0, 0.6, 2.4);
        if (this.post) this.post.pulse('stone', 0.35);
        if (!this._mendSeen) { this._mendSeen = true; this.hud.toast('Mended', '<i>They cannot see what cracked you. They mend you anyway, the way they mend a chamber: a long note, a press of slip.</i>', 7); }
      });
    }
    // the Clay Shelf's chimes, kiln and hearth
    if (this.hollow) {
      this.camp = new CampLife(w, this.scene, this.hollow, this.village, this.sound); this.camp.register(I, this);
      const it = this.camp.item; if (it && it.onInteract) { const f = it.onInteract; it.onInteract = (g) => { if (!P.progress.flags.chimes) P.setFlag('chimes'); return f(g); }; }
    }
    // echoes: the people who were here, still caught at the places they were
    this.echoes = new Echoes(w, this.scene);
    this.echoes.register(I, this);
    this.echoes.onFound = (e, first) => {
      this.sound.memory(this.echoes.list.find((x) => x.def === e).focus); this.post.pulse('echo', 0.9);
      this.character.surge(REGION.HEAD, 1.2, 2.2); this.character.surge(REGION.TORSO, 0.8, 2.0);
      let extra = '';
      if (e.id === 'ochre' && !this.player.progress.flags.pose) {     // Ochre's memory: how to hold still for them
        this.player.setFlag('pose', 1); this.player.remember('pose');
        const how = { keyboard: 'hold E', gamepad: 'hold Y', touch: 'hold Reach' }[this.input.lastDevice] || 'hold Y';
        extra = `<br><br><small><b>You remember how to hold a pose.</b> Past the last line, with nothing to reach, ${how}. The Drafts stop hunting you and come to draw you instead. Move, and they let you be a while. Strike straight out of the pose at one that is drawing you, and it lands twice as hard.</small>`;
      }
      this.hud.toast(e.title, `“${e.text}”${extra}`, Math.min(18, 5 + e.text.length * 0.045 + (extra ? 7 : 0)));
      if (first) this.emitUi('echo', { title: e.title });
    };
    // what is still here of the Makers: the rows, the low kiln, their writing
    this.traces = new Traces(w, this.scene);
    this.traces.register(I, this);
    this.traces.onRead = (d, first, n) => {
      this.sound.settle(this.controller.pos, 2);
      this.character.surge(REGION.HEAD, 0.9, 1.8);
      this.hud.toast(d.title, `<i>“${d.text}”</i>${d.sign ? `<br><small>— ${d.sign}</small>` : ''}${n === 1 && first ? '<br><small>Cut in the Makers\' script: level strokes like beds of stone. You can read it. You do not know how.</small>' : ''}`, Math.min(15, 6 + d.text.length * 0.045));
      if (first) this.emitUi('inscription', { title: d.title, n });
    };
    // sherds of the Makers' listening jars, where the rows once stood
    this.sherds = new Sherds(w, this.scene);
    this.sherds.register(I, this);
    this.sherds.onFound = (s, n) => {
      this.sound.sherd(new THREE.Vector3(s.at[0], this.controller.pos.y + 0.5, s.at[1]));
      this.character.surge(REGION.ARM_R, 0.6, 1.4);
      this.hud.toast(s.head, `<i>“${s.text}”</i>${n === 1 ? '<br><small>Fired into the clay, in the Makers\' hand. You can read it. You do not know how.</small>' : ''}`, n === 1 ? 10 : 8);
      this.emitUi('sherd', { head: s.head, n });
    };
    // Liri's stones: the water sings a phrase, and he answers it stone by stone
    if (w.site.pool) {
      this.pool = new ChimePool(w, this.scene, w.site.pool, this.sound, this.rings, w.water ? w.water.level : 0.62);
      this.pool.register(I, this);
      this.pool.onRound = (r, n) => { this.character.surge(REGION.TORSO, 0.5 + 0.3 * r, 1.2); if (r < n) this.hud.notice('The water answers', `${r} of ${n}`, 'it sings a little more', '#79d3c6', 3); };
      this.pool.onSolved = (first) => {
        this.character.surge(REGION.HEAD, 1.1, 2.2); this.character.surge(REGION.TORSO, 1.0, 2.0);
        if (this.village) this.village.cheer(this.pool.bank);
        this.post.pulse('song', 0.8);
        if (first) { P.setFlag('answeredWater'); this.hud.toast('You answered the water', 'Three phrases, sung back stone by stone.<br>The ring of stones keeps a little of the light.', 8); this.journalNew = true; }
        else this.hud.toast('The water, answered', 'Again.', 3);
      };
    }
    // Hiv's stones, fallen across the valley; the last on Hiv's Seat, at the top of the Chimneys
    if (w.site.chimneys) {
      const top = w.site.chimneys[w.site.chimneys.length - 1];
      this.stones = new StandingStones(w, this.scene, [top[0] + 0.35, top[1] - 0.2]);
      this.stones.register(I, this);
      this.stones.onRaised = (s, n, total) => {
        this.sound.settle(s.focus, 3); this.rings.spawn(this._cp2 || (this._cp2 = new THREE.Vector3()).set(s.x, s.y + 0.02, s.z), UP, 1.4);
        this.character.surge(REGION.ARM_R, 0.9, 1.4); this.character.surge(REGION.ARM_L, 0.9, 1.4);
        if (this.village) this.village.cheer(s.focus);
        this.post.pulse('stone', 0.6);
        if (n < total) this.hud.toast(`A pierced stone, raised · ${n} of ${total}`, 'Its hole turned toward the Hollow. When the wind comes through, it will whistle the way home.', 7);
        else { P.setFlag('stonesSet'); this.hud.toast('The way home whistles again', 'Every pierced stone in the valley stands, its hole turned toward the Hollow.', 8); }
        this.journalNew = true;
      };
      const seatY = w.collision.groundHeight(top[0], top[1], 200);
      I.add({ id: 'hiv-seat', position: new THREE.Vector3(top[0], seatY, top[1]), radius: 1.8, onEnter: () => {
        if (P.progress.flags.hivSeat) return;
        P.setFlag('hivSeat'); this.character.surge(REGION.TORSO, 0.8, 2);
        this.hud.toast('The top of the Chimneys', 'The wind comes up out of the lowlands here, and you can see the whole valley it has carved.', 7);
      } });
    }
    // the way out: east from Liri's stones through the Low Gate, down Kolu's Way to the head of the stair
    if (w.site.waydown) {
      this.way = new KolusWay(w, this.scene);
      this.way.register(I, this);
      // and on down the Makers' stair: the Descent, the first level (descent/plan.js)
      this.descent = new Descent(w, this.scene);
      this.descent.register(I, this);
      // and on, through the cleft at the Descent's bend, to Ahn-Meru (meru/plan.js)
      this.meru = new Meru(w, this.scene, this.descent);
      this.meru.register(I, this);
      // and on, down Ahn-Meru's road east once the Setter is beaten, to the Makers' clay pits (pits/plan.js)
      this.pits = new Pits(w, this.scene, { descent: this.descent, meru: this.meru });
      this.pits.register(I, this);
      // and out, round the pit and past the bar, into the open: the Low Country (low/plan.js)
      this.low = new LowCountry(w, this.scene, { descent: this.descent, meru: this.meru, pits: this.pits });
      this.low.register(I, this);
      for (const L of [this.way, this.descent, this.meru, this.pits]) fireAll(L.group);
      this.way.onNote = (id, x, z, r) => this.lives.note(id, x, z, r || 12);
      this.way.onGate = () => {
        if (P.progress.flags.lowGate) return;
        P.setFlag('lowGate'); this.journalNew = true;
        this.hud.toast('The Low Gate', 'The river\'s old bed goes out through the valley wall here, and the Makers marked it like the end of a row. The road goes on, down.', 7);
      };
      this.way.onSong = (s, first, n, total) => {
        this.character.surge(REGION.ARM_R, 0.7, 1.4); this.character.surge(REGION.HEAD, 0.6, 1.6);
        if (this.post) this.post.pulse('song', 0.5);
        const at = this._kp || (this._kp = new THREE.Vector3()); at.set(s.x, s.y + 0.02, s.z);
        this.rings.spawn(at, UP, 1.3); setTimeout(() => { if (this.rings) this.rings.spawn(at, UP, 2.2); }, 550);   // out, and back
        if (!first) { this.hud.toast('Kolu\'s song-stone', 'The note goes out, and comes back.', 3); return; }
        this.journalNew = true;
        if (n < total) this.hud.toast(`A song-stone · ${n} of ${total}`, n === 1
          ? 'A small fired stone beside the road, cut with a groove that rings. It sings two notes: one that goes out, and one that comes back.<br><small>Someone set it here, going down the valley.</small>'
          : 'Another, the same two notes. One for every spring someone went down this road.', 8);
        else { P.setFlag('koluStones'); this.hud.toast('Kolu\'s road', 'Three springs, three stones, the same two notes. A note that goes out, and comes back.<br><small>The Ouren have a name for that.</small>', 9); }
      };
      this.way.onGlass = () => {
        const first = !P.progress.flags.sawOpenedRow;
        P.setFlag('sawOpenedRow'); this.character.surge(REGION.HEAD, 0.9, 2); this.sound.sherd(this.way.glassFocus, true);
        this.hud.toast('Row 18', first
          ? 'Every rim in this row is open, and none of them broke the way the others did: they were opened from inside. The sand round them ran like glaze and set. Pressed into the glass, going away down the valley, are prints. Long and narrow. Nobody here walks like that.'
          : 'The glass is cool now. The prints go down the valley.', first ? 14 : 4);
        if (first) this.journalNew = true;
      };
      this.way.onLip = (looked) => {
        if (!P.progress.flags.wayDown) {
          P.setFlag('wayDown'); this.journalNew = true; this.character.surge(REGION.TORSO, 0.8, 2.2);
          this.hud.toast('The Way Down', 'The Makers\' stair goes all the way down to the low country. Far off in the haze: a broken spire, and a ring of low domes. Ahn-Meru, the lower hollow. Kolu\'s road went there.', 9);
          return;
        }
        if (looked) this.hud.actCard('·', 'Ahn-Meru', 'The Second Stratum · not yet written');
      };
    }
    this.clearFlora(); this._floraClear = false;
    const D = w.site.dais;
    this.fragment = new MemoryFragment(new THREE.Vector3(D.x, D.y + 1.86, D.z));
    if (P.isActive('masons-arm')) { this.fragment.target = 0; this.fragment.presence = 0; }
    this.scene.add(this.fragment.group);
    this.stele = new StrikeStele(w, w.site.totem.x, w.site.totem.z, w.site.totem.y + 0.14);
    this.scene.add(this.stele.group);
    for (const [x, z, seed] of CAIRN_SITES) {
      const k = new Cairn(w, x, z, seed); k.sound = this.sound; this.cairns.push(k);
      k.onSettle = (s) => { const p = this._cp || (this._cp = new THREE.Vector3()); p.copy(s.rest.p); p.y -= s.h * 0.5 - 0.01; this.rings.spawn(p, UP, s.r * 1.5); }; this.scene.add(k.group);
      // a cairn laying itself back down is worth watching
      k.attention = I.add({ id: 'cairn-' + seed, position: new THREE.Vector3(x, (k.y0 + k.top) / 2, z), radius: 0, attention: true, enabled: false });
    }

    if (!P.abilities.has('masons-arm')) {
      P.grantAbility({
        id: 'masons-arm', name: 'The Mason’s Arm', duration: 45,
        onStart: () => { this.character.setReinforced(true); this.character.surge(REGION.ARM_R, 1.6, 1.1); c.attackPower = 2; P.setAnatomy('rightArm', 'reinforced'); },
        onEnd: () => { this.sound.fade(c.pos); this.character.setReinforced(false); c.attackPower = 1; P.setAnatomy('rightArm', 'base'); if (this.fragment) this.fragment.restore(); },
      });
    }
    this.memoryItem = I.add({
      id: 'memory-fragment', position: this.fragment.home, radius: 1.75, prompt: 'Reach into the memory',
      onInteract: () => {
        if (!this.fragment.available) return;
        c.startInteract(this.fragment.home, 1.9, () => {
          this.fragment.absorb(); this.character.flash = 1; this.character.landingWave(0.6); this.sound.memory(this.fragment.home); this.post.pulse('memory', 1);
          P.activate('masons-arm');
          const first = !P.progress.memories.includes('mason');
          P.remember('mason');
          this.hud.toast('Memory recovered', first ? 'Someone built these walls by hand.<br>For a while, your arm remembers how.' : 'The arm remembers again.', first ? 7 : 4);
        });
      },
    });
    // quiet narrative volumes: the same registry will carry encounters and choices later
    const O = w.site.overlook;
    I.add({ id: 'overlook', position: new THREE.Vector3(O.x, O.y, O.z), radius: 5, onEnter: () => { if (!P.progress.flags.sawMonument) { P.setFlag('sawMonument'); this.hud.toast('The First Stratum ends here', 'Everything beyond is still unwritten.', 7); } } });
  }

  // ------------------------------------------------------------------ configuration
  applyConfig() {
    const c = this.config, ch = this.character, w = this.world, u = ch ? ch.uniforms : null;
    // light
    const az = c.light.azimuth * DEG, el = c.light.elevation * DEG;
    this.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    w.sun.dir.copy(this.sunDir); this._sr = null;
    this.sun.color.copy(w.sun.color); this.sun.intensity = c.light.sun;
    const hm = w.hemi || { sky: new THREE.Color(0xcfe0e0), ground: new THREE.Color(0x8a6f55) };
    this.hemi.color.copy(hm.sky); this.hemi.groundColor.copy(hm.ground); this.hemi.intensity = c.light.ambient;
    this.scene.fog.density = c.light.fog;
    this.setEase(c.render.adaptive ? this.ease || 0 : 0);
    const size = SHADOW_SIZE[c.light.shadows] ?? 2048;
    if (size !== this.shadowSize) {
      this.shadowSize = size; this.sun.castShadow = size > 0;
      if (size) { this.sun.shadow.mapSize.set(size, size); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } }
      this.scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); });
    }
    if (w.skyDome) w.skyDome.setSun(this.sunDir);
    if (w.water) w.water.uniforms.uSunDir.value.copy(this.sunDir);
    this.post.day = null;
    // sedimentary reality
    if (w.shared) {
      w.shared.uWobble.value = 0.05 * c.world.wobble; w.shared.uLam.value = c.world.laminations; w.shared.uGlow.value = c.world.glow;
      if (this._palette !== c.world.palette) { w.setPalette(c.world.palette); this._palette = c.world.palette; }
    }
    // contour anatomy
    if (u) {
      u.uSunDir.value.copy(this.sunDir);
      u.uThickness.value = c.character.thickness; u.uLuminosity.value = c.character.luminosity; u.uEnergyVis.value = c.character.energy; u.uShellAlpha.value = c.character.shell;
      ch.setConstructionView(+c.debug.construction); ch.showSkeleton(!!c.debug.skeleton);
      ch.setReinforced(!!(c.debug.reinforced || this.player.isActive('masons-arm')));
    }
    if (this.animator) this.animator.speedScale = c.anim.speed;
    if (this.input) { const s = this.input.settings; s.mouseSensitivity = s.stickSensitivity = s.touchSensitivity = c.camera.sensitivity; s.invertY = c.camera.invertY; this.input.rumbleOn = c.combat.rumble !== false; }
    if (this.targeting) this.targeting.assist = c.combat.assist !== false;
    if (this.player) this.player.harm = { full: 1, softer: 0.6, light: 0.3 }[c.combat.harm] ?? 1;
    if (this.cam) this.cam.baseFov = c.camera.fov;
    if (c.light.cycle) this.dayLight(0, true);
    if (this.sound) this.sound.setVolume(c.audio.volume);
    this.resize();
  }

  restoreConfig(src) {
    const before = cloneConfig(this.config);
    const fresh = defaultConfig(this.mobile);
    if (src) mergeConfig(fresh, src);
    mergeConfig(this.config, fresh);
    const c = this.config;
    const worldChanged = ['layerDensity', 'layerThickness', 'erosion'].some((k) => before.world[k] !== c.world[k]) || before.render.quality !== c.render.quality;
    const charChanged = before.character.density !== c.character.density || JSON.stringify(before.character.proportions) !== JSON.stringify(c.character.proportions);
    if (worldChanged) this.rebuildWorld();
    if (charChanged) this.rebuildCharacter();
    this.applyConfig();
    if (this.lab) this.lab.refresh();
  }

  toggleLab() {
    this._unlockOk = true;
    if (!this.lab) { this.lab = new Lab(this); this.input.releaseLock(); return; }
    this.lab.toggle();
    if (this.lab.visible) this.input.releaseLock();
  }

  /** From the title screen into play. */
  begin() {
    this.started = true;
    this.hud.setPlaying(true);
    this.place = null; this._placeT = 0; this._shownPlace = null;
    const first = !this.sandbox && this.journey.playT < 5 && !this.journey.done.size;
    const go = () => { if (this.hintsWanted) setTimeout(() => { if (!this.menu.isOpen) this.hud.showHints(true); }, 2600); };
    if (first) {
      // the opening: a few lines on black before the chamber
      this.paused = true;
      this.hud.prologue([
        'Before the Makers there was only the dark, and the slow fall of sediment through it.',
        'They wrote the world down in layers, and set it out to listen. Then they were gone.',
        'Something in the oldest layer has started to put itself back together.',
        '<b>It is you.</b>',
      ], () => { this.paused = this.menu.isOpen; go(); });
    } else go();
  }

  /** The sandbox: everyone already met, everything open, time and places at hand, and nothing saved. */
  enterSandbox() {
    window.__unwrittenSandbox = true;
    this.sandbox = true; this.journey.off = true; this.hud.setThread(null);
    const V = this.village;
    if (V) {
      const L = V.lore;
      L.stage = 'named'; L.name = 'The Silent One'; L.names.stranger = L.names.stranger || Date.now();
      for (const id of ['oru', 'brann', 'hann', 'darra', 'umu']) if (!L.names[id]) L.names[id] = Date.now();
      L.understanding = Math.max(L.understanding, 0.85);
      for (const p of V.people) { const R = p.rel; R.met = true; R.familiarity = Math.max(R.familiarity, 0.7); R.trust = Math.max(R.trust, 0.5); R.bond = 'the Silent One'; }
      if (this.encounters) { this.encounters.cooldown = 2; this.encounters._metAll = true; }
    }
    const H = PLACES.find((p) => p.id === 'hollow');
    this.teleportTo(H.x + 6, H.z - 4);
    this.menu.close(); this.begin();
    this.hud.toast('Sandbox', 'Everyone here already knows you, and nothing you do is saved.<br><small>Pause, then Sandbox, for the time of day, places, their stories and the ending.</small>', 9);
  }

  /** The sandbox sheet's buttons (menu.js). */
  sandboxDo(k, v) {
    const V = this.village, hud = this.hud;
    const setPhase = (t) => { if (V) { V.clockOffset += ((((t - V.phase) % 1) + 1) % 1) * DAY; } };
    if (k === 'sb-time') { setPhase(+v); hud.toast('Their day', 'They go to what they do at this time.', 3); }
    else if (k === 'sb-speed') { this.timeScale = +v; hud.toast('Their day', v === '1' ? 'At its own pace.' : `${v} times as fast.`, 3); }
    else if (k === 'sb-go') {
      const P = PLACES.find((p) => p.id === v); if (!P) return;
      const off = { hollow: [6, -4], basin: [3, 4], dais: [0, 4.5], chamber: [0, -3], study: [3, 5], row: [0, 6], arch: [0, 4], overlook: [0, 6], gate: [-3.5, 0], kolu: [-2, 0.5], row18: [0, 5.5], waydown: [-3, 0.2], stairmid: [-0.5, 0], stairfoot: [-4, -0.5], round: [0, 8], cleft: [0, 0], brann: [-3, 0], spirefloor: [-14, 0], pithead: [-3, 0], bench2: [0, 0], pitfloor: [-8, 0] }[v] || P.go || [0, 0];
      this.teleportTo(P.x + off[0], P.z + off[1]);
    } else if (k === 'sb-beat' && V) {
      const S = V.stories, A = ARCS.find((a) => a.id === v); if (!A) return;
      const st = S.S[A.id];
      if (st.beat >= A.beats.length) st.beat = 0;
      const B = A.beats[st.beat];
      setPhase(B.at[0] + 0.012);
      for (const id in S.S) if (id !== A.id && S.S[id].day < V.day) S.S[id].day = V.day;
      st.day = -99; S.plan(V.day);
      // anyone in it who is far from where it happens is put there (the sandbox skips the long walks)
      const on = S.cur.find((o) => o.A === A);
      if (on) for (const id of Object.keys(B.cast)) {
        const p = V.person(id); if (!p || !p.ready) continue;
        const e = on.entries[id]; p.inside = false; p.start(e);
        if (!e[3].visit && p.target && Math.hypot(p.target.x - p.pos.x, p.target.z - p.pos.z) > 25) { p.place(p.target.x, p.target.z, p.faceYaw ?? 0); p.moving = false; p.route = null; }
      }
      const lead = V.person(B.lead);
      if (lead) { const a = Math.random() * Math.PI * 2; this.teleportTo(lead.pos.x + Math.sin(a) * 4, lead.pos.z + Math.cos(a) * 4); }
      hud.toast(A.title, `<i>${B.lead[0].toUpperCase() + B.lead.slice(1)} is about to begin. Stay near, and watch.</i>`, 5);
    } else if (k === 'sb-mason') { this.player.activate('masons-arm'); if (this.fragment) { this.fragment.target = 0; } }
    else if (k === 'sb-mend') this.player.heal(this.player.health.max);
    else if (k === 'sb-keeps') { this.keeps.give(v === 'all'); if (v === 'all') hud.toast('What stays with him', '<small>Turn a stroke or dodge just as it lands: it rings out. The heavy and the plunge break more ground. The third blow of a chain throws heat ahead. Four written lines at once.</small>', 9); }
    else if (k === 'sb-new') this._sandboxNew(v);
    else if (k === 'sb-ending' && V) {
      // everyone out to the Mouth, and him with them
      const F = this.player.progress.flags;
      for (const f of ['finale', 'finished']) delete F[f];
      this.player.setFlag('toldOru'); V.stories.finale = true; V.stories._fin = {};
      const m = HOLLOW.spots.mouth, spots = [[m[0], m[1]], [-3.2, -33.6], [0.6, -33.2], [2.4, -34.4], [-1.4, -32.4]];
      V.people.forEach((p, i) => { if (!p.ready) return; p.inside = false; const s = p.id === 'oru' ? spots[0] : spots[1 + (i % 4)]; p.place(s[0], s[1], Math.PI); p.start(p.entryAt(V.phase)); });
      this.teleportTo(m[0] + 2.5, m[1] + 6.5, Math.PI);
    }
  }

  /** The sandbox's shortcuts to the milestone-1 things: each puts him where it happens, ready to try it. */
  _sandboxNew(v) {
    const D = this.drafts, W = this.writing, hud = this.hud, V = this.village, F = this.player.progress.flags;
    const midday = () => { if (V) V.clockOffset += ((((0.45 - V.phase) % 1) + 1) % 1) * DAY; };
    const wake = (x, z, kinds) => { if (!D) return; D.calmUntil = 0; for (const s of D.list) if (s.mode === 'sketch' && (!kinds || kinds.includes(s.kind)) && Math.hypot(s.pos.x - x, s.pos.z - z) < 14) s.enter('draw'); };
    if (W) W.light = 1;
    this.player.heal(this.player.health.max);
    if (v === 'light') { hud.toast('Light', 'Full again.', 2); return; }
    if (v === 'ladder') {
      midday(); this.teleportTo(-12.5, -39.5, Math.PI); this.cam.pitch = -0.45;
      if (D) { D.calmUntil = D.time + 45; D.alarm = 0; for (const s of D.list) if (s.alive && Math.hypot(s.pos.x + 12.5, s.pos.z + 45) < 16) s.enter('unsketch'); }
      hud.toast('The high sherd', 'It sits on the pillar ahead. Raise the writing hand, look up at the top of the pillar, and strike: the line climbs. Walk up it.', 8);
    } else if (v === 'hod' || v === 'plumb') {
      this.plumb.give();
      if (v === 'hod') { this.teleportTo(792, -94, Math.PI); this.low.hod.again(); hud.toast('The hill that walks', 'Its joints light as it lifts each leg. Look at a lit one and throw: V, RB, or the Plumb button. It kneels: jump at its flank and climb. Hold Interact when it shakes, and break the three pins.', 11); }
      else { this.teleportTo(-3, -42.5, Math.PI); wake(-3, -48); hud.toast('The plumb', 'V, RB or the Plumb button throws it. The same again calls it back: it strikes going and coming.', 8); }
    } else if (v === 'gesture') {
      midday(); this.teleportTo(-7.5, -42.5, Math.PI); wake(-7.5, -49, ['gesture']);
      hud.toast('A Gesture', 'The quick one is waking. Watch its hand: it flickers just before it strikes. Strike back then, facing it, to turn the blow.', 8);
    } else if (v === 'bind' || v === 'finish') {
      midday(); this.teleportTo(-3, -42.5, Math.PI); wake(-3, -48);
      if (v === 'finish') { this.player.setFlag('finale', 1); this.player.setFlag('toldOru', 1); if (V) V.stories.finale = false; }
      hud.toast(v === 'bind' ? 'Bind a Draft' : 'After the song', v === 'bind'
        ? 'Raise the writing hand, face one as it comes, and strike: a line through it holds it still. Held, it tears more easily.'
        : 'The song has been sung. Hold one in a line, then write through it again while it is held: it is finished, for good.', 9);
    } else if (v === 'fight') {
      midday(); this.teleportTo(-3, -42.5, Math.PI); wake(-3, -48); if (D) D.alarm = 1;
      hud.toast('A fight', 'Hold LT (Z) to Focus on one. Strike, hold for the heavy, strike from a jump for the plunge, dodge just as it swings and strike back at once.', 10);
    } else if (v === 'pose' && D) {
      midday(); this.player.setFlag('pose', 1); this.player.remember('pose');
      this.teleportTo(-3, -44.5, Math.PI); wake(-3, -48); D.alarm = 1;
      const how = { keyboard: 'Hold E', gamepad: 'Hold Y', touch: 'Hold Reach' }[this.input.lastDevice] || 'Hold Y';
      hud.toast('Hold a pose', `${how} and keep still. They stop hunting you and come to draw you. Move, and they leave the drawing on the ground and let you be a while. Strike straight out of the pose for an ambush.`, 10);
    } else if (v === 'sitter' && D) {
      midday(); delete this.player.progress.flags.sitterFelled; D.sitter.reset(); D.sitter._woke = false;
      this.teleportTo(14.5, -44, 2.16);
      hud.toast('The Sitter', 'The large one on the model\'s stand, at the east end of the Margin. Walk up to it. Watch its knee: jump or dodge as the foot comes down, then strike while it kneels. Only a heavy (hold RT) makes it reel.', 10);
    } else if (v === 'oru' && V) {
      const O = V.people.find((p) => p.id === 'oru'); if (!O || !O.ready) return;
      this.teleportTo(O.pos.x + 3, O.pos.z + 3);
      this.player.setFlag('wrote', 1);
      hud.toast('Show Oru', 'Write a line nearby and watch Oru turn to it. Then talk to Oru: there is a new thing to show.', 8);
    }
  }

  /** Put him down at (x, z), on the ground, the camera behind him. */
  teleportTo(x, z, yaw) {
    if (this.low && this.low.hod) this.low.hod.rider.off(this.controller); if (this.plumb && this.plumb.has) this.plumb.home();
    if (this.low) this.low.ready(x, z);            // (its land and places are built as he comes: low/index.js)
    const c = this.controller, W = this.world.collision, y = W.groundHeight(x, z, 60);
    this.phase.reset(this.character, c);
    c.teleport(x, y + 0.1, z, yaw ?? c.yaw); this.cam.snapTo(c, yaw ?? this.cam.yaw); this.safe.set(x, y, z);
  }

  /** The ending begins (encounter.js finale): letterbox, and the camera lifts away over the last line. */
  ending() {
    const c = this.controller, cam = this.camera;
    this.cine = { t: 0, p0: cam.position.clone(), l0: new THREE.Vector3(c.pos.x, c.pos.y + 1.4, c.pos.z), endT: -1 };
    this.input.enabled = false; c.armed = false;
    this.hud.cinema(true); this.hud.setThread(null); this.hud.showHints(false);
    this.post.pulse('song', 1); this.character.surge(REGION.TORSO, 1.2, 3); this.character.surge(REGION.HEAD, 1, 3);
  }

  /** While the ending plays: the camera rises behind them and looks out across the Margin; then the closing card. */
  _cinema(dt) {
    const C = this.cine; if (!C) return;
    C.t += dt;
    const W = this.world.collision, m = HOLLOW.spots.mouth, k = THREE.MathUtils.smootherstep(C.t, 0, 26);
    const p1 = this._c1 || (this._c1 = new THREE.Vector3()), l1 = this._c2 || (this._c2 = new THREE.Vector3());
    p1.set(m[0] + 0.8, W.groundHeight(m[0] + 0.8, m[1] + 10.5, 40) + 4.2, m[1] + 10.5);
    l1.set(m[0] + 0.4, W.groundHeight(m[0], m[1] - 16, 40) + 1.0, m[1] - 16);
    this.camera.position.lerpVectors(C.p0, p1, k);
    const look = this._c3 || (this._c3 = new THREE.Vector3()); look.lerpVectors(C.l0, l1, THREE.MathUtils.smootherstep(C.t, 0, 14));
    this.camera.lookAt(look); this.camera.updateMatrixWorld();
    if (this.player.progress.flags.finale && C.endT < 0) C.endT = C.t;
    if (C.endT >= 0 && C.t - C.endT > 3 && !C.faded) { C.faded = true; this.hud.fade.classList.add('on'); }
    if (C.faded && C.t - C.endT > 6 && !C.shown) {
      C.shown = true; this.player.setFlag('finished');
      this.hud.cinema(false); this.hud.clearCentre();
      this.menu.open('end');
      setTimeout(() => this.hud.fade.classList.remove('on'), 400);
    }
  }

  /** "Keep walking" from the closing card: the world carries on. */
  afterEnding() {
    this.cine = null; this.input.enabled = true; this.hud.cinema(false); this.hud.fade.classList.remove('on');
    if (this.village) { this.village.stories.finale = false; this.village.stories._fin = {}; for (const p of this.village.people) p.direct = null; }
    this.cam.snapTo(this.controller, this.controller.yaw);
  }

  /** Act III: once Oru has been told, and is at the Mouth with him near, the song begins. Anyone still far
   *  behind (out of sight, so out of mind) is brought along to just behind him first. */
  _finaleWatch() {
    const V = this.village, E = this.encounters, F = this.player.progress.flags;
    if (!V || !E || !F.toldOru || F.finale || E.script || this.cine) return;
    const O = V.person('oru'), m = HOLLOW.spots.mouth, c = this.controller.pos;
    if (!O || !O.ready || O.moving || Math.hypot(O.pos.x - m[0], O.pos.z - m[1]) > 2.6) return;
    if (Math.hypot(c.x - m[0], c.z - m[1]) > 13) return;
    const behind = [[-3.2, -29.5], [0.2, -29], [2.6, -30], [-1.4, -27.6]];
    let i = 0;
    for (const p of V.people) {
      if (p === O || !p.ready) continue;
      if (Math.hypot(p.pos.x - O.pos.x, p.pos.z - O.pos.z) > 24) { const b = behind[i++ % behind.length]; p.inside = false; p.place(b[0], b[1], Math.PI); p.start(p.entryAt(V.phase)); }
    }
    E.start(E.finale());
  }

  /** Things the interface should hear about: names, customs and stories learned. */
  emitUi(type, d) {
    const hud = this.hud;
    if (type === 'name') hud.notice('Name learned', d.said, `“${d.means}”`, d.colour, 7);
    else if (type === 'custom') hud.notice('Custom understood', d.title, 'in the journal', '#f2c56b', 5);
    else if (type === 'story') hud.notice('A name, told', d.said, 'their story is in the journal', '#f2c56b', 5);
    else if (type === 'echo') hud.notice('Echo heard', d.title, 'in the journal, under the Makers', '#f2c56b', 5);
    else if (type === 'inscription') hud.notice(`The Makers' writing · ${d.n} of 6`, d.title, 'in the journal, under the Makers', '#f2c56b', 5);
    else if (type === 'sherd') hud.notice(`Sherd · ${d.n} of ${SHERDS.length}`, d.head, 'carried, and kept in the journal', '#6fc9bd', 5);
    else if (type === 'quiet') hud.notice('Kept in the spire', d.said, d.deed || 'a note, and a name', '#ead9b0', 6);
    else if (type === 'deed') hud.notice('The spire has heard something', 'A note for your name', 'ask Oru what the spire keeps of you', '#ead9b0', 6);
    else if (type === 'spire-note') hud.notice('Your spire name', `${d.n} notes long`, d.for, '#ead9b0', 6);
    else if (type === 'deed-name') hud.notice('Deed name given', d.deed, 'what the songs call you now', '#f2c56b', 8);
    else if (type === 'bed') hud.notice('The unwoken bed', `${d.n} of ${d.of} in rows`, 'facing up-valley, the way they were set', '#6fc9bd', 6);
    else if (type === 'revealed') hud.notice('The unwoken', 'What the sherds are', 'Oru has a verse to sing you', '#6fc9bd', 7);
    else if (type === 'history') hud.notice('A history of the Hollow', d.title, 'in the journal', '#ead9b0', 6);
    else if (type === 'word') hud.notice('Word understood', d.w, d.means, '#f2c56b', 6);
    else if (type === 'words') hud.notice(`${d.n} words understood`, d.list, 'in the journal', '#f2c56b', 6);
    this.journalNew = true;
  }

  /** Every half second: where he is (place names), and what of their language has come clear. */
  _watch(dt) {
    this._placeT -= dt; if (this._placeT > 0) return; this._placeT = 0.5;
    const c = this.controller, P = placeAt(c.pos.x, c.pos.z), J = this.menu.journal, L = this.village && this.village.lore;
    if (P && P !== this.place) {
      P.subNow = placeSub(P, L && L.names.stranger ? L.understanding : 0);
      if (this.place !== P && (!this._shownPlace || this._shownPlace.id !== P.id || this.time - this._shownAt > 40)) { this.hud.showPlace(P.title, P.subNow); this._shownPlace = P; this._shownAt = this.time; }
      if (J.visit(P.id)) this.journalNew = true;
    }
    if (P) this.place = P;
    if (L) {
      const fresh = knownWords(L, J.events()).filter((w) => !L.words.includes(w.w));
      if (fresh.length) {
        for (const w of fresh) L.words.push(w.w);
        this.village.dirty = true;
        if (this.started) { if (fresh.length === 1) this.emitUi('word', fresh[0]); else this.emitUi('words', { n: fresh.length, list: fresh.map((w) => w.w).join(', ') }); }
      }
    }
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    // (a big or very fine screen is drawn at up to so many pixels and stretched, unless Resolution is Fixed)
    const most = this.config.render.adaptive ? Math.min(1, Math.sqrt((this.mobile ? 1.0e6 : 4.2e6) / (w * h * this.basePixelRatio ** 2))) : 1;
    this.renderer.setPixelRatio(this.basePixelRatio * most * this.config.render.resolution * this.resScale);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  /** Milliseconds of this frame for sculpting the Hollow and its people: plenty behind the title, little while he walks about. */
  _sculptMs(near) { return this._sim || !this.started || this.menu.isOpen ? (near ? 22 : 5) : near ? 8 : 4; }

  /** Frame-time bookkeeping: lab readout and adaptive resolution. */
  measure(rawMs) {
    this.frameMs = damp(this.frameMs, Math.min(rawMs, 100), 3, 1 / 60);
    this.perfT += rawMs;
    if (this.perfT < 500) return;
    this.perfT = 0;
    const info = this.renderer.info.render;
    if (this.lab && this.lab.visible) this.lab.setPerf({ fps: (1000 / this.frameMs).toFixed(0), frame: this.frameMs.toFixed(1), draw: String(info.calls), tris: (info.triangles / 1000).toFixed(0) + 'k', res: `${Math.round(this.canvas.width)}×${Math.round(this.canvas.height)}` });
    if (!this.config.render.adaptive) { if (this.resScale !== 1 || this.ease) { this.resScale = 1; this.setEase(0); this.resize(); } return; }
    // Slow for two seconds (one, if it is very slow): a step down. Quiet for six: a step back up; but a size that has already
    // been too much is not tried again for a minute. (A 60 Hz screen never shows less than 16.7 ms, so that counts as quiet.)
    if (!this._sim && (!this.started || this.menu.isOpen || !this.warm.idle)) { this.slowT = this.quietT = 0; return; }      // (what the title and a new place are busy with is not the picture's fault)
    const slow = this.frameMs > 22.5, bad = this.frameMs > 34;
    this.slowT = slow ? this.slowT + (bad ? 1 : 0.5) : 0; this.quietT = this.frameMs < 17.8 ? this.quietT + 0.5 : 0; this._topT = (this._topT || 0) + 0.5; if (this._topT > 60) { this._topT = 0; this.topScale = 1; }
    if (this.slowT >= 2) {
      this.slowT = 0; this.quietT = 0;
      if (this.resScale > 0.6) { this.topScale = Math.max(0.6, this.resScale * 0.95); this._topT = 0; this.resScale = Math.max(0.6, this.resScale * (bad ? 0.76 : 0.88)); this.resize(); }
      else if (this.ease < 2) this.setEase(this.ease + 1);          // the picture is as small as it goes: then less of it
    } else if (this.quietT >= 6) {
      this.quietT = 0;
      if (this.resScale < this.topScale) { this.resScale = Math.min(this.topScale, this.resScale * 1.09); this.resize(); }
    }
  }
  /** 1: the shadows are drawn every other frame, and the light shafts and half the smoothing of edges go. 2: and nothing has near detail. (Till the page is left, or Resolution is set.) */
  setEase(n) { this.ease = n; this.post.setLevel(n && this.config.render.post === 'full' ? 'light' : this.config.render.post); setClose(n < 2); }

  // ------------------------------------------------------------------ frame
  step(dt) {
    if (this.paused) return;
    if (this.started && this.input.menuPressed && !this.menu.isOpen) { this.menu.open('pause'); return; }
    if (this.menu.screen === 'title') this.cam.yaw += dt * 0.05;
    dt *= this.config.anim.timeScale;
    if (this.hitStop > 0) { this.hitStop -= dt; dt *= 0.06; }
    else if (this.slowMo > 0) { this.slowMo -= dt; dt *= 0.3 + 0.7 * Math.min(1, Math.max(0, 1 - this.slowMo / 0.45)); }   // a finishing blow: time slows, then catches up
    this.time += dt; fillTiles(1); closeUp(dt, tilesFull());
    const c = this.controller, input = this.input, hud = this.hud;
    input.update(dt);
    this.targeting.update(dt, input);

    // interaction
    const item = c.state === 'ground' ? this.interactions.update(c.pos, c.yaw) : null;
    if (this.memoryItem) this.memoryItem.enabled = this.fragment.available;
    if (item && item.onInteract && input.interactPressed) item.onInteract(this);

    if (input.wavePressed && this.phase.toggle(c)) c.armed = false;
    // the writing hand (gameplay/writing.js): Write raises it, Strike lays the line
    const Wr = this.writing;
    if (Wr && input.writePressed && !this.phase.active && c.state !== 'wave' && !this.cine) {
      if (Wr.toggle()) c.armed = false;
      else if (!Wr.learned) hud.toast('Not yet', 'There is nothing here for you to write on. Not on written ground.', 3);
    }
    if (Wr && Wr.aiming && input.attackPressed) { Wr.lay(); input.attackPressed = false; }
    if (input.armPressed && !this.phase.active && c.state !== 'wave') {
      if (Wr) Wr.cancel();
      c.armed = !c.armed;
      this.sound.armUp(c.pos, c.armed);
      if (c.armed) this.character.surge(REGION.ARM_R, 1.4, 1.5);
    }
    c.canPose = !!this.player.progress.flags.pose && !(item && item.prompt && !item.letPose) && !(Wr && Wr.aiming) && !this.phase.active && !this.cine && !c.armed;
    if (this.low) { this.low.before(dt); if (this.low.hod.rider.aboard) c.canPose = false; }
    c.update(dt, input, this.cam.yaw, this.cam.pitch);
    this.character.group.position.copy(c.pos);
    this.character.group.rotation.y = c.yaw;
    this.character.group.updateMatrixWorld(true);
    this.combat(dt); if (this.keeps) this.keeps.update(dt);
    // attention: what is worth a look nearby (the head and eyes turn toward it when he is calm)
    {
      let best = null, bestS = 0;
      for (const it of this.interactions.items) {
        if (!it.enabled || !(it.onInteract || it.attention)) continue;
        const dx = it.position.x - c.pos.x, dz = it.position.z - c.pos.z, d = Math.hypot(dx, dz);
        const ahead = d > 0.01 ? (dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw)) / d : 1;
        const sc = (1 - THREE.MathUtils.smoothstep(d, 3.0, 8.0)) * THREE.MathUtils.smoothstep(ahead, -0.35, 0.2);
        if (sc > bestS) { bestS = sc; best = it; }
      }
      c.focus = best ? best.position : null; c.focusAmt = bestS;
      const lt = this.encounters && this.encounters.lookTarget;
      if (lt) { c.focus = lt; c.focusAmt = 1; }
      else { const gt = this.encounters && this.encounters.glanceTarget; if (gt && c.focusAmt < 0.6) { c.focus = gt; c.focusAmt = 0.75; } }
    }
    this.animator.update(dt, c, this.world.collision);
    if (this.hollow) {
      const near = Math.hypot(c.pos.x + 12.7, c.pos.z - 9.3) < 45;
      if (!this.hollow.ready) { if (this.hollow.update(this._sculptMs(near)) && !this._floraClear) { this._floraClear = true; this.clearFlora(); } }
      else if (!this.village.ready) { if (this.village.build(this._sculptMs(near)) && this.encounters) this.encounters.register(this.interactions); }
      this.village.update(dt, c);
      if (this.encounters) { this.encounters.update(dt); this.encounters.refresh(); }
    }
    this.cam.update(dt, input, c); this.character.seen(!this.cine);
    if (this.cine) this._cinema(dt);
    this.world.update(dt, this.time, this.camera, { x: c.pos.x, y: c.pos.y, z: c.pos.z, speed: c.speed });
    this.character.update(dt, this.time, this.camera, this.renderer);
    this.phase.update(dt, this.character, c, this.world.collision);
    this.shootRay(dt);
    if (this.plumb) { if (input.plumbPressed) this.plumb.press(); this.plumb.update(dt); }
    if (this.writing) this.writing.update(dt);
    this.player.update(dt);
    if (this.fragment) this.fragment.update(dt, this.time, this.animator.handWorld[1]);
    if (this.echoes) this.echoes.update(dt, c.pos, this.camera.position, this.player.progress.flags);
    if (this.sherds) this.sherds.update(dt, c.pos);
    if (this.traces) this.traces.update(dt, c.pos);
    if (this.pool) this.pool.update(dt, c);
    if (this.stones) this.stones.update(dt);
    if (this.way) this.way.update(dt, c.pos, this.sound, this.dayL ? this.dayL.night : 0);
    if (this.descent) this.descent.update(dt, { pos: c.pos, c, sound: this.sound, night: this.dayL ? this.dayL.night : 0, time: this.time });
    if (this.meru) this.meru.update(dt, { pos: c.pos, c, sound: this.sound, night: this.dayL ? this.dayL.night : 0, time: this.time });
    if (this.pits) this.pits.update(dt, { pos: c.pos, c, sound: this.sound, night: this.dayL ? this.dayL.night : 0, time: this.time });
    if (this.low) this.low.update(dt, { pos: c.pos, c, sound: this.sound, night: this.dayL ? this.dayL.night : 0, time: this.time });
    if (this.animator) this.animator.wind = this.way ? this.way.brace || null : null;
    if (this.animator && this.way && this.animator.shed !== this._shed) {   // grit he shakes off himself
      if (this._shed !== undefined) this.way.shedGrit(this.animator.handWorld[this.animator.shedHand], c.pos.y);
      this._shed = this.animator.shed;
    }
    if (this.camp) this.camp.update(dt, c);
    if (this.village && this.hollow && this.hollow.ready && this.camp && !this._storiesApplied) {
      this._storiesApplied = true; this.village.stories.apply();
      // told Oru, but the song never happened (the game was closed on the way): they are still going to the Mouth
      const F = this.player.progress.flags; if (F.toldOru && !F.finale) this.village.stories.finale = true;
    }
    { const M = this.hollow && this.hollow.mendStone; if (M && M.anim && !M.anim(dt)) M.anim = null; }
    if (this.stele) this.stele.update(dt);
    if (this.drafts) this.drafts.update(dt, this.time);
    if (this.sherdlings) this.sherdlings.update(dt, this.time);
    this.dayLife(dt);
    for (const k of this.cairns || []) { k.update(dt); k.attention.enabled = k.state === 'reforming'; }
    this.rings.update(dt); this.burst.update(dt);
    this.listen(dt);
    this.contact.update(this.character.bones, this.world.collision, this.character.group.visible);
    this.contact.prints.update(dt);
    this.dayLight(dt);
    this.placeSun(c.pos);
    this.post.phase = this.phase.isWave ? this.phase.presence : 0;
    this.post.update(dt, c.pos, this.camera, this.sunDir, this.sun.color, this.time);

    // safety net: never lose the player to a hole in the world
    const fy = fallY(c.pos.x);   // (past the lip the ground is far below the valley's: layout.js fallY)
    if (c.grounded && c.state === 'ground' && c.pos.y > fy + 13) { this.safeT = (this.safeT || 0) + dt; if (this.safeT > 0.5) { this.safe.copy(c.pos); this.safeT = 0; } }
    if (c.pos.y < fy) { this.phase.reset(this.character, c); c.teleport(this.safe.x, this.safe.y + 0.2, this.safe.z, c.yaw); this.cam.snapTo(c, this.cam.yaw); }

    // interface
    hud.setDevice(input.lastDevice);
    if (this.touch) {
      if (input.lastDevice === 'touch') this.touch.setVisible(true);
      this.touch.setInteract(!!(item && item.prompt) || (c.canPose && (!!this.targeting.foeNear || c.posing))); this.touch.setArmed(!!c.armed, !!(this.writing && this.writing.aiming));
      this.touch.setWrite(!!(this.writing && this.writing.learned)); this.touch.setPlumb(!!(this.plumb && this.plumb.has), !!this.plumb && this.plumb.state !== 'home');
      this.touch.setFocus(!!this.targeting.foeNear, !!c.lockTarget);
      if (!this.menu.isOpen) this.touch.setMode(this.encounters && this.encounters.dlg.choosing ? 'talk' : 'play');
    }
    if (this.started) { this._watch(dt); this.journey.update(dt); this._finaleWatch(); this._flags(); }
    if (this.sandbox && this.timeScale !== 1 && this.village) this.village.clockOffset += dt * (this.timeScale - 1);
    if (this.journalNew && !this.menu.isOpen) hud.bJournal.classList.add('new');
    const Wa = this.writing && this.writing.aiming;
    if (Wa && !this.menu.isOpen) hud.setPrompt(this.writing.plan.ok ? 'Lay the line' : this.writing.plan.short ? 'Not enough light' : 'No room to write there', 'attack');
    else hud.setPrompt(item && item.prompt && c.state === 'ground' && !this.cine && !this.menu.isOpen ? item.prompt : this.low && this.low.hod.prompt && !this.menu.isOpen ? this.low.hod.prompt : '');
    const arm = this.player.abilities.get('masons-arm');
    if (this.low && this.low.hod.on && this.low.hod.rider.show) hud.setStatus('Grip', this.low.hod.rider.grip);
    else if (arm && arm.active) hud.setStatus(arm.name, arm.remaining / arm.duration);
    else if (this.writing && this.writing.learned && (Wa || this.writing.light < 0.995)) hud.setStatus('Light to write', this.writing.light);
    else hud.setStatus('', 0);
    hud.setHealth(this.player.health.current / this.player.health.max);
    if (!this._moved && (Math.abs(input.moveX) + Math.abs(input.moveY) > 0.3)) this._moved = this.time;
    if (this._moved && hud.hintsOn && !this._hintsDone && this.time - this._moved > 14) { hud.showHints(false); this._hintsDone = true; }
  }

  /** What he has tried (for the journal's "Things to try"): set once each. */
  _flags() {
    const F = this.player.progress.flags, c = this.controller;
    if (!F.wave && this.phase.isWave) this.player.setFlag('wave');
    if (!F.climbed && c.state === 'climb') this.player.setFlag('climbed');
    // past the Mouth, on ground nobody finished writing, he finds he can write
    if (!F.line && !this.sandbox && c.pos.z < -38.5 && c.state === 'ground') {
      this.player.setFlag('line');
      this.sound.memory(c.pos); this.post.pulse('memory', 0.9); this.character.surge(REGION.ARM_R, 1.6, 1.4);
      const k = { keyboard: 'T', gamepad: 'd-pad down', touch: 'Write' }[this.input.lastDevice] || 'T';
      this.hud.toast('The line', `The blank ground here takes your light. You can write on it.<br><small>${k} raises the writing hand: look where the line should go, look up for it to climb, then Strike to lay it. A line drawn through a Draft holds it.</small>`, 12);
      this.journalNew = true;
    }
    if (!F.wrote && this.writing && this.writing.laid) this.player.setFlag('wrote');
    if (!F.bound && this.writing && this.writing.bound) this.player.setFlag('bound');
    if (!F.night && this.dayL && this.dayL.night > 0.9 && this.config.light.cycle) this.player.setFlag('night');
  }

  /** Melee: the striking hand is tested against strikeable things while the blow is live. */
  combat(dt) {
    const c = this.controller, A = this.animator;
    const struck = this._struck || (this._struck = new Set());
    for (const e of c.events) {
      if (e.type === 'attack' && e.index !== PLUNGE) struck.clear();
      if (e.type === 'plunge') struck.clear();
    }
    this.chargeFeel(dt);
    const attacking = c.state === 'attack', def = ATTACK_DEFS[c.attackIndex] || ATTACK_DEFS[0];
    const hand = A.handWorld[def.arm];
    const root = this._root || (this._root = new THREE.Vector3());
    root.set(c.pos.x, c.pos.y + 1.32, c.pos.z);
    const live = attacking && c.stateT > def.hit[0] - 0.1 && c.stateT < def.hit[1] + 0.04;
    this.trail.mat.uniforms.uHeat.value = def.arm === 1 && this.keeps && this.keeps.has('breath') ? 0.55 : 0;
    this.trail.update(dt, hand, root, live, c.attackPower * c.strikeMul);
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
    const power = c.attackPower * c.strikeMul;
    // the heavy and the plunge also break the ground around them
    for (const e of c.events) {
      if (e.type === 'attack' && e.index === HEAVY) this.shockwave(struck, power, 2.3, 0.9, fx, fz);
      else if (e.type === 'plunge') this.shockwave(struck, power * Math.min(1.3, 0.8 + e.impact / 40), 2.5, Math.PI, fx, fz);
    }
    if (!attacking || !c.attackHitOpen) { this._lastHand = null; return; }
    // the blow is where the hand actually goes: sample its path since last frame (and the forearm
    // between shoulder and fist), and every target the path touches is struck once per swing
    const tip = this._tip || (this._tip = new THREE.Vector3()), p = this._hp || (this._hp = new THREE.Vector3());
    tip.copy(hand); tip.x += fx * 0.22; tip.z += fz * 0.22;
    const prev = this._lastHand || (this._lastHand = tip.clone());
    let first = null, kills = 0;
    for (const target of [this.stele, ...(this.cairns || []), ...(this.drafts ? this.drafts.targets : [])]) {
      if (!target || struck.has(target)) continue;
      let hit = false;
      for (let i = 0; i <= 4 && !hit; i++) {
        const k = i / 4;
        p.lerpVectors(prev, tip, k);                       // along the hand's path this frame
        if (target.strike(p, fx, fz, power)) hit = true;
        else if (i === 4) { p.lerpVectors(root, tip, 0.55); hit = target.strike(p, fx, fz, power); }   // the forearm, for one close in
      }
      if (!hit) continue;
      struck.add(target);
      if (target === this.stele && c.attackPower > 1 && !this.player.progress.flags.steleMason) this.player.setFlag('steleMason');
      if (!first) { first = target; this._hitAt = (this._hitAt || new THREE.Vector3()).copy(p); }
      if (target.mode === 'inked') kills++;
      this.burst.spawn(p, fx, fz, power, false);
    }
    prev.copy(tip);
    if (!first) return;
    this.impact(def, c.attackIndex, power, struck.size, kills, fx, fz, this._hitAt, c.attackPower > 1);
  }

  /**
   * How a landed blow feels: the freeze (longer for the overhead and for a finishing blow), the camera
   * shoved along the blow, a ring, the sound, the arm's light, a pulse in the controller; a blow that
   * finishes one slows the world for a breath.
   */
  /** The ground breaks around a heavy blow or a plunge: everything near (in front, for the heavy) is struck once. */
  shockwave(struck, power, R, cone, fx, fz) {
    if (this.keeps) { R *= this.keeps.groundR; power *= this.keeps.groundK; }
    const c = this.controller, p = this._swp || (this._swp = new THREE.Vector3());
    const at = this._swa || (this._swa = new THREE.Vector3()); at.set(c.pos.x + fx * 0.9, c.pos.y + 0.05, c.pos.z + fz * 0.9);
    if (cone > 3) at.set(c.pos.x, c.pos.y + 0.05, c.pos.z);
    let kills = 0, n = 0;
    for (const t of [this.stele, ...(this.cairns || []), ...(this.drafts ? this.drafts.targets : [])]) {
      if (!t || struck.has(t)) continue;
      const dx = t.x - c.pos.x, dz = t.z - c.pos.z, d = Math.hypot(dx, dz);
      if (d > R || d < 0.01) continue;
      if (cone < 3 && Math.acos(Math.max(-1, Math.min(1, (dx * fx + dz * fz) / d))) > cone) continue;
      p.set(t.x - dx / d * 0.25, (t.y0 ?? c.pos.y) + 0.7, t.z - dz / d * 0.25);
      if (!t.strike(p, dx / d, dz / d, power * (0.55 + 0.35 * (1 - d / R)))) continue;
      struck.add(t); n++; if (t.mode === 'inked') kills++;
      this.burst.spawn(p, dx / d, dz / d, 1.4, false);
    }
    const up = this._up || (this._up = new THREE.Vector3(0, 1, 0));
    this.rings.spawn(at, up, R * 0.9); this.rings.spawn(at, up, R * 0.5);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; this.burst.spawn(at, Math.sin(a), Math.cos(a), 0.6, false); }
    this.cam.kick(0, -0.11, 0, 3); this.cam.shake = Math.max(this.cam.shake, 0.09);
    this.hitStop = Math.max(this.hitStop, n ? 0.12 : 0.07);
    if (kills) this.slowMo = 0.5;
    this.input.rumble(1, 0.7, 260);
    if (this.post) this.post.pulse('erase', 0.4);
  }

  /** Winding the heavy, or holding the ray: the arm gathers light; full, it flashes once and the pad ticks. */
  chargeFeel(dt) {
    const c = this.controller, k = c.charging ? c.heavyCharge : c.rayHold >= 0 ? c.rayCharge : -1;
    if (k < 0) { this._chargeFull = false; this._chargeT = 0; return; }
    this._chargeT = (this._chargeT || 0) - dt;
    if (this._chargeT <= 0) { this._chargeT = 0.22 - 0.1 * k; this.character.surge(REGION.ARM_R, 0.4 + 0.9 * k, 1.6); if (c.charging) this.character.surge(REGION.ARM_L, 0.3 + 0.7 * k, 1.6); }
    if (k >= 1 && !this._chargeFull) {
      this._chargeFull = true; this.character.flash = Math.max(this.character.flash, 0.6);
      this.input.rumble(0.2, 0.8, 60); this.sound.charge(c.pos, 0.3);
    }
  }

  impact(def, index, power, n, kills, fx, fz, at, heavy) {
    const c = this.controller;
    const stop = [0.055, 0.065, 0.11, 0.13, 0.12][index] ?? 0.06;
    this.hitStop = Math.max(this.hitStop, (stop + 0.012 * (n - 1)) * (heavy ? 1.25 : 1) + (kills ? 0.06 : 0));
    this.cam.shake = Math.max(this.cam.shake, 0.025 + 0.02 * power);
    const k = (index === 2 ? 0.075 : 0.045) * (heavy ? 1.3 : 1) * (kills ? 1.4 : 1);
    this.cam.kick(fx * k, index === 2 ? -k * 0.8 : 0, fz * k, index === 2 || kills ? 2.5 : 1.2);
    const nv = this._hn || (this._hn = new THREE.Vector3()); nv.set(-fx, 0.15, -fz).normalize();
    this.rings.spawn(at, nv, 0.4 + 0.14 * power + (kills ? 0.3 : 0));
    this.sound.strike(at, power, heavy);
    this.character.flash = Math.max(this.character.flash, 0.25 * power);
    this.character.surge(def.arm ? REGION.ARM_R : REGION.ARM_L, 0.8 * power, 2.2);
    if (kills) { this.slowMo = 0.45; this.burst.spawn(at, fx, fz, 3, false); }
    this.input.rumble(kills ? 0.9 : index === 2 ? 0.7 : 0.35, kills ? 0.6 : 0.5, kills ? 260 : index === 2 ? 170 : 90);
  }

  /** The ray arm: assembled while armed; a 'fire' event starts the pulse, the beam leaves when it reaches the muzzle. */
  shootRay(dt) {
    const c = this.controller, R = this.ray;
    if (!this._fwd) this._fwd = new THREE.Vector3();
    this._fwd.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
    // a shot: light gathers in his heart, runs through the chest and down the arm into the machine,
    // and leaves the fingertip R.leadTime seconds after the trigger
    for (const e of c.events) if (e.type === 'fire' && R.fire()) { this._rayK = e.charge || 0; this.character.chargeRay(1 + this._rayK, GATHER); this.sound.charge(c.pos, R.leadTime - 0.05); }
    this.character.setArmed(R.ready ? c.aim : c.aim * 0.4);
    const shot = R.update(dt, this.character.bones, c.armed && this.character.group.visible, this._fwd, this.sound);
    if (shot) {
      if (!this.player.progress.flags.ray) this.player.setFlag('ray');
      this.sound.fire(R.muzzle, 0);
      const d = this._rd || (this._rd = new THREE.Vector3());
      d.set(Math.sin(c.yaw) * Math.cos(c.aimPitch), -Math.sin(c.aimPitch), Math.cos(c.yaw) * Math.cos(c.aimPitch));
      const targets = [this.stele, ...(this.cairns || []), ...(this.drafts ? this.drafts.targets : [])];
      // aim assist: a target close to the line of fire pulls the beam onto its middle
      let best = null, bestA = 0.2;
      for (const tg of targets) {
        if (!tg || (tg.state && tg.state !== 'standing')) continue;
        const ty = ((tg.y0 ?? 0) + (tg.top ?? 1)) / 2, dx = tg.x - R.muzzle.x, dz = tg.z - R.muzzle.z, dh = Math.hypot(dx, dz);
        if (dh > 26 || dh < 0.3) continue;
        const a = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - c.yaw), Math.cos(Math.atan2(dx, dz) - c.yaw))) + Math.abs(Math.atan2(ty - R.muzzle.y, dh) + c.aimPitch) * 0.3;
        if (a < bestA) { bestA = a; best = [dx, ty - R.muzzle.y, dz]; }
      }
      const L = c.lockTarget;
      if (L && L.strike) best = [L.x - R.muzzle.x, ((L.y0 ?? 0) + (L.top ?? 1)) / 2 - R.muzzle.y, L.z - R.muzzle.z];   // Focus: the shot goes to the one held
      if (best) d.set(best[0], best[1], best[2]).normalize();
      const hit = R.shoot(d, this.world.collision, targets);
      this.input.rumble(0.15, 0.45, 70);
      c.recoil = 1; this.cam.shake = Math.max(this.cam.shake, 0.02); this.character.flash = Math.max(this.character.flash, 0.2);
      if (hit.target) {
        const wasAlive = hit.target.alive, rk = this._rayK || 0;
        hit.target.strike(hit.point, d.x, d.z, 2.2 + 1.8 * rk, true);   // charged: harder
        const kill = wasAlive && hit.target.mode === 'inked';
        this.hitStop = kill ? 0.12 : 0.05; this.cam.shake = 0.05;
        this.sound.strike(hit.point, 2, true);
        this.burst.spawn(hit.point, d.x, d.z, kill ? 3 : 1.6 + 1.4 * rk, true);
        if (rk > 0.5) { this.hitStop = Math.max(this.hitStop, 0.09); this.cam.kick(d.x * 0.06, 0, d.z * 0.06, 2); }
        if (kill) this.slowMo = 0.4;
        this.input.rumble(kill ? 0.8 : 0.3, 0.6, kill ? 220 : 80);
      }
      if (!hit.far) {
        const n = this._hn2 || (this._hn2 = new THREE.Vector3()); n.copy(d).negate();
        this.rings.spawn(hit.point, n, 0.7);
        const g = this.world.collision.groundHeight(hit.point.x, hit.point.z, hit.point.y + 0.1);
        if (Math.abs(g - hit.point.y) < 0.15) this.contact.prints.place(hit.point.x, g, hit.point.z, c.yaw, 0, 'stone', 0.45, 0.45);
        if (!hit.target) this.sound.clack(hit.point, 4);
      }
    }
    R.updateBeam(dt);
  }

  /** Sound: the controller's events, and the ambience around the camera (wind, the stream when near). */
  listen(dt) {
    const S = this.sound, c = this.controller;
    if (!S.ready) return;
    const surf = () => { const W = this.world.collision, g = W.groundHeight(c.pos.x, c.pos.z, c.pos.y + 0.25);
      return this.contact.isWet(c.pos.x, c.pos.z) ? 'wet' : Math.abs(W.terrain(c.pos.x, c.pos.z) - g) < 0.05 ? 'sand' : 'stone'; };
    for (const e of c.events) {
      if (e.type === 'land' && e.impact > 2.5) S.land(c.pos, e.impact, surf());
      else if (e.type === 'jump') S.whoosh(c.pos, 0.5, true);
      else if (e.type === 'dodge') S.whoosh(c.pos, 0.9);
      else if (e.type === 'attack') S.whoosh(c.pos, Math.min(1.6, 0.5 + 0.3 * c.attackPower * c.strikeMul));
      else if (e.type === 'release') S.whoosh(c.pos, 1.2 + 0.4 * e.charge, true);
      else if (e.type === 'plunge') S.land(c.pos, 20, surf());
      else if (e.type === 'pose') { S.settle(c.pos, 1); this.character.surge(REGION.TORSO, 0.4, 1.6); }
      else if (e.type === 'ambush') {
        this.post.pulse('memory', 0.35); this.input.rumble(0.3, 0.5, 120);
        if (!this.player.progress.flags.ambushed) { this.player.setFlag('ambushed', 1); this.hud.toast('The model moves', '<i>It was looking at the drawing, not at you.</i><br><small>Straight out of a pose, a blow at one that is drawing you lands twice as hard.</small>', 6); }
      }
    }
    // how near the stream is: a coarse ring of terrain samples, a few times a second
    if ((S._waterT -= dt) <= 0 && this.world.water) {
      S._waterT = 0.25;
      const W = this.world.collision, lvl = this.world.water.level;
      let near = 0;
      for (const [r, wgt] of [[0, 1], [3, 0.8], [7, 0.5], [12, 0.28]]) {
        for (let i = 0, n = r ? 8 : 1; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          if (W.terrain(c.pos.x + Math.cos(a) * r, c.pos.z + Math.sin(a) * r) < lvl) { near = Math.max(near, wgt); break; }
        }
        if (near) break;
      }
      S.waterTarget = near;
    }
    S.waterNear = damp(S.waterNear, S.waterTarget || 0, 1.5, dt);
    S.update(dt, this.camera.position, this.cam.yaw, c.speed);
    // the score (core/score.js): the place's mode, the night, the hunt, the finale
    {
      const D = this.drafts; let hunt = 0;
      if (D && D.alarm > 0.3) for (const s of D.list) if (s.alive && s.mode !== 'life') hunt = Math.max(hunt, 1 - THREE.MathUtils.smoothstep(s.dist, 7, 20));
      this.score.setLevel(this.config.audio.music ?? 0.6);
      this.score.update(dt, { place: this.place && this.place.id, night: this.dayL ? this.dayL.night : 0, hunt, finale: !!this.cine,
        talk: !!(this.encounters && this.encounters.script), muted: !!this.menu.isOpen });
    }
    S.hum(this.phase.isWave ? this.phase.presence : 0, c.speed);
  }

  /** The phase of the Hollow's day (the Ouren's clock, or the wall clock before they exist). */
  dayPhase() { return this.village ? this.village.phase : ((Date.now() / 1000) % DAY) / DAY; }

  /** The light follows their day (world/daylight.js): the sun or moon, the sky, fog, haze, grade, glaze and hearths. */
  dayLight(dt, force) {
    const c = this.config;
    if (!c.light.cycle || !this.dayL) return;
    this._dayT += dt;
    const ph = this.dayPhase();
    // the direction moves in small steps (each step re-snaps the shadow map); colours every few frames
    if (!force && this._dayT < 0.2 && Math.abs(ph - (this._dayPh ?? -1)) < 0.004) return;
    this._dayT = 0;
    const d = dayAt(ph, this.dayL), w = this.world;
    const az = d.az * DEG, el = Math.max(d.el, 9) * DEG;   // the light never rakes flatter than this (shadows would run for ever)
    const nx = Math.sin(az) * Math.cos(el), ny = Math.sin(el), nz = Math.cos(az) * Math.cos(el);
    if (force || this._dayPh === undefined || Math.abs(ph - this._dayPh) > 0.0015 || Math.abs(nx - this.sunDir.x) + Math.abs(nz - this.sunDir.z) > 0.2) {
      this.sunDir.set(nx, ny, nz); w.sun.dir.copy(this.sunDir); this._sr = null; this._dayPh = ph;
      if (w.skyDome) w.skyDome.setSun(this.sunDir);
      if (w.water) w.water.uniforms.uSunDir.value.copy(this.sunDir);
      if (this.character) this.character.uniforms.uSunDir.value.copy(this.sunDir);
    }
    this.sun.color.copy(d.sunCol); this.sun.intensity = d.sun * c.light.sun / 2.5;
    this.hemi.color.copy(d.hemiSky); this.hemi.groundColor.copy(d.hemiGround); this.hemi.intensity = d.amb * c.light.ambient / 1.75;
    this.scene.fog.color.copy(d.fog); this.scene.fog.density = c.light.fog * d.fogK;
    if (w.skyDome) w.skyDome.setDay(d);
    if (w.shared) w.shared.uGlow.value = c.world.glow * d.glow;
    const base = this._fogBase || (this._fogBase = new THREE.Color('#d8d3bf'));
    d.hazeTint = d.hazeTint || new THREE.Vector3();
    d.hazeTint.set(d.fog.r / base.r, d.fog.g / base.g, d.fog.b / base.b);
    this.post.day = d;
    for (const L of this.hearths || []) L.intensity = 9 * d.night;
    // he is made of light: at night it shows
    if (this.character) this.character.uniforms.uLuminosity.value = c.character.luminosity * (1 + 0.7 * d.night);
  }

  /** Shadow frustum follows the player, snapped to shadow texels so edges do not crawl. */
  placeSun(p) {
    const d = this.sunDir;
    if (!this._sr) { this._sr = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize(); this._su = new THREE.Vector3().crossVectors(d, this._sr).normalize(); this._sp = new THREE.Vector3(); }
    const tex = this.shadowExtent * 2 / Math.max(1, this.shadowSize);
    const a = Math.round(p.dot(this._sr) / tex) * tex, b = Math.round(p.dot(this._su) / tex) * tex, c = p.dot(d);
    this._sp.set(0, 0, 0).addScaledVector(this._sr, a).addScaledVector(this._su, b).addScaledVector(d, c);
    this.sun.target.position.copy(this._sp);
    this.sun.position.copy(this._sp).addScaledVector(d, 110);
  }

  /** The loose things of the valley and the faces of the Ouren, for world/small.js. */
  _smallThings() {
    const out = this.scene.children.filter((o) => VALLEY_SMALL.has(o.name) || o.name === 'camp-life');
    if (this.descent) out.push(...this.descent.group.children.filter((o) => VALLEY_SMALL.has(o.name)));
    const H = this.scene.getObjectByName('ListeningHollow'); if (H) out.push(H);
    this.scene.traverse((o) => { if (o.name === 'neck' && o.isBone) out.push(o); });
    return out;
  }

  render() {
    // out in the Low Country the valley's small things are half a kilometre off, and were still some two hundred draws a frame
    const c = this.controller, hid = this._hid || (this._hid = []);
    if (this.low && c && this.low.inLow(c.pos.x, c.pos.z)) {
      for (const o of this.scene.children) if (o.visible && VALLEY_SMALL.has(o.name)) { o.visible = false; hid.push(o); }
      const D = this.descent; if (D) for (const o of D.group.children) if (o.visible && VALLEY_SMALL.has(o.name)) { o.visible = false; hid.push(o); }
    } else if (this.scene && !(this.low && this.low._gone)) { const now = performance.now() / 1000; (this._small || (this._small = new Small(() => this._smallThings()))).update(Math.min(1, now - (this._smallAt || 0)), this.camera.position); this._smallAt = now; }
    { const S = this.renderer.shadowMap; this._odd = !this._odd; S.autoUpdate = !this.ease; if (this.ease) S.needsUpdate = this._odd; }
    this.lamps.update(1 / 60, c ? c.pos : this.camera.position);
    this.post.render(this.scene, this.camera);
    for (const o of hid) o.visible = true; hid.length = 0;
  }

  /** Debug: force a single animation layer / parameters and a fixed orbit camera (used by tools/poses.mjs). */
  debugPose(o) {
    const A = this.animator, c = this.controller;
    const layers = ['ground', 'air', 'dodge', 'climb', 'interact', 'attack', 'cling'];
    A.weights = layers.map((l) => (l === (o.layer || 'ground') ? 1 : 0));
    c.state = o.layer || 'ground'; c.speed = o.speed || 0; c.stateT = o.t || 0; c.attackIndex = o.index || 0;
    c.crouchAmt = o.crouch || 0; c.vel.set(0, o.vy || 0, c.speed); c.airTime = 0.3; c.anticip = o.anticip || 0;
    c.turnRate = 0; c.accelFwd = 0; c.lookYaw = 0; c.lookPitch = 0; c.focus = null; c.focusAmt = 0; c.events.length = 0;
    const base = o.at || [0, 0, 0];
    c.pos.set(base[0], base[1], base[2]); c.yaw = 0;
    if (o.layer === 'climb') { c.climb.ledgeYLocal = o.ledgeY ?? 1.2; c.climb.handsLocal[0].set(0.2, (o.ledgeY ?? 1.2), 0.36); c.climb.handsLocal[1].set(-0.2, (o.ledgeY ?? 1.2), 0.36); }
    if (o.layer === 'interact') c.interactLocal.set(-0.1, 1.25, 0.6);
    A.phase = o.phase || 0; if (o.time !== undefined) A.time = o.time;
    A.spring.x = A.spring.v = 0; A.lean = A.pitchLean = 0;
    this.character.group.position.copy(c.pos); this.character.group.rotation.y = 0;
    A.update(0, c, null);
    const yaw = o.camYaw ?? 1.57, d = o.camDist ?? 4.2, h = o.camH ?? 1.0;
    this.camera.fov = o.fov ?? 30; this.camera.updateProjectionMatrix();
    this.character.update(0, this.time, this.camera, this.renderer);
    this.character.group.updateMatrixWorld(true); this.contact.update(this.character.bones, this.world.collision, this.character.group.visible);
    if (o.lookBone) {   // close-up on a bone: its world position (plus an optional offset) becomes the look point
      this.character.group.updateMatrixWorld(true);
      const q = this.character.bones[o.lookBone].getWorldPosition(new THREE.Vector3()), off = o.look || [0, 0, 0];
      o = { ...o, look: [q.x - base[0] + off[0], q.y - base[1] + off[1], q.z - base[2] + off[2]] };
    }
    if (o.look) {   // close-up: orbit a point on the body, [x, y, z] relative to the feet
      const L = o.look, e = o.camElev ?? 0.15;
      this.camera.position.set(base[0] + L[0] - Math.sin(yaw) * d, base[1] + L[1] + d * e, base[2] + L[2] - Math.cos(yaw) * d);
      this.camera.lookAt(base[0] + L[0], base[1] + L[1], base[2] + L[2]);
    } else { this.camera.position.set(base[0] - Math.sin(yaw) * d, base[1] + h + 0.3, base[2] - Math.cos(yaw) * d); this.camera.lookAt(base[0], base[1] + h, base[2]); }
    if (this.world.update) this.world.update(0, this.time, this.camera, null);
    this.placeSun(c.pos);
    this.render();
  }

  /** Automated playtest helper: run the simulation for `seconds` with scripted input. */
  simulate(seconds, sim = {}, dt = 1 / 60) {
    this.input.sim = { ...sim }; this._sim = true;
    for (let t = 0; t < seconds; t += dt) this.step(dt);
    this.input.sim = { moveX: 0, moveY: 0 }; this._sim = false;
  }
}

function disposeGroup(group) {
  group.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) [].concat(o.material).forEach((m) => m.dispose());
  });
}

// Paint the title veil first; the world is generated on the next frame.
const hud = new Hud(document.getElementById('ui'));
requestAnimationFrame(() => setTimeout(() => {
  const t0 = performance.now();
  const game = window.__game = new Game(hud);
  window.__hollow = { buildHollowfolk, ROSTER, THREE, HollowAnimator, EMOTIONS, GESTURE_NAMES };
  game.buildMs = Math.round(performance.now() - t0);
  hud.setDevice(game.mobile ? 'touch' : 'keyboard');
  if (!game.manual) { hud.reveal(); game.menu.open('title'); } else { hud.veil.style.display = 'none'; game.started = true; hud.setPlaying(true); }
}, 30));
