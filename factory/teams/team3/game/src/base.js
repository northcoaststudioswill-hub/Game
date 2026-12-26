// The base: six pieces, one hearth, raids. Your pieces live in one document owned by you; strangers' bases are
// drawn from theirs, already aged to now, and never written by anybody else.
import { G, on, emit, dist, clamp } from './state.js';
import { db, saveSoon } from './store.js';
import { settle, fightRaid, settleAway, RULES } from './away.js';
import { canBuild, RAID_FROM } from './mapdata.js';
import { addCollider, removeCollider, clearAt } from './collide.js';
import { give, spend } from './player.js';
import { addEcho, removeEcho, recordSentry, scoreRecording } from './echoes.js';
import { spawnEnemy } from './enemies.js';
import { toast, banner } from './hud.js';
import { sfx } from './audio.js';
import { showReport } from './report.js';

const MIN = 60e3;
const REACH = 16, MAX_PIECES = 40, RAID_ONLINE = 9 * MIN, NEAR = 45;
export const PIECES = {
  hearth: { name: 'Hearth', scrap: 30, coolant: 2, hp: 300, hx: .7, hz: .7, h: 1.3, what: 'Claims the ground. Burns coolant, keeps you warm.' },
  wall: { name: 'Wall', scrap: 10, hp: 160, hx: 1.5, hz: .28, h: 2.2, edge: true, what: 'Raiders have to come through it.' },
  door: { name: 'Door', scrap: 15, hp: 130, hx: 1.5, hz: .2, h: 2.2, edge: true, what: 'Opens for you.' },
  recorder: { name: 'Recorder', scrap: 25, coolant: 1, hp: 90, hx: .45, hz: .45, h: 1.2, what: 'Fight the air for nine seconds. That guards the base.' },
  locker: { name: 'Locker', scrap: 20, hp: 120, hx: .7, hz: .4, h: 1.3, what: 'Scrap in here stays when you die.' },
  lamp: { name: 'Lamp', scrap: 6, hp: 40, hx: .2, hz: .2, h: 2.6, what: 'Light, and a little warmth.' },
};
const ORDER = Object.keys(PIECES);
let view = null, build = null, raid = null, tick = 0, busy = false;
const visuals = new Map();                       // id -> {look, piece}

// ---------- looks ----------
const spin = (ry, x, z) => ({ x: x * Math.cos(ry) + z * Math.sin(ry), z: -x * Math.sin(ry) + z * Math.cos(ry) });
function shapeOf(s, ghost) {
  const out = [], c = PIECES[s.type], bad = clamp(1 - s.hp / s.maxHp, 0, 1);
  const p = (shape, x, y, z, sx, sy, sz, mat, extra = {}) => { const o = spin(s.ry, x, z); out.push({ shape, x: s.x + o.x, y, z: s.z + o.z, sx, sy, sz, rx: 0, rz: 0, ...extra, ry: s.ry + (extra.ry || 0), mat: ghost || mat }); };
  if (s.type === 'wall') {
    const h = c.h * (1 - bad * .25);
    p('box', -.98, h / 2, 0, .96, h, .3, 'bone', { rz: bad * .06 }); p('box', 0, h / 2 - bad * .3, .03, .96, h, .3, 'bone', { rz: -bad * .09 }); p('box', .98, h / 2 - bad * .12, 0, .96, h, .3, 'bone', { rz: bad * .04 });
    for (const x of [-1.5, 1.5]) p('box', x, c.h / 2 + .1, 0, .16, c.h + .2, .5, 'steel');
    p('box', 0, .16, 0, 3, .32, .56, 'steel');
  } else if (s.type === 'door') {
    for (const x of [-1.42, 1.42]) p('box', x, 1.25, 0, .22, 2.5, .5, 'steel');
    p('box', 0, 2.45, 0, 3, .22, .46, 'steel');
    if (!s.open) { p('box', -.66, 1.15, 0, 1.28, 2.2, .16, 'bone'); p('box', .66, 1.15, 0, 1.28, 2.2, .16, 'bone'); p('box', 0, 1.15, .1, .1, 2.2, .06, 'lamp'); }
    else { p('box', -1.32, 1.15, -.6, .14, 2.2, 1.2, 'bone'); p('box', 1.32, 1.15, -.6, .14, 2.2, 1.2, 'bone'); }
  } else if (s.type === 'hearth') {
    p('cyl', 0, .14, 0, 1.7, .28, 1.7, 'steel'); p('cyl', 0, .68, 0, .8, .9, .8, s.lit || ghost ? 'lamp' : 'dark'); p('cyl', 0, 1.22, 0, 1.15, .18, 1.15, 'bone');
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; p('box', Math.sin(a) * .62, .68, Math.cos(a) * .62, .14, 1.1, .14, 'bone', { ry: a }); }
  } else if (s.type === 'recorder') {
    p('box', 0, .35, 0, .8, .7, .6, 'bone'); p('cyl', 0, .95, 0, .5, .4, .5, 'steel', { rz: Math.PI / 2 }); p('box', 0, .74, .34, .62, .1, .12, s.rec ? 'echo' : 'dark'); p('box', .42, 1.2, -.1, .06, 1.1, .06, 'steel');
  } else if (s.type === 'locker') {
    p('box', 0, .6, 0, 1.35, 1.1, .72, 'steel'); p('box', 0, 1.2, 0, 1.45, .14, .82, 'bone'); p('box', 0, .62, .38, .1, .8, .05, 'lamp');
  } else { p('box', 0, 1.2, 0, .14, 2.4, .14, 'steel'); p('box', .2, 2.4, 0, .5, .1, .1, 'steel'); p('box', .42, 2.2, 0, .24, .34, .24, 'lamp'); p('box', 0, .08, 0, .5, .16, .5, 'steel'); }
  return out;
}
const lookOf = (s) => [s.type, s.open ? 1 : 0, Math.round(s.hp / s.maxHp * 5), s.rec ? 1 : 0, s.lit ? 1 : 0, s.x, s.z, s.ry].join();
function show(s) {
  const look = lookOf(s), v = visuals.get(s.id);
  if (v && v.look === look) return;
  v?.piece.remove(); visuals.set(s.id, { look, piece: view.addStatic(shapeOf(s)) });
}

