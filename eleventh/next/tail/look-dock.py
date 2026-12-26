# docks look.js onto Pip's play.js: python3 -I dock.py <play.js>; stops if a place has moved on
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("import { kit } from '../../game/src/kit.js';","import { kit } from '../../game/src/kit.js'; import createLook from './look.js';")
r("const ring = new THREE.Mesh(new THREE.TorusGeometry","const LOOK = createLook({ scene, world, cam, lamps, colours: COL });\nconst ring = new THREE.Mesh(new THREE.TorusGeometry")
r("R.shadowMap.enabled = !coarse;","R.shadowMap.enabled = false;")
i=s.index(", id = S.hook ? S.hook.i : a ? a.i : null; if (id !== old)"); j=s.index("ring.visible = !!a;",i); s=s[:i]+"; LOOK.frame(S, dt); "+s[j:]
open(p,'w').write(s); print('docked')
