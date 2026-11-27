# Gobble Dash — a turkey escape game

[![make.fun](https://make.fun/nullurl/turkeygame-repo/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun](https://make.fun/nullurl/turkeygame-repo/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

You are the turkey. Thanksgiving is coming, the farmer is right behind you,
and the kitchen oven is ahead. Run 1,000 metres from the farmyard, through
the barn and past the kitchen — jump fences, hay bales and ovens, dodge
falling carving knives, don't splash through puddles, and grab corn on the
way. Get caught and you're dinner; reach the woods and you're free.

- **Controls:** SPACE / ↑ / tap to jump, ↓ to duck, P to pause, R to run again.
- **HUD:** score, distance to the woods, lives, and the farmer gap — the
  farmer closes in whenever you stumble; corn pushes him back.
- **Stages:** the farmyard, the barn, then the kitchen, each faster and
  meaner than the last.
- **Tech:** plain 2D canvas, no build step, no network, no assets — every
  sprite is drawn in code. `game/index.html` opens in desktop Chrome and
  plays offline. Sound is a few WebAudio blips synthesized in code.

Built for the [turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01) on make.fun.
