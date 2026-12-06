# Weapons

[← Documentation](./README.md)

The nine Doom weapons and the eight Heretic weapons, ported state by state from the original
sources. The machinery in `website/js/doom/weapon/` only knows generic actions; every table
(states, spreads, damage, projectiles, puffs, decals) is profile data.

## From the fire button to the hit

- `DoomSimulation` reads the command each turn: `_cycleWeapons` handles next/previous, the mouse
  wheel and slot buttons, `_updateWeapon` passes the fire button to the player's `DoomPlayerWeapon`.
- `DoomPlayerWeapon` is a port of `p_pspr.c`: two psprites (weapon and muzzle flash) run their
  state machine at 35 tics a second, with raise, lower, refire and a retargetable pending weapon.
- Each state may run an action (`_runAction`): `fireMelee`, `fireHitscan`, `fireProjectiles`,
  `light1`/`light2`... The hitscan and projectile actions use the ammo, melee uses none; `_checkAmmo` runs
  before each attack, when a refire ends and on a `checkReload` state, and sends a dry weapon down, falling back in the order given by the profile (`weaponFallbackOrder`).
- `DoomHitscan` casts one ray per pellet from the eye with free aim (yaw and pitch, no autoaim): a body
  hit goes to the damage pipeline; a surface hit splashes a liquid floor, then gets the weapon's decal, if any, and its puff.
- `DoomProjectileSystem` moves shots one tic at a time and raycasts each step: fans, ballistic
  drops, bounces and seekers, then the impact, the explosion and its blast.
- Monsters fire through the same two systems (`DoomHitscan.fireMonster`, `spawnAtTarget`, `spawnAtSpot`).
- `DoomGunTriggers` fires the shoot-activated lines crossed by a player's hitscan trace.
- `DoomRandom` is the vanilla `P_Random` table, so spread and damage match the original.

## What the player sees

- `DoomPlayerWeapon` draws nothing: every tic it writes a `DoomWeaponView` (weapon frame, flash
  frame, offset, flash light), which the presentation draws on every device.
- `DoomWeaponMotion` bobs the weapon with the player's speed and drives the raise and lower.
- `DoomWeaponOverlay` places the sprites like `R_DrawPSprite` in a 320x200 base, lit by the
  sector through `DoomSectorLight` (never fully black; bright frames and the muzzle flash stay full).
- In the Doom family, muzzle flashes briefly brighten the whole scene (Heretic weapons have none): the view's extra light goes to
  `Engine3d.setLightBoost` in `DoomPresentation`.
- `DoomDecalSpawner` marks walls, floors and ceilings, never liquids or sky; `DoomDecals`
  places the persistent decals with a cap on their number. Puffs and blood are `DoomEffects`.
- Switch with **F**/**G**, the mouse wheel, gamepad shoulders, the virtual pad, or a key per slot, unbound by default (`DoomSettings`).

## Files

| File | Role |
|------|------|
| `website/js/doom/weapon/doomPlayerWeapon.js` | Weapon state machine, ammo, switching |
| `website/js/doom/weapon/doomWeaponDef.js` | `DoomWeaponDef`: one weapon's states and fire data |
| `website/js/doom/weapon/doomHitscan.js` | Melee and hitscan rays, player and monsters |
| `website/js/doom/weapon/doomProjectile.js` | `DoomProjectileSystem`: shots in flight |
| `website/js/doom/weapon/doomWeaponOverlay.js` | Weapon view sprite on screen |
| `website/js/doom/weapon/` | Effects, decals, views, sprite bank, random table |
| `website/js/doom/doomSimulation.js` | Builds the systems, reads fire and switch buttons |
| `website/js/doom/wad/profile/` | Weapon, projectile, effect and decal tables per game |
