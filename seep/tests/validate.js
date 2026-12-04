/* THE SEEP: loads the built game and reports script errors. Prints ALL OK. Run: cd seep && python3 build.py && node tests/validate.js */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const out=[];for(const k in TALK){const sc=typeof TALK[k]==='function'?null:TALK[k];if(!sc){out.push(k+': fn');continue}const L=new Set(sc.filter(e=>e&&e.l).map(e=>e.l));
 const chk=g=>{if(g&&g!=='x'&&!L.has(g))out.push(k+': missing label '+g)};for(const e of sc){if(!e){out.push(k+": HOLE");continue}if(Array.isArray(e)){if(e[0]&&e[0]!=='hero'&&e[0]!=='other'&&!NAMES[e[0]]&&!HEROES[e[0]])out.push(k+': no name '+e[0]);continue}chk(e.go);if(e.q)for(const o of e.q){if(!o){out.push(k+": QHOLE");continue}chk(o.go);if(o.go==='x'&&!L.has('x'))out.push(k+': x label missing')}}}
 for(const k in FIGHTS)for(const f of FIGHTS[k].foes)if(!FOES[f[0]])out.push('fight '+k+' no foe '+f[0]);
 for(const k in FOES){for(const m of FOES[k].moves||[])if(!M[m])out.push('foe '+k+' no move '+m);if(!CREATURE[FOES[k].model||k]&&!PEOPLE[FOES[k].model||k]&&!DOGS[FOES[k].model||k])out.push('foe '+k+' no model')}
 for(const k in HEROES)for(const m of HEROES[k].moves)if(!M[m])out.push('hero '+k+' no move '+m);
 for(const a in AREAS)for(const n of (AREAS[a].npcs||[]))if(n.talk&&!TALK[n.talk])out.push('area '+a+' npc talk missing '+n.talk);
 return out.join('\n')||'ALL OK'}));await b.close()})();
