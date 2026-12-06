/* builds the generated lore bible files (02-06, 08) from the game data: node lanternbay/lore/mklore.js <outdir> */
const vm=require('vm'),fs=require('fs'),path=require('path');
const LB='/home/user/Game/lanternbay',G='/home/user/Game',OUT=process.argv[2];
fs.mkdirSync(OUT,{recursive:true});
const rd=f=>fs.readFileSync(f,'utf8');
const c={console,Math};vm.createContext(c);
for(const f of ['lines','data','endings'])vm.runInContext(rd(LB+'/src/'+f+'.js'),c,{filename:f});
const D=vm.runInContext('({CH,BOSS,STG,END,MBL,MIRROR,WPN,WCLS,MV,CMD,JL,MIS,HBTP,FEM})',c);
const CX={};D.CH.concat(D.BOSS).forEach(x=>CX[x.id]=x);
const STX={};D.STG.forEach(s=>STX[s.id]=s);
/* pull a const literal out of a source file without running the file */
function lit(file,name){const s=rd(file);let i=s.indexOf('const '+name+'=');if(i<0)return null;i=s.indexOf('=',i)+1;
 const o=s[i];const cl=o==='{'?'}':o==='['?']':null;if(!cl)return null;let d=0,q=null,j=i;
 for(;j<s.length;j++){const ch=s[j];if(q){if(ch==='\\'){j++;continue}if(ch===q)q=null;continue}
  if(ch==='"'||ch==="'"||ch==='`'){q=ch;continue}if(ch==='/'&&s[j+1]==='*'){j=s.indexOf('*/',j)+1;continue}
  if(ch===o)d++;else if(ch===cl){d--;if(!d)break}}
 try{return vm.runInContext('('+s.slice(i,j+1)+')',c)}catch(e){return {__raw:s.slice(i,j+1)}}}
const up=s=>String(s);
const L=[];const w=s=>L.push(s);const flush=n=>{fs.writeFileSync(path.join(OUT,n),L.join('\n')+'\n');L.length=0};
const list=(a,pre)=>{if(a&&!Array.isArray(a)&&typeof a==='object'){for(const [k,v] of Object.entries(a)){w((pre||'- ')+k+':');list(v,'  '+(pre||'- '))}return}if(typeof a==='string')a=[a];(a||[]).forEach(x=>w((pre||'- ')+x))};

/* ---------- roster bible ---------- */
w('# Pocket Lantern vs Mistake Bay: the roster bible');
w('');w('Generated from the game\'s own data (`lanternbay/src/data.js`, `lines.js`, `endings.js`). '+D.CH.length+' fighters in 21 opposite pairs, plus the hidden and boss characters. Every line below is exactly what the game uses.');
w('');w('Sides: **PL** = Pocket Lantern (the games), **MB** = Mistake Bay (the show), **GC** = Guttercrown.');
w('Canon notes: Knockout move names, HYDRO JET (Rootdeep) and every Mistake Bay line are canon. Endings are written for this game. See 07-CANON-LEDGER.md.');
w('');w('## The pairs');w('');w('| Pocket Lantern | | Mistake Bay |');w('|---|---|---|');
D.CH.filter(x=>x.side==='PL').forEach(p=>{const m=CX[p.opp];w('| '+p.n+' ('+p.tag+') | vs | '+(m?m.n+' ('+m.tag+')':'-')+' |')});
const one=(x)=>{w('');w('## '+x.n+(x.hidden?' (hidden)':''));w('');
 w('- **id:** `'+x.id+'`  **side:** '+x.side+'  **tag:** '+x.tag);
 if(x.opp)w('- **Opposite:** '+(CX[x.opp]?CX[x.opp].n:x.opp));
 if(x.form)w('- **Form of:** '+CX[x.form].n);
 w('- **Weapon:** '+(D.WPN[x.wpn]?D.WPN[x.wpn][1]+' ('+D.WPN[x.wpn][0]+' class)':x.wpn));
 if(x.home)w('- **Home stage:** '+(STX[x.home]?STX[x.home].n:x.home));
 w('- **Stats:** power '+x.pow+', speed '+x.spd+', health '+x.hp+'  **colour:** '+x.col);
 if(x.sp)w('- **Specials:** '+x.sp.map(s=>s.n).join(' / '));
 if(x.su)w('- **Super:** '+x.su.n+(x.su.alt?' (alt: '+x.su.alt+')':''));
 if(x.look){const lk=Object.entries(x.look).map(([k,v])=>k+'='+(Array.isArray(v)?v.join('+'):v)).join(', ');w('- **Look (model data):** '+lk)}
 if(D.MIRROR[x.id]){w('- **VS screen with their opposite:** "'+D.MIRROR[x.id][0]+'" / "'+D.MIRROR[x.id][1]+'"')}
 if(x.q){w('');w('**Win / quote lines**');list(x.q)}
 if(x.burn){w('');w('**Burns** ({T} is the other fighter)');list(x.burn)}
 if(x.hurt){w('');w('**Hurt lines**');list(x.hurt)}
 const M=D.MBL[x.id];if(M){w('');w('**Show lines, as written (lines.js)**');for(const k of Object.keys(M)){w('');w('*'+k+'*');list(M[k])}}
 if(D.END[x.id]){w('');w('**Arcade ending: '+D.END[x.id][0]+'**');w('');w('> '+D.END[x.id][1])}};