// ---------- one structure in the world ----------
const mineBase = () => db.base();
const isMine = (s) => s.owner === G.uid;
function patchPiece(id, patch) {
  const b = mineBase(), p = b?.pieces?.[id]; if (!p) return;
  db.setBase({ pieces: { ...b.pieces, [id]: { ...p, ...patch, v: p.v + 1 } } });
}
function solid(s) {
  const c = PIECES[s.type];
  if (s.type === 'door' && s.open) removeCollider('b:' + s.id); else addCollider('b:' + s.id, { x: s.x, z: s.z, hx: c.hx, hz: c.hz, ry: s.ry, h: c.h });
}
const stay = () => { const b = mineBase(), h = b ? b.fuel / RULES.fuelPerHour : 0; return h < 1 ? `${Math.round(h * 60)} min` : `${Math.floor(h)} h`; };
function label(s) {
  if (!isMine(s) || raid?.paper) return '';
  if (s.hp < s.maxHp * .95 && s.type !== 'door') { const n = fixCost(s); return G.player.scrap >= n ? `Mend ${s.type}, ${n} scrap` : `Mending needs ${n} scrap`; }
  if (s.type === 'hearth') { const f = mineBase()?.fuel || 0; return f > RULES.maxFuel - 1 ? `Hearth full, ${stay()}` : G.player.coolant > 0 ? `Feed hearth, ${stay()} left` : `Hearth, ${stay()} left`; }
  if (s.type === 'door') return s.open ? 'Close' : 'Open';
  if (s.type === 'recorder') return s.rec ? `Record again (${Math.round(s.rec.score)} of 100)` : 'Record a sentry';
  if (s.type === 'locker') { const n = s.scrap || 0; return G.player.scrap > 0 ? `Put away ${G.player.scrap} scrap` : n ? `Take ${n} scrap` : 'Locker, empty'; }
  return '';
}
const fixCost = (s) => Math.max(1, Math.ceil((1 - s.hp / s.maxHp) * PIECES[s.type].scrap * .6));
async function act(s) {
  if (!isMine(s) || busy) return;
  if (s.hp < s.maxHp * .95 && s.type !== 'door') { if (spend({ scrap: fixCost(s) })) { patchPiece(s.id, { hp: s.maxHp }); sfx('build', s); refresh(); } return; }
  if (s.type === 'hearth') {
    const b = mineBase(), n = Math.min(G.player.coolant, Math.floor(RULES.maxFuel - b.fuel));
    if (n > 0 && spend({ coolant: n })) { db.setBase({ fuel: Math.min(RULES.maxFuel, b.fuel + n) }); sfx('hearth', s); toast(`${n} coolant in. It holds for ${stay()}`); refresh(); saveSoon(); }
  } else if (s.type === 'door') { patchPiece(s.id, { open: !s.open }); sfx('door', s); refresh(); }
  else if (s.type === 'locker') {
    const n = G.player.scrap, had = s.scrap || 0;
    if (n > 0) { if (spend({ scrap: n })) { patchPiece(s.id, { scrap: had + n }); toast(`${had + n} scrap in the locker`); } } else if (had) { patchPiece(s.id, { scrap: 0 }); give({ scrap: had }); }
    refresh(); saveSoon();
  } else if (s.type === 'recorder') {
    busy = true; dropSentry(s.id);
    try {
      const samples = await recordSentry();
      if (samples && samples.length >= 40) {
        const score = clamp(+scoreRecording(samples) || 0, 0, 100);
        patchPiece(s.id, { rec: { s: samples.map((n) => Math.round(n * 100) / 100), score, at: Date.now() } });
        toast(score > 65 ? 'That will hold a door' : score > 30 ? 'It will slow them down' : 'Mostly standing about. Swing more');
      } else toast('Recording stopped');
    } catch (e) { console.error('sentry', e); } finally { busy = false; refresh(); }
  }
}
function hit(s, dmg, src) {
  if (!isMine(s) || (src && src.faction && src.faction !== 'foe')) return;
  const hp = Math.max(0, s.hp - dmg); s.hp = hp;
  if (hp > 0) { patchPiece(s.id, { hp }); emit('structure:hit', { s }); refresh(); return; }
  if (s.type === 'hearth') { patchPiece(s.id, { hp: 1 }); db.setBase({ fuel: Math.max(0, (mineBase().fuel || 0) - 2) }); refresh(); return; } // gutted: spills coolant, still yours
  patchPiece(s.id, { hp: 0, deleted: true, rec: null }); emit('structure:lost', { s }); toast(`The ${s.type} is down`); refresh();
}
function dropSentry(id) { if (sentries.delete('sentry-' + id)) removeEcho('sentry-' + id); }
const sentries = new Map();

