// What a new player meets, and when. A bot plays the real page from the very first launch, one hunt after another, going home when it has
// died enough, and every idea it has not been shown before is written down with the room it turned up in.
// node test/hunts.mjs [new|good] [hunts] [deaths before going home] [--check]
import { build } from 'esbuild';
import { launch, open, ok, done } from './lib.mjs';
const A = process.argv.slice(2).filter((a) => a[0] !== '-'),
  CHECK = process.argv.includes('--check'),
  skill = A[0] || 'new',
  N = +(A[1] || 15),
  FELL = +(A[2] || 4);
const js = await build({
  stdin: {
    contents: `import { bot, SKILL } from './bot.mjs'; let cur, b; window.__etsBot = s => { if (s !== cur || !b) { cur = s; b = bot(s, SKILL['${skill}'], Math.random); } const r = b(); if (!s.enemies.some(e => e.st !== 'dead')) r.mx = Math.sin(s.t); return { atk: false, dash: false, tech: false, guardP: false, guard: false, ...r }; };`,
    resolveDir: new URL('.', import.meta.url).pathname,
  },
  bundle: true,
  write: false,
  format: 'iife',
  define: { 'process.argv': '["","x"]' },
});
const br = await launch(),
  p = await open(br, { story: true, viewport: { width: 1280, height: 720 } });
