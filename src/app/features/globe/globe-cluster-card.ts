import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GlobeLocationCluster } from '../../data/episode.model';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

@Component({
  selector: 'app-globe-cluster-card',
  imports: [RouterLink, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (cluster(); as active) {
      <aside
        class="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-3.5"
        role="region"
        [attr.aria-label]="active.country"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="m-0 text-sm font-bold text-[var(--accent-gold)]">
              {{ active.country }}
              @if (active.city) {
                <span class="font-normal text-[var(--ink-secondary)]"> · {{ active.city }}</span>
              }
            </h3>
            <p class="mt-0.5 text-xs text-[var(--ink-muted)] tabular-meta">
              {{ active.episodes.length }} {{ lang.t().globe.episodesCount }}
            </p>
          </div>
          <button
            type="button"
            (click)="closeCard.emit()"
            [attr.aria-label]="lang.t().globe.closeCard"
            class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <app-icon name="close" [size]="16" />
          </button>
        </div>

        @if (active.guests.length > 0) {
          <p
            class="mt-2 mb-1 text-[0.7rem] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            {{ lang.t().globe.guestsTitle }}
          </p>
          <p class="m-0 text-xs leading-relaxed text-[var(--ink-primary)]">
            {{ active.guests.slice(0, 8).join(', ') }}
          </p>
        }

        <div class="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="filterByLocation.emit(active.country)"
            class="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--brand-orange)] px-3.5 py-2 text-xs font-bold text-[var(--ink-on-brand)] hover:bg-[var(--brand-orange-hover)] cursor-pointer"
          >
            {{ lang.t().globe.filterByLocation }}
          </button>
          @if (active.episodes[0]; as latestEp) {
            <a
              [routerLink]="lang.routeFor('episode', latestEp.slug)"
              class="inline-flex min-h-11 items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
            >
              <span>#{{ latestEp.slug }}</span>
              <app-icon name="arrow-up-right" [size]="14" />
            </a>
          }
        </div>
      </aside>
    }
  `
})
export class GlobeClusterCard {
  protected readonly lang = inject(LanguageStore);

  readonly cluster = input.required<GlobeLocationCluster>();
  readonly closeCard = output<void>();
  readonly filterByLocation = output<string>();
}
