// Minimal third-person HUD built from the kin's own senses: four need-pods, identity, the
// Signal's bearing, chorus membership, carried goods, contextual prompts, toasts and tips.
import { NEEDS } from '../sim/creature.js';
import { MORPHS, TRAITS } from '../sim/genome.js';
import { RES } from '../config.js';
import { STRUCT_DEFS } from '../sim/structures.js';
import { beliefOf } from '../sim/collective.js';
import { icon } from './brand.js';

const $ = (id) => document.getElementById(id);
const NEED_COL = { charge: '#ffb36b', saturation: '#6fd0ff', coherence: '#9ef0e0', integrity: '#ff8aa8' };

export class HUD {
  constructor(game) {
    this.g = game;
    this.el = $('hud');
    this.needEls = {};
    const needs = $('needs');
    for (const k of Object.keys(NEEDS)) {
      const d = document.createElement('div'); d.className = 'need';
      d.style.setProperty('--c', NEED_COL[k]); d.title = NEEDS[k].name;
      // a pod: the ring is the level, the glyph says which need, the label is for learning them
      d.innerHTML = `<div class="pod"><svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="rgba(12,7,6,0.62)" stroke="rgba(255,255,255,0.09)" stroke-width="3.2"/><path d="" fill="none" stroke="${NEED_COL[k]}" stroke-width="3.2" stroke-linecap="round"/></svg>${icon(k, 18)}</div><span>${NEEDS[k].short}</span>`;
      needs.appendChild(d); this.needEls[k] = d;
    }
    this.toastBox = $('toasts');
    this.tipShown = new Set(); try { JSON.parse(localStorage.getItem('hollowkin.tips') || '[]').forEach((t) => this.tipShown.add(t)); } catch (e) { /* storage unavailable */ }
    this.tipT = 0;
    this.bindButtons();
    this.lastCtx = '';
  }
  bindButtons() {
    this.el.querySelectorAll('#hud-buttons button').forEach((b) => b.addEventListener('click', () => this.g.uiAction(b.dataset.act)));
    const tb = document.querySelectorAll('#touch .tb');
    tb.forEach((b) => {
      const down = (e) => { e.preventDefault(); b.classList.add('down'); this.g.input.touchButton(b.dataset.b, true); };
      const up = (e) => { e.preventDefault(); b.classList.remove('down'); this.g.input.touchButton(b.dataset.b, false); };
      b.addEventListener('touchstart', down, { passive: false }); b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false });
      b.addEventListener('mousedown', down); b.addEventListener('mouseup', up);
    });
    this.stickVis = document.createElement('div'); this.stickVis.id = 'stick-vis'; this.stickVis.innerHTML = '<i></i>'; this.stickVis.style.display = 'none';
    document.body.appendChild(this.stickVis);
  }
  show(on) { this.el.classList.toggle('hidden', !on); }
  arc(frac) {
    const f = Math.max(0.001, Math.min(0.999, frac));
    const a0 = -Math.PI / 2, a1 = a0 + f * Math.PI * 2;
    const x0 = 23 + 19 * Math.cos(a0), y0 = 23 + 19 * Math.sin(a0), x1 = 23 + 19 * Math.cos(a1), y1 = 23 + 19 * Math.sin(a1);
    return `M ${x0} ${y0} A 19 19 0 ${f > 0.5 ? 1 : 0} 1 ${x1} ${y1}`;
  }
  update(dt) {
    const g = this.g, c = g.player.c, sim = g.sim;
    const touch = g.input.device === 'touch';
    $('touch').classList.toggle('hidden', !touch);
    const st = g.input.touch.stick;
    this.stickVis.style.display = touch && st ? 'block' : 'none';
    if (st) { this.stickVis.style.left = st.ox + 'px'; this.stickVis.style.top = st.oy + 'px'; const i = this.stickVis.firstChild; i.style.transform = `translate(${Math.max(-40, Math.min(40, st.x - st.ox))}px, ${Math.max(-40, Math.min(40, st.y - st.oy))}px)`; }
    if (!c) return;
    $('id-name').textContent = c.name;
    const calling = Object.entries(c.skills).sort((a, b) => b[1] - a[1])[0][0];
    const callName = { dig: 'Excavator', haul: 'Carrier', weave: 'Weaver', tend: 'Cultivator', guard: 'Sentinel', interpret: 'Interpreter' }[calling];
    const sub = `${MORPHS[c.genome.morph].name} · ${callName} · gen ${c.generation}${c.lostLeg >= 0 ? ' · five-legged' : ''}`;
    if ($('id-sub').textContent !== sub) $('id-sub').textContent = sub;
    const act = { dig: 'Excavating', build: 'Working', gather: 'Gathering', feed: 'Feeding', drink: 'Saturating', regen: 'Regenerating', commune: 'Communing', interpret: 'Listening', walk: 'Moving', carry: 'Carrying', idle: 'Still', climb: 'Climbing', fight: 'Fighting' }[c.activity] || '';
    const actT = c.alive ? act : 'Dead';
    const ia = $('id-act'); if (ia.textContent !== actT) { ia.textContent = actT; ia.dataset.a = c.alive ? c.activity : 'dead'; }
    for (const k in this.needEls) {
      const v = c.needs[k];
      const el = this.needEls[k];
      el.querySelector('path').setAttribute('d', this.arc(v));
      el.classList.toggle('low', v < 0.22);
      el.classList.toggle('full', v > 0.97);
    }
    const chip = $('chorus-chip');
    const sync = Math.round((sim.collective.sync || 0) * 100);
    const ct = c.inChorus ? `Chorus ${sim.collective.members}/${sim.collective.total} · sync ${sync}%` : `Cut off from the chorus${c.unboundUntil > sim.time ? ' · severed' : ''}`;
    if ($('chorus-text').textContent !== ct) $('chorus-text').textContent = ct;
    $('sync-fill').style.width = (c.inChorus ? sync : 0) + '%';
    chip.classList.toggle('out', !c.inChorus);
    const cargo = $('cargo');
    const key = c.carrying.join(',');
    if (cargo.dataset.k !== key) { cargo.dataset.k = key; cargo.innerHTML = c.carrying.map((t) => `<i title="${RES[t].name}" style="color:#${RES[t].color.toString(16).padStart(6, '0')}"></i>`).join(''); }
    // the Signal's bearing relative to the view
    const s = sim.layout.signal, cam = g.tpCam;
    const ang = Math.atan2(s.x - c.pos.x, s.z - c.pos.z);
    let rel = ang - cam.yaw; while (rel > Math.PI) rel -= Math.PI * 2; while (rel < -Math.PI) rel += Math.PI * 2;
    const dist = Math.hypot(s.x - c.pos.x, s.y - c.pos.y, s.z - c.pos.z);
    const dot = $('signal-dot');
    dot.style.left = `${50 - Math.max(-1, Math.min(1, rel / (Math.PI * 0.75))) * 50}%`;
    const strength = Math.max(0.15, Math.min(1, 1.4 - dist / 45));
    const pulse = g.signalFlash;
    dot.style.opacity = (0.3 + strength * 0.5 + pulse * 0.5).toFixed(2);
    dot.style.transform = `scale(${0.7 + strength * 0.6 + pulse * 0.8})`;
    $('signal-label').textContent = sim.flags.ending === 'silence' ? 'The Signal · silent' : sim.flags.ending === 'answer' ? 'The Sleeper · answering' : sim.colonyKnowledge.includes('sleeper') ? 'The Sleeper' : dist < 14 ? 'The Signal · very close' : 'The Signal';
    if (sim.flags.ending === 'silence') dot.style.opacity = '0.12';
    // context
    const ctxEl = $('context');
    const pc = g.player.context;
    const keyName = g.input.device === 'gamepad' ? 'A' : g.input.device === 'touch' ? 'ACT' : 'E';
    let label = pc ? `<kbd>${keyName}</kbd>${pc.label}` : '';
    if (g.buildMode) label = `<kbd>${keyName}</kbd>Seed a ${STRUCT_DEFS[g.buildMode].name} here · <kbd>${g.input.device === 'gamepad' ? 'B' : 'Esc'}</kbd>cancel${g.buildValid ? '' : ` — ${g.buildWhy}`}`;
    if (label !== this.lastCtx) { ctxEl.innerHTML = label; this.lastCtx = label; padGlyphs(ctxEl); }
    ctxEl.classList.toggle('show', !!label);
    $('reticle').classList.toggle('reach', !!g.aimInReach);
    // tips fade
    if (this.tipT > 0) { this.tipT -= dt; if (this.tipT <= 0) $('tip').classList.remove('show'); }
  }
  toast(text, kind = 'event', ms = 7000) {
    const d = document.createElement('div'); d.className = 'toast ' + kind; d.textContent = text;
    this.toastBox.prepend(d);
    while (this.toastBox.children.length > 4) this.toastBox.lastChild.remove();
    setTimeout(() => d.classList.add('fade'), ms); setTimeout(() => d.remove(), ms + 1100);
  }
  tip(id, html, secs = 8) {
    if (this.tipShown.has(id)) return false;
    this.tipShown.add(id); try { localStorage.setItem('hollowkin.tips', JSON.stringify([...this.tipShown])); } catch (e) { /* storage unavailable */ }
    const el = $('tip'); el.innerHTML = html; padGlyphs(el); el.classList.add('show'); this.tipT = secs;
    return true;
  }
  resetTips() { this.tipShown.clear(); try { localStorage.removeItem('hollowkin.tips'); } catch (e) { /* storage unavailable */ } }
  buildPicker(on, onPick) {
    const el = $('build-picker');
    el.classList.toggle('hidden', !on);
    if (!on) return;
    el.className = 'panel';
    el.innerHTML = '';
    for (const k of ['maw', 'cocoon', 'spire', 'brood', 'buttress']) {
      const d = STRUCT_DEFS[k];
      const b = document.createElement('button');
      b.innerHTML = `${d.name}<small>${Object.entries(d.cost).map(([r, n]) => `${n} ${RES[r].name}`).join(' · ')}</small>`;
      b.onclick = () => onPick(k);
      el.appendChild(b);
    }
    const x = document.createElement('button'); x.textContent = 'Cancel'; x.onclick = () => onPick(null); el.appendChild(x);
  }
}

