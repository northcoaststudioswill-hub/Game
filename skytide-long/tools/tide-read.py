import numpy as np, json, sys
from collections import OrderedDict
o=sys.argv[1]; r=json.load(open(o+'.json')); sr=r['sr']; a=np.frombuffer(open(o+'.raw','rb').read(),np.int16).reshape(-1,3).astype(float)/32768
# A weighting in the spectrum, 50 ms pieces
F=int(sr*.05); q=np.fft.rfftfreq(F,1/sr); f2=q**2; A=(12194**2*f2**2)/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2)+1e-9)*1.2589
n=len(a)//F; L=np.zeros((n,3))
for i in range(n):
    s=np.abs(np.fft.rfft(a[i*F:(i+1)*F]*np.hanning(F)[:,None],axis=0))*A[:,None]; L[i]=10*np.log10((s**2).sum(0)/F**2*8/3*2+1e-9)
t=(np.arange(n)+.5)*.05; mp=np.array([[m[0],m[1]] for m in r['map']]); g2c=lambda x: float(np.interp(x,mp[:,0],mp[:,1]))
print('==',o,'| music median %.1f dBA, effects median %.1f, all: median %.1f, loudest 50 ms %.1f, ceiling samples %d'%(np.median(L[:,1]),np.median(L[:,2]),np.median(L[:,0]),L[:,0].max(),int((np.abs(a[:,0])>.999).sum())))
br={}
for m in r['map']: br.setdefault(m[3] or 'free',[]).append(m[1])
for k,v in br.items():
    i=np.clip((np.array(v)/.05).astype(int),0,n-1); print('  %-5s %5.1f s  music %.1f (10/90%%: %.1f %.1f)  effects %.1f'%(k,len(v)/30,np.median(L[i,1]),*np.percentile(L[i,1],[10,90]),np.median(L[i,2])))
ev=[(e[0],e[1]) for e in r['ev'] if not e[1].startswith(('ring','player'))]+[(g2c(x[0]),'~'+x[1]) for x in r['log'] if not x[1].startswith(('bell:','step','music','jump','flutter','longjump'))]
acc=OrderedDict()
for c,k in sorted(ev):
    i=int(c/.05); 
    if i<8 or i+14>=n: continue
    pre=L[max(0,i-12):i,2]; post=L[i:i+14,2]; mus=L[i:i+14,1]; acc.setdefault(k,[]).append((post.max(),post.max()-np.median(pre),post.max()-np.median(mus),c))
print('  what                       n  peak dBA  over effects before  over music   first at')
for k,v in acc.items(): w=np.array(v); print('  %-26s %2d  %6.1f  %8.1f  %14.1f   %6.1f'%(k,len(v),*np.median(w[:,:3],0),w[0,3]))
