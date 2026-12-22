import { run } from './bot.mjs';
const N=+process.env.N||16;
for (const [n,o] of [['old',{}],['wide',{wide:true}]]) for (const sk of ['new','ok']) {
  const rs=Array.from({length:N},(_,i)=>run(sk,'swim',i+1,o)).filter(r=>r.done);
  const a=f=>(rs.reduce((x,r)=>x+f(r),0)/rs.length).toFixed(2);
  const fl=[0,1,2,3,4].map(f=>a(r=>r.log.filter(l=>l.f===f).reduce((x,l)=>x+l.t,0)));
  const ms=[0,1,2,3,4].map(f=>a(r=>r.log.filter(l=>l.f===f&&l.win).at(-1)?.t||0));
  console.log(n,sk,'muts',a(r=>Object.keys(r.sim.p.mut).length),'fus',a(r=>Object.keys(r.sim.p.fus).length),'whet',a(r=>r.sim.p.whet),'max',a(r=>r.sim.p.max),'deaths',a(r=>r.tries),'min',a(r=>r.time/60),'floors s',fl.join(' '),'master s',ms.join(' '));
}
