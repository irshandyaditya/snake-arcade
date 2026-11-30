import { INITIAL_SNAKE_LENGTH, MAX_QUEUED_TURNS } from '../config';
import { DIRECTION_VECTORS, OPPOSITE_DIRECTION, type Direction, type Point } from '../types';

/** Grid-based snake. segments[0] is the head. */
export class Snake {
  private segments: Point[] = [];
  private direction: Direction = 'RIGHT';
  private turnQueue: Direction[] = [];

  constructor(
    private readonly cols: number,
    private readonly rows: number,
    private readonly initialLength: number = INITIAL_SNAKE_LENGTH,
  ) {
    this.reset();
  }

  reset(): void {
    const startX = Math.floor(this.cols / 2);
    const startY = Math.floor(this.rows / 2);
    this.direction = 'RIGHT';
    this.turnQueue = [];
    this.segments = Array.from({ length: this.initialLength }, (_, i) => ({ x: startX - i, y: startY }));
  }

  get body(): readonly Point[] {
    return this.segments;
  }
  get head(): Point {
    return this.segments[0];
  }
  get length(): number {
    return this.segments.length;
  }
  get currentDirection(): Direction {
    return this.direction;
  }

  /**
   * Request a direction change. Rejects same-direction and opposite-direction
   * requests (BR-03). Changes are buffered so quick double-turns aren't lost.
   */
  turn(next: Direction): boolean {
    const reference = this.turnQueue.length ? this.turnQueue[this.turnQueue.length - 1] : this.direction;
    if (next === reference || next === OPPOSITE_DIRECTION[reference]) return false;
    if (this.turnQueue.length >= MAX_QUEUED_TURNS) return false;
    this.turnQueue.push(next);
    return true;
  }

  /** The cell the head will enter on the next step. */
  peekNextHead(): Point {
    const dir = this.turnQueue[0] ?? this.direction;
    const v = DIRECTION_VECTORS[dir];
    return { x: this.head.x + v.x, y: this.head.y + v.y };
  }

  /** Move one cell forward. When `grow` is true the tail is kept (BR-05). */
  advance(grow: boolean): void {
    if (this.turnQueue.length) this.direction = this.turnQueue.shift()!;
    const v = DIRECTION_VECTORS[this.direction];
    this.segments.unshift({ x: this.head.x + v.x, y: this.head.y + v.y });
    if (!grow) this.segments.pop();
  }
}
