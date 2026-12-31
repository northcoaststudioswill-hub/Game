/* Who works at Sunkeep, as it is saved, and what older saves had. Sprouts: three to a building at most, b.team=[[kind,stage],...], they carry. A buddy: b.worker uid or null, b.hand 0 by itself,
   1 you chose it, 2 you want nobody there (the released game's own names and meaning, so a save may go back and forth). b.was somebody called away. Sums are in home-jobs.js, bodies in play/sprouts-work.js and home-crew.js.
   HANDS: how fast a scaffold goes up with 0, 1, 2, 3 at it    ALONE: what a building makes with nobody there    effort(team,own): what the same team made in the one version where sprouts did it all
   convert(d,makes): a save from before. Whoever worked keeps his place. Every building that had somebody, or was about to get somebody, is given sprouts as well: a gift, nothing leaves the squad or the soil.
   b.fl is the floor: whatever a building made before the change, as an effort, it makes for ever, whoever is at it. A building from this round has a team, even an empty one, so it is left alone,
   also when the save has been through the old game in between. */
import {BUILDS,sp} from '../core/data.js';
export const TEAM=3,HANDS=[0,.8,1.2,1.6],ALONE=.22;
const ZIP=3,LUCKY=5;
export const effort=(T,own)=>{if(!T||!T.length)return ALONE;let f=0;for(const[k]of T)f+=(own||[]).includes(k)?.6:k===ZIP?.65:k===LUCKY?.55:.4;return f};
/* the work a buddy could do in the released game */
const OLD={plot:['PLANTING','WATERING'],kiln:['KINDLING','CHARGE'],quarry:['QUARRY'],sawmill:['PLANTING']};
const work=b=>{const s=b&&sp(b.sp);return s&&s.work||{}},skill=(b,k)=>Math.max(0,...OLD[k].map(s=>work(b)[s]||0));
export function convert(d,makes){const B=(d.builds||[]).filter(b=>OLD[b.k]&&makes[b.k]),old=B.filter(b=>!Array.isArray(b.team)),box=d.box||[],who=u=>box.find(b=>b.uid===u),used=new Set();
 for(const b of old){if(b.worker&&(!who(b.worker)||used.has(b.worker))){b.worker=null;b.hand=0}if(b.worker)used.add(b.worker)}
 /* whom the old game would have sent this very second. What is going up now would have got somebody only later */
 for(const later of[false,true])for(const b of old){if(!!b.con!==later||b.worker||b.hand===2)continue;let best=null,bs=0;for(const x of box){if(used.has(x.uid))continue;const s=skill(x,b.k)+x.lv*.001;if(s>=1&&s>bs){bs=s;best=x}}if(best){b.worker=best.uid;used.add(best.uid)}}
 let i=0;for(const b of old){const w=b.worker&&who(b.worker);b.team=[];if(w){const own=(BUILDS.find(q=>q.k===b.k)||{}).own||[4],f=.7+.35*skill(w,b.k),n=f>1.0501?3:2;for(let j=0;j<n;j++)b.team.push([own[(i+j)%own.length],1]);i++;if(work(w).FORTUNE)b.team[n-1]=[LUCKY,1]}}
 /* the floors: what it made with its buddy, or with its team, whichever is more. Then who sits where */
 const v=d.work&&d.work.v||0;for(const b of d.builds||[]){if(!OLD[b.k]){delete b.team;delete b.worker;delete b.hand;delete b.was;delete b.wt;delete b.fl;continue}const own=(BUILDS.find(q=>q.k===b.k)||{}).own,w=b.worker&&who(b.worker);b.team=tidy(b.team);
  if(v<2||old.includes(b)){b.fl=Math.max(+b.fl||0,b.team.length?effort(b.team,own):0,w?.7+.35*skill(w,b.k):0);if(!b.fl)delete b.fl}else if(!(b.fl>0))delete b.fl;
  /* in the party, or nobody any more: home-jobs.js knows what to do with the first */if(typeof b.worker!=='string'||!w&&!(d.party||[]).some(x=>x.uid===b.worker))b.worker=null;b.hand=[0,1,2].includes(b.hand)?b.hand:0;if(!b.worker&&b.hand===1)b.hand=0;if(typeof b.was!=='string')delete b.was}
 d.work={v:2};return d}
/* never more than three, never a kind that does not exist */
export const tidy=T=>(Array.isArray(T)?T:[]).filter(q=>Array.isArray(q)&&q[0]>=0&&q[0]<6).slice(0,TEAM).map(q=>[q[0]|0,Math.max(0,Math.min(2,q[1]|0))]);
