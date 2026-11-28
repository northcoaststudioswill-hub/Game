# GOT NEXT on the web: online with friends

The same game, served from a normal web address (Netlify), with online play over Firebase instead of the Claude link. Nobody
installs anything: a phone and a computer both just open the link. Saving it to the phone's home screen is optional.

## What the player sees

- **Open the link, and you are in the park.** Anyone else with the page open shows up walking The Block, as on the Claude link.
- **FRIENDS** (My Player → FRIENDS): your friend code, a **SEND INVITE LINK** button (the phone's share sheet, or it copies the
  link), add-by-code, and your friends with a green dot when they are online and where they are, or when they were last on.
  **+ CREW** next to an online friend calls them into your crew; at a cage gate you run it as before.
- **Invite link:** `https://<the site>/?add=CODE`. Opening it adds the person to your list and you to theirs, nothing to tap. If
  the friend has no player yet, the invite waits until they have built one.
- **+ FRIEND** next to anyone in the park without a code: they get Accept / Nah.
- **The public build has no Dev Room, no ANIM LAB and no model lab.** The version for you (`python3 build.py`) keeps them.

## One-time setup

1. **Firebase** (console.firebase.google.com): Realtime Database in locked mode, Authentication → Anonymous switched on, a web app
   registered. The config is already in `src/fbnet.js` (`FB_CONFIG`; it is an address, not a secret).
2. **Rules:** Realtime Database → **Rules** → paste the contents of `firebase.rules.json` → **Publish**. Until this is done every
   player sees "NOT CONNECTED: the database rules are refusing this player".
3. **Netlify:** Add new project → Import from GitHub → this repo. Branch: the one you want live. Netlify reads `netlify.toml` at the
   repo root (build `python3 gotnext/build.py --public`, publish `gotnext/site`), so there is nothing else to fill in.
   Every push to that branch redeploys in a minute or two.
4. Share the Netlify address. On the phone: open it, build a player, FRIENDS → SEND INVITE LINK.

Check you are looking at the newest build: the version is on the title screen (`VERSION` in `src/data.js`).

## How it works

`src/fbnet.js` builds the room the Claude link would give (`window.claude`) out of Firebase, so `src/net.js` (presence, crews,
calls, the host-and-guest game) runs unchanged:

| Path | What | Who can write |
| --- | --- | --- |
| `lobby/<peer>` | one node per open page: its presence fields, each a JSON string, plus `u` (who) and `_t` (heartbeat) | its owner |
| `rooms/g-<id>/<peer>` | the same, for one shared game: the host's snapshots (`s`), a guest's sticks (`i`) | its owner |
| `profiles/<uid>` | name, friend code, last seen | its owner; anyone signed in can read |
| `codes/<code>` | which person a code belongs to | first writer only |
| `friends/<uid>` | your list | only you, and only you can read it |
| `requests/<uid>/<from>` | "so-and-so added you" | the sender (their own key) or you (to clear it) |

- Everyone signs in **anonymously**; the browser keeps that identity. Clearing the browser's site data, or using another browser or
  phone, is a new player and a new friend code. (A real account sign-in could be added later so friends follow a person.)
- A page's node removes itself when it closes (`onDisconnect`); a page that vanishes without saying goodbye drops off after about 45
  seconds. Nodes abandoned for over 10 minutes can be deleted by anyone signed in.
- **Games are host-authoritative**, as on the Claude link: the caller's device runs the match, the others send sticks and draw
  snapshots. Here the traffic goes through Firebase (about 20 snapshots a second, around 1.2 KB each), so a guest feels some delay.
  The host must keep the game on screen: a locked phone freezes the match for everyone (after 9 s the others are sent back).
- **Cost:** the free Spark plan (no card, cannot bill). Five people in a park is a tiny fraction of its limits; a long match is
  tens of MB of the 10 GB monthly download allowance.

## When something is wrong

| What the game says | Cause |
| --- | --- |
| NOT CONNECTED: database rules are refusing | the rules in step 2 are not published (or were pasted wrong) |
| NOT CONNECTED: Anonymous sign-in is switched off | Authentication → Sign-in method → Anonymous → Enable |
| STILL CONNECTING… | the network blocks Firebase (school and work Wi-Fi sometimes do): try phone data |
| no one else shows up | you are on different Netlify addresses, or one of you is on the Claude link (those are separate parks) |

## Not done yet

- Game traffic goes through Firebase, not directly between the two devices (WebRTC). Lower delay, but some networks block it.
- No sign-in, so friends do not follow a person across phones.
- The Wall (highlight posts) and the account save are Claude-link only.
- Online has only been exercised against a stand-in Firebase (`tests/fake-firebase.mjs`: `tests/friends.mjs`, `tests/fbonline.mjs`).
  The security rules (`firebase.rules.json`) were only reviewed by hand: the stand-in does not enforce rules, and nothing here has run
  against the real database yet. The first live session, and the Rules Playground in the Firebase console, are the real check.
