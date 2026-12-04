// Management view: the colony seen as a cross-section. Rotate/zoom/pan, cut away rock above a depth,
// make rock transparent, select and inspect anything, designate excavation/tunnels/sealing,
// seed living structures, set work priorities and read the chronicle. Everything issued here is a
// suggestion to the chorus — the kin still decide who does it and when.
import * as THREE from 'three';
import { terrainUniforms } from '../render/terrainView.js';
import { STRUCT_DEFS, structureProgress, missingMaterial } from '../sim/structures.js';
import { shapeDist, shapeCenter } from '../sim/jobs.js';
import { NEEDS } from '../sim/creature.js';
import { MORPHS } from '../sim/genome.js';
import { STORYTELLERS } from '../sim/storyteller.js';
import { RES } from '../config.js';
import { fmtTime } from '../core/util.js';
import { describeKin } from './hud.js';
import { icon } from './brand.js';

const $ = (id) => document.getElementById(id);
const TOOLS = [
  ['select', 'Select', 'Click a kin, structure or designation to inspect it.'],
  ['dig', 'Excavate', 'Click rock to mark a hollow for digging. [ ] change size.'],
  ['tunnel', 'Tunnel', 'Click a start point, then an end point, to mark a passage.'],
  ['fill', 'Seal', 'Click open space to have it filled with secreted resin.'],
  ['sep'],
  ['maw', 'Digesting Maw'], ['cocoon', 'Mending Cocoon'], ['spire', 'Neural Spire'], ['brood', 'Brood Membrane'], ['buttress', 'Resin Buttress'],
  ['sep'],
  ['cancel', 'Cancel', 'Click a designation or unfinished site to cancel it.'],
];
const TOOL_ICON = { select: 'cursor', dig: 'dig', tunnel: 'tunnel', fill: 'secrete', maw: 'maw', cocoon: 'cocoon', spire: 'spire', brood: 'brood', buttress: 'buttress', cancel: 'cancel' };
const TOOL_SHORT = { maw: 'Maw', cocoon: 'Cocoon', spire: 'Spire', brood: 'Brood', buttress: 'Buttress' };
const PRIO_NAMES = { dig: 'Excavation', haul: 'Hauling', build: 'Cultivating', tend: 'Tending', gather: 'Harvesting', guard: 'Defence', interpret: 'Interpreting' };

