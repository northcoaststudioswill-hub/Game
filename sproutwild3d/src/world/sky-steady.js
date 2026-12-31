/* Keeps the picture steady. Every two seconds it counts the frames that came late. Too many: one step cheaper. Twenty good seconds: one step
   back up, never more than one a minute. A flat, even 33 ms is the phone's own Low Power Mode, so that changes nothing.
   No three.js and no clock of its own: feed it frame times. feed(ms, wanted fps, calm) -> true when the step changed. */
export const STEPS=['full','pixels .9','pixels .8','pixels .67','shorter grass','slower shadows','plain picture'];
export const PIX=[1,.9,.8,.67];
const WIN=2000,GOOD=20000,UPGAP=60000;
export function makeSteady(){let n=0,sum=0,late=0,flat=0,bad=0,good=0,want=0,rest=0,clock=0,lastUp=-1e9,gap=UPGAP,skip=false;
 const clear=()=>{n=sum=late=flat=0};
 const resizes=(a,b)=>Math.min(a,b)<3; /* these steps change the size of the picture */
 const S={step:0,log:[],get want(){return want},get good(){return good/1000},
  /* forget what came before: a new place, a new screen, a new setting */
  rest(ms){rest=Math.max(rest,ms);clear();bad=0},
  reset(){S.step=0;want=0;good=bad=0;gap=UPGAP;lastUp=-1e9;clear()},
  feed(ms,fps,calm=true){if(!(ms>0)||ms>400){clear();return false}clock+=ms;if(rest>0){rest-=ms;return false}
   const T=fps===30?1000/30:1000/60;n++;sum+=ms;if(ms>T*1.4)late++;if(Math.abs(ms-33.4)<2.6)flat++;
   if(sum>=WIN){const share=late/n,low=T<20&&flat/n>.9;
    if(skip)skip=false; /* the two seconds after a change do not count */
    else if(low){bad=0}
    else if(share>.22){bad+=share>.6?2:1;good=0;if(want>0)want=0}
    else if(share<.06){good+=sum;bad=0;if(want<0)want=0}
    else bad=Math.max(0,bad-1);
    clear();
    if(bad>=2){bad=0;if(S.step<STEPS.length-1)want=-1}
    else if(good>=GOOD&&S.step>0&&clock-lastUp>=gap)want=1}
   if(!want)return false;const to=S.step-want;if(resizes(S.step,to)&&!calm)return false;
   if(want>0){lastUp=clock}else if(clock-lastUp<30000)gap=Math.min(gap*2,480000); /* it could not hold the better picture: wait longer next time */
   S.step=to;want=0;good=0;skip=true;S.log.push({t:Math.round(clock/100)/10,step:to,what:STEPS[to]});if(S.log.length>40)S.log.shift();return true}};
 return S}
