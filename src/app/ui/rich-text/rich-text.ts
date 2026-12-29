import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RichTextSegment } from '../../data/cms-content.model';
import { BrandIcon } from '../icons/brand-icons';

@Component({
  selector: 'app-rich-text',
  imports: [RouterLink, BrandIcon],
  template: `
    @for (seg of segments(); track $index) {
      @if (seg.kind === 'text') {
        {{ seg.text }}
      } @else if (seg.external) {
        <a
          [href]="seg.href"
          target="_blank"
          rel="noopener noreferrer"
          class="indicator-action inline-flex items-center gap-1 whitespace-nowrap align-baseline"
          ><span>{{ seg.label }}</span
          ><app-icon name="arrow-up-right" [size]="14" class="shrink-0 text-[var(--ink-muted)]"
        /></a>
      } @else {
        <a [routerLink]="seg.href" class="indicator-action indicator-action--inline">{{
          seg.label
        }}</a>
      }
    }
  `
})
export class RichText {
  readonly segments = input.required<readonly RichTextSegment[]>();
}
