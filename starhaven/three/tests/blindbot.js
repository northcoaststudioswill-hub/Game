// Blind bots: players who know this kind of game (walk, talk, fight, follow the marker) but nothing about this one:
// not the maps, not the story, not what any part wants. Each starts a part from the chapter list and plays it in
// real time with the keys a player has (WASD as a stick, E, J, K, B, Tab, Enter, the arrows in menus, a mouse drag
// to turn the camera). What it knows is only what is on screen: the goal line, the prompt, the marker (where it sits,
// whether it points off the edge, the distance), the words and choices, toasts, the hint card, the boss bar, the wings,
// and whatever people, foes and glowing things are in front of the camera and near enough to see. It remembers where it
// has been. Styles: fighter (goes at foes, charges), explorer (wanders toward anything it has not seen), cautious (rolls a
// lot, keeps its distance, uses the bow). It writes what went wrong for a player: stuck spots, deaths, long stretches
// with no marker, prompts that did nothing, softlocks (nothing on screen to do and no control), errors, and how long
// each goal took. Usage: node tests/blindbot.js OUT_DIR [part:style ...]   (env MIN: minutes of play per run, default 6)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const PARTS = ['begin', 'jumpDawn', 'jumpUmbra', 'jumpClimb', 'jumpCh1', 'jumpAsh', 'jumpRing', 'jumpLib', 'jumpTether', 'jumpRoofs', 'jumpWall', 'jumpEvening', 'jumpTide', 'jumpVault', 'jumpSiege', 'jumpLamps'];
const STYLES = ['explorer', 'fighter', 'cautious'];
(async () => {
  const out = process.argv[2] || '/tmp/blind'; fs.mkdirSync(out, { recursive: true });
  const runs = process.argv.length > 3 ? process.argv.slice(3) : PARTS.map((p, i) => p + ':' + STYLES[i % 3]);
  const MIN = +(process.env.MIN || 6), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const run of runs) {
    const [part, style] = run.split(':'), seed = +(process.env.SEED || 7);
    const page = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|fonts/.test(m.text())) errs.push(m.text().slice(0, 300)); });
    await page.route(/fonts\./, r => r.abort());
    const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), ev = (f, a) => page.evaluate(f, a);
    await page.goto(URL); await ev(() => { localStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); }); await page.goto(URL); await page.waitForTimeout(1500);
    await ev(({ part, style, seed }) => {
      SH.test.fast = true; SH.test.noRender = true;
      let rs = seed * 9301 + style.length * 49297; const rnd = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280; };
      const $ = id => document.getElementById(id), I = SH.input, cam = () => SH.gfx.camera;
      const key = (code, holdFrames) => { window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true })); B.up.push([code, B.f + (holdFrames || 3)]); };
      const B = window.BOT = { style, f: 0, t: 0, up: [], log: [], goals: [], steps: [], seen: {}, visited: {}, stuck: 0, deaths: 0, done: null, lastMove: null, mode: 'start',
        goalT: 0, goal: '', noMarkT: 0, markT: 0, promptTries: {}, worked: {}, idleNoCtl: 0, prog: 0, head: rnd() * 6.28, headT: 0, esc: 0, lockT: 0, fightT: 0, answered: new Set() };
      const P = () => SH.actors.player, here = () => { const p = P(); return { x: +p.pos.x.toFixed(1), z: +p.pos.z.toFixed(1) }; };
      const note = (kind, detail) => { const h = here(); B.log.push({ t: +B.t.toFixed(1), kind, step: SH.story.step, goal: B.goal, x: h.x, z: h.z, detail }); };
      B.report = () => { const p = P(); return { style: B.style, t: +B.t.toFixed(0), done: B.done, step: SH.story.step, goal: B.goal, goals: B.goals, steps: B.steps, log: B.log, deaths: B.deaths, explored: Object.keys(B.visited).length, mode: B.mode, end: { x: +p.pos.x.toFixed(1), z: +p.pos.z.toFixed(1) }, markerPct: Math.round(100 * B.markT / Math.max(0.1, B.markT + B.noMarkT)) }; };
      SH.go = (target) => { if (!B.done) { B.done = target; note('chapterEnd', target); try { sessionStorage.setItem('blindbot', JSON.stringify(B.report())); } catch (e) {} } };   // (some parts reload the page straight after: the report is kept first)   // the part is over: where it would go next (no reload)
      const vis = el => el && el.classList.contains('show');
      const V = new THREE.Vector3(), ray = new THREE.Raycaster();
      // what a player can see: on screen, in front, near enough
      function onScreen(x, y, z, far) { const c = cam(); V.set(x, y, z); const d = V.distanceTo(c.position); if (d > far) return null; V.project(c); if (V.z > 1 || Math.abs(V.x) > 0.95 || Math.abs(V.y) > 0.95) return null; return { sx: V.x, sy: V.y, d }; }
      function look() {
        const p = P(), foes = [], things = [], people = [];
        for (const w of SH.actors.wolves) if (!w.dead && !w.gone && w.g && w.g.visible !== false) { const s = onScreen(w.pos.x, w.pos.y + 0.8, w.pos.z, 30); if (s) foes.push({ w, x: w.pos.x, z: w.pos.z, d: Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z) }); }
        for (const n of SH.actors.npcs) if (n.g && n.g.visible !== false) { const s = onScreen(n.pos.x, n.pos.y + 1.5, n.pos.z, 24); if (s) people.push({ id: 'npc:' + n.id, x: n.pos.x, z: n.pos.z, d: Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z) }); }
        for (const t of SH.story.things || []) if (!t.done && !t.hidden) { const y = SH.world.height(t.x, t.z) + 1; const s = onScreen(t.x, y, t.z, 20); if (s) things.push({ id: 'th:' + t.id, x: t.x, z: t.z, d: Math.hypot(t.x - p.pos.x, t.z - p.pos.z) }); }
        const m = $('marker'), mk = m.classList.contains('on') ? (() => { const r = m.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; return { edge: m.classList.contains('edge'), sx: cx / innerWidth * 2 - 1, sy: -(cy / innerHeight * 2 - 1), dist: parseFloat(m.querySelector('b').textContent) || 0 }; })() : null;
        return { foes, things, people, marker: mk, prompt: vis($('prompt')) ? $('prompt').textContent.trim() : '', dialog: vis($('dialog')), choices: [...document.querySelectorAll('#choices .choice')], boss: vis($('boss')), page: vis($('page')), fade: $('fade').classList.contains('on'), goal: $('goal').textContent.trim(), hp: p.hp, jumpBtn: (document.querySelector('#touch .btn[data-act="dodge"]') || {}).textContent || '' };
      }
      // the marker on screen, as a point on the ground where it sits (a player's eye does the same)
      function markerGround(mk) { const c = cam(), p = P(); ray.setFromCamera({ x: mk.sx, y: mk.sy }, c); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -0.02) { return { x: o.x + d.x * mk.dist, z: o.z + d.z * mk.dist }; } const k = (p.pos.y + 1 - o.y) / d.y; return { x: o.x + d.x * k, z: o.z + d.z * k }; }
      const cell = (x, z) => Math.round(x / 5) + ',' + Math.round(z / 5);
      // steer: the stick toward a world point (in the camera's frame), and the camera eased round behind her
      function steerTo(x, z, speed) { const p = P(), dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz) || 1; steerDir(dx / d, dz / d, speed); return d; }
      function steerDir(ux, uz, speed) { const bs = SH.actors.cameraBasis(); let sx = ux * bs.rx + uz * bs.rz, sy = ux * bs.fx + uz * bs.fz; const n = Math.hypot(sx, sy) || 1; I.script = { x: sx / n * (speed || 1), y: sy / n * (speed || 1) };
        const want = Math.atan2(-ux, -uz); let dy = want - SH.cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); SH.cam.yaw += dy * 0.04; }
      function explore(L) {   // toward the nearest unseen thing on screen, else a heading not yet walked
        const cand = [...L.things, ...L.people].filter(q => !B.seen[q.id] && q.d > 2.5).sort((a, b) => a.d - b.d)[0];
        if (cand) { if (B.target !== cand.id) { B.target = cand.id; B.targetT = B.t; } if (B.t - B.targetT > 20) B.seen[cand.id] = 1; steerTo(cand.x, cand.z, 1); if (cand.d < 3) B.seen[cand.id] = 1; return 'curious'; }
        if (B.t > B.headT) { const p = P(); let best = null, bs = -1; for (let i = 0; i < 8; i++) { const a = rnd() * 6.28, x = p.pos.x + Math.sin(a) * 15, z = p.pos.z + Math.cos(a) * 15, sc = (B.visited[cell(x, z)] ? 0 : 3) + rnd(); if (sc > bs) { bs = sc; best = a; } } B.head = best; B.headT = B.t + 4 + rnd() * 5; }
        steerDir(Math.sin(B.head), Math.cos(B.head), 1); return 'wander';
      }
      function fight(L) {
        const p = P(), f = L.foes.sort((a, b) => a.d - b.d)[0];
        if (B.t > B.lockT && style !== 'explorer') { key('Tab'); B.lockT = B.t + 6; }
        const close = style === 'cautious' ? 4.5 : 2.2;
        if (f.d > close) steerTo(f.x, f.z, 1); else { const dx = f.x - p.pos.x, dz = f.z - p.pos.z, d = Math.hypot(dx, dz) || 1; steerDir(dx / d, dz / d, 0.15); }
        if (f.d < 3.2 && B.f % 9 === 0) { if (style === 'fighter' && rnd() < 0.15) key('KeyJ', 50); else key('KeyJ'); }
        if (style === 'cautious' && f.d > 6 && B.f % 80 === 0) key('KeyB', 45);
        const warn = (SH.fx.warnings ? SH.fx.warnings() : []).find(r => r.k > 0.72 && L.foes.some(q => q.w === r.who));   // a warning ring closing: answer it
        if (warn && !B.answered.has(warn.who) ) { B.answered.add(warn.who); setTimeout(() => B.answered.delete(warn.who), 900);
          const f0 = L.foes.find(q => q.w === warn.who), tip = B.tip || '';
          if (/toward|into/i.test(tip) && f0) { steerTo(f0.x, f0.z, 1); key('KeyK'); }   // the last tip said: roll into it
          else if (/send it back|strike/i.test(tip) || style === 'fighter' || (style === 'explorer' && rnd() < 0.5)) key('KeyJ');
          else { const s = I.script; I.script = { x: -(s ? s.y : 0) || 1, y: 0 }; key('KeyK'); } return 'answer'; }
        const roll = style === 'cautious' ? 0.05 : style === 'fighter' ? 0.012 : 0.025; if (f.d < 4 && rnd() < roll) { const s = I.script; I.script = { x: -(s ? s.y : 0) || 1, y: 0 }; key('KeyK'); }
        return 'fight';
      }
      const tick0 = SH.hud.tick;
      SH.hud.tick = function () {
        tick0.apply(this, arguments);
        const dt = 1 / 60; B.f++; B.t = (B.t0 ? (performance.now() - B.t0) / 1000 : 0);
        for (let i = B.up.length - 1; i >= 0; i--) if (B.f >= B.up[i][1]) { window.dispatchEvent(new KeyboardEvent('keyup', { code: B.up[i][0], bubbles: true })); B.up.splice(i, 1); }
        if (B.done || !B.t0) { I.script = null; return; }
        if (B.f % 3) return;   // a player decides a few times a frame-burst, not every frame
        const L = look(), p = P(), St = SH.story; if ($('toast').classList.contains('show')) B.tip = $('toast').textContent;   // a player reads the tips
        if (L.goal !== B.goal) { B.goals.push({ t: +B.t.toFixed(1), goal: L.goal, took: +(B.t - B.goalT).toFixed(1), markerPct: Math.round(100 * B.markT / Math.max(0.1, B.markT + B.noMarkT)) }); B.goal = L.goal; B.goalT = B.t; B.markT = B.noMarkT = 0; B.prog = B.t; }
        if (St.step !== B.lastStep) { B.steps.push({ t: +B.t.toFixed(1), step: St.step }); B.lastStep = St.step; B.prog = B.t; }
        if (p.hp <= 0 && !B.wasDown) { B.deaths++; note('death', L.boss ? 'boss fight' : L.foes.length + ' foes in view'); } B.wasDown = p.hp <= 0;
        const said = $('toast').textContent + '|' + ($('thought') ? $('thought').textContent : ''); if (B.press && (L.dialog || St.busy || L.choices.length || said !== B.press.said)) { B.worked[B.press.k] = B.t; B.promptTries[B.press.k] = 0; B.press = null; }
        if (B.press && B.f - B.press.f > 50) B.press = null;   // (checked first: the words a press opens are what make it count)
        // the words: read them (a moment), then on; a choice: pick one
        if (L.choices.length) { I.script = null; if (B.f % 30 === 0) { const n = Math.floor(rnd() * L.choices.length); for (let i = 0; i < n; i++) key('ArrowDown'); setTimeout(() => key('Enter'), 60); } return; }
        if (L.dialog || L.page || SH.ui.blocking()) { I.script = null; if (B.f % 24 === 0) key('KeyE'); B.idleNoCtl = 0; return; }
        const Tt = SH.tether; if (Tt && Tt.on && !St.busy) { I.script = null; B.idleNoCtl = 0;   // the sparks coming in at her: a player watches them reach the ring
          const sp = Tt.sparks.find(q => !q.done && !(q.his && /gold/i.test(B.tip || '')) && q.d < 1.6 + rnd() * 0.5 && q.d > 0.9); if (sp && B.f - (B.tetherF || 0) > 22) { B.tetherF = B.f; key('KeyJ'); } return; }
        if (!p.control || St.busy) { I.script = null; B.idleNoCtl += 3 / 60; if (B.idleNoCtl > 4 && B.f % 90 === 0) key(rnd() < 0.7 ? 'KeyE' : 'ArrowRight');   // nothing to read and no control: a player tries the buttons
          if (B.idleNoCtl > 25 && !B.softNoted) { B.softNoted = 1; note('softlock', 'no control for 25s with nothing on screen (fade ' + L.fade + ')'); } return; }
        B.idleNoCtl = 0; B.softNoted = 0;
        B.visited[cell(p.pos.x, p.pos.z)] = 1;
        if (L.marker) B.markT += 0.05; else B.noMarkT += 0.05;
        if (L.marker && !B.markSeen) B.markSeen = 1;
        // stuck: meant to move, barely moved
        if (I.script && Math.hypot(I.script.x, I.script.y) > 0.25) { if (!B.lastMove) B.lastMove = { x: p.pos.x, z: p.pos.z, t: B.t }; else if (B.t - B.lastMove.t > 2.5) { const m = Math.hypot(p.pos.x - B.lastMove.x, p.pos.z - B.lastMove.z); if (m < 0.8) { B.esc++; if (B.esc === 2) note('stuck', 'pressed on for 5s and did not move'); if (B.esc >= 1 && /paint/i.test(L.goal + ' ' + (B.tip || '') + ' ' + ($('hint').classList.contains('on') ? $('hint').textContent : '')) && B.esc % 2 === 1) { key('KeyQ'); note('triedPaint', 'stuck where the goal says paint: pressed paint'); } else if (B.esc >= 2 && B.esc % 2 === 0 && ((L.marker && !L.marker.edge) || /loose|aim|arrow/i.test(B.tip || ''))) { key('Tab'); setTimeout(() => key('KeyB', 95), 200); note('triedBow', 'stuck near the marker: tried the bow at it'); } else if (B.esc % 3 === 1) { key('KeyK'); setTimeout(() => key('KeyK'), 180); } else if (B.esc % 3 === 2) key('KeyB'); B.head = Math.atan2(-Math.sin(SH.cam.yaw), -Math.cos(SH.cam.yaw)) + (rnd() < 0.5 ? 1 : -1) * (1.3 + rnd() * 0.8); B.headT = B.t + 3; B.detourT = B.t + 2.5 + B.esc * 0.8; B.target = null; } else B.esc = 0; B.lastMove = { x: p.pos.x, z: p.pos.z, t: B.t }; } } else B.lastMove = null;
        // a prompt: press it (a player tries the button), and notes when it does nothing
        // a prompt: press it (a player tries the button); a press that opens words or a scene "worked", and that prompt is left
        // alone a while after (a player does not talk to the same person forever); one that does nothing, six times, is noted
        
        if (L.prompt && !(B.t - (B.worked[L.prompt] || -1e9) < 45)) { const k = L.prompt, n = B.promptTries[k] || 0;
          if (n < 8) { I.script = null; if (B.f % 45 === 0) { B.promptTries[k] = n + 1; if (n + 1 === 6) note('promptNothing', L.prompt); B.press = { k, f: B.f, said }; key('KeyE'); } return; } }
        if (L.foes.length && L.foes.some(f => f.d < (style === 'explorer' ? 9 : 16))) { B.mode = fight(L); return; }
        if (B.t < (B.detourT || 0)) { steerDir(Math.sin(B.head), Math.cos(B.head), 1); B.mode = 'detour'; return; }
        if (L.marker) { if (L.marker.edge) { const a = Math.atan2(-L.marker.sy, L.marker.sx); SH.cam.yaw -= Math.sign(L.marker.sx || 1) * 0.06; I.script = { x: Math.cos(a) * 0.3, y: Math.abs(a) > 2.4 ? 0.2 : 0.6 }; B.mode = 'markerEdge'; return; }
          const g = markerGround(L.marker); steerTo(g.x, g.z, 1); B.mode = 'marker';
          if (/JUMP/.test(L.jumpBtn) && B.f % 60 === 0) { key('KeyK'); setTimeout(() => key('KeyK'), 260); }   // a jumping part (the button says so): jump toward it
          return; }
        B.mode = explore(L);
        if (B.t - B.prog > 150 && !B.stallNoted) { B.stallNoted = 1; note('stall', 'no new goal or step for 150s; marker shown ' + Math.round(100 * B.markT / Math.max(0.1, B.markT + B.noMarkT)) + '% of that time'); }
      };
      B.t0 = performance.now(); SH.startAt(part);
    }, { part, style, seed });
    const t0 = Date.now(); let st = null;
    while (Date.now() - t0 < MIN * 60000) { await page.waitForTimeout(5000); st = await ev(() => window.BOT ? { done: BOT.done, t: BOT.t, stall: BOT.stallNoted && BOT.t - BOT.prog > 240 } : { done: 'reloaded' }).catch(() => ({ done: 'reloaded' })); if (!st || st.done || st.stall) break; }
    const rep = await ev(() => window.BOT ? BOT.report() : JSON.parse(sessionStorage.getItem('blindbot') || 'null')).catch(e => ({ crash: String(e) })) || { crash: 'the page reloaded with no report' };
    rep.part = part; rep.errors = [...new Set(errs)].slice(0, 12);
    await ev(() => { SH.test.noRender = false; SH.test.render(); }).catch(() => {}); await page.screenshot({ path: path.join(out, part + '-' + style + '.png') }).catch(() => {});
    fs.writeFileSync(path.join(out, part + '-' + style + '.json'), JSON.stringify(rep, null, 1));
    console.log(part, style, rep.done ? 'FINISHED in ' + rep.t + 's' : 'not finished (' + rep.t + 's, step ' + rep.step + ', goal "' + (rep.goal || '').slice(0, 60) + '")', 'deaths', rep.deaths, 'log', (rep.log || []).length, 'errors', rep.errors.length);
    await page.close();
  }
  await b.close();
})();
