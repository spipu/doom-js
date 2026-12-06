# Multiplayer

[← Documentation](./README.md)

Up to four devices play together by scanning QR codes both ways: a direct WebRTC link, with no game server or account (public STUN servers only find the addresses). The host (the main) runs the only simulation; the other devices (the subs) show the state it sends each turn.

## Screen sharing

- The pause menu's Multiplayer entry shares the running game: a lobby of up to four players; the host can add, remove and stop. Others join from the WAD list or a WAD's Multiplayer screen; while a device connects, the host sees whom it is connecting to.
- A device that cannot reach the host is told so at once when the two address lists show no route, otherwise once the link fails or its wait runs out (30 s, scan included): on another network (mobile data against the host's Wi-Fi), with what to do (the same Wi-Fi, or one device's hotspot); on the same network, that this Wi-Fi may keep its devices apart.
- Joined devices show the host's game live (view, HUD, monsters, shots, doors, sounds, effects) and follow its level changes, restarts and loaded saves; they see its pause, its death, its tally and chapter texts (in their own language, unless the WAD carries the text), and go back to their menu when its game is over.
- A device too slow to answer is named on screen while the game waits for it, and dropped if it stays silent. A page sent to the background (a phone's locked screen) no longer holds the game (in cooperative and deathmatch its player stands still); it picks up on its return, unless it stayed away over a minute (then it is dropped); it is shown as away in the lobby and announced to the others.
- In cooperative and deathmatch, a player whose link is lost keeps its seat until the end of the level, unless a newcomer finds no free slot: joining again under the same nickname gives back its player and scores, and its equipment if it was alive.
- With the fps readout on, a joined device shows its ping to the host, and the host the worst ping of its players. In screen sharing, a joined device's touch pad keeps only the menu and the map.

## Cooperative

- The pause menu's Multiplayer entry opens the running game to others, or turns a screen sharing into one, after a game settings screen (friendly fire); the WAD's Multiplayer screen also starts a new cooperative game, its first level already holding the multiplayer items, the lobby shown over it until Start.
- Each joined device plays its own player with its full controls, drops in at its start (another free one when it is taken) during the level, leaves whenever it wants, and follows every level change.
- Players see each other in their slot's colour (walking, shooting, hurt, dying, squashed when crouching) and as coloured arrows on the map; the lobby shows the colours; a player who leaves is named on screen for a moment. Shots, cries and falls are heard from where they happen; a pickup rings for its taker alone.
- A dead player respawns at its start (or another free one) by pressing use, leaving its corpse; placed weapons and keys stay on the ground for everyone.
- The tally gives each player's kills, items and secrets; the host saves and loads the game, the other players following it.

## Deathmatch

- The WAD's Multiplayer screen starts a new deathmatch through the same episode, difficulty, game settings and lobby screens.
- Every player enters and respawns on a random free deathmatch start (its own start when none is found), holding every key while the map's keys stay out; monsters are there or not as the settings say; every attack hurts the others; there is no save, load or cheat; the map never shows the other players.
- The HUD shows the match clock (down to the time limit, or up without one) and every player's frags in slot order behind their colours, one's own in bold; a death by one's own attack or by nothing counts against oneself, one by a monster counts for nobody.
- The settings choose weapons that stay on the ground (with extra ammo, except in Heretic) or map items that come back after a while, with an effect and a sound, except those dropped by monsters and the power-ups the profile lists: invulnerability and partial invisibility in Doom, the ring of invincibility in Heretic (`DoomItemRespawnQueue`).
- A frag limit or a time limit ends the level, whose tally shows every player's frags against every other; each level starts once every player already in the match has built it, or is dropped after a minute; the match ends for everyone on the last level, or for the host once nobody is left to play against.

## How it works

- Pairing: `NetHostPairing` and `NetGuestPairing` exchange an invite and an answer as QR codes (`QrEncoder`, `QrScanner`); `NetReachability` judges the two address lists to explain a link that cannot open.
- `DoomGame` asks two strategies, never the mode: the rules (`DoomSinglePlayerRules`, `DoomCoopRules`, `DoomDeathmatchRules`) and the device role.
- `DoomMainRole` runs `DoomSimulation`; while it hosts, `NetTurnCycle` waits for the command of every sub that has built the level and is not away before simulating the next turn.
- After each turn, `DoomNetStateCapture` builds a full state, `DoomNetStateCodec` encodes it once, and the same buffer goes to each of those subs.
- `DoomSubRole` simulates nothing: `DoomReplicaApplier` poses the decoded state, then the sub sends its next command (`DoomNetCommandCodec`); every device rebuilds the level from its own WAD, so `DoomNetEntityIds` gives each entity the same id everywhere.
- `DoomHostedSession` holds the main's session (mode changes, stop, kept seats); `DoomFollowedSession` makes a sub build each level the main sends.

## Files

| File | Role |
|---|---|
| `website/js/webapp/net/` | Generic network layer: links, pairing, sessions, lobby (`netLobby.js`), turn cycle (`netTurnCycle.js`) |
| `website/js/webapp/qr/` | QR encoder, camera scanner, pairing view |
| `website/js/doom/net/` | Doom protocol, sessions, state and command codecs, `doomReplicaApplier.js` |
| `website/js/doom/doomMainRole.js` | Simulating device, turn cycle of the subs (`doomSubRole.js`: following device) |
| `website/js/doom/doomHostedSession.js` | Main's session seen from its game (`doomFollowedSession.js`: the sub's) |
| `website/js/doom/doomCoopRules.js` | Cooperative rules (`doomDeathmatchRules.js` beside it for deathmatch) |
