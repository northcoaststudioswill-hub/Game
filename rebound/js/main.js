// REBOUND: Concrete Kingdom — boot, loop, game state, menus, saving.
import THREE from './three.js';
import { CollisionWorld } from './collision.js';
import { buildWorld } from './world.js';
import { addPoleColliders } from './poles.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { Input } from './input.js';
import { Kip, HOODIES } from './character.js';
import { Moxie } from './sphere.js';
import { Player } from './player.js';
import { Combo } from './combo.js';
import { CamRig } from './camera.js';
import { Entities } from './entities.js';
import { Missions } from './missions.js';
import { Playground } from './playground.js';
import { HUD } from './hud.js';
import { UINav } from './uinav.js';
import { CityMap } from './map.js';
import { Goals, GOALS } from './goals.js';
import { Replay } from './replay.js';
import { Gaps } from './gaps.js';
import { Sessions } from './sessions.js';
import { CityLife } from './life.js';
import { Districts } from './districts.js';
import { School } from './school.js';
import { Lightworks } from './lightworks.js';
import { Grimlamp } from './boss.js';
import { Docks } from './docks.js';
import { HalfPipe } from './halfpipe.js';
import { TrickBook } from './trickbook.js';
import { Runs } from './runs.js';
import { Deliveries } from './deliveries.js';
import { Crown } from './crown.js';
import { Locals } from './locals.js';
import { Post } from './post.js';
import { makeSky, TimeOfDay } from './sky.js';
import { leanLook } from './look.js';
import { Opening } from './opening.js';
import { FirstDay } from './firstday.js';
import { Dev, DEV_SUFFIX } from './dev.js';
import { Townsfolk } from './townsfolk.js';
import { Dressing } from './dressing.js';
import { Loose } from './loose.js';
import { SkyLife } from './skylife.js';
import { Soundscape } from './soundscape.js';
import { Routines } from './routines.js';
import { Mall } from './mall.js';
import { Wardrobe, ShopCard } from './wardrobe.js';
import { Arcade } from './arcade.js';
import { Rep, RANKS } from './rep.js';
import { Film } from './film.js';
import { Shift } from './shift.js';
import { Pets } from './pets.js';
import { Chatter } from './chatter.js';
import { Reservoir } from './reservoir.js';
import { Photos } from './photos.js';
import { Tags } from './tags.js';
import { Diy } from './diy.js';
import { Places } from './places.js';
import { Cine } from './cine.js';
import { Voice } from './voice.js';
import { Gilt } from './gilt.js';
import { Ambient } from './ambient.js';
import { Lore } from './lore.js';
import { Spots } from './spots.js';
import { Letters } from './letters.js';
import { Traffic } from './traffic.js';
import { Skate } from './skate.js';
import { Hoops } from './hoops.js';
import { Scenery } from './scenery.js';
import { Scenes, FORM_INFO } from './scenes.js';
import { Entrances } from './entrances.js';
import { Gilding } from './gilding.js';
import { Act3 } from './act3.js';
import { Works } from './works.js';
import { NeonBench } from './neon.js';
import { setGlyphDevice, setPadFaces, setPadSticks, glyphDevice, setFeel } from './glyphs.js';
import { PAD_LAYOUTS } from './input.js';
import { setAniso } from './textures.js';
import { rimUniform } from './materials.js';
import { isTouch, clamp, wrapAngle } from './util.js';

const SAVE_KEY = 'rebound-concrete-kingdom-v1';
const $ = (s) => document.querySelector(s);

function readSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (_) { return null; } }
function writeSave(o, key = SAVE_KEY) { try { localStorage.setItem(key, JSON.stringify(o)); return true; } catch (_) { return false; } }
function readSettings() { try { return JSON.parse(localStorage.getItem(SAVE_KEY + '-settings')) || {}; } catch (_) { return {}; } }
function writeSettings(o) { try { localStorage.setItem(SAVE_KEY + '-settings', JSON.stringify(o)); } catch (_) { /* storage unavailable */ } }

