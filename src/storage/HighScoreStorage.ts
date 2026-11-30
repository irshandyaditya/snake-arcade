import { HIGH_SCORE_KEY } from '../game/config';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Reads/writes the high score in localStorage. Fails safe if storage is unavailable. */
export class HighScoreStorage {
  private readonly store: StorageLike | null;

  constructor(store?: StorageLike | null, private readonly key: string = HIGH_SCORE_KEY) {
    this.store = store !== undefined ? store : HighScoreStorage.detect();
  }

  private static detect(): StorageLike | null {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null; // e.g. blocked by privacy settings
    }
  }

  load(): number {
    try {
      const value = Number.parseInt(this.store?.getItem(this.key) ?? '0', 10);
      return Number.isFinite(value) && value > 0 ? value : 0;
    } catch {
      return 0;
    }
  }

  save(score: number): void {
    try {
      this.store?.setItem(this.key, String(Math.max(0, Math.floor(score))));
    } catch {
      /* ignore quota / privacy errors */
    }
  }
}
