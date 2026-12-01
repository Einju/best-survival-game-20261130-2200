# Emberfall

[![Competition Badge](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![Rank Badge](https://make.fun/badge/best-survival-game-20261130-2200/Einju/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![Reward Badge](https://make.fun/badge/best-survival-game-20261130-2200/Einju/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

Emberfall is an original 2D top-down survival game developed for the make.fun competition (`best-survival-game-20261130-2200`). Gather resources by day, build a campfire and shelter, and survive hostile wolves at night. All visuals are drawn directly in code and all audio effects are procedurally generated with zero external network dependencies.

## How to Play

- **Move:** WASD or Arrow Keys
- **Gather:** `E`
- **Swing Hatchet:** Mouse Click
- **Build Menu:** `B`
- **Eat Berry:** `1`
- **Pause:** `P`
- **Close Menu / Resume:** `ESC`

## Build

- **Campfire:** 5 Wood + 3 Stone
- **Shelter:** 8 Wood
- **Torch:** 1 Wood

## Run Locally

1. Serve the game locally with the included server script on port 8080:
   ```bash
   node serve.ts
   ```
   Then open `http://localhost:8080` in your browser.

2. Run `main.ts` with `MAKEFUN_OUTPUT_DIR` set to generate the distribution dossier:
   ```bash
   MAKEFUN_OUTPUT_DIR=out node main.ts
   ```
