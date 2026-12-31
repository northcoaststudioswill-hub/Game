/* PLAYER: every number that decides how he feels, in one place. Metres, seconds, radians.
   From the old game: the turn (16 a second), a long run becoming a sprint by itself, a vault in 0.42 s, vaults that need no button.
   New: he takes off and stops harder (a run in 0.17 s, a stop in 0.2 s; the old one coasted for 0.38), and he has weight: he plants
   a foot to turn round, leans into corners, leaps when he runs off an edge, and lands according to how far he fell. */
export const FEEL = {
  walk: 1.9, run: 5, sprint: 6.4, careful: 1.5, square: 2.7, attend: 1.5,
  walkTo: 0.55, runFrom: 0.9,          // how far over the stick is for a walk, and for a full run
  sprintAfter: 0.9,                    // seconds at full stick
  accel: 32, build: 7, stop: 27, plant: 40, air: 7,
  turn: 16, turnFast: 11, skid: 0.17,
  aside: 7.6, asideTime: 0.24, asideAgain: 0.46, buffer: 0.25,
  gravity: 21, fallMax: 15, leap: 2.1,
  ladderUp: 2.4, ladderDown: 2.9, ladderSlide: 6, mount: 0.2, top: 0.42, over: 0.42,
  vault: [0.45, 1.3, 1.5], mantle: [0.85, 2.3], reach: 1.95,   // lowest, highest, deepest; lowest, highest; feet to fingertips when hanging
  soft: 5, firm: 9.2, hard: 11.6,      // landing speeds: nothing, bend the knees, a proper landing, a bad one
  balk: 3.3, balkTime: 0.3             // a drop he will not take by accident, and how long you must mean it
};
/* what the pad does in the hand: strong motor, weak motor, milliseconds */
export const BUZZ = { step_up: [0, 0.12, 30], hand: [0.1, 0.28, 50], land: [0.22, 0.18, 70], land_hard: [0.7, 0.45, 170], roll: [0.4, 0.35, 150], rung: [0, 0.1, 22], aside: [0.05, 0.2, 45], skid: [0.12, 0.1, 60], teeter: [0.06, 0.3, 160], catch: [0.5, 0.3, 90] };
