# Monsters

[← Documentation](./README.md)

Both bestiaries are complete, with the full vanilla combat loop: blood, pain, deaths and gibs,
knockback, item drops and chain-exploding barrels. The code in `website/js/doom/monster/` is
generic: each monster's stats and states come from the game profile.

## Data: definitions and states

- The profile's `monsterDefs()` gives each monster its stats (health, radius, speed, pain
  chance...) and its state machine, transcribed from the UZDoom zscript actors.
- `DoomMonsterDef` turns that table into immutable `DoomMonsterState` frames (sprite, tics,
  action, next state); `DoomMonsterCatalog` finds the def of a map thing number.
- `skillRules()` gives the rules per skill: skill 5 has fast monsters and instant reaction,
  plus respawn in the Doom family; `monsterDamageRules()` and `bossActions()` hold the rest.

## Runtime: from a tic to an attack

- `DoomSimulation` builds the monster services each level and calls `DoomMonsterSystem.update`.
- `DoomMonsterSystem` runs every body at 35 tics a second: it applies the velocity (knockback,
  gravity, wind), counts down each state and runs its action by name on entry.
- `DoomMonsterSight` wakes monsters by sight, or by the sound of the players' fire flooding the
  sector graph (`noiseAlert`).
- `DoomMonsterMove` is the vanilla chase: 8 directions, steps, ledges, door opening, floaters.
- `DoomMonsterAttack` holds the range checks that switch a body to its melee or missile state,
  and the `A_*` actions of both games (bullets, missiles, fans, charges).
- Attacks reuse the player's systems: `DoomHitscan`, `DoomProjectileSystem` and the shared
  damage pipeline, with `DoomMonsterTrace` finding the bodies a ray meets.
- `DoomMonsterDamage` is that pipeline, for monsters, barrels and the player alike. A monster
  gets blood, thrust, health, then pain or death, and turns on its attacker: infighting.

## Bosses, movers and display

- `DoomBossDeath` fires the map action of a boss when the last one of its kind dies.
- `DoomBossBrain` drives Doom II's Icon of Sin: which spot each cube flies to, what it hatches.
- `DoomMoverPressure` lets doors, lifts and crushers press the bodies like they press the player.
- Each body writes a `DoomBodyView`; `DoomBodyRenderer` draws the right one of its rotations
  (one or eight), lit by its sector, and `DoomBodyGlide` smooths the motion between tics.

## Files

| File | Role |
|------|------|
| `website/js/doom/monster/doomMonsterSystem.js` | 35 Hz driver: states, motion, spawns, saves |
| `website/js/doom/monster/doomMonsterAttack.js` | Attack checks and attack actions |
| `website/js/doom/monster/doomMonsterDamage.js` | Shared damage pipeline and infighting |
| `website/js/doom/monster/` | Defs, catalog, bosses, mover pressure, body views |
| `website/js/doom/doomSimulation.js` | Builds the monster services and updates them |
| `website/js/doom/wad/profile/` | Bestiaries, skill rules, damage rules, boss actions |
