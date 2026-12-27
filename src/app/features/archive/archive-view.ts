import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  linkedSignal,
  signal,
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
import { injectAppLocale, localePath } from '../../i18n/locale-routes';
import { SeoHeadService } from '../../layout/seo-head';
import { BrandIcon } from '../../ui/icons/brand-icons';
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
              i18n="@@archiveHeroTitle"
            >
              Un podcast sobre Angular en español.
            </h1>
            <p
              class="mx-auto mt-5 mb-0 max-w-[46ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[1.125rem] lg:mx-0"
              i18n="@@archiveHeroSubtitle"
            >
              Conversaciones con Google Developer Experts, ingenieros frontend, arquitectos de
              software y otras voces de la comunidad en torno al framework.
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
                  <span i18n="@@detailWatchOnYoutube">Ver en YouTube</span>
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

      <!-- Search, Topic Filter & Episodes Table (Obsidian Panel) -->
      <section
        id="episodes-section"
        class="relative z-10 mx-auto w-full max-w-4xl scroll-mt-20 pb-2"
      >
        <div class="obsidian-panel flex max-h-[90dvh] flex-col overflow-hidden">
          <div class="shrink-0 border-b border-[var(--border-hairline)] p-4 sm:p-6">
            <search class="block">
              <label for="episode-search-input" class="sr-only" i18n="@@archiveSearchLabel">
                Buscar episodios, invitados o países
              </label>
              <div class="relative flex items-center">
                <span
                  class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5 text-[var(--ink-muted)]"
                >
                  <app-icon name="search" [size]="18" />
                </span>
                <input
                  id="episode-search-input"
                  type="search"
                  [value]="query()"
                  (input)="onSearchInput($event)"
                  i18n-placeholder="@@archiveSearchPlaceholder"
                  placeholder="Buscar por tema, invitado o país..."
                  autocomplete="off"
                  class="min-h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] py-2.5 ps-11 pe-11 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
                />
                @if (query()) {
                  <button
                    type="button"
                    (click)="clearSearch()"
                    i18n-aria-label="@@archiveClearSearch"
                    aria-label="Limpiar búsqueda"
                    class="absolute inset-y-0 end-0 my-auto me-0.5 inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-pure)] cursor-pointer"
                  >
                    <app-icon name="close" [size]="16" />
                  </button>
                }
              </div>
            </search>

            <div class="relative mt-4 flex items-center">
              @if (canScrollLeft()) {
                <div
                  class="pointer-events-none absolute inset-y-0 start-0 z-10 flex items-center bg-gradient-to-r from-[var(--surface-shell)] via-[var(--surface-shell)]/85 to-transparent pe-4"
                >
                  <button
                    type="button"
                    (click)="scrollChips('left')"
                    i18n-aria-label="@@archiveScrollFiltersLeft"
                    aria-label="Ver filtros anteriores"
                    class="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-pure)] transition-colors duration-150 hover:border-[var(--brand-orange-hover)] hover:bg-[var(--brand-orange-hover)] hover:text-[var(--ink-on-brand)] focus-visible:border-[var(--brand-orange-hover)] focus-visible:bg-[var(--brand-orange-hover)] focus-visible:text-[var(--ink-on-brand)] sm:h-9 sm:w-9 cursor-pointer"
                  >
                    <app-icon name="arrow-left" [size]="16" />
                  </button>
                </div>
              }

              <div
                #chipRail
                class="chip-rail flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-x-auto scroll-smooth"
                role="group"
                i18n-aria-label="@@archiveTopicsLabel"
                aria-label="Filtrar por tema"
              >
                <span
                  class="me-1 shrink-0 text-sm font-medium text-[var(--ink-muted)]"
                  aria-hidden="true"
                  i18n="@@archiveFilterLabel"
                >
                  Filtrar:
                </span>

                @for (topic of topics; track topic.id) {
                  <button
                    type="button"
                    (click)="toggleTopic(topic.id)"
                    [attr.aria-pressed]="selectedTopic() === topic.id"
                    class="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors duration-150 sm:min-h-9 cursor-pointer"
                    [class.border-[var(--brand-orange)]]="selectedTopic() === topic.id"
                    [class.bg-[var(--brand-orange)]]="selectedTopic() === topic.id"
                    [class.text-[var(--ink-on-brand)]]="selectedTopic() === topic.id"
                    [class.font-semibold]="selectedTopic() === topic.id"
                    [class.border-[var(--border-subtle)]]="selectedTopic() !== topic.id"
                    [class.bg-black/25]="selectedTopic() !== topic.id"
                    [class.text-[var(--ink-primary)]]="selectedTopic() !== topic.id"
                    [class.font-medium]="selectedTopic() !== topic.id"
                    [class.hover:border-[var(--border-strong)]]="selectedTopic() !== topic.id"
                    [class.hover:bg-[var(--surface-hover)]]="selectedTopic() !== topic.id"
                    [class.hover:text-[var(--ink-pure)]]="selectedTopic() !== topic.id"
                  >
                    {{ locale === 'en' ? topic.labelEn : topic.labelEs }}
                  </button>
                }
              </div>

              @if (canScrollRight()) {
                <div
                  class="pointer-events-none absolute inset-y-0 end-0 z-10 flex items-center bg-gradient-to-l from-[var(--surface-shell)] via-[var(--surface-shell)]/85 to-transparent ps-4"
                >
                  <button
                    type="button"
                    (click)="scrollChips('right')"
                    i18n-aria-label="@@archiveScrollFiltersRight"
                    aria-label="Ver más filtros"
                    class="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-pure)] transition-colors duration-150 hover:border-[var(--brand-orange-hover)] hover:bg-[var(--brand-orange-hover)] hover:text-[var(--ink-on-brand)] focus-visible:border-[var(--brand-orange-hover)] focus-visible:bg-[var(--brand-orange-hover)] focus-visible:text-[var(--ink-on-brand)] sm:h-9 sm:w-9 cursor-pointer"
                  >
                    <app-icon name="arrow-right" [size]="16" />
                  </button>
                </div>
              }
            </div>

            @if (locationFilter(); as loc) {
              <div class="mt-3 flex items-center gap-2">
                <span class="text-sm text-[var(--ink-muted)]" i18n="@@archiveLocationFilterPrefix">
                  Ubicación:
                </span>
                <button
                  type="button"
                  (click)="clearLocationFilter()"
                  i18n-aria-label="@@archiveClearLocationFilter"
                  aria-label="Quitar filtro de ubicación"
                  class="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--brand-orange)] px-3.5 py-1 text-sm font-semibold text-[var(--ink-on-brand)] sm:min-h-9 cursor-pointer"
                >
                  <span>{{ loc }}</span>
                  <app-icon name="close" [size]="14" />
                </button>
              </div>
            }
          </div>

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
export class ArchiveView {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly episodesRepo = inject(EpisodesRepository);
  private readonly seoHead = inject(SeoHeadService);
  protected readonly locale = injectAppLocale();
  protected readonly links = PODCAST_LINKS;

