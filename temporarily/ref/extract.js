const LE=require('./le.js'),fs=require('fs');
const REG=['zeke','june','brick','gary','cache','glenn','trish','vern','volt','rhett'];const ALL=[...REG,'mort','beef','sav','feed'];
const POOLS=['hi','burn','brag','panic','dirty','exit','aside','heck','huh','conf','dark'];
const BAD=/\b(jew|jews|jewish|hasbara|israel|palestin|gaza|zion|goy|shiksa|nazi|hitler|holocaust|rape|raped|rapist|retard|fag|tranny|nigg|spic\b|spics\b|chink\b|kike|muslim|islam|allah|christ\b|jesus|molest|pedo|underage|minor|suicide|kill myself|rabbi|synagogue|kosher|bar mitzvah|circumcis|foreskin|antisem|genocide|slave|lynch|abortion|school shoot)/i;
const KID=/\b(baby|nugget|saph|saphhy|toddler|kid|kids|child|children|niece|nephew|daughter|son\b)/i, SEX=/\b(sex|fuck(ed|ing)? (her|him|me)|dick|cock|pussy|tits|boner|horny|came\b|cum|orgasm|naked|nude|blow ?job|hand ?job|masturb|jerk(ed|ing)? off|porn|finished\b|touched)/i;
const ALLOW=t=>/had a baby come out of me/.test(t); // childbirth, not sexual
const dropped=[];const ok=t=>{if(typeof t!=='string')return false;if(BAD.test(t)||(KID.test(t)&&SEX.test(t)&&!ALLOW(t))){dropped.push(t);return false}return true};
const okArr=a=>a.every(x=>typeof x==='string'&&!BAD.test(x)&&!(KID.test(x)&&SEX.test(x)&&!ALLOW(x)))||(dropped.push(a.join(' / ')),false);
const D={cast:{},pair:{},to:{}};
for(const id of ALL){const c=LE.CAST[id];const o={name:c.name,tag:c.tag,col:c.col};for(const p of POOLS)if(Array.isArray(c[p]))o[p]=c[p].filter(ok);if(c.bit)o.bit=c.bit;D.cast[id]=o}
for(const k in LE.PAIR){const[a,b]=k.split('>');if(ALL.includes(a)&&ALL.includes(b)){const v=LE.PAIR[k].filter(okArr);if(v.length)D.pair[k]=v}}
for(const k in LE.TO){const[a,b]=k.split('>');if(ALL.includes(a)&&ALL.includes(b)&&LE.TO[k].burn){const v=LE.TO[k].burn.filter(ok);if(v.length)D.to[k]=v}}
const spk=l=>{const m=/^([a-z]+): /.exec(l);return m&&m[1]};
D.feuds=LE.FEUDS.filter(okArr);
D.sesh=LE.SESH.filter(a=>a.every(l=>{const s=spk(l);return !s||ALL.includes(s)})).filter(okArr);
D.facetime=LE.FACETIME.filter(f=>f.on.every(x=>REG.includes(x))&&f.do.every(l=>{const s=spk(l);return !s||ALL.includes(s)})&&okArr(f.do));
D.ideas=LE.IDEAS.filter(okArr);D.patches=LE.PATCHES.filter(okArr);D.news=LE.NEWS;D.jarbuys=LE.JARBUYS;D.high=LE.HIGH.filter(ok);
D.booth={open:LE.BOOTH.open.filter(okArr),riff:LE.BOOTH.riff.filter(okArr),close:(LE.BOOTH.close||[]).filter(x=>Array.isArray(x)&&okArr(x))};
D.mortcamp=LE.CAMPAIGN.mort.filter(okArr);D.sav={alone:LE.SAV.alone,first:LE.SAV.first.filter(ok),again:LE.SAV.again.filter(ok),fried:LE.SAV.fried.filter(ok)};
D.dome=LE.TOPICS.dome.c;D.hum=LE.TOPICS.hum.c;D.lessonBack=LE.LESSON_BACK;D.noLesson=LE.NO_LESSON;D.knarr=LE.KNARR.filter(ok);

