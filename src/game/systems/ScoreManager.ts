import { SCORE_PER_FRUIT } from '../config';
import type { HighScoreStorage } from '../../storage/HighScoreStorage';

export class ScoreManager {
  private current = 0;
  private best: number;
  private newHigh = false;

  constructor(private readonly storage: HighScoreStorage) {
    this.best = storage.load();
  }

  get score(): number {
    return this.current;
  }
  get highScore(): number {
    return this.best;
  }
  get isNewHighScore(): boolean {
    return this.newHigh;
  }

  /** Start a new round; the saved high score is preserved (FR-09). */
  reset(): void {
    this.current = 0;
    this.newHigh = false;
  }

  /** Add fruit points. High score only changes when exceeded (BR-10). */
  addFruit(): void {
    this.current += SCORE_PER_FRUIT;
    if (this.current > this.best) {
      this.best = this.current;
      this.newHigh = true;
      this.storage.save(this.best);
    }
  }
}
