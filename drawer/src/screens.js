// ---- screens: title, join, minigame intro/play/results, winner ----

function runMinigame(id, seats, label) {
  const M = MINIS[id], back = scene;
  return new Promise(res => {
    const ready = {}; seats.forEach(s => ready[s] = SEATS[s].cpu);
    let t = 0;
    scene = {
      update(dt) {
        t += dt;
        for (const s of seats) if (!SEATS[s].cpu && sin(s).ap && t > 0.4) { if (!ready[s]) sfx('ok'); ready[s] = true; }
        if ((seats.every(s => ready[s]) && t > (TEST ? 0.1 : 1.2))) start();
      },
      draw() {
        ctx.fillStyle = '#2a1d14'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#3a2818'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc((i * 137) % W, (i * 271) % H, 60 + (i % 3) * 30, 0, 7); ctx.fill(); }
        txt(label, W / 2, 60, 22, '#ffcf9e');
        txt(M.kind, W / 2, 110, 26, '#ff9f3a', 'center', 5);
        txt(M.name, W / 2, 165, 64, '#fff4e0', 'center', 10);
        wrapText(M.how, 760, 24).forEach((l, i) => txt(l, W / 2, 240 + i * 32, 24, '#fff4e0'));
        let cx = W / 2 - 200;
        M.controls.forEach(([k, what]) => {
          if (k === 'stick') { ctx.beginPath(); ctx.arc(cx, 375, 14, 0, 7); ctx.fillStyle = '#555'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }
          else btnIcon(cx, 375, k, BTN[k]);
          txt(what, cx + 22, 375, 20, '#fff', 'left'); cx += 260;
        });
        seats.forEach((s, i) => {
          const x = W / 2 + (i - (seats.length - 1) / 2) * 230, y = 520;
          panel(x - 95, y - 75, 190, 190, ready[s] ? '#fff4e0' : '#8b7a66', COLORS[s], 16, 6);
          drawChar(SEATS[s].char, x, y, 1.1, { seed: s, cheer: ready[s], mood: ready[s] ? 'big' : 'happy' });
          txt(SEATS[s].cpu ? 'CPU' : 'P' + (s + 1), x, y + 70, 20, COLORS[s], 'center', 4);
          txt(ready[s] ? 'READY!' : 'press A', x, y + 96, 18, ready[s] ? '#3fb35a' : '#fff', 'center', 4);
        });
      },
    };
    function start() {
      const g = M.create(seats);
      let cd = TEST ? 0.1 : 3, lastN = 4, end = 0;
      scene = {
        update(dt) {
          if (cd > 0) { cd -= dt; const n = Math.ceil(cd); if (n !== lastN && n > 0) { lastN = n; sfx('tick'); } if (cd <= 0) sfx('go'); return; }
          if (!g.done) { g.update(dt); return; }
          end += dt; if (end > (TEST ? 0.2 : 1.6)) { (window.__minilog = window.__minilog || []).push([id, +g.t.toFixed(1), seats.length]); scene = back; res(g.ranks); }
        },
        draw() {
          g.draw();
          if (cd > 0) txt(String(Math.ceil(cd)), W / 2, H / 2 - 40, 140, '#fff', 'center', 14);
          else if (g.t < 0.6) txt('GO!', W / 2, H / 2 - 40, 140, '#ffe680', 'center', 14);
          if (!g.done && cd <= 0) txt(String(Math.max(0, Math.ceil(g.limit - g.t))), W / 2, 40, 36, '#fff', 'center', 6);
          if (g.done) {
            txt('FINISH!', W / 2, H / 2 - 40, 110, '#ffe680', 'center', 14);
            const best = seats.filter(s => g.ranks[s] === 0);
            txt(best.map(s => CASTI[SEATS[s].char].name).join(' & ') + (best.length > 1 ? ' survive!' : ' wins!'), W / 2, H / 2 + 50, 34, '#fff', 'center', 6);
          }
        },
      };
    }
  });
}

function showResults(name, rows, tax) {
  return new Promise(res => {
    let t = 0;
    const back = scene;
    scene = {
      update(dt) { t += dt; if ((t > 1 && anyHumanPressed('ap')) || t > (TEST ? 0.3 : 6)) { scene = back; res(); } },
      draw() {
        ctx.fillStyle = '#2a1d14'; ctx.fillRect(0, 0, W, H);
        txt(name + ': results', W / 2, 70, 40, '#fff4e0', 'center', 6);
        const places = ['1st', '2nd', '3rd', '4th'];
        rows.forEach((r, i) => {
          const y = 170 + i * 120, x = 300;
          panel(x, y - 50, 680, 100, r.place === 0 ? '#fff4c4' : '#efe2c8', COLORS[r.p.seat], 14, 5);
          txt(places[r.place], x + 50, y, 32, INK);
          drawChar(r.p.char, x + 140, y - 4, 0.9, { seed: r.p.seat, cheer: r.place === 0, mood: r.place === 0 ? 'big' : r.place === 3 ? 'sad' : 'happy' });
          txt(pname(r.p), x + 200, y - 18, 22, INK, 'left');
          heartIcon(x + 212, y + 18, 10); txt('+' + r.fans, x + 228, y + 18, 20, INK, 'left');
          coinIcon(x + 290, y + 18, 10); txt('+' + r.coins, x + 306, y + 18, 20, INK, 'left');
          if (r.bonus) txt(`EXIT TAX +${r.bonus} fans`, x + 380, y + 18, 18, '#b03a5b', 'left');
          txt(`now ${r.p.fans} fan${r.p.fans === 1 ? '' : 's'}, ${r.p.coins} coins`, x + 660, y - 18, 16, '#6b5a48', 'right');
        });
        if (tax) txt(`Exit tax is ${tax}: anyone who beat the leader got +${tax} fans.`, W / 2, 668, 18, '#ffb0c8');
        txt('press A', W / 2, 700, 16, '#fff');
      },
    };
  });
}

