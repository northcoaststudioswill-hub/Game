import math
src=open('mk.py').read().split("base=")[0]; exec(src)
def ring(size,frac,ticks=48):
    r=size/2-3; o=''
    for i in range(ticks):
        a=2*math.pi*i/ticks-math.pi/2; on=i/ticks<frac; big=i%6==0; r0=r-(5 if big else 3.2)
        o+=f'<line x1="{size/2+math.cos(a)*r0:.1f}" y1="{size/2+math.sin(a)*r0:.1f}" x2="{size/2+math.cos(a)*r:.1f}" y2="{size/2+math.sin(a)*r:.1f}" stroke="#fff" stroke-opacity="{1 if on else .28}" stroke-width="{1.5 if big else 1.1}" stroke-linecap="round"/>'
    return f'<svg width="{size}" height="{size}">{o}</svg>'
KEY='<svg class="ky" width="40" height="16" viewBox="0 0 40 16" fill="none" stroke="#ff7d61" stroke-width="1.500" stroke-linecap="round"><circle cx="5" cy="4.500" r="3.300"/><circle cx="5" cy="11.500" r="3.300"/><path d="M8.500 8H37M31 8v4M35.500 8v3"/></svg>'
CSS="""*{box-sizing:border-box;margin:0}body{display:flex;gap:26px;padding:26px;background:#e9e6df;width:max-content}
.ph{position:relative;width:390px;height:844px;overflow:hidden;border-radius:44px;color:#fff;font-family:Fig;-webkit-font-smoothing:antialiased;background:#111}.ph>*{position:absolute}svg{display:block}
.bg{inset:0;background-size:cover;background-position:center}.t{text-shadow:0 1px 2px #0009,0 0 16px #0007}.i{display:block}
.b{display:grid;place-items:center;border-radius:50%;background:#0f1a2233;border:1px solid #ffffff80;backdrop-filter:blur(9px)}.b.p{background:#fffffff0;color:#14202a;border:0;box-shadow:0 6px 22px #0005}
.goal{left:20px;top:56px;display:flex;gap:9px;align-items:center;font-size:13.500px;font-weight:550}.goal em{font-style:normal;opacity:.72;font-weight:450;margin-left:6px}
.dy{right:18px;top:46px;width:50px;height:50px}.dy span{position:absolute;inset:0;display:grid;place-content:center;font:600 19px Corm;padding-bottom:1px}
.lab{right:22px;font-size:14px;font-weight:600}.hp{left:18px;bottom:34px;width:58px;height:58px}.hp span{position:absolute;inset:0;display:grid;place-content:center;font:600 20px Corm;padding-bottom:1px}
.H{font:600 46px/1 Corm;letter-spacing:-.01em}.it{font:500 17px/1.35 Corm;font-style:italic}.sm{font-size:12.500px;line-height:1.45;opacity:.75}
.nav{left:14px;right:14px;bottom:20px;height:62px;display:flex;justify-content:space-around;align-items:center;border-radius:31px;background:#0f1a2240;border:1px solid #ffffff3d;backdrop-filter:blur(16px) saturate(1.2)}.nav div{display:grid;justify-items:center;gap:4px;font-size:10px;font-weight:550;opacity:.62}.nav .on{opacity:1}.nav .on:after{content:'';width:16px;height:2px;border-radius:2px;background:#ff7d61;margin-top:-1px}
.glass{background:#0f1a2252;border:1px solid #ffffff38;backdrop-filter:blur(18px) saturate(1.25)}"""
def ph(bg,inner,pos='center',size='cover',flt=''): return f'<div class="ph"><div class="bg" style="background-image:url({bg});background-position:{pos};background-size:{size};{flt}"></div>{inner}</div>'
def B(n,r,b,s,c='',k=.45): return f'<div class="b {c}" style="right:{r}px;bottom:{b}px;width:{s}px;height:{s}px">{ic(n,round(s*k))}</div>'
def at(css,h,c=''): return f'<div class="{c}" style="{css}">{h}</div>'
nav=lambda on:'<div class="nav">'+''.join(f'<div class="{"on" if n==on else ""}">{ic(n,21)}{t}</div>' for n,t in [('map','Map'),('list','Today'),('ppl','People'),('bag','Bag'),('lives','Lives'),('gear','Settings')])+'</div>'
day=f'<div class="dy t">{ring(50,.35,40)}<span>22</span></div>'
hp=lambda f,n:f'<div class="hp t">{ring(58,f)}<span>{n}</span></div>'
goal=f'<div class="goal t">{ic("arrow",14)}<div>Listen under Copperleaf<em>40 m</em></div></div>'
# title
title=ph('s-T248a.png',at('inset:0;background:linear-gradient(#0b141c66 0,#0b141c00 26%,#0b141c00 56%,#0b141cc9 92%)','')
 +at('left:28px;top:70px;font:500 23px Corm;font-style:italic','The Last','t')+at('left:25px;top:92px;font:600 66px/.86 Corm;letter-spacing:-.025em','Hundred<br>Days','t')
 +at('left:30px;bottom:52px;right:30px;display:grid;gap:17px',f'<div style="display:flex;align-items:center;gap:12px;font:600 27px/1 Corm;margin-left:-4px">{KEY}Wake up</div><div style="font:600 23px/1 Corm;opacity:.86">Go on from day 22</div><div style="font:600 23px/1 Corm;opacity:.86">Lives <span style="font:450 12.500px Fig;opacity:.75;margin-left:6px">3 so far</span></div><div style="font:600 23px/1 Corm;opacity:.86">Settings</div>','t'))
