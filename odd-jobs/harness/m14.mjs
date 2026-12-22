import { makeEnv, loadGame } from './dom.mjs';
const env = makeEnv({}); const oj = loadGame(env, '/home/user/oddjobs/index.html');
env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(90);
const W = env.g.window, scene = W.__oj12.cam.parent || null;
// find scene via world
let root = null; const w = W.__oj.world || null;
const r = W.__oj14 ? W.__oj14 : null;
let sc = W.__oj.world; while (sc.parent) sc = sc.parent;
const S = sc; let verts = 0, tris = 0, meshes = 0, outV = 0; const byGeo = {};
S.traverse(o => { if (!o.isMesh || !o.visible) return; let vis = true; for (let a = o; a; a = a.parent) if (!a.visible) vis = false; if (!vis) return; const g = o.geometry; const n = g.attributes.position.count * (o.isInstancedMesh ? o.count : 1); const t = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); verts += n; tris += t; meshes++; if (o.userData.isOutline || o.material.type==='ShaderMaterial' && o.material.side===1) outV += n; const k = g.type; byGeo[k] = (byGeo[k] || 0) + t; });
console.log('meshes', meshes, 'verts', verts, 'tris', Math.round(tris), 'outlineVerts', outV);
console.log(Object.entries(byGeo).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>k+':'+Math.round(v)).join(' '));
if (W.__oj14) console.log('p14', JSON.stringify(W.__oj14.P14));
