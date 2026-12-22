// DEV MODE (Settings > Developer): a sandbox for testing on top of a real save. Turning it on saves the real
// game where it stands, then every later save goes to a separate dev slot, so nothing done in dev mode (forms
// unlocked, story skipped, teleports) ever touches the real save. Turning it off reloads the page into the
// real save, right where Kip was. It isn't remembered between visits: a fresh page is always the real game.
import { PLACES } from './places.js';
import { DISTRICTS } from './districts.js';

export const DEV_SUFFIX = '-dev';
// a few spots worth jumping to that aren't places on the map
const SPOTS = [
  ['Moe\'s Doorbell Emporium', -25.5, 0.05, -15, -Math.PI / 2],
  ['Nana\'s bench (the fountain)', 7.5, 0.05, 12.5, Math.PI],
  ['Park hoops court', 38, 0.05, 25, 0],
  ['Skatepark deck (drop-in)', 21.7, 2.85, 0, Math.PI / 2],
];
// story chapters: sets everything before it as done, then starts it (js/act3.js)
const CHAPTERS = [['Act 3: the Gilding', 'gold'], ['Act 3: the contract', 'offer'], ['Act 3: the Crown ceremony', 'crown'], ['Act 3: Kip alone (the chase)', 'chase'], ['Act 3: Nana\'s story', 'reveal'], ['Act 3: favours', 'rally'], ['Act 3: the gate', 'gate'], ['Finale: the Ironworks', 'works'], ['Finale: Clanky Reborn', 'clanky'], ['Finale: phase two (Moxie\'s back)', 'clanky2'], ['The ending', 'end'], ['After the story: the Night Shift', 'shift'], ['Credits', 'credits']];
const FORMS = ['rubber', 'heavy', 'sticky', 'crystal'];

export class Dev {
  constructor(game) { this.g = game; this.on = false; }

  enable() {
    const g = this.g; if (this.on) return;
    if (g.state === 'menu') { g.hud.toast('Start or continue a game first, then turn dev mode on from the pause menu\'s Settings.', '', { now: true }); return; }
    g.save(); // the real game, saved where it stands: this is what turning dev mode off comes back to
    this.on = true;
    document.body.classList.add('dev');
    this.unlockAll(true);
    g.save(); // the first save to the dev slot
    g.hud.toast('DEV MODE on. Your real save is set aside: nothing here touches it.', 'good', { now: true });
    this.sync();
  }
  // back to the real game: reload into it (a reload is the only way to put back everything dev mode changed:
  // enemies scrapped, story skipped, the world's state)
  disable() {
    if (!this.on) return;
    this.on = false;
    try { localStorage.removeItem(this.g.saveKeyBase + DEV_SUFFIX); } catch (_) { /* storage unavailable */ }
    try { location.hash = 'resume'; } catch (_) { /* sandboxed */ }
    try { (this.g._reload || (() => location.reload()))(); } catch (_) { /* blocked */ }
  }
  toggle() { if (this.on) this.disable(); else this.enable(); }

  unlockAll(quiet = false) {
    const g = this.g, P = g.player;
    for (const f of FORMS) P.unlocked[f] = true;
    if (g.skate?.s) g.skate.s.wins = Math.max(1, g.skate.s.wins || 0); // the hover deck
    g.unlockedHoodies = 99;
    P.hearts = P.maxHearts; g.hud.hearts?.(P.hearts, P.maxHearts);
    g.hud.forms(P.mode, P.unlocked);
    if (!quiet) { g.hud.toast('Every form, the hover deck and every hoodie unlocked', 'good', { now: true }); g.save(); }
  }
  // skip the opening, the First Day and Moe's first call: straight to the open city
  skipIntro() {
    const g = this.g;
    if (g.dlg) g.endDialog();
    if (g.cine?.on) g.cine.skip?.();
    const O = g.opening; if (O) { O.line = false; O.cine = false; O.callT = 0; O.fadeT = 0; O.fadeIn = true; } // a pending fade into the line too
    document.body.classList.remove('fading', 'cine'); g.moxie.group.visible = true;
    g.missions.s.intro = Math.max(1, g.missions.s.intro || 0);
    if (g.firstday) { g.firstday.s.done = true; g.firstday.on = false; g.firstday.group.visible = false; }
    g.player.locked = false;
    g.hud.toast('Intro and First Day skipped', 'good', { now: true });
    g.save();
  }
  addBolts() { const g = this.g; g.boltCount = (g.boltCount || 0) + 999; g.hud.toast('+999 bolts', 'good', { now: true }); g.save(); }
  sky() { const g = this.g; g.tod.set(g.tod.mode === 'night' ? 'dusk' : 'night'); g.save(); }

