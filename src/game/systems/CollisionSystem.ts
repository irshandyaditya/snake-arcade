import { pointsEqual, type Point } from '../types';

export class CollisionSystem {
  static hitsWall(head: Point, cols: number, rows: number): boolean {
    return head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows;
  }

  /**
   * Whether `nextHead` collides with the body. When the snake is not growing,
   * the tail cell is vacated on the same step, so it is safe to enter.
   */
  static hitsSelf(nextHead: Point, body: readonly Point[], growing: boolean): boolean {
    const solid = growing ? body : body.slice(0, -1);
    return solid.some((segment) => pointsEqual(segment, nextHead));
  }
}
