import { Component, computed, effect, inject, input, viewChild } from '@angular/core';
import { ActivatedRouteSnapshot, RouterLink } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import {
  buildYoutubeEmbedUrl,
  buildYoutubeThumbnailUrl,
  EpisodesRepository,
  formatEpisodeTitle,
  getEpisodeBySlug
} from '../../data/episodes';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { parseNoteBlocks } from '../../features/episode-detail/linkify';
import { SeoHeadService } from '../../layout/seo-head';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { EpisodeDatePipe } from '../../ui/pipes/episode-date';
import { EpisodeTransitionState } from '../../ui/view-transition/episode-transition';
import { YoutubeFacade } from '../../ui/youtube-facade/youtube-facade';

function resolveEpisodeMeta(route: ActivatedRouteSnapshot) {
  const slug = route.paramMap.get('slug') ?? '';
  const ep = getEpisodeBySlug(slug);

  if (!ep) {
    return {
      title: 'Episodio no encontrado | Angularidades',
      description: 'El número de episodio solicitado no existe en el archivo actual.',
      url: `https://angularidades.com/episodios/${slug}`,
      image: 'https://angularidades.com/assets/brand/og-cover.jpg',
      notFound: true
    };
  }

  const description = (ep.description || ep.title).slice(0, 160);
  return {
    title: `#${ep.slug} · ${ep.title} | Angularidades`,
    description,
    url: `https://angularidades.com/episodios/${ep.slug}`,
    image:
      buildYoutubeThumbnailUrl(ep.videoId, 'hqdefault') ??
      'https://angularidades.com/assets/brand/og-cover.jpg',
    notFound: false
  };
}

