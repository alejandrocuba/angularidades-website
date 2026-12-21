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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { auditTime } from 'rxjs';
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
          <button
            type="button"
            (click)="resetFilters.emit()"
            class="inline-flex min-h-11 items-center rounded-xl bg-[var(--brand-orange)] px-4 py-2 text-sm font-bold text-[var(--ink-on-brand)] hover:bg-[var(--brand-orange-hover)] cursor-pointer"
          >
            {{ lang.t().archive.resetFilters }}
          </button>
        </div>
      } @else {
        <ul class="m-0 list-none p-0" role="list">
          @for (ep of visibleEpisodes(); track ep.slug) {
            <li class="episode-row px-2 py-4 sm:px-3 sm:py-5">
              <article class="flex items-center justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <div
                    class="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] tabular-meta"
                  >
                    <span
                      class="rounded-md bg-[var(--brand-orange)] px-2 py-0.5 font-bold text-[var(--ink-on-brand)]"
                    >
                      #{{ ep.slug }}
                    </span>
                    @if (ep.publishedAt) {
                      <time [attr.datetime]="ep.publishedAt">
                        {{ ep.publishedAt | episodeDate: lang.locale() }}
                      </time>
                    }
                    @for (loc of ep.locations; track loc.country) {
                      <span
                        class="rounded-md border border-[var(--border-subtle)] px-2 py-0.5 text-[0.7rem] text-[var(--accent-gold)]"
                      >
                        {{ loc.country }}
                      </span>
                    }
                  </div>

                  <h2 class="m-0 text-base font-bold leading-snug sm:text-lg">
                    <a
                      [routerLink]="lang.routeFor('episode', ep.slug)"
                      class="text-[var(--ink-primary)] no-underline transition-colors duration-150 hover:text-[var(--ink-pure)]"
                    >
                      {{ displayTitle(ep) }}
                    </a>
                  </h2>
                </div>

                @if (thumbnailUrl(ep); as thumb) {
                  <a
                    [routerLink]="lang.routeFor('episode', ep.slug)"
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
                      class="aspect-video w-28 object-cover transition-transform duration-200 hover:scale-105 sm:w-36"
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
              class="inline-flex min-h-11 items-center rounded-xl border border-[var(--border-subtle)] bg-black/30 px-5 py-2 text-xs font-semibold text-[var(--accent-gold)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              {{ lang.t().archive.loadMore }}
            </button>
          </div>
        }
      }
    </div>

    @if (episodes().length > 0 && canScrollDown()) {
      <div class="mt-2 flex justify-center">
        <button
          type="button"
          (click)="scrollDownMore()"
          class="indicator-action inline-flex min-h-11 items-center gap-2 px-3 text-xs font-medium tracking-[0.04em] cursor-pointer"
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
  readonly resetFilters = output<void>();

  private readonly scrollContainer = viewChild<ElementRef<HTMLElement>>('scrollContainer');
  private readonly scrollable = viewChild(CdkScrollable);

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

      this.scrollable()
        ?.elementScrolled()
        .pipe(auditTime(60), takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
          this.updateScrollState();
          const container = this.scrollContainer()?.nativeElement;
          if (!container || !this.hasMore()) return;
          const remaining = container.scrollHeight - container.scrollTop - container.clientHeight;
          if (remaining < 240) {
            this.loadMore();
          }
        });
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
