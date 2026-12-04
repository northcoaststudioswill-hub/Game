// Main menu, new-civilization setup, save slots, settings, controls and the species codex.
import { STORYTELLERS } from '../sim/storyteller.js';
import { MORPHS, TRAITS } from '../sim/genome.js';
import { STRUCT_DEFS } from '../sim/structures.js';
import { NEEDS } from '../sim/creature.js';
import { RES } from '../config.js';
import { fmtTime } from '../core/util.js';
import { icon } from './brand.js';

const $ = (id) => document.getElementById(id);
const SLOTS = ['auto', '1', '2', '3'];
const SETTINGS_KEY = 'hollowkin.settings';

export function defaultQuality() {
  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 1100);
  return mobile ? 'low' : 'medium';
}
export function loadSettings() {
  const d = { quality: defaultQuality(), volume: 0.8, music: 0.5, sensitivity: 1, invertY: false, rumble: true, perf: false, autosave: true, tips: true, fov: 100, camDist: 6.2, camV: 2 };
  try {
    const s = { ...d, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') };
    // older settings kept the closer camera as their saved value: move it back once
    if ((s.camV || 1) < 2) { s.camDist = Math.max(s.camDist, d.camDist); s.camV = 2; }
    return s;
  } catch (e) { return d; }
}
export function saveSettings(s) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ } }

// The Claude artifact viewer's file-save capability, if the game is running inside it (null elsewhere).
let DL = null;
export function hostDownloads() {
  if (!DL) DL = typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function' ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
  return DL;
}
if (typeof window !== 'undefined') setTimeout(hostDownloads, 0); // start asking early: the answer arrives asynchronously

