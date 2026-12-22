import { makeEnv, loadGame } from './dom.mjs';
for (const html of ['/home/user/oddjobs/build/all.html', '/home/user/oddjobs/build/jobs.html']) {
  process.env.OJ_HTML = html;
  const env = makeEnv({ touch: true }); const oj = loadGame(env, html); const w = env.g.window;
  env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(200);
  const out = [];
  for (const [n, x, z] of [['garage', -212, -9], ['cityhall', -112, -12], ['market', -5, -8], ['gas', -108, 20], ['farm', -183, 10], ['flowpros', 212, 12], ['data', -106, -100]]) { oj.tp(x, z); env.frames(90); out.push(n + ' ' + oj.renderer.info.render.calls + '/' + Math.round(oj.renderer.info.render.triangles / 1000) + 'k'); }
  console.log(html.split('/').pop(), out.join('  '));
  const J = w.__oj30jobs; if (J) { let m = 0, mg = 0, hid = 0; J.BOARD30jobs.root.traverse(o => { if (o.isMesh) { m++; if (o._mg28) mg++; if (o._hb28) hid++; } }); console.log('board meshes', m, 'merged', mg, 'hidden for the merged copy', hid, 'M28', JSON.stringify({ merged: J.dbg().M28phone.merged, groups: J.dbg().M28phone.groups, unmerged: J.dbg().M28phone.unmerged })); }
}
