# Moving elements and sector effects

[← Documentation](./README.md)

Doors, lifts, floors, stairs, ceilings and crushers are built from the WAD when a level loads, as engine instances that play keyframe animations. A manual door opens when a player or a monster uses it, a timer door on its own clock; separate trigger objects (switches, walk-over lines, gunfire lines) and boss deaths start the others; teleporters are separate trigger objects too.
Sector effects (damage, lights, pushes, secrets) each run as one interaction per level, only when the level has such sectors.

## What the player gets

- Doors: manual, remote, key-locked and timed, with per-side and per-key activation.
- Lifts, rising floors, stairs, perpetual platforms, moving ceilings, crushers and the donut.
- A fixed-height raise lifts the floor again at each trigger, up to the ceiling; fixed-height and next-higher-floor triggers aim from the live floor heights.
- A switch pressed on a busy floor stays unspent: it is used only when its action really starts.
- Movers crush, reopen or stall against whoever blocks them.
- Wall textures stay pegged as the original draws them: a floor-pegged wall or switch rides its floor, an unpegged riser stays pinned to the world.
- Sector effects: damaging floors, floor mutations ("+change"), scrolling walls, dynamic lights, distance shading, secret counting.
- Walk-over lines turn rooms dark, light them up or set them strobing; switches only light them up or turn them dark.
- Heretic pushes (wind, conveyors, ice) act on every player and on monsters, corpses included.

## How it is built

- `WadMapAnalyzer` reads the map and finds which sectors are doors, lifts, rising floors and stairs, and which lines trigger them.
- The special tables (speeds, targets, W1/WR, keys) live in `WadConstants`; a game profile can extend them.
- One builder per family turns the analysis into instances: `WadDoorBuilder` (doors, ceilings, crushers), `WadLiftBuilder`, `WadRisingFloorBuilder`, `WadStairBuilder`.
- A door or lift carries one animation cycle per special that targets it; the trigger passes its cycle key to `Instance.start`.
- Trigger builders make separate objects: `WadSwitchBuilder` (switch panels or invisible use zones), `WadWalkTriggerBuilder`, `WadTeleportBuilder`, `WadGunTriggerBuilder`.
- `WadMapAnalyzer.resolveTaggedTargets` and `moverFamilies` find the instances a tagged line moves; `DoomTriggerTargets.fire` starts them.
- `WadWorldBuilder` adds the vanilla guards: use range and front side of doors and switches, keys, real line crossing (`WadLineCrossing`).

## How it runs

- `DoomSwitchInteraction` presses a switch, swaps its SW1/SW2 texture, and changes nothing (no swap, no sound, not spent) when no target took the action.
- `DoomWalkTriggerInteraction` and `DoomTeleportInteraction` fire when a player really crosses the line; `DoomMonsterSystem` fires the lines monsters cross.
- `DoomGunTriggers.onTrace` tests the players' hitscan shots and melee strikes against gunfire lines; `DoomBossDeath` runs the profile's `bossActions()` when the last monster of a boss type dies on its map: movers start or the level exits.
- Line actions that move nothing (lights) go through `DoomLineActions`, which binds an action name to its handler.
- `DoomSectorDamageInteraction`, `DoomSecretInteraction` and `DoomSectorPushInteraction` ask `DoomSectorZones` which sector an actor is in.
- `DoomSectorLightInteraction` runs the light effects, sector by sector.
- `DoomMoverPressure` gives monsters the player's crush, reverse or stall rules and turns pinched corpses into gibs; `DoomMoverSounds` plays the mover sounds.

## Files

| File | Role |
|---|---|
| `website/js/doom/wad/convert/` | Map analysis, mover and trigger builders, runtime interactions |
| `website/js/doom/wad/convert/wadMapAnalyzer.js` | Finds movers, triggers and tagged targets |
| `website/js/doom/wad/convert/wadConstants.js` | Special tables, speeds, texture anchors |
| `website/js/doom/weapon/doomGunTriggers.js` | Lines triggered by gunfire |
| `website/js/doom/monster/doomBossDeath.js` | Map action on the last boss death |
| `website/js/doom/monster/doomMoverPressure.js` | Mover pressure on monsters and corpses |
| `website/js/doom/sound/doomMoverSounds.js` | Door, plat, floor and ceiling sounds |
