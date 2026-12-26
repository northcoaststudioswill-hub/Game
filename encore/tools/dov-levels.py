import sys,json,numpy as np
for p in sys.argv[1:]:
    x=np.fromfile(p,np.float32).reshape(-1,2); m=x.mean(1); h=int(44100*.25)
    print(p,'peak %.2f clipped %d'%(np.abs(x).max(),(np.abs(x)>.999).sum()),[round(20*np.log10(np.sqrt((m[k:k+h]**2).mean())+1e-6)) for k in range(0,len(m)-h,h)])
    ev=json.load(open(p+'.json')); print([e[:2] for e in ev if e[0] in('breath','centre:break','home:start','home:end')][:12], len(ev))
