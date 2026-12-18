import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  PLATFORM_ID,
  viewChild
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { StarfieldController } from './starfield-controller';

@Component({
  selector: 'app-starfield',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #host class="starfield-backdrop" aria-hidden="true"></div>`
})
export class StarfieldHost {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');

  private controller?: StarfieldController;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.controller = new StarfieldController(this.host().nativeElement);
    });

    this.destroyRef.onDestroy(() => {
      this.controller?.dispose();
    });
  }
}
