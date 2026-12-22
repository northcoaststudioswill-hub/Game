import sys,os
s=open(sys.argv[1]).read();b=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'homes.js')).read()
A="{const v=document.createElement('div');v.id='bwwVer'"
assert s.count(A)==1
s=s.replace(A,"/* 36.6 (homes) */\n{"+b.rstrip('\n')+"\n}\n"+A)
open(sys.argv[2],'w').write(s)