// ---------------------------------------------------------------- save slots
export const Saves = {
  key: (slot) => 'hollowkin.save.' + slot,
  meta(slot) { try { return JSON.parse(localStorage.getItem(this.key(slot) + '.meta') || 'null'); } catch (e) { return null; } },
  read(slot) { try { const s = localStorage.getItem(this.key(slot)); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  write(slot, sim) {
    const data = sim.serialize();
    const json = JSON.stringify(data);
    try {
      localStorage.setItem(this.key(slot), json);
      localStorage.setItem(this.key(slot) + '.meta', JSON.stringify({ name: sim.colonyName, t: sim.time, pop: sim.livingCount(), at: Date.now(), story: sim.storyteller.key, kb: Math.round(json.length / 1024) }));
      return { ok: true, kb: Math.round(json.length / 1024) };
    } catch (e) { return { ok: false, why: 'Saving is unavailable here — use Copy save and keep the text somewhere safe.' }; }
  },
  remove(slot) { try { localStorage.removeItem(this.key(slot)); localStorage.removeItem(this.key(slot) + '.meta'); } catch (e) { /* storage unavailable */ } },
  latest() { let best = null; for (const s of SLOTS) { const m = this.meta(s); if (m && (!best || m.at > best.m.at)) best = { slot: s, m }; } return best; },
};

export class Menu {
  constructor(game) {
    this.g = game;
    $('menu').querySelectorAll('button[data-act]').forEach((b) => b.addEventListener('click', () => { game.audio.init(); game.audio.event('ui'); this.act(b.dataset.act); }));
    $('modal').querySelector('[data-act=close]').onclick = () => this.closeModal();
    this.modalOpen = false;
  }
  showMain(on) {
    $('menu').classList.toggle('show', on);
    const latest = Saves.latest();
    const live = this.g.sim && this.g.inGame;
    const btn = $('btn-continue');
    btn.classList.toggle('hidden', !live && !latest);
    btn.querySelector('.c-k').textContent = live ? 'Resume' : 'Continue';
    if (live) { $('c-name').textContent = this.g.sim.colonyName; $('c-meta').textContent = `${fmtTime(this.g.sim.time)} awake · ${this.g.sim.livingCount()} kin`; }
    else if (latest) { const m = latest.m; $('c-name').textContent = m.name; $('c-meta').textContent = `${fmtTime(m.t)} awake · ${m.pop} kin · ${STORYTELLERS[m.story]?.name || ''} · ${ago(m.at)}`; }
  }
  act(a) {
    if (a === 'continue') {
      if (this.g.inGame) { this.g.resume(); return; }
      const l = Saves.latest(); if (l) this.g.loadSlot(l.slot);
    }
    if (a === 'new') this.newCiv();
    if (a === 'load') this.loadScreen();
    if (a === 'settings') this.settings();
    if (a === 'about') this.about();
  }
  modal(title, html) {
    $('modal-title').textContent = title; $('modal-body').innerHTML = html;
    $('modal').classList.add('show'); this.modalOpen = true;
    return $('modal-body');
  }
  closeModal() { $('modal').classList.remove('show'); this.modalOpen = false; if (this.onClose) { const f = this.onClose; this.onClose = null; f(); } }

  newCiv() {
    const seed = Math.floor(Math.random() * 99999);
    const s = this.g.settings;
    let story = 'deep';
    const body = this.modal('New civilization', `
      <p class="lede">Six kin wake in a warm hollow of stone, beside the Heartmound that fed them while they slept. Something beyond the rock is calling: a slow, nine-beat pulse that every one of them can feel.</p>
      <h3>Your chorus</h3>
      <div class="newciv-fields">
        <div><label for="nc-name">Name</label><input type="text" id="nc-name" value="The First Chorus" maxlength="32"></div>
        <div><label for="nc-seed">World seed</label><div class="seedrow"><input type="number" id="nc-seed" value="${seed}"><button id="nc-reroll" class="ghost" title="New seed" aria-label="New seed">↻</button></div></div>
        <div><label for="nc-q">Graphics</label><select id="nc-q"><option value="low">Low · phones</option><option value="medium">Medium</option><option value="high">High · shadows</option></select></div>
      </div>
      <h3>Storyteller</h3>
      <div class="cards">${Object.entries(STORYTELLERS).map(([k, v]) => `<div class="card${k === story ? ' sel' : ''}" data-st="${k}" tabindex="0"><b>${v.name}</b><span>${v.desc}</span></div>`).join('')}</div>
      <div class="newciv go"><button id="nc-go" class="primary">Awaken</button><span>The world is generated from the seed. The same seed gives the same caves.</span></div>`);
    body.querySelector('#nc-q').value = s.quality;
    body.querySelector('#nc-reroll').onclick = () => { body.querySelector('#nc-seed').value = Math.floor(Math.random() * 99999); };
    body.querySelectorAll('.card').forEach((c) => { c.onclick = c.onkeydown = (e) => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; story = c.dataset.st; body.querySelectorAll('.card').forEach((x) => x.classList.toggle('sel', x === c)); }; });
    body.querySelector('#nc-go').onclick = () => {
      s.quality = body.querySelector('#nc-q').value; saveSettings(s); this.g.applySettings();
      const opts = { seed: (+body.querySelector('#nc-seed').value | 0) || 1, storyteller: story, colonyName: body.querySelector('#nc-name').value.trim() || 'The First Chorus' };
      this.closeModal(); this.g.startNew(opts);
    };
  }
  loadScreen() {
    const rows = SLOTS.map((slot) => {
      const m = Saves.meta(slot);
      return `<div class="slot${m ? '' : ' empty'}"><div><b>${m ? m.name : slot === 'auto' ? 'Autosave' : 'Empty slot'}</b><div class="meta">${slot === 'auto' ? 'Autosave' : 'Slot ' + slot}${m ? ` · ${fmtTime(m.t)} awake · ${m.pop} kin · ${STORYTELLERS[m.story]?.name || ''} · ${ago(m.at)}` : ''}</div></div>
        <div>${this.g.inGame && slot !== 'auto' ? `<button data-save="${slot}"${m ? '' : ' class="primary"'}>${m ? 'Overwrite' : 'Save here'}</button>` : ''}${m ? `<button data-load="${slot}">Load</button><button data-del="${slot}" class="ghost danger" title="Delete" aria-label="Delete">✕</button>` : ''}</div></div>`;
    }).join('');
    const body = this.modal(this.g.inGame ? 'Save and load' : 'Saved choruses', `${rows}
      <h3>Move a save between devices</h3><div class="row-btns" style="margin-top:4px">${this.g.inGame ? (window.self === window.top || window.claude ? '<button id="sv-export">Export to file</button>' : '') + '<button id="sv-copy">Copy save</button>' : ''}<button id="sv-import">Import from file</button><button id="sv-paste">Paste save</button><input type="file" id="sv-file" accept=".json,application/json" class="hidden"></div>
      <div id="sv-pastebox" class="hidden"><textarea id="sv-text" rows="4" style="width:100%;background:rgba(0,0,0,.35);color:var(--ink);border:1px solid rgba(255,179,107,.3);border-radius:8px;font-size:12px" placeholder="Paste a copied save here"></textarea><div class="row-btns"><button id="sv-pasteload">Load pasted save</button></div></div>
      <div id="sv-msg" style="color:var(--amber);font-size:12px"></div>
      <p style="color:var(--dim);font-size:12px">Saves record the terrain you changed, every kin with their memories and bonds, structures, designations, the chronicle and the storyteller's state. They live in this browser; export a file to keep one safe.</p>`);
    body.querySelectorAll('[data-save]').forEach((b) => { b.onclick = () => { const r = Saves.write(b.dataset.save, this.g.sim); this.g.hud.toast(r.ok ? `Saved (${r.kb} KB).` : r.why, r.ok ? 'discovery' : 'hardship', 3500); this.loadScreen(); }; });
    body.querySelectorAll('[data-load]').forEach((b) => { b.onclick = () => { this.closeModal(); this.g.loadSlot(b.dataset.load); }; });
    body.querySelectorAll('[data-del]').forEach((b) => { b.onclick = () => { if (b.dataset.sure) { Saves.remove(b.dataset.del); this.loadScreen(); } else { b.dataset.sure = 1; b.textContent = 'Delete?'; } }; });
    const ex = body.querySelector('#sv-export');
    if (ex) ex.onclick = async () => {
      const name = `hollowkin-${this.g.sim.colonyName.replace(/\W+/g, '-')}-${Math.floor(this.g.sim.time)}.json`;
      const blob = new Blob([JSON.stringify(this.g.sim.serialize())], { type: 'application/json' });
      // inside the Claude artifact viewer, files go through its downloads capability (plain links do nothing there)
      const dl = await hostDownloads();
      if (dl) {
        try { await dl.save({ filename: name, data: blob }); this.g.hud.toast('Save file exported.', 'discovery', 3000); }
        catch (e) {
          const why = { declined: 'Export cancelled.', rate_limited: 'An export is already waiting for you to confirm.', host_unavailable: 'This app cannot save files. Open the game in a browser, or use Copy save.' }[e && e.code];
          this.g.hud.toast(why || 'Saving files is not available here. Use Copy save instead.', 'hardship', 4500);
        }
        return;
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    const msg = (t) => { body.querySelector('#sv-msg').textContent = t; };
    const cp = body.querySelector('#sv-copy');
    if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(this.g.sim.serialize())); msg('Save copied. Keep it in a note; paste it back with Paste save.'); } catch (e) { msg('Copying was refused by the browser.'); } };
    body.querySelector('#sv-paste').onclick = () => body.querySelector('#sv-pastebox').classList.toggle('hidden');
    body.querySelector('#sv-pasteload').onclick = () => { try { const data = JSON.parse(body.querySelector('#sv-text').value); if (!data.terrain) throw 0; this.closeModal(); this.g.loadData(data); } catch (e) { msg('That text is not a Hollowkin save.'); } };
    const file = body.querySelector('#sv-file');
    body.querySelector('#sv-import').onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files[0]; if (!f) return;
      try { const data = JSON.parse(await f.text()); this.closeModal(); this.g.loadData(data); } catch (e) { msg('That file is not a Hollowkin save.'); }
    };
  }
  settings(tab = this.settingsTab || 'display') {
    const s = this.g.settings;
    const TABS = { display: 'Display', camera: 'Camera', audio: 'Sound', controls: 'Controls', keys: 'Reference' };
    const pane = {
      display: `
        <div class="field"><label for="st-q">Quality</label><select id="st-q"><option value="low">Low · phones, fewer lights</option><option value="medium">Medium · bloom, more lights</option><option value="high">High · soft shadows</option></select></div>
        <div class="field"><label for="st-perf">Performance overlay</label><input type="checkbox" id="st-perf"><span class="hint">F3</span></div>`,
      camera: `
        <div class="field"><label for="st-fov">Field of view</label><input type="range" id="st-fov" min="60" max="140" step="1"><span class="val" id="st-fov-v"></span><span class="hint">side to side on a wide screen; an upright phone keeps at least two thirds of it</span></div>
        <div class="field"><label for="st-dist">Camera distance</label><input type="range" id="st-dist" min="2.4" max="12" step="0.1"><span class="val" id="st-dist-v"></span><span class="hint">pinch or the wheel changes it in play</span></div>
        <div class="field"><label for="st-sens">Look sensitivity</label><input type="range" id="st-sens" min="0.3" max="2.5" step="0.05"><span class="val" id="st-sens-v"></span></div>
        <div class="field"><label for="st-inv">Invert look Y</label><input type="checkbox" id="st-inv"></div>
        <div class="field"><label for="st-rum">Controller vibration</label><input type="checkbox" id="st-rum"><span class="hint">digging, and being bitten</span></div>`,
      audio: `
        <div class="field"><label for="st-vol">Master volume</label><input type="range" id="st-vol" min="0" max="1" step="0.05"><span class="val" id="st-vol-v"></span></div>
        <div class="field"><label for="st-mus">Music</label><input type="range" id="st-mus" min="0" max="1" step="0.05"><span class="val" id="st-mus-v"></span></div>`,
      controls: `
        <div class="field"><label for="st-auto">Autosave</label><input type="checkbox" id="st-auto"><span class="hint">every 3 minutes</span></div>
        <div class="field"><label for="st-tips">Guidance tips</label><input type="checkbox" id="st-tips"><button id="st-tipreset" class="ghost">Show all tips again</button></div>`,
      keys: controlsTable(),
    };
    this.settingsTab = tab;
    const body = this.modal('Settings', `<div class="tabs">${Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" class="${k === tab ? 'sel' : ''}">${v}</button>`).join('')}</div>${pane[tab]}`);
    body.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { const keep = this.onClose; this.settings(b.dataset.tab); this.onClose = keep; }; });
    const fmt = { fov: (v) => `${Math.round(v)}°`, camDist: (v) => (+v).toFixed(1), sensitivity: (v) => `${(+v).toFixed(2)}×`, volume: (v) => `${Math.round(v * 100)}%`, music: (v) => `${Math.round(v * 100)}%` };
    const bind = (id, key, conv = (v) => v, prop = 'value') => {
      const el = body.querySelector(id); if (!el) return;
      const out = body.querySelector(id + '-v');
      const show = () => { if (out && fmt[key]) out.textContent = fmt[key](s[key]); };
      el[prop] = s[key]; show();
      el.oninput = el.onchange = () => { s[key] = conv(el[prop]); saveSettings(s); this.g.applySettings(); show(); };
    };
    bind('#st-q', 'quality'); bind('#st-vol', 'volume', Number); bind('#st-mus', 'music', Number); bind('#st-sens', 'sensitivity', Number);
    bind('#st-fov', 'fov', Number); bind('#st-dist', 'camDist', Number);
    bind('#st-perf', 'perf', Boolean, 'checked'); bind('#st-inv', 'invertY', Boolean, 'checked'); bind('#st-rum', 'rumble', Boolean, 'checked'); bind('#st-auto', 'autosave', Boolean, 'checked'); bind('#st-tips', 'tips', Boolean, 'checked');
    const tr = body.querySelector('#st-tipreset'); if (tr) tr.onclick = () => { this.g.hud.resetTips(); this.g.hud.toast('Tips will appear again.', 'event', 2500); };
  }
  about(tab = 'kin') {
    const TABS = { kin: 'The kin', lineages: 'Lineages', needs: 'Needs', growing: 'Structures', materials: 'Materials', temper: 'Temperaments' };
    const pane = {
      kin: `<p class="lede">The Hollowkin are hexapod lithovores: chitin-plated, cool-blooded and slow to tire. They eat stone and the things that grow on it, see by heat and by the faint light of lumen, and think, partly, together.</p>
        <p>Every kin is born linked to the <i>chorus</i>, a resonance carried through rock and through lumen-cored spires. Inside it they share what they learn and steady one another. Cut off from it, they become individuals: they remember differently, believe differently, and sometimes refuse.</p>
        <h3>Body</h3><p>Six legs on three-jointed limbs (coxa, femur, tibia). The front pair double as rasps for excavating and kneading. A translucent lumen-sac on the back carries goods and glows with charge. Sensory stalks taste the air; a membrane veil flares when they speak.</p>`,
      lineages: `<div class="guide-grid">${Object.values(MORPHS).map((m) => `<p><b>${m.name}.</b> ${m.desc}</p>`).join('')}</div>`,
      needs: `<div class="guide-grid">${Object.values(NEEDS).map((n) => `<p><b>${n.name}.</b> ${n.desc}</p>`).join('')}</div>`,
      growing: `<div class="guide-grid">${Object.values(STRUCT_DEFS).map((d) => `<p><b>${d.name}.</b> ${d.desc}</p>`).join('')}</div>`,
      materials: `<div class="guide-grid">${Object.values(RES).map((r) => `<p><b style="color:#${r.color.toString(16).padStart(6, '0')}">${r.name}.</b> ${r.desc}</p>`).join('')}</div>`,
      temper: `<p>${Object.values(TRAITS).map((t) => `<span class="tag" title="${t.desc}">${t.name}</span>`).join(' ')}</p><p class="hint" style="color:var(--faint)">Hover or hold a temperament to read it.</p>`,
    };
    const body = this.modal('Field guide', `<div class="tabs">${Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" class="${k === tab ? 'sel' : ''}">${v}</button>`).join('')}</div>${pane[tab]}`);
    body.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { const keep = this.onClose; this.about(b.dataset.tab); this.onClose = keep; }; });
  }
  pauseMenu() {
    const sim = this.g.sim;
    const body = this.modal('Paused', `
      <div class="pause-status"><span><b>${sim.colonyName}</b></span><span>${fmtTime(sim.time)} awake</span><span>${sim.livingCount()} kin</span><span>Chorus ${sim.collective.members}/${sim.collective.total}</span><span>${STORYTELLERS[sim.storyteller.key]?.name || ''}</span></div>
      <nav class="menu-list" style="width:100%">
        <button data-p="resume"><span class="ico">${icon('play')}</span><b>Resume</b><small>Back to ${this.g.player?.c?.name || 'your kin'}</small></button>
        <button data-p="save"><span class="ico">${icon('chronicle')}</span><b>Save and load</b><small>Four slots, or move a save between devices</small></button>
        <button data-p="settings"><span class="ico">${icon('menu')}</span><b>Settings</b><small>Display, camera, sound, controls</small></button>
        <button data-p="about"><span class="ico">${icon('colony')}</span><b>Field guide</b><small>Who the kin are and how they live</small></button>
        <button data-p="quit"><span class="ico">${icon('exit')}</span><b>Return to title</b><small>${this.g.settings.autosave ? 'The colony is autosaved first' : 'Autosave is off: save first'}</small></button>
      </nav>`);
    this.onClose = () => this.g.resume();
    body.querySelectorAll('[data-p]').forEach((b) => {
      b.onclick = () => {
        const p = b.dataset.p;
        if (p === 'resume') this.closeModal();
        else { this.onClose = null; if (p === 'save') this.loadScreen(); if (p === 'settings') { this.settings(); this.onClose = () => this.g.resume(); } if (p === 'about') { this.about(); this.onClose = () => this.g.resume(); } if (p === 'quit') { this.closeModal(); this.g.quitToTitle(); } }
      };
    });
  }
}

