// Title, the opening, death and waking. Owner: marchetti.
import * as THREE from 'three';
import { G, POI, now, clamp, lerp, dist, yawTo, on, emit } from './state.js';
import { consume, clearInput } from './input.js';
import { spawn, hurt } from './player.js';
import { despawn } from './enemies.js';
import { heightAt } from './world.js';
import { executePlayer, resetBosses } from './bosses.js';
import { unlock, sfx } from './audio.js';
import * as build from './build.js';
import * as survival from './survival.js';
import * as husks from './husks.js';
import * as save from './save.js';
import * as net from './net.js';
import * as hud from './hud.js';

const T = document.getElementById('title'), look = new THREE.Vector3(), eye = new THREE.Vector3();
let scene = null, quiet = 0, wasNight = false, nag = 0, hooked = 0;
const keys = (k, t) => (G.touch ? t : k);

// ---- title ----
// Our own stencil letters, so the name looks the same with or without web fonts. The O is the signal.
const LOGO = '<svg class="logo" viewBox="0 0 560 100" role="img" aria-label="HOMING" fill="none" stroke="currentColor" stroke-width="19" stroke-miterlimit="2"><path d="M10 0V42M10 58V100M66 0V100M26 50H50M124 10H118L98 30V70L118 90H124M140 10H146L166 30V70L146 90H140M198 0V100M196 -14L239 64L282 -14M280 0V100M322 0V42M322 58V100M364 0V100M356 -20L436 120M428 0V100M548 24L534 10H490L470 30V42M470 58V70L490 90H532L546 76V54H514"/><path class="signal" d="M132 38V62"/></svg>';
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const clock = (t) => { const d = new Date(t), h = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; return now() - t > 20 * 3600e3 ? `${d.toLocaleDateString(undefined, { weekday: 'short' })} ${h}` : h; };
const span = (ms) => { const h = ms / 3600e3, m = Math.max(1, Math.round(ms / 60e3)); return h < 1 ? `${m} minute${m > 1 ? 's' : ''}` : h < 1.5 ? 'an hour' : h < 48 ? `${Math.round(h)} hours` : `${Math.round(h / 24)} days`; };
const COUNT = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
function merge(lines) {                                // four plates falling is one line, not four
  const out = [];
  for (const l of lines) {
    const last = out.find((q) => q.s === l.s && /^(It broke|A |The bulk)/.test(l.s)); if (last) last.n++; else out.push({ ...l, n: 1 });
  }
  return out.map((l) => (l.n === 1 ? l : { t: l.t, s: l.s.replace(/\ba (\w+ ?\w*?)( came|$)/i, (_, what, end) => `${COUNT[l.n] || l.n} ${what}s${end}`).replace(/^./, (c) => c.toUpperCase()) }));
}
function title() {
  T.replaceChildren(); T.hidden = false; const known = G.flags.started, h1 = el('h1'); h1.innerHTML = LOGO; T.append(h1);
  if (known) {
    const box = el('div', '', 'log'), lines = merge(save.away.lines).slice(-6);
    box.append(el('p', save.away.ms > 120e3 ? `You were gone ${span(save.away.ms)}.` : 'You were barely gone.', 'gone'));
    for (const l of lines) { const r = el('p'); r.append(el('b', clock(l.t)), el('span', l.s)); box.append(r); }
    if (!lines.length && G.hearth) box.append(el('p', G.hearth.fuel > 0 ? 'The reactor is still running. Nothing got in.' : 'The reactor is cold. Nothing got in yet.'));
    const n = husks.mine.length; if (n) box.append(el('p', n === 1 ? 'One of you is still out there.' : `${n} of you are still out there.`, 'amber'));
    T.append(box);
  } else T.append(el('p', 'When you die here, your body gets up and walks home.', 'tag'));
  const b = el('button', known ? 'Suit up' : 'Wake up'); b.id = 'start'; b.onclick = start; T.append(b);
}
export function init() {
  title(); on('reloaded', () => { if (G.mode === 'title') title(); });
  addEventListener('keydown', (e) => { if (G.mode === 'title' && (e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); start(); } });
  on('playerDied', died);
  on('enemyDied', ({ enemy }) => { if (step() === 0 && enemy.kind !== 'husk') go(1); });
  on('home', ({ x, z }) => { if (!G.flags.sawMast) { G.flags.sawMast = 1; mastShot(x, z); } });
  on('huskDown', ({ own }) => { if (own && step() === 4) go(5); save.note(own ? 'You put your own body down' : 'You put a stranger\'s body down'); });
  on('huskArrive', () => { save.note('Your body reached the reactor and let itself in'); hud.toast('Your body is home. It is taking the place apart.', 5); });
  on('huskTaken', (k) => hud.toast(`${k.name} put your body down. Most of what it carried is theirs.`, 5));
  on('habit', ({ text }) => hud.toast(text, 4.5));
  on('overdraw', () => { hud.overdrew(); if (!G.flags.toldOverdraw) { G.flags.toldOverdraw = 1; hud.toast('Out of breath. That swing burned fuel from your reactor.', 5); } });
  on('hearthOut', () => hud.toast('Your reactor has gone cold. The hull plate will start to fall.', 5));
  on('bossPhase', ({ name }) => hud.toast(name ? `It has learned ${name}'s habits, and picked up their tool.` : 'It is not finished.', 5));
  on('bossOpen', () => { if (!G.flags.toldOpen) { G.flags.toldOpen = 1; hud.toast('The cab is down. Hit it now.', 3); } });
  on('bossDied', ({ id }) => { const f = id === 'ferryman'; save.note(f ? 'You brought down the Ferryman. The gate opened for everyone.' : 'You shut down the First Home'); hud.toast(f ? 'The Ferryman is down. The gate stands open to everyone for a day.' : 'The first of them can rest.', 6); G.flags[id] = 1; });
}
export function start() {
  if (G.mode !== 'title') return;
  unlock(); T.hidden = true; clearInput();
  if (!G.flags.started) { G.flags.started = 1; G.flags.step = 0; G.mode = 'play'; spawn(POI.pod.x, POI.pod.z, Math.PI); emit('wake', {}); }
  else { const at = restPoint(); G.mode = 'play'; survival.applyLevels(true); spawn(at.x, at.z, at.yaw); emit('wake', at); }
  survival.setWeapon(G.weapon); save.write();
}
function restPoint() {
  const l = POI.lamps.find((q) => q.id === G.flags.restAt), h = l || G.hearth || POI.pod, a = husks.nearestMine();
  const yaw = a && !l && dist(h, a.at) > 5 ? yawTo(h, a.at) : yawTo(h, POI.mast), off = h === POI.pod ? 0 : 2.3;   // beside the reactor, so it never blocks the view
  return { x: h.x + Math.cos(yaw) * off + Math.sin(yaw) * off * 0.4, z: h.z - Math.sin(yaw) * off + Math.cos(yaw) * off * 0.4, yaw };
}

