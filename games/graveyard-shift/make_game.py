#!/usr/bin/env python3
"""Graveyard Shift: builds game.greybox.js from the prompter's village (base.pitch.json, made by kit.pitchToGame,
seed 7) plus this game's own design. Run it after changing anything here:  python3 make_game.py
heights.json holds the ground height at the hand-placed spots (written by tests/probe in the engine; see README)."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
g = json.load(open(os.path.join(here, 'base.pitch.json')))
try: H = json.load(open(os.path.join(here, 'heights.json')))
except Exception: H = {}
h = lambda k: H.get(k, 0)

g['title'] = 'Graveyard Shift'
g.pop('pitch', None)
g['menus'] = {'subtitle': 'Odd jobs by day. Odder ones after dark.',
              'credits': ['A North Coast game', 'Built on Greybox 2', 'Village laid out by the Greybox prompter', 'Every shape is earned']}
g['modules'].update({'playmode': True, 'health': False, 'dog': True, 'flow': True, 'menus': True, 'sidepanel': True})
g['daynight'] = {'hour': 16.5, 'run': True, 'dayMinutes': 18}
g['weather'] = {'now': 'clear', 'change': True, 'kinds': ['clear', 'cloudy', 'fog'], 'every': [150, 320]}
g['music'] = {'play': 'lantern', 'ambience': [{'kind': 'birds', 'volume': 0.5}, {'kind': 'wind', 'volume': 0.3}]}
g.pop('post', None)                       # the comic screen look made dusk too dark to read; toon bands stay
g['toon'] = True
g['walkers'] = {'dressed': True}                 # villagers in clothes, not skeletons
g['creatures'] = {'fur': True}                   # Mochi and every shape she takes, in fur and feathers
g['playmode'] = {'hide': ['power', 'lock', 'bossMove', 'aim', 'throw', 'itemNext', 'skill', 'callMount', 'wheel', 'report']}
g['haze'] = {'density': 0.35}
g['travel'] = {'fast': True, 'compass': True}
g['abilities'] = {'shifts': [], 'forms': [], 'powers': []}      # nothing is given: every shape is earned
g['hero']['name'] = 'Odd-Jobber'

# ---- the world: keep the generated village, clear room for the hand-made places
YARD = [24, 16, 36, 28]                   # the Watch yard (walled)
TOWER = (34.5, -3.5)                      # the bell tower on the east plaza
POLE = (-12, -36.5)                       # the weathervane pole on the market square
ROCK = (25, -37)                          # the rock in the north-east lake
GARDEN = (-15.5, 27)                      # the herb garden: the first lantern

T = g['things']
terrain = next(t for t in T if t['type'] == 'terrain')
terrain['flats'] += [[YARD[0] - 3, YARD[1] - 3, YARD[2] + 3, YARD[3] + 3]]
def near(t, x0, z0, x1, z1):
    a = t.get('at');  return a and x0 <= a[0] <= x1 and z0 <= a[-1] <= z1
T[:] = [t for t in T if not (t['type'] in ('tree', 'piece', 'prop') and (near(t, 20, 12, 40, 32) or near(t, 31, -7, 38, 1) or near(t, -15, -39, -9, -34)))]
T[:] = [t for t in T if not (t['type'] == 'pickup' and t['what'] == 'herb')]
T[:] = [t for t in T if t['type'] != 'npc' and t['type'] != 'dog' and t['type'] != 'signpost']

for t in T:
    if t['type'] == 'checkpoint': t['at'] = [-2.5, 0, -2.5]      # not on the spot she starts on: its beacon sat on her head

# Real trees instead of the old grey ones, and flowers, rocks and bushes round the edges
KINDS = ['oak', 'round', 'birch', 'oak', 'pine', 'round']
for i, t in enumerate(T):
    if t['type'] == 'tree':
        a = t['at']; T[i] = {'type': 'plant', 'kind': KINDS[i % len(KINDS)], 'at': [a[0], a[-1]], 'seed': i, 'size': 1.1 + (i % 3) * 0.15}
T += [{'type': 'scatter', 'biome': 'meadow', 'area': [-40, -40, 40, 40], 'density': 0.5, 'seed': 4,
       'keep': [[-6, -6, 8, 8], [YARD[0] - 10, YARD[1] - 3, YARD[2] + 3, YARD[3] + 3], [-15, -39, 5, -24], [30, -8, 38, 2], [18, -42, 32, -30]]}]

# The festival square at the crossroads: a fountain, stalls, benches, and five empty lantern posts that light up
# one by one as the lanterns come home (game.js hangs them)
SQ = (-1, -13)
T += [{'type': 'square', 'area': [SQ[0] - 5, SQ[1] - 4, SQ[0] + 5, SQ[1] + 4], 'middle': 'fountain', 'stalls': 2, 'material': 'cobble'},
      {'type': 'decor', 'kind': 'barrels', 'at': [SQ[0] - 6.2, SQ[1] + 3]}, {'type': 'decor', 'kind': 'crates', 'at': [SQ[0] + 6.2, SQ[1] - 3]},
      {'type': 'decor', 'kind': 'cart', 'at': [SQ[0] + 6.5, SQ[1] + 3.5], 'yaw': 1.2},
      {'type': 'decor', 'kind': 'flowerbed', 'at': [4, 6]}, {'type': 'decor', 'kind': 'well', 'at': [-8, 2]},
      {'type': 'decor', 'kind': 'beehive', 'at': [-20, 29]}, {'type': 'decor', 'kind': 'scarecrow', 'at': [22, 1]},
      {'type': 'decor', 'kind': 'campfire', 'at': [14, -24]}, {'type': 'decor', 'kind': 'tent', 'at': [11, -26], 'yaw': 0.6},
      {'type': 'decor', 'kind': 'mailbox', 'at': [3, -2]}, {'type': 'decor', 'kind': 'haybale', 'at': [20, 8]}]
for i, ang in enumerate([0, 1.257, 2.513, 3.770, 5.027]):
    import math
    T.append({'type': 'box', 'at': [round(SQ[0] + 6.8 * math.sin(ang), 2), 0, round(SQ[1] + 5.6 * math.cos(ang), 2)], 'size': [0.18, 2.6, 0.18], 'color': '#3c3a38', 'id': 'post%d' % i})
g['festival'] = {'square': list(SQ)}

x0, z0, x1, z1 = YARD
yg = h('yard')                            # the yard's ground
W, TH = 3.6, 0.8                          # wall height, thickness
wall = lambda x, z, w, d, y=0, hh=W: {'type': 'box', 'at': [x, yg + y, z], 'size': [w, hh, d], 'color': '#8d8a84', 'material': 'stone'}
cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
T += [
    wall(cx, z0, x1 - x0 + TH, TH), wall(cx, z1, x1 - x0 + TH, TH), wall(x1, cz, TH, z1 - z0 - TH),
    # the west wall has a drain: a gap 0.45 m high under a short stretch. Too low for a person, fine for a rat.
    wall(x0, (z0 + 20.6) / 2, TH, 20.6 - z0 - TH / 2 + 0.4), wall(x0, (23.4 + z1) / 2, TH, z1 - 23.4 - TH / 2 + 0.4),
    wall(x0, 22, TH, 2.8, 0.45, W - 0.45),
    {'type': 'box', 'at': [cx, yg, cz], 'size': [1.4, 0.9, 1.4], 'color': '#7a5a3a', 'material': 'wood'},
    {'type': 'pickup', 'what': 'lantern', 'at': [cx, yg + 1.5, cz], 'id': 'lantern-yard'},
    {'type': 'lamp', 'at': [x0 + 2.5, z0 + 2.5]}, {'type': 'lamp', 'at': [x1 - 2.5, z1 - 2.5]},
    {'type': 'tallgrass', 'area': [x0 - 9, 18, x0 - 1.2, 26], 'height': 1.1},
    {'type': 'crew', 'role': 'scout', 'at': [x0 - 2.5, yg, z0 - 2.5], 'item': 'baton',
     'route': [[x0 - 2.5, z0 - 2.5], [x1 + 2.5, z0 - 2.5], [x1 + 2.5, z1 + 2.5], [x0 - 2.5, z1 + 2.5]]},
    {'type': 'crew', 'role': 'scout', 'at': [x1 - 2, yg, z1 - 2], 'item': 'baton',
     'route': [[x1 - 2, z1 - 2], [x0 + 2, z1 - 2], [x0 + 2, z0 + 2], [x1 - 2, z0 + 2]]},
    {'type': 'crew', 'role': 'tech', 'at': [cx + 3, yg, cz - 3], 'route': [[cx + 3, cz - 3], [cx - 3, cz + 3]]},
    # the bell tower: smooth stone, no handholds (the cap is no wider than the tower, so a climber can pull over the top)
    {'type': 'box', 'at': [TOWER[0], h('tower'), TOWER[1]], 'size': [3, 12, 3], 'color': '#a39c90', 'material': 'stone'},
    {'type': 'box', 'at': [TOWER[0], h('tower') + 12, TOWER[1]], 'size': [3, 0.3, 3], 'color': '#6d5a48', 'material': 'wood'},
    {'type': 'pickup', 'what': 'lantern', 'at': [TOWER[0], h('tower') + 13.2, TOWER[1]], 'id': 'lantern-tower'},
    # the weathervane: a lantern on a platform on a very tall pole over the market. Only wings get there.
    {'type': 'box', 'at': [POLE[0], h('pole'), POLE[1]], 'size': [0.35, 14, 0.35], 'color': '#3c3a38'},
    {'type': 'box', 'at': [POLE[0], h('pole') + 14, POLE[1]], 'size': [5, 0.3, 5], 'color': '#6d5a48', 'material': 'wood'},
    {'type': 'pickup', 'what': 'lantern', 'at': [POLE[0], h('pole') + 15.3, POLE[1]], 'id': 'lantern-vane'},
    # the lake rock: three rough tiers anyone can climb, and a slipway out of the water on the shore side
    {'type': 'box', 'at': [ROCK[0], -9.6, ROCK[1]], 'size': [7, 9.7, 7], 'color': '#8a8f8a', 'material': 'stone', 'rough': True},
    {'type': 'box', 'at': [ROCK[0], 0.1, ROCK[1]], 'size': [4.6, 3, 4.6], 'color': '#8a8f8a', 'material': 'stone', 'rough': True},
    {'type': 'box', 'at': [ROCK[0], 3.1, ROCK[1]], 'size': [2.6, 2.6, 2.6], 'color': '#9a9f98', 'material': 'stone', 'rough': True},
    {'type': 'ramp', 'at': [ROCK[0], -1.5, ROCK[1] + 5], 'size': [2.6, 1.6, 3], 'dir': '-z', 'color': '#7a5a3a'},
    {'type': 'pickup', 'what': 'lantern', 'at': [ROCK[0], 6.7, ROCK[1]], 'id': 'lantern-rock'},
    # the first lantern, in the herb garden, and the herbs themselves
    {'type': 'pickup', 'what': 'lantern', 'at': [GARDEN[0], 0, GARDEN[1]], 'id': 'lantern-garden'},
    {'type': 'pickup', 'what': 'herb', 'at': [-19, 0, 23]}, {'type': 'pickup', 'what': 'herb', 'at': [-12, 0, 30]},
    {'type': 'pickup', 'what': 'herb', 'at': [-17, 0, 31]}, {'type': 'pickup', 'what': 'herb', 'at': [-11, 0, 23.5]},
    # cheese for the pantry job
    {'type': 'pickup', 'what': 'cheese', 'at': [-9, 0, -30]}, {'type': 'pickup', 'what': 'cheese', 'at': [1, 0, -34]},
    {'type': 'pickup', 'what': 'cheese', 'at': [20, 0, -2]}, {'type': 'pickup', 'what': 'cheese', 'at': [-2, 0, -18]},
    {'type': 'signpost', 'at': [5, 0, 3], 'name': 'Crossroads'}, {'type': 'signpost', 'at': [-21, 21], 'name': 'Herb Garden'},
    {'type': 'signpost', 'at': [-14.5, -31], 'name': 'Market'}, {'type': 'signpost', 'at': [16, -8], 'name': 'Orchard'},
    {'type': 'signpost', 'at': [31, 1.5], 'name': 'Bell Tower'}, {'type': 'signpost', 'at': [19, 22], 'name': 'Watch Yard'},
    {'type': 'signpost', 'at': [19, -25], 'name': 'Lakeside'},
    {'type': 'npc', 'name': 'Granny Oak', 'design': 'elder1', 'dialogue': 'granny', 'at': [3.8, 3.12, 2.8], 'color': '#6c4a9c'},
    {'type': 'npc', 'name': 'Corin', 'design': 'merchant2', 'dialogue': 'corin', 'at': [-1.8, 3.12, 3.8], 'color': '#3d6fb0'},
    {'type': 'npc', 'name': 'Captain Dunmore', 'design': 'merchant2', 'dialogue': 'captain', 'at': [20.5, yg, 19], 'yaw': -1.57, 'color': '#b0443d'},
    {'type': 'dog', 'name': 'Mochi', 'species': 'shiba', 'size': 1, 'at': [2, 3.12, 1.5]},
]

g['economy'] = {'currency': 'Coins', 'start': 0, 'goods': {
    'lantern': {'label': 'Festival lantern', 'price': 0, 'color': '#ffc24a'},
    'cheese': {'label': 'Cheese', 'price': 3, 'color': '#f2d04b'},
    'herb': {'label': 'Herb', 'price': 2, 'color': '#6fbf5a'},
    'potion': {'label': 'Potion', 'price': 10, 'heal': 40, 'color': '#ff5a7a'}}}

g['quests'] = [
 {'id': 'lanterns', 'title': 'The five lanterns',
  'text': 'The Watch took the festival lanterns and put them where no person could reach. Good thing about that wording.',
  'goals': [{'collect': 'lantern', 'n': 5, 'text': 'Bring back the lanterns'}],
  'reward': {'money': 50, 'toast': 'All five lanterns are home. The festival is on.'}},
 {'id': 'gooddog', 'title': 'Good dog', 'text': 'Mochi has opinions about you. Improve them.',
  'goals': [{'event': 'petted', 'n': 3, 'text': 'Pet Mochi'}],
  'reward': {'unlock': ['form:shiba'], 'toast': 'Mochi showed you how. Shape earned: Shiba (Transform)'}},
 {'id': 'pantry', 'title': 'Pantry raid', 'after': 'gooddog',
  'text': 'Somebody small has been leaving notes. They want cheese, and they pay in secrets.',
  'goals': [{'collect': 'cheese', 'n': 3, 'text': 'Find cheese around the village'}],
  'reward': {'unlock': ['form:rat'], 'toast': 'The rats are impressed. Shape earned: Rat. Rats fit under things.'}},
 {'id': 'herbs', 'title': 'Gecko tonic', 'auto': False,
  'text': 'Corin brews something sticky out of garden herbs.',
  'goals': [{'collect': 'herb', 'n': 3, 'text': 'Pick herbs in the herb garden'}],
  'reward': {'money': 10, 'unlock': ['shift:grip'], 'toast': 'Your fingers feel wrong, in a useful way. Earned: Gecko grip (Shift)'}},
 {'id': 'valley', 'title': 'Know the valley',
  'text': 'Walk it before you fly it. Find the signposts.',
  'goals': [{'event': 'placeFound', 'n': 6, 'text': 'Find signposts around the valley'}],
  'reward': {'unlock': ['form:eagle'], 'toast': 'You know every roof from below. Shape earned: Eagle'}},
 {'id': 'errands', 'title': 'Actual job', 'after': 'gooddog',
  'text': 'You were hired to do odd jobs. Do two for the villagers on the paths.',
  'goals': [{'event': 'errandDone', 'n': 2, 'text': 'Finish errands for villagers'}],
  'reward': {'money': 15, 'unlock': ['shift:legs'], 'toast': 'Paid, and light on your feet. Earned: Cat legs (Shift)'}},
]
g['flow'] = {'win': 'quest:lanterns', 'winText': 'Five lanterns lit over Lantern Hollow. The Watch is filing a report about a very large bird.'}
g['achievements'] = [
 {'id': 'first', 'title': 'First light', 'text': 'Bring back a lantern.', 'when': {'stat': 'collected', 'n': 1}},
 {'id': 'clockout', 'title': 'Clocked out', 'text': 'Put a member of the Watch on the ground.', 'when': {'event': 'crewDown'}},
 {'id': 'netted', 'title': 'Occupational hazard', 'text': 'Get caught in a Watch net.', 'when': {'event': 'netted'}},
 {'id': 'fetch', 'title': 'Team player', 'text': 'Play fetch with Mochi.', 'when': {'event': 'fetched'}},
]
g['dialogues'] = {
 'granny': {'start': 'hello', 'nodes': {
  'hello': {'text': 'You are the new odd-jobber. Good. The job is odd.', 'choices': [
    {'text': 'What is the job?', 'goto': 'job'},
    {'text': 'How do I earn a shape?', 'goto': 'shapes'},
    {'text': 'Where are the lanterns?', 'goto': 'where'},
    {'text': 'Back to work.'}]},
  'job': {'text': 'The Watch locked up our five festival lanterns. They said no person could reach them.', 'next': 'job2'},
  'job2': {'text': 'I hired you because I heard you are not always a person. Bring them home.'},
  'shapes': {'text': 'Nobody hands you one. The dog teaches you if it likes you. The rats trade. The valley shows you the rest.', 'next': 'shapes2'},
  'shapes2': {'text': 'And talk to Corin. His tonic makes fingers stick to walls. He calls it a side effect.'},
  'where': {'text': 'Herb garden, the lake rock, the bell tower, the market weathervane, and inside the Watch yard.', 'next': 'where2'},
  'where2': {'text': 'The Watch only chase what they see. Change shape where they cannot see you.'}}},
 'corin': {'start': 'hello', 'nodes': {
  'hello': {'text': 'Corin. I sell things. Some of them work.', 'choices': [
    {'text': 'Granny says you make a tonic.', 'goto': 'herbs', 'if': {'quest': 'herbs', 'state': 'hidden'}},
    {'text': 'About that tonic.', 'goto': 'wait', 'if': {'quest': 'herbs', 'state': 'active'}},
    {'text': 'My hands are sticky.', 'goto': 'thanks', 'if': {'quest': 'herbs', 'state': 'done'}},
    {'text': 'Show me what you sell.', 'do': [{'openShop': 'Trader'}]},
    {'text': 'Bye.'}]},
  'herbs': {'text': 'Three herbs from the garden down the south-west path. You pick, I brew, you climb.', 'do': [{'startQuest': 'herbs'}]},
  'wait': {'text': 'Three herbs. The garden is past the signpost. I will be here, not climbing.'},
  'thanks': {'text': 'Working as intended. Do not shake hands with anyone for a week.'}}},
 'captain': {'start': 'hello', 'nodes': {
  'hello': {'text': 'Captain Dunmore, Hollow Watch. The yard is closed. The lanterns are evidence.', 'choices': [
    {'text': 'Evidence of what?', 'goto': 'what'},
    {'text': 'Nice wall.', 'goto': 'wall'},
    {'text': 'Seen any large animals?', 'goto': 'animals'},
    {'text': 'Leaving.'}]},
  'what': {'text': 'Of a festival. Unlicensed joy. We take it seriously.'},
  'wall': {'text': 'Three and a half metres, no handholds. The only gap is the drain and nothing bigger than a rat fits. Why do you ask?'},
  'animals': {'text': 'A dog. A suspicious dog. If you see anyone turn into anything, you tell my scouts. They love running.'}}},
}
g['scenes'] = {'intro': {'shots': [
  {'cam': [26, 22, 30], 'look': [0, 2, 0], 'time': 4, 'lines': [{'who': 'Granny Oak', 'text': 'Lantern Hollow. Festival in a week, and not one lantern left.'}]},
  {'cam': [33, 9, 10], 'look': [30, 2, 22], 'time': 4, 'lines': [{'who': 'Granny Oak', 'text': 'The Watch locked them away. Said no person could reach them.'}]},
  {'cam': [6, 4, 8], 'look': [1, 1.4, 1], 'time': 4, 'lines': [{'who': 'Granny Oak', 'text': 'So I hired someone who is not always a person. Come and see me.'}]}]}}
g['triggers'] = []   # the intro plays from game.js on New game, not behind the title card
g['tutorial'] = {'tips': [
  {'id': 'granny', 'text': 'Talk to Granny Oak by the stall. She is the one paying you.', 'button': 'interact', 'when': {'start': True}, 'until': {'event': 'talkStart'}},
  {'id': 'shapes', 'text': 'New shapes are under Transform. The Watch chase anything they see change.', 'when': {'event': 'questDone'}}]}

out = 'window.GREYBOX_GAME = ' + json.dumps(g, indent=1) + ';\n'
open(os.path.join(here, 'game.greybox.js'), 'w').write(out)
print('wrote game.greybox.js:', len(T), 'things,', len(g['quests']), 'quests')
