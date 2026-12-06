# Liquids

[← Documentation](./README.md)

Each game declares which floor flats are liquids and what they throw out when hit.
These tables decide where impact decals are left out, where a splash appears, and where a translucent water line is drawn.
The tables are read when a level is built; the splashes are spawned while it runs.

## What the player gets

- Flats a game declares as liquid, and its falls and other liquid walls, take no impact decal.
- A liquid flat with a splash answers a shot, a shell, a body falling in or a blast close by with a ripple, a piece thrown out and the liquid's sound, each when its terrain declares it.
- Heretic's water, lava and sludge are described this way; a WAD's own TERRAIN lump overrides these tables entry by entry, so any flat can splash, or stop splashing.
- Water surfaces: an optional Display setting, on by default and applied when a level loads, draws a translucent water line over liquid floors.
- Shots, shells and splashes then meet that line instead of the floor beneath, which shows darker through it.
- In Heretic, players and everything else stand 10 units (the terrain's footclip) below the water line either way, as in the original; a "+change" floor is left as it is.
- In the Doom family the floor is untouched and the line sits above it, wherever the banks around leave room for one.
- In the Doom family, a dry lift beside the water, or a "+change" floor rising out of its own water, keeps its original course and goes through the water line.
- In every game, a moving liquid floor carries its water line with it.
- With sub devices, each one builds the level with the water setting of the main device.
- Generic splash: a liquid flat with no splash of its own (every Doom family liquid) still answers, with our own greyscale masks colourised by the average colour of the flat (Doom nukage splashes green, blood red).
- It is mirrored left or right at random and its flying piece is tilted at its own angle, so impacts do not all stamp the same picture.
- The generic splash is silent and has no setting; no original game had it.

## How it works

- The game profile gives the tables: `terrainFlats()` (flat to terrain), `terrains()` (splash parts, sound, `footclip`), `liquidWallTextures()`, `liquidSurface()`, `genericSplash()`.
- `WadTerrainBank` starts from those tables and overlays the WAD's TERRAIN lump; `terrainGame()` picks the `if<game>` branches of the lump.
- `WadTextureBank.isLiquidWall` marks liquid wall textures, so `WadMeshBuilder` exports their faces without decals.
- `WadLiquidSurfaces` places the water line from the terrain's `footclip`: mode `sink` (Heretic) lowers the physical floor and lays a sheet at the map's floor height, mode `raise` (Doom family) only adds a sheet above it; with the setting off, no sheet is built.
- `WadWorldBuilder` builds the terrain bank and the texture bank and gives the level a `DoomTerrain` service; the water setting comes from `AbstractGameRole.waterEffects()`.
- `DoomTerrain` reads the sector's live floor flat (`DoomSectorSurfaces`), so a floor changed at runtime splashes as its new flat.
- Its single entry point `splashAt` (or `splashAtHit` for a ray hit on the floor) is called by hitscan, projectiles, falling bodies and blasts only.
- `DoomGenericSplash.apply`, called by `DoomLevelLoader`, bakes a tinted splash for every liquid flat of the level that has none, using the flat colours measured at build; it is skipped while the splash masks are not decoded yet.

## Files

| File | Role |
|---|---|
| `website/js/doom/wad/convert/wadTerrainBank.js` | Liquid flats and splashes: profile tables plus TERRAIN lump |
| `website/js/doom/wad/convert/doomTerrain.js` | Runtime splash under a point, sink depth |
| `website/js/doom/wad/convert/wadLiquidSurfaces.js` | Water lines, sheets and lowered floors |
| `website/js/doom/weapon/doomGenericSplash.js` | Colourised splash for undescribed liquids |
| `website/js/doom/wad/profile/` | Per-game terrain, liquid wall and water line tables |
