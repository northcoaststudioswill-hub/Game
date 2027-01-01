/* PLANNING PERMISSION, the town: a mat of 56 x 56 m, four quarters round one office. x right, z towards you. The same town every time: he drew it once.
   Every quarter has one roof and three ORIGINALS. All other houses are copies of one of them and hang on it by a pen line (grp).
   kinds of original: plain | tower (falls over) | van (drives off) | castle (throws you). Nothing here knows three.js. */
export const HALF=26.8,OFFICE=3.1,ROAD=2.55,ROOFS=['red','blue','yellow','green'];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* q: 0 red front left, 1 blue back left, 2 yellow back right, 3 green front right. cells i,k 0..5, 0 next to the middle */
const SIGN=[[-1,1],[-1,-1],[1,-1],[1,1]],ORIG=[[['plain',1,2],['plain',4,1],['plain',3,4]],[['tower',2,1],['plain',1,4],['plain',4,3]],[['van',-1,3],['plain',1,1],['plain',4,4]],[['castle',3,2],['plain',1,4],['plain',4,5]]];
export const cell=(q,i,k)=>[SIGN[q][0]*(5.3+i*3.72),SIGN[q][1]*(5.3+k*3.72)];
/* the van's way round its block */
const A0=3.0,A1=25.8,SIDE=A1-A0;export const LOOP=SIDE*4;
export function lane(u){u=((u%LOOP)+LOOP)%LOOP;const s=Math.floor(u/SIDE),k=u-s*SIDE;return s===0?[A0+k,-A0,1,0]:s===1?[A1,-A0-k,0,-1]:s===2?[A1-k,-A1,-1,0]:[A0,-A1+k,0,1]}
export function makeTown(){const R=rng(41),H=[],trees=[];let grp=0;
 for(let q=0;q<4;q++){const own=ORIG[q].map(([type,i,k])=>{const[x,z]=type==='van'?lane(SIDE*.4):cell(q,i,k),big=type==='castle'?4.4:type==='tower'?2.6:type==='van'?2.2:2.9;const h={id:H.length,q,grp:grp++,type,x,z,w:big,d:type==='van'?3.0:big,h:type==='tower'?9:type==='castle'?2.6:type==='van'?1.9:3.7,rot:0,up:true,at:0,i,k};H.push(h);return h});
  for(let i=0;i<6;i++)for(let k=0;k<6;k++){if(own.some(o=>o.i===i&&o.k===k))continue;const[x,z]=cell(q,i,k);
   if(q===3&&Math.max(Math.abs(i-3),Math.abs(k-2))<=1&&(i===3||k===2)&&(i<3||k<2)){/* room for the castle */if(R()<.5){trees.push([x-.9*SIGN[q][0]*(i<3?1:0),z-.9*SIGN[q][1]*(k<2?1:0),.8+R()*.4]);continue}}
   if((i===0&&k===0)||(i+k*2+q)%7===3){for(let n=0;n<2;n++)trees.push([x+(R()-.5)*2,z+(R()-.5)*2,.75+R()*.6]);continue}
   let g=own[0],bd=9e9;for(const o of own){const d=Math.hypot(o.x-x,o.z-z)-(o.type==='plain'?0:2.5);if(d<bd){bd=d;g=o}}
   if(q===2&&g!==own[0]&&(i+k*3)%4===1)g=own[0];
   const s=2.0+R()*.6;H.push({id:H.length,q,grp:g.grp,type:'copy',x:x+(R()-.5)*.7,z:z+(R()-.5)*.7,w:s,d:s*(.85+R()*.3),h:1.7+R()*1.5,rot:(R()-.5)*.22,up:true,at:0})}}
 /* somebody has the light on */
 H.push({id:H.length,q:4,grp:-1,type:'mama',x:16.5,z:0,w:2.4,d:2.4,h:2.6,rot:0,up:true,at:0});
 for(const s of[-1,1])for(let i=0;i<6;i++){const a=8+i*3.4;if(R()<.75)trees.push([s*a,26*(R()<.5?1:-1),.7+R()*.5])}
 /* the five show homes under the first belly. They belong to nobody and count for nothing */
 for(const[a,b,c]of[[-1.5,14.2,0],[1.4,13.6,2],[-.3,16.6,3],[2.1,16.3,1],[-2.3,17.4,2]])H.push({id:H.length,q:4,grp:-1,type:'copy',roof:c,x:a,z:b,w:1.7,d:1.6,h:1.7,rot:a*.1,up:true,at:0});
 const groups=[];for(const h of H)if(h.grp>=0)(groups[h.grp]=groups[h.grp]||{o:null,m:[],q:h.q}).m.push(h);for(const g of groups){g.o=g.m.find(h=>h.type!=='copy');g.m.sort((a,b)=>Math.hypot(a.x-g.o.x,a.z-g.o.z)-Math.hypot(b.x-g.o.x,b.z-g.o.z))}
 return{H,trees,groups,mama:H.find(h=>h.type==='mama')}}