await p.addScriptTag({ content: js.outputFiles[0].text });
const L = await p.evaluate(
  async ([N, FELL, lim]) => {
    const G = __ets,
      $ = (s) => document.querySelector(s),
      seen = new Set(),
      out = [],
      T0 = performance.now(),
      wait = () => new Promise((r) => setTimeout(r));
    let h = 0,
      room = -1,
      key = '',
      words = 0,
      deaths = 0;
    const log = (k, t) => {
      if (seen.has(k)) return;
      seen.add(k);
      out.push({
        h,
        room,
        k,
        t: String(t || '')
          .replace(/\s+/g, ' ')
          .slice(0, 90),
        at: G.run ? `${G.run.floor + 1}.${G.run.room + 1}` : 'shore',
      });
    };
    const look = () => {
      const r = G.run,
        k = r ? h + '|' + r.floor + '|' + r.room : 'shore' + h;
      if (k !== key) ((key = k), room++);
      const P = G.panel;
      if (P) {
        const t = $('#' + P).innerText || '';
        if (['came', 'pause', 'larder', 'shmenu', 'doors', 'reward'].includes(P) && !seen.has(P)) words = t.split(/\s+/).length;
        log('panel ' + P, t);
      }
      if (P === 'doors')
        document.querySelectorAll('#dr .pick').forEach((b) => log('door ' + b.querySelector('b').textContent, b.innerText));
      if (P === 'reward' || (P === 'menu' && $('#menu').dataset.screen === 'swords'))
        for (const [c, n] of [
          ['.kin', 'card: goes with'],
          ['.sty', 'card: a style'],
          ['.fuses', 'card: would fuse'],
          ['.dots', 'card: what a sword teaches'],
        ]) {
          const e = $(`#${P} ${c}`);
          e && log(n, e.innerText);
        }
      if (P === 'reward' && $('#reward.deep')) log('deep mutations', '');
      if (P === 'reward' && $('#rw-s') && !$('#rw-s').hidden) log('an art changes', $('#rw-t').textContent);
      if (P === 'came')
        document.querySelectorAll('#came .pl').forEach((e) => log('home: ' + e.className.replace('pl ', ''), e.innerText));
      if (P === 'meet')
        log(G.cine && G.cine.e && G.cine.e.k === 'npc' ? 'a stranger' : 'terms before a fight', $('#mt-n').textContent);
      if ($('#ban').classList.contains('on'))
        log('banner ' + $('#ban-a').textContent.replace(/x\d+/, ''), $('#ban-b').textContent);
      if ($('#fed').className === 'on') log('you wanted that', $('#fed').innerText);
      if ($('#tip').classList.contains('on')) log('lesson: ' + $('#tip-t').textContent, '');
      if (P === 'dead')
        log('dead: a gentler way', $('#dead').innerText.includes('gentler') || $('#dead').innerText.includes('softer') ? 1 : 0);
      if (G.sim.enemies.some((e) => e.hunter)) log('the hunter', '');
      if (G.sim.enemies.some((e) => e.guest && !e.hunter)) log('a master turns up early', '');
      if (G.sim.enemies.some((e) => e.elite)) log('an elite', '');
      if (G.shore.on && !r) {
        for (const t of G.shore.things) log('shore: ' + (t.talk ? 'somebody' : t.id.replace(/_.*/, '')), t.name && t.name());
        if ($('#sh-s').textContent) log('shore: a line under the name', $('#sh-s').textContent);
      }
      for (const b of document.querySelectorAll('.panel.on button'))
        if (b.id && b.offsetParent) log('button ' + b.id, b.textContent);
    };
    const click = (s) => {
      const b = $(s);
      b && b.click();
      return !!b;
    };
    adv(20, null, false);
    look();
    click('#b-new');
    h = 1;
    let still = 0;
    while (h <= N && performance.now() - T0 < lim) {
      adv(12, null, false);
      look();
      if (++still % 12 === 0) await wait();
      if (G.mode === 'wipe') continue;
      const P = G.panel,
        r = G.run;
      if (P === 'dead' && G.mode === 'dead') {
        deaths++;
        if (deaths >= FELL) {
          deaths = 0;
          click('#b-dquit');
        } else click('#b-retry');
        adv(60, null, false);
        continue;
      }
      if (P === 'cards') {
        await new Promise((r) => setTimeout(r, 1));
        G.tale.finish && G.tale.finish();
        click('#card-b');
        continue;
      }
      const pick = (s) => {
        const q = document.querySelectorAll(s);
        q.length && q[(Math.random() * q.length) | 0].click();
      };
      if (P === 'reward') pick('#rw .pick');
      else if (P === 'doors') pick('#dr .pick');
      else if (P === 'fuse') click('#fu-b');
      else if (P === 'meet') pick('#mt-o button');
      else if (P === 'choice') click(Math.random() < 0.5 ? '#ch-eat' : '#ch-sp');
      else if (P === 'menu') pick('#mn-b .mrow:not(.no)');
      else if (P === 'tides') click('#td-go');
      else if (P === 'came') {
        click('#cm-go');
        click('#cm-go');
      } else if (P === 'ending') click('#b-end');
      else if (P === 'wants') click('#wt-b');
      else if (P === 'shask') document.querySelectorAll('#sa-o button')[1].click();
      else if (P === 'minfo') {
        G.tale.finish && G.tale.finish();
        if (G.cine && G.cine.t > 0.5) G.endIntro();
      } else if (P === 'talk') G.shore.next();
      else if (P === 'title') {
        if (G.mode === 'title') click($('#b-cont').hidden ? '#b-new' : '#b-cont');
      } else if (G.mode === 'shore' && !P) {
        adv(80, null, false);
        look();
        h++;
        deaths = 0;
        if (h <= N) {
          G.store.set({ run: null });
          G.shore.leave('up');
        }
      }
    }
    return {
      out,
      h,
      end: [G.mode, G.panel, G.sim.t, G.sim.enemies.map((e) => e.k + e.st), G.sim.p.hp, still],
      secs: (performance.now() - T0) / 1000,
      pace: G.store.get().led && G.store.get().led.pace,
    };
  },
  [N, FELL, +(process.env.MS || (CHECK ? 50000 : 105000))],
);
console.log(JSON.stringify(L.end));
let last = '';
for (const q of L.out) {
  const k = `hunt ${q.h}, room ${q.room} (${q.at})`;
  if (k !== last) console.log('\n' + (last = k));
  console.log('   ', q.k + (q.t ? '  |  ' + q.t : ''));
}
console.log(
  `\n${skill}: ${L.h - 1} hunts in ${L.secs.toFixed(0)}s of machine time. New things by hunt: ` +
    Array.from({ length: L.h }, (_, i) => L.out.filter((q) => q.h === i).length).join(' '),
);
if (L.pace) console.log('opened', JSON.stringify(L.pace));
await done(br);