play=ph('playp.png',goal+day+at('bottom:206px','Talk to Rosamund','lab t')+B('hand',20,112,74,'p')+B('jump',104,78,56)+B('blade',102,146,52)+B('more',26,50,44)+hp(.84,'6¾'))
talk=ph('talkp.png',at('inset:0;background:linear-gradient(#0b141c00 40%,#0b141cb8 66%,#0b141cf0 100%)','')
 +at('left:28px;bottom:338px;font:600 31px/1 Corm','Fen Dunmore','t')+at('left:28px;right:34px;bottom:244px;height:84px;font:450 16px/1.5 Fig','Put it anywhere that isn’t a person. No, that’s a person. There. Now, who sent you, and is it bad?','t')
 +at('left:28px;right:28px;bottom:40px;display:grid',f'<div style="display:flex;align-items:center;gap:11px;padding:11px 0;font-size:15.500px;font-weight:600;margin-left:-3px">{KEY}Ask about the Heartwell</div>'+''.join(f'<div style="padding:11.500px 0;font-size:15.500px;font-weight:450;opacity:.8">{o}</div>' for o in ['You look tired, Fen','I have some oil for you','Goodbye'])))
fight=ph('fightp.png',at('left:0;right:0;top:326px;text-align:center;font:600 17px Corm','Watchman<div style="width:88px;height:2.500px;border-radius:2px;background:#ffffff50;margin:5px auto 0"><div style="width:62%;height:100%;background:#fff;border-radius:2px"></div></div>','t')+at('left:0;right:150px;bottom:140px;text-align:center;font:500 21px Corm;font-style:italic','Open!','t')+B('blade',20,112,74,'p')+B('dodge',104,78,58)+B('guard',102,146,58)+B('more',26,50,44)+hp(.6,'5')+day)
# map
def pin(x,y,l,dx=0,al='center'): return f'<div class="t" style="left:{x}px;top:{y}px;transform:translate(-50%,-50%);font:600 13.500px/1 Corm;text-align:center;white-space:nowrap">{l}</div>'
def who(x,y,l,c='#fff'): return f'<div style="left:{x-11}px;top:{y-11}px;width:22px;height:22px;border-radius:50%;background:#0f1a2299;border:1.500px solid {c};display:grid;place-content:center;font:650 10.500px Fig;color:{c}">{l}</div>'
line='<svg style="left:0;top:0" width="390" height="844" fill="none"><path d="M-5 176C40 150 90 168 130 150S210 120 262 140 340 128 396 158" stroke="#fff" stroke-width="1.300" stroke-dasharray="2 6" stroke-linecap="round" opacity=".95"/></svg>'
mp=ph('s-top1.png',at('inset:0;background:linear-gradient(#0b141c80 0,#0b141c0d 20%,#0b141c1f 55%,#0b141cb0 100%)','')+line
 +at('left:26px;top:52px','<div class="H" style="font-size:40px">The city</div>','t')+at('right:24px;top:62px;text-align:right','The Stillness<br>here in 10 days','sm t')
 +pin(60,232,'Hall of Records')+pin(126,206,'Lantern House')+pin(262,212,'Watch House')+pin(46,500,'The Mender')+pin(118,616,'The Slack Spring')+pin(338,500,'Rookery Row<br><span style="font:450 10.500px Fig;opacity:.85">home</span>')
 +who(150,372,'F')+who(232,388,'V')+who(158,470,'K')+who(246,486,'B','#ffd27d')+who(204,340,'U')
 +'<div style="left:236px;top:436px;width:18px;height:18px;border-radius:50%;background:#ff7d61;border:2.500px solid #fff;box-shadow:0 0 0 7px #ff7d6140"></div><svg style="left:0;top:0" width="390" height="844" fill="none"><path d="M246 440C262 380 280 330 292 296" stroke="#ff7d61" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/></svg>'
 +at('left:268px;top:262px;display:grid;justify-items:center;gap:2px',ic('arrow',0)+'<div style="width:11px;height:11px;border-radius:50%;border:2.500px solid #ff7d61;background:#fff"></div><span style="font:600 13.500px Corm">Copperleaf</span>','t')
 +at('left:14px;right:14px;bottom:96px;border-radius:24px;padding:15px 18px 16px;display:flex;align-items:center;gap:14px','<div style="flex:1"><div style="font:600 20px/1.1 Corm">Listen under Copperleaf</div><div class="sm" style="margin-top:3px">40 m. Something is drawing wind there.</div></div><div style="padding:9px 15px;border-radius:20px;background:#fff;color:#14202a;font-size:13px;font-weight:650">Guide me</div>','glass')+nav('map'))