function add(s) {
  G.structures.set(s.id, s); solid(s); show(s);
  const c = PIECES[s.type];
  if (isMine(s)) {
    G.interact.set('b:' + s.id, { id: 'b:' + s.id, x: s.x, z: s.z, r: 1.5 + c.hx * .4, label: () => (G.structures.has(s.id) ? label(G.structures.get(s.id)) : ''), act: () => act(G.structures.get(s.id)), hold: 0 });
    G.hittables.set(s.id, { id: s.id, x: s.x, z: s.z, r: Math.max(.7, c.hx * .8), faction: 'base', hit: (dmg, src) => { const cur = G.structures.get(s.id); if (cur) hit(cur, dmg, src); } });
  }
}
function drop(id) {
  G.structures.delete(id); G.interact.delete('b:' + id); G.hittables.delete(id); removeCollider('b:' + id);
  visuals.get(id)?.piece.remove(); visuals.delete(id); dropSentry(id);
}

/** Rebuilds the world's structures from the stored documents. Cheap when nothing changed. */
export function refresh() {
  if (!view) return;
  const now = Date.now(), want = new Map();
  for (const { id: owner, mine, doc } of db.bases()) {
    if (!Number.isFinite(doc.x) || !Number.isFinite(doc.z)) continue;
    if (!mine && G.player && Math.hypot(doc.x - G.player.x, doc.z - G.player.z) > 75) continue;
    const b = mine ? doc : settle(doc, Math.min(doc.t || now, now), now).base;
    let n = 0;
    for (const [pid, p] of Object.entries(b.pieces || {})) {
      const c = PIECES[p?.type]; if (!c || p.deleted || !(p.hp > 0) || ++n > MAX_PIECES) continue;
      if (![p.x, p.z, p.ry].every(Number.isFinite) || Math.hypot(p.x - doc.x, p.z - doc.z) > REACH + 6) continue;
      const id = mine ? pid : owner + '.' + pid;
      want.set(id, { id, type: p.type, x: p.x, z: p.z, ry: p.ry, hp: Math.min(p.hp, c.hp), maxHp: c.hp, owner, ownerName: typeof doc.name === 'string' ? doc.name.slice(0, 16) : '', v: p.v, open: !!p.open, scrap: Number.isFinite(p.scrap) ? p.scrap : 0, rec: p.rec && Array.isArray(p.rec.s) ? p.rec : null, lit: b.fuel > 0 });
    }
  }
  for (const id of [...G.structures.keys()]) if (!want.has(id)) drop(id);
  for (const [id, s] of want) {
    const cur = G.structures.get(id);
    if (!cur) { add(s); continue; }
    const moved = cur.open !== s.open; Object.assign(cur, s); show(cur); if (moved) solid(cur);
  }
  // sentries: recordings that stand guard near you
  for (const s of G.structures.values()) {
    const key = 'sentry-' + s.id, near = s.rec && G.player && dist(s, G.player) < 40 && !busy;
    if (near && !sentries.has(key) && s.rec.s.length % 4 === 0 && s.rec.s.length <= 360 && s.rec.s.every(Number.isFinite)) { sentries.set(key, 1); addEcho({ id: key, uid: s.owner, name: s.ownerName, x: s.x, z: s.z, s: s.rec.s.slice(), scrap: 0, coolant: 0, cause: '', at: s.rec.at || now, sentry: true }); }
    else if (!near && sentries.has(key)) dropSentry(s.id);
  }
}