class Game {
  constructor() {
    this.touch = isTouch();
    this.settings = Object.assign({ music: 0.5, sfx: 0.8, quality: this.touch ? 'medium' : 'high', invertY: false, sens: 1, padLayout: 'skater', display: 'auto', hud: 1, rumble: 0.8, dead: 0.16, accel: true, school: true, speed: 1, shake: 1, sprintToggle: false, ctrls: true, travelAll: false }, readSettings());
    // the skater controls became the default: move everyone onto them once (they can switch back in Settings)
    if (!this.settings.ctl) { this.settings.ctl = 2; this.settings.padLayout = 'skater'; }
    this.state = 'boot';
    if (this.settings.quality === 'low') leanLook();
    this.initRenderer();
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 600);
    this.world = new CollisionWorld();
    this.input = new Input(this.renderer.domElement);
    this.audio = new Audio();
    this.audio.setVolumes(this.settings.music, this.settings.sfx);
    this.hud = new HUD();
    this.combo = new Combo();
    this.low = this.settings.quality === 'low';
    this.setupAtmosphere();
    const w = buildWorld(this.scene, this.world, { low: this.low });
    this.worldMats = w.mats; this.worldLights = w.lights;
    this.fx = new FX(this.scene, this.low);
    // every screen-shake also thumps the controller
    this.kip = new Kip(); this.scene.add(this.kip.root);
    this.moxie = new Moxie(this.scene, this.world, this.fx, this.audio);
    this.player = new Player(this);
    this.camRig = new CamRig(this.camera, this.world);
    this.entities = new Entities(this); this.entities.build();
    this.missions = new Missions(this);
    this.playground = new Playground(this);
    this.goals = new Goals(this);
    this.gaps = new Gaps(this);
    this.sessions = new Sessions(this); this.sessions.build();
    this.life = new CityLife(this); this.life.build();
    this.districts = new Districts(this);
    this.school = new School(this);
    this.lux = new Lightworks(this); this.lux.build();
    this.boss = new Grimlamp(this); this.boss.build();
    this.docks = new Docks(this); this.docks.build();
    this.halfpipe = new HalfPipe(this); this.halfpipe.build();
    this.tricks = new TrickBook(this);
    this.runs = new Runs(this);
    this.skate = new Skate(this); this.skate.build();
    this.hoops = new Hoops(this); this.hoops.build();
    this.crown = new Crown(this); this.crown.build();
    this.locals = new Locals(this); this.locals.build();
    this.deliveries = new Deliveries(this); this.deliveries.build();
    this.tod = new TimeOfDay(this, { hemi: this.hemi, sun: this.sun, fill: this.fill, mall: this.mallLight }, this.worldLights);
    this.voice = new Voice(this); this.cine = new Cine(this);
    this.opening = new Opening(this);
    this.firstday = new FirstDay(this);
    this.dev = new Dev(this); this.saveKeyBase = SAVE_KEY; // Settings > Developer (js/dev.js)
    this.gilt = new Gilt(this);
    this.ambient = new Ambient(this);
    this.townsfolk = new Townsfolk(this); this.pets = new Pets(this); this.dressing = new Dressing(this); this.loose = new Loose(this); this.skylife = new SkyLife(this); this.sounds = new Soundscape(this); this.routines = new Routines(this); this.wardrobe = new Wardrobe(this); this.shopCard = new ShopCard(this); this.arcade = new Arcade(this); this.mall = new Mall(this); this.rep = new Rep(this); this.film = new Film(this); this.chatter = new Chatter(this);
    this.reservoir = new Reservoir(this);
    this.photos = new Photos(this);
    this.tags = new Tags(this);
    this.diy = new Diy(this);
    this.places = new Places(this);
    this.lore = new Lore(this);
    this.spots = new Spots(this);
    this.letters = new Letters(this);
    this.traffic = new Traffic(this);
    this.neon = new NeonBench(this); this.neon.build();
    addPoleColliders(this.world); // last: every pole built above, standing free, gets a solid (js/poles.js)
    this.scenery = new Scenery(this); // far land, the sea, plants, what's in the air
    this.scenes = new Scenes(this); this.entrances = new Entrances(this); this.gilding = new Gilding(this); this.act3 = new Act3(this); this.works = new Works(this, w.works); this.shift = new Shift(this, this.works.ref); // Act 3: js/act3.js runs the show
    this.replay = new Replay(this);
    this.map = new CityMap(this);
    this.moxie.onHit = (sp, col, n) => this.entities.sphereHit(sp, col, n);
    this.fx.onShake = (a) => this.input.rumble(Math.min(1, a * 0.7), Math.min(1, a * 1.2), 140 + a * 260);
    this.boltCount = 0; this.tapeCount = 0; this.hoodie = 0; this.playTime = 0; this.deck = 'wheels';
    this.prompts = []; this.wantsInteract = false; this.celebrateT = 0; this.talking = false;
    this.dlg = null;
    this.combo.onBank = (s, names, m) => {
      this.hud.banked(s, names, true); if (s >= 2500) this.entities.cheer(this.player.pos); this.audio.bank(s); this.missions.onBank(s); this.shift.onBank(s); this.sessions?.onBank(s); this.runs?.onBank(s); this.crown?.onBank(s); this.school?.onBank(s); this.townsfolk?.onBank(s); this.diy?.onBank(s); this.firstday?.onBank(s); this.gilding?.onBank(s); this.act3?.onBank(s); this.replay?.banked(s);
      this.goals.onBank(s);
      if (s >= 500) this.input.rumble(Math.min(0.6, s / 6000), Math.min(0.5, s / 9000), 200);
      if (s >= 2000) this.moxie.setMood('wow', 1);
      if (s > (this.bestCombo || 0)) { this.bestCombo = s; if (s > 3000 && !this.opening?.hush && this.missions.s.intro >= 1) this.hud.toast(`New best combo: ${s.toLocaleString()}!`, 'good'); }
    };
    this.combo.onFail = (s) => { this.hud.banked(s, [], false); this.firstday?.onFail(s); };
    this.nav = new UINav(this);
    this.applySettings();
    this.bindUI();
    this.onDevice(this.input.device);
    this.resetPlayer();
    this.toMenu();
    addEventListener('resize', () => this.resize()); this.resize();
    this.last = performance.now(); this.acc = 0; this.frames = []; this.autoQ = true;
    this.renderer.setAnimationLoop(() => this.frame());
    $('#loading').classList.add('done');
  }

  initRenderer() {
    const hi = this.settings.quality === 'high';
    this.renderer = new THREE.WebGLRenderer({ antialias: this.settings.quality !== 'low', powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(this.pixelRatio());
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping; this.renderer.toneMappingExposure = 1; // keeps colours clean: only highlights roll off
    this.renderer.shadowMap.enabled = this.settings.quality !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    setAniso(Math.min(8, this.renderer.capabilities.getMaxAnisotropy()));
    $('#game').appendChild(this.renderer.domElement);
    this.post = new Post(this.renderer, this.settings.quality);
  }
  // one frame to the screen, through the post pass (bloom, grade) where it's on
  draw() {
    // the speed effect: starts at a good roll, full at top speed; off with Camera shake (Settings), in menus and shots
    const P = this.player, live = this.state === 'play' && !this.dlg && !this.opening?.cine && !this.cine?.on, hs = live ? Math.hypot(P.vel.x, P.vel.z) : 0, m = Math.min(1, this.settings.shake ?? 1), po = this.post;
    const ease = (a, b) => a + (b - a) * 0.12;
    po.speed = ease(po.speed, clamp((hs - 8) / 12, 0, 1) * m); po.rush = ease(po.rush, clamp((hs - 13.5) / 8, 0, 1) * m);
    if (po.speed < 0.004) po.speed = 0; if (po.rush < 0.004) po.rush = 0;
    this.post.render(this.scene, this.camera); if (this.photos?.pending) this.photos.capture(); }
  sizeRenderer() {
    const pr = this.pixelRatio();
    this.renderer.setPixelRatio(pr); this.renderer.setSize(innerWidth, innerHeight);
    this.post?.setSize(innerWidth * pr, innerHeight * pr);
  }

  setupAtmosphere() {
    const s = this.scene;
    const horizon = new THREE.Color(0xf6a77a), fogC = new THREE.Color(0xc89ab4);
    s.fog = new THREE.Fog(fogC, 85, 300);
    s.background = fogC;
    // sky dome: dusk or night (js/sky.js blends them)
    const sky = makeSky(this.settings.quality === 'high');
    s.add(sky); this.sky = sky;
    const hemi = new THREE.HemisphereLight(0xffe2cc, 0x40509a, 0.95); s.add(hemi); this.hemi = hemi;
    const sun = new THREE.DirectionalLight(0xffcf9e, 3.0);
    sun.position.set(-60, 50, -50); sun.castShadow = this.settings.quality !== 'low';
    const sz = this.settings.quality === 'high' ? 2048 : 1024;
    sun.shadow.mapSize.set(sz, sz);
    const c = sun.shadow.camera; c.left = -45; c.right = 45; c.top = 45; c.bottom = -45; c.near = 1; c.far = 200;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    s.add(sun); s.add(sun.target); this.sun = sun; this.sunOff = new THREE.Vector3(-60, 50, -50);
    const fill = new THREE.DirectionalLight(0x7aa4ff, 0.55); fill.position.set(50, 30, 60); s.add(fill); this.fill = fill;
    rimUniform.value.set(0xffc89a);
    // mall interior + basement glow
    const mallLight = new THREE.PointLight(0x9af0ff, 40, 40, 1.6); mallLight.position.set(-80, 9, 0); s.add(mallLight); this.mallLight = mallLight;
    const baseLight = new THREE.PointLight(0x3ff2d6, 25, 18, 1.6); baseLight.position.set(-80, -3, 3); s.add(baseLight);
  }

  // Cap the number of rendered pixels: TVs and 4K screens would otherwise render
  // 8M+ pixels a frame. High ≈ 1440p, medium ≈ 1080p, low ≈ 720p worth of pixels.
  pixelRatio() {
    const q = this.settings.quality;
    const maxPx = q === 'high' ? 2560 * 1440 : q === 'medium' ? 1920 * 1080 : 1280 * 720;
    const want = Math.min(devicePixelRatio || 1, q === 'high' ? 2 : q === 'medium' ? 1.5 : 1);
    const fit = Math.sqrt(maxPx / Math.max(1, innerWidth * innerHeight));
    return Math.max(0.5, Math.min(want, fit) * (this._perfScale || 1));
  }
  resize() {
    this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
    this.sizeRenderer();
    if (this.settings) this.applyDisplay();
  }
  // TV mode: overscan-safe margins and a HUD sized for a couch 3 m away.
  applyDisplay() {
    const s = this.settings;
    // Auto: TV layout for a controller on a big screen (1080p and up); laptops keep the desk layout.
    const tv = s.display === 'tv' || (s.display === 'auto' && this.input.device === 'pad' && innerHeight >= 1000);
    document.body.classList.toggle('tv', tv);
    const touch = this.input.device === 'touch';
    // Portrait (phones held upright): its own layout, a controls deck under the view.
    const portrait = innerHeight > innerWidth * 1.1;
    document.body.classList.toggle('portrait', portrait);
    this.camRig.portrait = portrait;
    // with touch controls on screen, centre the picture in the area above the deck
    if (portrait && touch) this.camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.13, innerWidth, innerHeight);
    else if (this.camera.view) this.camera.clearViewOffset();
    const base = tv ? Math.max(1.3, innerHeight / 800)
      : touch ? (portrait ? Math.max(0.8, Math.min(1.1, innerWidth / 410)) : Math.max(0.78, Math.min(1, innerHeight / 470)))
        : Math.max(0.9, Math.min(1.4, innerHeight / 900));
    document.documentElement.style.setProperty('--uiz', (base * (s.hud || 1)).toFixed(3));
  }
  onDevice(d) {
    setGlyphDevice(d);
    document.body.classList.remove('dev-pad', 'dev-touch');
    document.body.classList.add('dev-' + d);
    this.hud.refreshDevice();
    this.applyDisplay();
    if (d === 'pad') this.nav.refresh(); else this.nav.set(null);
    this.updateTouchUI(); this.updateGate();
  }
  // ---------------------------------------------------------------- input gate
  // Controller or touch only. A desktop with no controller gets a "grab a
  // controller" screen; keyboard/mouse attempts get a clear message.
  // Browsers hide a controller after a page reload until a button is pressed: remember it was in use
  // so the gate can say "press any button" instead of asking for a controller the player is holding.
  rememberPad() { try { if (this.input.device === 'pad') sessionStorage.setItem('rb-pad', '1'); } catch (_) { /* private mode */ } }
  updateGate() {
    const need = !this.input.padConnected && this.input.device !== 'touch';
    document.body.classList.toggle('gated', need);
    let had = false; try { had = sessionStorage.getItem('rb-pad') === '1'; } catch (_) { /* ignore */ }
    if (this._gateHad !== had) {
      this._gateHad = had;
      $('#gate h1').textContent = had ? 'Press any button' : 'Grab a controller';
      $('#gateStatus').textContent = had ? 'Press any button on your controller to carry on. Browsers keep a controller hidden after the page reloads until you press something.'
        : 'Connect an Xbox controller (USB or Bluetooth), then press any button.';
    }
    $('#gateTouch').style.display = this.input.touchCapable ? '' : 'none';
    if (need && this.state === 'play' && !this.playground.building) this.pause(true, 'Controller disconnected');
  }
  updateTouchUI() {
    const on = this.input.device === 'touch' && (this.state === 'play');
    $('#touch').classList.toggle('on', on);
    document.body.classList.toggle('touching', on);
  }
  kbmNag(kind) {
    // desktop: the one click browsers demand before playing sound is welcome, not a mistake
    if (kind === 'mouse' && this.settings.music + this.settings.sfx > 0) {
      const a = this.audio.ctx;
      if (!a || a.state !== 'running') { this._soundClickT = performance.now(); return; }
      if (performance.now() - (this._soundClickT || 0) < 1200) return;
    }
    const el = $('#kbmNag');
    $('#kbmText').textContent = kind === 'mouse'
      ? 'Clicking does nothing in Kip & Moxie. Pick up a controller (or tap, on a touch screen).'
      : 'Put the keyboard down — Kip & Moxie is made for a controller or a touch screen.';
    el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); document.body.classList.add('kbm-nag');
    clearTimeout(this._nagT); this._nagT = setTimeout(() => { el.classList.remove('go'); document.body.classList.remove('kbm-nag'); }, 4200);
  }
  // Build mode on touch: MANUAL / PUSH become rotate buttons, labels follow.
  setBuildTouch(on) {
    document.body.classList.toggle('building', on);
    const m = $('#touch .tb.m'), s = $('#touch .tb.s');
    m.dataset.act = on ? 'rotL' : 'manual'; s.dataset.act = on ? 'rotR' : 'sprint';
    const L = on ? { a: 'PLACE', x: 'NEXT', y: 'DONE', b: 'REMOVE', m: '⟲ ROT', s: 'ROT ⟳' } : { a: 'JUMP', x: 'TRICK', y: 'GRAB', b: 'GRIND', m: 'MANUAL', s: 'PUSH' };
    for (const k in L) $('#touch .tb.' + k).textContent = L[k];
  }
  rumble(weak, strong, ms) { this.input.rumble(weak, strong, ms); }

  resetPlayer() {
    const p = this.player;
    p.pos.set(0, 0, 14); p.vel.set(0, 0, 0); p.yaw = Math.PI; p.state = 'air';
    p.checkpoint.set(0, 0, 14); p.checkYaw = Math.PI;
    this.moxie.pos.set(2, 1, 12);
    this.camRig.snap(p); this.camRig.yaw = Math.PI;
  }

  // ---------------------------------------------------------------- game services
  prompt(cond, label, fn) { if (cond && !this.opening?.hush) this.prompts.push({ label, fn }); } // the opening has the floor
  dialog(lines, onDone, lastLabel, opts = {}) {
    this.dlg = { lines, i: 0, onDone, lastLabel, ...opts };
    this.talking = true; this.player.locked = true;
    // a talk with somebody standing here: a two-shot of Kip and them, and Kip turns to face them (js/camera.js talk)
    if (!opts.timed && !opts.cine) {
      const who = lines.find((l) => l[0] && l[0] !== 'Kip' && l[0] !== 'Moxie' && l[0] !== '~')?.[0], at = who && this.speakerAt(who);
      if (at) { this.dlg.with = who; const P = this.player; this.camRig.talk = at.clone(); { const n = this._spoke; if (n._tall === undefined && n.g) { const b = new THREE.Box3().setFromObject(n.g); n._tall = b.isEmpty() ? 1.6 : clamp(b.max.y - n.g.position.y, 0.9, 2.3); } this.camRig.talkH = n._tall; } if (P.speedH < 1.5) P.yaw = Math.atan2(at.x - P.pos.x, at.z - P.pos.z); }
    }
    this.showLine();
  }
  // where a named speaker stands, if they're close to Kip (the story NPCs and the locals)
  speakerAt(name) {
    const P = this.player, first = name.split(' ')[0];
    for (const n of [...(this.entities?.npcs || []), ...(this.locals?.list || [])]) {
      if (!n?.p || !(n.name === name || n.name.split(' ')[0] === first)) continue;
      if (Math.hypot(n.p.x - P.pos.x, n.p.z - P.pos.z) < 7 && Math.abs(n.p.y - P.pos.y) < 2.5) { this._spoke = n; return n.p; }
    }
    return null;
  }
  showLine() {
    const d = this.dlg; const [who, text, meta] = d.lines[d.i];
    const last = d.i === d.lines.length - 1;
    if (this.camRig.talk) this.camRig.cover = d.i === 0 || d.i % 4 === 3 ? 0 : who === 'Kip' ? 1 : who === d.with ? 2 : 0; // the pair first, then whoever's speaking
    // timed scenes (js/cine.js): an empty line is an action beat with no caption
    if (d.timed && !text) this.hud.dialogue(null);
    else this.hud.dialogue(who, text, last && d.lastLabel ? d.lastLabel : last ? 'Done' : 'Continue', d.skipLabel);
    document.body.classList.toggle('dlg-skip', !!d.skip);
    // a recorded line plays instead of the babble (js/voice.js; the files are listed in VOICE.md)
    d.t0 = performance.now();
    const vd = this.voice.play(meta?.v);
    if (d.timed) { d.t = 0; d.dur = this.cine.lineTime(d.lines[d.i], vd); }
    if (vd || !text) return;
    // Moxie doesn't talk: its lines in cutscenes are sounds
    if (meta?.sfx) { this.moxie.setMood?.({ chirp: 'wow', ask: 'wow', boing: 'wow', sad: 'effort', grr: 'effort' }[meta.sfx] || 'happy', 1.4); const A = this.audio; ({ chirp: () => A.chirp?.(1.2), sad: () => { A.chirp?.(0.75); A.tone?.(500, 300, 0.4, 'sine', 0.05, 0.18); }, ask: () => { A.chirp?.(1); A.tone?.(800, 1300, 0.15, 'sine', 0.07, 0.17); }, grr: () => A.tone?.(90, 70, 0.9, 'sawtooth', 0.06), boing: () => A.bounce?.('rubber', 9) })[meta.sfx]?.(); return; }
    if (who === '~') { this.audio.tone?.(330, 330, 0.5, 'sine', 0.04); return; } // the narrator doesn't babble
    const pitch = { Moe: 0.6, Coo: 1.7, Moxie: 2.4, Kip: 1.2, Dot: 2.0, Flicker: 2.2, Vex: 0.9, Penny: 1.6, Gully: 1.8, Marquee: 1.1, Nana: 0.75, Puddle: 0.8, Glint: 2.1, Shelly: 1.9, Pinch: 1.3, Chip: 1.0, Bramble: 1.0, Fig: 1.5 }[who.split(' ')[0].replace(/[^A-Za-z]/g, '')] || 1.4;
    this.audio.babble(text.length, Math.min(12, Math.ceil(text.length / 10)), pitch);
  }
  advanceDialog() {
    const d = this.dlg; if (!d) return;
    d.i++;
    if (d.i >= d.lines.length) {
      this.endDialog();
      return;
    }
    this.showLine();
  }
  // close the open dialogue now (its last line, or a skip) and run what comes after it
  endDialog() {
    const d = this.dlg; if (!d) return;
    this.dlg = null; this.talking = false; this.player.locked = false; this.hud.dialogue(null); this.voice.stop();
    if (this.camRig.talk) this.camRig.endTalk(this.player);
    document.body.classList.remove('dlg-skip');
    this.input.consume('jump'); this.input.consume('grab'); this.input.consume('pause');
    d.onDone?.();
  }
  addBolts(n, p) { this.boltCount += n; this.fx.burst(p.clone().add(new THREE.Vector3(0, 1, 0)), 0xffd23f, 6, 4); this.audio.collect(this.boltCount); }
  collectBolt(p) { this.input.rumble(0.12, 0, 40); this.boltCount++; this.fx.burst(p, 0xffd23f, 8, 3); this.audio.collect(this.boltCount); this.combo.flow('Bolt', 30, 1); }
  collectTape(t) {
    this.tapeCount = this.entities.counts().tapes;
    this.fx.burst(t.p, [0xff4fa3, 0xfff3c4, 0x3ff2d6], 30, 5); this.audio.bigCollect(); this.celebrate();
    const hoodieIdx = Math.min(5, this.tapeCount);
    const newHoodie = hoodieIdx + 1 > (this.unlockedHoodies || 1);
    this.hud.toast(newHoodie ? `Secret tape: "${t.name}" — new hoodie color unlocked!` : `Secret tape: "${t.name}" (${this.tapeCount}/${this.entities.tapes.length})`, 'good');
    this.unlockedHoodies = Math.max(this.unlockedHoodies || 1, hoodieIdx + 1);
    this.save();
  }
  recoverPiece(piece, name) {
    this.playground.give(piece);
    this.celebrate(); this.audio.bigCollect(); this.fx.burst(this.player.pos.clone().add(new THREE.Vector3(0, 1, 0)), [0x3ff2d6, 0xffd23f], 40, 6);
    this.scenes.sticky(name, () => { this.missions.s.galleria = 'done'; this.player.unlocked.sticky = true; this.hud.forms(this.player.mode, this.player.unlocked); this.hud.toast('Recovered! Build it at The Playground (south-west lot)'); this.unlock('sticky'); });
  }
  unlock(form) {
    this.player.unlocked[form] = true; this.celebrate(); this.audio.bigCollect();
    this.cine.title(FORM_INFO[form][0], FORM_INFO[form][1], 'form'); // the name, and the button
    this.hud.forms(this.player.mode, this.player.unlocked);
    this.save();
  }
  celebrate() { this.celebrateT = 1.6; this.moxie.setMood('wow', 1.5); }
  // the title theme carries the opening (the intro, the Opening Line and the title card), then the city (or the district you're in) takes over
  districtTrack() {
    const o = this.opening; if (o && (o.cine || o.line || o.callT > 0 || this.missions.s.intro < 1)) return 'menu';
    const d = this.districts?.current.id;
    if (d === 'works') return this.works?.clanky.live ? 'boss' : this.shift?.open ? 'yard' : 'works'; if (this.gilding?.here) return 'gilded'; if (this.act3?.s.step === 'reveal') return 'reveal';
    if (d === 'pier') return 'pier'; if (d === 'canyon') return 'desert'; if (d === 'hill') return 'park'; if (d === 'yard') return 'yard'; if (d === 'flats') return 'yard';
    return this.playground.inLot(this.player.pos) ? 'park' : this.tod?.mode === 'night' ? 'night' : 'city';
  }

  // ---------------------------------------------------------------- save
  save() {
    if (this.state === 'menu') return;
    const p = this.player;
    const ok = writeSave({
      v: 1, cp: [p.checkpoint.x, p.checkpoint.y, p.checkpoint.z, p.checkYaw], unlocked: p.unlocked,
      missions: this.missions.s, ents: this.entities.saveState, pg: this.playground.serialize(), goals: this.goals.serialize(), gaps: this.gaps.serialize(), sessions: this.sessions.serialize(), school: this.school.serialize(), lux: this.lux.serialize(), boss: this.boss.serialize(), neon: this.neon.serialize(), tricks: this.tricks.serialize(), runs: this.runs.serialize(), skate: this.skate.serialize(), hoops: this.hoops.serialize(), crown: this.crown.serialize(), gilding: this.gilding.serialize(), act3: this.act3.serialize(), locals: this.locals.serialize(), lore: this.lore.serialize(), spots: this.spots.serialize(), letters: this.letters.serialize(), firstday: this.firstday.serialize(), reservoir: this.reservoir.serialize(), photos: this.photos.serialize(), tags: this.tags.serialize(), diy: this.diy.serialize(), places: this.places.serialize(), pets: this.pets.serialize(), mall: this.mall.serialize(), rep: this.rep.serialize(), film: this.film.serialize(), shift: this.shift.serialize(), wardrobe: this.wardrobe.serialize(), arcade: this.arcade.serialize(), deliveries: this.deliveries.serialize(), districts: this.districts.serialize(),
      bolts: this.boltCount, total: this.combo.total, best: this.bestCombo || 0, hoodie: this.hoodie, hoodies: this.unlockedHoodies || 1, deck: this.deck, sky: this.tod.mode, time: this.playTime,
    }, this.dev?.on ? SAVE_KEY + DEV_SUFFIX : SAVE_KEY); // dev mode saves to its own slot: the real save is never touched
    const el = $('#saveIcon'); if (ok && el) { el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
  }
  load(s) {
    const p = this.player;
    if (s.cp) { p.checkpoint.set(s.cp[0], s.cp[1], s.cp[2]); p.checkYaw = s.cp[3]; }
    Object.assign(p.unlocked, s.unlocked || {});
    this.missions.load(s.missions);
    if (s.missions && s.missions.galleria === 'done') p.unlocked.sticky = true;
    this.entities.applySave(s.ents);
    this.playground.load(s.pg); this.goals.load(s.goals); this.gaps.load(s.gaps); this.sessions.load(s.sessions); this.districts.load(s.districts); this.school.load(s.school, s.missions && s.missions.moe !== 'unseen'); this.lux.load(s.lux); this.boss.load(s.boss); this.neon.load(s.neon); this.tricks.load(s.tricks); this.runs.load(s.runs); this.skate.load(s.skate); this.hoops.load(s.hoops); this.crown.load(s.crown); this.gilding.load(s.gilding); this.act3.load(s.act3); this.tod.dawn = this.act3.s.step === 'done'; this.locals.load(s.locals); this.lore.load(s.lore); this.spots.load(s.spots); this.letters.load(s.letters); this.firstday.load(s.firstday, s.missions && (s.missions.moe !== 'unseen' || s.missions.intro >= 1)); this.deliveries.load(s.deliveries); this.reservoir.load(s.reservoir); this.photos.load(s.photos); this.tags.load(s.tags); this.diy.load(s.diy); this.places.load(s.places); this.pets.load(s.pets); this.mall.load(s.mall); this.wardrobe.load(s.wardrobe); this.arcade.load(s.arcade); this.shift.load(s.shift); this.film.load(s.film); this.rep.load(s.rep); /* last: it's worked out from the rest */
    this.boltCount = s.bolts || 0; this.combo.total = s.total || 0; this.bestCombo = s.best || 0;
    this.unlockedHoodies = s.hoodies || 1; this.hoodie = s.hoodie || 0; this.kip.setHoodie(HOODIES[this.hoodie]);
    this.playTime = s.time || 0;
    this.setDeck(s.deck || 'wheels');
    this.tod.set(s.sky || (this.boss.s.beaten ? 'night' : 'dusk'), true);
    p.pos.copy(p.checkpoint); p.yaw = p.checkYaw; this.moxie.pos.copy(p.pos).add(new THREE.Vector3(1.5, 1, 0));
    this.scenes.heal(); this.camRig.snap(p);
  }

  // ---------------------------------------------------------------- menus
  toMenu() {
    this.state = 'menu';
    $('#menu').classList.add('on'); $('#pause').classList.remove('on'); this.hud.show(false);
    this.updateTouchUI();
    $('#btnContinue').style.display = readSave() ? '' : 'none';
    this.audio.playTrack('menu');
    this.nav.refresh(readSave() ? '#btnContinue' : '#btnNew');
  }
  start(fresh) {
    this.audio.init();
    if (fresh) { try { localStorage.removeItem(SAVE_KEY); } catch (_) { /* ignore */ } this.rememberPad(); this.freshReload(); return; }
    const s = readSave();
    if (s) this.load(s);
    $('#menu').classList.remove('on'); this.hud.show(true);
    this.entities.boltMesh.visible = true;
    this.state = 'play';
    this.updateTouchUI();
    this.audio.playTrack(this.districtTrack());
    this.hud.hearts(this.player.hearts, this.player.maxHearts);
    this.hud.forms(this.player.mode, this.player.unlocked);
    this.camRig.snap(this.player);
    this.input.clearPresses(); this.nav.set(null);
  }
  // New Game reloads the page for a clean world. Some embedded viewers and in-app browsers ignore or block
  // a reload; the title screen never touches the world, so if the page is still here 4 s later, start in place.
  freshReload() {
    try { location.hash = 'new'; } catch (_) { /* sandboxed */ }
    try { (this._reload || (() => location.reload()))(); } catch (_) { /* blocked */ }
    setTimeout(() => { if (this.state === 'menu') { this._confirmNew = false; this.start(false); } }, 4000);
  }
  pause(on, why) {
    if (on && this.state === 'play') {
      this.state = 'pause'; $('#pause').classList.add('on'); this.audio.ui(); this.save(); this.voice.hold(true);
      $('#pause h2').textContent = why || 'Paused';
      this.nav.refresh('#pResume');
    } else if (!on && this.state === 'pause') {
      this.state = 'play'; $('#pause').classList.remove('on'); document.querySelectorAll('.sub').forEach((e) => e.classList.remove('on')); this.audio.uiBack(); this.voice.hold(false);
      this.input.clearPresses(); this.nav.set(null);
    }
    this.updateTouchUI();
  }
  applySettings() {
    const s = this.settings;
    this.audio.setVolumes(s.music, s.sfx);
    this.camRig.invertY = s.invertY; this.camRig.sens = s.sens;
    this.hud.ctrlsOn = s.ctrls !== false;
    setPadFaces(this.input.setLayout(s.padLayout)); setPadSticks(PAD_LAYOUTS[s.padLayout]?.swap); setFeel(this.input.feel);
    this.hud.refreshDevice();
    this.input.deadzone = s.dead; this.input.rumbleScale = s.rumble; this.input.lookAccel = s.accel;
    if (this.input.sprintToggle !== !!s.sprintToggle) { this.input.sprintToggle = !!s.sprintToggle; this.input._release('sprint', true); }
    this.applyDisplay();
    writeSettings(s);
  }
  bindUI() {
    const click = (id, fn) => $(id)?.addEventListener('click', () => { this.audio.init(); this.audio.ui(); fn(); });
    click('#btnContinue', () => this.start(false));
    click('#btnNew', () => { if (readSave() && !this._confirmNew) { this._confirmNew = true; $('#btnNew').textContent = 'Erase save & start over?'; return; } this.start(true); });
    click('#btnControls', () => this.panel('controls'));
    click('#btnSettings', () => this.panel('settings'));
    click('#pResume', () => this.pause(false));
    click('#pReplay', () => this.replay.start());
    click('#pControls', () => this.panel('controls'));
    click('#pSettings', () => this.panel('settings'));
    click('#pDev', () => this.panel('dev'));
    click('#setDev', () => this.dev.toggle());
    click('#devOff', () => this.dev.disable());
    click('#devUnlock', () => this.dev.unlockAll());
    click('#devSkip', () => this.dev.skipIntro());
    click('#devBolts', () => this.dev.addBolts());
    click('#devSky', () => this.dev.sky());
    click('#pStyle', () => this.panel('style'));
    click('#pMap', () => this.panel('map'));
    click('#pGoals', () => this.panel('goals'));
    click('#pTricks', () => this.panel('tricks'));
    click('#pRuns', () => this.panel('runs'));
    click('#pDeliver', () => this.panel('deliver'));
    click('#pRespawn', () => { this.pause(false); this.player.respawn(); });
    click('#pQuit', () => { this.save(); this.rememberPad(); location.hash = ''; location.reload(); });
    document.querySelectorAll('.close').forEach((b) => b.addEventListener('click', () => { const sub = b.closest('.sub'); sub.classList.remove('on'); this.audio.uiBack(); this.nav.refresh(this._panelFrom); }));
    $('#dialog').addEventListener('click', () => this.advanceDialog());
    $('#dSkip').addEventListener('click', (e) => { e.stopPropagation(); if (!this.cine.skip()) this.opening.skip(); });
    $('#prompt').addEventListener('click', () => { if (this.prompts[0]) { this.prompts[0].fn(); } });
    $('#helpClose')?.addEventListener('click', () => this.hud.showHelp(false));
    // settings
    const bindRange = (id, key) => { const el = $(id); el.value = this.settings[key]; el.addEventListener('input', () => { this.settings[key] = +el.value; this.applySettings(); }); };
    bindRange('#setMusic', 'music'); bindRange('#setSfx', 'sfx'); bindRange('#setSens', 'sens'); bindRange('#setHud', 'hud'); bindRange('#setDead', 'dead');
    bindRange('#setRumble', 'rumble'); $('#setRumble').addEventListener('change', () => this.input.rumble(0.4, 0.6, 220)); $('#setRumble').addEventListener('input', () => { this.input.rumble(0.3, 0.5, 160); });
    const acc = $('#setAccel'); acc.checked = this.settings.accel; acc.addEventListener('change', () => { this.settings.accel = acc.checked; this.applySettings(); });
    const lay = $('#setLayout'); lay.innerHTML = Object.entries(PAD_LAYOUTS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
    lay.value = this.settings.padLayout; lay.addEventListener('change', () => { this.settings.padLayout = lay.value; this.applySettings(); });
    const disp = $('#setDisplay'); disp.value = this.settings.display; disp.addEventListener('change', () => { this.settings.display = disp.value; this.applySettings(); });
    click('#btnFull', () => {
      try {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else document.documentElement.requestFullscreen?.().catch(() => this.hud.toast('Fullscreen was refused — use the browser\'s own fullscreen (F11)'));
      } catch (_) { this.hud.toast('Fullscreen is not available here'); }
    });
    const ta = $('#setTravelAll'); ta.checked = !!this.settings.travelAll; ta.addEventListener('change', () => { this.settings.travelAll = ta.checked; this.applySettings(); });
    $('#travelList').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) this.places.travel(b.dataset.go); });
    const sc = $('#setCtrls'); sc.checked = this.settings.ctrls !== false; sc.addEventListener('change', () => { this.settings.ctrls = sc.checked; this.applySettings(); });
    const sch = $('#setSchool'); sch.checked = this.settings.school !== false; sch.addEventListener('change', () => { this.settings.school = sch.checked; this.applySettings(); });
    const spd = $('#setSpeed'); spd.value = String(this.settings.speed); spd.addEventListener('change', () => { this.settings.speed = +spd.value; this.applySettings(); });
    bindRange('#setShake', 'shake');
    const st = $('#setSprintToggle'); st.checked = !!this.settings.sprintToggle; st.addEventListener('change', () => { this.settings.sprintToggle = st.checked; this.applySettings(); });
    const inv = $('#setInvert'); inv.checked = this.settings.invertY; inv.addEventListener('change', () => { this.settings.invertY = inv.checked; this.applySettings(); });
    const q = $('#setQuality'); q.value = this.settings.quality; q.addEventListener('change', () => { this.settings.quality = q.value; this.applySettings(); $('#qNote').textContent = 'Applies on next load.'; });
    this.input.bindTouch($('#touch'));
    this.input.onDevice((d) => this.onDevice(d));
    this.input.onKbm((k) => this.kbmNag(k));
    $('#gateTouch').addEventListener('click', () => this.input.setDevice('touch'));
    // phones: go fullscreen on the first touch of a session (Android; iOS ignores it).
    // Either orientation is fine: portrait has its own layout.
    addEventListener('touchend', () => {
      if (this._fsTried || !this.input.touchFirst) return; this._fsTried = true;
      try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch?.(() => {}); } catch (_) { /* unsupported */ }
    }, { passive: true });
    setInterval(() => { const a = this.audio.ctx; $('#soundHint').classList.toggle('on', this.state !== 'boot' && (!a || a.state !== 'running') && this.settings.music + this.settings.sfx > 0); }, 1000);
    this.input.onPad((on, gp) => {
      if (on && gp.mapping !== 'standard') setTimeout(() => this.hud.toast('This browser reports your controller in a non-standard layout: buttons may be mixed up. Chrome or Edge read Xbox controllers correctly.', 'bad'), 1200);
      if (on) { try { sessionStorage.removeItem('rb-pad'); } catch (_) { /* ignore */ } this.hud.toast(`Controller connected — ${/xbox|xinput|045e/i.test(gp.id) ? 'Xbox controller' : 'gamepad'} ready`, 'good'); this.input.rumble(0.3, 0.5, 200); }
      else {
        this.hud.toast('Controller disconnected', 'bad');
        if (this.state === 'play' && !this.playground.building) this.pause(true, 'Controller disconnected');
      }
      this.updatePadStatus(); this.updateGate();
    });
    this.input.onPress((a) => {
      this.audio.init();
      if (this.state === 'menu') return;
      if (this.dlg?.skip && a === 'pause') { setTimeout(() => { if (!this.cine.skip()) this.opening.skip(); }, 0); return; }
      if (this.dlg && (a === 'jump' || a === 'grab' || a === 'confirm')) { setTimeout(() => this.advanceDialog(), 0); return; }
      if (a === 'pause') {
        if (this.playground.building) return;
        if (this.state === 'play' && !this.dlg) this.pause(true);
        else if (this.state === 'pause' && !document.querySelector('.sub.on')) this.pause(false);
      }
      if (a === 'build' && this.state === 'play' && !this.dlg && !this.playground.building) {
        if (this.playground.inLot(this.player.pos)) { this.input.consume('build'); this.playground.enter(); }
        else this.hud.toast('Build mode works inside The Playground lot (south-west)');
      }
    });
    const wake = () => this.audio.init();
    addEventListener('pointerdown', wake); addEventListener('keydown', wake); addEventListener('touchstart', wake);
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.state === 'play') this.pause(true); });
  }
  panel(name) {
    this._panelFrom = document.activeElement && document.activeElement.id ? '#' + document.activeElement.id : null;
    document.querySelectorAll('.sub').forEach((e) => e.classList.remove('on'));
    $('#sub-' + name).classList.add('on');
    if (name === 'style') this.renderStyle();
    if (name === 'goals') { this.goals.render(); this.sessions.render(); this.gaps.render(); this.spots.render(); this.letters.render(); this.photos.render(); this.tags.render(); this.diy.render(); this.places.render(); }
    if (name === 'tricks') this.tricks.render();
    if (name === 'runs') this.runs.render();
    if (name === 'deliver') this.deliveries.render();
    if (name === 'map') { this.places.renderTravel(); requestAnimationFrame(() => this.map.open()); }
    if (name === 'controls') this.updatePadStatus();
    if (name === 'dev') this.dev.render();
    if (name === 'settings') this.dev.sync();
    this.nav.refresh();
    $('#sub-' + name).scrollTop = 0;
  }
  updatePadStatus() {
    const el = $('#padStatus'); if (!el) return;
    const odd = this.input.padConnected && this.input.padMapping !== 'standard';
    el.textContent = this.input.padConnected ? `Controller detected: ${this.input.padName.replace(/\(.*?\)/g, '').trim() || 'gamepad'}${odd ? ' — this browser reports a non-standard button layout, so buttons may be mixed up. Chrome or Edge read Xbox controllers correctly.' : ''}` : 'No controller detected — connect an Xbox controller (USB or Bluetooth) and press any button.';
  }
  // Moxie's board style: the hover deck unlocks with the first win over Fig at S.K.A.T.E.
  get hoverUnlocked() { return (this.skate?.s?.wins || 0) > 0; }
  setDeck(d) { this.deck = d === 'hover' && this.hoverUnlocked ? 'hover' : 'wheels'; this.moxie.deckStyle = this.deck; }
  wearKip() { this.hoodie = 7; this.kip.setHoodie(HOODIES[7]); this.save(); } // the ending
  // how much of the city he's done: the story counts for half
  completion() { return Math.floor(100 * this.rep.points / this.rep.max); }
  rank() { const n = RANKS[this.rep.rankOf(this.rep.points)].name; return n[0] + n.slice(1).toLowerCase(); }
  stats() { const c = this.entities.counts(), p = this.completion(); return `Rep: ${this.rank().toUpperCase()} · ${p}% of the city<br>Best combo ${(this.bestCombo || 0).toLocaleString()}<br>Coins ${c.bolts}/${c.boltsTotal} · Secret tapes ${c.tapes}/${c.tapesTotal} · City goals ${this.goals.count}/${GOALS.length}`; }
  renderStyle() {
    const n = this.unlockedHoodies || 1;
    const locked = (i) => (i === 7 ? this.act3.s.step !== 'done' : i === 6 ? !this.goals.whole : i >= n);
    $('#hoodies').innerHTML = HOODIES.map((h, i) => `<button class="sw ${i === this.hoodie ? 'on' : ''}" ${locked(i) ? 'disabled' : ''} style="--c:#${h.toString(16).padStart(6, '0')}" data-i="${i}" aria-label="Hoodie color ${i + 1}">${locked(i) ? (i === 6 ? '★' : i === 7 ? '♥' : '?') : ''}</button>`).join('');
    $('#hoodies').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.hoodie = +b.dataset.i; this.kip.setHoodie(HOODIES[this.hoodie]); this.renderStyle(); this.nav.refresh(`.sw[data-i="${this.hoodie}"]`); this.save(); }));
    const decks = [['wheels', 'Wheels', ''], ['hover', 'Hover', this.hoverUnlocked ? '' : 'Beat Fig at S.K.A.T.E.']];
    $('#decks').innerHTML = decks.map(([k, label, lock]) => `<button class="sw deck ${k === this.deck ? 'on' : ''}" ${lock ? 'disabled' : ''} data-d="${k}" aria-label="${label} board${lock ? ': ' + lock : ''}"><b>${label}</b>${lock ? `<small>${lock}</small>` : ''}</button>`).join('');
    $('#decks').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.setDeck(b.dataset.d); this.renderStyle(); this.nav.refresh(`.deck[data-d="${this.deck}"]`); this.save(); }));
    const skies = [['dusk', 'Dusk', ''], ['night', 'Night', this.tod.unlocked ? '' : 'Beat Grimlamp'], ['dawn', 'Morning', this.tod.dawn ? '' : 'Finish the story']];
    $('#skies').innerHTML = skies.map(([k, label, lock]) => `<button class="sw deck skysw ${k === this.tod.mode ? 'on' : ''}" ${lock ? 'disabled' : ''} data-s="${k}" aria-label="${label} sky${lock ? ': ' + lock : ''}"><b>${label}</b>${lock ? `<small>${lock}</small>` : ''}</button>`).join('');
    $('#skies').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.tod.set(b.dataset.s); this.renderStyle(); this.nav.refresh(`.skysw[data-s="${this.tod.mode}"]`); this.save(); }));
    this.wardrobe.render(); this.rep.render(); const cr = this.crown.s, co = $('#crownOpt');
    co.innerHTML = cr.wins ? `<p class="note">Concrete Crown</p><div id="crowns">${[[true, 'Wear it'], [false, 'Off']].map(([v, l]) => `<button class="sw deck crownsw ${(cr.wear !== false) === v ? 'on' : ''}" data-w="${v ? 1 : 0}" aria-label="Crown: ${l}"><b>${l}</b></button>`).join('')}</div>` : '';
    co.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { cr.wear = b.dataset.w === '1'; if (cr.wear) this.wardrobe.wear('hat', null); this.kip.setCrown(cr.wear); this.renderStyle(); this.nav.refresh(`.crownsw[data-w="${b.dataset.w}"]`); this.save(); }));
    const c = this.entities.counts();
    $('#records').innerHTML = `<div><b>${this.rank()} · ${this.completion()}%</b>Rep and city done</div><div><b>${(this.bestCombo || 0).toLocaleString()}</b>Best combo</div><div><b>${(this.missions.s.challengeBest || 0).toLocaleString()}</b>Canal Session best</div><div><b>${this.sessions.cleared}/${this.sessions.list.length}</b>Rivals beaten</div><div><b>${this.skate.s.wins}–${this.skate.s.losses}</b>S.K.A.T.E. with Fig</div><div><b>${cr.wins ? `${cr.wins}× champ` : cr.bestPlace ? `best ${cr.bestPlace}${['', 'st', 'nd', 'rd'][cr.bestPlace] || 'th'}` : '—'}</b>Concrete Crown</div><div><b>${this.deliveries.golds}/${this.deliveries.total}</b>Gold deliveries</div>${this.shift.open ? `<div><b>${this.shift.s.best ? this.shift.s.best.toFixed(0) + ' s' : '—'}</b>Night Shift, singing</div>` : ''}<div><b>${this.locals.met}/${this.locals.total}</b>Locals met</div><div><b>${this.lore.found}/${this.lore.total}</b>City Stories</div><div><b>${this.spots.found}/${this.spots.total}</b>Hidden spots</div><div><b>${this.letters.found}/${this.letters.total}</b>C-O-M-B-O sets</div><div><b>${this.photos.count}/${this.photos.total}</b>Photo shoots</div><div><b>${this.tags.count}/${this.tags.total}</b>Tags</div><div><b>${this.diy.poured}/${this.diy.total}</b>DIY pours</div><div><b>${this.places.found}/${this.places.total}</b>Places found</div><div><b>${this.pets.found}/${this.pets.total}</b>Dogs and cats befriended</div><div><b>${this.mall.count}/${this.mall.total}</b>Galleria shops open</div><div><b>${this.arcade.s.best.toLocaleString()}</b>Boing Hotel best</div><div><b>${this.combo.total.toLocaleString()}</b>Total score</div><div><b>${c.bolts}/${c.boltsTotal}</b>Bolts found</div><div><b>${c.tapes}/${c.tapesTotal}</b>Secret tapes</div><div><b>${Math.floor(this.playTime / 60)}m</b>Time played</div>`;
  }

  // ---------------------------------------------------------------- loop
  frame() {
    const now = performance.now();
    let dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    this.input.update(dt);
    this.audio.tick();
    this.sky.material.uniforms.t.value += dt; this.sky.position.copy(this.camera.position); // the dome travels with you (districts sit far apart)
    this.tod?.update(dt); this.scenery?.update(dt);
    if (this.state === 'menu') {
      if (this.audio.ctx && this.audio.track !== 'menu') this.audio.playTrack('menu');
      // attract mode: slow orbit over the plaza
      // the title shot: Kip and Moxie on the fountain rim against the sunset, big on the right of the frame (the menu
      // has the left), the camera drifting round them. Upright phones: centred, further back.
      const t = now * 0.00016, kx = 4.0, kz = 8.0, th = 0.2 + Math.sin(t) * 0.26, tall = this.camRig.portrait, R = (tall ? 7.4 : 4.4) + Math.sin(t * 0.7) * 0.35, sx = Math.sin(th), sz = Math.cos(th), side = tall ? 0 : Math.min(2.1, 1.15 * this.camera.aspect);
      this.camera.position.set(kx + sx * R, 1.7 + Math.sin(t * 1.3) * 0.2, kz + sz * R);
      this.camera.lookAt(kx - sz * side - (tall ? sz * 0.55 : 0), tall ? 2.55 : 1.85, kz + sx * side + (tall ? sx * 0.55 : 0));
      if (this.camera.fov !== 50 && !tall) { this.camera.fov = 50; this.camera.updateProjectionMatrix(); }
      this.kip.play('idle'); this.kip.update(dt, new THREE.Vector3()); this.kip.setDetail(3);
      this.kip.root.position.set(kx, 0.7, kz); this.kip.root.rotation.set(0, th - 0.35, 0); this.followSun(this.kip.root.position);
      this.fill.position.set(sx * 20 - sz * 14, 16, sz * 20 + sx * 14); this.fill.color.set(0xffd9b8); this.fill.intensity = 2.1; // a front light for the portrait: the sunset is behind them
      this.moxie.state = 'rest'; this.moxie.pos.set(kx - 1.25, 0.42 + 0.7 + Math.abs(Math.sin(now * 0.004)) * 0.6, kz + 0.85); this.moxie.vel.set(0, 0, 0);
      this.moxie.group.position.copy(this.moxie.pos);
      this.moxie.update(0, null, this.camera); this.moxie.group.position.copy(this.moxie.pos);
      this.entities.update(dt * 0.5); this.entities.boltMesh.visible = false; // no coin floats across the heroes
      this.fx.update(dt, (p) => this.world.baseGround(p.x, p.z));
      this.prompts.length = 0;
      this.draw();
      return;
    }
    if (this.state === 'replay') { this.replay.update(dt); this.draw(); return; }
    if (this.state === 'pause') {
      if ($('#sub-map').classList.contains('on')) this.map.update(dt);
      this.draw(); return;
    }
    if (this.state === 'play' && document.body.classList.contains('gated')) { this.draw(); return; }
    this.playTime += dt;
    // fixed-ish substeps keep collisions honest on slow devices
    // Assist: game speed slows the world (and every timer in it) for players who need more time
    const gdt = dt * (this.settings.speed || 1);
    const steps = Math.ceil(gdt / (1 / 70));
    const h = gdt / steps;
    for (let i = 0; i < steps; i++) this.step(h, i === steps - 1);
    this.kip.setDetail(this.camera.position.distanceTo(this.kip.root.position));
    if (!this.playground.building) this.replay.record(gdt);
    this.draw();
    this.perf(dt);
  }

  step(dt, last) {
    const p = this.player;
    // FOCUS: the world runs at half speed while Kip burns HYPE (js/player.js)
    if (p.slowmo && this.state === 'play') dt *= 0.5;
    // a big moment (a flashy dunk's slam) holds the world in slow motion for a beat, then eases back
    if (this.slowBeat > 0) { const real = dt; dt *= 0.3 + 0.7 * (1 - Math.min(1, this.slowBeat / 0.25)); this.slowBeat -= real; }
    document.body.classList.toggle('focus', !!p.slowmo);
    this.celebrateT = Math.max(0, this.celebrateT - dt);
    if (this.playground.building) {
      this.playground.updateBuild(dt);
      p.animate(dt); this.moxie.update(dt, p, this.camera);
      this.fx.update(dt, (q) => this.world.baseGround(q.x, q.z));
      return;
    }
    // prompts are collected during entity update; interaction resolves next step
    const pr = this.prompts[0];
    this.wantsInteract = !!pr;
    if (pr && !this.dlg && this.input.take('grab', 0.1)) { pr.fn(); }
    if (last) this.hud.prompt(pr && !this.dlg ? pr.label : null);
    this.prompts.length = 0;
    this.hoops.update(dt); // before the player: on the court it moves Kip and poses him (js/hoops.js)
    p.update(dt);
    this.districts.update(dt);
    this.gaps.update();
    this.moxie.update(dt, p, this.camera);
    this.entities.update(dt);
    this.playground.update(dt);
    this.lux.update(dt);
    this.boss.update(dt);
    this.docks.update(dt);
    this.neon.update(dt);
    this.runs.update(dt);
    this.skate.update(dt);
    this.crown.update(dt);
    this.locals.update(dt);
    this.deliveries.update(dt);
    this.missions.update(dt);
    this.sessions.update(dt);
    this.life.update(dt);
    this.school.update(dt);
    this.goals.update(dt);
    this.fx.update(dt, (q) => this.world.ground(q.x, q.z, q.y + 0.3, { normal: new THREE.Vector3() }).y);
    { // the ribbon behind the board: teal rolling, gold on a grind, pink in the air, rainbow while HYPE burns
      const hs = Math.hypot(p.vel.x, p.vel.z), bd = p.mode === 'board', st = p.state, tr = this.wardrobe?.trail; // a trail from Afterglow (js/wardrobe.js) shows sooner than the plain one
      const want = !bd && !p.lit ? 0 : st === 'grind' ? 0.9 : clamp((hs - 8) / 8, 0, 0.75) + (p.lit ? 0.35 : 0);
      this.fx.ribbon.update(dt, (this._rp ||= new THREE.Vector3()).copy(p.pos).setY(p.pos.y + 0.16), this.cine?.on ? 0 : tr && bd ? Math.max(want, clamp((hs - 3) / 7, 0, 0.8)) : want, st === 'grind' ? tr?.grind ?? 0xffb030 : st === 'air' ? tr?.air ?? 0xff5fae : tr?.roll ?? 0x4ff0e0, p.lit ? 1 : tr?.hot ?? 0, this.camera.position, 0.17);
    }
    if (!!this.camRig.talk !== this._chat) { this._chat = !!this.camRig.talk; document.body.classList.toggle('chat', this._chat); }
    this.camRig.update(dt, p, this.input, this.fx.shake * (this.settings.shake ?? 1));
    // sun & shadows follow the player
    this.followSun(p.pos);
    this.hud.quiet ||= () => !!this.opening?.hush || !!this.cine.on || !!this.camRig.talk; /* pop-ups wait for the talking to stop */
    this.hud.tickToasts(dt);
    this.opening.update(dt);
    this.firstday.update(dt);
    this.gilt.update(dt);
    this.cine.update(dt);
    this.ambient.update(dt);
    this.townsfolk.update(dt); this.pets.update(dt); this.dressing.update(dt); this.loose.update(dt); this.skylife.update(dt); this.sounds.update(dt); this.routines.update(dt); this.mall.update(dt); this.rep.update(dt); this.film.update(dt); this.shift.update(dt); this.shopCard.update(dt); this.arcade.update(dt); this.wardrobe.update(dt); this.chatter.update(dt);
    this.reservoir.update(dt);
    this.scenes.update(dt); this.gilding.update(dt); this.works.update(dt); this.act3.update(dt); this.credits?.tick(dt);
    this.photos.update(dt);
    this.tags.update(dt);
    this.diy.update(dt);
    this.places.update(dt);
    this.lore.update(dt);
    this.spots.update(dt);
    this.letters.update(dt);
    this.traffic.update(dt);
    p.indoor = p.pos.x < -58 && p.pos.x > -100 && Math.abs(p.pos.z) < 28;
    this.hoops.late(dt);
    if (last) this.updateHUD();
  }

  // the shadow box moves in whole shadow-map texels, so shadow edges don't crawl as Kip rides
  followSun(at) {
    const L = this.sun, t = 90 / L.shadow.mapSize.x, d = this._sd ||= new THREE.Vector3(), x = this._sx ||= new THREE.Vector3(), y = this._sy ||= new THREE.Vector3();
    d.copy(this.sunOff).normalize(); x.set(0, 1, 0).cross(d).normalize(); y.copy(d).cross(x);
    const a = Math.round(at.dot(x) / t) * t, b = Math.round(at.dot(y) / t) * t, c = at.dot(d);
    L.target.position.set(0, 0, 0).addScaledVector(x, a).addScaledVector(y, b).addScaledVector(d, c); L.position.copy(L.target.position).add(this.sunOff);
  }

  updateHUD() {
    const p = this.player, c = this.combo;
    this.hud.combo(c);
    this.hud.balance(p.state === 'grind' || p.state === 'manual' || p.state === 'lip' || p.state === 'perch' || p.state === 'skitch', p.balance, p.state === 'manual');
    this.hud.run?.(p.runT > 0 ? p.runT / 3.2 : 0);
    this.hud.ctrls?.(p, !this.dlg && !this.opening?.cine && !this.playground?.building);
    this.hud.hype(p.lit ? Math.max(1, p.hype || 0) : (p.hype || 0), p.mode === 'board', p.lit ? p.hype : null);
    if ((p.hype || 0) >= 1 && !this._hypeTold) { this._hypeTold = true; this.hud.toast(glyphDevice() === 'pad' ? 'HYPE full! In the air press {trick} + {grab} together for a special' : 'HYPE full! Tap SPECIAL in the air for a special trick', 'good'); }
    const counts = this.entities.counts();
    this.hud.stats(this.boltCount, counts.tapes, counts.tapesTotal, c.total + (c.active ? 0 : 0));
    if (p.mode !== this._lastMode) { this.hud.forms(p.mode, p.unlocked); this._lastMode = p.mode; }
    const o = this.missions.objective();
    let ang = null;
    if (o.at) {
      const to = o.at.clone().sub(p.pos);
      const a = Math.atan2(to.x, to.z);
      ang = wrapAngle(this.camRig.yaw - a);
    }
    this.hud.objective(o.text, ang);
    this.audio.setIntensity(c.active ? clamp(c.mult / 8, 0.2, 1) : 0);
    // district music
    if (!this.missions.challenge && !this.sessions.active && !this.runs.active && !this.skate.active && !this.crown.active && !this.deliveries.active) { const tr = this.districtTrack(); if (tr !== this.audio.track) this.audio.playTrack(tr); }
    this.hud.hearts(p.hearts, p.maxHearts);
    const lot = this.playground.inLot(p.pos);
    if (lot !== this._inLot) { this._inLot = lot; document.body.classList.toggle('in-lot', lot); }
  }

  perf(dt) {
    this.frames.push(dt); if (this.frames.length > 120) this.frames.shift();
    if (this.frames.length === 120 && this.settings.quality !== 'low') {
      const avg = this.frames.reduce((a, b) => a + b, 0) / 120;
      if (avg > 1 / 28 && !this._perfDropped) {
        if (this.post.deep && !this.post.lite) { this.post.lite = true; this.frames.length = 0; return; } // first drop contact shade, ink and shafts
        this._perfDropped = true;
        this._perfScale = 0.7; this.sizeRenderer();
        this.renderer.shadowMap.enabled = this.settings.quality === 'high';
        this.hud.toast('Lowered resolution for smoother play');
      }
    }
  }
}

