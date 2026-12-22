import sys,os
s=open(sys.argv[1],encoding='utf-8').read();b=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'block.js'),encoding='utf-8').read()
k="{const v=document.createElement('div');v.id='bwwVer'";assert s.count(k)==1
assert 'function dressMain()' not in s
s=s.replace(k,b+k);open(sys.argv[2],'w',encoding='utf-8').write(s);print('ok +%d bytes'%len(b.encode()))