# today: the day as a watch-tape
rows=[(292,'9:30','Now','You’re by the flower stall.',1),(362,'','Listen under Copperleaf','Something is drawing wind there. 40 m',0),(440,'12','A letter in green ink','Auberon, before noon',0),(512,'14','A spare turn for Quill','They’ll stop by two without it',2),(590,'','Casimir would like a word','The Hall of Records, until seven',0)]
tape='<svg style="left:64px;top:250px" width="26" height="480">'+''.join(f'<line x1="{0 if i%6 else 0}" x2="{16 if i%6==0 else 8}" y1="{6+i*9.6}" y2="{6+i*9.6}" stroke="#fff" stroke-opacity="{.85 if i%6==0 else .4}" stroke-width="1.200"/>' for i in range(49))+'</svg>'
td=ph('playp.png',at('inset:0;background:linear-gradient(#0c1820a8,#0c1820c4)','')
 +at('left:28px;top:62px','<div class="H">Today</div>','t')+at('left:29px;top:114px;width:270px','Day twenty-two. The Great Wheel has two days left, and so has everyone on it.','it')+day+tape
 +''.join(f'<div style="left:26px;top:{y-1}px;width:34px;text-align:right;font:600 15px Corm;opacity:.9">{h}</div><div style="left:104px;right:26px;top:{y-4}px"><div style="font-size:15.500px;font-weight:600;display:flex;gap:8px;align-items:center;{"color:#ffb4a3" if k==1 else ""}">{a}{"<span style=&quot;font-size:10.500px;font-weight:650;padding:2px 8px;border-radius:9px;border:1px solid #ffd27d;color:#ffd27d&quot;>running down</span>".replace("&quot;",chr(34)) if k==2 else ""}</div><div class="sm" style="margin-top:2px">{b}</div></div>' for y,h,a,b,k in rows)
 +'<div style="left:62px;top:299px;width:30px;height:2px;background:#ff7d61;border-radius:2px"></div>'+nav('list'),flt='filter:blur(7px);transform:scale(1.06)')
