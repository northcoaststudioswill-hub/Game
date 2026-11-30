  /* ---------------------------------------------------------------- CONTROLS PANEL */
  const CONTROLS = {
    'On foot': [
      ['Move', 'WASD / arrows', 'Left stick', 'Left thumb'],
      ['Look, zoom', 'Drag, mouse wheel', 'Right stick', 'Right thumb'],
      ['Jump', 'Space', 'A', 'JUMP'],
      ['Wall jump', 'Space touching a wall in the air', 'A', 'JUMP'],
      ['Walk / jog', 'Z toggles', 'Tilt the stick a little', 'Push the stick a little'],
      ['Sprint (builds speed)', 'Shift', 'RT', 'SPRINT'],
      ['Double jump', 'Space again in the air', 'A again', 'JUMP again'],
      ['High jump', 'Crouch, then jump', 'B, then A', 'CROUCH, then JUMP'],
      ['Vault a low wall', 'Run at it', 'Run at it', 'Run at it'],
      ['Kong vault over deeper cover', 'Sprint at it', 'Sprint at it', 'Sprint at it'],
      ['Catch a high ledge and hang (shimmy with the stick, up to climb, crouch to drop, back + jump to kick away)', 'Jump at it', 'A at it', 'JUMP at it'],
      ['Lower into a hang off an edge', 'Crouch-walk off it', 'B, then walk off', 'CROUCH, then walk off'],
      ['Wall-run (jump again to kick off)', 'Jump at speed beside a wall', 'A at speed beside a wall', 'JUMP at speed beside a wall'],
      ['Slide straight back into a run', 'Hold W through the slide', 'Hold the stick forward', 'Hold forward'],
      ['Kick', 'F (or Q standing still)', 'RB standing still', 'ROLL standing still'],
      ['Go limp (ragdoll); jump to get up sooner', 'X', 'Click the left stick', 'Flop'],
      ['Transform into the next beast', 'N', 'Hold LB', 'Transform'],
      ['Back to human', 'U', 'Keep transforming', 'Keep transforming'],
      ['Crouch', 'C', 'B', 'CROUCH'],
      ['Slide', 'C while sprinting', 'B while sprinting', 'CROUCH while sprinting'],
      ['Roll (flip in the air)', 'Q', 'RB', 'ROLL'],
      ['Climb', 'Move into a green wall', 'Move into a green wall', 'Move into a green wall'],
      ['Grab a ledge', 'Jump at it', 'Jump at it', 'Jump at it'],
      ['Dive / swim up', 'Hold C / hold Space', 'Hold B / hold A', 'Hold CROUCH / JUMP'],
      ['Emotes', '1-8', 'D-pad, R stick click for more', 'Emote'],
      ['Ride the ocelot / pet the dog', 'E (next to them)', 'X', 'RIDE / PET'],
      ['Command: snare what you face; in the air, vine (yank it / grapple a wall); crouched, root launch; sprinting, root wall; otherwise call the ocelot', 'G', 'Tap LB', 'Command'],
      ['Throw the ball (again: back to hand)', 'T', 'LT', 'Throw ball'],
      ['Pick up / put down a crate or ball', 'E next to it', 'X', 'PICK UP / DROP'],
      ['Throw what you are carrying', 'T', 'LT', 'Throw ball'],
      ['Push crates, kick balls', 'Walk into them', 'Walk into them', 'Walk into them'],
      ['Dog trick (next one each press)', 'V', 'Y', 'Dog trick'],
      ['Zipline', 'Jump up and grab the cable; jump to let go', 'A', 'JUMP']
    ],
    'Items: weapons and tools': [
      ['Pick up', 'E', 'X', 'RIDE (the prompt)'],
      ['Use: swing (three in a row combo), shoot, fire, throw the hook, light, photo, shield bash', 'F or left click', 'X (nothing to pick up)', 'USE'],
      ['Aim (bow, slingshot, taser, rope, flashlight, phone) or guard (melee, chains, shield: blocks knocks from the front)', 'Hold right mouse', 'Hold LT', 'Hold AIM'],
      ['Heavy strike from guard; the whip yanks what you aim at; a held chain whirls overhead', 'Use while guarding', 'X while holding LT', 'USE while holding AIM'],
      ['Throw the item in your hand', 'T', 'RB while holding LT', 'Throw item'],
      ['Next item (holsters on back and hips, then empty hands)', 'Tab', 'D-pad right', 'ITEM']
    ],
    'Stretch (power, hands empty)': [
      ['Swing: shoot an arm to a high point (F again or jump to let go, jump keeps the speed)', 'F or left click in the air', 'X in the air', 'USE in the air'],
      ['Stretch punch: knock the nearest thing 2.5-16 m ahead away (an item comes to her hand; close up it is still a kick)', 'F', 'X', 'USE'],
      ['Wrap and bind: keep it held as the punch lands (press again to reel them in)', 'Hold F', 'Hold X', 'Hold USE'],
      ['Aim the stretch: grab and yank what the crosshair is on, or swing from that wall; still aiming when it arrives: fling it', 'Hold right mouse, then F', 'Hold LT, then X', 'Hold AIM, then USE'],
      ['Slingshot: both hands plant ahead, pull back, launch (F again to fire early)', 'C + F', 'B + X', 'CROUCH + USE'],
      ['Spring jump on stretching legs', 'C, then Space', 'B, then A', 'CROUCH, then JUMP'],
      ['Wall-crawl: jump at any wall', 'Space into a wall', 'A into a wall', 'JUMP into a wall'],
      ['Stilts on or off', '`', 'Right stick click', 'Stilts (menu)']
    ],
    'Water, poles and bars': [
      ['Underwater: swim where the camera looks (watch your air)', 'W after diving (C)', 'Stick after diving (B)', 'Thumb after diving'],
      ['Underwater: a strong stroke', 'Q', 'RB', 'ROLL'],
      ['Pole: grab, climb and spin round, leap off', 'Jump at it; WASD; Space', 'A at it; stick; A', 'JUMP at it; thumb; JUMP'],
      ['Bar: catch it, pump the swing, let go and fly', 'Jump up to it; W/S; Space', 'A up to it; stick; A', 'JUMP up to it; thumb; JUMP']
    ],
    'Fighting moves': [
      ['Lock on to the nearest person, creature or drone ahead (again: the next one, or let go)', 'Middle mouse or Caps Lock', 'D-pad up (with someone near)', 'LOCK'],
      ['Locked on: strafe round them', 'WASD', 'Left stick', 'Left thumb'],
      ['Locked on: dodge (untouchable for a moment)', 'Q + a direction', 'RB + a direction', 'ROLL + a direction'],
      ['Locked on, 2 to 5 m away: lunge in and strike', 'F', 'X', 'USE'],
      ['Knocked back: breakfall into a roll', 'Q or Space', 'RB or A', 'ROLL or JUMP']
    ],
    'On the ocelot': [
      ['Steer', 'WASD', 'Left stick', 'Left thumb'],
      ['Gallop / boost', 'Shift', 'RT', 'SPRINT'],
      ['Jump, again to take off', 'Space', 'A', 'UP'],
      ['Climb / swim up', 'Hold Space', 'Hold A', 'Hold UP'],
      ['Dive', 'Hold C', 'Hold B', 'Hold DOWN'],
      ['Dash: pounce, barrel roll, burst', 'Q', 'RB', 'ROLL'],
      ['Ocelot emotes', '1-7', 'D-pad, R stick click for more', 'Emote'],
      ['Get off', 'E', 'X', 'GET OFF']
    ],
    'Pose mode': [
      ['Start / stop', 'P (or Esc to stop)', 'Hold View / B to stop', 'Pose mode / Done'],
      ['Pick a joint', 'Click it, or [ and ]', 'D-pad left and right', 'Tap it, or the arrows'],
      ['Rotate X / Y / Z', 'W S / A D / Q E (Shift: fine)', 'Left stick / LB RB', 'The − and + buttons'],
      ['Next character', 'Tab', 'D-pad up and down', 'The name button'],
      ['Reset the joint', 'Backspace or Space', 'A', 'Reset joint'],
      ['Orbit and zoom', 'Drag, mouse wheel', 'Right stick', 'Drag']
    ],
    'Anywhere': [
      ['Tune panel: sliders for movement and the city', '-', '-', 'Menu, Tune'],
      ['Motion trail (multiple exposure)', 'B', '-', 'Trail'],
      ['Joint names', 'J', '-', 'Joint names'],
      ['Sound on / off', 'M', '-', 'Sound'],
      ['This panel', 'H', 'View', 'Controls'],
      ['Play as the next character', 'K', 'Tap Menu', 'Play as'],
      ['Reset', 'R', 'Hold Menu', 'Reset']
    ],
    'Playing as a creature': [
      ['Move', 'WASD (Shift: faster)', 'Left stick (RT: faster)', 'Left thumb (SPRINT)'],
      ['Jump; eagle: again to fly', 'Space', 'A', 'JUMP'],
      ['Eagle: climb / dive', 'Hold Space / hold C', 'Hold A / hold B', 'Hold JUMP / CROUCH'],
      ['Spider: climb a wall', 'Walk into it', 'Walk into it', 'Walk into it'],
      ['Snake: coil up', 'C', 'B', 'CROUCH'],
      ['Bark, rear up, screech, strike', 'Q', 'RB', 'ROLL']
    ],
    'Command in beast form': [
      ['Spider: web (wrap what it faces, or zip to a wall)', 'G', 'Tap LB', 'Command'],
      ['Eagle: dive and grab, again to drop', 'G', 'Tap LB', 'Command'],
      ['Ocelot: pounce', 'G', 'Tap LB', 'Command'],
      ['Rat: squeeze through fences and gaps', 'G', 'Tap LB', 'Command'],
      ['Snake: constrict', 'G', 'Tap LB', 'Command'],
      ['Shiba: stretchy tail (same as T)', 'G', 'Tap LB', 'Command']
    ],
    'Partial shifts (combine them)': [
      ['Cat legs: higher jumps, faster sprint, soft landings', 'L', 'Hold Y to step through', 'Shift'],
      ['Glide wings: hold jump while falling to glide', 'O, then hold Space', 'Hold Y, then hold A', 'Shift, then hold JUMP'],
      ['Gecko grip: climb any wall, not just green ones', 'I', 'Hold Y', 'Shift'],
      ['Balance tail: rails, sharp sprint turns, hang from bars', 'Y', 'Hold Y', 'Shift'],
      ['Tail hang: in the air under a bar or edge', 'C (jump to flip off, C to drop)', 'B (A to flip off)', 'CROUCH (JUMP to flip off)'],
      ['Order when stepping through', '-', 'Legs, wings, grip, tail, all four, none', 'Legs, wings, grip, tail, all four, none']
    ],
    'Shiba form: the stretchy tail': [
      ['Shoot the tail: grab what you face (jump first to hook a wall or beam instead)', 'T', 'LT', 'Tail'],
      ['Throw what you hold / let go of the hook', 'T again', 'LT again', 'Tail again'],
      ['Squeeze what you hold (crates and beach balls pop)', 'C', 'B', 'SQUEEZE'],
      ['Reel yourself up while hooked', 'Hold Space', 'Hold A', 'Hold JUMP'],
      ['Pump the swing', 'WASD', 'Left stick', 'Left thumb'],
      ['Big tail on / off', 'E', 'X', 'BIG TAIL'],
      ['Big tail: whip round / slam the ground', 'Q / C', 'RB / B', 'ROLL / SQUEEZE']
    ]
  };
  (function buildHelp() {
    let html = '';
    for (const [title, rows] of Object.entries(CONTROLS)) {
      if (title.startsWith('Items') && !MOD.items) continue;
      if (title.startsWith('Stretch') && !MOD.stretch) continue;
      html += '<h2>' + title + '</h2><div class="scroll"><table><thead><tr><th>Action</th><th>Keyboard</th><th>Xbox controller</th><th>Touch</th></tr></thead><tbody>';
      for (const r of rows) html += '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>';
      html += '</tbody></table></div>';
    }
    html += '<h2>Emotes</h2><p><b>On foot:</b> ' + EMOTES.map((e, i) => (i + 1) + ' ' + EMOTE_LABEL[e]).join(' · ') +
      '. On a controller the d-pad gives ' + EMOTES.slice(0, 4).map((e) => EMOTE_LABEL[e]).join(', ') + '.</p>' +
      '<p><b>Ocelot:</b> ' + MEMOTES.map((e, i) => (i + 1) + ' ' + MLABEL[e]).join(' · ') +
      '. Left alone it sits, grooms and lies down by itself, and it shakes off after a swim.</p>' +
      '<p><b>Shiba:</b> follows you, fetches the ball, sits and lies down when you stop, barks, wags, plays when you dance or cheer, and swims.</p>' +
      '<p><b>Dog tricks:</b> ' + TRICKS.map((n) => TRICK_LABEL[n]).join(' · ') + '. Sit and Down hold until you walk away. ' +
      'Get on the ocelot with the Shiba nearby and it rides along behind you.</p>' +
      '<p><b>My pose</b> is whatever you last saved in pose mode for that character.</p>' +
      '<p><b>Shapeshifting:</b> you can turn into a Shiba, a giant spider, a rat, a snake, an eagle and a giant flying ocelot, ' +
      'in that order, and back. Each form moves like the animal: the spider walks up walls, the eagle and the ocelot fly, ' +
      'the rat and the snake are small and swim. Q / RB / ROLL is each form\'s own move: bark, rear up, squeak, strike, screech, roar.</p>' +
      '<p><b>Stretchy tail:</b> as the Shiba, the tail reaches about 11 m (16 m big). The normal tail lifts crates, balls, the snake and the eagle; ' +
      'the big tail lifts anything, even heavy crates and the spider. Heavy things slow you down while you hold them and fly less far when thrown. ' +
      'In the air, or with nothing to grab in front of you, it hooks the nearest wall, tower or beam above, and you swing like a pendulum.</p>' +
      '<p><b>Weight:</b> everyone bumps into everyone by mass. The seesaw north-east of the start tips by what stands on each end: ' +
      'land something heavy on the low end to launch whoever is on the high end. The wrecking ball south of the start never stops swinging.</p>' +
      '<p><b>Creatures:</b> the giant spider wanders the south-west, climbs any wall and rears up if you get close. ' +
      'The eagle circles high above and lands on the towers. The snake lives by the swim channel, coils up, swims, and hisses if you get close.</p>' +
      '<p><b>Things to play with:</b> a crate pyramid north of the start, loose crates beside it, two heavy crates in the south-west, ' +
      'beach balls, a bowling lane in the south-east (pick up the ball and throw it), a domino run, and a trampoline in the north-west.</p>' +
      '<p><button id="bClearGoals" type="button">Clear rings and flags</button></p>';
    $('helpBody').innerHTML = html;
    $('bClearGoals').addEventListener('click', clearGoals);
  })();

