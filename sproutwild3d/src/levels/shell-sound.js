/* The shell's own ears: one tune per title screen (played by the valley's band), the room going dull when your head is under the glass, and the rush of the cable.
   createSound(G) -> {play(name,o),music(name|null),muffle(0|1),whoosh(seconds),update(),t} */
import {TUNES} from '../world/audio-tunes.js';import {makeBand} from '../world/audio-band.js';
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],T=(bpm,key,sc,o)=>Object.assign({bpm,key,sc,n:8,pad:.12,arpv:.26,basv:.32,g:.75,leadv:.5,swing:0,drums:null,form:'AaBA'},o);
/* TWO HILLS: up a fifth, down a fifth, like something you could play on two drums. A lazy strum by the sea */
TUNES.ttl_hills=T(112,65,MAJ,{lead:['mar','flu'],arp:['str','. 1 2 . 1 . 2 1'],arpv:.30,bass:'0 . . 1 . . 0 .',pads:'pad',pad:.10,drums:'k . h k . k h w',dv:.24,swing:.18,
 A:'1 . 5 . 1 . 5 . | 6 5 3 - 2 - . . | 2 . 6 . 2 . 6 . | 5 4 2 - 3 - . . | 1 . 5 . 1 . 5 . | 8 7 6 - 5 - 3 - | 4 . 4 3 2 . 5 . | 1 - . 5 1 - . . ',ca:'1 1 2 5 1 6 5 1',
 B:'6 - 6 8 - 6 5 - | 3 - 5 - - . . . | 6 - 6 8 - 9 8 - | 9 - 5 - - . . . | 6 - 6 8 - 6 5 - | 3 - 1 - 3 - 5 - | 4 . 6 . 5 . 2 . | 1 - . 5 1 - . . ',cb:'4 1 4 5 4 6 5 1'});
/* untitled_1: nobody else is up */
TUNES.ttl_untitled=T(88,57,MIN,{lead:['kal','bel'],arp:['mar','0 . 2 . 1 . 2 3'],arpv:.20,bass:'0 . . . . . 1 .',pads:'cho',pad:.17,drums:'k . . h s . . h',dv:.20,swing:.10,
 A:'5 - - 3 - - 1 - | 2 - 3 - - - . . | 5 - - 3 - - 8 - | 7 - 5 - - - . . | 6 - - 5 - - 3 - | 4 - 3 - 1 - . . | 2 . 2 3 . 2 -7 . | 1 - - - . . . . ',ca:'1 6 3 7 4 6 5 1',
 B:'8 - - 7 - - 5 - | 6 - 5 - 3 - . . | 8 - - 7 - - 10 - | 9 - - - 7 - . . | 8 - - 7 - - 5 - | 6 - 5 - 3 - 1 - | 2 . 3 . 5 . 2 . | 1 - - - . . . . ',cb:'6 4 3 7 6 4 5 1'});
export function createSound(G){let g=null,lp=null,band=null,cur=null,old=[],want=null,mf=0,ctx=null,wn=null;
 const on=()=>{const c=G.audio&&G.audio.ctx;if(!c||c.state!=='running')return false;if(ctx!==c){ctx=c;g=c.createGain();lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=mf?420:19000;lp.Q.value=.6;g.gain.value=.46*Math.pow(((G.save&&G.save.d&&G.save.d.set.music)??7)/10*1.25,1.6);g.connect(lp);lp.connect(c.destination);band=makeBand(c,g)}return true};
 const X={play(n,o){try{G.audio.play(n,o)}catch(e){}},get t(){return ctx?ctx.currentTime:0},
  music(n){want=n},muffle(k){mf=k;if(on())lp.frequency.setTargetAtTime(k?420:19000,ctx.currentTime,k?.05:.16)},
  /* a rush of air that climbs, and stops as if you had shut a door */
  whoosh(s=1){if(!on())return;try{const n=ctx.currentTime;if(!wn){wn=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=wn.getChannelData(0);let a=0;for(let i=0;i<d.length;i++){a=.92*a+.08*(Math.random()*2-1);d[i]=a*3.2}}const b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),a=ctx.createGain(),o=ctx.createOscillator(),oa=ctx.createGain();b.buffer=wn;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(240,n);f.frequency.exponentialRampToValueAtTime(2600,n+s*.8);f.frequency.exponentialRampToValueAtTime(500,n+s);a.gain.setValueAtTime(0,n);a.gain.linearRampToValueAtTime(.42,n+s*.35);a.gain.linearRampToValueAtTime(.5,n+s*.82);a.gain.linearRampToValueAtTime(0,n+s);
    o.type='triangle';o.frequency.setValueAtTime(110,n);o.frequency.exponentialRampToValueAtTime(700,n+s*.85);oa.gain.setValueAtTime(0,n);oa.gain.linearRampToValueAtTime(.07,n+s*.5);oa.gain.linearRampToValueAtTime(0,n+s*.95);b.connect(f);f.connect(a);a.connect(ctx.destination);o.connect(oa);oa.connect(ctx.destination);b.start(n);b.stop(n+s+.02);o.start(n);o.stop(n+s);b.onended=()=>{a.disconnect();oa.disconnect()}}catch(e){}},
  update(){if(!on())return;try{const n=ctx.currentTime;if((cur&&cur.name)!==(want||undefined)){if(cur){cur.fade(0,.35);cur.end=n+1.2;old.push(cur);cur=null}if(want&&TUNES[want]){cur=band.player(want,n+.06);cur.fade(1,.12)}}if(cur)cur.run(n+.3);for(let i=old.length-1;i>=0;i--)if(n>old[i].end){old[i].kill();old.splice(i,1)}}catch(e){}}};
 /* nobody runs update() any more once he is out: silence now, k: for good */
 X.hush=k=>{want=null;try{const n=ctx?ctx.currentTime:0;if(cur){cur.fade(0,.12);old.push(cur);cur=null}const L=old;old=[];if(L.length)setTimeout(()=>{for(const q of L)try{q.kill()}catch(e){}},260);mf=0;if(ctx&&lp)lp.frequency.setTargetAtTime(19000,n,.05);if(k&&ctx){const a=g,b=lp;setTimeout(()=>{try{a.disconnect();b.disconnect()}catch(e){}},400);ctx=null;g=lp=band=null}}catch(e){}};
 return X}
