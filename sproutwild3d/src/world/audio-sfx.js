/* Every sound effect by name. Each entry gives one or more versions; vol is how loud it sits in the mix. */
import {tone,hiss,render} from './audio-dsp.js';
const S=(vol,opt,...vers)=>({vol,opt,vers}),mel=(ns,gap,d,v,w,o)=>ns.map((f,i)=>tone(i*gap,d,f,f,v,w,o));
const N=(n)=>261.63*Math.pow(2,n/12); /* half steps above middle C */
const arp=(ns,gap,d,v,w='bell')=>ns.map((n,i)=>tone(i*gap,d,N(n),N(n),v,w));
const vowel=(p,f1,f2,d=.09)=>[tone(0,d,p,p*.96,.5,'saw',{flat:.4,a:.01}),tone(0,d,f1,f1*.95,.34,'sin',{flat:.4,a:.01}),tone(0,d,f2,f2,.12,'sin',{flat:.3,a:.01})];
export const SFX={
 step_grass:S(.26,{},[hiss(0,.09,1900,900,1.4,1,{a:.012}),hiss(.03,.05,3600,2600,1,.4,{a:.01})],[hiss(0,.08,2300,1100,1.4,1,{a:.014})],[hiss(0,.1,1600,800,1.5,1,{a:.012}),hiss(.02,.05,4200,3000,1,.35,{a:.01})]),
 step_stone:S(.24,{},[hiss(0,.05,1500,700,.9,1),tone(0,.05,210,130,.7)],[hiss(0,.05,1800,800,.9,1),tone(0,.05,240,150,.6)],[hiss(0,.04,1300,700,.9,1),tone(0,.05,190,120,.7)]),
 step_wood:S(.26,{},[tone(0,.08,190,120,1,'tri'),hiss(0,.03,900,500,1,.5)],[tone(0,.08,220,140,1,'tri'),hiss(0,.03,1000,600,1,.5)]),
 step_sand:S(.24,{},[hiss(0,.12,1200,700,1.6,1,{a:.025})],[hiss(0,.11,1400,800,1.6,1,{a:.025})]),
 step_snow:S(.28,{},[hiss(0,.12,2600,1200,.9,1,{a:.02}),hiss(.05,.06,900,500,.8,.7)],[hiss(0,.11,2900,1300,.9,1,{a:.02}),hiss(.04,.06,1000,500,.8,.7)]),
 step_water:S(.3,{},[hiss(0,.16,900,2100,.9,.9,{a:.02}),tone(.03,.1,420,900,.4),tone(.08,.07,700,1300,.25)],[hiss(0,.16,1100,2500,.9,.9,{a:.02}),tone(.02,.1,480,1050,.4)]),
 jump:S(.34,{},[tone(0,.16,300,620,.7,'sin',{cv:.6}),hiss(0,.12,900,2200,1.2,.35,{a:.02})]),
 land:S(.4,{},[tone(0,.13,150,60,1),hiss(0,.11,900,350,1.4,.7)]),
 dodge:S(.4,{},[hiss(0,.24,700,2600,.8,1,{a:.05,flat:.2}),tone(0,.14,260,520,.2)]),
 throw:S(.42,{},[hiss(0,.17,1000,3200,.6,.9,{a:.03}),tone(0,.13,420,880,.5,'tri')],[hiss(0,.17,1100,3500,.6,.9,{a:.03}),tone(0,.13,470,960,.5,'tri')]),
 hit_light:S(.5,{echo:.28,et:.07},[...arp([12,19,24],.035,.4,.6),hiss(0,.05,4000,6000,1.2,.35)],[...arp([14,19,26],.035,.4,.6),hiss(0,.05,4000,6000,1.2,.35)]),
 sprout_happy:S(.36,{},[tone(0,.1,900,1350,.7,'tri'),tone(.1,.14,1200,1800,.7,'tri')],[tone(0,.08,1000,1500,.7,'tri'),tone(.09,.08,1300,1500,.6,'tri'),tone(.18,.12,1500,2050,.6,'tri')],[tone(0,.18,1100,1700,.7,'tri',{vib:.05,vr:22})]),
 pluck:S(.5,{},[tone(0,.12,170,560,1,'sin',{cv:2}),hiss(.07,.05,1500,800,1,.5),tone(.12,.18,1050,1500,.6,'tri')],[tone(0,.12,190,620,1,'sin',{cv:2}),hiss(.07,.05,1600,800,1,.5),tone(.12,.18,1180,1680,.6,'tri')]),
 whistle:S(.4,{echo:.22,et:.13},[tone(0,.2,1500,2300,.9,'sin',{flat:.5,a:.02}),tone(.21,.34,2300,1750,.9,'sin',{flat:.5,a:.02,vib:.012,vr:9}),hiss(0,.5,3000,3000,.7,.07,{flat:.6})]),
 notice:S(.42,{},[tone(0,.09,520,560,.7,'tri'),tone(.1,.2,780,840,.8,'tri')]),
 spotted:S(.5,{},[tone(0,.1,700,720,.7,'sqr'),tone(.1,.3,1050,1040,.7,'sqr',{flat:.3}),tone(.1,.3,1320,1310,.4,'tri',{flat:.3})]),
 calm:S(.55,{echo:.35,et:.16},[...arp([7,11,14,19,23],.09,.9,.5),tone(0,1.1,N(-5),N(-5),.35,'sin',{a:.15,flat:.4})]),
 join:S(.62,{echo:.25,et:.15},[...arp([0,4,7,12],.1,.35,.5,'tri'),...arp([12,16,19,24],.42,.02,0),...[12,16,19].map(n=>tone(.42,1.1,N(n),N(n),.45,'bell',{flat:.1})),tone(.42,.9,N(0),N(0),.4,'org',{flat:.3})]),
 attack_ember:S(.55,{drive:1.4},[hiss(0,.42,500,2200,1.2,1,{a:.06,flat:.2}),hiss(.05,.4,250,120,1.4,.8,{a:.05}),tone(0,.3,180,90,.4,'saw')]),
 attack_peb:S(.62,{drive:1.5},[tone(0,.3,140,48,1),hiss(0,.16,900,250,1.4,.9),hiss(.1,.12,1400,500,1,.4),hiss(.19,.1,1100,400,1,.3)]),
 attack_dew:S(.5,{},[hiss(0,.32,600,2600,.9,.9,{a:.05}),tone(.03,.16,360,1050,.55),tone(.13,.13,520,1400,.4),tone(.22,.12,700,1700,.3)]),
 attack_zip:S(.46,{drive:1.6},[tone(0,.2,1900,240,.8,'saw',{fm:.35,fr:.13}),hiss(0,.16,5200,2800,1,.6),tone(.1,.12,2400,500,.5,'sqr',{fm:.3,fr:.21})]),
 attack_leaf:S(.48,{},[hiss(0,.13,3000,6000,.6,.9,{a:.02}),hiss(.1,.13,2600,5600,.6,.9,{a:.02}),hiss(.2,.15,2300,6000,.6,.8,{a:.02}),tone(0,.2,500,780,.15,'tri')]),
 attack_lucky:S(.48,{echo:.25,et:.08},[...arp([24,28,31,36,33],.045,.3,.5),hiss(0,.2,5000,7000,1,.15)]),
 strong:S(.72,{drive:1.6},[tone(0,.5,110,36,1),hiss(0,.24,1500,260,1.6,1),tone(0,.16,420,110,.6,'saw'),hiss(.05,.45,300,120,1.6,.5)]),
 hurt:S(.55,{drive:1.3},[tone(0,.18,420,170,.8,'saw'),hiss(0,.09,1100,500,1.4,.8),tone(0,.12,120,70,.7)]),
 faint:S(.55,{echo:.2,et:.18},[...[7,4,0,-5].map((n,i)=>tone(i*.17,.4,N(n),N(n)*.97,.6,'tri',{vib:.012,vr:6}))]),
 shield_break:S(.75,{echo:.2,et:.09},[hiss(0,.3,3600,5200,1.2,.9),tone(0,.3,160,50,.9),...[31,36,26,40,34].map((n,i)=>tone(.02+i*.04,.7,N(n),N(n)*.98,.32,'bell'))]),
 guardian_roar:S(.8,{drive:2,echo:.28,et:.2},[tone(0,1.3,86,62,1,'saw',{a:.1,flat:.4,vib:.05,vr:17}),tone(0,1.3,131,92,.6,'saw',{a:.12,flat:.4,vib:.06,vr:23}),hiss(0,1.2,420,240,1.2,.9,{a:.15,flat:.4}),tone(.05,1.2,43,38,.7,'sin',{a:.1,flat:.4})]),
 chop:S(.6,{},[hiss(0,.05,1700,700,1.2,1),tone(0,.13,230,120,.9,'tri'),tone(.01,.09,480,330,.35,'tri')],[hiss(0,.05,1900,700,1.2,1),tone(0,.13,255,130,.9,'tri'),tone(.01,.09,520,350,.35,'tri')]),
 mine:S(.52,{echo:.18,et:.06},[tone(0,.26,1480,1450,.5,'bell'),hiss(0,.05,2600,1200,1.2,1),tone(0,.09,260,130,.6)],[tone(0,.26,1640,1610,.5,'bell'),hiss(0,.05,2800,1200,1.2,1),tone(0,.09,280,140,.6)]),
 pick:S(.4,{},[hiss(0,.05,2600,1700,1,.5),tone(.02,.08,700,1050,.7,'tri'),tone(.09,.14,1050,1400,.6,'tri')]),
 build:S(.6,{},[...[0,.16,.32].flatMap((t,i)=>[tone(t,.11,250+i*45,150+i*20,.9,'tri'),hiss(t,.04,1700,800,1.2,.7)]),...[12,16,19].map(n=>tone(.5,.6,N(n),N(n),.3,'bell'))]),
 craft:S(.5,{echo:.2,et:.1},[hiss(0,.2,1300,2900,1,.4,{a:.05}),tone(.1,.12,600,900,.4,'tri'),...arp([16,21,28],.07,.5,.4).map(l=>(l.at+=.22,l))]),
 ui_move:S(.2,{},[tone(0,.055,740,820,.8,'tri')]),ui_ok:S(.3,{},[tone(0,.08,N(12),N(12),.7,'tri'),tone(.07,.18,N(19),N(19),.7,'tri')]),ui_back:S(.28,{},[tone(0,.08,N(14),N(14),.7,'tri'),tone(.07,.15,N(7),N(7),.6,'tri')]),
 ui_open:S(.32,{},[hiss(0,.16,1500,4200,.9,.3,{a:.05}),...arp([7,12,19],.045,.3,.4,'tri')]),ui_no:S(.3,{},[tone(0,.09,220,200,.7,'tri'),tone(.1,.14,185,165,.7,'tri')]),
 lantern:S(.68,{echo:.3,et:.21},[hiss(0,.35,600,3000,1,.35,{a:.12}),...arp([-5,2,7,11,14],.13,1.6,.5),tone(.1,1.7,N(-17),N(-17),.5,'org',{a:.3,flat:.4})]),
 levelup:S(.58,{echo:.22,et:.12},[...arp([7,12,16,19],.08,.3,.5,'tri'),...[12,16,19,24].map(n=>tone(.34,.9,N(n),N(n),.32,'bell',{flat:.1}))]),
 grow:S(.66,{echo:.25,et:.17},[tone(0,1.1,N(-12),N(12),.4,'org',{a:.1,flat:.6}),hiss(0,1.1,500,5200,.8,.35,{a:.5,flat:.7}),...[0,4,7,11,14,19,24].map((n,i)=>tone(i*.13,.4,N(n),N(n),.32,'tri')),...[12,16,19,23,28].map(n=>tone(1.05,1.4,N(n),N(n),.3,'bell',{flat:.1}))]),
 bond:S(.62,{echo:.3,et:.11},[hiss(0,.5,500,4200,.8,.5,{a:.25,flat:.4}),tone(0,.5,180,720,.6,'org',{a:.08,flat:.5}),...[12,19,24].map(n=>tone(.42,.8,N(n),N(n),.36,'bell'))]),
 unbond:S(.5,{},[tone(0,.38,720,200,.6,'org',{a:.03,flat:.3}),hiss(0,.35,3200,700,.9,.4,{a:.05})]),
 glide:S(.34,{},[hiss(0,.7,500,1300,.8,1,{a:.25,flat:.3})]),splash:S(.58,{},[hiss(0,.45,2300,700,1.5,1,{a:.012}),tone(.02,.2,260,90,.6),tone(.16,.12,520,1100,.3),tone(.26,.1,700,1500,.22)]),
 swim:S(.28,{},[hiss(0,.3,700,1500,.9,1,{a:.09}),tone(.1,.12,420,800,.25)],[hiss(0,.3,800,1700,.9,1,{a:.09}),tone(.08,.12,480,900,.25)]),
 bottie_clank:S(.62,{drive:1.6,echo:.2,et:.08},[tone(0,.12,118,110,.7,'sqr',{fm:.5,fr:.37,flat:.6}),hiss(0,.12,3200,2800,.5,.5,{flat:.6}),tone(.16,.45,470,462,.7,'bell'),tone(.16,.3,713,700,.6,'sqr'),hiss(.16,.08,2600,1200,1.3,1),tone(.16,.12,140,70,.8)]),
 bark:S(.55,{drive:1.5},[tone(0,.14,330,560,.9,'saw',{cv:.5,a:.01}),hiss(0,.12,1100,800,1,.6,{a:.01}),tone(.0,.13,700,900,.35,'sin',{a:.01})],[tone(0,.12,360,610,.9,'saw',{cv:.5,a:.01}),hiss(0,.1,1200,800,1,.6,{a:.01}),tone(.2,.13,340,560,.8,'saw',{cv:.5,a:.01}),hiss(.2,.1,1100,800,1,.5,{a:.01})]),
 heal:S(.5,{echo:.3,et:.13},[...arp([7,11,14,18],.07,.7,.45)]),coin:S(.36,{},[tone(0,.07,N(23),N(23),.6,'tri'),tone(.06,.28,N(28),N(28),.6,'bell')]),bomb:S(.75,{drive:1.5,echo:.2,et:.1},[tone(0,.6,170,40,1),hiss(0,.5,2600,500,1.6,.9),...[24,31,36].map(n=>tone(.05,.8,N(n),N(n),.3,'bell'))]),
 warn:S(.36,{},[tone(0,.09,560,560,.7,'tri',{flat:.5}),tone(.13,.12,560,560,.7,'tri',{flat:.5})]),munch:S(.42,{},[hiss(0,.06,1400,800,1,1),hiss(.1,.06,1600,900,1,.9),hiss(.21,.07,1300,700,1,.9)]),snore:S(.3,{},[hiss(0,.7,300,520,.6,1,{a:.3,flat:.4}),tone(0,.7,95,130,.3,'saw',{a:.3,flat:.4})]),
 growl:S(.5,{drive:1.6},[tone(0,.45,120,92,1,'saw',{vib:.09,vr:28,a:.05,flat:.4}),hiss(0,.4,500,320,1,.5,{a:.05,flat:.3})]),flee:S(.4,{},[tone(0,.12,900,1300,.7,'tri'),tone(.1,.22,1200,600,.7,'tri')]),rustle:S(.3,{},[hiss(0,.26,2300,3600,1.2,1,{a:.07}),hiss(.12,.2,3000,1900,1.1,.6,{a:.06})]),
 rock_break:S(.6,{drive:1.3},[tone(0,.2,130,50,.9),...[0,.05,.1,.17,.24].map((t,i)=>hiss(t,.1,1500-i*170,500,1.2,.9-i*.13))]),tree_fall:S(.6,{drive:1.2},[hiss(0,.3,700,1500,.7,.6,{a:.1}),tone(0,.35,260,130,.35,'saw',{fm:.3,fr:.07}),tone(.34,.35,110,45,1),hiss(.33,.4,2600,900,1.5,.9)]),
 dome:S(.9,{drive:1.6,echo:.32,et:.24},[tone(0,2.2,70,32,1,'saw',{a:.05,flat:.2}),hiss(0,2,900,160,1.6,.9,{flat:.15}),...[19,24,28,31,36,40].map((n,i)=>tone(.2+i*.17,1.4,N(n),N(n)*.985,.28,'bell')),tone(0,1.2,150,40,1)]),
 sigil:S(.7,{echo:.3,et:.2},[...arp([0,7,12,16,19,24],.13,.8,.45),...[12,19,24,28].map(n=>tone(.85,1.7,N(n),N(n),.3,'bell',{flat:.1})),tone(.8,1.6,N(-12),N(-12),.5,'org',{a:.1,flat:.4})]),
 /* voices: small vowels, pitched by who is talking */
 talk:S(.32,{peak:.7},vowel(210,730,1150),vowel(210,480,1750),vowel(210,420,900),vowel(210,560,1500),vowel(210,350,2000)),talk_bot:S(.3,{drive:1.6},[tone(0,.08,210,205,.8,'sqr',{fm:.4,fr:.5,flat:.6})],[tone(0,.08,280,260,.8,'sqr',{fm:.3,fr:.3,flat:.6})],[hiss(0,.07,2600,3000,.4,.6,{flat:.6}),tone(0,.07,160,160,.7,'sqr',{flat:.6})]),
 bird1:S(.16,{},[tone(0,.09,2600,3400,.8),tone(.12,.09,2700,3500,.8),tone(.24,.16,3300,2500,.8)],[tone(0,.12,3100,3000,.8,'sin',{vib:.06,vr:34}),tone(.18,.1,2500,3200,.7)]),bird2:S(.14,{},[...[0,.1,.2,.3].map((t,i)=>tone(t,.07,2100+i*160,2500+i*160,.8))],[tone(0,.3,1900,1500,.8,'sin',{flat:.3,vib:.02,vr:12}),tone(.38,.4,1500,1480,.7,'sin',{flat:.3})]),
 gull:S(.14,{},[tone(0,.34,1500,900,.8,'saw',{a:.05,cv:.6}),tone(.42,.28,1450,900,.7,'saw',{a:.04,cv:.6}),tone(.78,.24,1350,880,.5,'saw',{a:.04,cv:.6})]),owl:S(.17,{echo:.2,et:.2},[tone(0,.22,410,390,.8,'sin',{a:.05,flat:.4}),tone(.38,.14,400,390,.6,'sin',{a:.03}),tone(.56,.42,410,375,.9,'sin',{a:.05,flat:.4})])};
