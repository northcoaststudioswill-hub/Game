/* The game file: everything about this game that an app can edit. Plain data (JSON inside one assignment), so it
   opens from disk. Made and updated by the engine (kit.gameFile()) and by hand. See README.md, "The game file". */
window.GREYBOX_GAME = {
 "format": 1,
 "title": "Greybox 2",
 "modules": {},
 "settings": {},
 "things": [
  { "type": "box", "at": [3, 0, -2], "size": [1, 1, 1], "color": "#bcc1c7" },
  { "type": "box", "at": [3.5, 0, -4], "size": [2, 2, 2], "color": "#bcc1c7" },
  { "type": "ramp", "at": [0.5, 0, 9.2], "size": [3, 2, 6], "dir": "+x" },
  { "type": "box", "at": [6, 0, 9.2], "size": [5, 2, 4] },
  { "type": "box", "at": [-6, 0, 8], "size": [4, 4, 1], "climb": true },
  { "type": "pool", "area": [22, 14, 38, 38], "depth": 7 },
  { "type": "mover", "size": [3, 0.3, 3], "from": [8, 0, -15], "to": [8, 8, -15], "period": 14, "wait": 2 }
 ],
 "missions": [],
 "triggers": []
};
