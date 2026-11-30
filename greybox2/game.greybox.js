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
  },
  {
   "type": "breakable",
   "at": [
    30,
    0,
    -27
   ],
   "size": [
    2,
    2.2,
    0.2
   ],
   "material": "glass"
  },
  {
   "type": "breakable",
   "at": [
    34,
    0,
    -27
   ],
   "size": [
    2,
    1,
    0.3
   ],
   "material": "wood"
  },
  {
   "type": "switch",
   "at": [
    29,
    0,
    -33
   ],
   "yaw": 1.5708,
   "id": "lift1"
  },
  {
   "type": "lift",
   "at": [
    33,
    -33
   ],
   "size": [
    3,
    3
   ],
   "from": 0,
   "to": 4,
   "switch": "lift1"
  },
  {
   "type": "key",
   "name": "red",
   "at": [
    37,
    0,
    -37
   ]
  },
  {
   "type": "door",
   "at": [
    26,
    -36
   ],
   "lock": "red",
   "alongX": false,
   "id": "red-door"
  },
  {
   "type": "item",
   "item": "bat",
   "at": [
    1.5,
    0,
    -2
   ]
  },
  {
   "type": "item",
   "item": "bow",
   "at": [
    -1.5,
    0,
    -2
   ]
  },
  {
   "type": "item",
   "item": "rope",
   "at": [
    0,
    0,
    -3
   ]
  },
  {
   "type": "item",
   "item": "shield",
   "at": [
    2.5,
    0,
    -3.5
   ]
  },
  {
   "type": "item",
   "item": "nunchucks",
   "at": [
    -2.5,
    0,
    -3.5
   ]
  },
  {
   "type": "box",
   "at": [
    -34,
    0,
    -12
   ],
   "size": [
    4,
    7,
    4
   ],
   "rough": true
  },
  {
   "type": "character",
   "design": {
    "species": "shiba",
    "name": "Shiba"
   },
   "at": [
    3,
    0,
    3
   ],
   "brain": "wander"
  },
  {
   "type": "character",
   "design": {
    "species": "spider",
    "name": "Spider"
   },
   "at": [
    -30,
    0,
    30
   ],
   "brain": "skittish"
  },
  {
   "type": "character",
   "design": {
    "species": "eagle",
    "name": "Eagle"
   },
   "at": [
    -34,
    7,
    -12
   ],
   "brain": "soar"
  },
  {
   "type": "character",
   "design": {
    "species": "snake",
    "name": "Snake"
   },
   "at": [
    17,
    0,
    6
   ],
   "brain": "coil"
  },
  {
   "type": "checkpoint",
   "at": [
    2,
    0,
    -1
   ],
   "name": "Start",
   "id": "start"
  }
 ],
 "missions": [
  {
   "id": "errand",
   "title": "First errand",
   "giver": [
    -4,
    0,
    -1
   ],
   "steps": [
    {
     "text": "Hear the briefing",
     "lines": [
      {
       "who": "Radio",
       "text": "There's a red key in the far corner. Bring it back."
      },
      {
       "who": "me",
       "text": "On it."
      }
     ]
    },
    {
     "text": "Find the red key",
     "goal": {
      "key": "red"
     }
    },
    {
     "text": "Open the red door",
     "goal": {
      "reach": [
       26,
       0,
       -36
      ],
      "radius": 2.5
     }
    },
    {
     "text": "Pull the lift lever",
     "goal": {
      "switch": "lift1"
     }
    }
   ]
  }
 ],
 "triggers": [
  {
   "when": {
    "switch": "lift1",
    "on": true
   },
   "do": [
    {
     "toast": "The lift is going up"
    }
   ]
  },
  {
   "when": {
    "missionDone": "errand"
   },
   "do": [
    {
     "dialogue": [
      {
       "who": "Radio",
       "text": "Nice work."
      }
     ]
    }
   ]
  }
 ],
 "arcade": {
  "id": "greybox-2",
  "tagline": "The skeleton engine: movement, powers, the city, and tools to build games with.",
  "desc": "The rebuilt greybox engine. A skeleton hero runs, climbs, swims, swings on ropes and ziplines, fights with lock-on and druid powers, shapeshifts into six creatures and rides the flying ocelot. Build in the game itself: the level editor (made for a phone), missions and triggers from menus, characters' routes, cutscenes, and ghost replays.",
  "status": "Engine playground \u00b7 movement, powers, editors",
  "play": "Phone, keyboard and mouse, or Xbox controller",
  "shelves": [
   "action",
   "phone",
   "prototypes"
  ]
 }
};
