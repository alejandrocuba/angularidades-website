import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  linkedSignal,
  signal,
  viewChild
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HOME_CONTENT } from '../data/cms-content';
import { Episode } from '../data/episode.model';
import {
  buildLocationClusters,
  EpisodesRepository,
  filterEpisodes,
  findTopicByLabel,
  normalizeSearchText,
  TOPIC_FILTERS
} from '../data/episodes';
import { PODCAST_LINKS } from '../data/podcast-meta';
import { EpisodeList } from '../features/archive/episode-list';
import { EpisodeSearchBar } from '../features/archive/episode-search-bar';
import { WorldGlobe } from '../features/globe/world-globe';
import { buildStaticRouteMeta, SeoHeadService } from '../layout/seo-head';
import { PlatformActions } from '../ui/platform-actions/platform-actions';

export const routeMeta = buildStaticRouteMeta(
  'Angularidades | Podcast sobre Angular',
  'Podcast con invitados hispanohablantes compartiendo aprendizajes para desarrolladores Angular. Busca episodios por tema, invitado o país.',
  '/'
);

@Component({
  selector: 'app-home-page',
  imports: [EpisodeList, EpisodeSearchBar, PlatformActions, WorldGlobe],
  template: `
    <div class="flex flex-col gap-4 sm:gap-6">
      <!-- Above-the-Fold Editorial Hero + Opaque Glowing 3D Globe -->
      <section class="mx-auto w-full max-w-6xl overflow-visible pt-8 pb-2 sm:pt-12 sm:pb-4 lg:pb-6">
        <div
          class="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(24rem,1.18fr)] lg:gap-8"
        >
          <div
            class="platform-actions-container relative z-10 text-center lg:-translate-y-4 lg:text-start"
          >
            <h1
              class="mx-auto my-0 max-w-[16ch] text-4xl font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl lg:mx-0 lg:text-[3.25rem]"
            >
              {{ homeContent.heroTitle }}
            </h1>
            <p
              class="mx-auto mt-5 mb-0 max-w-[46ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[1.125rem] lg:mx-0"
            >
              {{ homeContent.heroSubtitle }}
            </p>
            <app-platform-actions listClass="mt-7 mb-0 justify-center lg:justify-start" />
          </div>

          <div class="relative z-0">
            <app-world-globe
              [clusters]="locationClusters()"
              (guestSelect)="applyCountryQuery($event)"
            />
          </div>
        </div>
      </section>

      <!-- Search, Topic Filter & Episodes Table (Obsidian Panel) -->
      <section
        #episodesSection
        id="episodes-section"
        class="relative z-10 mx-auto w-full max-w-4xl scroll-mt-20 pb-2"
      >
        <div class="obsidian-panel flex max-h-[90dvh] flex-col overflow-hidden">
          @defer (
            on viewport;
            on idle;
            when hasActiveFilter();
            prefetch on idle;
            hydrate on viewport;
            hydrate when hasActiveFilter()
          ) {
            <app-episode-search-bar
              [query]="query()"
              [selectedTopic]="selectedTopic()"
              [locationFilter]="locationFilter()"
              [topics]="topics"
              [focusTrigger]="searchFocusNonce()"
              [getSearchResults]="getSearchResults"
              (queryChange)="onQueryChange($event)"
              (clearSearch)="clearSearch()"
              (toggleTopic)="toggleTopic($event)"
              (clearLocation)="clearLocationFilter()"
            />

            <app-episode-list
              class="flex min-h-0 flex-1 flex-col"
              [episodes]="filteredEpisodes()"
              [interactiveLocations]="true"
              [showGuests]="true"
              (locationClick)="applyCountryQuery($event)"
              (guestClick)="applyCountryQuery($event)"
              (resetFilters)="resetAllFilters()"
            />
          } @placeholder {
            <div class="min-h-[28rem] w-full" aria-hidden="true"></div>
          }
        </div>
      </section>
    </div>
  `
})
export default class HomePage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly episodesRepo = inject(EpisodesRepository);
  private readonly seoHead = inject(SeoHeadService);
  protected readonly homeContent = HOME_CONTENT;
  protected readonly topics = TOPIC_FILTERS;

  private readonly episodesSection = viewChild<ElementRef<HTMLElement>>('episodesSection');
  private pendingFocusRafId: number | null = null;

  private readonly queryParamMap = computed(
    () =>
      this.router.lastSuccessfulNavigation()?.finalUrl?.queryParamMap ??
      this.route.snapshot.queryParamMap
  );
  protected readonly query = linkedSignal<string>(() => this.queryParamMap().get('q') ?? '');
  protected readonly selectedTopic = computed(
    () => findTopicByLabel(this.query(), normalizeSearchText)?.id ?? null
  );
  protected readonly locationFilter = computed(() => this.queryParamMap().get('location'));
  protected readonly hasActiveFilter = computed(() =>
    Boolean(this.query().trim() || this.locationFilter())
  );
  protected readonly searchFocusNonce = signal(0);

  protected readonly locationClusters = computed(() =>
    buildLocationClusters(this.episodesRepo.all())
  );

  protected readonly filteredEpisodes = computed(() =>
    filterEpisodes(this.episodesRepo.all(), this.query(), this.locationFilter())
  );

  protected readonly getSearchResults = (): readonly Episode[] => this.filteredEpisodes();

  constructor() {
    this.seoHead.setJsonLd({
      '@context': 'https://schema.org',
      '@type': 'PodcastSeries',
      name: 'Angularidades',
      description:
        'Podcast con invitados hispanohablantes compartiendo aprendizajes para desarrolladores Angular. Busca episodios por tema, invitado o país.',
      inLanguage: 'es',
      url: 'https://angularidades.com/',
      webFeed: 'https://angularidades.com/feed.xml',
      sameAs: [
        PODCAST_LINKS.youtube,
        PODCAST_LINKS.spotify,
        PODCAST_LINKS.apple,
        PODCAST_LINKS.linkedin
      ]
    });

    afterNextRender(() => {
      if (this.queryParamMap().get('q') || this.queryParamMap().get('location')) {
        this.focusSearch();
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.pendingFocusRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.pendingFocusRafId);
        this.pendingFocusRafId = null;
      }
    });
  }

  protected onQueryChange(value: string): void {
    this.setQuery(value);
  }

  protected clearSearch(): void {
    this.setQuery('');
    this.focusSearch();
  }

  protected toggleTopic(topicId: string): void {
    const topic = TOPIC_FILTERS.find((t) => t.id === topicId);
    if (!topic) return;
    if (this.selectedTopic() === topicId) {
      this.setQuery('');
    } else {
      this.setQuery(topic.label);
    }
    this.focusSearch();
  }

  protected applyCountryQuery(country: string): void {
    this.setQuery(country);
    this.focusSearch();
  }

  protected clearLocationFilter(): void {
    this.updateQueryParams({ location: null });
    this.focusSearch();
  }

  protected resetAllFilters(): void {
    this.query.set('');
    this.updateQueryParams({ q: null, location: null });
    this.focusSearch();
  }

  private focusSearch(): void {
    this.searchFocusNonce.update((n) => n + 1);
    if (typeof requestAnimationFrame !== 'function') return;
    const reducedMotion =
      this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
    if (this.pendingFocusRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.pendingFocusRafId);
    }
    this.pendingFocusRafId = requestAnimationFrame(() => {
      this.pendingFocusRafId = null;
      this.episodesSection()?.nativeElement.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      this.episodesSection()
        ?.nativeElement.querySelector<HTMLInputElement>('#episode-search-input')
        ?.focus({ preventScroll: true });
    });
  }

  private setQuery(value: string): void {
    this.query.set(value);
    this.updateQueryParams({ q: value.trim() || null });
  }

  private updateQueryParams(params: { q?: string | null; location?: string | null }): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }
}