w('');w('# Pocket Lantern side');D.CH.filter(x=>x.side==='PL').forEach(one);
w('');w('# Mistake Bay side');D.CH.filter(x=>x.side==='MB').forEach(one);
w('');w('# Bosses and hidden forms');D.BOSS.forEach(one);
flush('02-ROSTER-BIBLE.md');

/* ---------- endings ---------- */
w('# Arcade endings');w('');w('All '+Object.keys(D.END).length+' are written for this game (not canon). Each leans on who the fighter already is. Any of them can be struck or rewritten.');
for(const [k,v] of Object.entries(D.END)){w('');w('## '+(CX[k]?CX[k].n:k)+': '+v[0]);w('');w(v[1])}
flush('05-ENDINGS.md');

/* ---------- stages ---------- */
w('# Stage atlas');w('');w('Ten-plus from each universe. Generated from `STG` in data.js. Edges: n s w e, wall = fenced, open = you can be knocked out. The ring-out word is what the screen says when you go off.');
for(const side of ['PL','MB']){w('');w('# '+(side==='PL'?'Pocket Lantern places':'Mistake Bay places'));
 D.STG.filter(s=>s.side===side).forEach(s=>{const home=D.CH.concat(D.BOSS).filter(x=>x.home===s.id).map(x=>x.n);
  w('');w('## '+s.n+'  (`'+s.id+'`)');w('');w('*'+s.sub+'*');w('');
  w('- Shape: '+(s.r?'round, radius '+s.r:'rectangle '+s.hx*2+' x '+s.hz*2));
  w('- Edges (n s w e): '+s.edge.map(e=>e?'wall':'open').join(', ')+'.  Ring-out word: **'+s.out+'**');
  if(home.length)w('- Home of: '+home.join(', '))})}