function winnerScreen(p) {
  return new Promise(res => {
    let t = 0;
    const standings = G.players.slice().sort((a, b) => (b === p) - (a === p) || b.fans - a.fans || b.coins - a.coins);
    scene = {
      update(dt) { t += dt; if (t > 2 && (anyHumanPressed('ap') || anyHumanPressed('sp'))) { res(); } if (TEST && t > 0.5) { window.__done = { winner: p.char, escaped: !G.finalPick, round: G.round, fans: G.players.map(q => q.fans) }; res(); } },
      draw() {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff3c2'); g.addColorStop(1, '#f2b05e');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(W / 2, 250); ctx.rotate(T * 0.2);
        for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(700, -60); ctx.lineTo(700, 60); ctx.fill(); }
        ctx.restore();
        drawChar(p.char, W / 2, 250 + Math.sin(T * 3) * 10, 2.4, { cheer: true, mood: 'big', seed: 1 });
        txt(`${pname(p)} escaped the drawer!`, W / 2, 80, 52, '#fff', 'center', 10);
        txt(G.finalPick ? 'Time ran out, and The Hand picked the most-loved thing in the drawer.' : 'They made it out the way out. Everyone else stays in the junk.', W / 2, 410, 22, INK);
        standings.forEach((q, i) => {
          const x = 220 + i * 280, y = 520;
          panel(x - 120, y - 50, 240, 150, '#fff8ea', COLORS[q.seat], 14, 5);
          drawChar(q.char, x - 60, y + 20, 0.8, { mood: i ? 'sad' : 'big', seed: i, cheer: !i });
          txt(pname(q), x + 30, y - 22, 17, INK);
          heartIcon(x + 10, y + 12, 9); txt(String(q.fans), x + 24, y + 12, 18, INK, 'left');
          coinIcon(x + 10, y + 40, 9); txt(String(q.coins), x + 24, y + 40, 18, INK, 'left');
          txt(`${q.stats.won} wins, ${q.stats.bought} bought`, x + 30, y + 72, 13, '#6b5a48');
        });
        if (t > 2) txt('press A to play again', W / 2, 690, 20, INK);
      },
    };
  });
}

