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
import { CdkScrollable } from '@angular/cdk/scrolling';
import { RouterLink } from '@angular/router';
import { Episode } from '../../data/episode.model';
import { buildYoutubeThumbnailUrl, formatEpisodeTitle } from '../../data/episodes';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { EpisodeDatePipe } from '../../ui/pipes/episode-date';

const INITIAL_BATCH = 8;
const LOAD_MORE_STEP = 8;

@Component({
  selector: 'app-episode-list',
  imports: [RouterLink, CdkScrollable, EpisodeDatePipe, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #scrollContainer
      cdkScrollable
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
              <article class="flex items-center justify-between gap-5">
                <div class="min-w-0 flex-1">
                  <div
                    class="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--ink-secondary)] tabular-meta"
                  >
                    <span
                      class="rounded-md bg-[var(--brand-orange)] px-2.5 py-0.5 text-xs font-bold text-[var(--ink-on-brand)]"
                    >
                      #{{ ep.slug }}
                    </span>
                    @if (ep.publishedAt) {
                      <time [attr.datetime]="ep.publishedAt">
                        {{ ep.publishedAt | episodeDate: lang.locale() }}
                      </time>
                    }
                    @for (loc of ep.locations; track loc.country; let isFirst = $first) {
                      @if (!isFirst) {
                        <span aria-hidden="true" class="text-[var(--ink-muted)]">&middot;</span>
                      }
                      @if (interactiveLocations()) {
                        <button
                          type="button"
                          (click)="locationClick.emit(loc.country)"
                          class="indicator-action inline-flex items-center px-0.5 text-sm cursor-pointer"
                        >
                          {{ loc.country }}
                        </button>
                      } @else {
                        <span class="font-medium text-[var(--accent-gold)]">
                          {{ loc.country }}
                        </span>
                      }
                    }
                  </div>

                  <h2 class="m-0 text-lg font-semibold leading-snug tracking-[-0.015em] sm:text-xl">
                    <a
                      [routerLink]="lang.routeFor('episode', ep.slug)"
                      (click)="episodeClick.emit()"
                      class="text-[var(--ink-primary)] no-underline transition-colors duration-150 hover:text-[var(--ink-pure)]"
                    >
                      {{ displayTitle(ep) }}
                    </a>
                  </h2>
                </div>

                @if (thumbnailUrl(ep); as thumb) {
                  <a
                    [routerLink]="lang.routeFor('episode', ep.slug)"
                    (click)="episodeClick.emit()"
                    tabindex="-1"
                    aria-hidden="true"
                    class="block shrink-0 overflow-hidden rounded-lg"
                  >
                    <img
                      [src]="thumb"
                      alt=""
                      width="160"
                      height="90"
                      loading="lazy"
                      decoding="async"
                      class="aspect-video w-32 object-cover transition-transform duration-200 hover:scale-105 sm:w-40"
                    />
                  </a>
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

  readonly episodes = input.required<Episode[]>();
  readonly showScrollCue = input<boolean>(true);
  readonly interactiveLocations = input<boolean>(false);
  readonly resetFilters = output<void>();
  readonly episodeClick = output<void>();
  readonly locationClick = output<string>();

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

  protected displayTitle(ep: Episode): string {
    const raw = this.lang.locale() === 'en' && ep.titleEn ? ep.titleEn : ep.title;
    return formatEpisodeTitle(raw);
  }

  protected thumbnailUrl(ep: Episode): string | null {
    return buildYoutubeThumbnailUrl(ep.videoId, 'hqdefault');
  }

  protected loadMore(): void {
    this.visibleCount.update((c) => Math.min(c + LOAD_MORE_STEP, this.episodes().length));
  }
}
