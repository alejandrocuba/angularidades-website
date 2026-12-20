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
    <div class="flex flex-col gap-5">
      <section class="obsidian-panel p-5 sm:p-7">
        <p class="m-0 text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
          {{ lang.t().sponsorship.eyebrow }}
        </p>
        <h1
          class="mt-1 mb-2 text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-4xl"
        >
          {{ lang.t().sponsorship.title }}
        </h1>
        <p class="m-0 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          {{ lang.t().sponsorship.subtitle }}
        </p>

        <dl class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div
            class="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
          >
            <dt class="text-xs font-medium text-[var(--ink-muted)]">
              {{ lang.t().sponsorship.metrics.episodesLabel }}
            </dt>
            <dd class="mt-1 text-2xl font-extrabold text-[var(--accent-gold)] tabular-meta">
              {{ stats.episodeCount }}+
            </dd>
          </div>
          <div
            class="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
          >
            <dt class="text-xs font-medium text-[var(--ink-muted)]">
              {{ lang.t().sponsorship.metrics.guestsLabel }}
            </dt>
            <dd class="mt-1 text-2xl font-extrabold text-[var(--accent-gold)] tabular-meta">
              {{ stats.guestCount }}+
            </dd>
          </div>
          <div
            class="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
          >
            <dt class="text-xs font-medium text-[var(--ink-muted)]">
              {{ lang.t().sponsorship.metrics.countriesLabel }}
            </dt>
            <dd class="mt-1 text-2xl font-extrabold text-[var(--accent-gold)] tabular-meta">
              {{ stats.countryCount }}+
            </dd>
          </div>
        </dl>
      </section>

      <section class="obsidian-panel p-5 sm:p-6">
        <h2 class="mt-0 mb-4 text-lg font-bold text-[var(--ink-primary)]">
          {{ lang.t().sponsorship.formatsTitle }}
        </h2>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          @for (format of lang.t().sponsorship.formats; track format.name) {
            <article
              class="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
            >
              <span
                class="self-start rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[0.7rem] font-semibold text-[var(--accent-gold)]"
              >
                {{ format.tag }}
              </span>
              <h3 class="mt-2.5 mb-1.5 text-base font-bold text-[var(--ink-primary)]">
                {{ format.name }}
              </h3>
              <p class="mt-0 mb-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {{ format.desc }}
              </p>
              <ul
                class="mt-auto mb-0 list-disc space-y-1.5 ps-4 text-xs text-[var(--ink-secondary)]"
              >
                @for (point of format.points; track point) {
                  <li>{{ point }}</li>
                }
              </ul>
            </article>
          }
        </div>
      </section>

      <section
        class="obsidian-panel grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-2 lg:items-center"
      >
        <div>
          <h2 class="mt-0 mb-2 text-lg font-bold text-[var(--ink-primary)]">
            {{ lang.t().sponsorship.audienceTitle }}
          </h2>
          <p class="m-0 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {{ lang.t().sponsorship.audienceDesc }}
          </p>
        </div>

        <div
          class="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-5"
        >
          <h3 class="mt-0 mb-1.5 text-base font-bold text-[var(--accent-gold)]">
            {{ lang.t().sponsorship.ctaTitle }}
          </h3>
          <p class="mt-0 mb-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {{ lang.t().sponsorship.ctaDesc }}
          </p>
          <div class="flex flex-wrap gap-2.5">
            <a
              [href]="'mailto:' + host.email + '?subject=Angularidades%20Sponsorship'"
              class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--brand-orange)] px-4 py-2 text-sm font-bold text-[var(--ink-on-brand)] no-underline hover:bg-[var(--brand-orange-hover)]"
            >
              <span>{{ lang.t().sponsorship.ctaEmail }}</span>
              <app-icon name="arrow-up-right" [size]="16" />
            </a>
            <a
              [href]="linkedinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-shell)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
            >
              <span>{{ lang.t().sponsorship.ctaLinkedin }}</span>
              <app-icon name="arrow-up-right" [size]="16" />
            </a>
          </div>
        </div>
      </section>
    </div>
  `
})
export class SponsorshipView {
  private readonly episodesRepo = inject(EpisodesRepository);
  protected readonly lang = inject(LanguageStore);
  protected readonly host = HOST_PROFILE;
  protected readonly stats = this.episodesRepo.stats();
  protected readonly linkedinUrl =
    HOST_PROFILE.socials.find((s) => s.label === 'LinkedIn')?.url ??
    'https://linkedin.com/in/alejandrocuba';
}