// controller face buttons get their own coloured glyphs wherever a key is named
export function padGlyphs(el) { for (const k of el.querySelectorAll('kbd')) if (/^[ABXY]$/.test(k.textContent)) k.className = 'pb pb-' + k.textContent; }

export function describeKin(sim, c) {
  const b = beliefOf(c);
  const traits = c.traits.map((t) => `<span class="tag" title="${TRAITS[t]?.desc || ''}">${TRAITS[t]?.name || t}</span>`).join('');
  const bars = Object.keys(NEEDS).map((k) => `<div title="${NEEDS[k].desc}">${NEEDS[k].name}<div class="bar"><i style="width:${Math.round(c.needs[k] * 100)}%;background:${NEED_COL[k]}"></i></div></div>`).join('');
  const skills = Object.entries(c.skills).map(([k, v]) => `${k} <b>${v}</b>`).join(' · ');
  const rels = Object.entries(c.relations).map(([id, r]) => [sim.byId(+id), r]).filter(([o, r]) => o && (Math.abs(r.res) > 0.15 || r.tether)).sort((a, b) => b[1].res - a[1].res)
    .map(([o, r]) => `<div>${o.name}${o.alive ? '' : ' (dead)'} — <i>${relKind(r)}</i></div>`).join('') || '<div class="meta">No strong bonds yet.</div>';
  const mems = [...c.memories].reverse().slice(0, 10).map((m) => `<div class="mem">${m.text}</div>`).join('');
  const age = Math.floor((sim.time - c.born) / 60);
  return `<h4>${c.name}${c.alive ? '' : ' · dead'}</h4>
    <div>${MORPHS[c.genome.morph].name}, generation ${c.generation}, ${age} min old${c.lostLeg >= 0 ? ', missing a leg' : ''}${c.genome.mutation ? `, mutation: ${c.genome.mutation}` : ''}</div>
    <div style="color:var(--dim);font-style:italic">${MORPHS[c.genome.morph].desc}</div>
    <div>${traits}</div>
    <h4>Now</h4><div>${c.alive ? (c.controlled ? 'Inhabited by you' : c.task ? c.taskLabel : 'Deciding') : `Died: ${c.cause}`}</div>
    ${c.decision ? `<div style="color:var(--dim);font-size:11px">Weighing: ${c.decision.map(([l, s]) => `${l} ${s}`).join(' · ')}</div>` : ''}
    <h4>Body</h4>${bars}
    <h4>Mind</h4><div>${c.inChorus ? 'Linked to the chorus' : 'Isolated from the chorus'} · individuation ${Math.round(c.drift * 100)}%</div><div>${b.text}</div>
    <h4>Skills</h4><div>${skills}</div>
    <h4>Bonds</h4>${rels}
    <h4>Memories</h4>${mems}`;
}
export function relKind(r) {
  if (r.tether) return r.res > 0.3 ? 'tethered by the brood, resonant' : 'tethered by the brood';
  if (r.res > 0.55) return 'resonant — their patterns stabilise each other';
  if (r.res > 0.2) return 'attuned';
  if (r.res < -0.45) return 'dissonant — contact disturbs it';
  if (r.res < -0.15) return 'jarring';
  return 'unattuned';
}
