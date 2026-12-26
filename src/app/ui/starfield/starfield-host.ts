import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild
} from '@angular/core';
import { StarfieldController } from './starfield-controller';

@Component({
  selector: 'app-starfield',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #host class="starfield-backdrop" aria-hidden="true"></div>`
})
export class StarfieldHost {
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private controller?: StarfieldController;
  private idleHandle?: number;
  private timeoutHandle?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => {
      const mount = () => {
        this.controller = new StarfieldController(this.host().nativeElement);
      };

      const win = window as Window & {
        requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
        cancelIdleCallback?: (id: number) => void;
      };

      if (typeof win.requestIdleCallback === 'function') {
        this.idleHandle = win.requestIdleCallback(mount, { timeout: 2000 });
      } else {
        this.timeoutHandle = setTimeout(mount, 800);
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.idleHandle !== undefined && typeof window !== 'undefined') {
        const win = window as Window & { cancelIdleCallback?: (id: number) => void };
        win.cancelIdleCallback?.(this.idleHandle);
      }
      if (this.timeoutHandle !== undefined) {
        clearTimeout(this.timeoutHandle);
      }
      this.controller?.dispose();
    });
  }
}