# people
def face(img,x,y,z,on=0): return f'<div style="width:50px;height:50px;border-radius:50%;background:url({img}) {x}px {y}px/{z}px auto;border:{"2px solid #ff7d61" if on else "1px solid #ffffff80"};{"" if on else "opacity:.8"}"></div>'
pp=ph('s-face-Vesna.png',at('inset:0;background:linear-gradient(#0b141c40 0,#0b141c00 24%,#0b141c00 44%,#0b141cd0 72%,#0b141cee 100%)','')
 +at('left:28px;top:452px','<div class="H" style="font-size:48px;line-height:.92">Vesna<br>Hask</div>','t')+at('left:29px;top:548px','The Watch. Counts everyone, sleeps badly.','it t')
 +at('left:29px;top:584px;display:flex;gap:5px;align-items:center',''.join(f'<i style="display:block;width:3px;height:13px;border-radius:2px;background:#fff;opacity:{1 if i<5 else .3}"></i>' for i in range(8))+'<span style="font-size:12.500px;margin-left:6px;font-weight:550">Trusts you with the small things</span>')
 +at('left:29px;right:40px;top:614px;font:450 14px/1.5 Fig;opacity:.92','At the stools until noon, then the north gate. Wants somebody to say it’s all right to stop.')
 +at('left:20px;right:0;bottom:100px;display:flex;gap:11px',face('talkp.png',-62,-94,176)+face('s-face-Vesna.png',-52,-82,164,1)+face('s-face-Tamsin.png',-50,-84,156)+face('s-face-Kesh.png',-52,-82,156)+face('s-ilse1.png',-62,-48,170)+'<div style="width:50px;height:50px;border-radius:50%;border:1px solid #ffffff80;display:grid;place-content:center;font-size:13px;font-weight:600">+13</div>')+nav('ppl'),pos='-44px 0',size='500px auto')
# bag
def item(y,a,b,n): return f'<div style="left:210px;right:22px;top:{y}px;display:flex;gap:11px;align-items:flex-start"><span style="margin-top:1px">{ic(n,18)}</span><div><div style="font-size:14px;font-weight:600;line-height:1.25">{a}</div><div class="sm" style="font-size:12px">{b}</div></div></div>'
lead=lambda x1,y1,y:f'<path d="M{x1} {y1}L186 {y}H202" stroke="#fff" stroke-opacity=".6"/><circle cx="{x1}" cy="{y1}" r="2.500" fill="#fff"/>'
bg=ph('s-ilse1.png',at('inset:0;background:linear-gradient(90deg,#0b141c10 0,#0b141c8c 52%,#0b141ccc 100%),linear-gradient(#0b141c70 0,#0b141c00 22%,#0b141c00 74%,#0b141cc0 100%)','')
 +at('left:28px;top:58px','<div class="H">In the bag</div>','t')+at('left:29px;top:108px','Four things, and room for two more.','it t')
 +'<div style="left:194px;top:226px;width:1px;height:252px;background:#ffffff66"></div><div style="left:194px;top:552px;width:1px;height:34px;background:#ff7d61"></div>'
 +item(224,'A letter in green ink','Auberon, by noon','post')+item(296,'A spare turn, in a tin','Quill, before two','key')+item(368,'A lamp chimney','Odile. Glass: walk','clock')+item(440,'A thin letter','Kesh. Through the slot','post')
 +item(550,'The key-blade','Knows Ring and Catch','blade')+nav('bag'),pos='-118px 0',size='510px auto')
# settings
S=[('Picture',[('Text size','Normal'),('Quality','Balanced'),('Movement in menus','On')]),('Sound',[('Music','80'),('Voices and effects','80')]),('Playing',[('Fighting','Full'),('Help with climbing','Some')])]
st=ph('s-T248b.png',at('inset:0;background:linear-gradient(#0c1820b0,#0c1820d0)','')+at('left:28px;top:62px','<div class="H">Settings</div>','t')
 +at('left:28px;right:28px;top:138px',''.join(f'<div class="it" style="margin:{0 if i==0 else 22}px 0 4px;font-size:19px">{h}</div>'+''.join(f'<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #ffffff24;font-size:15px;font-weight:500"><span>{a}</span>'+(f'<span style="display:flex;align-items:center;gap:10px"><span style="width:92px;height:2px;background:#ffffff40;border-radius:2px;display:block;position:relative"><span style="position:absolute;left:0;top:0;height:2px;width:{b}%;background:#fff"></span><span style="position:absolute;left:{b}%;top:-5px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#ff7d61"></span></span></span>' if b.isdigit() else f'<span style="opacity:.8;font-weight:450">{b}</span>')+'</div>' for a,b in l) for i,(h,l) in enumerate(S)))+nav('gear'),flt='filter:blur(8px);transform:scale(1.06)')
for n,p in (('1',[title,play,talk,fight]),('2',[mp,td,pp,bg,st])):
    open(f'open{n}.html','w').write(f'<!doctype html><meta charset=utf-8><style>{fonts}{CSS}</style><body>{"".join(p)}')