// ---------- building ----------
const right = Math.PI / 2;
function aim(type) {
  const p = G.player, c = PIECES[type], q = Math.round(p.a / right) + (build?.turn || 0), ry = ((q % 4) + 4) % 4 * right;
  const tx = p.x + Math.sin(p.a) * 2.4, tz = p.z + Math.cos(p.a) * 2.4;
  if (!c.edge) return { x: Math.round(tx / 1.5) * 1.5, z: Math.round(tz / 1.5) * 1.5, ry };
  return q & 1 ? { x: Math.round(tx / 3) * 3, z: Math.floor(tz / 3) * 3 + 1.5, ry } : { x: Math.floor(tx / 3) * 3 + 1.5, z: Math.round(tz / 3) * 3, ry };
}
function why(type, at) {
  const b = mineBase(), c = PIECES[type], own = [...G.structures.values()], hearth = own.find((s) => isMine(s) && s.type === 'hearth');
  if (!canBuild(at.x, at.z)) return 'Not here';
  if (type === 'hearth') { if (hearth) return 'You have a hearth already'; if (own.some((s) => !isMine(s) && dist(s, at) < 26)) return 'Somebody lives here'; }
  else if (!hearth) return 'Start with a hearth';
  else if (dist(hearth, at) > REACH) return 'Too far from the hearth';
  if (own.some((s) => Math.hypot(s.x - at.x, s.z - at.z) < (c.edge && PIECES[s.type].edge ? 1.2 : .9))) return 'Something is standing there';
  if (b && own.filter(isMine).length >= MAX_PIECES) return 'Forty pieces is the limit';
  if (!c.edge && !clearAt(at.x, at.z, .4)) return 'Something is standing there';
  if (Math.hypot(G.player.x - at.x, G.player.z - at.z) < (c.edge ? .7 : .9)) return 'You are standing on it';
  if (G.player.scrap < c.scrap) return `${c.scrap - G.player.scrap} scrap short`;
  if (G.player.coolant < (c.coolant || 0)) return `${c.coolant - G.player.coolant} coolant short`;
  return '';
}
export function place(type = build?.type) {
  const c = PIECES[type]; if (!c) return false;
  const at = aim(type), no = why(type, at);
  if (no) { toast(no); sfx('no'); return false; }
  if (!spend({ scrap: c.scrap, coolant: c.coolant || 0 })) return false;
  const id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), now = Date.now();
  const piece = { type, x: at.x, z: at.z, ry: at.ry, hp: c.hp, maxHp: c.hp, v: 1, by: G.uid };
  const b = mineBase(), claim = type === 'hearth' ? { x: at.x, z: at.z, fuel: b?.fuel > 0 ? b.fuel : 2, nextRaid: now + 5 * MIN, t: now } : {};
  db.setBase({ owner: G.uid, name: G.player.name || '', pieces: { ...(b?.pieces || {}), [id]: piece }, ...claim });
  refresh(); sfx('build', at); emit('structure:built', { s: G.structures.get(id) });
  if (type === 'hearth') toast('This ground is yours. Feed the hearth or it falls apart');
  return true;
}
function removeAhead() {
  const p = G.player, at = { x: p.x + Math.sin(p.a) * 1.8, z: p.z + Math.cos(p.a) * 1.8 };
  const s = [...G.structures.values()].filter((o) => isMine(o) && dist(o, at) < 2.2).sort((a, b) => dist(a, at) - dist(b, at))[0];
  if (!s) { toast('Face the piece you want down'); return; }
  if (s.type === 'hearth' && [...G.structures.values()].filter(isMine).length > 1) { toast('Take the rest down first'); return; }
  const back = Math.floor(PIECES[s.type].scrap / 2 * s.hp / s.maxHp) + (s.scrap || 0);
  patchPiece(s.id, { hp: 0, deleted: true, rec: null, scrap: 0 }); give({ scrap: back }); toast(`Taken down. ${back} scrap back`); sfx('build', s); refresh(); saveSoon();
}

