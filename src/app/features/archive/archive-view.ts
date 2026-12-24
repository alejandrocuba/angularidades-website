import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  linkedSignal,
  viewChild
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  buildLocationClusters,
  EpisodesRepository,
  filterEpisodes,
  findTopicByLabel,
  normalizeSearchText,
  TOPIC_FILTERS
} from '../../data/episodes';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { SeoHeadService } from '../../layout/seo-head';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { SlidingIndicatorController } from '../../ui/sliding-indicator/sliding-indicator';
import { WorldGlobe } from '../globe/world-globe';
import { EpisodeList } from './episode-list';

@Component({
  selector: 'app-archive-view',
  imports: [BrandIcon, EpisodeList, WorldGlobe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-4 sm:gap-6">
      <!-- Above-the-Fold Editorial Hero + Opaque Glowing 3D Globe -->
      <section class="mx-auto w-full max-w-6xl overflow-visible py-2 sm:py-4 lg:py-6">
        <div
          class="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(24rem,1fr)] lg:gap-8"
        >
          <div class="platform-actions-container relative z-10 text-center lg:text-start">
            <h1
              class="mx-auto my-0 max-w-[16ch] text-4xl font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl lg:mx-0 lg:text-[3.25rem]"
            >
              {{ lang.t().archive.heroTitle }}
            </h1>
            <p
              class="mx-auto mt-5 mb-0 max-w-[46ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[1.125rem] lg:mx-0"
            >
              {{ lang.t().archive.heroSubtitle }}
            </p>
            <ul
              class="platform-actions mt-5 mb-0 list-none justify-center p-0 lg:justify-start"
              role="list"
            >
              <li>
                <a
                  [href]="links.youtube"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-primary whitespace-nowrap"
                >
                  <app-icon name="youtube" [size]="16" />
                  <span>{{ lang.t().detail.watchOnYoutube }}</span>
                  <app-icon name="arrow-up-right" [size]="16" />
                </a>
              </li>
              <li>
                <a
                  [href]="links.spotify"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Spotify"
                  class="btn-secondary whitespace-nowrap"
                >
                  <app-icon name="spotify" [size]="16" />
                  <span class="platform-btn-label">Spotify</span>
                  <app-icon name="arrow-up-right" [size]="16" class="platform-btn-ext" />
                </a>
              </li>
              <li>
                <a
                  [href]="links.apple"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Apple Podcasts"
                  class="btn-secondary whitespace-nowrap"
                >
                  <app-icon name="apple" [size]="16" />
                  <span class="platform-btn-label">Apple Podcasts</span>
                  <app-icon name="arrow-up-right" [size]="16" class="platform-btn-ext" />
                </a>
              </li>
            </ul>
          </div>

          <div class="relative z-0">
            <app-world-globe [clusters]="locationClusters()" />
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
          </div>

          <!-- Minimal Topic Filter Bar (Shared Sliding 4px Indicator & Nav Typography) -->
          <div
            #topicBar
            class="relative mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5"
            role="group"
            [attr.aria-label]="lang.t().archive.topicsLabel"
            (mouseleave)="syncTopicIndicator()"
          >
            <span class="text-base font-medium text-[var(--ink-muted)]" aria-hidden="true">
              {{ lang.locale() === 'es' ? 'Filtrar:' : 'Filter:' }}
            </span>

            @for (topic of topics; track topic.id) {
              <button
                type="button"
                (click)="toggleTopic(topic.id)"
                (mouseenter)="topicIndicator.moveTo($event.currentTarget)"
                (focus)="topicIndicator.moveTo($event.currentTarget)"
                [attr.aria-pressed]="selectedTopic() === topic.id"
                class="inline-flex min-h-11 items-center px-1 text-base text-[var(--ink-pure)] transition-colors cursor-pointer"
                [class.font-semibold]="selectedTopic() === topic.id"
                [class.font-medium]="selectedTopic() !== topic.id"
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

        <app-episode-list
          [episodes]="filteredEpisodes()"
          [interactiveLocations]="true"
          [showGuests]="true"
          (locationClick)="applyCountryQuery($event)"
          (guestClick)="applyCountryQuery($event)"
          (resetFilters)="resetAllFilters()"
        />
      </section>
    </div>
  `
})
export class ArchiveView {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly episodesRepo = inject(EpisodesRepository);
  private readonly seoHead = inject(SeoHeadService);
  protected readonly lang = inject(LanguageStore);
  protected readonly links = PODCAST_LINKS;

  protected readonly topics = TOPIC_FILTERS;
  protected readonly topicIndicator = new SlidingIndicatorController();
  private readonly topicBar = viewChild<ElementRef<HTMLElement>>('topicBar');
  private readonly queryParamMap = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap
  });
  protected readonly query = linkedSignal<string>(() => this.queryParamMap().get('q') ?? '');
  protected readonly selectedTopic = computed(
    () => findTopicByLabel(this.query(), normalizeSearchText)?.id ?? null
  );
  protected readonly locationFilter = computed(() => this.queryParamMap().get('location'));

  constructor() {
    effect(() => {
      const locale = this.lang.locale();
      const meta = this.lang.t().meta;
      this.seoHead.setJsonLd({
        '@context': 'https://schema.org',
        '@type': 'PodcastSeries',
        name: meta.siteName,
        description: meta.homeDescription,
        inLanguage: locale,
        url: `https://angularidades.com/${locale}`,
        webFeed: 'https://angularidades.com/feed.xml',
        sameAs: [
          PODCAST_LINKS.youtube,
          PODCAST_LINKS.spotify,
          PODCAST_LINKS.apple,
          PODCAST_LINKS.linkedin
        ]
      });
    });

    afterNextRender(() => {
      this.syncTopicIndicator();
    });
  }

  protected readonly locationClusters = computed(() =>
    buildLocationClusters(this.episodesRepo.all())
  );

  protected readonly filteredEpisodes = computed(() =>
    filterEpisodes(this.episodesRepo.all(), this.query(), this.locationFilter())
  );

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.query.set(input?.value ?? '');
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => this.syncTopicIndicator());
    }
  }

  protected toggleTopic(topicId: string): void {
    const topic = TOPIC_FILTERS.find((t) => t.id === topicId);
    if (!topic) return;
    if (this.selectedTopic() === topicId) {
      this.query.set('');
    } else {
      const label = this.lang.locale() === 'en' ? topic.labelEn : topic.labelEs;
      this.query.set(label);
    }
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => this.syncTopicIndicator());
    }
  }

  protected syncTopicIndicator(): void {
    this.topicIndicator.syncToActive(this.topicBar()?.nativeElement, 'button[aria-pressed="true"]');
  }

  protected applyCountryQuery(country: string): void {
    this.query.set(country);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => this.syncTopicIndicator());
    }
  }

  protected clearLocationFilter(): void {
    this.updateLocationQueryParam(null);
  }

  protected resetAllFilters(): void {
    this.query.set('');
    this.updateLocationQueryParam(null);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => this.syncTopicIndicator());
    }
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
