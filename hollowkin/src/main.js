// HOLLOWKIN — entry point and frame loop. Owns the mode switch (title / third-person / colony
// view), routes input to the possessed kin, keeps render views in step with the simulation and
// turns simulation events into sound, particles, camera shake and HUD messages.
import * as THREE from 'three';
import { Sim } from './sim/sim.js';
import { Renderer } from './render/renderer.js';
import { TerrainView, terrainUniforms } from './render/terrainView.js';
import { CreatureView } from './render/creatureView.js';
import { FloraView, buildCrystals, buildSleeper, buildPools, Spores, Bursts } from './render/env.js';
import { ItemsView, StructuresView, DesignationsView, NetworkView, ThreatsView, GhostsView } from './render/entities.js';
import { Input } from './player/input.js';
import { ThirdPersonCamera, ManageCamera, CAM, vfov } from './player/camera.js';
import { PlayerController } from './player/controller.js';
import { Audio } from './audio/audio.js';
import { HUD } from './ui/hud.js';
import { ManageView } from './ui/manage.js';
import { PadNav } from './ui/padnav.js';
import { Menu, Saves, loadSettings, controlsTable } from './ui/menu.js';
import { applyBrand } from './ui/brand.js';
import { biomeAt } from './terrain/worldgen.js';
import { STRUCT_DEFS } from './sim/structures.js';
import { MAT_INFO, RES } from './config.js';
import { dist3, fmtTime } from './core/util.js';
import { spireNearSleeper, ANSWER_SECONDS } from './sim/ending.js';

const $ = (id) => document.getElementById(id);
const matColor = (m) => { const c = MAT_INFO[m]?.color || [0.5, 0.4, 0.3]; return new THREE.Color(c[0] * 1.6, c[1] * 1.6, c[2] * 1.6); };

const OBJECTIVES = [
  { id: 'listen', text: 'The Signal pulses beyond the rock. Feel for its direction.', done: (g) => g.sim.time > 25 },
  { id: 'maw', text: 'Establish the hollow: grow a Digesting Maw so the chorus can make nectar.', done: (g) => g.sim.structures.some((s) => s.type === 'maw' && s.state === 'mature') },
  { id: 'dig', text: 'Dig toward the Signal.', done: (g) => g.sim.colonyKnowledge.includes('glasswood') || g.sim.colonyKnowledge.includes('marrow') || g.sim.colonyKnowledge.includes('sleeper') },
  { id: 'find', text: 'Find what is calling.', done: (g) => g.sim.colonyKnowledge.includes('sleeper') },
  { id: 'heed', text: 'Listen to the Sleeper (stand before it and hold interact).', done: (g) => (g.sim.insightStep || 0) >= 1 },
  { id: 'resolve', text: 'The Sleeper is listening. Grow a Neural Spire beside it and gather the kin there to answer — or seal its chamber away.', done: (g) => !!g.sim.flags.ending },
  { id: 'endure', text: 'The chorus endures. Grow, breed, and see what the colony becomes.', done: () => false },
];

