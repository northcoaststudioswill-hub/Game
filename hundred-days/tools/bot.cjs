// Plays the whole campaign headlessly, by making its choices and skipping its walks. (tools/player.cjs walks.)
//   node tools/bot.cjs helpful|mixed|neglectful|random [--daily] [--shots dir] [--from day]
//   node tools/bot.cjs watch|share|mend|none|double-dealer|last-life [--alt] [--lose]
//     a side taken and kept; --alt makes the other choice at the turn and the end, --lose loses every fight, climb and winding,
//     --brisk does only what the day insists on, one parcel and one chat (for how long a life takes)
// It teleports, answers dialogue by clicking the real buttons, and lets the clock run fast in between.
// Prints a line per played day, the ending, an estimate of real playing time, and any console errors.
const { chromium } = require('playwright');
const path = require('path');
const mode = process.argv[2] || 'helpful';
const daily = process.argv.includes('--daily');
const shotsAt = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const alt = process.argv.includes('--alt'), lose = process.argv.includes('--lose'), brisk = process.argv.includes('--brisk');
const from = process.argv.includes('--from') ? +process.argv[process.argv.indexOf('--from') + 1] : 0;

const inPage = function (cfg) {
  const { G } = window.__api, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const L = (window.__log = []);
  const est = (window.__est = { days: 0, words: 0, metres: 0, taps: 0, wait: 0, action: 0 });
  const until = async (fn, ms = 15000, what = '') => { const t = Date.now(); while (!fn()) { if (Date.now() - t > ms) { L.push('TIMEOUT ' + (what || fn.toString().slice(0, 90)) + ` d${G.day} h${G.hour.toFixed(2)} state ${G.player.state} goal ${G.campaign.goalText}`); return false; } await sleep(20); } return true; };
  const btns = () => [...document.querySelectorAll('#dlgOpts button')];
  const label = (b) => b.textContent.replace(/^\d+\s*/, '');
  const shown = () => !document.querySelector('#dialog').hidden;
  // what the bot prefers to say, by mode
  const LIKE = {
    helpful: [/worse off/, /mend it\./, /Read me this/, /sit in it/, /noon tomorrow/, /didn’t know how to start/, /would Elspeth/, /needle didn’t/, /Give Fen the tap/, /Take mine/, /bishop/, /run this queue/, /carry something/, /I knew/, /should tell them/, /Tell them\. Now/, /Leave the key/, /back room at night/, /names/, /could have asked/, /you’ll need this/, /^(Dmitri|Quill|Corra)/, /I’ll do it|I will|I’ll take it|I’ll look|I’ll ask/, /both frightened/],
    mixed: [/coin/, /don’t know yet/, /enjoy yourself/, /don’t decide/, /let Fen/, /somewhere to put/, /won’t say/, /same for everyone/, /word with Vesna/, /No\.$/, /nobody needs/i, /Say nothing/, /Hand over the letter/, /nine people/, /Call the count/, /keep people safe/, /together/, /on their own/, /I’ll take it|I will/, /I’ll do it/],
    neglectful: [/^The List/, /Go home/, /Not today|Not now/],
    random: [],
  }[cfg.mode] || null;
  // the sides (src/game/sides/): by scene, what to say first; anything else as `helpful` would
  const side = { watch: 'watch', share: 'share', mend: 'mend', none: 'none', 'double-dealer': 'double', 'last-life': 'last' }[cfg.mode], alt = cfg.alt, full = cfg.mode === 'helpful' || !!side;
  const HELP = [/worse off/, /mend it\./, /Read me this/, /sit in it/, /noon tomorrow/, /didn’t know how to start/, /would Elspeth/, /needle didn’t/, /Take mine/, /bishop/, /run this queue/, /carry something/, /I knew/, /should tell them/, /Tell them\. Now/, /Leave the key/, /back room at night/, /could have asked/, /you’ll need this/, /^(Dmitri|Quill|Corra)/, /I’ll do it|I will|I’ll take it|I’ll look|I’ll ask/, /both frightened/];
  const yes = [/^I’m with you\.$/], no = [/^No\. Not with you/], turn = !!alt;
  const PICK = {
    hearCasimir: side === 'watch' || side === 'double' ? yes : no, hearUlric: side === 'share' || side === 'double' ? yes : no, hearFen: side === 'mend' ? yes : no,
    council: { watch: [/^The List\./], share: [/^The same for/], mend: [/^Give Fen/], none: alt ? [/^The List\./, /^I voted/] : [/^The Post carries/, /nobody’s/], double: [/^The List\./, /think what they like/], last: [/^All three/] }[side] && [...{ watch: [/^The List\./], share: [/^The same for/], mend: [/^Give Fen/], none: alt ? [/^The List\./, /^I voted/] : [/^The Post carries/, /nobody’s/], double: [/^The List\./, /think what they like/], last: [/^All three/] }[side], /^I’m with you/],
    double1: alt ? [/^Not that/] : [/^Tell them/], double2: alt ? [/^Draw/] : [/^Yes\. I was both/, /^I’m with the Same Share/],
    w_forger: [/closely.*coat/, /^It’s the man with the small coat/, alt ? /^Tell Vesna/ : /^Give it back/], w_stamp: alt ? [/^Raise it/] : [/^Hold it low/, /^Print me ten/],
    w_order: turn ? [/^It’s an order/, /^Draw/] : [/^Don’t sign/], w_corra: alt ? [/^Move along/] : [/^Come home/], w_west: alt ? [/^It’s your round/] : [/^I’ll walk it/, /^Draw/], w_gate: alt ? [/^Put it up/, /^Draw/] : [/^Leave it down/],
    s_look: [/buttons/], s_store: alt ? [/^Draw/, /^Shut the door/] : [/^Hold the key low/, /^Come and do it/], s_crumb: alt ? [/^Carry the motion/] : [/^Everyone means/], s_ulric: alt ? [/^Leave them/] : [/^Say it/], s_marrow: alt ? [/^Wave/] : [/^Draw/], s_last: alt ? [/^Draw/, /^The same for everyone/] : [/^Don’t share/],
    m_triage: alt ? [/^It’s the mason/] : [/porter/], m_ring: alt ? [/^Draw/] : [/^Show him/, /^Draw/], m_fen: alt ? [/^There are nine/] : [/^Quill’s got/], m_behind: [/^Take the rope/], m_ward: [/^Draw/], m_stop: alt ? [/^Leave it running/] : [/^Stop it/],
    n_table: [/^Call them/], n_corner: alt ? [/^Draw/] : [/^Hold/], n_step: [/^Open the door/], n_last: alt ? [/^Do the round/] : [/^Open the doors/], n_door: [/^Draw/], lookin: alt ? [/^Sit with/] : [/^Come by/], threat: alt ? [/^Draw/] : [/^Hold out/],
    o_words: alt ? [/^You’ve said/] : [/^Say it/], o_quarrel: alt ? [/wrong/] : [/right/], o_grey: [/^Draw/], o_lamp: alt ? [/^I will/] : [/Brann|Ione|Fen/], o_finale: [/not ours to hold/, alt ? /^Sit down/ : /^High/], l_column: [/before\.$/], l_kesh: [/truth/], night: alt ? [/^Draw the key/] : [/^Ring the bell|^“Who’s|^Link arms|sit down|^Call the count/],
  };
  let rnd = cfg.seed; const dice = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  async function choose() {
    const bs = btns(); if (!bs.length) return;
    let b = null; const mine = side && PICK[G.campaign.run?.b.id]; for (const re of [...(mine || []), ...(LIKE || HELP)]) { b = bs.find((x) => re.test(label(x))); if (b) break; }
    b ||= bs[cfg.mode === 'random' ? Math.floor(dice() * bs.length) : 0]; est.taps++; b.click();
  }
  /** Read and answer until the scene (or panel) is over. */
  async function readOut() {
    let n = 0;
    while (((G.dialog && (G.campaign.run || G.dialog.panel)) || G.campaign.away) && n++ < 400) { if (!G.dialog) { await sleep(20); continue; } { const t = document.querySelector('#dlgText').textContent.replace(/[“”\s]/g, ''), o = btns().map(label); if (t.length < 2 && t !== '…' || o.some((x) => !x.trim()) || /undefined|\[object|NaN|null/.test(t + o.join())) L.push(`BAD PAGE in ${G.campaign.run?.b.id}: “${t.slice(0, 60)}” ${o.join('|')}`); } est.words += document.querySelector('#dlgText').textContent.split(/\s+/).length + 4; await choose(); await sleep(15); }
  }
  const go = (p, off = 1) => { est.metres += G.gap(p, G.player.pos) * 1.15; const v = p.clone(); const d = v.length() || 1; v.x += (v.x / d) * off * (d < 5 ? 1 : -1); v.z += (v.z / d) * off * (d < 5 ? 1 : -1); G.world.resolve(v, 0.3); G.player.body.pos.copy(v).setY(0); };
  const free = async () => { if (G.dialog?.panel) await readOut(); const t = Date.now(); while (G.player.state !== 'free' || G.fadeTo) { if (G.dialog?.panel) await readOut(); if (Date.now() - t > 12000) return until(() => false, 1, 'free'); await sleep(20); } return true; };
  /** Move the clock on without walking anyone anywhere. */
  async function clock(h) { if (G.hour >= h) return; est.wait += h - G.hour; while (G.hour < h && !G.ended) { G.hour = Math.min(h, G.hour + 0.4); await sleep(20); for (const c of G.citizens) if (!c.busy && !c.chatWith && c.state !== 'rundown') { const w = c.wantAt(G.hour); if (w !== c.actKey) c.placeForHour(G.hour); } } G.hour = Math.max(G.hour, h); await sleep(40); }
  async function talk(c, then) {
    if (!c || c.stopped || c.state === 'inside' || c.state === 'rundown') return false;
    if (!(await free())) return false;
    go(c.pos); window.__api.openChat(c); await sleep(15);
    if (!G.dialog) return false;
    est.words += G.dialog.text.split(/\s+/).length;
    await then?.(c);
    if (G.dialog) { est.words += (G.dialog.text || '').split(/\s+/).length; G.closeDialog(); }
    await sleep(10); return true;
  }
  const pickOpt = async (re) => { const b = btns().find((x) => re.test(label(x))); if (!b) return false; est.taps++; b.click(); await sleep(15); return true; };
  const click = (b) => { b.click(); return sleep(15); };
  /** Finish today's goals as the campaign states them. */
  async function goals(max = 40) {
    const C = G.campaign; let stuck = {};
    for (let i = 0; i < max && !G.ended; i++) {
      if (G.dialog?.panel) await readOut();
      const open = C.current().filter((b) => (b.main || (b.eve && cfg.mode !== 'neglectful' && !cfg.brisk)) && !stuck[b.id] && (b.day === G.day || full) && !(b.idle?.(C.S, C)));
      const b = open.sort((a, z) => (a.hours?.[0] ?? 12) - (z.hours?.[0] ?? 12))[0]; if (!b) return;
      if (cfg.mode === 'mixed' && b.eve && G.day % 3 === 0) { stuck[b.id] = 1; continue; }
      const h0 = b.hours?.[0];
      if (h0 && G.hour < h0 + 0.05) await clock(h0 + 0.1);
      if (b.hours && G.hour > b.hours[1]) { stuck[b.id] = 1; L.push(`late for ${b.id} d${G.day} h${G.hour.toFixed(1)}`); continue; }
      const c = b.who && C.c(C.whoKey(b));
      if (b.scene && c) {
        await until(() => c.state !== 'inside' && c.state !== 'rundown', 6000, `${b.id} waits for ${c.name} (${c.state})`);
        const lab = typeof b.label === 'function' ? b.label(C.S, C) : b.label;
        const ok = await talk(c, async () => { const x = btns().find((q) => label(q) === lab); if (!x) { L.push(`no option "${lab}" for ${b.id} d${G.day} h${G.hour.toFixed(1)} have ${btns().map(label).join('|')}`); stuck[b.id] = 1; return; } est.taps++; await click(x); await readOut(); });
        if (!ok) { stuck[b.id] = (stuck[b.id] || 0) + 1; }
        await until(() => !G.fadeTo, 6000, 'fade'); await sleep(30);
      } else if (b.scene && b.place) {
        await free(); go(C.spot(b.place).pos, 0); await sleep(120);
        const it = window.__api.findInteractable();
        if (!it || it.label !== b.label) { L.push(`no prompt for ${b.id}: ${it?.label}`); C.play(b, null); } else it.act();
        await sleep(30); await readOut(); await sleep(30);
      } else { if (!(await task(b))) stuck[b.id] = 1; await sleep(450); }
    }
  }
  async function task(b) {
    const C = G.campaign, A = G.action;
    switch (b.id) {
      case 'round': return parcels(1);
      case 'crank': A.rhythm.shifts++; A.rhythm.last = G.day; est.action += 25; return true;
      case 'oil2': {
        const m = G.citizens.filter((c) => c.arch === 'merchant'); await clock(9.5);
        for (const c of m) await talk(c, () => pickOpt(/^Clock oil/));
        await talk(C.c('fen'), () => pickOpt(/^Here’s clock oil/)); return G.projects.menderOpen;
      }
      case 'lamps2': A.lamprun.stats.nights++; est.action += 70; return true;
      case 'winding10': case 'winding40': case 'winding90': await clock(12.05); go({ x: 6, z: 6, clone() { return new window.__api.THREE.Vector3(6, 0, 6); } }, 0); await sleep(500); await until(() => !C.open(b), 3000, b.id); return true;
      case 'fall': {
        const c = C.c('corra'); if (cfg.mode === 'neglectful') return false;
        go(c.pos, 3); await until(() => c.state === 'rundown', 6000, 'corra falls'); est.action += 15;
        if (cfg.mode === 'mixed') { G.events.carryOff(c, (G.day - 1) * 24 + G.hour); A.rescue.cancel(); } else { A.rescue.cancel(); A.rescue.waiting.clear(); G.helpUp(c); }
        await until(() => c.state !== 'getup', 8000, 'corra up'); await sleep(500); return true;
      }
      case 'effects': for (const k of C.effectsLeft()) await talk(C.c(k), () => pickOpt(/ left you /)); return !C.effectsLeft().length;
      case 'crew': for (const c of [...G.citizens].sort((a, z) => z.trust - a.trust)) if (C.S.pledged.length < (full ? 12 : 7)) await talk(c, () => pickOpt(/^Will you take hold/)); return C.S.pledged.length >= 6;
      case 'turn': {
        if (G.quest.stage !== 3) { await winder(); if (G.quest.stage !== 3) return false; }
        if (G.day === 100) { await clock(19.8); } else if (G.day % 10 || G.hour > 12.4) return false; else await clock(12.02);
        await sleep(400); go(G.world.winder.stand, 0); est.action += 25;
        const was = A.enabled; A.enabled = false; window.__api.turnWinder(); await sleep(5300); A.enabled = was; return G.quest.stage === 4;
      }
      case 'collect': for (const c of [...G.citizens].sort((a, z) => z.trust - a.trust)) if (Object.keys(C.S.last).length < (full ? 11 : 4)) await talk(c, () => pickOpt(/^Last post\. Anything/)); return Object.keys(C.S.last).length >= 3;
      case 'deliver': for (const k of C.lastHeld()) { const c = C.lastTo(k); if (c.stopped) { go(G.courier.restingPlace(c).pos, 0); await sleep(60); window.__api.findInteractable()?.act(); } else await talk(c, () => pickOpt(new RegExp('^Last post, from ' + C.first(k)))); } return !C.lastHeld().length;
      default: L.push('no task for ' + b.id); return false;
    }
  }
  /** The hand-winder's four parts. */
  async function winder() {
    const Q = G.quest; if (Q.stage !== 1) return;
    for (const c of G.citizens) if (window.__api.PARTS.some((p) => Q.holder(p) === c && !Q.have.includes(p.id) && !Q.given.includes(p.id))) await talk(c, async () => { await pickOpt(/^Brann sent me/); if (!Q.have.length) L.push(`d${G.day} ${c.name} won't part with it at trust ${c.trust}`); });
    if (Q.have.length) await talk(G.campaign.c('brann'), async () => { while (await pickOpt(/^Give Brann/)); });
  }
  async function parcels(n) {
    let got = 0;
    for (const c of [...G.citizens]) {
      if (got >= n) break;
      const j = G.courier.offerFrom(c); if (!j) continue;
      if (!(await talk(c, async () => { await pickOpt(/^Anything to deliver/); await pickOpt(/I’ll take it/); }))) continue;
      const to = G.courier.byId(j.to);
      if (await talk(to, () => pickOpt(/^Hand over/))) got++; else if (j.state === 'carrying' && to.home) { G.courier.complete(j, false); got++; }
    }
    return got > 0;
  }
  async function chat(n) { for (const c of [...G.citizens].filter((x) => x.awake && x.talkedDay !== G.day).slice(0, n)) await talk(c, async () => { await pickOpt(/^Tell me about yourself/); await pickOpt(/^Ask about (?!the)/); }); }
  async function bed() {
    if (G.day >= 100) return;
    await free(); if (G.hour < 18.2) { const left = G.campaign.current().some((b) => b.eve); await clock(left ? 19 : 18.2); }
    if (cfg.mode !== 'neglectful') await goals(8);
    await free(); go(G.home.door.stand, 0); await sleep(30);
    const day = G.day; G.sleepAsked = 0;
    window.__api.tryRest(); await sleep(30);
    if (shown()) {
      est.words += document.querySelector('#dlgText').textContent.split(/\s+/).length;
      if (!cfg.daily && (await pickOpt(/^Let the days/))) { if (shown() && btns().length) await click(btns().find((b) => ({ helpful: /ones who run down|Keep the lamps/, mixed: /Carry the post/ }[side ? 'helpful' : cfg.mode] || /Keep to yourself/).test(label(b))) || btns()[0]); }
      else await pickOpt(/^Sleep (until|the day)/);
    }
    await until(() => G.day !== day, 9000, 'morning');
    await until(() => !G.fadeTo && G.player.state === 'free' || G.dialog, 9000, 'awake');
  }
  window.__bot = async () => {
    let guard = 0;
    if (side) { // fights, climbs and windings come out as told, without being played (campaign.js `auto`)
      G.campaign.auto = (n) => { est.action += n.climb ? 60 : n.fight ? 45 : 25; return cfg.lose ? (n.wind ? 'poor' : 'lost') : (n.wind ? 'good' : 'won'); };
      if (side === 'last') { const known = ['watch.ring', 'share.passing', 'mend.catch']; if (G.loop?.learn) { for (const k of known) G.loop.learn(k, k); if (!(G.loop.life > 1)) { if (G.loop.D) { G.loop.D.life = 4; G.loop.uses.begin(G.campaign.S); } else G.loop.life = 4; } } if (!G.loop?.knows?.(known[0])) G.loop = { life: 4, knows: (k) => known.includes(k), learn() {}, ended() {} }; }
    }
    G.heroCap = 0; G.renderer.render = () => {}; // nobody is watching
    while (!G.ended && guard++ < 130) {
      const day = G.day, w0 = est.words; est.days++;
      await until(() => G.dialog || G.campaign.S.dawned === day, 12000, 'dawn');
      if (cfg.shot) await cfg.shot;
      if (day === 1 || day === 100 || G.campaign.S.dawned === day) await readOut();
      await sleep(450);
      if (cfg.mode === 'neglectful') { if (day === 1) await goals(); if (day % 4 === 0) await chat(1); }
      else { await clock(8); await goals(6); await winder(); await parcels(cfg.brisk ? 1 : full ? 2 : 1); await chat(cfg.brisk ? 1 : full ? 6 : 3); await goals(); }
      if (full && G.projects.mender.stage === 1) await task({ id: 'oil2' });
      const S = G.campaign.S;
      L.push(`day ${day} ${G.campaign.heading().title} | trust≥3 ${G.campaign.friends(3)} | reserve ${(G.reserveNow() * 100).toFixed(0)} | energy ${G.player.energy.toFixed(2)} | winder ${G.quest.stage}${G.quest.have.length ? '+' : ''} | stopped ${G.events.stopped.length} | ${est.words - w0} words`);
      if (day >= 100) { if (cfg.mode === 'neglectful') { await clock(23.9); G.player.body.pos.set(20, 0, 20); } await until(() => G.ended, 60000, 'midnight'); break; }
      await bed();
    }
    await until(() => !document.querySelector('#ending').hidden, 20000, 'ending');
    const S = G.campaign.S;
    L.push('done: ' + Object.keys(S.done).join(' ')); L.push('missed: ' + Object.keys(S.missed).join(' '));
    if (side) { const bad = S.losses.filter((l) => l.warned === null && l.why); if (bad.length) L.push('UNWARNED LOSS ' + JSON.stringify(bad)); L.push(`side ${S.side} standing ${JSON.stringify(S.standing)} lost ${S.losses.map((l) => `${l.key} d${l.day} (warned d${l.warned})`).join(', ') || 'nobody'}`); }
    L.push('flags: ' + JSON.stringify(Object.fromEntries(Object.entries(S).filter(([k, v]) => ['string', 'boolean', 'number'].includes(typeof v)))));
    L.push('ENDING ' + document.querySelector('#ending').dataset.ending + ': ' + document.querySelector('#ending h2').textContent + '\n' + document.querySelector('#endText').textContent.replace(/^/gm, '  '));
    return true;
  };
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 480, height: 300 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 5).join('\n')));
  await page.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'game.html') + '?new&nomenu&quality=low');
  await page.waitForFunction('window.__done === true', null, { timeout: 120000 });
  await page.evaluate(inPage, { mode, daily, alt, lose, brisk, seed: +(process.env.SEED || 7) });
  if (from) await page.evaluate((d) => window.__api.jumpTo(d), from);
  const t0 = Date.now();
  let seen = 0;
  const poll = setInterval(async () => { try { const l = await page.evaluate((n) => window.__log.slice(n), seen); seen += l.length; for (const x of l) console.log(x); } catch (e) { /* */ } }, 3000);
  try { await page.evaluate(() => window.__bot()); } catch (e) { errors.push('BOT ' + e.message); }
  clearInterval(poll);
  for (const x of await page.evaluate((n) => window.__log.slice(n), seen)) console.log(x);
  if (shotsAt) await page.screenshot({ path: shotsAt });
  const e = await page.evaluate(() => window.__est);
  // reading at 200 words a minute, 1.5 s a press, walking and running at about 2.6 m/s, plus the action moments
  const m = e.words / 200 + (e.taps * 1.5) / 60 + e.metres / 2.6 / 60 + e.action / 60;
  console.log(`played ${e.days} days | ${e.words} words, ${e.taps} presses, ${Math.round(e.metres)} m, ${e.action} s of action | about ${(m / 60).toFixed(1)} h directly, ${((m + (e.wait * 25) / 60) / 60).toFixed(1)} h if every wait is sat through | bot took ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log(errors.length ? 'ERRORS\n' + [...new Set(errors)].join('\n') : 'no console errors');
  await browser.close();
})();
