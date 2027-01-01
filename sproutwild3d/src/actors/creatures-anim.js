/* How the buddies move. One set of channels (lift, lean, squash, head, arms, face...) that clips and moods write to, and a rig per
   body plan that turns channels into bones. Feet are planted with a little IK, so walking never skates. Nothing is allocated per frame. */
import {THREE,clamp,lerp,damp,angDiff} from '../core/kit.js';
const V=()=>new THREE.Vector3(),PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,TAU=PI*2;
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI),out=x=>1-(1-x)*(1-x);
const CH=['up','fwd','side','pitch','yaw','roll','sq','hp','hy','hr','ht','arm','armF','armL','armR','mouth','lid','angry','happy','hurt','ear','tail','wag','tuck','glow','shake','wing','coil','cap','smile','pupil'];
const zero=()=>{const o={};for(const k of CH)o[k]=0;return o};
/* ---- clips: u is 0..1 through the clip, t is seconds, c the creature. Times are in the table. ---- */
export const CLIPS={
 attack:{t:.55,f(P,u,t,c){const a=bump(0,.34,u),h=bump(.24,.8,u);P.fwd=-.10*a+.30*h;P.pitch=-.18*a+.30*h;P.up=.10*bump(.2,.62,u);P.sq=-.10*a+.12*h;P.hp=-.15*a-.05*h;P.ht=.8*h;P.mouth=u>.15&&u<.72?.95:0;P.angry=.8;P.arm=.5*a;P.armF=-.6*a+1.5*h;P.ear=-.7;P.tail=.5;P.wing=h}},
 strong:{t:.95,f(P,u,t,c){const a=sm(0,.12,u)*(1-sm(.38,.47,u)),h=sm(.40,.50,u)*(1-sm(.68,.98,u));P.fwd=-.16*a+.46*h;P.pitch=-.42*a+.42*h;P.up=.05*a+.26*bump(.38,.62,u);P.sq=-.16*a+.2*bump(.4,.6,u)-.24*bump(.58,.8,u);P.hp=-.2*a;P.ht=-.3*a+1.1*h;P.mouth=u>.36&&u<.8?1:.25*a;P.angry=1;P.arm=1.5*a;P.armF=-.5*a+1.9*h;P.ear=-1;P.tail=.9*a;P.glow=.8*a+1.6*h;P.shake=a*.8;P.wing=a+h}},
 windup:{t:.6,hold:1.6,f(P,u,t,c){const a=out(Math.min(1,u*1.6));P.fwd=-.13*a;P.pitch=-.12*a;P.sq=-.15*a;P.hp=.18*a;P.ht=-.4*a;P.angry=1;P.arm=.75*a;P.armF=-.5*a;P.ear=-.8*a;P.tail=.8*a;P.glow=a*(.7+.5*sin(t*18));P.shake=a*.7;P.pupil=-.25*a;P.wing=.4*a}},
 hurt:{t:.45,f(P,u){const a=bump(-.25,1,u);P.fwd=-.16*a;P.pitch=-.28*a;P.up=.07*bump(0,.6,u);P.sq=.10*bump(0,.3,u)-.10*bump(.3,.7,u);P.hp=-.25*a;P.roll=.14*sin(u*22)*(1-u);P.hurt=u<.85?1:0;P.arm=.6*a;P.ear=-1*a;P.mouth=.5*a;P.tail=-.5*a}},
 notice:{t:.85,f(P,u){const j=bump(.0,.34,u),s=sm(0,.1,u)*(1-sm(.8,1,u));P.up=.17*j;P.sq=-.10*bump(0,.1,u)+.17*bump(.06,.4,u)-.08*bump(.34,.5,u);P.hp=-.16*s;P.ear=1.4*s;P.tail=1*s;P.arm=.55*j;P.pupil=-.42*s;P.lid=-.2*s;P.mouth=.42*bump(0,.55,u);P.hr=.16*sm(.45,.7,u)*(1-sm(.85,1,u));P.tuck=.4*j}},
 eat:{t:1.7,f(P,u,t){const d=sm(0,.16,u)*(1-sm(.42,.56,u)),ch=sm(.48,.56,u)*(1-sm(.9,1,u));P.hp=.75*d+.06*sin(t*24)*ch;P.pitch=.22*d;P.ht=.2*d;P.sq=-.06*d+.03*sin(t*24)*ch;P.mouth=d*(.55+.45*sin(t*17))+ch*(.22+.22*sin(t*24));P.happy=ch>.5?1:0;P.armF=1.1*d;P.wag=1.1*ch;P.ear=.3}},
 sleep:{t:2.4,hold:1e9,f(P,u,t){const a=sm(0,.5,Math.min(1,u));P.lid=a;P.up=-.02*a;P.sq=(-.09+.028*sin(t*1.7))*a;P.hp=.34*a+.03*sin(t*1.7);P.hr=.13*a;P.pitch=.05*a;P.ear=-.8*a;P.tail=-.6*a;P.coil=.4*a;P.crouch=a;P.mouth=.10*a*(1+sin(t*1.7))}},
 happy:{t:1.35,f(P,u,t){const k=sm(0,.06,u)*(1-sm(.9,1,u)),h=abs(sin(u*PI*3));P.up=.20*h*k;P.sq=(.10*h-.09*(1-sm(0,.35,h)))*k;P.roll=.16*sin(u*PI*3+PI/2)*k;P.yaw=(sm(.33,.66,u)*TAU)*1;P.happy=u<.93?1:0;P.mouth=.75*k;P.arm=1.5*k;P.ear=.8*k;P.tail=k;P.wag=1.6*k;P.hp=-.18*k;P.glow=.4*k;P.smile=.5;P.wing=k*.8;P.tuck=.3*h*k}},
 faint:{t:1.15,hold:1e9,f(P,u,t,c){const f=sm(.18,.62,u);P.hurt=u<.55?1:0;P.lid=u>=.55?1:0;P.roll=(.12*sin(u*26)*(1-f)+1.38*f-.10*bump(.6,.82,u));P.up=.08*bump(0,.3,u)+.02*f;P.sq=-.08*bump(.55,.8,u);P.arm=.5*f;P.ear=-1*f;P.tail=-1*f;P.hp=-.12*f;P.mouth=.35*bump(0,.6,u);P.tuck=.35*f;P.fall=f}},
 roar:{t:1.4,f(P,u,t,c){const a=sm(0,.16,u)*(1-sm(.24,.3,u)),r=sm(.24,.32,u)*(1-sm(.8,1,u));P.pitch=-.12*a-.20*r;P.sq=-.15*a+.13*r;P.up=.03*r;P.hp=.30*a-.50*r;P.ht=.35*r;P.mouth=.2*a+r*(1+.08*sin(t*40));P.angry=1;P.arm=.4*a+1.25*r;P.armF=-.3*r;P.ear=-1*r;P.tail=1.2*r;P.shake=1.1*r;P.glow=1.5*r;P.wing=r}},
 grow:{t:1.6,hold:2.1,f(P,u,t){const a=sm(0,.35,u),z=sm(.82,1,u);P.sq=-.16*a+.30*z;P.crouch=.35*a*(1-z);P.lid=a>.5?1:0;P.arm=.7*a*(1-z)+1.5*z;P.armF=1.3*a*(1-z);P.hp=.35*a-.65*z;P.ear=-.7*a+1.6*z;P.tail=-.4*a+1.4*z;P.shake=(.15+1.1*u*u)*a;P.glow=2.2*u;P.cap=-.6*a+1.2*z;P.up=.10*z;P.pitch=.08*a-.14*z;P.wing=z;P.happy=z>.4?1:0}},
 /* small idle habits */
 look:{t:2.2,f(P,u){P.hy=.6*(sm(.05,.2,u)-sm(.4,.6,u)*2+sm(.8,.97,u));P.ear=.6*bump(0,1,u)}},
 tilt:{t:1.5,f(P,u){const a=sm(0,.15,u)*(1-sm(.8,1,u));P.hr=.32*a;P.ear=.7*a;P.pupil=.12*a}},
 stretch:{t:1.9,f(P,u){const a=bump(0,1,u);P.sq=.12*a;P.arm=1.3*a;P.hp=-.35*a;P.lid=a>.4?1:0;P.mouth=.6*a;P.pitch=-.08*a;P.fwd=-.03*a;P.ear=-.5*a}},
 shakeoff:{t:1.0,f(P,u,t){const a=bump(0,1,u);P.roll=.17*sin(t*34)*a;P.hr=.4*sin(t*34+1)*a;P.lid=a>.3?1:0;P.ear=.9*sin(t*34)*a;P.wag=1.4*a;P.sq=-.06*a}},
 sniff:{t:1.9,f(P,u,t){const a=sm(0,.2,u)*(1-sm(.8,1,u));P.hp=.45*a+.05*sin(t*18)*a;P.ht=.25*a;P.pitch=.10*a;P.hy=.35*sin(u*TAU)*a;P.tail=.4*a}},
 scratch:{t:1.6,f(P,u,t){const a=sm(0,.15,u)*(1-sm(.85,1,u));P.hr=.34*a;P.hp=.08*a;P.happy=a>.5?1:0;P.roll=.09*a;P.armR=1.8*a;P.armRf=(.3+.25*sin(t*26))*a;P.scr=a;P.ear=.4*sin(t*26)*a}},
 dig:{t:1.7,f(P,u,t){const a=sm(0,.15,u)*(1-sm(.8,1,u));P.pitch=.30*a;P.hp=.25*a;P.dig=a;P.wag=1.8*a;P.tail=.9*a;P.up=-.02*a}},
 hopspin:{t:1.0,f(P,u){P.up=.15*bump(.1,.7,u);P.sq=-.12*bump(0,.15,u)+.1*bump(.1,.5,u)-.12*bump(.66,.9,u);P.yaw=sm(.1,.72,u)*TAU;P.arm=bump(0,1,u);P.happy=u>.1&&u<.9?1:0}},
 puff:{t:1.3,f(P,u){P.sq=-.16*bump(0,.45,u)+.16*bump(.42,.75,u);P.cap=-.6*bump(0,.45,u)+1.2*bump(.42,.7,u);P.lid=u<.44?.6:0;P.happy=u>.46&&u<.95?1:0;P.glow=1.2*bump(.4,.9,u)}},
 howl:{t:2.3,f(P,u,t){const a=sm(0,.25,u)*(1-sm(.82,1,u));P.hp=-.95*a;P.pitch=-.16*a;P.mouth=sm(.22,.3,u)*(1-sm(.76,.84,u))*(.6+.08*sin(t*9));P.lid=a>.6?1:0;P.ear=-.7*a;P.tail=.5*a;P.smile=-1.2*a}},
 duck:{t:2.6,f(P,u,t){const a=sm(0,.1,u)*(1-sm(.68,.95,u));P.duck=a;P.sq=-.05*a;P.arm=1.1*a;P.lid=u>.1&&u<.4?1:0;P.hy=.5*sin(sm(.45,.72,u)*TAU)*a;P.shake=.3*bump(.1,.45,u)}},
 buzz:{t:1.2,f(P,u,t){const a=sm(0,.12,u)*(1-sm(.85,1,u));P.wing=a;P.up=.08*a;P.glow=a;P.shake=.35*a;P.lid=.2*a}},
 bow:{t:2.0,f(P,u){const a=sm(0,.3,u)*(1-sm(.65,1,u));P.pitch=.30*a;P.hp=.35*a;P.lid=a>.6?1:0;P.armRc=1*a;P.smile=.5*a}},
 raise:{t:2.3,f(P,u,t){const a=sm(0,.25,u)*(1-sm(.8,1,u));P.lift=a;P.glow=1.3*a;P.hy=-.45*a;P.hp=-.12*a;P.up=.05*a}},
 dim:{t:2.2,f(P,u,t){P.lid=u<.12?u*8:u<.45?1:u<.5?.2:u<.56?1:0;P.hp=.16*sm(0,.2,u)*(1-sm(.52,.6,u));P.glow=.8*bump(.55,.9,u);P.up=.0}},
 paw:{t:1.6,f(P,u,t){const a=sm(0,.12,u)*(1-sm(.85,1,u));P.paw=a;P.hp=.16*a-.55*bump(.5,.8,u);P.hr=.25*bump(.5,.85,u);P.ear=.5*a;P.tail=.6*a}},
 thump:{t:1.1,f(P,u,t){const a=bump(0,1,u);P.thump=a;P.ear=1*a;P.hy=.3*a}},
 honk:{t:1.4,f(P,u,t){P.neckS=bump(0,1,u);P.mouth=.7*bump(.35,.75,u);P.hp=-.35*bump(.25,.85,u);P.happy=u>.8&&u<.97?1:0}},
 hum:{t:1.7,f(P,u,t){const a=bump(0,1,u);P.hum=a;P.glow=1.4*a;P.hp=-.2*a;P.lid=.35*a;P.shake=.15*a}},
 bloomout:{t:2.4,f(P,u,t){P.bloom=bump(0,.4,u)-.7*bump(.4,1,u);P.sq=-.08*bump(0,.4,u)+.08*bump(.4,.9,u);P.happy=u>.45&&u<.95?1:0;P.arm=.9*bump(.4,1,u);P.lid=u<.4?.7:0}},
 crownfix:{t:1.9,f(P,u,t){const a=sm(0,.18,u)*(1-sm(.82,1,u));P.crown=a;P.armR=2.0*a;P.armRf=(.2+.12*sin(t*14))*a;P.scr=.6*a;P.hr=-.16*a;P.pupil=.05;P.hy=.25*a;P.happy=u>.7&&u<.95?1:0;P.smile=.4*a}},
 cuddle:{t:2,f(P,u,t){const a=sm(0,.2,u)*(1-sm(.8,1,u));P.happy=a>.5?1:0;P.roll=.13*sin(t*4)*a;P.arm=.4*a;P.armF=1.4*a;P.smile=.4;P.wag=a}},
 /* ---- BOND: how each ability starts. Short, and the body is already moving, so each is one strong shape ---- */
 b_dash:{t:.5,f(P,u){const a=1-sm(.0,.22,u),h=sm(.06,.24,u)*(1-sm(.62,1,u));P.crouch=.55*a+.42*h;P.sq=-.20*a+.02*h;P.fwd=-.12*a+.20*h;P.pitch=-.10*a+.34*h;P.hp=.10*a-.30*h;P.ht=.9*h;P.ear=-1.5*(a+h);P.tail=.9*a-.2*h;P.armF=-1.6*(a+h);P.arm=.4*h;P.angry=.8;P.mouth=.5*h;P.glow=1.2*h}},
 b_smash:{t:.85,f(P,u){const a=sm(0,.18,u)*(1-sm(.34,.44,u)),h=sm(.36,.46,u)*(1-sm(.72,1,u));P.pitch=-.62*a+.46*h;P.up=.10*a+.10*bump(.3,.5,u);P.fwd=-.12*a+.30*h;P.sq=.16*a-.22*bump(.44,.7,u);P.hp=-.35*a+.10*h;P.arm=1.7*a+.3*h;P.armF=.4*a+1.8*h;P.mouth=.9*a+.5*h;P.angry=1;P.ear=-1;P.tail=1*a;P.wing=a;P.glow=1.2*a+.8*h}},
 b_dig:{t:.42,f(P,u,t){const a=sm(0,.35,u);P.up=.16*bump(0,.42,u);P.pitch=.95*a;P.hp=.55*a;P.fwd=.16*a;P.sq=.12*bump(0,.5,u)-.06*a;P.armF=1.8*a;P.dig=1;P.tail=1.4*a;P.ear=-1.2*a;P.lid=a>.5?1:0;P.tuck=.4*a}},
 b_swim:{t:.6,f(P,u){const j=bump(0,.5,u),a=sm(.12,.4,u)*(1-sm(.75,1,u));P.up=.12*j;P.pitch=-.22*j+.80*a;P.hp=.25*a;P.ht=.6*a;P.sq=.14*a-.08*bump(0,.18,u);P.tuck=.8*a;P.armF=-1.4*a+.9*j;P.arm=.3*j;P.tail=.9*j-.5*a;P.ear=-1.1*a;P.happy=1;P.neckS=.4*a}},
 b_glide:{t:.5,f(P,u){const d=bump(0,.42,u),o=sm(.18,.5,u)*(1-sm(.72,1,u));P.up=.10*bump(.05,.6,u);P.sq=-.16*d+.16*o;P.arm=-.9*d+2.0*o;P.armF=.5*d;P.wing=1;P.pitch=.12*d-.20*o;P.hp=.15*d-.25*o;P.lift=1.2*o;P.ear=1.2*d-.8*o;P.tail=.5*o;P.mouth=.45*o;P.happy=o>.4?1:0;P.tuck=.6*o;P.glow=.9*o}},
 b_climb:{t:.55,f(P,u){const a=1-sm(0,.2,u),h=sm(.08,.3,u)*(1-sm(.7,1,u));P.crouch=.7*a;P.sq=-.16*a+.20*h;P.pitch=.10*a-.36*h;P.fwd=.10*h;P.armF=.3*a+1.7*h;P.arm=1.5*h;P.hp=.2*a-.55*h;P.ht=.5*h;P.ear=-.7*h;P.tail=.6*h;P.mouth=.4*h;P.angry=.35*h;P.tuck=.35*h}},
 b_glow:{t:1.0,f(P,u,t){const a=sm(0,.26,u)*(1-sm(.30,.42,u)),h=sm(.34,.48,u)*(1-sm(.78,1,u));P.crouch=.4*a;P.sq=-.18*a+.24*h;P.cap=-.7*a+1.4*h;P.arm=.4*a+1.5*h;P.armF=1.2*a;P.hp=.35*a-.42*h;P.lid=a>.5?1:0;P.happy=h>.3?1:0;P.glow=1.5*a+3*h;P.shake=.35*a;P.up=.10*h;P.ear=-.6*a+1.3*h;P.tail=h;P.lift=h;P.bloom=.6*a-.9*h;P.wing=h}},
 /* stepping out of the light: tucked small, then wide open */
 become:{t:.5,f(P,u){const a=1-sm(.12,.42,u),h=bump(.25,1,u);P.crouch=.5*a;P.tuck=.7*a;P.hp=.45*a-.30*h;P.lid=a>.5?1:0;P.armF=1.2*a;P.arm=1.5*h;P.up=.10*h;P.ear=-1*a+1.1*h;P.tail=-.4*a+h;P.happy=h>.3?1:0;P.wing=h;P.glow=1.6*a+h}},
 /* ---- holds, for others. They last until another clip, play(''), or a step ---- */
 /* round as a stone, only the breath showing */
 curl:{t:.5,hold:1e9,f(P,u,t){const a=sm(0,.7,u);P.crouch=1.0*a;P.sq=-.20*a+.012*sin(t*1.6)*a;P.hp=.95*a;P.ht=-.5*a;P.pitch=.12*a;P.lid=a>.4?1:0;P.arm=-.2*a;P.armF=1.3*a;P.ear=-1.5*a;P.tail=-.45*a;P.tuck=.35*a;P.coil=a;P.duck=.8*a;P.cap=-.6*a;P.bloom=.9*a;P.up=.05*bump(0,.5,u)}},
 /* out of hiding by the eyes only: up, left, right, down */
 peek:{t:2.3,f(P,u){const lo=1-sm(.08,.26,u)*(1-sm(.80,.94,u)),out=sm(0,.05,u)*(1-sm(.94,1,u));P.crouch=(.25+.75*lo)*out;P.duck=lo*out;P.hp=(.55*lo-.10*(1-lo))*out;P.sq=(-.10*lo+.05*(1-lo))*out;P.ear=(-1.2*lo+.7*(1-lo))*out;P.pupil=.18*(1-lo)*out;P.lid=lo>.6?.55*out:0;P.hy=.62*(bump(.24,.52,u)-bump(.50,.80,u));P.hr=.14*(bump(.24,.52,u)-bump(.50,.80,u))}},
 /* one held breath: not a hair moves, eyes as wide as they go */
 hush:{t:.35,hold:1e9,f(P,u){const a=out(u);P.up=.03*bump(0,.9,u);P.sq=.05*a;P.hp=-.12*a;P.ear=1.5*a;P.tail=.9*a;P.pupil=-.34*a;P.mouth=.16*a;P.arm=.28*a;P.armF=.5*a;P.smile=-.2*a}},
 /* down on its hind end, front up, watching something. Only the breath and the tail go on */
 sit:{t:.7,hold:1e9,f(P,u,t){const a=sm(0,.8,u);P.crouch=.62*a;P.pitch=-.20*a;P.up=.03*bump(0,.5,u);P.sq=(-.03+.012*sin(t*1.6))*a;P.hp=-.06*a;P.tail=-.35*a;P.wag=.18*a;P.smile=.3*a;P.arm=-.1*a;P.armF=.5*a}},
 /* its whole weight against your hand */
 lean:{t:.6,hold:1e9,f(P,u,t){const a=sm(0,1,u),w=sin(t*2.3);P.roll=(.17+.025*w)*a;P.side=-.05*a;P.hr=(.34+.05*w)*a;P.hp=-.20*a;P.hy=.10*w*a;P.happy=a>.45?1:0;P.smile=.45*a;P.ear=-.55*a;P.wag=1.1*a;P.tail=.7*a;P.arm=.25*a;P.sq=.02*w*a;P.glow=.35*a}}};
