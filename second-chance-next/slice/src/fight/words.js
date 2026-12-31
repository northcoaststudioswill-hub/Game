/* FIGHT: the few words on the picture: who said what, over his own head (so in the dark you can see where a voice is), and what a button does, the first
   times it would help and never again. The words are in content/lines/fight. */
export function makeWords(game, F) {
  const { bus, ui, input, data, player } = game, p = player.body, box = () => ui.layer('world'), learnt = {}, ENOUGH = { step: 3, lamp: 1, loose: 3, quiet: 2, hold: 2, shove: 2, hit: 2 }; let line = null, lineT = 0, who = null, el = null, tip = null, shown = '', cur = '';
  const at = { x: 0, y: 0, z: 0 }, H = F.hint = { id: '', act: '', on: at }, know = id => (learnt[id] || 0) >= ENOUGH[id], did = id => { learnt[id] = (learnt[id] || 0) + 1; }, ACT = { step: 'step', lamp: 'power', loose: 'hit', quiet: 'attend', hold: 'use', shove: 'hit', hit: 'hit' };
  bus.on('fight.under', () => did('step')); bus.on('fight.lamp', () => did('lamp')); bus.on('fight.elbow', () => did('loose')); bus.on('fight.grab', () => did('hold')); bus.on('fight.shove', () => did('shove')); bus.on('fight.hit', () => did('hit'));
  bus.on('fight.bark', (l, f) => { line = l.say; lineT = 1.5 + l.say.length * 0.05; who = f; });
  const put = (id, x, y, z) => { H.id = id; H.act = ACT[id]; at.x = x; at.y = y; at.z = z; }; let quietT = 0;
  function choose(dt) {
    H.id = ''; if (!F.on || F.rest || F.down || F.ending) return; if (F.def.kind === 'grip') { if (F.grip.held()) put('loose', p.x, p.y + 1.95, p.z); return; } const D = F.dez;
    if (D.state === 'hugged') { put('loose', p.x, p.y + 1.95, p.z); return; } if (D.state === 'hold' && !know('shove')) { put('shove', D.held.body.x, D.held.body.y + 2.05, D.held.body.z); return; }
    if (!know('step')) for (let i = 0; i < F.men.length; i++) { const m = F.men[i], b = m.body; if (m.state === 'windup' && m.kind !== 'hug' && m.kind !== 'answer' && m.know) { const s = m.arm * 0.95; put('step', b.x - Math.cos(b.yaw) * s, b.y + 1.5, b.z + Math.sin(b.yaw) * s); return; } }
    const l = F.lamp(); if (D.bottle && l && l.level > 0.5) { put('lamp', l.at[0], l.at[1] - 0.35, l.at[2]); return; }
    if (!know('hold') && D.best && D.best.blocks && !D.state) { put('hold', D.best.body.x, D.best.body.y + 2.05, D.best.body.z); return; }
    if (D.quiet && D.hidden > 0.5) { quietT += dt; if (quietT > 1.5) { quietT = -99; did('quiet'); did('quiet'); } } if (!know('quiet') && D.hidden > 0.6 && !D.state && F.near) put('quiet', p.x, p.y + 1.95, p.z);
  }
  const v = { x: 0, y: 0, on: false };
  function project(x, y, z) { const c = game.cam.three, m = c.matrixWorldInverse.elements, q = c.projectionMatrix.elements, vx = m[0] * x + m[4] * y + m[8] * z + m[12], vy = m[1] * x + m[5] * y + m[9] * z + m[13], vz = m[2] * x + m[6] * y + m[10] * z + m[14], W = innerWidth, S = innerHeight, k = vz < -0.2 ? -1 / vz : 4; v.x = Math.max(W * 0.12, Math.min(W * 0.88, (vx * q[0] * k * 0.5 + 0.5) * W)); v.y = Math.max(S * 0.12, Math.min(S * 0.8, vz < -0.2 ? (0.5 - vy * q[5] * k * 0.5) * S : S * 0.72)); }
  const make = style => { const e = document.createElement('div'); e.className = 'lab'; e.style.cssText = style; box().append(e); return e; };
  return {
    fixed(dt) { if (lineT > 0 && (lineT -= dt) <= 0) line = null; choose(dt); },
    clear() { line = null; H.id = ''; quietT = 0; }, said: () => line,
    frame() {
      if (game.headless || !box()) return;
      if (line || shown) { if (!el) el = make('font: 500 calc(var(--u) * 1.2)/1.3 Newsreader, Georgia, serif; background: rgba(11,14,20,.72); padding: .28em .7em;'); if (shown !== (line || '')) { shown = line || ''; el.textContent = shown; el.style.display = shown ? '' : 'none'; } if (line && who) { const m = who.mover || p; project(m.x, m.y + (who.poseName === 'm_sit' || who.poseName === 'm_spent' ? 1.2 : 2.02), m.z); el.style.transform = `translate(${v.x | 0}px, ${v.y | 0}px) translate(-50%, -100%)`; } }
      const key = H.id && !(line && who === player.figure && H.id === 'loose') ? H.id + input.device + input.label(H.act) : ''; if (key !== cur) { cur = key; if (!tip) tip = make('font-weight: 600;'); tip.style.display = key ? '' : 'none'; if (key) { tip.textContent = ''; const k = input.label(H.act); if (k) { const b = document.createElement('span'); b.className = 'key'; b.textContent = k; tip.append(b); } tip.append(data.line('fight_' + H.id)); } } if (key) { project(at.x, at.y, at.z); tip.style.transform = `translate(${v.x | 0}px, ${v.y | 0}px) translate(-50%, -100%)`; }
    }
  };
}
