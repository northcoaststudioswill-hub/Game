#!/usr/bin/env python3
"""Records the game's lines with ElevenLabs. The key is added by the environment to requests for api.elevenlabs.io; it is not here.
Usage: voice_make.py OUT_DIR [who,who|all] [most]    Never records a line the game has already; with --again, and its file gone from OUT_DIR, it does.
Stops at once if the credits run out. Casting and how each is directed: VOICES.md."""
import sys, json, re, time, pathlib, threading, urllib.request, urllib.error, concurrent.futures as cf
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import voice_lines
V = dict(jessica='cgSgspJ2msm6clMCkdW9', sarah='EXAVITQu4vr4xnSDxMaL', kittie='0luPAj5RsdhmnkZaiYcb', knox='dPah2VEoifKnZT37774q', matthew='Q4oILuo4P8VeXtE6FMLI', martha='1tJ6400V2Y3m0xmtFkj6', christopher='RPEIZnKMqlQiZyZd1Dae',
  george='JBFqnCBsd6RMkjVDRZzb', daniel='onwK4e9ZLuTAKqWW03F9', alice='Xb7hH8MSUJpSbSDYk0k2', lily='pFZP5JQG7iQjIQuC4Bku', eric='cjVigY5qzO86Huf0OWal', callum='N2lVS1w4EtoT3dr4eOWO', logan='jD4PjnscE4XmlzgsuqY0', monty='tUVMjP56ZNYXlKLsRXbo', kristen='Qbw4VpyUrHEG7NigKzty',
  thaddeus='gVh6lddROTbOaOz9AAnY', matilda='XrExE9yKIg1WjnnlVkGX', bill='pqHfZKP75CvOlQylNhV4', hannah='ZSNL4hPqCnqoMPaI4jGX', evan='TWutjvRaJqAX89preB4e', smoky='cVOjvbxC2c4mOyGcx3AH', river='SAz9YHcvj6GT2YYXdXww', murph='248nvfaZe8BXhKntjmpp', calvin='HZ7NRl6qhE2CZ20Swktb',
  bella='hpp4J3VqNfWAUOO0d1Us', noah='OlQWvlX92ByiBPMvucf0', laura='FGY2WhTYpPnrIDTdsKH5', chris='iP95p4xoKVk53GoZ742B', maven='OtHu0lbpdNTqJVqaxDtR', roger='CwhRBWXzGAHq8TQ4Fs17', will='bIHbv24MWmeRgasZH58o', eve='BZgkqPqms7Kj9ulSkVzn', liam='TX3LPaxmHKxFdv7VOQHJ', jarin='lRGgBdmdfHYNiqPVpbiS', lauren='DODLEQrClDo8wCz460ld')
GB, CITY = 'refined British accent', 'British accent'
CAST = {  # who: voice, how they always are
  'wren': ('jessica', 'matter-of-fact, low, clear full voice'), 'nessa': ('sarah', 'plain American, older sister, tired but steady'), 'lissa': ('kittie', 'young girl, plain American'), 'corvin': ('knox', 'deadpan, unhurried'), 'folk1': ('matthew', 'gruff, kind'), 'folk2': ('martha', 'old woman, wry'), 'folk3': ('christopher', 'grave, neighbourly'), 'folk4': ('kittie', 'excited small child'),
  'caelum': ('george', 'wry, warm, close'), 'mind': ('george', 'wry, warm, very close'), 'thane': ('daniel', 'dry, scholarly, amused by everyone'), 'iris': ('alice', 'warm, quick, knowing'), 'garrick': ('logan', 'Northern English accent, blunt, big-hearted'), 'vesper': ('callum', CITY + ', low, sparing with words'), 'rowan': ('eric', GB + ', golden, courteous, sure of himself'),
  'mirelle': ('matilda', CITY + ', weathered, matter-of-fact'), 'lord': ('evan', GB + ', languid'), 'lady': ('smoky', GB + ', amused'), 'maid': ('hannah', CITY + ', brisk, kind'), 'harpist': ('river', CITY + ', hushed'), 'guard': ('murph', CITY + ', formal'), 'herald': ('calvin', GB + ', formal'),
  'king': ('monty', 'aristocratic, courteous, menacing, in no hurry'), 'vael': ('kristen', 'vast, calm, cold, regal'), 'tidelord': ('thaddeus', GB + ', grave, proud'), 'nerys': ('lily', 'poised, cool'), 'keeper': ('christopher', 'West Country English accent, cheerful'), 'brannoc': ('bill', 'West Country English accent, old sailor'), 'baker': ('lauren', CITY + ', motherly'), 'coral': ('kittie', CITY + ', small girl, excited'),
  'dusk1': ('bella', CITY + ', lost, gentle'), 'dusk2': ('noah', CITY + ', old, gentle'), 'dusk3': ('matilda', CITY + ', brisk'), 'dusk4': ('kittie', CITY + ', small child, cross'), 'lt1': ('laura', 'London accent, street-seller'), 'lt2': ('chris', 'London accent, street-seller, cheerful'), 'lt3': ('maven', CITY + ', mysterious, dry'), 'lt4': ('roger', 'London accent, easy'), 'lt5': ('martha', CITY + ', old, kindly'), 'lt6': ('kittie', CITY + ', small girl'), 'lt7': ('noah', CITY + ', very old, wry'), 'lt9': ('will', 'London accent'),
  'hf1': ('eve', CITY + ', warm, busy'), 'hf4': ('liam', CITY + ', shy'), 'hf6': ('jarin', CITY + ', sardonic') }
