import sys,json,numpy as np
for p in sys.argv[1:]:
    x=np.fromfile(p,np.float32).reshape(-1,2); m=x.mean(1); ev=json.load(open(p+'.json')); sm=[e for e in ev if e[0]=='smash']; t0=sm[0][1] if sm else 0
    i=int(t0*44100); w=m[max(0,i-2205):i+8820]; on=np.argmax(np.abs(m[i:])>.02)/44.1
    seg=m[i:i+int(44100*2.5)]; X=np.abs(np.fft.rfft(seg))**2; f=np.fft.rfftfreq(len(seg),1/44100); b=lambda a,c:10*np.log10(X[(f>=a)&(f<c)].sum()/X.sum()+1e-9)
    hop=2205; rms=[20*np.log10(np.sqrt((m[k:k+hop]**2).mean())+1e-6) for k in range(i,min(len(m)-hop,i+44100*2),hop*2)]
    print(p.split('/')[-1],'contact',round(t0,3),'onset +%.1fms'%on,'peak %.2f'%np.abs(x).max(),'clipped',int((np.abs(x)>.999).sum()),'smashes',len(sm),'pieces',sum(e[0]=='piece' for e in ev))
    print('   <120 %.1f | 120-500 %.1f | .5-2k %.1f | 2-6k %.1f | >6k %.1f'%(b(20,120),b(120,500),b(500,2000),b(2000,6000),b(6000,22050)),' rms/100ms',[round(v) for v in rms[:20]])