const ago = (at) => { const m = Math.round((Date.now() - at) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(at).toLocaleDateString(); };

export function controlsTable() {
  const rows = [
    ['Move', 'WASD / arrows', 'Left stick', 'Left thumb'],
    ['Look', 'Mouse (click to capture)', 'Right stick', 'Drag right side'],
    ['Dig (hold)', 'Left mouse', 'RT', 'DIG'],
    ['Secrete resin (hold)', 'Right mouse / R', 'LT', 'RESIN'],
    ['Interact (hold)', 'E', 'A', 'ACT'],
    ['Inhabit another kin', 'Q', 'Y', 'SWAP'],
    ['Mark rock to dig · Shift: tunnel', 'F', 'RB', 'MARK'],
    ['Seed a structure', 'B', 'LB', 'GROW'],
    ['Sprint', 'Shift', 'Left stick click', 'Push stick fully'],
    ['Colony view', 'Tab / M', 'View', 'Colony button'],
    ['Call the chorus (nearby kin turn to you)', 'C', 'X', '—'],
    ['Chronicle', 'J', 'D-pad ←', 'Chronicle button'],
    ['Pause · speed', 'P · .', '—', 'Colony view'],
    ['Zoom', 'Wheel', 'D-pad ↑↓', 'Pinch'],
    ['Pause menu', 'Esc', 'Menu', 'Menu button'],
  ];
  return `<table class="keys"><tr><td></td><td><b>Keyboard</b></td><td><b>Controller</b></td><td><b>Touch</b></td></tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>
    <p style="color:var(--dim);font-size:12px">Colony view: left-click to use a tool, right-drag or middle-drag to orbit, wheel to zoom, WASD to pan, [ ] to resize. </p>
    <p style="color:var(--dim);font-size:12px">Colony view on a controller: the ring at the screen centre is the cursor. Left stick pans, right stick orbits, D-pad ↑↓ zooms, A uses the tool, LB/RB change tool, X turns the panel's pages, Y inhabits the selected kin, B steps back. In menus: D-pad or left stick to move, A to select, B to go back, LB/RB to switch tabs.</p>`;
}