// the episode: cold opens, tags, titles, goals, lessons, running gags, time cards, reviews
const OUT=/\b(Will|Erin|Marcus|Derek|Louie|Lil Bottie|King Bibi|Mama|Gas Guy|Pocket Lantern)\b/;
const ROLE=/^(x|y|lead|foil|mark|ra|rb): /, line2=l=>typeof l==='string'&&(l[0]==='*'||ROLE.test(l));
const okScene=a=>okArr(a)&&!a.some(l=>OUT.test(l));
const scn=c=>({set:c.set,do:c.do.filter(line2)});
D.cold=LE.COLD.map(scn).filter(c=>c.do.length>=2&&c.do.some(l=>ROLE.test(l))&&okScene(c.do));
D.tags=LE.TAGS.map(scn).filter(c=>c.do.length>=2&&c.do.some(l=>ROLE.test(l))&&okScene(c.do));
D.sets=Object.fromEntries(Object.entries(LE.SETS).map(([k,v])=>[k,v]));
D.titles=[].concat(...LE.PREMISES.map(p=>p.title||[])).filter(t=>!/\{(?!lead\}|foil\}|mark\})/.test(t)&&ok(t));
D.teasers=LE.TEASERS.filter(t=>!/Lantern|\{world\}/.test(t));
D.inter=LE.INTER; D.goals=LE.GOALS; D.goalAsk=LE.GOAL_ASK; D.goalAns=LE.GOAL_ANS; D.lessonWin=LE.LESSON_WIN.filter(ok); D.lessonLose=LE.LESSON_LOSE.filter(ok);
D.runners=LE.RUNNERS.map(r=>({id:r.id,name:r.name,b:r.b})).filter(r=>r.b.every(okScene));
D.reviews=LE.REVIEWS; D.zdog=LE.ZDOG.filter(ok);
{let w2=null;try{LE.SEGX.brickwife({R:{pick:a=>a[0]},S:{town:{}},fresh:(k,a)=>{w2=a;return a[0]}})}catch(e){}
 const W=LE.WIFE;D.wife={come:W.come.filter(ok),rude:W.rude.filter(ok),lands:W.lands.filter(ok).map(t=>t.replace(/\s*\^+$/,'')),react:Object.fromEntries(Object.entries(W.react).filter(([k,v])=>ok(v))),sorry:W.sorry.filter(ok),scenes:(w2||[]).filter(okScene)};
 D.tess=LE.REPORTER.q.filter(ok);}
{const T=JSON.parse(JSON.stringify(LE.TRIS).replace(/Triston/g,'Perc').replace(/TRISTON/g,'PERC'));D.tris={enter:T.enter.filter(ok),bag:T.bag.filter(ok),story:T.story.filter(ok),gen:T.gen.filter(ok),out:T.out.filter(ok),react:Object.fromEntries(Object.entries(T.react).map(([k,v])=>[k,(Array.isArray(v)?v:[v]).filter(ok)]).filter(([k,v])=>v.length))};}
// more of the show: twists, solo bits, cutaways, the season arcs' own scenes
{const garyDir=l=>l;
 D.twists=LE.TWISTS.map(t=>({k:t.k,t:t.t,do:t.do.filter(l=>l[0]!=='=')})).filter(t=>ok(t.t)&&okScene(t.do));
 D.solo={};for(const id in LE.SOLO){const b=LE.SOLO[id].bits.filter(x=>okScene(x.do)&&ok(x.t));if(b.length)D.solo[id]=b.map(x=>({set:x.set,t:x.t,do:x.do}))}
 D.cuts=LE.CUTS.filter(c=>ok(c.intro)&&!OUT.test(c.intro)&&okScene(c.do));
 D.arcb={};for(const k of LE.ARC_IDS){const a=LE.ARCS[k];if(!a)continue;const beats=a.beats.map(b=>b.map(garyDir)),win=(a.win||[]).map(garyDir);if(beats.every(okScene)&&okScene(win))D.arcb[k]={name:a.name,goal:a.goal,who:a.who,beats,win,lose:(a.lose||[]).map(garyDir)};else dropped.push('ARC '+k)}}
D.jmeans=LE.JMEANS.filter(ok);
/* in the game the west end is THE CREEK; the show's 'Row K' is just the street, so call it the block */
fs.writeFileSync(__dirname+'/data.json',JSON.stringify(D).replace(/THE CREEK BEHIND ROW K/g,'THE CREEK').replace(/\bRow K\b/g,'the block').replace(/\bROW K\b/g,'THE BLOCK').replace(/\bTOWN HALL\b/g,'CITY HALL').replace(/\bTown Hall\b/g,'City Hall').replace(/\btown hall\b/g,'city hall'));fs.writeFileSync(__dirname+'/dropped.txt',dropped.join('\n'));
console.log('bytes',JSON.stringify(D).length,'dropped',dropped.length,'pairs',Object.keys(D.pair).length,'to',Object.keys(D.to).length,'feuds',D.feuds.length,'sesh',D.sesh.length,'ft',D.facetime.length,'ideas',D.ideas.length,'patches',D.patches.length,'boothclose',D.booth.close.length);
for(const id of ALL)console.log(id,POOLS.map(p=>p+':'+(D.cast[id][p]||[]).length).join(' '));