export const routeMeta: RouteMeta = {
  title: (route) => resolveEpisodeMeta(route).title,
  meta: (route) => {
    const info = resolveEpisodeMeta(route);
    return [
      { name: 'description', content: info.description },
      ...(info.notFound ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
      { property: 'og:title', content: info.title },
      { property: 'og:description', content: info.description },
      { property: 'og:url', content: info.url },
      { property: 'og:image', content: info.image },
      { property: 'og:locale', content: 'es_ES' },
      { name: 'twitter:title', content: info.title },
      { name: 'twitter:description', content: info.description },
      { name: 'twitter:image', content: info.image }
    ];
  }
};

@Component({
  selector: 'app-episode-detail-page',
  imports: [RouterLink, BrandIcon, YoutubeFacade, EpisodeDatePipe],
  template: `
    @if (episode(); as ep) {
      <article class="mx-auto flex w-full max-w-4xl flex-col gap-8 py-6 sm:py-8">
        <!-- Frameless Episode Header + Platform Actions Above the Player -->
        <header class="platform-actions-container flex flex-col gap-2.5">
          @if (ep.publishedAt || ep.locations.length > 0) {
            <p
              class="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-base text-[var(--ink-muted)] tabular-meta"
            >
              @if (ep.publishedAt) {
                <time [attr.datetime]="ep.publishedAt">
                  {{ ep.publishedAt | episodeDate }}
                </time>
              }
              @if (ep.locations.length > 0) {
                <span class="inline-flex flex-wrap items-center gap-x-1">
                  @for (
                    loc of ep.locations;
                    track loc.country + ':' + (loc.city ?? '');
                    let isFirst = $first
                  ) {
                    @if (!isFirst) {
                      <span aria-hidden="true" class="text-[var(--ink-muted)]">&middot;</span>
                    }
                    <span class="inline-flex flex-wrap items-center gap-x-1">
                      <a
                        [routerLink]="homeRoute"
                        [queryParams]="{ q: loc.country }"
                        class="indicator-action inline-flex items-center gap-1 px-0.5 text-base"
                      >
                        @if (loc.inPerson && loc.city) {
                          <app-icon
                            name="map-pin"
                            [size]="15"
                            class="shrink-0 text-[var(--brand-orange)]"
                          />
                          <span>{{ loc.city }}, {{ loc.country }}</span>
                        } @else {
                          {{ loc.country }}
                        }
                      </a>
                      @if (loc.inPerson && loc.event) {
                        <span class="text-[var(--ink-muted)]">en {{ loc.event }}</span>
                      }
                    </span>
                  }
                </span>
              }
            </p>
          }

          <h1
            class="m-0 text-3xl font-extrabold leading-[1.1] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl"
          >
            <span class="me-2.5 text-[var(--brand-orange)] tabular-meta">#{{ ep.slug }}</span>
            {{ displayTitle() }}
          </h1>

          @if (ep.guests.length > 0) {
            <div class="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-base leading-relaxed">
              <span class="text-[var(--ink-muted)]">{{ guestsHeading() }}</span>
              @for (guest of ep.guests; track guest; let isLast = $last) {
                <span class="inline-flex items-baseline">
                  <a
                    [routerLink]="homeRoute"
                    [queryParams]="{ q: guest }"
                    class="indicator-action indicator-action--inline"
                    >{{ guest }}</a
                  >
                  @if (!isLast) {
                    <span aria-hidden="true" class="text-[var(--ink-muted)]">,</span>
                  }
                </span>
              }
            </div>
          }

          <div class="platform-actions mt-2.5">
            <a
              [href]="ep.youtubeUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-primary whitespace-nowrap"
            >
              <app-icon name="youtube" [size]="16" />
              <span>Ver en YouTube</span>
              <app-icon name="arrow-up-right" [size]="16" />
            </a>

            <a
              [href]="ep.spotifyUrl || links.spotify"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Spotify"
              class="btn-secondary whitespace-nowrap"
            >
              <app-icon name="spotify" [size]="16" />
              <span class="platform-btn-label">Spotify</span>
              <app-icon name="arrow-up-right" [size]="16" class="platform-btn-ext" />
            </a>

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
          </div>
        </header>

        <!-- Video Facade -->
        <app-youtube-facade
          [videoId]="ep.videoId"
          [title]="displayTitle()"
          [playLabel]="playVideoLabel()"
          [style.view-transition-name]="
            episodeTransition.activeSlug() === ep.slug ? 'episode-thumb' : null
          "
        />

        <!-- Prev/Next Navigation Directly Below the Player -->
        <nav class="-mt-3 flex flex-wrap items-center justify-between gap-3" aria-label="Episodio">
          <div>
            @if (adjacent().previous; as prev) {
              <a [routerLink]="episodeRoute(prev.slug)" class="btn-secondary">
                <app-icon name="arrow-left" [size]="16" />
                <span>Episodio anterior</span>
              </a>
            }
          </div>

          <div>
            @if (adjacent().next; as nextEp) {
              <a [routerLink]="episodeRoute(nextEp.slug)" class="btn-secondary">
                <span>Episodio siguiente</span>
                <app-icon name="arrow-right" [size]="16" />
              </a>
            }
          </div>
        </nav>

        <!-- Frameless Episode Notes -->
        @if (ep.description || ep.recordedAt) {
          <section class="reveal-on-scroll pb-4">
            <h2
              class="mt-0 mb-4 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
            >
              Notas del episodio
            </h2>
            @if (noteBlocks().length > 0) {
              <div class="flex max-w-3xl flex-col gap-4">
                @for (block of noteBlocks(); track $index) {
                  @if (block.kind === 'heading') {
                    <h3
                      class="mt-4 mb-0 text-xl font-bold tracking-[-0.015em] text-[var(--ink-pure)] sm:text-2xl"
                    >
                      {{ block.text }}
                    </h3>
                  } @else {
                    <p
                      class="m-0 whitespace-pre-line text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
                    >
                      @for (seg of block.segments; track $index) {
                        @if (seg.kind === 'link') {
                          <a
                            [href]="seg.href"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="indicator-action inline-flex items-center gap-1 whitespace-nowrap align-baseline"
                            ><span>{{ seg.label }}</span
                            ><app-icon
                              name="arrow-up-right"
                              [size]="14"
                              class="shrink-0 text-[var(--ink-muted)]"
                          /></a>
                        } @else if (seg.kind === 'timestamp') {
                          <button
                            type="button"
                            (click)="seekTo(seg.seconds)"
                            class="indicator-action indicator-action--inline tabular-meta cursor-pointer"
                          >
                            {{ seg.label }}
                          </button>
                        } @else {
                          {{ seg.value }}
                        }
                      }
                    </p>
                  }
                }
              </div>
            }
            @if (ep.recordedAt) {
              <p class="mt-6 mb-0 text-sm text-[var(--ink-muted)] tabular-meta">
                Grabado:
                <time [attr.datetime]="ep.recordedAt">
                  {{ ep.recordedAt | episodeDate }}
                </time>
                @if (inPersonLocation()?.event; as eventName) {
                  durante {{ eventName }}
                }
              </p>
            }
          </section>
        }
      </article>
    } @else {
      <section class="mx-auto max-w-2xl py-16 text-center">
        <h1 class="mt-0 text-3xl font-extrabold text-[var(--ink-primary)]">
          Episodio no encontrado
        </h1>
        <p class="mt-3 text-base text-[var(--ink-secondary)]">
          El número de episodio solicitado no existe en el archivo actual.
        </p>
        <a
          [routerLink]="homeRoute"
          class="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[var(--brand-orange)] px-5 py-2 text-sm font-bold text-[var(--ink-on-brand)] no-underline hover:bg-[var(--brand-orange-hover)]"
        >
          Volver al archivo
        </a>
      </section>
    }
  `
})
export default class EpisodeDetailPage {
  private readonly episodesRepo = inject(EpisodesRepository);
  private readonly seoHead = inject(SeoHeadService);
  protected readonly episodeTransition = inject(EpisodeTransitionState);
  protected readonly links = PODCAST_LINKS;
  protected readonly homeRoute = '/';

  readonly slug = input.required<string>();
  private readonly youtubeFacade = viewChild(YoutubeFacade);

  protected readonly playVideoLabel = computed(() => 'Reproducir video del episodio en YouTube');

  constructor() {
    effect(() => {
      const ep = this.episode();
      if (!ep) {
        this.seoHead.setJsonLd(null);
        this.seoHead.clearCanonical();
        this.seoHead.setNoIndex(true);
        return;
      }
      this.seoHead.setNoIndex(false);
      const thumbnailUrl =
        buildYoutubeThumbnailUrl(ep.videoId, 'hqdefault') ??
        'https://angularidades.com/assets/brand/og-cover.jpg';
      const uploadDate = ep.publishedAt.includes('T')
        ? ep.publishedAt
        : `${ep.publishedAt}T00:00:00Z`;
      const embedUrl = buildYoutubeEmbedUrl(ep.videoId)?.split('?')[0];
      this.seoHead.setJsonLd({
        '@context': 'https://schema.org',
        '@type': 'PodcastEpisode',
        episodeNumber: ep.number,
        name: this.displayTitle(),
        description: ep.description,
        datePublished: ep.publishedAt,
        inLanguage: 'es',
        url: `https://angularidades.com/episodios/${ep.slug}`,
        partOfSeries: {
          '@type': 'PodcastSeries',
          name: 'Angularidades',
          url: `https://angularidades.com${this.homeRoute}`
        },
        associatedMedia: {
          '@type': 'VideoObject',
          name: this.displayTitle(),
          description: ep.description || this.displayTitle(),
          thumbnailUrl,
          uploadDate,
          contentUrl: ep.youtubeUrl,
          ...(embedUrl ? { embedUrl } : {})
        }
      });
    });
  }

  protected readonly episode = computed(() => this.episodesRepo.bySlug(this.slug()));
  protected readonly inPersonLocation = computed(
    () => this.episode()?.locations.find((loc) => loc.inPerson) ?? null
  );
  protected readonly adjacent = computed(() =>
    this.episode()
      ? this.episodesRepo.adjacent(this.episode()!.slug)
      : { previous: null, next: null }
  );

  protected readonly guestsHeading = computed(() => {
    const count = this.episode()?.guests.length ?? 0;
    return count === 1 ? 'Invitado:' : 'Invitados:';
  });

  protected readonly noteBlocks = computed(() =>
    parseNoteBlocks(this.episode()?.description ?? '')
  );

  protected episodeRoute(slug: string): string {
    return `/episodios/${slug}`;
  }

  protected seekTo(seconds: number): void {
    this.youtubeFacade()?.seekTo(seconds);
  }

  protected readonly displayTitle = computed(() => {
    const ep = this.episode();
    if (!ep) return '';
    return formatEpisodeTitle(ep.title);
  });
}
