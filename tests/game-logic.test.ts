import { describe, expect, test } from 'bun:test';
import { Food } from '../src/game/entities/Food';
import { Snake } from '../src/game/entities/Snake';
import { GameState, canTransition } from '../src/game/state';
import { CollisionSystem } from '../src/game/systems/CollisionSystem';
import { ScoreManager } from '../src/game/systems/ScoreManager';
import { HighScoreStorage, type StorageLike } from '../src/storage/HighScoreStorage';

const memoryStore = (): StorageLike & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};

describe('Snake', () => {
  test('starts with 3 segments heading right', () => {
    const s = new Snake(20, 20);
    expect(s.length).toBe(3);
    expect(s.currentDirection).toBe('RIGHT');
  });

  test('moves one cell per advance and keeps length', () => {
    const s = new Snake(20, 20);
    const { x, y } = s.head;
    s.advance(false);
    expect(s.head).toEqual({ x: x + 1, y });
    expect(s.length).toBe(3);
  });

  test('cannot reverse directly (BR-03)', () => {
    const s = new Snake(20, 20);
    expect(s.turn('LEFT')).toBe(false);
    s.advance(false);
    expect(s.currentDirection).toBe('RIGHT');
  });

  test('buffered quick turns cannot cause a 180 reversal', () => {
    const s = new Snake(20, 20);
    expect(s.turn('UP')).toBe(true);
    expect(s.turn('LEFT')).toBe(true); // legal: UP -> LEFT
    expect(s.turn('RIGHT')).toBe(false); // opposite of LEFT
  });

  test('grows by one segment when eating (BR-05)', () => {
    const s = new Snake(20, 20);
    s.advance(true);
    expect(s.length).toBe(4);
  });
});

describe('Food', () => {
  test('never spawns on the snake (BR-04)', () => {
    const food = new Food(5, 5);
    const snake = Array.from({ length: 20 }, (_, i) => ({ x: i % 5, y: Math.floor(i / 5) }));
    for (let i = 0; i < 200; i++) {
      const p = food.spawn(snake)!;
      expect(snake.some((c) => c.x === p.x && c.y === p.y)).toBe(false);
    }
  });

  test('returns null when the board is full', () => {
    const food = new Food(2, 2);
    expect(food.spawn([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }])).toBeNull();
  });

  test('detects collection', () => {
    const food = new Food(5, 5, () => 0);
    const p = food.spawn([])!;
    expect(food.isCollectedBy(p)).toBe(true);
    expect(food.isCollectedBy({ x: 4, y: 4 })).toBe(false);
  });
});

describe('CollisionSystem', () => {
  test('detects walls', () => {
    expect(CollisionSystem.hitsWall({ x: -1, y: 0 }, 20, 20)).toBe(true);
    expect(CollisionSystem.hitsWall({ x: 20, y: 5 }, 20, 20)).toBe(true);
    expect(CollisionSystem.hitsWall({ x: 0, y: 19 }, 20, 20)).toBe(false);
  });

  test('detects self collision, but allows following the tail', () => {
    const body = [{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 2 }];
    expect(CollisionSystem.hitsSelf({ x: 3, y: 2 }, body, false)).toBe(false); // tail moves away
    expect(CollisionSystem.hitsSelf({ x: 3, y: 2 }, body, true)).toBe(true);
    expect(CollisionSystem.hitsSelf({ x: 2, y: 3 }, body, false)).toBe(true);
  });
});

describe('Score + high score storage', () => {
  test('+10 per fruit and persists a new high score (FR-07)', () => {
    const store = memoryStore();
    const score = new ScoreManager(new HighScoreStorage(store));
    score.addFruit();
    score.addFruit();
    expect(score.score).toBe(20);
    expect(score.highScore).toBe(20);
    expect(new HighScoreStorage(store).load()).toBe(20); // "after refresh"
  });

  test('restart keeps the saved high score and does not lower it (BR-10)', () => {
    const store = memoryStore();
    store.setItem('snake-arcade:high-score', '50');
    const score = new ScoreManager(new HighScoreStorage(store));
    score.addFruit();
    score.reset();
    expect(score.score).toBe(0);
    expect(score.highScore).toBe(50);
    expect(store.getItem('snake-arcade:high-score')).toBe('50');
  });

  test('tolerates corrupted or missing storage', () => {
    const store = memoryStore();
    store.setItem('snake-arcade:high-score', 'abc');
    expect(new HighScoreStorage(store).load()).toBe(0);
    expect(new HighScoreStorage(null).load()).toBe(0);
  });
});

describe('Game state machine', () => {
  test('allows only specified transitions', () => {
    expect(canTransition(GameState.READY, GameState.PLAYING)).toBe(true);
    expect(canTransition(GameState.PLAYING, GameState.PAUSED)).toBe(true);
    expect(canTransition(GameState.PAUSED, GameState.PLAYING)).toBe(true);
    expect(canTransition(GameState.PLAYING, GameState.GAME_OVER)).toBe(true);
    expect(canTransition(GameState.GAME_OVER, GameState.READY)).toBe(true);
    expect(canTransition(GameState.GAME_OVER, GameState.PLAYING)).toBe(true);
    expect(canTransition(GameState.READY, GameState.PAUSED)).toBe(false);
    expect(canTransition(GameState.PAUSED, GameState.GAME_OVER)).toBe(false);
  });
});
