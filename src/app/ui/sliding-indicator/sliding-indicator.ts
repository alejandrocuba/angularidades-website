import { signal } from '@angular/core';

/**
 * Shared state controller for the design system's sliding underline indicator.
 * Used by primary navigation links and topic filter tabs so hover/focus movement
 * and active-item return transitions stay identical everywhere.
 */
export class SlidingIndicatorController {
  readonly left = signal(0);
  readonly width = signal(0);
  readonly visible = signal(false);
  readonly ready = signal(false);

  private readyRafId: number | null = null;

  moveTo(target: EventTarget | null, inset = 0): void {
    const el = target as HTMLElement | null;
    if (!el) return;
    const width = Math.max(0, el.offsetWidth - inset * 2);
    this.left.set(el.offsetLeft + inset);
    this.width.set(width);
    this.visible.set(width > 0);
  }

  syncToActive(container: HTMLElement | undefined, selector: string, inset = 0): void {
    if (!container) return;
    const active = container.querySelector(selector) as HTMLElement | null;
    if (active) {
      this.moveTo(active, inset);
    } else {
      this.visible.set(false);
    }
    if (!this.ready() && this.readyRafId === null && typeof requestAnimationFrame === 'function') {
      this.readyRafId = requestAnimationFrame(() => {
        this.readyRafId = null;
        this.ready.set(true);
      });
    }
  }

  dispose(): void {
    if (this.readyRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.readyRafId);
      this.readyRafId = null;
    }
  }
}