  protected readonly topics = TOPIC_FILTERS;
  private readonly chipRail = viewChild<ElementRef<HTMLElement>>('chipRail');
  protected readonly canScrollLeft = signal(false);
  protected readonly canScrollRight = signal(false);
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
      this.seoHead.setJsonLd({
        '@context': 'https://schema.org',
        '@type': 'PodcastSeries',
        name: 'Angularidades',
        description: $localize`:@@metaHomeDescription:Podcast con invitados hispanohablantes compartiendo aprendizajes para desarrolladores Angular. Busca episodios por tema, invitado o país.`,
        inLanguage: this.locale,
        url: `https://angularidades.com${localePath('/', this.locale)}`,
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
      if (this.queryParamMap().get('q') || this.queryParamMap().get('location')) {
        this.focusSearch();
      }

      const rail = this.chipRail()?.nativeElement;
      if (!rail) return;
      this.updateChipScrollState();

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => this.updateChipScrollState());
        ro.observe(rail);
        this.destroyRef.onDestroy(() => ro.disconnect());
      }

      let raf = 0;
      const onScroll = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          this.updateChipScrollState();
        });
      };
      rail.addEventListener('scroll', onScroll, { passive: true });
      this.destroyRef.onDestroy(() => {
        rail.removeEventListener('scroll', onScroll);
        if (raf) cancelAnimationFrame(raf);
      });
    });
  }

  protected scrollChips(direction: 'left' | 'right'): void {
    const rail = this.chipRail()?.nativeElement;
    if (!rail) return;
    const distance = Math.max(160, Math.round(rail.clientWidth * 0.65));
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  }

  private updateChipScrollState(): void {
    const rail = this.chipRail()?.nativeElement;
    if (!rail) {
      this.canScrollLeft.set(false);
      this.canScrollRight.set(false);
      return;
    }
    this.canScrollLeft.set(rail.scrollLeft > 4);
    this.canScrollRight.set(rail.scrollWidth - rail.scrollLeft - rail.clientWidth > 4);
  }

  protected readonly locationClusters = computed(() =>
    buildLocationClusters(this.episodesRepo.all())
  );

  protected readonly filteredEpisodes = computed(() =>
    filterEpisodes(this.episodesRepo.all(), this.query(), this.locationFilter())
  );

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.setQuery(input?.value ?? '');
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
      const label = this.locale === 'en' ? topic.labelEn : topic.labelEs;
      this.setQuery(label);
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
    if (typeof document === 'undefined') return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      document.getElementById('episodes-section')?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      const searchInput = document.getElementById(
        'episode-search-input'
      ) as HTMLInputElement | null;
      searchInput?.focus({ preventScroll: true });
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
