import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import {
  buildLocationClusters,
  EpisodesRepository,
  filterEpisodes,
  pickRandomEpisode
} from '../../data/episodes';
import { Episode } from '../../data/episode.model';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { EpisodeList } from './episode-list';
import { ShufflePopover } from './shuffle-popover';
import { WorldGlobe } from '../globe/world-globe';

@Component({
  selector: 'app-archive-view',
  imports: [BrandIcon, EpisodeList, ShufflePopover, WorldGlobe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-4">
      <!-- Compact App Header + Search Command Bar -->
      <section class="obsidian-panel p-4 sm:p-5">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1
              class="m-0 text-xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-2xl"
            >
              {{ lang.t().archive.heroTitle }}
            </h1>
            <p class="mt-0.5 mb-0 text-sm text-[var(--ink-secondary)]">
              {{ lang.t().archive.heroSubtitle }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <span
              class="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1 text-xs font-semibold text-[var(--accent-gold)] tabular-meta"
              aria-live="polite"
            >
              {{ filteredEpisodes().length }} {{ lang.t().archive.resultsCount }}
            </span>

            <button
              type="button"
              popovertarget="shuffle-popover"
              popovertargetaction="show"
              (click)="spinRandomEpisode()"
              class="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-bold text-[var(--accent-gold)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              <app-icon name="shuffle" [size]="16" />
              <span>{{ lang.t().archive.shuffle }}</span>
            </button>
          </div>
        </div>

        <search class="mt-3.5 block">
          <label for="episode-search-input" class="sr-only">
            {{ lang.t().archive.searchLabel }}
          </label>
          <div class="relative flex items-center">
            <span
              class="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-[var(--ink-muted)]"
            >
              <app-icon name="search" [size]="18" />
            </span>
            <input
              id="episode-search-input"
              type="search"
              [value]="query()"
              (input)="onSearchInput($event)"
              [placeholder]="lang.t().archive.searchPlaceholder"
              autocomplete="off"
              class="min-h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] py-2.5 ps-11 pe-12 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--brand-orange)]"
            />
            @if (query()) {
              <button
                type="button"
                (click)="query.set('')"
                [attr.aria-label]="lang.t().archive.clearSearch"
                class="absolute inset-y-0 end-0.5 my-auto inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <app-icon name="close" [size]="16" />
              </button>
            }
          </div>
        </search>

        @if (locationFilter(); as loc) {
          <div class="mt-3 flex items-center gap-2">
            <span class="text-xs text-[var(--ink-muted)]">
              {{ lang.t().archive.locationFilterPrefix }}
            </span>
            <button
              type="button"
              (click)="clearLocationFilter()"
              [attr.aria-label]="lang.t().archive.clearLocationFilter"
              class="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--brand-orange)] px-3.5 py-2 text-xs font-bold text-[var(--ink-on-brand)] cursor-pointer"
            >
              <span>{{ loc }}</span>
              <app-icon name="close" [size]="14" />
            </button>
          </div>
        }
      </section>

      <!-- Mobile View Switcher (Episodes vs Globe) -->
      <div class="grid grid-cols-2 gap-2 lg:hidden">
        <button
          type="button"
          [attr.aria-pressed]="mobileTab() === 'episodes'"
          (click)="mobileTab.set('episodes')"
          class="min-h-11 rounded-xl border px-3 py-2 text-sm font-bold transition-colors cursor-pointer"
          [class.border-[var(--brand-orange)]]="mobileTab() === 'episodes'"
          [class.bg-[var(--brand-orange)]]="mobileTab() === 'episodes'"
          [class.text-[var(--ink-on-brand)]]="mobileTab() === 'episodes'"
          [class.border-[var(--border-subtle)]]="mobileTab() !== 'episodes'"
          [class.bg-[var(--surface-shell)]]="mobileTab() !== 'episodes'"
          [class.text-[var(--ink-secondary)]]="mobileTab() !== 'episodes'"
        >
          {{ lang.t().archive.tabEpisodes }}
        </button>
        <button
          type="button"
          [attr.aria-pressed]="mobileTab() === 'globe'"
          (click)="mobileTab.set('globe')"
          class="min-h-11 rounded-xl border px-3 py-2 text-sm font-bold transition-colors cursor-pointer"
          [class.border-[var(--brand-orange)]]="mobileTab() === 'globe'"
          [class.bg-[var(--brand-orange)]]="mobileTab() === 'globe'"
          [class.text-[var(--ink-on-brand)]]="mobileTab() === 'globe'"
          [class.border-[var(--border-subtle)]]="mobileTab() !== 'globe'"
          [class.bg-[var(--surface-shell)]]="mobileTab() !== 'globe'"
          [class.text-[var(--ink-secondary)]]="mobileTab() !== 'globe'"
        >
          {{ lang.t().archive.tabGlobe }}
        </button>
      </div>

      <!-- Main App Workspace: CDK Infinite Feed + 3D World Globe -->
      <div
        class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.95fr)]"
      >
        <div [class.hidden]="mobileTab() !== 'episodes'" class="lg:block">
          <app-episode-list [episodes]="filteredEpisodes()" (resetFilters)="resetAllFilters()" />
        </div>

        <div [class.hidden]="mobileTab() !== 'globe'" class="lg:block">
          <app-world-globe
            [clusters]="locationClusters()"
            (filterByLocation)="applyLocationFilter($event)"
          />
        </div>
      </div>

      <app-shuffle-popover [episode]="shuffledEpisode()" (respin)="spinRandomEpisode()" />
    </div>
  `
})
export class ArchiveView {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly episodesRepo = inject(EpisodesRepository);
  protected readonly lang = inject(LanguageStore);

  protected readonly query = signal<string>('');
  protected readonly locationFilter = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('location'))),
    { initialValue: this.route.snapshot.queryParamMap.get('location') }
  );
  protected readonly mobileTab = signal<'episodes' | 'globe'>('episodes');
  protected readonly shuffledEpisode = signal<Episode | null>(null);

  protected readonly locationClusters = computed(() =>
    buildLocationClusters(this.episodesRepo.all())
  );

  protected readonly filteredEpisodes = computed(() =>
    filterEpisodes(this.episodesRepo.all(), this.query(), this.locationFilter())
  );

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.query.set(input?.value ?? '');
  }

  protected applyLocationFilter(country: string): void {
    this.updateLocationQueryParam(country);
    this.mobileTab.set('episodes');
  }

  protected clearLocationFilter(): void {
    this.updateLocationQueryParam(null);
  }

  protected resetAllFilters(): void {
    this.query.set('');
    this.updateLocationQueryParam(null);
  }

  protected spinRandomEpisode(): void {
    const all = this.episodesRepo.all();
    const pool = this.filteredEpisodes().length > 0 ? this.filteredEpisodes() : all;
    const currentSlug = this.shuffledEpisode()?.slug;
    this.shuffledEpisode.set(pickRandomEpisode(pool, currentSlug));
  }

  private updateLocationQueryParam(location: string | null): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { location: location || null },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }
}
