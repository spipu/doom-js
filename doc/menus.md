# Menus

[← Documentation](./README.md)

The menus take the player from the stored WAD files to a running level, then back.
`MenuNavigator` is the entry point of the menu screens: it opens the storage, switches between the screens and launches the game.
Mouse, keyboard, gamepad and touch drive every menu the same way, through the generic layer of `website/js/webapp/menu/`.

## What the player sees

- **WAD list**: stored WADs persist in IndexedDB across sessions and updates; the selected one's detail (version, size, date added) sits beside the list with a *Play* button. On a touch screen a first tap selects a WAD, a second opens it.
- With no WAD stored, the list says a game file is needed and points to *Add a WAD file*, where the free WADs download in two clicks, then to *Help*.
- *Add a WAD file* opens a choice between an address, a local file and the free WADs (Freedoom Phase 1 and Phase 2, Doom shareware, listed in `DoomExternalLinks.FREE_WADS` and hosted on www.spipu.net, their title read from the editions table by their SHA-1, greyed and out of reach with *Already in the list* when that edition is stored); a WAD is deleted after a confirmation.
- A known official release, recognised by file hash, is listed under its game and edition (Doom 1 - Ultimate, Doom 2 - Plutonia, Freedoom - Phase 2…), its version (v1.9, v0.13.0) in the detail; the file name stands in for an unrecognised file.
- A SHA-256 fingerprint of the file, computed at import (or later for a WAD stored before it existed), is how multiplayer devices check they play the same WAD; a refusal names the host's WAD.
- Importing a file already stored, or an older release of a stored game, is refused with the reason.
- A newer release of the same line updates the stored WAD after a confirmation naming both versions, keeping its saves: those on a level the update changed restart from that level's beginning with their equipment, those on a level it removed are deleted. A re-release such as Unity or BFG is added alongside the original.
- A *Join a game* button pairs with a host and finds by itself which stored WAD it plays, saying when it is missing or held in another version.
- **WAD menu & game flow**: over the WAD's own title picture, *Continue* (its latest save, only when it has one), *New game*, *Load game*, *Multiplayer*, *Options*, *About*, *Quit*, with *Report a bug* (the GitHub issues page) in the corner.
- *New game* offers the episodes actually present in the WAD (the choice is skipped for a single one), then the five vanilla skills plus a pacifist skill 0 (the normal-skill world, but the monsters never attack), with the original per-skill rules.
- **Pause menu**: `ESC` or the gamepad pause button opens, over the blurred and darkened game, a menu headed by the WAD then the episode, level and level name; it freezes the game on the host, not on a sub device: resume, restart the level (after a confirmation, solo and cooperative only, from the host), load and save (same limits), multiplayer (on the host), options, leave the level (on a sub device: leave the game or the screen sharing).
- **Death menu**: in a single-player game, on the host only (not on a screen-sharing device), a second after the player dies, over the level that keeps running: restart the level with the equipment you entered it with, start a new game, load a save, leave the level. The original's special endings (E1M8) still end the level instead.

## How it works

- `main.js` creates a `MenuNavigator`. Its `_boot` opens the database, reads the settings and the save store, applies the language and the inputs, and starts the sound before the first screen shows.
- The navigator owns one instance of each screen (`WadListScreen`, `WadMenuScreen`, `EpisodeScreen`, `DifficultyScreen`, `MultiplayerScreen`, `FallbackScreen`) and shows one at a time (`_switchTo`).
- Screens call the navigator back to move on: `openWadMenu`, `openEpisodes`, `openDifficulty`, `startNewGame`, `startFromSave`.
- Every screen extends `AbstractMenuScreen` (doom title, WAD title picture, doom modals), itself built on the generic `AppMenuAbstractScreen`.
- The screens never touch the WAD storage directly: `WadRegistry` is the facade that lists, imports, updates and removes WADs, over `WadStorage`.
- Known editions come from the hash table of `doomWadEditions.js`; the episodes come from the WAD's level codes (`WadRegistry.episodesOf`).
- `FallbackScreen` replaces the menus when the storage cannot be opened (blocked, full or unavailable).
- In game, `DoomGame` opens `MenuPauseModal` and `MenuDeathModal` on a transparent display over the level. Both extend `AbstractGameMenuModal`, which hands the game's save context to the save-slot modal.
- `MenuModal` adds the doom modals to `AppMenuModal`: the end-of-level tally, the finale texts and the offer made for an outdated save.
- Joining a game goes through `MenuJoinFlow`; the pause's Multiplayer entry opens `MenuMultiplayerModal`.

## Files

| File | Role |
|------|------|
| `website/js/doom/menu/menuNavigator.js` | Entry point: boot, screen switching, game launch |
| `website/js/doom/menu/` | Screens (`wadListScreen.js`, `wadMenuScreen.js`, `episodeScreen.js`, `difficultyScreen.js`) and modals |
| `website/js/doom/menu/menuPauseModal.js` | Pause menu |
| `website/js/doom/menu/menuDeathModal.js` | Death menu |
| `website/js/doom/wad/wadRegistry.js` | WAD management facade used by the screens |
| `website/js/doom/wad/doomWadEditions.js` | Known official releases, by file hash |
| `website/js/webapp/menu/` | Generic menu layer (display, list navigation, modals) |
