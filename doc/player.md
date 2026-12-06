# Player

[← Documentation](./README.md)

The player is a vertical cylinder moved by the engine physics, with a Doom layer for equipment, damage and sounds.
Both follow vanilla Doom closely (the walk speed is a deliberate deviation, about 2/3 of the vanilla run), with optional jump, crouch and fall damage.

## Main classes

- `User` (engine) holds the body: position, velocity, height, energy, armor and death state.
- `DoomUser extends User` adds the equipment: weapons, shared ammo pools, keys, timed power-ups.
- `DoomPlayer` is one player across levels: the current `DoomUser`, its weapon controller, and
  the equipment carried on (`packForNextLevel`); `DoomUser.resetForNewLevel` drops held items (keys included) and timed effects.
- `DoomItemRules` applies pickups, the starting loadout (`setupLoadout`) and the full-kit cheat.

## Physics: from input to movement

- The engine builds the body from the class set by `setUserClass(DoomUser)` in `main.js`, with
  the parameters of `WadConstants.USER_DEFAULTS` (vanilla gravity, 36-unit jump, 24-unit steps).
- Each turn on the host (a sub device only receives the result), `World.update` calls `beginFrame`, applies the
  command (move, look, jump, crouch), then `User.updateMove(collision)` resolves floors, ceilings and walls.
- `Collision` sorts triangles into floors, ceilings and walls; solid things block as Doom
  square boxes; moving floors carry the player and crushers pinch him.
- Blocking lines get a collision band over their whole opening; one-sided walls under a sky, and upper walls
  below a sky, get a band above their top that no jump can clear (`WadStaticMapBuilder`, `WadConstants.JUMP_GUARD_HEIGHT`).
- Jump, crouch and fall damage are options (`DoomPlayer.applyMovementSettings`).
- Crouch lowers the height smoothly and stands back up only when the ceiling leaves room.
- Fall damage (`User._endFall`) grows with the fall height between two thresholds; a long enough
  landing also plays a grunt (not when dead) and can splash on liquids (`DoomUser._onLanded`).

## Damage, equipment and death

- `DoomUser.takeDamage` skips damage under invulnerability, applies the skill damage factor above 1 point,
  keeps the player alive in an exit sector, then armor absorbs its class share (`User.takeDamage`).
- Pain and death cries go out as turn events; on death the view rolls and the eye sinks.
- Timed effects count down in `DoomUser.updateEffects`; `isEffectVisible` adds the vanilla end
  blink, shared by the HUD countdowns, the screen tints, the night-vision light and the see-through weapon of invisibility.
- Loadout and cheat armor come from the game profile; `WadThingBuilder` filters things by skill and game mode.

## Files

| File | Role |
|------|------|
| `website/js/engine/entity/user.js` | `User`: movement, jump, crouch, fall damage, armor, death |
| `website/js/engine/collision.js` | Floors, ceilings, walls, solid boxes, moving floors |
| `website/js/doom/doomUser.js` | `DoomUser`: equipment state, Doom damage rules, sounds |
| `website/js/doom/doomPlayer.js` | `DoomPlayer`: one player across levels |
| `website/js/doom/doomItemRules.js` | Pickups, starting loadout, full-kit cheat |
| `website/js/doom/wad/convert/wadThingBuilder.js` | Thing filtering by skill and game mode |
| `website/js/doom/wad/profile/` | Game profiles: loadout, cheat armor, item data |
