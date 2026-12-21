import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import {
  buildLocationClusters,
  EpisodesRepository,
  filterEpisodes,
  pickRandomEpisode,
  TOPIC_FILTERS
} from '../../data/episodes';
import { Episode } from '../../data/episode.model';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { SlidingIndicatorController } from '../../ui/sliding-indicator/sliding-indicator';
import { WorldGlobe } from '../globe/world-globe';
import { EpisodeList } from './episode-list';
import { ShufflePopover } from './shuffle-popover';

@Component({
  selector: 'app-archive-view',
  imports: [BrandIcon, EpisodeList, ShufflePopover, WorldGlobe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-4 sm:gap-6">
      <!-- Above-the-Fold Editorial Hero + Opaque Glowing 3D Globe -->
      <section class="mx-auto w-full max-w-6xl overflow-visible py-2 sm:py-4 lg:py-6">
        <div
          class="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(24rem,1fr)] lg:gap-8"
        >
          <div class="relative z-10">
            <h1
              class="m-0 max-w-[16ch] text-4xl font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl lg:text-[3.25rem]"
            >
              {{ lang.t().archive.heroTitle }}
            </h1>
            <p
              class="mt-5 mb-0 max-w-[46ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[1.125rem]"
            >
              {{ lang.t().archive.heroSubtitle }}
            </p>
          </div>

          <div class="relative z-0">
            <app-world-globe
              [clusters]="locationClusters()"
              (filterByLocation)="applyLocationFilter($event)"
            />
          </div>
        </div>
      </section>

      <!-- Search, Topic Filter & Open Episodes Feed (Minimal Nav-Matched Language) -->
      <section id="episodes-section" class="relative z-10 mx-auto w-full max-w-3xl pb-2">
        <div class="mb-5">
          <div class="search-command-line flex items-end gap-4">
            <search class="min-w-0 flex-1">
              <label for="episode-search-input" class="sr-only">
                {{ lang.t().archive.searchLabel }}
              </label>
              <div class="relative flex items-center">
                <span
                  class="pointer-events-none absolute inset-y-0 start-0 flex items-center text-[var(--ink-muted)]"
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
                  class="min-h-11 w-full rounded-none border-0 bg-transparent py-2 ps-7 pe-9 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                />
                @if (query()) {
                  <button
                    type="button"
                    (click)="query.set('')"
                    [attr.aria-label]="lang.t().archive.clearSearch"
                    class="absolute inset-y-0 end-0 my-auto inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-pure)] cursor-pointer"
                  >
                    <app-icon name="close" [size]="16" />
                  </button>
                }
              </div>
            </search>

            <button
              type="button"
              popovertarget="shuffle-popover"
              popovertargetaction="show"
              (click)="spinRandomEpisode()"
              class="indicator-action inline-flex min-h-11 shrink-0 items-center gap-1.5 px-2 text-sm font-medium cursor-pointer"
            >
              <app-icon name="shuffle" [size]="15" />
              <span>{{ lang.t().archive.shuffle }}</span>
            </button>
          </div>

          <!-- Minimal Topic Filter Bar (Shared Sliding 4px Indicator & Nav Typography) -->
          <div
            #topicBar
            class="relative mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 pb-1"
            role="group"
            [attr.aria-label]="lang.t().archive.topicsLabel"
            (mouseleave)="syncTopicIndicator()"
          >
            <button
              type="button"
              (click)="selectTopic(null)"
              (mouseenter)="topicIndicator.moveTo($event.currentTarget)"
              (focus)="topicIndicator.moveTo($event.currentTarget)"
              [attr.aria-pressed]="selectedTopic() === null"
              class="inline-flex min-h-11 items-center px-1 text-sm transition-colors cursor-pointer"
              [class.font-semibold]="selectedTopic() === null"
              [class.text-[var(--ink-pure)]]="selectedTopic() === null"
              [class.font-medium]="selectedTopic() !== null"
              [class.text-[var(--ink-secondary)]]="selectedTopic() !== null"
              [class.hover:text-[var(--ink-pure)]]="selectedTopic() !== null"
            >
              {{ lang.t().archive.allTopics }}
            </button>

            @for (topic of topics; track topic.id) {
              <button
                type="button"
                (click)="toggleTopic(topic.id)"
                (mouseenter)="topicIndicator.moveTo($event.currentTarget)"
                (focus)="topicIndicator.moveTo($event.currentTarget)"
                [attr.aria-pressed]="selectedTopic() === topic.id"
                class="inline-flex min-h-11 items-center px-1 text-sm transition-colors cursor-pointer"
                [class.font-semibold]="selectedTopic() === topic.id"
                [class.text-[var(--ink-pure)]]="selectedTopic() === topic.id"
                [class.font-medium]="selectedTopic() !== topic.id"
                [class.text-[var(--ink-secondary)]]="selectedTopic() !== topic.id"
                [class.hover:text-[var(--ink-pure)]]="selectedTopic() !== topic.id"
              >
                {{ lang.locale() === 'en' ? topic.labelEn : topic.labelEs }}
              </button>
            }

            <span
              class="sliding-indicator"
              [class.is-animated]="topicIndicator.ready()"
              aria-hidden="true"
              [style.opacity]="topicIndicator.visible() ? 1 : 0"
              [style.inline-size.px]="topicIndicator.width()"
              [style.transform]="'translateX(' + topicIndicator.left() + 'px)'"
            ></span>
          </div>

          @if (locationFilter(); as loc) {
            <div class="mt-3 flex items-center gap-2">
              <span class="text-xs text-[var(--ink-muted)]">
                {{ lang.t().archive.locationFilterPrefix }}
              </span>
              <button
                type="button"
                (click)="clearLocationFilter()"
                [attr.aria-label]="lang.t().archive.clearLocationFilter"
                class="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-3.5 py-2 text-xs font-bold text-[var(--ink-on-brand)] cursor-pointer"
              >
                <span>{{ loc }}</span>
                <app-icon name="close" [size]="14" />
              </button>
            </div>
          }
        </div>

        <app-episode-list [episodes]="filteredEpisodes()" (resetFilters)="resetAllFilters()" />
      </section>

      <app-shuffle-popover [episode]="shuffledEpisode()" (respin)="spinRandomEpisode()" />
    </div>
  `
})
export class ArchiveView {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly episodesRepo = inject(EpisodesRepository);
  protected readonly lang = inject(LanguageStore);

  protected readonly topics = TOPIC_FILTERS;
  protected readonly topicIndicator = new SlidingIndicatorController();
  private readonly topicBar = viewChild<ElementRef<HTMLElement>>('topicBar');
  protected readonly query = signal<string>(this.route.snapshot.queryParamMap.get('q') ?? '');
  protected readonly selectedTopic = signal<string | null>(null);
  protected readonly locationFilter = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('location'))),
    { initialValue: this.route.snapshot.queryParamMap.get('location') }
  );
  protected readonly shuffledEpisode = signal<Episode | null>(null);

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const qParam = params.get('q');
      if (qParam !== null && qParam !== this.query()) {
        this.query.set(qParam);
      }
    });

    afterNextRender(() => {
      this.syncTopicIndicator();
    });
  }

  protected readonly locationClusters = computed(() =>
    buildLocationClusters(this.episodesRepo.all())
  );

  protected readonly filteredEpisodes = computed(() =>
    filterEpisodes(
      this.episodesRepo.all(),
      this.query(),
      this.locationFilter(),
      this.selectedTopic()
    )
  );

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.query.set(input?.value ?? '');
  }

  protected selectTopic(topicId: string | null): void {
    this.selectedTopic.set(topicId);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => this.syncTopicIndicator());
    }
  }

  protected toggleTopic(topicId: string): void {
    this.selectedTopic.update((current) => (current === topicId ? null : topicId));
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => this.syncTopicIndicator());
    }
  }

  protected syncTopicIndicator(): void {
    this.topicIndicator.syncToActive(this.topicBar()?.nativeElement, 'button[aria-pressed="true"]');
  }

  protected applyLocationFilter(country: string): void {
    this.updateLocationQueryParam(country);
    if (typeof document !== 'undefined') {
      document.getElementById('episodes-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  protected clearLocationFilter(): void {
    this.updateLocationQueryParam(null);
  }

  protected resetAllFilters(): void {
    this.query.set('');
    this.selectedTopic.set(null);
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
