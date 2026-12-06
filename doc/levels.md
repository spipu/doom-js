# Levels and story texts

[← Documentation](./README.md)

Exits follow the vanilla progression, secret exits included, with `UMAPINFO` overrides honoured.
Each exit opens a tally modal (time, enemies, items, secrets), then the game's own chapter text
when a chapter ends, then the next level.

## Exits

- Exit specials: switch 11 (normal) and 51 (secret), walk-over 52 (normal) and 124 (secret).
- `WadSwitchBuilder` and `WadWalkTriggerBuilder` mark them; `DoomSwitchInteraction` and `DoomWalkTriggerInteraction` call the exit callback.
- The callback reaches `DoomGame._onLevelExit(secret)`, which shows the tally.
- After the last level, the game goes back to the menu.

## Progression (`WadMapInfo`)

- One `WadMapInfo` per `startFromWad`; `nextLevelCode(current, secret)` is a plain lookup.
- Defaults follow the vanilla rules on level codes; per-game slots come from the profile's `progressionRules`.
- ExMy: secret exit goes to ExM9, ExM9 returns to its episode, the normal exit of ExM8 ends the game.
- MAPxx: secret exit goes to MAP31, then MAP32; both return to MAP16; MAP30 ends the game.
- Other levels follow lump order; a target absent from the WAD also falls back to lump order.
- A `UMAPINFO` lump overrides the defaults field by field (next maps, end of game, level name, texts).

## Tally

- `DoomLevelStats` counts kills, items, secrets and level time.
- `MenuModal.tally` shows the title, the time and one bar per score.
- The title reads "Level … finished!", "Episode finished!" or "Game over!".
- In multiplayer, the scores become a table per player (frags in deathmatch).

## Chapter texts

- `WadMapInfo.finaleFor` says if a chapter ends, from the profile's clusters or the `UMAPINFO` texts.
- `DoomGame._finaleText` picks the text: the WAD's own text when it tells its own story, else the translated catalog.
- Order: `UMAPINFO`, then the WAD's `DEHACKED` strings (`WadDehackedStrings`), then the game catalog.
- `DoomFinaleTexts` loads the catalogs of every profile (`finaleAssets()`) and reflows the lines.
- `MenuModal.finale` shows the text with one button.

## Files

| File | Role |
|---|---|
| `website/js/doom/doomGame.js` | Exit, tally and story text sequence |
| `website/js/doom/wad/convert/wadMapInfo.js` | Next level, `UMAPINFO`, chapter ends |
| `website/js/doom/doomLevelStats.js` | Level statistics |
| `website/js/doom/doomFinaleTexts.js` | Finale text catalogs |
| `website/js/doom/wad/wadDehackedStrings.js` | Texts from the WAD's `DEHACKED` lump |
| `website/js/doom/menu/menuModal.js` | Tally and story text modals |
