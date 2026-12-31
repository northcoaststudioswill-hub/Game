// Wildborough – game orchestrator. One authoritative simulation, any number of local views.
import * as THREE from 'three';
import { createRenderer, createLighting } from '../render/lighting.js';
import { createWorld } from '../world/world.js';
import { Interiors } from '../world/interiors.js';
import { Input, createTouchUI, applyKb1 } from '../input/input.js';
import { Player } from './player.js';
import { ViewManager } from './camera.js';
import { Interactions } from './interact.js';
import { HUD } from '../ui/hud.js';
import { Volumetrics } from '../render/volumetric.js';
import { Quality } from '../render/quality.js';
import { Device } from '../ui/device.js';
import { Dialogue } from '../ui/dialogue.js';
import { Title } from '../ui/title.js';
import { createState, newPlayerRecord, save } from '../core/state.js';
import { bus } from '../core/events.js';
import { PLAYABLE } from '../data/characters.js';
import { SPAWN } from '../world/layout.js';
import { Audio } from '../audio/audio.js';
import { Vehicles } from '../sim/vehicles.js';
import { NPCs } from '../sim/npcs.js';
import { Travellers } from '../sim/travellers.js';
import { Traffic } from '../sim/traffic.js';
import { HomeDecor } from '../sim/homedecor.js';
import { Houses } from '../sim/houses.js';
import { Borneo } from '../sim/borneo.js';
import { Diner } from '../sim/diner.js';
import { Cozy } from '../sim/cozy.js';
import { Park } from '../sim/park.js';
import { Friends } from '../sim/friends.js';
import { Parties } from '../sim/parties.js';
import { Collect } from '../sim/collect.js';
import { Crafting } from '../sim/crafting.js';
import { Projects } from '../sim/projects.js';
import { Galleries } from '../sim/galleries.js';
import { Market } from '../sim/market.js';
import { Pastimes } from '../sim/pastimes.js';
import { Onlookers } from '../sim/onlookers.js';
import { Reactions } from '../sim/reactions.js';
import { RoadLife } from '../sim/roadlife.js';
import { DropIns } from '../sim/dropins.js';
import { Standing } from '../sim/standing.js';
import { Chronicle } from '../sim/chronicle.js';
import { Asks } from '../sim/asks.js';
import { Bonds } from '../sim/bonds.js';
import { Reminders } from '../sim/reminders.js';
import { Tutorial } from '../sim/tutorial.js';
import { TownStories } from '../sim/townstories.js';
import { Chapter3 } from '../sim/chapter3.js';
import { NpcPets } from '../sim/npcpets.js';
import { Settlers } from '../sim/settlers.js';
import { Gazette } from '../sim/gazette.js';
import { Rainbow } from '../world/rainbow.js';
import { AnimalLife } from '../sim/animals.js';
import { PetLife } from '../sim/petlife.js';
import { Herds } from '../sim/herds.js';
import { Shops } from '../sim/shops.js';
import { Works } from '../sim/works.js';
import { Seaside } from '../sim/seaside.js';
import { WORLD } from '../world/layout.js';
import { Glow } from '../world/glow.js';
import { seePast } from '../render/groundmaps.js';
import { Moods } from '../sim/moods.js';
import { Notice } from '../sim/notice.js';
import { Habits } from '../sim/habits.js';
import { TownLife } from '../sim/townlife.js';
import { Lives } from '../sim/lives.js';
import { Workdays } from '../sim/workdays.js';
import { Gatherings } from '../sim/gatherings.js';
import { Homelife } from '../sim/homelife.js';
import { Racing } from '../sim/racing.js';
import { Memory } from '../sim/memory.js';
import { Squabbles } from '../sim/squabbles.js';
import { Helping } from '../sim/helping.js';
import { Evenings } from '../sim/evenings.js';
import { Together } from '../sim/together.js';
import { Raising } from '../sim/raising.js';
import { Twins } from '../sim/twins.js';
import { Pois } from '../sim/pois.js';
import { Invites } from '../sim/invites.js';
import { Moving } from '../sim/moving.js';
import { Groves } from '../sim/groves.js';
import { Anglers } from '../sim/anglers.js';
import { Yard } from '../sim/yard.js';
import { Jobs } from '../sim/jobs.js';
import { Cottage } from '../sim/cottage.js';
import { Pets } from '../sim/pets.js';
import { Wildlife } from '../sim/wildlife.js';
import { Economy } from '../sim/economy.js';
import { Contracts } from '../sim/contracts.js';
import { Story } from '../sim/story.js';
import { Weather } from '../sim/weather.js';
import { Quests } from '../sim/quests.js';
import { Kitchen } from '../sim/kitchen.js';
import { Wayposts } from '../sim/wayposts.js';
import { Almanac } from '../sim/almanac.js';
import { Garden } from '../sim/garden.js';
import { Emotes } from '../sim/emotes.js';
import { Chapter2 } from '../sim/chapter2.js';
import { Wardrobe } from '../sim/wardrobe.js';
import { createRain } from '../render/rain.js';
import { Life } from '../world/ambient.js';
import { Soundscape } from '../audio/soundscape.js';
import { Chatter } from '../sim/chatter.js';
import { Builder } from '../sim/builder.js';
import { Forage } from '../sim/forage.js';
import { Skills } from '../sim/skills.js';
import { Mail } from '../sim/mail.js';
import { Pantry } from '../sim/pantry.js';
import { Nav } from '../sim/nav.js';
import { Calendar, bindCalendar } from '../sim/calendar.js';
import { Seasons } from '../sim/seasons.js';
import { Festivals } from '../sim/festivals.js';
import { WorldEvents } from '../sim/events.js';
import { Tools } from '../sim/tools.js';
import { Dungeon } from '../world/dungeon.js';
import { clamp } from '../core/util.js';
import { Playtest } from '../sim/playtest.js';
import { Photo } from '../sim/photo.js';
import { Treasure } from '../sim/treasure.js';

