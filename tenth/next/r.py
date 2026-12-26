import sys
class F:
    def __init__(s,p): s.p=p; s.t=open(p).read()
    def r(s,a,b):
        if s.t.count(a)!=1: print('ANCHOR',s.t.count(a),a[:80]); sys.exit(1)
        s.t=s.t.replace(a,b)
    def w(s): open(s.p,'w').write(s.t)