class Game {
  constructor() {
    this.canvas = $('view');
    this.settings = loadSettings();
    this.renderer = new Renderer(this.canvas, this.settings.quality);
    this.input = new Input(this.canvas);
    this.audio = new Audio();
    this.tpCam = null; this.manageCam = new ManageCamera(this.renderer.camera);
    this.state = 'boot'; this.mode = 'third'; this.inGame = false;
    this.signalFlash = 0; this.hurtFlash = 0; this.buildMode = null; this.buildValid = false; this.buildWhy = '';
    this.creatureViews = new Map();
    this.perf = { frames: 0, acc: 0, fps: 0, simMs: 0, renderMs: 0, viewMs: 0 };
    this.hud = new HUD(this);
    this.menu = new Menu(this);
    this.manage = new ManageView(this);
    this.padnav = new PadNav(this);
    this.applySettings();
    this.last = performance.now();
    this.canvas.addEventListener('click', () => {
      this.audio.init();
      if (this.state === 'play' && this.mode === 'third' && !this.buildMode && this.input.device === 'keyboard') this.input.lock();
    });
    addEventListener('touchstart', () => this.audio.init(), { once: true });
    addEventListener('keydown', () => this.audio.init(), { once: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.state === 'play') this.pause(); });
    requestAnimationFrame((t) => this.loop(t));
    this.bootBackdrop();
  }
  applySettings() {
    const s = this.settings;
    if (this.renderer.quality !== s.quality) this.renderer.setQuality(s.quality);
    this.audio.setVolume(s.volume); this.audio.setMusic(s.music);
    this.input.sensitivity = s.sensitivity; this.input.invertY = s.invertY; this.input.rumbleOff = s.rumble === false;
    CAM.fov = s.fov; if (this.tpCam && Math.abs(this.tpCam.distTarget - CAM.dist) < 0.01) this.tpCam.distTarget = s.camDist;
    CAM.dist = s.camDist;
    $('perf').classList.toggle('hidden', !s.perf);
  }

  // ------------------------------------------------------------------ world lifecycle
  setLoading(p, text) { $('load-fill').style.width = Math.round(p * 100) + '%'; if (text) $('load-text').textContent = text; }
  async bootBackdrop() {
    // the title screen sits over a living world: the most recent save if there is one
    const latest = Saves.latest();
    let data = null;
    if (latest) { try { data = Saves.read(latest.slot); } catch (e) { data = null; } }
    await this.build(data ? { seed: data.seed, storyteller: data.storyteller.key, colonyName: data.colonyName } : { seed: 7, storyteller: 'deep' }, data, true);
    this.state = 'menu';
    $('loading').classList.remove('show');
    this.menu.showMain(true);
  }
  async build(opts, save, backdrop = false) {
    $('loading').classList.add('show');
    this.setLoading(0, 'Gathering stone');
    this.teardown();
    await new Promise((r) => setTimeout(r, 30));
    const sim = new Sim(opts);
    await sim.init((p, text) => this.setLoading(p * 0.75, text), save);
    this.sim = sim;
    const scene = this.renderer.scene;
    const world = this.world = new THREE.Group(); world.name = 'world'; scene.add(world);
    this.renderer.anchors.length = 0;
    this.terrainView = new TerrainView(world, sim.field, sim.layout);
    // mesh in slices so the loading bar breathes
    const keys = [...sim.field.dirty]; let i = 0;
    while (i < keys.length) {
      const t0 = performance.now();
      while (i < keys.length && performance.now() - t0 < 40) { this.terrainView.buildChunk(keys[i]); sim.field.dirty.delete(keys[i]); i++; }
      this.setLoading(0.75 + 0.2 * (i / keys.length), 'Shaping the hollows');
      await new Promise((r) => setTimeout(r, 0));
    }
    this.terrainView.stats.chunks = this.terrainView.meshes.size;
    this.flora = new FloraView(world, sim, this.renderer);
    this.crystals = buildCrystals(world, sim, this.renderer);
    this.sleeper = buildSleeper(world, sim, this.renderer);
    this.pools = buildPools(world, sim);
    this.spores = new Spores(world, sim, this.renderer.preset.particles);
    this.bursts = new Bursts(world, 700);
    this.items = new ItemsView(world, sim);
    this.structures = new StructuresView(world, sim, this.renderer);
    this.designations = new DesignationsView(world, sim);
    this.network = new NetworkView(world, sim);
    this.threats = new ThreatsView(world, sim);
    this.ghosts = new GhostsView(world, sim);
    // building ghost for third-person seeding
    this.buildGhost = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.6, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x6fe6ee, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }));
    this.buildGhost.visible = false; world.add(this.buildGhost);
    this.manage.attach(world);
    this.tpCam = new ThirdPersonCamera(this.renderer.camera, sim.field);
    this.player = new PlayerController(sim);
    this.wire(sim);
    this.syncCreatureViews();
    this.backdrop = backdrop;
    this.backdropT = 0;
    this.inGame = !backdrop;
    this.objective = 0; this.autosaveT = 0; this.deathSwapT = 0; this.playT = 0;
    this.ready = true;
    this.setLoading(1, 'Ready');
  }
  teardown() {
    this.ready = false;
    if (this.mode === 'manage') this.exitManage(true);
    for (const v of this.creatureViews.values()) v.dispose();
    this.creatureViews.clear();
    if (this.world) {
      this.renderer.scene.remove(this.world);
      this.world.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); });
      this.world = null;
    }
    this.renderer.anchors.length = 0;
    this.sim = null; this.player = null; this.buildMode = null;
  }
  async startNew(opts) {
    this.menu.showMain(false);
    await this.build(opts, null, false);
    this.enterPlay();
    this.hud.toast(`${this.sim.colonyName} wakes.`, 'origin', 6000);
  }
  loadSlot(slot) {
    const data = Saves.read(slot);
    if (!data) { this.hud.toast('That save is empty.', 'hardship'); return; }
    this.loadData(data);
  }
  async loadData(data) {
    this.menu.showMain(false);
    await this.build({ seed: data.seed, storyteller: data.storyteller.key, colonyName: data.colonyName }, data, false);
    this.enterPlay();
    this.objective = OBJECTIVES.findIndex((o) => !o.done(this));
    this.hud.toast(`${this.sim.colonyName} — resumed at ${Math.floor(this.sim.time / 60)} minutes.`, 'event', 5000);
  }
  enterPlay() {
    $('loading').classList.remove('show');
    this.state = 'play'; this.mode = 'third';
    this.hud.show(true);
    const first = this.sim.creatures.find((c) => c.alive);
    if (first) { this.player.possess(first); this.snapCamera(first); }
    this.objectiveShown = -1;
  }
  snapCamera(c) {
    this.tpCam.snapTo(c.pos);
    this.tpCam.yaw = c.heading + Math.PI * 0; // look the way the kin faces
  }
  quitToTitle() {
    if (this.inGame && this.settings.autosave) Saves.write('auto', this.sim);
    this.input.unlock();
    this.hud.show(false);
    this.state = 'boot';
    this.inGame = false;
    this.bootBackdrop();
  }
  pause() {
    if (this.state !== 'play') return;
    this.state = 'paused'; this.input.unlock();
    this.menu.pauseMenu();
  }
  resume() {
    if (this.menu.modalOpen) { this.menu.onClose = null; this.menu.closeModal(); }
    this.menu.showMain(false);
    if (this.inGame) this.state = 'play';
  }
  setSpeed(v) { if (!this.sim) return; if (v === 0) this.sim.paused = true; else { this.sim.paused = false; this.sim.speed = v; } }

  // ------------------------------------------------------------------ event wiring
  wire(sim) {
    const E = sim.events;
    const focus = () => (this.player?.c ? this.player.c.pos : this.renderer.camera.position);
    const distTo = (p) => dist3(p, this.renderer.camera.position);
    this.lastBurst = new Map();
    E.on('dig', ({ c, p, mat }) => {
      const now = sim.time;
      if ((this.lastBurst.get(c.id) || 0) > now - 0.12) return;
      this.lastBurst.set(c.id, now);
      this.bursts.emit(p, 3, matColor(mat), 1.4, 0.05, 1);
      this.audio.dig(mat, distTo(p));
      if (c === this.player?.c && this.mode === 'third') this.input.rumble(0.12, 0.35, 45);
    });
    E.on('secrete', ({ c, p }) => { if ((this.lastBurst.get(-c.id) || 0) > sim.time - 0.15) return; this.lastBurst.set(-c.id, sim.time); this.bursts.emit(p, 2, new THREE.Color(1.2, 0.7, 0.3), 0.6, 0.04, 0.4); });
    E.on('signalPulse', (s) => {
      for (const v of this.creatureViews.values()) v.notifySignal();
      const d = dist3(s, focus());
      this.signalFlash = 1;
      if (this.inGame) this.audio.signal(Math.max(0, 1 - d / 70));
    });
    E.on('shake', (e) => { const d = distTo(e); const p = e.power * Math.max(0.15, 1 - d / 40); if (this.tpCam) this.tpCam.shake = Math.max(this.tpCam.shake, p * 1.4); this.audio.rumble(p); });
    E.on('structurePulse', ({ s }) => this.structures.pulse(s));
    E.on('chronicle', (e) => { if (this.inGame && this.playT > 1) this.hud.toast(e.text, e.kind || 'event', e.kind === 'death' || e.kind === 'mystery' ? 9000 : 7000); });
    E.on('hint', (text) => { if (this.inGame) this.hud.toast(text, 'event', 4500); });
    E.on('insight', ({ text }) => { if (this.inGame) this.hud.toast(text, 'mystery', 10000); });
    E.on('death', (c) => { this.audio.event('death'); if (this.player?.c === c) { this.deathSwapT = 3.5; this.hurtFlash = 1; } });
    E.on('birth', () => this.audio.event('birth'));
    E.on('discovery', () => this.audio.event('discovery'));
    E.on('structureMatured', () => this.audio.event('mature'));
    E.on('storyEvent', (e) => { if (e.cat === 'hardship') this.audio.event('hardship'); if (e.cat === 'signal' || e.cat === 'mystery') { this.signalFlash = 1.5; } });
    E.on('signalSurge', ({ power }) => { this.signalFlash = 2; if (this.tpCam) this.tpCam.shake = Math.max(this.tpCam.shake, power); this.audio.signal(1); });
    E.on('communed', ({ c }) => this.audio.chirp(c.genome.freq, distTo(c.pos)));
    E.on('hurt', ({ c, amt }) => { if (this.player?.c === c) { this.hurtFlash = Math.min(1, this.hurtFlash + amt * 3 + 0.3); this.input.rumble(0.9, 0.5, 160); } });
    E.on('terrainChanged', (aabb) => this.crystals.onTerrainChange(aabb));
    E.on('ending', (e) => { if (this.inGame) setTimeout(() => this.showEnding(e), 2500); this.signalFlash = 3; this.audio.event(e.kind === 'answer' ? 'birth' : 'death'); });
    // the chronicle already announces each initiative; explain the mechanic once
    E.on('initiative', () => { if (this.inGame) this.hud.tip('initiative', `The chorus acts on its own when nobody leads it. Its own marks show in the colony view (<kbd>${this.keyName('manage')}</kbd>), where you can cancel them.`, 10); });
    E.on('designated', () => { if (this.inGame) this.hud.tip('designated', 'Marked. Kin who are free will come and excavate it. Excavation is real: the hollow you mark becomes walkable space.', 7); });
  }
  syncCreatureViews() {
    for (const c of this.sim.creatures) {
      if (this.creatureViews.has(c.id)) continue;
      const v = new CreatureView(c, { field: this.sim.field });
      this.world.add(v.root);
      this.creatureViews.set(c.id, v);
    }
  }

  // ------------------------------------------------------------------ actions
  uiAction(a) {
    this.audio.init(); this.audio.event('ui');
    if (a === 'manage') this.mode === 'manage' ? this.exitManage() : this.enterManage();
    if (a === 'third') this.exitManage();
    if (a === 'chronicle') { this.enterManage(); this.manage.tab = 'chronicle'; this.manage.refreshBody(true); }
    if (a === 'menu') this.pause();
  }
  enterManage() {
    $('lockhint').classList.remove('show');
    if (this.mode === 'manage' || !this.sim) return;
    this.mode = 'manage'; this.input.unlock(); this.cancelBuild();
    const c = this.player.c;
    if (c) { this.manageCam.focusTarget.set(c.pos.x, c.pos.y, c.pos.z); this.manageCam.focus.copy(this.manageCam.focusTarget); this.manageCam.yaw = this.tpCam.yaw + Math.PI; }
    this.hud.show(false); this.manage.enter();
    this.hud.tipShown.add('manage');
  }
  exitManage(silent = false) {
    if (this.mode !== 'manage') return;
    this.mode = 'third'; this.manage.exit();
    if (!silent) { this.hud.show(true); this.tpCam.beginTransition(); }
  }
  inhabit(c) {
    if (!c || !c.alive) return;
    const wasManage = this.mode === 'manage';
    if (this.tpCam && this.player.c) this.tpCam.beginTransition();
    this.player.possess(c);
    if (wasManage) { this.exitManage(); this.snapCamera(c); this.tpCam.beginTransition(); this.tpCam.from.set(this.manageCam.focus.x, this.manageCam.focus.y, this.manageCam.focus.z); }
    this.hud.toast(`You inhabit ${c.name}.`, 'event', 2500);
  }
  swap() {
    const sim = this.sim, cur = this.player.c;
    const living = sim.creatures.filter((c) => c.alive && c !== cur);
    if (!living.length) return;
    // prefer the kin under the reticle, else the nearest one not inhabited recently
    const camPos = this.renderer.camera.position, fwd = new THREE.Vector3(); this.renderer.camera.getWorldDirection(fwd);
    let best = null, bs = 0.96;
    for (const c of living) {
      const d = new THREE.Vector3(c.pos.x - camPos.x, c.pos.y + 0.4 - camPos.y, c.pos.z - camPos.z); const L = d.length(); if (L > 30) continue;
      const s = d.normalize().dot(fwd); if (s > bs) { bs = s; best = c; }
    }
    if (!best) {
      this.swapCycle = (this.swapCycle || 0) + 1;
      const from = cur ? cur.pos : camPos;
      living.sort((a, b) => dist3(a.pos, from) - dist3(b.pos, from));
      best = living[(this.swapCycle - 1) % living.length];
    }
    this.inhabit(best);
  }
  cancelBuild() { this.buildMode = null; this.buildGhost && (this.buildGhost.visible = false); this.hud.buildPicker(false); }
  openBuild() {
    if (this.buildMode || !$('build-picker').classList.contains('hidden')) { this.cancelBuild(); return; }
    this.input.unlock();
    this.hud.buildPicker(true, (k) => { this.hud.buildPicker(false); this.buildMode = k; if (k && this.input.device === 'keyboard') this.input.lock(); if (k) this.hud.tip('build', `Aim at open floor and press <kbd>${this.keyName('interact')}</kbd> to seed it. Kin will haul the materials and grow it.`); });
  }
  keyName(a) {
    const dev = this.input.device;
    const map = {
      keyboard: { interact: 'E', dig: 'Left mouse', secrete: 'Right mouse', swap: 'Q', manage: 'Tab', designate: 'F', build: 'B', move: 'WASD', look: 'mouse' },
      gamepad: { interact: 'A', dig: 'RT', secrete: 'LT', swap: 'Y', manage: 'View', designate: 'RB', build: 'LB', move: 'the left stick', look: 'the right stick', chronicle: 'D-pad ←', commune: 'X', menu: 'Menu' },
      touch: { interact: 'ACT', dig: 'DIG', secrete: 'RESIN', swap: 'SWAP', manage: 'the colony button', designate: 'MARK', build: 'GROW', move: 'the left thumb', look: 'drag on the right' },
    }[dev] || {};
    return map[a] || a;
  }

  // ------------------------------------------------------------------ frame
  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.1, Math.max(0.0005, (now - this.last) / 1000)); this.last = now;
    const input = this.input;
    input.poll();
    if (input.consume('perf')) { this.settings.perf = !this.settings.perf; $('perf').classList.toggle('hidden', !this.settings.perf); }
    if (input.padConnected) { const n = input.padConnected; input.padConnected = null; if (this.hud) this.hud.toast(`Controller connected${/xbox|xinput/i.test(n) ? ' (Xbox)' : ''}. D-pad or left stick to choose, A to select, B to go back.`, 'discovery', 4500); }
    this.padnav.update();
    if (!this.ready || !this.sim) { input.endFrame(); return; }
    const t0 = performance.now();
    if (this.state === 'play') {
      this.playT += dt;
      this.handleKeys();
      if (this.mode === 'third') this.updateThird(dt);
      else {
        const panning = input.pan.x || input.pan.y ? input.pan : null;
        this.manageCam.update(dt, input, input.look, input.zoom, panning);
        this.manage.update(dt);
      }
      this.sim.update(dt);
      this.updatePlayMeta(dt);
    } else if (this.state === 'menu' || this.state === 'boot') {
      if (input.consume('menu') && this.menu.modalOpen) this.menu.closeModal();
      this.sim.update(dt);
      this.updateBackdropCam(dt);
    } else if (this.state === 'paused') {
      if (input.consume('menu') || input.consume('back')) this.resume();
    }
    const t1 = performance.now();
    this.syncCreatureViews();
    this.updateViews(dt);
    const t2 = performance.now();
    this.renderer.render();
    const t3 = performance.now();
    this.updatePerf(dt, t1 - t0, t2 - t1, t3 - t2);
    input.endFrame();
  }
  handleKeys() {
    const input = this.input;
    // a controller's Menu button always pauses (B steps back through tools and views instead)
    if (input.device === 'gamepad' && input.consume('menu')) { this.cancelBuild(); this.pause(); return; }
    if (input.consume('menu')) { if (this.buildMode || !$('build-picker').classList.contains('hidden')) this.cancelBuild(); else if (this.mode === 'manage' && this.manage.tool !== 'select') this.manage.setTool('select'); else if (this.mode === 'manage') this.exitManage(); else this.pause(); return; }
    if (input.consume('manage')) { this.mode === 'manage' ? this.exitManage() : this.enterManage(); }
    if (input.consume('chronicle')) this.uiAction('chronicle');
    if (input.consume('pause')) this.sim.paused = !this.sim.paused;
    if (input.consume('speed')) { this.sim.paused = false; this.sim.speed = this.sim.speed >= 4 ? 1 : this.sim.speed * 2; this.hud.toast(`Time ×${this.sim.speed}`, 'event', 1200); }
    if (input.consume('help')) { this.input.unlock(); this.menu.modal('Controls', controlsTable()); this.state = 'paused'; this.menu.onClose = () => this.resume(); }
    if (this.mode === 'manage') { if (this.manage.tool === 'select' && input.consume('back')) this.exitManage(); return; }
    if (input.consume('swap')) this.swap();
    if (input.consume('prevTool')) this.uiAction('chronicle'); // D-pad left on a controller
    if (input.consume('back')) this.cancelBuild();
    const c = this.player.c;
    if (!c) return;
    if (input.consume('designate')) {
      const aim = this.tpCam.aim(9);
      const shift = input.keys.has('ShiftLeft') || input.keys.has('ShiftRight');
      const d = shift ? this.player.designateTunnel(aim) : this.player.designateAt(aim, 1.5, 'dig');
      if (d) { this.audio.event('ui'); this.hud.toast(shift ? 'A passage is marked for the chorus.' : 'Rock marked for excavation.', 'event', 2200); }
      else this.hud.toast('Aim at rock to mark it.', 'event', 1800);
    }
    if (input.consume('build')) {
      if (input.device === 'gamepad') {
        const order = [null, 'maw', 'cocoon', 'spire', 'brood', 'buttress'];
        this.buildMode = order[(order.indexOf(this.buildMode) + 1) % order.length];
        if (!this.buildMode) this.cancelBuild();
      } else this.openBuild();
    }
    if (!$('build-picker').classList.contains('hidden')) {
      for (let i = 1; i <= 5; i++) if (input.keys.has('Digit' + i)) { this.hud.buildPicker(false); this.buildMode = ['maw', 'cocoon', 'spire', 'brood', 'buttress'][i - 1]; if (input.device === 'keyboard') input.lock(); }
    }
    if (input.consume('commune')) {
      // a call through the chorus: nearby kin turn toward the caller, and contact steadies both
      c.emote = 'commune'; c.emoteT = 1.2; this.audio.chirp(c.genome.freq, 0, 'commune');
      let n = 0;
      for (const o of this.sim.creatures) if (o !== c && o.alive && dist3(o.pos, c.pos) < 9) { o.lookPoint = c.pos; o.emote = 'commune'; o.emoteT = 1; if (o.inChorus && c.inChorus) { o.needs.coherence = Math.min(1, o.needs.coherence + 0.03); n++; } }
      c.needs.coherence = Math.min(1, c.needs.coherence + 0.02 * n);
    }
  }
  updateThird(dt) {
    const input = this.input, c = this.player.c;
    input.dragLook = !input.mouse.locked;
    $('lockhint').classList.toggle('show', input.device === 'keyboard' && !input.mouse.locked && !this.buildMode && this.playT > 1.5);
    if (!c || !c.alive) {
      if (this.deathSwapT > 0) { this.deathSwapT -= dt; if (this.deathSwapT <= 0) this.afterDeath(); }
      const v = c && this.creatureViews.get(c.id);
      this.tpCam.update(dt, v ? v.pos : this.tpCam.target, input.look, input.zoom, 1);
      this.player.intent.mx = this.player.intent.mz = 0;
      return;
    }
    const view = this.creatureViews.get(c.id);
    this.tpCam.update(dt, view ? view.pos : c.pos, input.look, input.zoom, c.genome.size * c.scale);
    const f = this.tpCam.forward(), r = this.tpCam.right();
    const it = this.player.intent;
    it.mx = f.x * input.move.y + r.x * input.move.x; it.mz = f.z * input.move.y + r.z * input.move.x;
    it.sprint = input.held.sprint;
    it.dig = input.held.dig && !this.buildMode;
    it.secrete = input.held.secrete && !this.buildMode;
    it.interact = input.held.interact && !this.buildMode;
    it.aim = this.tpCam.aim(5);
    it.fwd = { x: f.x, z: f.z };
    const head = { x: c.pos.x, y: c.pos.y + 0.55, z: c.pos.z };
    this.aimInReach = it.aim.hit && dist3(it.aim.hit, head) < 2.6;
    // seeding a structure from the body
    if (this.buildMode) {
      const aim = this.tpCam.aim(8);
      let p = aim.hit && aim.hit.ny > 0.5 && dist3(aim.hit, c.pos) < 9 ? aim.hit : { x: c.pos.x + f.x * 2.6, y: c.pos.y, z: c.pos.z + f.z * 2.6 };
      const chk = this.sim.canPlace(this.buildMode, { x: p.x, y: p.y + 0.2, z: p.z });
      this.buildValid = chk.ok; this.buildWhy = chk.why || '';
      const rad = STRUCT_DEFS[this.buildMode].radius;
      this.buildGhost.visible = true;
      this.buildGhost.position.set(p.x, (chk.ok ? chk.y : p.y) + 0.3, p.z); this.buildGhost.scale.set(rad, 1, rad);
      this.buildGhost.material.color.set(chk.ok ? 0x6fe6ee : 0xff5a4a);
      if (input.consume('interact') && chk.ok) {
        const res = this.sim.placeStructure(this.buildMode, { x: p.x, y: p.y + 0.2, z: p.z });
        if (res.ok) { this.audio.event('ui'); this.hud.toast(`A ${STRUCT_DEFS[this.buildMode].name} site is seeded. The chorus will bring ${Object.entries(STRUCT_DEFS[this.buildMode].cost).map(([k, n]) => `${n} ${RES[k].name}`).join(', ')}.`, 'growth', 5000); this.cancelBuild(); }
      }
    } else if (this.buildGhost) this.buildGhost.visible = false;
  }
  showEnding(e) {
    const sim = this.sim; if (!sim || this.state !== 'play') return;
    this.state = 'paused'; this.input.unlock();
    const answer = e.kind === 'answer';
    const lines = answer
      ? [`${e.names.join(', ')} stood before the Sleeper and called to it in one voice, through the lumen of the spire.`, 'It answered. The nine-beat pulse that had pressed on every kin since waking turned into something slower and warmer: a conversation, full of names.', `From a fold of its body uncurled ${e.child.name}, a kin no brood made, who already knows every one of you.`, 'The Sleeper now carries the chorus through the deep rock around it. Whatever it is, it is not alone any more — and neither are you.']
      : ['The kin closed resin and stone over the last passage to the Sleeper.', 'The Signal stopped. For the first time since waking, every mind in the colony was quiet — and in that quiet, each one began to sound a little more like itself.', 'Beliefs will drift now. The chorus is looser, freer, and on its own.'];
    const body = this.menu.modal(answer ? 'The Answer' : 'The Silence', `${lines.map((l) => `<p>${l}</p>`).join('')}
      <h3>${sim.colonyName}</h3><p>${fmtTime(sim.time)} since waking · ${sim.livingCount()} living kin · ${sim.stats.births} born · ${sim.stats.deaths} returned to stone · ${Math.round(sim.stats.voxelsDug * 0.125)} m³ of rock opened</p>
      <p style="color:var(--dim)">This is one ending of the Sleeper's story. The colony lives on — the world keeps going for as long as you do.</p>
      <div class="row-btns"><button id="end-go">Keep living</button><button id="end-save">Save</button></div>`);
    this.menu.onClose = () => this.resume();
    body.querySelector('#end-go').onclick = () => this.menu.closeModal();
    body.querySelector('#end-save').onclick = () => { this.menu.onClose = () => this.resume(); this.menu.loadScreen(); };
  }
  afterDeath() {
    const living = this.sim.creatures.filter((c) => c.alive);
    if (!living.length) {
      this.state = 'paused'; this.input.unlock();
      const body = this.menu.modal('The chorus is silent', `<p>The last of ${this.sim.colonyName} has returned to stone after ${Math.floor(this.sim.time / 60)} minutes. The chronicle remains.</p>
        <div style="max-height:40vh;overflow:auto">${this.sim.chron.slice(-25).map((e) => `<div class="chron">${e.text}</div>`).join('')}</div>
        <div class="row-btns"><button id="lost-new">Begin again</button><button id="lost-title">Title</button></div>`);
      body.querySelector('#lost-new').onclick = () => { this.menu.closeModal(); this.menu.newCiv(); };
      body.querySelector('#lost-title').onclick = () => { this.menu.closeModal(); this.quitToTitle(); };
      this.menu.onClose = null;
      return;
    }
    const dead = this.player.c;
    living.sort((a, b) => dist3(a.pos, dead.pos) - dist3(b.pos, dead.pos));
    this.inhabit(living[0]);
  }
  updatePlayMeta(dt) {
    const sim = this.sim, c = this.player.c;
    // objectives (the opening scenario)
    while (this.objective < OBJECTIVES.length - 1 && OBJECTIVES[this.objective].done(this)) {
      this.objective++;
      if (this.objective > 0) this.hud.toast('◈ ' + OBJECTIVES[this.objective].text, 'signal', 9000);
    }
    const ob = $('obj-text'); let txt = OBJECTIVES[this.objective].text;
    const O = OBJECTIVES[this.objective];
    if (O.id === 'resolve' && spireNearSleeper(sim)) txt = `The spire stands beside the Sleeper. Kin gathered: ${sim.arc?.gathered || 0}/${sim.arc?.need || 4}${sim.arc?.answer > 0 ? ` · answering ${Math.round(sim.arc.answer / ANSWER_SECONDS * 100)}%` : ''}`;
    if (O.id === 'resolve' && sim.arc?.sealed > 0) txt = `The Sleeper is sealed away. The Signal fades… (${Math.max(0, 45 - Math.round(sim.arc.sealed))}s)`;
    if (O.id === 'endure') txt = sim.flags.ending === 'answer' ? 'The Sleeper answers. The chorus endures, larger than before.' : sim.flags.ending === 'silence' ? 'The Signal is gone. The kin must find their own way now.' : txt;
    if (ob.textContent !== txt) ob.textContent = txt;
    // contextual guidance
    if (this.settings.tips && c && this.mode === 'third') {
      const k = (a) => `<kbd>${this.keyName(a)}</kbd>`;
      const T = this.playT;
      if (T > 2) this.hud.tip('move', `You are <b>${c.name}</b>, one of six. Move with ${this.keyName('move')}, look with ${this.keyName('look')}. The violet mark above is the Signal.`, 9);
      if (T > 16) this.hud.tip('dig', `Face rock and hold ${k('dig')} to excavate. Your rasps break the stone; spoil falls as grit the others will carry home.`, 9);
      if (T > 34) this.hud.tip('swap', `Press ${k('swap')} to inhabit another kin. The one you leave carries on with its own life.`, 8);
      if (T > 55) this.hud.tip('manage', `${k('manage')} opens the colony view: cut away the rock, mark chambers and tunnels, and seed living structures.`, 9);
      if (T > 80 && (sim.heartmound.store.grit || 0) >= 4) this.hud.tip('build', `The Heartmound has grit. Press ${k('build')} to seed a Digesting Maw — it turns marrow and lantern mat into nectar.`, 9);
      if (T > 10 && Object.values(c.needs).some((v) => v < 0.25)) this.hud.tip('needs', `A need is running low (the pulsing pod). Hold ${k('interact')} near food, a seep or another kin — or let this kin go and it will look after itself.`, 9);
      if (c.knowledge.includes('signalClose')) this.hud.tip('close', 'The Signal is very close. Something enormous is buried here, and it is not stone.', 8);
      if (this.player.context?.key === 'interpret') this.hud.tip('listen', `Hold ${k('interact')} to listen to the Sleeper. What the chorus learns here is shared.`, 8);
    }
    // autosave
    if (this.settings.autosave && this.inGame) { this.autosaveT += dt; if (this.autosaveT > 180) { this.autosaveT = 0; const r = Saves.write('auto', sim); if (r.ok) this.hud.toast('Autosaved.', 'event', 1500); } }
  }
  updateBackdropCam(dt) {
    this.backdropT += dt;
    const hm = this.sim.heartmound, cam = this.renderer.camera;
    const a = this.backdropT * 0.045 + 0.6;
    let r = 9, p = new THREE.Vector3();
    for (let i = 0; i < 12; i++) { p.set(hm.x + Math.cos(a) * r, hm.y + 3.2 + r * 0.12, hm.z + Math.sin(a) * r); if (this.sim.field.sample(p.x, p.y, p.z) < -1) break; r *= 0.85; }
    if (!this.bdPos) this.bdPos = p.clone();
    this.bdPos.lerp(p, 1 - Math.exp(-2 * dt));
    cam.position.copy(this.bdPos);
    // upright phones: aim low so the Heartmound sits in the top half, above the title and menu
    cam.lookAt(hm.x + Math.cos(a + 2.2) * 3, hm.y + (cam.aspect < 1 ? -3.4 : 1.2), hm.z + Math.sin(a + 2.2) * 3);
    const bf = Math.min(cam.aspect < 1 ? 100 : 80, vfov(CAM.fov, cam.aspect) - 4);
    if (Math.abs(cam.fov - bf) > 0.01) { cam.fov = bf; cam.updateProjectionMatrix(); }
  }
  updateViews(dt) {
    const sim = this.sim, r = this.renderer, cam = r.camera;
    const t = performance.now() / 1000;
    terrainUniforms.uTime.value = t;
    this.signalFlash = Math.max(0, this.signalFlash - dt * 0.8);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 1.2);
    const focus = this.state === 'play' && this.mode === 'third' && this.player.c ? this.creatureViews.get(this.player.c.id)?.pos || cam.position : (this.mode === 'manage' && this.state !== 'menu' ? this.manageCam.focus : cam.position);
    this.terrainView.update(this.renderer.quality === 'low' ? 5 : 8, focus);
    const mode = this.state === 'play' ? this.mode : 'third';
    this.flora.update(t);
    this.sleeper.update(t, this.signalFlash);
    this.pools.update(t);
    const H = r.renderer.domElement.height;
    this.spores.update(t, H); this.bursts.update(dt, H);
    this.items.update(t); this.structures.update(t, dt); this.designations.update(t, mode);
    const netA = mode === 'manage' ? (this.manage.overlays.net ? 1 : 0) : (this.player.c?.inChorus ? 0.22 : 0.08);
    this.network.lines.visible = netA > 0; this.network.update(t, netA);
    this.threats.update(t, dt); this.ghosts.update(t);
    const ctx = { field: sim.field, camPos: cam.position, preset: r.preset, mode, signalPos: new THREE.Vector3(sim.layout.signal.x, sim.layout.signal.y, sim.layout.signal.z),
      onFootstep: (v) => this.audio.step(v.pos.distanceTo(cam.position)),
      onImpact: (v, l, kind) => { if (v.c.controlled || v.pos.distanceTo(cam.position) < 8) this.bursts.emit(v.c.actPoint || v.pos, 2, new THREE.Color(0.9, 0.7, 0.5), 0.8, 0.035, 0.8); } };
    for (const v of this.creatureViews.values()) {
      if (mode === 'manage') v.root.visible = v.c.pos.y < this.manage.slice + 1;
      v.update(dt, ctx);
    }
    // lights follow the focus; the inhabited kin's lumen-sac is the key light
    r.updateLights(focus, dt);
    const pc = this.player?.c;
    if (pc && this.state === 'play' && mode === 'third') {
      const v = this.creatureViews.get(pc.id);
      r.keyLight.visible = true;
      r.keyLight.position.set(v.pos.x - Math.sin(this.tpCam.yaw) * 0.6, v.pos.y + 2.1, v.pos.z - Math.cos(this.tpCam.yaw) * 0.6);
      r.keyLight.intensity = 2.6 + pc.needs.charge * 1.4;
    } else if (mode === 'manage') { r.keyLight.visible = true; r.keyLight.position.copy(this.manageCam.focus).y += 6; r.keyLight.intensity = 6; }
    else r.keyLight.visible = false;
    r.hemi.intensity = mode === 'manage' ? 1.3 : 0.55;
    r.updateAtmosphere(sim.layout, cam.position, dt, mode);
    // screen-space feedback
    $('pulse').style.opacity = Math.min(0.9, this.signalFlash * 0.45).toFixed(2);
    $('vignette').style.background = this.hurtFlash > 0.02 ? `radial-gradient(ellipse at center, transparent 45%, rgba(160,20,20,${(this.hurtFlash * 0.6).toFixed(2)}) 100%)` : '';
    if (this.state === 'play' && mode === 'third') this.hud.update(dt);
    if (this.state === 'play' || this.state === 'paused') this.audio.update(dt, biomeAt(sim.layout, focus.x, focus.y, focus.z), sim.tension);
    else this.audio.update(dt, 0, 0);
  }
  updatePerf(dt, simMs, viewMs, renderMs) {
    const p = this.perf;
    p.frames++; p.acc += dt; p.simMs += simMs; p.viewMs += viewMs; p.renderMs += renderMs;
    if (p.acc < 0.5 || !this.settings.perf) { if (p.acc >= 0.5) { p.frames = 0; p.acc = 0; p.simMs = p.viewMs = p.renderMs = 0; } return; }
    const n = p.frames, r = this.renderer, sim = this.sim, tv = this.terrainView;
    const mem = performance.memory ? ` · heap ${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)}MB` : '';
    $('perf').textContent = `${(n / p.acc).toFixed(0)} fps · frame ${(p.acc / n * 1000).toFixed(1)}ms  [${r.quality}]
logic ${(p.simMs / n).toFixed(2)}ms · views ${(p.viewMs / n).toFixed(2)}ms · render ${(p.renderMs / n).toFixed(2)}ms
draw calls ${r.stats.calls} · tris ${(r.stats.tris / 1000).toFixed(0)}k · lights ${r.stats.lights}${mem}
terrain: ${tv.stats.chunks} chunks · ${(tv.stats.tris / 1000).toFixed(0)}k tris · rebuilt ${tv.stats.rebuilt} · last ${tv.stats.lastMs.toFixed(1)}ms · dirty ${sim.field.dirty.size}
nav: ${sim.nav.stats.updates} updates · ${sim.nav.stats.paths} paths · ${sim.nav.stats.failed} failed
sim: t=${sim.time.toFixed(0)}s ×${sim.paused ? 0 : sim.speed} · ${sim.livingCount()} kin · ${sim.items.length} items · ${sim.designations.filter((d) => !d.done).length} designations · decisions ${sim.stats.decisions}`;
    p.frames = 0; p.acc = 0; p.simMs = p.viewMs = p.renderMs = 0;
  }
}

window.addEventListener('error', (e) => { const el = $('load-text'); if (el && $('loading').classList.contains('show')) el.textContent = 'Error: ' + e.message; });
applyBrand();
window.game = new Game();
