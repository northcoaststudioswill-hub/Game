import re,json,subprocess,os
# Writes src/game/voice.js and voice/packs from the clips. Run from assay/gar, after voice/gen/levels.py.
G=''
LV=json.load(open('voice/gen/levels.json'))
dur=lambda f: float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
K=[re.sub(r'^\[[^\]]*\] ','',l) for l in open(G+'voice/kael-paste.txt').read().strip().split('\n\n')]
krows=[f"  [{json.dumps(t)}, {dur(G+f'voice/kael/K{i+1:02d}.mp3'):.2f}]," for i,t in enumerate(K)]
T=json.load(open('voice/gen/thoughts.json'))
key=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
trows=[]
for s in T:
  for l in s['lines']:
    f=G+f"voice/kael/{l['id']}.mp3"
    if os.path.exists(f): trows.append(f"  [{json.dumps(key(l['orig']))}, {int(l['id'][1:])}, {dur(f):.2f}],")
import glob
L=json.load(open('voice/gen/cast.json'))
IDS=json.load(open('voice/gen/ids.json'))
crows=[]
for c,v in L.items():
  for i,x in enumerate(v,1):
    f=G+f"voice/cast/{IDS[c][0]}/{i:02d}.mp3"
    if os.path.exists(f): crows.append(f"  [{json.dumps(IDS[c][0])}, {json.dumps(key(x['t']))}, {i}, {dur(f):.2f}],")
WHO='{\n'+',\n'.join(f"  {IDS[c][0]}: {json.dumps(IDS[c][1])}" for c in L)+'\n}'
# the packs: one per stretch of thoughts (the parts of the script), one for what he says aloud, one per person
TP={int(l['id'][1:]):l['part'] for s in T for l in s['lines']}
groups={}
for i in range(1,len(K)+1): groups.setdefault('kael-said',[]).append(f'kael/K{i:02d}')
for n in sorted(TP):
  if os.path.exists(G+f'voice/kael/T{n:03d}.mp3'): groups.setdefault(f'kael-thoughts-{TP[n]:02d}',[]).append(f'kael/T{n:03d}')
for c,v in L.items():
  for i in range(1,len(v)+1):
    if os.path.exists(G+f"voice/cast/{IDS[c][0]}/{i:02d}.mp3"): groups.setdefault('cast-'+IDS[c][0],[]).append(f"cast/{IDS[c][0]}/{i:02d}")
os.makedirs(G+'voice/packs',exist_ok=True)
for f in glob.glob(G+'voice/packs/*.mp3'): os.remove(f)
PN=list(groups); PK={}
for k,name in enumerate(PN):
  off=0; out=open(G+f'voice/packs/{name}.mp3','wb')
  for cid in groups[name]:
    b=open(G+f'voice/{cid}.mp3','rb').read(); out.write(b); PK[cid]=[k,off,len(b),LV.get(cid,0)]; off+=len(b)
  out.close()
PACKS=json.dumps(PN); PACKJ='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k,v in PK.items())+'\n}'
js=('''// Kael's voice, recorded (ElevenLabs), from the canon words: what he says aloud (voice/kael-lines.md, K01-K64) and
// what he thinks, the narration and the fight captions in his voice (voice/kael-thoughts.md, T001-T398).
// A spoken line is matched by its exact words when Kael says it; a thought by its words alone (letters and digits, so a
// caption in capitals finds the same clip as the script in normal case). Anything else stays silent text. The files sit
// beside the page in voice/kael/, so the game still runs (silently) without them. The volume follows the sound setting.
import { Audio } from './audio.js';
const SAID = [
%s
];
// [the words, letters and digits only], clip number, seconds
const THOUGHT = [
%s
];
// everybody else, by who they are: [who, the words (letters and digits only), clip number, seconds]
const CAST = [
%s
];
// the names the game puts over their lines (any part of it): a line plays in a voice only if the name is theirs
const WHO = %s;
// the packs the clips travel in (see voice/packs/, made with the clips): [pack, first byte, length, how far to turn it in dB]
const PACKS = %s;
const PACK = %s;
const BY = new Map(SAID.map(([t, d], i) => [t, { id: 'kael/K' + String(i + 1).padStart(2, '0'), d }]));
const key = (t) => String(t).toLowerCase().replace(/<[^>]*>/g, '').replace(/[^a-z0-9]/g, '');
const IN = new Map(THOUGHT.map(([k, n, d]) => [k, { id: 'kael/T' + String(n).padStart(3, '0'), d }]));
const OF = new Map();
for (const [c, k, n, d] of CAST) { if (!OF.has(k)) OF.set(k, []); OF.get(k).push({ c, id: 'cast/' + c + '/' + String(n).padStart(2, '0'), d }); }
const theirs = (c, who) => WHO[c].some((a) => who.includes(a));
const find = (who, text) => !text ? null : who === 'Kael' ? BY.get(text) : !who ? IN.get(key(text))
  : (OF.get(key(text)) || []).find((v) => theirs(v.c, String(who).toLowerCase())) || null;
'''+open('voice/gen/voice_tail.js').read().replace('%','%%')+'''''') % ('\n'.join(krows),'\n'.join(trows),'\n'.join(crows),WHO,PACKS,PACKJ)
open(G+'src/game/voice.js','w').write(js)
print(len(krows),len(trows),len(crows),'packs',len(PN))
