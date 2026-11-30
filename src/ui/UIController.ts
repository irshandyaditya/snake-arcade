import {
  GameEvent,
  gameEvents,
  type GameOverPayload,
  type ScoreChangePayload,
  type StateChangePayload,
} from '../game/events';
import { GameState } from '../game/state';

function el<T extends HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`Missing element: ${selector}`);
  return node;
}

/** Keeps the DOM (scores, overlays, buttons) in sync with the game scene. */
export class UIController {
  private readonly scoreEl = el('#score');
  private readonly highScoreEl = el('#high-score');
  private readonly overlay = el('#overlay');
  private readonly startBtn = el<HTMLButtonElement>('#btn-start');
  private readonly pauseBtn = el<HTMLButtonElement>('#btn-pause');
  private readonly finalScoreEl = el('#final-score');
  private readonly finalHighEl = el('#final-high-score');
  private readonly newHighEl = el('#new-high');
  private readonly titleEl = el('#gameover-title');

  constructor() {
    gameEvents.on(GameEvent.STATE_CHANGE, this.onState, this);
    gameEvents.on(GameEvent.SCORE_CHANGE, this.onScore, this);
    gameEvents.on(GameEvent.GAME_OVER, this.onGameOver, this);
  }

  private onState({ state }: StateChangePayload): void {
    this.overlay.dataset.state = state;
    this.startBtn.disabled = state !== GameState.READY;
    this.pauseBtn.disabled = state !== GameState.PLAYING && state !== GameState.PAUSED;
    this.pauseBtn.textContent = state === GameState.PAUSED ? 'Resume' : 'Pause';
  }

  private onScore({ score, highScore }: ScoreChangePayload): void {
    this.scoreEl.textContent = String(score);
    this.highScoreEl.textContent = String(highScore);
  }

  private onGameOver({ score, highScore, isNewHighScore, won }: GameOverPayload): void {
    this.titleEl.textContent = won ? 'YOU WIN!' : 'GAME OVER';
    this.finalScoreEl.textContent = String(score);
    this.finalHighEl.textContent = String(highScore);
    this.newHighEl.hidden = !isNewHighScore;
  }
}
