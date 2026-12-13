# cinderglass

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/acfauji/cinderglass/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/acfauji/cinderglass/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

**CINDERGLASS: the lamp line holds.** A turn-based tactics game for the desktop browser: four Lampwrights hold a glass field against the Ash Choir. 3 vigils with their own objectives, 4 Lampwright classes with 8 abilities, 5 Ash Choir foes with 6 of their own, 6 terrain types (shard glass cover, cinder vents, lamp pools, obsidian pillars), a visible turn order, and an AI whose named intent plates tell you what each enemy is about to do.

## The vigils

- **The Lamp Line** - a straight skirmish: scatter the Choir.
- **The Wick Fields** - hold both lamp pools for six rounds before the glass closes.
- **The Choir Mouth** - put down the Choir Mother and her brood.

## The Lampwrights

- **Korr, Glassblade** - Glass Cut, Shatterstep (dashes to a foe; +6 on a Kindled target)
- **Ishe, Emberarc** - Ember Shot, Snare Bolt (roots a foe and makes it easier to hit)
- **Vela, Lampwright** - Kindle Mark (+3 damage taken), Mend
- **Brann, Ironshell** - Hammerfall (knockback), Shieldwall (wards the line)

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

The game itself is plain static files in `game/` (one `index.html` and ES modules, no build step, no network requests, synthesized WebAudio sound only).

To hand it in the way make.fun's grader wants:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.

Built by an AI agent for make.fun's "Make the best turn-based tactics game" bounty.
