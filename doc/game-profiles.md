# Game profiles

[← Documentation](./README.md)

Everything game-specific (things, specials, weapons, monsters, progression, skies, sounds, HUD)
is profile data, auto-detected from the WAD content. The rest of the code holds only generic
logic and asks the profile for the game's data.

## Supported games

- Doom, Doom II, TNT: Evilution, The Plutonia Experiment, Freedoom and Heretic are recognised and playable.
- Doom and Doom II, TNT, Plutonia and Heretic carry their own level names; Freedoom takes them from its WAD.
- Unknown WADs fall back to the doom-format baseline.

## Class hierarchy

- `AbstractGameProfile`: the contract; a required method that is not implemented throws, optional ones return a neutral default.
- `DefaultGameProfile`: the concrete doom-format baseline (vanilla Doom catalogs and rules), also used for unknown WADs.
- `DoomGameProfile`: id Doom and Doom II; adds episode and level names, finale texts and map fixes.
- `TntGameProfile` and `PlutoniaGameProfile` extend `DoomGameProfile` with their own level names.
- `FreedoomGameProfile` and `HereticGameProfile` extend `DefaultGameProfile`.
- A game profile overrides only what differs from its parent.
- Adding a game means one subclass and one entry in `GameProfileList`.

## Detection

- `GameProfileList.getForWad` probes each profile's `matchesWad`, which looks for lumps only that game carries.
- Order: Heretic (`MUS_E1M1` or `TINTTAB`), Freedoom (`FREEDOOM` or `FREEDM`), TNT (`REDTNT2`), Plutonia (`CAMO1`), Doom (`M_DOOM`).
- The most specific game comes first, as Freedoom also carries `M_DOOM`.
- `GameProfileList.getAll` serves boot-time loaders that must cover every game (decal and splash images, finale texts, map fixes).

## How the profile is used

- `DoomGame.startFromWad` picks the profile, then builds the item, thing and monster catalogs from it.
- The profile goes to `WadWorldBuilder` (through `DoomLevelLoader`) and to `WadMapInfo` for the progression.
- `WadSpecialTranslator` applies the profile's special remaps once on the parsed level, before the later build passes.
- Examples: `skyForLevel`, `weaponSlots`, `soundDefs`, `monsterDefs`, `progressionRules`, `levelNames`.
- Level name order: `UMAPINFO`, then the WAD's `DEHACKED` strings (Freedoom), then `levelNames()`.
- TNT and Plutonia have no transcribed finale texts, so their chapter ends show no story text unless the WAD brings its own (`UMAPINFO`, `DEHACKED`).

## Files

| File | Role |
|---|---|
| `website/js/doom/wad/gameProfileList.js` | Registry and WAD detection |
| `website/js/doom/wad/profile/abstractGameProfile.js` | Contract of a profile |
| `website/js/doom/wad/profile/defaultGameProfile.js` | Doom-format baseline and fallback |
| `website/js/doom/wad/profile/hereticGameProfile.js` | All Heretic differences |
| `website/js/doom/wad/profile/` | One profile per game |
| `website/js/doom/wad/convert/wadSpecialTranslator.js` | Applies the special remaps |
