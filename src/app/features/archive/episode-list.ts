import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  NgZone,
  output,
  PLATFORM_ID,
  signal,
  viewChild
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CdkScrollable, ScrollDispatcher } from '@angular/cdk/scrolling';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Episode } from '../../data/episode.model';
import { formatEpisodeDate } from '../../data/episodes';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

const BATCH_SIZE = 18;

@Component({
  selector: 'app-episode-list',
  imports: [RouterLink, CdkScrollable, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #scrollContainer
      cdkScrollable
      class="episode-feed-viewport obsidian-panel max-h-[68dvh] overflow-y-auto"
    >
      @if (episodes().length === 0) {
        <div class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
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
            <li class="episode-row px-4 py-3.5 sm:px-5 sm:py-4">
              <article class="flex flex-col gap-2">
                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0 flex-1">
                    <div
                      class="mb-1 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] tabular-meta"
                    >
                      <span
                        class="rounded-md bg-[var(--brand-orange)] px-2 py-0.5 font-bold text-[var(--ink-on-brand)]"
                      >
                        #{{ ep.slug }}
                      </span>
                      @if (ep.publishedAt) {
                        <time [attr.datetime]="ep.publishedAt">
                          {{ formatDate(ep.publishedAt) }}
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

                    <h2 class="m-0 text-base font-bold leading-snug sm:text-[1.0625rem]">
                      <a
                        [routerLink]="lang.routeFor('episode', ep.slug)"
                        class="text-[var(--ink-primary)] no-underline hover:text-[var(--accent-gold)]"
                      >
                        {{ lang.locale() === 'en' && ep.titleEn ? ep.titleEn : ep.title }}
                      </a>
                    </h2>

                    @if (ep.guests.length > 0) {
                      <p class="mt-1 mb-0 text-xs text-[var(--ink-secondary)]">
                        {{ lang.t().archive.guestsLabel }} {{ ep.guests.join(', ') }}
                      </p>
                    }
                  </div>

                  <button
                    type="button"
                    (click)="toggleExpand(ep.slug)"
                    [attr.aria-expanded]="isExpanded(ep.slug)"
                    [attr.aria-label]="
                      (isExpanded(ep.slug)
                        ? lang.t().archive.collapseDescription
                        : lang.t().archive.expandDescription) +
                      ' #' +
                      ep.slug
                    "
                    class="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <span
                      class="inline-flex transition-transform duration-200"
                      [class.rotate-180]="isExpanded(ep.slug)"
                    >
                      <app-icon name="chevron-down" [size]="18" />
                    </span>
                  </button>
                </div>

                @if (isExpanded(ep.slug)) {
                  <div
                    class="mt-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-code)] p-3 text-xs leading-relaxed text-[var(--ink-secondary)]"
                  >
                    <p class="m-0 whitespace-pre-line">
                      {{ ep.description || lang.t().archive.noDescription }}
                    </p>
                    <div class="mt-2.5 flex justify-end">
                      <a
                        [routerLink]="lang.routeFor('episode', ep.slug)"
                        class="inline-flex items-center gap-1 font-semibold text-[var(--accent-gold)] no-underline hover:underline"
                      >
                        <span>{{ lang.t().archive.openEpisode }}</span>
                        <app-icon name="arrow-up-right" [size]="14" />
                      </a>
                    </div>
                  </div>
                }
              </article>
            </li>
          }
        </ul>

        @if (hasMore()) {
          <div class="flex justify-center border-t border-[var(--border-hairline)] p-3">
            <button
              type="button"
              (click)="loadMore()"
              class="inline-flex min-h-11 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-semibold text-[var(--accent-gold)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              {{ lang.t().archive.loadMore }}
            </button>
          </div>
        }
      }
    </div>
  `
})
export class EpisodeList {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly scrollDispatcher = inject(ScrollDispatcher);
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly lang = inject(LanguageStore);

  readonly episodes = input.required<Episode[]>();
  readonly resetFilters = output<void>();

  private readonly scrollContainer = viewChild<ElementRef<HTMLElement>>('scrollContainer');

  private readonly visibleCount = linkedSignal({
    source: this.episodes,
    computation: () => BATCH_SIZE
  });
  private readonly expandedSlugs = signal<Set<string>>(new Set());

  protected readonly visibleEpisodes = computed(() =>
    this.episodes().slice(0, this.visibleCount())
  );

  protected readonly hasMore = computed(() => this.visibleCount() < this.episodes().length);

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      this.scrollDispatcher
        .scrolled(60)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
          const el = this.scrollContainer()?.nativeElement;
          if (!el || !this.hasMore()) return;
          const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
          if (remaining < 240) {
            this.ngZone.run(() => this.loadMore());
          }
        });
    });
  }

  protected loadMore(): void {
    this.visibleCount.update((c) => Math.min(c + BATCH_SIZE, this.episodes().length));
  }

  protected isExpanded(slug: string): boolean {
    return this.expandedSlugs().has(slug);
  }

  protected toggleExpand(slug: string): void {
    this.expandedSlugs.update((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  protected formatDate(iso: string): string {
    return formatEpisodeDate(iso, this.lang.locale());
  }
}
