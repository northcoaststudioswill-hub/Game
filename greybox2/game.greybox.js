/* The game file: everything about this game that an app can edit (title, hero, cast, world, settings). Plain data,
   so it opens from disk. The character builder (Character, or B) saves into it; kit.gameFile() gives it back as text. */
window.GREYBOX_GAME = {
 "format": 1,
 "title": "Greybox 2",
 "hero": {
  "body": "woman"
 },
 "cast": {},
 "modules": {},
 "settings": {},
 "things": [
  {
   "type": "ramp",
   "at": [
    4,
    0,
    6
   ],
   "size": [
    4,
    1.5,
    3
   ],
   "dir": "+x"
  },
  {
   "type": "box",
   "at": [
    8,
    0,
    6
   ],
   "size": [
    4,
    1.5,
    4
   ],
   "color": "#9aa0a7"
  },
  {
   "type": "box",
   "at": [
    -6,
    0,
    8
   ],
   "size": [
    4,
    4,
    1
   ],
   "climb": true
  },
  {
   "type": "box",
   "at": [
    0,
    0,
    14
   ],
   "size": [
    8,
    2.4,
    4
   ]
  },
  {
   "type": "box",
   "at": [
    -3,
    0,
    -6
   ],
   "size": [
    3,
    0.9,
    1.2
   ],
   "color": "#c7ab8a"
  },
  {
   "type": "pole",
   "at": [
    -12,
    0,
    -4
   ],
   "height": 6
  },
  {
   "type": "bar",
   "at": [
    -16,
    2.4,
    -10
   ],
   "length": 3,
   "alongX": true
  },
  {
   "type": "ladder",
   "at": [
    12,
    0,
    12.45
   ],
   "height": 4,
   "alongX": true
  },
  {
   "type": "box",
   "at": [
    12,
    0,
    14
   ],
   "size": [
    3,
    4,
    3
   ]
  },
  {
   "type": "zipline",
   "from": [
    12,
    6.06,
    14
   ],
   "to": [
    -10,
    2.4,
    22
   ]
  },
  {
   "type": "trampoline",
   "at": [
    -14,
    0,
    6
   ],
   "size": [
    3,
    0.4,
    3
   ]
  },
  {
   "type": "box",
   "at": [
    -19,
    0,
    6
   ],
   "size": [
    3,
    6,
    3
   ]
  },
  {
   "type": "pool",
   "area": [
    20,
    10,
    34,
    30
   ],
   "depth": 4
  },
  {
   "type": "mover",
   "size": [
    3,
    0.3,
    3
   ],
   "from": [
    16,
    0,
    -8
   ],
   "to": [
    16,
    5,
    -8
   ],
   "period": 10,
   "wait": 2
  },
  {
   "type": "prop",
   "kind": "crate",
   "at": [
    2.5,
    0,
    2
   ]
  },
  {
   "type": "prop",
   "kind": "beachball",
   "at": [
    -2.5,
    0,
    3
   ]
  },
  {
   "type": "prop",
   "kind": "crate",
   "at": [
    -1,
    0,
    -16
   ]
  },
  {
   "type": "prop",
   "kind": "crate",
   "at": [
    0,
    0,
    -16
   ]
  },
  {
   "type": "prop",
   "kind": "crate",
   "at": [
    1,
    0,
    -16
   ]
  },
  {
   "type": "prop",
   "kind": "crate",
   "at": [
    -0.5,
    0.9,
    -16
   ]
  },
  {
   "type": "prop",
   "kind": "crate",
   "at": [
    0.5,
    0.9,
    -16
   ]
  },
  {
   "type": "prop",
   "kind": "crate",
   "at": [
    0,
    1.8,
    -16
   ]
  },
  {
   "type": "prop",
   "kind": "bigcrate",
   "at": [
    -8,
    0,
    -14
   ]
  },
  {
   "type": "prop",
   "kind": "bigcrate",
   "at": [
    -11,
    0,
    -14
   ]
  },
  {
   "type": "prop",
   "kind": "bowlingball",
   "at": [
    22,
    0,
    -20
   ]
  },
  {
   "type": "pins",
   "at": [
    30,
    -20
   ]
  },
  {
   "type": "dominoes",
   "from": [
    -30,
    -26
   ],
   "count": 24
  },
  {
   "type": "seesaw",
   "at": [
    -24,
    1,
    -2
   ]
  },
  {
   "type": "wreckingball",
   "at": [
    0,
    9.6,
    -30
   ]
  },
  {
   "type": "seat",
   "kind": "bench",
   "at": [
    -6,
    0,
    2
   ],
   "yaw": 1.5708
  },
  {
   "type": "seat",
   "kind": "chair",
   "at": [
    26,
    0,
    4
   ],
   "yaw": 3.1416
  },
  {
   "type": "box",
   "at": [
    -22,
    8,
    16
   ],
   "size": [
    10,
    0.3,
    0.4
   ],
   "color": "#7b8189"
  },
  {
   "type": "box",
   "at": [
    -27.2,
    0,
    16
   ],
   "size": [
    0.4,
    8,
    0.4
   ],
   "color": "#7b8189"
  },
  {
   "type": "box",
   "at": [
    -16.8,
    0,
    16
   ],
   "size": [
    0.4,
    8,
    0.4
   ],
   "color": "#7b8189"
  },
  {
   "type": "rope",
   "at": [
    -25.5,
    8,
    16
   ],
   "length": 6
  },
  {
   "type": "rope",
   "at": [
    -22,
    8,
    16
   ],
   "length": 6
  },
  {
   "type": "rope",
   "at": [
    -18.5,
    8,
    16
   ],
   "length": 6
  },
  {
   "type": "box",
   "at": [
    -30,
    0,
    16
   ],
   "size": [
    3,
    2.5,
    3
   ]
  },
  {
   "type": "box",
   "at": [
    -14,
    0,
    16
   ],
   "size": [
    3,
    2.5,
    3
   ]
  }
 ],
 "missions": [],
 "triggers": []
};
