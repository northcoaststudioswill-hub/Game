// Can you see what is about to hit you? Bots fight every room and every master in the real page, on three screens, and each frame
// asks whether anybody attacking, and the ground they are about to hit, is on the screen and clear of the buttons.
// node test/frame.mjs [seconds a fight] [WxH,WxH] [--check]     GAME=file:///... measures another build
import { createRequire } from 'module';
import { build } from 'esbuild';
import { launch, open, ok, done } from './lib.mjs';
const SEC = +process.argv[2] || 14,
  VPS = (/^\d+x/.test(process.argv[3] || '') ? process.argv[3] : '390x844,740x360,1280x720')
    .split(',')
    .map((s) => s.split('x').map(Number)),
  CHECK = process.argv.includes('--check');
const js = await build({
  stdin: {
    contents: `import { bot, SKILL } from './bot.mjs'; let cur, b; window.__etsBot = s => { if (s !== cur || !b) { cur = s; b = bot(s, SKILL.ok, Math.random); } return { atk: false, dash: false, tech: false, guardP: false, guard: false, ...b() }; };`,
    resolveDir: new URL('.', import.meta.url).pathname,
  },
  bundle: true,
  write: false,
  format: 'iife',
  define: { 'process.argv': '["","x"]' },
});
const b = await launch();
for (const [w, h] of VPS) {
  const touch = w < 1000,
    p = await open(b, { every: 1, viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  await p.addScriptTag({ content: js.outputFiles[0].text });
  const r = await p.evaluate(
    ([SEC, touch, CHECK]) => {
      const G = __ets,
        cam = G.shore.cam,
        W = innerWidth,
        H = innerHeight,
        V3 = cam.position.constructor;
      let seed = 5;
      Math.random = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
      const v = new V3(),
        pr = (x, y, z) => (v.set(x, y, z).project(cam), [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]);
      const o = { n: 0, att: 0, body: 0, part: 0, mark: 0, seen: 0, hits: 0, blind: 0, ui: 0, you: 0, mv: 0, z: 0, hid: 0 };
      const per = {};
      const out = (q, m = 0) => q[0] < m || q[0] > W - m || q[1] < m || q[1] > H - m;
      let ui = [];
      const boxes = () =>
        (ui = [...document.querySelectorAll('.tb,#t-pause,#vit,#boss.on')]
          .map((e) => e.getBoundingClientRect())
          .filter((r) => r.width));
      const under = (q) => ui.some((r) => q[0] > r.left && q[0] < r.right && q[1] > r.top && q[1] < r.bottom);
      const edge = (s) => {
        // the part of a mark inside the arena, as points
        const L = [];
        const put = (x, z) => Math.hypot(x / 11, z / 7.6) <= 1.03 && L.push([x, z]);
        const pt = (r, a) => put(s.x + Math.sin(a) * r, s.z + Math.cos(a) * r);
        if (s.t === 'line')
          for (let i = 0; i <= 8; i++)
            for (const k of [-1, 1])
              put(
                s.x + Math.sin(s.a0) * ((s.len * i) / 8) + (Math.cos(s.a0) * k * s.w) / 2,
                s.z + Math.cos(s.a0) * ((s.len * i) / 8) - (Math.sin(s.a0) * k * s.w) / 2,
              );
        else {
          const A = s.t === 'disc' ? Math.PI * 2 : s.a;
          for (let i = 0; i <= 10; i++) for (const r of [0.35, 0.7, 1]) pt(s.r * r, s.a0 + (i / 10 - 0.5) * A);
        }
        return L;
      };
      const render = G.R.render;
      G.R.render = () => {};
      const rooms = [];
      for (let f = 0; f < 4; f++) for (let r = 0; r < 3; r++) rooms.push([f, r]);
      const A = ['reed', 'abbot', 'thread', 'lamp', 'first'],
        B = ['toad', 'cook', 'puppet', 'moth', 'first'];
      for (let f = 0; f < 5; f++) (rooms.push([f, 3, A]), f < 4 && rooms.push([f, 3, B]));
      for (const [f, r, S] of CHECK ? rooms.filter((_, i) => i % 3 === 0) : rooms) {
        G.goto(f, r, [], S || A);
        const name = r === 3 ? S[f] : 'floor ' + (f + 1);
        const q = per[name] || (per[name] = { n: 0, att: 0, part: 0, mark: 0 });
        let last = null;
        for (let i = 0; i < SEC * 60 + 60; i++) {
          if (G.mode === 'intro') G.endIntro();
          G.step(1 / 60);
          if (i % 30 === 0) boxes();
          const sim = G.sim,
            P = sim.p;
          if (G.mode !== 'fight') {
            if (i > 60 && ['wait', 'reward', 'choice'].includes(G.mode)) break;
            continue;
          }
          P.hp = P.max;
          if (i < 100) continue; // the look around on the way in
          o.n++;
          q.n++;
          const c = cam.position;
          if (last) o.mv += Math.hypot(c.x - last[0], c.y - last[1], c.z - last[2]);
          last = [c.x, c.y, c.z];
          o.z += c.y;
          const y = pr(P.x, 0.9, P.z);
          if (out(y, 10)) o.you++;
          if (under(y)) o.ui++;
          let bad = false,
            any = false;
          const marks = [];
          for (const e of sim.enemies) {
            if (!e.atk || !(e.st === 'pre' || e.st === 'glint' || e.st === 'act') || e.off || e.y < -0.5) continue;
            any = true;
            const s = e.atk.s,
              x = s.echo ? e.ex : e.x,
              z = s.echo ? e.ez : e.z,
              R = e.r + 0.2,
              top = e.master ? 2.6 : 1.7;
            if (out(pr(x, 1, z))) (o.body++, (bad = true));
            const E = [pr(x - R, 0.8, z), pr(x + R, 0.8, z), pr(x, 0, z), pr(x, top, z)];
            if (E.some((k) => out(k))) {
              o.part++;
              q.part++;
              bad = true;
              if (G.frm && G.frm.lost.includes(e)) o.far = (o.far || 0) + 1;
              if (e.st === 'pre') o.pre = (o.pre || 0) + 1;
            } else if (E.filter(under).length > 1) o.hid++;
            o.att++;
            q.att++;
            if (e.atk.shape && e.st !== 'pre') marks.push(e.atk.shape);
          }
          for (const k of sim.after) marks.push(k.shape);
          for (const k of sim.zones) marks.push({ t: 'disc', x: k.x, z: k.z, r: k.r, a0: 0 });
          let mb = false;
          for (const s of marks) {
            const L = edge(s);
            // what matters is the ground within a dash of you, and where the thing starts
            const N = L.filter(([x, z]) => Math.hypot(x - P.x, z - P.z) < 5);
            if (N.length && N.filter(([x, z]) => out(pr(x, 0, z))).length / N.length > 0.12) mb = true;
          }
          if (mb) (o.mark++, q.mark++);
          if (any) o.seen++;
          if (any && (bad || mb)) o.blind++;
        }
      }
      G.R.render = render;
      return { o, per };
    },
    [SEC, touch, CHECK],
  );
  const o = r.o,
    pc = (a, n) => ((100 * a) / Math.max(1, n)).toFixed(2) + '%';
  console.log(
    `${w}x${h}`.padEnd(9),
    `${(o.n / 60).toFixed(0)}s of fighting, ${(o.att / 60).toFixed(0)}s of attacks:`,
    `attacker centre off ${pc(o.body, o.att)}, any part off ${pc(o.part, o.att)} (${pc(o.pre || 0, o.att)} before the glint, ${pc(o.far || 0, o.att)} too far), mark near you cut off ${pc(o.mark, o.n)},`,
    `anything missing ${pc(o.blind, o.seen)}; behind buttons: attacker ${pc(o.hid, o.att)}, you ${pc(o.ui, o.n)}; you off ${pc(o.you, o.n)};`,
    `camera height ${(o.z / o.n).toFixed(1)}, travel ${((o.mv / o.n) * 60).toFixed(2)} a second`,
  );
  if (!CHECK)
    console.log(
      '   ',
      Object.entries(r.per)
        .map(([k, q]) => `${k} ${pc(q.part, q.att)}/${pc(q.mark, q.n)}`)
        .join(', '),
    );
  if (CHECK) {
    ok(`attackers in the picture at ${w}x${h}`, o.part / o.att < 0.02, pc(o.part, o.att));
    ok(`marks near you in the picture at ${w}x${h}`, o.mark / o.n < 0.05, pc(o.mark, o.n));
  }
}
await done(b);
