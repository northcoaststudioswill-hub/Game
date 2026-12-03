'use strict';
// Starhaven (3D): the developer menu. A DEV tab in the pause menu, so it works by touch, keys and controller alike.
// Open it with the ` key (or F2), the controller's View / Select button, or turn on Settings > Developer options
// (?dev in the address does the same). What it holds:
//   WARP      any chapter or part, straight there; three saved spots per browser; a hop forward; back to ground
//   WREN      god mode, endless ink, full hearts, armed or not, fly (no walls, no gravity: she goes where you look)
//   WORLD     game speed, the hour of day held, enemies frozen, every foe gone, a wolf at her feet
//   PICTURE   the stats overlay, wireframe, outlines off, post effects off, the HUD hidden, Wren hidden
//   STORY     where the story is, its flags, every chapter unlocked, the save wiped, errors seen
// Everything it changes is for testing: none of it is kept in the save, only its own switches are.
(function (S) {
  const KEYD = 'starhaven3d.dev';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEYD) || '{}'); } catch (e) { return {}; } };
  const D = S.dev = Object.assign({ on: false, god: false, ink: false, fly: false, speed: 1, hour: null, freeze: false, stats: false, wire: false, noInk: false, noPost: false, noHud: false, hideWren: false, marks: [] }, load());
  if (new URLSearchParams(location.search).has('dev')) D.on = true;
  D.fly = false; D.speed = 1; D.freeze = false; D.wire = false; D.noInk = false; D.noPost = false; D.hideWren = false;   // the risky switches start off every load
  D.save = () => { try { localStorage.setItem(KEYD, JSON.stringify({ on: D.on, god: D.god, ink: D.ink, stats: D.stats, noHud: D.noHud, hour: D.hour, marks: D.marks })); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const P = () => S.actors && S.actors.player;
  let msg = '';
  const say = t => { msg = t; S.ui && S.ui.toast && S.ui.toast(t); };

  // ---- the page
  const tog = (k, label, hint) => `<button class="m-row" data-dv="${k}"><span>${label}${hint ? `<small>${hint}</small>` : ''}</span><b>${D[k] ? 'On' : 'Off'}</b></button>`;
  const btn = (a, label, cls) => `<button class="m-big${cls ? ' ' + cls : ''}" data-da="${a}">${label}</button>`;
  const head = t => `<h4 class="dv-h">${t}</h4>`;
  D.html = function () {
    const p = P(), St = S.story, ar = p ? S.world.areaAt(p.pos.x, p.pos.z) : null, foes = (S.actors.wolves || []).filter(w => !w.dead && !w.gone).length, inf = S.gfx.renderer && S.gfx.renderer.info.render;
    const flags = Object.keys(S.flags).filter(k => S.flags[k]).slice(0, 40).join(', ') || 'none';
    let h = `<div class="dv"><p class="dv-st">${esc(ar ? ar.name : '?')} · step <b>${esc(St.step || '-')}</b>${St.busy ? ' (busy)' : ''}<br>`;
    h += p ? `x ${p.pos.x.toFixed(1)} · y ${p.pos.y.toFixed(1)} · z ${p.pos.z.toFixed(1)} · ${esc(p.state)} · hearts ${p.hp} · ink ${(p.ink || 0).toFixed(1)}` : '';
    h += `<br>${Math.round(S.fpsAvg || 0)} fps · ${inf ? inf.calls + ' draws · ' + Math.round(inf.triangles / 1000) + 'k tris' : ''} · foes ${foes}${S.errors.length ? ' · <b class="dv-bad">' + S.errors.length + ' errors</b>' : ''}</p>`;
    if (msg) h += `<p class="dv-msg">${esc(msg)}</p>`;
    h += head('WREN') + '<div class="dv-grid">' + tog('god', 'God mode', 'Nothing hurts her') + tog('ink', 'Endless ink', 'Paint and strokes never run dry') + tog('fly', 'Fly', 'No walls or gravity: she goes where the camera looks')
      + btn('heal', 'Full hearts') + btn('arm', p && S.flags.armed ? 'Put the daggers away' : 'Give her the daggers') + btn('ground', 'Drop her to the ground') + btn('hop', 'Hop 15 m forward') + '</div>';
    h += head('WARP · SAVED SPOTS') + [0, 1, 2].map(i => { const m = D.marks[i]; return `<div class="dv-pair">${btn('mark' + i, 'Save spot ' + (i + 1), 'half')}${btn('goto' + i, m ? 'Go to spot ' + (i + 1) + '<small>' + esc(m.area) + ' ' + m.x.toFixed(0) + ', ' + m.z.toFixed(0) + '</small>' : 'Spot ' + (i + 1) + ' empty', 'half' + (m ? '' : ' ghost'))}</div>`; }).join('');
    h += head('WARP · CHAPTERS') + '<div class="dv-grid">' + (S.CHAPTERS || []).map(([id, name]) => btn('jump:' + id, esc(name))).join('') + '</div>';
    h += head('WORLD') + '<div class="dv-grid">' + `<button class="m-row" data-da="speed"><span>Game speed<small>Slow it down to watch an animation, speed it up to get somewhere</small></span><b>${D.speed}×</b></button>`
      + `<button class="m-row" data-da="hour"><span>Time of day<small>Hold the sky at one hour</small></span><b>${esc(D.hour || 'Story')}</b></button>`
      + tog('freeze', 'Freeze enemies', 'Wolves, glass and ash stand still') + btn('kill', 'Defeat every enemy here') + btn('wolf', 'Spawn a wolf in front of her') + '</div>';
    h += head('PICTURE') + '<div class="dv-grid">' + tog('stats', 'Stats overlay', 'Frame rate, draws, place, step, position') + tog('noHud', 'Hide the HUD', 'For clean screenshots') + tog('hideWren', 'Hide Wren')
      + tog('wire', 'Wireframe') + tog('noInk', 'No outlines') + tog('noPost', 'No post effects', 'Bloom, grade, vignette off') + btn('shot', 'Save a screenshot') + '</div>';
    h += head('STORY') + `<p class="dv-flags">Flags on: ${esc(flags)}</p>` + '<div class="dv-grid">' + btn('unlock', 'Unlock every chapter') + btn('errors', 'Show errors (' + S.errors.length + ')') + btn('copy', 'Copy where she is')
      + btn('wipe', D.wipeAsk ? 'Press again: wipe the save' : 'Wipe the save', D.wipeAsk ? 'warn' : 'ghost') + btn('off', 'Turn developer options off', 'ghost') + '</div></div>';
    return h;
  };

  // ---- switches
  D.toggle = function (k) {
    D[k] = !D[k]; msg = '';
    if (k === 'god') S.flags.invulnerable = D.god || undefined;
    if (k === 'fly') { const p = P(); if (p) { p.vy = 0; p.air = false; if (!D.fly) D.ground(); } }
    if (k === 'stats') stats();
    if (k === 'noHud') document.body.classList.toggle('dev-nohud', D.noHud);
    if (k === 'wire' || k === 'noInk') look();
    if (k === 'noPost' && S.gfx.post) { if (D.noPost) { D.postWas = S.gfx.post.on; S.gfx.post.on = false; } else S.gfx.post.on = D.postWas != null ? D.postWas : true; }
    D.save();
  };
  function stats() {
    if (D.stats && !S.debugEl) { const d = document.createElement('pre'); d.id = 'debug'; d.textContent = 'measuring...'; document.body.appendChild(d); S.debugEl = d; }
    else if (!D.stats && S.debugEl && !new URLSearchParams(location.search).has('debug')) { S.debugEl.remove(); S.debugEl = null; }
  }
  function look() { S.gfx.scene.traverse(o => { if (o.userData.isInk || (o.material && o.material.userData && o.material.userData.ink)) { o.visible = !D.noInk; return; } const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if ('wireframe' in m && m !== S.gfx.skyMat && !(m.userData && m.userData.ink)) m.wireframe = D.wire; }); }
  D.ground = function () { const p = P(); if (!p) return; p.pos.y = S.world.height(p.pos.x, p.pos.z); p.vy = 0; p.air = false; };
  function place(x, y, z, yaw) { const p = P(); if (!p) return; p.pos.set(x, y, z); if (yaw != null) p.yaw = yaw; p.vx = p.vz = p.vy = 0; p.air = false; S.cam.snapBehind && S.cam.snapBehind(); }
  // the hour held: the story's own forced hour is kept aside and given back when the switch goes to Story
  let heldFrom; function holdHour() { const St = S.story; if (D.hour) { if (heldFrom === undefined) heldFrom = St.forceHour || null; St.forceHour = D.hour; S.gfx.setHour(D.hour); St.hourNow = D.hour; St.hourK = 1; } else if (heldFrom !== undefined) { St.forceHour = heldFrom; heldFrom = undefined; St.hourNow = null; } }
  const HOURS = () => [null, ...Object.keys(S.gfx.HOURS || {})];
  const SPEEDS = [1, 2, 4, 0.1, 0.25, 0.5];

  D.act = function (a) {
    const p = P(), St = S.story; msg = ''; if (a !== 'wipe') D.wipeAsk = false;
    if (a === 'heal') { if (p) { p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings && S.ui.wings(); } say('Full hearts and ink'); }
    else if (a === 'arm') { S.flags.armed = S.flags.armed ? 0 : 1; if (p) p.armed = !!S.flags.armed; say(S.flags.armed ? 'Daggers on' : 'Daggers off'); }
    else if (a === 'ground') { D.fly = false; D.ground(); say('On the ground'); }
    else if (a === 'hop') { if (p) { const b = S.actors.cameraBasis(); p.pos.x += b.fx * 15; p.pos.z += b.fz * 15; if (!D.fly) D.ground(); say('Hopped forward'); } }
    else if (/^mark\d$/.test(a)) { if (p) { const ar = S.world.areaAt(p.pos.x, p.pos.z); D.marks[+a[4]] = { x: p.pos.x, y: p.pos.y, z: p.pos.z, yaw: p.yaw, area: ar ? ar.name : '' }; D.save(); say('Spot ' + (+a[4] + 1) + ' saved'); } }
    else if (/^goto\d$/.test(a)) { const m = D.marks[+a[4]]; if (m) { place(m.x, m.y, m.z, m.yaw); S.ui.menu(false); } else say('Nothing saved there yet'); }
    else if (a.indexOf('jump:') === 0) { S.save.put('cp', null); S.go(a.slice(5), true); }
    else if (a === 'speed') { D.speed = SPEEDS[(SPEEDS.indexOf(D.speed) + 1) % SPEEDS.length]; }
    else if (a === 'hour') { const L = HOURS(); D.hour = L[(L.indexOf(D.hour) + 1) % L.length]; holdHour(); D.save(); }
    else if (a === 'kill') { let n = 0; for (const w of S.actors.wolves || []) if (!w.dead && !w.gone) { n++; try { S.actors.hurtWolf(w, 9999, 0, 0, {}); } catch (e) { S.logError(e); } if (!w.dead) { w.hp = 0; w.dead = true; w.state = 'dead'; w.st = w.t || 0; } } say(n + ' enemies down'); }
    else if (a === 'wolf') { if (p) { const b = S.actors.cameraBasis(), x = p.pos.x + b.fx * 6, z = p.pos.z + b.fz * 6, w = S.actors.addWolf(x, z, { yaw: Math.atan2(-b.fx, -b.fz) }); w.pos.y = p.pos.y; w.state = 'prowl'; w.aggro = true; say('A wolf, six metres ahead'); } }
    else if (a === 'shot') shot();
    else if (a === 'unlock') { for (const [id] of S.CHAPTERS || []) S.save.reach(id); const s = S.save.get(); if (p && s.last) S.save.put('last', s.last); say('Every chapter is open on the title screen'); }
    else if (a === 'errors') { msg = S.errors.length ? S.errors.join('\n\n') : 'No errors'; }
    else if (a === 'copy') { if (p) { const ar = S.world.areaAt(p.pos.x, p.pos.z), t = `${ar ? ar.id : '?'} step=${St.step} x=${p.pos.x.toFixed(2)} y=${p.pos.y.toFixed(2)} z=${p.pos.z.toFixed(2)} yaw=${p.yaw.toFixed(2)}`; try { navigator.clipboard.writeText(t).then(() => say('Copied: ' + t), () => (msg = t)); } catch (e) { msg = t; } } }
    else if (a === 'wipe') { if (!D.wipeAsk) { D.wipeAsk = true; } else { D.wipeAsk = false; try { localStorage.removeItem('starhaven3d.save'); } catch (e) {} say('Save wiped: the next load starts fresh'); } }
    else if (a === 'off') { D.on = false; D.save(); if (S.menu) S.menu.tab = 'settings'; }
    S.menu && S.menu.render();
  };
  function shot() {   // inside the Claude viewer through its download permission; opened as a file, a plain download link
    S.ui.menu(false);
    setTimeout(async () => { try { S.gfx.render(); const url = S.gfx.renderer.domElement.toDataURL('image/png'), name = 'starhaven-' + Date.now() + '.png';
      const dl = window.claude && window.claude.use ? await window.claude.use('downloads').catch(() => null) : null;
      if (dl) { const blob = await (await fetch(url)).blob(); await dl.save({ filename: name, data: blob }); }
      else { const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
      S.ui.toast && S.ui.toast('Screenshot saved'); } catch (e) { S.ui.toast && S.ui.toast('The screenshot was not saved'); } }, 120);
  }

  // ---- every frame: what the switches keep true
  D.scale = () => (D.on ? D.speed : 1);
  D.frame = function (dt) {
    if (!D.on) return; const p = P(); if (!p) return;
    if (D.god) { S.flags.invulnerable = true; p.hp = Math.max(p.hp, 1); }
    if (D.ink) p.ink = S.T.inkMax;
    if (D.hour && S.story.forceHour !== D.hour) holdHour();
    if (D.hideWren && p.fig) p.fig.group.visible = false;
    if (D.noHud !== document.body.classList.contains('dev-nohud')) document.body.classList.toggle('dev-nohud', D.noHud);
  };
  D.frozen = () => D.on && D.freeze;
  // fly: no walls, no gravity; forward is wherever the camera looks, up and down included
  D.flyStep = function (p, dt) {
    const I = S.input, c = S.gfx.camera, f = new THREE.Vector3(); c.getWorldDirection(f); const r = new THREE.Vector3(-f.z, 0, f.x).normalize();
    const sp = (I.held.attack ? 30 : 11) * dt, my = I.move.y, mx = I.move.x;
    p.pos.x += (f.x * my + r.x * mx) * sp; p.pos.y += f.y * my * sp; p.pos.z += (f.z * my + r.z * mx) * sp;
    if (I.take('dodge')) p.pos.y += 2; if (I.take('interact')) p.pos.y -= 2; I.take('bow'); I.take('lock');
    if (Math.abs(mx) + Math.abs(my) > 0.1) p.yaw = Math.atan2(f.x * my + r.x * mx, f.z * my + r.z * mx);
    p.vx = p.vz = p.vy = 0; p.speed = 0; p.air = true; p.inv = Math.max(p.inv || 0, 0.2);
    const fg = p.fig; fg.group.position.copy(p.pos); fg.group.rotation.y = p.yaw; fg.group.scale.set(1, 1, 1); fg.anim.speed = 0; fg.anim.mode = 'air'; fg.group.visible = !D.hideWren; fg.update(dt);
  };

  // ---- opening it
  D.open = function () { if (!D.on) { D.on = true; D.save(); } if (!S.playing) { S.ui.toast && S.ui.toast('Developer options on: start a chapter, then press ` again'); return; } if (S.menu) S.menu.tab = 'dev'; S.ui.menu(true); };
  window.addEventListener('keydown', e => { if (e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return; if (e.code === 'Backquote' || e.code === 'F2') { e.preventDefault(); const open = document.getElementById('menu').classList.contains('show'); if (open && S.menu && S.menu.tab === 'dev') S.ui.menu(false); else D.open(); } }, true);
  // and its picture: the DEV tab's own styles
  const css = document.createElement('style'); css.textContent = `.dv{display:flex;flex-direction:column;gap:6px}.dv-h{margin:12px 0 2px;font:700 11px/1 inherit;letter-spacing:.18em;color:#c9b8ff;opacity:.85}.dv-st{font:12px/1.5 ui-monospace,monospace;background:rgba(0,0,0,.28);padding:8px 10px;border-radius:8px;margin:0}.dv-msg{white-space:pre-wrap;font:12px/1.4 ui-monospace,monospace;background:rgba(80,40,120,.35);padding:8px 10px;border-radius:8px;margin:0;max-height:180px;overflow:auto}.dv-bad{color:#ff8a8a}.dv-flags{font-size:12px;opacity:.8;margin:0;word-break:break-word}.dv-pair{display:flex;gap:6px}.dv-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#menu .dv .m-row,#menu .dv .m-big{margin:0!important;padding:7px 10px!important;min-height:0!important;font-size:13px!important;width:auto!important}.dv .m-row small{font-size:10px;line-height:1.25}.dv .m-big{text-align:left}.dv-pair .m-big{flex:1;min-width:0}.dv .m-big small{display:block;font-size:10px;opacity:.7}body.dev-nohud #hud,body.dev-nohud #touch,body.dev-nohud #goal,body.dev-nohud #menu-btn,body.dev-nohud #wings,body.dev-nohud #marker{display:none!important}`;
  document.head.appendChild(css);
})(window.SH);
