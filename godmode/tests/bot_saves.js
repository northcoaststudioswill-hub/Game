/* Save compatibility bot: worlds saved by older builds (pass their src folders) must load in this one and keep running.
   node godmode/tests/bot_saves.js <old-src-dir> [<old-src-dir> ...]                                             */
const fs = require('fs'), path = require('path'), vm = require('vm');
const load = (dir) => {
  const files = ['core.js', 'world.js', 'sim.js', 'society.js', 'life.js', 'voyage.js', 'powers.js', 'prayers.js'].filter(f => fs.existsSync(path.join(dir, f)));
  const ctx = { console, Math, JSON }; vm.createContext(ctx);
  vm.runInContext(files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + '\nthis.A={newSim,simStep,serialize,deserialize,SIM_DT,useTool:typeof useTool!=="undefined"?useTool:null};', ctx);
  return ctx.A;
};
const NEW = load(path.join(__dirname, '../src'));
let fails = 0;
for (const dir of process.argv.slice(2)) {
  const OLD = load(dir);
  for (const seed of [3, 8]) {
    const S = OLD.newSim(seed, seed === 3);
    if (OLD.useTool) S.freeCycles = true;
    for (let i = 0; i < 20 * 60 * 12; i++) {
      OLD.simStep(S, OLD.SIM_DT);
      if (OLD.useTool && i % 400 === 0) { const c = S.citizens[i % S.citizens.length]; if (c) { OLD.useTool(S, 'smite', 'plague', { id: c.id }); OLD.useTool(S, 'create', 'idol', { x: c.x + 3, z: c.z, bel: 1 }); } }
      S.events.length = 0;
    }
    const text = OLD.serialize(S);
    let ok = true, msg = '';
    try {
      const S2 = NEW.deserialize(text);
      for (let i = 0; i < 20 * 60 * 10; i++) { NEW.simStep(S2, NEW.SIM_DT); S2.events.length = 0; }
      const sane = S2.citizens.every(c => isFinite(c.x) && isFinite(c.z) && c.b.every(isFinite));
      if (!sane || !S2.god || !S2.prayers) { ok = false; msg = 'loaded but broken'; }
      else msg = (text.length / 1024 | 0) + 'KB save, ' + S.citizens.length + ' people -> ten minutes later ' + S2.citizens.length + ' people, ' + S2.prayLog.length + ' prayers seen, title ' + S2.god.title;
    } catch (e) { ok = false; msg = e.stack.split('\n').slice(0, 3).join(' | '); }
    if (!ok) fails++;
    console.log((ok ? 'ok   ' : 'FAIL ') + dir.split(path.sep).slice(-3, -2)[0] + ' seed ' + seed + ': ' + msg);
  }
}
console.log(fails ? 'FAILED ' + fails : 'ALL OK');
process.exit(fails ? 1 : 0);
