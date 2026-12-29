import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  linkedSignal,
  viewChild
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { HOME_CONTENT } from '../data/cms-content';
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
import { BrandIcon } from '../ui/icons/brand-icons';

export const routeMeta = buildStaticRouteMeta(
  'Angularidades | Podcast sobre Angular',
  'Podcast con invitados hispanohablantes compartiendo aprendizajes para desarrolladores Angular. Busca episodios por tema, invitado o país.',
  '/'
);

@Component({
  selector: 'app-home-page',
  imports: [BrandIcon, EpisodeList, EpisodeSearchBar, WorldGlobe],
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
              {{ homeContent.heroTitle }}
            </h1>
            <p
              class="mx-auto mt-5 mb-0 max-w-[46ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[1.125rem] lg:mx-0"
            >
              {{ homeContent.heroSubtitle }}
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
                  <span>Ver en YouTube</span>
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
          <app-episode-search-bar
            [query]="query()"
            [selectedTopic]="selectedTopic()"
            [locationFilter]="locationFilter()"
            [topics]="topics"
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
  protected readonly links = PODCAST_LINKS;
  protected readonly topics = TOPIC_FILTERS;

  private readonly episodesSection = viewChild<ElementRef<HTMLElement>>('episodesSection');
  private readonly searchBar = viewChild(EpisodeSearchBar);
  private pendingFocusRafId: number | null = null;

  private readonly queryParamMap = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap
  });
  protected readonly query = linkedSignal<string>(() => this.queryParamMap().get('q') ?? '');
  protected readonly selectedTopic = computed(
    () => findTopicByLabel(this.query(), normalizeSearchText)?.id ?? null
  );
  protected readonly locationFilter = computed(() => this.queryParamMap().get('location'));

  protected readonly locationClusters = computed(() =>
    buildLocationClusters(this.episodesRepo.all())
  );

  protected readonly filteredEpisodes = computed(() =>
    filterEpisodes(this.episodesRepo.all(), this.query(), this.locationFilter())
  );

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
      this.searchBar()?.focusInput();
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