// ---- the opening, one line at a time ----
const step = () => G.flags.step ?? 0;
function go(n) { if (n <= step()) return; G.flags.step = n; sfx('step'); quiet = 0; save.write(); }
export const SITES = [[8, 132], [-14, 128], [26, 128], [-34, 126], [40, 138], [-8, 140], [18, 146], [-26, 142], [-42, 136], [30, 146]];
function site() {                                     // everyone is offered a different patch of the same shore
  if (G.flags.site === undefined) { let h = 0; for (const c of G.uid) h = (h * 33 + c.charCodeAt(0)) >>> 0; G.flags.site = h % SITES.length; }
  const [x, z] = SITES[G.flags.site]; return { x, z };
}
function opening() {
  const p = G.player, s = step(); hud.mark('goal');
  const goal = (q, text, y = 2.4) => hud.mark('goal', q.x, heightAt(q.x, q.z) + y, q.z, text);
  if (s === 0) {
    const near = G.enemies.some((e) => !e.dead && dist(e, p) < 8);
    hud.hint(near || quiet > 5 ? keys('Click or J to cut. Space rolls through a blow.', 'Curved stroke cuts. The loop rolls through a blow.') : keys('WASD to walk, mouse to look', 'Left thumb walks, right side looks'));
  } else if (s === 1) {
    if (G.scrap >= 20) return go(2);
    const n = survival.nodes.filter((q) => q.left && q.kind === 'scrap').sort((a, b) => dist(a, p) - dist(b, p))[0];
    hud.hint(`Cut scrap from the wrecks. ${G.scrap} of 20`); if (n) goal(n, 'Wreck', 1.8);
  } else if (s === 2) {
    const q = site(), d = dist(q, p); goal(q, 'Good ground', 1.2); hud.hint(d < 5 ? '' : 'Find a place to come home to');
    if (d < 5) { hud.prompt('Set your reactor here   20 scrap'); if (consume('use')) { if (G.scrap < 20) { hud.toast('Needs 20 scrap'); return; } G.scrap -= 20; hud.prompt(''); go(3); build.setHearth(q.x, q.z); } }
  } else if (s === 3) {
    if (G.flags.firstDeath) return go(husks.mine.length ? 4 : 5);
    hud.hint('The reactor needs cells. The crane yard is full of them.'); goal(POI.yard, 'Crane yard', 6);
    if (dist(p, POI.yard) < POI.yard.r - 3 && !hooked) { hooked = 5; hud.hint(''); executePlayer(); }
  } else if (s === 4) {
    if (!husks.mine.length) return go(5); hud.hint('It has your cutter and everything you carried. Go and meet it.');
  } else if (s === 5) {
    const n = build.base?.pieces.length || 0; if (n >= 4 || !build.base) return go(6);
    if (!build.nearHome(p)) goal(build.base, 'Reactor', 3);
    hud.hint(G.building ? `Close the hull around the reactor. ${n} of 4` : G.scrap < 6 ? 'Hull plate keeps the cold out. Cut more scrap.' : keys('Press B near your reactor to build', 'The hammer builds, near your reactor'));
  } else if (s === 6) { hud.hint(quiet < 12 ? 'Cells feed the reactor. Fuel holds the hull up while you are away.' : 'The Ferryman still has the yard. Beat it and the far gate opens.'); if (quiet > 26) { hud.hint(''); go(7); } }
  else hud.hint('');
}

