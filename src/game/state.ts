export const GameState = {
  READY: 'READY',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
} as const;
export type GameState = (typeof GameState)[keyof typeof GameState];

/** VALID_STATE_TRANSITIONS from the specification. */
export const VALID_TRANSITIONS: Record<GameState, readonly GameState[]> = {
  READY: [GameState.PLAYING],
  PLAYING: [GameState.PAUSED, GameState.GAME_OVER],
  PAUSED: [GameState.PLAYING],
  GAME_OVER: [GameState.READY, GameState.PLAYING],
};

export const canTransition = (from: GameState, to: GameState): boolean =>
  VALID_TRANSITIONS[from].includes(to);
