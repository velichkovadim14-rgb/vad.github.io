# CLAUDE.md — Buy Round Arena 3D

## What this is
A browser first-person shooter in **one self-contained HTML file**. Each round starts with a buy phase, there's online multiplayer, two teams (Attackers vs Defenders), and bots. It runs as a Claude artifact and as a static site on Netlify or GitHub Pages.

The owner is a young hobby developer who asks for features in short, casual messages. Each change should be shipped in full (built, tested, published and sent). Explain it in plain language, with a short list of what changed and the keys/buttons to use. Always say what was and wasn't tested (scripted or headless browser vs a real phone).

## Git / GitHub (read first)
- Repo: `velichkovadim14-rgb/vad.github.io`. GitHub Pages serves `index.html` from `main`.
- **Always push finished changes straight to `main`** (the owner asked for this). Commit, then `git push origin HEAD:main`, and also push the session branch if the session requires one. Don't open pull requests unless asked.
- In cloud sessions `/home/claude`, `/tmp/maps.json` and `/mnt/user-data` don't exist. Work on `index.html` in the repo directly (maps are already built in). Patch it with the same exact-match `r(a,b)` Python helper, then extract the `<script>` to check with `node --check`.
- **Real online test:** `tools/online/` has a local PeerJS server and a two-browser end-to-end test. Setup: in a scratch dir `npm i peerjs@1.5.4 peer@1 express@4`, copy both files in, start `node server.js` in the background (listens on 127.0.0.1:9000; IPv6 isn't available in the sandbox), then `node e2e.js /abs/path/to/new.html`. It serves the PeerJS lib from node_modules instead of the CDN and sets `PEER_OPTS` to the local server. It checks join, map sync, presence `z/c/ba`, a one-tap hit and the bad-code message. `e2e-retry.js` checks joining before the host exists and after the host's signalling drops (host returns via `visibilitychange`); `e2e-badcode.js` prints the join message every 5 s for a wrong code. The real cloud server (0.peerjs.com) and the CDNs can't be reached from the sandbox.
- **Whenever you add a presence key, add it to `PKEYS`** in `buildNet`, or the PeerJS path (GitHub Pages/Netlify) silently drops it. That bug hid jump/crouch and bot facing online until feature 23.
- Tests: `tools/test-desktop.js` (hit/headshot checks + remote player jump/crouch screenshots) `tools/test-mobile.js` (phone load) `tools/test-onetap.js` (body/head damage per gun), `tools/test-gear.js` (3D knife/grenades/taser screenshots + walk speed per weapon), `tools/test-guns.js` (first-person gun screenshots for all 19 guns + fire/reload/inspect/aim) and `tools/test-models.js` (3D model screenshots: front/side/back/crouch/jump/walk, bots, fps). Run with `cd <dir with new.html> && node tools/...` — they load `new.html` from the current folder; Playwright/Chromium are pre-installed.

## Files
| Path | Purpose |
|---|---|
| `/home/claude/tpl.html` | **Master source.** All edits go here. Contains the placeholder `const MAPS=__MAPS__;` |
| `/tmp/maps.json` | The 5 maps (`n`, `d`, `rows`, `sa` attacker spawns, `sb` defender spawns). Substituted into `__MAPS__` at build. `/tmp` may be wiped, so back it up next to tpl.html if a session restarts. |
| `/home/claude/tpl.bak*` | Backups before each patch (`tpl.bak12` = before jump/crouch). Make a new one before each change. |
| `/mnt/user-data/outputs/buy-round-arena-3d.html` | Built output |
| `/mnt/user-data/outputs/netlify-site/index.html` | Same build, named for Netlify/GitHub Pages. This is the file sent to the user and published. |
| `/mnt/user-data/outputs/buy-round-arena.html` | Old 2D version (legacy, not maintained) |
| `/tmp/patch_*.py` | Past patch scripts (teams, gear, knife, insp, touch, layout, jump) |

**Artifact:** slug `02dec14f-7492-4b70-8f25-55367ea0bdd8`, URL https://claude.ai/artifact/1MZFy2AgtiRb4iiAfN9ZnP. Last version `1796325624-a104`.

## Build
```python
t = open('/home/claude/tpl.html').read().replace('__MAPS__', open('/tmp/maps.json').read())
# write to both outputs, and extract <script>…</script> into /tmp/t.js
```
Then run `node --check /tmp/t.js`.

## Edit workflow (follow every time)
1. `cp tpl.html tpl.bakN`
2. Write a Python patch script with an exact-match helper `r(a,b)`. It should `assert s.count(a)==1` and then replace. Don't use blind sed on code, because the file is dense one-liners.
3. Build, then run `node --check`.
4. Run the tests (below) and fix any failures.
5. Call `get_artifact` to get the live version, then `publish_files` with `base_version`. On a 409, re-read the live version and don't overwrite blindly.
6. If new room event topics were added, call `declare_capabilities` (publish can't set them). The current topics are all "interact": `shot, hit, kill, phase, bothit, botkill, nade, stun, botstun`.
7. `SendUserFile` with `netlify-site/index.html`, then give a short plain summary and the artifact link.

## Tests
- Node smoke tests in `/tmp`: `smoke.js`, `smoke2.js`, `smoke3.js` (spawns/teams), `net.js` (in-memory PeerJS host and 2 clients), `gear2.js` (grenades/taser/knife), `touch.js`/`touch2.js` (touch and layout editor). They load `/tmp/t.js` through `new Function(src+';return {...}')` with Proxy canvas stubs.
  - When new DOM APIs are used, the stubs need extending. Ones already added: `measureText`, `style.setProperty`, `classList.add/remove/contains`, `document.body`, `querySelectorAll`, `navigator`, `matchMedia`, `setInterval` (stubbed to a no-op or else the tests hang), `setPointerCapture`, `getBoundingClientRect`.
  - Run each with `timeout 60 node file.js`.
- **Headless Chrome (most valuable):** Playwright with `executable_path='/usr/bin/google-chrome'`, `--no-sandbox`, blocking `http*` requests. Scripts:
  - `/tmp/pw.py`: load check in mobile emulation
  - `/tmp/pw2.py`: start practice
  - `/tmp/pw3.py`: real CDP touch events
  - `/tmp/pw4.py`: desktop jump/crouch/mouse
  - Always check `pageerror` and look at a screenshot. The Node tests missed a real bug once: markup placed after `<script>` gave a null `addEventListener`, which meant a black screen on phones.
- **Placement rule:** new HTML must go **before** the main `<script>`. The script runs immediately and queries elements.

## Architecture (inside tpl.html)
- **Render:** Canvas 2D raycaster at 960×540.
  - DDA walls with textures, z-buffer `zb`.
  - ImageData floor/ceiling casting (`FWd=480`, Uint32 `f32`).
  - Players and bots are 3D box models (`drawModel`): legs (thigh+shin+boot) with walk swing and knee-bend crouch, torso, head, helmet, visor, gun held with both arms. Faces are back-face culled, depth-sorted, lit by `LIT`, fogged, and clipped to columns where `zb` ≥ the entity's depth. Walk phase is in `ANIM` (keyed by peer id or `b<i>`). Old `sprite()` billboard is unused.
  - First-person gun is 3D too (`gun3d`): boxes in camera space (x right, y up, z forward, focal `FV=600`), shape per category/name from `w.len`/`w.th`/`w.mg`/`w.scope`/`w.pump`, hands + team-coloured sleeves, near-plane clipping, muzzle flash at the projected muzzle. Pose: bob, recoil `k`, reload tilt, inspect turns it sideways, right-click aim (`adsA`) centres it for non-sniper guns. Knife (with slash swing), flash/smoke/HE grenades and taser (with sparks) are also built in `gun3d` when `me.util` is set; the old 2D `drawUtil` is gone.
  - Fog from `SHADE`.
  - Camera height `camC` (0.5 standing, raised by jump `me.z`, lowered by crouch `me.cr`). The horizon is `hor = H/2 + pitch + kick + bob`, and `PMAX=480` lets you look all the way up/down.
- **Player state `me`:** position, `z`/`vz`/`cr`, `yaw`, `pitch`, `kick`, `bloom`, `hp`, `pri`/`sec`/`slot`, `ammo`, reload timer `rl`, `money`, `team`, `gear{flash,smoke,he,taser}`, `util` (the selected gear or knife), `stun`.
- **Weapons:** `wp(cat,name,cost,dmg,rate,spread,pellets,mag,reload,auto,kick,len,th,magType,scope,opts)`.
  - Categories are Pistols, SMGs, Shotguns, Rifles and Snipers, 19 guns in total.
  - Non-pistols were deliberately nerfed and recoil was increased.
  - Move speed per weapon: `w.mv` from `MVCAT`/`MVN` (pistols 108%, SMGs 102%, shotguns 93%, rifles 88%, Kalash 86%, snipers 82%, Light MG/Longshot 78%); `moveMul()` gives knife 115%, grenades/taser 110%. Shown as "Speed" in the buy menu.
  - Headshots do `HSX`=2.5× damage, but guns with `ohk:1` (Hand Cannon = the "deagle", Kalash) do 200 on a headshot, which one-taps anyone (max HP is 180 with Heavy Armor, hit events are capped at 200). Buy menu shows "One-tap headshot".
  - Firing is hitscan with spread, multiplied by moving, scope and `stance()` (jump ×2.2, crouch ×0.65).
- **Gear (`GEAR`, `UT`):** Armor, Heavy Armor, Flashbang ($200, max 2), Smoke ($300), HE ($300, 85 damage, radius 4.5), Taser ($500, 3 s stun, range 6).
  - The knife is free in slot 3 and does 55 damage at about 1.5 range.
  - Keys: `3` knife, `4` flash, `5` smoke, `6` HE, `7` taser, then click to use.
  - The flash colour is the setting `S.fc`, with swatches and a colour picker.
- **Inspect:** `F` (sets `inspectT`). Firing, reloading or switching cancels it.
- **Controls (desktop):**
  - WASD, mouse, Space jump, C/Ctrl crouch, 1/2/Q/wheel to switch, R reload, B buy, Esc pause.
  - The cursor is hidden while playing.
  - Mouse movement turns the camera even without pointer lock (`noLock` fallback), and the screen edges turn the camera when the mouse isn't locked.
- **Touch controls (`#tui`):**
  - Auto-detected (`S.touch` = auto/on/off).
  - Left half is a floating joystick. Dragging the right half looks around.
  - Buttons: FIRE, SCOPE, RELOAD, SWAP, INSPECT, JUMP, CROUCH, gear row, BUY, fullscreen and pause. A "rotate your phone" overlay shows in portrait.
  - The layout editor ("Move touch buttons…") saves `S.tpos` as screen fractions plus `S.tsize`.
- **Settings:** stored in `localStorage` under key `bra3d`, in the object `S`.
  - Values: sens, fov, vol, quality, minimap, invert, bots per team, difficulty, touch, tsize, tpos, fc, and crosshair (style/colour/size/thickness/gap/dot/outline).
  - The player name is stored under `bra3d-name`.
- **Teams:** `TEAMS=[Attackers #ff9a4d, Defenders #4aa3ff]`.
  - Spawns come from the map's `sa`/`sb`, so the teams start on opposite sides.
  - Friendly fire is off.
  - Winning a round pays $1000, losing pays $400, and each kill pays $300 (money caps at $9000).
- **Networking:**
  - `getRoom(code,host)` tries Claude's artifact `room` first, then falls back to **PeerJS** for Netlify/GitHub Pages. PeerJS uses a star topology with host peer id `bra3d-<code>` and loads from the jsdelivr CDN, with unpkg as a backup (`PEER_SRC`). `PEER_OPTS.config=ICE` adds Google/Cloudflare STUN plus the free Open Relay TURN (openrelay.metered.ca, may be unreliable) for players on different networks. The peer auto-reconnects to the signalling server on `disconnected`, so the host keeps accepting joins. Joining keeps retrying `peer.connect` every 2.5 s on `peer-unavailable` (`retryJoin`, shows a countdown in `#join-msg`) and gives up after ~32 s. The `peer-unavailable` retry check must run **before** `done=true` in the error handler, or the join hangs on "Connecting…" forever. `visibilitychange` reconnects the host's peer (`rm._peer`) when the tab comes back. The Claude artifact (room API) and the website (PeerJS) can't join each other's games.
  - The host is authoritative for bots, which are sent in presence `b` as a flat array with stride 4: `[x,y,hp%,team]`.
  - Presence keys: `x,y,a,hp,al,w,n,s,h,b,t,z,c,ba` (`z` jump height, `c` crouch 0–1, `ba` host-only array of bot facing angles; bots store it in `b.fa`).
  - Events: `shot`, `hit`, `kill`, `phase`, `bothit`, `botkill`, `nade`, `stun`, `botstun`.

## Deployment notes for the user
- **Netlify:** upload `index.html`.
- **GitHub Pages:** the username is `velichkovadim14-rgb`.
  - The suggested project repo is `vad`, which gives `https://velichkovadim14-rgb.github.io/vad`.
  - The root site would need a repo named `velichkovadim14-rgb.github.io`.
  - Turn it on in Settings → Pages → Deploy from branch `main`, `/(root)`.

## Feature history (in order)
1. 2D buy-round shooter with online play
2. 3D, main menu, Esc/pause, settings, buy menu
3. Map selection, Host/Join buttons
4. Better graphics and more guns
5. Bot count and difficulty
6. Bots on your team, crosshair settings
7. Opposite-side and fixed spawns
8. Netlify online fix (PeerJS)
9. Attackers/Defenders team choice
10. More recoil, nerfs, better gun models, flash/smoke/HE/taser, flash colour setting
11. Full up/down look
12. Knife in slot 3
13. Inspect (F)
14. Mobile touch controls
15. Movable/resizable touch buttons
16. Fixed the black screen on phones
17. Jump, crouch, hidden cursor and always-on mouse look
18. Bullets follow pitch (aim up/down), headshots 2.5× with gold hit marker, jump/crouch synced online (presence `z`,`c`), bots hit crouching/jumping players less
19. 3D player and bot models that face where they aim, walk animation, crouch/jump poses
20. 3D first-person guns (all 19 have their own shape), hands, aim-down-sights pose
21. 3D knife, grenades and taser; walking speed depends on what you hold
22. Hand Cannon (deagle) and Kalash one-tap headshots
23. Online fixes: `PKEYS` now passes `z`,`c`,`ba`; STUN/TURN relay servers; signalling auto-reconnect; CDN backup; clearer error messages
24. Fixed "no host found": joining keeps looking for the host for 30 s, host reconnects when returning to the tab, clearer messages

## Ideas not done yet / known limits
- The inspect animation is the same for every weapon.
- Models have no death animation and don't tilt their head/gun with pitch.
- Aiming up/down matters now, which may be hard on phones: touch aim assist could help.
- Bots are never crouched/jumping, so they're always full height.
- Nothing has been tested on a real phone or on iOS Safari.
- If the host's tab goes to the background, the browser pauses its game loop, so bots and the round freeze for everyone.
- Online has only been tested with a local PeerJS server, not the real cloud one between two devices.
