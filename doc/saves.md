# Saves

[← Documentation](./README.md)

The player has five save slots per WAD: saved from the pause menu, loaded from the WAD menu (Load, or Continue for the latest save), the pause menu and the death menu.
A save captures the level state and the local player, and loading rebuilds the level and restores them exactly (transient or cosmetic details excepted).
The level itself is never stored: loading replays the level build, then patches the saved state on top.

## What the player sees

- **Save / load**: five slots per WAD; the slot modal always shows five rows, a used one with its level, skill and date (seconds included) and a delete cross.
- Saving over a used slot and deleting a slot both ask for a confirmation; a *Saving* modal stays at least one second, then the game resumes.
- A dead player cannot save: the pause shows a message instead.
- A save made by an earlier version the game can no longer resume as is restarts its level from the beginning, with the saved equipment and keys (health back to full when lower, timed powerups gone) or with the starting equipment, or can be deleted.
- One from a version too different keeps only the restart with the starting equipment or the deletion.

## How it works

- `DoomSaveStore` (global `doomSaveStore`, opened by `MenuNavigator._boot`) stores each slot in two stores of the database: `save` holds the light metadata (WAD, slot, level, skill, date, format version), `saveFile` holds the snapshot. Listing the slots never reads a snapshot.
- Its API is small: `list(wadId)`, `read(wadId, slot)`, `write(meta, snapshot)` in one transaction, `remove(wadId, slot)`.
- **Save**: the pause hands the save-slot modal (`MenuSaveSlotsModal`) a save context built by `DoomGame._saveContext()`; it is null when the mode forbids saving (deathmatch), on a sub device or without WAD metadata, so the save and load entries are hidden.
- The capture goes `DoomGame.captureSnapshot` → the game role → `DoomSimulation.captureSnapshot` → `DoomGameSnapshot.capture`, which receives its dependencies as an explicit context.
- The snapshot is plain JSON-safe data: player state and position, level stats, random index, coded instances (doors, lifts, pickups…), interactions, gun triggers, sector surfaces, automap, monsters and missiles in flight.
- **Load from the WAD menu**: `MenuNavigator.startFromSave` boots the menu, then `_launchFromSave` reads the slot, checks its version, then builds a `DoomGame` with `setRestoreSnapshot` and starts the level with the saved spawn point (`DoomGameSnapshot.spawnOverrideOf`).
- **Load in game**: `DoomGame._loadFromSave` reads and checks the save before the running level goes down, so a broken slot does not cost the current game.
- `DoomGameSnapshot.apply` runs once the rebuilt level is wired, before the first frame: level stats, surfaces, instances, interactions, gun triggers, automap, monsters, missiles, then the player position (he may stand on a lift restored mid-travel) and the random index.
- Not saved: transient or cosmetic details (sprite effects, decals, sector sound targets, the fine weapon sprite state, as the weapon replays its raise, and the monsters' render smoothing) and, in coop, the other players: only the local player is captured.

## Format version

- `DoomSaveStore.FORMAT_VERSION` is a `major.minor` string; `compatibilityOf(snapshot)` answers `same`, `minor` or `major`.
- The minor changes when the saved level state no longer replays faithfully; the major when the player's state changes format. An addition that older saves can read with a default value changes nothing.
- On a `minor` or `major` gap, `MenuModal.outdatedSave` offers the choices above.
- The restart with equipment uses `DoomGameSnapshot.levelStartOf` (only the player's state is kept); the restart with the starting equipment uses `freshStartOf`, which reads only the slot metadata, so a snapshot whose format no longer reads still restarts its level.
- A WAD update sorts its saves in `WadRegistry`: a save on a changed level becomes a level start, one on a removed level is deleted.

## Files

| File | Role |
|------|------|
| `website/js/doom/save/doomSaveStore.js` | Slot storage and format version check |
| `website/js/doom/save/doomGameSnapshot.js` | Capture and restore of a running level |
| `website/js/doom/menu/menuSaveSlotsModal.js` | Save and load slot modal |
| `website/js/doom/menu/menuModal.js` | Outdated save choices |
| `website/js/doom/doomDatabaseSchema.js` | Database stores, `save` and `saveFile` included |
