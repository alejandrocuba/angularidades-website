import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { LanguageStore } from '../../i18n/language';
import { AdvisoryCenter } from '../advisory-pill/advisory-pill';
import { StarfieldController } from './starfield-controller';
import { StarfieldNotice } from './starfield.model';

const ADVISORY_ID = 'starfield';

@Component({
  selector: 'app-starfield',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #host class="starfield-backdrop" aria-hidden="true"></div>`
})
export class StarfieldHost {
  private readonly destroyRef = inject(DestroyRef);
  private readonly advisory = inject(AdvisoryCenter);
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
    effect(() => {
      const active = this.notice();
      const copy = this.lang.t().starfield;
      if (active) {
        this.advisory.show({
          id: ADVISORY_ID,
          message: this.noticeInstruction(),
          actionLabel: copy.igniteAction,
          dismissLabel: copy.dismissLabel,
          onAction: () => this.ignite(),
          onDismiss: () => this.dismiss()
        });
      } else {
        this.advisory.dismiss(ADVISORY_ID);
      }
    });

    afterNextRender(() => {
      this.controller = new StarfieldController(this.host().nativeElement, (nextNotice) => {
        this.notice.set(nextNotice);
      });
    });

    this.destroyRef.onDestroy(() => {
      this.advisory.dismiss(ADVISORY_ID);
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