// js/three.js waits for the CDN, so this module can run after DOMContentLoaded has already fired: start either way
const boot = () => {
  try {
    window.game = new Game();
    window.__reboundStarted?.();
    // after boot, runtime errors show as a red toast so a player can report them (once per message)
    const seen = new Set();
    const report = (msg) => { msg = String(msg || 'unknown error'); if (seen.has(msg) || seen.size > 4) return; seen.add(msg); window.game?.hud?.toast('Something broke: ' + msg.slice(0, 120), 'bad'); };
    addEventListener('error', (e) => { if (e.message) report(e.message); });
    addEventListener('unhandledrejection', (e) => report(e.reason?.message || e.reason));
    if (location.hash === '#new' || location.hash === '#resume') { // #resume: dev mode turned off, back into the real save
      // tidy the address, but never let a sandboxed frame's refusal stop the game from starting
      try { history.replaceState(null, '', location.pathname + location.search); } catch (_) { /* opaque-origin frames refuse */ }
      window.game.start(false);
    }
  } catch (e) {
    console.error(e);
    const webgl = /webgl|context/i.test(e.message);
    if (window.__reboundFail) window.__reboundFail(webgl ? 'Couldn\'t start 3D graphics' : 'The game hit an error while starting', (webgl ? 'The browser refused a WebGL 2 context (low memory, battery saver, or an old browser). ' : '') + e.message);
    else { const l = $('#loading'); if (l) { l.classList.remove('done'); l.querySelector('p').textContent = 'Could not start: ' + e.message; } }
  }
};
// signs, murals and posters are painted once, while the world is built, so the lettering has to be here first. A slow or
// blocked font server costs 2.5 seconds at most, then it starts with the fallback letters
const lettering = Promise.race([Promise.all(['900 40px Bungee', '700 21px Rubik'].map((f) => document.fonts.load(f))).catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
const start = () => lettering.then(boot);
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', start); else start();
