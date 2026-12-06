# Sound and music

[← Documentation](./README.md)

Game sound effects and music both come from the WAD itself: no external asset is needed.
The engine layer (`website/js/engine/sound/`) plays sounds and music without knowing Doom.
The game layer (`website/js/doom/sound/`) fills it from the selected WAD and decides what plays and where.

## Sound effects

- The WAD's own sounds are decoded in the browser: weapons, pickups, movers, teleports, player, monsters, Heretic ambients.
- `DoomSoundSystem`, held in the global `doomSound`, is the single entry point for the menus and the game.
- `loadForWad()` runs in the background when a WAD is selected, and again before a game starts (a no-op for the WAD already loaded): the profile's `soundDefs()` table names the lumps to decode.
- `WadSoundDecoder` turns each DMX lump into raw PCM; `SoundSampleLoader` stores it as an engine `SoundSample`.
- `DoomSoundCatalog` resolves a logical sound name to a lump, with aliases, random picks and per-sound limits.
- `DoomSoundListener` is the player's ear: it turns distance and angle into gain and stereo pan, per game.
- `SoundEffectPlayer` plays each sound on a channel (source, gain, pan) and limits how many play at once.
- The simulation emits most sounds as turn events (`DoomTurnEvents`); `DoomTurnEventPlayer` plays them through `doomSound`.
- `DoomMoverSounds` voices doors, lifts, floors and ceilings from the engine's motion-change hook, calling `doomSound` directly.
- `DoomAmbientSounds` runs looping ambient points, and Heretic's ambient scheduler on a `DoomSoundSequencePlayer`.
- Monster sounds come from the profile (`monsterSounds()`); `setPaused()` freezes the effects under the pause menu, the multiplayer start lobby and the end-of-level screens.
- The menus use light synthesized clicks (`SoundSynth`, `UI_TONES`), never a WAD lump, so they do not depend on the WAD.
- Distinct accents mark navigation, validation, cancel and a refused input; `AppMenuSound` hands the menu events to `doomSound.playUi()`.

## Music

- The WAD's own songs (MUS or MIDI lumps) are synthesized in real time on an OPL3 FM emulator.
- The emulator is libADLMIDI, vendored in `website/lib/libadlmidi/`, running in an AudioWorklet.
- It is fed with the WAD's own GENMIDI instrument bank, converted by `WadGenmidi.toWopl()`: the original Sound Blaster sound; without a valid GENMIDI lump no music plays.
- The engine defines the `SoundMusicSynth` contract; `SoundMusicSynthAdlMidi` is the only class that calls the library (`DoomSoundSystem` only gives it the file paths).
- `SoundMusicPlayer` plays one track at a time and fades out a leaving song over 500 ms.
- Title music plays once on the WAD menu (`playMenuMusic()`, lumps from the profile's `menuMusicLumps()`).
- In game, each level plays its own song: `WadMapInfo.musicLumpsFor()` returns the profile's `levelMusicLumps()` (vanilla reuse rules), or the UMAPINFO music.
- The intermission theme plays over the tally (`playIntermissionMusic()`); the story screens play the finale song (`playFinaleMusic()`).
- Two live volume settings, music and effects, drive the two buses of `SoundEngine`, owner of the page's AudioContext.

## Files

| File | Role |
|---|---|
| `website/js/engine/sound/` | Engine: `SoundEngine`, `SoundEffectPlayer`, `SoundSynth`, `SoundMusicPlayer`, `SoundMusicSynthAdlMidi` |
| `website/js/doom/sound/doomSoundSystem.js` | Game entry point, global `doomSound` |
| `website/js/doom/sound/` | Catalog, listener, mover sounds, ambients, sound sequences |
| `website/js/doom/wad/wadSoundDecoder.js` | DMX sound lumps to PCM, music lump format |
| `website/js/doom/wad/wadGenmidi.js` | GENMIDI bank to WOPL for libADLMIDI |
| `website/js/doom/wad/convert/wadMapInfo.js` | Music lumps of each level |
| `website/js/doom/doomTurnEventPlayer.js` | Plays the turn's sound events |
| `website/lib/libadlmidi/` | Vendored OPL3 synthesizer (AudioWorklet and wasm core) |
