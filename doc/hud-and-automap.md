# HUD and automap

[← Documentation](./README.md)

The HUD is a modern corner HUD (health, armor, ammo, keys, secrets, kills, weapon slots) that adapts to the loaded game.
A debug overlay (**H** by default), an optional crosshair and a translucent automap (**Tab** by default) share the same overlay.
The automap shows over the running game, revealed like the original.

## Game HUD and debug overlay

- `HudDoom` is the coordinator: the engine's `ScreenManager` drives one HUD, and `HudDoom` forwards each bind to the views that use it.
- `toggleMode()` switches between the game view and the debug view by visibility; only the active one is updated.
- `HudGameBar` is the game view: its own DOM and CSS, no WAD graphics, laid out in the screen corners.
- Bottom-left: health and armor bars, with the running power-ups above them. Bottom-right: ammo of the active weapon.
- Top-left: key pips (hidden when the rules give every key), secret and kill counts. Top-right: the numbered weapon slots and the active weapon name.
- The weapon slots and key colours come from the game profile (`weaponSlots()`, `hudKeyColors()`).
- When the rules score frags (deathmatch), the top-left corner shows the match clock and every player's frags instead of the counts.
- With the fps readout on, a ping source adds the ping during a multiplayer session.
- `HudDoomDebug` extends the engine's `HudDebug` (fps, position, inputs) and adds the level, the secret and kill counts (frags when the rules score them) and the equipment.
- `HudDoom` also builds the crosshair, shown while the `display.crosshair` setting is on, and blends the screen tints.

## Automap

- The automap is a translucent layer over whichever view is active; the game keeps running under it.
- `DoomPresentation.readViewToggles()` reads the HUD and map buttons and calls `toggleMode()` or `toggleAutomap()`.
- `WadAutomapBuilder` extracts the lines and BSP of the level; `WadWorldBuilder` wraps them in a `DoomAutomap`.
- `DoomAutomap` is game state, not display: the reveal runs even with the map closed, and the seen lines are saved.
- On each played frame, `DoomPresentation.revealAutomap()` calls `DoomAutomap.reveal()` with the player's view.
- `DoomAutomapReveal` replays the renderer's front-to-back BSP walk with an angular clipper: a hidden wall stays dark.
- Our own extra rule: nothing further than `AUTOMAP_REVEAL_RANGE` (20 m) is revealed.
- `DoomAutomap.roleOf()` gives each seen line its role: wall, floor step, ceiling step or locked; a two-sided line without a step is not drawn.
- `HudAutomap` draws in a 2D canvas, the whole level fitted to the panel, never centred on the player; north up, or a quarter turn when that draws it bigger.
- Colours come from the profile (`automapColors()`); locked lines are drawn thicker in their key's colour (`hudKeyColors()`), else in the profile's `locked` colour.
- The title holds the level code and name: the WAD's own name when it carries one, else the game's.
- With a map power-up (`DoomItemCatalog.hasMapPowerup()`), the unseen lines show in the profile's `notSeen` colour.
- The other players show as arrows in their slot colour, unless the rules hide them (deathmatch).
- A level without a usable BSP has no automap: the toggle does nothing.

## Files

| File | Role |
|---|---|
| `website/js/doom/hud/hudDoom.js` | HUD coordinator: views, crosshair, screen tints |
| `website/js/doom/hud/hudGameBar.js` | Game view in the screen corners |
| `website/js/doom/hud/hudDoomDebug.js` | Debug text overlay |
| `website/js/doom/hud/hudAutomap.js` | Automap drawing in a 2D canvas |
| `website/js/doom/automap/` | `DoomAutomap` (state, line roles, save) and `DoomAutomapReveal` (BSP reveal) |
| `website/js/doom/wad/convert/wadAutomapBuilder.js` | Automap lines and BSP from the WAD |
| `website/js/engine/hud/` | `AbstractHud` and `HudDebug`, the engine base classes |
| `website/js/doom/doomPresentation.js` | Reads the HUD and map toggles, runs the reveal |
