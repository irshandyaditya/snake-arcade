import { pointsEqual, type Point } from '../types';

export class Food {
  private current: Point | null = null;

  constructor(
    private readonly cols: number,
    private readonly rows: number,
    private readonly rng: () => number = Math.random,
  ) {}

  get position(): Point | null {
    return this.current;
  }

  /**
   * Place a fruit on a random free cell (BR-04). Returns null when the board is full.
   */
  spawn(occupied: readonly Point[]): Point | null {
    const taken = new Set(occupied.map((p) => `${p.x},${p.y}`));
    const free: Point[] = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!taken.has(`${x},${y}`)) free.push({ x, y });
      }
    }
    this.current = free.length ? free[Math.floor(this.rng() * free.length)] : null;
    return this.current;
  }

  isCollectedBy(head: Point): boolean {
    return this.current !== null && pointsEqual(this.current, head);
  }

  clear(): void {
    this.current = null;
  }
}
