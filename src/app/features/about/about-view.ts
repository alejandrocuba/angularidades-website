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
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-20 py-10 sm:gap-28 sm:py-16">
      <!-- Centered Editorial Hero (Static on Load) -->
      <header class="mx-auto max-w-3xl text-center">
        <p class="m-0 text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand-orange)]">
          {{ lang.t().about.eyebrow }}
        </p>
        <h1
          class="mt-3 mb-5 text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-6xl"
        >
          {{ lang.t().about.title }}
        </h1>
        <p class="m-0 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-xl">
          {{ lang.t().about.subtitle }}
        </p>
      </header>

      <!-- Story (Open Asymmetric Editorial Section) -->
      <section
        class="reveal-on-scroll grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] md:gap-16"
      >
        <div>
          <span class="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-orange)]">
            {{ lang.t().about.originEyebrow }}
          </span>
          <h2
            class="mt-2 mb-0 text-2xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-3xl"
          >
            {{ lang.t().about.originTitle }}
          </h2>
        </div>
        <div>
          <p
            class="m-0 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg"
          >
            {{ lang.t().about.originBodyStart }}
            @if (firstEpisode; as first) {
              <a
                [routerLink]="lang.routeFor('episode', first.slug)"
                class="indicator-action font-medium text-[var(--ink-primary)] no-underline"
              >
                <time [attr.datetime]="first.publishedAt">
                  {{ first.publishedAt | episodeDate: lang.locale() }}
                </time>
              </a>
            }
            {{ lang.t().about.originBodyAfterLink }}
          </p>
        </div>
      </section>

      <!-- Behind the scenes / Production (Open Asymmetric Editorial Section) -->
      <section
        class="reveal-on-scroll grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] md:gap-16"
      >
        <div>
          <span class="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-orange)]">
            {{ lang.t().about.productionEyebrow }}
          </span>
          <h2
            class="mt-2 mb-0 text-2xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-3xl"
          >
            {{ lang.t().about.productionTitle }}
          </h2>
          <p class="mt-3 mb-0 max-w-[34ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            {{ lang.t().about.productionDesc }}
          </p>
        </div>

        <ul class="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-8 p-0 sm:grid-cols-2" role="list">
          @for (item of lang.t().about.productionItems; track item.name) {
            <li>
              <p class="m-0 text-base font-bold text-[var(--ink-pure)]">{{ item.name }}</p>
              <p class="mt-2 mb-0 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {{ item.role }}
                @if (item.cliLinkLabel; as linkLabel) {
                  <a
                    [routerLink]="lang.routeFor('cli')"
                    class="indicator-action font-medium text-[var(--ink-primary)] no-underline"
                    >{{ linkLabel }}</a>.
                }
              </p>
            </li>
          }
        </ul>
      </section>

      <!-- Behind the mic (Open Asymmetric Editorial Section) -->
      <section
        class="reveal-on-scroll grid grid-cols-1 gap-8 pb-4 md:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] md:gap-16"
      >
        <div>
          <span class="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-orange)]">
            {{ lang.t().about.hostTitle }}
          </span>
          <h2
            class="mt-2 mb-1 text-2xl font-extrabold tracking-tight text-[var(--ink-pure)] sm:text-3xl"
          >
            {{ host.name }}
          </h2>
          <p class="m-0 text-sm font-medium text-[var(--accent-gold)]">
            {{ lang.t().about.hostRole }}
          </p>
        </div>
        <div>
          <p
            class="m-0 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg"
          >
            {{ lang.t().about.hostBio }}
          </p>
          <div class="mt-6">
            <a
              [href]="host.website"
              target="_blank"
              rel="noopener noreferrer"
              class="indicator-action inline-flex min-h-11 items-center gap-1 text-sm font-medium no-underline"
            >
              <span>{{ lang.t().about.hostWebsiteLabel }}</span>
              <app-icon name="arrow-up-right" [size]="14" />
            </a>
          </div>
        </div>
      </section>
    </div>
  `
})
export class AboutView {
  private readonly episodesRepo = inject(EpisodesRepository);
  protected readonly lang = inject(LanguageStore);
  protected readonly host = HOST_PROFILE;
  protected readonly firstEpisode = this.episodesRepo.firstEpisode();
}