export function startGame(canvas, ui) {
  const g = window.WB = new Game(canvas, ui);
  g.boot();
  return g;
}

class Game {
  constructor(canvas, ui) {
    this.canvas = canvas; this.ui = ui; this.bus = bus;
    this.renderer = createRenderer(canvas);
    this.scene = new THREE.Scene();
    this.light = createLighting(this.renderer, this.scene); this.volume = new Volumetrics(this.renderer);
    this.input = new Input(canvas);
    this.views = new ViewManager(this.renderer);
    this.interactions = new Interactions();
    this.players = []; this.huds = [];
    this.audio = new Audio();
    this.state = createState(); bindCalendar(this);
    this.time = 0; this.started = false; this.cutscene = false;
    this.playtest = new Playtest(this);
    this.mobile = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent);
  }
  boot() {
    this.world = createWorld(this.scene);
    this.interiors = new Interiors(this);
    this.dungeon = new Dungeon(this);
    this.vehicles = new Vehicles(this);
    this.npcs = new NPCs(this);
    this.travellers = new Travellers(this);
    this.traffic = new Traffic(this); this.roadLife = new RoadLife(this);
    this.wildlife = new Wildlife(this);
    this.economy = new Economy(this);
    this.contracts = new Contracts(this);
    this.story = new Story(this);
    this.quests = new Quests(this);
    this.kitchen = new Kitchen(this);
    this.wayposts = new Wayposts(this);
    this.almanac = new Almanac(this);
    this.garden = new Garden(this);
    this.emotes = new Emotes(this);
    this.chapter2 = new Chapter2(this);
    this.wardrobe = new Wardrobe(this);
    this.photo = new Photo(this);
    this.treasure = new Treasure(this);
    this.weather = new Weather(this); this.rain = createRain(this.scene); this.life = new Life(this); this.sounds = new Soundscape(this); this.chatter = new Chatter(this); this.yard = new Yard(this); this.builder = new Builder(this); this.homeDecor = new HomeDecor(this); this.houses = new Houses(this); this.borneo = new Borneo(this); this.diner = new Diner(this); this.cozy = new Cozy(this); this.park = new Park(this); this.friends = new Friends(this); this.parties = new Parties(this); this.collect = new Collect(this); this.crafting = new Crafting(this); this.projects = new Projects(this); this.galleries = new Galleries(this); this.market = new Market(this); this.pastimes = new Pastimes(this); this.onlookers = new Onlookers(this); this.townLife = new TownLife(this); this.lives = new Lives(this); this.workdays = new Workdays(this); this.gatherings = new Gatherings(this); this.homelife = new Homelife(this); this.racing = new Racing(this); this.memory = new Memory(this); this.squabbles = new Squabbles(this); this.petLife = new PetLife(this); this.herds = new Herds(this); this.shops = new Shops(this); this.works = new Works(this); this.glow = new Glow(this); this.seaside = new Seaside(this); this.moods = new Moods(this); this.habits = new Habits(this); this.notice = new Notice(this); this.helping = new Helping(this); this.evenings = new Evenings(this); this.together = new Together(this); this.raising = new Raising(this); this.twins = new Twins(this); this.pois = new Pois(this); this.invites = new Invites(this); this.moving = new Moving(this); this.groves = new Groves(this); this.anglers = new Anglers(this); this.reactions = new Reactions(this); this.dropIns = new DropIns(this); this.standing = new Standing(this); this.chronicle = new Chronicle(this); this.asks = new Asks(this); this.bonds = new Bonds(this); this.reminders = new Reminders(this); this.npcPets = new NpcPets(this); this.settlers = new Settlers(this); this.tutorial = new Tutorial(this); this.townStories = new TownStories(this); this.chapter3 = new Chapter3(this); this.animals = new AnimalLife(this); this.jobs = new Jobs(this); this.cottage = new Cottage(this); this.pets = new Pets(this); this.forage = new Forage(this); this.skills = new Skills(this); this.mail = new Mail(this); this.gazette = new Gazette(this); this.rainbow = new Rainbow(this); this.pantry = new Pantry(this); this.nav = new Nav(this); this.calendar = new Calendar(this); this.seasons = new Seasons(this); this.festivals = new Festivals(this);
    this.events = new WorldEvents(this);
    this.tools = new Tools(this);
    this.dialogue = new Dialogue(this);
    this.device = new Device(this);
    if (this.mobile) this.touch = createTouchUI(this.input, this.ui);
    this.title = new Title(this);
    this.input.onPad = (type, idx) => this.onPad(type, idx);
    addEventListener('resize', () => this.resize()); this.resize();
    this.quality = new Quality(this);
    this.last = performance.now();
    this.renderer.setAnimationLoop((t) => this.frame(t));
    addEventListener('beforeunload', () => this.started && !this.noSave && this.saveNow(true));
    addEventListener('keydown', (e) => {
      if (e.code !== 'F8' || !this.started) return; e.preventDefault();
      const p = this.players.find((q) => q && q.source === 'kb1') || this.players.find(Boolean); if (p) this.playtest.open(p);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.started && !this.noSave) this.saveNow(true); });
  }
  applyUiScale() {
    const s = this.state.settings, r = document.documentElement; r.style.setProperty('--ui-scale', String(s.uiScale ?? 1));
    r.classList.toggle('a11y-cb', !!s.colourSafe); r.classList.toggle('a11y-hc', !!s.contrast); r.classList.toggle('a11y-rm', !!s.reduceMotion);
  }
  /** Captions for speech and sounds, when switched on. */
  caption(p, text) { if (!this.state.settings.captions) return; for (const q of p ? [p] : this.players) if (q && this.huds[q.slot]) this.huds[q.slot].caption(text); }
  resize() { this.W = innerWidth; this.H = innerHeight; this.renderer.setSize(this.W, this.H, false); }

  // ---------------------------------------------------------------- session
  newGame() { save.clear(); this.state = createState(); this.begin(true); }
  continueGame() { const s = save.read(); if (!s) return this.newGame(); this.state = s; this.begin(false); }
  begin(fresh) {
    this.started = true; this.views.mode = this.state.settings.split === 'split' ? 'split' : 'dynamic';
    this.pastimes.load(); this.racing.reset(); this.vehicles.load(); this.traffic.start(); this.settlers.load(); this.npcs.load(); this.workdays.load(); this.moods.load(); this.wildlife.load(); this.economy.load(); this.contracts.load(); this.story.load(); this.quests.load(); this.wayposts.load(); this.almanac.load(); this.chapter2.load(); this.chapter3.load(); this.events.load(); this.dungeon.load(); this.builder.load(); this.homeDecor.load(); this.houses.load(); this.diner.load(); this.projects.load(); this.galleries.load(); this.cottage.load(); this.pets.load(); this.standing.load(); this.asks.load(); this.lives.load(); this.helping.load();
    for (const p of this.players) { this.spawnPlayer(p, fresh); if (!fresh && this.state.story >= 2) { this.playtest.learn(p).done = 1; if (!p.rec.tut) p.rec.tut = { fin: 1 }; } }
    if (fresh) this.story.intro();
    this.autosaveT = 0; this.applyUiScale(); this.audio.setVolume(this.state.settings.sfx ?? 0.8); this.audio.setMusic(this.state.settings.music ?? 0.6); applyKb1(this.state.settings.keys);
    bus.emit('started');
  }
  /** Title screen hands us source ids for each joined slot. */
  addPlayer(slot, source) {
    const def = PLAYABLE[slot];
    let rec = this.state.players[slot];
    if (!rec) { rec = newPlayerRecord(def); this.state.players[slot] = rec; }
    const p = new Player(this, slot, def, rec, source);
    this.players[slot] = p;
    this.huds[slot] = new HUD(this.ui, p);
    if (this.started) this.spawnPlayer(p, true);
    return p;
  }
  spawnPlayer(p, fresh) {
    p.rec = this.state.players[p.slot] || (this.state.players[p.slot] = newPlayerRecord(p.def));
    const r = p.rec;
    if (JSON.stringify(r.look || {}) !== p.lookKey) p.restyle();
    if (!fresh && r.pos && r.loc === 'world') p.teleport(r.pos[0], r.pos[1] + 0.2, r.pos[2], 'world', r.yaw);
    else if (!fresh && r.pos && this.interiors.get(r.loc)) { const it = this.interiors.get(r.loc); p.teleport(it.spawn.x, it.floorY, it.spawn.z, r.loc, Math.PI); }
    else { const [x, z, yaw] = this.spawnPoint(p.slot); p.teleport(x, this.world.height(x, z), z, 'world', yaw); }
    p.checkpoint = [p.pos.x, p.pos.y + 0.5, p.pos.z, p.loc];
  }
  /** Player 2 leaving: let go of everything first, so no seat, carry, match, bench or ride is left holding on to them. */
  letGo(p) {
    const tidy = (f) => { try { f(); } catch (e) { console.warn('letGo', e); } };
    if (p.dialog) tidy(() => this.dialogue.close(p));
    if (p.photo) tidy(() => this.photo.close(p));
    if (p.mode === 'vehicle' && p.vehicle) tidy(() => this.vehicles.exit(p));
    if (p.carry) tidy(() => p.dropCarry());
    if (p.court) tidy(() => p.court.end('left'));
    if (p.fishing) tidy(() => this.tools.endFishing(p));
    if (p.benchAt) tidy(() => this.cozy.standUp(p));
    if (p.emote === 'balloon' && this.park && this.park.balloon) tidy(() => { const B = this.park.balloon, r = B.ride; if (r && r.riders.length > 1) { r.riders = r.riders.filter((o) => o !== p); p.emote = null; } else B.land(); }); // the other rider stays up
    if (this.pastimes) tidy(() => { if (this.pastimes.kites[p.slot]) this.pastimes.land(p.slot, true); if (this.pastimes.paint[p.slot]) { const P = this.pastimes.paint[p.slot]; if (P.ea && P.ea.o) P.ea.o.visible = true; p.ch.root.visible = true; delete this.pastimes.paint[p.slot]; } });
    if (p.emote) tidy(() => this.emotes.stop(p));
  }
  removePlayer(slot) { const p = this.players[slot]; if (!p) return; this.letGo(p); this.scene.remove(p.ch.root); this.huds[slot].destroy(); this.players.splice(slot, 1); this.huds.splice(slot, 1); }
  onPad(type, idx) {
    const src = 'pad' + idx;
    const owner = this.players.find((p) => p && p.source === src);
    if (type === 'disconnected' && owner) { owner.lostController = true; this.toast(owner, 'Controller disconnected – press A on any controller (or any key) to reconnect.', 'big'); }
  }
  checkReconnect() {
    const lost = this.players.find((p) => p && p.lostController);
    if (!lost) return;
    const assigned = new Set(this.players.filter((p) => p && !p.lostController).map((p) => p.source));
    const src = this.input.joinPress(assigned);
    if (src) { lost.source = src; lost.lostController = false; this.toast(lost, 'Controller connected.'); }
  }

  // ---------------------------------------------------------------- helpers used by systems
  get hour() { return this.state.hour; }
  isNight() { const h = this.state.hour; return h < 6 || h >= 19.5; }
  toast(p, text, kind) { const targets = p ? [p] : this.players; for (const q of targets) if (this.isHere(q)) this.huds[q.slot].toast(text, kind); }
  /** True if q is still a joined player with a HUD (timers and ambient code can hold a player who has left). */
  isHere(q) { return !!q && this.players[q.slot] === q && !!this.huds[q.slot]; }
  banner(p, title, sub) { const targets = p ? [p] : this.players; for (const q of targets) if (this.isHere(q)) { this.huds[q.slot].banner(title, sub); this.input.rumble(q.source, 0.35, 220); } }
  /** Home comfort: displayed decor plus renovation. 2+ means a restful night. */
  comfort() { const pr = this.state.property; return Math.min(10, pr.decor.length) + 2 * (pr.house || 0) + (this.homeDecor ? this.homeDecor.comfortBonus() : 0) + (this.pets ? this.pets.comfortBonus() : 0); }
  log(text, by) { this.state.log.unshift({ day: this.state.day, hour: this.state.hour, text, by: by ? by.slot : null }); this.state.log.length = Math.min(this.state.log.length, 60); }
  /** Shared news: logs it and tells the *other* player (the finder already got a banner). */
  share(by, text) { this.log(text, by); for (const q of this.players) if (q && q !== by) this.toast(q, '📡 ' + text); }
  addFunds(n, reason) { this.state.funds = Math.max(0, this.state.funds + n); if (reason) this.toast(null, (n >= 0 ? '+' : '−') + '◈' + Math.abs(Math.round(n)) + ' · ' + reason, 'money'); this.audio.sfx(n >= 0 ? 'coin' : 'tick'); }
  groundAt(x, z, y, loc) {
    let g;
    if (loc === 'world') g = this.world.height(x, z);
    else g = this.interiors.baseGround(loc);
    const top = this.world.col.topAt(x, z, y, loc);
    return Math.max(g, top);
  }
  killY(loc) { return loc === 'world' ? -30 : this.interiors.baseGround(loc) - 8; }
  respawn(p) { const [x, z] = this.spawnPoint(p.slot); p.teleport(x, this.world.height(x, z) + 0.5, z, 'world'); }
  /** New players start on the path in front of Brightwater's porch, facing the door (the letter is the first thing to do). */
  spawnPoint(slot) {
    const b = this.world.buildings.home;
    if (!b || !b.door) { const [x, z] = SPAWN.players[slot] || SPAWN.players[0]; return [x, z, -2.3]; }
    const f = b.doorFace || 0, ox = Math.sin(f), oz = Math.cos(f), side = (slot % 2 ? 1.3 : -1.3) * (slot > 1 ? 2 : 1);
    return [b.door.x + ox * 7.5 + oz * side, b.door.z + oz * 7.5 - ox * side, f + Math.PI];
  }
  objectiveFor(p) { const q = this.quests.tracked(p); return q ? `<span class="obj-dot q"></span>${q.text}` : p.rec.followStory ? this.story.objective(p) : ''; } // nothing on screen unless the player chose to follow something
  /** The waypoint for a player. The compass, the waypoint marker and the map all ask several times a frame, so the
   *  answer is kept for a quarter of a second (a new pin shows at once). */
  targetFor(p) {
    const c = p._tgt; if (c && this.time - c.t < 0.25 && this.time >= c.t && c.pin === p.rec.pin && c.fs === p.rec.followStory) return c.v;
    const q = p.rec.pin ? null : this.quests.tracked(p);
    const v = p.rec.pin ? [p.rec.pin.x, p.rec.pin.z] : q ? q.at || null : p.rec.followStory ? this.story.target(p) : null;
    p._tgt = { t: this.time, v, pin: p.rec.pin, fs: p.rec.followStory }; return v;
  }
  partnerOf(p) { return this.players.find((q) => q && q !== p); }
  saveNow(silent) {
    for (const p of this.players) if (p) { p.rec.pos = [p.pos.x, p.pos.y, p.pos.z]; p.rec.loc = p.mode === 'vehicle' ? 'world' : p.loc; p.rec.yaw = p.yaw; }
    this.vehicles.save(); this.npcs.save(); this.wildlife.save();
    const ok = save.write(this.state);
    if (!silent) this.toast(null, ok ? 'Progress saved.' : 'Could not save.', 'save');
  }

  // ---------------------------------------------------------------- frame
  frame(now) {
    const raw = Math.max(0, (now - this.last) / 1000), dt = Math.min(0.05, raw); this.last = now; this.time += dt; // the first frame's timestamp can predate start-up: never step backwards
    this.quality.update(raw);
    this.input.poll(dt);
    if (!this.started) { this.title.update(dt); this.renderTitle(dt); return; }
    // inputs → players
    for (const p of this.players) if (p) { p.input = this.input.state(p.source); if (p.input.pressed && (p.input.pressed.act || p.input.pressed.jump || p.input.pressed.tool)) this.actor = p; }
    this.checkReconnect(); this.title.lateJoin();
    // desktop mouse: captured for camera only while the keyboard player is free to move; menus get the cursor back
    const kp = this.players.find((p) => p && p.source === 'kb1');
    const st0 = this.state.settings;
    this.input.mouseSens = st0.mouseSens ?? 1; this.input.rumbleOff = st0.rumble === false;
    this.input.wantPointer = () => !!kp && st0.mouseCapture !== false && !kp.menuOpen && !kp.dialog;
    if (document.pointerLockElement && (!kp || kp.menuOpen || kp.dialog)) this.input.releasePointer();
    // solo (or both players) in the device: the world waits
    const live = this.players.filter(Boolean);
    this.paused = live.length > 0 && st0.pauseMenu !== false && live.every((p) => p.menuOpen);
    for (const p of live) this.playtest.track(p, dt);
    this.playtest.tick(dt);
    const st = this.state;
    if (this.paused) {
      this.device.update(dt); this.dialogue.update(dt);
      for (const p of this.players) if (p) p.update(dt);
      this.render(dt); return;
    }
    // global time: 1 real second = 1 game minute
    st.hour += dt / 60 * (this.timeScale || 1);
    if (st.hour >= 24) { st.hour -= 24; st.day++; bus.emit('newDay', st.day); }
    this.weather.update(dt); this.seasons.update(dt); this.festivals.update(dt); this.rain.update(dt);
    this.light.setTime(st.hour); this.light.skyU.time.value = this.time;
    this.world.terrain.waterU.time.value = this.time; this.world.terrain.setSea(WORLD.seaLevel); this.world.terrain.waterU.night.value = this.light.state.night;
    // menus first (they consume their player's input)
    this.device.update(dt); this.dialogue.update(dt); this.photo.update(dt);
    for (const p of this.players) if (p) p.update(dt);
    this.vehicles.update(dt); this.traffic.update(dt); this.npcs.update(dt); this.racing.update(dt); this.travellers.update(dt); this.wildlife.update(dt); this.economy.update(dt); this.contracts.update(dt);
    this.story.update(dt); this.quests.update(dt); this.kitchen.update(dt); this.almanac.update(dt); this.garden.update(dt); this.emotes.update(dt); this.chapter2.update(dt); this.treasure.update(dt); this.events.update(dt); this.tools.update(dt); this.dungeon.update(dt); this.interiors.update(dt);
    this.audio.update(dt, this); this.sounds.update(dt); this.chatter.update(dt); this.builder.update(dt); this.homeDecor.update(dt); this.houses.update(dt); this.diner.update(dt); this.cozy.update(dt); this.park.update(dt); this.friends.update(dt); this.parties.update(dt); this.collect.update(dt); this.crafting.update(dt); this.galleries.update(dt); this.market.update(dt); this.pastimes.update(dt); this.onlookers.update(dt); this.townLife.update(dt); this.lives.update(dt); this.workdays.update(dt); this.gatherings.update(dt); this.homelife.update(dt); this.squabbles.update(dt); this.petLife.update(dt); this.herds.update(dt); this.shops.update(dt); this.works.update(dt); this.moods.update(dt); this.habits.update(dt); this.notice.update(dt); this.helping.update(dt); this.evenings.update(dt); this.seaside.update(dt); this.together.update(dt); this.raising.update(dt); this.twins.update(dt); this.pois.update(dt); this.invites.update(dt); this.moving.update(dt); this.groves.update(dt); this.anglers.update(dt); this.reactions.update(dt); this.animals.update(dt); this.rainbow.update(dt); this.roadLife.update(dt); this.dropIns.update(dt); this.chronicle.update(dt); this.asks.update(dt); this.reminders.update(dt); this.tutorial.update(dt);
    if (this.touch) { const tp = this.players.find((q) => q && q.source === 'touch'); this.touch.setDriving(!!(tp && tp.mode === 'vehicle' && tp.vehicle && tp.vehicle.seat === 0 && !tp.menuOpen && !tp.dialog)); } this.chapter3.update(dt); this.npcPets.update(dt); this.jobs.update(dt); this.cottage.update(dt); this.pets.update(dt); this.forage.update(dt); this.skills.update(dt); this.mail.update(dt); this.nav.update(dt);
    this.autosaveT += dt; if (this.autosaveT > 90) { this.autosaveT = 0; this.saveNow(true); }
    this.render(dt);
  }
  render(dt) {
    this.glow.update(dt);
    const ps = this.players.filter(Boolean);
    { const pts = ps.filter((p) => p.loc === 'world').map((p) => p.pos); if (pts.length) { const far = this.scene.fog ? this.scene.fog.far : 900; this.world.vegCull.update(pts, false, far); this.world.cullStatic(pts, far); } this.life.update(this.paused ? 0 : dt, pts); }
    const views = this.views.update(dt, ps, this.world, this.W, this.H);
    const r = this.renderer;
    const pr = r.getPixelRatio();
    r.setScissorTest(true);
    // split screen with both of you close together: one shadow pass centred between you serves both views
    const SM = r.shadowMap, autoSM = SM.autoUpdate, dueSM = autoSM || SM.needsUpdate;
    let shared = null;
    if (views.length > 1) {
      const a = views[0].player, b = views[1].player;
      if (a && b && a.loc === b.loc && Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 22) shared = { x: (a.pos.x + b.pos.x) / 2, y: (a.pos.y + b.pos.y) / 2, z: (a.pos.z + b.pos.z) / 2 };
      SM.autoUpdate = false;
    }
    let vi = 0;
    for (const v of views) {
      if (views.length > 1) SM.needsUpdate = shared ? vi === 0 && dueSM : true; // apart: each view needs its own map
      vi++;
      v.cam.aspect = v.w / v.h;
      // a tall view (phone held upright, or half of a split screen) would see a slim slice of the room: widen the
      // lens until it sees at least as much side to side as a 6:5 view does, up to 75 degrees outside and 68 in a room, where a
      // wider lens starts to see past the walls. Photo mode keeps its zoom.
      if (!(v.player ? v.player.photo : v.players.some((q) => q.photo))) v.cam.fov = v.cam.aspect >= 1.2 ? 55 : Math.min((v.player || v.players[0]).loc === 'world' ? 75 : 68, 2 * Math.atan(0.6247 / v.cam.aspect) * 180 / Math.PI);
      v.cam.updateProjectionMatrix();
      r.setViewport(v.x, v.y, v.w, v.h); r.setScissor(v.x, v.y, v.w, v.h);
      const focus = v.player ? v.player.pos : v.players[0].pos;
      const loc = v.player ? v.player.loc : v.players[0].loc;
      if (shared) this.light.focus(shared.x, shared.y, shared.z); else this.light.focus(focus.x, focus.y, focus.z);
      this.light.setIndoor(loc === 'world' ? false : loc === 'dungeon' || loc === 'grotto' ? 'cave' : 'room');
      this.rain.place(v.cam, this.weather.now.rain, loc === 'world', this.light.state.night, this.weather.snowing() ? 1 : 0);
      this.interiors.cutaway(loc, v.cam.position);
      if (this.reactions && this.reactions.perView) this.reactions.perView(v.cam);
      // a room or cave view skips the whole outdoor map (terrain, buildings, trees, ground cover). The rooms sit far
      // off the map but still inside the camera's reach, so without this a phone drew the town behind the walls.
      const wr = this.world.root, outside = wr.visible; if (loc !== 'world') wr.visible = false;
      if (loc === 'world') { const S = v.player ? [v.player] : v.players; seePast(S[0].pos, S[1] && S[1].pos); } else seePast();
      const mode = loc === 'world' ? 'world' : this.interiors.list[loc] ? 'room' : 'plain'; if (mode !== 'plain') this.glow.beams(this.volume, loc, this.interiors.list[loc]);
      this.volume.render(this.scene, v.cam, v, mode, this.light.sun);
      wr.visible = outside;
    }
    SM.autoUpdate = autoSM;
    this.photo.capture(views);
    // HUD layout
    if (views.length === 1 && views[0].players) ps.forEach((p, i) => this.huds[p.slot].layout(views[0], i, this.H));
    else for (const v of views) this.huds[v.player.slot].layout(v, undefined, this.H);
    for (const p of ps) { this.huds[p.slot].update(this); this.huds[p.slot].waypoint(this, views.find((v) => v.player === p) || views[0]); }
    this.device.layout(views, this.H); this.dialogue.layout(views, this.H);
    // phone/tablet: the touch controls show only while someone plays by touch (two controllers: no thumbsticks drawn
    // over the split screen), and with a partner on a controller they sit over the touch player's own half
    if (this.touch) {
      const tp = ps.find((q) => q.source === 'touch'), w = this.touch.wrap;
      if (w.classList.contains('on') !== !!tp) w.classList.toggle('on', !!tp);
      const v = tp && views.length > 1 ? views.find((x) => x.player === tp) : null;
      const r = v ? { x: v.x, y: this.H - v.y - v.h, w: v.w, h: v.h } : { x: 0, y: 0, w: this.W, h: this.H }, key = `${r.x},${r.y},${r.w},${r.h}`;
      if (this.touch.key !== key) { this.touch.key = key; this.touch.rect = v ? r : null; Object.assign(w.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', right: 'auto', bottom: 'auto' }); }
    }
    if (this.splitLine) {
      const on = views.length === 2;
      this.splitLine.style.display = on ? 'block' : 'none';
      if (on) { const v = views[1]; const portrait = v.w === this.W; Object.assign(this.splitLine.style, portrait ? { left: '0', top: (this.H - v.y - v.h + v.h) + 'px', width: '100%', height: '4px' } : { left: v.x - 2 + 'px', top: '0', width: '4px', height: '100%' }); }
    } else { this.splitLine = document.createElement('div'); this.splitLine.className = 'split-line'; this.ui.appendChild(this.splitLine); }
  }
  renderTitle(dt) {
    const r = this.renderer;
    r.setScissorTest(false); r.setViewport(0, 0, this.W, this.H);
    const cam = this.title.cam; cam.aspect = this.W / this.H; cam.updateProjectionMatrix();
    this.light.setTime(this.title.hour); this.light.focus(cam.position.x, 0, cam.position.z - 20);
    this.world.terrain.waterU.time.value = this.time;
    this.npcs.update(dt); this.wildlife.update(dt);
    this.world.vegCull.update([{ x: 10, z: 10 }]);
    this.life.update(dt, [{ x: cam.position.x, z: cam.position.z }]);
    r.render(this.scene, cam);
  }
}