export const ALIAS={step:'step_grass',walk:'step_grass',hit:'hit_light',light:'hit_light',happy:'sprout_happy',click:'ui_move',ok:'ui_ok',back:'ui_back',open:'ui_open',close:'ui_back',no:'ui_no',deny:'ui_no',error:'ui_no',roar:'guardian_roar',clank:'bottie_clank',woof:'bark',gain:'pick',harvest:'pick',eat:'munch',explode:'bomb',break:'rock_break',evolve:'grow',win:'sigil',victory:'sigil',confirm:'ui_ok',cancel:'ui_back',select:'ui_move',alert:'spotted',pickup:'pick',water:'splash',whoosh:'dodge',punch:'chop',place:'build',windup:'growl',shield:'hit_light',level:'levelup',sleep:'snore',domeDown:'dome',collect:'pick'};
export const WHO={WILL:1.02,ERIN:1.45,MARCUS:.82,ELDER:.68,PIP:1.85,RANGER:.95,KISS:1.3,DEREK:.74,MAMA:1.18,BIBI:.58,GUARD:.7,BOTTIE:1,LOUIE:1};
const cache={};export const count=name=>SFX[name].vers.length;export function voice(name,i){const c=cache[name]||(cache[name]=[]),d=SFX[name];return c[i]||(c[i]=render(d.vers[i],Object.assign({peak:.85,sd:i*13+name.length},d.opt)))}
export const voices=name=>SFX[name].vers.map((v,i)=>voice(name,i));
