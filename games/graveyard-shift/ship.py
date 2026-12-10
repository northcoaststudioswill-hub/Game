#!/usr/bin/env python3
"""Ship a Greybox game as a Claude artifact, with nothing to change by hand.

    python3 tools/ship.py <game folder or game.greybox.js> [--out FILE] [--title "Name"]

It makes ONE file (default: <game folder>/artifact.html) that an artifact can publish as it is:
  - no <html>, <head> or <body> (the artifact adds those), a <title> first
  - three.js, the GLTF loader, the game file, the engine and the game's own code all inline (marked data-gb=...),
    so nothing has to be fetched or published beside it
  - the game's sound and model files inlined as data: URLs when they are small enough (artifacts cannot fetch
    other sites, and a single file has nowhere else to keep them)
Then it checks the game's own code (game.js and the game file) for things an artifact does not allow and prints them
with the line and what to do instead. It exits 1 if anything would not work.

Publish it with the Artifact tool: file_path = the file it wrote, capabilities = {"downloads": true} (and "room": {} too
when the game has "modules": {"online": true}, so friends can join by code) (so the editor's
Save file, Report a problem and Get the HTML can hand files over). Nothing else is needed.
"""
import base64, json, mimetypes, pathlib, re, sys

ENGINE = pathlib.Path(__file__).resolve().parent.parent
args = sys.argv[1:]
if not args or args[0].startswith('-'):
    print(__doc__); sys.exit(2)
