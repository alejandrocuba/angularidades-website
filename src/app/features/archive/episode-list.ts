import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Episode } from '../../data/episode.model';
import { buildYoutubeThumbnailUrl, formatEpisodeTitle } from '../../data/episodes';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { EpisodeDatePipe } from '../../ui/pipes/episode-date';
import {
  EpisodeTransitionSource,
  EpisodeTransitionState
} from '../../ui/view-transition/episode-transition';

const INITIAL_BATCH = 8;
const LOAD_MORE_STEP = 8;

@Component({
  selector: 'app-episode-list',
  imports: [RouterLink, EpisodeDatePipe, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #scrollContainer
      class="episode-feed-viewport overflow-y-auto"
      [class.has-scroll-top]="canScrollUp()"
      [class.has-scroll-bottom]="canScrollDown()"
    >
      @if (episodes().length === 0) {
        <div class="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
          <p class="m-0 text-sm text-[var(--ink-secondary)]">{{ lang.t().archive.noResults }}</p>
          <button type="button" (click)="resetFilters.emit()" class="btn-primary">
            {{ lang.t().archive.resetFilters }}
          </button>
        </div>
      } @else {
        <ul class="m-0 list-none p-0" role="list">
          @for (ep of visibleEpisodes(); track ep.slug) {
            <li class="episode-row px-2 py-5 sm:px-3 sm:py-6">
              <article
                class="group relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
              >
                <div class="min-w-0 flex-1">
                  <div
                    class="mb-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-base text-[var(--ink-secondary)] tabular-meta"
                  >
                    @if (ep.publishedAt) {
                      <time [attr.datetime]="ep.publishedAt">
                        {{ ep.publishedAt | episodeDate: lang.locale() }}
                      </time>
                    }
                    @if (ep.publishedAt && ep.locations.length > 0) {
                      <span aria-hidden="true" class="text-[var(--ink-muted)]">&middot;</span>
                    }
                    @if (ep.locations.length > 0) {
                      <span class="inline-flex flex-wrap items-center gap-x-1">
                        @for (loc of ep.locations; track loc.country; let isFirst = $first) {
                          @if (!isFirst) {
                            <span aria-hidden="true" class="text-[var(--ink-muted)]">&middot;</span>
                          }
                          @if (interactiveLocations()) {
                            <button
                              type="button"
                              (click)="locationClick.emit(loc.country)"
                              class="indicator-action relative z-10 inline-flex items-center px-0.5 text-base cursor-pointer"
                            >
                              {{ loc.country }}
                            </button>
                          } @else {
                            <span class="font-medium text-[var(--accent-gold)]">
                              {{ loc.country }}
                            </span>
                          }
                        }
                      </span>
                    }
                  </div>

                  <h2
                    class="m-0 text-xl font-extrabold leading-snug tracking-[-0.02em] sm:text-2xl"
                  >
                    <a
                      [routerLink]="lang.routeFor('episode', ep.slug)"
                      (click)="onEpisodeClick(ep.slug)"
                      class="text-[var(--ink-pure)] no-underline transition-colors duration-150 after:absolute after:inset-0 after:content-[''] hover:text-[var(--brand-orange-hover)]"
                    >
                      <span class="me-2 text-[var(--brand-orange)] tabular-meta"
                        >#{{ ep.slug }}</span
                      >
                      {{ displayTitle(ep) }}
                    </a>
                  </h2>

                  @if (showGuests() && ep.guests.length > 0) {
                    <div
                      class="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-base leading-relaxed"
                    >
                      <span class="text-[var(--ink-muted)]">{{
                        guestsLabel(ep.guests.length)
                      }}</span>
                      @for (guest of ep.guests; track guest; let isLast = $last) {
                        <span class="inline-flex items-baseline">
                          <button
                            type="button"
                            (click)="guestClick.emit(guest)"
                            class="indicator-action indicator-action--inline relative z-10 text-start cursor-pointer"
                          >
                            {{ guest }}
                          </button>
                          @if (!isLast) {
                            <span aria-hidden="true" class="text-[var(--ink-muted)]">,</span>
                          }
                        </span>
                      }
                    </div>
                  }
                </div>

                @if (thumbnailUrl(ep); as thumb) {
                  <div
                    class="block w-full shrink-0 overflow-hidden rounded-xl sm:w-52 sm:rounded-lg"
                    [style.view-transition-name]="
                      episodeTransition.activeSlug() === ep.slug &&
                      episodeTransition.activeSource() === transitionSource()
                        ? 'episode-thumb'
                        : null
                    "
                  >
                    <img
                      [src]="thumb"
                      alt=""
                      width="208"
                      height="117"
                      loading="lazy"
                      decoding="async"
                      class="aspect-video w-full object-cover"
                    />
                  </div>
                }
              </article>
            </li>
          }
        </ul>

        @if (hasMore()) {
          <div class="flex justify-center py-4">
            <button
              type="button"
              (click)="loadMore()"
              class="inline-flex min-h-11 items-center rounded-xl border border-[var(--border-subtle)] bg-black/30 px-5 py-2 text-sm font-semibold text-[var(--accent-gold)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              {{ lang.t().archive.loadMore }}
            </button>
          </div>
        }
      }
    </div>

    @if (showScrollCue() && episodes().length > 0 && canScrollDown()) {
      <div class="mt-2 flex justify-center">
        <button
          type="button"
          (click)="scrollDownMore()"
          class="indicator-action inline-flex min-h-11 items-center gap-2 px-3 text-sm font-medium tracking-[0.02em] cursor-pointer"
        >
          <app-icon
            name="chevron-down"
            [size]="15"
            class="episode-scroll-cue-icon text-[var(--brand-orange)]"
          />
          <span>{{ lang.t().archive.scrollForMore }}</span>
        </button>
      </div>
    }
  `
})
export class EpisodeList {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly lang = inject(LanguageStore);
  protected readonly episodeTransition = inject(EpisodeTransitionState);

  readonly episodes = input.required<Episode[]>();
  readonly showScrollCue = input<boolean>(true);
  readonly interactiveLocations = input<boolean>(false);
  readonly showGuests = input<boolean>(false);
  readonly transitionSource = input<EpisodeTransitionSource>('list');
  readonly resetFilters = output<void>();
  readonly episodeClick = output<void>();
  readonly locationClick = output<string>();
  readonly guestClick = output<string>();

  private readonly scrollContainer = viewChild<ElementRef<HTMLElement>>('scrollContainer');

  protected readonly canScrollUp = signal(false);
  protected readonly canScrollDown = signal(false);

  private readonly visibleCount = linkedSignal({
    source: this.episodes,
    computation: () => INITIAL_BATCH
  });

  protected readonly visibleEpisodes = computed(() =>
    this.episodes().slice(0, this.visibleCount())
  );

  protected readonly hasMore = computed(() => this.visibleCount() < this.episodes().length);

  constructor() {
    afterRenderEffect(() => {
      this.episodes();
      this.visibleCount();
      this.updateScrollState();
    });

    afterNextRender(() => {
      this.updateScrollState();

      const el = this.scrollContainer()?.nativeElement;
      if (el && typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => this.updateScrollState());
        observer.observe(el);
        this.destroyRef.onDestroy(() => observer.disconnect());
      }

      if (el) {
        let scrollRaf = 0;
        const onScroll = () => {
          if (scrollRaf) return;
          scrollRaf = requestAnimationFrame(() => {
            scrollRaf = 0;
            this.updateScrollState();
            if (!this.hasMore()) return;
            const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
            if (remaining < 240) {
              this.loadMore();
            }
          });
        };
        el.addEventListener('scroll', onScroll, { passive: true });
        this.destroyRef.onDestroy(() => {
          el.removeEventListener('scroll', onScroll);
          if (scrollRaf) cancelAnimationFrame(scrollRaf);
        });
      }
    });
  }

  protected scrollDownMore(): void {
    const el = this.scrollContainer()?.nativeElement;
    if (!el) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      top: Math.max(200, Math.round(el.clientHeight * 0.75)),
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  }

  private updateScrollState(): void {
    const el = this.scrollContainer()?.nativeElement;
    if (!el) {
      this.canScrollUp.set(false);
      this.canScrollDown.set(false);
      return;
    }
    const maxScroll = el.scrollHeight - el.clientHeight;
    this.canScrollUp.set(el.scrollTop > 8);
    this.canScrollDown.set(this.hasMore() || maxScroll - el.scrollTop > 12);
  }

  protected guestsLabel(count: number): string {
    if (this.lang.locale() === 'es') {
      return count === 1 ? 'Invitado:' : 'Invitados:';
    }
    return count === 1 ? 'Guest:' : 'Guests:';
  }

  protected displayTitle(ep: Episode): string {
    const raw = this.lang.locale() === 'en' && ep.titleEn ? ep.titleEn : ep.title;
    return formatEpisodeTitle(raw);
  }

  protected thumbnailUrl(ep: Episode): string | null {
    return buildYoutubeThumbnailUrl(ep.videoId, 'mqdefault');
  }

  protected onEpisodeClick(slug: string): void {
    this.episodeTransition.activate(slug, this.transitionSource());
    this.episodeClick.emit();
  }

  protected loadMore(): void {
    this.visibleCount.update((c) => Math.min(c + LOAD_MORE_STEP, this.episodes().length));
  }
}