function draw() {
  const p = G.player;
  for (const el of build.cards) {
    const c = PIECES[el.dataset.type]; el.classList.toggle('on', el.dataset.type === build.type);
    el.classList.toggle('short', p.scrap < c.scrap || p.coolant < (c.coolant || 0));
  }
  build.what.textContent = PIECES[build.type].what;
}
export function openBuild() {
  if (build || G.mode !== 'play') return;
  const root = document.createElement('div'); root.className = 'c-build'; root.setAttribute('role', 'toolbar'); root.setAttribute('aria-label', 'Build');
  const row = document.createElement('div'); row.className = 'c-cards'; const cards = [];
  ORDER.forEach((type, i) => {
    const c = PIECES[type], b = document.createElement('button'); b.className = 'c-card'; b.dataset.type = type;
    for (const [cls, t] of [['c-n', String(i + 1)], ['c-t', c.name], ['c-p', `${c.scrap} scrap${c.coolant ? `, ${c.coolant} cool.` : ''}`]]) { const s = document.createElement('span'); s.className = cls; s.textContent = t; b.append(s); }
    b.onclick = () => { build.type = type; build.key = ''; draw(); sfx('tick'); }; row.append(b); cards.push(b);
  });
  const what = document.createElement('p'); what.className = 'c-what';
  const acts = document.createElement('div'); acts.className = 'c-acts';
  for (const [t, f, cls] of [['Place', () => place(), 'c-go'], ['Turn', () => { build.turn++; }, ''], ['Take down', removeAhead, ''], ['Done', closeBuild, '']]) { const b = document.createElement('button'); b.textContent = t; b.className = cls; b.onclick = f; acts.append(b); }
  root.append(row, what, acts);
  for (const ev of ['pointerdown', 'mousedown', 'touchstart']) root.addEventListener(ev, (e) => e.stopPropagation());
  (document.getElementById('hud') || document.body).append(root);
  const has = [...G.structures.values()].some((s) => isMine(s) && s.type === 'hearth');
  build = { root, cards, what, type: has ? 'wall' : 'hearth', turn: 0, ghost: null, key: '' };
  draw(); G.building = true;
}
export function closeBuild() { if (!build) return; build.ghost?.remove(); build.root.remove(); build = null; G.building = false; }
addEventListener('keydown', (e) => {                      // capture phase: while building, these keys are ours
  if (!build || e.repeat) return;
  const i = '123456'.indexOf(e.key), k = e.code;
  if (i >= 0) { build.type = ORDER[i]; build.key = ''; draw(); } else if (k === 'Enter' || k === 'KeyE') place(); else if (k === 'KeyR') build.turn++; else if (k === 'KeyX') removeAhead(); else if (k === 'Escape' || k === 'KeyB') closeBuild(); else return;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);

// ---------- raids while you play ----------
const raiders = () => (raid ? raid.foes.filter((e) => !e.dead && G.enemies.includes(e)) : []);
function startRaid(b) {
  const hearth = [...G.structures.values()].find((s) => isMine(s) && s.type === 'hearth'); if (!hearth) return;
  const built = [...G.structures.values()].filter(isMine).length, n = 2 + Math.min(3, Math.floor(built / 5));
  db.setBase({ nextRaid: Date.now() + RAID_ONLINE });
  if (dist(hearth, G.player) > NEAR) {                     // you are elsewhere: settle it on paper, and say so
    const list = Object.entries(b.pieces).filter(([, p]) => !p.deleted && p.hp > 0).map(([id, p]) => ({ ...p, id }));
    const r = fightRaid(list, b, Date.now(), Math.random), pieces = { ...b.pieces };
    for (const p of r.hit) { const { id, ...rest } = p; pieces[id] = { ...b.pieces[id], hp: Math.round(rest.hp), v: b.pieces[id].v + 1, ...(rest.hp <= 0 ? { deleted: true, rec: null } : {}) }; }
    db.setBase({ pieces }); refresh();
    toast(r.lost.length ? `Raid at your hearth. You lost ${r.lost.length === 1 ? 'a ' + r.lost[0].type : r.lost.length + ' pieces'}` : r.kills >= r.n ? 'Raid at your hearth. The sentry held' : 'Raid at your hearth. Things are bent, not broken'); return;
  }
  const from = RAID_FROM.map((p) => ({ p, d: dist(p, hearth) })).filter((o) => o.d > 24).sort((x, y) => x.d - y.d)[0].p;
  raid = { foes: [], t: 0, left: n, from, hearth, n };
  banner('Raid', `${n} coming for the hearth`); sfx('raid', hearth); emit('raid:start', { n });
}
function updateRaid(dt) {
  raid.t += dt;
  if (raid.left > 0 && raid.t > (raid.n - raid.left) * 1.6) {
    raid.left--; const kinds = ['husk', 'skitter', 'husk', 'stitcher', 'pavise'], i = raid.n - raid.left - 1, targets = [...G.structures.values()].filter(isMine).sort((a, b) => dist(a, raid.from) - dist(b, raid.from));
    const g = targets[Math.min(i, targets.length - 1)] || raid.hearth;
    const e = spawnEnemy(kinds[i % 5], raid.from.x + (i % 3 - 1) * 1.6, raid.from.z + (i % 2) * 1.6, { id: `raid-${Date.now().toString(36)}-${i}`, leash: 999, goal: { x: g.x, z: g.z, id: g.id } });
    if (e) raid.foes.push(e);
  }
  for (const e of raiders()) if (!e.goal || !G.structures.has(e.goal.id)) { const g = [...G.structures.values()].filter(isMine).sort((a, b) => dist(a, e) - dist(b, e))[0]; e.goal = g ? { x: g.x, z: g.z, id: g.id } : null; }
  if ((raid.left <= 0 && !raiders().length) || raid.t > 240) {
    const won = !raiders().length; raid = null; emit('raid:end', { won });
    if (won) { banner('Held', 'They will be back'); give({ scrap: 20 }); }
  }
}

export function initBase(v) {
  view = v; refresh();
  db.on('bases', ({ remote }) => { if (remote) refresh(); });
  on('store:swapped', () => { const r = settleAway(); refresh(); if (r && G.mode === 'play') showReport(r); });
  on('game:start', () => setTimeout(refresh, 0));
  on('player:died', closeBuild);
}
// testers: __game.away(8) is what eight hours of absence would have done
window.__game = window.__game || {};
window.__game.away = (hours = 8) => {
  const ms = hours * 3600e3, b = mineBase(); db.rewind(ms);
  if (b) db.setBase({ t: Date.now() - ms, nextRaid: Date.now() - ms * .8 });
  const r = settleAway(); refresh(); showReport(r); return r;
};
window.__game.raid = () => { if (mineBase()) db.setBase({ nextRaid: Date.now() - 1 }); };
export function updateBase(dt) {
  if (build) {
    if (G.mode !== 'play') closeBuild();
    else {
      const at = aim(build.type), ok = !why(build.type, at), key = [build.type, at.x, at.z, at.ry, ok].join();
      if (key !== build.key) { build.key = key; build.ghost?.remove(); const c = PIECES[build.type]; build.ghost = view.addStatic(shapeOf({ type: build.type, ...at, hp: c.hp, maxHp: c.hp }, ok ? 'ghost' : 'ghostBad')); draw(); }
    }
  }
  if (raid) updateRaid(dt);
  if (G.mode === 'title' || (tick += dt) < 1) return;   // the absence is settled when the game starts, not before
  tick = 0;
  const b = mineBase(), now = Date.now();
  if (b && !busy) {
    // burn and rot by the wall clock, one write every two minutes at most
    if (now - (b.t || now) > 2 * MIN || b.t > now) { const r = settle({ ...b, nextRaid: now + 1e12 }, Math.min(b.t, now), now); db.setBase({ pieces: r.base.pieces, fuel: r.base.fuel, t: now }); }
    if (!raid && G.mode === 'play' && now >= (b.nextRaid || now + 1) && !G.enemies.some((e) => e.boss && !e.dead && e.awake)) startRaid(b);
  }
  refresh();
}
