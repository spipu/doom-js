# Spipu-Doom

Doom in the browser, in pure JavaScript — no framework, no build step, no server side. Bring your own WAD — Doom, Doom II, Heretic, or the free Freedoom — and it is converted on the fly, entirely in the browser: levels, monsters, weapons, sounds and music as in the original. Play alone, or with up to four players in cooperative or deathmatch, their devices paired by QR code. Installable as a PWA, playable offline, with keyboard and mouse, a gamepad or touch controls; five save slots per WAD, and an automap revealed as you explore.

**Play it: [doom.spipu.net](https://doom.spipu.net/)**

![The main menu](doc/screenshot-menu.jpg)

Built on the Spipu3D engine and the PWA core of [3d-engine](https://github.com/spipu/3d-engine), copied as they are.

## Description

Spipu-Doom (`index.html`) ships as a PWA and converts **any Doom-format WAD on the fly, entirely in the browser**: WAD files are stored in IndexedDB, parsed in JS (geometry, textures, doors, lifts, switches, monsters, weapons, sounds and music) and turned directly into in-memory engine objects — no server-side conversion, no generated files. Everything game-specific lives in **game profiles** (Doom, Freedoom, **Heretic**…) auto-detected from the WAD content, so other Doom-engine games plug in without touching the converter.

- **[On-the-fly WAD conversion](doc/wad-conversion.md)** — any Doom-format WAD turned into playable levels inside the browser, with no generated file and no server.
- **[Game profiles](doc/game-profiles.md)** — Doom, Freedoom, Heretic and the other games recognised from the WAD, everything specific to a game held in its profile.
- **[Levels and story texts](doc/levels.md)** — the vanilla progression with its secret levels and UMAPINFO, the tally and the chapter texts.
- **[Moving elements and sector effects](doc/moving-elements.md)** — doors, lifts, stairs, crushers, switches and teleporters; damaging floors, lights and scrolling walls.
- **[Liquids](doc/liquids.md)** — the liquid floors each game declares, with their splashes and water surfaces.

![Green splashes in the nukage of the Doom E1M1 courtyard, under the chaingun fire](doc/screenshot-liquids.jpg)

- **[World things](doc/world-things.md)** — decorations, pickups and keys, lit and animated like the original.
- **[Monsters](doc/monsters.md)** — both complete bestiaries with the vanilla AI, attacks, infighting and boss deaths.

![A rocket of the Cyberdemon exploding on the Spider Mastermind, the two bosses fighting each other in Doom II MAP20](doc/screenshot-infighting.jpg)

- **[Weapons](doc/weapons.md)** — the nine Doom and eight Heretic weapons, hitscans, projectiles and impact decals.

![Three zombiemen coming down the steps of the first room of Doom E1M2, the shotgun in hand, with the HUD](doc/screenshot-combat.jpg)

- **[Player](doc/player.md)** — the vanilla physics and equipment, with jump, crouch and fall damage as options.
- **[HUD and automap](doc/hud-and-automap.md)** — a modern HUD adapting to the game, and the automap revealed as you explore.

![The automap of Doom E1M1 drawn over the game, the blue locked door in the colour of its key](doc/screenshot-automap.jpg)

- **[Sound and music](doc/sound.md)** — the WAD's own sounds, and its music synthesized on an emulated OPL3 chip.
- **[Multiplayer](doc/multiplayer.md)** — screen sharing, cooperative and deathmatch for up to four players, paired by QR code over WebRTC, with no game server.

![The lobby of the host before a deathmatch, four players each with the colour of their slot and their ping](doc/screenshot-lobby.jpg)

![A deathmatch in Doom E1M1 seen by the host, the three other players in the colours of their slots, the match clock and the frags](doc/screenshot-deathmatch.jpg)

- **[Menus](doc/menus.md)** — the WAD list, the menu of each WAD, the pause and death menus.
- **[Saves](doc/saves.md)** — five slots per WAD, the whole game state restored exactly.
- **[Options and settings](doc/options.md)** — display, game, multiplayer, sound and control settings, the renderer and the language.

## How to install

Worth doing on mobile, where the browser bars otherwise eat the screen. There is no in-app install button: the browser's own menu does it.

- **iOS / iPadOS** — use **Safari** (the option is unreliable in the other iOS browsers): tap the *Share* button, scroll down the sheet, *Add to Home Screen*, then *Add*. Launch it from the new icon. iOS ignores the landscape request, so turn the device to landscape yourself.
- **Android** — use **Chrome** (Edge and Samsung Internet work too): accept the install banner if it appears, otherwise *⋮* → *Install app* (older versions say *Add to Home screen*), then *Install*. It comes up in landscape on its own.
- **Desktop** — Chrome and Edge: the install icon in the address bar, or *⋮* → *Install*. Firefox has no PWA install; just play in the tab.

## How to play

Nothing to download and nothing to configure — the game runs in the page.

1. **Add a WAD.** No game data ships with Spipu-Doom. *Add a WAD file › Free WADs* downloads [Freedoom](https://freedoom.github.io/) Phase 1 or Phase 2 (free and BSD licensed) or the shareware episode of Doom in one click. *By URL* takes any Doom-format WAD reachable over HTTP with CORS enabled, *Local file* a WAD of the device. Doom, Doom II and Heretic WADs work the same way, if you own them.
2. **Select the WAD**, then *New game* → episode (skipped when the WAD has only one) → skill, and play.

Once it is installed and a WAD is stored, it needs no network at all: the app files are Service-Worker cached and the WAD lives in IndexedDB.

It also **updates itself**: every launch checks for a new version and, when there is one, re-downloads the app whole before starting — nothing to reinstall, no cache to clear by hand. Stored WADs and saved games are untouched by an update.

## Controls

Keyboard defaults below are **physical key positions** (WASD = ZQSD on an AZERTY layout) and every one of them can be remapped in the Options modal (from a WAD's menu), one key per action — except `ESC`, the fixed pause key. The gamepad defaults below fit a PlayStation 5 pad; its buttons (pause included) and its four stick axes can be remapped the same way, one button or axis per action.

| Keyboard / mouse | Gamepad | Action |
|---|---|---|
| WASD | Left stick | Move / strafe (analog on the stick) |
| Mouse (click canvas first) | Right stick | Look around |
| Left Shift (hold) | L3 (button 10, hold) | Run at the original game's speed; the virtual pad has a run toggle beside the map button |
| Space | Circle (button 1) | Jump |
| C | Cross (button 0) | Crouch |
| E | Triangle (button 3) | Interact (open door, trigger lift or switch) |
| Left click / Q | R2 (button 7) | Fire the active weapon |
| ESC | Options (button 9) | Pause menu over the frozen game (`ESC` not remappable) |
| F / G | L1 / R1 (buttons 4 / 5) | Previous / next weapon (wrapping) |
| — (to bind: Weapon 1 to 7) | — | Weapon of that slot; pressed again, the next weapon of the same slot (shotgun ↔ super shotgun) |
| H | — | Toggle the game HUD ↔ debug overlay (keyboard only) |
| Tab | D-pad up (button 12) | Show / hide the automap over the game |
| IJKL | — | Look around — keyboard fallback when the mouse / Pointer Lock is unavailable |
| O | — | Debug cheat (not remappable): grant the full kit |

The gamepad is only visible to the page after a button has been pressed on it (browser privacy rule); it then takes priority over keyboard+mouse. Touch-only devices select the virtual gamepad (see [Inputs](doc/options.md)). The **Device** line of Options > Controls keeps this automatic choice or forces one of the devices available, and lists the settings of the device in use. On iOS the touch mapping and the menus stay aligned with the display across device rotation.

## Run it locally

A modern browser (Chrome, Firefox, Edge) and any static HTTP server (Apache, Nginx, `python3 -m http.server`) — no build step, nothing server side:

```bash
python3 -m http.server 8080 --directory website
```

Then open `http://localhost:8080` and follow the steps of *How to play* above.

## Checks

Run from the repository root, in Node, without a browser, on the WADs found in `.source/wad/`:

```bash
node bench/run.js                             # every suite, against the golden files of bench/golden/
node bench/run.js --suite build               # one suite
node bench/run.js --wad Doom1 --wad heretic   # some WADs only
node bench/run.js --update                    # records a wanted change, in the same commit as its cause
```

A difference names the level or scenario that changed.

- `anomalies` — every level converted, then searched for what the converter left out: faces without a texture, animated textures left still, missing textures and sprites, switch images that cannot toggle, specials no table handles, inexact flat triangulations.
- `build` — every level of every WAD converted as the game does, fingerprinted on what the loader holds afterwards, plus a few liquid levels built again with their water sheets.
- `codecs` — turn states and commands encoded as the main does, decoded as a sub does and re-encoded: the bytes must match.
- `net` — the network layer: compact signal, pairing envelope, chunked messages, reachability verdicts and lobby seats.
- `perf` — call counts of the simulation's hot paths along the standard scenarios.
- `progression` — per level, its exits, finales, music and name; per WAD, its title and version.
- `replica` — a main and a sub through the turn cycle in every mode: the state the sub re-captures must equal the one it received.
- `save` — a save captured half-way through a scenario, restored on a rebuilt level and played on; its drift from the uninterrupted run is recorded.
- `simulation` — scripted scenarios driven frame by frame, fingerprinted on the player's trace and on the save captured at the end.
- `static` — the translation catalogs complete in every language with the same placeholders, every code used and resolvable, `js/libBootstrap.json` consistent with the disk.

## Tree

```
bench/                        Non-regression bench run in Node (bench/run.js)
├── golden/                   The golden fingerprints, committed with the change that causes them
├── lib/                      The game loaded in Node: level builds, simulation and replica runs, fingerprints
└── suite/                    The suites: build, simulation, codecs, network, replica, saves, progression, static, anomalies, performance
doc/                          What the game does, one file per subject, and the screenshots shown in this README
website/                      The application, served as it is
├── assets/
│   ├── spipu/                Our own graphics: the generic splash masks, colourised at level load
│   └── uzdoom/               UZDoom impact-decal graphics + finale texts (GPL v3 — own LICENSE.md + README.md)
├── css/                      Shell + doom menu theme; webapp/: the structure of the generic menus
├── icon/                     The standard icon set
├── js/
│   ├── doom/                 The Spipu-Doom game: level lifecycle and loop, sessions, players and their bodies, simulation, rules of each mode, presentation, settings, texts (en + fr + it + es)
│   │   ├── automap/          Level map: line model, state, and the vanilla BSP reveal
│   │   ├── hud/              Game HUD + debug overlay + automap layer
│   │   ├── menu/             DOM menu screens and modals of the game (WAD list and its add-a-WAD modal, WAD menu, episodes, difficulty, multiplayer, options and controls, pause, death, tally, save slots)
│   │   ├── monster/          Monster system: defs, 35 Hz driver, locomotion, senses, attacks, damage, boss deaths, the Icon of Sin, and the drawable body views with their renderer
│   │   ├── net/              Multiplayer of the game, over the session of webapp/net/: its protocol and invite (the WAD), its main and sub sessions, the replicated turn state and commands with their binary codecs, the replica applier
│   │   ├── object/           Immutable definitions (weapons, ammo, items, decorations, thing and item catalogs)
│   │   ├── save/             Save slots + level snapshot (deterministic rebuild + state patch)
│   │   ├── sound/            Game audio: WAD sound loading, logical-name catalog (profile SNDINFO tables), music orchestration
│   │   ├── wad/              WAD reading + IndexedDB storage, game profiles (profile/), on-the-fly converter (convert/)
│   │   └── weapon/           Weapon machinery: psprite machine, hitscan, projectiles, effects, decals, and the drawable weapon and projectile views with their renderers
│   ├── engine/               Spipu3D 3D engine (copy of 3d-engine)
│   └── webapp/               PWA core: bootstrap, storage, settings, translations, inputs, menus, network (copy of 3d-engine)
└── lib/
    ├── libadlmidi/           Vendored libADLMIDI-JS OPL3 synthesizer (LGPL v3 — own LICENSE.md + modification README.md)
    ├── oswald/               Vendored Oswald font of the menus (SIL OFL 1.1 — own LICENSE.md + README.md)
    └── zxing-wasm/           Vendored zxing-wasm QR code reader and writer (MIT, Apache-2.0, BSD-3 — own LICENSE.md + README.md)
```

## License

This program is distributed under the MIT License — see the [./LICENSE.md](./LICENSE.md) file, except:

* the `website/assets/uzdoom/` directory (impact-decal graphics and finale texts taken from UZDoom), distributed under the GPL v3, with its own LICENSE.md and attribution README.
* the `website/lib/libadlmidi/` directory (the vendored libADLMIDI-JS music synthesizer), distributed under the LGPL v3, with its own LICENSE.md and attribution README.
* the `website/lib/oswald/` directory (the Oswald font of the menus), distributed under the SIL Open Font License 1.1, with its own LICENSE.md and attribution README.
* the `website/lib/zxing-wasm/` directory (the vendored QR code library), distributed under the MIT, Apache-2.0 and BSD-3-Clause licences of its three components, all permissive, with its own LICENSE.md.
