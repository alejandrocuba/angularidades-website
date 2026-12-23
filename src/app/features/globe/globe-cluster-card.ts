import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  viewChild
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { GlobeLocationCluster } from '../../data/episode.model';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

@Component({
  selector: 'app-globe-cluster-card',
  imports: [RouterLink, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #popoverEl id="location-popover" class="app-popover" popover="auto">
      @if (cluster(); as active) {
        <div class="flex items-center justify-between gap-2 pb-3">
          <div class="flex flex-col gap-0.5">
            @if (active.event) {
              <span
                class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-orange)]"
              >
                <app-icon name="map-pin" [size]="14" />
                <span>{{ active.event }}</span>
              </span>
            }
            <span class="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
              {{ active.country }}
              @if (active.city) {
                <span> · {{ active.city }}</span>
              }
            </span>
          </div>
          <button
            type="button"
            popovertarget="location-popover"
            popovertargetaction="hide"
            [attr.aria-label]="lang.t().globe.closeCard"
            class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <app-icon name="close" [size]="18" />
          </button>
        </div>

        @if (nearbyClusters().length > 1) {
          <div class="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            @for (item of nearbyClusters(); track item.key) {
              <button
                type="button"
                (click)="selectCluster.emit(item)"
                class="indicator-action inline-flex min-h-9 items-center px-0.5 text-sm font-medium cursor-pointer"
                [class.text-[var(--ink-pure)]]="item.key === active.key"
                [class.font-semibold]="item.key === active.key"
                [attr.aria-pressed]="item.key === active.key"
              >
                {{ item.city || item.country }}
              </button>
            }
          </div>
        }

        <p class="m-0 text-xs text-[var(--ink-muted)] tabular-meta">
          {{ active.episodes.length }} {{ lang.t().globe.episodesCount }}
        </p>

        @if (active.guests.length > 0) {
          <p
            class="mt-3 mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
          >
            {{ lang.t().globe.guestsTitle }}
          </p>
          <ul class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0" role="list">
            @for (guest of active.guests; track guest) {
              <li>
                <a
                  [routerLink]="lang.routeFor('home')"
                  [queryParams]="{ q: guest }"
                  (click)="close()"
                  class="indicator-action inline-flex min-h-9 items-center text-base font-medium text-[var(--ink-primary)] no-underline"
                >
                  {{ guest }}
                </a>
              </li>
            }
          </ul>
        }

        <div class="mt-4 flex flex-wrap items-center gap-2.5">
          @if (active.episodes[0]; as latestEp) {
            <a
              [routerLink]="lang.routeFor('episode', latestEp.slug)"
              (click)="close()"
              class="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-orange)] px-4 py-2 text-sm font-bold text-[var(--ink-on-brand)] no-underline hover:bg-[var(--brand-orange-hover)]"
            >
              <span>{{ lang.t().archive.watchEpisode }}</span>
              <app-icon name="arrow-up-right" [size]="16" />
            </a>
          }

          <button
            type="button"
            (click)="onFilter(active.city || active.country)"
            class="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-shell)] px-3.5 py-2 text-sm font-semibold text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] cursor-pointer"
          >
            <span>{{ lang.t().globe.filterByLocation }}</span>
          </button>
        </div>
      }
    </div>
  `
})
export class GlobeClusterCard {
  protected readonly lang = inject(LanguageStore);

  readonly cluster = input<GlobeLocationCluster | null>(null);
  readonly nearbyClusters = input<GlobeLocationCluster[]>([]);
  readonly selectCluster = output<GlobeLocationCluster>();
  readonly closeCard = output<void>();
  readonly filterByLocation = output<string>();

  private readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popoverEl');

  protected onFilter(country: string): void {
    this.close();
    this.filterByLocation.emit(country);
  }

  protected close(): void {
    const el = this.popoverEl()?.nativeElement as
      (HTMLElement & { hidePopover?: () => void }) | undefined;
    el?.hidePopover?.();
    this.closeCard.emit();
  }
}