def opt(name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
out_arg, title_arg = opt('--out'), opt('--title')
src = pathlib.Path(args[0]).resolve()
folder = src if src.is_dir() else src.parent
game_file = src if src.is_file() else folder / 'game.greybox.js'
pick = lambda name: (folder / name) if (folder / name).exists() else (ENGINE / name)   # the game's own copy, else the engine's
index = pick('index.html').read_text()

# ---- the game file and the game's code
game_js = (folder / 'game.js').read_text() if (folder / 'game.js').exists() else ''
game_text = game_file.read_text() if game_file.exists() else 'window.GREYBOX_GAME = { "format": 1, "things": [], "missions": [], "triggers": [] };\n'
m = re.search(r'window\.GREYBOX_GAME\s*=\s*(\{.*\})\s*;?\s*$', game_text, re.S)
game = json.loads(m.group(1)) if m else None
title = title_arg or (game and game.get('title')) or folder.name.replace('-', ' ').title() or 'Greybox game'

# ---- the game's files (sounds, models, pictures) as data: URLs, when the game file points at local ones
LIMIT = 4 * 1024 * 1024
inlined, too_big = [], []
def inline_assets(text):
    def rep(mm):
        rel = mm.group(2)
        if re.match(r'^(https?:|data:|blob:)', rel): return mm.group(0)
        p = (folder / rel)
        if not p.is_file(): return mm.group(0)
        b = p.read_bytes()
        if len(b) > LIMIT: too_big.append((rel, len(b))); return mm.group(0)
        mime = mimetypes.guess_type(p.name)[0] or ('model/gltf-binary' if p.suffix == '.glb' else 'application/octet-stream')
        inlined.append((rel, len(b)))
        return mm.group(1) + 'data:' + mime + ';base64,' + base64.b64encode(b).decode() + mm.group(3)
    return re.sub(r'(["\'])([^"\'\n]+\.(?:glb|gltf|mp3|ogg|wav|m4a|png|jpg|jpeg|webp|gif))(["\'])', rep, text)
game_text = inline_assets(game_text)
game_js = inline_assets(game_js)

# ---- check the game's own code for what an artifact does not allow
RULES = [
    (r'\b(?:window\.)?alert\s*\(', 'alert() never shows in an artifact', 'use gb.ui.toast(text) or a sheet'),
    (r'\b(?:window\.)?confirm\s*\(', 'confirm() returns false at once in an artifact', 'ask with buttons in a sheet (gb.ui.sheet)'),
    (r'\bwindow\.prompt\s*\(|(?<![.\w])prompt\s*\(', 'prompt() returns null at once in an artifact', 'use a text box in a sheet'),
    (r'window\.open\s*\(', 'window.open does not work for most viewers', 'a plain <a href target=_blank> link'),
    (r'\bprint\s*\(\s*\)', 'printing does nothing in an artifact', 'leave it out'),
    (r'\.download\s*=|download=', 'download links do nothing in an artifact', "gb.ui.saveFile(name, text, type)"),
    (r'<script[^>]+src=["\']https?://(?!cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/npm/|unpkg\.com|code\.jquery\.com)', 'scripts load only from cdnjs, jsdelivr/npm, unpkg or jquery', 'copy the library into game.js'),
    (r'(?:fetch|XMLHttpRequest|import)\s*\(\s*["\']https?://', 'an artifact cannot fetch other sites', 'put the data in the game file'),
    (r'["\'](?:https?:)?//[^"\']+\.(?:glb|gltf|mp3|ogg|wav|png|jpg|jpeg|webp)["\']', 'files on other sites will not load', 'put the file in the game folder (ship inlines it)'),
    (r'new\s+WebSocket|RTCPeerConnection', 'sockets and WebRTC do not work in an artifact', 'local players only (kits/players)'),
    (r'navigator\.serviceWorker', 'service workers do not work in an artifact', 'leave it out'),
    (r'requestFullscreen\s*\((?![^\n]*catch)', 'full screen can be refused (phones, some apps)', 'wrap it: el.requestFullscreen().catch(() => {})'),
    (r'(?<!try \{ )(?<!try\{)localStorage\.(?:getItem|setItem)\((?![^\n]*catch)', 'storage can throw in an artifact (private windows, previews)', 'wrap it in try { } catch (err) { }'),
    (r'location\.(?:href\s*=|assign|replace)\s*\(?["\']https?://', 'the page cannot navigate away', 'a link the player taps'),
]
problems = []
for name, text in (('game.js', game_js), (game_file.name, game_text)):
    for n, line in enumerate(text.split('\n'), 1):
        if len(line) > 4000: line = line[:4000]
        for rx, why, fix in RULES:
            if re.search(rx, line): problems.append((name, n, why, fix, line.strip()[:110]))

# ---- one page: the index's look and layout, every script inline
safe = lambda t: t.replace('</script', '<\\/script').replace('<script', '\\x3Cscript').replace('<!--', '\\x3C!--')   # so the HTML reader never sees a script tag inside a script
def inline(mm):
    srcname = mm.group(1)
    if srcname == 'game.greybox.js': return '<script data-gb="game">' + safe(game_text) + '</script>'
    if srcname == 'game.js': return ('<script data-gb="code">' + safe(game_js) + '</script>') if game_js.strip() else ''
    p = pick(srcname)
    if not p.exists(): return ''
    tag = {'vendor/three.min.js': 'three', 'vendor/GLTFLoader.js': 'gltf', 'greybox.js': 'engine'}.get(srcname, 'lib')
    return '<script data-gb="' + tag + '">' + safe(p.read_text()) + '</script>'
page = re.sub(r'<script src="([^"]+)"[^>]*></script>', inline, index)
head = re.search(r'<head>(.*?)</head>', page, re.S).group(1)
body = page[page.index('<body>') + 6:page.rindex('</body>')]   # the last one: the engine's own code holds these words too
head = re.sub(r'<meta charset[^>]*>\s*|<meta name="viewport"[^>]*>\s*|<title>.*?</title>\s*', '', head, flags=re.S)
esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;')
out_text = '<title>' + esc(title) + '</title>\n<meta charset="utf-8">\n' + head.strip() + '\n' + body.strip() + '\n'
out = pathlib.Path(out_arg) if out_arg else folder / 'artifact.html'
out.write_text(out_text)

size = len(out_text.encode())
print('wrote', out, '(%.1f MB, one file, nothing to publish beside it)' % (size / 1e6))
if inlined: print('inlined', len(inlined), 'files:', ', '.join('%s (%d KB)' % (n, b // 1024) for n, b in inlined))
for n, b in too_big: print('NOT inlined (over 4 MB):', n, '- make it smaller, or publish it beside the page with the files option')
if size > 15.5e6: print('TOO BIG: an artifact page is at most 16 MB'); problems.append(('page', 0, 'over 16 MB', 'smaller files', ''))
if problems:
    print('\n%d thing(s) in the game\'s code will not work in an artifact:' % len(problems))
    for name, n, why, fix, line in problems: print('  %s:%d  %s -> %s\n      %s' % (name, n, why, fix, line))
    sys.exit(1)
online = bool(game and (game.get('modules') or {}).get('online'))
print('artifact ready: publish', out, 'with capabilities ' + ('{"downloads": true, "room": {}}  (online play: friends must be signed in and invited to the artifact)' if online else '{"downloads": true}'))
