# On-the-fly WAD conversion

[← Documentation](./README.md)

Any doom-format level is converted in the browser when the player starts it.
Geometry, textures, animations and movers are instantiated directly into in-memory engine objects:
no generated file, no server. The converter is game-agnostic: game-specific data comes from the
[game profile](./game-profiles.md).

## Data flow

- Input: a `WadFile` (the parsed binary WAD) and a level code such as `E1M1` or `MAP01`.
- `DoomGame.startFromWad` opens a loader batch and calls `DoomLevelLoader.load`.
- `DoomLevelLoader` runs `WadWorldBuilder.build`, then adds weapon sprites, effect templates and projectile flights, plus decal templates and the generic splash once the shared graphics are decoded.
- `WadWorldBuilder.build` registers everything through the engine loaders and returns a `DoomBuiltLevel`.
- `DoomBuiltLevel` hands the level services and totals back to the game.
- `build` is async to await the SHA-256 of the map lumps and to yield between heavy phases, so the loading modal stays painted.

## Build steps (`WadWorldBuilder.build`)

- `WadConstants.applyGameExtensions` merges the profile's extra specials into the shared tables.
- `WadPalette` decodes the palette; `WadTerrainBank` then reads which flats are liquid and what they splash.
- `WadTextureBank` decodes the textures and flats, then `WadAnimationBank` the animations.
- `WadLevelParser` reads the map lumps; `WadLevelPatcher` applies the known map fixes; `WadBspTree` reads the BSP.
- `WadSpecialTranslator` turns the game's specials into internal codes: later passes only see these.
- `WadMapAnalyzer` finds doors, movers, triggers and sector effects.
- `WadDoorBuilder`, `WadLiftBuilder`, `WadRisingFloorBuilder` and `WadStairBuilder` build the movers.
- `WadStaticMapBuilder` builds the fixed map; switch, walk, gun and teleport builders add the triggers.
- Sector damage and light interactions, push and secret zones, terrain and things (`WadThingBuilder`) follow.
- Scale: 64 Doom units = 1 metre.

## Faithful to the original

- Engine rules (special meanings, speeds) are centralised in `WadConstants`, transcribed from the vanilla sources.
- A WAD lump wins over built-in data when present (`ANIMATED`, `SWITCHES`, `TERRAIN`, `UMAPINFO`).
- A two-sided middle texture is drawn only from the side whose sidedef carries it.
- A missing upper or lower texture is filled with the flat of the sector opposite, like GZDoom; a sky flat leaves the gap open.
- Map fixes come from the UZDoom compatibility list, matched by a SHA-256 of the map lumps.

## Files

| File | Role |
|---|---|
| `website/js/doom/doomLevelLoader.js` | Runs the world builder, then the visual banks |
| `website/js/doom/wad/wadFile.js` | Binary reader of a WAD file |
| `website/js/doom/wad/convert/wadWorldBuilder.js` | Conversion orchestrator |
| `website/js/doom/wad/convert/wadConstants.js` | Shared tables of specials and engine constants |
| `website/js/doom/wad/convert/wadLevelPatcher.js` | Applies the map compatibility fixes |
| `website/js/doom/wad/convert/doomBuiltLevel.js` | Result of a build, read by the game |
| `website/js/doom/wad/convert/` | Parsers, builders and runtime interactions |
