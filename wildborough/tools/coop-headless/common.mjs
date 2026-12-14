import { boot } from './sim.mjs';
export async function start(opts) {
  const S = await boot(opts); const g = S.g;
  S.step(30); S.press(0, 'a'); S.step(20); S.press(1, 'a'); S.step(20); S.press(0, 'a'); S.step(90); S.hookSystems();
  S.P = (i) => g.players[i];
  S.st = (i) => { const p = g.players[i]; return `${S.who(p)} ${p.loc} (${p.pos.x.toFixed(1)},${p.pos.z.toFixed(1)}) mode=${p.mode}${p.dialog ? ' dlg=' + p.dialog.title + '[' + (p.dialog.options || []).map((o) => o.label.replace(/<[^>]+>|\[[a-z]+\]/g, '').slice(0, 18)).join('|') + ']' : ''}${p.menuOpen ? ' MENU' : ''}${p.sitting || p.seat ? ' seated' : ''}`; };
  S.views = () => g.views.views.map((v) => `${v.player ? S.who(v.player) : 'shared'} ${v.w}x${v.h}@${v.x},${v.y}`).join(' + ');
  S.near = (i, id) => { const it = g.interactions.items.get(id); const q = typeof it.pos === 'function' ? it.pos() : it.pos; return q; };
  S.label = (i) => { const n = g.interactions.nearest(g.players[i]); return n ? n.label.replace(/<[^>]+>/g, '') : '-'; };
  S.out = (s) => console.error(s);
  return S;
}
