import { start } from './common.mjs'; import fs from 'fs';
const S = await start({ store: JSON.parse(fs.readFileSync('/tmp/wbstore.json', 'utf8')) }); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1);
S.step(30);
out(`continued: P1 ${S.st(0)} P2 ${P2 ? S.st(1) : 'missing'} funds ${g.state.funds} P1 fish ${P1.rec.inv.fish} P2 carrot ${P2 && P2.rec.inv.carrot} day ${g.state.day} hour ${g.state.hour.toFixed(2)} views ${S.views()}`);
S.step(120); S.press(1, 'x'); S.step(5);
const d = S.dump(0); out(d.split('\n').slice(-8).join('\n'));
out('errors ' + JSON.stringify(g.playtest.errors.concat(S.errors).slice(0, 3)));