export class ManageView {
  constructor(game) {
    this.g = game;
    this.el = $('manage');
    this.tool = 'select'; this.radius = 1.6; this.tunnelA = null;
    this.sel = null; // {kind:'kin'|'struct'|'des', id}
    this.tab = 'inspect';
    this.slice = 40; this.overlays = { xray: false, net: true, res: false, needs: false };
    this.labels = new Map();
    this.bodyT = 0;
    // preview ghost for designations and structures
    this.ghostMat = new THREE.MeshBasicMaterial({ color: 0xffb36b, transparent: true, opacity: 0.22, depthWrite: false });
    this.ghost = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), this.ghostMat); this.ghost.visible = false; this.ghost.renderOrder = 6;
    this.selRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.72, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6fe6ee, transparent: true, opacity: 0.9, depthTest: false }));
    this.selRing.visible = false; this.selRing.renderOrder = 9;
    this.buildTools(); this.bindPanels();
  }
  attach(scene) { scene.add(this.ghost); scene.add(this.selRing); }
  buildTools() {
    const el = $('m-tools'); el.innerHTML = '';
    for (const [k, name, hint] of TOOLS) {
      if (k === 'sep') { const s = document.createElement('div'); s.className = 'sep'; el.appendChild(s); continue; }
      const b = document.createElement('button'); b.dataset.tool = k;
      // icon, name (a short one for narrow strips) and, for structures, the cost as coloured pips
      const cost = STRUCT_DEFS[k] ? `<small>${Object.entries(STRUCT_DEFS[k].cost).map(([r, n]) => `<i style="--rc:#${RES[r].color.toString(16).padStart(6, '0')}" title="${RES[r].name}">${n}</i>`).join('')}</small>` : '';
      b.innerHTML = `${icon(TOOL_ICON[k], 18)}<span class="t-name"><span class="t-long">${name}</span><span class="t-short">${TOOL_SHORT[k] || name}</span></span>${cost}`;
      if (STRUCT_DEFS[k]) b.classList.add('struct');
      b.title = hint || STRUCT_DEFS[k]?.desc || '';
      b.onclick = () => this.setTool(k);
      el.appendChild(b);
    }
    const lab = document.createElement('label'); lab.innerHTML = 'Size <input type="range" id="m-radius" min="0.8" max="3" step="0.1" style="width:100%">';
    el.appendChild(lab);
    lab.querySelector('input').value = this.radius;
    lab.querySelector('input').oninput = (e) => { this.radius = +e.target.value; };
    this.setTool('select');
  }
  bindPanels() {
    // a tab opens the panel on that page; the open tab, or the fold button, folds it away
    $('m-tabs').querySelectorAll('button[data-tab]').forEach((b) => { b.onclick = () => { if (!this.folded && this.tab === b.dataset.tab) this.fold(true); else { this.tab = b.dataset.tab; this.fold(false); this.refreshBody(true); } }; });
    $('m-fold').onclick = () => this.fold(!this.folded);
    $('m-speed').querySelectorAll('button').forEach((b) => { b.onclick = () => this.g.setSpeed(+b.dataset.speed); });
    $('m-exit').onclick = () => this.g.uiAction('third');
    $('m-slice').oninput = (e) => { this.slice = +e.target.value; };
    $('m-xray').onchange = (e) => { this.overlays.xray = e.target.checked; this.g.terrainView.setXray(e.target.checked); };
    $('m-net').onchange = (e) => { this.overlays.net = e.target.checked; };
    $('m-res').onchange = (e) => { this.overlays.res = e.target.checked; };
    $('m-needs').onchange = (e) => { this.overlays.needs = e.target.checked; };
    // delegated clicks inside the side panel (kin rows, inhabit, priorities, focus)
    $('m-body').addEventListener('click', (e) => {
      const t = e.target.closest('[data-do]'); if (!t) return;
      const d = t.dataset;
      if (d.do === 'sel') { this.select({ kind: d.kind, id: +d.id }, true); this.tab = 'inspect'; this.refreshBody(true); }
      if (d.do === 'inhabit') { const c = this.g.sim.byId(+d.id); if (c && c.alive) this.g.inhabit(c); }
      if (d.do === 'prio') { const p = this.g.sim.priorities; p[d.k] = Math.max(0, Math.min(5, p[d.k] + +d.v)); this.refreshBody(true); }
      if (d.do === 'cancel-des') { this.g.sim.cancelDesignation(+d.id); this.sel = null; this.refreshBody(true); }
      if (d.do === 'cancel-site') { this.g.sim.cancelStructure(+d.id); this.sel = null; this.refreshBody(true); }
      if (d.do === 'des-prio') { const des = this.g.sim.designations.find((x) => x.id === +d.id); if (des) { des.priority = Math.max(1, Math.min(5, des.priority + +d.v)); this.refreshBody(true); } }
      if (d.do === 'goto') { const ch = this.g.sim.chron[+d.i]; if (ch?.at) this.g.manageCam.focusTarget.set(ch.at.x, ch.at.y, ch.at.z); }
    });
  }
  fold(on) { this.folded = on; $('m-side').classList.toggle('folded', on); }
  setTool(k) {
    this.tool = k; this.tunnelA = null;
    $('m-tools').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tool === k));
    const t = TOOLS.find((x) => x[0] === k);
    $('m-hint').textContent = STRUCT_DEFS[k] ? `Click open floor to seed a ${STRUCT_DEFS[k].name}. Kin will haul materials and grow it.` : (t?.[2] || '');
  }
  enter() {
    this.el.classList.remove('hidden');
    this.g.input.touchManage = true; this.g.input.dragLook = false;
    $('m-name').textContent = this.g.sim.colonyName;
    // an upright phone has no room beside the map: the panel starts folded to its tabs
    if (this.folded == null || this.wasPortrait !== (innerHeight > innerWidth)) { this.wasPortrait = innerHeight > innerWidth; this.fold(this.wasPortrait); }
    const pc = this.g.player.c;
    if (pc && this.slice >= 40) this.slice = Math.min(40, Math.round(pc.pos.y + 4.5));
    $('m-slice').value = this.slice; $('m-xray').checked = this.overlays.xray;
    if (this.overlays.xray) this.g.terrainView.setXray(true);
    this.refreshBody(true);
  }
  exit() {
    this.el.classList.add('hidden');
    this.g.input.touchManage = false;
    terrainUniforms.uSlice.value = 999; terrainUniforms.uGlow.value = 1;
    this.g.terrainView.setXray(false);
    this.ghost.visible = false; this.selRing.visible = false;
    for (const l of this.labels.values()) l.remove(); this.labels.clear();
  }
  select(sel, focus = false) {
    this.sel = sel;
    if (focus && sel) { const o = this.selObj(); if (o) { const p = o.pos || shapeCenter(o) || o; this.g.manageCam.focusTarget.set(p.x, p.y, p.z); } }
  }
  selObj() {
    const s = this.sel, sim = this.g.sim; if (!s) return null;
    if (s.kind === 'kin') return sim.byId(s.id);
    if (s.kind === 'struct') return sim.structures.find((x) => x.id === s.id);
    if (s.kind === 'des') return sim.designations.find((x) => x.id === s.id && !x.done);
    return null;
  }
  // pointer handling: returns true if the click was used
  click(nx, ny) {
    const g = this.g, sim = g.sim, cam = g.renderer.camera;
    // creatures and structures are picked in screen space first (they are small)
    const v = new THREE.Vector3();
    let best = null, bd = 0.06;
    const tryPick = (p, y, kind, id, r = 0.06) => {
      if (p.y > this.slice + 1) return;
      v.set(p.x, p.y + y, p.z).project(cam); if (v.z > 1) return;
      const d = Math.hypot((v.x - nx) * cam.aspect, v.y - ny);
      if (d < Math.max(bd, r) && d < (best?.d ?? 9)) best = { kind, id, d };
    };
    if (this.tool === 'select' || this.tool === 'cancel') {
      for (const c of sim.creatures) if (c.alive) tryPick(c.pos, 0.4, 'kin', c.id, 0.05);
      for (const s of sim.structures) tryPick(s, 1, 'struct', s.id, 0.05);
    }
    const hit = g.manageCam.pick(sim.field, nx, ny, this.slice);
    if (this.tool === 'select') {
      if (best) { this.select(best); this.tab = 'inspect'; this.fold(false); this.refreshBody(true); g.audio.event('ui'); return; }
      if (hit.x != null) { const d = sim.designations.find((d) => !d.done && shapeDist(d, hit.x, hit.y, hit.z) < 0.6); if (d) { this.select({ kind: 'des', id: d.id }); this.refreshBody(true); return; } }
      this.sel = null; this.refreshBody(true); return;
    }
    if (this.tool === 'cancel') {
      if (best && best.kind === 'struct') { sim.cancelStructure(best.id); return; }
      if (hit.x != null) { const d = sim.designations.find((d) => !d.done && shapeDist(d, hit.x, hit.y, hit.z) < 0.8); if (d) { sim.cancelDesignation(d.id); g.audio.event('ui'); } }
      return;
    }
    if (hit.x == null) return;
    const dir = hit.ray.direction;
    if (this.tool === 'dig') {
      const p = { x: hit.x + dir.x * this.radius * 0.5, y: hit.y + dir.y * this.radius * 0.5, z: hit.z + dir.z * this.radius * 0.5 };
      const d = sim.designate('dig', p, null, this.radius, 3);
      if (d) { g.audio.event('ui'); g.hud.tip('m-dig', 'Marked. Kin who are free will come to excavate it — watch the hollow appear.'); }
    } else if (this.tool === 'fill') {
      const p = { x: hit.x - dir.x * this.radius * 0.6, y: hit.y - dir.y * this.radius * 0.6, z: hit.z - dir.z * this.radius * 0.6 };
      if (sim.designate('fill', p, null, Math.min(this.radius, 1.6), 3)) g.audio.event('ui');
    } else if (this.tool === 'tunnel') {
      const p = { x: hit.x + dir.x * 0.4, y: hit.y + dir.y * 0.4, z: hit.z + dir.z * 0.4 };
      if (!this.tunnelA) { this.tunnelA = p; $('m-hint').textContent = 'Now click where the passage should end.'; }
      else {
        const r = Math.min(1.5, Math.max(1.0, this.radius * 0.75));
        // keep the floor walkable: lift both ends so the capsule bottom sits near the floors
        const d = sim.designate('dig', { ...this.tunnelA, y: this.tunnelA.y + r * 0.45 }, { ...p, y: p.y + r * 0.45 }, r, 3);
        this.tunnelA = null; this.setTool('tunnel');
        if (d) g.audio.event('ui');
      }
    } else if (STRUCT_DEFS[this.tool]) {
      const p = { x: hit.x - dir.x * 0.3, y: hit.y + 0.2, z: hit.z - dir.z * 0.3 };
      const r = sim.placeStructure(this.tool, p);
      if (!r.ok) g.hud.toast(r.why, 'hardship', 3000);
      else { g.audio.event('ui'); this.select({ kind: 'struct', id: r.s.id }); this.refreshBody(true); }
    }
  }
  update(dt) {
    const g = this.g, sim = g.sim, input = g.input;
    terrainUniforms.uSlice.value = this.slice >= 40 ? 999 : this.slice;
    terrainUniforms.uGlow.value = this.overlays.res ? 3.2 : 1;
    // radius keys
    if (input.keys.has('BracketLeft')) this.radius = Math.max(0.8, this.radius - dt * 1.5);
    if (input.keys.has('BracketRight')) this.radius = Math.min(3, this.radius + dt * 1.5);
    const rIn = $('m-radius'); if (rIn && +rIn.value !== this.radius) rIn.value = this.radius.toFixed(1);
    // controller: LB/RB or D-pad left/right step through the tools, X steps through the panel's
    // pages, Y steps into the selected kin
    const step = (input.consume('prevTool') || input.consume('build')) ? -1 : (input.consume('nextTool') || input.consume('designate')) ? 1 : 0;
    if (step) { const ks = TOOLS.filter((t) => t[0] !== 'sep').map((t) => t[0]); this.setTool(ks[(ks.indexOf(this.tool) + step + ks.length) % ks.length]); g.audio.event('ui'); }
    if (input.consume('commune')) { const T = ['inspect', 'kin', 'chronicle', 'colony']; this.tab = T[(T.indexOf(this.tab) + 1) % T.length]; this.fold(false); this.refreshBody(true); }
    if (input.consume('swap')) { const o = this.selObj(); if (this.sel?.kind === 'kin' && o && o.alive && !o.controlled) { g.inhabit(o); return; } }
    // pointer: mouse position, or the screen centre for gamepads
    const pad = input.device === 'gamepad';
    const nx = pad ? 0 : input.mouse.nx, ny = pad ? 0 : input.mouse.ny;
    $('m-cursor').classList.toggle('hidden', !pad);
    if (input.clicked(0) || (pad && input.consume('interact'))) this.click(nx, ny);
    if (input.consume('back') && this.tool !== 'select') this.setTool('select');
    // preview ghost
    this.ghost.visible = false;
    if (this.tool !== 'select' && this.tool !== 'cancel' && input.device !== 'touch') {
      const hit = g.manageCam.pick(sim.field, nx, ny, this.slice);
      if (hit.x != null) {
        const dir = hit.ray.direction;
        this.ghost.visible = true;
        if (STRUCT_DEFS[this.tool]) {
          const ok = sim.canPlace(this.tool, { x: hit.x, y: hit.y + 0.2, z: hit.z }).ok;
          this.ghostMat.color.set(ok ? 0x6fe6ee : 0xff5a4a);
          this.ghost.position.set(hit.x, hit.y + 0.5, hit.z); this.ghost.scale.set(STRUCT_DEFS[this.tool].radius, 0.5, STRUCT_DEFS[this.tool].radius);
        } else {
          const r = this.tool === 'tunnel' ? Math.min(1.5, Math.max(1.0, this.radius * 0.75)) : this.radius;
          const s = this.tool === 'fill' ? -0.6 : 0.5;
          this.ghostMat.color.set(this.tool === 'fill' ? 0x50b0ff : 0xffa040);
          this.ghost.position.set(hit.x + dir.x * r * s, hit.y + dir.y * r * s, hit.z + dir.z * r * s); this.ghost.scale.setScalar(r);
        }
      }
    }
    // selection ring
    const o = this.selObj();
    if (o && this.sel.kind !== 'des') {
      const p = o.pos || o; this.selRing.visible = true;
      this.selRing.position.set(p.x, p.y + 0.06, p.z);
      this.selRing.scale.setScalar(this.sel.kind === 'struct' ? STRUCT_DEFS[o.type].radius * 1.3 : 1);
      this.selRing.rotation.y += dt;
    } else this.selRing.visible = false;
    // top bar
    const pop = sim.livingCount();
    const st = sim.heartmound.store;
    const stats = `<span class="st"><small>Awake</small><b>${fmtTime(sim.time)}</b></span><span class="st" title="Kin alive / room in the Heartmound (it swells when fed surplus lumen)"><small>Kin</small><b>${pop}<span style="opacity:.5;font-size:.78em">/${sim.popCap}</span></b></span><span class="st"><small>Chorus</small><b>${sim.collective.members}/${sim.collective.total}</b><em>${Math.round(sim.collective.sync * 100)}%</em></span><span class="res">` +
      Object.keys(RES).map((k) => `<span class="rc${st[k] ? '' : ' zero'}" style="--rc:#${RES[k].color.toString(16).padStart(6, '0')}" title="${RES[k].name}"><i></i>${RES[k].name.split(' ')[0]} <b>${st[k] || 0}</b></span>`).join('') + '</span>';
    const ms = $('m-stats'); if (ms._h !== stats) { ms.innerHTML = stats; ms._h = stats; }
    $('m-speed').querySelectorAll('button').forEach((b) => b.classList.toggle('on', (sim.paused ? 0 : sim.speed) === +b.dataset.speed));
    $('m-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === this.tab));
    this.bodyT -= dt; if (this.bodyT <= 0) this.refreshBody();
    this.updateLabels();
  }
  updateLabels() {
    const g = this.g, sim = g.sim, cam = g.renderer.camera, box = $('m-labels');
    const W = innerWidth, H = innerHeight, v = new THREE.Vector3();
    const live = new Set(), placed = [];
    const put = (key, p, y, html, cls = '', pri = 0) => {
      if (p.y > this.slice + 0.5) return;
      v.set(p.x, p.y + y, p.z).project(cam);
      if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) return;
      live.add(key);
      let el = this.labels.get(key);
      if (!el) { el = document.createElement('div'); el.className = 'mlabel'; box.appendChild(el); this.labels.set(key, el); }
      if (el._h !== html) { el.innerHTML = html; el._h = html; el._w = 0; }
      el.className = 'mlabel ' + cls;
      placed.push({ el, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, pri, z: v.z });
    };
    const COL = { charge: '#ffb36b', saturation: '#6fd0ff', coherence: '#9ef0e0', integrity: '#ff8aa8' };
    for (const c of sim.creatures) {
      if (!c.alive) continue;
      const sel = this.sel?.kind === 'kin' && this.sel.id === c.id;
      let html = `${c.controlled ? '◆ ' : ''}${c.name}`;
      if (this.overlays.needs || sel) html += `<div class="bars">${Object.keys(NEEDS).map((k) => `<i style="background:linear-gradient(90deg,${COL[k]} ${Math.round(c.needs[k] * 100)}%,#333 0)"></i>`).join('')}</div>`;
      else if (c.task) html += `<div style="font-size:9px;color:var(--dim)">${c.taskLabel}</div>`;
      put('c' + c.id, c.pos, 1.3 * c.scale, html, sel ? 'sel' : '', sel ? 4 : c.controlled ? 3 : 0);
    }
    for (const s of sim.structures) {
      const prog = s.state === 'mature' ? '' : ` ${Math.round(structureProgress(s) * 100)}%`;
      put('s' + s.id, s, 2.6, `<span style="color:var(--amber)">${STRUCT_DEFS[s.type].name}${prog}</span>`, '', 2);
    }
    for (const t of sim.threats) if (t.alive) put('t' + t.id, t.pos, 1, `<span style="color:#ff7a5a">${t.docile ? 'Tamed gnawer' : 'Gnawer'}</span>`, '', t.docile ? 1 : 3);
    for (const [k, el] of this.labels) if (!live.has(k)) { el.remove(); this.labels.delete(k); }
    this.declutter(placed);
  }
  // Labels that would overlap are stacked upward a step or two; any that still collide hide, and
  // the label that kept the spot counts them (+2). Important labels (selected, your kin,
  // structures, gnawers) claim their spots first, then nearer ones.
  declutter(placed) {
    placed.sort((a, b) => b.pri - a.pri || a.z - b.z);
    const boxes = [];
    const hit = (r) => boxes.find((b) => r.x0 < b.x1 && r.x1 > b.x0 && r.y0 < b.y1 && r.y1 > b.y0);
    for (const L of placed) {
      const el = L.el;
      if (!el._w) { el._w = el.offsetWidth || 60; el._hgt = el.offsetHeight || 14; }
      const w = el._w, h = el._hgt;
      let y = L.y, r = null, ok = false;
      for (let k = 0; k < 3; k++) {
        r = { x0: L.x - w / 2 - 2, x1: L.x + w / 2 + 2, y0: y - h - 1, y1: y + 1 };
        const b = hit(r); if (!b) { ok = true; break; }
        y = b.y0 - 1; // stack above the label in the way
      }
      if (!ok) { el.style.display = 'none'; const b = hit(r); if (b) b.more = (b.more || 0) + 1; continue; }
      el.style.display = ''; el.style.left = L.x.toFixed(0) + 'px'; el.style.top = y.toFixed(0) + 'px';
      const box = { ...r, el, more: 0 }; boxes.push(box);
    }
    for (const b of boxes) { let m = b.el.querySelector(':scope > .more'); if (b.more) { if (!m) { m = document.createElement('span'); m.className = 'more'; b.el.appendChild(m); } m.textContent = '+' + b.more; } else if (m) m.remove(); }
  }
  refreshBody(force = false) {
    this.bodyT = 0.5;
    const body = $('m-body');
    // don't rebuild while the user is interacting with a control in it
    if (!force && body.matches(':hover') && this.tab !== 'inspect') return;
    const sim = this.g.sim;
    let html = '';
    if (this.tab === 'inspect') html = this.inspectHtml();
    else if (this.tab === 'kin') {
      const living = sim.creatures.filter((c) => c.alive), dead = sim.creatures.filter((c) => !c.alive);
      html = '<h4>Living</h4>' + living.map((c) => {
        const low = Object.keys(NEEDS).filter((k) => c.needs[k] < 0.3).map((k) => NEEDS[k].name).join(', ');
        return `<div class="kin-row" data-do="sel" data-kind="kin" data-id="${c.id}"><span>${c.controlled ? '◆ ' : ''}${c.name}<br><small>${MORPHS[c.genome.morph].name} · ${c.controlled ? 'inhabited' : c.taskLabel || 'deciding'}</small></span><small style="text-align:right">${c.inChorus ? '◉' : '○'}${low ? `<br><span style="color:#ff8a7a">${low}</span>` : ''}</small></div>`;
      }).join('');
      if (dead.length) html += '<h4>Returned to stone</h4>' + dead.map((c) => `<div class="kin-row" data-do="sel" data-kind="kin" data-id="${c.id}"><span>${c.name}<br><small>${c.cause}</small></span></div>`).join('');
    } else if (this.tab === 'chronicle') {
      html = sim.chron.map((e, i) => [e, i]).reverse().slice(0, 120).map(([e, i]) => `<div class="chron" ${e.at ? `data-do="goto" data-i="${i}" style="cursor:pointer"` : ''}><time>${fmtTime(e.t)}</time>${e.text}</div>`).join('') || '<div class="chron">Nothing has happened yet.</div>';
    } else if (this.tab === 'colony') {
      const p = sim.priorities;
      const st = STORYTELLERS[sim.storyteller.key];
      html = `<h4>Work emphasis</h4><div style="color:var(--dim);font-size:11px">The chorus leans toward work you emphasise. Individuals still follow their needs and callings.</div>` +
        Object.keys(PRIO_NAMES).map((k) => `<div class="prio"><span>${PRIO_NAMES[k]}</span><button data-do="prio" data-k="${k}" data-v="-1">−</button><b>${p[k]}</b><button data-do="prio" data-k="${k}" data-v="1">+</button></div>`).join('') +
        `<h4>The Chorus</h4><div>${sim.collective.members} of ${sim.collective.total} linked across ${sim.collective.groups} group${sim.collective.groups === 1 ? '' : 's'}. Synchronisation ${Math.round(sim.collective.sync * 100)}%.</div>
        <div style="color:var(--dim);font-size:11px">High sync: shared knowledge and steady minds, but shocks through the Signal hit everyone at once. Low sync: individuality, divergent beliefs, slower learning.</div>
        <h4>Known</h4><div>${sim.colonyKnowledge.map((k) => `<span class="tag">${k}</span>`).join('') || 'Little beyond the hollow.'}</div>
        ${sim.flags.ending ? `<h4>The Sleeper</h4><div>${sim.flags.ending === 'answer' ? 'Answered. It carries the chorus through the rock around it.' : 'Sealed away. The Signal is silent.'}</div>` : (sim.insightStep || 0) >= 4 ? `<h4>The Sleeper is listening</h4><div>Answer: a living Neural Spire within 12 of the listening ground, and ${sim.arc?.need || 4} kin gathered there for ${15}s. Or seal its chamber off from the Heartmound.</div>` : ''}
        <h4>Insight into the Signal</h4><div class="bar"><i style="width:${Math.min(100, sim.insight * 100 / 3).toFixed(0)}%;background:var(--violet)"></i></div>
        <h4>Storyteller</h4><div><b>${st.name}</b> — ${st.desc}</div><div style="color:var(--dim);font-size:11px">Tension ${Math.round(sim.tension * 100)}%</div>
        <h4>Record</h4><div>Rock excavated: ${Math.round(sim.stats.voxelsDug * 0.125)} m³ · Sealed: ${Math.round(sim.stats.voxelsFilled * 0.125)} m³ · Births ${sim.stats.births} · Deaths ${sim.stats.deaths} · Nectar made ${sim.stats.nectarMade}</div>`;
    }
    if (body._h !== html) { body.innerHTML = html; body._h = html; }
  }
  inspectHtml() {
    const o = this.selObj(), sim = this.g.sim;
    if (!o) return '<div style="color:var(--dim)">Select a kin, a structure or a designation. Or use the tools on the left to shape the colony.</div>';
    if (this.sel.kind === 'kin') {
      return `<div class="row-btns" style="margin-top:0">${o.alive && !o.controlled ? `<button data-do="inhabit" data-id="${o.id}">Inhabit ${o.name}</button>` : ''}</div>` + describeKin(sim, o);
    }
    if (this.sel.kind === 'struct') {
      const def = STRUCT_DEFS[o.type];
      const miss = missingMaterial(o);
      let h = `<h4>${def.name}</h4><div style="color:var(--dim);font-style:italic">${def.desc}</div>`;
      if (o.state === 'site') {
        h += `<h4>Growth</h4><div class="bar"><i style="width:${Math.round(structureProgress(o) * 100)}%"></i></div>`;
        h += Object.keys(miss).length ? `<div>Still needs: ${Object.entries(miss).map(([k, n]) => `${n} ${RES[k].name}`).join(', ')}</div>` : '<div>Materials gathered. Weavers are cultivating it.</div>';
        h += `<div class="row-btns"><button data-do="cancel-site" data-id="${o.id}">Abandon site</button></div>`;
      } else {
        h += `<div>Vitality</div><div class="bar"><i style="width:${Math.round(o.vitality * 100)}%;background:var(--rose)"></i></div>`;
        if (o.mutation) h += `<div class="tag">${o.mutation}</div>`;
        const st = Object.entries(o.store || {}).filter(([, n]) => n > 0);
        if (st.length) h += `<h4>Holding</h4><div>${st.map(([k, n]) => `${n} ${RES[k].name}`).join(' · ')}</div>`;
        if (o.type === 'maw') h += `<div>Digesting: ${Math.round((o.digest || 0) * 100)}%</div>`;
        if (o.type === 'buttress' && o.state === 'mature') h += `<div>Holding up the roof: tremors pass by within ${STRUCT_DEFS.buttress.guard} spans.</div>`;
        if (o.type === 'brood') h += `<div>${o.seeded ? `Gestating — ${Math.round((o.gestation || 0) * 100)}%` : `Holding ${o.store.nectar || 0}/${STRUCT_DEFS.brood.storeCap} nectar${o.wantsSeed ? ' — waiting for two kin to exchange material' : ''}`}</div>`;
        if (o.type === 'cocoon') h += `<div>${o.occupant ? `Occupied by ${sim.byId(o.occupant)?.name}` : 'Empty'}</div>`;
      }
      if (o.builtBy?.length) h += `<h4>Grown by</h4><div>${o.builtBy.map((id) => sim.byId(id)?.name).filter(Boolean).join(', ')}</div>`;
      return h;
    }
    if (this.sel.kind === 'des') {
      const done = o.total ? 1 - o.remaining / o.total : 0;
      const workers = sim.creatures.filter((c) => c.alive && c.task && c.task.key === 'dig' + o.id).map((c) => c.name);
      const mats = '';
      return `<h4>${o.kind === 'dig' ? (o.b ? 'Passage' : 'Hollow') : 'Sealing'}${o.owner ? ' (self-directed)' : o.initiative ? ' (the chorus\'s own idea)' : ''}</h4>${o.initiative ? '<div style="color:var(--dim)">The colony marked this itself. Cancel it and the chorus will hold back for a while.</div>' : ''}
        <div class="bar"><i style="width:${Math.round(done * 100)}%"></i></div><div>${Math.round(done * 100)}% · ${o.remaining} points remain</div>${mats}
        <div>Working: ${workers.join(', ') || 'nobody yet'}</div>
        <div class="prio"><span>Priority</span><button data-do="des-prio" data-id="${o.id}" data-v="-1">−</button><b>${o.priority}</b><button data-do="des-prio" data-id="${o.id}" data-v="1">+</button></div>
        <div class="row-btns"><button data-do="cancel-des" data-id="${o.id}">Cancel</button></div>`;
    }
    return '';
  }
}
