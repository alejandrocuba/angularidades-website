import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EpisodesRepository, formatEpisodeTitle } from '../../data/episodes';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { SeoHeadService } from '../../layout/seo-head';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { EpisodeDatePipe } from '../../ui/pipes/episode-date';
import { YoutubeFacade } from '../../ui/youtube-facade/youtube-facade';

@Component({
  selector: 'app-episode-detail-view',
  imports: [RouterLink, BrandIcon, YoutubeFacade, EpisodeDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (episode(); as ep) {
      <article class="mx-auto flex w-full max-w-4xl flex-col gap-8 py-4 sm:py-6">
        <!-- Top Bar: #slug badge (matching Home) + Prev/Next on the right (no divider line) -->
        <nav
          class="flex flex-wrap items-center justify-between gap-3"
          [attr.aria-label]="lang.t().detail.episodePrefix"
        >
          <span
            class="rounded-md bg-[var(--brand-orange)] px-2.5 py-1 text-xs font-bold text-[var(--ink-on-brand)] tabular-meta"
          >
            #{{ ep.slug }}
          </span>

          <div class="flex items-center gap-4">
            @if (adjacent().previous; as prev) {
              <a
                [routerLink]="lang.routeFor('episode', prev.slug)"
                class="indicator-action inline-flex min-h-11 items-center gap-1.5 px-1 text-sm font-medium no-underline"
              >
                <span aria-hidden="true">&larr;</span>
                <span>{{ lang.t().detail.previousEpisode }}</span>
              </a>
            }

            @if (adjacent().next; as nextEp) {
              <a
                [routerLink]="lang.routeFor('episode', nextEp.slug)"
                class="indicator-action inline-flex min-h-11 items-center gap-1.5 px-1 text-sm font-medium no-underline"
              >
                <span>{{ lang.t().detail.nextEpisode }}</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            }
          </div>
        </nav>

        <!-- Frameless Episode Header + Platform Actions Above the Player -->
        <header class="flex flex-col gap-4">
          @if (ep.recordedAt || ep.publishedAt) {
            <p
              class="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--ink-muted)] tabular-meta"
            >
              @if (ep.recordedAt) {
                <span>
                  {{ lang.t().detail.recordedOn }}
                  <time [attr.datetime]="ep.recordedAt">
                    {{ ep.recordedAt | episodeDate: lang.locale() }}
                  </time>
                </span>
              }
              @if (ep.recordedAt && ep.publishedAt) {
                <span aria-hidden="true">·</span>
              }
              @if (ep.publishedAt) {
                <span>
                  {{ lang.t().detail.publishedOn }}
                  <time [attr.datetime]="ep.publishedAt">
                    {{ ep.publishedAt | episodeDate: lang.locale() }}
                  </time>
                </span>
              }
            </p>
          }

          <h1
            class="m-0 text-3xl font-extrabold leading-[1.1] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl"
          >
            {{ displayTitle() }}
          </h1>

          @if (ep.guests.length > 0 || ep.locations.length > 0) {
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              @if (ep.guests.length > 0) {
                <span class="text-[var(--ink-muted)]">{{ guestsHeading() }}</span>
                @for (guest of ep.guests; track guest) {
                  <a
                    [routerLink]="lang.routeFor('home')"
                    [queryParams]="{ q: guest }"
                    class="indicator-action inline-flex min-h-11 items-center"
                  >
                    {{ guest }}
                  </a>
                }
              }

              @for (loc of ep.locations; track loc.country) {
                <a
                  [routerLink]="lang.routeFor('home')"
                  [queryParams]="{ location: loc.country }"
                  class="indicator-action inline-flex min-h-11 items-center"
                >
                  {{ loc.country }}
                </a>
              }
            </div>
          }

          <div class="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a [href]="ep.youtubeUrl" target="_blank" rel="noopener noreferrer" class="btn-primary">
              <app-icon name="youtube" [size]="18" />
              <span>{{ lang.t().detail.watchOnYoutube }}</span>
            </a>

            <a
              [href]="ep.spotifyUrl || links.spotify"
              target="_blank"
              rel="noopener noreferrer"
              class="indicator-action inline-flex min-h-11 items-center gap-2 px-1 text-sm font-medium no-underline"
            >
              <app-icon name="spotify" [size]="18" />
              <span>{{ lang.t().detail.listenOnSpotify }}</span>
            </a>

            <a
              [href]="links.apple"
              target="_blank"
              rel="noopener noreferrer"
              class="indicator-action inline-flex min-h-11 items-center gap-2 px-1 text-sm font-medium no-underline"
            >
              <app-icon name="apple" [size]="18" />
              <span>{{ lang.t().detail.listenOnApple }}</span>
            </a>
          </div>
        </header>

        <!-- Video Facade -->
        <app-youtube-facade
          [videoId]="ep.videoId"
          [title]="displayTitle()"
          [playLabel]="lang.t().detail.playVideoLabel"
        />

        <!-- Frameless Episode Notes -->
        @if (ep.description) {
          <section class="reveal-on-scroll pt-4 pb-4">
            <h2 class="mt-0 mb-4 text-lg font-bold tracking-tight text-[var(--ink-primary)]">
              {{ lang.t().detail.descriptionTitle }}
            </h2>
            <p
              class="m-0 max-w-[65ch] whitespace-pre-line text-base leading-relaxed text-[var(--ink-secondary)]"
            >
              {{ ep.description }}
            </p>
          </section>
        }
      </article>
    } @else {
      <section class="mx-auto max-w-2xl py-16 text-center">
        <h1 class="mt-0 text-3xl font-extrabold text-[var(--ink-primary)]">
          {{ lang.t().detail.notFoundTitle }}
        </h1>
        <p class="mt-3 text-base text-[var(--ink-secondary)]">
          {{ lang.t().detail.notFoundBody }}
        </p>
        <a
          [routerLink]="lang.routeFor('home')"
          class="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[var(--brand-orange)] px-5 py-2 text-sm font-bold text-[var(--ink-on-brand)] no-underline hover:bg-[var(--brand-orange-hover)]"
        >
          {{ lang.t().detail.backToArchive }}
        </a>
      </section>
    }
  `
})
export class EpisodeDetailView {
  private readonly episodesRepo = inject(EpisodesRepository);
  private readonly seoHead = inject(SeoHeadService);
  protected readonly lang = inject(LanguageStore);
  protected readonly links = PODCAST_LINKS;

  readonly slug = input.required<string>();

  constructor() {
    effect(() => {
      const ep = this.episode();
      if (!ep) {
        this.seoHead.setJsonLd(null);
        return;
      }
      const locale = this.lang.locale();
      this.seoHead.setJsonLd({
        '@context': 'https://schema.org',
        '@type': 'PodcastEpisode',
        episodeNumber: ep.number,
        name: this.displayTitle(),
        description: ep.description,
        datePublished: ep.publishedAt,
        inLanguage: locale,
        url: `https://angularidades.com${this.lang.routeFor('episode', ep.slug)}`,
        partOfSeries: {
          '@type': 'PodcastSeries',
          name: 'Angularidades',
          url: `https://angularidades.com/${locale}`
        },
        associatedMedia: {
          '@type': 'VideoObject',
          name: this.displayTitle(),
          contentUrl: ep.youtubeUrl
        }
      });
    });
  }

  protected readonly episode = computed(() => this.episodesRepo.bySlug(this.slug()));
  protected readonly adjacent = computed(() =>
    this.episode()
      ? this.episodesRepo.adjacent(this.episode()!.slug)
      : { previous: null, next: null }
  );

  protected readonly guestsHeading = computed(() => {
    const count = this.episode()?.guests.length ?? 0;
    if (this.lang.locale() === 'es') {
      return count === 1 ? 'Invitado:' : 'Invitados:';
    }
    return count === 1 ? 'Guest:' : 'Guests:';
  });

  protected readonly displayTitle = computed(() => {
    const ep = this.episode();
    if (!ep) return '';
    const raw = this.lang.locale() === 'en' && ep.titleEn ? ep.titleEn : ep.title;
    return formatEpisodeTitle(raw);
  });
}
