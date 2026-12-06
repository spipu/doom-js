# World things

[← Documentation](./README.md)

The decoration and pickup THINGS of a level (keys included) are read from the THINGS lump, filtered by skill and game mode, and drawn as camera-facing sprites.
What each thing type is comes from the game profile; the converter only resolves and places it.
Pickups are engine instances with a proximity interaction that applies their effect to the player.

## What the player gets

- Every decoration and pickup is a camera-facing sprite, lit by its sector and animated like the original.
- A sprite in a sector with a light effect pulses with that sector.
- Solid decorations block, and things standing on a moving floor follow it; hanging things stay on the ceiling.
- Pickups are reached inside a vanilla-style cylinder, so a key on a ledge can be taken from the floor below.
- A pickup that would do nothing (full health, armour or ammo, key already held, owned weapon with full ammo) stays on the ground, unless it counts towards the item score.
- Effects cover weapons, ammo, backpack, health, armour, keys, power-ups and the megasphere.
- Weapons, keys and power-ups ring their own pickup sound; other items play the plain item sound.
- In coop, placed weapons and keys stay on the ground, as the profile says. Deathmatch leaves the keys out; with the weapons-stay option, placed weapons stay; with the items-respawn option, taken map items come back, except the types the profile excludes.

## How it works

- The profile gives `thingDecorations()` and `thingTypes()`; `createThingCatalog()` turns them into a `DoomThingCatalog`.
- `DoomThingCatalog.getThingForType(type)` returns a descriptor: kind (decoration, pickup, spot), frames, solid, radius, ceiling, effect.
- `WadSpriteBank` decodes the WAD sprites into engine textures, with their offsets.
- `WadThingBuilder` reads THINGS, filters by skill and game mode, finds each thing's sector and prepares its sprite frames; Heretic's mace spots skip the filters and one per group spawns.
- `WadWorldBuilder._registerThings` creates one shared `Billboard` per sprite, light, light group and kind (pickup or not), and one `Instance` per thing.
- Solid things get a box collision; `_resolveThingFloor` makes a thing ride the lift, rising floor or stair under it.
- Pickups get a `proximity` trigger with a cylinder of `PICKUP_RADIUS` and a reach below the feet of `PICKUP_REACH_BELOW` (both in `WadConstants`).
- `DoomSimulation` adds one `DoomPickupInteraction` per map pickup and per monster drop template; it calls `DoomItemRules.applyPickup` and removes the instance once taken, unless it stays on the ground.
- `DoomItemRules` applies the effect to the player; the definitions come from `DoomItemCatalog` (weapons, ammo, items of the profile).
- With the deathmatch items-respawn option, `DoomItemRespawnQueue` and `DoomPickupSpawner` bring taken map items back on the floor where they stood.

## Files

| File | Role |
|---|---|
| `website/js/doom/object/` | Definitions: decorations, items, weapons, ammo, thing catalog |
| `website/js/doom/object/doomThingCatalog.js` | Thing type to descriptor |
| `website/js/doom/wad/convert/wadThingBuilder.js` | Reads THINGS, filters and prepares sprites |
| `website/js/doom/wad/convert/wadSpriteBank.js` | Sprite decoding |
| `website/js/doom/wad/convert/doomPickupInteraction.js` | Pickup on contact |
| `website/js/doom/doomItemRules.js` | What a pickup does to the player |
| `website/js/doom/doomItemRespawnQueue.js` | Respawn of taken items |
| `website/js/engine/entity/billboard.js` | Generic camera-facing sprite (engine) |