/* the stage files' own comments carry the canon detail of each place */
w('');w('# Set dressing notes from the stage code');w('');w('Comments the stage files carry about where each detail comes from (canon photos, show bible, game sources).');
for(const f of ['stages.js','stages2.js','stages3.js','stages4.js','stages5.js','stages6.js','ringout.js','extras.js']){
 const s=rd(LB+'/src/'+f);const cm=(s.match(/\/\*[\s\S]*?\*\//g)||[]).map(x=>x.replace(/^\/\*\s?|\s?\*\/$/g,'').replace(/\n\s*/g,' ').trim()).filter(x=>x.length>40);
 if(cm.length){w('');w('## '+f);cm.forEach(x=>w('- '+x))}}
flush('03-STAGE-ATLAS.md');

/* ---------- moves ---------- */
w('# Moves, weapons and how a fight works');w('');w('## Weapon classes');w('');w('| class | reach | speed | damage |');w('|---|---|---|---|');
for(const [k,v] of Object.entries(D.WCLS))w('| '+k+' | '+v.rch+' | '+v.spd+' | '+v.dmg+' |');
w('');w('## Weapons');w('');for(const [k,v] of Object.entries(D.WPN)){const who=D.CH.concat(D.BOSS).filter(x=>x.wpn===k).map(x=>x.n);w('- **'+v[1]+'** ('+v[0]+')'+(who.length?': '+who.join(', '):''))}
w('');w('## The shared move list (input, name)');w('');w('Every fighter has these 20 slots; many fighters rename them (see the per-fighter move names in `src/moves.js`).');w('');
D.CMD.forEach(([i,k])=>{const m=D.MV[k];w('- `'+i+'` '+(m?m.nm+' ('+m.t+'/'+m.lv+', '+m.d+' dmg)':k))});
const mv=lit(LB+'/src/moves.js','MN')||lit(LB+'/src/moves.js','MVN');
flush('04-MOVES.md');

/* ---------- side cast and other text tables ---------- */
w('# Side cast, crowds, podcast, Guttercrown and every other text table');w('');
w('## Brick\'s J lines (lines.js `JL`)');for(const [k,v] of Object.entries(D.JL)){w('');w('*'+k+'*');if(Array.isArray(v))list(v);else for(const [a,b] of Object.entries(v)){w('- to '+(CX[a]?CX[a].n:a)+':');list(b,'  - ')}}
w('');w('## The manosphere heckles (`MIS`)');for(const [k,v] of Object.entries(D.MIS)){w('');w('*'+k+'*');list(v)}
w('');w('## HASBARA talking points (`HBTP`, Zeke\'s from THE DEPARTMENT OF EXPLAINING)');list(D.HBTP);
const tabs=[['gc.js','GCL','Guttercrown: Marc the bookie and the pit'],['gc.js','PITC','Guttercrown pit'],['pod.js','POD','The Screwdriver Podcast sheets (transactions; B = Bobby, G = guest)'],['pod.js','PODV','Podcast verdicts'],
 ['gilded.js','GN','Gilded Kael narration'],['finishers.js','NXCHAT','Finisher chat'],['finishers.js','VLN','Finisher lines'],['finishers.js','ROM','Finisher romance lines'],
 ['crowd.js','CROWD','Crowd'],['party.js','PGAMES','Party games'],['modes.js','GNG','Game Night games'],['modes.js','PPLG','Pay-Per-Limb'],['tour.js','TRN','Tournament'],['trials.js','TRNAME','Trials'],
 ['extras.js','HZ_M','Hazard banners'],['extras.js','SHZ','Stage hazards'],['extras.js','RPN','Replay names'],['specials.js','FWD','Specials'],['moves.js','MSET','Per-fighter move names'],['moves.js','MX','Per-fighter move extras']];
for(const [f,n,t] of tabs){const v=lit(LB+'/src/'+f,n);if(!v)continue;w('');w('## '+t+' (`'+f+'` `'+n+'`)');w('');w('```');w(v.__raw?v.__raw:JSON.stringify(v,(k,x)=>typeof x==='function'?'[fn]':x,1));w('```')}
flush('06-SIDE-CAST-AND-TEXT-TABLES.md');

/* ---------- canon ledger ---------- */
const R=rd(LB+'/README.md');const a=R.indexOf('## What is canon and what is new');const b=R.indexOf('\n## ',a+5);
w('# Canon ledger: what is canon and what is ours');w('');w('Copied verbatim from `lanternbay/README.md`. This is the rule book for continuity: anything marked new can be struck; anything canon must never be renamed.');w('');w(R.slice(a,b>0?b:undefined));
w('');w('## Canon rules from the Muse side (muse/MESSAGE-TO-CLAUDE.md)');w('');
const M=rd(G+'/muse/MESSAGE-TO-CLAUDE.md');const m1=M.indexOf('## Canon you must not break');const m2=M.indexOf('\n## ',m1+5);w(M.slice(m1,m2).replace('## Canon you must not break',''));
flush('07-CANON-LEDGER.md');

/* ---------- Knockout roster ---------- */
const K=rd(G+'/src/knockout.js');const ki=K.indexOf('const CH=[');const kj=K.indexOf('];',ki);
const kc=K.slice(ki,kj).split('\n').filter(l=>/id:'|sp:|win:/.test(l));
w('# North Coast Knockout (cartridge 2): its roster as shipped');w('');w('Extracted from `src/knockout.js`. These move names are canon and are never renamed.');w('');
let cur=null;for(const l of kc){const id=(l.match(/id:'([^']+)'/)||[])[1];const n=(l.match(/n:'([^']+)'/)||[])[1];const tg=(l.match(/tag:'([^']+)'/)||[])[1];
 if(id){w('');w('## '+n+(tg?' ('+tg+')':''))}
 const f=(k)=>(l.match(new RegExp(k+":'([^']+)'"))||[])[1];
 for(const k of ['sp','sp2','su','fin'])if(f(k))w('- '+{sp:'Special',sp2:'Second special',su:'Super',fin:'Finisher'}[k]+': '+f(k));
 const wn=l.match(/win:\[([^\]]+)\]/);if(wn)w('- Win lines: '+wn[1])}
flush('08-KNOCKOUT-ROSTER.md');
console.log(fs.readdirSync(OUT))