// ---- title and join ----
const TURN_CHOICES = [10, 15, 20, 25];
function titleScreen() {
  return new Promise(res => {
    let t = 0;
    scene = {
      update(dt) { t += dt; if (t > 0.3 && (anyDevPressed('ap') || anyDevPressed('sp'))) { sfx('ok'); res(); } },
      draw() {
        drawDrawerBackdrop();
        txt('JUNK DRAWER', W / 2, 170, 96, '#ffe680', 'center', 14);
        txt('working title', W / 2, 240, 20, '#fff4e0');
        CAST.forEach((c, i) => drawChar(c.id, 130 + i * 92, 420 + Math.sin(T * 2 + i) * 6, 0.95, { seed: i, walk: true, mood: i % 3 ? 'happy' : 'big' }));
        txt('A party board game for up to 4 players. Most-loved item gets out of the drawer.', W / 2, 545, 22, '#fff4e0');
        if ((T * 2) % 2 < 1.4) txt('Press A on a controller (or Space / Enter) to start', W / 2, 620, 26, '#fff', 'center', 6);
      },
    };
  });
}
function drawDrawerBackdrop() {
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#c99a62'; ctx.fillRect(40, 40, W - 80, H - 80);
  ctx.strokeStyle = 'rgba(110,70,35,0.28)'; ctx.lineWidth = 2;
  for (let y = 60; y < H - 40; y += 34) { ctx.beginPath(); ctx.moveTo(40, y); ctx.bezierCurveTo(400, y + 10, 800, y - 10, W - 40, y + 5); ctx.stroke(); }
  ctx.lineWidth = 10; ctx.strokeStyle = '#3a2414'; ctx.strokeRect(40, 40, W - 80, H - 80);
}
function joinScreen() {
  return new Promise(res => {
    const slots = [0, 1, 2, 3].map(() => ({ dev: null, char: 0, ready: false }));
    let turnsI = 1, t = 0;
    const takenBy = (ci, except) => slots.some(s => s !== except && s.dev && s.ready && s.char === ci);
    scene = {
      update(dt) {
        t += dt;
        for (const d of DEVICES) {
          const i = IN[d], slot = slots.find(s => s.dev === d);
          if (!slot) {
            if (i.ap && t > 0.3) { const free = slots.find(s => !s.dev); if (free) { free.dev = d; free.char = slots.indexOf(free) * 3 % CAST.length; while (takenBy(free.char, free)) free.char = (free.char + 1) % CAST.length; sfx('ok'); } }
            continue;
          }
          if (!slot.ready) {
            const step = k => { do { slot.char = (slot.char + k + CAST.length) % CAST.length; } while (takenBy(slot.char, slot)); sfx('sel'); };
            if (i.l) step(-1); if (i.r) step(1);
            if (i.ap) { if (!takenBy(slot.char, slot)) { slot.ready = true; sfx('ok'); } }
            if (i.bp) { slot.dev = null; sfx('no'); }
          } else {
            if (i.bp) { slot.ready = false; sfx('no'); }
            if (i.u) { turnsI = (turnsI + 1) % TURN_CHOICES.length; sfx('sel'); }
            if (i.dn) { turnsI = (turnsI + TURN_CHOICES.length - 1) % TURN_CHOICES.length; sfx('sel'); }
            const joined = slots.filter(s => s.dev);
            if ((i.sp || (i.ap && t > 0.5 && false)) && joined.every(s => s.ready)) finish();
          }
        }
      },
      draw() {
        drawDrawerBackdrop();
        txt('Who is playing?', W / 2, 90, 52, '#fff4e0', 'center', 8);
        txt('Press A to join. Left / Right to pick, A to lock in. Empty seats become CPU players.', W / 2, 145, 20, '#fff4e0', 'center', 4);
        slots.forEach((s, i) => {
          const x = W / 2 + (i - 1.5) * 300, y = 380;
          panel(x - 135, y - 200, 270, 380, s.dev ? '#fff8ea' : 'rgba(255,248,234,0.45)', COLORS[i], 18, 6);
          txt('P' + (i + 1), x, y - 170, 28, COLORS[i], 'center', 5);
          if (!s.dev) { txt('press A', x, y - 20, 24, INK); txt('to join', x, y + 10, 18, INK); txt('(CPU if empty)', x, y + 40, 16, '#6b5a48'); return; }
          const c = CAST[s.char];
          drawChar(c.id, x, y - 40, 1.7, { seed: i, cheer: s.ready, mood: s.ready ? 'big' : 'happy', walk: !s.ready });
          txt(c.name, x, y + 70, 24, INK);
          if (!s.ready) { txt('<', x - 115, y - 40, 40, INK); txt('>', x + 115, y - 40, 40, INK); txt('A to lock in', x, y + 110, 16, '#6b5a48'); }
          else txt('READY!', x, y + 110, 24, '#3fb35a');
          txt(DEVNAME[s.dev], x, y + 150, 14, '#6b5a48');
        });
        const joined = slots.filter(s => s.dev), allReady = joined.length && joined.every(s => s.ready);
        panel(W / 2 - 230, 595, 460, 50, '#fff4e0', INK, 12, 3);
        txt(`Turns: ${TURN_CHOICES[turnsI]}   (Up / Down when ready)`, W / 2, 620, 22, INK);
        if (allReady && (T * 2) % 2 < 1.4) txt('Press START (or Enter) to play!', W / 2, 680, 28, '#ffe680', 'center', 6);
      },
    };
    function finish() {
      sfx('ok');
      const used = slots.filter(s => s.dev).map(s => s.char);
      const free = shuffle(CAST.map((c, i) => i).filter(i => !used.includes(i)));
      SEATS = slots.map(s => s.dev ? { dev: s.dev, cpu: false, char: CAST[s.char].id } : { dev: null, cpu: true, char: CAST[free.shift()].id });
      res(TURN_CHOICES[turnsI]);
    }
  });
}

async function main() {
  const practice = Q.get('mini');           // ?mini=fidget or ?mini=vacuum : play one minigame on repeat
  if (practice && MINIS[practice]) {
    const ids = shuffle(CAST.map(c => c.id));
    SEATS = [0, 1, 2, 3].map(i => ({ dev: TEST ? null : ['kb1', 'pad0', 'pad1', 'pad2'][i], cpu: TEST || i > 0, char: ids[i] }));
    scene = { draw() { drawDrawerBackdrop(); } };
    while (true) await runMinigame(practice, [0, 1, 2, 3], 'Practice');
  }
  while (true) {
    let turns;
    if (TEST) {
      const ids = shuffle(CAST.map(c => c.id));
      SEATS = [0, 1, 2, 3].map(i => ({ dev: null, cpu: true, char: ids[i] }));
      turns = +(Q.get('turns') || 10);
    } else {
      await titleScreen();
      turns = await joinScreen();
    }
    await playGame(turns);
    if (TEST) { await wait(1e9); }
  }
}
requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
main();
window.DRAWER = { get G() { return G; }, get scene() { return scene; }, SEATS: () => SEATS };
