# the beacon's flame is cut off flat at its top (seen in Dov-lookback.png): python3 next/flame.py <folder>/game/src/beacon.js   (Dov, not in version two)
import sys; p=sys.argv[1]; s=open(p).read(); a="e = w - abs(p.x + (n - .5) * .5 * p.y);"; assert s.count(a)==1; open(p,'w').write(s.replace(a,"e = w - abs(p.x + (n - .5) * .5 * p.y) - smoothstep(.62, .98, p.y) * .6;"))
