import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EpisodesRepository } from '../../data/episodes';
import { HOST_PROFILE } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

@Component({
  selector: 'app-sponsorship-view',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-20 py-10 sm:gap-28 sm:py-16">
      <!-- Centered Editorial Hero (Static on Load) -->
      <header class="mx-auto max-w-3xl text-center">
        <p class="m-0 text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand-orange)]">
          {{ lang.t().sponsorship.eyebrow }}
        </p>
        <h1
          class="mt-3 mb-5 text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-6xl"
        >
          {{ lang.t().sponsorship.title }}
        </h1>
        <p class="m-0 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-xl">
          {{ lang.t().sponsorship.subtitle }}
        </p>
      </header>

      <!-- Open Monumental Metrics Strip (No Boxes, No Divider Lines) -->
      <section class="reveal-on-scroll" aria-label="Audience metrics">
        <dl class="m-0 grid grid-cols-1 gap-10 sm:grid-cols-3">
          <div class="flex flex-col-reverse text-center">
            <dt class="mt-2.5 text-sm font-medium text-[var(--ink-secondary)]">
              {{ lang.t().sponsorship.metrics.episodesLabel }}
            </dt>
            <dd
              class="m-0 text-5xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-6xl"
            >
              {{ stats.episodeCount }}<span class="text-[var(--brand-orange)]">+</span>
            </dd>
          </div>

          <div class="flex flex-col-reverse text-center">
            <dt class="mt-2.5 text-sm font-medium text-[var(--ink-secondary)]">
              {{ lang.t().sponsorship.metrics.viewsLabel }}
            </dt>
            <dd
              class="m-0 text-5xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-6xl"
            >
              {{ lang.t().sponsorship.metrics.viewsRange }}
            </dd>
          </div>

          <div class="flex flex-col-reverse text-center">
            <dt class="mt-2.5 text-sm font-medium text-[var(--ink-secondary)]">
              {{ lang.t().sponsorship.metrics.durationLabel }}
            </dt>
            <dd
              class="m-0 text-5xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-6xl"
            >
              {{ lang.t().sponsorship.metrics.durationRange }}
            </dd>
          </div>
        </dl>
      </section>

      <!-- Open Sponsorship Formats Columns (No Boxes, No Top Borders) -->
      <section class="reveal-on-scroll">
        <h2 class="mt-0 mb-10 text-2xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-3xl">
          {{ lang.t().sponsorship.formatsTitle }}
        </h2>
        <div class="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">
          @for (format of lang.t().sponsorship.formats; track format.name) {
            <article class="flex flex-col">
              <span
                class="text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand-orange)]"
              >
                {{ format.tag }}
              </span>
              <h3 class="mt-2.5 mb-3 text-2xl font-bold tracking-tight text-[var(--ink-pure)]">
                {{ format.name }}
              </h3>
              <p class="mt-0 mb-6 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                {{ format.desc }}
              </p>
              <ul
                class="mt-auto mb-0 list-none space-y-2.5 p-0 text-sm text-[var(--ink-secondary)]"
                role="list"
              >
                @for (point of format.points; track point) {
                  <li class="flex items-start gap-2.5">
                    <span
                      class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-orange)]"
                      aria-hidden="true"
                    ></span>
                    <span>{{ point }}</span>
                  </li>
                }
              </ul>
            </article>
          }
        </div>
      </section>

      <!-- Open Closing CTA Section (No Divider Line) -->
      <section
        class="reveal-on-scroll grid grid-cols-1 items-center gap-10 pb-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]"
      >
        <div>
          <h2
            class="mt-0 mb-3 text-2xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-3xl"
          >
            {{ lang.t().sponsorship.audienceTitle }}
          </h2>
          <p
            class="m-0 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg"
          >
            {{ lang.t().sponsorship.audienceDesc }}
          </p>
        </div>

        <div class="flex flex-col items-start gap-4 lg:items-end lg:text-end">
          <div>
            <h3 class="mt-0 mb-1.5 text-xl font-bold text-[var(--ink-pure)]">
              {{ lang.t().sponsorship.ctaTitle }}
            </h3>
            <p class="m-0 max-w-sm text-sm leading-relaxed text-[var(--ink-secondary)]">
              {{ lang.t().sponsorship.ctaDesc }}
            </p>
          </div>
          <a
            [href]="linkedinUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--brand-orange)] px-6 py-3 text-sm font-bold text-[var(--ink-on-brand)] no-underline transition-colors hover:bg-[var(--brand-orange-hover)]"
          >
            <span>{{ lang.t().sponsorship.ctaLinkedin }}</span>
            <app-icon name="arrow-up-right" [size]="16" />
          </a>
        </div>
      </section>
    </div>
  `
})
export class SponsorshipView {
  private readonly episodesRepo = inject(EpisodesRepository);
  protected readonly lang = inject(LanguageStore);
  protected readonly stats = this.episodesRepo.stats();
  protected readonly linkedinUrl =
    HOST_PROFILE.socials.find((s) => s.label === 'LinkedIn')?.url ??
    'https://linkedin.com/in/alejandrocuba';
}