// ---- the Mast turns its light to you ----
function mastShot(x, z) {
  G.mode = 'cine'; const g = heightAt(x, z), from = G.camera.position.clone(), a = yawTo(POI.mast, { x, z });
  scene = { t: 0, end: 4.2, run(t) {
    const k = clamp(t / 1.6), e = k * k * (3 - 2 * k), m = 0.12 + 0.35 * e; eye.set(x + Math.sin(a + 0.35) * 9, g + 1.7, z + Math.cos(a + 0.35) * 9);
    G.camera.position.lerpVectors(from, eye, e); look.set(lerp(x, POI.mast.x, m), lerp(g + 1.5, g + 21, e), lerp(z, POI.mast.z, m)); G.camera.lookAt(look);
  }, done() { G.mode = 'play'; hud.toast('The Mast knows where you live now.', 4); } };
}

// ---- death. No fade: you watch it get up. ----
function died({ from }) {
  const p = G.player, first = !G.flags.firstDeath, hold = first ? 2.6 : 1.5;
  hooked = 0; build.toggleBuild(false); hud.closeMenu(); G.mode = 'cine'; hud.hint(''); hud.prompt(''); hud.mark('goal'); hud.mark('body'); clearInput();
  G.flags.firstDeath = 1; G.flags.deaths = (G.flags.deaths || 0) + 1; if (first) { G.scrap += 14; G.flags.restAt = 'hearth'; }   // it always has something worth taking back
  const rec = husks.fall(p.x, p.z, hold); husks.faceFrom(rec.id, p.yaw); net.reportDeath(rec);
  save.note(from?.huskId ? 'You were killed by a body' : from?.kind === 'ferryman' ? 'You died under the Ferryman' : from ? 'You died on the flats' : 'You froze'); save.write();
  const g = heightAt(p.x, p.z), dest = { x: rec.x1, z: rec.z1 }, home = yawTo(p, dest), c0 = G.camera.position.clone(), o = { x: p.x, z: p.z }, tall = G.camera.aspect < 0.8 ? 1.45 : 1;
  const crowd = G.enemies.filter((e) => e.placed && dist(e, p) < 16);
  let gone = false; look.set(p.x, g + 0.6, p.z);
  scene = { t: 0, end: hold + husks.RISE + (first ? 4.6 : 1.6), run(t, dt) {
    for (const f of crowd) f.fade = Math.max(0, 1 - clamp((t - hold + 1.4) / 0.9));            // this shot belongs to the body: everything else steps out of it
    if (crowd.length && t > hold - 0.4) for (const f of crowd.splice(0)) despawn(f);
    if (!gone && t > hold - 0.3) { gone = true; p.hidden = true; sfx('huskRise', o); }
    const w = husks.where(rec.id) || o, up = clamp((t - hold) / husks.RISE), after = Math.max(0, t - hold - husks.RISE), e = up * up * (3 - 2 * up);
    const ang = home + Math.PI * (0.62 + 0.34 * clamp(after / 2.5)), r = lerp(4.2, 3.6, e) * tall + after * 0.35;
    eye.set(w.x + Math.sin(ang) * r, g + lerp(0.8, 1.5, e) + after * 0.12, w.z + Math.cos(ang) * r); eye.y = Math.max(eye.y, heightAt(eye.x, eye.z) + 0.4);
    if (t < 0.9) G.camera.position.lerpVectors(c0, eye, clamp(t / 0.9) ** 2); else G.camera.position.lerp(eye, 1 - Math.exp(-3.5 * dt));
    const k = 1 - Math.exp(-4 * dt); look.x += (w.x + Math.sin(home) * after * 1.4 - look.x) * k; look.y += (g + lerp(0.5, 1.5, e) - look.y) * k; look.z += (w.z + Math.cos(home) * after * 1.4 - look.z) * k; G.camera.lookAt(look);
    if (!first && t > 1.2 && (consume('light') || consume('use') || consume('dodge'))) this.end = 0;
  }, done() { p.hidden = false; wake(rec, first); } };
}
function wake(rec, first) {
  const t = now(); if (rec.t0 > t) rec.t0 = t;
  const far = dist({ x: rec.x0, z: rec.z0 }, { x: rec.x1, z: rec.z1 }) - 36;
  if (first && G.hearth && far > 0) rec.t0 = t - far / 1.2 * 1000;                       // the first one is already well up the road
  husks.dirty.husks = true; resetBosses(); survival.applyLevels(true); G.cold = 0;
  const at = restPoint(); G.mode = 'play'; spawn(at.x, at.z, at.yaw); emit('wake', at); sfx('wake'); quiet = 0;
  if (first) { if (G.hearth) G.flags.step = 4; hud.toast(G.hearth ? 'You woke at home. You are also on the road.' : 'You woke up. So did your body.', 5); }
  save.write();
}