SPARE = ['chris', 'bella', 'liam', 'matilda', 'roger', 'laura', 'will', 'hannah']
MOOD = {'smile': 'a smile in it', 'joy': 'delighted', 'happy': 'delighted', 'sad': 'sad, holding it in', 'tears': 'on the edge of tears', 'fierce': 'low, fierce, certain', 'surprise': 'startled', 'hurt': 'wounded', 'worry': 'worried, urgent', 'ask': 'asking', 'calm': ''}
WREN = {'smile': 'dry, amused', 'joy': 'delighted, trying not to show it', 'happy': 'delighted', 'sad': 'aching, holding it in, clear voice', 'tears': 'voice cracking, on the edge of tears', 'fierce': 'low, fierce, every word certain', 'surprise': 'startled', 'hurt': 'wounded, angry', 'worry': 'tense, direct', 'ask': 'direct, curious', 'calm': 'matter-of-fact, low, unhurried'}   # she feels it, and says it plainly; no air in the words
def guess(t):   # as the game does, for lines that were given no mood
    if re.search(r"sorry|gone|lost|nobody|nothing left|dead|never|miss|alone|all that's left", t, re.I): return 'sad'
    if re.search(r"\?!|!\?", t): return 'surprise'
    if re.match(r"\.\.\.|\u2026", t): return 'worry'
    return 'smile' if '!' in t else 'ask' if t.endswith('?') else 'calm'
def script(q):
    ex = q['ex'] if q['ex'] in MOOD else None; t = re.sub(r'\s+', ' ', q['text']).strip()
    if q['who'] == 'wren': d = WREN[ex or ('calm' if guess(t) in ('sad', 'smile') else guess(t))]
    else: d = ', '.join(x for x in (CAST.get(q['who'], ('', CITY))[1], MOOD[ex or ('calm' if guess(t) == 'sad' else guess(t))]) if x)
    m = re.match(r'\(([^)]+)\)\s*(.+)', t)   # (under the table) Wren.
    if m: d, t = d + ', ' + m.group(1), m.group(2)
    if len(t) < 24: d = ', '.join([x for x in d.split(', ') if 'accent' in x] + [(MOOD[ex] if ex else '').split(',')[0] or 'plainly'])   # a word or two: hardly any direction, or it gets read out
    return f'[{d}] {t}'
def voice(who): return V[CAST[who][0]] if who in CAST else V[SPARE[sum(map(ord, who)) % len(SPARE)]]
def main():
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); want = None if len(sys.argv) < 3 or sys.argv[2] == 'all' else sys.argv[2].split(','); most = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].isdigit() else 10**9
    again = '--again' in sys.argv; have = {} if again else voice_lines.packed()   # --again: also lines the game has already
    todo = [q for q in voice_lines.lines() if (not want or q['who'] in want) and voice_lines.h53(q['who'] + '|' + q['text']) not in have and not (out / (q['k'] + '.mp3')).exists()][:most]; stop = threading.Event(); spent = [0, 0]; bad = []
    def one(q):
        if stop.is_set(): return
        body = json.dumps({'text': script(q), 'model_id': 'eleven_v4', 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.8}}).encode()
        for tries in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice(q['who'])}?output_format=mp3_44100_128", data=body, headers={'Content-Type': 'application/json'}), timeout=120) as r:
                    b = r.read(); (out / (q['k'] + '.part')).write_bytes(b); (out / (q['k'] + '.part')).rename(out / (q['k'] + '.mp3')); spent[0] += int(r.headers.get('Character-Cost') or 0); spent[1] += 1
                if spent[1] % 40 == 0: print(spent[1], 'of', len(todo), 'credits', spent[0], flush=True)
                return
            except urllib.error.HTTPError as e:
                m = e.read()[:300].decode('utf8', 'replace')
                if 'quota' in m or e.code in (401, 402, 403): stop.set(); bad.append((q['who'], e.code, m)); return
                if e.code not in (429, 500, 502, 503): bad.append((q['who'], q['text'][:40], e.code, m)); return
            except Exception as e: m = str(e)
            time.sleep(3 * (tries + 1))
        bad.append((q['who'], q['text'][:40], m[:120]))
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(one, todo))
    print('recorded', spent[1], 'of', len(todo), 'credits', spent[0]); print('problems', len(bad), bad[:4])
if __name__ == '__main__': main()
