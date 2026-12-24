import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  input,
  output,
  signal
} from '@angular/core';
import { BrandIcon } from '../icons/brand-icons';

export interface AdvisoryItem {
  id: string;
  message: string;
  actionLabel: string;
  dismissLabel: string;
  lang?: string;
  onAction: () => void;
  onDismiss: () => void;
}

@Injectable({ providedIn: 'root' })
export class AdvisoryCenter {
  private readonly _items = signal<AdvisoryItem[]>([]);
  readonly items = this._items.asReadonly();

  show(item: AdvisoryItem): void {
    this._items.update((list) => {
      const exists = list.some((i) => i.id === item.id);
      return exists ? list.map((i) => (i.id === item.id ? item : i)) : [...list, item];
    });
  }

  dismiss(id: string): void {
    this._items.update((list) => list.filter((i) => i.id !== id));
  }
}

@Component({
  selector: 'app-advisory-pill',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="advisory-pill"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      [attr.lang]="lang() || null"
    >
      <span>{{ message() }}</span>
      <button type="button" class="btn-primary" (click)="action.emit()">
        {{ actionLabel() }}
      </button>
      <button
        type="button"
        class="-me-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-pure)] cursor-pointer"
        [attr.aria-label]="dismissLabel()"
        (click)="dismiss.emit()"
      >
        <app-icon name="close" [size]="18" />
      </button>
    </div>
  `
})
export class AdvisoryPill {
  readonly message = input.required<string>();
  readonly actionLabel = input.required<string>();
  readonly dismissLabel = input.required<string>();
  readonly lang = input<string>('');
  readonly action = output<void>();
  readonly dismiss = output<void>();
}
