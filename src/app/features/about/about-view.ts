import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EpisodesRepository } from '../../data/episodes';
import { HOST_PROFILE } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { EpisodeDatePipe } from '../../ui/pipes/episode-date';

@Component({
  selector: 'app-about-view',
  imports: [RouterLink, BrandIcon, EpisodeDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="mx-auto flex w-full max-w-3xl flex-col gap-16 py-8 sm:gap-20 sm:py-12">
      <!-- Editorial Article Opening (Static on Load, Left-Aligned) -->
      <header>
        <h1
          class="m-0 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-5xl"
        >
          {{ lang.t().about.title }}
        </h1>

        <h2
          class="mt-8 mb-4 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
        >
          {{ lang.t().about.originTitle }}
        </h2>

        <p class="m-0 max-w-[65ch] text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ lang.t().about.originBodyStart }}
          @if (firstEpisode; as first) {
            <a
              [routerLink]="lang.routeFor('episode', first.slug)"
              class="indicator-action indicator-action--inline"
            >
              <time [attr.datetime]="first.publishedAt">
                {{ first.publishedAt | episodeDate: lang.locale() }}
              </time>
            </a>
          }
          {{ lang.t().about.originBodyAfterLink }}
        </p>

        <figure class="mx-0 mt-10 mb-0">
          <div
            class="flex aspect-[16/9] w-full items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-shell)] px-6 text-center"
          >
            <span class="text-sm text-[var(--ink-muted)]">
              {{ lang.t().about.storyImagePlaceholder }}
            </span>
          </div>
        </figure>
      </header>

      <!-- Behind the Scenes (Obsidian Spec List) -->
      <section class="reveal-on-scroll">
        <h2 class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl">
          {{ lang.t().about.productionTitle }}
        </h2>
        <p class="mt-2.5 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ lang.t().about.productionDesc }}
        </p>

        <ul
          class="mt-6 mb-0 list-none divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-shell)] p-0"
          role="list"
        >
          @for (item of lang.t().about.productionItems; track item.name) {
            <li
              class="grid grid-cols-1 gap-1.5 px-6 py-5 transition-colors duration-150 hover:bg-[var(--surface-hover)] sm:grid-cols-[15rem_minmax(0,1fr)] sm:items-baseline sm:gap-6"
            >
              <p class="m-0 text-base font-bold text-[var(--ink-pure)] sm:text-lg">
                @if (item.href; as href) {
                  <a
                    [href]="href"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="indicator-action inline-flex items-center gap-1"
                  >
                    <span>{{ item.name }}</span>
                    <app-icon name="arrow-up-right" [size]="14" class="text-[var(--ink-muted)]" />
                  </a>
                } @else if (item.route; as route) {
                  <a [routerLink]="lang.routeFor(route)" class="indicator-action inline-block">
                    {{ item.name }}
                  </a>
                } @else {
                  {{ item.name }}
                }
              </p>
              <p class="m-0 text-base leading-[1.6] text-[var(--ink-secondary)]">
                {{ item.role }}
              </p>
            </li>
          }
        </ul>
      </section>

      <!-- Behind the Mic (Host Portrait & Narrative Bio) -->
      <section class="reveal-on-scroll pb-4">
        <h2 class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl">
          {{ lang.t().about.hostTitle }}
        </h2>

        <div
          class="mt-8 grid grid-cols-1 items-start gap-8 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-10"
        >
          <figure class="m-0">
            <div
              class="flex aspect-[4/5] w-44 items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-shell)] p-4 text-center sm:w-full"
            >
              <span class="text-sm text-[var(--ink-muted)]">
                {{ lang.t().about.hostImagePlaceholder }}
              </span>
            </div>
          </figure>

          <div>
            <h3 class="m-0 text-xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-2xl">
              {{ host.name }}
            </h3>
            <p
              class="mt-3 mb-0 max-w-[56ch] text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
            >
              {{ lang.t().about.hostBio }}
            </p>
            <div class="mt-4">
              <a
                [href]="host.website"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex min-h-11 items-center gap-1 text-sm"
              >
                <span>{{ lang.t().about.hostWebsiteLabel }}</span>
                <app-icon name="arrow-up-right" [size]="14" class="text-[var(--ink-muted)]" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  `
})
export class AboutView {
  private readonly episodesRepo = inject(EpisodesRepository);
  protected readonly lang = inject(LanguageStore);
  protected readonly host = HOST_PROFILE;
  protected readonly firstEpisode = this.episodesRepo.firstEpisode();
}
