import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { formatEpisodeDate, getAdjacentEpisodes, getEpisodeBySlug } from '../../data/episodes';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { YoutubeFacade } from '../../ui/youtube-facade/youtube-facade';

@Component({
  selector: 'app-episode-detail-view',
  imports: [RouterLink, BrandIcon, YoutubeFacade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (episode(); as ep) {
      <article class="flex flex-col gap-5">
        <div class="flex items-center justify-between gap-3">
          <a
            [routerLink]="lang.routeFor('home')"
            class="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-shell)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] no-underline hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            <span>&larr;</span>
            <span>{{ lang.t().detail.backToArchive }}</span>
          </a>

          <span
            class="rounded-full bg-[var(--brand-orange)] px-3 py-1 text-xs font-extrabold text-[var(--ink-on-brand)] tabular-meta"
          >
            {{ lang.t().detail.episodePrefix }} #{{ ep.slug }}
          </span>
        </div>

        <section class="obsidian-panel p-4 sm:p-6">
          <header class="mb-4">
            @if (ep.publishedAt) {
              <p class="m-0 text-xs font-medium text-[var(--ink-muted)] tabular-meta">
                {{ lang.t().detail.publishedOn }}
                <time [attr.datetime]="ep.publishedAt">{{ formattedDate() }}</time>
              </p>
            }

            <h1
              class="mt-1.5 mb-0 text-xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-3xl"
            >
              {{ displayTitle() }}
            </h1>

            @if (ep.guests.length > 0 || ep.locations.length > 0) {
              <div class="mt-3 flex flex-wrap items-center gap-2">
                @for (guest of ep.guests; track guest) {
                  <span
                    class="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]"
                  >
                    {{ guest }}
                  </span>
                }
                @for (loc of ep.locations; track loc.country) {
                  <a
                    [routerLink]="lang.routeFor('home')"
                    [queryParams]="{ location: loc.country }"
                    class="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-gold)] no-underline hover:bg-[var(--surface-hover)]"
                  >
                    {{ loc.country }}
                  </a>
                }
              </div>
            }
          </header>

          <app-youtube-facade
            [videoId]="ep.videoId"
            [title]="displayTitle()"
            [playLabel]="lang.t().detail.playVideoLabel"
          />

          <div class="mt-4 flex flex-wrap items-center gap-2.5">
            <a
              [href]="ep.youtubeUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--brand-orange)] px-4 py-2 text-sm font-bold text-[var(--ink-on-brand)] no-underline hover:bg-[var(--brand-orange-hover)]"
            >
              <app-icon name="youtube" [size]="18" />
              <span>{{ lang.t().detail.watchOnYoutube }}</span>
            </a>

            <a
              [href]="ep.spotifyUrl || links.spotify"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
            >
              <app-icon name="spotify" [size]="18" />
              <span>{{ lang.t().detail.listenOnSpotify }}</span>
            </a>

            <a
              [href]="links.apple"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
            >
              <app-icon name="apple" [size]="18" />
              <span>{{ lang.t().detail.listenOnApple }}</span>
            </a>
          </div>
        </section>

        @if (ep.description) {
          <section class="obsidian-panel p-4 sm:p-6">
            <h2 class="mt-0 mb-3 text-base font-bold text-[var(--accent-gold)]">
              {{ lang.t().detail.descriptionTitle }}
            </h2>
            <p
              class="m-0 max-w-[65ch] whitespace-pre-line text-sm leading-relaxed text-[var(--ink-secondary)]"
            >
              {{ ep.description }}
            </p>
          </section>
        }

        <nav
          class="grid grid-cols-1 gap-3 sm:grid-cols-2"
          [attr.aria-label]="lang.t().detail.episodePrefix"
        >
          @if (adjacent().previous; as prev) {
            <a
              [routerLink]="lang.routeFor('episode', prev.slug)"
              class="obsidian-panel flex flex-col gap-1 p-4 no-underline transition-colors hover:border-[var(--border-strong)]"
            >
              <span class="text-xs font-semibold text-[var(--ink-muted)]">
                &larr; {{ lang.t().detail.previousEpisode }} (#{{ prev.slug }})
              </span>
              <span class="text-sm font-bold text-[var(--ink-primary)]">
                {{ lang.locale() === 'en' && prev.titleEn ? prev.titleEn : prev.title }}
              </span>
            </a>
          } @else {
            <div></div>
          }

          @if (adjacent().next; as nextEp) {
            <a
              [routerLink]="lang.routeFor('episode', nextEp.slug)"
              class="obsidian-panel flex flex-col gap-1 p-4 text-end no-underline transition-colors hover:border-[var(--border-strong)]"
            >
              <span class="text-xs font-semibold text-[var(--ink-muted)]">
                {{ lang.t().detail.nextEpisode }} (#{{ nextEp.slug }}) &rarr;
              </span>
              <span class="text-sm font-bold text-[var(--ink-primary)]">
                {{ lang.locale() === 'en' && nextEp.titleEn ? nextEp.titleEn : nextEp.title }}
              </span>
            </a>
          }
        </nav>
      </article>
    } @else {
      <section class="obsidian-panel p-8 text-center">
        <h1 class="mt-0 text-2xl font-extrabold text-[var(--ink-primary)]">
          {{ lang.t().detail.notFoundTitle }}
        </h1>
        <p class="mt-2 text-sm text-[var(--ink-secondary)]">
          {{ lang.t().detail.notFoundBody }}
        </p>
        <a
          [routerLink]="lang.routeFor('home')"
          class="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--brand-orange)] px-4 py-2 text-sm font-bold text-[var(--ink-on-brand)] no-underline"
        >
          {{ lang.t().detail.backToArchive }}
        </a>
      </section>
    }
  `
})
export class EpisodeDetailView {
  private readonly titleService = inject(Title);
  protected readonly lang = inject(LanguageStore);
  protected readonly links = PODCAST_LINKS;

  readonly slug = input.required<string>();

  protected readonly episode = computed(() => getEpisodeBySlug(this.slug()));
  protected readonly adjacent = computed(() =>
    this.episode() ? getAdjacentEpisodes(this.episode()!.slug) : { previous: null, next: null }
  );

  protected readonly displayTitle = computed(() => {
    const ep = this.episode();
    if (!ep) return '';
    return this.lang.locale() === 'en' && ep.titleEn ? ep.titleEn : ep.title;
  });

  protected readonly formattedDate = computed(() => {
    const ep = this.episode();
    if (!ep?.publishedAt) return '';
    return formatEpisodeDate(ep.publishedAt, this.lang.locale());
  });

  constructor() {
    effect(() => {
      const ep = this.episode();
      if (ep) {
        this.titleService.setTitle(`#${ep.slug} · ${this.displayTitle()} | Angularidades`);
      }
    });
  }
}
