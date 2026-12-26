# Platform guide (same text for every team; it carries no design advice on purpose)

The game is a static web page published on claude.ai. Folder in, folder out: `game/index.html` plus its own relative files.

## Hard rules
- No external requests: scripts, images, sounds and data are your own files, loaded by relative path, or generated in code. Google Fonts stylesheets are the one exception (always give fallbacks; they are unreachable in our test machine, so expect one harmless failure).
- three.js r160 is at `/home/user/Game/factory/infra/three.module.min.js` (copy it into your game folder if you use 3D; no addons). Canvas 2D or raw WebGL are equally welcome.
- Plain ES modules, no bundler, no minifying, readable files under ~900 lines each.
- Sandboxed frame: `alert/confirm/prompt`, `window.open`, downloads, and service workers do nothing. Pointer lock, fullscreen, audio and clipboard only from a click, and always handle refusal: **if you use mouse-look, the game must also be fully playable when pointer lock is refused** (drag to look, or no mouse-look at all).
- `<head>` needs: charset, `<title>`, `<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">` with `env(safe-area-inset-*)` padding on the HUD, and `<meta name="claude:search" content="two plain sentences on what the game is">`.
- Must start and be fully playable alone with `window.claude` undefined (saves to localStorage, in try/catch). Never block the first frame waiting for the network.
- Works with keyboard+mouse and with touch on a 390x844 phone (portrait must at least be playable; 44px targets; no page scroll or zoom, `touch-action:none`).
- Text you receive from other players is untrusted: `textContent` only, clamp lengths, validate every number.

## Live services (all optional at run time)
`const db = await claude.use("db")`, `const room = await claude.use("room")`, `const user = await claude.use("user")`. Each may be `null`, and may take up to 60s to resolve. Guard with `window.claude?.use`. Upgrade the running game when they arrive.

**user**: `await user.id()` gives an opaque stable id for this player (may be null).

**db** = the persistent world, shared by all players, survives everything.
- `db.doc("a/b")` even segments; `db.collection("a")` odd. Segments `[A-Za-z0-9_-.~:@+]`.
- `await doc.get()` -> `{exists, id, data()}` (`exists` is a boolean, `data()` is frozen: clone it). `set(obj)` replaces, `update(obj)` deep-merges and requires the doc to exist, `delete()`.
- `col.where(f,op,v).orderBy(f,'desc').limit(n).get()` / `.onSnapshot(s=>s.docs / s.docChanges(), err)`. `doc.onSnapshot(fn, err)`. Subscribe once, never per frame.
- `await doc.acquire({holder, ttlMs})` -> `{acquired}`: short cooperative lease; the way to do "only one client runs this" or "first to claim".
- Last writer wins, no transactions. One write at a time per doc, only on real change. **Budget: stay under ~2 writes a second per player; batch.** Docs max 256 KiB; 25,000 docs in all. Private per-player docs: `data/users/<id>/save` style paths are 4 segments: `db.doc("data/users/"+id+"/save")`.
- Error codes: `resource_exhausted` (slow down), `invalid_argument` (bad path/body or no permission), `revoked`, `unavailable` (retry once).

**room** = who is online right now; nothing persists.
- `room.presence({x,y,...})` merges YOUR state, coalesced ~30/s, 4 KiB max. Send absolute state.
- `room.onPeers(({peers,joined,left,updated})=>{})`, each peer `{peer, by, isMe, sameTab, presence, updatedAt}`; skip `sameTab`. Read presence defensively.
- `room.emit("topic", data)` / `room.on("topic", msg=>{msg.data,msg.peer,msg.sameTab})` for moments (hits, attacks, emotes). You hear your own echo (`sameTab`). A few per second. Topics must match `^[a-z][a-z0-9_.-]{0,47}$` and be declared: list yours (max 16) in `game/capabilities.json`, for example `{"db":{},"user":{},"ui":{"claims":"all"},"room":{"topics":{"hit":"interact"}}}`.

## Playtest harness
`node /home/user/Game/factory/infra/playtest.mjs <gameDir> <outDir> [--script steps.mjs] [--phone] [--two] [--nomock] [--secs N]`
Serves your game under the real content policy with a fake `window.claude` injected (`--nomock` to test offline), prints console problems and frame rate, saves screenshots you can open with the Read tool. `--two` opens a second player in the same world. `steps.mjs` default-exports `async ({page, page2, shot, sleep})`, driving Playwright pages. Rendering there is software-only, so frame rate is far below a real device; still keep draw calls under ~150 and avoid full-screen multi-pass effects.
Expose `window.__game` with useful state and helpers (teleport, give, killBoss, setHour, ...) so testers can reach late content quickly.
The machine has 4 cores shared by three teams: never leave a browser or server running, and keep each playtest under 60 seconds.
