# 🐍 Snake Arcade

A browser-based Snake game built with **TypeScript**, **Phaser 3** and **Vite**, run with **Bun**.
Client-side only — no backend, database or auth. High score is stored in `localStorage`.

## Quick start (Bun)

```bash
bun install
bun run dev        # http://localhost:5173
```

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `bun run dev`       | Start the dev server (also on your LAN)  |
| `bun run build`     | Type-check and build to `dist/`          |
| `bun run preview`   | Preview the production build             |
| `bun run typecheck` | TypeScript check only                    |
| `bun test`          | Run game-logic unit tests                |

> Want Vite itself to run on the Bun runtime instead of Node? Use `bun --bun run dev`.

## Controls

- **Keyboard:** Arrow keys / `W A S D` to steer · `Space` start / pause / resume · `P` or `Esc` pause · `R` restart · `Enter` start
- **Mouse / touch:** on-screen directional buttons
- **Touch:** swipe anywhere on the board
- The game auto-pauses when the browser tab is hidden.

## Project structure

```
src/
  game/
    config.ts                 grid size, tick speed, colors
    types.ts / state.ts       directions, state machine (READY/PLAYING/PAUSED/GAME_OVER)
    events.ts                 scene <-> UI event bus
    scenes/GameScene.ts       game loop, state handling, rendering
    entities/Snake.ts         grid movement, growth, no-reverse rule
    entities/Food.ts          random spawn on free cells
    systems/CollisionSystem.ts, ScoreManager.ts
  input/InputManager.ts       keyboard, buttons, swipe -> one direction handler
  storage/HighScoreStorage.ts localStorage wrapper (fails safe)
  ui/style.css, UIController.ts   responsive layout and overlays
tests/game-logic.test.ts      bun:test unit tests (pure logic, no Phaser)
```

## Deploy to Vercel

1. Push to GitHub.
2. Import the repo in Vercel — `vercel.json` already sets `bun install`, `bun run build` and `dist` as output.
3. Deploy.

## Manual test checklist (TC-01 … TC-17)

Load page · Start button · arrows · WASD · mouse D-pad · touch D-pad · swipe · +10 per fruit ·
growth · fruit never on snake · wall = game over · self-hit = game over · pause · resume ·
restart · high score survives refresh · layout on mobile (use browser dev tools device mode).
