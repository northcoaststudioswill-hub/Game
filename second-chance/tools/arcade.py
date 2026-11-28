#!/usr/bin/env python3
"""Stages a new SECOND CHANCE build for the North Coast Arcade.

The arcade is a Claude artifact that holds every game as plain files, plus two records of what it holds:
hub/built.js (where each game came from) and hub/published.json (a hash of every file). This script takes the
arcade's own copies of those two records and its page, swaps in this game and nothing else, and writes the
three files to publish plus the page body to publish them with. It does not publish: RELEASE.md says how.

  python3 second-chance/tools/arcade.py --live DIR --out DIR

  --live   a folder holding the arcade's current index.html, hub/built.js and hub/published.json
           (the Artifact tool's read action saves them in that shape)
  --out    where to write page.html, games/second-chance/index.html, hub/built.js, hub/published.json

It stops, changing nothing, if the game is not built from the committed source, if the arcade's records are in a
shape it does not know, or if the arcade already holds this build.
"""
import argparse, datetime, hashlib, json, pathlib, re, subprocess, sys

GAME = 'second-chance'
PATH = 'games/second-chance/index.html'
HISTORY = 9          # the arcade's dev tab shows this many changes per game
HEAD = 'window.BUILT = '

here = pathlib.Path(__file__).resolve().parent.parent        # second-chance/
repo = here.parent


def stop(why):
    sys.exit('arcade.py: ' + why)


def git(*args):
    return subprocess.run(['git', '-C', str(repo), *args], check=True, capture_output=True, text=True).stdout.strip()


def short(data):
    return hashlib.sha256(data).hexdigest()[:20]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--live', required=True, type=pathlib.Path)
    ap.add_argument('--out', required=True, type=pathlib.Path)
    a = ap.parse_args()

    # the build must be the committed one, made from the committed source
    if git('status', '--porcelain', '--', GAME):
        stop('second-chance/ has uncommitted changes. Build, test and commit first, so the arcade names a real commit.')
    game = (here / 'index.html').read_bytes()
    shell = (here / 'src/shell.html').read_text(encoding='utf8')
    built = re.sub(r'/\*@include ([\w./-]+)\*/',
                   lambda m: (here / 'src' / m.group(1)).read_text(encoding='utf8').rstrip('\n'), shell)
    if built.encode('utf8') != game:
        stop('second-chance/index.html is not what build.py makes from src/. Run build.py, test and commit.')
    version = re.search(r"V: *'([\d.]+)'", built)
    version = version.group(1) if version else '?'

    # the commit that last changed the build itself, so a later commit to docs or tests does not look like a release
    commit = git('log', '-1', '--format=%H', '--', GAME + '/index.html')
    updated = git('log', '-1', '--format=%ad', '--date=short', '--', GAME + '/index.html')
    branch = git('rev-parse', '--abbrev-ref', 'HEAD')
    history = [line.split('|', 1) for line in
               git('log', '-%d' % HISTORY, '--format=%ad|%s', '--date=short', '--', GAME + '/index.html').splitlines()]

    # the arcade's records, as it holds them now
    src = (a.live / 'hub/built.js').read_text(encoding='utf8')
    if HEAD not in src:
        stop('hub/built.js does not hold "window.BUILT = ": the arcade changed its record. Read its tools/UPDATE.md.')
    cut = src.index(HEAD) + len(HEAD)
    data = json.loads(src[cut:].rstrip().rstrip(';'))
    # whoever wrote the record last may have escaped non-ASCII or not: write it back the way it came
    write = None
    for ea in (True, False):
        w = (lambda e: lambda d: src[:cut] + json.dumps(d, indent=1, ensure_ascii=e) + ';\n')(ea)
        if w(data) == src:
            write = w; break
    if not write:
        stop('hub/built.js does not survive a round trip, so writing it back could change other games. Nothing staged.')
    psrc = (a.live / 'hub/published.json').read_text(encoding='utf8')
    pub = json.loads(psrc)
    pwrite = lambda d: json.dumps(d, indent=0, ensure_ascii=False)
    if pwrite(pub) != psrc or 'files' not in pub:
        stop('hub/published.json is in a shape this script does not know. Nothing staged.')
    if GAME not in data.get('games', {}) or PATH not in pub['files']:
        stop('the arcade does not hold Second Chance yet. Adding a game is the arcade repository\'s job (its catalog).')

    if pub['files'][PATH] == short(game) and data['games'][GAME].get('commit') == commit:
        print('The arcade already holds v%s (%s). Nothing to publish.' % (version, short(game)))
        return

    entry = dict(data['games'][GAME])
    entry.update(repo='game', branch=branch, updated=updated, commit=commit, history=history)
    data['games'][GAME] = entry
    data['collected'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
    data['updated_only'] = [GAME]
    new_built = write(data).encode('utf8')
    pub['files'][PATH] = short(game)
    pub['files']['hub/built.js'] = short(new_built)
    new_pub = pwrite(pub).encode('utf8')

    # the page body: the arcade's own page without the skeleton the artifact service wraps around it
    page = (a.live / 'index.html').read_text(encoding='utf8')
    m = re.search(r'<body[^>]*>\n(.*)\n</body>\s*</html>\s*$', page, flags=re.S | re.I)
    if not m or 'hub/hub.js' not in m.group(1):
        stop('index.html is not the arcade page as the artifact service returns it. Nothing staged.')
    body = m.group(1)

    for rel, blob in ((PATH, game), ('hub/built.js', new_built), ('hub/published.json', new_pub),
                      ('page.html', body.encode('utf8'))):
        f = a.out / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(blob)

    out = a.out.resolve()
    print('Second Chance v%s, commit %s (%s), %d bytes, sha256 %s…' % (version, commit[:7], updated, len(game), short(game)))
    print('Staged in %s. Publish to the arcade twice, in this order, with' % out)
    print('  file_path: %s/page.html   root: %s   (no icon, description or capabilities)' % (out, out))
    print('  1. files: {"%s": "%s"}' % (PATH, PATH))
    print('  2. files: {"hub/built.js": "hub/built.js", "hub/published.json": "hub/published.json"}')
    print('Then read the arcade back: %s must be sha256 %s…, and index.html must be unchanged (%s…).'
          % (PATH, short(game), short(page.encode('utf8'))))


if __name__ == '__main__':
    main()