export function update(dt, real) {
  quiet += real;
  if (G.mode === 'title') { const a = performance.now() * 0.00004, h = heightAt(POI.pod.x, POI.pod.z); G.camera.position.set(POI.pod.x + 7 + Math.sin(a) * 2, h + 1.5, POI.pod.z + 13); G.camera.lookAt(POI.pod.x - 6 + Math.sin(a * 2) * 2, h + 24, 40); return; }
  if (scene) { const s = scene; s.from ??= performance.now(); s.t = (performance.now() - s.from) / 1000; if (s.t >= s.end) { scene = null; s.done(); } else s.run(s.t, dt); return; }
  if (G.mode !== 'play') return;
  opening();
  if (hooked > 0 && (hooked -= dt) <= 0 && !G.player.dead) { G.player.invuln = false; hurt(9999, { kind: 'ferryman', x: POI.yard.x, z: POI.yard.z }); return; }
  const m = husks.nearestMine();
  if (m && !G.enemies.some((e) => e.huskId === m.h.id)) hud.mark('body', m.at.x, heightAt(m.at.x, m.at.z) + 2.2, m.at.z, 'Your body'); else hud.mark('body');
  const dark = G.night > 0.4; if (dark && !wasNight && step() > 3) hud.toast('Night. The cold comes up off the salt. Stay near power.', 5); wasNight = dark;
  if (G.cold > 0.75 && (nag -= dt) < 0) { nag = 12; hud.toast('Your suit is freezing. Find a reactor or a beacon.'); }
}
