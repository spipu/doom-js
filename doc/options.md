# Options and settings

[← Documentation](./README.md)

The options let the player tune the display, the game rules, multiplayer, sound and controls; every choice persists in IndexedDB.
The settings are declared once, as a table of definitions in `DoomSettings`, from which the pages are built and the game reads its values.
The same files hold the input devices, the translations (en / fr / it / es) and the startup repair of stored values.

## What the player sees

- **Options & persistent settings**: Display, Game, Multiplayer, Sound and Controls pages, full keyboard and gamepad remapping included (one key, button or stick axis per action), with a confirmed reset.
- The Multiplayer page, offered from a WAD's options and Multiplayer screen and from the pause's Multiplayer entry, holds the cooperative and deathmatch game settings and the player's nickname.
- The nickname is typed on an on-screen keyboard laid out like the interface language's (AZERTY in French, QWERTY otherwise), walked with the mouse, touch, arrows or gamepad, or on the physical keyboard; never through the OS keyboard.
- **Renderer choice**: the Display page picks one of the four rendering modes (see [the Spipu3D engine](https://github.com/spipu/3d-engine/blob/main/doc/engine.md)), WebGL by default.
- A renderer change applies to the running level without reloading it: the screen, the engine and the HUD are rebuilt on the next frame no menu covers, or when the pause closes; the level and the player carry on untouched.
- **Inputs**: keyboard+mouse, gamepad (press a button to activate it), or a touch virtual gamepad laid out for a 4-finger claw grip, with per-gesture dead zones and firing sensitivity.
- **Translation (en / fr / it / es)**: the interface texts go through a translation catalog addressed by code, the finale texts of Doom and Heretic included (a WAD's own texts, such as Freedoom's, stay as written); numbers and dates follow the locale (`Intl`, `toLocaleDateString`).

## How it works

- `AppSettings` stores `{key, value}` rows and knows the generic types: `bool`, `list`, `text` and the control bindings `char` (a key), `padButton` and `padAxis`. A key, button or axis serves one action only (`bind`).
- `DoomSettings` (global `doomSettings`) extends it with `DEFINITIONS` and dedicated getters such as `getDisplayRenderer()`; keys are grouped by prefix (`display.`, `game.`, `multiplayer.`, `sound.`, `controls.`, `pad.`, `virtual_pad.`, `mouse.`, `keyboard.`).
- `MenuOptionsModal` extends the generic `AppMenuSettingsModal`: a tab per page, the Multiplayer tab outside a game only (in game it opens from the pause), and a Controls page that first picks the device.
- After each change, `_applySettings` pushes the values to the inputs (`DoomSettings.applyToInputs`), the language (`applyToTranslator`) and the sound volumes.
- A `text` setting opens `AppMenuTextEntryModal` with `AppMenuVirtualKeyboard`, filtered by the setting's charset.
- The renderer: `DoomPresentation.applyRendererSetting` rebuilds the display only when no menu covers the screen (a frame without menu, or the pause closing), so a screen rebuilt under an open menu never covers it. A multiplayer session forces WebGL on every device; on the host, the pause's options then hide the renderer.
- The raw devices live in `website/js/webapp/input/` (keyboard, mouse, gamepad, virtual gamepad); in `website/js/engine/input/`, `InputGamepad` and `InputVirtualGamepad` lay the game actions over the pads and `Inputs` picks the active device.
- The devices never reach the simulation directly: a command sampler (`InputCommandSampler`) turns them into one plain-data command per turn (movement axes, look angles in degrees, named buttons with the game's fire, weapon switch and full-kit cheat, the weapon wheel steps), which the world and the game consume.
- Translations: `main.js` adds the catalogs of `AppMenuTranslations` and `DoomTranslations` to `appTranslator`, English as fallback; `doomFinaleTexts.js` fetches the finale catalogs of the games that have one. An unknown code returns the code itself.

## Robustness

- A failed build of the first level reports its cause and returns to the WAD's menu (the WAD list when the WAD is unknown); a later level that fails returns to the WAD's menu.
- A stored setting that no longer matches what its declaration allows is repaired at startup (`AppSettings._repairValues`): a text setting keeps what its sanitising accepts, any other falls back to its default.
- Every menu screen shows the aggregated version, the webapp stats and the copyright (footer of `AppMenuAbstractScreen`).

## Files

| File | Role |
|------|------|
| `website/js/doom/doomSettings.js` | Setting definitions and game getters |
| `website/js/webapp/appSettings.js` | Generic persistent settings, bindings, repair |
| `website/js/doom/menu/menuOptionsModal.js` | Options pages |
| `website/js/webapp/menu/appMenuSettingsModal.js` | Generic settings pages and tabs |
| `website/js/webapp/menu/appMenuVirtualKeyboard.js` | On-screen keyboard |
| `website/js/webapp/input/` | Keyboard, mouse, gamepad and virtual gamepad devices |
| `website/js/engine/input/inputCommandSampler.js` | One command per turn for the simulation |
| `website/js/doom/doomTranslations.js` | Doom texts in en / fr / it / es |
| `website/js/webapp/appTranslator.js` | Translation lookup by code |
