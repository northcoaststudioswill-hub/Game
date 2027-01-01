/* Taps that work with another finger down. A browser only sends 'click' for a finger that is alone on the glass, so with a thumb resting on the
   stick nothing on the UI would answer. Here every new finger counts by itself: down and up again in about the same place is one click, sent the
   moment it lifts, to whatever it landed on. The browser's own click for the same tap is then dropped, so one tap never counts twice.
   Mouse, keys and scripted clicks are left alone. A finger that scrolls, a tap that stops a rolling page, and the thumb buttons (labels, they
   work by press and hold) are not clicks, and neither is a thumb that rested on a button and leaves.   createTaps(root) -> {recent(ms)} was there a finger just now? */
const SLOP=12,LONG=900;
export function createTaps(root){const down=new Map(),done=[];let last=-1e9,rolled=-1e9;const now=()=>performance.now();
 root.addEventListener('scroll',()=>{rolled=now()},{capture:true,passive:true});
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;last=now();const t=e.target;if(e.isPrimary)down.clear();if(!t||!t.closest||!root.contains(t)||t.closest('textarea'))return;/* a box to write in is the browser's own */
  down.set(e.pointerId,{t,at:last,x:e.clientX,y:e.clientY,stage:t.closest('.stage'),hold:t.closest('label,input'),roll:last-rolled<90})});
 addEventListener('pointermove',e=>{const d=down.get(e.pointerId);if(d&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>SLOP)d.moved=true});
 addEventListener('pointercancel',e=>down.delete(e.pointerId));
 addEventListener('pointerup',e=>{const d=down.get(e.pointerId);if(!d)return;down.delete(e.pointerId);last=now();if(d.moved||d.roll||last-d.at>LONG||Math.hypot(e.clientX-d.x,e.clientY-d.y)>SLOP)return;
  done.push({id:e.pointerId,x:e.clientX,y:e.clientY,t:last,hold:d.hold});if(done.length>8)done.shift();if(d.hold)return;
  /* the words may have changed under a second finger: the talk still hears it */
  const t=d.t.isConnected?d.t:d.stage&&d.stage.isConnected&&!d.stage.classList.contains('off')?d.stage:null;if(t)t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY,detail:1}))});
 addEventListener('click',e=>{if(!e.isTrusted||e.pointerType==='mouse')return;const n=now(),byId=e.pointerType&&e.pointerId>0,i=done.findIndex(q=>n-q.t<1200&&(byId?q.id===e.pointerId:Math.hypot(q.x-e.clientX,q.y-e.clientY)<40));if(i<0)return;const q=done.splice(i,1)[0];if(q.hold&&q.hold.contains(e.target))return;e.stopImmediatePropagation();e.preventDefault()},true);
 return{recent:(ms=900)=>now()-last<ms}}
