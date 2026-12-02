/** Central game constants. All movement/scoring uses these grid coordinates (BR-11). */
export const GRID_COLS = 20;
export const GRID_ROWS = 20;
export const CELL_SIZE = 24;
export const BOARD_WIDTH = GRID_COLS * CELL_SIZE;
export const BOARD_HEIGHT = GRID_ROWS * CELL_SIZE;

/** Fixed movement interval in milliseconds (BR-02). */
export const TICK_MS = 120;
export const SCORE_PER_FRUIT = 10;
export const MAX_SCORE = 50; // max score
export const WIN_REDIRECT_URL = "./congratulation.html"; // redirect
export const WIN_FLAG_KEY = 'snake-arcade:win';
export const INITIAL_SNAKE_LENGTH = 3;
/** Max buffered direction changes between two ticks. */
export const MAX_QUEUED_TURNS = 2;
export const SWIPE_THRESHOLD_PX = 24;
export const HIGH_SCORE_KEY = 'snake-arcade:high-score';

export const COLORS = {
  background: 0x0a0f1e,
  boardA: 0x111a2e,
  boardB: 0x0f1729,
  snakeBody: 0x4ade80,
  snakeHead: 0x22c55e,
  snakeDead: 0xf87171,
  snakeDeadHead: 0xdc2626,
  eye: 0xffffff,
  fruit: 0xef4444,
  leaf: 0x84cc16,
} as const;
