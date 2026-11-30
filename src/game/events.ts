import Phaser from 'phaser';
import type { GameState } from './state';

/** Event bus between the Phaser scene and the DOM UI. */
export const gameEvents = new Phaser.Events.EventEmitter();

export const GameEvent = {
  STATE_CHANGE: 'state-change',
  SCORE_CHANGE: 'score-change',
  GAME_OVER: 'game-over',
} as const;

export interface StateChangePayload {
  state: GameState;
}
export interface ScoreChangePayload {
  score: number;
  highScore: number;
}
export interface GameOverPayload {
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  won: boolean;
}
