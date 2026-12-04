// Main menu, new-civilization setup, save slots, settings, controls and the species codex.
import { STORYTELLERS } from '../sim/storyteller.js';
import { MORPHS, TRAITS } from '../sim/genome.js';
import { STRUCT_DEFS } from '../sim/structures.js';
import { NEEDS } from '../sim/creature.js';
import { RES } from '../config.js';
import { fmtTime } from '../core/util.js';

const $ = (id) => document.getElementById(id);
const SLOTS = ['auto', '1', '2', '3'];
const SETTINGS_KEY = 'hollowkin.settings';

export function defaultQuality() {
  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 1100);
  return mobile ? 'low' : 'medium';
}
export function loadSettings() {
  const d = { quality: defaultQuality(), volume: 0.8, music: 0.5, sensitivity: 1, invertY: false, perf: false, autosave: true, tips: true };
  try { return { ...d, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; } catch (e) { return d; }
}
export function saveSettings(s) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ } }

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
    $('btn-continue').classList.toggle('hidden', !(this.g.sim && this.g.inGame) && !latest);
    $('btn-continue').textContent = this.g.inGame ? 'Resume' : 'Continue';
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
    const body = this.modal('New Civilization', `
      <p>Six kin wake in a warm hollow of stone, beside the Heartmound that fed them while they slept. Something beyond the rock is calling — a slow, nine-beat pulse that every one of them can feel.</p>
      <div class="field"><label>Name of the chorus</label><input type="text" id="nc-name" value="The First Chorus" maxlength="32"></div>
      <div class="field"><label>World seed</label><input type="number" id="nc-seed" value="${seed}"> <button id="nc-reroll">↻</button></div>
      <div class="field"><label>Graphics</label><select id="nc-q"><option value="low">Low (phones)</option><option value="medium">Medium</option><option value="high">High (shadows)</option></select></div>
      <h3>Storyteller</h3><div class="cards">${Object.entries(STORYTELLERS).map(([k, v]) => `<div class="card${k === story ? ' sel' : ''}" data-st="${k}"><b>${v.name}</b><span>${v.desc}</span></div>`).join('')}</div>
      <div class="row-btns"><button id="nc-go" style="font-size:16px;padding:12px 26px">Awaken</button></div>`);
    body.querySelector('#nc-q').value = s.quality;
    body.querySelector('#nc-reroll').onclick = () => { body.querySelector('#nc-seed').value = Math.floor(Math.random() * 99999); };
    body.querySelectorAll('.card').forEach((c) => { c.onclick = () => { story = c.dataset.st; body.querySelectorAll('.card').forEach((x) => x.classList.toggle('sel', x === c)); }; });
    body.querySelector('#nc-go').onclick = () => {
      s.quality = body.querySelector('#nc-q').value; saveSettings(s); this.g.applySettings();
      const opts = { seed: (+body.querySelector('#nc-seed').value | 0) || 1, storyteller: story, colonyName: body.querySelector('#nc-name').value.trim() || 'The First Chorus' };
      this.closeModal(); this.g.startNew(opts);
    };
  }
  loadScreen() {
    const rows = SLOTS.map((slot) => {
      const m = Saves.meta(slot);
      return `<div class="slot"><div><b>${slot === 'auto' ? 'Autosave' : 'Slot ' + slot}</b><div class="meta">${m ? `${m.name} · ${fmtTime(m.t)} survived · ${m.pop} kin · ${STORYTELLERS[m.story]?.name || ''} · ${new Date(m.at).toLocaleString()}` : 'Empty'}</div></div>
        <div>${this.g.inGame && slot !== 'auto' ? `<button data-save="${slot}">Save</button> ` : ''}${m ? `<button data-load="${slot}">Load</button> <button data-del="${slot}" title="Delete">✕</button>` : ''}</div></div>`;
    }).join('');
    const body = this.modal(this.g.inGame ? 'Save / Load' : 'Load', `${rows}
      <div class="row-btns">${this.g.inGame ? (window.self === window.top ? '<button id="sv-export">Export to file</button>' : '') + '<button id="sv-copy">Copy save</button>' : ''}<button id="sv-import">Import from file</button><button id="sv-paste">Paste save</button><input type="file" id="sv-file" accept=".json,application/json" class="hidden"></div>
      <div id="sv-pastebox" class="hidden"><textarea id="sv-text" rows="4" style="width:100%;background:rgba(0,0,0,.35);color:var(--ink);border:1px solid rgba(255,179,107,.3);border-radius:8px;font-size:12px" placeholder="Paste a copied save here"></textarea><div class="row-btns"><button id="sv-pasteload">Load pasted save</button></div></div>
      <div id="sv-msg" style="color:var(--amber);font-size:12px"></div>
      <p style="color:var(--dim);font-size:12px">Saves record the terrain you changed, every kin with their memories and bonds, structures, designations, the chronicle and the storyteller's state. They live in this browser; export a file to keep one safe.</p>`);
    body.querySelectorAll('[data-save]').forEach((b) => { b.onclick = () => { const r = Saves.write(b.dataset.save, this.g.sim); this.g.hud.toast(r.ok ? `Saved (${r.kb} KB).` : r.why, r.ok ? 'discovery' : 'hardship', 3500); this.loadScreen(); }; });
    body.querySelectorAll('[data-load]').forEach((b) => { b.onclick = () => { this.closeModal(); this.g.loadSlot(b.dataset.load); }; });
    body.querySelectorAll('[data-del]').forEach((b) => { b.onclick = () => { if (b.dataset.sure) { Saves.remove(b.dataset.del); this.loadScreen(); } else { b.dataset.sure = 1; b.textContent = 'Delete?'; } }; });
    const ex = body.querySelector('#sv-export');
    if (ex) ex.onclick = () => {
      const blob = new Blob([JSON.stringify(this.g.sim.serialize())], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hollowkin-${this.g.sim.colonyName.replace(/\W+/g, '-')}-${Math.floor(this.g.sim.time)}.json`; a.click();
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
  settings() {
    const s = this.g.settings;
    const body = this.modal('Settings', `
      <h3>Graphics</h3>
      <div class="field"><label>Quality</label><select id="st-q"><option value="low">Low — phones, reduced lights &amp; detail</option><option value="medium">Medium — bloom, more lights</option><option value="high">High — soft shadows, full detail</option></select></div>
      <div class="field"><label>Performance overlay</label><input type="checkbox" id="st-perf"> <span style="color:var(--dim);font-size:12px">(F3)</span></div>
      <h3>Audio</h3>
      <div class="field"><label>Master volume</label><input type="range" id="st-vol" min="0" max="1" step="0.05"></div>
      <div class="field"><label>Music</label><input type="range" id="st-mus" min="0" max="1" step="0.05"></div>
      <h3>Controls</h3>
      <div class="field"><label>Look sensitivity</label><input type="range" id="st-sens" min="0.3" max="2.5" step="0.05"></div>
      <div class="field"><label>Invert look Y</label><input type="checkbox" id="st-inv"></div>
      <div class="field"><label>Autosave (every 3 min)</label><input type="checkbox" id="st-auto"></div>
      <div class="field"><label>Guidance tips</label><input type="checkbox" id="st-tips"> <button id="st-tipreset">Show all tips again</button></div>
      <h3>Controls reference</h3>${controlsTable()}`);
    const q = body.querySelector('#st-q'); q.value = s.quality;
    const bind = (id, key, conv = (v) => v, prop = 'value') => { const el = body.querySelector(id); el[prop] = s[key]; el.oninput = el.onchange = () => { s[key] = conv(el[prop]); saveSettings(s); this.g.applySettings(); }; };
    bind('#st-q', 'quality'); bind('#st-vol', 'volume', Number); bind('#st-mus', 'music', Number); bind('#st-sens', 'sensitivity', Number);
    bind('#st-perf', 'perf', Boolean, 'checked'); bind('#st-inv', 'invertY', Boolean, 'checked'); bind('#st-auto', 'autosave', Boolean, 'checked'); bind('#st-tips', 'tips', Boolean, 'checked');
    body.querySelector('#st-tipreset').onclick = () => { this.g.hud.resetTips(); this.g.hud.toast('Tips will appear again.', 'event', 2500); };
  }
  about() {
    this.modal('About the Kin', `
      <p>The Hollowkin are hexapod lithovores: chitin-plated, cool-blooded and slow to tire. They eat stone and the things that grow on it, see by heat and by the faint light of lumen, and think — partly — together. Every kin is born linked to the <i>chorus</i>, a resonance carried through rock and through lumen-cored spires. Inside it they share what they learn and steady one another. Cut off from it, they become individuals: they remember differently, believe differently, and sometimes refuse.</p>
      <h3>Body</h3><p>Six legs on three-jointed limbs (coxa, femur, tibia). Front pair doubles as rasps for excavating and kneading. A translucent lumen-sac on the back carries goods and glows with charge. Sensory stalks taste the air; a membrane veil flares when they speak.</p>
      <h3>Lineages</h3>${Object.values(MORPHS).map((m) => `<p><b>${m.name}.</b> ${m.desc}</p>`).join('')}
      <h3>Needs</h3>${Object.values(NEEDS).map((n) => `<p><b>${n.name}.</b> ${n.desc}</p>`).join('')}
      <h3>Living structures</h3>${Object.values(STRUCT_DEFS).map((d) => `<p><b>${d.name}.</b> ${d.desc}</p>`).join('')}
      <h3>Materials</h3>${Object.values(RES).map((r) => `<p><b>${r.name}.</b> ${r.desc}</p>`).join('')}
      <h3>Temperaments</h3><p>${Object.values(TRAITS).map((t) => `<span class="tag" title="${t.desc}">${t.name}</span>`).join(' ')}</p>`);
  }
  pauseMenu() {
    const body = this.modal('Paused', `<div class="menu-buttons" style="width:100%">
      <button data-p="resume">Resume</button><button data-p="save">Save / Load</button><button data-p="settings">Settings</button><button data-p="about">About the Kin</button><button data-p="quit">Return to title</button></div>`);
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

export function controlsTable() {
  const rows = [
    ['Move', 'WASD / arrows', 'Left stick', 'Left thumb'],
    ['Look', 'Mouse (click to capture)', 'Right stick', 'Drag right side'],
    ['Dig (hold)', 'Left mouse', 'RT', 'DIG'],
    ['Secrete resin (hold)', 'Right mouse / R', 'LT', 'SECRETE'],
    ['Interact (hold)', 'E', 'A', 'ACT'],
    ['Inhabit another kin', 'Q', 'Y', 'SWAP'],
    ['Mark rock to dig · Shift: tunnel', 'F', 'RB', 'MARK'],
    ['Seed a structure', 'B', 'LB', 'GROW'],
    ['Sprint', 'Shift', 'Left stick click', 'Push stick fully'],
    ['Colony view', 'Tab / M', 'View', '◎'],
    ['Chronicle', 'J', '—', '☰'],
    ['Pause · speed', 'P · .', '—', 'Colony view'],
    ['Zoom', 'Wheel', 'D-pad ↑↓', 'Pinch'],
    ['Menu', 'Esc', 'Menu', '≡'],
  ];
  return `<table class="keys"><tr><td></td><td><b>Keyboard</b></td><td><b>Controller</b></td><td><b>Touch</b></td></tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>
    <p style="color:var(--dim);font-size:12px">Colony view: left-click to use a tool, right-drag or middle-drag to orbit, wheel to zoom, WASD to pan, [ ] to resize. On a controller the screen centre is the cursor and A applies the tool.</p>`;
}
