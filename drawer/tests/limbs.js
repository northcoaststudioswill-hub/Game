// Checks that every toy's arms and legs stay attached to its body in every animation state
// (walking, idling, taunting, attacks, dances, losing poses, hit flinches), with no physics involved.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&toys'); await pg.waitForTimeout(1500);
  const res = await pg.evaluate(() => {
    const out = {}, v = new THREE.Vector3(), a = new THREE.Vector3(), q = new THREE.Vector3();
    // gap between where each arm/leg starts and where its shoulder/hip is on the body right now (in body-size units)
    const gap = t => { t.wob.updateMatrix(); let worst = 0; for (const L of t.limbs) { a.copy(L.A).applyMatrix4(t.wob.matrix); const k = t.tuck || 0, el = q.copy(L.p1).lerp(a, k), mid = L.s1.g.position, start = v.copy(mid).multiplyScalar(2).sub(el); worst = Math.max(worst, start.distanceTo(a)); } return worst; };   // tucked limbs (Coin rolling) shrink toward the shoulder
    const states = {
      walk: { moving: true, speed: 1 }, idle: {}, jump: { air: true }, punch: { punch: true }, dash: { dash: true, moving: true, speed: 1 }, hang: { hang: true, cheer: true }, think: { think: true },
      dance: { dance: true }, lose: { lose: true }, stance: { fight: true }, stanceWalk: { fight: true, moving: true, speed: 1 },
    };
    for (const c of CAST) {
      let worst = 0, where = '';
      for (const [name, s] of Object.entries(states)) {
        const t = makeToy(c.id);
        for (let i = 0; i < 90; i++) {
          if (name === 'idle' && i === 10) { t.quirkT = 0; }
          if (name === 'dance') { toyTick(t, 1 / 60, Object.assign({}, s, { dance: DANCE[c.id] })); }
          else toyTick(t, 1 / 60, s);
          const gp = gap(t); if (gp > worst) { worst = gp; where = name; }
        }
      }
      for (const mood of ['cocky', 'nervous', 'sulky', 'beaming']) { const t = makeToy(c.id); t.persona = mood; for (let i = 0; i < 60; i++) { toyTick(t, 1 / 60, { moving: i % 40 < 20, speed: 1 }); const gp = gap(t); if (gp > worst) { worst = gp; where = 'mood ' + mood; } } }
      for (const act of ['punch', 'whip', 'headbutt', 'chop', 'clap', 'stretch', 'spinhalf', 'slam', 'throw', 'roll', 'getup', 'zapdash', 'cordspin', 'peck', 'bassdrop', 'scribble', 'tippoke', 'papercut', 'shellram', 'flaphop', 'sproutnod', 'coinflip', 'springjab']) {
        const t = makeToy(c.id); toyAct(t, act);
        for (let i = 0; i < 40; i++) { toyTick(t, 1 / 60, {}); const gp = gap(t); if (gp > worst) { worst = gp; where = 'act ' + act; } }
      }
      for (const em of ['taunt', 'wave', 'sulk', 'dance', 'cheer', 'gasp']) {
        const t = makeToy(c.id); emote(t, em, 1);
        for (let i = 0; i < 50; i++) { toyTick(t, 1 / 60, {}); const gp = gap(t); if (gp > worst) { worst = gp; where = 'emote ' + em; } }
      }
      { const t = makeToy(c.id); for (let i = 0; i < 30; i++) { if (i % 10 === 0) toyHit(t, 1, 0, 1.5); toyTick(t, 1 / 60, {}); const gp = gap(t); if (gp > worst) { worst = gp; where = 'hit'; } } }
      out[c.id] = [+worst.toFixed(3), where];
    }
    return out;
  });
  const bad = Object.entries(res).filter(([, [w]]) => w > 0.02);
  console.log(JSON.stringify(res)); console.log(bad.length ? 'DETACHED: ' + bad.map(([k, [w, s]]) => `${k} ${w} (${s})`).join(', ') : 'all limbs attached', errs.length ? errs : 'no errors');
  await b.close();
})();
