# Levels and story texts

[← Documentation](./README.md)

Exits follow the vanilla progression, secret exits included, with `UMAPINFO` overrides honoured. Each exit opens a tally modal
(time, enemies, items, secrets), then the chapter text when a chapter ends and the game has one, then the next level.

## Exits

- Exit specials, as internal codes after the profile's translation (Heretic's 105 becomes 124): switch 11 (normal) and 51 (secret), walk-over 52 (normal) and 124 (secret).
- `WadSwitchBuilder` and `WadWalkTriggerBuilder` mark them; `DoomSwitchInteraction` and `DoomWalkTriggerInteraction` call the exit callback.
- Damage sector 11 also exits (normal) once the player's health is 10 or less.
- A boss death whose map action is an exit (`DoomBossDeath`), the Icon of Sin's death and a deathmatch frag or time limit also exit (normal); all reach `DoomGame._onLevelExit(secret)`, which shows the tally.
- When there is no next level (end of game), the game goes back to the WAD's menu.

## Progression (`WadMapInfo`)

- One `WadMapInfo` per `startFromWad`; `nextLevelCode(current, secret)` is a plain lookup.
- Defaults follow the vanilla rules on level codes; per-game slots come from the profile's `progressionRules`.
- ExMy: secret exit goes to ExM9, ExM9 returns to its episode, the normal exit of ExM8 ends the game.
- MAPxx: secret exit goes to MAP31, then MAP32; both return to MAP16; MAP30 ends the game.
- The profile's `explicitRoutes` override these patterns (Heretic's E6M3 loops back to E6M1).
- Every other exit follows lump order; a target absent from the WAD also falls back to lump order.
- A `UMAPINFO` lump overrides the defaults of each map it describes (next maps, end of game, level name, music, texts); without `nextsecret`, its secret exit goes to its `next` map.

## Tally

- `DoomLevelStats` counts kills, items, secrets, level time and frags.
- `MenuModal.tally` shows the title, the time and one line per score (bar, count, percentage).
- The title reads "Level … finished!" (or the code and name when the level has a name); at the end of the game, "Episode finished!" after an ExMy level, "Game over!" otherwise.
- In cooperative and deathmatch games, the scores become a table with one column per player; in deathmatch, each player's frags against every other, plus a total column.

## Chapter texts

- `WadMapInfo.finaleFor` says if a chapter ends, from the profile's clusters or the `UMAPINFO` texts.
- `DoomGame._finaleText` picks the text, then `DoomFinaleTexts.reflow` joins the wrapped lines of each paragraph.
- Order: `UMAPINFO`, then the WAD's `DEHACKED` strings (`WadDehackedStrings`), then the game catalog.
- `DoomFinaleTexts` loads at startup the catalog of each profile that declares one (`finaleAssets()`): Doom and Heretic. TNT and Plutonia have none, so their chapters end without text unless the WAD carries one.
- `MenuModal.finale` shows the text with one button; a sub device shows it without the button.

## Files

| File | Role |
|---|---|
| `website/js/doom/doomGame.js` | Exit, tally and story text sequence |
| `website/js/doom/wad/convert/wadMapInfo.js` | Next level, `UMAPINFO`, chapter ends |
| `website/js/doom/doomLevelStats.js` | Level statistics |
| `website/js/doom/doomFinaleTexts.js` | Finale text catalogs |
| `website/js/doom/wad/wadDehackedStrings.js` | Texts from the WAD's `DEHACKED` lump |
| `website/js/doom/menu/menuModal.js` | Tally and story text modals |
