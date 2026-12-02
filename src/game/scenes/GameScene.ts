import Phaser from 'phaser';
import { BOARD_HEIGHT, BOARD_WIDTH, CELL_SIZE, COLORS, GRID_COLS, GRID_ROWS, MAX_SCORE, TICK_MS, WIN_FLAG_KEY, WIN_REDIRECT_URL } from '../config';
import { Food } from '../entities/Food';
import { Snake } from '../entities/Snake';
import { GameEvent, gameEvents, type GameOverPayload } from '../events';
import { GameState, canTransition } from '../state';
import { CollisionSystem } from '../systems/CollisionSystem';
import { ScoreManager } from '../systems/ScoreManager';
import { DIRECTION_VECTORS, type Direction } from '../types';
import { InputManager, type InputAction } from '../../input/InputManager';
import { HighScoreStorage } from '../../storage/HighScoreStorage';

export class GameScene extends Phaser.Scene {
  private readonly snake = new Snake(GRID_COLS, GRID_ROWS);
  private readonly food = new Food(GRID_COLS, GRID_ROWS);
  private readonly scoreManager = new ScoreManager(new HighScoreStorage());

  private gameState: GameState = GameState.READY;
  private accumulator = 0;
  private crashed = false;

  private pieces!: Phaser.GameObjects.Graphics;
  private inputManager?: InputManager;

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) this.pause(); // auto-pause when the tab is hidden
  };

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.drawBoard();
    this.pieces = this.add.graphics();

    const swipeTarget = document.getElementById('board-wrap') ?? this.game.canvas;
    this.inputManager = new InputManager(
      {
        onDirection: (d) => this.handleDirection(d),
        onAction: (a) => this.handleAction(a),
      },
      swipeTarget,
    );
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.inputManager?.destroy();
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    });

    this.resetBoard();
  }

  /** Fixed-interval movement (BR-02): accumulate frame time, step in whole ticks. */
  update(_time: number, delta: number): void {
    if (this.gameState !== GameState.PLAYING) return; // BR-09
    this.accumulator = Math.min(this.accumulator + delta, TICK_MS * 3);
    while (this.accumulator >= TICK_MS && this.gameState === GameState.PLAYING) {
      this.accumulator -= TICK_MS;
      this.tick();
    }
  }

  // ---------------------------------------------------------------- input

  private handleDirection(direction: Direction): void {
    if (this.gameState === GameState.PLAYING) {
      this.snake.turn(direction);
    } else if (this.gameState === GameState.READY) {
      // A valid arrow press also starts the game.
      if (this.snake.turn(direction) || direction === this.snake.currentDirection) this.start();
    }
  }

  private handleAction(action: InputAction): void {
    switch (action) {
      case 'start':
        if (this.gameState === GameState.READY) this.start();
        else if (this.gameState === GameState.GAME_OVER) this.restart();
        break;
      case 'toggle-pause':
        this.togglePause();
        break;
      case 'restart':
        this.restart();
        break;
      case 'primary':
        if (this.gameState === GameState.READY) this.start();
        else if (this.gameState === GameState.GAME_OVER) this.restart();
        else this.togglePause();
        break;
    }
  }

  // ----------------------------------------------------------- state machine

  private transition(to: GameState): boolean {
    if (!canTransition(this.gameState, to)) return false;
    this.gameState = to;
    gameEvents.emit(GameEvent.STATE_CHANGE, { state: to });
    return true;
  }

  private start(): void {
    if (this.transition(GameState.PLAYING)) this.accumulator = 0;
  }

  private pause(): void {
    this.transition(GameState.PAUSED);
  }

  private resume(): void {
    if (this.transition(GameState.PLAYING)) this.accumulator = 0;
  }

  private togglePause(): void {
    if (this.gameState === GameState.PLAYING) this.pause();
    else if (this.gameState === GameState.PAUSED) this.resume();
  }

  /** Reset everything and begin a fresh round immediately. */
  private restart(): void {
    this.resetBoard();
    this.start();
  }

  /** Reset to READY from any state (used by restart). High score is preserved. */
  private resetBoard(): void {
    try {
      sessionStorage.removeItem(WIN_FLAG_KEY); // NEW: new game = ticket is gone
    } catch {
      /* ignore */
    }
    this.snake.reset();
    this.scoreManager.reset();
    this.food.spawn(this.snake.body);
    this.accumulator = 0;
    this.crashed = false;
    this.gameState = GameState.READY;
    this.render();
    this.emitScore();
    gameEvents.emit(GameEvent.STATE_CHANGE, { state: GameState.READY });
  }

  // -------------------------------------------------------------- gameplay

  private tick(): void {
    const next = this.snake.peekNextHead();
    const willEat = this.food.isCollectedBy(next);

    if (
      CollisionSystem.hitsWall(next, GRID_COLS, GRID_ROWS) ||
      CollisionSystem.hitsSelf(next, this.snake.body, willEat)
    ) {
      this.endGame(false);
      return;
    }

    this.snake.advance(willEat);

    if (willEat) {
      this.scoreManager.addFruit();
      this.emitScore();

      // new cond
      if (this.scoreManager.score >= MAX_SCORE){
        this.render();
        this.endGame(true);
        try {
          sessionStorage.setItem(WIN_FLAG_KEY, '1'); // NEW: the "ticket" to enter win.html
        } catch {
          /* ignore if storage is blocked */
        }
        window.setTimeout(() => {
          window.location.href = WIN_REDIRECT_URL;
        }, 1500);
        return;
      }

      if (!this.food.spawn(this.snake.body)) {
        this.render();
        this.endGame(true); // board completely filled
        return;
      }
    }
    this.render();
  }

  private endGame(won: boolean): void {
    this.crashed = !won;
    this.transition(GameState.GAME_OVER);
    this.render();
    const payload: GameOverPayload = {
      score: this.scoreManager.score,
      highScore: this.scoreManager.highScore,
      isNewHighScore: this.scoreManager.isNewHighScore,
      won,
    };
    gameEvents.emit(GameEvent.GAME_OVER, payload);
  }

  private emitScore(): void {
    gameEvents.emit(GameEvent.SCORE_CHANGE, {
      score: this.scoreManager.score,
      highScore: this.scoreManager.highScore,
    });
  }

  // ------------------------------------------------------------- rendering

  private drawBoard(): void {
    const g = this.add.graphics();
    g.fillStyle(COLORS.boardA).fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    g.fillStyle(COLORS.boardB);
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if ((x + y) % 2 === 1) g.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }
  }

  private render(): void {
    const g = this.pieces;
    g.clear();

    const fruit = this.food.position;
    if (fruit) {
      const cx = fruit.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = fruit.y * CELL_SIZE + CELL_SIZE / 2;
      const r = CELL_SIZE * 0.36;
      g.fillStyle(COLORS.fruit).fillCircle(cx, cy + 1, r);
      g.fillStyle(COLORS.leaf).fillEllipse(cx + 3, cy - r, 7, 4);
    }

    const bodyColor = this.crashed ? COLORS.snakeDead : COLORS.snakeBody;
    const headColor = this.crashed ? COLORS.snakeDeadHead : COLORS.snakeHead;
    const body = this.snake.body;
    for (let i = body.length - 1; i >= 0; i--) {
      g.fillStyle(i === 0 ? headColor : bodyColor);
      g.fillRoundedRect(body[i].x * CELL_SIZE + 1, body[i].y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2, 6);
    }

    // Eyes
    const head = this.snake.head;
    const v = DIRECTION_VECTORS[this.snake.currentDirection];
    const hx = head.x * CELL_SIZE + CELL_SIZE / 2;
    const hy = head.y * CELL_SIZE + CELL_SIZE / 2;
    g.fillStyle(COLORS.eye);
    for (const side of [-1, 1]) {
      g.fillCircle(hx + v.x * 5 + -v.y * side * 5, hy + v.y * 5 + v.x * side * 5, 2.5);
    }
  }
}