const HOLDS={sleep:1,sit:1,curl:1,hush:1,lean:1,peek:1};
const EXTRA=['armRf','armRc','scr','dig','duck','lift','paw','thump','neckS','crouch','fall','hum','bloom','crown'];for(const k of EXTRA)CH.push(k);
const HAB={CINDERCAP:['puff','tilt','look','cuddle'],EMBERCAP:['puff','stretch','look'],MAGMOSS:['dim','look','stretch'],PEBBLIT:['dig','tilt','shakeoff','sniff'],BOULDERHOUND:['shakeoff','sniff','look'],DRIZZLET:['hopspin','tilt','cuddle'],TIDEBUD:['hopspin','tilt','stretch'],ZIPWIG:['buzz','look','tilt'],VOLTHARE:['thump','sniff','look'],FERNFANG:['sniff','shakeoff','tilt'],BLOOMBOAR:['sniff','shakeoff','look'],CLOVERIMP:['look','hopspin','scratch'],AURICORN:['paw','look','shakeoff'],TIDESTAG:['look','paw','sniff'],FERNHOWL:['howl','sniff','look'],MELONKIN:['duck','look','duck'],PYTHORN:['look','tilt'],LANTERNWISP:['raise','look','tilt'],STONESQUIRE:['dim','look'],CUYAPUP:['scratch','shakeoff','tilt','cuddle'],BESSLING:['honk','tilt','look'],GRASSKIN:['scratch','cuddle','stretch'],CUYAFLARE:['stretch','look','scratch'],BESSIE:['honk','look'],MOSSMAN:['bow','scratch','look'],STORMHARE:['thump','shakeoff','look','sniff'],MOSSCANO:['puff','dim','look'],LILYTIDE:['bloomout','hopspin','tilt'],STATICSTAG:['hum','buzz','look'],CLOVERKING:['crownfix','look','bow'],MELONARCH:['duck','look','bow'],BEACONWISP:['raise','look','cuddle']};
/* ---- the animator ---- */
const _m=new THREE.Matrix4(),_i=new THREE.Matrix4(),_mb=new THREE.Matrix4(),_a=V(),_b=V(),_c=V(),_d=V(),_k=V(),_n=V(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_e=new THREE.Euler(),_w=V(),_ONE=new THREE.Vector3(1,1,1);
export function animator(c,B,def,h){
 const O=def.opt,k=def.k,b=n=>B[def.bi[n]],R=def.bones,P=zero(),Q=zero(),rig=O.rig,rnd=Math.random;for(const e of EXTRA)P[e]=Q[e]=0;
 const base=b('base'),body=b('body'),chest=b('chest'),hip=b('hip'),neck=b('neck'),neck2=b('neck2'),neck3=b('neck3'),head=b('head'),cap=b('cap'),tuft=b('tuft')||b('crest')||b('stem')||b('tip'),moss=b('moss')||b('bed');
 const eL=b('earL')||b('antL'),eR=b('earR')||b('antR'),e2L=b('ear2L')||b('ant2L'),e2R=b('ear2R')||b('ant2R'),aL=b('armL'),aR=b('armR'),fL=b('foreL'),fR=b('foreR'),tails=[1,2,3,4].map(i=>b('tail'+i)).filter(Boolean),segs=[];for(let i=1;b('seg'+i);i++)segs.push(b('seg'+i));
 const rest=R.map(r=>r.p),legs=(O.legs||[]).map((L,i)=>{const v=p=>new THREE.Vector3(...p).multiplyScalar(k),H=v(L.h),F=v(L.f),K=L.k?v(L.k):null,par=b(L.parent),pw=R[def.bi[L.parent]].w,o={u:b(L.u),l:L.l?b(L.l):null,par,front:/F[LR]$/.test(L.u),left:/L$/.test(L.u),n:L.u,H:H.clone().sub(pw),F,h0:H,off:0,d0:F.clone().sub(H),L0:F.distanceTo(H)};
   o.dn=o.d0.clone().normalize();if(K){o.a=K.distanceTo(H);o.b=F.distanceTo(K);o.un=K.clone().sub(H).normalize();o.ln=F.clone().sub(K).normalize();const t=K.clone().sub(H);t.addScaledVector(o.dn,-t.dot(o.dn));if(t.length()<.004)t.set(0,0,o.front?-1:1).addScaledVector(o.dn,-o.dn.z*(o.front?-1:1));o.bend=t.normalize()}
   if(rig==='quad'||rig==='flipper')o.off=[.5,0,.75,.25][(o.front?0:2)+(o.left?0:1)];else if(rig==='beetle')o.off=((+L.u[3]+(o.left?1:0))%2)*.5;else if(rig==='hopper')o.off=0;else o.off=o.left?0:.5;return o});
 const arcs=[1,2,3].map(i=>b('spark'+i)).filter(Boolean),arcT=[1,2,1.5],hornL=b('hornL'),hornR=b('hornR'),bloom=b('bloom'),crown=b('crown'),cape=b('cape'),jaw=b('jaw'),habits=O.habits||HAB[c.id]||['look','tilt'],own=O.move?O.move({b,k,c,h}):null;
 let t=rnd()*20,phase=rnd(),clip=null,ct=0,speed=0,sp=0,air=0,swim=0,airT=0,swimT=0,run=0,idleT=1.5+rnd()*4,blinkT=1+rnd()*3,bl=0,look=null,ly=0,lp=0,gx=0,gy=0,gT=0,gxT=0,gyT=0,lastYaw=null,turn=0,ear=0,earV=0,tl=0,tlV=0,sw=0,swV=0,capA=0,capV=0,pu=0,dist=0,lamp=0,lampV=0,hold=false,moved=0,darkK=0;
 /* a glad tail goes up and a sleepy one down, but never past straight up and never under level: the ground is there */
 let tailUp=0,tailDn=0,tailW=1;if(tails.length){const w=i=>R[def.bi['tail'+i]].w,a=tails.length>1?w(1):R[Math.max(0,R[def.bi.tail1].parent)].w,z=w(tails.length),el=Math.atan2(z.y-a.y,Math.hypot(z.x-a.x,z.z-a.z));tailUp=clamp(1.2-el,0,.9);tailDn=clamp(el-.2,0,.7);tailW=0;for(let i=0;i<tails.length;i++)tailW+=.5-.12*i}
 const spring=(x,v,T,K,D,dt)=>{v+=((T-x)*K-v*D)*dt;return v};
 const A={P,get clip(){return clip},get t(){return t},setMove(s,o){speed=s||0;airT=o&&o.air?1:0;swimT=o&&o.swim?1:0},lookAt(v){look=v||null},setDark(d){darkK=d},
  play(n){const C=CLIPS[n];if(!C){clip=null;return 0}/* asleep already: asking again must not make it stir and stand up */if(n==='sleep'&&clip==='sleep')return C.t;clip=n;ct=0;return C.t},
  update(dt,face,gr){
   dt=Math.min(dt,.05);t+=dt;sp=damp(sp,speed,speed>sp?9:7,dt);air=damp(air,airT,8,dt);swim=damp(swim,swimT,7,dt);
   const root=c.root,mv=sm(.05,.6,sp),vu=sp/h;run=damp(run,clamp((sp-2.4)/3.2,0,1),6,dt);
   const yw=root.rotation.y;if(lastYaw===null)lastYaw=yw;turn=damp(turn,clamp(angDiff(lastYaw,yw)/Math.max(dt,.004),-6,6),7,dt);lastYaw=yw;
   /* clip */
   for(const q of CH)Q[q]=0;
   if(clip){const C=CLIPS[clip];ct+=dt;const T=C.t;if(speed>.3&&(HOLDS[clip]||C===CLIPS.eat||habits.includes(clip)))clip=null;else if(ct>=(C.hold||T))clip=null;else C.f(Q,Math.min(1,ct/T),ct,c)}
   else if(mv<.1&&!air&&!swim){idleT-=dt;if(idleT<0){idleT=(O.shy?3:3.5)+rnd()*6;const l=habits,w=l[Math.floor(Math.pow(rnd(),1.4)*l.length)];if(darkK<.6||w==='look'||w==='sniff')A.play(w);if(c.onHabit)c.onHabit(w)}}
   const snap=clip==='attack'||clip==='strong'||clip==='hurt'||clip==='notice'||clip&&clip[1]==='_'||clip==='become'?38:20,hush=clip==='hush';
   for(const q of CH){if(q==='yaw'){if(clip==='happy'||clip==='hopspin')P.yaw=Q.yaw;else{if(P.yaw>PI)P.yaw-=TAU;P.yaw=damp(P.yaw,Q.yaw,14,dt)}continue}P[q]=damp(P[q],Q[q],snap,dt)}
   /* ---- locomotion ---- */
   const br=hush?0:sin(t*(O.heavy?1.5:2.3)),bouncy=O.bouncy||.3,st=(O.step||.2)*(.75+.95*run)*(1-.35*swim),duty=lerp(.62,.42,run),T=Math.max(st/(duty*Math.max(vu,.02)),.27);
   if(mv>.001)phase=(phase+dt/T)%1;else phase=0;const ph=phase*TAU;
   let up=P.up,pitch=P.pitch,roll=P.roll,sq=P.sq+br*.012*(1-mv)*(clip==='sleep'?0:1),yaw=P.yaw,fwd=P.fwd,side=P.side,hop=0,hopU=0;
   if(P.shake>.02){side+=sin(t*61)*.012*P.shake;roll+=sin(t*53)*.02*P.shake}
   const mg=mv*(1-air);
   if(rig==='quad'){const g=lerp(1,2,run);up+=mg*(abs(sin(ph))*.018*(1+bouncy)*(1-run)+run*(.045+.05*bouncy)*(sin(ph+.6)*.5+.5));pitch+=mg*run*.14*sin(ph+2.2);roll+=mg*(1-run)*.045*sin(ph);sq+=mg*run*.05*sin(ph+.6)}
   else if(rig==='biped'){up+=mg*(abs(cos(ph))*.030*(1+bouncy))+mg*run*.03;roll+=mg*sin(ph)*(O.heavy?.12:.085)*(1-run*.4);pitch+=mg*(.05+.13*run);yaw+=mg*sin(ph)*.08;sq+=mg*.03*cos(ph*2)}
   else if(rig==='hopper'){hopU=clamp((phase-.34)/.66,0,1);hop=4*hopU*(1-hopU);up+=mg*hop*(.10+.20*run);sq+=mg*(phase<.34?-.13*sin(phase/.34*PI):.09*hop);pitch+=mg*(.22+.55*run+.32*cos(hopU*PI)*(phase>.34?1:0))}
   else if(rig==='pad'){hopU=clamp((phase-.3)/.7,0,1);hop=4*hopU*(1-hopU);const w=mg*(1-swim);up+=w*hop*(.13+.15*run);sq+=w*(phase<.3?-.17*sin(phase/.3*PI):.11*hop);pitch+=w*.16*cos(hopU*PI);up+=swim*.02*sin(t*2.6);roll+=swim*.05*sin(t*1.9)}
   else if(rig==='beetle'){up+=mg*.012*sin(ph*2);yaw+=mg*.05*sin(ph);roll+=mg*.03*sin(ph)}
   else if(rig==='flipper'){up+=mg*(1-swim)*abs(sin(ph))*.035;roll+=mg*(1-swim)*.09*sin(ph);yaw+=mg*(1-swim)*.13*sin(ph);pitch+=mg*(1-swim)*.05*cos(ph*2)}
   else if(rig==='floater'){up+=.045*sin(t*1.8)+.012*sin(t*4.1);pitch+=mg*(.16+.24*run);roll+=.04*sin(t*1.3);side+=.02*sin(t*.9)}
   else if(rig==='serpent'){up+=0;roll+=0}
   up+=air*(.05+.025*sin(t*5));pitch+=air*.16;up+=swim*(rig==='pad'?0:.015*sin(t*2.9));
   /* lean with the hill: long bodies fully, two-legged ones a little */
   const gk=gr?gr.k*(1-air)*(1-swim*.9):0,gz=gk?gr.sz*gk:0,gx2=gk?gr.sx*gk:0,lng=rig==='quad'||rig==='flipper'||rig==='beetle'?1:rig==='pad'?.9:rig==='floater'?0:.14;if(gk&&rig!=='serpent'){pitch-=Math.atan(gz)*lng;roll+=Math.atan(gx2)*lng*.9}
   roll-=clamp(turn*.035*Math.min(1,sp*.3),-.22,.22);
   const cr=P.crouch,duck=P.duck,foot=(legs[0]?legs[0].h0.y:0);
   /* secondary motion: ears, tail, cap follow late */
   const vy=(up-pu)/Math.max(dt,.004);pu=up;earV=spring(ear,earV,P.ear-clamp(vy*.35,-1,1)-run*mg*.5-air*.8,170,15,dt);ear+=earV*dt;tlV=spring(tl,tlV,P.tail-clamp(vy*.3,-.8,.8)+run*mg*.3+air*.2,110,13,dt);tl+=tlV*dt;swV=spring(sw,swV,clamp(-turn*.22,-.9,.9),70,9,dt);sw+=swV*dt;capV=spring(capA,capV,P.cap-clamp(vy*.45,-1.2,1.2),190,12,dt);capA+=capV*dt;
   /* ---- pose ---- */
   for(let i=0;i<B.length;i++){B[i].position.copy(rest[i]);B[i].rotation.set(0,0,0);B[i].scale.set(1,1,1)}
   const fall=P.fall,isLong=rig==='quad'||rig==='flipper';
   base.position.set(side+(rig==='serpent'?0:-fall*foot*.0),Math.max(0,up)+(rig==='floater'?up:0)*0,fwd);base.rotation.order='YXZ';base.rotation.set(0,yaw,0);
   /* faint and lean turn about the feet */
   if(fall>.01){/* a snake cannot fall over: its neck goes down */const lie=rig==='serpent'?.12:1;base.rotation.z=roll*lie;base.position.y+=fall*lie*Math.min(.24,(def.lay||.2))}else body.rotation.z=roll;
   const legL=foot||.1,dn=cr*legL*.62+duck*legL*.7;body.position.y+=Math.min(0,up)*1-dn;body.rotation.x=pitch*(rig==='serpent'?.25:1);
   const S=1+clamp(sq,-.4,.5),X=1/Math.sqrt(S);body.scale.set(X,S,X);
   /* head: clips, look-at, breathing */
   let ty=0,tp=0;if(look&&!fall){head.getWorldPosition(_w);const dx=look.x-_w.x,dz=look.z-_w.z,dy=look.y-_w.y;ty=clamp(angDiff(yw,Math.atan2(dx,dz)),-1.25,1.25);tp=clamp(-Math.atan2(dy,Math.hypot(dx,dz)),-.6,.6);if(abs(angDiff(yw,Math.atan2(dx,dz)))>2.3)ty=0}
   ly=damp(ly,ty,8,dt);lp=damp(lp,tp,8,dt);const hy=P.hy+ly,hp=(P.hp+lp*.8)*(rig==='pad'?.42:1),small=!neck,lim=O.visor?.6:1;
   let nx=0;if(isLong&&neck){nx=1;const nk=neck2?3:2,s=1/(neck3?3.2:nk);neck.rotation.set((hp*.45-P.ht*-.25)*(1)-pitch*.45+br*.012+cr*(O.nod===undefined?.4:O.nod)+run*mg*.18,hy*s,0);if(neck2)neck2.rotation.set(hp*.15-.05*cr,hy*s,0);if(neck3)neck3.rotation.set(hp*.1,hy*s,0);head.rotation.set(hp*.55-pitch*.4-run*mg*.1-cr*.15,hy*(neck2?s:.5),P.hr);neck.position.z+=P.ht*.035;head.position.z+=P.ht*.02;
     if(rig==='quad'&&mg>0){neck.rotation.x+=mg*(1-run)*.045*sin(ph*2)}
     if(rig==='flipper'){const w=t*1.3;neck.rotation.z+=.05*sin(w)+mg*.10*sin(ph);if(neck2)neck2.rotation.z+=.05*sin(w-.8)+P.neckS*.5*sin(t*7);if(neck3)neck3.rotation.z+=.05*sin(w-1.6)-P.neckS*.5*sin(t*7);head.rotation.z+=-.08*sin(w-1.2)-mg*.08*sin(ph);neck.rotation.x+=P.ht*.5+swim*mg*.45;head.rotation.x-=P.ht*.35+swim*mg*.4}}
   else if(rig==='serpent'){const w=t*1.5,s=1-mv*.4,th=P.ht,lo=Math.max(cr,fall*1.25);neck.rotation.set(-.10+.05*sin(w)+th*.75+lo*.95+hp*.2+pitch*.5,hy*.3-mg*.2*sin(ph),.05*sin(w*.7)*s);neck2.rotation.set(.12+.06*sin(w-.7)+th*.55+lo*.35-P.angry*.25*(th<.1?1:0),hy*.3,.07*sin(w*.7-1)*s);neck3.rotation.set(.0+.05*sin(w-1.4)-th*.35-lo*.35+P.angry*.2,hy*.25,.05*sin(w*.7-2)*s);head.rotation.set(hp*.7-.02-.08*sin(w-1.4)-th*.8-lo*1.15-pitch*.3,hy*.3+mg*.2*sin(ph),P.hr+fall*.6)}
   else{const cs=chest?.3:0;if(chest){chest.rotation.y=hy*cs+mg*-.10*sin(ph)*(rig==='biped'?1:0);chest.rotation.x=hp*.2+cr*.12}head.rotation.order='YXZ';head.rotation.set((hp*.7-(rig==='biped'||rig==='hopper'?pitch*.6:pitch*.2))*lim+(small?0:.0),hy*(.72-cs)*lim,P.hr*lim);head.position.z+=P.ht*.05;if(duck)head.position.y-=duck*.13*(O.shy?1:0)}
   if(rig==='quad'){const f=mg*run;hip.rotation.x=.14*f*sin(ph+1)-cr*.0;chest.rotation.x=-.10*f*sin(ph+1);hip.rotation.y=mg*(1-run)*.07*sin(ph);chest.rotation.y=-mg*(1-run)*.05*sin(ph);if(swim)body.rotation.x-=swim*.08}
   /* ears and feelers */
   const ew=(rig==='beetle'||b('antL'))?1:0;if(eL){const q=clamp(ear,-1.6,1.8);if(ew){eL.rotation.set(-q*.25+.06*sin(t*2.7),0,-q*.15+.05*sin(t*2.1));eR.rotation.set(-q*.25+.06*sin(t*2.9),0,q*.15+.05*sin(t*2.3));if(e2L){e2L.rotation.set(-q*.3,0,.08*sin(t*3.1));e2R.rotation.set(-q*.3,0,.08*sin(t*3.4))}}
     else{const fl=max0(sin(t*.9+c.seed)-.96)*18*sin(t*40);const f=q<0?q*.75:q*.18;eL.rotation.set(f*(q<0?1:-.3),0,-(q<0?q*-.42:-q*.10)+fl*.15);eR.rotation.set(f*(q<0?1:-.3),0,(q<0?q*-.42:-q*.10));if(e2L){e2L.rotation.set(f*.8,0,fl*.2);e2R.rotation.set(f*.8,0,0)}}}
   if(tuft)tuft.rotation.set(clamp(-capA*.22,-.6,.6)+.05*sin(t*1.7)+run*mg*-.25,0,.06*sin(t*1.3)-roll*.5+clamp(sw*.3,-.3,.3));
   if(cap){cap.scale.set(1-capA*.05,1+clamp(capA,-1.5,1.5)*.12,1-capA*.05);cap.rotation.set(clamp(-capA*.05,-.2,.2),0,-roll*.3+.012*sin(t*1.9));if(duck)cap.position.y-=duck*.05}
   if(moss)moss.scale.set(1,1+clamp(capA,-1.5,1.5)*.07,1);
   /* grown forms: sparks that jump, humming horns, petals that open, a crown that slips, a trailing cloak */
   for(let i=0;i<arcs.length;i++){arcT[i]-=dt;if(arcT[i]<0)arcT[i]=(P.glow>.5?.10:.55)+rnd()*(P.glow>.5?.12:2.4);const on=arcT[i]<.09&&darkK<.8,s=on?1:.001;arcs[i].scale.set(s*(rnd()<.5?1:-1)*(arcs[i].name.length>4?1:1),s,s);if(on)arcs[i].rotation.y=rnd()*.5-.25}
   if(hornL){const q=max0(P.hum)+.35*max0(P.glow)*(clip==='grow'?0:1),v=sin(t*88)*.035*Math.min(1.4,q),o=.05*sin(t*1.3)-.16*P.ht+.18*P.arm*(clip==='strong'||clip==='attack'?0:1);hornL.rotation.set(-.12*max0(P.angry)+P.ht*.35,-v,-o+v);hornR.rotation.set(-.12*max0(P.angry)+P.ht*.35,v,o-v)}
   if(bloom){const q=clamp(P.bloom+P.crouch*.95+.04*sin(t*1.4)-P.arm*.16-max0(-sq)*.3,-.5,1);bloom.scale.set(1-q*.34,1+q*.38,1-q*.34)}
   if(crown){crown.rotation.set(capA*.04,0,.05*sin(t*1.6)-P.crown*.30-clamp(sw*.2,-.2,.2));crown.position.y+=clamp(capA,0,1.2)*.03}
   if(cape){cape.rotation.set(mg*(.16+.42*run)+air*.75+.03*sin(t*1.8)-pitch*.55-clamp(vy*.10,-.25,.25),0,.03*sin(t*1.3)+sw*.35)}
   /* tail */
   if(tails.length){const n=tails.length,tq=tl>0?Math.min(tl*.75,tailUp):-Math.min(-tl*.75,tailDn)+(tailDn?0:P.crouch*.45),wg=(O.wag?.35:.12)+P.wag*.7,wf=O.wag||P.wag>.2?t*(9+P.wag*5):t*1.7;for(let i=0;i<n;i++){const f=(i+1)/n;tails[i].rotation.set(tq*(.5-.12*i)/tailW*(rig==='flipper'?.35:1)+.04*sin(t*1.9-i),sin(wf-i*.8)*wg*(.55+.3*f)*(1-fall)+sw*.45+mg*.12*sin(ph-i*.9)+swim*mg*.35*sin(ph-i*.9),.0)}}
   if(b('rattle')){const r=b('rattle'),q=clamp(P.angry*1.2+P.shake+(sin(t*.7+c.seed)>.93?1:0),0,1.4);r.rotation.set(-.4-.3*q,sin(t*70)*.22*q,0)}
   /* arms */
   if(aL&&rig!=='pad'&&rig!=='floater'){const heavy=O.arms==='hang'||O.arms==='long',ar=P.arm*(heavy?.9:.8),sg=mg*(.55+.5*run)*(rig==='hopper'?0:1),s1=sin(ph)*sg,gl=air*1.0,idle=.04*sin(t*2.1);
     aL.rotation.order=aR.rotation.order='YXZ';aL.rotation.set(-P.armF*.75+s1,-P.armF*(heavy?.15:.5),ar+gl+idle);aR.rotation.set(-P.armF*.75-s1-P.scr*.6,P.armF*(heavy?.15:.5)+P.armRc*.9,-(ar+gl+idle)-P.armR*.8);
     if(rig==='hopper'){aL.rotation.x+=mg*run*(-.8+hop*1.4);aR.rotation.x+=mg*run*(-.8+hop*1.4)}
     if(P.scr>.01)aR.rotation.x+=P.armRf*1.2;if(P.armRc>.01)aR.rotation.x-=P.armRc*.9;
     if(fL){const e=-(.12+run*mg*.8+max0(P.armF)*.35+P.armL)*1;fL.rotation.x=e;fR.rotation.x=e-P.scr*.9-P.armRc*.8}}
   if(rig==='pad'&&aL){const q=.12*sin(t*2.2)+P.arm*.6+air*.5+mg*hop*.6;aL.rotation.z=q;aR.rotation.z=-q;aL.rotation.y=-P.armF*.5-swim*mg*.5*sin(ph);aR.rotation.y=P.armF*.5+swim*mg*.5*sin(ph);const pd=b('pad');pd.position.y+=max0(up)*0;pd.rotation.x=-(pitch+Math.atan(gz)*lng)*.4-Math.atan(gz)+mg*(1-swim)*.12*cos(hopU*PI);pd.rotation.z=Math.atan(gx2);const w=1-max0(-sq)*-.5;pd.scale.set(w,1,w);body.position.y+=0}
   if(rig==='floater'&&b('hem')){const hem=b('hem'),h2=b('hem2'),lb=b('lamp'),l2=b('lamp2');const tr=O.trail||1;hem.rotation.set(mg*(.22+.2*run)*tr+.05*sin(t*1.8-1),0,.06*sin(t*1.5)+sw*.3);h2.rotation.set(mg*(.3+.3*run)*tr+.09*sin(t*1.8-2),0,.1*sin(t*1.5-1)+sw*.4);aL.rotation.set(-P.armF*.6,-P.armF*.6,P.arm*.8+.1*sin(t*1.8));const a2=b('armR2'),li=P.lift+max0(P.arm)*.5;a2.rotation.set(0,li*.35,-li*.85-.08*sin(t*1.8+1));
     lb.rotation.set(-pitch*.7,0,li*.8+.08*sin(t*1.8+1)-body.rotation.z*.7);lampV=spring(lamp,lampV,clamp(-vy*.6-mg*.25,-1,1),60,3.2,dt);lamp+=lampV*dt;l2.rotation.set(lamp*.5+.06*sin(t*1.6),0,sw*.6+.10*sin(t*1.9))}
   if(b('fishL')){for(let i=0;i<2;i++){const f=b(i?'fishR':'fishL'),a=t*1.1+i*PI,r=(.36+.06*sin(t*.7+i*2));f.position.set(cos(a)*r-side,.52+.08*sin(t*1.9+i*2.4)+up*.4,-sin(a)*r*.95+.02-mg*.08);f.rotation.set(.2*cos(t*1.9+i*2.4),a+PI/2+PI/2+.0,0);f.rotation.y=Math.atan2(-sin(a),-cos(a))+.22*sin(t*13+i)}}
   if(b('gate')&&P.mouth>.1)b('gate').position.y+=.07*P.mouth;
   if(b('flag'))b('flag').rotation.set(0,.35*sin(t*2.6)+sw,0);
   if(b('tongue')){const q=t*.55+c.seed,on=(q%1)<.16&&P.mouth<.2||clip==='notice';const s=on?1:.02;const T0=b('tongue');T0.scale.set(s,s,s);T0.position.z-=on?0:.08;T0.rotation.set(on?.22*sin(t*34):0,0,0)}
   if(rig==='serpent'){const co=clamp((1-mv)*(1-air)*(P.ht>.3?.92:1),0,1);A.coil=damp(A.coil===undefined?1:A.coil,co,5,dt);const cc=A.coil;for(let i=0;i<segs.length;i++){const last=i>=segs.length-2;segs[i].rotation.y=cc*(i?.70+.012*i:.28)*1+(1-cc)*(.52*sin(ph-i*.95)*(i?1:.4))+(i?0:-body.rotation.y);segs[i].rotation.x=i===0?-body.rotation.x:last?cc*-.32*(1+.2*sin(t*2.1)):0}body.position.x-=cc*.10;body.position.z-=cc*.02;
     /* lay every wagon on the ground beneath it */
     if(gr&&!gr.seg)gr.seg=new Float32Array((segs.length+1)*3);if(gr&&gk>.02&&P.fall<.5){const s=gr.seg;let x=body.position.x,z=body.position.z+rest[def.bi.seg1].z,ya=0;_q.copy(body.quaternion);for(let i=0;i<segs.length;i++){s[i*3]=x;s[i*3+1]=z;ya+=segs[i].rotation.y+(i?0:body.rotation.y);const L=i<segs.length-1?-segs[i+1].position.z:.1,lift=segs[i].rotation.x*(i?1:0),pi=Math.atan(clamp((s[i*3+5]-s[i*3+2])*gk/L,-1.2,1.2))+(i>=segs.length-2?lift*(i-segs.length+3):0);_e.set(pi,ya,0,'YXZ');_q2.setFromEuler(_e);_q3.copy(_q2);segs[i].quaternion.copy(_q.invert().multiply(_q2));_q.copy(_q3);x-=sin(ya)*L;z-=cos(ya)*L}s[segs.length*3]=x;s[segs.length*3+1]=z}}
   if(rig==='beetle'&&b('wingL')){const w=Math.max(clamp(P.wing,0,1),air),wl=b('wingL'),wr=b('wingR'),yl=b('flyL'),yr=b('flyR'),bz=sin(t*95);wl.rotation.order=wr.rotation.order='YXZ';wl.rotation.set(w*.55,-w*.75,w*.45);wr.rotation.set(w*.55,w*.75,-w*.45);/* up and out over the shoulders, never through the belly */const s=w<.05?.001:w;yl.scale.set(s,s,s);yr.scale.set(s,s,s);yl.rotation.set(0,w*.25,w*(.5+bz*.55));yr.rotation.set(0,-w*.25,-w*(.5+bz*.55))}
   if(jaw)jaw.rotation.x=P.mouth*(O.jaw||.6);
   /* a body with a gait of its own (opt.move) has the last word on its bones, before the feet are planted */
   if(own){own.t=t;own.dt=dt;own.clip=clip;own.ct=ct;own.sp=sp;own.mg=mg;own.mv=mv;own.run=run;own.air=air;own.swim=swim;own.ph=ph;own.up=up;own.pitch=pitch;own.roll=roll;own.sq=sq;own.yaw=yaw;own.fall=fall;own.ly=ly;own.lp=lp;own.turn=turn;own.dark=darkK;own.gx=gx2;own.gz=gz;own.pose(P)}
   /* ---- legs ---- */
   if(legs.length){base.updateMatrix();body.updateMatrix();for(let i=0;i<legs.length;i++){const L=legs[i];
     if(L.par===body)_mb.copy(body.matrix);else{L.par.updateMatrix();_mb.multiplyMatrices(body.matrix,L.par.matrix)}
     const F=_a.copy(L.F);let lift=0;
     if(mv>.001){let q=(phase+(rig==='quad'&&run>.35?(L.front?.45:0)+(L.left?.10:0):L.off))%1;
       if(rig==='hopper'){q=phase;const z=q<.34?lerp(st*.5,-st*.5,q/.34):lerp(-st*.5,st*.5,out(hopU));F.z+=z*mg;lift=(q<.34?0:up+.02*hop)*mg}
       else if(q<duty)F.z+=lerp(st*.5,-st*.5,q/duty)*mg;else{const s=(q-duty)/(1-duty);F.z+=lerp(-st*.5,st*.5,s*s*(3-2*s))*mg;lift=sin(s*PI)*(st*.26+.02+.05*run)*mg}
       if(rig==='flipper'){F.x+=(L.left?1:-1)*lift*.5}}
     if(up>.0&&rig!=='hopper'&&!mg)lift=Math.max(lift,0);
     const tk=Math.max(P.tuck,air*.8);if(tk>.01){F.lerp(_b.set(L.h0.x+(F.x-L.h0.x)*.8,L.h0.y-L.L0*(1-.38*tk),L.h0.z+(L.front?.05:-.07)*tk+(rig==='biped'?.02:0)),tk*.85)}
     if(swim>.01){const s=ph*1+L.off*TAU+t*(1-mv)*3;F.z+=swim*.05*sin(s);F.y+=swim*(.05+.03*cos(s));if(rig==='flipper'){F.y+=swim*(.10+.09*sin(t*3+(L.front?0:1.5)));F.z-=swim*.08}}
     if(cr>.01){F.x*=1+cr*.28;F.z+=(L.front?.07:rig==='quad'?.05:.06)*cr}
     if(P.dig>.01&&L.front){const s=t*22+(L.left?PI:0);F.z+=P.dig*(.05+.06*cos(s));F.y+=P.dig*max0(sin(s))*.07}
     if(P.paw>.01&&L.front&&L.left){const s=t*7;F.z+=P.paw*(.06+.07*cos(s));F.y+=P.paw*(.02+max0(sin(s))*.09)}
     if(P.thump>.01&&!L.left){F.y+=P.thump*abs(sin(t*19))*.045}
     if(P.pitch<-.25&&L.front&&isLong){const q=-(P.pitch+.25)*1.3;F.y+=q*.6;F.z+=q*.25}
     F.y+=lift+(gk?gz*F.z+gx2*F.x:0);
     if(own&&own.foot)own.foot(F,L,lift); /* a body with a gait of its own may take a foot somewhere else. F is in the space of the base */
     /* to the parent's space */
     _i.copy(_mb).invert();F.applyMatrix4(_i);const D=_b.copy(F).sub(L.H);let l=D.length()||.001;const n=_c.copy(D).divideScalar(l);L.u.position.copy(L.H);
     if(!L.l){L.u.quaternion.setFromUnitVectors(L.dn,n);const s=clamp(l/L.L0,.55,1.5);L.u.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));if(rig==='flipper')L.u.scale.set(1,1,1)}
     else{const mx=(L.a+L.b)*.998,over=l>mx?Math.min(1.35,l/mx):1;l=clamp(l,abs(L.a-L.b)*1.02+.001,mx);_q.setFromUnitVectors(L.dn,n);const bd=_d.copy(L.bend).applyQuaternion(_q),x=(L.a*L.a-L.b*L.b+l*l)/(2*l),y=Math.sqrt(Math.max(0,L.a*L.a-x*x));const K=_k.copy(n).multiplyScalar(x).addScaledVector(bd,y),e=_n.copy(n).multiplyScalar(l).sub(K).normalize();K.normalize();
       L.u.quaternion.setFromUnitVectors(L.un,K);_q2.setFromUnitVectors(L.ln,e);L.l.quaternion.copy(L.u.quaternion).invert().multiply(_q2);if(over>1)L.u.scale.set(1,over,1)}}}
   /* ---- face ---- */
   if(hush){blinkT=.6;bl=0;gT=.5;gxT=gyT=0}blinkT-=dt;if(blinkT<0){blinkT=rnd()<.18?.22:1.8+rnd()*3.8;bl=1}bl=Math.max(0,bl-dt*7.5);const bk=bl>0&&!O.noBlink?sin(bl*PI):0;
   gT-=dt;if(gT<0){gT=.7+rnd()*2.6;gxT=(rnd()-.5)*.34;gyT=(rnd()-.5)*.18}gx=damp(gx,look?clamp(ty*.25,-.25,.25):gxT,22,dt);gy=damp(gy,look?clamp(-tp*.3,-.2,.2):gyT,22,dt);
   face.uFace.value.set(clamp(Math.max(P.lid,bk),0,1),clamp((O.angry||0)*(1-P.happy)*.55+P.angry*.8+(darkK>.5?.3:0),0,1),Q.happy>.5?1:0,Q.hurt>.5?1:0);face.uGaze.value.set(gx,gy,1+P.pupil*.9);
   face.uMouth.value.x=clamp(P.mouth,0,1);face.uMouth.value.y=lerp((O.smile===undefined?.45:O.smile),O.angry||darkK>.5?-.25:.45,darkK)+P.smile-P.angry*.7;face.uGlow.value=1+P.glow+.10*sin(t*7.3)+.06*sin(t*12.1);if(own&&own.face)own.face(P,face);
   return P}};
 return A}
const max0=x=>x>0?x:0;
