import fs from 'fs'; import { grab } from './ext.mjs';
const SRC=process.env.UNQUIET_SRC||new URL('../../severed/', import.meta.url).pathname;
const { TALK } = await import(SRC+'dialogue.js'); const { PAGES, TAGS } = await import(SRC+'lyrics.js'); const { TAPES, LOST } = await import(SRC+'collect.js');
const G=n=>grab('game.js',n); const out=[]; const P=(...a)=>out.push(a.join(''));
const ctx=new Proxy(function(){}, {get:(t,k)=>k===Symbol.toPrimitive?()=>'…':k==='includes'?()=>false:k==='length'?0:ctx, apply:()=>ctx});
const T=v=>{ if(v==null) return ''; if(typeof v==='string') return v; if(typeof v==='function'){ try{ const r=v(ctx); if(typeof r==='string') return r; if(Array.isArray(r)) return r.filter(x=>typeof x==='string').join(' / '); }catch(e){} return ''; } if(Array.isArray(v)) return v.map(T).filter(Boolean).join(' / '); return String(v); };
const clean=s=>T(s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const SMALL=new Set(['of','the','and','a','in','at','to','on']);
const tc=s=>clean(s).toLowerCase().split(' ').map((w,i)=>i&&SMALL.has(w)?w:w.replace(/(^|[-'’"(])([a-z])/g,(m,a,b)=>a=="'"||a=='’'?m:a+b.toUpperCase())).join(' ');
const VERSION=(/const VERSION = '([^']+)'/.exec(fs.readFileSync(SRC+'game.js','utf8'))||[])[1];
P('# UNQUIET: the lore, as it is in the game\n');
P(`*Generated from the game's own data (${VERSION}). Every line below is text the game actually holds right now: journal entries, lore cards, letters, tapes, dialogue, cutscenes, and what the camp says. Where this file and an older README disagree, this file is the current one.*\n`);
P('Some lines change with what the player has done. Where a line varies, one version is shown.\n');
P('## Contents\n');
const TOC=['The road: districts, Wardens and Cantors','The journal','Lore cards','The Seven Rules','Cutscenes (the reel)','Letters','Signal tapes','Lost things and relics','What the Static paint on walls','Things that happen in a run','The camp: people, projects, gear','Conversations','What people say in passing','The songs'];
TOC.forEach((t,i)=>P(`${i+1}. ${t}`)); P('');
// 1 road
P('## 1. The road: districts, Wardens and Cantors\n');
const D=grab('levels.js','DISTRICTS')||[], RADIO=G('RADIO')||{}, WARD=G('WARDENS')||{}, GUARD=G('GUARD')||{}, LORE=G('LORE')||[];
const SP=grab('levels.js','SPIRE'), GT=grab('levels.js','GATE');
D.forEach((d,i)=>{ if(!d) return; P(`### District ${i}: ${tc(d.name)}\n`); if(d.line) P(`*${clean(d.line)}*\n`);
  const lo=LORE.find(l=>l.id==='lo_d'+i); if(lo) P(clean(lo.t)+'\n');
  if(RADIO[i]) P('**Calder, on the radio:** '+RADIO[i].map(x=>`"${clean(x)}"`).join(' ')+'\n');
  if(WARD[i]) P(`**Warden:** ${tc(WARD[i].n)} (${clean(WARD[i].tt)}). ${clean(WARD[i].line)}\n`);
  if(GUARD[i]) P(`**Cantor:** ${tc(GUARD[i].n)}, ${clean(GUARD[i].tt)} (${clean(GUARD[i].i)}). ${clean(GUARD[i].q)}\n`); });
for(const [k,g] of Object.entries(GUARD)) if(!D[k]) P(`**${tc(g.n)}**, ${clean(g.tt)}${g.i?' ('+clean(g.i)+')':''}. ${clean(g.q)}\n`);
if(GT) P(`### ${tc(GT.name)}\n`); if(SP) P(`### ${tc(SP.name)}\n`);
const TR=G('TROUBLES')||{}; P('### Trouble in a room\n'); for(const [k,v] of Object.entries(TR)) P(`- **${tc(v[0])}**: ${clean(v[1])}`); P('');
// 2 journal
P('## 2. The journal\n'); const J=G('JOURNAL')||[]; const groups=[...new Set(J.map(j=>j.g))];
for(const g of groups){ P(`### ${g}\n`); for(const j of J.filter(x=>x.g===g)) P(`**${clean(j.n)}** (${clean(j.s)}). ${clean(j.t)}\n`); }
// 3 lore cards
P('## 3. Lore cards\n'); for(const l of LORE) P(`**${clean(l.n)}** (${clean(l.s)}). ${clean(l.t)}\n`);
// 4 rules
P('## 4. The Seven Rules\n'); for(const r of G('RULES')||[]) P(`- **${clean(r.n)}**: "${clean(r.h)}" ${clean(r.d)}`); P('');
const IR=G('IRULE')||{}; if(Object.keys(IR).length){ P('\n**Ismay\'s rules, in her fight:**\n'); for(const [k,v] of Object.entries(IR)) P(`- **${tc(v.n)}**. ${clean(v.how)}`); P(''); }
// 5 visions
P('## 5. Cutscenes (the reel)\n'); const V=grab('visions.js','VISIONS')||{}; const VF=G('VISION_FOR')||{}; const WHEN={warden:'after a Warden',cantor:'after a Cantor',gate:'past the gate',death:'at camp after a fall',win:'at camp after a win',camp:'on a return to camp',district:'on reaching a new district'};
for(const [k,v] of Object.entries(V)){ const w=Object.entries(VF).find(([kk,a])=>Array.isArray(a)&&a.includes(k)); P(`### ${tc(v.title)}\n`); if(w) P(`*Plays ${WHEN[w[0]]||w[0]}.*\n`); for(const [,l] of v.lines) P('> '+clean(l)+'  '); P(''); }
// 6 letters
P('## 6. Letters\n'); for(const p of PAGES){ P(`### ${clean(p.n)}\n`); P(`*From ${clean(p.from)}${p.d?', found in district '+p.d:''}.*\n`); for(const l of p.lines) P('> '+clean(l)+'  '); P(''); }
// 7 tapes
P('## 7. Signal tapes\n'); for(const t of TAPES){ P(`### ${clean(t.n)}\n`); P(`*${clean(t.when)}${t.d?', found in district '+t.d:''}.*\n`); for(const [w,l] of t.lines) P(w?`**${clean(w)}:** ${clean(l)}  `:`*${clean(l)}*  `); P(''); }
// 8 lost + relics
P('## 8. Lost things and relics\n'); P('### Lost things\n'); for(const l of LOST) P(`- **${clean(l.n)}** (${clean(l.s)}). ${clean(l.t)}`); P('');
P('### Relics\n'); for(const r of grab('relics.js','RELICS')||[]) P(`- **${clean(r.n)}**${r.song?' ("'+clean(r.song)+'")':''}. ${clean(r.t)} *${clean(r.d)}*`); P('');
// 9 tags
P('## 9. What the Static paint on walls\n'); (TAGS||[]).forEach((a,i)=>{ if(a) P(`- District ${i}: ${a.map(clean).join(' · ')}`); }); P('');
// 10 happenings via showBanner
P('## 10. Things that happen in a run\n'); P('*Banners the game shows when something unusual happens in a room.*\n');
{ const s=fs.readFileSync(SRC+'game.js','utf8'); const seen=new Set(); const re=/showBanner\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*(?:'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`)/g; let m; while((m=re.exec(s))){ const a=m[1].replace(/\\'/g,"'"), b=(m[2]||m[3]||'').replace(/\\'/g,"'").replace(/\$\{[^}]*\}/g,'…'); const key=a+'|'+b; if(seen.has(key)||!a||b.replace(/[^a-zA-Z]/g,'').length<12) continue; seen.add(key); P(`- **${tc(a)}**: ${b}`); } } P('');
// 11 camp
P('## 11. The camp: people, projects, gear\n');
P('### Newcomers\n'); for(const set of G('SETTLERS')||[]) for(const [who,line] of set||[]) P(`- **${clean(who)}**: ${clean(line)}`); P('');
P('### Camp projects\n'); for(const p of G('PROJ')||[]) P(`- **${clean(p.n)}**: ${clean(p.d)}`); P('');
P('### Pell\'s bench\n'); for(const u of G('UPG')||[]) P(`- **${clean(u.n)}** (${clean(u.d)}). Pell: "${clean(u.say)}"`); P('');
P('### Gifts\n'); const BO=G('BOONS')||[]; for(const g of [...new Set(BO.map(b=>b.g))]){ P(`**From ${cap(String(g))}:** `+BO.filter(b=>b.g===g).map(b=>`${clean(b.n)} (${clean(b.d)})`).join('; ')+'\n'); }
P('### Charms\n'); for(const [k,c] of Object.entries(G('CHARMS')||{})) P(`- **${clean(c.n)}**: ${clean(c.d)}${c.how?' *'+clean(c.how)+'.*':''}`); P('');
P('### Weapons\n'); for(const [k,w] of Object.entries(G('WEAPONS')||{})) P(`- **${clean(w.n)}** (${clean(w.s)}). ${clean(w.d)}`); P('');
P('### Layer powers\n'); for(const [k,w] of Object.entries(G('LAYERS')||{})) P(`- **${clean(w.n)}**: ${clean(w.d)}`); P('');
P('### Coats\n'); for(const [k,c] of Object.entries(grab('cast.js','COATS')||{})) P(`- **${clean(c.n)}**: ${clean(c.s)}`); P('');
P('### What walks in Halcyon\n'); P(Object.values(G('ED')||{}).map(e=>clean(e.name)).filter(Boolean).join(', ')+'.\n');
// 12 dialogue
P('## 12. Conversations\n'); const NAMES={calder:'Calder at the fire',pell:'Pell at the bench',sable:'Sable at her post',kesh:'Kesh',vesper:'Vesper'};
for(const [who,list] of Object.entries(TALK)){ P(`### ${NAMES[who]||cap(who.replace(/^meet_/,'Meeting ').replace(/_/g,' '))}\n`);
  for(const t of list){ const ls=(t.lines||[]).map(([sp,tx])=>{ const s=clean(tx); return s?(sp?`**${clean(sp)}:** ${s}`:`*${s}*`):''; }).filter(Boolean); if(!ls.length) continue; P(ls.join('  \n')+'\n'); } }
// 13 passing
P('## 13. What people say in passing\n'); P('### At camp\n'); for(const [k,f] of Object.entries(G('BARKS')||{})){ const s=clean(f); if(s) P(`- **${cap(k)}:** ${s}`); } P('');
P('### Ode\n'); for(const [k,a] of Object.entries(G('ODE_SAYS')||{})){ const s=(Array.isArray(a)?a:[a]).map(clean).filter(Boolean).join(' / '); if(s) P(`- *${k}*: ${s}`); } P('');
P('### Lines from the songs, found on the road\n'); for(const v of G('VERSES')||[]) if(v&&v[2]) P(`- "${clean(v[2])}"${v[3]?' ('+clean(v[3])+')':''}`); P('');
// 14 songs
P('## 14. The songs\n'); for(const [k,sg] of Object.entries(G('SONGS')||{})) P(`- **${clean(sg.title)}**: ${clean(sg.where)}`); P('');
fs.writeFileSync(process.argv[2], out.join('\n').replace(/\n{3,}/g,'\n\n')+'\n'); console.log('wrote', process.argv[2], out.length, 'blocks');
