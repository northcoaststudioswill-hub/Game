import { start } from './common.mjs'; import fs from 'fs';
const S = await start({}); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1);
g.state.hour = 10; g.state.funds = 1234; S.step(5);
S.place(0, 40, -80, 0); S.place(1, 60, -60, 0); S.step(30);
g.interiors.enter(P2, 'cafe'); S.step(30); P1.give('fish', 3); P2.give('carrot', 5);
g.saveNow(true); S.step(5);
out(`saved: P1 ${S.st(0)} P2 ${S.st(1)} funds ${g.state.funds} P1 fish ${P1.rec.inv.fish} P2 carrot ${P2.rec.inv.carrot} day ${g.state.day} hour ${g.state.hour.toFixed(2)}`);
fs.writeFileSync('/tmp/wbstore.json', JSON.stringify([...S.env.store.entries()]));
