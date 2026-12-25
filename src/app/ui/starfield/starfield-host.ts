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

  constructor() {
    afterNextRender(() => {
      this.controller = new StarfieldController(this.host().nativeElement);
    });

    this.destroyRef.onDestroy(() => {
      this.controller?.dispose();
    });
  }
}