  // jump anywhere: the same landing the City Map's travel uses (checkpoint moves too)
  teleport(x, y, z, yaw, name) {
    const g = this.g, P = g.player;
    if (g.dlg) g.endDialog();
    g.pause(false);
    g.combo.reset?.();
    P.pos.set(x, y + 0.02, z); P.vel.set(0, 0, 0); P.yaw = yaw; P.state = 'air'; P.vertAir = false; P.transferring = false; P.launchCol = null; P.carrying = false;
    P.checkpoint.set(x, y + 0.05, z); P.checkYaw = yaw;
    const M = g.moxie; if (M && M.state !== 'ridden' && M.state !== 'stuck') { M.state = 'follow'; M.pos.set(x + 1.5, y + 1, z); M.vel?.set(0, 0, 0); }
    g.camRig.talk = null;
    g.places?.hide(); if (g.places) g.places.cur = null; // the old place's card goes; the new place's shows
    g.camRig.snap(P);
    g.hud.toast(name, '', { now: true });
  }
  chapter(k, name) {
    const g = this.g, A = g.act3, M = g.missions.s, G = g.gilding; this.skipIntro(); this.unlockAll(true); g.pause(false);
    if (A.solo) A.freeMoxie(); A.chase = A.run = A.say = null; A.ring.visible = false; g.works.clanky.leave(); g.works.clanky.phase = 'wait'; g.works.clanky.mercy = 0; g.hud.challenge(false);
    Object.assign(M, { moe: 'done', tower: 'done', galleria: 'done', giltCard: true, giltMet: true, playgroundHint: 2, act: 3 }); g.lux.s.got = true; g.boss.s.beaten = true; g.boss.s.met = true; g.boss.reset(); G.end(); G.s = { on: false, done: {}, got: {}, pts: {} };
    A.s = { step: '', offer: '', fav: {}, prog: {}, valves: {}, falls: 0, kept: null, loaner: false }; const late = ['chase', 'reveal', 'rally', 'gate', 'works', 'clanky', 'clanky2', 'end'].includes(k); if (late || k === 'crown') g.crown.s.wins = Math.max(1, g.crown.s.wins || 0); if (late) { A.takeMoxie(); g.tod.set('night', true); A.s.offer = 'walked'; } else if (g.tod.mode !== 'dusk') g.tod.set('dusk', true);
    if (['rally', 'gate', 'works', 'clanky', 'clanky2', 'end'].includes(k)) { A.s.loaner = true; A.mask(); } const go = (x, z, yaw = 0) => this.teleport(x, 0.05, z, yaw, name); A.wait = 0;
    if (k === 'gold') go(-14, 6); else if (k === 'offer') { A.go('gilded'); G.begin(true); G.s.done = { plaza: 1, docks: 1 }; G.paint(); go(-14, 14); } else if (k === 'crown') { A.go('crown'); go(-9, 4); } else if (k === 'chase') { A.go('chase'); go(-5.6, 8.6, Math.PI); } else if (k === 'reveal') { A.go('reveal'); go(5, 12); } else if (k === 'rally') { A.go('rally'); go(5, 12); } else if (k === 'gate') { A.go('gate'); go(-40, -108, Math.PI); }
    else if (k === 'shift') { A.freeMoxie(); A.s.loaner = false; A.s.valves = { 0: 1, 1: 1, 2: 1 }; A.go('done'); g.works.clanky.phase = 'over'; g.tod.dawn = true; g.tod.set('dawn', true); g.shift.refresh(); this.teleport(3200, 0.05, 50, Math.PI, name); }
    else if (k === 'credits') { A.go('done'); g.tod.dawn = true; g.tod.set('dawn', true); go(5, 12); A.credits(); }
    else { A.go('works'); if (k !== 'works') { A.s.valves = { 0: 1, 1: 1, 2: 1 }; A.s.met = true; } if (k === 'clanky2' || k === 'end') { A.freeMoxie(); A.s.boss = { cage: 0, pads: [0, 0], hits: 2, phase: 2 }; } if (k === 'works') A.enterWorks(); else this.teleport(3200, 0.05, k === 'end' ? -86 : -74, Math.PI, name); if (k === 'end') { A.s.step = 'clanky'; g.works.clanky.phase = 'over'; A.sceneEnding(); } }
    g.hud.forms(g.player.mode, g.player.unlocked);
  }
  targets() {
    const places = [...PLACES].sort((a, b) => a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, ''))).map((q) => [q.name, ...q.go]);
    const districts = DISTRICTS.filter((d) => d.home).map((d) => [d.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) + ' (district)', ...d.home]);
    return [...SPOTS, ...districts, ...places];
  }

  // the Settings button's label, and the pause menu's Dev Menu entry
  sync() {
    const b = document.getElementById('setDev'); if (b) b.textContent = this.on ? 'Dev mode: ON (turn off: back to my real game)' : 'Dev mode: off (turn on)';
    document.body.classList.toggle('dev', this.on);
  }
  render() {
    const el = document.getElementById('devList'); if (!el) return;
    const t = this.targets();
    el.innerHTML = CHAPTERS.map(([n], i) => `<button class="go" data-c="${i}">${n}</button>`).join('') + t.map(([n], i) => `<button class="go" data-t="${i}">${n}</button>`).join('');
    el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { const [n, k] = CHAPTERS[+b.dataset.c]; this.chapter(k, n); }));
    el.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { const [n, x, y, z, yaw] = t[+b.dataset.t]; this.teleport(x, y, z, yaw, n); }));
  }
}
