import subprocess, numpy as np, sys, re, os
w,h=160,90
for f in sys.argv[1:]:
    fps=re.search(r'([\d.]+) fps',subprocess.run(['ffmpeg','-i',f],capture_output=True,text=True).stderr).group(1)
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={w}:{h}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w).astype(np.float32)
    b=a[:,:h//10*10,:].reshape(len(a),9,10,16,10).mean((2,4))
    d1=np.abs(b[1:]-b[:-1]); d2=np.abs(b[2:]-b[:-2])
    fl=(np.minimum(d1[:-1],d1[1:])-d2*1.0).max((1,2))      # a block that goes there and comes back
    cut=d1.mean((1,2)); C=np.where((cut[1:-1]>6*np.maximum(cut[:-2],cut[2:])))[0]+2
    T=[(int(i+1),round(float(fl[i]))) for i in np.argsort(-fl)[:6] if fl[i]>14]
    print(os.path.basename(f),fps,'fps',len(a),'pictures | cuts at',[round(int(c)/float(fps),2) for c in C],'| there and back in one picture (second, strength):',[(round(i/float(fps),2),s) for i,s in sorted(T)])
