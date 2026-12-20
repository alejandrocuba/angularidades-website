import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { LanguageStore } from '../../i18n/language';
import { StarfieldController } from './starfield-controller';
import { StarfieldNotice } from './starfield.model';

@Component({
  selector: 'app-starfield',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #host class="starfield-backdrop" aria-hidden="true"></div>

    @if (notice(); as activeNotice) {
      <aside class="starfield-advisory" role="status" aria-live="polite">
        <div class="advisory-pill">
          <span>{{ lang.t().starfield.staticLabel }} · {{ noticeInstruction() }}</span>
          <button type="button" class="advisory-action-btn" (click)="ignite()">
            {{ lang.t().starfield.igniteAction }}
          </button>
          <button
            type="button"
            class="advisory-dismiss-btn"
            [attr.aria-label]="lang.t().starfield.dismissLabel"
            (click)="dismiss()"
          >
            &times;
          </button>
        </div>
      </aside>
    }
  `
})
export class StarfieldHost {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly lang = inject(LanguageStore);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');

  protected readonly notice = signal<StarfieldNotice | null>(null);
  protected readonly noticeInstruction = computed(() => {
    const active = this.notice();
    const copy = this.lang.t().starfield;
    if (!active) return '';
    switch (active.reason) {
      case 'reduced-motion':
        return copy.reducedMotion;
      case 'battery-saver':
        return copy.batterySaver;
      case 'data-saver':
        return copy.dataSaver;
      case 'slow-connection':
        return copy.slowConnection;
    }
  });

  private controller?: StarfieldController;

  constructor() {
    afterNextRender(() => {
      this.controller = new StarfieldController(this.host().nativeElement, (nextNotice) => {
        this.notice.set(nextNotice);
      });
    });

    this.destroyRef.onDestroy(() => {
      this.controller?.dispose();
    });
  }

  protected ignite(): void {
    this.controller?.forceEnable();
  }

  protected dismiss(): void {
    this.controller?.dismissNotice();
  }
}
