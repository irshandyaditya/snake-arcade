import { SWIPE_THRESHOLD_PX } from '../game/config';
import type { Direction } from '../game/types';

export type InputAction = 'start' | 'toggle-pause' | 'restart' | 'primary';

export interface InputHandlers {
  onDirection(direction: Direction): void;
  onAction(action: InputAction): void;
}

const KEY_TO_DIRECTION: Partial<Record<string, Direction>> = {
  ArrowUp: 'UP', KeyW: 'UP',
  ArrowDown: 'DOWN', KeyS: 'DOWN',
  ArrowLeft: 'LEFT', KeyA: 'LEFT',
  ArrowRight: 'RIGHT', KeyD: 'RIGHT',
};

const KEY_TO_ACTION: Partial<Record<string, InputAction>> = {
  Space: 'primary',
  Enter: 'start',
  KeyP: 'toggle-pause',
  Escape: 'toggle-pause',
  KeyR: 'restart',
};

/**
 * Keyboard, mouse (on-screen buttons), touch buttons and swipe gestures.
 * Every method funnels into the same two handlers, so all inputs update the
 * same direction state (FR-03).
 */
export class InputManager {
  private swipePointer: { id: number; x: number; y: number } | null = null;

  constructor(
    private readonly handlers: InputHandlers,
    private readonly swipeTarget: HTMLElement,
  ) {
    document.addEventListener('keydown', this.onKeyDown);
    document.addEventListener('pointerdown', this.onButtonPointerDown);
    document.addEventListener('click', this.onClick);
    swipeTarget.addEventListener('pointerdown', this.onSwipeStart);
    swipeTarget.addEventListener('pointermove', this.onSwipeMove);
    swipeTarget.addEventListener('pointerup', this.onSwipeEnd);
    swipeTarget.addEventListener('pointercancel', this.onSwipeEnd);
  }

  destroy(): void {
    document.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('pointerdown', this.onButtonPointerDown);
    document.removeEventListener('click', this.onClick);
    this.swipeTarget.removeEventListener('pointerdown', this.onSwipeStart);
    this.swipeTarget.removeEventListener('pointermove', this.onSwipeMove);
    this.swipeTarget.removeEventListener('pointerup', this.onSwipeEnd);
    this.swipeTarget.removeEventListener('pointercancel', this.onSwipeEnd);
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const direction = KEY_TO_DIRECTION[e.code];
    if (direction) {
      e.preventDefault(); // stop page scrolling
      if (!e.repeat) this.handlers.onDirection(direction);
      return;
    }

    const action = KEY_TO_ACTION[e.code];
    if (!action) return;
    // Let a focused button handle its own Space/Enter activation.
    if (e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter')) return;
    e.preventDefault();
    if (!e.repeat) this.handlers.onAction(action);
  };

  /** On-screen directional buttons react on press for low latency. */
  private readonly onButtonPointerDown = (e: PointerEvent): void => {
    const button = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-dir]');
    if (!button) return;
    e.preventDefault();
    this.handlers.onDirection(button.dataset.dir as Direction);
  };

  private readonly onClick = (e: MouseEvent): void => {
    const target = e.target as HTMLElement | null;
    const actionEl = target?.closest<HTMLElement>('[data-action]');
    if (actionEl) {
      this.handlers.onAction(actionEl.dataset.action as InputAction);
      if (e.detail > 0) actionEl.blur(); // keep Space from re-triggering a focused button
      return;
    }
    // detail === 0 means keyboard activation of a direction button
    const dirEl = target?.closest<HTMLElement>('[data-dir]');
    if (dirEl && e.detail === 0) this.handlers.onDirection(dirEl.dataset.dir as Direction);
  };

  private readonly onSwipeStart = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse') return;
    this.swipePointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };

  private readonly onSwipeMove = (e: PointerEvent): void => {
    const start = this.swipePointer;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD_PX) return;
    const direction: Direction =
      Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'RIGHT' : 'LEFT') : dy > 0 ? 'DOWN' : 'UP';
    this.handlers.onDirection(direction);
    this.swipePointer = { id: e.pointerId, x: e.clientX, y: e.clientY }; // allow chained swipes
  };

  private readonly onSwipeEnd = (e: PointerEvent): void => {
    if (this.swipePointer?.id === e.pointerId) this.swipePointer = null;
  };
}
