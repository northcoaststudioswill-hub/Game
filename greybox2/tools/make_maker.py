#!/usr/bin/env python3
"""Makes maker.html (the Character Maker) from index.html: the same page with the maker switched on and no game file.
   With --artifact OUT it also writes the page body for publishing as a Claude artifact (no html/head/body wrapper:
   the artifact host adds those), which loads vendor/three.min.js and greybox.js published beside it."""
import pathlib, re, sys, json
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'index.html').read_text()
config = {'format': 1, 'title': 'Greybox Character Maker', 'modules': {'maker': True}, 'hero': {'body': 'woman'}, 'things': [], 'missions': [], 'triggers': []}
inline = '<script>window.GREYBOX_GAME = ' + json.dumps(config) + ';</script>'
page = src.replace('<script src="game.greybox.js" onerror="void 0"></script>', inline).replace('<script src="game.js" onerror="void 0"></script>\n', '')
page = re.sub(r'<title>.*?</title>', '<title>Greybox Character Maker</title>', page, flags=re.S)
assert inline in page, 'index.html changed: no game file script to replace'
(root / 'maker.html').write_text(page)
print('maker.html written')
if len(sys.argv) > 2 and sys.argv[1] == '--artifact':
    head = re.search(r'<head>(.*?)</head>', page, re.S).group(1)
    body = re.search(r'<body>(.*?)</body>', page, re.S).group(1)
    head = re.sub(r'<meta charset[^>]*>\s*', '', head)
    head = re.sub(r'<meta name="viewport"[^>]*>\s*', '', head)
    out = '<title>Greybox Character Maker</title>\n' + re.sub(r'<title>.*?</title>\s*', '', head, flags=re.S).strip() + '\n' + body.strip() + '\n'
    pathlib.Path(sys.argv[2]).write_text(out)
    print('artifact page written to', sys.argv[2])
