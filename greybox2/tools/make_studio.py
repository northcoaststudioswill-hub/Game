#!/usr/bin/env python3
"""Makes studio.html (the Greybox studio: describe a game, build it, preview it, save it as one HTML file) from
   index.html. The page loads the game made last on this device, or a small starter game. With --artifact OUT it also
   writes the page body for publishing as a Claude artifact (vendor/ and greybox.js published beside it)."""
import pathlib, re, sys, json
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'index.html').read_text()
starter = {'format': 1, 'title': 'Greybox Studio', 'hero': {'body': 'man'}, 'things': [], 'missions': [], 'triggers': []}
boot = ('(function(){var g=null;try{g=JSON.parse(localStorage.getItem("greybox2-studio-current")||"null");}catch(e){}'
        'if(!g||typeof g!=="object")g=' + json.dumps(starter) + ';g.modules=Object.assign({},g.modules,{studio:true,pitch:true});'
        'window.GREYBOX_GAME=g;})();')
inline = '<script>' + boot + '</script>'
page = src.replace('<script src="game.greybox.js" onerror="void 0"></script>', inline).replace('<script src="game.js" onerror="void 0"></script>\n', '')
page = re.sub(r'<title>.*?</title>', '<title>Greybox Studio</title>', page, flags=re.S)
assert inline in page, 'index.html changed: no game file script to replace'
(root / 'studio.html').write_text(page)
print('studio.html written')
if len(sys.argv) > 2 and sys.argv[1] == '--artifact':
    head = re.search(r'<head>(.*?)</head>', page, re.S).group(1)
    body = re.search(r'<body>(.*?)</body>', page, re.S).group(1)
    head = re.sub(r'<meta charset[^>]*>\s*', '', head)
    head = re.sub(r'<meta name="viewport"[^>]*>\s*', '', head)
    out = '<title>Greybox Studio</title>\n' + re.sub(r'<title>.*?</title>\s*', '', head, flags=re.S).strip() + '\n' + body.strip() + '\n'
    pathlib.Path(sys.argv[2]).write_text(out)
    print('artifact page written to', sys.argv[2])
