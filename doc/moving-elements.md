# Moving elements and sector effects

[← Documentation](./README.md)

- **Moving elements & triggers**: doors (manual, remote, key-locked, timed), lifts, rising floors (a fixed-height raise lifts the floor again at each trigger, up to the ceiling, and every trigger of the same floor aims from wherever the floor and its neighbours currently are — a switch pressed on a busy floor stays unspent), stairs, perpetual platforms, moving ceilings, crushers and the donut, driven by switches, walk-over lines, gunfire, teleporters and boss deaths — behaviours verified against the original sources, including per-side and per-key door activation, and movers that crush, reopen or stall against whoever blocks them. Wall textures stay pegged as the original renders them while floors move: a floor-pegged wall or switch rides its floor, an unpegged riser keeps its texture pinned to the world.
- **Sector effects**: damaging floors, floor mutations, scrolling walls, dynamic lights, the lines and switches that turn rooms dark, light them up or set them strobing, distance shading, secret counting, and the Heretic pushes (wind, conveyors, ice) on player and monsters.
